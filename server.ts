import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Local frontend preview only. Paid generation always uses the same Worker ledger.
const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
app.get('/api/status', (_req, res) => res.json({ liveEnabled:false, provider:'unconfigured', model:'gpt-image-2.5-flare', totalUsed:0, maxTotal:500, remaining:500 }));
app.use('/api', (_req, res) => res.status(503).json({ error:'DISABLED', message:'ローカルの有料APIは無効です。VITE_API_BASE_URLでWorkerを指定してください。' }));
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(root,'dist')));
  app.get('*', (_req,res) => res.sendFile(path.join(root,'dist/index.html')));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ server:{ middlewareMode:true }, appType:'spa' });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT) || 3000;
app.listen(port,'127.0.0.1',() => console.log(`Preview: http://127.0.0.1:${port}`));
