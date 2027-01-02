// Service worker de la app de parada. Primero la copia guardada, para que abra
// al instante y sin cobertura; la versión nueva se baja por detrás.
// Sube VERSION cada vez que cambie cualquier fichero.
const PREFIJO = "parada-";
const VERSION = PREFIJO + "v1";
const ASSETS = ["./", "index.html", "estilos.css", "config.js", "protocolo.js", "contenido.js", "app.js", "manifest.json",
  "icono-180.png", "icono-192.png", "icono-512.png", "../fuentes/red-hat-display.woff2", "../fuentes/red-hat-text.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  // Solo se borran las cachés propias: la app de ECMO comparte dominio.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // ignoreSearch: el QR añade ?u=ubicación a la dirección.
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
