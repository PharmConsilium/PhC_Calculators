(function () {
      var root = document.querySelector('[data-mode-panel="glasgow-coma"]') || document.querySelector('.fc-calc[data-calculator="glasgow-coma"]');
      if (!root) return;

      var form = root.querySelector('#fc-calc-glasgow-coma-form');
      var calcBtn = root.querySelector('#fc-calc-glasgow-coma-btn');
      var criteriaIds = ['eye', 'motor', 'verbal'];

      function hideResult() {
        root.querySelector('#fc-calc-glasgow-coma-result').classList.add('fc-calc__result-wrap--hidden');
      }

      function getSelectedScores() {
        var scores = {};
        var complete = true;
        for (var i = 0; i < criteriaIds.length; i++) {
          var id = criteriaIds[i];
          var checked = form.querySelector('input[name="' + id + '"]:checked');
          if (!checked) {
            complete = false;
            continue;
          }
          scores[id] = Number(checked.value);
        }
        return { scores: scores, complete: complete };
      }

      function interpret(total) {
        if (total === 15) return { category: 'normal', text: 'Норма (15 баллов)' };
        if (total >= 13) return { category: 'mild', text: 'Лёгкое нарушение сознания (13–14 баллов)' };
        if (total >= 9) return { category: 'moderate', text: 'Умеренное нарушение сознания (9–12 баллов)' };
        return { category: 'severe', text: 'Тяжёлое нарушение сознания, кома (3–8 баллов)' };
      }

      function updateButton() {
        var ok = getSelectedScores().complete;
        calcBtn.disabled = !ok;
        calcBtn.classList.toggle('fc-calc__btn--inactive', !ok);
      }

      form.addEventListener('change', function () {
        hideResult();
        updateButton();
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var parsed = getSelectedScores();
        if (!parsed.complete) return;

        var total = parsed.scores.eye + parsed.scores.verbal + parsed.scores.motor;
        var info = interpret(total);
        var resultNumber = root.querySelector('#fc-calc-glasgow-coma-result-number');
        resultNumber.textContent = String(total);
        resultNumber.className = 'fc-calc__result-number fc-calc__result-number--' + info.category;

        root.querySelector('#fc-calc-glasgow-coma-result-desc').textContent = info.text;
        root.querySelector('#fc-calc-glasgow-coma-result').classList.remove('fc-calc__result-wrap--hidden');
      });

      updateButton();
    })();

(function () {
      var root = document.querySelector('[data-mode-panel="mayo-coma"]') || document.querySelector('.fc-calc[data-calculator="mayo-coma"]');
      if (!root) return;

      var form = root.querySelector('#fc-calc-mayo-coma-form');
      var calcBtn = root.querySelector('#fc-calc-mayo-coma-btn');
      var criteriaIds = ['eye', 'motor', 'brainstem', 'respiration'];

      function hideResult() {
        root.querySelector('#fc-calc-mayo-coma-result').classList.add('fc-calc__result-wrap--hidden');
      }

      function getSelectedScores() {
        var scores = {};
        var complete = true;
        for (var i = 0; i < criteriaIds.length; i++) {
          var id = criteriaIds[i];
          var checked = form.querySelector('input[name="' + id + '"]:checked');
          if (!checked) {
            complete = false;
            continue;
          }
          scores[id] = Number(checked.value);
        }
        return { scores: scores, complete: complete };
      }

      function interpret(total) {
        if (total === 16) return { category: 'clear', text: 'Ясное сознание' };
        if (total === 15) return { category: 'somnolence', text: 'Сомноленция' };
        if (total >= 13) return { category: 'stupor', text: 'Оглушение' };
        if (total >= 9) return { category: 'sopor', text: 'Сопор' };
        if (total >= 1) return { category: 'coma', text: 'Кома' };
        return { category: 'brain-death', text: 'Смерть мозга' };
      }

      function updateButton() {
        var ok = getSelectedScores().complete;
        calcBtn.disabled = !ok;
        calcBtn.classList.toggle('fc-calc__btn--inactive', !ok);
      }

      form.addEventListener('change', function () {
        hideResult();
        updateButton();
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var parsed = getSelectedScores();
        if (!parsed.complete) return;

        var total =
          parsed.scores.eye +
          parsed.scores.motor +
          parsed.scores.brainstem +
          parsed.scores.respiration;
        var info = interpret(total);
        var resultNumber = root.querySelector('#fc-calc-mayo-coma-result-number');
        resultNumber.textContent = String(total);
        resultNumber.className = 'fc-calc__result-number fc-calc__result-number--' + info.category;

        root.querySelector('#fc-calc-mayo-coma-result-desc').textContent = info.text;
        root.querySelector('#fc-calc-mayo-coma-result').classList.remove('fc-calc__result-wrap--hidden');
      });

      updateButton();
    })();
(function () {
  var root = document.querySelector('.fc-calc[data-calculator="coma-scales"]');
  if (!root) return;
  var tabs = root.querySelectorAll('[data-mode-tab]');
  var panels = root.querySelectorAll('[data-mode-panel]');
  var notesPanels = root.querySelectorAll('[data-mode-notes]');
  var modeHint = root.querySelector('#fc-calc-coma-scales-mode-hint');
  var HINTS = {
  "glasgow-coma": "Шкала комы Глазго (GCS) — глаза, речь, двигательная реакция",
  "mayo-coma": "Шкала комы FOUR — в том числе для интубированных пациентов"
};

  function setMode(mode) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-mode-tab') === mode;
      tab.classList.toggle('fc-calc__tab--active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach(function (panel) {
      var on = panel.getAttribute('data-mode-panel') === mode;
      panel.classList.toggle('fc-calc__tab-panel--active', on);
      panel.hidden = !on;
    });
    notesPanels.forEach(function (panel) {
      var on = panel.getAttribute('data-mode-notes') === mode;
      panel.classList.toggle('fc-calc__coma-notes-mode--active', on);
      panel.hidden = !on;
    });
    if (modeHint && HINTS[mode]) modeHint.textContent = HINTS[mode];
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setMode(tab.getAttribute('data-mode-tab'));
    });
  });

  setMode('glasgow-coma');
})();
