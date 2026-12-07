import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchItchPreviewHtml } from '../../server/abyssService.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end();
    return;
  }

  try {
    const html = await fetchItchPreviewHtml();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(html);
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(
      '<!doctype html><html><body style="background:#1c2919;color:#feff85;font-family:monospace;padding:24px;"><h2>ZidanDev - itch.io</h2><p>Pratinjau langsung sedang tidak tersedia. Klik tautan untuk membuka zidandev.itch.io.</p></body></html>'
    );
  }
}
