// Máy chủ tĩnh cho E2E: phục vụ một thư mục build kèm đúng header trong tệp _headers của build đó (cú pháp Cloudflare Pages:
// một dòng đường dẫn, rồi các dòng "Tên: giá trị" thụt lề). Có thể chuyển /v1 tới API cục bộ, để Desk gọi API cùng gốc.
// Chỉ nghe trên 127.0.0.1. Không dùng cho production.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      rules.push({ pattern: line.trim(), headers: [] });
      continue;
    }
    const at = line.indexOf(':');
    if (at === -1 || rules.length === 0) throw new Error(`unreadable _headers line: ${line.trim()}`);
    rules.at(-1).headers.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
  }
  return rules;
}

function headersFor(rules, pathname) {
  const out = {};
  for (const { pattern, headers } of rules) {
    const matches = pattern.endsWith('*') ? pathname.startsWith(pattern.slice(0, -1)) : pathname === pattern;
    if (matches) for (const [name, value] of headers) out[name.toLowerCase()] = value;
  }
  return out;
}

export async function serveBuild({ dir, port, apiTarget = null }) {
  const headersFile = join(dir, '_headers');
  if (!existsSync(headersFile)) throw new Error(`no _headers file in ${dir}`);
  const rules = parseHeaders(readFileSync(headersFile, 'utf8'));
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1');
    if (apiTarget !== null && pathname.startsWith('/v1/')) {
      const upstream = request(`${apiTarget}${req.url}`, { method: req.method, headers: req.headers }, (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
      });
      upstream.on('error', () => res.writeHead(502).end());
      req.pipe(upstream);
      return;
    }
    const wanted = normalize(join(dir, decodeURIComponent(pathname)));
    let file = wanted.startsWith(dir + sep) || wanted === dir || wanted === `${dir}${sep}` ? wanted : null;
    if (file !== null && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    const found = file !== null && existsSync(file) && statSync(file).isFile();
    const fallback = join(dir, '404.html');
    const body = found ? readFileSync(file) : existsSync(fallback) ? readFileSync(fallback) : Buffer.from('not found');
    res.writeHead(found ? 200 : 404, { ...headersFor(rules, pathname), 'content-type': TYPES[extname(found ? file : fallback)] ?? 'application/octet-stream' });
    res.end(body);
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(resolve);
      }),
  };
}
