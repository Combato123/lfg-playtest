/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 LAUNCH PWA SERVICE WORKER (?v=251)
 * File: lfg_sw.js
 * Pure 7-bit ASCII. Purges stale ?v=236-?v=250 caches on activate, bypasses
 * Service Worker cache interception on streaming audio (.mp3/.ogg/.wav & HTTP
 * Range requests) so shuffled music never stalls mid-track, and uses
 * cache: 'no-cache' on HTML/JS/JSON so script updates load immediately.
 * ============================================================================ */
var LFG_CACHE_NAME = 'lfg-six-lands-pwa-v251';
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

  /* Let browser native media streaming handle Range requests & audio files
   * directly so HTML5 Audio never stalls or drops out mid-song on 206 slices! */
  if (
    req.headers.has('range') ||
    path.endsWith('.mp3') ||
    path.endsWith('.ogg') ||
    path.endsWith('.wav')
  ) {
    return;
  }

  var isHeavyImmutableAsset = (
    path.endsWith('.glb') ||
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

  var revalidateReq = new Request(req.url, {
    method: 'GET',
    headers: req.headers,
    mode: req.mode === 'navigate' ? 'same-origin' : req.mode,
    credentials: req.credentials,
    cache: 'no-cache'
  });

  event.respondWith(
    fetch(revalidateReq).then(function (netRes) {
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
