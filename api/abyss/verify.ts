import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  extractClientIp,
  readJsonBodySafe,
  verifyAbyssAttempt,
} from '../../server/abyssService.js';

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ unlocked: false }));
    return;
  }

  const body = await readJsonBodySafe(req);
  const result = verifyAbyssAttempt(body?.attempt, extractClientIp(req));
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(result.body));
}
