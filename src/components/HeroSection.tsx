interface HeroSectionProps {
  discoveredCount: number;
  totalFortunes: number;
}

const HERO_ART = `${import.meta.env.BASE_URL}src/assets/images/hero_sheep_woodblock_1798701758175.jpg`;

export function HeroSection({ discoveredCount, totalFortunes }: HeroSectionProps) {
  const completion = Math.round((discoveredCount / totalFortunes) * 100);

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 md:pb-14 md:pt-12"
      aria-labelledby="hero-title"
    >
      <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider text-[#586070] sm:text-sm">
            <span className="font-serif font-bold text-[#b43427]">令和九年</span>
            <span aria-hidden="true">·</span>
            <span>2027年・未年新春</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">全{totalFortunes}種</span>
          </div>

          <h1
            id="hero-title"
            className="font-serif text-[clamp(2.15rem,5vw,3.6rem)] font-extrabold leading-[1.15] tracking-tight text-[#1b2a47]"
          >
            和紙と羊の、
            <br />
            ひと笑いする初詣。
          </h1>

          <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[#3e4656] sm:text-base">
            家族や友人、職場のひと遊びに。お名前や趣味をそっと添えれば、木版画風のオリジナルおみくじが完成します。AIを使わない簡易おみくじや100連祈祷、運勢図鑑もそのまま楽しめます。
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <a
              href="#image-omikuji"
              className="inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-xl bg-[#b43427] px-7 py-3 text-[15px] font-bold tracking-wide text-white shadow-sm transition-colors hover:bg-[#8f2419]"
            >
              画像おみくじを引く
            </a>
            <a
              href="#simple-omikuji"
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap text-sm font-bold text-[#1b2a47] underline decoration-[#1b2a47]/35 underline-offset-4 transition-colors hover:text-[#b43427] hover:decoration-[#b43427]"
            >
              通信なしの簡易おみくじへ
            </a>
          </div>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-[#d4c6aa] pt-5 text-[#1b2a47]">
            <div>
              <dt className="text-xs text-[#586070]">激レア・レア・特殊</dt>
              <dd className="mt-0.5 font-serif text-xl font-bold tabular-nums sm:text-2xl">10%</dd>
            </div>
            <div>
              <dt className="text-xs text-[#586070]">通常運勢</dt>
              <dd className="mt-0.5 font-serif text-xl font-bold tabular-nums sm:text-2xl">90%</dd>
            </div>
            <div>
              <dt className="text-xs text-[#586070]">図鑑コンプリート</dt>
              <dd className="mt-0.5 font-serif text-xl font-bold tabular-nums sm:text-2xl">
                {discoveredCount}/{totalFortunes}
                <span className="ml-1 font-sans text-xs font-medium text-[#586070]">
                  ({completion}%)
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full overflow-hidden rounded-2xl border border-[#d4c6aa] bg-[#fcf8ee] p-3">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#ede4d0] lg:h-full">
              <img
                src={HERO_ART}
                alt="令和九年・未年 新春の富士と紅梅、金箔の雲に乗る白い羊の木版画"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
