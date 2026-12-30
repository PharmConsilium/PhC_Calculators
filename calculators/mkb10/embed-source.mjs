/**
 * Embed order-1657 screenshot + PDF into index.html (self-contained admin paste).
 * PDF base64 lives in <script type="text/plain"> so it cannot break </script>.
 *
 * Run: node calculators/mkb10/embed-source.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const dir = dirname(fileURLToPath(import.meta.url));
let html = readFileSync(join(dir, 'index.html'), 'utf8');

const pngPath = join(dir, 'media', 'order-1657-header.png');
const pdfPath = join(dir, 'media', 'order-1657.pdf');
const pngBuf = readFileSync(pngPath);
const pdfBuf = readFileSync(pdfPath);
const pngDataUri = `data:image/png;base64,${pngBuf.toString('base64')}`;
const pdfB64 = pdfBuf.toString('base64');

const pngFrom = 'src="media/order-1657-header.png"';
if (html.includes(pngFrom)) {
  html = html.split(pngFrom).join(`src="${pngDataUri}"`);
  console.log('embedded png', Math.round(pngBuf.length / 1024) + 'KB');
} else if (html.includes('src="data:image/png;base64,')) {
  console.log('png already embedded');
} else {
  console.error('png placeholder not found');
  process.exit(1);
}

const linkFrom = 'href="media/order-1657.pdf"';
const linkTo = 'href="#" role="button" data-fc-mkb-pdf';
if (html.includes(linkFrom)) {
  html = html.split(linkFrom).join(linkTo);
  console.log('switched pdf link to embedded opener');
} else if (html.includes('data-fc-mkb-pdf')) {
  console.log('pdf link already uses embedded opener');
} else {
  console.error('pdf link placeholder not found');
  process.exit(1);
}

const holderOpen = '<script type="text/plain" id="fc-mkb-order-1657-b64">';
const holderClose = '</script>';
const holder = holderOpen + pdfB64 + holderClose;

if (html.includes('id="fc-mkb-order-1657-b64"')) {
  html = html.replace(
    /<script type="text\/plain" id="fc-mkb-order-1657-b64">[\s\S]*?<\/script>/,
    holder
  );
  console.log('replaced fc-mkb-order-1657-b64 holder');
} else {
  const beforeWidget = html.lastIndexOf('<script>');
  if (beforeWidget < 0) {
    console.error('widget <script> not found');
    process.exit(1);
  }
  html = html.slice(0, beforeWidget) + '  ' + holder + '\n  ' + html.slice(beforeWidget);
  console.log('injected fc-mkb-order-1657-b64', Math.round(pdfBuf.length / 1024) + 'KB');
}

// Strip legacy in-script PDF assignment if still present.
if (/var ORDER_1657_PDF_B64 = '[^']*';/.test(html)) {
  html = html.replace(/\n?\s*var ORDER_1657_PDF_B64 = '[^']*';/, '');
  console.log('removed legacy ORDER_1657_PDF_B64');
}

writeFileSync(join(dir, 'index.html'), html);
console.log(
  'done',
  Math.round(Buffer.byteLength(html) / 1024) + 'KB html',
  '(pdf',
  Math.round(pdfBuf.length / 1024) + 'KB →',
  Math.round(pdfB64.length / 1024) + 'KB b64)'
);
