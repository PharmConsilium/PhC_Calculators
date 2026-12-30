(function () {
  var root = document.querySelector('.fc-calc[data-calculator="bicarbonate-astrup"]');
  if (!root) return;

  var ECF = 0.3;
  var MMOL_4 = 0.476;
  var MMOL_42 = 0.4998;
  var MMOL_84 = 0.9996;
  var MAX_DAILY_4 = 315;
  var RATE_DROPS = 60;

  var form = root.querySelector('#fc-calc-bicarbonate-astrup-form');
  var calcBtn = root.querySelector('#fc-calc-bicarbonate-astrup-btn');
  var weightInput = root.querySelector('#fc-calc-bicarbonate-astrup-weight');
  var beInput = root.querySelector('#fc-calc-bicarbonate-astrup-be');
  var weightError = root.querySelector('#fc-calc-bicarbonate-astrup-weight-error');
  var beError = root.querySelector('#fc-calc-bicarbonate-astrup-be-error');
  var formError = root.querySelector('#fc-calc-bicarbonate-astrup-form-error');
  var resultWrap = root.querySelector('#fc-calc-bicarbonate-astrup-result');
  var resultSummary = root.querySelector('#fc-calc-bicarbonate-astrup-result-summary');

  function roundHalfUp(value, decimals) {
    var factor = Math.pow(10, decimals);
    return Math.round(value * factor + Number.EPSILON) / factor;
  }

  function parsePositive(value) {
    var s = String(value || '').trim().replace(',', '.');
    if (!s || !/^\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function parseBe(value) {
    var s = String(value || '').trim().replace(',', '.').replace('−', '-');
    if (!s || !/^-?\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  function formatNum(n) {
    return String(n).replace('.', ',');
  }

  function hideResult() {
    resultWrap.classList.add('fc-calc__result-wrap--hidden');
    if (resultSummary) resultSummary.innerHTML = '';
  }

  function isReady() {
    return parsePositive(weightInput.value) != null && parseBe(beInput.value) != null;
  }

  function updateButton() {
    var ok = isReady();
    calcBtn.disabled = !ok;
    calcBtn.classList.toggle('fc-calc__btn--inactive', !ok);
  }

  function calculate() {
    var weight = parsePositive(weightInput.value);
    var be = parseBe(beInput.value);
    if (weight == null || be == null) {
      throw new Error('Заполните все поля');
    }

    var decimals = 1;

    var beAbs = Math.abs(be);
    var mmol = roundHalfUp(beAbs * weight * ECF, decimals);
    var volume4 = roundHalfUp(mmol / MMOL_4, decimals);
    var volume42 = roundHalfUp(mmol / MMOL_42, decimals);
    var volume84 = roundHalfUp(mmol / MMOL_84, decimals);
    var needsCorrection = be < 0 && mmol > 0;

    var statusMessage;
    if (be >= 0) {
      statusMessage =
        be === 0
          ? 'Дефицит оснований не указан (BE = 0) — коррекция гидрокарбонатом не рассчитывается.'
          : 'BE не отрицательный — метаболический ацидоз по дефициту оснований не предполагается, коррекция не рассчитывается.';
    } else {
      statusMessage = 'Рассчитано ориентировочное количество NaHCO₃ по формуле Мелленгаарда–Аструпа.';
    }

    return {
      mmol: mmol,
      volume4: volume4,
      volume42: volume42,
      volume84: volume84,
      needsCorrection: needsCorrection,
      statusMessage: statusMessage,
    };
  }

  function renderResult(out) {
    if (!resultSummary) return;

    if (!out.needsCorrection) {
      resultSummary.innerHTML =
        '<p class="fc-calc__ba-result-line">' +
        out.statusMessage +
        '</p>' +
        '<p class="fc-calc__ba-result-line">Максимальная доза для взрослых ≈ <strong>' +
        formatNum(MAX_DAILY_4) +
        ' мл</strong> 4%-го раствора в сутки. Скорость введения: <strong>' +
        formatNum(RATE_DROPS) +
        ' кап/мин</strong>.</p>';
      return;
    }

    resultSummary.innerHTML =
      '<p class="fc-calc__ba-result-main">' +
      formatNum(out.mmol) +
      ' ммоль NaHCO₃</p>' +
      '<p class="fc-calc__ba-result-sub">4% NaHCO₃ — <strong>' +
      formatNum(out.volume4) +
      ' мл</strong></p>' +
      '<p class="fc-calc__ba-result-sub">4,2% NaHCO₃ — <strong>' +
      formatNum(out.volume42) +
      ' мл</strong></p>' +
      '<p class="fc-calc__ba-result-sub">8,4% NaHCO₃ — <strong>' +
      formatNum(out.volume84) +
      ' мл</strong></p>' +
      '<p class="fc-calc__ba-result-line">Максимальная доза для взрослых ≈ <strong>' +
      formatNum(MAX_DAILY_4) +
      ' мл</strong> 4%-го раствора в сутки. Скорость введения: <strong>' +
      formatNum(RATE_DROPS) +
      ' кап/мин</strong>.</p>';
  }

  form.addEventListener('change', function () {
    hideResult();
    updateButton();
  });

  form.addEventListener('input', function () {
    hideResult();
    updateButton();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    weightError.textContent = '';
    beError.textContent = '';
    formError.textContent = '';
    hideResult();

    if (!isReady()) {
      if (parsePositive(weightInput.value) == null) {
        weightError.textContent = 'Укажите массу тела, кг';
      }
      if (parseBe(beInput.value) == null) {
        beError.textContent = 'Укажите дефицит оснований (BE), ммоль/л';
      }
      return;
    }

    try {
      var out = calculate();
      renderResult(out);
      resultWrap.classList.remove('fc-calc__result-wrap--hidden');
    } catch (err) {
      formError.textContent = err.message || 'Ошибка расчёта';
    }
  });

  updateButton();
})();
