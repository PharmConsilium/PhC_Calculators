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

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-inline {
  font-size: 15px;
  line-height: 1.45;
  color: #263048;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-inline .fc-calc__dd-res-title {
  display: inline;
  margin: 0;
  font-size: inherit;
  line-height: inherit;
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-inline .fc-calc__dd-res-title::after {
  content: ' ';
}

.fc-calc[data-calculator="dizziness-diary"] .fc-calc__dd-res-inline .fc-calc__dd-res-value {
  display: inline;
  font-size: inherit;
  line-height: inherit;
  white-space: normal;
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
/* /DD-EXTRA */
`;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
                <textarea class="fc-calc__dd-text" name="${esc(q.textId)}" rows="3" data-depends-yes="${esc(q.id)}" placeholder="Укажите причины"></textarea>`;
  } else if (q.type === 'text') {
    body = `<textarea class="fc-calc__dd-text" name="${esc(q.id)}" rows="4" placeholder="${esc(q.placeholder || '')}"></textarea>`;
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
                <textarea class="fc-calc__dd-text" name="${esc(q.otherId)}" rows="3" placeholder="Опишите"></textarea>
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
                <input id="fc-calc-dd-birthDate" name="birthDate" type="text" inputmode="numeric" placeholder="дд.мм.гггг" autocomplete="bday" />
              </div>
              <div class="fc-calc__field">
                <label for="fc-calc-dd-fillDate">Дата заполнения</label>
                <input id="fc-calc-dd-fillDate" name="fillDate" type="text" inputmode="numeric" placeholder="дд.мм.гггг" autocomplete="off" />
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
    resultWrap.classList.add('fc-calc__result-wrap--hidden');
    resultList.innerHTML = '';
    resultEmpty.hidden = true;
    formError.textContent = '';
  }

  function renderResult(out) {
    resultList.innerHTML = '';
    if (out.empty) {
      resultEmpty.hidden = false;
      resultEmpty.textContent = out.interpretation;
    } else {
      resultEmpty.hidden = true;
      out.lines.forEach(function (line) {
        var li = document.createElement('li');
        li.className = line.stack
          ? 'fc-calc__dd-res-stack'
          : 'fc-calc__dd-res-inline';
        var t = document.createElement('span');
        t.className = 'fc-calc__dd-res-title';
        t.textContent = line.title;
        var v = document.createElement('span');
        v.className = 'fc-calc__dd-res-value';
        v.textContent = line.value;
        li.appendChild(t);
        li.appendChild(v);
        resultList.appendChild(li);
      });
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
