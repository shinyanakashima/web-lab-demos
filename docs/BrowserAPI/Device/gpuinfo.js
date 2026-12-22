let canvas = document.getElementById("main");
let gl = canvas.getContext("experimental-webgl");

let renderInfo = gl?.getExtension("WEBGL_debug_renderer_info");
if (renderInfo != null) {
    let vendor = gl.getParameter(renderInfo.UNMASKED_VENDOR_WEBGL);
    let renderer = gl.getParameter(renderInfo.UNMASKED_RENDERER_WEBGL);

    document.write(`vendor:${vendor}`);
    document.write("<hr>")
    document.write(`renderer:${renderer}`);
} else {
    document.write("GPU 情報を取得できません");
}
