#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  H2FPEF_CRITERIA,
  HFA_PEFF_DOMAINS,
  HFA_PEFF_LEVELS,
  formatPoints,
} from '../calculators/hfpef-scales/calc.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const calcDir = join(root, 'calculators', 'hfpef-scales');
const slug = 'hfpef-scales';

const [css, extra, calcJs, uiJs, protocolPdf, protocolPng] = await Promise.all([
  readFile(join(root, 'shared', 'fc-calc.css'), 'utf8'),
  readFile(join(calcDir, 'extra.css'), 'utf8'),
  readFile(join(calcDir, 'calc.js'), 'utf8'),
  readFile(join(calcDir, 'widget-ui.js'), 'utf8'),
  readFile(join(calcDir, 'media', 'kp-hsn-adults.pdf')),
  readFile(join(calcDir, 'media', 'kp-hsn-hfpef-scales.png')),
]);

const pdfHolder = `<script type="text/plain" id="fc-hfpef-kp-hsn-b64">${protocolPdf.toString('base64')}</script>`;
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

function h2Field(c) {
  const idBase = `fc-calc-${slug}-h2fpef-${c.id}`;
  return `              <fieldset class="fc-calc__hfpef-criterion">
                <legend class="fc-calc__hfpef-legend">${c.letter} · ${c.label}<span class="fc-calc__hfpef-term">${c.term}</span></legend>
                <div class="fc-calc__hfpef-options">
                  <label class="fc-calc__hfpef-option" for="${idBase}-no">
                    <input type="radio" id="${idBase}-no" name="${idBase}" value="no" />
                    <span class="fc-calc__hfpef-option-label">Нет</span>
                    <span class="fc-calc__hfpef-option-points">0</span>
                  </label>
                  <label class="fc-calc__hfpef-option" for="${idBase}-yes">
                    <input type="radio" id="${idBase}-yes" name="${idBase}" value="yes" />
                    <span class="fc-calc__hfpef-option-label">Да</span>
                    <span class="fc-calc__hfpef-option-points">${formatPoints(c.points)}</span>
                  </label>
                </div>
              </fieldset>`;
}

function hfaField(d) {
  const idBase = `fc-calc-${slug}-hfa-peff-${d.id}`;
  const options = HFA_PEFF_LEVELS.map((opt) => {
    const id = `${idBase}-${opt.value}`;
    return `                  <label class="fc-calc__hfpef-option" for="${id}">
                    <input type="radio" id="${id}" name="${idBase}" value="${opt.value}" />
                    <span class="fc-calc__hfpef-option-label">${opt.label}</span>
                    <span class="fc-calc__hfpef-option-points">${formatPoints(opt.points)}</span>
                  </label>`;
  }).join('\n');
  return `              <fieldset class="fc-calc__hfpef-criterion">
                <legend class="fc-calc__hfpef-legend">${d.label}</legend>
                <p class="fc-calc__hfpef-hint"><strong>Большой (2):</strong> ${d.majorHint}</p>
                <p class="fc-calc__hfpef-hint"><strong>Малый (1):</strong> ${d.minorHint}</p>
                <div class="fc-calc__hfpef-options fc-calc__hfpef-options--stack">
${options}
                </div>
              </fieldset>`;
}

const h2Html = H2FPEF_CRITERIA.map(h2Field).join('\n');
const hfaHtml = HFA_PEFF_DOMAINS.map(hfaField).join('\n');

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: Диагностические шкалы ХСНсФВ: H2FPEF и HFA-PEFF
  Сборка: ${new Date().toISOString().slice(0, 10)}
-->
<div class="fc-calc" data-calculator="${slug}">
  <style>
${css.trim()}
${extra.trim()}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Диагностические шкалы ХСНсФВ</h2>
        <p class="fc-calc__hint">H2FPEF и HFA-PEFF — оценка вероятности сердечной недостаточности с сохранённой фракцией выброса</p>
        <div class="fc-calc__tabs" role="tablist" aria-label="Шкала">
          <button type="button" class="fc-calc__tab fc-calc__tab--active" role="tab" aria-selected="true" data-mode-tab="h2fpef">H2FPEF</button>
          <button type="button" class="fc-calc__tab" role="tab" aria-selected="false" data-mode-tab="hfa-peff">HFA-PEFF</button>
        </div>
      </header>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-${slug}-form" novalidate>
          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">Критерии</h3>
              <div class="fc-calc__hfpef-criteria" data-version="h2fpef">
${h2Html}
              </div>
              <div class="fc-calc__hfpef-criteria" data-version="hfa-peff" hidden>
${hfaHtml}
              </div>
            </div>
          </div>
          <span class="fc-calc__error" id="fc-calc-${slug}-form-error" role="alert"></span>
        </form>

        <div class="fc-calc__actions">
          <button type="submit" id="fc-calc-${slug}-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-${slug}-form" disabled>Рассчитать</button>
        </div>

        <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-${slug}-result" aria-live="polite">
          <p class="fc-calc__result-label" id="fc-calc-${slug}-result-label">Показатель H2FPEF</p>
          <p class="fc-calc__result-number" id="fc-calc-${slug}-result-number">—</p>
          <p class="fc-calc__result-desc" id="fc-calc-${slug}-result-desc"></p>
        </div>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p>По клиническому протоколу сначала применяют <strong>H2FPEF</strong>; при неопределённой вероятности — <strong>HFA-PEFF</strong>.</p>
        <div class="fc-calc__hfpef-notes-version" data-version="h2fpef">
          <p><strong>H2FPEF</strong> — сумма баллов по предикторам (0–9).</p>
          <div class="fc-calc__table-wrap">
            <table class="fc-calc__table">
              <thead><tr><th>Баллы</th><th>Интерпретация</th></tr></thead>
              <tbody>
                <tr><td>0–1</td><td>ХСНсФВ маловероятен</td></tr>
                <tr><td>2–5</td><td>Неопределённая вероятность</td></tr>
                <tr><td>6–9</td><td>ХСНсФВ высоковероятный</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="fc-calc__hfpef-notes-version" data-version="hfa-peff" hidden>
          <p><strong>HFA-PEFF</strong> — до 2 баллов в каждом из трёх доменов (функциональный, морфологический, биомаркеры); сумма 0–6. В домене учитывается наибольший уровень (большой перекрывает малый).</p>
          <div class="fc-calc__table-wrap">
            <table class="fc-calc__table">
              <thead><tr><th>Баллы</th><th>Интерпретация</th></tr></thead>
              <tbody>
                <tr><td>0–1</td><td>ХСНсФВ маловероятен</td></tr>
                <tr><td>2–4</td><td>Неопределённая вероятность</td></tr>
                <tr><td>5–6</td><td>ХСНсФВ высоковероятный</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <p><strong>Источники:</strong></p>
        <ol class="fc-calc__hfpef-source-list">
          <li>
            <a class="fc-calc__hfpef-source-link" href="#" role="button" data-fc-hfpef-pdf title="Открыть оригинал PDF">
              <figure class="fc-calc__hfpef-source-fig">
                <img src="${protocolPngDataUri}" alt="Приложение к КП — шкалы H2FPEF и HFA-PEFF" />
                <figcaption class="fc-calc__hfpef-source-caption">Клинический протокол «Диагностика и лечение пациентов (взрослое население) с хронической сердечной недостаточностью». Постановление Министерства здравоохранения Республики Беларусь от 28.04.2026 №&nbsp;46. Нажмите на изображение, чтобы открыть PDF.</figcaption>
              </figure>
            </a>
          </li>
        </ol>
      </div>
    </details>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">
      Справочно-информационный характер. Не заменяет консультацию врача и не служит основанием для самостоятельного назначения лечения.
    </p>
  </footer>

  <div class="fc-calc__hfpef-pdf-modal" id="fc-calc-${slug}-pdf-modal" hidden>
    <div class="fc-calc__hfpef-pdf-modal-backdrop" data-hfpef-pdf-close></div>
    <div class="fc-calc__hfpef-pdf-modal-dialog" role="dialog" aria-modal="true" aria-label="Клинический протокол PDF">
      <div class="fc-calc__hfpef-pdf-toolbar">
        <button type="button" class="fc-calc__hfpef-pdf-zoom-btn" data-hfpef-pdf-zoom-out aria-label="Уменьшить">−</button>
        <button type="button" class="fc-calc__hfpef-pdf-zoom-label" id="fc-calc-${slug}-pdf-zoom-label" data-hfpef-pdf-zoom-reset title="Сбросить масштаб">100%</button>
        <button type="button" class="fc-calc__hfpef-pdf-zoom-btn" data-hfpef-pdf-zoom-in aria-label="Увеличить">+</button>
        <button type="button" class="fc-calc__hfpef-pdf-modal-close" data-hfpef-pdf-close aria-label="Закрыть">×</button>
      </div>
      <div id="fc-calc-${slug}-pdf-pages" class="fc-calc__hfpef-pdf-pages"></div>
    </div>
  </div>

  ${pdfHolder}
  <script>
${script.trim()}
  </script>
</div>
`;

await writeFile(join(calcDir, 'index.html'), html, 'utf8');
console.log(`Built calculators/${slug}/index.html and widget.js`);
