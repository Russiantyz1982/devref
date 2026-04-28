const I18N = {
  _lang: 'ru',
  _dicts: {},

  async load(lang) {
    if (!this._dicts[lang]) {
      const r = await fetch(`i18n/${lang}.json`);
      this._dicts[lang] = await r.json();
    }
    this._lang = lang;
    localStorage.setItem('lang', lang);
    this._apply();
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
  },

  t(key) {
    const d = this._dicts[this._lang] || {};
    return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : key), d);
  },

  get lang() { return this._lang; },

  _apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const val = this.t(key);
      if (val !== key) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      const val = this.t(key);
      if (val !== key) el.placeholder = val;
    });
  },

  init() {
    const saved = localStorage.getItem('lang');
    const browser = navigator.language?.slice(0, 2);
    const lang = saved || (browser === 'en' ? 'en' : 'ru');
    return this.load(lang);
  }
};

export default I18N;
