import { reply, settings, type Env } from './index';
export const PERSONAL_LIMIT = 10;
interface ModelUsage { requests:number; text:number; image:number; output:number }
interface Totals { used:number; completed:number; knownUsage:number; text:number; image:number; output:number; enabled:boolean; models?:Record<string,ModelUsage> }
interface Client { used:number; nextAt:number; pendingUntil:number; pendingRequest?:string }
interface Reservation { clientHash:string; finished:boolean; model:string }
const empty = (): Totals => ({ used:0, completed:0, knownUsage:0, text:0, image:0, output:0, enabled:true });

export class QuotaLedger {
  constructor(private ctx: DurableObjectState, private env: Env) {}
  async fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname, { max, closes } = settings(this.env);
    if (path === '/status' || path === '/admin') {
      const t = await this.ctx.storage.get<Totals>('totals') ?? empty();
      if (path === '/status') {
        const b = request.method==='POST' ? await request.json() as {clientHash?:string} : {};
        const c = b.clientHash ? await this.ctx.storage.get<Client>(`client:${b.clientHash}`) : undefined;
        const personalUsed=c?.used ?? 0;
        return reply({totalUsed:t.used,enabled:t.enabled,personalUsed,remainingPersonalQuota:Math.max(0,PERSONAL_LIMIT-personalUsed),personalLimit:PERSONAL_LIMIT});
      }
      const measured = t.models?.['gpt-image-2.5-flare'];
      return reply({ ...t, remaining:Math.max(0,max-t.used), maxTotal:max, perBrowser:PERSONAL_LIMIT,
        unknownUsageRequests:t.used-t.knownUsage, pendingOrUnrecorded:t.used-t.completed,
        knownUsageEstimatedUsd:measured ? (measured.text*5+measured.image*8+measured.output*30)/1_000_000 : 0,
        unpricedModelRequests:t.knownUsage-(measured?.requests ?? 0),
        priceBasis:'Flare 2.5: text $5, image input $8, image output $30 / 1M tokens. Model changes require billing recalculation.',
        billingDashboard:'https://platform.openai.com/usage', closesAt:this.env.CLOSES_AT });
    }
    const b = await request.json() as Record<string, any>;
    return this.ctx.storage.transaction(async txn => {
      const t = await txn.get<Totals>('totals') ?? empty();
      if (path === '/control') {
        if (typeof b.enabled !== 'boolean') return reply({ error:'BAD_REQUEST' },400);
        t.enabled = b.enabled; await txn.put('totals',t); return reply({ enabled:t.enabled });
      }
      if (path === '/reserve') {
        const now = Date.now();
        if (!t.enabled || this.env.LIVE_ENABLED !== 'true' || now >= closes) return reply({ error:'DISABLED', message:'画像生成は停止中です。' },503);
        if (await txn.get(`request:${b.requestId}`)) return reply({ error:'DUPLICATE_REQUEST', message:'この生成依頼は受付済みです。再送しません。' },409);
        if (t.used >= max) return reply({error:'QUOTA_EXCEEDED',message:'全体の画像生成上限に達しました。無料機能は引き続き利用できます。',remainingQuota:0,limitQuota:max},429);
        const c = await txn.get<Client>(`client:${b.clientHash}`) ?? { used:0, nextAt:0, pendingUntil:0 };
        if (c.used >= PERSONAL_LIMIT) return reply({error:'QUOTA_EXCEEDED',message:'このブラウザの10回分を使い切りました。100連祈祷・図鑑・履歴は利用できます。',remainingQuota:Math.max(0,max-t.used),limitQuota:max,remainingPersonalQuota:0,personalUsed:c.used,personalLimit:PERSONAL_LIMIT},429);
        if (now < c.pendingUntil || now < c.nextAt) return reply({ error:'BUSY', message:'生成中、または連続操作の制限中です。' },429);
        const ip = await txn.get<{ since:number; used:number }>(`rate:${b.ipHash}`) ?? { since:now, used:0 };
        if (now-ip.since >= 60_000) { ip.since=now; ip.used=0; }
        if (ip.used >= 6) return reply({ error:'RATE_LIMITED', message:'同じ接続元からの操作が集中しています。しばらくしてからご利用ください。' },429);
        t.used++; c.used++; c.nextAt=now+15_000; c.pendingUntil=now+240_000; c.pendingRequest=b.requestId; ip.used++;
        await txn.put({ totals:t, [`client:${b.clientHash}`]:c, [`rate:${b.ipHash}`]:ip,
          [`request:${b.requestId}`]:{ clientHash:b.clientHash, finished:false, model:this.env.OPENAI_IMAGE_MODEL } satisfies Reservation });
        return reply({remaining:Math.max(0,max-t.used),browserRemaining:Math.max(0,PERSONAL_LIMIT-c.used),personalUsed:c.used});
      }
      if (path === '/complete') {
        const r = await txn.get<Reservation>(`request:${b.requestId}`);
        if (!r || r.finished) return reply({ ok:true });
        r.finished=true; t.completed++;
        const u=b.usage, text=u?.input_tokens_details?.text_tokens, image=u?.input_tokens_details?.image_tokens, output=u?.output_tokens;
        if ([text,image,output].every(x => Number.isSafeInteger(x) && x>=0) && Number.isSafeInteger(u?.input_tokens) && text+image===u.input_tokens) {
          t.knownUsage++; t.text+=text; t.image+=image; t.output+=output;
          t.models ??= {};
          const m=t.models[r.model] ?? {requests:0,text:0,image:0,output:0};
          m.requests++; m.text+=text; m.image+=image; m.output+=output; t.models[r.model]=m;
        }
        const c = await txn.get<Client>(`client:${r.clientHash}`);
        if (c && c.pendingRequest===b.requestId) { c.pendingUntil=0; await txn.put(`client:${r.clientHash}`,c); }
        await txn.put({ totals:t, [`request:${b.requestId}`]:r });
        return reply({ ok:true });
      }
      return reply({ error:'NOT_FOUND' },404);
    });
  }
}
