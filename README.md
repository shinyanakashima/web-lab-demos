# Web Lab
[ブラウザー実験室](https://shinyanakashima.github.io/web-lab-demos/)

main の docs を GitHub Pages で公開します。ローカルでは python -m http.server 8000 --directory docs を実行します。
Vue の更新時は vue-src で npm ci の後に npm run build -- --base ./ --outDir ../docs/Vue/v3/hello-world を実行します。

画像と IFC は利用者が選ぶファイルをブラウザーで処理します。外部 CDN からライブラリやモデルを取得するデモがあります。端末 API の対応状況は環境に依存します。画面サンプルには静的なモックも含みます。

IFC デモは [M.Shohara のサンプル](https://github.com/shohara/ifcloader-sample) に基づきます。[ライセンスと依存関係](docs/IFC/ifcloader-demo-three/README.md) を参照してください。

## 更新前の確認

Python 3 と Node.js がある環境で python tests/check.py を実行します。HTML 内のローカルリンク、JavaScript の構文、JSON、主要なサンプルファイルを検査します。外部 CDN や実機との通信は検査対象外です。main への反映時は GitHub Actions で検査してから docs を公開します。

IFC の hello.html と viewer/ は共通のビューアへ移動します。pavilion.ifc は IfcOpenShell で生成した架空のモデルです。
