(function () {
  var root = document.querySelector('.fc-calc[data-calculator="phototherapy-neonatal"]');
  if (!root) return;

  var form = root.querySelector('#fc-calc-phototherapy-neonatal-form');
  var calcBtn = root.querySelector('#fc-calc-phototherapy-neonatal-btn');
  var weightInput = root.querySelector('#fc-calc-phototherapy-neonatal-weight');
  var biliInput = root.querySelector('#fc-calc-phototherapy-neonatal-bili');
  var weightError = root.querySelector('#fc-calc-phototherapy-neonatal-weight-error');
  var biliError = root.querySelector('#fc-calc-phototherapy-neonatal-bili-error');
  var resultWrap = root.querySelector('#fc-calc-phototherapy-neonatal-result');
  var resultTitle = root.querySelector('#fc-calc-phototherapy-neonatal-result-title');
  var resultNumber = root.querySelector('#fc-calc-phototherapy-neonatal-result-number');
  var resultDesc = root.querySelector('#fc-calc-phototherapy-neonatal-result-desc');
  var resultMeta = root.querySelector('#fc-calc-phototherapy-neonatal-result-meta');

  var BANDS = [
    { id: 'lt1500', label: '< 1500 г', weightMin: 0, weightMax: 1499, photoMin: 85, photoMax: 140, opcMin: 220, opcMax: 275 },
    { id: '1500-1999', label: '1500 – 1999 г', weightMin: 1500, weightMax: 1999, photoMin: 140, photoMax: 200, opcMin: 275, opcMax: 300 },
    { id: '2000-2500', label: '2000 – 2500 г', weightMin: 2000, weightMax: 2500, photoMin: 190, photoMax: 240, opcMin: 300, opcMax: 340 },
    { id: 'gt2500', label: '> 2500 г', weightMin: 2501, weightMax: null, photoMin: 255, photoMax: 295, opcMin: 340, opcMax: 375 }
  ];

  var TONES = ['none', 'photo-risk', 'photo', 'opc-risk', 'opc'];

  function parsePositive(value, max) {
    var s = String(value || '').trim().replace(',', '.');
    if (!s) return null;
    if (!/^\d+(\.\d+)?$/.test(s)) return { error: true };
    var n = Number(s);
    if (!Number.isFinite(n) || n <= 0) return { error: true };
    if (max != null && n > max) return { error: true, message: 'Укажите значение до ' + max };
    return n;
  }

  function findBand(weightG) {
    for (var i = 0; i < BANDS.length; i++) {
      var b = BANDS[i];
      if (weightG < b.weightMin) continue;
      if (b.weightMax == null || weightG <= b.weightMax) return b;
    }
    return null;
  }

  function interpret(bili, band) {
    if (bili < band.photoMin) {
      return {
        category: 'none',
        title: 'Фототерапия не показана',
        interpretation:
          'Уровень билирубина ниже порога фототерапии для массы ' +
          band.label +
          ' (< ' +
          band.photoMin +
          ' мкмоль/л).'
      };
    }
    if (bili < band.photoMax) {
      return {
        category: 'photo-risk',
        title: 'Рассмотреть фототерапию',
        interpretation:
          'Билирубин в зоне фототерапии (' +
          band.photoMin +
          '–' +
          band.photoMax +
          ' мкмоль/л). Нижняя граница диапазона — при наличии факторов риска.'
      };
    }
    if (bili < band.opcMin) {
      return {
        category: 'photo',
        title: 'Фототерапия показана',
        interpretation:
          'Билирубин ≥ ' +
          band.photoMax +
          ' мкмоль/л при массе ' +
          band.label +
          '. Показана фототерапия; порог ОПК — ' +
          band.opcMin +
          '–' +
          band.opcMax +
          ' мкмоль/л.'
      };
    }
    if (bili < band.opcMax) {
      return {
        category: 'opc-risk',
        title: 'Рассмотреть ОПК',
        interpretation:
          'Билирубин в зоне обменного переливания крови (' +
          band.opcMin +
          '–' +
          band.opcMax +
          ' мкмоль/л). Нижняя граница — при факторах риска; продолжайте интенсивную фототерапию.'
      };
    }
    return {
      category: 'opc',
      title: 'ОПК показан',
      interpretation:
        'Билирубин ≥ ' +
        band.opcMax +
        ' мкмоль/л при массе ' +
        band.label +
        '. Показано обменное переливание крови (ОПК).'
    };
  }

  function formatNum(n) {
    return String(n).replace('.', ',');
  }

  function hideResult() {
    resultWrap.classList.add('fc-calc__result-wrap--hidden');
  }

  function setTone(category) {
    TONES.forEach(function (tone) {
      resultTitle.classList.toggle('fc-calc__photo-result-title--' + tone, category === tone);
      resultNumber.classList.toggle('fc-calc__photo-result-number--' + tone, category === tone);
    });
  }

  function updateButton() {
    var w = parsePositive(weightInput.value, 6000);
    var b = parsePositive(biliInput.value, 1000);
    var ok = typeof w === 'number' && typeof b === 'number';
    calcBtn.disabled = !ok;
    calcBtn.classList.toggle('fc-calc__btn--inactive', !ok);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    weightError.textContent = '';
    biliError.textContent = '';
    hideResult();

    var weight = parsePositive(weightInput.value, 6000);
    if (weight === null || weight.error) {
      weightError.textContent =
        weight && weight.message ? weight.message : 'Укажите массу тела при рождении больше 0';
      return;
    }

    var bili = parsePositive(biliInput.value, 1000);
    if (bili === null || bili.error) {
      biliError.textContent =
        bili && bili.message ? bili.message : 'Укажите уровень билирубина больше 0';
      return;
    }

    var band = findBand(weight);
    if (!band) {
      weightError.textContent = 'Не удалось определить группу по массе тела';
      return;
    }

    var out = interpret(bili, band);
    setTone(out.category);
    resultTitle.textContent = out.title;
    resultNumber.textContent = formatNum(bili) + ' мкмоль/л';
    resultDesc.textContent = out.interpretation;
    resultMeta.textContent =
      'Масса ' +
      formatNum(weight) +
      ' г → группа ' +
      band.label +
      '. Фототерапия: ' +
      band.photoMin +
      '–' +
      band.photoMax +
      ' мкмоль/л; ОПК: ' +
      band.opcMin +
      '–' +
      band.opcMax +
      ' мкмоль/л.';
    resultWrap.classList.remove('fc-calc__result-wrap--hidden');
  });

  function onInput() {
    hideResult();
    updateButton();
  }

  weightInput.addEventListener('input', onInput);
  biliInput.addEventListener('input', onInput);

  [weightInput, biliInput].forEach(function (el) {
    el.addEventListener(
      'wheel',
      function (e) {
        if (document.activeElement === el) e.preventDefault();
      },
      { passive: false }
    );
  });

  updateButton();
})();
