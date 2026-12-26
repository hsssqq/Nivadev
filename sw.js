// Service worker: оболочка приложения кэшируется сразу, страницы книги — по мере чтения (cache-first).
const SHELL = "niva-shell-v9";
const PAGES = "niva-pages-v1";
const SHELL_FILES = ["./", "index.html", "css/app.css", "js/app.js", "js/specs.js", "js/model3d.js", "js/showroom.js", "vendor/three.module.min.js", "vendor/OrbitControls.js",
  "data/toc.json", "data/pages.json", "data/regulation.json", "data/torque.json", "manifest.webmanifest", "icons/icon.svg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL && k !== PAGES).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.url.includes("/pages/");
  e.respondWith(caches.match(req).then((hit) => {
    if (hit) return hit;
    return fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(isPage ? PAGES : SHELL).then((c) => c.put(req, copy)); }
      return res;
    });
  }));
});
