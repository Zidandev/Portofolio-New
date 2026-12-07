import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';

const ABYSS_SALT = 'zidane-abyss-v2';
const CANONICAL_DIGEST_HEX = 'aec3dd552c8b705d94541cc5389c5c44fb3167803db167341b0a508392ebdfde';
const XOR_MASK = 0x5a;
const DEFAULT_OBFUSCATED_B64 = 'a29jbW9pbmxiaG1vYw==';

const MORSE_CHARS: Record<string, string> = {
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
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
};

export interface AbyssPulseResponse {
  slot: number;
  kind: 'whisper' | 'morse' | 'binary' | 'rumput';
  tokens: string[];
}

export interface AbyssVerifyResponse {
  status: number;
  body: {
    unlocked: boolean;
    echoToken?: string;
  };
}

const verifyWindowMap = new Map<string, { count: number; resetAt: number }>();

function readConfiguredEasterEggCode(): string {
  const candidates = [
    process.env.EASTER_EGG_CODE,
    process.env.ABYSS_CODE,
    process.env.EASTER_EGG_SECRET,
    process.env.VITE_EASTER_EGG_CODE,
  ];
  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue;
    let cleaned = candidate.trim();
    if (
      (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
      (cleaned.startsWith("'") && cleaned.endsWith("'"))
    ) {
      cleaned = cleaned.slice(1, -1).trim();
    }
    if (cleaned.length > 0 && cleaned.length <= 64) {
      return cleaned;
    }
  }
  return '';
}

function resolveServerCodeDigits(): string {
  const envCode = readConfiguredEasterEggCode();
  if (envCode.length > 0) {
    return envCode;
  }
  const raw = Buffer.from(DEFAULT_OBFUSCATED_B64, 'base64');
  return Array.from(raw, (b) => String.fromCharCode(b ^ XOR_MASK)).join('');
}

function sha256Buf(val: string): Buffer {
  return crypto.createHash('sha256').update(`${ABYSS_SALT}:${val}`).digest();
}

function encodeBinaryChunk(code: string): string {
  return code
    .split('')
    .map((ch) => {
      if (/^\d$/.test(ch)) {
        return Number(ch).toString(2).padStart(4, '0');
      }
      return ch.charCodeAt(0).toString(2).padStart(8, '0');
    })
    .join(' ');
}

function encodeMorseTokens(code: string): string[] {
  return code
    .toUpperCase()
    .split('')
    .map((ch) => MORSE_CHARS[ch] || '.-.-.-');
}

export function extractClientIp(req: IncomingMessage & { ip?: string }): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export async function readJsonBodySafe(
  req: IncomingMessage & { body?: unknown }
): Promise<Record<string, unknown> | null> {
  const parseJsonText = (rawText: string): Record<string, unknown> | null => {
    try {
      const parsed = JSON.parse(rawText);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  };

  if (Buffer.isBuffer(req.body)) {
    return parseJsonText(req.body.toString('utf8'));
  }
  if (req.body instanceof Uint8Array) {
    return parseJsonText(Buffer.from(req.body).toString('utf8'));
  }
  if (typeof req.body === 'string') {
    return parseJsonText(req.body);
  }
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }

  try {
    let totalBytes = 0;
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.byteLength;
      if (totalBytes > 4096) {
        return null;
      }
      chunks.push(buf);
    }
    if (chunks.length === 0) return null;
    return parseJsonText(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

export function verifyAbyssAttempt(rawInput: unknown, clientIp: string): AbyssVerifyResponse {
  const now = Date.now();
  const entry = verifyWindowMap.get(clientIp);
  if (!entry || now > entry.resetAt) {
    verifyWindowMap.set(clientIp, { count: 1, resetAt: now + 60_000 });
  } else {
    entry.count += 1;
    if (entry.count > 45) {
      return { status: 429, body: { unlocked: false } };
    }
  }

  const rawAttempt = typeof rawInput === 'string' ? rawInput.trim() : '';
  if (!rawAttempt || rawAttempt.length > 64) {
    return { status: 200, body: { unlocked: false } };
  }

  const configuredCode = readConfiguredEasterEggCode();
  const expectedHex =
    configuredCode.length > 0
      ? sha256Buf(configuredCode).toString('hex')
      : CANONICAL_DIGEST_HEX;

  const candidateBuf = sha256Buf(rawAttempt);
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  if (
    candidateBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(candidateBuf, expectedBuf)
  ) {
    return {
      status: 200,
      body: {
        unlocked: true,
        echoToken: rawAttempt,
      },
    };
  }

  return { status: 200, body: { unlocked: false } };
}

export function getAbyssPulse(horrorActive: boolean): AbyssPulseResponse {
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
    return {
      slot: tick,
      kind: 'whisper',
      tokens: toVerticalChars('呪', horrorLines[tick % horrorLines.length]),
    };
  }

  switch (phase) {
    case 0:
      return {
        slot: tick,
        kind: 'whisper',
        tokens: toVerticalChars('警', 'JANGAN SENTUH BAHASA ASING'),
      };
    case 1:
      return {
        slot: tick,
        kind: 'morse',
        tokens: ['「', '壱', '」', ...encodeMorseTokens(partA), '「', '終', '」'],
      };
    case 2:
      return {
        slot: tick,
        kind: 'binary',
        tokens: ['「', '偽', '」', '1110', '0011', '1001', '0110', '「', '終', '」'],
      };
    case 3:
      return {
        slot: tick,
        kind: 'whisper',
        tokens: toVerticalChars('導', 'ABAIKAN 偽  SATUKAN 壱 弐 参'),
      };
    case 4:
      return {
        slot: tick,
        kind: 'rumput',
        tokens: ['「', '弐', '」', ...toRumputTokens(partB), '「', '終', '」'],
      };
    case 5:
      return {
        slot: tick,
        kind: 'whisper',
        tokens: toVerticalChars('警', 'TUTS SUMBANG ITU PERINGATAN'),
      };
    case 6:
      return {
        slot: tick,
        kind: 'binary',
        tokens: ['「', '参', '」', ...encodeBinaryChunk(partC).split(' '), '「', '終', '」'],
      };
    case 7:
      return {
        slot: tick,
        kind: 'morse',
        tokens: ['「', '虚', '」', '---..', '.....', '....-', '---..', '「', '終', '」'],
      };
    case 8:
      return {
        slot: tick,
        kind: 'whisper',
        tokens: toVerticalChars('鍵', 'KETIK DI BALIK BAHASA ASING'),
      };
    default:
      return {
        slot: tick,
        kind: 'whisper',
        tokens: toVerticalChars('罠', 'SEKALINYA MASUK TIADA PULANG'),
      };
  }
}

let cachedItchHtml: { html: string; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000;

export async function fetchItchPreviewHtml(): Promise<string> {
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
  html = html.replace(
    /<head([^>]*)>/i,
    '<head$1><base href="https://zidandev.itch.io/" target="_blank" />'
  );
  html = html.replace(/data-lazy_src="/g, 'src="');
  html = html.replace(/<meta[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, '');

  cachedItchHtml = { html, fetchedAt: now };
  return html;
}

export const CHEERPJ_UPSTREAM = 'https://cjrtnc.leaningtech.com/5.0';
export const cheerpjCache = new Map<string, { buf: Buffer; contentType: string }>();

export function inferCheerpJMime(subpath: string, upstreamType: string | null): string {
  if (subpath.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (subpath.endsWith('.wasm')) return 'application/wasm';
  if (subpath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (subpath.endsWith('.html')) return 'text/html; charset=utf-8';
  return upstreamType || 'application/octet-stream';
}

export async function proxyCheerpJAsset(
  rawPath: string,
  method: string,
  rangeHeader?: string
): Promise<{
  status: number;
  headers: Record<string, string>;
  body?: Buffer;
}> {
  const cleanPath = rawPath.replace(/^\/+/, '');
  if (!cleanPath || cleanPath.includes('..') || /[^a-zA-Z0-9._\-/]/.test(cleanPath)) {
    return { status: 400, headers: {} };
  }

  if (!rangeHeader) {
    const hit = cheerpjCache.get(cleanPath);
    if (hit) {
      return {
        status: 200,
        headers: {
          'Content-Type': hit.contentType,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
          'Content-Length': String(hit.buf.byteLength),
        },
        body: method === 'HEAD' ? undefined : hit.buf,
      };
    }
  }

  const upstreamHeaders: Record<string, string> = {};
  if (rangeHeader) {
    upstreamHeaders.Range = rangeHeader;
  }

  const upstream = await fetch(`${CHEERPJ_UPSTREAM}/${cleanPath}`, {
    method,
    headers: upstreamHeaders,
  });

  const contentType = inferCheerpJMime(cleanPath, upstream.headers.get('content-type'));
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
  };

  const contentRange = upstream.headers.get('content-range');
  if (contentRange) headers['Content-Range'] = contentRange;
  const contentLength = upstream.headers.get('content-length');
  if (contentLength) headers['Content-Length'] = contentLength;

  if (method === 'HEAD') {
    return { status: upstream.status, headers };
  }

  const buf = Buffer.from(await upstream.arrayBuffer());
  headers['Content-Length'] = String(buf.byteLength);

  if (
    upstream.status === 200 &&
    !rangeHeader &&
    buf.byteLength > 0 &&
    buf.byteLength <= 8 * 1024 * 1024
  ) {
    cheerpjCache.set(cleanPath, { buf, contentType });
  }

  return { status: upstream.status, headers, body: buf };
}
