// Yeni sürüm yüklerken numarayı artırın.
const AD = 'winora-16';
const DOSYA = ['./', 'config.js', 'arma.js', 'veri.js', 'ornek.js', 'canli.js', 'akis.js', 'cizim.js', 'site.js', 'uygulama.js', 'analiz.js', 'kulup.js', 'hareket.js', 'yonetim.js', 'baslat.js', 'yazi/archivo-latin-wdth-normal.woff2', 'yazi/archivo-latin-ext-wdth-normal.woff2', 'logo.webp', 'icon-192.png', 'ed-atg.webp', 'ed-dhaka.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYA))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== AD).map(x => caches.delete(x))))); self.clients.claim(); });
// Önce internet, bağlantı yoksa kayıtlı kopya. Yalnızca uygulamanın kendi dosyaları saklanır.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(AD).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./'))));
});
