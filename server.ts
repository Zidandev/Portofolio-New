import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

let cachedItchHtml: { html: string; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000;

async function fetchItchPreviewHtml(): Promise<string> {
  const now = Date.now();
  if (cachedItchHtml && now - cachedItchHtml.fetchedAt < CACHE_TTL_MS) {
    return cachedItchHtml.html;
  }

  const response = await fetch('https://zidandev.itch.io/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; PortfolioPreview/1.0)',
      Accept: 'text/html,application/xhtml+xml',
    },
  });

  if (!response.ok) {
    throw new Error(`Upstream itch.io responded with ${response.status}`);
  }

  let html = await response.text();

  // Ensure relative assets resolve against zidandev.itch.io and links open cleanly
  html = html.replace(
    /<head([^>]*)>/i,
    '<head$1><base href="https://zidandev.itch.io/" target="_blank" />'
  );
  // Eager-load game cover thumbnails so they show immediately inside the preview frame
  html = html.replace(/data-lazy_src="/g, 'src="');
  // Remove any restrictive meta CSP frame-ancestors if present
  html = html.replace(/<meta[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, '');

  cachedItchHtml = { html, fetchedAt: now };
  return html;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Server-only Easter egg verifier & cryptic sequence broadcaster (never exposed in client bundle)
  const ABYSS_SALT = 'zidane-abyss-v2';
  const CANONICAL_DIGEST_HEX = 'aec3dd552c8b705d94541cc5389c5c44fb3167803db167341b0a508392ebdfde';
  const XOR_MASK = 0x5a;
  const DEFAULT_OBFUSCATED_B64 = 'a29jbW9pbmxiaG1vYw==';

  const MORSE_DIGITS: Record<string, string> = {
    '0': '-----',
    '1': '.----',
    '2': '..---',
    '3': '...--',
    '4': '....-',
    '5': '.....',
    '6': '-....',
    '7': '--...',
    '8': '---..',
    '9': '----.',
  };

  function resolveServerCodeDigits(): string {
    const envCode = (process.env.EASTER_EGG_CODE || '').trim();
    if (/^\d{6,32}$/.test(envCode)) {
      return envCode;
    }
    const raw = Buffer.from(DEFAULT_OBFUSCATED_B64, 'base64');
    return Array.from(raw, (b) => String.fromCharCode(b ^ XOR_MASK)).join('');
  }

  function sha256Buf(val: string): Buffer {
    return crypto.createHash('sha256').update(`${ABYSS_SALT}:${val}`).digest();
  }

  function encodeBinaryChunk(digits: string): string {
    return digits
      .split('')
      .map((d) => Number(d).toString(2).padStart(4, '0'))
      .join(' ');
  }

  function encodeMorseTokens(digits: string): string[] {
    return digits.split('').map((d) => MORSE_DIGITS[d] || '.....');
  }

  // Convert Morse tokens into normalized Pramuka Sandi Rumput geometry ('s'=short spike, 't'=tall spike, 'g'=gap)
  function encodeRumputPattern(digits: string): string {
    return encodeMorseTokens(digits)
      .map((code) =>
        code
          .split('')
          .map((ch) => (ch === '.' ? 's' : 't'))
          .join('')
      )
      .join('g');
  }

  const verifyWindowMap = new Map<string, { count: number; resetAt: number }>();

  app.post('/api/abyss/verify', (req, res) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const entry = verifyWindowMap.get(clientIp);
    if (!entry || now > entry.resetAt) {
      verifyWindowMap.set(clientIp, { count: 1, resetAt: now + 60_000 });
    } else {
      entry.count += 1;
      if (entry.count > 45) {
        res.status(429).json({ unlocked: false });
        return;
      }
    }

    const body = req.body as { attempt?: unknown } | undefined;
    const rawAttempt = typeof body?.attempt === 'string' ? body.attempt.trim() : '';
    if (!rawAttempt || rawAttempt.length > 64) {
      res.status(200).json({ unlocked: false });
      return;
    }

    const expectedHex =
      process.env.EASTER_EGG_CODE && process.env.EASTER_EGG_CODE.trim().length > 0
        ? sha256Buf(process.env.EASTER_EGG_CODE.trim()).toString('hex')
        : CANONICAL_DIGEST_HEX;

    const candidateBuf = sha256Buf(rawAttempt);
    const expectedBuf = Buffer.from(expectedHex, 'hex');

    if (
      candidateBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, expectedBuf)
    ) {
      res.status(200).json({
        unlocked: true,
        echoToken: rawAttempt,
      });
      return;
    }

    res.status(200).json({ unlocked: false });
  });

  // Returns ONLY a single server-clock-paced cryptic Matrix stream (blended directly into falling Kanji columns)
  app.get('/api/abyss/pulse', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const horrorActive = req.query.mode === 'horror';
    const digits = resolveServerCodeDigits();
    const len = digits.length;
    const partA = digits.slice(0, Math.ceil(len * 0.38));
    const partB = digits.slice(Math.ceil(len * 0.38), Math.ceil(len * 0.7));
    const partC = digits.slice(Math.ceil(len * 0.7));

    const toVerticalChars = (marker: string, text: string): string[] => [
      '「',
      marker,
      '」',
      ...text.split(''),
      '「',
      '終',
      '」',
    ];

    const toRumputTokens = (sub: string): string[] =>
      encodeMorseTokens(sub).map((m) =>
        m
          .split('')
          .map((ch) => (ch === '.' ? 's' : 't'))
          .join('')
      );

    // Advance one erratic sequence phase every 7.5 seconds on server clock
    const tick = Math.floor(Date.now() / 7500);
    const phase = tick % 10;

    if (horrorActive) {
      const horrorLines = [
        'TERLAMBAT ZABA',
        'PLAYLIST SETAN',
        'EMVEPE TERKUNCI',
        'JAS HITAM HALU',
        'TIADA JALAN PULANG',
      ];
      res.json({
        slot: tick,
        kind: 'whisper',
        tokens: toVerticalChars('呪', horrorLines[tick % horrorLines.length]),
      });
      return;
    }

    switch (phase) {
      case 0:
        res.json({
          slot: tick,
          kind: 'whisper',
          tokens: toVerticalChars('警', 'JANGAN SENTUH BAHASA ASING'),
        });
        return;
      case 1:
        res.json({
          slot: tick,
          kind: 'morse',
          tokens: ['「', '壱', '」', ...encodeMorseTokens(partA), '「', '終', '」'],
        });
        return;
      case 2:
        res.json({
          slot: tick,
          kind: 'binary',
          // Decoy stream marked 偽 ("fake") to mislead careless decoders
          tokens: ['「', '偽', '」', '1110', '0011', '1001', '0110', '「', '終', '」'],
        });
        return;
      case 3:
        res.json({
          slot: tick,
          kind: 'whisper',
          tokens: toVerticalChars('導', 'ABAIKAN 偽  SATUKAN 壱 弐 参'),
        });
        return;
      case 4:
        res.json({
          slot: tick,
          kind: 'rumput',
          tokens: ['「', '弐', '」', ...toRumputTokens(partB), '「', '終', '」'],
        });
        return;
      case 5:
        res.json({
          slot: tick,
          kind: 'whisper',
          tokens: toVerticalChars('警', 'TUTS SUMBANG ITU PERINGATAN'),
        });
        return;
      case 6:
        res.json({
          slot: tick,
          kind: 'binary',
          tokens: ['「', '参', '」', ...encodeBinaryChunk(partC).split(' '), '「', '終', '」'],
        });
        return;
      case 7:
        res.json({
          slot: tick,
          kind: 'morse',
          // Decoy stream marked 虚 ("void")
          tokens: ['「', '虚', '」', '---..', '.....', '....-', '---..', '「', '終', '」'],
        });
        return;
      case 8:
        res.json({
          slot: tick,
          kind: 'whisper',
          tokens: toVerticalChars('鍵', 'KETIK DI BALIK BAHASA ASING'),
        });
        return;
      default:
        res.json({
          slot: tick,
          kind: 'whisper',
          tokens: toVerticalChars('罠', 'SEKALINYA MASUK TIADA PULANG'),
        });
        return;
    }
  });

  app.get('/api/preview/itchio', async (_req, res) => {
    try {
      const html = await fetchItchPreviewHtml();
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.removeHeader('X-Frame-Options');
      res.send(html);
    } catch (err) {
      res.status(502).send(
        '<!doctype html><html><body style="background:#1c2919;color:#feff85;font-family:monospace;padding:24px;"><h2>ZidanDev - itch.io</h2><p>Pratinjau langsung sedang tidak tersedia. Klik tautan untuk membuka zidandev.itch.io.</p></body></html>'
      );
    }
  });

  // Optional fallback caching proxy for CheerpJ 5.0 (Java 25) runtime files
  const cheerpjCache = new Map<string, { buf: Buffer; contentType: string }>();
  const CHEERPJ_UPSTREAM = 'https://cjrtnc.leaningtech.com/5.0';

  function inferCheerpJMime(subpath: string, upstreamType: string | null): string {
    if (subpath.endsWith('.js')) return 'application/javascript; charset=utf-8';
    if (subpath.endsWith('.wasm')) return 'application/wasm';
    if (subpath.endsWith('.css')) return 'text/css; charset=utf-8';
    if (subpath.endsWith('.html')) return 'text/html; charset=utf-8';
    return upstreamType || 'application/octet-stream';
  }

  app.use('/cjrt', async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).end();
      return;
    }

    const rawPath = req.path.replace(/^\/+/, '');
    if (!rawPath || rawPath.includes('..')) {
      res.status(400).end();
      return;
    }

    const rangeHeader = req.headers.range;

    // Serve cached full small runtime files immediately from RAM when no byte range is requested
    if (!rangeHeader) {
      const hit = cheerpjCache.get(rawPath);
      if (hit) {
        res.setHeader('Content-Type', hit.contentType);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('Content-Length', String(hit.buf.byteLength));
        if (req.method === 'HEAD') {
          res.status(200).end();
        } else {
          res.status(200).send(hit.buf);
        }
        return;
      }
    }

    try {
      const upstreamUrl = `${CHEERPJ_UPSTREAM}/${rawPath}`;
      const headers: Record<string, string> = {};
      if (rangeHeader) {
        headers.Range = Array.isArray(rangeHeader) ? rangeHeader[0] : rangeHeader;
      }

      const upstream = await fetch(upstreamUrl, {
        method: req.method,
        headers,
      });

      const contentType = inferCheerpJMime(rawPath, upstream.headers.get('content-type'));
      res.setHeader('Content-Type', contentType);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      const contentRange = upstream.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);

      const contentLength = upstream.headers.get('content-length');
      if (contentLength) res.setHeader('Content-Length', contentLength);

      if (req.method === 'HEAD') {
        res.status(upstream.status).end();
        return;
      }

      const arrBuf = await upstream.arrayBuffer();
      const buf = Buffer.from(arrBuf);
      res.setHeader('Content-Length', String(buf.byteLength));

      // Cache full non-range assets up to 8 MB in RAM (loader.js, cj3.js, cj3.wasm, cj3n*.wasm, cheerpOS.js, c.html, c.js)
      if (upstream.status === 200 && !rangeHeader && buf.byteLength > 0 && buf.byteLength <= 8 * 1024 * 1024) {
        cheerpjCache.set(rawPath, { buf, contentType });
      }

      res.status(upstream.status).send(buf);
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
        }
      },
    })
  );
  app.get('/cheerpj-runner.html', (_req, res) => {
    res.sendFile(path.join(publicDir, 'cheerpj-runner.html'));
  });
  app.get('/space-shooter-bundle.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.sendFile(path.join(publicDir, 'space-shooter-bundle.js'));
  });
  app.get('/jar-cache-sw.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.sendFile(path.join(publicDir, 'jar-cache-sw.js'));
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
