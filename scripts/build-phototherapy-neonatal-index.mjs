#!/usr/bin/env node
/**
 * Run: node scripts/build-phototherapy-neonatal-index.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = 'phototherapy-neonatal';
const dir = join(root, 'calculators', slug);
const title = 'Фототерапия в неонатологии';

const [css, extra, widget] = await Promise.all([
  readFile(join(root, 'shared', 'fc-calc.css'), 'utf8'),
  readFile(join(dir, 'extra.css'), 'utf8'),
  readFile(join(dir, 'widget.js'), 'utf8'),
]);

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: ${title}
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
        <h2 class="fc-calc__title">${title}</h2>
        <p class="fc-calc__hint">Показания к фототерапии и обменному переливанию крови (ОПК) по массе тела при рождении и уровню общего билирубина.</p>
      </header>

      <div class="fc-calc__body">
        <form class="fc-calc__form" id="fc-calc-${slug}-form" novalidate>
          <div class="fc-calc__photo-grid">
            <div class="fc-calc__field">
              <label for="fc-calc-${slug}-weight">Масса тела при рождении (г)</label>
              <input
                type="number"
                id="fc-calc-${slug}-weight"
                name="weightG"
                inputmode="decimal"
                min="0"
                step="any"
                placeholder="например, 2800"
              />
              <span class="fc-calc__error" id="fc-calc-${slug}-weight-error" role="alert"></span>
            </div>
            <div class="fc-calc__field">
              <label for="fc-calc-${slug}-bili">Общий билирубин (мкмоль/л)</label>
              <input
                type="number"
                id="fc-calc-${slug}-bili"
                name="bilirubinUmol"
                inputmode="decimal"
                min="0"
                step="any"
                placeholder="например, 260"
              />
              <span class="fc-calc__error" id="fc-calc-${slug}-bili-error" role="alert"></span>
            </div>
          </div>
        </form>
      </div>

      <div class="fc-calc__actions">
        <button type="submit" id="fc-calc-${slug}-btn" class="fc-calc__btn fc-calc__btn--inactive" form="fc-calc-${slug}-form" disabled>Рассчитать</button>
      </div>

      <div class="fc-calc__result-wrap fc-calc__result-wrap--hidden" id="fc-calc-${slug}-result" aria-live="polite">
        <p class="fc-calc__photo-result-title" id="fc-calc-${slug}-result-title"></p>
        <p class="fc-calc__result-number" id="fc-calc-${slug}-result-number">—</p>
        <p class="fc-calc__result-desc" id="fc-calc-${slug}-result-desc"></p>
        <p class="fc-calc__photo-result-meta" id="fc-calc-${slug}-result-meta"></p>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p>Калькулятор сопоставляет общий билирубин с пороговыми значениями для фототерапии и обменного переливания крови (ОПК) в зависимости от массы тела при рождении.</p>
        <p>В диапазонах нижняя граница обычно применяется при факторах риска (гемолиз, недоношенность, сепсис и др.), верхняя — как более жёсткий порог показаний.</p>

        <div class="fc-calc__table-wrap">
          <table class="fc-calc__table">
            <thead>
              <tr>
                <th>Масса тела при рождении, г</th>
                <th>Билирубин для фототерапии, мкмоль/л</th>
                <th>Билирубин для ОПК, мкмоль/л</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>&lt; 1500</td><td>85 – 140</td><td>220 – 275</td></tr>
              <tr><td>1500 – 1999</td><td>140 – 200</td><td>275 – 300</td></tr>
              <tr><td>2000 – 2500</td><td>190 – 240</td><td>300 – 340</td></tr>
              <tr><td>&gt; 2500</td><td>255 – 295</td><td>340 – 375</td></tr>
            </tbody>
          </table>
        </div>

        <p><strong>Ориентировочные нормы общего билирубина у новорождённых</strong></p>
        <ul>
          <li><strong>0–24 часа:</strong> до 85 мкмоль/л (прямой — до 17 мкмоль/л)</li>
          <li><strong>2–3 дня:</strong> пик физиологической желтухи — до 205 мкмоль/л у доношенных</li>
          <li><strong>4–5 дней:</strong> до 205 мкмоль/л</li>
          <li><strong>6–7 дней:</strong> до 170 мкмоль/л</li>
          <li><strong>8–14 дней:</strong> до 85 мкмоль/л</li>
          <li><strong>Старше 14–30 дней:</strong> снижение до значений взрослого — примерно 9–21 мкмоль/л; прямой билирубин в норме не более 20–25% от общего</li>
        </ul>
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

await writeFile(join(dir, 'index.html'), html, 'utf8');
console.log(`Built calculators/${slug}/index.html`);
