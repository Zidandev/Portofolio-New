import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CHEERPJ_UPSTREAM,
  cheerpjCache,
  extractClientIp,
  fetchItchPreviewHtml,
  getAbyssPulse,
  inferCheerpJMime,
  proxyCheerpJAsset,
  verifyAbyssAttempt,
} from './server/abyssService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Server-only Easter egg verifier & cryptic sequence broadcaster (never exposed in client bundle)
  app.post('/api/abyss/verify', (req, res) => {
    const body = req.body as { attempt?: unknown } | undefined;
    const result = verifyAbyssAttempt(body?.attempt, extractClientIp(req));
    res.status(result.status).json(result.body);
  });

  // Returns ONLY a single server-clock-paced cryptic Matrix stream (blended directly into falling Kanji columns)
  app.get('/api/abyss/pulse', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const horrorActive = req.query.mode === 'horror';
    res.json(getAbyssPulse(horrorActive));
  });

  app.get('/api/preview/itchio', async (_req, res) => {
    try {
      const html = await fetchItchPreviewHtml();
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.removeHeader('X-Frame-Options');
      res.send(html);
    } catch {
      res.status(502).send(
        '<!doctype html><html><body style="background:#1c2919;color:#feff85;font-family:monospace;padding:24px;"><h2>ZidanDev - itch.io</h2><p>Pratinjau langsung sedang tidak tersedia. Klik tautan untuk membuka zidandev.itch.io.</p></body></html>'
      );
    }
  });

  // Fallback caching proxy for CheerpJ 5.0 (Java 25) runtime files
  app.use('/cjrt', async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).end();
      return;
    }

    const rawPath = req.path.replace(/^\/+/, '');
    const rangeHeader = Array.isArray(req.headers.range) ? req.headers.range[0] : req.headers.range;

    try {
      const result = await proxyCheerpJAsset(rawPath, req.method, rangeHeader);
      res.status(result.status);
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
      if (req.method === 'HEAD' || !result.body) {
        res.end();
      } else {
        res.send(result.body);
      }
    } catch {
      res.status(502).send('CheerpJ upstream proxy error');
    }
  });

  const publicDir = path.resolve(__dirname, 'public');
  app.use(
    '/games',
    express.static(path.join(publicDir, 'games'), {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.jar')) {
          res.setHeader('Content-Type', 'application/java-archive');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );
  app.get('/cheerpj-runner.html', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.sendFile(path.join(publicDir, 'cheerpj-runner.html'));
  });
  app.get('/space-shooter-bundle.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(path.join(publicDir, 'space-shooter-bundle.js'));
  });
  app.get('/jar-cache-sw.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.sendFile(path.join(publicDir, 'jar-cache-sw.js'));
  });
  app.get('/cjrt-sw.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.sendFile(path.join(publicDir, 'cjrt-sw.js'));
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Pre-warm core CheerpJ 5.0 (Java 25) bootstrap assets into server RAM in background
    const coreAssets = [
      'loader.js',
      'cj3.js',
      'cj3.wasm',
      'cheerpOS.js',
      'cheerpj.css',
      'c.html',
      'c.js',
      'cj3n25.wasm',
      'x11.wasm',
    ];
    void Promise.allSettled(
      coreAssets.map(async (asset) => {
        if (cheerpjCache.has(asset)) return;
        const r = await fetch(`${CHEERPJ_UPSTREAM}/${asset}`);
        if (!r.ok) return;
        const buf = Buffer.from(await r.arrayBuffer());
        cheerpjCache.set(asset, {
          buf,
          contentType: inferCheerpJMime(asset, r.headers.get('content-type')),
        });
      })
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
