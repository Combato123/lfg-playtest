/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 LAUNCH PWA SERVICE WORKER (OFFLINE ASSET CACHE)
 * File: lfg_sw.js
 * Strategy:
 *  - Network-First with Offline Cache Fallback for HTML & JS (?v=233+ updates
 *    arrive immediately when online, while remaining playable offline).
 *  - Fresh reload seeding on CORE_PRECACHE install so stale HTTP disk cache
 *    never seeds old index.html, with './index.html' navigation fallback offline.
 *  - Cache-First for immutable heavy binary .glb 3D rigs, SVG crests & MP3 music
 *    so repeat loads on Mobile & PC run with zero network stutter!
 * Pure 7-bit ASCII.
 * ============================================================================ */
var LFG_CACHE_NAME = 'lfg-six-lands-pwa-v233';
var CORE_PRECACHE = [
  './',
  './index.html',
  './manifest.json'
];

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(LFG_CACHE_NAME).then(function (cache) {
      return Promise.all(
        CORE_PRECACHE.map(function (urlStr) {
          return fetch(new Request(urlStr, { cache: 'reload' })).then(function (res) {
            if (res && res.status === 200) {
              return cache.put(urlStr, res);
            }
          }).catch(function () {
            return cache.add(urlStr).catch(function () {});
          });
        })
      );
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) {
          if (k !== LFG_CACHE_NAME && k.indexOf('lfg-six-lands-pwa-') === 0) {
            return caches.delete(k);
          }
          return Promise.resolve();
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var path = url.pathname.toLowerCase();
  var isHeavyImmutableAsset = (
    path.endsWith('.glb') ||
    path.endsWith('.mp3') ||
    path.endsWith('.ogg') ||
    path.endsWith('.wav') ||
    path.endsWith('.png') ||
    path.endsWith('.jpg') ||
    path.endsWith('.svg')
  );

  if (isHeavyImmutableAsset) {
    event.respondWith(
      caches.open(LFG_CACHE_NAME).then(function (cache) {
        return cache.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (netRes) {
            if (netRes && netRes.status === 200) {
              cache.put(req, netRes.clone());
            }
            return netRes;
          });
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req).then(function (netRes) {
      if (netRes && netRes.status === 200) {
        var copy = netRes.clone();
        caches.open(LFG_CACHE_NAME).then(function (cache) { cache.put(req, copy); });
      }
      return netRes;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: false }).then(function (exactHit) {
        if (exactHit) return exactHit;
        if (req.mode === 'navigate' || path.endsWith('/') || path.endsWith('/index.html')) {
          return caches.match('./index.html');
        }
        return caches.match(req, { ignoreSearch: true });
      });
    })
  );
});
