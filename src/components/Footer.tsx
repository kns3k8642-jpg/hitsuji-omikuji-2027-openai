export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#d4c6aa] bg-[#ede4d0]/55 pb-20 pt-10 md:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5 text-sm text-[#4c5463]">
          <p className="font-serif text-base font-bold text-[#1b2a47]">ひつじのおみくじ 2027</p>
          <p className="text-xs leading-relaxed">
            画像履歴と図鑑は、このブラウザ内に保存されます。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#1b2a47]">
          <a href="#image-omikuji" className="hover:text-[#b43427] hover:underline underline-offset-4">
            画像おみくじ
          </a>
          <a href="#hundred-roll" className="hover:text-[#b43427] hover:underline underline-offset-4">
            100連祈祷
          </a>
          <a href="#collection" className="hover:text-[#b43427] hover:underline underline-offset-4">
            図鑑・履歴
          </a>
        </div>
      </div>
    </footer>
  );
}
