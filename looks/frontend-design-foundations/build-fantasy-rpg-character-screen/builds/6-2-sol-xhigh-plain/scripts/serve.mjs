import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: { host: { type: 'string', default: '127.0.0.1' }, port: { type: 'string', default: process.env.PORT || '5173' } }
});
const publicFiles = /^(index\.html|styles\.css|app\.js|assets\/[a-z-]+\.webp)$/;
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp'
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!publicFiles.test(file)) {
    response.writeHead(404).end();
    return;
  }

  try {
    const contents = await readFile(new URL(file, new URL('../', import.meta.url)));
    response.writeHead(200, { 'Content-Type': contentTypes[extname(file)] });
    response.end(request.method === 'HEAD' ? undefined : contents);
  } catch {
    response.writeHead(404).end();
  }
}).listen(Number(values.port), values.host, function () {
  console.log(`Local: http://${values.host}:${this.address().port}/`);
});
