const SHELL_CACHE = 'torbox-music-shell-v1';
const AUDIO_CACHE = 'torbox-offline-audio-v1';
const SHELL_ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  // Önce çevrimdışı indirilen ses dosyalarını kontrol et
  event.respondWith(
    caches.open(AUDIO_CACHE).then(async (audioCache) => {
      const cachedAudio = await audioCache.match(event.request);
      if (cachedAudio) return cachedAudio;

      const cachedShell = await caches.match(event.request);
      if (cachedShell) return cachedShell;

      return fetch(event.request).catch(() => caches.match('./index.html'));
    })
  );
});
