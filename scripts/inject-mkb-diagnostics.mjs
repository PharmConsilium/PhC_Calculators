import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jsonPath = join(root, 'calculators/mkb10/diagnostics.json');
const b64Path = join(root, 'calculators/mkb10/diagnostics.gz.b64');
const htmlPath = join(root, 'calculators/mkb10/index.html');

const json = readFileSync(jsonPath);
const b64 = gzipSync(json).toString('base64');
writeFileSync(b64Path, b64);
console.log('wrote diagnostics.gz.b64', b64.length, 'chars');

let html = readFileSync(htmlPath, 'utf8');
const assign = `var DIAG_B64 = '${b64}';`;

if (html.includes('var DIAG_B64 = ')) {
  html = html.replace(/var DIAG_B64 = '[^']*';/, assign);
  console.log('replaced existing DIAG_B64');
} else if (html.includes('var VN_DAYS_B64 = ')) {
  html = html.replace(/(var VN_DAYS_B64 = '[^']*';)/, `$1\n  ${assign}`);
  console.log('injected DIAG_B64 after VN_DAYS_B64');
} else {
  throw new Error('VN_DAYS_B64 not found — cannot inject DIAG_B64');
}

writeFileSync(htmlPath, html);
console.log('done, html bytes', Buffer.byteLength(html));
