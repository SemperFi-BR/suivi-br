// Toujours la version en ligne d'abord ; la derniere version recue sert quand il n'y a pas de connexion.
const CACHE = 'suivi-br-v1';
const FICHIERS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('suivi-br-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request.url, {cache: 'no-cache'}).then(r => {
    if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(cle, copie))); }
    return r;
  }).catch(() => caches.match(cle).then(r => r || Response.error())));
});
