import type { FortuneEntry, FortuneKey } from '../types/omikuji';

/**
 * 全15種類の共通抽選テーブル（単一の信頼できる定義）。
 * 1〜10,000の一様乱数で確率を厳密に再現する。
 * - 激レア: 0.1 + 0.3 + 0.5 + 0.7 = 1.6% (160)
 * - レア:   1.0 + 1.0 + 1.2 + 1.5 + 1.6 = 6.3% (630)
 * - 特殊:   2.1% (210)
 * - レア・特殊合計: 10.0% (1,000)
 * - 通常:   17 + 28 + 13 + 14 + 18 = 90.0% (9,000)
 * - 合計:   100.0% (10,000)
 */
export const LOTTERY_SCALE = 10_000;

export const FORTUNE_TABLE: ReadonlyArray<FortuneEntry> = Object.freeze([
  {
    key: 'singularity',
    name: '羊界の特異点',
    rarity: 'ultra',
    rarityLabel: '激レア',
    min: 1,
    max: 10,
    probPercent: 0.1,
    probLabel: '0.1%',
    sealChar: '極',
    motif: '宇宙の毛糸が集結する時空の奇跡',
  },
  {
    key: 'golden_cloud',
    name: '黄金のひつじ雲',
    rarity: 'ultra',
    rarityLabel: '激レア',
    min: 11,
    max: 40,
    probPercent: 0.3,
    probLabel: '0.3%',
    sealChar: '福',
    motif: '朝陽を浴びて光る黄金の瑞雲',
  },
  {
    key: 'space_sheep',
    name: '宇宙羊の覚醒',
    rarity: 'ultra',
    rarityLabel: '激レア',
    min: 41,
    max: 90,
    probPercent: 0.5,
    probLabel: '0.5%',
    sealChar: '宙',
    motif: '銀河を渡る虹色の星羊',
  },
  {
    key: 'infinite_happiness',
    name: '幸福の無限増殖',
    rarity: 'ultra',
    rarityLabel: '激レア',
    min: 91,
    max: 160,
    probPercent: 0.7,
    probLabel: '0.7%',
    sealChar: '満',
    motif: 'ひと声で福が倍々になる祥瑞',
  },
  {
    key: 'revolution',
    name: '革命のシンギュラリティ',
    rarity: 'rare',
    rarityLabel: 'レア',
    min: 161,
    max: 260,
    probPercent: 1.0,
    probLabel: '1.0%',
    sealChar: '革',
    motif: '常識の眼鏡を外す新しい風',
  },
  {
    key: 'fluffy_revolution',
    name: 'もふもふ大革命',
    rarity: 'rare',
    rarityLabel: 'レア',
    min: 261,
    max: 360,
    probPercent: 1.0,
    probLabel: '1.0%',
    sealChar: '和',
    motif: '堅苦しさを全部ほぐす羊毛の波',
  },
  {
    key: 'miracle_route',
    name: '奇跡の羊ルート',
    rarity: 'rare',
    rarityLabel: 'レア',
    min: 361,
    max: 480,
    probPercent: 1.2,
    probLabel: '1.2%',
    sealChar: '道',
    motif: '寄り道の先に開く秘密の近道',
  },
  {
    key: 'oracle',
    name: 'ひつじの神託',
    rarity: 'rare',
    rarityLabel: 'レア',
    min: 481,
    max: 630,
    probPercent: 1.5,
    probLabel: '1.5%',
    sealChar: '託',
    motif: '朱の鳥居から届くお茶目なお告げ',
  },
  {
    key: 'profit_story',
    name: '羊だけに、もうけ話',
    rarity: 'rare',
    rarityLabel: 'レア',
    min: 631,
    max: 790,
    probPercent: 1.6,
    probLabel: '1.6%',
    sealChar: '毛',
    motif: '毛が湧くほど福も湧く粋な商売運',
  },
  {
    key: 'kedama',
    name: '毛玉警報',
    rarity: 'special',
    rarityLabel: '特殊',
    min: 791,
    max: 1000,
    probPercent: 2.1,
    probLabel: '2.1%',
    sealChar: '玉',
    motif: '絡まりの中から宝が出る愛嬌の一年',
  },
  {
    key: 'daikichi',
    name: '大吉',
    rarity: 'normal',
    rarityLabel: '通常',
    min: 1001,
    max: 2700,
    probPercent: 17,
    probLabel: '17%',
    sealChar: '寿',
    motif: '初日の出と富士に祝福される王道',
  },
  {
    key: 'kichi',
    name: '吉',
    rarity: 'normal',
    rarityLabel: '通常',
    min: 2701,
    max: 5500,
    probPercent: 28,
    probLabel: '28%',
    sealChar: '未',
    motif: '湯気と紅梅のように穏やかな良縁',
  },
  {
    key: 'chukichi',
    name: '中吉',
    rarity: 'normal',
    rarityLabel: '通常',
    min: 5501,
    max: 6800,
    probPercent: 13,
    probLabel: '13%',
    sealChar: '羊',
    motif: '余白に福が舞い込むちょうど良さ',
  },
  {
    key: 'suekichi',
    name: '末吉',
    rarity: 'normal',
    rarityLabel: '通常',
    min: 6801,
    max: 8200,
    probPercent: 14,
    probLabel: '14%',
    sealChar: '芽',
    motif: 'あとから全部つながる伏線回収',
  },
  {
    key: 'kyo',
    name: '凶',
    rarity: 'normal',
    rarityLabel: '通常',
    min: 8201,
    max: 10000,
    probPercent: 18,
    probLabel: '18%',
    sealChar: '笑',
    motif: '最高の持ちネタに育つ伸びしろ印',
  },
]);

export const FORTUNE_BY_KEY: Readonly<Record<FortuneKey, FortuneEntry>> = Object.freeze(
  FORTUNE_TABLE.reduce(
    (acc, entry) => {
      acc[entry.key] = entry;
      return acc;
    },
    {} as Record<FortuneKey, FortuneEntry>
  )
);

export function isFortuneKey(value: unknown): value is FortuneKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(FORTUNE_BY_KEY, value);
}

export function isRareOrSpecial(entry: FortuneEntry): boolean {
  return entry.rarity === 'ultra' || entry.rarity === 'rare' || entry.rarity === 'special';
}
