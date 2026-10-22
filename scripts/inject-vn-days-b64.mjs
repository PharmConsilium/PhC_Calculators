import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jsonPath = join(root, 'calculators/mkb10/vn-days.json');
const b64Path = join(root, 'calculators/mkb10/vn-days.gz.b64');
const htmlPath = join(root, 'calculators/mkb10/index.html');

const json = readFileSync(jsonPath);
const b64 = gzipSync(json).toString('base64');
writeFileSync(b64Path, b64);
console.log('wrote vn-days.gz.b64', b64.length, 'chars');

let html = readFileSync(htmlPath, 'utf8');
const assign = `var VN_DAYS_B64 = '${b64}';`;

if (html.includes('var VN_DAYS_B64 = ')) {
  html = html.replace(/var VN_DAYS_B64 = '[^']*';/, assign);
  console.log('replaced existing VN_DAYS_B64');
} else {
  const marker = "var DATA_B64 = '";
  const idx = html.indexOf(marker);
  if (idx < 0) throw new Error('DATA_B64 not found');
  const end = html.indexOf("';", idx + marker.length);
  if (end < 0) throw new Error('DATA_B64 end not found');
  html = html.slice(0, end + 2) + '\n  ' + assign + '\n' + html.slice(end + 2);
  console.log('injected VN_DAYS_B64');
}

writeFileSync(htmlPath, html);
console.log('done, html bytes', Buffer.byteLength(html));
