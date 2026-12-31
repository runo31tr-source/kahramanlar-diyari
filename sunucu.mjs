// Siteyi kendi bilgisayarında denemek için küçük sunucu: npm run dev, sonra http://localhost:4173
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const TUR = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
const kok = path.resolve('dist');
http.createServer((q, r) => {
  const y = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const aday = [y, y + '.html', y + '/index.html'].map((p) => path.join(kok, p)).find((p) => p.startsWith(kok) && fs.existsSync(p) && fs.statSync(p).isFile());
  const f = aday ?? path.join(kok, '404.html'), b = fs.statSync(f).size, a = /bytes=(\d*)-(\d*)/.exec(q.headers.range ?? '');
  const h = { 'Content-Type': TUR[path.extname(f)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  if (a && aday) { const s = Number(a[1] || 0), e = a[2] ? Number(a[2]) : b - 1; r.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${e}/${b}`, 'Content-Length': e - s + 1 }); fs.createReadStream(f, { start: s, end: e }).pipe(r); return; }
  r.writeHead(aday ? 200 : 404, { ...h, 'Content-Length': b }); fs.createReadStream(f).pipe(r);
}).listen(4173, () => console.log('http://localhost:4173'));
