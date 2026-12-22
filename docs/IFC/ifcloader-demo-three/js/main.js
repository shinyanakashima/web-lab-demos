import {
  AmbientLight, Box3, Vector3,
  AxesHelper,
  DirectionalLight,
  GridHelper,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from "three";
import { OrbitControls } from "./three/examples/jsm/controls/OrbitControls.js";
import { IFCLoader } from "./three/examples/jsm/loaders/IFCLoader.js";

// IFCの読み込みを設定する
const ifcLoader = new IFCLoader();
await ifcLoader.ifcManager.setWasmPath( './js/three/examples/jsm/loaders/ifc/' )

const input = document.getElementById("file-input");
const scene = new Scene();

// ビューポートのサイズを格納するオブジェクト
const size = {
  width: window.innerWidth,
  height: window.innerHeight,
};

// カメラ（ユーザーの視点）の作成
const aspect = size.width / size.height;
const camera = new PerspectiveCamera(75, aspect);
camera.position.z = 15;
camera.position.y = 13;
camera.position.x = 8;

// シーンの照明を作成する
const lightColor = 0xffffff;

const ambientLight = new AmbientLight(lightColor, 0.5);
scene.add(ambientLight);

const directionalLight = new DirectionalLight(lightColor, 1);
directionalLight.position.set(0, 10, 0);
directionalLight.target.position.set(-5, 0, 0);
scene.add(directionalLight);
scene.add(directionalLight.target);

// レンダラを設定し、HTMLのキャンバスをフェッチします。
const threeCanvas = document.getElementById("three-canvas");
const renderer = new WebGLRenderer({
  canvas: threeCanvas,
  alpha: true, antialias: true,
});

renderer.setSize(size.width, size.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// シーンにグリッドと軸を作成する
const grid = new GridHelper(50, 30);
scene.add(grid);

const axes = new AxesHelper();
axes.material.depthTest = false;
axes.renderOrder = 1;
scene.add(axes);

// オービットコントロール（シーンをナビゲートするためのもの）の作成
const controls = new OrbitControls(camera, threeCanvas);
controls.enableDamping = true;
controls.target.set(-2, 0, 0);

// アニメーションループ
const animate = () => {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
};

animate();

// ビューポートをブラウザのサイズに合わせる
window.addEventListener("resize", () => {
  size.width = window.innerWidth;
  size.height = window.innerHeight;
  camera.aspect = size.width / size.height;
  camera.updateProjectionMatrix();
  renderer.setSize(size.width, size.height);
});
const sample = document.querySelector("#sample");
const status = document.querySelector("#status");
let active;
async function openModel(file) {
  input.disabled = sample.disabled = true;
  status.textContent = "モデルを読み込み中…";
  let model;
  try {
    const bytes = file ? await file.arrayBuffer() : await fetch("pavilion.ifc").then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    });
    if (!new TextDecoder().decode(bytes.slice(0,128)).includes("ISO-10303-21")) throw new Error("Invalid IFC");
    model = await ifcLoader.parse(bytes);
    const bounds = new Box3().setFromObject(model);
    const center = bounds.getCenter(new Vector3());
    const radius = bounds.getSize(new Vector3()).length() / 2;
    if (!(radius > 0 && Number.isFinite(radius))) throw new Error("No geometry");
    if (active) ifcLoader.ifcManager.close(active.modelID, scene);
    active = model;
    scene.add(model);
    controls.target.copy(center);
    const distance = 1.3 * radius / Math.sin(camera.fov * Math.PI / 360) / Math.min(1,camera.aspect);
    camera.position.copy(center).addScaledVector(new Vector3(1,.65,1.5).normalize(), distance);
    camera.near = radius / 1000;
    camera.far = distance * 100;
    camera.updateProjectionMatrix();
    grid.visible = axes.visible = false;
    controls.update();
    status.textContent = (file?.name ?? "パビリオン") + " を表示中";
  } catch (error) {
    if (model && active !== model) ifcLoader.ifcManager.close(model.modelID,scene);
    status.textContent = "読み込めません。IFC ファイルを確認してください。";
    console.error(error);
  } finally {
    input.value = "";
    input.disabled = sample.disabled = false;
  }
}
sample.onclick = () => openModel();
input.onchange = () => { if (input.files.length) openModel(input.files[0]); };
input.disabled = sample.disabled = false;
status.textContent = "サンプルまたは手元の IFC を開いてください。";
