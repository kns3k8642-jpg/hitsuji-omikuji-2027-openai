export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#d4c6aa] bg-[#f6f0e3]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        <a
          href="#top"
          className="whitespace-nowrap shrink-0 font-serif text-lg font-bold tracking-wide text-[#1b2a47] sm:text-xl"
        >
          ひつじのおみくじ 2027
        </a>

        <nav
          aria-label="主要セクション"
          className="hidden items-center gap-6 text-sm font-medium text-[#3c4556] md:flex"
        >
          <a
            href="#image-omikuji"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1b2a47] hover:underline underline-offset-4"
          >
            画像おみくじ
          </a>
          <a
            href="#simple-omikuji"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1b2a47] hover:underline underline-offset-4"
          >
            簡易おみくじ
          </a>
          <a
            href="#hundred-roll"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1b2a47] hover:underline underline-offset-4"
          >
            100連祈祷
          </a>
          <a
            href="#collection"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1b2a47] hover:underline underline-offset-4"
          >
            図鑑・履歴
          </a>
        </nav>

        <div className="shrink-0">
          <a
            href="#image-omikuji"
            className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-lg bg-[#b43427] px-4 py-2 text-xs font-bold tracking-wide text-white transition-colors hover:bg-[#8f2419] sm:text-sm"
          >
            おみくじを引く
          </a>
        </div>
      </div>
    </header>
  );
}
