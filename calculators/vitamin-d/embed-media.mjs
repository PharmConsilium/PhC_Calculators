import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const dir = join(dirname(fileURLToPath(import.meta.url)));
let html = readFileSync(join(dir, 'index.html'), 'utf8');

for (const file of ['appendix-1.jpg', 'appendix-5.jpg', 'appendix-6.jpg']) {
  const buf = readFileSync(join(dir, 'media', file));
  const dataUri = `data:image/jpeg;base64,${buf.toString('base64')}`;
  const from = `src="media/${file}"`;
  if (!html.includes(from)) {
    console.error('not found', from);
    process.exit(1);
  }
  html = html.split(from).join(`src="${dataUri}"`);
  console.log('embedded', file, Math.round(buf.length / 1024) + 'KB');
}

writeFileSync(join(dir, 'index.html'), html);
console.log('done', Math.round(html.length / 1024) + 'KB html');
