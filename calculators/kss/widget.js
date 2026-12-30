(function () {
  var root = document.querySelector('.fc-calc[data-calculator="kss"]');
  if (!root) return;

  var form = root.querySelector('#fc-calc-kss-form');
  var calcBtn = root.querySelector('#fc-calc-kss-btn');
  var resultWrap = root.querySelector('#fc-calc-kss-result');
  var kneeValueEl = root.querySelector('#fc-calc-kss-knee-value');
  var kneeInterpEl = root.querySelector('#fc-calc-kss-knee-interp');
  var functionValueEl = root.querySelector('#fc-calc-kss-function-value');
  var functionInterpEl = root.querySelector('#fc-calc-kss-function-interp');

  var romStage = root.querySelector('#fc-calc-kss-rom-stage');
  var romBone1 = root.querySelector('#fc-calc-kss-rom-bone1');
  var romBone2 = root.querySelector('#fc-calc-kss-rom-bone2');
  var romDegEl = root.querySelector('#fc-calc-kss-rom-deg');
  var romPointsEl = root.querySelector('#fc-calc-kss-rom-points');
  var romInput = root.querySelector('#fc-calc-kss-rom-input');

  var STABILITY_BASE = 25;
  var ROM_MAX = 125;
  var FEMUR_PIVOT = { x: 0.9532, y: 0.5884 };
  var TIBIA_PIVOT = { x: 0.3514, y: 0.1158 };
  var TIBIA_TO_FEMUR = 0.522;
  var itemIds = [
    'pain',
    'rom',
    'extensionLag',
    'flexionContracture',
    'alignment',
    'stabilityAp',
    'stabilityMl',
    'walking',
    'stairs',
    'support'
  ];

  var romDegrees = 0;
  var romDragging = false;
  var romLocked = false;
  var romPivot = { x: 0, y: 0 };
  var romLockBtn = root.querySelector('#fc-calc-kss-rom-lock');

  function hideResult() {
    if (resultWrap) resultWrap.classList.add('fc-calc__result-wrap--hidden');
  }

  function romMeta(deg) {
    var d = Math.round(Math.max(0, Math.min(ROM_MAX, deg)));
    var score = d <= 0 ? 1 : Math.min(25, Math.ceil(d / 5));
    var hi = score * 5;
    var lo = score === 1 ? 0 : (score - 1) * 5 + 1;
    return {
      deg: d,
      score: score,
      label: lo + '–' + hi + '°',
      value: score + '::' + lo + '–' + hi + '°'
    };
  }

  function getSelectedScore(id) {
    if (id === 'rom') {
      if (!romInput || !romInput.value) return null;
      return Number(romInput.getAttribute('data-score'));
    }
    var checked = form.querySelector('input[name="' + id + '"]:checked');
    if (!checked) return null;
    return Number(checked.getAttribute('data-score'));
  }

  function isComplete() {
    return itemIds.every(function (id) {
      if (id === 'rom') return !!(romInput && romInput.value);
      return !!form.querySelector('input[name="' + id + '"]:checked');
    });
  }

  function updateButton() {
    var ok = isComplete();
    calcBtn.disabled = !ok;
    calcBtn.classList.toggle('fc-calc__btn--inactive', !ok);
  }

  function interpretSection(score) {
    if (score >= 85) {
      return { category: 'excellent', text: 'Отличный результат (85 и более баллов)' };
    }
    if (score >= 70) {
      return { category: 'good', text: 'Хороший результат (70–84 баллов)' };
    }
    if (score >= 60) {
      return { category: 'fair', text: 'Удовлетворительный результат (60–69 баллов)' };
    }
    return { category: 'poor', text: 'Неудовлетворительный результат (меньше 60 баллов)' };
  }

  function clampScore(n) {
    return Math.max(0, Math.min(100, n));
  }

  function calculate() {
    var s = {};
    itemIds.forEach(function (id) {
      s[id] = getSelectedScore(id) || 0;
    });

    var kneeScore = clampScore(
      STABILITY_BASE +
        s.pain +
        s.rom +
        s.extensionLag +
        s.flexionContracture +
        s.alignment +
        s.stabilityAp +
        s.stabilityMl
    );
    var functionScore = clampScore(s.walking + s.stairs + s.support);

    return {
      kneeScore: kneeScore,
      functionScore: functionScore,
      kneeInfo: interpretSection(kneeScore),
      functionInfo: interpretSection(functionScore)
    };
  }

  function showResult(out) {
    if (kneeValueEl) {
      kneeValueEl.textContent = String(out.kneeScore);
      kneeValueEl.className =
        'fc-calc__kss-result-value fc-calc__kss-result-value--' + out.kneeInfo.category;
    }
    if (kneeInterpEl) kneeInterpEl.textContent = out.kneeInfo.text;
    if (functionValueEl) {
      functionValueEl.textContent = String(out.functionScore);
      functionValueEl.className =
        'fc-calc__kss-result-value fc-calc__kss-result-value--' + out.functionInfo.category;
    }
    if (functionInterpEl) functionInterpEl.textContent = out.functionInfo.text;
    resultWrap.classList.remove('fc-calc__result-wrap--hidden');
  }

  function layoutRomBones() {
    if (!romStage || !romBone1 || !romBone2) return;
    var sw = romStage.clientWidth;
    var sh = romStage.clientHeight;
    if (!sw || !sh) return;

    var femurW = sw * 0.58;
    var tibiaW = femurW * TIBIA_TO_FEMUR;
    romBone1.style.width = femurW + 'px';
    romBone2.style.width = tibiaW + 'px';

    var femurH = romBone1.offsetHeight;
    var tibiaH = romBone2.offsetHeight;
    if (!femurH || !tibiaH) return;

    var leftExtent = FEMUR_PIVOT.x * femurW;
    var rightExtent = (1 - TIBIA_PIVOT.y) * tibiaH;
    var kneeX = (sw - (leftExtent + rightExtent)) / 2 + leftExtent;
    var kneeY = sh * 0.42;

    romPivot.x = kneeX;
    romPivot.y = kneeY;

    romBone1.style.left = kneeX - FEMUR_PIVOT.x * femurW + 'px';
    romBone1.style.top = kneeY - FEMUR_PIVOT.y * femurH + 'px';

    romBone2.style.left = kneeX - TIBIA_PIVOT.x * tibiaW + 'px';
    romBone2.style.top = kneeY - TIBIA_PIVOT.y * tibiaH + 'px';
    romBone2.style.transformOrigin =
      TIBIA_PIVOT.x * 100 + '% ' + TIBIA_PIVOT.y * 100 + '%';
    applyRomTransform();
  }

  function applyRomTransform() {
    if (!romBone2) return;
    romBone2.style.transform = 'rotate(' + (romDegrees - 90) + 'deg)';
  }

  function setRomDegrees(deg, fromUser) {
    var meta = romMeta(deg);
    romDegrees = meta.deg;
    applyRomTransform();
    if (romDegEl && document.activeElement !== romDegEl) {
      romDegEl.value = String(meta.deg);
    } else if (romDegEl && !fromUser) {
      romDegEl.value = String(meta.deg);
    }
    if (romPointsEl) romPointsEl.textContent = '+' + meta.score;
    if (romStage) {
      romStage.setAttribute('aria-valuenow', String(meta.deg));
    }
    if (romInput) {
      romInput.value = meta.value;
      romInput.setAttribute('data-score', String(meta.score));
    }
    if (fromUser) {
      hideResult();
      updateButton();
    }
  }

  function commitRomInput() {
    if (!romDegEl || romLocked) return;
    var raw = String(romDegEl.value || '').trim().replace(',', '.');
    var n = Number(raw);
    if (!isFinite(n)) {
      romDegEl.value = String(romDegrees);
      return;
    }
    setRomDegrees(n, true);
    romDegEl.value = String(romDegrees);
  }

  function degreesFromPointer(clientX, clientY) {
    var rect = romStage.getBoundingClientRect();
    var scaleX = romStage.clientWidth / rect.width;
    var scaleY = romStage.clientHeight / rect.height;
    var x = (clientX - rect.left) * scaleX;
    var y = (clientY - rect.top) * scaleY;
    var dx = x - romPivot.x;
    var dy = y - romPivot.y;
    var deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg < 0) deg = 0;
    if (deg > ROM_MAX) deg = ROM_MAX;
    return deg;
  }

  function setRomLocked(locked) {
    romLocked = !!locked;
    if (romStage) {
      romStage.classList.toggle('is-locked', romLocked);
      romStage.setAttribute('aria-disabled', romLocked ? 'true' : 'false');
    }
    if (romDegEl) {
      romDegEl.readOnly = romLocked;
      romDegEl.tabIndex = romLocked ? -1 : 0;
    }
    if (romLockBtn) {
      romLockBtn.classList.toggle('is-locked', romLocked);
      romLockBtn.setAttribute('aria-pressed', romLocked ? 'true' : 'false');
      romLockBtn.setAttribute(
        'aria-label',
        romLocked
          ? 'Зафиксировано: нажмите, чтобы снова редактировать'
          : 'Разблокировано: можно менять амплитуду'
      );
      romLockBtn.title = romLocked
        ? 'Нажмите, чтобы снова редактировать'
        : 'Нажмите, чтобы зафиксировать амплитуду';
    }
    if (romLocked) {
      romDragging = false;
      if (romStage) romStage.classList.remove('is-dragging');
      if (romDegEl && document.activeElement === romDegEl) romDegEl.blur();
    }
  }

  function onRomPointerDown(e) {
    if (!romStage || romLocked) return;
    if (e.target && e.target.closest && e.target.closest('.fc-calc__kss-rom-lock')) {
      return;
    }
    if (e.target && e.target.closest && e.target.closest('.fc-calc__kss-rom-deg-wrap')) {
      return;
    }
    romDragging = true;
    romStage.classList.add('is-dragging');
    if (romStage.setPointerCapture) {
      try {
        romStage.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
    setRomDegrees(degreesFromPointer(e.clientX, e.clientY), true);
    e.preventDefault();
  }

  function onRomPointerMove(e) {
    if (!romDragging) return;
    setRomDegrees(degreesFromPointer(e.clientX, e.clientY), true);
    e.preventDefault();
  }

  function onRomPointerUp(e) {
    if (!romDragging) return;
    romDragging = false;
    romStage.classList.remove('is-dragging');
    if (romStage.releasePointerCapture) {
      try {
        romStage.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  }

  function onRomKeyDown(e) {
    if (romLocked) return;
    var step = e.shiftKey ? 5 : 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      setRomDegrees(romDegrees + step, true);
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      setRomDegrees(romDegrees - step, true);
      e.preventDefault();
    } else if (e.key === 'Home') {
      setRomDegrees(0, true);
      e.preventDefault();
    } else if (e.key === 'End') {
      setRomDegrees(ROM_MAX, true);
      e.preventDefault();
    }
  }

  if (romStage && romBone1 && romBone2) {
    romBone1.addEventListener('load', layoutRomBones);
    romBone2.addEventListener('load', layoutRomBones);
    if (romBone1.complete) layoutRomBones();
    window.addEventListener('resize', layoutRomBones);

    romStage.addEventListener('pointerdown', onRomPointerDown);
    romStage.addEventListener('pointermove', onRomPointerMove);
    romStage.addEventListener('pointerup', onRomPointerUp);
    romStage.addEventListener('pointercancel', onRomPointerUp);
    romStage.addEventListener('keydown', onRomKeyDown);

    if (romDegEl) {
      romDegEl.addEventListener('change', function () {
        if (romLocked) return;
        commitRomInput();
      });
      romDegEl.addEventListener('blur', function () {
        if (romLocked) {
          romDegEl.value = String(romDegrees);
          return;
        }
        commitRomInput();
      });
      romDegEl.addEventListener('keydown', function (e) {
        if (romLocked) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (e.key === 'Enter') {
          commitRomInput();
          romDegEl.blur();
          e.preventDefault();
        }
        e.stopPropagation();
      });
      romDegEl.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
      });
    }

    if (romLockBtn) {
      romLockBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        setRomLocked(!romLocked);
      });
      romLockBtn.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
      });
    }

    setRomDegrees(0, false);
    setRomLocked(false);
    layoutRomBones();
  }

  form.addEventListener('change', function () {
    hideResult();
    updateButton();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!isComplete()) return;
    showResult(calculate());
  });

  updateButton();
})();
