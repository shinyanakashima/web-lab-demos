# Web Lab
[ブラウザー実験室](https://shinyanakashima.github.io/web-lab-demos/)

main の docs を GitHub Pages で公開します。ローカルでは python -m http.server 8000 --directory docs を実行します。
Vue の更新時は vue-src で npm ci の後に npm run build -- --base ./ --outDir ../docs/Vue/v3/hello-world を実行します。

画像と IFC は利用者が選ぶファイルをブラウザーで処理します。外部 CDN からライブラリやモデルを取得するデモがあります。端末 API の対応状況は環境に依存します。画面サンプルには静的なモックも含みます。

IFC デモは [M.Shohara のサンプル](https://github.com/shohara/ifcloader-sample) に基づきます。[ライセンスと依存関係](docs/IFC/ifcloader-demo-three/README.md) を参照してください。
