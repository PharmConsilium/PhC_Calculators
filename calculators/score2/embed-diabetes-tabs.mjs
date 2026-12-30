/**
 * Embeds SCORE2-Diabetes into score2/index.html as an in-page tab panel.
 * Run: node calculators/score2/embed-diabetes-tabs.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const dir = dirname(fileURLToPath(import.meta.url));
const score2Path = join(dir, 'index.html');
const diabetesPath = join(dir, '..', 'score2-diabetes', 'index.html');

let html = readFileSync(score2Path, 'utf8');
const dmHtml = readFileSync(diabetesPath, 'utf8');

if (html.includes('data-score2-mode="diabetes"')) {
  console.log('Already embedded — skip');
  process.exit(0);
}

// --- CSS from diabetes (retarget to score2) ---
const dmStyleMatch = dmHtml.match(/\/\* S2DM-EXTRA \*\/([\s\S]*?)\/\* \/S2DM-EXTRA \*\//);
let dmCss = dmStyleMatch
  ? dmStyleMatch[1]
  : '';
if (!dmCss) {
  // fallback: extract between first s2dm tabs rule and notes media
  const m = dmHtml.match(
    /\.fc-calc\[data-calculator="score2-diabetes"\][\s\S]*?@media \(max-width: 479px\) \{[\s\S]*?\n\}/
  );
  dmCss = m ? m[0] : '';
}
dmCss = dmCss
  .replaceAll('[data-calculator="score2-diabetes"]', '[data-calculator="score2"]')
  .replace(/\.fc-calc\[data-calculator="score2"\] \.fc-calc__tabs \{[\s\S]*?@media \(min-width: 640px\) \{[\s\S]*?\}\n\}/m, '')
  .trim();

const panelCss = `
.fc-calc[data-calculator="score2"] .fc-calc__tab {
  cursor: pointer;
  font-family: var(--fc-font-sans);
  font-weight: 600;
  background: var(--fc-bg-card);
  border: 1px solid var(--fc-border);
  border-radius: var(--fc-radius);
  color: var(--fc-text);
}
.fc-calc[data-calculator="score2"] .fc-calc__tab:hover:not(.fc-calc__tab--active) {
  border-color: var(--fc-blue);
  color: var(--fc-blue);
  opacity: 1;
}
.fc-calc[data-calculator="score2"] .fc-calc__tab--active {
  color: #fff;
  background: var(--fc-blue);
  border-color: var(--fc-blue);
}
.fc-calc[data-calculator="score2"] .fc-calc__score2-mode[hidden] {
  display: none !important;
}
${dmCss}
`;

if (!html.includes('</style>')) throw new Error('No </style>');
html = html.replace('</style>', panelCss + '\n  </style>');

// --- Extract diabetes panel pieces ---
const dmBodyMatch = dmHtml.match(
  /<div class="fc-calc__body">[\s\S]*?<div class="fc-calc__actions">[\s\S]*?<\/div>\s*<div class="fc-calc__result-wrap[\s\S]*?<\/div>\s*<details class="fc-calc__notes">[\s\S]*?<\/details>/
);
if (!dmBodyMatch) throw new Error('Cannot find diabetes body/result/notes');

const diabetesPanelInner = dmBodyMatch[0];

// --- Replace tabs ---
const tabsOld = html.match(
  /<div class="fc-calc__tabs" role="tablist" aria-label="Вариант SCORE2">[\s\S]*?<\/div>\s*\n\s*<div class="fc-calc__body">/
);
if (!tabsOld) throw new Error('Cannot find tabs block');

const tabsNew = `<div class="fc-calc__tabs" role="tablist" aria-label="Вариант SCORE2">
        <button
          type="button"
          class="fc-calc__tab fc-calc__tab--active"
          role="tab"
          aria-selected="true"
          data-score2-mode="score2"
          id="fc-calc-score2-tab-score2"
        >SCORE2 / SCORE2-OP</button>
        <button
          type="button"
          class="fc-calc__tab"
          role="tab"
          aria-selected="false"
          data-score2-mode="diabetes"
          id="fc-calc-score2-tab-diabetes"
        >SCORE2-Diabetes</button>
      </div>

      <div class="fc-calc__score2-mode" data-score2-mode-panel="score2" id="fc-calc-score2-panel">
      <div class="fc-calc__body">`;

html = html.replace(tabsOld[0], tabsNew);

// Close score2 panel before lightbox; insert diabetes panel
const lightboxMark = '<div class="fc-calc__score2-lightbox"';
if (!html.includes(lightboxMark)) throw new Error('No lightbox');

const diabetesPanel = `
      </div><!-- /score2 panel -->

      <div class="fc-calc__score2-mode" data-score2-mode-panel="diabetes" id="fc-calc-s2dm-panel" hidden>
        <header class="fc-calc__head" style="display:none" aria-hidden="true"></header>
        ${diabetesPanelInner}
      </div>

      ${lightboxMark}`;

html = html.replace(lightboxMark, diabetesPanel);

// Update main header ids for JS
html = html.replace(
  '<h2 class="fc-calc__title">SCORE2 / SCORE2-OP</h2>\n        <p class="fc-calc__hint">10-летний риск по таблицам SCORE2 / SCORE2-OP (регион очень высокого риска)</p>',
  '<h2 class="fc-calc__title" id="fc-calc-score2-head-title">SCORE2 / SCORE2-OP</h2>\n        <p class="fc-calc__hint" id="fc-calc-score2-head-hint">10-летний риск по таблицам SCORE2 / SCORE2-OP (регион очень высокого риска)</p>'
);

// --- Replace setupScore2Nav with in-page switcher ---
const navOld = `  (function setupScore2Nav() {
    var host = location.hostname;
    var local = host === 'localhost' || host === '127.0.0.1';
    root.querySelectorAll('[data-score2-nav]').forEach(function (el) {
      var slug = el.getAttribute('data-score2-nav');
      el.setAttribute(
        'href',
        local ? '/calculators/' + slug + '/' : 'https://farmconsilium.com/calculator/' + slug
      );
    });
  })();`;

const navNew = `  (function setupScore2ModeTabs() {
    var titleEl = root.querySelector('#fc-calc-score2-head-title');
    var hintEl = root.querySelector('#fc-calc-score2-head-hint');
    var tabs = root.querySelectorAll('[data-score2-mode]');
    var panels = root.querySelectorAll('[data-score2-mode-panel]');
    var META = {
      score2: {
        title: 'SCORE2 / SCORE2-OP',
        hint: '10-летний риск по таблицам SCORE2 / SCORE2-OP (регион очень высокого риска)'
      },
      diabetes: {
        title: 'SCORE2-Diabetes',
        hint: '10-летний риск ССЗ при сахарном диабете 2 типа (40–69 лет, регион очень высокого риска)'
      }
    };
    function showMode(mode) {
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-score2-mode') === mode;
        tab.classList.toggle('fc-calc__tab--active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (panel) {
        var on = panel.getAttribute('data-score2-mode-panel') === mode;
        panel.hidden = !on;
      });
      var meta = META[mode] || META.score2;
      if (titleEl) titleEl.textContent = meta.title;
      if (hintEl) hintEl.textContent = meta.hint;
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        showMode(tab.getAttribute('data-score2-mode'));
      });
    });
    var start =
      (location.hash || '').replace(/^#/, '') === 'diabetes' ? 'diabetes' : 'score2';
    showMode(start);
  })();`;

if (!html.includes(navOld)) {
  // try looser match
  const loose = html.match(/\(function setupScore2Nav\(\) \{[\s\S]*?\}\)\(\);/);
  if (!loose) throw new Error('Cannot find setupScore2Nav');
  html = html.replace(loose[0], navNew.trim());
} else {
  html = html.replace(navOld, navNew);
}

// --- Append diabetes script (scoped to #fc-calc-s2dm-panel) ---
const dmScriptMatch = dmHtml.match(
  /\(function \(\) \{\s*var root = document\.querySelector\('\.fc-calc\[data-calculator="score2-diabetes"\]'\);[\s\S]*?updateBtn\(\);\s*\}\)\(\);/
);
if (!dmScriptMatch) throw new Error('Cannot find diabetes script');

let dmScript = dmScriptMatch[0]
  .replace(
    "document.querySelector('.fc-calc[data-calculator=\"score2-diabetes\"]')",
    "document.querySelector('#fc-calc-s2dm-panel')"
  )
  // remove nav href rewriter if present (non-greedy first `}` only ate the inner if)
  .replace(
    /function score2Href\(slug\) \{\s*var host = location\.hostname;\s*if \(host === 'localhost' \|\| host === '127\.0\.0\.1'\) \{\s*return '\/calculators\/' \+ slug \+ '\/';\s*\}\s*return 'https:\/\/farmconsilium\.com\/calculator\/' \+ slug;\s*\}\s*/m,
    ''
  )
  .replace(/root\.querySelectorAll\('\[data-score2-nav\]'\)[\s\S]*?\}\);\s*/m, '');

html = html.replace('</script>', '\n' + dmScript + '\n  </script>');

writeFileSync(score2Path, html, 'utf8');
console.log('Updated', score2Path, html.length, 'bytes');

// Mirror into score2-diabetes: same file but start on diabetes hash instruction in comment
const dmOut = html
  .replace(
    'data-calculator="score2"',
    'data-calculator="score2"'
  )
  .replace(
    "var start =\n      (location.hash || '').replace(/^#/, '') === 'diabetes' ? 'diabetes' : 'score2';",
    "var start = 'diabetes';"
  )
  .replace(
    'Название: SCORE2 / SCORE2-OP',
    'Название: SCORE2-Diabetes (вкладки на одной странице с SCORE2)'
  );

writeFileSync(diabetesPath, dmOut, 'utf8');
console.log('Updated', diabetesPath, '(defaults to diabetes tab)');
