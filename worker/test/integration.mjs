import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Miniflare, convertV4MiniflareOptions, Request, Response } from 'miniflare';
const require = createRequire(new URL('../../package.json', import.meta.url));
const { buildSync } = require('esbuild');
const source = buildSync({ entryPoints:[fileURLToPath(new URL('../src/index.ts',import.meta.url))], bundle:true, write:false, format:'esm', target:'es2022' }).outputFiles[0].text;
const origin = 'https://kns3k8642-jpg.github.io';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZ1kAAAAASUVORK5CYII=';
const bindings = { OPENAI_API_KEY:'dummy-openai-test-key', QUOTA_HMAC_KEY:'test-hmac-key-0000000000000000000000', ADMIN_TOKEN:'test-admin-token-000000000000000000',
  ALLOWED_ORIGIN:origin, OPENAI_IMAGE_MODEL:'gpt-image-2.5-flare', OPENAI_IMAGE_QUALITY:'medium', OPENAI_IMAGE_SIZE:'1024x1536',
  MAX_TOTAL_GENERATIONS:'500', LIVE_ENABLED:'true', CLOSES_AT:'2027-02-01T00:00:00+09:00' };
function options(extra={}) { return convertV4MiniflareOptions({ name:'test-omikuji', modules:true, script:source, compatibilityDate:'2026-12-01',
  bindings, durableObjects:{ OMIKUJI_QUOTA:{ className:'QuotaLedger', useSQLite:true } },
  outboundService:async () => { throw new Error('Unexpected external network'); }, telemetry:{enabled:false}, ...extra }); }
async function stub(mf) { const ns = await mf.getDurableObjectNamespace('OMIKUJI_QUOTA'); return ns.get(ns.idFromName('omikuji-2027-global-v1')); }
function post(s,path,body) { return s.fetch(`https://ledger${path}`,{ method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body) }); }
function request(client=randomUUID(),id=randomUUID(),body={fortuneKey:'daikichi',userInput:{name:'テスト'}}) { return new Request('https://example.test/api/generate-image',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Client-ID':client,'Idempotency-Key':id},body:JSON.stringify(body)}); }

test('real SQLite DO: 550 concurrent reservations accept exactly 500; restart preserves exhausted quota', async () => {
  const work=resolve('work'); await mkdir(work,{recursive:true}); const persist=await mkdtemp(resolve(work,'quota-test-'));
  let mf=new Miniflare(options({resourcePersistencePath:persist}));
  try {
    const s=await stub(mf);
    const responses=await Promise.all(Array.from({length:550},(_,i)=>post(s,'/reserve',{clientHash:`client-${i}`,ipHash:`ip-${i}`,requestId:randomUUID()})));
    assert.equal(responses.filter(r=>r.status===200).length,500);
    assert.equal(responses.filter(r=>r.status===429).length,50);
    await mf.dispose(); mf=new Miniflare(options({resourcePersistencePath:persist}));
    const next=await stub(mf);
    assert.equal((await (await next.fetch('https://ledger/status')).json()).totalUsed,500);
    assert.equal((await post(next,'/reserve',{clientHash:'new',ipHash:'new',requestId:randomUUID()})).status,429);
  } finally { await mf.dispose(); }
});

test('same-browser pending lock, permanent idempotency, stop/restart, IP burst limit', async () => {
  const mf=new Miniflare(options());
  try {
    const s=await stub(mf), r={clientHash:'a',ipHash:'ip',requestId:randomUUID()};
    assert.equal((await post(s,'/reserve',r)).status,200);
    assert.equal((await post(s,'/reserve',r)).status,409);
    assert.equal((await post(s,'/reserve',{...r,requestId:randomUUID()})).status,429);
    for(let i=0;i<5;i++) assert.equal((await post(s,'/reserve',{clientHash:`c${i}`,ipHash:'ip',requestId:randomUUID()})).status,200);
    assert.equal((await post(s,'/reserve',{clientHash:'extra',ipHash:'ip',requestId:randomUUID()})).status,429);
    await post(s,'/control',{enabled:false});
    assert.equal((await post(s,'/reserve',{clientHash:'x',ipHash:'x',requestId:randomUUID()})).status,503);
    await post(s,'/control',{enabled:true});
    assert.equal((await (await s.fetch('https://ledger/status')).json()).totalUsed,6);
  } finally { await mf.dispose(); }
});

test('browser 10-call lifetime limit (test clock advances 61 seconds per read)', async () => {
  const clock="\nlet testNow=Date.parse('2027-01-01T00:00:00Z'); Date.now=()=>testNow+=61000;\n";
  const mf=new Miniflare(options({script:source+clock}));
  try {
    const s=await stub(mf);
    for(let i=0;i<10;i++) {
      const requestId=randomUUID();
      assert.equal((await post(s,'/reserve',{clientHash:'same',ipHash:'same',requestId})).status,200);
      await post(s,'/complete',{requestId,usage:null});
    }
    assert.equal((await post(s,'/reserve',{clientHash:'same',ipHash:'same',requestId:randomUUID()})).status,429);
  } finally { await mf.dispose(); }
});

test('Worker adapter: fixed payload, PNG/usage, duplicate suppression, validation and admin auth', async () => {
  let calls=0;
  const mf=new Miniflare(options({outboundService:async req=>{
    calls++; assert.equal(req.url,'https://api.openai.com/v1/images/generations');
    const b=await req.json(); assert.equal(b.model,'gpt-image-2.5-flare'); assert.equal(b.n,1); assert.equal(b.output_format,'png'); assert.equal(b.size,'1024x1536'); assert.equal(b.quality,'medium');
    assert.ok(b.prompt.includes('大吉')); assert.ok(b.prompt.includes('テスト')); assert.equal(b.prompt.includes('evil prompt'),false);
    return new Response(JSON.stringify({data:[{b64_json:png}],usage:{input_tokens:100,output_tokens:343,input_tokens_details:{text_tokens:100,image_tokens:0}}}),{headers:{'Content-Type':'application/json'}});
  }}));
  try {
    const client=randomUUID(),id=randomUUID();
    const response=await mf.dispatchFetch(request(client,id)); assert.equal(response.status,200);
    const data=await response.json(); assert.equal(data.base64Data,png); assert.equal(data.remainingQuota,499); assert.equal(data.remainingPersonalQuota,9); assert.equal(data.personalUsed,1);
    const ownStatus=await (await mf.dispatchFetch('https://example.test/api/status',{headers:{'X-Client-ID':client}})).json(); assert.equal(ownStatus.personalUsed,1); assert.equal(ownStatus.remainingPersonalQuota,9);
    const anonymousStatus=await (await mf.dispatchFetch('https://example.test/api/status')).json(); assert.equal(anonymousStatus.personalUsed,0); assert.equal(anonymousStatus.remainingPersonalQuota,10);
    assert.equal((await mf.dispatchFetch(request(client,id))).status,409); assert.equal(calls,1);
    assert.equal((await mf.dispatchFetch(request(randomUUID(),randomUUID(),{fortuneKey:'daikichi',prompt:'evil prompt'}))).status,400);
    assert.equal((await mf.dispatchFetch(request(randomUUID(),randomUUID(),{fortuneKey:'missing'}))).status,400);
    assert.equal((await mf.dispatchFetch(request(randomUUID(),randomUUID(),{fortuneKey:'daikichi',userInput:{note:'x'.repeat(61)}}))).status,400);
    assert.equal((await mf.dispatchFetch('https://example.test/api/admin/status')).status,401);
    const admin=await (await mf.dispatchFetch('https://example.test/api/admin/status',{headers:{Authorization:`Bearer ${bindings.ADMIN_TOKEN}`}})).json();
    assert.equal(admin.used,1); assert.equal(admin.knownUsage,1); assert.ok(Math.abs(admin.knownUsageEstimatedUsd-0.01079)<1e-9);
    const denied=await mf.dispatchFetch('https://example.test/api/status',{headers:{Origin:'https://evil.test'}}); assert.equal(denied.status,403);
    assert.equal(calls,1);
  } finally { await mf.dispose(); }
});

test('upstream error, invalid image and network failure each consume one slot with no retry', async () => {
  for(const kind of ['error','invalid','network']) {
    let calls=0;
    const mf=new Miniflare(options({outboundService:async()=>{calls++; if(kind==='network') throw new Error('mock network error'); return new Response(JSON.stringify(kind==='error'?{}:{data:[{b64_json:'not-png'}]}),{status:kind==='error'?500:200});}}));
    try {
      const res=await mf.dispatchFetch(request()); assert.equal(res.status,502); assert.equal(calls,1);
      const status=await (await mf.dispatchFetch('https://example.test/api/status')).json(); assert.equal(status.totalUsed,1);
    } finally { await mf.dispose(); }
  }
});

test('closed, disabled, missing secret, invalid config, absent quota binding fail before paid fetch', async () => {
  for(const extra of [{CLOSES_AT:'2026-01-01T00:00:00Z'},{LIVE_ENABLED:'false'},{OPENAI_API_KEY:''},{QUOTA_HMAC_KEY:''},{MAX_TOTAL_GENERATIONS:'501'}]) {
    const mf=new Miniflare(options({bindings:{...bindings,...extra}}));
    try { assert.equal((await mf.dispatchFetch(request())).status,503); } finally { await mf.dispose(); }
  }
  const mf=new Miniflare(options({durableObjects:{}}));
  try { assert.equal((await mf.dispatchFetch(request())).status,503); } finally { await mf.dispose(); }
});
