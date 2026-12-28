/* 중국여행 트래커 서비스워커 — 홈 화면 설치와 오프라인 실행용.
   페이지를 크게 고치면 아래 CACHE 버전 숫자를 올려주세요. */
var CACHE = "jaeyuntracker-v9";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=3",
  "./icon.svg?v=3",
  "./icon-dark-192.png",
  "./icon-dark-512.png",
  "./icon-dark-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          return key.startsWith("jaeyuntracker-") && key !== CACHE ? caches.delete(key) : null;
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

/* 캐시를 먼저 보여주고, 뒤에서 새 버전을 받아 다음 실행에 반영 */
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      var network = fetch(event.request).then(function (response) {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      }).catch(function () {
        if (event.request.mode === "navigate") return caches.match("./index.html");
        return cached;
      });
      return cached || network;
    })
  );
});
