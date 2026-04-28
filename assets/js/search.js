let _timer = null;

export function debounce(fn, ms = 150) {
  return (...args) => {
    clearTimeout(_timer);
    _timer = setTimeout(() => fn(...args), ms);
  };
}

export function highlight(text, q) {
  if (!q) return escapeHtml(text);
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return escapeHtml(text).replace(new RegExp(`(${safe})`, 'gi'), '<mark>$1</mark>');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function filterData(data, q, cat, catField = 'cat', searchFields = []) {
  let result = data;
  if (cat && cat !== 'all') {
    result = result.filter(r => r[catField] === cat);
  }
  if (q) {
    const lq = q.toLowerCase();
    result = result.filter(r =>
      searchFields.some(f => r[f] && String(r[f]).toLowerCase().includes(lq))
    );
  }
  return result;
}

export function buildFilterChips(container, data, catField, catLabelField, currentCat, onChange) {
  const cats = ['all', ...new Set(data.map(r => r[catField]))];
  const labels = { all: null };
  data.forEach(r => { labels[r[catField]] = r[catLabelField]; });

  container.innerHTML = cats.map(c => `
    <button class="filter-chip ${c === (currentCat || 'all') ? 'active' : ''}" data-cat="${c}">
      ${c === 'all' ? '<span data-i18n="filter.all">Все</span>' : escapeHtml(labels[c] || c)}
    </button>
  `).join('');

  container.addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    container.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    onChange(btn.dataset.cat);
  });
}

export function updateResultsInfo(el, shown, total, lang) {
  if (!el) return;
  const of = lang === 'en' ? 'of' : 'из';
  el.innerHTML = `<strong>${shown}</strong> ${of} ${total}`;
}

export function showEmptyState(emptyEl, visible) {
  if (!emptyEl) return;
  emptyEl.classList.toggle('visible', visible);
}
