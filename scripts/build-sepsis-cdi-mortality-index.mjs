#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = 'sepsis-cdi-mortality';
const id = (name) => `fc-calc-${slug}-${name}`;

const [css, extra, widget] = await Promise.all([
  readFile(join(root, 'shared', 'fc-calc.css'), 'utf8'),
  readFile(join(root, 'calculators', slug, 'extra.css'), 'utf8'),
  readFile(join(root, 'calculators', slug, 'widget.js'), 'utf8'),
]);

const sofaCalcPanel = `
              <div class="fc-calc__scdi-sofa-mode-panel" id="${id('sofa-calc')}" hidden>
                <p class="fc-calc__scdi-sofa-live" id="${id('sofa-live')}">SOFA: заполните все компоненты</p>
                <div class="fc-calc__sofa-fields">
                  <div class="fc-calc__field">
                    <label for="${id('pao2')}">PaO₂</label>
                    <div class="fc-calc__field-row fc-calc__sofa-input-row">
                      <input type="number" id="${id('pao2')}" name="pao2" inputmode="decimal" min="20" max="700" step="any" />
                      <select class="fc-calc__sofa-unit" name="pao2Unit" aria-label="Единицы PaO₂">
                        <option value="mmhg" selected>мм рт. ст.</option>
                        <option value="kpa">кПа</option>
                      </select>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <label for="${id('fio2')}">FiO₂</label>
                    <div class="fc-calc__field-row fc-calc__sofa-input-row">
                      <input type="number" id="${id('fio2')}" name="fio2" inputmode="decimal" min="21" max="100" step="any" />
                      <select class="fc-calc__sofa-unit" name="fio2Unit" aria-label="Единицы FiO₂">
                        <option value="percent" selected>% O₂</option>
                      </select>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <span class="fc-calc__field-label">Вспомогательная ИВЛ</span>
                    <div class="fc-calc__sofa-segment" role="radiogroup" aria-label="ИВЛ">
                      <label class="fc-calc__sofa-segment-option">
                        <input type="radio" name="scdi-ventilation" value="1" />
                        <span>Да</span>
                      </label>
                      <label class="fc-calc__sofa-segment-option">
                        <input type="radio" name="scdi-ventilation" value="0" checked />
                        <span>Нет</span>
                      </label>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <label for="${id('platelets')}">Тромбоциты</label>
                    <div class="fc-calc__field-row fc-calc__sofa-input-row">
                      <input type="number" id="${id('platelets')}" name="platelets" inputmode="decimal" min="1" max="2000" step="any" />
                      <span class="fc-calc__sofa-unit fc-calc__sofa-unit--fixed">×10³/мкл</span>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <label for="${id('bilirubin')}">Общий билирубин</label>
                    <div class="fc-calc__field-row fc-calc__sofa-input-row">
                      <input type="number" id="${id('bilirubin')}" name="bilirubin" inputmode="decimal" min="0.1" max="100" step="any" />
                      <select class="fc-calc__sofa-unit" name="bilirubinUnit" aria-label="Единицы билирубина">
                        <option value="mgdl" selected>мг/дл</option>
                        <option value="umol">мкмоль/л</option>
                      </select>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <span class="fc-calc__field-label">Артериальное давление / вазопрессоры</span>
                    <div class="fc-calc__sofa-radio-group" role="radiogroup" aria-label="Сердечно-сосудистая система">
                      <label class="fc-calc__sofa-radio-option">
                        <input type="radio" name="scdi-cardiovascular" value="0" checked />
                        <span class="fc-calc__sofa-radio-text">Гипотензия отсутствует (0)</span>
                      </label>
                      <label class="fc-calc__sofa-radio-option">
                        <input type="radio" name="scdi-cardiovascular" value="1" />
                        <span class="fc-calc__sofa-radio-text">Среднее АД &lt; 70 мм рт. ст. (1)</span>
                      </label>
                      <label class="fc-calc__sofa-radio-option">
                        <input type="radio" name="scdi-cardiovascular" value="2" />
                        <span class="fc-calc__sofa-radio-text">Дофамин ≤ 5 мкг/кг/мин или любая доза добутамина (2)</span>
                      </label>
                      <label class="fc-calc__sofa-radio-option">
                        <input type="radio" name="scdi-cardiovascular" value="3" />
                        <span class="fc-calc__sofa-radio-text">Дофамин &gt; 5 / адреналин или норадреналин ≤ 0,1 мкг/кг/мин (3)</span>
                      </label>
                      <label class="fc-calc__sofa-radio-option">
                        <input type="radio" name="scdi-cardiovascular" value="4" />
                        <span class="fc-calc__sofa-radio-text">Дофамин &gt; 15 / адреналин или норадреналин &gt; 0,1 мкг/кг/мин (4)</span>
                      </label>
                    </div>
                  </div>
                  <div class="fc-calc__sofa-gcs-block">
                    <div class="fc-calc__sofa-gcs-head">
                      <span class="fc-calc__field-label">Шкала комы Глазго (GCS)</span>
                      <p class="fc-calc__sofa-gcs-total" id="${id('gcs-total')}" aria-live="polite">— баллов</p>
                    </div>
                    <div class="fc-calc__gcs-groups">
                      <fieldset class="fc-calc__gcs-group">
                        <legend class="fc-calc__gcs-legend">Открытие глаз</legend>
                        <div class="fc-calc__gcs-options" role="radiogroup">
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-eye" value="4" /><span class="fc-calc__gcs-option-text">Спонтанное</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-eye" value="3" /><span class="fc-calc__gcs-option-text">По устной команде</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-eye" value="2" /><span class="fc-calc__gcs-option-text">От боли</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-eye" value="1" /><span class="fc-calc__gcs-option-text">Нет</span></label>
                        </div>
                      </fieldset>
                      <fieldset class="fc-calc__gcs-group">
                        <legend class="fc-calc__gcs-legend">Лучшая двигательная реакция</legend>
                        <div class="fc-calc__gcs-options" role="radiogroup">
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-motor" value="6" /><span class="fc-calc__gcs-option-text">Выполняет устные команды</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-motor" value="5" /><span class="fc-calc__gcs-option-text">Локализует болезненные раздражители</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-motor" value="4" /><span class="fc-calc__gcs-option-text">Отмена сгибания от болезненных раздражителей</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-motor" value="3" /><span class="fc-calc__gcs-option-text">Декортикационная реакция</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-motor" value="2" /><span class="fc-calc__gcs-option-text">Децеребрационная реакция</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-motor" value="1" /><span class="fc-calc__gcs-option-text">Нет</span></label>
                        </div>
                      </fieldset>
                      <fieldset class="fc-calc__gcs-group">
                        <legend class="fc-calc__gcs-legend">Лучшая вербальная реакция</legend>
                        <div class="fc-calc__gcs-options" role="radiogroup">
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-verbal" value="5" /><span class="fc-calc__gcs-option-text">Ориентированный разговор</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-verbal" value="4" /><span class="fc-calc__gcs-option-text">Дезориентированный разговор</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-verbal" value="3" /><span class="fc-calc__gcs-option-text">Неуместные слова</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-verbal" value="2" /><span class="fc-calc__gcs-option-text">Непонятные звуки</span></label>
                          <label class="fc-calc__gcs-option"><input type="radio" name="scdi-verbal" value="1" /><span class="fc-calc__gcs-option-text">Нет</span></label>
                        </div>
                      </fieldset>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <label for="${id('creatinine')}">Креатинин</label>
                    <div class="fc-calc__field-row fc-calc__sofa-input-row">
                      <input type="number" id="${id('creatinine')}" name="creatinine" inputmode="decimal" min="0.1" max="30" step="any" />
                      <select class="fc-calc__sofa-unit" name="creatinineUnit" aria-label="Единицы креатинина">
                        <option value="mgdl" selected>мг/дл</option>
                        <option value="umol">мкмоль/л</option>
                      </select>
                    </div>
                  </div>
                  <div class="fc-calc__field">
                    <label for="${id('urine')}">Суточный диурез</label>
                    <div class="fc-calc__field-row fc-calc__sofa-input-row">
                      <input type="number" id="${id('urine')}" name="urine" inputmode="decimal" min="0" max="10000" step="any" />
                      <span class="fc-calc__sofa-unit fc-calc__sofa-unit--fixed">мл/сут</span>
                    </div>
                  </div>
                  <p class="fc-calc__hint" style="margin:0;text-align:left;font-size:13px">Укажите креатинин и/или суточный диурез — для почечного компонента берётся худшее значение.</p>
                  <span class="fc-calc__error" id="${id('sofa-calc-error')}" role="alert"></span>
                </div>
              </div>`;

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: Метод прогнозирования летального исхода у пациентов с сепсисом и инфекцией, вызванной Clostridioides difficile
-->
<div class="fc-calc" data-calculator="${slug}">
  <style>
${css.trim()}
${extra.trim()}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <div class="fc-calc__body">
        <form class="fc-calc__form" id="${id('form')}" novalidate>
          <div class="fc-calc__panel-section">
            <div class="fc-calc__panel">
              <div class="fc-calc__field">
                <label for="${id('sofa')}">SOFA, баллов</label>
                <div class="fc-calc__scdi-sofa-modes" role="tablist" aria-label="Способ ввода SOFA">
                  <button type="button" class="fc-calc__scdi-sofa-mode is-active" data-sofa-mode="points" role="tab" aria-selected="true">Указать баллы</button>
                  <button type="button" class="fc-calc__scdi-sofa-mode" data-sofa-mode="calc" role="tab" aria-selected="false">Рассчитать SOFA</button>
                </div>
                <div class="fc-calc__scdi-sofa-mode-panel" id="${id('sofa-points')}">
                  <input type="number" id="${id('sofa')}" name="sofa" inputmode="numeric" min="0" max="24" step="1" />
                  <span class="fc-calc__error" id="${id('sofa-error')}" role="alert"></span>
                </div>
${sofaCalcPanel}
              </div>

              <div class="fc-calc__field">
                <label>Жидкий стул за 24 часа</label>
                <div class="fc-calc__sofa-segment" role="radiogroup" aria-label="Жидкий стул за 24 часа">
                  <label class="fc-calc__sofa-segment-option">
                    <input type="radio" name="stool" value="lt6" />
                    <span>Меньше 6 раз</span>
                  </label>
                  <label class="fc-calc__sofa-segment-option">
                    <input type="radio" name="stool" value="ge6" />
                    <span>6 и более раз</span>
                  </label>
                </div>
                <span class="fc-calc__error" id="${id('stool-error')}" role="alert"></span>
              </div>
              <div class="fc-calc__field">
                <label>Концентрация интерлейкина-6 (IL-6) в сыворотке, пг/мл</label>
                <div class="fc-calc__sofa-segment" role="radiogroup" aria-label="Концентрация IL-6">
                  <label class="fc-calc__sofa-segment-option">
                    <input type="radio" name="il6" value="lt43" />
                    <span>Меньше 43,03 пг/мл</span>
                  </label>
                  <label class="fc-calc__sofa-segment-option">
                    <input type="radio" name="il6" value="ge43" />
                    <span>43,03 пг/мл и более</span>
                  </label>
                </div>
                <span class="fc-calc__error" id="${id('il6-error')}" role="alert"></span>
              </div>
            </div>
          </div>

        </form>
      </div>

      <div class="fc-calc__actions">
        <button type="submit" class="fc-calc__btn" form="${id('form')}">Рассчитать</button>
      </div>

      <div class="fc-calc__result-wrap" aria-live="polite">
        <div class="fc-calc__result fc-calc__result--empty" id="${id('result')}">
          <p class="fc-calc__result-placeholder">Заполните поля и нажмите «Рассчитать»</p>
          <p class="fc-calc__result-label">Расчетная вероятность летального исхода</p>
          <p class="fc-calc__result-number" id="${id('result-number')}">—</p>
          <p class="fc-calc__scdi-meta" id="${id('result-meta')}"></p>
          <p class="fc-calc__scdi-binaries" id="${id('binaries')}" hidden></p>
          <p class="fc-calc__result-desc" id="${id('result-desc')}"></p>
        </div>
      </div>

      <div class="fc-calc__panel-section fc-calc__scdi-tcda-panel" id="${id('tcda-panel')}" hidden>
        <div class="fc-calc__panel">
          <div class="fc-calc__field">
            <label>Концентрация токсина A Clostridioides difficile (TcdA) в сыворотке, пг/мл</label>
            <div class="fc-calc__sofa-segment" role="radiogroup" aria-label="Концентрация TcdA">
              <label class="fc-calc__sofa-segment-option">
                <input type="radio" name="tcda" value="lt764" />
                <span>Меньше 764,18 пг/мл</span>
              </label>
              <label class="fc-calc__sofa-segment-option">
                <input type="radio" name="tcda" value="ge764" />
                <span>764,18 пг/мл и более</span>
              </label>
            </div>
            <span class="fc-calc__error" id="${id('tcda-error')}" role="alert"></span>
          </div>
          <p class="fc-calc__result-desc" id="${id('tcda-desc')}" hidden></p>
        </div>
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <p><strong>Учреждения-разработчики:</strong> учреждение образования «Гродненский государственный медицинский университет», учреждение здравоохранения «Гродненская университетская клиника»</p>
        <p><strong>Авторы:</strong> Лемеш А.В., д.м.н., профессор Якубцевич Р.Э.</p>
        <p><strong>Описание технологии использования метода</strong></p>
        <p>Метод применяют у пациентов с установленным диагнозом сепсиса при появлении клинических признаков ИКД. Для подтверждения ИКД проводят лабораторное исследование кала в соответствии с действующими клиническими протоколами Министерства здравоохранения Республики Беларусь.</p>
        <p>В первые сутки появления клинических проявлений ИКД у пациентов с сепсисом оценивают выраженность органной дисфункции по шкале SOFA, регистрируют количество эпизодов жидкого стула за 24 часа и определяют концентрацию интерлейкина-6 (IL-6) в сыворотке крови. При заборе крови для определения IL-6 дополнительно получают образец сыворотки крови для возможного последующего исследования концентрации токсина A Clostridioides difficile (TcdA). Лабораторные исследования проводят в соответствии с инструкциями к применяемым тест-системам.</p>
        <p>Измерение оптической плотности и расчет концентрации выполняют в соответствии с инструкцией производителя используемого набора реагентов.</p>
        <p>По полученным значениям SOFA, частоты жидкого стула и IL-6 рассчитывают степень индивидуальной вероятности летального исхода. Каждому показателю присваивают бинарное значение:</p>
        <ul>
          <li>A = 1 при SOFA ≥ 4 баллов; A = 0 при SOFA &lt; 4 баллов.</li>
          <li>B = 1 при частоте жидкого стула ≥ 6 раз за 24 часа; B = 0 при частоте жидкого стула &lt; 6 раз за 24 часа.</li>
          <li>C = 1 при IL-6 ≥ 43,03 пг/мл; C = 0 при IL-6 &lt; 43,03 пг/мл.</li>
        </ul>
        <p>Полученные значения A, B и C подставляют в уравнение бинарной логистической регрессии:</p>
        <p>Z = −2,8003 + 0,3453 × A + 1,8543 × B + 2,5889 × C</p>
        <p>Индивидуальную расчетную вероятность летального исхода (P) определяют по формуле:</p>
        <p>P = e<sup>Z</sup> / (1 + e<sup>Z</sup>)</p>
        <p>где e — основание натурального логарифма, равное 2,72; Z — значение, полученное по уравнению регрессии. Значение P представляют в долях единицы.</p>
        <p>При P &lt; 0,354 пациента относят к группе более низкой расчетной вероятности летального исхода. Управленческое решение: наблюдение и лечение продолжают в соответствии с клиническим состоянием пациента и действующими клиническими протоколами.</p>
        <p>При P ≥ 0,354 пациента относят к группе повышенной расчетной вероятности летального исхода.</p>
        <p>Для уточнения прогноза проводят дополнительное количественное определение TcdA в сыворотке крови.</p>
        <p>При TcdA &lt; 764,18 пг/мл пациента относят к группе повышенной расчетной вероятности летального исхода. Проводят усиленное динамическое наблюдение с повторной оценкой SOFA и контролем эффективности проводимой терапии.</p>
        <p>При TcdA ≥ 764,18 пг/мл выявляют дополнительный неблагоприятный прогностический признак. Проводят внеплановую оценку тяжести состояния, исключают осложненное течение ИКД, оценивают эффективность антибактериальной терапии, необходимость ее коррекции и проведения дополнительных диагностических и лечебных мероприятий.</p>
        <p>При использовании другой аналитической системы для определения IL-6 или TcdA пороговые значения, приведенные в настоящей инструкции, могут применяться после подтверждения сопоставимости результатов.</p>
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
