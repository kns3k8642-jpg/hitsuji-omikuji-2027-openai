import type { FortuneEntry, FortuneKey } from '../types/omikuji';
import { FORTUNE_TABLE } from '../core/fortunes';

const TIER_ART: Record<string, string> = {
  ultra: `${import.meta.env.BASE_URL}src/assets/images/tier_ultra_sheep_1798701758784.jpg`,
  rare: `${import.meta.env.BASE_URL}src/assets/images/tier_rare_sheep_1798701759144.jpg`,
  special: `${import.meta.env.BASE_URL}src/assets/images/tier_kedama_sheep_1798701760828.jpg`,
};

interface EncyclopediaSectionProps {
  discoveredKeys: Set<FortuneKey>;
  onSelectForSimple: (fortune: FortuneEntry) => void;
  onSelectForImage: (fortune: FortuneEntry) => void;
}

export function EncyclopediaSection({
  discoveredKeys,
  onSelectForSimple,
  onSelectForImage,
}: EncyclopediaSectionProps) {
  const count = discoveredKeys.size;
  const total = FORTUNE_TABLE.length;
  const percent = Math.round((count / total) * 100);

  return (
    <div id="collection" className="scroll-mt-20">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#586070]">04. コレクション</p>
          <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#1b2a47] sm:text-3xl">
            運勢図鑑
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-serif text-lg font-bold text-[#1b2a47] tabular-nums">
              {count} / {total}種 · {percent}%
            </p>
            <div className="mt-1 h-2 w-40 overflow-hidden rounded-full bg-[#e3d7be]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b43427] to-[#d8b04f] transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* レアリティ別の美術紹介（生成済み木版画アセットを活用） */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            key: 'ultra',
            title: '激レア · 1.6%',
            desc: '羊界の特異点など4種。金箔と星雲の特別意匠。',
          },
          {
            key: 'rare',
            title: 'レア · 6.3%',
            desc: 'もふもふ大革命など5種。独自の世界観と躍動感。',
          },
          {
            key: 'special',
            title: '特殊 · 2.1%',
            desc: '毛玉警報。吉凶では測れない愛嬌と笑いの一年。',
          },
        ].map((tier) => (
          <div
            key={tier.key}
            className="flex items-center gap-3.5 rounded-2xl border border-[#d4c6aa] bg-[#fcf8ee] p-3"
          >
            <img
              src={TIER_ART[tier.key]}
              alt={tier.title}
              referrerPolicy="no-referrer"
              className="h-16 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="font-serif text-sm font-bold text-[#1b2a47] tabular-nums">{tier.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-[#586070]">{tier.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FORTUNE_TABLE.map((entry) => {
          const discovered = discoveredKeys.has(entry.key);
          const surfaceClass = !discovered
            ? 'border-[#d4c6aa] bg-[#ede4d0]/45'
            : entry.rarity === 'ultra'
            ? 'border-[#a67c22] bg-[#faf1d7]'
            : entry.rarity === 'rare'
            ? 'border-[#c46a5e] bg-[#fbf0ed]'
            : entry.rarity === 'special'
            ? 'border-[#51487a] bg-[#efecf8]'
            : 'border-[#d4c6aa] bg-[#fcf8ee]';

          return (
            <div
              key={entry.key}
              className={`flex flex-col justify-between rounded-2xl border p-4 ${surfaceClass}`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs text-[#586070]">
                  <span
                    className={
                      discovered && entry.rarity === 'ultra'
                        ? 'font-bold text-[#9c7116]'
                        : discovered && entry.rarity === 'rare'
                        ? 'font-bold text-[#b43427]'
                        : discovered && entry.rarity === 'special'
                        ? 'font-bold text-[#51487a]'
                        : 'font-medium'
                    }
                  >
                    {entry.rarityLabel}
                  </span>
                  <span className="tabular-nums">確率 {entry.probLabel}</span>
                </div>

                <h3
                  className={`mt-1.5 font-serif text-lg font-bold ${
                    discovered ? 'text-[#1b2a47]' : 'tracking-widest text-[#7c7669]'
                  }`}
                >
                  {discovered ? entry.name : '？？？'}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-[#586070]">
                  {discovered ? entry.motif : 'おみくじや100連祈祷で発見すると解放されます'}
                </p>
              </div>

              {discovered && (
                <div className="mt-4 flex gap-2 border-t border-[#d4c6aa]/60 pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectForSimple(entry)}
                    className="min-h-[36px] flex-1 rounded-lg border border-[#1b2a47]/35 bg-white px-2.5 text-xs font-bold text-[#1b2a47] transition-colors hover:bg-[#1b2a47] hover:text-white"
                  >
                    簡易札
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectForImage(entry)}
                    className="min-h-[36px] flex-1 rounded-lg bg-[#b43427] px-2.5 text-xs font-bold text-white transition-colors hover:bg-[#8f2419]"
                  >
                    画像生成
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
