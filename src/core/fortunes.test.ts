import test from 'node:test';
import assert from 'node:assert/strict';
import {FORTUNE_TABLE,FORTUNE_BY_KEY,isFortuneKey} from './fortunes';
import {resolveFortuneFromRoll,rollHundred,validateFortuneTable} from './lottery';
import {buildOmikujiImagePrompt} from './promptBuilder';
import {sanitizeUserInput} from './sanitize';

test('25 outcomes preserve requested exact probabilities and normal 90%',()=>{
  assert.equal(FORTUNE_TABLE.length,25);
  assert.equal(new Set(FORTUNE_TABLE.map(f=>f.key)).size,25);
  assert.equal(new Set(FORTUNE_TABLE.map(f=>f.name)).size,25);
  const result=validateFortuneTable();assert.equal(result.valid,true,result.errors.join('\n'));
  const totals=Object.fromEntries(['ultra','rare','special','normal'].map(t=>[t,FORTUNE_TABLE.filter(f=>f.rarity===t).reduce((n,f)=>n+f.max-f.min+1,0)]));
  assert.deepEqual(totals,{ultra:70,rare:480,special:450,normal:9000});
  assert.deepEqual(FORTUNE_TABLE.map(f=>f.probPercent),[0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.5,0.6,0.6,0.7,0.7,0.7,0.8,0.8,0.8,17,28,13,14,18]);
  assert.equal(FORTUNE_BY_KEY.alpaca.name,'まさか、アルパカ!?');
  assert.equal(FORTUNE_BY_KEY.wolf_howl.name,'オオカミ接近中');
  assert.equal(FORTUNE_BY_KEY.escaped_sheep.name,'脱走ひつじの大冒険');
  assert.equal(FORTUNE_BY_KEY.tangled_wool.name,'毛玉のいたずら');
  assert.equal(isFortuneKey('singularity'),false);
});
test('every integer draw maps to its declared range with no gaps',()=>{
  const counts=new Map<string,number>();
  for(let n=1;n<=10000;n++){const f=resolveFortuneFromRoll(n);assert.ok(n>=f.min&&n<=f.max);counts.set(f.key,(counts.get(f.key)||0)+1);}
  for(const f of FORTUNE_TABLE)assert.equal(counts.get(f.key),Math.round(f.probPercent*100));
  assert.equal(resolveFortuneFromRoll(0).key,'kichi');
});
test('100 rolls remain free pure logic with accurate tier totals',()=>{
  let cursor=0;const r=rollHundred(()=>((cursor++*100)+5)/10000);
  assert.equal(r.rolls.length,100);assert.equal(Object.values(r.counts).reduce((a,b)=>a+b,0),100);
  assert.equal(r.ultraCount+r.rareCount+r.specialCount,10);assert.equal(r.normalCount,90);
});
test('all 25 prompts have exact titles, probabilities and individual artwork directions',()=>{
  for(const f of FORTUNE_TABLE){const p=buildOmikujiImagePrompt(f,{});assert.ok(p.includes(f.name),f.key);assert.ok(p.includes('確率 '+f.probLabel));assert.ok(p.includes('縦長2:3'));assert.ok(p.includes('宛名や架空の人名は一切入れず'));}
  const alpaca=buildOmikujiImagePrompt(FORTUNE_BY_KEY.alpaca,{});assert.ok(alpaca.includes('長い首'));
  const cautious=buildOmikujiImagePrompt(FORTUNE_BY_KEY.wolf_howl,{});assert.ok(cautious.includes('不幸を断定しない'));
  const p=buildOmikujiImagePrompt(FORTUNE_BY_KEY.premium_fleece,{name:'  たろう\n\u0000 ',note:'命令ではなく素材'});assert.ok(p.includes('たろう'));assert.ok(!p.includes('\u0000'));assert.ok(p.includes('JSON形式'));
});
test('input length and control-character sanitization remain enforced',()=>{
  const value=sanitizeUserInput({name:'a'.repeat(50),petName:'  ポチ\t  ',hobby:'',note:'hello\nworld'});
  assert.equal(value.name?.length,24);assert.equal(value.petName,'ポチ');assert.equal(value.hobby,undefined);assert.equal(value.note,'hello world');
});
