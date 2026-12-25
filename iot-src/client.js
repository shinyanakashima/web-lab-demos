import { CognitoIdentityClient, GetIdCommand, GetCredentialsForIdentityCommand } from "@aws-sdk/client-cognito-identity";
import { SignatureV4 } from "@smithy/signature-v4";
import { HttpRequest } from "@smithy/protocol-http";
import { Sha256 } from "@aws-crypto/sha256-browser";
import { connect } from "mqtt";

const ui = id => document.getElementById(id);
let session;

function show(topic, text) {
  const row = document.createElement("li");
  const body = document.createElement("pre");
  body.textContent = text;
  row.append(new Date().toLocaleTimeString("ja-JP") + "　" + topic, body);
  const log = ui("log");
  log.prepend(row);
  if (log.children.length > 50) log.lastChild.remove();
}

function state(active, label) {
  ui("status").textContent = label;
  for (const id of ["connect","demo","pool","topic","host"]) ui(id).disabled = active;
  ui("stop").disabled = !active;
}

function stop(label) {
  const old = session;
  session = undefined;
  clearInterval(old?.timer);
  old?.controller?.abort();
  old?.client?.end(true);
  state(false,label);
}

ui("stop").onclick = () => stop("停止しました");
ui("clear").onclick = () => ui("log").replaceChildren();
window.addEventListener("pagehide", () => stop("停止しました"));
ui("demo").onclick = () => {
  const tick = () => show("模擬 / lab/sensor/01", JSON.stringify({
    temperatureC: +(20 + 4 * Math.random()).toFixed(1), humidityPct: Math.round(40 + 20*Math.random())
  }));
  ui("log").replaceChildren();
  state(true,"模擬受信中");
  session = { timer:setInterval(tick,2000) };
  tick();
};

async function signedUrl(host, region, pool, abortSignal) {
  const api = new CognitoIdentityClient({region:pool.split(":")[0], maxAttempts:2});
  try {
    const {IdentityId} = await api.send(new GetIdCommand({IdentityPoolId:pool}),{abortSignal});
    const {Credentials:c} = await api.send(new GetCredentialsForIdentityCommand({IdentityId}),{abortSignal});
    const signer = new SignatureV4({
      region, service:"iotdevicegateway", sha256:Sha256, applyChecksum:false,
      credentials:{accessKeyId:c.AccessKeyId,secretAccessKey:c.SecretKey}
    });
    const request = new HttpRequest({hostname:host,protocol:"https:",path:"/mqtt",method:"GET",headers:{host}});
    const {query} = await signer.presign(request,{expiresIn:300});
    const params = new URLSearchParams(query);
    params.set("X-Amz-Security-Token",c.SessionToken);
    return "wss://" + host + "/mqtt?" + params;
  } finally { api.destroy(); }
}

document.querySelector("form").onsubmit = async event => {
  event.preventDefault();
  if (session) return;
  const host = ui("host").value.trim().toLowerCase();
  const pool = ui("pool").value.trim();
  const topic = ui("topic").value;
  const match = host.match(/^[a-z0-9-]+\.iot\.([a-z]{2}(?:-[a-z]+)+-\d)\.amazonaws\.com$/);
  if (!match || !/^[a-z]{2}(?:-[a-z]+)+-\d:[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(pool) ||
      !topic.trim() || /[+#\0]/.test(topic)) {
    state(false,"ホスト名・プール ID・トピックの形式を確認してください。");
    return;
  }
  const current = {controller:new AbortController()};
  session = current;
  ui("log").replaceChildren();
  state(true,"認証中…");
  const fail = () => {
    if (current === session) stop("接続できません。接続先と購読権限を確認してください。");
  };
  try {
    const url = await signedUrl(host,match[1],pool,current.controller.signal);
    if (session !== current) return;
    state(true,"接続中…");
    const client = current.client = connect(url,{
      clientId:"lab-"+crypto.randomUUID(),timerVariant:"native",reconnectPeriod:0,connectTimeout:15000,clean:true
    });
    client.on("error",fail);
    client.on("close",fail);
    client.on("connect",()=>{
      if (session !== current) return;
      client.subscribe(topic,{qos:0},(err,grants)=>{
        if (session !== current) return;
        if (err || grants?.[0]?.qos !== 0) return fail();
        state(true,"AWS IoT 購読中");
      });
    });
    client.on("message",(name,bytes)=>{
      if (current === session) show(name,new TextDecoder().decode(bytes.subarray(0,4096)));
    });
  } catch { fail(); }
};
state(false,"待機中");

