/* Scan nota belanja (DEMO). Alur: foto nota → lagi baca → cek hasil → simpan.
   Belum nyambung ke Gemini: hasil bacanya selalu nota contoh di bawah. Nanti bagian `read()` diganti
   panggilan ke Apps Script (yang nyimpen kunci Gemini), bentuk datanya sama dengan SAMPLE.
   Butuh shared.js (window.S). Dipasang per desain: <script src="../scan.js"> sebelum shared.js. */
(function () {
  const SAMPLE = {
    store: 'Borma Dago', date: '2026-06-11', discount: 5000, total: 204800,
    items: [
      { name: 'Minyak goreng Bimoli 2 L', price: 39900, cat: 'Belanja Bulanan' },
      { name: 'Telur ayam 1 kg', price: 28500, cat: 'Meal Plan' },
      { name: 'Beras 5 kg', price: 74000, cat: 'Belanja Bulanan' },
      { name: 'Wortel 500 g', price: 8900, cat: 'Meal Plan' },
      { name: 'Sunlight 755 ml', price: 16500, cat: 'Belanja Bulanan' },
      { name: 'Tisu Paseo 250 s × 2', price: 27800, cat: 'Belanja Bulanan' },
      { name: 'Kopi Kapal Api 10 s', price: 14200, cat: 'Jajan' },
    ],
  };

  /* gambar nota contoh (SVG), biar demo bisa jalan tanpa kamera */
  function receiptSVG() {
    const L = [['BORMA DAGO', 'c'], ['Jl. Ir. H. Juanda 141 Bandung', 'c'], ['11/06/2026  19:42   KSR 03', 'c'], ['-'.repeat(32)]];
    const row = (a, b) => [a.padEnd(32 - b.length) + b];
    [['MINYAK GRG BIMOLI 2L', '39.900'], ['TELUR AYAM 1KG', '28.500'], ['BERAS SLYP 5KG', '74.000'], ['WORTEL 500G', '8.900'],
      ['SUNLIGHT 755ML', '16.500'], ['PASEO TISU 250S x2', '27.800'], ['KOPI KAPAL API 10S', '14.200']].forEach(r => L.push(row(...r)));
    L.push(['-'.repeat(32)], row('SUBTOTAL', '209.800'), row('DISKON MEMBER', '-5.000'), row('TOTAL', '204.800'), row('TUNAI', '210.000'), row('KEMBALI', '5.200'), ['-'.repeat(32)], ['TERIMA KASIH', 'c'], ['BELANJA HEMAT DI BORMA', 'c']);
    const lh = 17, top = 34, h = top + L.length * lh + 40;
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const txt = L.map(([s, al], i) => `<text x="${al === 'c' ? 150 : 14}" y="${top + i * lh}" ${al === 'c' ? 'text-anchor="middle"' : ''} ${/TOTAL$|^TOTAL/.test(s) || i === 0 ? 'font-weight="700"' : ''} xml:space="preserve">${esc(s)}</text>`).join('');
    let zig = ''; for (let x = 0; x <= 300; x += 12) zig += `L${x} ${h - (x / 12 % 2 ? 0 : 8)} `;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 ${h}" width="300" height="${h}"><path d="M0 0H300V${h - 8} ${zig}L0 ${h - 8}Z" fill="#fbfaf5"/><g font-family="Courier New, monospace" font-size="13.2" fill="#2b2a27">${txt}</g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const ICON = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  };
  const ic = n => `<svg class="sc-ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const kcat = (n, w, cls) => window.CATS ? `<img class="kcat sc-cat ${cls || ''}" src="${window.CATS.base}${n}.png" alt="" aria-hidden="true" width="${w}" decoding="async">` : '';
  const num = v => parseInt(String(v).replace(/\D/g, ''), 10) || 0;
  const dots = n => n.toLocaleString('id-ID');
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let wrap = null, lastFocus = null, timer = null, st = null;

  function open(opts = {}) {
    if (wrap) return;
    lastFocus = document.activeElement;
    st = { who: opts.who || 'Nadhir', photo: null, own: false, data: null, mode: 'satu', cat: null };
    wrap = document.createElement('div');
    wrap.className = 's-wrap sc-wrap';
    wrap.innerHTML = `<div class="s-scrim" data-close></div><div class="s-sheet sc-sheet" role="dialog" aria-modal="true" aria-labelledby="sc-title"></div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', onClick);
    wrap.addEventListener('change', onChange);
    wrap.addEventListener('input', onInput);
    wrap.addEventListener('focusout', onBlur);
    wrap.addEventListener('keydown', onKey);
    document.addEventListener('keydown', onEsc, true);
    stepAmbil();
    requestAnimationFrame(() => wrap.classList.add('on'));
  }
  function close() {
    if (!wrap) return; clearTimeout(timer);
    const w = wrap; wrap = null; document.removeEventListener('keydown', onEsc, true);
    w.classList.remove('on'); setTimeout(() => w.remove(), 320);
    if (st && st.own && st.photo) URL.revokeObjectURL(st.photo);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  const sheet = () => wrap.querySelector('.sc-sheet');
  function paint(html, focusSel) {
    const s = sheet(); s.innerHTML = `<div class="s-grab" aria-hidden="true"></div>${html}`; s.scrollTop = 0;
    s.classList.remove('sc-in'); void s.offsetWidth; s.classList.add('sc-in');
    setTimeout(() => { const f = wrap && wrap.querySelector(focusSel || '.sc-top button'); f && f.focus(); }, 60);
  }
  const head = (title, back) => `<div class="s-head sc-top">${back ? `<button type="button" class="s-x sc-back" data-go="${back}" aria-label="Kembali">${ic('back')}</button>` : ''}<h2 id="sc-title">${title}</h2>
    <button type="button" class="s-x" data-close aria-label="Tutup scan nota">${ic('x')}</button></div>`;

  /* 1. ambil foto */
  function stepAmbil() {
    paint(`${head('Scan nota')}
      <div class="sc-frame sc-guide" aria-hidden="true"><i></i><i></i><i></i><i></i>${kcat('ngintip', 70, 'sc-cat-peek')}
        <p>Taruh nota di meja, foto dari atas. Semua tepi masuk, di tempat yang terang.</p></div>
      <label class="s-save sc-btn">${ic('cam')} Buka kamera<input class="sr-only" type="file" accept="image/*" capture="environment" data-file></label>
      <label class="sc-btn2">${ic('img')} Pilih dari galeri<input class="sr-only" type="file" accept="image/*" data-file></label>
      <div class="sc-demo"><p>Coba tanpa foto (demo):</p><div><button type="button" class="sc-chip" data-demo="ok">Nota contoh</button><button type="button" class="sc-chip" data-demo="buram">Nota buram</button></div></div>`);
  }

  /* 2. lagi baca */
  function stepBaca(fail) {
    const steps = ['Nama toko dan tanggal', 'Daftar barang', 'Total dan diskon'];
    paint(`${head('Lagi baca nota…')}
      <div class="sc-frame sc-reading ${fail ? 'blur' : ''}"><img src="${st.photo}" alt="Foto nota yang lagi dibaca"><span class="sc-line" aria-hidden="true"></span></div>
      <div class="sc-readrow"><ol class="sc-steps" aria-live="polite">${steps.map(s => `<li>${ic('check')}<span>${s}</span></li>`).join('')}</ol>${window.CAPY ? `<img class="kcat kcapy sc-capy" src="${window.CAPY.base}bingung.png" alt="" aria-hidden="true" width="72" height="70">` : ''}</div>
      <p class="sc-hint">Biasanya 2 sampai 5 detik. Fotonya dikirim ke Gemini lewat jembatan sheet kamu.</p>
      <button type="button" class="sc-btn2" data-go="ambil">Batal</button>`, '.sc-btn2');
    const li = [...wrap.querySelectorAll('.sc-steps li')]; let i = 0;
    const tick = () => {
      if (!wrap) return;
      if (fail && i === 1) return stepGagal();
      if (i < li.length) { li[i].classList.add('done'); i++; timer = setTimeout(tick, reduce() ? 250 : 750); }
      else { st.data = JSON.parse(JSON.stringify(SAMPLE)); st.cat = topCat(); stepCek(); }
    };
    timer = setTimeout(tick, reduce() ? 250 : 700);
  }

  /* 3a. gagal */
  function stepGagal() {
    paint(`${head('Scan nota')}
      <div class="sc-fail">${kcat('huft', 96)}<h3>Notanya belum kebaca</h3>
        <p>Fotonya kemungkinan buram, gelap, atau notanya kelipat. Coba foto ulang di tempat terang, atau isi manual aja.</p></div>
      <button type="button" class="s-save sc-btn" data-go="ambil">${ic('cam')} Foto ulang</button>
      <button type="button" class="sc-btn2" data-manual>Isi manual</button>`, '.sc-btn');
  }

  /* 3b. cek hasil */
  const itemsSum = () => st.data.items.reduce((s, it) => s + it.price, 0);
  function topCat() { const m = groups(); return Object.keys(m).sort((a, b) => m[b] - m[a])[0] || 'Belanja Bulanan'; }
  function groups() { const m = {}; st.data.items.forEach(it => { m[it.cat] = (m[it.cat] || 0) + it.price; }); return m; }
  /* diskon dibagi rata sesuai porsi tiap kategori, sisa pembulatan ke kategori terakhir */
  function splitRows() {
    const g = groups(), keys = Object.keys(g), sub = itemsSum() || 1, total = st.data.total; let used = 0;
    return keys.map((k, i) => { const v = i === keys.length - 1 ? total - used : Math.round(g[k] / sub * total); used += v; return { cat: k, amount: v }; });
  }
  function stepCek() {
    const d = st.data;
    paint(`${head('Cek hasil scan', 'ambil')}
      <div class="sc-meta"><button type="button" class="sc-thumb" data-zoom aria-label="Lihat foto nota lebih besar"><img src="${st.photo}" alt=""></button>
        <div class="sc-fields"><label class="s-lbl" for="sc-store">Toko</label><input id="sc-store" class="s-note" data-f="store" value="${S.esc(d.store)}" autocomplete="off">
          <label class="s-lbl" for="sc-date">Tanggal di nota</label><input id="sc-date" class="s-note" type="date" data-f="date" value="${d.date}"></div></div>
      ${st.own ? `<p class="sc-flag">Demo: isinya contoh nota Borma, bukan hasil baca fotomu. Nanti dibaca Gemini beneran.</p>` : ''}
      <div class="sc-total"><label for="sc-total">Total di nota</label><div><span>Rp</span><input id="sc-total" class="num" inputmode="numeric" data-f="total" value="${dots(d.total)}" autocomplete="off"></div></div>
      <div class="sc-check" aria-live="polite"></div>
      <p class="s-lbl" id="sc-ml">Dicatat jadi</p>
      <div class="s-seg sc-mode" role="radiogroup" aria-labelledby="sc-ml"><button type="button" role="radio" data-mode="satu">1 catatan</button><button type="button" role="radio" data-mode="pisah">Pisah per kategori</button></div>
      <div class="sc-modebox"></div>
      <div class="sc-ih"><p class="s-lbl">Barang di nota</p><span class="sc-count"></span></div>
      <ul class="sc-items"></ul>
      <button type="button" class="sc-add" data-additem>${ic('plus')} Tambah barang yang kelewat</button>
      <div class="s-who"><span class="s-lbl" id="sc-wl">Dicatat oleh</span><div class="s-seg s-seg-sm" role="radiogroup" aria-labelledby="sc-wl">
        <button type="button" role="radio" data-who="Nadhir">Nadhir</button><button type="button" role="radio" data-who="Hilda">Hilda</button></div></div>
      <button type="button" class="s-save sc-save" data-save></button>`, '#sc-title');
    renderItems(); refresh();
  }
  function renderItems() {
    const opts = c => S.CATS.map(x => `<option ${x === c ? 'selected' : ''}>${x}</option>`).join('');
    wrap.querySelector('.sc-items').innerHTML = st.data.items.map((it, i) => `<li class="sc-item" data-i="${i}">
      <input class="sc-name" data-k="name" value="${S.esc(it.name)}" aria-label="Nama barang ${i + 1}" autocomplete="off">
      <div class="sc-pr"><span>Rp</span><input class="num" inputmode="numeric" data-k="price" value="${dots(it.price)}" aria-label="Harga ${S.esc(it.name)}" autocomplete="off"></div>
      <select class="sc-sel" data-k="cat" aria-label="Kategori ${S.esc(it.name)}">${opts(it.cat)}</select>
      <button type="button" class="sc-del" data-del="${i}" aria-label="Hapus ${S.esc(it.name)}">${ic('trash')}</button></li>`).join('')
      || `<li class="sc-noitem">Nggak ada barang. Total tetap bisa disimpan.</li>`;
  }
  function refresh() {
    const d = st.data, sub = itemsSum(), diff = sub - d.discount - d.total, pisah = st.mode === 'pisah';
    wrap.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === st.mode));
    wrap.querySelectorAll('[data-who]').forEach(b => b.setAttribute('aria-checked', b.dataset.who === st.who));
    wrap.querySelector('.sc-items').classList.toggle('pisah', pisah);
    wrap.querySelector('.sc-count').textContent = `${d.items.length} barang · ${S.rp(sub)}`;
    const ok = !d.items.length || diff === 0;
    wrap.querySelector('.sc-check').innerHTML = !d.items.length ? '' : ok
      ? `<p class="sc-ok">${ic('check')}<span>Cocok: barang ${S.rp(sub)}${d.discount ? ` dikurangi diskon ${S.rp(d.discount)}` : ''} = total.</span></p>`
      : `<p class="sc-warn">${ic('warn')}<span>Jumlah barang ${S.rp(sub)}${d.discount ? ` − diskon ${S.rp(d.discount)}` : ''} beda ${S.rp(Math.abs(diff))} dari total. Cek lagi harga atau totalnya ya.</span></p>`;
    const box = wrap.querySelector('.sc-modebox');
    if (pisah) {
      const rows = splitRows();
      box.innerHTML = `<ul class="sc-split">${rows.map(r => `<li><span>${S.esc(r.cat)}</span><b class="num">${S.rp(r.amount)}</b></li>`).join('')}</ul>
        ${d.discount ? `<p class="sc-hint">Diskon dibagi sesuai porsi tiap kategori. Ganti kategori barang di daftar bawah.</p>` : `<p class="sc-hint">Ganti kategori barang di daftar bawah.</p>`}`;
    } else {
      box.innerHTML = `<div class="s-cats" role="radiogroup" aria-label="Kategori">${S.CATS.map(c => `<button type="button" role="radio" class="s-cat" data-cat="${c}" aria-checked="${c === st.cat}">${c}</button>`).join('')}</div>`;
      const on = box.querySelector('[aria-checked="true"]'); on && on.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    const save = wrap.querySelector('.sc-save'), n = pisah ? splitRows().filter(r => r.amount > 0).length : 1;
    save.disabled = !d.total;
    save.textContent = !d.total ? 'Isi total dulu' : pisah && n > 1 ? `Simpan ${n} catatan · ${S.rp(d.total)}` : `Simpan ${S.rp(d.total)}`;
  }
  function doSave() {
    const d = st.data, store = d.store.trim() || 'Nota belanja', date = d.date || S.today;
    let made = [];
    const src = items => ({ kind: 'scan', store, photo: st.photo, discount: d.discount, items: items.map(it => ({ name: it.name, price: it.price })) });
    st.own = false; /* foto dipakai di detail transaksi, jangan dibuang */
    if (st.mode === 'pisah' && d.items.length) {
      made = splitRows().filter(r => r.amount > 0).map(r => S.add({ amount: r.amount, cat: r.cat, note: `${store} · ${r.cat}`, who: st.who, date, src: src(d.items.filter(it => it.cat === r.cat)) }));
    } else {
      made = [S.add({ amount: d.total, cat: st.cat, note: d.items.length ? `${store} · ${d.items.length} barang` : store, who: st.who, date, src: src(d.items) })];
    }
    close();
    S.toast(made.length > 1 ? `${made.length} catatan dari nota ${store} tersimpan (demo, belum ke sheet)` : `${S.rp(d.total)} · ${made[0].cat} dari nota ${store} tersimpan (demo)`);
  }

  function zoom() {
    const z = document.createElement('div'); z.className = 'sc-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'Foto nota');
    z.innerHTML = `<img src="${st.photo}" alt="Foto nota"><button type="button" class="s-x" aria-label="Tutup foto">${ic('x')}</button>`;
    const prev = document.activeElement, shut = () => { z.remove(); prev && prev.focus(); };
    z.addEventListener('click', shut); z.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } });
    wrap.appendChild(z); z.querySelector('button').focus();
  }

  /* ---------- event ---------- */
  function onClick(e) {
    const t = e.target.closest('button,[data-close]'); if (!t || t.closest('.sc-zoom')) return;
    if (t.hasAttribute('data-close')) return close();
    if (t.dataset.go === 'ambil') { clearTimeout(timer); return stepAmbil(); }
    if (t.dataset.demo) { st.photo = receiptSVG(); st.own = false; return stepBaca(t.dataset.demo === 'buram'); }
    if (t.hasAttribute('data-manual')) { close(); return setTimeout(() => S.openAdd({ cat: 'Belanja Bulanan' }), 340); }
    if (t.hasAttribute('data-zoom')) return zoom();
    if (t.dataset.mode) { st.mode = t.dataset.mode; return refresh(); }
    if (t.dataset.who) { st.who = t.dataset.who; return refresh(); }
    if (t.dataset.cat) { st.cat = t.dataset.cat; return refresh(); }
    if (t.dataset.del != null) {
      const i = +t.dataset.del, gone = st.data.items.splice(i, 1)[0]; renderItems(); refresh();
      const next = wrap.querySelector(`[data-del="${Math.min(i, st.data.items.length - 1)}"]`) || wrap.querySelector('[data-additem]'); next.focus();
      return S.toast(`${gone.name} dihapus dari daftar`);
    }
    if (t.hasAttribute('data-additem')) {
      st.data.items.push({ name: '', price: 0, cat: 'Lain-Lain', auto: true }); renderItems(); refresh();
      const last = wrap.querySelector('.sc-item:last-child .sc-name'); last && last.focus(); return;
    }
    if (t.hasAttribute('data-save')) return doSave();
  }
  function onChange(e) {
    const t = e.target;
    if (t.matches('[data-file]') && t.files && t.files[0]) { st.photo = URL.createObjectURL(t.files[0]); st.own = true; return stepBaca(false); }
    if (t.matches('select[data-k="cat"]')) { const it = st.data.items[+t.closest('.sc-item').dataset.i]; it.cat = t.value; it.auto = false; return refresh(); }
  }
  function onInput(e) {
    const t = e.target, d = st && st.data; if (!d) return;
    if (t.dataset.f === 'store') d.store = t.value;
    else if (t.dataset.f === 'date') d.date = t.value;
    else if (t.dataset.f === 'total') { d.total = num(t.value); refresh(); }
    else if (t.dataset.k === 'name') { /* barang tambahan: kategori ditebak dari nama sampai user milih sendiri */
      const li = t.closest('.sc-item'), it = d.items[+li.dataset.i]; it.name = t.value;
      if (it.auto) { const g = S.guessCat(t.value) || 'Lain-Lain'; if (g !== it.cat) { it.cat = g; li.querySelector('select').value = g; refresh(); } } }
    else if (t.dataset.k === 'price') { d.items[+t.closest('.sc-item').dataset.i].price = num(t.value); refresh(); }
  }
  function onBlur(e) { const t = e.target; if (t.dataset && (t.dataset.f === 'total' || t.dataset.k === 'price')) t.value = dots(num(t.value)); }
  function onEsc(e) { if (e.key === 'Escape' && wrap && !wrap.querySelector('.sc-zoom')) { e.stopPropagation(); close(); } }
  function onKey(e) {
    if (e.target.matches('input')) e.stopPropagation();
    if (e.key !== 'Tab') return;
    const f = [...wrap.querySelectorAll('.sc-sheet button:not([disabled]), .sc-sheet input, .sc-sheet select, .sc-zoom button')].filter(x => !x.classList.contains('sr-only') || x.closest('label'));
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }

  window.SCAN = { open, close, SAMPLE };
})();
