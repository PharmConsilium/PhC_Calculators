/**
 * Builds calculators/diabetic-neuropathy/index.html
 * Run: node calculators/diabetic-neuropathy/build-index.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import {
  DNS_ITEMS,
  MNSI_Q_ITEMS,
  MNSI_EXAM_ITEMS,
  DNS_MAX,
  MNSI_Q_MAX,
  MNSI_EXAM_MAX,
  DNS_THRESHOLD,
  MNSI_Q_THRESHOLD,
  MNSI_EXAM_THRESHOLD,
} from './calc.js';

const dir = dirname(fileURLToPath(import.meta.url));
const existing = readFileSync(join(dir, 'index.html'), 'utf8');
const styleMatch = existing.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch) throw new Error('No <style>');
let sharedCss = styleMatch[1].replace(/\/\* DN-EXTRA[\s\S]*?\/\* \/DN-EXTRA \*\//g, '');

const extraCss = `
/* DN-EXTRA */
.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__tab {
  flex: none;
  padding: 10px 8px;
  font-size: 14px;
  line-height: 1.25;
  text-align: center;
}

@media (min-width: 640px) {
  .fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__tab {
    font-size: 15px;
  }
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__tab-panel[hidden] {
  display: none !important;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__panel {
  padding: 0;
  background: transparent;
  border: none;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__panel-heading {
  margin: 0 0 8px;
  font-size: 18px;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__section-hint {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.45;
  color: #000;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-q {
  margin: 0 0 12px;
  padding: 0;
  border: none;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-q:last-child {
  margin-bottom: 0;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-q-legend {
  display: block;
  margin: 0 0 8px;
  padding: 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 16px;
  line-height: 1.35;
  color: var(--fc-text);
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-yn {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-yn-opt {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 12px 10px;
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  background: var(--fc-bg-surface);
  font-size: 16px;
  line-height: 1.25;
  color: var(--fc-text);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-yn-opt:hover:not(:has(input:checked)) {
  background: rgba(0, 94, 236, 0.04);
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-yn-opt:has(input:checked) {
  background: rgba(0, 94, 236, 0.1);
  border-color: var(--fc-blue);
  color: var(--fc-blue);
  font-family: var(--fc-font-semibold);
  font-weight: 600;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-yn-opt input {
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

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-options {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  background: var(--fc-bg-surface);
  overflow: hidden;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-option {
  display: block;
  margin: 0;
  padding: 12px 14px;
  border: none;
  border-bottom: 1px solid var(--fc-border);
  background: var(--fc-bg-surface);
  font-size: 15px;
  line-height: 1.4;
  color: var(--fc-text);
  cursor: pointer;
  transition: background 0.15s ease;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-option:last-child {
  border-bottom: none;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-option:hover:not(:has(input:checked)) {
  background: rgba(0, 94, 236, 0.04);
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-option:has(input:checked) {
  background: rgba(0, 94, 236, 0.1);
  box-shadow: inset 4px 0 0 var(--fc-blue);
  font-family: var(--fc-font-semibold);
  font-weight: 600;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-option input {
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

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  margin-top: 12px;
  padding: 0;
  background: transparent;
  border: none;
  text-align: center;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap.fc-calc__result-wrap--hidden {
  display: none;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-card {
  padding: 14px 16px;
  background: var(--fc-bg-page);
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  text-align: center;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-card--score {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  text-align: center;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-foot {
  flex: 0 0 72px;
  width: 72px;
  line-height: 0;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-foot svg {
  display: block;
  width: 100%;
  height: auto;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-foot-pain {
  display: none;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--abnormal .fc-calc__dn-foot-ok {
  display: none;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--abnormal .fc-calc__dn-foot-pain {
  display: block;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-score {
  flex: 0 1 auto;
  min-width: 0;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-card .fc-calc__result-label {
  margin: 0;
  font-size: 14px;
  line-height: 1.3;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-card .fc-calc__result-number {
  margin: 4px 0 0;
  font-size: 2rem;
  line-height: 1.15;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__dn-card .fc-calc__result-zone {
  margin: 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 17px;
  line-height: 1.35;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--abnormal .fc-calc__dn-card {
  background: #fef2f2;
  border-color: #fecaca;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--abnormal .fc-calc__result-label,
.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--abnormal .fc-calc__result-number,
.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--abnormal .fc-calc__result-zone {
  color: #b91c1c;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--ok .fc-calc__dn-card {
  background: #dcfce7;
  border-color: #86efac;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--ok .fc-calc__result-label,
.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--ok .fc-calc__result-number,
.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__result-wrap--ok .fc-calc__result-zone {
  color: #166534;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__tab-panel .fc-calc__actions {
  margin-top: 16px;
}

.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__notes-body p,
.fc-calc[data-calculator="diabetic-neuropathy"] .fc-calc__notes-body li {
  text-align: left;
}
/* /DN-EXTRA */
`;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ynField(id, label) {
  const name = id;
  return `              <fieldset class="fc-calc__dn-q" data-yn-group="${esc(id)}">
                <legend class="fc-calc__dn-q-legend">${esc(label)}</legend>
                <div class="fc-calc__dn-yn" role="group">
                  <label class="fc-calc__dn-yn-opt">
                    <input type="radio" name="${esc(name)}" value="yes" data-yn data-id="${esc(id)}" />
                    <span>Да</span>
                  </label>
                  <label class="fc-calc__dn-yn-opt">
                    <input type="radio" name="${esc(name)}" value="no" data-yn data-id="${esc(id)}" />
                    <span>Нет</span>
                  </label>
                </div>
              </fieldset>`;
}

function examField(item) {
  const name = item.id;
  const opts = item.options
    .map(
      (o) =>
        `                  <label class="fc-calc__dn-option">
                    <input type="radio" name="${esc(name)}" value="${o.value}" data-exam data-id="${esc(item.id)}" />
                    <span>${esc(o.text)}</span>
                  </label>`,
    )
    .join('\n');
  return `              <fieldset class="fc-calc__dn-q" data-exam-group="${esc(item.id)}">
                <legend class="fc-calc__dn-q-legend">${esc(item.label)}</legend>
                <div class="fc-calc__dn-options">
${opts}
                </div>
              </fieldset>`;
}

const dnsFields = DNS_ITEMS.map((i) => ynField(i.id, i.label)).join('\n');
const mqFields = MNSI_Q_ITEMS.map((i) => ynField(i.id, i.label)).join('\n');
const examFields = MNSI_EXAM_ITEMS.map((i) => examField(i)).join('\n');

const thrExam = String(MNSI_EXAM_THRESHOLD).replace('.', ',');

function loadSvg(name) {
  return readFileSync(join(dir, 'media', name), 'utf8')
    .replace(/<\?xml[^?]*\?>\s*/i, '')
    .replace(/\s(width|height)="[^"]*"/g, '')
    .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
    .trim();
}

const footOkSvg = loadSvg('foot.svg');
const footPainSvg = loadSvg('foot-pain.svg');

function sectionResult(id, label) {
  return `            <div class="fc-calc__actions">
              <button type="button" class="fc-calc__btn fc-calc__btn--inactive" data-calc="${esc(id)}" disabled>Рассчитать</button>
            </div>
            <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" data-result="${esc(id)}" aria-live="polite">
              <div class="fc-calc__dn-card fc-calc__dn-card--score">
                <div class="fc-calc__dn-foot" aria-hidden="true">
                  <div class="fc-calc__dn-foot-ok">${footOkSvg}</div>
                  <div class="fc-calc__dn-foot-pain">${footPainSvg}</div>
                </div>
                <div class="fc-calc__dn-score">
                  <p class="fc-calc__result-label">${esc(label)}</p>
                  <p class="fc-calc__result-number" data-result-number="${esc(id)}">—</p>
                </div>
              </div>
              <div class="fc-calc__dn-card">
                <p class="fc-calc__result-zone" data-result-zone="${esc(id)}"></p>
              </div>
            </div>`;
}

const body = `
  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Диабетическая нейропатия</h2>
        <p class="fc-calc__hint">Опросник DNS (Meijer) и MNSI. DNS (Diabetic Neuropathy Score), Michigan Diabetic Neuropathy Score (Мичиганский опросник/шкала диабетической нейропатии)</p>
      </header>

      <div class="fc-calc__tabs" role="tablist" aria-label="Разделы скрининга">
        <button
          type="button"
          class="fc-calc__tab fc-calc__tab--active"
          role="tab"
          id="fc-calc-dn-tab-dns"
          data-mode-tab="dns"
          aria-selected="true"
          aria-controls="fc-calc-dn-panel-dns"
          tabindex="0"
        >DNS</button>
        <button
          type="button"
          class="fc-calc__tab"
          role="tab"
          id="fc-calc-dn-tab-mnsi-q"
          data-mode-tab="mnsi-q"
          aria-selected="false"
          aria-controls="fc-calc-dn-panel-mnsi-q"
          tabindex="-1"
        >Опросник MNSI</button>
        <button
          type="button"
          class="fc-calc__tab"
          role="tab"
          id="fc-calc-dn-tab-mnsi-ex"
          data-mode-tab="mnsi-ex"
          aria-selected="false"
          aria-controls="fc-calc-dn-panel-mnsi-ex"
          tabindex="-1"
        >Осмотр MNSI</button>
      </div>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-dn-form" novalidate>
          <div
            class="fc-calc__tab-panel fc-calc__tab-panel--active"
            role="tabpanel"
            id="fc-calc-dn-panel-dns"
            data-mode-panel="dns"
            aria-labelledby="fc-calc-dn-tab-dns"
          >
            <div class="fc-calc__panel-section">
              <div class="fc-calc__panel">
                <h3 class="fc-calc__panel-heading">DNS (Meijer), 4 симптома</h3>
                <p class="fc-calc__section-hint">«Да», если симптом был ≥2 раз в неделю за последние 2 недели. Боль — в покое или ночью, не перемежающаяся хромота.</p>
${dnsFields}
              </div>
            </div>
${sectionResult('dns', 'DNS')}
          </div>

          <div
            class="fc-calc__tab-panel"
            role="tabpanel"
            id="fc-calc-dn-panel-mnsi-q"
            data-mode-panel="mnsi-q"
            aria-labelledby="fc-calc-dn-tab-mnsi-q"
            hidden
          >
            <div class="fc-calc__panel-section">
              <div class="fc-calc__panel">
                <h3 class="fc-calc__panel-heading">Опросник MNSI, 15 пунктов</h3>
${mqFields}
              </div>
            </div>
${sectionResult('mnsi-q', 'Опросник MNSI')}
          </div>

          <div
            class="fc-calc__tab-panel"
            role="tabpanel"
            id="fc-calc-dn-panel-mnsi-ex"
            data-mode-panel="mnsi-ex"
            aria-labelledby="fc-calc-dn-tab-mnsi-ex"
            hidden
          >
            <div class="fc-calc__panel-section">
              <div class="fc-calc__panel">
                <h3 class="fc-calc__panel-heading">Осмотр MNSI</h3>
                <p class="fc-calc__section-hint">Заполните все пункты осмотра. Считается отдельно от DNS и опросника.</p>
${examFields}
              </div>
            </div>
${sectionResult('mnsi-ex', 'Осмотр MNSI')}
          </div>
        </form>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p><strong>DNS (Meijer)</strong> — 4 симптома, максимум ${DNS_MAX}. Порог ≥${DNS_THRESHOLD}: симптоматическая полинейропатия.</p>
        <p><strong>Опросник MNSI</strong> — 15 вопросов, в сумму входят 13. «Да» даёт балл для большинства пунктов; для вопросов про различение температуры и ощущение стоп при ходьбе балл даёт ответ «Нет». Пункты про судороги и общую слабость в сумму не входят. Порог ≥${MNSI_Q_THRESHOLD} из ${MNSI_Q_MAX}.</p>
        <p><strong>Осмотр MNSI</strong> — вид стопы и язва (0/1 на сторону), ахиллов рефлекс и вибрация (0 / 0,5 / 1 на сторону), максимум ${MNSI_EXAM_MAX}. Порог ≥${thrExam}.</p>
        <p><strong>Источники:</strong></p>
        <ol>
          <li>Meijer J.W.G. et al. Symptom scoring systems to diagnose distal polyneuropathy in diabetes: the Diabetic Neuropathy Symptom score. Diabet Med. 2002;19(11):962–965.</li>
          <li>Feldman E.L. et al. A practical two-step quantitative clinical and electrophysiological assessment for the diagnosis and staging of diabetic neuropathy. Diabetes Care. 1994;17(11):1281–1289. MNSI — University of Michigan.</li>
        </ol>
      </div>
    </details>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">
      Справочно-информационный характер. Не заменяет консультацию врача и не служит основанием для самостоятельного назначения лечения.
    </p>
  </footer>

  <script>
    (function () {
      var root = document.querySelector('.fc-calc[data-calculator="diabetic-neuropathy"]');
      if (!root) return;

      var form = root.querySelector('#fc-calc-dn-form');
      var DNS_IDS = ${JSON.stringify(DNS_ITEMS.map((i) => i.id))};
      var MQ_ITEMS = ${JSON.stringify(MNSI_Q_ITEMS.map((i) => ({ id: i.id, scoreMode: i.scoreMode })))};
      var EX_IDS = ${JSON.stringify(MNSI_EXAM_ITEMS.map((i) => i.id))};
      var DNS_MAX = ${DNS_MAX};
      var MQ_MAX = ${MNSI_Q_MAX};
      var EX_MAX = ${MNSI_EXAM_MAX};
      var DNS_THR = ${DNS_THRESHOLD};
      var MQ_THR = ${MNSI_Q_THRESHOLD};
      var EX_THR = ${MNSI_EXAM_THRESHOLD};

      function setMode(mode) {
        root.querySelectorAll('[data-mode-tab]').forEach(function (tab) {
          var active = tab.getAttribute('data-mode-tab') === mode;
          tab.classList.toggle('fc-calc__tab--active', active);
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
          tab.tabIndex = active ? 0 : -1;
        });
        root.querySelectorAll('[data-mode-panel]').forEach(function (panel) {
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

      function ynValue(id) {
        var el = form.querySelector('input[data-yn][data-id="' + id + '"]:checked');
        return el ? el.value : '';
      }

      function examValue(id) {
        var el = form.querySelector('input[data-exam][data-id="' + id + '"]:checked');
        if (!el) return null;
        return Number(el.value);
      }

      function dnsComplete() {
        return DNS_IDS.every(function (id) {
          var v = ynValue(id);
          return v === 'yes' || v === 'no';
        });
      }

      function mqComplete() {
        return MQ_ITEMS.every(function (it) {
          var v = ynValue(it.id);
          return v === 'yes' || v === 'no';
        });
      }

      function examComplete() {
        return EX_IDS.every(function (id) {
          return examValue(id) !== null;
        });
      }

      function scoreDns() {
        var t = 0;
        DNS_IDS.forEach(function (id) {
          if (ynValue(id) === 'yes') t += 1;
        });
        return t;
      }

      function scoreMq() {
        var t = 0;
        MQ_ITEMS.forEach(function (it) {
          if (it.scoreMode === 'exclude') return;
          var v = ynValue(it.id);
          if (it.scoreMode === 'yes' && v === 'yes') t += 1;
          if (it.scoreMode === 'no' && v === 'no') t += 1;
        });
        return t;
      }

      function scoreEx() {
        var t = 0;
        EX_IDS.forEach(function (id) {
          t += Number(examValue(id)) || 0;
        });
        return Math.round(t * 10) / 10;
      }

      function fmt(n) {
        return String(n).replace('.', ',');
      }

      function clearSection(id) {
        var wrap = root.querySelector('[data-result="' + id + '"]');
        var num = root.querySelector('[data-result-number="' + id + '"]');
        var zone = root.querySelector('[data-result-zone="' + id + '"]');
        if (wrap) {
          wrap.classList.add('fc-calc__result-wrap--hidden');
          wrap.classList.remove('fc-calc__result-wrap--abnormal', 'fc-calc__result-wrap--ok');
        }
        if (num) num.textContent = '—';
        if (zone) zone.textContent = '';
      }

      function showSection(id, scoreText, abnormal, zoneText) {
        var wrap = root.querySelector('[data-result="' + id + '"]');
        var num = root.querySelector('[data-result-number="' + id + '"]');
        var zone = root.querySelector('[data-result-zone="' + id + '"]');
        if (num) num.textContent = scoreText;
        if (zone) zone.textContent = zoneText || '';
        if (wrap) {
          wrap.classList.remove('fc-calc__result-wrap--hidden', 'fc-calc__result-wrap--abnormal', 'fc-calc__result-wrap--ok');
          wrap.classList.add(abnormal ? 'fc-calc__result-wrap--abnormal' : 'fc-calc__result-wrap--ok');
        }
      }

      function updateBtns() {
        var dnsBtn = root.querySelector('[data-calc="dns"]');
        var mqBtn = root.querySelector('[data-calc="mnsi-q"]');
        var exBtn = root.querySelector('[data-calc="mnsi-ex"]');
        var dnsOk = dnsComplete();
        var mqOk = mqComplete();
        var exOk = examComplete();
        if (dnsBtn) {
          dnsBtn.disabled = !dnsOk;
          dnsBtn.classList.toggle('fc-calc__btn--inactive', !dnsOk);
        }
        if (mqBtn) {
          mqBtn.disabled = !mqOk;
          mqBtn.classList.toggle('fc-calc__btn--inactive', !mqOk);
        }
        if (exBtn) {
          exBtn.disabled = !exOk;
          exBtn.classList.toggle('fc-calc__btn--inactive', !exOk);
        }
      }

      form.addEventListener('change', function (e) {
        var t = e.target;
        if (!t || t.tagName !== 'INPUT') return;
        var name = t.getAttribute('name') || '';
        if (name.indexOf('dns') === 0) clearSection('dns');
        else if (name.indexOf('mq') === 0) clearSection('mnsi-q');
        else clearSection('mnsi-ex');
        updateBtns();
      });

      root.querySelectorAll('[data-calc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-calc');
          if (id === 'dns') {
            if (!dnsComplete()) return;
            var dns = scoreDns();
            showSection(
              'dns',
              dns + '/' + DNS_MAX,
              dns >= DNS_THR,
              dns >= DNS_THR ? 'Симптоматическая полинейропатия' : 'Полинейропатия маловероятна'
            );
          } else if (id === 'mnsi-q') {
            if (!mqComplete()) return;
            var mq = scoreMq();
            showSection(
              'mnsi-q',
              mq + '/' + MQ_MAX,
              mq >= MQ_THR,
              mq >= MQ_THR ? 'Скрининг положительный' : 'Ниже порога скрининга'
            );
          } else if (id === 'mnsi-ex') {
            if (!examComplete()) return;
            var ex = scoreEx();
            showSection(
              'mnsi-ex',
              fmt(ex) + '/' + EX_MAX,
              ex >= EX_THR,
              ex >= EX_THR ? 'Осмотр положительный' : 'Ниже порога'
            );
          }
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
      });

      setMode('dns');
      updateBtns();
    })();
  </script>
`;

const out = `<!-- Публикация: весь файл → админка «HTML-код (виджет, калькулятор)». Стили сайта в блоке style. -->
<div class="fc-calc" data-calculator="diabetic-neuropathy">
  <style>
/* FC-CALC-STYLES — from shared/fc-calc.css; sync: node scripts/sync-calculator-styles.mjs diabetic-neuropathy */
${sharedCss.trim()}
${extraCss}
  </style>
${body}
</div>
`;

writeFileSync(join(dir, 'index.html'), out, 'utf8');
console.log('Wrote', join(dir, 'index.html'), Buffer.byteLength(out), 'bytes');
