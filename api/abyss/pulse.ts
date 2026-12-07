import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAbyssPulse } from '../../server/abyssService.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end();
    return;
  }

  const parsed = new URL(req.url || '/', 'http://localhost');
  const horrorActive = parsed.searchParams.get('mode') === 'horror';
  const payload = getAbyssPulse(horrorActive);

  res.statusCode = 200;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}
