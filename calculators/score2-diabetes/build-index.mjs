/**
 * Builds calculators/score2-diabetes/index.html
 * Run: node calculators/score2-diabetes/build-index.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import {
  CHART_AGES,
  DISTRIBUTION,
  BAND_COLORS,
  BAND_LABELS,
} from './distribution-chart-data.js';

const dir = dirname(fileURLToPath(import.meta.url));
const existing = readFileSync(join(dir, 'index.html'), 'utf8');
const styleMatch = existing.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch) throw new Error('No <style>');
let sharedCss = styleMatch[1].replace(/\/\* S2DM-EXTRA[\s\S]*?\/\* \/S2DM-EXTRA \*\//g, '');

const bandResultCss = BAND_COLORS.map(
  (color, i) => `
.fc-calc[data-calculator="score2-diabetes"] .fc-calc__result-wrap--band-${i} {
  background: ${color}1f;
  border-color: ${color}66;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__result-wrap--band-${i} .fc-calc__result-label,
.fc-calc[data-calculator="score2-diabetes"] .fc-calc__result-wrap--band-${i} .fc-calc__result-number,
.fc-calc[data-calculator="score2-diabetes"] .fc-calc__result-wrap--band-${i} .fc-calc__s2dm-result-category {
  color: ${color};
}
`
).join('');

const extraCss = `
/* S2DM-EXTRA */
.fc-calc[data-calculator="score2-diabetes"] .fc-calc__tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__tab {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 8px;
  font-size: 14px;
  line-height: 1.25;
  text-align: center;
  text-decoration: none;
  color: var(--fc-text);
  box-sizing: border-box;
}

@media (min-width: 640px) {
  .fc-calc[data-calculator="score2-diabetes"] .fc-calc__tab {
    font-size: 15px;
  }
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-grid .fc-calc__field {
  display: grid;
  gap: 6px;
  margin-bottom: 0;
  min-width: 0;
  text-align: left;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-grid .fc-calc__field > label {
  margin: 0;
  font-size: 15px;
  line-height: 1.3;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-grid .fc-calc__field input {
  width: 100%;
  box-sizing: border-box;
  height: 44px;
  min-height: 44px;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-full {
  grid-column: 1 / -1;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-region {
  margin: 0;
  padding: 12px 14px;
  background: var(--fc-bg-input);
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  font-size: 15px;
  line-height: 1.4;
  color: #000;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-result-category {
  margin: 8px 0 0;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 17px;
  line-height: 1.35;
}

${bandResultCss}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-chart {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--fc-border);
  text-align: left;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-chart-title {
  margin: 0 0 10px;
  font-family: var(--fc-font-semibold);
  font-weight: 600;
  font-size: 16px;
  text-align: center;
  color: var(--fc-text);
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-chart svg {
  display: block;
  width: 100%;
  height: auto;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  justify-content: center;
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.4;
  color: #000;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-chart-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-chart-legend-swatch {
  width: 14px;
  height: 14px;
  border-radius: 2px;
  flex-shrink: 0;
}

.fc-calc[data-calculator="score2-diabetes"] .fc-calc__notes-body p,
.fc-calc[data-calculator="score2-diabetes"] .fc-calc__notes-body li {
  text-align: left;
}

@media (max-width: 479px) {
  .fc-calc[data-calculator="score2-diabetes"] .fc-calc__s2dm-grid {
    grid-template-columns: 1fr;
  }
}
/* /S2DM-EXTRA */
`;

const body = `
  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">SCORE2-Diabetes</h2>
        <p class="fc-calc__hint">10-летний риск ССЗ при сахарном диабете 2 типа (40–69 лет, регион очень высокого риска)</p>
      </header>

      <div class="fc-calc__tabs" role="tablist" aria-label="Вариант SCORE2">
        <a
          class="fc-calc__tab"
          role="tab"
          aria-selected="false"
          data-score2-nav="score2"
          href="/calculators/score2/"
        >SCORE2 / SCORE2-OP</a>
        <a
          class="fc-calc__tab fc-calc__tab--active"
          role="tab"
          aria-selected="true"
          data-score2-nav="score2-diabetes"
          href="/calculators/score2-diabetes/"
        >SCORE2-Diabetes</a>
      </div>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-s2dm-form" novalidate>
          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">Основные показатели</h3>
              <div class="fc-calc__s2dm-grid">
                <div class="fc-calc__field fc-calc__s2dm-full">
                  <label>Пол</label>
                  <div class="fc-calc__segmented" data-sex-group role="group" aria-label="Пол">
                    <button type="button" class="fc-calc__segment fc-calc__segment--active" data-sex="male">Мужской</button>
                    <button type="button" class="fc-calc__segment" data-sex="female">Женский</button>
                  </div>
                </div>

                <div class="fc-calc__field">
                  <label for="fc-calc-s2dm-age">Возраст, лет</label>
                  <input type="number" id="fc-calc-s2dm-age" name="age" inputmode="numeric" min="40" max="69" step="1" placeholder="напр. 55" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-age-error" role="alert"></span>
                </div>

                <div class="fc-calc__field">
                  <label for="fc-calc-s2dm-sbp">САД, мм рт.ст.</label>
                  <input type="number" id="fc-calc-s2dm-sbp" name="sbp" inputmode="numeric" min="90" max="200" step="1" placeholder="напр. 130" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-sbp-error" role="alert"></span>
                </div>

                <div class="fc-calc__field">
                  <label for="fc-calc-s2dm-tc">Общий холестерин, ммоль/л</label>
                  <input type="number" id="fc-calc-s2dm-tc" name="totalChol" inputmode="decimal" min="0" step="any" placeholder="напр. 5,5" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-tc-error" role="alert"></span>
                </div>

                <div class="fc-calc__field">
                  <label for="fc-calc-s2dm-hdl">ХС ЛПВП, ммоль/л</label>
                  <input type="number" id="fc-calc-s2dm-hdl" name="hdl" inputmode="decimal" min="0" step="any" placeholder="напр. 1,3" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-hdl-error" role="alert"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">Сахарный диабет 2 типа</h3>
              <div class="fc-calc__s2dm-grid">
                <div class="fc-calc__field">
                  <label for="fc-calc-s2dm-dm-age">Возраст диагностики СД, лет</label>
                  <input type="number" id="fc-calc-s2dm-dm-age" name="diabetesAge" inputmode="numeric" min="1" max="69" step="1" placeholder="напр. 50" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-dm-age-error" role="alert"></span>
                </div>

                <div class="fc-calc__field">
                  <label for="fc-calc-s2dm-hba1c">HbA1c, ммоль/моль</label>
                  <input type="number" id="fc-calc-s2dm-hba1c" name="hba1c" inputmode="decimal" min="20" max="200" step="any" placeholder="напр. 50" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-hba1c-error" role="alert"></span>
                </div>

                <div class="fc-calc__field fc-calc__s2dm-full">
                  <label for="fc-calc-s2dm-egfr">СКФ (eGFR), мл/мин/1,73 м²</label>
                  <input type="number" id="fc-calc-s2dm-egfr" name="egfr" inputmode="decimal" min="5" max="200" step="any" placeholder="напр. 90" required />
                  <span class="fc-calc__error" id="fc-calc-s2dm-egfr-error" role="alert"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">Факторы риска</h3>
              <div class="fc-calc__field">
                <label>Курение</label>
                <div class="fc-calc__segmented" data-smoke-group role="group" aria-label="Курение">
                  <button type="button" class="fc-calc__segment fc-calc__segment--active" data-smoke="no">Нет</button>
                  <button type="button" class="fc-calc__segment" data-smoke="yes">Да</button>
                </div>
              </div>
              <div class="fc-calc__field" style="margin-top:14px">
                <label>Регион риска</label>
                <p class="fc-calc__s2dm-region">Очень высокий (фиксирован для РБ / Восточной Европы)</p>
              </div>
              <span class="fc-calc__error" id="fc-calc-s2dm-form-error" role="alert"></span>
            </div>
          </div>
        </form>
      </div>

      <div class="fc-calc__actions">
        <button type="submit" id="fc-calc-s2dm-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-s2dm-form" disabled>Рассчитать</button>
      </div>

      <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-s2dm-result" aria-live="polite">
        <p class="fc-calc__result-label">10-летний риск сердечно-сосудистых заболеваний</p>
        <p class="fc-calc__result-number" id="fc-calc-s2dm-result-number">—</p>
        <p class="fc-calc__s2dm-result-category" id="fc-calc-s2dm-result-category"></p>
        <div class="fc-calc__s2dm-chart" id="fc-calc-s2dm-chart" hidden></div>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p><strong>SCORE2-Diabetes</strong> — оценка 10-летнего риска фатальных и нефатальных сердечно-сосудистых событий у взрослых 40–69 лет с сахарным диабетом 2 типа без установленного атеросклеротического ССЗ и без тяжёлого поражения органов-мишеней.</p>
        <p>К признакам SCORE2 добавляются HbA1c, возраст диагностики СД и СКФ. В этом калькуляторе используется калибровка для региона <strong>очень высокого риска</strong>.</p>
        <p><strong>Категории риска (ESC 2023):</strong> &lt;5% — низкий; 5–&lt;10% — умеренный; 10–&lt;20% — высокий; ≥20% — очень высокий.</p>
        <p>Не применять при СД 1 типа, известном АССЗ, возрасте ≥70 лет (используйте SCORE2-OP) и при возрасте 40–69 без диабета (используйте SCORE2).</p>
        <p><strong>Источники:</strong></p>
        <ol>
          <li>SCORE2-Diabetes Working Group and the ESC Cardiovascular Risk Collaboration. SCORE2-Diabetes: 10-year cardiovascular risk estimation in type 2 diabetes in Europe. Eur Heart J. 2023 Jul 21;44(28):2544-2556. doi: 10.1093/eurheartj/ehad260. PMID: 37247330; PMCID: PMC10361012.</li>
          <li>Marx N, Federici M, Schütt K, Müller-Wieland D, Ajjan RA, Antunes MJ, Christodorescu RM, Crawford C, Di Angelantonio E, Eliasson B, Espinola-Klein C, Fauchier L, Halle M, Herrington WG, Kautzky-Willer A, Lambrinou E, Lesiak M, Lettino M, McGuire DK, Mullens W, Rocca B, Sattar N; ESC Scientific Document Group. 2023 ESC Guidelines for the management of cardiovascular disease in patients with diabetes. Eur Heart J. 2023 Oct 14;44(39):4043-4140. doi: 10.1093/eurheartj/ehad192. Erratum in: Eur Heart J. 2023 Dec 21;44(48):5060. doi: 10.1093/eurheartj/ehad774. Erratum in: Eur Heart J. 2024 Feb 16;45(7):518. doi: 10.1093/eurheartj/ehad857. PMID: 37622663.</li>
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
      var root = document.querySelector('.fc-calc[data-calculator="score2-diabetes"]');
      if (!root) return;

      var form = root.querySelector('#fc-calc-s2dm-form');
      var btn = root.querySelector('#fc-calc-s2dm-btn');
      var resultWrap = root.querySelector('#fc-calc-s2dm-result');
      var resultNumber = root.querySelector('#fc-calc-s2dm-result-number');
      var resultCategory = root.querySelector('#fc-calc-s2dm-result-category');
      var resultChart = root.querySelector('#fc-calc-s2dm-chart');
      var formError = root.querySelector('#fc-calc-s2dm-form-error');

      var CHART_AGES = ${JSON.stringify(CHART_AGES)};
      var DISTRIBUTION = ${JSON.stringify(DISTRIBUTION)};
      var BAND_COLORS = ${JSON.stringify(BAND_COLORS)};
      var BAND_LABELS = ${JSON.stringify(BAND_LABELS)};
      var BAND_RESULT_CLASSES = BAND_COLORS.map(function (_, i) {
        return 'fc-calc__result-wrap--band-' + i;
      });

      var sex = 'male';
      var smoker = 'no';

      function score2Href(slug) {
        var host = location.hostname;
        if (host === 'localhost' || host === '127.0.0.1') {
          return '/calculators/' + slug + '/';
        }
        return 'https://farmconsilium.com/calculator/' + slug;
      }

      root.querySelectorAll('[data-score2-nav]').forEach(function (el) {
        el.setAttribute('href', score2Href(el.getAttribute('data-score2-nav')));
      });

      function parsePositive(value) {
        var s = String(value == null ? '' : value).trim().replace(',', '.');
        if (!s || !/^\\d+(\\.\\d+)?$/.test(s)) return null;
        var n = Number(s);
        return Number.isFinite(n) && n > 0 ? n : null;
      }

      function parseIntNonNeg(value) {
        var s = String(value == null ? '' : value).trim().replace(',', '.');
        if (!s || !/^\\d+(\\.\\d+)?$/.test(s)) return null;
        var n = Number(s);
        if (!Number.isFinite(n) || n < 0) return null;
        return Math.trunc(n);
      }

      function setError(id, msg) {
        var el = root.querySelector('#' + id);
        if (el) el.textContent = msg || '';
      }

      function clearErrors() {
        ['age', 'sbp', 'tc', 'hdl', 'dm-age', 'hba1c', 'egfr'].forEach(function (k) {
          setError('fc-calc-s2dm-' + k + '-error', '');
        });
        if (formError) formError.textContent = '';
      }

      function clearResult() {
        resultWrap.classList.add('fc-calc__result-wrap--hidden');
        resultWrap.classList.remove.apply(resultWrap.classList, BAND_RESULT_CLASSES);
        resultNumber.textContent = '—';
        resultCategory.textContent = '';
        if (resultChart) {
          resultChart.hidden = true;
          resultChart.innerHTML = '';
        }
      }

      function snapChartAge(age) {
        if (age <= 42) return 40;
        if (age >= 68) return 70;
        return Math.round((age - 40) / 5) * 5 + 40;
      }

      function riskToChartX(sx, age, riskPercent) {
        var chartAge = snapChartAge(age);
        var widths = DISTRIBUTION[sx][String(chartAge)] || DISTRIBUTION[sx][chartAge];
        if (!widths) return 50;
        var bands = [
          { min: 25, max: 100, w: widths[0] },
          { min: 20, max: 25, w: widths[1] },
          { min: 15, max: 20, w: widths[2] },
          { min: 10, max: 15, w: widths[3] },
          { min: 5, max: 10, w: widths[4] },
          { min: 0, max: 5, w: widths[5] }
        ];
        var x = 0;
        for (var i = 0; i < bands.length; i++) {
          var b = bands[i];
          if (!b.w) continue;
          if (riskPercent >= b.min) {
            var span = b.max - b.min;
            var frac = span > 0 ? Math.min((riskPercent - b.min) / span, 1) : 0.5;
            return x + frac * b.w;
          }
          x += b.w;
        }
        return Math.min(x, 99);
      }

      function renderRiskChart(sx, age, riskPercent) {
        if (!resultChart) return;
        var chartAge = snapChartAge(age);
        var markerX = riskToChartX(sx, age, riskPercent);
        var sexLabel = sx === 'male' ? 'Мужчины' : 'Женщины';
        var w = 360;
        var h = 310;
        var padL = 28;
        var padR = 12;
        var padT = 48;
        var padB = 34;
        var plotX = padL + 22;
        var plotW = w - padL - padR - 22;
        var plotBottom = h - padB;
        var rowH = (plotBottom - padT) / CHART_AGES.length;
        var mx = plotX + (markerX / 100) * plotW;
        var html = '';

        html +=
          '<text x="' +
          w / 2 +
          '" y="16" text-anchor="middle" font-size="14" font-weight="600" fill="#10384f">Регион очень высокого риска</text>';
        html +=
          '<text x="' +
          w / 2 +
          '" y="34" text-anchor="middle" font-size="13" font-weight="600" fill="#10384f">' +
          sexLabel +
          '</text>';

        // 1) подписи оси Percent
        for (var t = 0; t <= 100; t += 10) {
          var tx = plotX + (t / 100) * plotW;
          html +=
            '<text x="' +
            tx +
            '" y="' +
            (h - 16) +
            '" text-anchor="middle" font-size="10" fill="#666">' +
            t +
            '</text>';
        }

        // 2) полосы
        var markerBarY = null;
        var markerBarH = null;
        for (var ai = 0; ai < CHART_AGES.length; ai++) {
          var a = CHART_AGES[ai];
          var barY = padT + ai * rowH + rowH * 0.22;
          var barH = rowH * 0.56;
          html +=
            '<text x="' +
            padL +
            '" y="' +
            (padT + ai * rowH + rowH * 0.55) +
            '" font-size="11" fill="#10384f">' +
            a +
            '</text>';
          var widths = DISTRIBUTION[sx][String(a)] || DISTRIBUTION[sx][a];
          var xOff = 0;
          for (var bi = 0; bi < widths.length; bi++) {
            if (!widths[bi]) continue;
            var segW = (widths[bi] / 100) * plotW;
            html +=
              '<rect x="' +
              (plotX + xOff) +
              '" y="' +
              barY +
              '" width="' +
              segW +
              '" height="' +
              barH +
              '" fill="' +
              BAND_COLORS[bi] +
              '" />';
            xOff += segW;
          }
          if (a === chartAge) {
            markerBarY = barY;
            markerBarH = barH;
          }
        }

        // 3) белые разделители по цифрам снизу (0, 10, 20…), поверх полос
        for (var g = 0; g <= 100; g += 10) {
          var gx = plotX + (g / 100) * plotW;
          html +=
            '<line x1="' +
            gx +
            '" y1="' +
            padT +
            '" x2="' +
            gx +
            '" y2="' +
            plotBottom +
            '" stroke="#fff" stroke-width="2" />';
        }

        // 4) человечек в промежутке НАД своей возрастной полосой; линия вниз на полосу
        if (markerBarY !== null) {
          var prevBarBottom = markerBarY - rowH + markerBarH;
          if (prevBarBottom < padT) prevBarBottom = padT;
          var gapMid = (prevBarBottom + markerBarY) / 2;
          // исходный размер: голова cy=-5, ноги до y=13 → центр ≈ 2
          var stickY = gapMid - 2;
          html +=
            '<line x1="' +
            mx +
            '" y1="' +
            gapMid +
            '" x2="' +
            mx +
            '" y2="' +
            (markerBarY + markerBarH) +
            '" stroke="#00a8e8" stroke-width="2" stroke-dasharray="3 2" />';
          html +=
            '<g transform="translate(' +
            mx +
            ',' +
            stickY +
            ')" aria-hidden="true">' +
            '<circle cx="0" cy="-5" r="4" fill="#00a8e8" />' +
            '<path d="M0,-1 L0,7 M-5,2 L5,2 M0,7 L-4,13 M0,7 L4,13" stroke="#00a8e8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />' +
            '</g>';
          html +=
            '<text x="' +
            Math.min(mx + 12, plotX + plotW - 4) +
            '" y="' +
            gapMid +
            '" dominant-baseline="middle" font-size="11" font-weight="600" fill="#00a8e8">' +
            riskPercent.toFixed(1).replace('.', ',') +
            '%</text>';
        }

        html +=
          '<text x="' +
          (padL + (w - padL - padR) / 2) +
          '" y="' +
          (h - 2) +
          '" text-anchor="middle" font-size="11" fill="#666">Percent</text>';

        var legend = '<div class="fc-calc__s2dm-chart-legend">';
        for (var li = 0; li < BAND_LABELS.length; li++) {
          legend +=
            '<span class="fc-calc__s2dm-chart-legend-item">' +
            '<span class="fc-calc__s2dm-chart-legend-swatch" style="background:' +
            BAND_COLORS[li] +
            '"></span>' +
            BAND_LABELS[li] +
            '</span>';
        }
        legend += '</div>';

        resultChart.innerHTML =
          '<svg viewBox="0 0 ' +
          w +
          ' ' +
          h +
          '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Распределение риска SCORE2-Diabetes, ' +
          sexLabel +
          '">' +
          html +
          '</svg>' +
          legend;
        resultChart.hidden = false;
      }

      function linearPredictor(sx, age, smk, sbp, tc, hdl, dmAge, hba1c, egfr) {
        var cage = (age - 60) / 5;
        var csbp = (sbp - 120) / 20;
        var ctc = tc - 6;
        var chdl = (hdl - 1.3) / 0.5;
        var cdmAge = (dmAge - 50) / 5;
        var chba = (hba1c - 31) / 9.34;
        var ceg = (Math.log(egfr) - 4.5) / 0.15;
        if (sx === 'male') {
          return (
            0.5368 * cage +
            0.4774 * smk +
            0.1322 * csbp +
            0.6457 +
            0.1102 * ctc +
            -0.1087 * chdl +
            -0.0672 * cage * smk +
            -0.0268 * cage * csbp +
            -0.0983 * cage +
            -0.0181 * cage * ctc +
            0.0095 * cage * chdl +
            -0.0998 * cdmAge +
            0.0955 * chba +
            -0.0591 * ceg +
            0.0058 * ceg * ceg +
            -0.0134 * chba * cage +
            0.0115 * ceg * cage
          );
        }
        return (
          0.6624 * cage +
          0.6139 * smk +
          0.1421 * csbp +
          0.8096 +
          0.1127 * ctc +
          -0.1568 * chdl +
          -0.1122 * cage * smk +
          -0.0167 * cage * csbp +
          -0.1272 * cage +
          -0.02 * cage * ctc +
          0.0186 * cage * chdl +
          -0.118 * cdmAge +
          0.1173 * chba +
          -0.064 * ceg +
          0.0062 * ceg * ceg +
          -0.0196 * chba * cage +
          0.0169 * ceg * cage
        );
      }

      function calibrate(unc, s1, s2) {
        var u = Math.min(Math.max(unc, 1e-15), 1 - 1e-15);
        return 1 - Math.exp(-Math.exp(s1 + s2 * Math.log(-Math.log(1 - u))));
      }

      function riskBandIndex(risk) {
        if (risk >= 25) return 0;
        if (risk >= 20) return 1;
        if (risk >= 15) return 2;
        if (risk >= 10) return 3;
        if (risk >= 5) return 4;
        return 5;
      }

      function classify(risk) {
        if (risk < 5) return { label: 'низкий риск' };
        if (risk < 10) return { label: 'умеренный риск' };
        if (risk < 20) return { label: 'высокий риск' };
        return { label: 'очень высокий риск' };
      }

      function readInput() {
        return {
          age: parseIntNonNeg(root.querySelector('#fc-calc-s2dm-age').value),
          sbp: parsePositive(root.querySelector('#fc-calc-s2dm-sbp').value),
          totalChol: parsePositive(root.querySelector('#fc-calc-s2dm-tc').value),
          hdl: parsePositive(root.querySelector('#fc-calc-s2dm-hdl').value),
          diabetesAge: parseIntNonNeg(root.querySelector('#fc-calc-s2dm-dm-age').value),
          hba1c: parsePositive(root.querySelector('#fc-calc-s2dm-hba1c').value),
          egfr: parsePositive(root.querySelector('#fc-calc-s2dm-egfr').value),
          sex: sex,
          smoker: smoker === 'yes' ? 1 : 0
        };
      }

      function validate() {
        clearErrors();
        var ok = true;
        var age = parseIntNonNeg(root.querySelector('#fc-calc-s2dm-age').value);
        var sbp = parsePositive(root.querySelector('#fc-calc-s2dm-sbp').value);
        var tc = parsePositive(root.querySelector('#fc-calc-s2dm-tc').value);
        var hdl = parsePositive(root.querySelector('#fc-calc-s2dm-hdl').value);
        var dmAge = parseIntNonNeg(root.querySelector('#fc-calc-s2dm-dm-age').value);
        var hba1c = parsePositive(root.querySelector('#fc-calc-s2dm-hba1c').value);
        var egfr = parsePositive(root.querySelector('#fc-calc-s2dm-egfr').value);

        if (age === null) { setError('fc-calc-s2dm-age-error', 'Укажите возраст'); ok = false; }
        else if (age < 40 || age > 69) { setError('fc-calc-s2dm-age-error', '40–69 лет'); ok = false; }

        if (sbp === null) { setError('fc-calc-s2dm-sbp-error', 'Укажите САД'); ok = false; }
        else if (sbp < 90 || sbp > 200) { setError('fc-calc-s2dm-sbp-error', '90–200 мм рт.ст.'); ok = false; }

        if (tc === null) { setError('fc-calc-s2dm-tc-error', 'Укажите ОХС'); ok = false; }
        if (hdl === null) { setError('fc-calc-s2dm-hdl-error', 'Укажите ЛПВП'); ok = false; }
        if (tc !== null && hdl !== null && hdl >= tc) {
          setError('fc-calc-s2dm-hdl-error', 'ЛПВП < ОХС');
          ok = false;
        }

        if (dmAge === null) { setError('fc-calc-s2dm-dm-age-error', 'Укажите возраст диагностики'); ok = false; }
        else if (age !== null && dmAge > age) {
          setError('fc-calc-s2dm-dm-age-error', 'Не больше возраста пациента');
          ok = false;
        }

        if (hba1c === null) { setError('fc-calc-s2dm-hba1c-error', 'Укажите HbA1c'); ok = false; }
        if (egfr === null) { setError('fc-calc-s2dm-egfr-error', 'Укажите СКФ'); ok = false; }

        return ok;
      }

      function fieldsFilled() {
        var ids = [
          'fc-calc-s2dm-age',
          'fc-calc-s2dm-sbp',
          'fc-calc-s2dm-tc',
          'fc-calc-s2dm-hdl',
          'fc-calc-s2dm-dm-age',
          'fc-calc-s2dm-hba1c',
          'fc-calc-s2dm-egfr'
        ];
        return ids.every(function (id) {
          return String(root.querySelector('#' + id).value || '').trim() !== '';
        });
      }

      function updateBtn() {
        var ready = fieldsFilled();
        btn.disabled = !ready;
        btn.classList.toggle('fc-calc__btn--inactive', !ready);
      }

      function calculate() {
        if (!validate()) {
          clearResult();
          return;
        }
        var inp = readInput();
        var scales = sex === 'male'
          ? { scale1: 0.5836, scale2: 0.8294, s0: 0.9605 }
          : { scale1: 0.9412, scale2: 0.8329, s0: 0.9776 };
        var lp = linearPredictor(
          sex,
          inp.age,
          inp.smoker,
          inp.sbp,
          inp.totalChol,
          inp.hdl,
          inp.diabetesAge,
          inp.hba1c,
          inp.egfr
        );
        var unc = 1 - Math.pow(scales.s0, Math.exp(lp));
        var cal = calibrate(unc, scales.scale1, scales.scale2);
        var risk = Math.round(cal * 1000) / 10;
        var cat = classify(risk);
        var band = riskBandIndex(risk);

        resultNumber.textContent = String(risk).replace('.', ',') + '%';
        resultCategory.textContent = cat.label.charAt(0).toUpperCase() + cat.label.slice(1);
        resultWrap.classList.remove('fc-calc__result-wrap--hidden');
        resultWrap.classList.remove.apply(resultWrap.classList, BAND_RESULT_CLASSES);
        resultWrap.classList.add('fc-calc__result-wrap--band-' + band);
        renderRiskChart(sex, inp.age, risk);
      }

      root.querySelectorAll('[data-sex]').forEach(function (b) {
        b.addEventListener('click', function () {
          sex = b.getAttribute('data-sex');
          root.querySelectorAll('[data-sex]').forEach(function (x) {
            x.classList.toggle('fc-calc__segment--active', x === b);
          });
          clearResult();
        });
      });

      root.querySelectorAll('[data-smoke]').forEach(function (b) {
        b.addEventListener('click', function () {
          smoker = b.getAttribute('data-smoke');
          root.querySelectorAll('[data-smoke]').forEach(function (x) {
            x.classList.toggle('fc-calc__segment--active', x === b);
          });
          clearResult();
        });
      });

      form.addEventListener('input', function () {
        clearResult();
        updateBtn();
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        calculate();
      });

      updateBtn();
    })();
  </script>
`;

const out = `<!-- Публикация: весь файл → админка «HTML-код (виджет, калькулятор)». Стили сайта в блоке style. -->
<div class="fc-calc" data-calculator="score2-diabetes">
  <style>
/* FC-CALC-STYLES — from shared/fc-calc.css; sync: node scripts/sync-calculator-styles.mjs score2-diabetes */
${sharedCss.trim()}
${extraCss}
  </style>
${body}
</div>
`;

writeFileSync(join(dir, 'index.html'), out, 'utf8');
console.log('Wrote', join(dir, 'index.html'), Buffer.byteLength(out), 'bytes');
