# 引継ぎ：ひつじのおみくじ2027

現在地は非公開のSTATUS.md、運用はREADME.md。

## 最終仕様
- 「画像おみくじを引く」で抽選＋AI画像1枚。モック試作・簡易札・簡易おみくじは削除。
- 無料100連祈祷・図鑑・画像履歴・保存/共有/拡大を保持。100連/図鑑から明示的に画像生成を選ぶ時だけAPIを使用。
- 激レア4種0.7%、レア10種4.8%、特殊6種4.5%、通常5種90%の全25種。src/core/fortunes.tsを正本とする。
- 承認名4件：まさか、アルパカ!?／オオカミ接近中／脱走ひつじの大冒険／毛玉のいたずら。他16件は指定どおり。
- src/core/promptBuilder.tsに全25種の美術・文章指示。和紙/木版画・2:3の基本プロンプトは維持。
- 旧画像履歴の名前/確率は保存時のものを表示。図鑑は通常5種を引き継ぎ、新20種は未発見から。
- 生成失敗でも運勢を表示し、自動再試行しない。

## API・公開
- Pages: https://kns3k8642-jpg.github.io/hitsuji-omikuji-2027-openai/
- Repo: https://github.com/kns3k8642-jpg/hitsuji-omikuji-2027-openai
- Worker: https://hitsuji-omikuji-2027-openai.kns-3k8642.workers.dev
- Images API: gpt-image-2.5-flare / medium / 1024x1536 / PNG / n=1。
- 全体500回・同じブラウザ20回。API送信前に単一SQLite DOで原子的予約。失敗/不明も枠を戻さない。本人認証はしない仕様（了承済み）。
- DO名/namespace/クラス/インスタンス/HMACキーを変えない。元の3回分も保持。
- 全3SecretはCloudflareに登録済み。ADMIN_TOKEN/QUOTA_HMAC_KEYの控えはWindows資格情報マネージャー service app-hitsuji-omikuji-2027-openai。
- APIキー・生IP・入力・生成画像をサーバーログ/永続ストレージに保存しない。DOはHMAC識別子、回数、リクエストID、usage合計のみ。
- APIリクエストはfortuneKey/userInputだけ。サーバーが検証・プロンプト構築し固定設定で送信。
- Cloudflare再ログインにはdevice認証を使用。通常OAuthは環境で戻り待ちが停止した。

## 終了
- 2027-02-01 0:00 JSTにWorker受付停止・アプリ終了画面。
- GitHub標準トークンのジョブで、期限後に終了ページだけをデプロイし、元のアプリ/画像素材の配信を終了。追加PAT不要。
- Pages設定や公開repoは削除しない。schedule/CDNによる置換遅延はあり得るが、課金APIはサーバー時刻で遮断。

## 検証・未確認
- 25種コア5件、Worker6シナリオ、両型チェック、build/dry-run成功。
- UI390x844/1440x900：不要タブなし、直接生成、連打1送信、100連無料、保存/拡大無料、失敗時運勢保持、上限後100連継続、旧履歴維持、25種図鑑をモック通信で確認。
- 移行時の実API3枚成功。合計$0.04429、平均$0.0147633、同程度の入力なら200枚約$2.95/500枚約$7.38（返却usage算定、請求確定額ではない）。
- 25種版の実画像は追加課金せず未生成。全25プロンプトはモック/構築テストで確認。日本語描画・字数・入力反映には生成の揺れがある。実機共有は未確認。
- 原本ZIP・素材は保存。旧ソース草稿public/assets/aistudio/は配信・Gitから除外。
