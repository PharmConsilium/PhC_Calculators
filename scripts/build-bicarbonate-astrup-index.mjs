#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = 'bicarbonate-astrup';
const [css, extra] = await Promise.all([
  readFile(join(root, 'shared', 'fc-calc.css'), 'utf8'),
  readFile(join(root, 'calculators', slug, 'extra.css'), 'utf8'),
]);

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: Расчет количества гидрокарбоната для коррекции метаболического ацидоза
-->
<div class="fc-calc" data-calculator="${slug}">
  <style>
${css.trim()}
${extra.trim()}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">Расчет количества гидрокарбоната для коррекции метаболического ацидоза</h2>
        <p class="fc-calc__hint">По формуле Мелленгаарда–Аструпа (Mellengaard–Astrup): количество NaHCO₃ и объёмы 4%, 4,2% и 8,4% растворов</p>
      </header>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-${slug}-form" novalidate>
          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <h3 class="fc-calc__panel-heading">Ввод данных</h3>

              <div class="fc-calc__field">
                <label for="fc-calc-${slug}-weight">Масса тела</label>
                <div class="fc-calc__ba-field-row">
                  <input type="number" id="fc-calc-${slug}-weight" name="weight" inputmode="decimal" min="0" step="any" placeholder="кг" required />
                  <span class="fc-calc__ba-unit">кг</span>
                </div>
                <span class="fc-calc__error" id="fc-calc-${slug}-weight-error" role="alert"></span>
              </div>

              <div class="fc-calc__field">
                <label for="fc-calc-${slug}-be">Дефицит оснований (BE)</label>
                <div class="fc-calc__ba-field-row">
                  <input type="number" id="fc-calc-${slug}-be" name="be" inputmode="decimal" step="any" placeholder="например −2" required />
                  <span class="fc-calc__ba-unit">ммоль/л</span>
                </div>
                <span class="fc-calc__error" id="fc-calc-${slug}-be-error" role="alert"></span>
              </div>
            </div>
          </div>

          <span class="fc-calc__error" id="fc-calc-${slug}-form-error" role="alert"></span>
        </form>
      </div>

      <div class="fc-calc__actions">
        <button type="submit" id="fc-calc-${slug}-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-${slug}-form" disabled>Рассчитать</button>
      </div>

      <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-${slug}-result" aria-live="polite">
        <div class="fc-calc__ba-result">
          <p class="fc-calc__ba-result-title">Результат</p>
          <div class="fc-calc__ba-result-summary" id="fc-calc-${slug}-result-summary"></div>
        </div>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p>Расчёт необходимого количества гидрокарбоната для коррекции метаболического ацидоза по формуле Мелленгаарда–Аструпа (Mellengaard–Astrup).</p>
        <div class="fc-calc__formula fc-calc__ba-formula-note">
          <p class="fc-calc__formula-eq">Количество NaHCO₃, ммоль = <strong>|BE| × масса тела (кг) × 0,3</strong></p>
          <ul class="fc-calc__formula-legend">
            <li><strong>BE</strong> — дефицит оснований, ммоль/л (обычно отрицательный; в формуле берётся модуль)</li>
            <li><strong>0,3</strong> — коэффициент объёма внеклеточной жидкости</li>
          </ul>
        </div>
        <p><strong>Дополнительные сведения</strong></p>
        <ul>
          <li>1 мл 4%-го NaHCO₃ содержит 0,476 (~0,5) ммоль.</li>
          <li>1 мл 4,2%-го NaHCO₃ содержит 0,4998 (~0,5) ммоль.</li>
          <li>1 мл 8,4%-го NaHCO₃ содержит 0,9996 (~1) ммоль.</li>
        </ul>
        <p>Раствор гидрокарбоната натрия позволяет быстро корригировать ацидоз, но катионы натрия, содержащиеся в растворе, ещё больше повышают осмолярность внеклеточной жидкости, усугубляя тем самым клеточную дегидратацию. Также в щелочной среде нарушается процесс диссоциации хлорида кальция и внезапная гипокальциемия может привести к угнетению сократительной способности миокарда. Введение данного буферного раствора должно быть осторожным и сочетаться с введением солей кальция (глюконат кальция) и усиленным контролем за гемодинамикой.</p>
        <p>Высшая доза гидрокарбоната натрия для взрослых приблизительно равна <strong>315 мл</strong> 4%-го раствора в сутки.</p>
        <p>Рекомендуемая скорость введения: <strong>60 кап/мин</strong>.</p>
        <p><strong>Источники:</strong></p>
        <ol>
          <li>Adeva-Andany MM, Fernández-Fernández C, Mouriño-Bayolo D, Castro-Quintela E, Domínguez-Montero A. Sodium bicarbonate therapy in patients with metabolic acidosis. ScientificWorldJournal. 2014;2014:627673. doi: 10.1155/2014/627673. Epub 2014 Oct 21. PMID: 25405229; PMCID: PMC4227445.</li>
          <li>Forsythe SM, Schmidt GA. Sodium bicarbonate for the treatment of lactic acidosis. Chest. 2000 Jan;117(1):260-7. doi: 10.1378/chest.117.1.260. PMID: 10631227.</li>
          <li>Baer DM. Acid-base disorders. The clinical use of the Astrup method of determining pH, pCO2 and base excess. Calif Med. 1964 Dec;101(6):439-44. PMID: 14232162; PMCID: PMC1515859.</li>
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
${(await readFile(join(root, 'calculators', slug, 'widget.js'), 'utf8')).trim()}
  </script>
</div>
`;

await writeFile(join(root, 'calculators', slug, 'index.html'), html, 'utf8');
console.log(`Built calculators/${slug}/index.html`);
