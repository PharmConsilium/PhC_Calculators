(function () {
  /**
 * CHA₂DS₂-VA / CHA₂DS₂-VASc — оценка риска инсульта при фибрилляции предсердий.
 * VA — актуализированная версия без учёта пола (Champse et al., Eur Heart J. 2024).
 * VASc — классическая шкала с полом (клинические протоколы / Lip et al.).
 */

const VERSIONS = {
  va: {
    id: 'va',
    shortName: 'CHA₂DS₂-VA',
    resultLabel: 'Показатель CHA₂DS₂-VA',
  },
  vasc: {
    id: 'vasc',
    shortName: 'CHA₂DS₂-VASc',
    resultLabel: 'Показатель CHA₂DS₂-VASc',
  },
};

/** Актуальная шкала без пола */
const CRITERIA_VA = [
  {
    id: 'age',
    label: 'Возраст',
    options: [
      { value: 'lt65', label: '<65', points: 0 },
      { value: '65_74', label: '65–74', points: 1 },
      { value: 'ge75', label: '≥75', points: 2 },
    ],
  },
  {
    id: 'heartFailure',
    label: 'Хроническая сердечная недостаточность',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'hypertension',
    label: 'Гипертония',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'stroke',
    label:
      'Перенесённый ранее инсульт, транзиторная ишемическая атака или артериальная тромбоэмболия',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 2 },
    ],
  },
  {
    id: 'vascular',
    label: 'Сосудистые заболевания',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'diabetes',
    label: 'Сахарный диабет',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
];

/** Классическая CHA₂DS₂-VASc (с полом), формулировки КП МЗ РБ */
const CRITERIA_VASC = [
  {
    id: 'age',
    label: 'Возраст',
    options: [
      { value: 'lt65', label: '<65', points: 0 },
      { value: '65_74', label: '65–74', points: 1 },
      { value: 'ge75', label: '≥75', points: 2 },
    ],
  },
  {
    id: 'heartFailure',
    label: '«C» Хроническая сердечная недостаточность/дисфункция левого желудочка, ГКМП',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'hypertension',
    label: '«H» Артериальная гипертония',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'diabetes',
    label: '«D» Диабет',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'stroke',
    label:
      '«S» Ишемический инсульт и (или) транзиторная ишемическая атака и (или) системные эмболии в анамнезе',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 2 },
    ],
  },
  {
    id: 'vascular',
    label:
      '«VASc» Сосудистое заболевание (инфаркт миокарда в анамнезе, атеросклероз периферических артерий нижних конечностей, атеросклеротическая бляшка в аорте, коронарных артериях)',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'sex',
    label: 'Женский пол',
    options: [
      { value: 'male', label: 'Мужской', points: 0 },
      { value: 'female', label: 'Женский', points: 1 },
    ],
  },
];

/** @deprecated use CRITERIA_VA — kept for build/scripts that import CRITERIA */
const CRITERIA = CRITERIA_VA;

const STROKE_RATES_VA = {
  0: '0,5',
  1: '1,5',
  2: '2,9',
  3: '5,1',
  4: '7,3',
  5: '11,2',
  6: '15,5',
  7: '14,7',
  8: '19,5',
};

/** Ориентировочные частоты для CHA₂DS₂-VASc (Lip et al.) */
const STROKE_RATES_VASC = {
  0: '0',
  1: '1,3',
  2: '2,2',
  3: '3,2',
  4: '4,0',
  5: '6,7',
  6: '9,8',
  7: '9,6',
  8: '12,5',
  9: '15,2',
};

function criteriaForVersion(version) {
  return version === 'vasc' ? CRITERIA_VASC : CRITERIA_VA;
}

function normalizeVersion(version) {
  return version === 'vasc' ? 'vasc' : 'va';
}

function formatPoints(points) {
  if (points === 0) return '0';
  return `+${points}`;
}

function scoreWord(total) {
  const abs = Math.abs(total);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 14) return 'баллов';
  if (mod10 === 1) return 'балл';
  if (mod10 >= 2 && mod10 <= 4) return 'балла';
  return 'баллов';
}

function pluralBalls(total) {
  return `${total} ${scoreWord(total)}`;
}

function strokeRateLabel(total, version = 'va') {
  const rates = version === 'vasc' ? STROKE_RATES_VASC : STROKE_RATES_VA;
  const max = version === 'vasc' ? 9 : 8;
  const rate = rates[Math.min(total, max)] ?? rates[max];
  return `Частота ишемического инсульта: ${rate} случая на 100 пациенто-лет.`;
}

function interpretCha2ds2Va(total) {
  const strokeRate = STROKE_RATES_VA[Math.min(total, 8)] ?? STROKE_RATES_VA[8];

  if (total === 0) {
    return {
      category: 'none',
      recommendation: 'Антикоагулянтная терапия не рекомендуется.',
      strokeRate,
    };
  }

  if (total === 1) {
    return {
      category: 'consider',
      recommendation: 'Следует рассмотреть возможность назначения антикоагулянтов.',
      strokeRate,
    };
  }

  return {
    category: 'recommended',
    recommendation: 'Рекомендуется антикоагулянтная терапия.',
    strokeRate,
  };
}

/**
 * CHA₂DS₂-VASc: низкий риск — 0 у мужчин и до 1 у женщин (только пол).
 * Клинический (без пола) 0 → нет ОАК; 1 → рассмотреть; ≥2 → рекомендовать.
 */
function interpretCha2ds2Vasc(total, sex) {
  const strokeRate = STROKE_RATES_VASC[Math.min(total, 9)] ?? STROKE_RATES_VASC[9];
  const sexPoints = sex === 'female' ? 1 : 0;
  const clinical = Math.max(0, total - sexPoints);

  if (clinical === 0) {
    return {
      category: 'none',
      recommendation:
        'Низкий риск тромбоэмболии. Антикоагулянтная терапия не рекомендуется.',
      strokeRate,
    };
  }

  if (clinical === 1) {
    return {
      category: 'consider',
      recommendation: 'Следует рассмотреть возможность назначения антикоагулянтов.',
      strokeRate,
    };
  }

  return {
    category: 'recommended',
    recommendation: 'Рекомендуется антикоагулянтная терапия.',
    strokeRate,
  };
}

function isReady(input) {
  const version = normalizeVersion(input && input.version);
  const criteria = criteriaForVersion(version);
  return criteria.every((c) => {
    const v = input[c.id];
    return v != null && String(v).trim() !== '';
  });
}

function calculate(input) {
  const data = input || {};
  const version = normalizeVersion(data.version);
  if (!isReady(data)) {
    throw new Error('Заполните все поля');
  }

  const criteria = criteriaForVersion(version);
  let total = 0;
  for (const criterion of criteria) {
    const selected = criterion.options.find((o) => o.value === data[criterion.id]);
    if (!selected) throw new Error('Заполните все поля');
    total += selected.points;
  }

  const interpreted =
    version === 'vasc'
      ? interpretCha2ds2Vasc(total, data.sex)
      : interpretCha2ds2Va(total);

  const { category, recommendation, strokeRate } = interpreted;
  const meta = VERSIONS[version];

  return {
    version,
    total,
    score: total,
    value: total,
    category,
    recommendation,
    strokeRate,
    strokeRateText: strokeRateLabel(total, version),
    interpretation: recommendation,
    resultLabel: meta.resultLabel,
    shortName: meta.shortName,
  };
}

    var root = document.querySelector('.fc-calc[data-calculator="cha2ds2-va"]');
  if (!root) return;

  var form = root.querySelector('#fc-calc-cha2ds2-va-form');
  var calcBtn = root.querySelector('#fc-calc-cha2ds2-va-btn');
  var formError = root.querySelector('#fc-calc-cha2ds2-va-form-error');
  var resultWrap = root.querySelector('#fc-calc-cha2ds2-va-result');
  var resultLabel = root.querySelector('#fc-calc-cha2ds2-va-result-label');
  var resultNumber = root.querySelector('#fc-calc-cha2ds2-va-result-number');
  var resultDesc = root.querySelector('#fc-calc-cha2ds2-va-result-desc');
  var resultExtra = root.querySelector('#fc-calc-cha2ds2-va-result-extra');
  var tabs = root.querySelectorAll('.fc-calc__tab[data-mode-tab]');
  var criteriaBlocks = root.querySelectorAll('.fc-calc__cha-criteria[data-version]');
  var notesBlocks = root.querySelectorAll('.fc-calc__cha-notes-version[data-version]');

  var version = 'va';

  function setVersion(next) {
    version = next === 'vasc' ? 'vasc' : 'va';
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-mode-tab') === version;
      tab.classList.toggle('fc-calc__tab--active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    criteriaBlocks.forEach(function (block) {
      var active = block.getAttribute('data-version') === version;
      block.hidden = !active;
    });
    notesBlocks.forEach(function (block) {
      var active = block.getAttribute('data-version') === version;
      block.hidden = !active;
    });
    formError.textContent = '';
    clearResult();
    updateBtn();
  }

  function buildInput() {
    var input = { version: version };
    criteriaForVersion(version).forEach(function (criterion) {
      var checked = form.querySelector(
        'input[name="fc-calc-cha2ds2-va-' + version + '-' + criterion.id + '"]:checked'
      );
      input[criterion.id] = checked ? checked.value : '';
    });
    return input;
  }

  function canCalculate() {
    try {
      return isReady(buildInput());
    } catch (e) {
      return false;
    }
  }

  function updateBtn() {
    var ok = canCalculate();
    calcBtn.disabled = !ok;
    calcBtn.classList.toggle('fc-calc__btn--inactive', !ok);
  }

  function clearResult() {
    resultWrap.classList.add('fc-calc__result-wrap--hidden');
  }

  function renderResult(out) {
    if (resultLabel) resultLabel.textContent = out.resultLabel || VERSIONS[version].resultLabel;
    resultNumber.textContent = pluralBalls(out.total);
    resultNumber.classList.remove(
      'fc-calc__result-number--none',
      'fc-calc__result-number--consider',
      'fc-calc__result-number--recommended'
    );
    var tone =
      out.category === 'none'
        ? 'none'
        : out.category === 'consider'
          ? 'consider'
          : 'recommended';
    resultNumber.classList.add('fc-calc__result-number--' + tone);
    resultDesc.textContent = out.recommendation;
    resultDesc.classList.remove(
      'fc-calc__result-desc--none',
      'fc-calc__result-desc--consider',
      'fc-calc__result-desc--recommended'
    );
    resultDesc.classList.add('fc-calc__result-desc--' + tone);
    resultExtra.innerHTML =
      '<p class="fc-calc__cha-result-line"><strong>Частота ишемического инсульта:</strong> ' +
      out.strokeRate +
      ' случая на 100 пациенто-лет.</p>';
    resultWrap.classList.remove('fc-calc__result-wrap--hidden');
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setVersion(tab.getAttribute('data-mode-tab'));
    });
  });

  form.querySelectorAll('input[type="radio"]').forEach(function (el) {
    el.addEventListener('change', updateBtn);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formError.textContent = '';
    try {
      var out = calculate(buildInput());
      renderResult(out);
    } catch (err) {
      clearResult();
      formError.textContent = err.message || 'Заполните все поля';
    }
  });

  var protocolPdfBytes = null;
  var pdfjsLibPromise = null;
  var pdfDocPromise = null;
  var pdfRenderToken = 0;
  var pdfZoom = 1;
  var pdfModal = root.querySelector('#fc-calc-cha2ds2-va-pdf-modal');
  var pdfPages = root.querySelector('#fc-calc-cha2ds2-va-pdf-pages');
  var pdfZoomLabel = root.querySelector('#fc-calc-cha2ds2-va-pdf-zoom-label');
  var PDFJS_VERSION = '4.10.38';
  var PDFJS_BASE = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@' + PDFJS_VERSION + '/build/';
  var PDF_ZOOM_MIN = 0.7;
  var PDF_ZOOM_MAX = 3;
  var PDF_ZOOM_STEP = 0.25;

  function getProtocolPdfBytes() {
    if (protocolPdfBytes) return protocolPdfBytes;
    var el = document.getElementById('fc-cha-kp-af-b64');
    var b64 = el && el.textContent ? el.textContent.replace(/\s+/g, '') : '';
    if (!b64) return null;
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    protocolPdfBytes = bytes;
    return protocolPdfBytes;
  }

  function updateZoomLabel() {
    if (pdfZoomLabel) pdfZoomLabel.textContent = Math.round(pdfZoom * 100) + '%';
  }

  function closePdfModal() {
    if (!pdfModal) return;
    pdfModal.hidden = true;
    pdfRenderToken += 1;
    if (pdfPages) pdfPages.innerHTML = '';
  }

  function loadPdfjs() {
    if (pdfjsLibPromise) return pdfjsLibPromise;
    pdfjsLibPromise = import(PDFJS_BASE + 'pdf.min.mjs')
      .then(function (pdfjs) {
        pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_BASE + 'pdf.worker.min.mjs';
        return pdfjs;
      })
      .catch(function (err) {
        pdfjsLibPromise = null;
        throw err;
      });
    return pdfjsLibPromise;
  }

  function loadPdfDocument() {
    if (pdfDocPromise) return pdfDocPromise;
    var bytes = getProtocolPdfBytes();
    if (!bytes) return Promise.reject(new Error('no pdf'));
    // Copy buffer: pdf.js detaches/transfers the original ArrayBuffer.
    var copy = bytes.slice(0);
    pdfDocPromise = loadPdfjs()
      .then(function (pdfjs) {
        return pdfjs.getDocument({ data: copy }).promise;
      })
      .catch(function (err) {
        pdfDocPromise = null;
        throw err;
      });
    return pdfDocPromise;
  }

  function renderPdfPages() {
    if (!pdfPages) return Promise.resolve();
    var token = ++pdfRenderToken;
    pdfPages.innerHTML = '<p class="fc-calc__cha-pdf-loading">Открываю PDF…</p>';
    updateZoomLabel();
    return loadPdfDocument()
      .then(function (pdf) {
        if (token !== pdfRenderToken) return;
        pdfPages.innerHTML = '';
        var width = Math.max(280, (pdfPages.clientWidth || 320) - 24);
        var chain = Promise.resolve();
        for (var n = 1; n <= pdf.numPages; n++) {
          (function (pageNum) {
            chain = chain.then(function () {
              if (token !== pdfRenderToken) return;
              return pdf.getPage(pageNum).then(function (page) {
                if (token !== pdfRenderToken) return;
                var base = page.getViewport({ scale: 1 });
                var fit = width / base.width;
                var viewport = page.getViewport({ scale: fit * pdfZoom });
                var canvas = document.createElement('canvas');
                var ctx = canvas.getContext('2d');
                var ratio = window.devicePixelRatio || 1;
                canvas.width = Math.floor(viewport.width * ratio);
                canvas.height = Math.floor(viewport.height * ratio);
                canvas.style.width = Math.floor(viewport.width) + 'px';
                canvas.style.height = Math.floor(viewport.height) + 'px';
                ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
                pdfPages.appendChild(canvas);
                return page.render({ canvasContext: ctx, viewport: viewport }).promise;
              });
            });
          })(n);
        }
        return chain;
      })
      .catch(function () {
        if (token !== pdfRenderToken || !pdfPages) return;
        pdfPages.innerHTML =
          '<p class="fc-calc__cha-pdf-error">Не удалось показать PDF. Проверьте интернет (нужна загрузка просмотрщика) и попробуйте снова.</p>';
      });
  }

  function setPdfZoom(next) {
    var z = Math.round(next / PDF_ZOOM_STEP) * PDF_ZOOM_STEP;
    z = Math.max(PDF_ZOOM_MIN, Math.min(PDF_ZOOM_MAX, z));
    if (Math.abs(z - pdfZoom) < 0.001) return;
    pdfZoom = z;
    if (!pdfModal.hidden) renderPdfPages();
    else updateZoomLabel();
  }

  function openProtocolPdf() {
    if (!pdfModal || !pdfPages) return;
    if (!getProtocolPdfBytes()) return;
    pdfZoom = 1;
    pdfModal.hidden = false;
    renderPdfPages();
  }

  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-cha-pdf-close]')) {
      e.preventDefault();
      closePdfModal();
      return;
    }
    if (e.target.closest('[data-cha-pdf-zoom-in]')) {
      e.preventDefault();
      setPdfZoom(pdfZoom + PDF_ZOOM_STEP);
      return;
    }
    if (e.target.closest('[data-cha-pdf-zoom-out]')) {
      e.preventDefault();
      setPdfZoom(pdfZoom - PDF_ZOOM_STEP);
      return;
    }
    if (e.target.closest('[data-cha-pdf-zoom-reset]')) {
      e.preventDefault();
      setPdfZoom(1);
      return;
    }
    var pdfBtn = e.target.closest('[data-fc-cha-pdf]');
    if (pdfBtn && root.contains(pdfBtn)) {
      e.preventDefault();
      e.stopPropagation();
      openProtocolPdf();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pdfModal && !pdfModal.hidden) closePdfModal();
  });

  setVersion('va');

})();