const CACHE = 'ref-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/assets/css/styles.css',
  '/assets/js/app.js',
  '/assets/js/i18n.js',
  '/assets/js/search.js',
  '/assets/js/donate.js',
  '/config.json',
  '/i18n/ru.json',
  '/i18n/en.json',
  '/data/claude-commands.json',
  '/data/claude-flags.json',
  '/data/claude-keybindings.json',
  '/data/claude-permissions.json',
  '/data/claude-hooks.json',
  '/data/claude-env.json',
  '/data/claude-files.json',
  '/data/claude-models.json',
  '/data/vscode-commands.json',
  '/data/n8n-nodes.json',
  '/vendor/qrcode.min.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(e.request);
      const fetchPromise = fetch(e.request).then(res => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(() => null);
      return cached || fetchPromise;
    })
  );
});
