/* Kas Rumah: simpan file app di HP biar bisa dibuka tanpa sinyal. Versi ganti tiap build = update otomatis. */
const V = 'kas-rumah-f2e96292dd';
const FILES = ["./", "./aset/capybara/bingung.png", "./aset/capybara/cinta.png", "./aset/capybara/duduk.png", "./aset/capybara/hati.png", "./aset/capybara/malu.png", "./aset/capybara/popcorn.png", "./aset/capybara/senyum.png", "./aset/kucing/amplop.png", "./aset/kucing/bahagia.png", "./aset/kucing/berbinar.png", "./aset/kucing/catatan.png", "./aset/kucing/cinta.png", "./aset/kucing/dadah.png", "./aset/kucing/duduk.png", "./aset/kucing/ekor-hati.png", "./aset/kucing/huft.png", "./aset/kucing/ide.png", "./aset/kucing/jalan.png", "./aset/kucing/jejak.png", "./aset/kucing/kaget.png", "./aset/kucing/kedip.png", "./aset/kucing/keringat.png", "./aset/kucing/lari.png", "./aset/kucing/matahari.png", "./aset/kucing/ngintip.png", "./aset/kucing/ok.png", "./aset/kucing/rebahan.png", "./aset/kucing/senyum.png", "./aset/kucing/telepon.png", "./aset/kucing/tidur.png", "./aset/kucing/tiduran.png", "./bahasa.css", "./bahasa.js", "./dashboard.js", "./dompet-editor.css", "./fonts/DMSans-VariableFont_opsz,wght.ttf", "./ikon/apple-touch-icon.png", "./ikon/ikon-192.png", "./ikon/ikon-512.png", "./ikon/ikon-maskable-512.png", "./index.html", "./manifest.webmanifest", "./scan.css", "./scan.js", "./shared.css", "./shared.js", "./sync.css", "./sync.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') { /* halaman: coba internet dulu (biar dapet versi baru), kalau gagal pakai simpanan */
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put('./', cp)); return r; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; })));
});
