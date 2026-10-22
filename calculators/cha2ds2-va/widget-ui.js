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
