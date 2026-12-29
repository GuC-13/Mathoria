const CACHE_NAME = "mathoria-cache-v24";
const ASSETS = ["./", "./index.html", "./lib/jsQR.js"];  // Rest (Figuren, Animationen) wird beim ersten Laden zwischengespeichert

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

// Nur eigene alte Versionen löschen: andere Apps liegen unter derselben Adresse
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("mathoria-cache-") && k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Netz zuerst, bei Offline der Cache
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Nur gültige Antworten speichern, sonst ersetzt z. B. eine Fehlerseite die App im Cache
        if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
