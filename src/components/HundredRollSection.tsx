import { useEffect, useRef, useState } from 'react';
import type { FortuneEntry, FortuneKey } from '../types/omikuji';
import { FORTUNE_TABLE, isRareOrSpecial } from '../core/fortunes';
import { rollHundred, type HundredRollResult } from '../core/lottery';
import { PrayerStage } from './PrayerStage';

const HUNDRED_PRAYER_LINES = [
  '百回分の鈴を鳴らしています…',
  'もこもこのひつじ雲を集めています…',
  '朱印を並べて運勢を数えています…',
  'もうすぐ百札を結びます…',
] as const;

type RollFilter = 'all' | 'rare_plus' | 'ultra';

interface HundredRollSectionProps {
  discoveredKeys: Set<FortuneKey>;
  onDiscoverMany: (keys: FortuneKey[]) => void;
  onApplyToImage: (fortune: FortuneEntry) => void;
  onApplyToSimple: (fortune: FortuneEntry) => void;
}

export function HundredRollSection({
  discoveredKeys,
  onDiscoverMany,
  onApplyToImage,
  onApplyToSimple,
}: HundredRollSectionProps) {
  const [isPraying, setIsPraying] = useState(false);
  const [result, setResult] = useState<HundredRollResult | null>(null);
  const [selected, setSelected] = useState<{ fortune: FortuneEntry; index: number | null } | null>(null);
  const [filter, setFilter] = useState<RollFilter>('all');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleStartHundred = () => {
    if (isPraying) return;
    setIsPraying(true);
    setSelected(null);

    timerRef.current = window.setTimeout(() => {
      const batch = rollHundred();
      setResult(batch);
      onDiscoverMany(batch.uniqueKeys);
      setIsPraying(false);
      timerRef.current = null;
    }, 5000);
  };

  const filteredRolls = result
    ? result.rolls
        .map((fortune, index) => ({ fortune, index }))
        .filter(({ fortune }) => {
          if (filter === 'ultra') return fortune.rarity === 'ultra';
          if (filter === 'rare_plus') return isRareOrSpecial(fortune);
          return true;
        })
    : [];

  return (
    <section
      id="hundred-roll"
      className="mx-auto max-w-6xl scroll-mt-20 border-t border-[#d4c6aa] px-4 py-10 sm:px-6 md:py-14"
      aria-labelledby="hundred-section-heading"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#586070]">
            03. AI通信ゼロ・一気に100回抽選
          </p>
          <h2 id="hundred-section-heading" className="mt-0.5 font-serif text-2xl font-bold text-[#1b2a47] sm:text-3xl">
            100連祈祷
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-[#4e5666]">
            100回まとめて抽選し、レアな運勢を探せます。気に入った札を選ぶと、再抽選せずに画像おみくじや簡易おみくじとして開けます。
          </p>
        </div>

        <button
          type="button"
          disabled={isPraying}
          onClick={handleStartHundred}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-[#1b2a47] bg-[#fcf8ee] px-6 text-sm font-bold text-[#1b2a47] transition-colors hover:bg-[#1b2a47] hover:text-white disabled:cursor-not-allowed disabled:opacity-55"
        >
          {isPraying ? '百連祈祷中…' : '100連祈祷をひく'}
        </button>
      </div>

      {isPraying && (
        <PrayerStage
          title="百連祈祷中…"
          messages={HUNDRED_PRAYER_LINES}
          showHundredBadge
          showFiveSecondBar
        />
      )}

      {selected && !isPraying && (
        <div
          role="region"
          aria-label="選択中の運勢アクション"
          className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#1b2a47] bg-[#eef2f8] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div>
            <p className="text-xs font-medium text-[#586070]">
              {selected.index !== null ? `#${selected.index + 1} の札を選択中` : '集計表から選択中'} ·{' '}
              {selected.fortune.rarityLabel} · 確率 {selected.fortune.probLabel}
            </p>
            <p className="mt-0.5 font-serif text-xl font-bold text-[#1b2a47]">
              {selected.fortune.name}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onApplyToImage(selected.fortune)}
              className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#b43427] px-5 text-sm font-bold text-white transition-colors hover:bg-[#8f2419]"
            >
              再抽選せず画像おみくじで生成
            </button>
            <button
              type="button"
              onClick={() => onApplyToSimple(selected.fortune)}
              className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#1b2a47] px-5 text-sm font-bold text-white transition-colors hover:bg-[#111c33]"
            >
              簡易札に適用
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
        {/* 集計テーブル（全15種） */}
        <div className="overflow-hidden rounded-2xl border border-[#d4c6aa] bg-[#fcf8ee] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#e5d9bf] bg-[#ede4d0]/70 px-4 py-3 text-xs font-bold text-[#1b2a47]">
            <span>全15種の集計</span>
            {result && (
              <span className="tabular-nums text-[#586070]">
                激レア{result.ultraCount} · レア{result.rareCount} · 特殊{result.specialCount} · 通常{result.normalCount}
              </span>
            )}
          </div>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#e5d9bf] text-xs text-[#586070]">
                <th className="px-4 py-2.5 text-left font-medium">運勢名</th>
                <th className="px-3 py-2.5 text-right font-medium">確率</th>
                <th className="px-4 py-2.5 text-right font-medium">回数</th>
              </tr>
            </thead>
            <tbody>
              {FORTUNE_TABLE.map((entry) => {
                const discovered = discoveredKeys.has(entry.key);
                const count = result ? result.counts[entry.key] : null;
                const nameColor = !discovered
                  ? 'text-[#7c7669]'
                  : entry.rarity === 'ultra'
                  ? 'text-[#9c7116] font-bold'
                  : entry.rarity === 'rare'
                  ? 'text-[#b43427] font-bold'
                  : entry.rarity === 'special'
                  ? 'text-[#51487a] font-bold'
                  : 'text-[#1b2a47]';

                return (
                  <tr
                    key={entry.key}
                    className={`border-b border-[#ece3d1] last:border-none ${
                      count && count > 0 && isRareOrSpecial(entry) ? 'bg-[#f5ebd0]/45' : ''
                    }`}
                  >
                    <td className={`px-4 py-2 ${nameColor}`}>
                      {discovered ? (
                        <button
                          type="button"
                          onClick={() => setSelected({ fortune: entry, index: null })}
                          className="text-left underline decoration-[#1b2a47]/25 underline-offset-2 hover:decoration-[#b43427]"
                        >
                          {entry.name}
                        </button>
                      ) : (
                        <span className="tracking-widest">？？？</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right text-xs text-[#586070] tabular-nums">
                      {entry.probLabel}
                    </td>
                    <td className="px-4 py-2 text-right text-xs font-bold text-[#1b2a47] tabular-nums">
                      {count !== null ? `${count}回` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 100件一覧グリッド */}
        <div className="lg:col-span-7">
          {result ? (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-bold text-[#1b2a47] tabular-nums">
                  抽選結果 100件（表示 {filteredRolls.length}件）
                </p>
                <div
                  role="group"
                  aria-label="結果絞り込み"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#d4c6aa] bg-[#ede4d0] p-1"
                >
                  {(
                    [
                      ['all', 'すべて'],
                      ['rare_plus', 'レア・特殊'],
                      ['ultra', '激レア'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      aria-pressed={filter === key}
                      className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors ${
                        filter === key
                          ? 'bg-[#fcf8ee] text-[#1b2a47] shadow-sm'
                          : 'text-[#586070] hover:text-[#1b2a47]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRolls.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#c9bba0] bg-[#fcf8ee] px-6 py-10 text-center text-sm text-[#586070]">
                  今回の100回には該当するレア運勢がありませんでした。もう一度挑戦してみてください。
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {filteredRolls.map(({ fortune, index }) => {
                    const isSelected = selected?.index === index;
                    const chipStyle =
                      fortune.rarity === 'ultra'
                        ? 'border-[#a67c22] bg-[#f5ebd0] text-[#6d4f0f]'
                        : fortune.rarity === 'rare'
                        ? 'border-[#c46a5e] bg-[#f8eae7] text-[#7c2219]'
                        : fortune.rarity === 'special'
                        ? 'border-[#51487a] bg-[#ece8f6] text-[#433b66]'
                        : 'border-[#d4c6aa] bg-[#fcf8ee] text-[#1e2430]';

                    return (
                      <button
                        key={index}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelected({ fortune, index })}
                        className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center leading-tight transition-transform active:scale-[0.98] ${chipStyle} ${
                          isSelected ? 'ring-2 ring-[#1b2a47] ring-offset-1' : ''
                        }`}
                      >
                        <span className="text-[10px] opacity-70 tabular-nums">#{index + 1}</span>
                        <span className="mt-0.5 text-[10.5px] font-bold tracking-tight whitespace-nowrap sm:text-[11px]">
                          {fortune.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#c9bba0] bg-[#fcf8ee]/65 px-6 py-12 text-center">
              <p className="font-serif text-lg font-bold text-[#1b2a47]">
                百枚の札を一気に開きましょう
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#586070]">
                激レア4種（合計1.6%）・レア5種（合計6.3%）・毛玉警報（2.1%）がどこに潜んでいるか探して、お気に入りの札だけ画像化できます。
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
