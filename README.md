# ひつじのおみくじ 2027

和紙・木版画のデザインを維持した、全25種のおみくじです。画像生成・無料100連祈祷・図鑑・画像履歴に絞りました。モック試作と簡易札の画面はありません。
フロントはGitHub Pages、AIバックエンドはCloudflare Workers + SQLite Durable Objectsを使用します。
**フロント・Workerを公開済み。実APIテスト3枚が成功しました。** 終了は2027年1月31日いっぱい（2月1日0:00 JST）。

- アプリ: https://kns3k8642-jpg.github.io/hitsuji-omikuji-2027-openai/
- ソース: https://github.com/kns3k8642-jpg/hitsuji-omikuji-2027-openai
- API: https://hitsuji-omikuji-2027-openai.kns-3k8642.workers.dev

## ローカル起動・検証

Node.js 24を使用します。初回はルートで `npm ci --ignore-scripts`、`worker/`でも同じコマンドを実行します。
`起動.bat` をダブルクリック、または `npm run dev` で http://127.0.0.1:3000 を開きます。終了はCtrl+C。
「画像おみくじを引く」で抽選とAI画像生成を1回行います。ローカルExpressはプレビュー専用で、Workerを設定しない限り有料生成を実行しません。

```sh
npm test                      # 25種の確率・全抽選値・プロンプト等5件
npm run lint                  # フロント・開発サーバー型チェック
npm run build                 # フロントとローカルサーバー
npm run build:static          # Pages向け dist/
cd worker
npm run lint                  # Worker型チェック
npm test                      # workerd + SQLite DO、すべて外部通信モック
npx wrangler deploy --dry-run # 公開せずパッケージ検証
```

Workerテストには同梱WranglerのMiniflareを使用します。テスト状態は `worker/work/` 内です。本番カウンターには触れません。
ローカルWorkerを使う場合は `npx wrangler dev`、フロントに `VITE_API_BASE_URL=http://localhost:8787` を設定し、CORSをローカルoriginへ合わせます。本番Secretをローカルへコピーせずダミー値を使ってください。

## 設定・公開

公開先：新規リポジトリ `kns3k8642-jpg/hitsuji-omikuji-2027-openai`、公開Pages `/hitsuji-omikuji-2027-openai/`。
同名既存リポジトリがあれば作成・上書きを止めます。既存おみくじ案件は更新しません。

1. GitHub CLI認証を確認し、公開承認後に新規publicリポジトリへ送ります。PagesはActions方式で有効化します。
2. `worker/` で `npx wrangler login --device --use-keyring --scopes account:read user:read workers:write workers_scripts:write workers_routes:write`。Cloudflare本人アカウントを確認します。通常のlocalhostコールバックでCLIが完了しない場合にもデバイス認証を使えます。
3. 初回の `npm run deploy` は `LIVE_ENABLED=false` のまま実施。SecretがなくてもAI生成は停止します。
4. 下記Secretを対話入力で登録します。キーをチャット・ファイル・GitHubに貼り付けないでください。

```sh
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put QUOTA_HMAC_KEY
npx wrangler secret put ADMIN_TOKEN
```

`QUOTA_HMAC_KEY` と `ADMIN_TOKEN` は別々の暗号学的ランダム値を登録済みです。ローカルの控えはWindows資格情報マネージャーのservice `app-hitsuji-omikuji-2027-openai`、account名は各Secret名に保管しました。ファイルやログに値は保存していません。再登録時は既存値を使い、特にHMACキーを作り直さないでください。
OpenAIはこのアプリ専用Project/APIキーを推奨。API利用の課金設定・画像モデルの利用権限/組織確認はOpenAI側で必要です。

5. 発行されたWorker URLをGitHub Repository variable `VITE_API_BASE_URL`へ設定。Pagesワークフローを手動実行します。
   公開終了ジョブはGitHub標準のGITHUB_TOKENだけで動作します。追加PATは不要です。期限後は終了ページだけを新たに配信し、アプリJS・画像素材を配信対象から外します。Pages設定・ソースリポジトリ自体の削除ではありません。
6. 有料テスト承認後、`worker/wrangler.toml` の `LIVE_ENABLED="true"` として再デプロイします。
7. 承認された3枚をアプリから生成。全体500枠に計上し、usageと日本語の品質を確認。未承認の追加テストや自動再試行はしません。

## 利用制限・データ

- 全体500回、同じブラウザ10回。利用者が別端末へ移る/データを消すと個別識別は変わります（了承済み仕様）。本人認証ではありません。
- `localStorage` のランダムIDをWorkerでHMAC化。IPも同様にHMAC化し同一接続元6回/分、同一ブラウザ15秒間隔、生成中ロックを実施します。共有回線にも制限が及びます。
- 同一のDOインスタンスで**API送信前に原子的予約**。API失敗・タイムアウト・応答不明でも枠を戻しません。再送IDは恒久的に拒否し、再デプロイ/再読込でリセットしません。
- リクエストは運勢キーと4項目の任意入力のみ。プロンプトは既存共通関数をサーバー側で構築。モデル・画質・サイズ・PNG・1枚はサーバー側指定です。
- OpenAIへのPOSTは1回、180秒で中断、リダイレクト追従なし、再試行なし。中断でもOpenAI側処理や課金が発生する場合があるため返金・枠返却しません。
- 入力テキストや画像はWorker/DOに保存せず、ログ出力もしません。DOは回数、HMAC識別子、リクエストID、モデル別トークン合計だけを保存します。OpenAI側のデータ取扱いは同社ポリシー・契約に従います。
- 名前などが画像に描かれれば、端末内画像履歴にも残ります。履歴・図鑑は従来どおりブラウザ内です。
- 無料100連祈祷・図鑑・画像履歴・保存/共有/拡大はAI APIを呼びません。上限後も公開期間内は利用できます。100連や図鑑から明示的に「画像生成」を選んだ時のみAPIを使います。履歴の共有はユーザーが選ぶ共有先へ送られます。
- CORSはPagesのoriginに限定。CORSを認証として扱いません。匿名公開APIは第三者にも枠を消費され得ますが、サーバー側全体上限は維持されます。

## 管理・停止・キー更新・再デプロイ

`GET /api/status` は全体の予約済み数・残りを公開します。
`GET /api/admin/status` は `Authorization: Bearer <ADMIN_TOKEN>` が必要です。予約数、応答usage取得数、不明件数、モデル別トークン、既知Flare分の料金計算値を確認できます。
この金額は返却usageからの算定で、**請求確定額ではありません**。不明分や他モデル料金は含みません。
実請求は専用Projectを選んだ https://platform.openai.com/usage とBillingを確認します。反映遅延にも注意してください。

PowerShellで管理者トークンを画面に出さず確認する例：

このPCではWrangler導入済みのkeyringを使い、値を表示せず管理APIを呼び出せます。`worker/`で次を実行します。

```powershell
@'
import {createRequire} from 'node:module';
import {join} from 'node:path';
const require=createRequire(import.meta.url);
const {Entry}=require(join(process.env.APPDATA,'xdg.config','.wrangler','native','keyring','node_modules','@napi-rs','keyring'));
const token=new Entry('app-hitsuji-omikuji-2027-openai','ADMIN_TOKEN').getPassword();
if(!token)throw new Error('ADMIN_TOKEN not found in Windows Credential Manager');
const api='https://hitsuji-omikuji-2027-openai.kns-3k8642.workers.dev';
const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
// 停止は下の1行を有効化。再開は false を true に変更（環境設定・期限・残枠も必要）。
// await fetch(api+'/api/admin/control',{method:'POST',headers,body:JSON.stringify({enabled:false})});
const r=await fetch(api+'/api/admin/status',{headers});
console.log(JSON.stringify(await r.json(),null,2));
'@ | node --input-type=module
```

別PCでは保管先から管理トークンを安全に受け取り、次の方法でも管理できます。

```powershell
$workerUrl = Read-Host 'Worker URL'
$adminToken = Read-Host 'ADMIN_TOKEN' -MaskInput
Invoke-RestMethod "$workerUrl/api/admin/status" -Headers @{Authorization="Bearer $adminToken"}
# 即時停止（すでに送信した生成は取り消せません）
Invoke-RestMethod "$workerUrl/api/admin/control" -Method Post -ContentType 'application/json' -Headers @{Authorization="Bearer $adminToken"} -Body '{"enabled":false}'
# 再開: 同じコマンドで enabled を true に変更。LIVE_ENABLED=true、期限内、残枠が必要です。
Remove-Variable adminToken
```

- 強制停止：Cloudflare管理画面で `LIVE_ENABLED=false`、または設定変更後 `worker/` で `npm run deploy`。
- APIキー更新：`worker/` で `npx wrangler secret put OPENAI_API_KEY`。旧キーをOpenAIで失効。カウンターは維持します。
- フロント更新：承認済みの変更をGitHubへ反映後、Actions「Publish GitHub Pages」を手動実行。
- Worker更新：`worker/` で `npm run lint` → `npm test`（関連変更時）→ `npm run deploy`。
- モデル/画質/サイズ変更：`wrangler.toml` の `OPENAI_IMAGE_*`。サイズ比率を変える場合はプロンプトと表示も要確認。料金単価が違うモデルは管理画面のusageで別途算定します。
- **Worker名・DOクラス/バインディング/namespace・固定インスタンス名・QUOTA_HMAC_KEYを変更しない。DO削除・移行巻き戻しをしない。** 同じ台帳を継続します。
- カウンターリセット機能はありません。MAX_TOTAL_GENERATIONSは最大500、0/不正設定では停止します。

公開終了は **2027-02-01 00:00 JST** を予定しています。Workerはサーバー時刻で拒否し、フロントは終了画面へ移ります。
GitHub Actionsが同時刻以降にアプリ一式を公開終了ページへ置き換えます。追加トークンを使わず既存の公開権限で動作します。Pages設定・公開ソースは残ります。scheduleの遅延・実行失敗やCDNキャッシュで置き換えは遅れる場合がありますが、期限後の課金API受付はWorkerで遮断します。

## 料金・未確認

初期設定：`gpt-image-2.5-flare` / `medium` / `1024x1536` / PNG / n=1。
2026-12-31確認の公式単価は100万tokensあたり入力テキスト$5・入力画像$8・出力画像$30。
公式ガイドの2.5計算器では、このサイズ/画質の出力は343tokens、出力部分$0.01029。入力テキスト分が加算されます。
入力を仮に2,000〜6,000tokensとすると1枚$0.02029〜$0.04029、3枚$0.06087〜$0.12087、200枚$4.058〜$8.058、500枚$10.145〜$20.145（税/為替別）。実測・上限保証ではありません。
実APIテスト3枚すべて成功。入力テキスト848/880/956tokens、出力は各343tokens。返却usageからの算定は各$0.01453/$0.01469/$0.01507、合計$0.04429、平均$0.0147633です。同条件なら200枚約$2.95、500枚約$7.38。請求画面の確定額とは区別します。日本語・運勢名・確率・枠内表示は更新前の運勢3枚を目視確認しました。25種へ更新後は追加課金せず、全プロンプトとAPIモックで確認しています。本文字数や任意入力の反映には揺れがあり、実機の共有操作は未確認です。テストは全体500回に含めました。

公式仕様：
- https://developers.openai.com/api/docs/models/gpt-image-2.5-flare
- https://developers.openai.com/api/reference/resources/images/methods/generate
- https://developers.openai.com/api/docs/guides/image-generation#calculating-costs
- https://developers.cloudflare.com/durable-objects/platform/pricing/

独自サーバーに保存しないことは、OpenAI側が一切保持しないという意味ではありません。

## 25種への更新

激レア4種0.7%、レア10種4.8%、特殊6種4.5%、通常5種90%。通常の大吉17%・吉28%・中吉13%・末吉14%・凶18%は維持しました。名前はユーザー承認の4件（まさか、アルパカ!?／オオカミ接近中／脱走ひつじの大冒険／毛玉のいたずら）を変更し、他は指定どおりです。レア度は出やすさであり、吉凶の順位ではありません。

各運勢に専用の美術・物語指示を設定しました。生成失敗時は抽選結果を画面に残し、自動再試行しません。旧画像履歴は名前と確率を保存時のまま表示します。図鑑は同じキーを維持した通常5種を引き継ぎ、新しい20種は未発見から始まります。APIキー・DOの台帳・HMACキー・500/10の上限は更新でリセットしません。

個人残数は初回の生成前には表示せず、1回目の予約後（次の2回目の前）から「残り9回」を表示します。再読込時は既存のブラウザIDからサーバー残数を取得し、0回になると生成ボタンを停止します。失敗した予約も回数に含みます。冒頭のキャッチコピー見出しは削除し、アプリ名はヘッダーに残しました。


スマホ向け表示整理：ヘッダーの赤い誘導ボタンと冒頭100連リンクを削除し、100連祈祷は画像おみくじの下で案内。サイト上の「無料」と上限総数/ブラウザ上限の説明を非表示にした。個人残数は従来どおり1回利用後から表示。注意は機密情報/送信先の2文、公開期限は冒頭に「1月31日まで」と表示。サーバーの制限/期限は維持。

冒頭の確率/図鑑コンプリート集計を削除。確率一覧は100連コーナーを利用。未解放の図鑑には「100連祈祷で解放できます」の同コーナーへのリンクを表示。抽選・生成・解放のロジックは変更なし。
