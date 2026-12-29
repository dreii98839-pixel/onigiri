const CACHE = 'rice-ar-v19';
const scripts = [
  'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js',
  'https://aframe.io/releases/1.5.0/aframe.min.js',
  'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js'
];
const files = ['./', 'index.html', 'ar.html', 'pet.html', 'games.html', 'puzzle.html', 'catch.html', 'gamelook.js', 'gamemusic.js', 'sleep.js', 'lively.js', 'redeem.html',
  'dance.js', 'bars.js', 'care.js', 'protect.js', 'fit.js', 'eating.js', 'furniture.js', 'backgrounds.js', 'bg-bedroom.jpg', 'bg-beach.jpg', 'bg-living.jpg', 'bg-fiesta.jpg', 'bg-school.jpg', 'bg-hallway.jpg', 'pets.js', 'interact.js', 'music.js',
  'https://cdn.jsdelivr.net/gh/hiukim/mind-ar-js@1.2.5/examples/image-tracking/assets/card-example/card.mind'];

// First visit: save everything the page needs
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(files);
  for (const u of scripts) await c.put(u, await fetch(u, { mode: 'no-cors' }));
  self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Online: get the newest copy and save it. Offline: use the saved one.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true, ignoreVary: true })));
});
