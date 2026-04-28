import I18N from './i18n.js';
import { debounce, highlight, filterData, buildFilterChips, updateResultsInfo, showEmptyState } from './search.js';
import { initDonate } from './donate.js';

// ===== STATE =====
const STATE = {
  data: {},
  config: {},
  filters: {
    commands: { q: '', cat: 'all' },
    flags:    { q: '', cat: 'all' },
    keys:     { q: '', cat: 'all' },
    hooks:    { q: '', cat: 'all' },
    env:      { q: '', cat: 'all' },
    vscode:   { q: '', cat: 'all' },
    n8n:      { q: '', cat: 'all' },
  }
};

// ===== LOAD DATA =====
async function loadAll() {
  const files = [
    'config', 'claude-commands', 'claude-flags', 'claude-keybindings',
    'claude-permissions', 'claude-hooks', 'claude-env', 'claude-files',
    'claude-models', 'vscode-commands', 'n8n-nodes'
  ];
  const results = await Promise.all([
    fetch('config.json').then(r => r.json()),
    ...files.slice(1).map(f => fetch(`data/${f}.json`).then(r => r.json()))
  ]);
  STATE.config = results[0];
  STATE.data.commands    = results[1];
  STATE.data.flags       = results[2];
  STATE.data.keybindings = results[3];
  STATE.data.permissions = results[4];
  STATE.data.hooks       = results[5];
  STATE.data.env         = results[6];
  STATE.data.files       = results[7];
  STATE.data.models      = results[8];
  STATE.data.vscode      = results[9];
  STATE.data.n8n         = results[10];
}

// ===== METRICS =====
function renderMetrics() {
  const map = {
    'count-commands':    STATE.data.commands.length,
    'count-flags':       STATE.data.flags.length,
    'count-keys':        STATE.data.keybindings.length,
    'count-hooks':       STATE.data.hooks.length,
    'count-env':         STATE.data.env.length,
    'count-permissions': STATE.data.permissions.length,
    'count-n8n':         STATE.data.n8n.length,
    'count-vscode':      STATE.data.vscode.length,
  };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

// ===== BADGE =====
function badgeClass(cat) {
  const map = {
    session:'session', context:'context', navigation:'navigation', agents:'agents',
    config:'config', tools:'tools', output:'output', security:'security', mcp:'mcp',
    perf:'perf', lifecycle:'lifecycle', blocking:'blocking', general:'general',
    input:'input', auth:'auth', cloud:'cloud', network:'network', model:'model',
    behavior:'behavior', debug:'debug',
    trigger:'trigger', core:'core', messaging:'messaging', productivity:'productivity',
    database:'database', ai:'ai', devops:'devops', files:'files', utils:'utils',
    editing:'editing', search:'search', git:'git', terminal:'terminal',
    view:'view', extensions:'extensions',
  };
  return 'badge-' + (map[cat] || 'general');
}

// ===== RENDER COMMANDS =====
function renderCommands(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.commands, q, cat, 'cat',
    ['cmd', 'desc_ru', 'desc_en', 'example', 'catLabel']);
  const tbody = document.getElementById('commands-tbody');
  if (!tbody) return;

  tbody.innerHTML = data.map(r => `
    <tr>
      <td>
        <code class="cmd">${highlight(r.cmd, q)}</code>
        <button class="copy-btn" data-copy="${r.cmd}" title="Copy" style="margin-left:4px">⎘</button>
      </td>
      <td><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></td>
      <td class="desc-cell">
        <div class="desc-text">${highlight(lang === 'en' ? r.desc_en : r.desc_ru, q)}</div>
      </td>
      <td class="example-cell">
        ${r.example ? `<code class="cmd" style="color:var(--color-text-muted);font-size:0.78em">${highlight(r.example, q)}</code>` : ''}
      </td>
    </tr>`).join('');

  updateResultsInfo(document.getElementById('commands-results'), data.length, STATE.data.commands.length, lang);
  showEmptyState(document.getElementById('commands-empty'), data.length === 0);
  bindCopyBtns(tbody);
}

// ===== RENDER FLAGS =====
function renderFlags(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.flags, q, cat, 'cat',
    ['flag', 'desc_ru', 'desc_en', 'example', 'catLabel']);
  const tbody = document.getElementById('flags-tbody');
  if (!tbody) return;

  tbody.innerHTML = data.map(r => `
    <tr>
      <td>
        <code class="cmd cmd-blue">${highlight(r.flag, q)}</code>
        <button class="copy-btn" data-copy="${r.flag.split(' ')[0]}" title="Copy" style="margin-left:4px">⎘</button>
      </td>
      <td><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></td>
      <td class="desc-cell"><div class="desc-text">${highlight(lang === 'en' ? r.desc_en : r.desc_ru, q)}</div></td>
      <td class="example-cell">
        ${r.example ? `<code class="cmd" style="color:var(--color-text-muted);font-size:0.78em">${highlight(r.example, q)}</code>` : ''}
      </td>
    </tr>`).join('');

  updateResultsInfo(document.getElementById('flags-results'), data.length, STATE.data.flags.length, lang);
  showEmptyState(document.getElementById('flags-empty'), data.length === 0);
  bindCopyBtns(tbody);
}

// ===== RENDER KEYBINDINGS =====
function renderKeys(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.keybindings, q, cat, 'cat',
    ['keys', 'action_ru', 'action_en', 'desc_ru', 'desc_en', 'catLabel']);
  const tbody = document.getElementById('keys-tbody');
  if (!tbody) return;

  tbody.innerHTML = data.map(r => `
    <tr>
      <td><kbd class="kbd">${highlight(r.keys || '', q)}</kbd></td>
      <td><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></td>
      <td><strong>${highlight(lang === 'en' ? r.action_en : r.action_ru, q)}</strong></td>
      <td class="desc-cell"><div class="desc-text">${highlight(lang === 'en' ? r.desc_en : r.desc_ru, q)}</div></td>
    </tr>`).join('');

  updateResultsInfo(document.getElementById('keys-results'), data.length, STATE.data.keybindings.length, lang);
  showEmptyState(document.getElementById('keys-empty'), data.length === 0);
}

// ===== RENDER PERMISSIONS =====
function renderPermissions() {
  const lang = I18N.lang;
  const grid = document.getElementById('permissions-grid');
  if (!grid) return;
  const colorMap = { blue:'var(--color-blue)', green:'var(--color-accent)', purple:'var(--color-purple)', yellow:'var(--color-yellow)', red:'var(--color-red)', orange:'var(--color-orange)' };

  grid.innerHTML = STATE.data.permissions.map(m => `
    <div class="mode-card mode-${m.id}">
      <div class="mode-name" style="color:${colorMap[m.color]||'var(--color-text)'}">${m.name}</div>
      <div class="mode-desc">${lang === 'en' ? m.desc_en : m.desc_ru}</div>
      <div style="margin-bottom:var(--space-3)">
        <code class="cmd" style="font-size:0.78em;color:var(--color-text-muted)">${m.cmd}</code>
      </div>
      <div class="mode-tags">
        ${m.shortcut && m.shortcut !== '–' ? `<span class="mode-tag mode-shortcut">⌨ ${m.shortcut}</span>` : ''}
        ${(lang === 'en' ? m.uses_en : m.uses_ru).map(u => `<span class="mode-tag">${u}</span>`).join('')}
      </div>
    </div>`).join('');
}

// ===== RENDER HOOKS =====
function renderHooks(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.hooks, q, cat, 'cat',
    ['event', 'when_ru', 'when_en', 'example_ru', 'example_en', 'catLabel']);
  const tbody = document.getElementById('hooks-tbody');
  if (!tbody) return;

  tbody.innerHTML = data.map(r => `
    <tr>
      <td><code class="cmd cmd-orange">${highlight(r.event, q)}</code></td>
      <td><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></td>
      <td class="desc-cell"><div class="desc-text">${highlight(lang === 'en' ? r.when_en : r.when_ru, q)}</div></td>
      <td class="${r.canBlock ? 'can-block-yes' : 'can-block-no'}">${r.canBlock ? (lang === 'en' ? '✓ Yes' : '✓ Да') : '—'}</td>
      <td class="desc-cell"><div class="desc-text">${highlight(lang === 'en' ? r.example_en : r.example_ru, q)}</div></td>
    </tr>`).join('');

  updateResultsInfo(document.getElementById('hooks-results'), data.length, STATE.data.hooks.length, lang);
  showEmptyState(document.getElementById('hooks-empty'), data.length === 0);
}

// ===== RENDER ENV =====
function renderEnv(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.env, q, cat, 'cat',
    ['name', 'desc_ru', 'desc_en', 'example', 'catLabel']);
  const grid = document.getElementById('env-grid');
  if (!grid) return;

  grid.innerHTML = data.map(r => `
    <div class="env-card">
      <div class="env-name">${highlight(r.name, q)}</div>
      <div class="env-desc">${highlight(lang === 'en' ? r.desc_en : r.desc_ru, q)}</div>
      ${r.example ? `<div class="env-example">${highlight(r.example, q)}</div>` : ''}
      <div style="margin-top:var(--space-2)"><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></div>
    </div>`).join('');

  updateResultsInfo(document.getElementById('env-results'), data.length, STATE.data.env.length, lang);
  showEmptyState(document.getElementById('env-empty'), data.length === 0);
}

// ===== RENDER FILES =====
function renderFiles() {
  const lang = I18N.lang;
  const tbody = document.getElementById('files-tbody');
  if (!tbody) return;
  const scopeColors = {
    'User Global': 'var(--color-blue)', 'Runtime': 'var(--color-yellow)',
    'Project Shared': 'var(--color-accent)', 'Project Local': 'var(--color-orange)',
    'Project': 'var(--color-text-muted)', 'Project Root': 'var(--color-purple)'
  };
  tbody.innerHTML = STATE.data.files.map(r => `
    <tr>
      <td><code class="cmd">${r.path}</code></td>
      <td><span style="color:${scopeColors[r.scope]||'var(--color-text-muted)'};font-size:var(--text-xs);font-weight:600">${lang === 'en' ? r.scope : (r.scope_ru || r.scope)}</span></td>
      <td>${lang === 'en' ? r.desc_en : r.desc_ru}</td>
    </tr>`).join('');
}

// ===== RENDER MODELS =====
function renderModels() {
  const lang = I18N.lang;
  const tbody = document.getElementById('models-tbody');
  if (!tbody) return;
  const colorMap = { purple: 'var(--color-purple)', blue: 'var(--color-blue)', green: 'var(--color-accent)' };
  tbody.innerHTML = STATE.data.models.map(m => `
    <tr>
      <td>
        <code class="cmd" style="color:${colorMap[m.color]||'var(--color-text)'}">${m.alias}</code>
        / ${m.id}
        ${m.isNew ? '<span class="new-tag">NEW</span>' : ''}
      </td>
      <td><strong>${m.inputPrice}</strong> / M</td>
      <td><strong>${m.outputPrice}</strong> / M</td>
      <td>${lang === 'en' ? m.context_en : m.context}</td>
      <td>${lang === 'en' ? m.useCase_en : m.useCase_ru}</td>
    </tr>`).join('');
}

// ===== RENDER VSCODE =====
function renderVscode(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.vscode, q, cat, 'cat',
    ['name', 'shortcut', 'desc_ru', 'desc_en', 'catLabel']);
  const tbody = document.getElementById('vscode-tbody');
  if (!tbody) return;

  tbody.innerHTML = data.map(r => `
    <tr>
      <td><strong>${highlight(r.name, q)}</strong></td>
      <td>${r.shortcut ? `<kbd class="kbd">${highlight(r.shortcut, q)}</kbd>` : '—'}</td>
      <td><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></td>
      <td class="desc-cell"><div class="desc-text">${highlight(lang === 'en' ? r.desc_en : r.desc_ru, q)}</div></td>
    </tr>`).join('');

  updateResultsInfo(document.getElementById('vscode-results'), data.length, STATE.data.vscode.length, lang);
  showEmptyState(document.getElementById('vscode-empty'), data.length === 0);
}

// ===== RENDER N8N =====
function renderN8n(q = '', cat = 'all') {
  const lang = I18N.lang;
  const data = filterData(STATE.data.n8n, q, cat, 'cat',
    ['name', 'desc_ru', 'desc_en', 'catLabel']);
  const tbody = document.getElementById('n8n-tbody');
  if (!tbody) return;

  tbody.innerHTML = data.map(r => `
    <tr>
      <td><strong>${highlight(r.name, q)}</strong></td>
      <td><span class="badge ${badgeClass(r.cat)}">${r.catLabel}</span></td>
      <td class="desc-cell"><div class="desc-text">${highlight(lang === 'en' ? r.desc_en : r.desc_ru, q)}</div></td>
    </tr>`).join('');

  updateResultsInfo(document.getElementById('n8n-results'), data.length, STATE.data.n8n.length, lang);
  showEmptyState(document.getElementById('n8n-empty'), data.length === 0);
}

// ===== FILTERS SETUP =====
function setupFilters() {
  // Commands
  buildFilterChips(document.getElementById('commands-filter'), STATE.data.commands, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.commands.cat = cat; renderCommands(STATE.filters.commands.q, cat); });

  // Flags
  buildFilterChips(document.getElementById('flags-filter'), STATE.data.flags, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.flags.cat = cat; renderFlags(STATE.filters.flags.q, cat); });

  // Keys
  buildFilterChips(document.getElementById('keys-filter'), STATE.data.keybindings, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.keys.cat = cat; renderKeys(STATE.filters.keys.q, cat); });

  // Hooks
  buildFilterChips(document.getElementById('hooks-filter'), STATE.data.hooks, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.hooks.cat = cat; renderHooks(STATE.filters.hooks.q, cat); });

  // Env
  buildFilterChips(document.getElementById('env-filter'), STATE.data.env, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.env.cat = cat; renderEnv(STATE.filters.env.q, cat); });

  // VS Code
  buildFilterChips(document.getElementById('vscode-filter'), STATE.data.vscode, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.vscode.cat = cat; renderVscode(STATE.filters.vscode.q, cat); });

  // n8n
  buildFilterChips(document.getElementById('n8n-filter'), STATE.data.n8n, 'cat', 'catLabel', 'all',
    cat => { STATE.filters.n8n.cat = cat; renderN8n(STATE.filters.n8n.q, cat); });
}

// ===== GLOBAL SEARCH =====
function setupSearch() {
  const input = document.getElementById('global-search');
  if (!input) return;

  // Read URL param
  const params = new URLSearchParams(location.search);
  const initQ = params.get('q') || '';
  if (initQ) input.value = initQ;

  const doSearch = debounce(q => {
    q = q.trim();
    // Update URL
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);

    // Apply to all sections
    STATE.filters.commands.q = q; renderCommands(q, STATE.filters.commands.cat);
    STATE.filters.flags.q    = q; renderFlags(q, STATE.filters.flags.cat);
    STATE.filters.keys.q     = q; renderKeys(q, STATE.filters.keys.cat);
    STATE.filters.hooks.q    = q; renderHooks(q, STATE.filters.hooks.cat);
    STATE.filters.env.q      = q; renderEnv(q, STATE.filters.env.cat);
    STATE.filters.vscode.q   = q; renderVscode(q, STATE.filters.vscode.cat);
    STATE.filters.n8n.q      = q; renderN8n(q, STATE.filters.n8n.cat);
  }, 150);

  input.addEventListener('input', e => doSearch(e.target.value));

  // Ctrl+K focus
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      input.focus(); input.select();
    }
    if (e.key === 'Escape' && document.activeElement === input) {
      input.blur();
      input.value = '';
      doSearch('');
    }
  });

  if (initQ) doSearch(initQ);
}

// ===== COPY BUTTONS =====
function bindCopyBtns(root = document) {
  root.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = '✓';
        setTimeout(() => { btn.textContent = '⎘'; }, 1200);
        showToast(I18N.lang === 'en' ? 'Copied!' : 'Скопировано!');
      } catch {}
    });
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

// ===== THEME =====
function setupTheme() {
  const btn = document.getElementById('theme-toggle');
  const saved = localStorage.getItem('theme');
  const theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(theme);

  if (btn) btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  document.dispatchEvent(new Event('themechange'));
}

// ===== LANGUAGE SWITCH =====
function setupLang() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await I18N.load(btn.dataset.lang);
      // Re-render all i18n-aware sections
      renderAll();
      document.dispatchEvent(new Event('langchange'));
      // Update URL
      const url = new URL(location.href);
      url.searchParams.set('lang', btn.dataset.lang);
      history.replaceState(null, '', url);
    });
  });

  // Restore from URL
  const params = new URLSearchParams(location.search);
  const langParam = params.get('lang');
  if (langParam && (langParam === 'ru' || langParam === 'en')) {
    I18N.load(langParam);
  }
}

// ===== RENDER ALL =====
function renderAll() {
  renderMetrics();
  renderCommands(STATE.filters.commands.q, STATE.filters.commands.cat);
  renderFlags(STATE.filters.flags.q, STATE.filters.flags.cat);
  renderKeys(STATE.filters.keys.q, STATE.filters.keys.cat);
  renderPermissions();
  renderHooks(STATE.filters.hooks.q, STATE.filters.hooks.cat);
  renderEnv(STATE.filters.env.q, STATE.filters.env.cat);
  renderFiles();
  renderModels();
  renderVscode(STATE.filters.vscode.q, STATE.filters.vscode.cat);
  renderN8n(STATE.filters.n8n.q, STATE.filters.n8n.cat);
}

// ===== NAV ACTIVE =====
function setupNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-20% 0px -60% 0px' });

  sections.forEach(s => obs.observe(s));
}

// ===== INIT =====
async function init() {
  setupTheme();
  await I18N.init();
  await loadAll();

  renderAll();
  setupFilters();
  setupSearch();
  setupLang();
  setupNavHighlight();
  bindCopyBtns();

  await initDonate(STATE.config, () => I18N.lang);

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
