import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['../app/index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['../app/app.js', 'text/javascript; charset=utf-8']],
  ['/silhouettes.js', ['../app/silhouettes.js', 'text/javascript; charset=utf-8']],
  ['/game.css', ['../app/game.css', 'text/css; charset=utf-8']],
  ...['map','41','36','30','37'].map(id => [`/art/${id}.webp`, [`../app/art/${id}.webp`, 'image/webp']]),
  ...Array.from({ length: 104 }, (_, i) => i + 1).map(n => `silhueta-${String(n).padStart(3, '0')}`).map(id => [`/art/${id}.webp`, [`../app/art/${id}.webp`, 'image/webp']]),
  ['/style.css', ['../app/style.css', 'text/css; charset=utf-8']],
]);

export async function serveStatic(request, response, path) {
  const asset = assets.get(path);
  if (!asset || !['GET', 'HEAD'].includes(request.method)) return false;
  const bytes = await readFile(new URL(asset[0], import.meta.url));
  response.writeHead(200, { 'Content-Type': asset[1], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'" });
  response.end(request.method === 'HEAD' ? undefined : bytes);
  return true;
}
