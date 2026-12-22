// Keeps the whole game on the device, so it opens with no connection.
// Change VERSION with every release. The new copy is fetched in full before it replaces the old one.
const VERSION = 'vt-4.0.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/game.css', 'src/main.js', 'src/engine.js', 'src/content.js', 'src/extras.js', 'src/empire.js', 'src/deals.js', 'src/play.js', 'src/story.js', 'src/art.js', 'src/store.js', 'src/sound.js', 'src/world.js', 'vendor/three.module.min.js', 'vendor/three.core.min.js', 'fonts/lilita.woff2', 'fonts/figtree.woff2', 'fonts/figtree-ext.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('vt-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
