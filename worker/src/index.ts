import { FORTUNE_BY_KEY, isFortuneKey } from '../../src/core/fortunes';
import { buildOmikujiImagePrompt } from '../../src/core/promptBuilder';
import { INPUT_LIMITS, sanitizeUserInput } from '../../src/core/sanitize';
import { PERSONAL_LIMIT } from './quota';
export { QuotaLedger } from './quota';

export interface Env {
  OPENAI_API_KEY: string; QUOTA_HMAC_KEY: string; ADMIN_TOKEN: string;
  OMIKUJI_QUOTA: DurableObjectNamespace; ALLOWED_ORIGIN: string;
  OPENAI_IMAGE_MODEL: string; OPENAI_IMAGE_QUALITY: string; OPENAI_IMAGE_SIZE: string;
  MAX_TOTAL_GENERATIONS: string; LIVE_ENABLED: string; CLOSES_AT: string;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function settings(env: Env) {
  const max = Number(env.MAX_TOTAL_GENERATIONS), closes = Date.parse(env.CLOSES_AT);
  if (!Number.isInteger(max) || max < 1 || max > 500 || !Number.isFinite(closes) || !env.OPENAI_IMAGE_MODEL || !['low','medium','high','xhigh','max'].includes(env.OPENAI_IMAGE_QUALITY) || !/^\d{3,4}x\d{3,4}$/.test(env.OPENAI_IMAGE_SIZE)) throw new Error('CONFIG');
  return { max, closes };
}
export function reply(data: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(data), { status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...headers,
  } });
}
async function fingerprint(value: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name:'HMAC', hash:'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
}
async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) throw new Error('BODY');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('BODY');
  let text = '', bytes = 0;
  const decoder = new TextDecoder();
  while (true) {
    const part = await reader.read(); if (part.done) break;
    bytes += part.value.byteLength;
    if (bytes > 4096) { await reader.cancel(); throw new Error('BODY'); }
    text += decoder.decode(part.value, { stream:true });
  }
  const body = JSON.parse(text + decoder.decode());
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('BODY');
  return body;
}
function ledger(env: Env, path: string, body?: unknown) {
  // Permanent singleton identity; never rename it or the namespace.
  return env.OMIKUJI_QUOTA.get(env.OMIKUJI_QUOTA.idFromName('omikuji-2027-global-v1')).fetch(`https://ledger${path}`,
    body === undefined ? {} : { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) });
}
async function handle(request: Request, env: Env) {
  const url = new URL(request.url), { max, closes } = settings(env);
  if (url.pathname.startsWith('/api/admin/')) {
    if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 32 || request.headers.get('Authorization') !== `Bearer ${env.ADMIN_TOKEN}`) return reply({ error:'UNAUTHORIZED' },401);
    if (url.pathname === '/api/admin/status' && request.method === 'GET') return ledger(env,'/admin');
    if (url.pathname === '/api/admin/control' && request.method === 'POST') {
      const b = await readBody(request);
      if (typeof b.enabled !== 'boolean' || Object.keys(b).length !== 1) return reply({ error:'BAD_REQUEST' },400);
      return ledger(env,'/control',b);
    }
    return reply({ error:'NOT_FOUND' },404);
  }
  if (url.pathname === '/api/status' && request.method === 'GET') {
    const client=request.headers.get('X-Client-ID') || '';
    const clientHash=UUID.test(client) && env.QUOTA_HMAC_KEY?.length>=32 ? await fingerprint(`client:${client}`,env.QUOTA_HMAC_KEY) : undefined;
    const s=await (await ledger(env,'/status',{clientHash})).json() as {totalUsed:number;enabled:boolean;personalUsed:number;remainingPersonalQuota:number;personalLimit:number};
    return reply({liveEnabled:s.enabled && env.LIVE_ENABLED==='true' && Boolean(env.OPENAI_API_KEY && env.QUOTA_HMAC_KEY?.length>=32) && Date.now()<closes && s.totalUsed<max && s.personalUsed<PERSONAL_LIMIT,
      provider:'openai',model:env.OPENAI_IMAGE_MODEL,totalUsed:s.totalUsed,maxTotal:max,remaining:Math.max(0,max-s.totalUsed),personalUsed:s.personalUsed,remainingPersonalQuota:s.remainingPersonalQuota,personalLimit:s.personalLimit});
  }
  if (url.pathname !== '/api/generate-image' || request.method !== 'POST') return reply({ error:'NOT_FOUND' },404);
  if (env.LIVE_ENABLED !== 'true' || !env.OPENAI_API_KEY || !env.QUOTA_HMAC_KEY || env.QUOTA_HMAC_KEY.length < 32 || Date.now() >= closes) return reply({ error:'DISABLED', message:'AI画像生成は停止中です。100連祈祷や図鑑をお楽しみください。' },503);
  const client = request.headers.get('X-Client-ID') || '', requestId = request.headers.get('Idempotency-Key') || '';
  if (!UUID.test(client) || !UUID.test(requestId)) return reply({ error:'BAD_REQUEST', message:'ブラウザ識別子を確認できません。' },400);
  let body: Record<string, unknown>;
  try { body = await readBody(request); } catch { return reply({ error:'BAD_REQUEST', message:'JSON形式と入力サイズを確認してください。' },400); }
  if (Object.keys(body).some(k => !['fortuneKey','userInput'].includes(k)) || !isFortuneKey(body.fortuneKey)) return reply({ error:'BAD_REQUEST', message:'運勢キーまたは指定内容が不正です。' },400);
  const raw = body.userInput ?? {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Object.entries(raw).some(([k,v]) => !Object.hasOwn(INPUT_LIMITS,k) || typeof v !== 'string' || v.length > INPUT_LIMITS[k as keyof typeof INPUT_LIMITS])) return reply({ error:'BAD_REQUEST', message:'任意入力の長さや形式を確認してください。' },400);
  const fortune = FORTUNE_BY_KEY[body.fortuneKey];
  const prompt = buildOmikujiImagePrompt(fortune,sanitizeUserInput(raw));
  const clientHash = await fingerprint(`client:${client}`,env.QUOTA_HMAC_KEY);
  const ipHash = await fingerprint(`ip:${request.headers.get('CF-Connecting-IP') || 'local'}`,env.QUOTA_HMAC_KEY);
  const reserved = await ledger(env,'/reserve',{ clientHash, ipHash, requestId });
  if (!reserved.ok) return reserved;
  const reservation = await reserved.json() as {remaining:number;browserRemaining:number;personalUsed:number};
  const quota={remainingQuota:reservation.remaining,limitQuota:max,remainingPersonalQuota:reservation.browserRemaining,personalUsed:reservation.personalUsed,personalLimit:PERSONAL_LIMIT};
  let usage: unknown = null;
  try {
    const upstream = await fetch('https://api.openai.com/v1/images/generations', {
      method:'POST', headers:{ Authorization:`Bearer ${env.OPENAI_API_KEY}`, 'Content-Type':'application/json' },
      body:JSON.stringify({ model:env.OPENAI_IMAGE_MODEL, quality:env.OPENAI_IMAGE_QUALITY, size:env.OPENAI_IMAGE_SIZE,
        output_format:'png', n:1, prompt, safety_identifier:clientHash }),
      signal:AbortSignal.timeout(180_000), redirect:'manual',
    });
    if (!upstream.ok) return reply({...quota,error:'UPSTREAM_ERROR',message:'生成を完了できませんでした。自動再試行はしません。抽選結果は画面に残ります。'},502);
    const data = await upstream.json() as { data?:{ b64_json?:string }[]; usage?:unknown };
    usage = data.usage ?? null;
    const base64Data = data.data?.[0]?.b64_json;
    if (data.data?.length !== 1 || typeof base64Data !== 'string' || base64Data.length > 30_000_000 || !/^iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(base64Data) || base64Data.length % 4 !== 0) return reply({...quota,error:'INVALID_RESPONSE',message:'画像応答を確認できませんでした。抽選結果は画面に残ります。'},502);
    return reply({ ok:true, provider:'openai', isMock:false, fortuneKey:fortune.key, fortuneName:fortune.name,
      probLabel:fortune.probLabel, rarity:fortune.rarity, mimeType:'image/png', base64Data, model:env.OPENAI_IMAGE_MODEL,
      ...quota });
  } catch {
    return reply({...quota,error:'NETWORK_ERROR',message:'生成結果が不明です。枠は消費済みで、自動再試行はしません。抽選結果は画面に残ります。'},502);
  } finally {
    // Never re-run the paid request or refund on a completion failure.
    try { await ledger(env,'/complete',{ requestId, usage }); } catch { /* remains unknown */ }
  }
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin'), allowed = env.ALLOWED_ORIGIN;
    const cors: Record<string,string> = { Vary:'Origin' };
    if (origin && origin === allowed) Object.assign(cors,{ 'Access-Control-Allow-Origin':origin,
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type, Accept, X-Client-ID, Idempotency-Key', 'Access-Control-Max-Age':'600' });
    if (origin && origin !== allowed) return reply({ error:'ORIGIN_DENIED' },403);
    if (request.method === 'OPTIONS') return new Response(null,{ status:origin === allowed ? 204 : 403, headers:cors });
    let response: Response;
    try { response = await handle(request,env); }
    catch { response = reply({ error:'UNAVAILABLE', message:'設定または通信を確認できません。自動再試行せず抽選結果は画面に残ります。' },503); }
    response = new Response(response.body,{ status:response.status, headers:response.headers });
    for (const [k,v] of Object.entries(cors)) response.headers.set(k,v);
    return response;
  },
};
