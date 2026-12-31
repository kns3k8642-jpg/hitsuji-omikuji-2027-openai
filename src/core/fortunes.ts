import type { FortuneEntry, FortuneKey, RarityTier } from '../types/omikuji';

// 25種。整数10,000枠で激レア0.7%・レア4.8%・特殊4.5%・通常90%を厳密に表す。
export const LOTTERY_SCALE = 10_000;
type Seed = [FortuneKey, string, RarityTier, number, string, string, boolean?];
const seeds: Seed[] = [
  ['alpaca', 'まさか、アルパカ!?', 'ultra', 10, '驚', '羊のはずがアルパカ。予想外が大当たりに変わる'],
  ['golden_fleece', '神話の黄金羊', 'ultra', 10, '金', '伝説から届く、まばゆいほどの幸運'],
  ['rainbow_cloud', '虹色のひつじ雲', 'ultra', 20, '虹', '見上げた空から気分まで七色に晴れる'],
  ['starry_pasture', '星降る牧場の奇跡', 'ultra', 30, '星', '静かな牧場に星と特別な出会いが降る'],
  ['all_sheep_cried', '全羊が泣いた', 'rare', 40, '涙', '壮大な感動の正体は、身近な小さな優しさ'],
  ['premium_fleece', 'プレミアム羊毛', 'rare', 40, '極', 'いつもの一日が、ひとつ上の手触りになる'],
  ['clover_meadow', '四つ葉の牧草地', 'rare', 40, '福', '足元の小さな発見が幸運につながる'],
  ['wolf_howl', 'オオカミ接近中', 'rare', 40, '警', '早めの確認と用心が、思わぬ助けになる', true],
  ['fluffy_tailwind', 'ふかふかの追い風', 'rare', 50, '風', '肩の力を抜けば物事がやさしく進む'],
  ['perfect_sunshine', '満点の陽だまり', 'rare', 50, '陽', '温かな余裕が周りにも広がる'],
  ['lucky_bell', '幸運の鈴音', 'rare', 50, '鈴', '小さな鈴の音と一緒に良い知らせが届く'],
  ['sheep_oracle', 'ひつじのお告げ', 'rare', 50, '告', '意外なひとことに、今日のヒントが隠れる'],
  ['wool_day', '極上ウール日和', 'rare', 60, '暖', '心地よさを選ぶと、日常に余裕が生まれる'],
  ['headwind_hill', '向かい風の丘', 'rare', 60, '耐', '少し踏ん張った先で見晴らしが変わる', true],
  ['fluffy_alert', 'もふもふ注意報', 'special', 70, '柔', '癒やしが予定外に押し寄せる'],
  ['escaped_sheep', '脱走ひつじの大冒険', 'special', 70, '旅', 'いつもの柵を越えた先に、思わぬ展開が待つ'],
  ['lost_lamb', '迷子の子羊', 'special', 70, '迷', '迷った時ほど一呼吸。道しるべはすぐ近くに', true],
  ['midnight_counting', '真夜中の羊数え', 'special', 80, '夢', '眠れぬ夜のひらめきは、朝の自分へ預けよう'],
  ['tangled_wool', '毛玉のいたずら', 'special', 80, '玉', '小さな絡まりが、笑える寄り道になる', true],
  ['sky_shearing', '天空の毛刈り祭', 'special', 80, '空', '余分なものを手放して、ふわりと生まれ変わる'],
  ['daikichi', '大吉', 'normal', 1700, '寿', '初日の出と富士に祝福される王道'],
  ['kichi', '吉', 'normal', 2800, '未', '湯気と紅梅のように穏やかな良縁'],
  ['chukichi', '中吉', 'normal', 1300, '羊', '余白に福が舞い込むちょうど良さ'],
  ['suekichi', '末吉', 'normal', 1400, '芽', 'あとから全部つながる伏線回収'],
  ['kyo', '凶', 'normal', 1800, '笑', '最高の持ちネタに育つ伸びしろ印'],
];
const labels = { ultra:'激レア', rare:'レア', special:'特殊', normal:'通常' } as const;
let cursor = 1;
export const FORTUNE_TABLE: ReadonlyArray<FortuneEntry> = Object.freeze(seeds.map(([key,name,rarity,weight,sealChar,motif,caution]) => {
  const min=cursor; cursor+=weight;
  return Object.freeze({key,name,rarity,rarityLabel:labels[rarity],min,max:cursor-1,probPercent:weight/100,probLabel:`${weight/100}%`,sealChar,motif,...(caution?{caution:true}:{})});
}));
export const FORTUNE_BY_KEY: Readonly<Record<FortuneKey, FortuneEntry>> = Object.freeze(
  Object.fromEntries(FORTUNE_TABLE.map(entry=>[entry.key,entry])) as Record<FortuneKey,FortuneEntry>
);
export function isFortuneKey(value: unknown): value is FortuneKey {
  return typeof value==='string' && Object.prototype.hasOwnProperty.call(FORTUNE_BY_KEY,value);
}
export function isRareOrSpecial(entry: FortuneEntry): boolean { return entry.rarity!=='normal'; }
