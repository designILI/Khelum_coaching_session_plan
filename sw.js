// Offline support: keeps Khelum Huddle and all drill diagrams on the phone after the first visit.
// Data from Supabase is not cached here; js/api.js keeps its own offline copy.
// Bump VERSION whenever files change so coaches get the update.
const VERSION = "khelum-huddle-v27";
const FILES = ["./", "index.html", "js/config.js", "js/seed.js", "js/api.js", "js/hub.js", "lib/supabase.js", "data/khelum.js", "data/activities.js", "data/topics.js", "data/problems.js", "data/stages.js", "data/concepts.js", "js/helper.js", "manifest.webmanifest", "icons/huddle-mark.svg", "icons/khelum-foundation.png", "icons/kbu-logo.png", "lib/qrcode.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "img/00e3cc6651ce.jpg", "img/048a3aaebb28.jpg", "img/04b5cbdf3e6f.jpg", "img/0e592ce1abb6.jpg", "img/1cc343f3f52e.jpg", "img/1f3cd26851eb.jpg", "img/1f84717fb752.jpg", "img/200a84a26c1c.jpg", "img/241e72b15355.jpg", "img/24a94c7268fb.jpg", "img/270657977341.jpg", "img/2aa11ff2e344.jpg", "img/3360595a264e.jpg", "img/359dae64d1fa.jpg", "img/3a78ad2ee475.jpg", "img/3b82db030463.jpg", "img/43922b26e5ae.jpg", "img/48aced97dec1.jpg", "img/48e4f1aa66bc.jpg", "img/4ab4953ce848.jpg", "img/51e62129c10b.jpg", "img/5b28e39332f5.jpg", "img/5ec060eb3128.jpg", "img/6337cd7ee938.jpg", "img/6414f82c9f7a.jpg", "img/6849bcc60286.jpg", "img/6fb4bb93b205.jpg", "img/77f8ecbd208a.jpg", "img/7944fa003561.jpg", "img/7e32c4f4a9a2.jpg", "img/97066596f926.jpg", "img/9fe0a2c96f54.jpg", "img/a0d256088d4e.jpg", "img/a4d29d1a4b36.jpg", "img/a578e9fae883.jpg", "img/ae4a84490e39.jpg", "img/b58d5ae54781.jpg", "img/bf1e812c015d.jpg", "img/c4f2d907417e.jpg", "img/cec579f12cf3.jpg", "img/d4aa1eca24f6.jpg", "img/d561c14870e6.jpg", "img/d7ab02b9a8cf.jpg", "img/de47d979c032.jpg", "img/draw-1v1-defending.jpg", "img/draw-2v1-2v2-attacking.jpg", "img/draw-2v2-defending.jpg", "img/e799298d5a66.jpg", "img/f2862ccccbc8.jpg", "img/f7ad653063c0.jpg", "img/f82fe3ad7e8c.jpg", "img/ffb10eef3ab7.jpg"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // app files: network first so updates arrive, cache when offline; diagrams: cache first
  if (u.pathname.includes("/img/")) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  } else {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
  }
});
