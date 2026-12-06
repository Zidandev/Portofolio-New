const RUNTIME_CACHE = 'zidane-cjrt-runtime-v5';
const LEGACY_CACHE = 'zidane-jar-runtime-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .delete(LEGACY_CACHE)
      .catch(() => {})
      .then(() => self.clients.claim())
  );
});

function isCheerpJRuntimeUrl(url) {
  if (url.origin === 'https://cjrtnc.leaningtech.com' && url.pathname.startsWith('/5.0/')) {
    return true;
  }
  if (url.origin === self.location.origin) {
    return (
      url.pathname.startsWith('/cjrt/') ||
      url.pathname.startsWith('/games/') ||
      url.pathname === '/space-shooter-bundle.js'
    );
  }
  return false;
}

function buildRangeCacheUrl(rawUrl, rangeHeader) {
  const u = new URL(rawUrl);
  u.searchParams.set('__cjrt_range', rangeHeader);
  return u.href;
}

async function handleRangeRequest(request, cache) {
  const rangeHeader = request.headers.get('range');
  const rangeKey = buildRangeCacheUrl(request.url, rangeHeader);
  const cached = await cache.match(rangeKey);
  if (cached) {
    const buf = await cached.arrayBuffer();
    const status = Number(cached.headers.get('X-CJ-Status') || '206');
    const contentType = cached.headers.get('X-CJ-Content-Type') || 'application/octet-stream';
    const contentRange = cached.headers.get('X-CJ-Content-Range');
    const headers = new Headers({
      'Content-Type': contentType,
      'Content-Length': String(buf.byteLength),
      'Accept-Ranges': 'bytes',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Expose-Headers': 'content-length,content-range',
    });
    if (status === 206 && contentRange) {
      headers.set('Content-Range', contentRange);
    }
    return new Response(buf, {
      status,
      statusText: status === 206 ? 'Partial Content' : 'OK',
      headers,
    });
  }

  const netRes = await fetch(request);
  if (netRes && (netRes.status === 206 || netRes.status === 200)) {
    const clone = netRes.clone();
    clone
      .arrayBuffer()
      .then((buf) => {
        const metaHeaders = new Headers({
          'Content-Type': 'application/octet-stream',
          'X-CJ-Status': String(netRes.status),
          'X-CJ-Content-Type': netRes.headers.get('content-type') || 'application/octet-stream',
          'X-CJ-Content-Range': netRes.headers.get('content-range') || '',
        });
        return cache.put(rangeKey, new Response(buf, { status: 200, headers: metaHeaders }));
      })
      .catch(() => {});
  }
  return netRes;
}

async function handleCacheFirst(request, cache) {
  if (request.headers.has('range')) {
    return handleRangeRequest(request, cache);
  }

  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) {
    return cached;
  }

  const netRes = await fetch(request);
  if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
    cache.put(request, netRes.clone()).catch(() => {});
  }
  return netRes;
}

async function handleRunnerDocument(request, cache) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const netRes = await fetch(request, { signal: controller.signal });
    clearTimeout(timer);
    if (netRes && netRes.status === 200) {
      cache.put(request, netRes.clone()).catch(() => {});
    }
    return netRes;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
    if (cached) return cached;
    return fetch(request);
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.origin === self.location.origin && url.pathname === '/cheerpj-runner.html') {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) => handleRunnerDocument(request, cache))
    );
    return;
  }

  if (isCheerpJRuntimeUrl(url)) {
    event.respondWith(caches.open(RUNTIME_CACHE).then((cache) => handleCacheFirst(request, cache)));
  }
});
