(function () {
  var root = document.querySelector('.fc-calc[data-calculator="sepsis-cdi-mortality"]');
  if (!root) return;

  var form = root.querySelector('#fc-calc-sepsis-cdi-mortality-form');
  var resultBox = root.querySelector('#fc-calc-sepsis-cdi-mortality-result');
  var numberEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-result-number');
  var descEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-result-desc');
  var metaEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-result-meta');
  var binariesEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-binaries');
  var tcdaPanel = root.querySelector('#fc-calc-sepsis-cdi-mortality-tcda-panel');
  var tcdaDescEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-tcda-desc');
  var pointsPanel = root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa-points');
  var calcPanel = root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa-calc');
  var sofaModeBtns = root.querySelectorAll('.fc-calc__scdi-sofa-mode');
  var sofaLiveEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa-live');
  var sofaMode = 'points';
  var lastPrimary = null;

  var fields = {
    sofa: root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa')
  };
  var errors = {
    sofa: root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa-error'),
    stool: root.querySelector('#fc-calc-sepsis-cdi-mortality-stool-error'),
    il6: root.querySelector('#fc-calc-sepsis-cdi-mortality-il6-error'),
    sofaCalc: root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa-calc-error')
  };

  var THRESHOLDS = { sofa: 4, stool: 6, il6: 43.03, pCutoff: 0.354, tcda: 764.18 };
  var COEF = { intercept: -2.8003, a: 0.3453, b: 1.8543, c: 2.5889 };
  var SOFA2_SYSTEMS = ['brain', 'respiration', 'cardiovascular', 'liver', 'kidney', 'hemostasis'];

  function clearErrors() {
    Object.keys(errors).forEach(function (k) {
      if (errors[k]) errors[k].textContent = '';
    });
  }

  function parseNumber(raw) {
    if (raw === undefined || raw === null || String(raw).trim() === '') return null;
    var n = Number(String(raw).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function parseRequired(raw, label) {
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      return { error: 'Укажите ' + label };
    }
    var n = parseNumber(raw);
    if (n == null) return { error: label + ': введите число' };
    return { value: n };
  }

  function getSofa2Points(systemId) {
    var select = root.querySelector('#fc-calc-sepsis-cdi-mortality-sofa2-' + systemId);
    if (!select || select.value === '') return null;
    var points = Number(select.value);
    return Number.isInteger(points) ? points : null;
  }

  function computeSofa2Total() {
    var total = 0;
    for (var i = 0; i < SOFA2_SYSTEMS.length; i++) {
      var points = getSofa2Points(SOFA2_SYSTEMS[i]);
      if (points == null) return { status: 'INVALID' };
      total += points;
    }
    return { status: 'OK', total: total };
  }

  function updateSofaLive() {
    if (sofaMode !== 'calc' || !sofaLiveEl) return;
    var out = computeSofa2Total();
    sofaLiveEl.textContent =
      out.status === 'OK'
        ? 'SOFA сейчас: ' + out.total + ' баллов'
        : 'SOFA: заполните все системы';
  }

  function setSofaMode(mode) {
    sofaMode = mode;
    for (var i = 0; i < sofaModeBtns.length; i++) {
      var on = sofaModeBtns[i].getAttribute('data-sofa-mode') === mode;
      sofaModeBtns[i].classList.toggle('is-active', on);
      sofaModeBtns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (pointsPanel) pointsPanel.hidden = mode !== 'points';
    if (calcPanel) calcPanel.hidden = mode !== 'calc';
    clearErrors();
    clearResult();
    updateSofaLive();
  }

  function calculate(input) {
    var sofaValue = null;
    var err = {};

    if (sofaMode === 'calc') {
      var sofaOut = computeSofa2Total();
      if (sofaOut.status !== 'OK') {
        err.sofaCalc = 'Заполните все компоненты шкалы SOFA';
      } else {
        sofaValue = sofaOut.total;
      }
    } else {
      var sofaParsed = parseRequired(input.sofa, 'SOFA');
      if (sofaParsed.error) err.sofa = sofaParsed.error;
      else if (sofaParsed.value < 0 || sofaParsed.value > 24) err.sofa = 'SOFA: допустимо 0–24';
      else sofaValue = sofaParsed.value;
    }

    var stoolValue = null;
    if (!input.stool) err.stool = 'Укажите частоту жидкого стула';
    else if (input.stool === 'lt6') stoolValue = 5;
    else if (input.stool === 'ge6') stoolValue = 6;
    else err.stool = 'Укажите частоту жидкого стула';

    var il6Value = null;
    if (!input.il6) err.il6 = 'Укажите концентрацию IL-6';
    else if (input.il6 === 'lt43') il6Value = 43.02;
    else if (input.il6 === 'ge43') il6Value = 43.03;
    else err.il6 = 'Укажите концентрацию IL-6';

    if (Object.keys(err).length) return { status: 'ERROR', errors: err };

    var a = sofaValue >= THRESHOLDS.sofa ? 1 : 0;
    var b = stoolValue >= THRESHOLDS.stool ? 1 : 0;
    var c = il6Value >= THRESHOLDS.il6 ? 1 : 0;
    var z = COEF.intercept + COEF.a * a + COEF.b * b + COEF.c * c;
    var ez = Math.exp(z);
    var p = ez / (1 + ez);
    var needTcda = p >= THRESHOLDS.pCutoff;
    var category = needTcda ? 'high' : 'low';
    var interpretation = needTcda
      ? 'P ≥ 0,354. Оценивают эффективность лечения сепсиса и ИКД, адекватность антибактериальной терапии, эффективность контроля источника инфекции и возможные причины прогрессирования органной дисфункции. По результатам определяют необходимость коррекции лечения. Для уточнения прогноза укажите концентрацию TcdA в сыворотке крови.'
      : 'P < 0,354. Продолжают лечение сепсиса и ИКД по действующим клиническим протоколам. Ко 2-му этапу метода не переходят.';

    return {
      status: 'OK',
      sofa: sofaValue,
      sofaMode: sofaMode,
      a: a,
      b: b,
      c: c,
      z: Math.round(z * 1e6) / 1e6,
      p: Math.round(p * 1e6) / 1e6,
      pPercent: Math.round(p * 1000) / 10,
      needTcda: needTcda,
      category: category,
      interpretation: interpretation
    };
  }

  function interpretTcdaChoice(value) {
    if (value === 'lt764') {
      return {
        category: 'high',
        title: 'Дополнительный неблагоприятный прогностический признак не выявлен.',
        body: 'Продолжают мероприятия, предусмотренные при P ≥ 0,354.'
      };
    }
    if (value === 'ge764') {
      return {
        category: 'critical',
        title: 'Дополнительный неблагоприятный прогностический признак.',
        body: 'В день получения результата дополнительно:',
        steps: [
          'Оценивают органную дисфункцию по SOFA в динамике (клинический протокол 1).',
          'Оценивают признаки осложнений ИКД (кишечная непроходимость, токсический мегаколон, перфорация); по показаниям привлекают врача-хирурга (клинический протокол 2).',
          'Внепланово оценивают эффективность этиотропной терапии ИКД и необходимость её коррекции (клинический протокол 2 и методические рекомендации).',
          'Повторно оценивают антибактериальную терапию сепсиса, выявляют препараты, способствующие развитию ИКД, и возможность оптимизации лечения (методические рекомендации).',
          'Определяют необходимость внеплановой консультации врача-инфекциониста и (или) врача-клинического фармаколога (инструкция).'
        ]
      };
    }
    return null;
  }

  function renderTcdaDesc(info) {
    if (!tcdaDescEl) return;
    tcdaDescEl.hidden = false;
    tcdaDescEl.className = 'fc-calc__result-desc';
    tcdaDescEl.textContent = '';
    var title = document.createElement('span');
    title.className = 'fc-calc__scdi-tcda-title fc-calc__result-number--' + info.category;
    title.textContent = info.title;
    tcdaDescEl.appendChild(title);
    if (info.body) {
      tcdaDescEl.appendChild(document.createElement('br'));
      var body = document.createElement('span');
      body.className = 'fc-calc__scdi-tcda-body';
      body.textContent = info.body;
      tcdaDescEl.appendChild(body);
    }
    if (info.steps && info.steps.length) {
      var list = document.createElement('ol');
      list.className = 'fc-calc__scdi-tcda-steps';
      for (var i = 0; i < info.steps.length; i++) {
        var item = document.createElement('li');
        item.textContent = info.steps[i];
        list.appendChild(item);
      }
      tcdaDescEl.appendChild(list);
    }
  }

  function resetTcdaUi() {
    if (!tcdaPanel) return;
    tcdaPanel.hidden = true;
    var radios = root.querySelectorAll('input[name="tcda"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = false;
    if (tcdaDescEl) {
      tcdaDescEl.hidden = true;
      tcdaDescEl.textContent = '';
      tcdaDescEl.className = 'fc-calc__result-desc';
    }
  }

  function applyTcdaChoice() {
    if (!lastPrimary || !lastPrimary.needTcda) return;
    var checked = root.querySelector('input[name="tcda"]:checked');
    var info = checked ? interpretTcdaChoice(checked.value) : null;
    if (!info) {
      if (tcdaDescEl) {
        tcdaDescEl.hidden = true;
        tcdaDescEl.textContent = '';
      }
      numberEl.className = 'fc-calc__result-number fc-calc__result-number--' + lastPrimary.category;
      descEl.textContent = lastPrimary.interpretation;
      return;
    }
    numberEl.className = 'fc-calc__result-number fc-calc__result-number--' + info.category;
    descEl.textContent = lastPrimary.interpretation;
    renderTcdaDesc(info);
  }

  function showErrors(map) {
    clearErrors();
    Object.keys(map || {}).forEach(function (k) {
      if (errors[k]) errors[k].textContent = map[k];
    });
  }

  function clearResult() {
    lastPrimary = null;
    resultBox.classList.add('fc-calc__result--empty');
    numberEl.textContent = '—';
    numberEl.className = 'fc-calc__result-number';
    descEl.textContent = '';
    if (metaEl) {
      metaEl.hidden = true;
      metaEl.textContent = '';
    }
    if (binariesEl) {
      binariesEl.hidden = true;
      binariesEl.textContent = '';
    }
    resetTcdaUi();
  }

  function showResult(out) {
    lastPrimary = out;
    resultBox.classList.remove('fc-calc__result--empty');
    numberEl.textContent = 'P = ' + String(out.p).replace('.', ',');
    numberEl.className = 'fc-calc__result-number fc-calc__result-number--' + out.category;
    descEl.textContent = out.interpretation;
    if (metaEl) {
      metaEl.hidden = true;
      metaEl.textContent = '';
    }
    if (binariesEl) {
      binariesEl.hidden = true;
      binariesEl.textContent = '';
    }
    if (out.sofaMode === 'calc' && fields.sofa) {
      fields.sofa.value = String(out.sofa);
    }
    if (tcdaPanel) {
      if (out.needTcda) {
        tcdaPanel.hidden = false;
        applyTcdaChoice();
      } else {
        resetTcdaUi();
      }
    }
  }

  function readInput() {
    var stoolChecked = form.querySelector('input[name="stool"]:checked');
    var il6Checked = form.querySelector('input[name="il6"]:checked');
    return {
      sofa: fields.sofa.value,
      stool: stoolChecked ? stoolChecked.value : '',
      il6: il6Checked ? il6Checked.value : ''
    };
  }

  for (var mi = 0; mi < sofaModeBtns.length; mi++) {
    sofaModeBtns[mi].addEventListener('click', function (e) {
      setSofaMode(e.currentTarget.getAttribute('data-sofa-mode'));
    });
  }

  form.addEventListener('input', function () {
    clearErrors();
    clearResult();
    updateSofaLive();
  });
  form.addEventListener('change', function () {
    clearErrors();
    clearResult();
    updateSofaLive();
  });

  if (tcdaPanel) {
    tcdaPanel.addEventListener('change', function (e) {
      if (!e.target || e.target.name !== 'tcda') return;
      applyTcdaChoice();
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var out = calculate(readInput());
    if (out.status === 'ERROR') {
      showErrors(out.errors);
      clearResult();
      return;
    }
    clearErrors();
    showResult(out);
  });

  setSofaMode('points');
  clearResult();
})();
