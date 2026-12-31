import { Download } from 'lucide-react';

interface FooterProps {
  sourceDownloadAvailable: boolean;
}

export function Footer({ sourceDownloadAvailable }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#d4c6aa] bg-[#ede4d0]/55 pb-20 pt-10 md:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5 text-sm text-[#4c5463]">
          <p className="font-serif text-base font-bold text-[#1b2a47]">ひつじのおみくじ 2027</p>
          <p className="text-xs font-bold">公開期間：2027年1月31日まで（2月1日 0:00 日本時間に終了）</p>
          <p className="text-xs leading-relaxed">
            入力された任意テキスト・生成画像を当方のサーバーへ永続保存することはありません。画像履歴（最新30枚）と運勢図鑑はこのブラウザ内のみに保存されます。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#1b2a47]">
          <a href="#image-omikuji" className="hover:text-[#b43427] hover:underline underline-offset-4">
            画像おみくじ
          </a>
          <a href="#simple-omikuji" className="hover:text-[#b43427] hover:underline underline-offset-4">
            簡易おみくじ
          </a>
          <a href="#hundred-roll" className="hover:text-[#b43427] hover:underline underline-offset-4">
            100連祈祷
          </a>
          <a href="#collection" className="hover:text-[#b43427] hover:underline underline-offset-4">
            図鑑・履歴
          </a>
          {sourceDownloadAvailable && (
            <a
              href="/api/download-source"
              download="hitsuji-omikuji-2027-source.zip"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#1b2a47] bg-[#fcf8ee] px-3.5 py-1.5 font-bold text-[#1b2a47] transition-colors hover:bg-[#1b2a47] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              ソースZIP
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
