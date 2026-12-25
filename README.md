# Web Lab
[ブラウザー実験室](https://shinyanakashima.github.io/web-lab-demos/)

main の docs を GitHub Pages で公開します。ローカルでは python -m http.server 8000 --directory docs を実行します。
Vue の更新時は vue-src で npm ci の後に npm run build -- --base ./ --outDir ../docs/Vue/v3/hello-world を実行します。

画像と IFC は利用者が選ぶファイルをブラウザーで処理します。外部 CDN からライブラリやモデルを取得するデモがあります。端末 API の対応状況は環境に依存します。画面サンプルには静的なモックも含みます。

IFC デモは [M.Shohara のサンプル](https://github.com/shohara/ifcloader-sample) に基づきます。[ライセンスと依存関係](docs/IFC/ifcloader-demo-three/README.md) を参照してください。

## 更新前の確認

Python 3 と Node.js がある環境で python tests/check.py を実行します。HTML 内のローカルリンク、JavaScript の構文、JSON、主要なサンプルファイルを検査します。外部 CDN や実機との通信は検査対象外です。main への反映時は GitHub Actions で検査してから docs を公開します。

IFC の hello.html と viewer/ は共通のビューアへ移動します。pavilion.ifc は IfcOpenShell で生成した架空のモデルです。

## MQTT 受信モニター

[受信モニター](https://shinyanakashima.github.io/web-lab-demos/AWS/IoT/) は旧 Cognito サンプル2本の共通画面です。模擬受信は外部接続なしで動作します。
実接続には、ゲスト購読を許可した既存の Cognito Identity Pool と AWS IoT Core エンドポイント、購読対象のトピックが必要です。ワイルドカード、送信、自動再接続には対応していません。実際の AWS 環境での接続は未検証です。

ソースは iot-src/client.js です。iot-src で npm ci と npm run build を実行し、生成された docs/AWS/IoT/client.js とライセンス表示を一緒にコミットします。
ローカルサーバーを起動し、Chrome のある環境で node iot-src/smoke.cjs を実行します。Cognito と MQTT の応答はテスト内で模擬します。
