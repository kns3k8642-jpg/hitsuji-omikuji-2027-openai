import type { FortuneEntry, FortuneKey } from '../types/omikuji';
import { FORTUNE_BY_KEY, FORTUNE_TABLE, LOTTERY_SCALE } from './fortunes';

/**
 * 1〜10,000の偏りない一様乱数を返す。
 * ブラウザとNode.jsの両方で crypto.getRandomValues を優先利用する。
 */
export function randomInt1To10000(rngOverride?: () => number): number {
  if (rngOverride) {
    const val = rngOverride();
    const clamped = Math.max(0, Math.min(0.999999999999, val));
    return Math.floor(clamped * LOTTERY_SCALE) + 1;
  }

  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / LOTTERY_SCALE) * LOTTERY_SCALE;
    let value = 0;
    do {
      globalThis.crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return (value % LOTTERY_SCALE) + 1;
  }

  return Math.floor(Math.random() * LOTTERY_SCALE) + 1;
}

/**
 * 1〜10,000の整数値を運勢エントリへ変換する純粋関数。
 */
export function resolveFortuneFromRoll(rollNumber: number): FortuneEntry {
  const n = Math.floor(rollNumber);
  for (let i = 0; i < FORTUNE_TABLE.length; i += 1) {
    const entry = FORTUNE_TABLE[i];
    if (n >= entry.min && n <= entry.max) {
      return entry;
    }
  }
  return FORTUNE_BY_KEY.kichi;
}

export function rollFortune(rngOverride?: () => number): FortuneEntry {
  return resolveFortuneFromRoll(randomInt1To10000(rngOverride));
}

export interface HundredRollResult {
  rolls: FortuneEntry[];
  counts: Record<FortuneKey, number>;
  uniqueKeys: FortuneKey[];
  ultraCount: number;
  rareCount: number;
  specialCount: number;
  normalCount: number;
}

export function createEmptyCounts(): Record<FortuneKey, number> {
  return FORTUNE_TABLE.reduce(
    (acc, entry) => {
      acc[entry.key] = 0;
      return acc;
    },
    {} as Record<FortuneKey, number>
  );
}

/**
 * 正確に100回抽選し、集計結果を返す純粋関数。AI APIは一切呼ばない。
 */
export function rollHundred(rngOverride?: () => number): HundredRollResult {
  const rolls: FortuneEntry[] = [];
  const counts = createEmptyCounts();
  const seen = new Set<FortuneKey>();
  let ultraCount = 0;
  let rareCount = 0;
  let specialCount = 0;
  let normalCount = 0;

  for (let i = 0; i < 100; i += 1) {
    const entry = rollFortune(rngOverride);
    rolls.push(entry);
    counts[entry.key] += 1;
    seen.add(entry.key);
    if (entry.rarity === 'ultra') ultraCount += 1;
    else if (entry.rarity === 'rare') rareCount += 1;
    else if (entry.rarity === 'special') specialCount += 1;
    else normalCount += 1;
  }

  return {
    rolls,
    counts,
    uniqueKeys: Array.from(seen),
    ultraCount,
    rareCount,
    specialCount,
    normalCount,
  };
}

/**
 * テーブルの整合性チェック（合計10,000・重複なし・隙間なし・レア+特殊=10%）。
 */
export function validateFortuneTable(): {
  valid: boolean;
  totalWeight: number;
  rareSpecialWeight: number;
  normalWeight: number;
  errors: string[];
} {
  const errors: string[] = [];
  let expectedMin = 1;
  let totalWeight = 0;
  let rareSpecialWeight = 0;
  let normalWeight = 0;

  for (const entry of FORTUNE_TABLE) {
    if (entry.min !== expectedMin) {
      errors.push(`${entry.key}: expected min=${expectedMin}, got ${entry.min}`);
    }
    const weight = entry.max - entry.min + 1;
    if (weight <= 0) {
      errors.push(`${entry.key}: invalid range ${entry.min}-${entry.max}`);
    }
    const expectedWeight = Math.round(entry.probPercent * 100);
    if (weight !== expectedWeight) {
      errors.push(`${entry.key}: range weight ${weight} !== probPercent*100 (${expectedWeight})`);
    }
    totalWeight += weight;
    if (entry.rarity === 'normal') normalWeight += weight;
    else rareSpecialWeight += weight;
    expectedMin = entry.max + 1;
  }

  if (totalWeight !== LOTTERY_SCALE) {
    errors.push(`totalWeight ${totalWeight} !== ${LOTTERY_SCALE}`);
  }
  if (rareSpecialWeight !== 1000) {
    errors.push(`rareSpecialWeight ${rareSpecialWeight} !== 1000 (10%)`);
  }
  if (normalWeight !== 9000) {
    errors.push(`normalWeight ${normalWeight} !== 9000 (90%)`);
  }

  return {
    valid: errors.length === 0,
    totalWeight,
    rareSpecialWeight,
    normalWeight,
    errors,
  };
}
