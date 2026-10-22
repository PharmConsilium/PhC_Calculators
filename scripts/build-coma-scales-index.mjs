#!/usr/bin/env node
/**
 * Мульти-калькулятор шкал комы: вкладки поверх glasgow-coma и mayo-coma.
 * Отдельные папки не меняются.
 *
 * Run: node scripts/build-coma-scales-index.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'calculators', 'coma-scales');
const SLUG = 'coma-scales';
const TITLE = 'Шкала комы Глазго и шкала FOUR — в одном калькуляторе';

const MODES = [
  {
    id: 'glasgow-coma',
    tab: 'Глазго',
    hint: 'Шкала комы Глазго (GCS) — глаза, речь, двигательная реакция',
  },
  {
    id: 'mayo-coma',
    tab: 'FOUR',
    hint: 'Шкала комы FOUR — в том числе для интубированных пациентов',
  },
];

function extractNotesBody(html) {
  const startRe = /<div class="fc-calc__notes-body"[^>]*>/i;
  const start = html.search(startRe);
  if (start < 0) return '';
  const openEnd = html.indexOf('>', start) + 1;
  let depth = 1;
  for (let i = openEnd; i < html.length; i++) {
    if (html.startsWith('<div', i)) {
      depth++;
      i += 3;
    } else if (html.startsWith('</div>', i)) {
      depth--;
      if (depth === 0) return html.slice(openEnd, i).trim();
      i += 5;
    }
  }
  return '';
}

function extractFormBlock(html, slug) {
  const formRe = new RegExp(
    `<form[^>]*id="fc-calc-${slug}-form"[^>]*>[\\s\\S]*?<\\/form>`,
    'i'
  );
  const form = html.match(formRe)?.[0] || '';

  const btnRe = new RegExp(
    `<div class="fc-calc__actions">[\\s\\S]*?form="fc-calc-${slug}-form"[\\s\\S]*?<\\/div>`,
    'i'
  );
  const actions = html.match(btnRe)?.[0] || '';

  let result = '';
  const idToken = `id="fc-calc-${slug}-result"`;
  const idPos = html.indexOf(idToken);
  if (idPos >= 0) {
    let wrapStart = html.lastIndexOf('<div', idPos);
    const wrapCandidate = html.lastIndexOf('fc-calc__result-wrap', idPos);
    if (wrapCandidate >= 0 && idPos - wrapCandidate < 200) {
      wrapStart = html.lastIndexOf('<div', wrapCandidate);
    }
    let depth = 0;
    for (let i = wrapStart; i < html.length; i++) {
      if (html.startsWith('<div', i)) {
        depth++;
        i += 3;
      } else if (html.startsWith('</div>', i)) {
        depth--;
        i += 5;
        if (depth === 0) {
          result = html.slice(wrapStart, i + 1);
          break;
        }
      }
    }
  }
  return { form, actions, result };
}

function extractScript(html) {
  const m =
    html.match(/<script>([\s\S]*?)<\/script>\s*<\/div>\s*$/i) ||
    html.match(/<script>([\s\S]*?)<\/script>/i);
  return m ? m[1].trim() : '';
}

function patchWidgetRoot(script, slug) {
  return script.replace(
    new RegExp(
      `document\\.querySelector\\(['"]\\.fc-calc\\[data-calculator="${slug}"\\]['"]\\)`,
      'g'
    ),
    `document.querySelector('[data-mode-panel="${slug}"]') || document.querySelector('.fc-calc[data-calculator="${slug}"]')`
  );
}

function rewriteExtraCss(css, slug) {
  return css.replaceAll(
    `[data-calculator="${slug}"]`,
    `[data-calculator="${SLUG}"] [data-mode-panel="${slug}"]`
  );
}

const sharedCss = await readFile(join(root, 'shared', 'fc-calc.css'), 'utf8');

const panels = [];
const notesPanels = [];
const extras = [];
const scripts = [];

for (const mode of MODES) {
  const dir = join(root, 'calculators', mode.id);
  const indexHtml = await readFile(join(dir, 'index.html'), 'utf8');
  let extraCss = '';
  try {
    extraCss = await readFile(join(dir, 'extra.css'), 'utf8');
  } catch {
    const styleMatch = indexHtml.match(/<style>([\s\S]*?)<\/style>/i);
    if (styleMatch) {
      const all = styleMatch[1];
      const needle = `.fc-calc[data-calculator="${mode.id}"]`;
      const idx = all.indexOf(needle);
      extraCss = idx >= 0 ? all.slice(idx) : '';
    }
  }

  const { form, actions, result } = extractFormBlock(indexHtml, mode.id);
  if (!form) {
    console.error(`Failed to extract form for ${mode.id}`);
    process.exit(1);
  }

  const notesBody = extractNotesBody(indexHtml);
  if (!notesBody) {
    console.error(`Failed to extract notes for ${mode.id}`);
    process.exit(1);
  }

  let widgetScript = '';
  try {
    widgetScript = await readFile(join(dir, 'widget.js'), 'utf8');
  } catch {
    widgetScript = extractScript(indexHtml);
  }
  widgetScript = patchWidgetRoot(widgetScript.trim(), mode.id);

  extras.push(rewriteExtraCss(extraCss.trim(), mode.id));

  panels.push(`          <div class="fc-calc__tab-panel${mode.id === MODES[0].id ? ' fc-calc__tab-panel--active' : ''}" data-mode-panel="${mode.id}"${mode.id === MODES[0].id ? '' : ' hidden'}>
${form}
${actions}
${result}
          </div>`);

  const notesActive = mode.id === MODES[0].id;
  notesPanels.push(`        <div class="fc-calc__coma-notes-mode${notesActive ? ' fc-calc__coma-notes-mode--active' : ''}" data-mode-notes="${mode.id}"${notesActive ? '' : ' hidden'}>
          <p class="fc-calc__coma-notes-mode-title"><strong>${mode.tab}</strong> — ${mode.hint}</p>
${notesBody}
        </div>`);

  scripts.push(widgetScript);
}

const shellCss = `
.fc-calc[data-calculator="${SLUG}"] {
  min-width: 0;
  max-width: 100%;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__tabs {
  margin-top: 12px;
  justify-content: stretch;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__tab {
  flex: 1 1 0;
  font-size: 15px;
  padding: 10px 12px;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__coma-mode-hint {
  margin-top: 12px;
  margin-bottom: 0;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__tab-panel .fc-calc__actions {
  margin-top: 16px;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__notes-body p,
.fc-calc[data-calculator="${SLUG}"] .fc-calc__notes-body ul,
.fc-calc[data-calculator="${SLUG}"] .fc-calc__notes-body ol,
.fc-calc[data-calculator="${SLUG}"] .fc-calc__notes-body table {
  text-align: left;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__coma-notes-common {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.12);
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__coma-links {
  margin: 8px 0 0;
  padding-left: 1.25rem;
  text-align: left;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__coma-links li {
  margin-bottom: 6px;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__coma-notes-mode-title {
  margin: 0 0 10px;
}
.fc-calc[data-calculator="${SLUG}"] .fc-calc__coma-notes-mode[hidden] {
  display: none !important;
}
`;

const tabsHtml = MODES.map(
  (m, i) =>
    `          <button type="button" class="fc-calc__tab${i === 0 ? ' fc-calc__tab--active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-mode-tab="${m.id}">${m.tab}</button>`
).join('\n');

const hintsJson = JSON.stringify(
  Object.fromEntries(MODES.map((m) => [m.id, m.hint])),
  null,
  2
);

const routerScript = `
(function () {
  var root = document.querySelector('.fc-calc[data-calculator="${SLUG}"]');
  if (!root) return;
  var tabs = root.querySelectorAll('[data-mode-tab]');
  var panels = root.querySelectorAll('[data-mode-panel]');
  var notesPanels = root.querySelectorAll('[data-mode-notes]');
  var modeHint = root.querySelector('#fc-calc-${SLUG}-mode-hint');
  var HINTS = ${hintsJson};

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

  setMode('${MODES[0].id}');
})();
`;

const links = MODES.map(
  (m) => `          <li><strong>${m.tab}</strong> — ${m.hint}.</li>`
).join('\n');

const html = `<!--
  Публикация: скопировать ВЕСЬ файл в админку FarmConsilium → «HTML-код (виджет, калькулятор)».
  Название: ${TITLE}
  Сборка: ${new Date().toISOString().slice(0, 10)}
  Отдельные калькуляторы сохранены: ${MODES.map((m) => m.id).join(', ')}
-->
<div class="fc-calc" data-calculator="${SLUG}">
  <style>
${sharedCss.trim()}
${shellCss.trim()}
${extras.filter(Boolean).join('\n\n')}
  </style>

  <div class="fc-calc__card">
    <div class="fc-calc__layout">
      <header class="fc-calc__head">
        <h2 class="fc-calc__title">${TITLE}</h2>
        <div class="fc-calc__tabs" role="tablist" aria-label="Шкала комы">
${tabsHtml}
        </div>
        <p class="fc-calc__hint fc-calc__coma-mode-hint" id="fc-calc-${SLUG}-mode-hint">${MODES[0].hint}</p>
      </header>

      <div class="fc-calc__body">
${panels.join('\n')}
      </div>
    </div>

    <details class="fc-calc__notes">
      <summary class="fc-calc__notes-summary">
        <span class="fc-calc__notes-title">Примечание</span>
        <span class="fc-calc__notes-chevron" aria-hidden="true"></span>
      </summary>
      <div class="fc-calc__notes-body">
        <div class="fc-calc__coma-notes-common">
          <p><strong>Общее</strong></p>
          <p>Мульти-калькулятор объединяет шкалы оценки уровня сознания: Глазго (GCS) и FOUR. Выберите вкладку и заполните критерии. Ниже — примечание к активной шкале.</p>
          <ul class="fc-calc__coma-links">
${links}
          </ul>
        </div>
${notesPanels.join('\n')}
      </div>
    </details>
  </div>

  <footer class="fc-calc__foot">
    <p class="fc-calc__disclaimer">
      Справочно-информационный характер. Не заменяет консультацию врача и не служит основанием для самостоятельного назначения лечения.
    </p>
  </footer>

  <script>
${scripts.join('\n\n')}
${routerScript.trim()}
  </script>
</div>
`;

const widgetJs = `${scripts.join('\n\n')}\n${routerScript.trim()}\n`;

await writeFile(join(outDir, 'widget.js'), widgetJs, 'utf8');
await writeFile(join(outDir, 'extra.css'), shellCss.trim() + '\n', 'utf8');
await writeFile(join(outDir, 'index.html'), html, 'utf8');

console.log(`Built calculators/${SLUG}/index.html and widget.js`);
console.log('Modes:', MODES.map((m) => m.id).join(', '));
