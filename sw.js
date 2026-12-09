/**
 * sw.js — service worker minimum.
 * Hanya untuk keandalan muat & instalasi PWA (jaringan lebih dulu, cadangan
 * cache untuk berkas statis). Data absensi SELALU lewat jaringan;
 * "mode offline" di luar cakupan (bagian 5 PRD).
 */

var CACHE = 'absensi-shell-v20'; // Tahap 20: situs dipecah — app.js karyawan tanpa layar admin (dashboard/ situs terpisah)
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
      // dashboard/ dengan cache sendiri (absensi-dash-shell-vN) — jangan ikut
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
  // Situs dashboard (bila berada di origin sama) punya service worker sendiri
  if (url.pathname.indexOf('/dashboard/') !== -1) return;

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