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
  var gcsTotalEl = root.querySelector('#fc-calc-sepsis-cdi-mortality-gcs-total');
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

  function getUnit(name) {
    var el = form.querySelector('[name="' + name + 'Unit"]');
    return el ? el.value : '';
  }

  function getGcs() {
    var eye = form.querySelector('input[name="scdi-eye"]:checked');
    var motor = form.querySelector('input[name="scdi-motor"]:checked');
    var verbal = form.querySelector('input[name="scdi-verbal"]:checked');
    if (!eye || !motor || !verbal) return null;
    return Number(eye.value) + Number(motor.value) + Number(verbal.value);
  }

  function updateGcsLive() {
    var gcs = getGcs();
    if (gcsTotalEl) gcsTotalEl.textContent = gcs == null ? '— баллов' : gcs + ' баллов';
  }

  function pao2ToMmHg(v, unit) {
    return unit === 'kpa' ? v * 7.50062 : v;
  }
  function fio2ToFraction(v, unit) {
    return unit === 'percent' ? v / 100 : v;
  }
  function bilirubinToMgDl(v, unit) {
    return unit === 'umol' ? v / 17.1 : v;
  }
  function creatinineToMgDl(v, unit) {
    return unit === 'umol' ? v / 88.4 : v;
  }
  function scoreRespiration(ratio, ventilator) {
    if (ratio > 400) return 0;
    if (ratio > 300) return 1;
    if (ratio > 200) return 2;
    if (!ventilator) return 2;
    if (ratio > 100) return 3;
    return 4;
  }
  function scoreCoagulation(platelets) {
    if (platelets >= 150) return 0;
    if (platelets >= 100) return 1;
    if (platelets >= 50) return 2;
    if (platelets >= 20) return 3;
    return 4;
  }
  function scoreLiver(bili) {
    if (bili < 1.2) return 0;
    if (bili < 2.0) return 1;
    if (bili < 6.0) return 2;
    if (bili < 12.0) return 3;
    return 4;
  }
  function scoreCns(gcs) {
    if (gcs >= 15) return 0;
    if (gcs >= 13) return 1;
    if (gcs >= 10) return 2;
    if (gcs >= 6) return 3;
    return 4;
  }
  function scoreRenalFromCreatinine(cr) {
    if (cr < 1.2) return 0;
    if (cr < 2.0) return 1;
    if (cr < 3.5) return 2;
    if (cr < 5.0) return 3;
    return 4;
  }
  function scoreRenalFromUop(uop) {
    if (uop >= 500) return 0;
    if (uop >= 200) return 3;
    return 4;
  }

  function computeSofaTotal() {
    var pao2 = parseNumber(root.querySelector('#fc-calc-sepsis-cdi-mortality-pao2').value);
    var fio2 = parseNumber(root.querySelector('#fc-calc-sepsis-cdi-mortality-fio2').value);
    var platelets = parseNumber(root.querySelector('#fc-calc-sepsis-cdi-mortality-platelets').value);
    var bilirubin = parseNumber(root.querySelector('#fc-calc-sepsis-cdi-mortality-bilirubin').value);
    var gcs = getGcs();
    var crInput = root.querySelector('#fc-calc-sepsis-cdi-mortality-creatinine');
    var uopInput = root.querySelector('#fc-calc-sepsis-cdi-mortality-urine');
    var hasCr = crInput && String(crInput.value).trim() !== '';
    var hasUop = uopInput && String(uopInput.value).trim() !== '';
    var creatinine = hasCr ? parseNumber(crInput.value) : null;
    var urineOutput = hasUop ? parseNumber(uopInput.value) : null;
    var ventEl = form.querySelector('input[name="scdi-ventilation"]:checked');
    var cvEl = form.querySelector('input[name="scdi-cardiovascular"]:checked');

    if (
      pao2 == null ||
      fio2 == null ||
      platelets == null ||
      bilirubin == null ||
      gcs == null ||
      !cvEl ||
      (!hasCr && !hasUop)
    ) {
      return { status: 'INVALID' };
    }

    var ratio = pao2ToMmHg(pao2, getUnit('pao2')) / fio2ToFraction(fio2, getUnit('fio2'));
    var vent = ventEl ? ventEl.value === '1' : false;
    var biliMg = bilirubinToMgDl(bilirubin, getUnit('bilirubin'));
    var crMg = hasCr ? creatinineToMgDl(creatinine, getUnit('creatinine')) : null;
    var renal = 0;
    if (hasCr && hasUop) {
      renal = Math.max(scoreRenalFromCreatinine(crMg), scoreRenalFromUop(urineOutput));
    } else if (hasCr) {
      renal = scoreRenalFromCreatinine(crMg);
    } else {
      renal = scoreRenalFromUop(urineOutput);
    }

    var total =
      scoreRespiration(ratio, vent) +
      scoreCoagulation(platelets) +
      scoreLiver(biliMg) +
      Number(cvEl.value) +
      scoreCns(gcs) +
      renal;

    return { status: 'OK', total: total, gcs: gcs };
  }

  function updateSofaLive() {
    if (sofaMode !== 'calc' || !sofaLiveEl) return;
    var out = computeSofaTotal();
    sofaLiveEl.textContent =
      out.status === 'OK' ? 'SOFA сейчас: ' + out.total + ' баллов' : 'SOFA: заполните все компоненты';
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
    updateGcsLive();
    updateSofaLive();
  }

  function calculate(input) {
    var sofaValue = null;
    var err = {};

    if (sofaMode === 'calc') {
      var sofaOut = computeSofaTotal();
      if (sofaOut.status !== 'OK') {
        err.sofaCalc = 'Заполните все компоненты шкалы SOFA (креатинин и/или диурез обязательны)';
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
      ? 'Группа повышенной расчетной вероятности летального исхода (P ≥ 0,354). Для уточнения прогноза укажите концентрацию TcdA в сыворотке крови.'
      : 'Группа более низкой расчетной вероятности летального исхода (P < 0,354). Наблюдение и лечение продолжают в соответствии с клиническим состоянием пациента и действующими клиническими протоколами.';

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
        title: 'Группа повышенной расчетной вероятности летального исхода.',
        body: 'Усиленное динамическое наблюдение с повторной оценкой SOFA и контролем эффективности проводимой терапии.'
      };
    }
    if (value === 'ge764') {
      return {
        category: 'critical',
        title: 'Дополнительный неблагоприятный прогностический признак.',
        body: 'Проводят внеплановую оценку тяжести состояния, исключают осложненное течение ИКД, оценивают эффективность антибактериальной терапии, необходимость ее коррекции и проведения дополнительных диагностических и лечебных мероприятий.'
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
    tcdaDescEl.appendChild(document.createElement('br'));
    var body = document.createElement('span');
    body.className = 'fc-calc__scdi-tcda-body';
    body.textContent = info.body;
    tcdaDescEl.appendChild(body);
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
    if (metaEl) metaEl.textContent = '';
    if (binariesEl) {
      binariesEl.hidden = true;
      binariesEl.textContent = '';
    }
    resetTcdaUi();
  }

  function showResult(out) {
    lastPrimary = out;
    resultBox.classList.remove('fc-calc__result--empty');
    numberEl.textContent = String(out.pPercent).replace('.', ',') + ' %';
    numberEl.className = 'fc-calc__result-number fc-calc__result-number--' + out.category;
    descEl.textContent = out.interpretation;
    if (metaEl) {
      metaEl.textContent =
        'SOFA = ' +
        out.sofa +
        (out.sofaMode === 'calc' ? ' (расчёт по шкале)' : '') +
        '; P = ' +
        String(out.p).replace('.', ',') +
        '; Z = ' +
        String(out.z).replace('.', ',');
    }
    if (binariesEl) {
      binariesEl.hidden = false;
      binariesEl.textContent =
        'A (SOFA) = ' + out.a + '; B (стул) = ' + out.b + '; C (IL-6) = ' + out.c;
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
    updateGcsLive();
    updateSofaLive();
  });
  form.addEventListener('change', function () {
    clearErrors();
    clearResult();
    updateGcsLive();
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
