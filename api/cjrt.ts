import type { IncomingMessage, ServerResponse } from 'node:http';
import { proxyCheerpJAsset } from '../server/abyssService.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405;
    res.end();
    return;
  }

  const parsed = new URL(req.url || '/', 'http://localhost');
  const rawPath = parsed.searchParams.get('path') || parsed.pathname.replace(/^\/(api\/cjrt|cjrt)\/?/, '');
  const rangeHeader = Array.isArray(req.headers.range) ? req.headers.range[0] : req.headers.range;

  try {
    const result = await proxyCheerpJAsset(rawPath, method, rangeHeader);
    res.statusCode = result.status;
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
    if (method === 'HEAD' || !result.body) {
      res.end();
    } else {
      res.end(result.body);
    }
  } catch {
    res.statusCode = 502;
    res.end('CheerpJ upstream proxy error');
  }
}
