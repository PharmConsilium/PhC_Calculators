/**
 * Builds calculators/audit/index.html from shared CSS + UI.
 * Run: node calculators/audit/build-index.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { AUDIT_ITEMS, AUDIT_S_ITEMS, ZONE_TEXTS, ZONE_TACTICS } from './calc.js';

const dir = dirname(fileURLToPath(import.meta.url));
const existing = readFileSync(join(dir, 'index.html'), 'utf8');
const styleMatch = existing.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch) throw new Error('No <style> in index.html');

let sharedCss = styleMatch[1];
sharedCss = sharedCss.replace(/\/\* AUDIT-EXTRA[\s\S]*?\/\* \/AUDIT-EXTRA \*\//g, '');

const extraCss = `
/* AUDIT-EXTRA */
.fc-calc[data-calculator="audit"] .fc-calc__tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.fc-calc[data-calculator="audit"] .fc-calc__tab {
  flex: none;
  text-align: center;
}

.fc-calc[data-calculator="audit"] .fc-calc__tab-panel[hidden] {
  display: none !important;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-scale-hint {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.45;
  color: #000;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-progress {
  margin: 0 0 16px;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-progress-label {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.3;
  color: #000;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-progress-track {
  height: 6px;
  border-radius: 999px;
  background: var(--fc-bg-page);
  overflow: hidden;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-progress-bar {
  height: 100%;
  width: 0%;
  border-radius: inherit;
  background: var(--fc-blue);
  transition: width 0.2s ease;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-steps {
  display: flex;
  flex-direction: column;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-step[hidden] {
  display: none !important;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-group {
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-legend {
  display: block;
  margin: 0 0 6px;
  padding: 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 17px;
  line-height: 1.3;
  color: var(--fc-text);
  text-align: left;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-group-hint {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.45;
  color: #000;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-options {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  background: var(--fc-bg-surface);
  overflow: hidden;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-option {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  border: none;
  border-bottom: 1px solid var(--fc-border);
  border-radius: 0;
  background: var(--fc-bg-surface);
  cursor: pointer;
  transition: background 0.15s ease;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-option:last-child {
  border-bottom: none;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-option:hover:not(:has(input:checked)) {
  background: rgba(0, 94, 236, 0.04);
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-option:has(input:checked) {
  background: rgba(0, 94, 236, 0.1);
  box-shadow: inset 4px 0 0 var(--fc-blue);
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-option input {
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

.fc-calc[data-calculator="audit"] .fc-calc__dep-option-text {
  display: block;
  padding: 12px 14px;
  font-size: 15px;
  line-height: 1.4;
  color: var(--fc-text);
  text-align: left;
}

.fc-calc[data-calculator="audit"] .fc-calc__dep-points {
  padding: 12px 14px 12px 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 14px;
  color: var(--fc-blue);
  white-space: nowrap;
}

.fc-calc[data-calculator="audit"] .fc-calc__sex-field {
  margin: 0;
}

.fc-calc[data-calculator="audit"] .fc-calc__sex-label {
  display: block;
  margin: 0 0 8px;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 17px;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.fc-calc[data-calculator="audit"] .fc-calc__wizard-nav .fc-calc__btn {
  flex: 1 1 auto;
  min-width: 0;
}

.fc-calc[data-calculator="audit"] .fc-calc__btn--restart {
  background: transparent;
  color: var(--fc-blue);
  box-shadow: none;
  border: 1px solid var(--fc-border);
}

.fc-calc[data-calculator="audit"] .fc-calc__btn--restart:hover:not(:disabled) {
  background: rgba(0, 94, 236, 0.06);
}

.fc-calc[data-calculator="audit"] .fc-calc__result-number--I {
  color: #166534;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-number--II {
  color: #854d0e;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-number--III {
  color: #991b1b;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-number--IV {
  color: #fff;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0;
  background: transparent;
  border: none;
  text-align: center;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap.fc-calc__result-wrap--hidden {
  display: none;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-card {
  padding: 14px 16px;
  border-radius: var(--fc-radius);
  border: 1px solid var(--fc-border);
  background: var(--fc-bg-page);
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-card .fc-calc__result-label {
  margin: 0;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-card .fc-calc__result-number {
  margin: 4px 0 0;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-desc {
  color: #000;
  opacity: 1;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 18px;
  line-height: 1.4;
  margin: 6px 0 0;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-zone {
  margin: 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 18px;
  line-height: 1.3;
  color: var(--fc-text);
}

.fc-calc[data-calculator="audit"] .fc-calc__result-tactic {
  margin: 6px 0 0;
  font-size: 15px;
  line-height: 1.45;
  color: #000;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--I .fc-calc__audit-card {
  background: #dcfce7;
  border-color: #86efac;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--I .fc-calc__result-label,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--I .fc-calc__result-zone,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--I .fc-calc__result-desc,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--I .fc-calc__result-tactic {
  color: #166534;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--II .fc-calc__audit-card {
  background: #fefe00;
  border-color: #e6e600;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--II .fc-calc__result-label,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--II .fc-calc__result-zone,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--II .fc-calc__result-desc,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--II .fc-calc__result-tactic {
  color: #854d0e;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--III .fc-calc__audit-card {
  background: #fecaca;
  border-color: #fca5a5;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--III .fc-calc__result-label,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--III .fc-calc__result-zone,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--III .fc-calc__result-desc,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--III .fc-calc__result-tactic {
  color: #991b1b;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--IV .fc-calc__audit-card {
  background: #b91c1c;
  border-color: #991b1b;
}

.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--IV .fc-calc__result-label,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--IV .fc-calc__result-zone,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--IV .fc-calc__result-desc,
.fc-calc[data-calculator="audit"] .fc-calc__result-wrap--IV .fc-calc__result-tactic {
  color: #fff;
}

.fc-calc[data-calculator="audit"] .fc-calc__table-wrap {
  overflow-x: auto;
  margin: 12px 0;
  -webkit-overflow-scrolling: touch;
}

.fc-calc[data-calculator="audit"] .fc-calc__table {
  min-width: 280px;
  font-size: 14px;
}

.fc-calc[data-calculator="audit"] .fc-calc__table th {
  background: var(--fc-bg-page);
  font-weight: 600;
}

.fc-calc[data-calculator="audit"] .fc-calc__notes-body p {
  text-align: left;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-zone {
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-zone--I {
  background: #dcfce7;
  color: #166534;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-zone--II {
  background: #fefe00;
  color: #854d0e;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-zone--III {
  background: #fecaca;
  color: #991b1b;
}

.fc-calc[data-calculator="audit"] .fc-calc__audit-zone--IV {
  background: #b91c1c;
  color: #fff;
}
/* /AUDIT-EXTRA */
`;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderItem(item, prefix, hidden) {
  const name = `${prefix}-${item.id}`;
  const opts = item.options
    .map((o) => {
      const pts = o.value === 0 ? '0' : `+${o.value}`;
      return `                <label class="fc-calc__dep-option">
                  <input type="radio" name="${esc(name)}" value="${esc(item.id)}-${o.value}" data-score="${o.value}" />
                  <span class="fc-calc__dep-option-text">${esc(o.text)}</span>
                  <span class="fc-calc__dep-points">${pts}</span>
                </label>`;
    })
    .join('\n');
  const hint = item.hint
    ? `\n              <p class="fc-calc__dep-group-hint">${esc(item.hint)}</p>`
    : '';
  return `            <fieldset class="fc-calc__dep-group fc-calc__wizard-step" data-wizard-step="${esc(item.id)}" data-item-id="${esc(item.id)}"${hidden ? ' hidden' : ''}>
              <legend class="fc-calc__dep-legend">${esc(item.label)}</legend>${hint}
              <div class="fc-calc__dep-options">
${opts}
              </div>
            </fieldset>`;
}

function sexStep(mode) {
  return `            <div class="fc-calc__wizard-step fc-calc__sex-field" data-wizard-step="sex">
              <span class="fc-calc__sex-label" id="fc-calc-audit-${mode}-sex-label">Укажите пол пациента</span>
              <div class="fc-calc__segmented" role="group" aria-labelledby="fc-calc-audit-${mode}-sex-label">
                <button type="button" class="fc-calc__segment" data-sex="male" aria-pressed="false">Мужской</button>
                <button type="button" class="fc-calc__segment" data-sex="female" aria-pressed="false">Женский</button>
              </div>
              <span class="fc-calc__error" id="fc-calc-audit-${mode}-sex-error" role="alert"></span>
            </div>`;
}

function wizardShell(mode, title, hint, items, prefix) {
  const questionSteps = items.map((item) => renderItem(item, prefix, true)).join('\n');
  const id = mode === 'audit' ? 'audit' : 'audit-s';
  const hintHtml = hint
    ? `\n              <p class="fc-calc__dep-scale-hint">${esc(hint)}</p>`
    : '';
  return `          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">${esc(title)}</h3>${hintHtml}
              <form class="fc-calc__form" id="fc-calc-audit-form-${id}" novalidate data-wizard="${esc(mode)}">
                <div class="fc-calc__wizard-progress" aria-live="polite">
                  <div class="fc-calc__wizard-progress-label">
                    <span data-wizard-progress-text>Шаг 1 из ${items.length + 1}</span>
                    <span data-wizard-progress-title>Пол</span>
                  </div>
                  <div class="fc-calc__wizard-progress-track">
                    <div class="fc-calc__wizard-progress-bar" data-wizard-progress-bar style="width: ${Math.round(100 / (items.length + 1))}%"></div>
                  </div>
                </div>
                <div class="fc-calc__wizard-steps">
${sexStep(mode)}
${questionSteps}
                </div>
                <div class="fc-calc__wizard-nav">
                  <button type="button" class="fc-calc__btn fc-calc__btn--secondary" data-wizard-back hidden>Назад</button>
                  <button type="button" class="fc-calc__btn fc-calc__btn--restart" data-wizard-restart hidden>Пройти заново</button>
                </div>
              </form>
            </div>
          </div>
          <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-audit-result-${id}" aria-live="polite">
            <div class="fc-calc__audit-card">
              <p class="fc-calc__result-label">Суммарный балл</p>
              <p class="fc-calc__result-number" id="fc-calc-audit-result-${id}-number">—</p>
            </div>
            <div class="fc-calc__audit-card">
              <p class="fc-calc__result-zone" id="fc-calc-audit-result-${id}-zone"></p>
              <p class="fc-calc__result-desc" id="fc-calc-audit-result-${id}-desc"></p>
            </div>
            <div class="fc-calc__audit-card">
              <p class="fc-calc__result-label">Тактика</p>
              <p class="fc-calc__result-tactic" id="fc-calc-audit-result-${id}-tactic"></p>
            </div>
          </div>`;
}

const zoneRows = (maleRanges, femaleRanges) =>
  ['I', 'II', 'III', 'IV']
    .map(
      (z) => `              <tr>
                <td class="fc-calc__audit-zone fc-calc__audit-zone--${z}">Зона ${z}</td>
                <td>${esc(maleRanges[z])}</td>
                <td>${esc(femaleRanges[z])}</td>
                <td>${esc(ZONE_TEXTS[z])}</td>
              </tr>`,
    )
    .join('\n');

const body = `
  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Тест употребления алкоголя AUDIT / AUDIT-S</h2>
        <p class="fc-calc__hint">Скрининг опасного и пагубного употребления алкоголя и риска зависимости (AUDIT / AUDIT-S)</p>
      </header>

      <div class="fc-calc__tabs" role="tablist" aria-label="Вариант теста">
        <button
          type="button"
          class="fc-calc__tab fc-calc__tab--active"
          role="tab"
          id="fc-calc-audit-tab-audit"
          data-mode-tab="audit"
          aria-selected="true"
          aria-controls="fc-calc-audit-panel-audit"
          tabindex="0"
        >AUDIT</button>
        <button
          type="button"
          class="fc-calc__tab"
          role="tab"
          id="fc-calc-audit-tab-audit-s"
          data-mode-tab="audit-s"
          aria-selected="false"
          aria-controls="fc-calc-audit-panel-audit-s"
          tabindex="-1"
        >AUDIT-S</button>
      </div>

      <div class="fc-calc__body">
        <div
          class="fc-calc__tab-panel fc-calc__tab-panel--active"
          role="tabpanel"
          id="fc-calc-audit-panel-audit"
          data-mode-panel="audit"
          aria-labelledby="fc-calc-audit-tab-audit"
        >
${wizardShell(
  'audit',
  'AUDIT',
  '',
  AUDIT_ITEMS,
  'audit',
)}
          <details class="fc-calc__notes fc-calc__notes--inline">
            <summary class="fc-calc__notes-summary">
              <span class="fc-calc__notes-title">Примечание. AUDIT</span>
              <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
            </summary>
            <div class="fc-calc__notes-body">
              <p>RUS-AUDIT — русская адаптация AUDIT (ВОЗ). Максимум 40 баллов. При ответе «Никогда» на вопрос 1 вопросы 2–8 пропускаются (0 баллов); далее задаются вопросы 9–10.</p>
              <div class="fc-calc__table-wrap">
                <table class="fc-calc__table">
                  <thead>
                    <tr>
                      <th>Зона</th>
                      <th>Мужчины</th>
                      <th>Женщины</th>
                      <th>Интерпретация</th>
                    </tr>
                  </thead>
                  <tbody>
${zoneRows(
  { I: '0–8', II: '9–13', III: '14–16', IV: '≥17' },
  { I: '0–4', II: '5–9', III: '10', IV: '≥11' },
)}
                  </tbody>
                </table>
              </div>
              <p>Тактика: I — информационные материалы; II — профилактическое консультирование; III — мотивационное интервьюирование; IV — обследование / направление к психиатру-наркологу.</p>
              <p><strong>Источники:</strong></p>
              <ol>
                <li>Отчет о реализации проекта RUS-AUDIT. Адаптация и валидация теста AUDIT (Alcohol Use Disorders Identification Test) для выявления расстройств, обусловленных употреблением алкоголя в Российской Федерации. Копенгаген: Европейское региональное бюро ВОЗ, 2021</li>
              </ol>
            </div>
          </details>
        </div>

        <div
          class="fc-calc__tab-panel"
          role="tabpanel"
          id="fc-calc-audit-panel-audit-s"
          data-mode-panel="audit-s"
          aria-labelledby="fc-calc-audit-tab-audit-s"
          hidden
        >
${wizardShell(
  'audit-s',
  'AUDIT-S',
  '',
  AUDIT_S_ITEMS,
  'audits',
)}
          <details class="fc-calc__notes fc-calc__notes--inline">
            <summary class="fc-calc__notes-summary">
              <span class="fc-calc__notes-title">Примечание. AUDIT-S</span>
              <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
            </summary>
            <div class="fc-calc__notes-body">
              <p>RUS-AUDIT-S — краткая версия RUS-AUDIT (3 вопроса). Максимум 12 баллов.</p>
              <div class="fc-calc__table-wrap">
                <table class="fc-calc__table">
                  <thead>
                    <tr>
                      <th>Зона</th>
                      <th>Мужчины</th>
                      <th>Женщины</th>
                      <th>Интерпретация</th>
                    </tr>
                  </thead>
                  <tbody>
${zoneRows(
  { I: '0–3', II: '4–6', III: '7', IV: '≥8' },
  { I: '0–1', II: '2–4', III: '5', IV: '≥6' },
)}
                  </tbody>
                </table>
              </div>
              <p><strong>Источники:</strong></p>
              <ol>
                <li>А. С. Бунова, Б. Э. Горный, Д. В. Кушунина, Е. Д. Юрасова, А. М. Калинина, О. М. Драпкина, M. Vujnovic, C. Ferreira-Borges, J. Rehm, M. Neufeld. Выявление расстройств, обусловленных употреблением алкоголя, в условиях первичной медико-санитарной помощи: валидация теста RUS-AUDIT-S для самозаполнения // Профилактическая медицина. 2022. №8</li>
              </ol>
            </div>
          </details>
        </div>
      </div>
    </div>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">
      Справочно-информационный характер. Не заменяет консультацию врача и не служит основанием для самостоятельного назначения лечения.
    </p>
  </footer>

  <script>
    (function () {
      var root = document.querySelector('.fc-calc[data-calculator="audit"]');
      if (!root) return;

      var ZONE_TEXTS = ${JSON.stringify(ZONE_TEXTS)};
      var ZONE_TACTICS = ${JSON.stringify(ZONE_TACTICS)};
      var SKIP_WHEN_NEVER = ['q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8'];
      var AUDIT_Q_IDS = ${JSON.stringify(AUDIT_ITEMS.map((i) => i.id))};
      var AUDIT_S_Q_IDS = ${JSON.stringify(AUDIT_S_ITEMS.map((i) => i.id))};

      function interpretAudit(total, sex) {
        var zone;
        if (sex === 'male') {
          if (total <= 8) zone = 'I';
          else if (total <= 13) zone = 'II';
          else if (total <= 16) zone = 'III';
          else zone = 'IV';
        } else {
          if (total <= 4) zone = 'I';
          else if (total <= 9) zone = 'II';
          else if (total <= 10) zone = 'III';
          else zone = 'IV';
        }
        return { zone: zone, interpretation: ZONE_TEXTS[zone], tactic: ZONE_TACTICS[zone] };
      }

      function interpretAuditS(total, sex) {
        var zone;
        if (sex === 'male') {
          if (total <= 3) zone = 'I';
          else if (total <= 6) zone = 'II';
          else if (total <= 7) zone = 'III';
          else zone = 'IV';
        } else {
          if (total <= 1) zone = 'I';
          else if (total <= 4) zone = 'II';
          else if (total <= 5) zone = 'III';
          else zone = 'IV';
        }
        return { zone: zone, interpretation: ZONE_TEXTS[zone], tactic: ZONE_TACTICS[zone] };
      }

      function setMode(mode) {
        var tabs = root.querySelectorAll('[data-mode-tab]');
        var panels = root.querySelectorAll('[data-mode-panel]');
        tabs.forEach(function (tab) {
          var active = tab.getAttribute('data-mode-tab') === mode;
          tab.classList.toggle('fc-calc__tab--active', active);
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
          tab.tabIndex = active ? 0 : -1;
        });
        panels.forEach(function (panel) {
          var active = panel.getAttribute('data-mode-panel') === mode;
          panel.classList.toggle('fc-calc__tab-panel--active', active);
          if (active) panel.removeAttribute('hidden');
          else panel.setAttribute('hidden', '');
        });
      }

      root.querySelectorAll('[data-mode-tab]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          setMode(tab.getAttribute('data-mode-tab'));
        });
      });

      function setupWizard(mode, opts) {
        var form = root.querySelector(opts.formId);
        var resultWrap = root.querySelector(opts.resultId);
        var resultNumber = root.querySelector(opts.numberId);
        var resultZone = root.querySelector(opts.zoneId);
        var resultDesc = root.querySelector(opts.descId);
        var resultTactic = root.querySelector(opts.tacticId);
        var sexError = root.querySelector(opts.sexErrorId);
        var backBtn = form.querySelector('[data-wizard-back]');
        var restartBtn = form.querySelector('[data-wizard-restart]');
        var progressText = form.querySelector('[data-wizard-progress-text]');
        var progressTitle = form.querySelector('[data-wizard-progress-title]');
        var progressBar = form.querySelector('[data-wizard-progress-bar]');
        var sexBtns = form.querySelectorAll('[data-sex]');
        var sex = null;
        var stepIndex = 0;
        var showingResult = false;
        var questionIds = mode === 'audit' ? AUDIT_Q_IDS.slice() : AUDIT_S_Q_IDS.slice();

        function stepIds() {
          if (mode === 'audit' && getAnswer('q1') === 0) {
            return ['sex', 'q1', 'q9', 'q10'];
          }
          return ['sex'].concat(questionIds);
        }

        function getAnswer(id) {
          var group = form.querySelector('.fc-calc__dep-group[data-item-id="' + id + '"]');
          if (!group) return null;
          var checked = group.querySelector('input[type="radio"]:checked');
          return checked ? Number(checked.getAttribute('data-score')) : null;
        }

        function clearResult() {
          showingResult = false;
          resultWrap.classList.add('fc-calc__result-wrap--hidden');
          resultWrap.className = 'fc-calc__result-wrap fc-calc__result-wrap--hidden';
          resultNumber.textContent = '—';
          resultNumber.className = 'fc-calc__result-number';
          resultZone.textContent = '';
          resultDesc.textContent = '';
          resultTactic.textContent = '';
        }

        function finish() {
          var ids = mode === 'audit'
            ? (getAnswer('q1') === 0 ? ['q1', 'q9', 'q10'] : questionIds)
            : questionIds;
          var total = 0;
          for (var i = 0; i < ids.length; i++) {
            var v = getAnswer(ids[i]);
            if (v === null) return;
            total += v;
          }
          var interp = mode === 'audit' ? interpretAudit(total, sex) : interpretAuditS(total, sex);
          showingResult = true;
          form.querySelectorAll('[data-wizard-step]').forEach(function (el) {
            el.setAttribute('hidden', '');
          });
          progressText.textContent = 'Готово';
          progressTitle.textContent = 'Результат';
          progressBar.style.width = '100%';
          backBtn.hidden = false;
          restartBtn.hidden = false;
          resultNumber.textContent = String(total);
          resultNumber.className = 'fc-calc__result-number fc-calc__result-number--' + interp.zone;
          resultZone.textContent = 'Зона ' + interp.zone;
          resultDesc.textContent = interp.interpretation;
          resultTactic.textContent = interp.tactic;
          resultWrap.className = 'fc-calc__result-wrap fc-calc__result-wrap--' + interp.zone;
        }

        function stepTitle(id) {
          if (id === 'sex') return 'Пол';
          var fs = form.querySelector('[data-wizard-step="' + id + '"]');
          if (!fs) return '';
          var legend = fs.querySelector('.fc-calc__dep-legend');
          if (!legend) return '';
          var t = legend.textContent || '';
          var m = t.match(/^(\\d+)\\./);
          return m ? 'Вопрос ' + m[1] : t;
        }

        function renderStep() {
          showingResult = false;
          var ids = stepIds();
          if (stepIndex < 0) stepIndex = 0;
          if (stepIndex >= ids.length) stepIndex = ids.length - 1;
          var current = ids[stepIndex];

          form.querySelectorAll('[data-wizard-step]').forEach(function (el) {
            var id = el.getAttribute('data-wizard-step');
            if (id === current) el.removeAttribute('hidden');
            else el.setAttribute('hidden', '');
          });

          var total = ids.length;
          var n = stepIndex + 1;
          progressText.textContent = 'Шаг ' + n + ' из ' + total;
          progressTitle.textContent = stepTitle(current);
          progressBar.style.width = Math.round((n / total) * 100) + '%';
          backBtn.hidden = stepIndex === 0;
          restartBtn.hidden = true;
          resultWrap.className = 'fc-calc__result-wrap fc-calc__result-wrap--hidden';
        }

        function goNext() {
          var ids = stepIds();
          if (stepIndex < ids.length - 1) {
            stepIndex += 1;
            renderStep();
          } else {
            finish();
          }
        }

        function goBack() {
          if (showingResult) {
            var ids = stepIds();
            stepIndex = ids.length - 1;
            renderStep();
            return;
          }
          if (stepIndex > 0) {
            stepIndex -= 1;
            renderStep();
          }
        }

        function restart() {
          sex = null;
          stepIndex = 0;
          sexBtns.forEach(function (b) {
            b.classList.remove('fc-calc__segment--active');
            b.setAttribute('aria-pressed', 'false');
          });
          form.querySelectorAll('input[type="radio"]').forEach(function (inp) {
            inp.checked = false;
          });
          if (sexError) sexError.textContent = '';
          clearResult();
          renderStep();
        }

        sexBtns.forEach(function (b) {
          b.addEventListener('click', function () {
            sex = b.getAttribute('data-sex');
            sexBtns.forEach(function (x) {
              var on = x.getAttribute('data-sex') === sex;
              x.classList.toggle('fc-calc__segment--active', on);
              x.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            if (sexError) sexError.textContent = '';
            stepIndex = 0;
            goNext();
          });
        });

        form.addEventListener('change', function (e) {
          var input = e.target;
          if (!input || input.type !== 'radio') return;
          var group = input.closest('[data-item-id]');
          if (!group) return;
          var id = group.getAttribute('data-item-id');

          if (mode === 'audit' && id === 'q1' && Number(input.getAttribute('data-score')) === 0) {
            SKIP_WHEN_NEVER.forEach(function (qid) {
              var fs = form.querySelector('.fc-calc__dep-group[data-item-id="' + qid + '"]');
              if (!fs) return;
              fs.querySelectorAll('input[type="radio"]').forEach(function (inp) {
                inp.checked = false;
              });
            });
          }

          var ids = stepIds();
          var idx = ids.indexOf(id);
          if (idx >= 0) stepIndex = idx;
          goNext();
        });

        backBtn.addEventListener('click', goBack);
        restartBtn.addEventListener('click', restart);

        form.addEventListener('submit', function (e) {
          e.preventDefault();
        });

        renderStep();
      }

      setupWizard('audit', {
        formId: '#fc-calc-audit-form-audit',
        resultId: '#fc-calc-audit-result-audit',
        numberId: '#fc-calc-audit-result-audit-number',
        zoneId: '#fc-calc-audit-result-audit-zone',
        descId: '#fc-calc-audit-result-audit-desc',
        tacticId: '#fc-calc-audit-result-audit-tactic',
        sexErrorId: '#fc-calc-audit-audit-sex-error',
      });

      setupWizard('audit-s', {
        formId: '#fc-calc-audit-form-audit-s',
        resultId: '#fc-calc-audit-result-audit-s',
        numberId: '#fc-calc-audit-result-audit-s-number',
        zoneId: '#fc-calc-audit-result-audit-s-zone',
        descId: '#fc-calc-audit-result-audit-s-desc',
        tacticId: '#fc-calc-audit-result-audit-s-tactic',
        sexErrorId: '#fc-calc-audit-audit-s-sex-error',
      });

      setMode('audit');
    })();
  </script>
`;

const out = `<!-- Публикация: весь файл → админка «HTML-код (виджет, калькулятор)». Стили сайта в блоке style. -->
<div class="fc-calc" data-calculator="audit">
  <style>
/* FC-CALC-STYLES — from shared/fc-calc.css; sync: node scripts/sync-calculator-styles.mjs audit */
${sharedCss.trim()}
${extraCss}
  </style>
${body}
</div>
`;

writeFileSync(join(dir, 'index.html'), out, 'utf8');
console.log('Wrote', join(dir, 'index.html'), 'bytes', Buffer.byteLength(out));
