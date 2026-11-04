#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KNEE_ITEMS,
  FUNCTION_ITEMS,
  INTERPRETATION_ROWS,
  STABILITY_BASE,
  formatPoints,
  optionKey,
} from '../calculators/kss/calc.js';
import { NOTES_DISCLAIMER_HTML } from './snippets/notes-disclaimer.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = 'kss';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderItemGroups(items) {
  return items
    .map((item) => {
      const options = item.options
        .map(
          (opt) => `                <label class="fc-calc__kss-option">
                  <input type="radio" name="${item.id}" value="${esc(optionKey(opt))}" data-score="${opt.points}" />
                  <span class="fc-calc__kss-option-text">${esc(opt.label)}</span>
                  <span class="fc-calc__kss-points">${esc(formatPoints(opt.points))}</span>
                </label>`
        )
        .join('\n');

      const hint = item.hint
        ? `\n              <p class="fc-calc__kss-hint">${esc(item.hint)}</p>`
        : '';

      return `            <fieldset class="fc-calc__kss-group" data-item-id="${item.id}">
              <legend class="fc-calc__kss-legend">${esc(item.label)}</legend>${hint}
              <div class="fc-calc__kss-options">
${options}
              </div>
            </fieldset>`;
    })
    .join('\n');
}

function renderInterpretationTable() {
  const body = INTERPRETATION_ROWS.map(
    (row) => `              <tr>
                <td>${esc(row.range)}</td>
                <td>${esc(row.label)}</td>
              </tr>`
  ).join('\n');

  return `        <div class="fc-calc__table-wrap">
          <table class="fc-calc__table">
            <thead>
              <tr>
                <th>Баллы (по разделу)</th>
                <th>Интерпретация</th>
              </tr>
            </thead>
            <tbody>
${body}
            </tbody>
          </table>
        </div>`;
}

const [css, extra, widget] = await Promise.all([
  readFile(join(root, 'shared', 'fc-calc.css'), 'utf8'),
  readFile(join(root, 'calculators', slug, 'extra.css'), 'utf8'),
  readFile(join(root, 'calculators', slug, 'widget.js'), 'utf8'),
]);

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: Шкала оценки общества коленного сустава KSS (Knee Society Score)
-->
<div class="fc-calc" data-calculator="${slug}">
  <style>
${css.trim()}
${extra.trim()}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Шкала оценки общества коленного сустава KSS</h2>
        <p class="fc-calc__hint">Knee Society Score — клиническая оценка функции коленного сустава и возможностей пациента в быту. Заполняется врачом-специалистом совместно с пациентом.</p>
      </header>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-${slug}-form" novalidate>
          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">I. Коленные баллы</h3>
              <div class="fc-calc__kss-section">
                <p class="fc-calc__kss-section-note">Боль, амплитуда движений, стабильность сустава и вычеты (дефицит разгибания, контрактура, ось). К сумме добавляется базовая оценка стабильности ${STABILITY_BASE} баллов (макс. 100).</p>
                <div class="fc-calc__kss-questions">
${renderItemGroups(KNEE_ITEMS)}
                </div>
              </div>
            </div>
          </div>

          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">II. Функциональные баллы</h3>
              <div class="fc-calc__kss-section">
                <p class="fc-calc__kss-section-note">Ходьба, лестница и необходимость дополнительной опоры (технические средства реабилитации). Максимум 100 баллов.</p>
                <div class="fc-calc__kss-questions">
${renderItemGroups(FUNCTION_ITEMS)}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      <div class="fc-calc__actions">
        <button type="submit" id="fc-calc-${slug}-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-${slug}-form" disabled>Рассчитать</button>
      </div>

      <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-${slug}-result" aria-live="polite">
        <p class="fc-calc__result-label">Результат</p>
        <div class="fc-calc__kss-result-block">
          <p class="fc-calc__kss-result-title">I. Коленные баллы</p>
          <p class="fc-calc__kss-result-line">Сумма: <strong class="fc-calc__kss-result-value" id="fc-calc-${slug}-knee-value">—</strong></p>
          <p class="fc-calc__kss-result-interp" id="fc-calc-${slug}-knee-interp"></p>
        </div>
        <div class="fc-calc__kss-result-block">
          <p class="fc-calc__kss-result-title">II. Функциональные баллы</p>
          <p class="fc-calc__kss-result-line">Сумма: <strong class="fc-calc__kss-result-value" id="fc-calc-${slug}-function-value">—</strong></p>
          <p class="fc-calc__kss-result-interp" id="fc-calc-${slug}-function-interp"></p>
        </div>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p>KSS (Knee Society Score) предназначена для клинической оценки функций коленного сустава и возможностей пациента в быту. Включает два раздела: коленные баллы (боль, амплитуда движений, стабильность и вычеты) и функциональные баллы (ходьба, лестница, дополнительная опора).</p>
        <p>Коленный балл = боль + амплитуда + базовая стабильность (${STABILITY_BASE}) + вычеты по дефициту разгибания, контрактуре, оси и отклонениям стабильности. Функциональный балл = ходьба + лестница + вычет за опору. Каждый раздел оценивается отдельно (макс. 100).</p>
        <p><strong>Интерпретация результатов по разделам:</strong></p>
${renderInterpretationTable()}
        <p>* Средняя длина квартала — 100–120 метров.</p>
${NOTES_DISCLAIMER_HTML}
      </div>
    </details>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">
      Справочно-информационный характер. Не заменяет консультацию врача и не служит основанием для самостоятельного назначения лечения.
    </p>
  </footer>

  <script>
${widget.trim()}
  </script>
</div>
`;

await writeFile(join(root, 'calculators', slug, 'index.html'), html, 'utf8');
console.log(`Built calculators/${slug}/index.html`);
