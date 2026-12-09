/**
 * sw.js — service worker minimum (situs dashboard).
 * Hanya untuk keandalan muat & instalasi PWA (jaringan lebih dulu, cadangan
 * cache untuk berkas statis). Data absensi SELALU lewat jaringan;
 * "mode offline" di luar cakupan (bagian 5 PRD).
 */

var CACHE = 'absensi-dash-shell-v1'; // Tahap 1: situs dashboard terpisah dari aplikasi absensi
var SHELL = [
  './',
  './index.html',
  './styles.css',
  './fonts/plus-jakarta-sans-latin.woff2',
  './fonts/plus-jakarta-sans-latin-ext.woff2',
  './api.js',
  './app.js',
  './peta.js',
  './vendor/maplibre/maplibre-gl.js',
  './vendor/maplibre/maplibre-gl.css',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      // Buang hanya versi lama milik situs ini. Di origin yang sama ada
      // aplikasi absensi dengan cache sendiri (absensi-shell-vN) — jangan ikut
      // terhapus.
      var prefix = CACHE.replace(/-v\d+$/, '');
      return Promise.all(keys.map(function (k) {
        return (k.indexOf(prefix) === 0 && k !== CACHE) ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return; // API selalu POST: biarkan lewat jaringan
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Lingkup situs ini saja (mis. .../dashboard/ bila berbagi origin dengan
  // aplikasi absensi, atau .../ bila dihosting sendiri). Berkas di luar
  // lingkup biar ditangani peramban / service worker lain.
  var dasar = (self.registration && self.registration.scope) || (self.location.origin + '/');
  if (url.href.indexOf(dasar) !== 0) return;

  e.respondWith(
    fetch(req).then(function (res) {
      var salin = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, salin); }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match(req).then(function (ada) {
        return ada || caches.match('./index.html');
      });
    })
  );
});