import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTUNE_TABLE, FORTUNE_BY_KEY } from './fortunes';
import { resolveFortuneFromRoll, rollHundred, validateFortuneTable } from './lottery';
import { buildOmikujiImagePrompt } from './promptBuilder';
import { SIMPLE_CONTENT_VARIANTS, pickSimpleContent } from './simpleContent';
import { sanitizeUserInput } from './sanitize';

test('fortune table has exactly 15 entries and valid exact probability ranges', () => {
  assert.equal(FORTUNE_TABLE.length, 15);
  const result = validateFortuneTable();
  assert.equal(result.valid, true, result.errors.join('\n'));
  assert.equal(result.totalWeight, 10_000);
  assert.equal(result.rareSpecialWeight, 1_000); // 10.0%
  assert.equal(result.normalWeight, 9_000); // 90.0%
});

test('boundary rolls resolve to expected fortunes', () => {
  assert.equal(resolveFortuneFromRoll(1).key, 'singularity');
  assert.equal(resolveFortuneFromRoll(10).key, 'singularity');
  assert.equal(resolveFortuneFromRoll(11).key, 'golden_cloud');
  assert.equal(resolveFortuneFromRoll(40).key, 'golden_cloud');
  assert.equal(resolveFortuneFromRoll(41).key, 'space_sheep');
  assert.equal(resolveFortuneFromRoll(91).key, 'infinite_happiness');
  assert.equal(resolveFortuneFromRoll(161).key, 'revolution');
  assert.equal(resolveFortuneFromRoll(261).key, 'fluffy_revolution');
  assert.equal(resolveFortuneFromRoll(361).key, 'miracle_route');
  assert.equal(resolveFortuneFromRoll(481).key, 'oracle');
  assert.equal(resolveFortuneFromRoll(631).key, 'profit_story');
  assert.equal(resolveFortuneFromRoll(791).key, 'kedama');
  assert.equal(resolveFortuneFromRoll(1000).key, 'kedama');
  assert.equal(resolveFortuneFromRoll(1001).key, 'daikichi');
  assert.equal(resolveFortuneFromRoll(2701).key, 'kichi');
  assert.equal(resolveFortuneFromRoll(5501).key, 'chukichi');
  assert.equal(resolveFortuneFromRoll(6801).key, 'suekichi');
  assert.equal(resolveFortuneFromRoll(8201).key, 'kyo');
  assert.equal(resolveFortuneFromRoll(10000).key, 'kyo');
});

test('100-roll batch produces exactly 100 results with accurate tier totals', () => {
  let cursor = 0;
  const result = rollHundred(() => {
    const val = (cursor * 100 + 5) / 10000;
    cursor += 1;
    return val;
  });
  assert.equal(result.rolls.length, 100);
  const sumCounts = Object.values(result.counts).reduce((a, b) => a + b, 0);
  assert.equal(sumCounts, 100);
  assert.equal(
    result.ultraCount + result.rareCount + result.specialCount + result.normalCount,
    100
  );
  // 10 deterministic slots in 1..1000 -> exactly 10 rare/special/ultra
  assert.equal(result.ultraCount + result.rareCount + result.specialCount, 10);
  assert.equal(result.normalCount, 90);
});

test('every fortune has multiple distinct simple content variants in target length range', () => {
  for (const entry of FORTUNE_TABLE) {
    const variants = SIMPLE_CONTENT_VARIANTS[entry.key];
    assert.ok(Array.isArray(variants) && variants.length >= 2, `${entry.key} needs >=2 variants`);
    for (const v of variants) {
      assert.ok(v.text.length >= 100 && v.text.length <= 165, `${entry.key} len=${v.text.length}`);
      assert.ok(v.item.length > 0);
      assert.ok(v.action.length > 0);
    }
    const first = variants[0];
    const next = pickSimpleContent(entry.key, first.text, () => 0);
    assert.notEqual(next.text, first.text, `${entry.key} should avoid repeating immediately`);
  }
});

test('prompt builder includes required 2:3 spec, exact fortune name, probability, and sanitizes user input', () => {
  const fortune = FORTUNE_BY_KEY.profit_story;
  const promptWithInput = buildOmikujiImagePrompt(fortune, {
    name: '  たろう\n\u0000 ',
    petName: 'もこ',
    hobby: '珈琲焙煎',
    note: '早起きしたい',
  });
  assert.ok(promptWithInput.includes('縦長2:3'));
  assert.ok(promptWithInput.includes('ひつじのおみくじ 2027'));
  assert.ok(promptWithInput.includes('羊だけに、もうけ話'));
  assert.ok(promptWithInput.includes('確率 1.6%'));
  assert.ok(promptWithInput.includes('たろう'));
  assert.ok(promptWithInput.includes('もこ'));
  assert.ok(promptWithInput.includes('珈琲焙煎'));
  assert.ok(!promptWithInput.includes('\u0000'));

  const promptEmpty = buildOmikujiImagePrompt(FORTUNE_BY_KEY.kedama, {});
  assert.ok(promptEmpty.includes('宛名や架空の人名は一切入れず'));
  assert.ok(promptEmpty.includes('毛玉警報'));
});

test('sanitizeUserInput trims control characters and enforces max lengths', () => {
  const cleaned = sanitizeUserInput({
    name: 'a'.repeat(50),
    petName: '  ポチ\t  ',
    hobby: '',
    note: 'hello\nworld',
  });
  assert.equal(cleaned.name?.length, 24);
  assert.equal(cleaned.petName, 'ポチ');
  assert.equal(cleaned.hobby, undefined);
  assert.equal(cleaned.note, 'hello world');
});
