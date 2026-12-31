# 移行引継ぎ（2026-12-31）

最初に `STATUS.md`、運用は `README.md` を参照。

## 実装
- `worker/src/index.ts`: strict入力、固定OpenAI Images API、HMAC、限定CORS、管理Bearer、送信前予約、自動再試行なし。
- `worker/src/quota.ts`: 単一SQLite DOのtransaction、全体500/ブラウザ20、同一接続元6回/分、15秒間隔、in-flight/リクエストIDロック、usage合計。入力・画像保存なし。
- `src/services/imageApi.ts`: fortuneKey/userInputだけ送信、localStorageランダム識別子、UUID再送防止、200秒待機上限。モックの既存経路は維持。
- 既存プロンプト・確率・抽選・アニメーション・Canvas・履歴の実装は維持。
- Pagesサブパス素材URL対応。画像履歴もobject-contain、既存表示は2:3。
- `server.ts`は無料プレビュー専用。有料APIを別経路で呼べない。
- `.github/workflows/`: 手動Pages公開、期限後Pages削除の定期ジョブ（公開承認後に登録）。Worker APIは期限時刻で独立停止。

## 重要な確定判断
- ユーザー回答：500回（テストを含む）、ブラウザごと20回。データ削除・別端末による回避は許容。
- 失敗/不明も枠消費。実請求はOpenAIダッシュボード、応答usage算定値と区別。
- LIVE_ENABLED=true。Worker/全3Secret公開設定済み。Cloudflareはdevice認証で利用可能。承認済み実API3枚が成功し、全体枠は残り497。
- 公開終了2027-02-01 0:00 JSTに確定（1月31日いっぱい）。
- GitHub CLIはkns3k8642-jpg認証済み。新規repo候補hitsuji-omikuji-2027-openai。同名は作成直前に再確認。

## 検証と再開
- 既存6テスト、ルート/Worker型チェック、build成功。
- workerd実SQLite: 550同時予約で500受付、再起動後維持、ブラウザ20、再送・連打・接続元制限、停止/再開、APIモック/usage/入力拒否/管理認証、失敗時枠消費を検証。
- ローカルブラウザ: スマホ390x844/PC1440x900、サブパス素材、無料AI通信ゼロ、モック生成/履歴書込/保存/拡大/失敗フォールバック、liveモック連打1回を検証。
- 実API・日本語品質・実請求・公開・実機共有は未確認。公開前静的重点チェックはSTATUSの最終記録を参照。
- テスト追加の2件の不整合は修正済み: Workerのredirect:errorは互換性flagが必要なのでmanualへ、DO由来responseはCORSヘッダー変更前に複製。
- 既存esbuildとVite8のpeer不一致はesbuild0.28へ更新して解決。lockファイル生成済み。
- 原本バックアップはCodex作業フォルダ `work/original/`。元ZIP/素材は変更していない。

## 公開済み
- Pages: https://kns3k8642-jpg.github.io/hitsuji-omikuji-2027-openai/
- Worker: https://hitsuji-omikuji-2027-openai.kns-3k8642.workers.dev
- PagesのVITE_API_BASE_URLは設定済み、Actions 52928658720成功。
- 管理API200。実API3枚成功・残り497を確認。
- ADMIN_TOKEN/QUOTA_HMAC_KEYの控えはWindows資格情報マネージャー(service app-hitsuji-omikuji-2027-openai)。取得・管理例はREADME。値は公開していない。

- 終了ジョブは追加PAT不要へ変更。標準GITHUB_TOKENで期限後に終了ページのみデプロイし、元アプリ/画像の配信を終了。Pages設定・公開repoは残る。
- 実測usage算定: 3枚合計$0.04429、平均$0.0147633、200枚約$2.95、500枚約$7.38。請求確定額とは区別。4枚目以降の有料テストは行わない。
