#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const port = Number(process.argv[2]) || 8765;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
};

const binaryExts = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf']);

/** @param {string} urlPath */
async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath === '/' ? '/calculators/bmi/preview.html' : urlPath);
  let file = join(root, decoded);
  try {
    const st = await stat(file);
    if (st.isDirectory()) {
      file = join(file, 'index.html');
    }
  } catch {
    if (!extname(file)) {
      file = join(file, 'index.html');
    }
  }
  return file;
}

createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  const file = await resolveFile(path);
  const ext = extname(file).toLowerCase();
  try {
    if (binaryExts.has(ext)) {
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
      res.end(data);
      return;
    }

    let data = await readFile(file, 'utf8');
    // Локальный просмотр: фрагмент index.html → полная страница (без iframe, для Inspect в Cursor)
    if (
      ext === '.html' &&
      !/^\s*<!DOCTYPE/i.test(data) &&
      data.includes('class="fc-calc"')
    ) {
      data = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Калькулятор — локальный просмотр</title>
  <style>body{margin:0;padding:16px;background:#eff0f2;}</style>
</head>
<body>
${data}
</body>
</html>`;
    }
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/html; charset=utf-8' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(port, () => {
  const url = `http://localhost:${port}/calculators/bmi/preview.html`;
  console.log(`Serving ${root}`);
  console.log(url);
});
