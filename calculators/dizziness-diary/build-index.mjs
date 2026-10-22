/**
 * Builds calculators/dizziness-diary/index.html
 * Run: node calculators/dizziness-diary/build-index.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { PATIENT_FIELDS, QUESTIONS, calculate } from './calc.js';

const dir = dirname(fileURLToPath(import.meta.url));
const existing = readFileSync(join(dir, 'index.html'), 'utf8');
const styleMatch = existing.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch) throw new Error('No <style>');

let sharedCss = styleMatch[1].replace(
  /\/\* DD-EXTRA[\s\S]*?\/\* \/DD-EXTRA \*\//g,
  ''
);

const extraCss = `
/* DD-EXTRA */
.fc-calc[data-calculator="dizziness-diary"] {
  max-width: 44rem;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__panel {
  margin-bottom: 12px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-patient {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-patient .fc-calc__field--full {
  grid-column: 1 / -1;
}

@media (max-width: 479px) {
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-patient {
    grid-template-columns: 1fr;
  }
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-q-panel {
  margin-bottom: 12px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-q-panel:last-child {
  margin-bottom: 0;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-q {
  margin: 0;
  padding: 0;
  border: none;
  min-width: 0;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-q-legend {
  display: block;
  margin: 0 0 10px;
  padding: 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 16px;
  line-height: 1.35;
  color: var(--fc-text);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-item {
  margin: 0 0 10px;
  padding: 10px 12px;
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  background: var(--fc-bg-surface);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-item-label {
  display: block;
  margin: 0 0 8px;
  font-size: 15px;
  line-height: 1.35;
  color: var(--fc-text);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-yn {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-yn-opt,
.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-opt {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 12px 10px;
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  background: var(--fc-bg-surface);
  font-size: 15px;
  line-height: 1.25;
  color: var(--fc-text);
  cursor: pointer;
  text-align: center;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-opt {
  justify-content: flex-start;
  text-align: left;
  gap: 10px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-yn-opt:hover:not(:has(input:checked)),
.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-opt:hover:not(:has(input:checked)) {
  background: rgba(0, 94, 236, 0.04);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-yn-opt:has(input:checked),
.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-opt:has(input:checked) {
  background: rgba(0, 94, 236, 0.1);
  border-color: var(--fc-blue);
  color: var(--fc-blue);
  font-family: var(--fc-font-semibold);
  font-weight: 600;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-yn-opt input,
.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-opt input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-text {
  width: 100%;
  min-height: 88px;
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  background: var(--fc-bg-input);
  font: inherit;
  color: var(--fc-text);
  resize: vertical;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-textarea-slot:empty {
  min-height: 88px;
  margin-top: 8px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-text:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(0, 94, 236, 0.12);
  border-color: var(--fc-blue);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-subhint {
  margin: 0 0 8px;
  font-size: 14px;
  color: #263048;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-list li {
  margin: 0 0 12px;
  padding: 0 0 12px;
  border-bottom: 1px solid var(--fc-border);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-list li:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-title {
  display: block;
  margin: 0 0 4px;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 14px;
  line-height: 1.35;
  color: var(--fc-text);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-value {
  display: block;
  font-size: 15px;
  line-height: 1.45;
  color: #263048;
  white-space: pre-wrap;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-bullets {
  margin: 0;
  padding: 0 0 0 1.15em;
  list-style: disc;
  color: #263048;
  font-size: 15px;
  line-height: 1.45;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-bullets li {
  margin: 0 0 4px;
  padding: 0;
  border: none;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-bullets li:last-child {
  margin-bottom: 0;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-empty {
  margin: 0;
  font-size: 15px;
  color: #263048;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-label {
  margin-bottom: 12px;
  text-align: left;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-wrap {
  text-align: left;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result,
.fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-list,
.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-empty {
  text-align: left;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-actions {
  margin: 0 0 16px;
  text-align: left;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-actions[hidden] {
  display: none !important;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 14px 24px;
  font-family: var(--fc-font-semibold);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--fc-blue);
  background: rgba(0, 94, 236, 0.06);
  border: 2px solid var(--fc-blue);
  border-radius: var(--fc-radius);
  box-shadow: 0 1px 2px rgba(16, 56, 79, 0.06);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-btn::before {
  content: '';
  display: inline-block;
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  background-color: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M14 2v6h6M12 18v-6M9 15l3 3 3-3' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M14 2v6h6M12 18v-6M9 15l3 3 3-3' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-btn:hover:not(:disabled) {
  color: #fff;
  background: var(--fc-blue);
  border-color: var(--fc-blue);
  box-shadow: 0 4px 12px rgba(0, 94, 236, 0.28);
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-btn:focus-visible {
  outline: 2px solid var(--fc-blue);
  outline-offset: 2px;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-btn:disabled {
  opacity: 0.6;
  cursor: wait;
  box-shadow: none;
}

@media print {
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__head,
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__body,
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__actions,
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__notes,
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__foot,
  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-pdf-actions {
    display: none !important;
  }

  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__result-wrap {
    display: block !important;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    box-shadow: none;
  }

  .fc-calc[data-calculator="dizziness-diary"] .fc-calc__card {
    box-shadow: none;
    padding: 0;
  }
}
/* /DD-EXTRA */
`;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Placeholder without a closing textarea tag — admin HTML field is itself a textarea. */
function textareaSlot(name, rows, placeholder, extraAttrs) {
  const attrs = extraAttrs ? ` ${extraAttrs}` : '';
  return `<div class="fc-calc__dd-textarea-slot" data-dd-textarea="${esc(name)}" data-rows="${rows}" data-placeholder="${esc(placeholder || '')}"${attrs}></div>`;
}

function ynPair(name) {
  return `<div class="fc-calc__dd-yn" role="group">
                  <label class="fc-calc__dd-yn-opt">
                    <input type="radio" name="${esc(name)}" value="yes" />
                    <span>да</span>
                  </label>
                  <label class="fc-calc__dd-yn-opt">
                    <input type="radio" name="${esc(name)}" value="no" />
                    <span>нет</span>
                  </label>
                </div>`;
}

function renderQuestion(q) {
  let body = '';

  if (q.type === 'yn') {
    body = ynPair(q.id);
  } else if (q.type === 'yn-text') {
    body = `${ynPair(q.id)}
                <p class="fc-calc__dd-subhint" style="margin-top:10px">${esc(q.textLabel)}</p>
                ${textareaSlot(q.textId, 3, 'Укажите причины', `data-depends-yes="${esc(q.id)}"`)}`;
  } else if (q.type === 'text') {
    body = textareaSlot(q.id, 4, q.placeholder || '');
  } else if (q.type === 'single') {
    body = `<div class="fc-calc__dd-options" role="radiogroup">
${q.options
  .map(
    (o) => `                  <label class="fc-calc__dd-opt">
                    <input type="radio" name="${esc(q.id)}" value="${esc(o.id)}" />
                    <span>${esc(o.label)}</span>
                  </label>`
  )
  .join('\n')}
                </div>`;
  } else if (q.type === 'multi') {
    const noneAttr = q.noneValue ? ` data-none-value="${esc(q.noneValue)}"` : '';
    body = `<div class="fc-calc__dd-options" role="group"${noneAttr} data-multi="${esc(q.id)}">
${q.options
  .map(
    (o) => `                  <label class="fc-calc__dd-opt">
                    <input type="checkbox" name="${esc(q.id)}" value="${esc(o.id)}" />
                    <span>${esc(o.label)}</span>
                  </label>`
  )
  .join('\n')}
                </div>`;
  } else if (q.type === 'yn-group') {
    const items = q.items
      .map(
        (item) => `              <div class="fc-calc__dd-item">
                <span class="fc-calc__dd-item-label">${esc(item.label)}</span>
                ${ynPair(item.id)}
              </div>`
      )
      .join('\n');
    const other = q.otherId
      ? `              <div class="fc-calc__dd-item">
                <span class="fc-calc__dd-item-label">${esc(q.otherLabel || 'другое')}</span>
                ${textareaSlot(q.otherId, 3, 'Опишите')}
              </div>`
      : '';
    body = `${items}\n${other}`;
  }

  return `          <div class="fc-calc__panel fc-calc__dd-q-panel">
            <fieldset class="fc-calc__dd-q" data-q="${esc(q.id)}">
              <legend class="fc-calc__dd-q-legend">${q.n}. ${esc(q.title)}</legend>
              ${body}
            </fieldset>
          </div>`;
}

const patientFieldsHtml = `              <div class="fc-calc__field">
                <label for="fc-calc-dd-lastName">Фамилия</label>
                <input id="fc-calc-dd-lastName" name="lastName" type="text" autocomplete="family-name" />
              </div>
              <div class="fc-calc__field">
                <label for="fc-calc-dd-firstName">Имя</label>
                <input id="fc-calc-dd-firstName" name="firstName" type="text" autocomplete="given-name" />
              </div>
              <div class="fc-calc__field fc-calc__field--full">
                <label for="fc-calc-dd-patronymic">Отчество</label>
                <input id="fc-calc-dd-patronymic" name="patronymic" type="text" autocomplete="additional-name" />
              </div>
              <div class="fc-calc__field">
                <label for="fc-calc-dd-birthDate">Дата рождения</label>
                <input id="fc-calc-dd-birthDate" name="birthDate" type="text" inputmode="numeric" placeholder="дд.мм.гггг" maxlength="10" autocomplete="bday" data-date-mask />
              </div>
              <div class="fc-calc__field">
                <label for="fc-calc-dd-fillDate">Дата заполнения</label>
                <input id="fc-calc-dd-fillDate" name="fillDate" type="text" inputmode="numeric" placeholder="дд.мм.гггг" maxlength="10" autocomplete="off" data-date-mask />
              </div>`;

const questionsHtml = QUESTIONS.map(renderQuestion).join('\n\n');

// Embed calculate by serializing QUESTIONS logic inline — import calc into string by re-reading calc.js exports via Function
// Simpler: inline a compact runtime that mirrors calculate()

const calcSource = readFileSync(join(dir, 'calc.js'), 'utf8')
  .replace(/^export /gm, '')
  .replace(/\/\*\*[\s\S]*?\*\/\s*/m, '');

const script = `
(function () {
  var root = document.querySelector('.fc-calc[data-calculator="dizziness-diary"]');
  if (!root) return;

  ${calcSource}

  var form = root.querySelector('#fc-calc-dizziness-diary-form');
  var btn = root.querySelector('#fc-calc-dizziness-diary-btn');
  var resultWrap = root.querySelector('#fc-calc-dizziness-diary-result');
  var resultList = root.querySelector('#fc-calc-dizziness-diary-result-list');
  var resultEmpty = root.querySelector('#fc-calc-dizziness-diary-result-empty');
  var formError = root.querySelector('#fc-calc-dizziness-diary-form-error');
  var pdfActions = root.querySelector('#fc-calc-dizziness-diary-pdf-actions');
  var pdfBtn = root.querySelector('#fc-calc-dizziness-diary-pdf-btn');
  var lastOut = null;
  var JSPDF_SRC =
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

  // Create real textareas in JS so admin HTML field is not broken by a closing textarea tag.
  root.querySelectorAll('[data-dd-textarea]').forEach(function (slot) {
    var name = slot.getAttribute('data-dd-textarea');
    if (!name) return;
    var ta = document.createElement('textarea');
    ta.className = 'fc-calc__dd-text';
    ta.name = name;
    ta.rows = Number(slot.getAttribute('data-rows') || 3) || 3;
    ta.placeholder = slot.getAttribute('data-placeholder') || '';
    var depends = slot.getAttribute('data-depends-yes');
    if (depends) ta.setAttribute('data-depends-yes', depends);
    slot.appendChild(ta);
  });

  function readForm() {
    var data = {};
    PATIENT_FIELDS.forEach(function (f) {
      var el = form.elements.namedItem(f.id);
      data[f.id] = el ? String(el.value || '').trim() : '';
    });

    QUESTIONS.forEach(function (q) {
      if (q.type === 'yn' || q.type === 'yn-text' || q.type === 'single') {
        var checked = form.querySelector('input[name="' + q.id + '"]:checked');
        data[q.id] = checked ? checked.value : '';
        if (q.type === 'yn-text') {
          var t = form.elements.namedItem(q.textId);
          data[q.textId] = t ? String(t.value || '').trim() : '';
        }
        return;
      }
      if (q.type === 'text') {
        var te = form.elements.namedItem(q.id);
        data[q.id] = te ? String(te.value || '').trim() : '';
        return;
      }
      if (q.type === 'multi') {
        var boxes = form.querySelectorAll('input[name="' + q.id + '"]:checked');
        data[q.id] = Array.prototype.map.call(boxes, function (b) { return b.value; });
        return;
      }
      if (q.type === 'yn-group') {
        q.items.forEach(function (item) {
          var c = form.querySelector('input[name="' + item.id + '"]:checked');
          data[item.id] = c ? c.value : '';
        });
        if (q.otherId) {
          var o = form.elements.namedItem(q.otherId);
          data[q.otherId] = o ? String(o.value || '').trim() : '';
        }
      }
    });
    return data;
  }

  function hasAnyAnswer(data) {
    return Object.keys(data).some(function (k) {
      var v = data[k];
      if (Array.isArray(v)) return v.length > 0;
      return String(v || '').trim() !== '';
    });
  }

  function updateBtn() {
    var ok = hasAnyAnswer(readForm());
    btn.disabled = !ok;
    btn.classList.toggle('fc-calc__btn--inactive', !ok);
  }

  function clearResult() {
    lastOut = null;
    resultWrap.classList.add('fc-calc__result-wrap--hidden');
    resultList.innerHTML = '';
    resultEmpty.hidden = true;
    formError.textContent = '';
    if (pdfActions) pdfActions.hidden = true;
  }

  function fillResultList(target, out) {
    target.innerHTML = '';
    if (out.empty) {
      var p = document.createElement('p');
      p.textContent = out.interpretation || '';
      target.appendChild(p);
      return;
    }
    out.lines.forEach(function (line) {
      var li = document.createElement('li');
      li.className = 'fc-calc__dd-res-stack';
      var t = document.createElement('span');
      t.className = 'fc-calc__dd-res-title';
      t.textContent = line.title;
      li.appendChild(t);
      if (line.bullets && line.bullets.length) {
        var ul = document.createElement('ul');
        ul.className = 'fc-calc__dd-res-bullets';
        line.bullets.forEach(function (item) {
          var bli = document.createElement('li');
          bli.textContent = item;
          ul.appendChild(bli);
        });
        li.appendChild(ul);
      } else {
        var v = document.createElement('span');
        v.className = 'fc-calc__dd-res-value';
        v.textContent = line.value || '';
        li.appendChild(v);
      }
      target.appendChild(li);
    });
  }

  function wrapText(ctx, text, maxWidth) {
    var raw = String(text == null ? '' : text);
    var paragraphs = raw.split(/\\n/);
    var lines = [];
    paragraphs.forEach(function (paragraph, pIdx) {
      var words = String(paragraph).split(/\\s+/).filter(Boolean);
      if (!words.length) {
        lines.push('');
        return;
      }
      var current = words[0];
      for (var i = 1; i < words.length; i++) {
        var test = current + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          lines.push(current);
          current = words[i];
        }
      }
      lines.push(current);
      if (pIdx < paragraphs.length - 1) lines.push('');
    });
    return lines;
  }

  function buildResultBlocks(out) {
    var blocks = [
      { text: 'Экспресс-опросник. Дневник пациента с головокружением', bold: true, size: 18, gap: 8 },
      { text: 'Результат опросника', bold: false, size: 13, gap: 18 },
    ];
    (out.lines || []).forEach(function (line) {
      blocks.push({ text: line.title, bold: true, size: 13, gap: 4 });
      if (line.bullets && line.bullets.length) {
        line.bullets.forEach(function (item, idx) {
          blocks.push({
            text: '• ' + item,
            bold: false,
            size: 13,
            gap: idx === line.bullets.length - 1 ? 12 : 2,
          });
        });
      } else {
        blocks.push({ text: line.value || '', bold: false, size: 13, gap: 12 });
      }
    });
    return blocks;
  }

  function renderBlocksToCanvases(blocks) {
    var pageW = 794;
    var pageH = 1123;
    var margin = 40;
    var maxWidth = pageW - margin * 2;
    var scale = 2;
    var canvases = [];

    function newPage() {
      var canvas = document.createElement('canvas');
      canvas.width = pageW * scale;
      canvas.height = pageH * scale;
      var ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageW, pageH);
      ctx.textBaseline = 'top';
      return { canvas: canvas, ctx: ctx, y: margin };
    }

    var page = newPage();
    canvases.push(page.canvas);

    blocks.forEach(function (block) {
      var fontSize = block.size || 13;
      var lineHeight = Math.round(fontSize * 1.45);
      page.ctx.font =
        (block.bold ? '700 ' : '400 ') + fontSize + 'px Arial, Helvetica, sans-serif';
      var wrapped = wrapText(page.ctx, block.text, maxWidth);
      var needed = wrapped.length * lineHeight + (block.gap || 8);

      if (page.y + needed > pageH - margin && page.y > margin) {
        page = newPage();
        canvases.push(page.canvas);
        page.ctx.font =
          (block.bold ? '700 ' : '400 ') + fontSize + 'px Arial, Helvetica, sans-serif';
      }

      wrapped.forEach(function (line) {
        page.ctx.fillStyle = block.bold ? '#10384f' : '#263048';
        page.ctx.font =
          (block.bold ? '700 ' : '400 ') + fontSize + 'px Arial, Helvetica, sans-serif';
        page.ctx.fillText(line, margin, page.y);
        page.y += lineHeight;
      });
      page.y += block.gap || 8;
    });

    return canvases;
  }

  function loadJsPdf() {
    return new Promise(function (resolve, reject) {
      var existingApi =
        (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || null;
      if (existingApi) {
        resolve(existingApi);
        return;
      }
      var existing = document.querySelector('script[data-fc-jspdf]');
      if (existing) {
        existing.addEventListener('load', function () {
          var api = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
          if (api) resolve(api);
          else reject(new Error('jsPDF load failed'));
        });
        existing.addEventListener('error', reject);
        return;
      }
      var s = document.createElement('script');
      s.src = JSPDF_SRC;
      s.async = true;
      s.setAttribute('data-fc-jspdf', '1');
      s.onload = function () {
        var api = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        if (api) resolve(api);
        else reject(new Error('jsPDF missing'));
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function printPdfFallback(out) {
    var w = window.open('', '_blank', 'noopener,noreferrer,width=800,height=900');
    if (!w) {
      window.print();
      return;
    }
    var rows = (out.lines || [])
      .map(function (line) {
        var title = String(line.title || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        var body = '';
        if (line.bullets && line.bullets.length) {
          body =
            '<ul>' +
            line.bullets
              .map(function (item) {
                return (
                  '<li>' +
                  String(item || '')
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;') +
                  '</li>'
                );
              })
              .join('') +
            '</ul>';
        } else {
          body =
            '<div class="a">' +
            String(line.value || '')
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;') +
            '</div>';
        }
        return '<div class="row"><div class="q">' + title + '</div>' + body + '</div>';
      })
      .join('');
    w.document.open();
    w.document.write(
      '<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Результат опросника</title>' +
        '<style>body{font-family:Arial,Helvetica,sans-serif;color:#10384f;padding:24px;line-height:1.45;}' +
        'h1{font-size:18px;margin:0 0 6px;} .sub{margin:0 0 18px;color:#263048;font-size:13px;}' +
        '.row{margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #e5e7eb;font-size:13px;}' +
        '.q{font-weight:700;margin:0 0 4px;} .a{color:#263048;white-space:pre-wrap;}' +
        'ul{margin:0;padding-left:1.2em;color:#263048;} li{margin:0 0 4px;}</style></head><body>' +
        '<h1>Экспресс-опросник. Дневник пациента с головокружением</h1>' +
        '<p class="sub">Результат опросника</p>' +
        rows +
        '</body></html>'
    );
    w.document.close();
    w.focus();
    setTimeout(function () {
      w.print();
    }, 250);
  }

  function deliverPdfBlob(blob, filename) {
    var file = null;
    try {
      file = new File([blob], filename, { type: 'application/pdf' });
    } catch (err) {
      file = null;
    }

    // Mobile: share the actual PDF file (not the page URL).
    if (
      file &&
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      return navigator
        .share({
          files: [file],
          title: 'Результат опросника',
          text: 'Дневник пациента с головокружением',
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return;
          return downloadPdfLink(blob, filename);
        });
    }

    return downloadPdfLink(blob, filename);
  }

  function downloadPdfLink(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 4000);
    return Promise.resolve();
  }

  function downloadPdf() {
    if (!lastOut || lastOut.empty) return;
    if (pdfBtn) {
      pdfBtn.disabled = true;
      pdfBtn.textContent = 'Подготовка PDF…';
    }

    function done() {
      if (pdfBtn) {
        pdfBtn.disabled = false;
        pdfBtn.textContent = 'Скачать PDF';
      }
    }

    try {
      var blocks = buildResultBlocks(lastOut);
      var canvases = renderBlocksToCanvases(blocks);
      loadJsPdf()
        .then(function (JsPDF) {
          var doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
          var pageW = doc.internal.pageSize.getWidth();
          var pageH = doc.internal.pageSize.getHeight();
          canvases.forEach(function (canvas, idx) {
            if (idx > 0) doc.addPage();
            var img = canvas.toDataURL('image/jpeg', 0.92);
            doc.addImage(img, 'JPEG', 0, 0, pageW, pageH);
          });
          var blob = doc.output('blob');
          return deliverPdfBlob(blob, 'dnevnik-golovokruzhenie.pdf');
        })
        .catch(function () {
          printPdfFallback(lastOut);
        })
        .then(done, done);
    } catch (err) {
      printPdfFallback(lastOut);
      done();
    }
  }

  function renderResult(out) {
    lastOut = out;
    resultList.innerHTML = '';
    if (out.empty) {
      resultEmpty.hidden = false;
      resultEmpty.textContent = out.interpretation;
      if (pdfActions) pdfActions.hidden = true;
    } else {
      resultEmpty.hidden = true;
      fillResultList(resultList, out);
      if (pdfActions) pdfActions.hidden = false;
    }
    resultWrap.classList.remove('fc-calc__result-wrap--hidden');
    resultWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function onSubmit(e) {
    e.preventDefault();
    try {
      var data = readForm();
      if (!hasAnyAnswer(data)) {
        formError.textContent = 'Заполните хотя бы одно поле опросника';
        clearResult();
        return;
      }
      formError.textContent = '';
      renderResult(calculate(data));
    } catch (err) {
      formError.textContent = (err && err.message) || 'Проверьте ввод';
      clearResult();
    }
  }

  // exclusive "нет" in multi groups
  form.querySelectorAll('[data-multi][data-none-value]').forEach(function (group) {
    var noneVal = group.getAttribute('data-none-value');
    group.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || t.type !== 'checkbox') return;
      var boxes = group.querySelectorAll('input[type="checkbox"]');
      if (t.value === noneVal && t.checked) {
        boxes.forEach(function (b) {
          if (b !== t) b.checked = false;
        });
      } else if (t.value !== noneVal && t.checked) {
        boxes.forEach(function (b) {
          if (b.value === noneVal) b.checked = false;
        });
      }
      clearResult();
      updateBtn();
    });
  });

  form.addEventListener('input', function () {
    clearResult();
    updateBtn();
  });
  form.addEventListener('change', function () {
    clearResult();
    updateBtn();
  });
  form.addEventListener('submit', onSubmit);
  btn.addEventListener('click', onSubmit);
  if (pdfBtn) pdfBtn.addEventListener('click', downloadPdf);

  function formatDateMask(value) {
    var digits = String(value || '').replace(/\\D/g, '').slice(0, 8);
    var out = '';
    if (digits.length > 0) out = digits.slice(0, 2);
    if (digits.length > 2) out += '.' + digits.slice(2, 4);
    if (digits.length > 4) out += '.' + digits.slice(4, 8);
    return out;
  }

  root.querySelectorAll('[data-date-mask]').forEach(function (el) {
    el.addEventListener('beforeinput', function (e) {
      if (e.inputType && e.inputType.indexOf('delete') === 0) return;
      if (e.data != null && /\\D/.test(e.data)) {
        e.preventDefault();
      }
    });
    el.addEventListener('input', function () {
      var formatted = formatDateMask(el.value);
      if (el.value !== formatted) el.value = formatted;
    });
    el.addEventListener('paste', function (e) {
      e.preventDefault();
      var text = '';
      if (e.clipboardData) text = e.clipboardData.getData('text');
      else if (window.clipboardData) text = window.clipboardData.getData('Text');
      el.value = formatDateMask(text);
      clearResult();
      updateBtn();
    });
  });

  var fillDateInput = form.elements.namedItem('fillDate');
  if (fillDateInput && !String(fillDateInput.value || '').trim()) {
    var now = new Date();
    var dd = String(now.getDate()).padStart(2, '0');
    var mm = String(now.getMonth() + 1).padStart(2, '0');
    var yyyy = String(now.getFullYear());
    fillDateInput.value = dd + '.' + mm + '.' + yyyy;
  }

  updateBtn();
  clearResult();
})();
`;

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: Экспресс-опросник. Дневник пациента с головокружением
  Сборка: node calculators/dizziness-diary/build-index.mjs
-->
<div class="fc-calc" data-calculator="dizziness-diary">
  <style>
${sharedCss.trim()}
${extraCss}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Экспресс-опросник</h2>
        <p class="fc-calc__hint">Дневник пациента с головокружением — сбор жалоб и анамнеза</p>
      </header>

      <form class="fc-calc__body" id="fc-calc-dizziness-diary-form" novalidate>
        <div class="fc-calc__panel-section">
          <div class="fc-calc__panel">
            <h3 class="fc-calc__panel-heading">Пациент</h3>
            <div class="fc-calc__dd-patient">
${patientFieldsHtml}
            </div>
          </div>
        </div>

        <div class="fc-calc__panel-section">
${questionsHtml}
        </div>

        <p class="fc-calc__error" id="fc-calc-dizziness-diary-form-error" role="alert"></p>
      </form>

      <div class="fc-calc__actions">
        <button type="submit" id="fc-calc-dizziness-diary-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-dizziness-diary-form" disabled>Сформировать</button>
      </div>

      <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-dizziness-diary-result" aria-live="polite">
        <div class="fc-calc__result">
          <div class="fc-calc__dd-pdf-actions" id="fc-calc-dizziness-diary-pdf-actions" hidden>
            <button type="button" id="fc-calc-dizziness-diary-pdf-btn" class="fc-calc__dd-pdf-btn">Скачать PDF</button>
          </div>
          <p class="fc-calc__result-label">Результат опросника</p>
          <p class="fc-calc__dd-empty" id="fc-calc-dizziness-diary-result-empty" hidden></p>
          <ul class="fc-calc__result-list" id="fc-calc-dizziness-diary-result-list"></ul>
        </div>
      </div>

      <details class="fc-calc__notes" id="fc-calc-dizziness-diary-notes">
        <summary class="fc-calc__notes-summary">
          <span class="fc-calc__notes-title">Примечание</span>
          <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
        </summary>
        <div class="fc-calc__notes-body">
          <p>Экспресс-опросник (дневник пациента с головокружением) предназначен для структурированного сбора жалоб и анамнеза.</p>
          <p>В результате выводятся заполненные поля и выбранные ответы. Ответы «нет» и отрицательные варианты не показываются, чтобы сократить объём сводки.</p>
          <p>Убедитесь, что на все вопросы даны ответы. Подпись пациента оформляется на бумажном бланке при необходимости.</p>
          <p><strong>Источники:</strong></p>
          <ol>
            <li>Дневник пациента с головокружением / разраб.: И. П. Марьенко [и др.]. – Минск : Профессиональные издания, 2023. – 48 с. ISBN 978-985-7291-61-8.</li>
          </ol>
        </div>
      </details>
    </div>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">Инструмент для сбора данных. Не заменяет очный осмотр и клиническое решение врача.</p>
  </footer>

  <script>
${script}
  </script>
</div>
`;

writeFileSync(join(dir, 'index.html'), html, 'utf8');

// smoke-test calculate
const sample = calculate({
  lastName: 'Иванов',
  firstName: 'Иван',
  q1_spin_env: 'yes',
  q1_nausea: 'no',
  q2: 'about1y',
  q7: 'no',
  q11: 'no',
  q14: 'yes',
  q22: ['none'],
  q27: 'Бетагистин',
});
console.log('Wrote index.html,', html.length, 'bytes');
console.log('Sample lines:', sample.lines.map((l) => l.title + ' → ' + l.value));
