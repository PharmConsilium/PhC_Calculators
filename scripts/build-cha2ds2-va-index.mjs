#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CRITERIA_VA,
  CRITERIA_VASC,
  formatPoints,
} from '../calculators/cha2ds2-va/calc.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const calcDir = join(root, 'calculators', 'cha2ds2-va');

const [css, extra, calcJs, uiJs, protocolPdf, protocolPng] = await Promise.all([
  readFile(join(root, 'shared', 'fc-calc.css'), 'utf8'),
  readFile(join(calcDir, 'extra.css'), 'utf8'),
  readFile(join(calcDir, 'calc.js'), 'utf8'),
  readFile(join(calcDir, 'widget-ui.js'), 'utf8'),
  readFile(join(calcDir, 'media', 'kp-af-flutter.pdf')),
  readFile(join(calcDir, 'media', 'kp-af-cha2ds2-vasc.png')),
]);

const pdfHolder = `<script type="text/plain" id="fc-cha-kp-af-b64">${protocolPdf.toString('base64')}</script>`;
const protocolPngDataUri = `data:image/png;base64,${protocolPng.toString('base64')}`;

function stripModuleExports(src) {
  return src
    .replace(/^\s*import\s[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export /gm, '');
}

const script = `(function () {
  ${stripModuleExports(calcJs)}
  ${uiJs}
})();`;

await writeFile(join(calcDir, 'widget.js'), script, 'utf8');

function criterionField(criterion, version) {
  const stack =
    criterion.id === 'stroke' ||
    (version === 'vasc' && (criterion.id === 'vascular' || criterion.id === 'heartFailure'));
  const optionsClass = stack
    ? 'fc-calc__cha-options fc-calc__cha-options--stack'
    : 'fc-calc__cha-options';
  const options = criterion.options
    .map((opt) => {
      const id = `fc-calc-cha2ds2-va-${version}-${criterion.id}-${opt.value}`;
      return `                  <label class="fc-calc__cha-option" for="${id}">
                    <input type="radio" id="${id}" name="fc-calc-cha2ds2-va-${version}-${criterion.id}" value="${opt.value}" />
                    <span class="fc-calc__cha-option-label">${opt.label}</span>
                    <span class="fc-calc__cha-option-points">${formatPoints(opt.points)}</span>
                  </label>`;
    })
    .join('\n');

  return `              <fieldset class="fc-calc__cha-criterion">
                <legend class="fc-calc__cha-legend">${criterion.label}</legend>
                <div class="${optionsClass}">
${options}
                </div>
              </fieldset>`;
}

function criteriaBlock(criteria, version, hidden) {
  const fields = criteria.map((c) => criterionField(c, version)).join('\n');
  return `              <div class="fc-calc__cha-criteria" data-version="${version}"${hidden ? ' hidden' : ''}>
${fields}
              </div>`;
}

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: CHA₂DS₂-VA / CHA₂DS₂-VASc — оценка риска инсульта при фибрилляции предсердий
  Сборка: ${new Date().toISOString().slice(0, 10)}
-->
<div class="fc-calc" data-calculator="cha2ds2-va">
  <style>
${css.trim()}
${extra.trim()}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Шкала оценивает риск ишемического инсульта и системной тромбоэмболии у пациентов с фибрилляцией предсердий.</h2>
        <div class="fc-calc__tabs" role="tablist" aria-label="Версия шкалы">
          <button type="button" class="fc-calc__tab fc-calc__tab--active" role="tab" aria-selected="true" data-mode-tab="va">CHA₂DS₂-VA</button>
          <button type="button" class="fc-calc__tab" role="tab" aria-selected="false" data-mode-tab="vasc">CHA₂DS₂-VASc</button>
        </div>
      </header>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-cha2ds2-va-form" novalidate>
          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">Факторы риска</h3>
${criteriaBlock(CRITERIA_VA, 'va', false)}
${criteriaBlock(CRITERIA_VASC, 'vasc', true)}
            </div>
          </div>
          <span class="fc-calc__error" id="fc-calc-cha2ds2-va-form-error" role="alert"></span>
        </form>

        <div class="fc-calc__actions">
          <button type="submit" id="fc-calc-cha2ds2-va-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-cha2ds2-va-form" disabled>Рассчитать</button>
        </div>

        <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-cha2ds2-va-result" aria-live="polite">
          <p class="fc-calc__result-label" id="fc-calc-cha2ds2-va-result-label">Показатель CHA₂DS₂-VA</p>
          <p class="fc-calc__result-number" id="fc-calc-cha2ds2-va-result-number">—</p>
          <p class="fc-calc__result-desc" id="fc-calc-cha2ds2-va-result-desc"></p>
          <div id="fc-calc-cha2ds2-va-result-extra"></div>
        </div>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <div class="fc-calc__cha-notes-version" data-version="va">
          <p>Показатель CHA₂DS₂-VA — сумма баллов по факторам риска. Компонент пола (Sex category) из CHA₂DS₂-VASc не учитывается.</p>
          <div class="fc-calc__table-wrap">
            <table class="fc-calc__table">
              <thead>
                <tr>
                  <th>Баллы</th>
                  <th>Инсульт (на 100 пациенто-лет)</th>
                  <th>Рекомендация</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>0</td><td>0,5</td><td>Антикоагулянтная терапия не рекомендуется</td></tr>
                <tr><td>1</td><td>1,5</td><td>Рассмотреть назначение антикоагулянтов</td></tr>
                <tr><td>2</td><td>2,9</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
                <tr><td>3</td><td>5,1</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
                <tr><td>4</td><td>7,3</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
                <tr><td>5</td><td>11,2</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
                <tr><td>6</td><td>15,5</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
                <tr><td>7</td><td>14,7</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
                <tr><td>8</td><td>19,5</td><td>Рекомендуется антикоагулянтная терапия</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Источник</strong></p>
          <p>Champse A., Mobley A.R., Subramanian A. et al. Gender and contemporary risk of adverse events in atrial fibrillation. <em>Eur Heart J.</em> 2024;45(36):3707-3717.</p>
        </div>
        <div class="fc-calc__cha-notes-version" data-version="vasc" hidden>
          <p>Показатель CHA₂DS₂-VASc — сумма баллов по факторам риска, включая женский пол (+1). Низкий риск тромбоэмболии — <strong>0 баллов у мужчин</strong> и <strong>до 1 балла у женщин</strong> (если единственный балл — женский пол).</p>
          <div class="fc-calc__table-wrap">
            <table class="fc-calc__table">
              <thead>
                <tr>
                  <th>Фактор риска</th>
                  <th>Баллы</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>«C» Хроническая сердечная недостаточность/дисфункция левого желудочка, ГКМП</td><td>1</td></tr>
                <tr><td>«H» Артериальная гипертония</td><td>1</td></tr>
                <tr><td>«A» Возраст ≥ 75 лет</td><td>2</td></tr>
                <tr><td>«D» Диабет</td><td>1</td></tr>
                <tr><td>«S» Ишемический инсульт / ТИА / системные эмболии в анамнезе</td><td>2</td></tr>
                <tr><td>«VASc» Сосудистое заболевание</td><td>1</td></tr>
                <tr><td>Возраст 65–74 года</td><td>1</td></tr>
                <tr><td>Женский пол</td><td>1</td></tr>
              </tbody>
            </table>
          </div>
          <p>Ориентировочная частота ишемического инсульта (на 100 пациенто-лет): 0 → 0; 1 → 1,3; 2 → 2,2; 3 → 3,2; 4 → 4,0; 5 → 6,7; 6 → 9,8; 7 → 9,6; 8 → 12,5; 9 → 15,2.</p>
          <p><strong>Источники:</strong></p>
          <ol class="fc-calc__cha-source-list">
            <li>
              <a class="fc-calc__cha-source-link" href="#" role="button" data-fc-cha-pdf title="Открыть оригинал PDF в новой вкладке">
                <figure class="fc-calc__cha-source-fig">
                  <img src="${protocolPngDataUri}" alt="Приложение 2 к клиническому протоколу — шкала CHA₂DS₂-VASc" />
                  <figcaption class="fc-calc__cha-source-caption">Клинический протокол «Диагностика и лечение пациентов (взрослое население) с фибрилляцией и трепетанием предсердий». Постановление Министерства здравоохранения Республики Беларусь от 25.04.2026 №&nbsp;34. Нажмите на изображение, чтобы открыть PDF.</figcaption>
                </figure>
              </a>
            </li>
          </ol>
        </div>
        <p>Оценивайте риск тромбоэмболий вместе со шкалой кровотечения (например, HAS-BLED) и клинической ситуацией пациента. Переоценивайте риск инсульта периодически.</p>
      </div>
    </details>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">
      Справочно-информационный характер. Не заменяет консультацию врача и не служит основанием для самостоятельного назначения лечения.
    </p>
  </footer>

  <div class="fc-calc__cha-pdf-modal" id="fc-calc-cha2ds2-va-pdf-modal" hidden>
    <div class="fc-calc__cha-pdf-modal-backdrop" data-cha-pdf-close></div>
    <div class="fc-calc__cha-pdf-modal-dialog" role="dialog" aria-modal="true" aria-label="Клинический протокол PDF">
      <div class="fc-calc__cha-pdf-toolbar">
        <button type="button" class="fc-calc__cha-pdf-zoom-btn" data-cha-pdf-zoom-out aria-label="Уменьшить">−</button>
        <button type="button" class="fc-calc__cha-pdf-zoom-label" id="fc-calc-cha2ds2-va-pdf-zoom-label" data-cha-pdf-zoom-reset title="Сбросить масштаб">100%</button>
        <button type="button" class="fc-calc__cha-pdf-zoom-btn" data-cha-pdf-zoom-in aria-label="Увеличить">+</button>
        <button type="button" class="fc-calc__cha-pdf-modal-close" data-cha-pdf-close aria-label="Закрыть">×</button>
      </div>
      <div id="fc-calc-cha2ds2-va-pdf-pages" class="fc-calc__cha-pdf-pages"></div>
    </div>
  </div>

  ${pdfHolder}
  <script>
${script.trim()}
  </script>
</div>
`;

await writeFile(join(calcDir, 'index.html'), html, 'utf8');
console.log('Built calculators/cha2ds2-va/index.html and widget.js');
