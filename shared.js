/* Fondasi bersama 10 arah: data contoh, hitungan, panel Catat, toast, state.
   Data contoh = sebagian transaksi tab "Jun" dari sheet Nadhir. Budget dari tab "Jan"
   (tab Jun belum kebaca lengkap). Belum nyambung ke sheet: simpan cuma di memori. */
(function () {
  const CATS = ['Belanja Bulanan', 'Meal Plan', 'Jajan', 'Transport', 'Skincare Hilda',
    'Skincare Nadhir', 'Bekal Nadhir', 'Sedekah', 'Lain-Lain'];
  /* Data contoh cuma ada di prototipe (contoh-data.js). App asli (window.KAS_APP) mulai kosong + tanggal beneran. */
  const C = window.CONTOH || null, APP = !!window.KAS_APP;
  const BUDGET = C ? { ...C.budget } : Object.fromEntries(CATS.map(c => [c, 0]));
  const RAW = C && !APP ? C.tx : [];
  const BILLS = C && !APP ? C.bills : [];
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  const TODAY = C && !APP ? C.today : `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const MONTH = C && !APP ? C.month : now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const DAYS = C && !APP ? C.days : new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const TXKEY = 'kas-data:transaksi:' + (window.KAS_KEY || location.pathname.split('/').pop());
  const params = new URLSearchParams(location.search);
  const MODE = params.get('mode') || 'isi'; // isi | kosong | loading | error
  let uid = 0;
  let saved = null;
  if (APP) { try { saved = JSON.parse(localStorage.getItem(TXKEY)); } catch (e) { saved = null; } }
  const tx = MODE === 'kosong' ? [] : Array.isArray(saved) ? saved.filter(t => t && t.date && typeof t.amount === 'number')
    : RAW.map(r => ({ id: ++uid, date: r[0], note: r[1], amount: r[2], type: r[3], cat: r[4], who: null }));
  tx.forEach(t => { if (t.id > uid) uid = t.id; });
  const inMonth = t => t.date.slice(0, 7) === TODAY.slice(0, 7); /* hitungan bulan ini aja */
  const subs = [];

  const S = {
    CATS, BUDGET, tx, bills: BILLS.map(b => ({ ...b })), mode: MODE,
    month: MONTH, today: TODAY, monthKey: TODAY.slice(0, 7), daysInMonth: DAYS, app: APP, lastAdded: null,
    rp(n) { return 'Rp' + Math.round(n).toLocaleString('id-ID'); },
    short(n) {
      const a = Math.abs(n);
      if (a >= 1e6) return (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
      if (a >= 1e3) return Math.round(n / 1e3).toLocaleString('id-ID') + ' rb';
      return String(n);
    },
    fmtDate(d, long) {
      const dt = new Date(d + 'T00:00:00');
      return dt.toLocaleDateString('id-ID', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
    },
    spending() { return tx.filter(t => t.type === 'Spending' && inMonth(t)); },
    spentBy(cat) { return tx.filter(t => t.type === 'Spending' && t.cat === cat && inMonth(t)).reduce((s, t) => s + t.amount, 0); },
    totalSpend() { return S.spending().reduce((s, t) => s + t.amount, 0); },
    income() { return tx.filter(t => t.type === 'Income' && inMonth(t)).reduce((s, t) => s + t.amount, 0); },
    cicilan() { return tx.filter(t => t.type === 'Cicilan' && inMonth(t)).reduce((s, t) => s + t.amount, 0); },
    billsPaid() { return S.bills.filter(b => b.paid && b.amount).reduce((s, b) => s + b.amount, 0); },
    sisa() { return S.income() - S.totalSpend() - S.cicilan() - S.billsPaid(); },
    daysLeft() { return S.daysInMonth - Number(S.today.slice(8)) + 1; },
    perDay() { return Math.max(0, S.sisa()) / S.daysLeft(); },
    byDay() {
      const m = {};
      tx.forEach(t => { (m[t.date] = m[t.date] || []).push(t); });
      return Object.keys(m).sort().reverse().map(d => ({ date: d, items: m[d].slice().reverse(), total: m[d].filter(t => t.type === 'Spending').reduce((s, t) => s + t.amount, 0) }));
    },
    groupOf(cat) { return /Hilda/.test(cat) ? 'Hilda' : /Nadhir/.test(cat) ? 'Nadhir' : 'Bersama'; },
    add(o) {
      const t = { id: ++uid, date: o.date || S.today, note: o.note || o.cat, amount: o.amount, type: o.type || 'Spending', cat: o.cat, who: o.who || null, src: o.src || null };
      tx.push(t); S.lastAdded = t; emit(); return t;
    },
    update(id, patch) { const t = tx.find(x => x.id === id); if (!t) return null; Object.assign(t, patch); emit(); return t; },
    remove(id) { const i = tx.findIndex(x => x.id === id); if (i < 0) return null; const [t] = tx.splice(i, 1); emit(); return t; },
    toggleBill(i) { S.bills[i].paid = !S.bills[i].paid; emit(); },
    on(fn) { subs.push(fn); },
    mount(render) {
      S.on(render);
      if (MODE === 'loading' || MODE === 'error') { render(); overlay(MODE); return; }
      render();
    },
    consumeNew() { const t = S.lastAdded; S.lastAdded = null; return t; },
    emptyNote(cls) {
      return `<div class="s-empty ${cls || ''}"><p class="s-empty-t">Belum ada catatan di ${S.month}.</p><p class="s-empty-d">Tekan tombol catat, isi nominal, pilih kategori. Selesai.</p></div>`;
    },
    toast,
    openAdd,
    save() { persist(); }, emit() { emit(); },
    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    tween(el, from, to, fmt, ms) {
      if (!el) return; fmt = fmt || S.rp; ms = ms || 650;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) { el.textContent = fmt(to); return; }
      const t0 = performance.now();
      (function step(t) { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); })(t0);
    },
    guessCat(text) {
      const w = text.toLowerCase();
      const rules = [[/sayur|tahu|tempe|telor|kentang|ayam mentah|bumbu|beras/, 'Meal Plan'], [/grab|gojek|bensin|parkir|ojol|tol/, 'Transport'],
        [/skincare.*hilda|hilda.*skincare|sunscreen hilda/, 'Skincare Hilda'], [/skincare|cukur|parfum/, 'Skincare Nadhir'],
        [/sedekah|masjid|kucing|kado|iuran/, 'Sedekah'], [/borma|indomaret|alfa|galon|gas|tissue|sabun|belanja bulanan/, 'Belanja Bulanan'],
        [/jajan|kopi|geprek|bakso|baso|mie|seblak|boba|mcd|kfc|cafe|makan/, 'Jajan'], [/bekal/, 'Bekal Nadhir']];
      for (const [re, c] of rules) if (re.test(w)) return c;
      const hit = tx.slice().reverse().find(t => t.type === 'Spending' && w.split(/\s+/).some(k => k.length > 3 && t.note.toLowerCase().includes(k)));
      return hit ? hit.cat : null;
    },
    parseAmount(text) {
      const m = text.toLowerCase().replace(/rp\.?\s*/g, '').match(/(\d+(?:[.,]\d+)*)\s*(jt|juta|rb|ribu|k)?/);
      if (!m) return 0;
      let num = m[1];
      if (m[2]) { num = parseFloat(num.replace(',', '.')); return Math.round(num * (/jt|juta/.test(m[2]) ? 1e6 : 1e3)); }
      return parseInt(num.replace(/[.,]/g, ''), 10) || 0;
    },
  };
  function emit() { persist(); subs.forEach(f => f()); }
  /* app asli: transaksi disimpan di HP (nanti juga dikirim ke sheet) */
  function persist() { if (!APP) return; try { localStorage.setItem(TXKEY, JSON.stringify(tx)); } catch (e) { toast('Gagal nyimpen di HP ini. Memori penuh?'); } }

  /* ---------- toast ---------- */
  let toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 's-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2400);
  }

  /* ---------- loading / error overlay ---------- */
  function overlay(kind) {
    const o = document.createElement('div'); o.className = 's-over';
    o.innerHTML = kind === 'loading'
      ? `<div class="s-over-box" role="status"><p class="s-over-t">Ngambil data dari sheet…</p><div class="s-bar"><i></i></div><p class="s-over-d">Biasanya 1 sampai 3 detik.</p></div>`
      : `<div class="s-over-box" role="alert"><p class="s-over-t">Gagal nyambung ke sheet</p><p class="s-over-d">Cek internet kamu. Data yang tadi dicatat tetap aman di HP dan dikirim ulang otomatis.</p><a class="s-btn" href="?mode=isi">Coba lagi</a></div>`;
    document.body.appendChild(o);
  }

  /* ---------- panel Catat (dipakai bareng, gaya ikut variabel CSS tiap arah) ---------- */
  let sheet, lastFocus;
  function openAdd(opts = {}) {
    lastFocus = document.activeElement;
    const ed = opts.edit || null; /* mode ubah: panel yang sama, udah keisi */
    const st = ed ? { amount: String(ed.amount), type: ed.type, cat: ed.cat, note: ed.note === ed.cat ? '' : ed.note, who: ed.who || 'Nadhir', date: ed.date }
      : { amount: '', type: opts.type || 'Spending', cat: opts.cat || null, note: '', who: 'Nadhir' };
    const wrap = document.createElement('div');
    wrap.className = 's-wrap';
    wrap.innerHTML = `
      <div class="s-scrim" data-close></div>
      <div class="s-sheet" role="dialog" aria-modal="true" aria-labelledby="s-title">
        <div class="s-grab" aria-hidden="true"></div>
        <div class="s-head"><h2 id="s-title">${ed ? 'Ubah catatan' : 'Catat'}${window.CAPY ? `<img class="kcat kcapy kcapy-h" src="${window.CAPY.base}malu.png" alt="" aria-hidden="true" width="32" height="28">` : ''}</h2>
          <button class="s-x" type="button" data-close aria-label="Tutup panel catat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="s-row"><div class="s-seg" role="radiogroup" aria-label="Jenis">
          <button type="button" role="radio" data-type="Spending">Keluar</button><button type="button" role="radio" data-type="Income">Masuk</button></div>
          ${window.SCAN && !ed ? `<button type="button" class="s-scan" data-scan><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 9h8M8 12h8M8 15h5"/></svg>Scan nota</button>` : ''}</div>
        <button type="button" class="s-amt" data-amt aria-label="Nominal, tap buat ngetik pakai numpad"><span class="s-rp">Rp</span><output class="s-num" aria-live="polite">0</output><span class="s-amt-hint" aria-hidden="true">Tap buat ubah nominal</span></button>
        <div class="s-cats-wrap"><p class="s-lbl" id="s-cl">Kategori</p><div class="s-cats" role="radiogroup" aria-labelledby="s-cl"></div><p class="s-err" hidden>Pilih kategori dulu ya.</p></div>
        ${window.KATEGORI ? `<div class="s-newcat" hidden><label class="s-lbl" for="s-nc">Kategori baru</label>
          <input id="s-nc" class="s-note" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Contoh: Kucing, Bensin, Arisan">
          <p class="s-lbl" id="s-ncl">Masuk dompet</p><div class="s-ncw" role="radiogroup" aria-labelledby="s-ncl"></div>
          <label class="s-lbl" for="s-ncb">Budget per bulan <span>(boleh diisi nanti)</span></label><div class="e-bud"><span>Rp</span><input id="s-ncb" inputmode="numeric" autocomplete="off" placeholder="0"></div>
          <p class="s-err s-ncerr" role="alert" hidden></p>
          <div class="s-ncact"><button type="button" class="s-ncx" data-ncx>Batal</button><button type="button" class="s-ncok" data-ncok>Tambah kategori</button></div></div>` : ''}
        <label class="s-lbl" for="s-note">Catatan <span>(boleh kosong)</span></label>
        <input id="s-note" class="s-note" type="text" placeholder="Contoh: belanja sayur" autocomplete="off" enterkeyhint="done" value="${ed ? S.esc(st.note) : ''}">
        ${ed ? `<label class="s-lbl" for="s-date">Tanggal</label><input id="s-date" class="s-note" type="date" value="${st.date}">` : ''}
        <div class="s-who"><span class="s-lbl" id="s-wl">Dicatat oleh</span><div class="s-seg s-seg-sm" role="radiogroup" aria-labelledby="s-wl">
          <button type="button" role="radio" data-who="Nadhir">Nadhir</button><button type="button" role="radio" data-who="Hilda">Hilda</button></div></div>
        <div class="s-pad">${['1','2','3','4','5','6','7','8','9','000','0','del'].map(k => `<button type="button" class="s-key" data-k="${k}" ${k==='del'?'aria-label="Hapus 1 angka"':''}>${k==='del'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>':k}</button>`).join('')}</div>
        <button type="button" class="s-save" disabled>Simpan</button>
      </div>`;
    document.body.appendChild(wrap); sheet = wrap;
    const $ = s => wrap.querySelector(s), $$ = s => [...wrap.querySelectorAll(s)];
    const catsBox = $('.s-cats');
    function cats() {
      const list = st.type === 'Income' ? ['Gaji', 'Bonus', 'Lain-Lain'] : st.type === 'Cicilan' ? ['Cicilan'] : CATS;
      if (!list.includes(st.cat)) st.cat = st.type === 'Income' ? 'Gaji' : (opts.cat && list.includes(opts.cat) ? opts.cat : null);
      catsBox.innerHTML = list.map(c => `<button type="button" role="radio" class="s-cat" data-cat="${S.esc(c)}" aria-checked="${c === st.cat}">${S.esc(c)}</button>`).join('')
        + (window.KATEGORI && st.type === 'Spending' ? `<button type="button" class="s-cat s-cat-add" data-newcat aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Kategori</button>` : '');
    }
    function paint(bump) {
      const n = parseInt(st.amount || '0', 10);
      $('.s-num').textContent = n.toLocaleString('id-ID');
      if (bump) { const el = $('.s-amt'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
      $$('[data-type]').forEach(b => b.setAttribute('aria-checked', b.dataset.type === st.type));
      $$('[data-who]').forEach(b => b.setAttribute('aria-checked', b.dataset.who === st.who));
      $$('.s-cat').forEach(b => b.setAttribute('aria-checked', b.dataset.cat === st.cat));
      const save = $('.s-save'); save.disabled = !n;
      save.textContent = n ? `Simpan ${S.rp(n)}` : 'Isi nominal dulu';
    }
    cats(); paint();
    requestAnimationFrame(() => wrap.classList.add('on'));
    wrap.addEventListener('click', e => {
      const t = e.target.closest('button,[data-close]'); if (!t) return;
      if (t.hasAttribute('data-close')) return close();
      if (t.hasAttribute('data-scan')) { close(); return window.SCAN.open({ who: st.who }); }
      if (t.hasAttribute('data-newcat')) return newCat(true);
      if (t.hasAttribute('data-ncx')) return newCat(false);
      if (t.dataset.ncw) { nc.w = t.dataset.ncw; return paintNc(); }
      if (t.hasAttribute('data-ncok')) return addCat();
      if (t.hasAttribute('data-amt')) { note.blur(); typing(false); return; } /* balik ke numpad app, keyboard HP turun */
      if (t.dataset.k) {
        const k = t.dataset.k;
        if (k === 'del') st.amount = st.amount.slice(0, -1);
        else if (st.amount.length < 11) st.amount = (st.amount + k).replace(/^0+/, '');
        t.classList.remove('tap'); void t.offsetWidth; t.classList.add('tap');
        return paint(true);
      }
      if (t.dataset.type) { st.type = t.dataset.type; cats(); return paint(); }
      if (t.dataset.who) { st.who = t.dataset.who; return paint(); }
      if (t.dataset.cat) { st.cat = t.dataset.cat; $('.s-err').hidden = true; return paint(); }
      if (t.classList.contains('s-save')) {
        if (!st.cat) { $('.s-err').hidden = false; const w = $('.s-cats-wrap'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); return; }
        const n = parseInt(st.amount, 10);
        if (ed) { const d = $('#s-date').value || ed.date; S.update(ed.id, { amount: n, type: st.type, cat: st.cat, note: $('#s-note').value.trim() || st.cat, who: st.who, date: d });
          close(); toast(APP ? 'Catatan disimpan' : 'Catatan disimpan (demo, belum ke sheet)'); return; }
        const added = S.add({ amount: n, type: st.type, cat: st.cat, note: $('#s-note').value.trim(), who: st.who });
        close(); toast(`${S.rp(n)} · ${added.cat} tercatat${APP ? '' : ' (demo, belum ke sheet)'}`);
        opts.onSave && opts.onSave(added);
      }
    });
    const onEsc = e => { if (e.key === 'Escape' && sheet === wrap) { e.stopPropagation(); const f = $('.s-newcat'); if (f && !f.hidden) { e.preventDefault(); return newCat(false); } close(); document.removeEventListener('keydown', onEsc, true); } };
    document.addEventListener('keydown', onEsc, true);
    wrap.addEventListener('keydown', e => {
      if (e.key === 'Tab') { const f = $$('button:not([disabled]),input').filter(x => x.offsetParent !== null); const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    /* Keyboard gabungan: numpad app cuma waktu isi nominal. Fokus ke Catatan → numpad turun, keyboard HP yang naik.
       Panel diangkat setinggi keyboard HP (visualViewport), biar tombol Simpan nggak ketutup. */
    const note = $('#s-note'); let tT;
    function typing(on) { wrap.classList.toggle('typing', on); }
    wrap.addEventListener('focusin', e => { if (!e.target.matches('input')) return; clearTimeout(tT); typing(true); setTimeout(() => e.target.scrollIntoView({ block: 'nearest' }), 320); });
    wrap.addEventListener('focusout', e => { if (!e.target.matches('input')) return; tT = setTimeout(() => { if (!wrap.contains(document.activeElement) || !document.activeElement.matches('input')) typing(false); }, 80); });
    note.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); note.blur(); } });
    /* kategori baru langsung dari panel Catat (fungsi dari dashboard.js lewat window.KATEGORI) */
    const nc = { w: null };
    function paintNc() { const box = $('.s-ncw'); if (!box) return;
      box.innerHTML = window.KATEGORI.wallets().map(w => `<button type="button" role="radio" class="s-cat" data-ncw="${S.esc(w.id)}" aria-checked="${w.id === nc.w}"><span class="emo">${S.esc(w.ic)}</span> ${S.esc(w.name)}</button>`).join(''); }
    function newCat(on) { const f = $('.s-newcat'); if (!f) return;
      f.hidden = !on; const b = $('[data-newcat]'); b && b.setAttribute('aria-expanded', on);
      if (on) { const ws = window.KATEGORI.wallets(); nc.w = (st.cat && window.KATEGORI.walletOf(st.cat)) || (ws[0] && ws[0].id); $('#s-nc').value = ''; $('#s-ncb').value = ''; $('.s-ncerr').hidden = true; paintNc(); $('#s-nc').focus(); }
      else { b && b.focus(); } }
    function addCat() {
      const r = window.KATEGORI.add($('#s-nc').value, nc.w, $('#s-ncb').value.replace(/\D/g, ''));
      if (r.err) { const e = $('.s-ncerr'); e.textContent = r.err; e.hidden = false; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); $('#s-nc').focus(); return; }
      st.cat = r.name; $('.s-err').hidden = true; newCat(false); cats(); paint();
      const on = $('.s-cat[aria-checked="true"]'); on && (on.scrollIntoView({ block: 'nearest', inline: 'center' }), on.focus());
      toast(`Kategori ${r.name} ditambah ke dompet ${r.wallet}`);
    }
    if ($('#s-nc')) {
      $('#s-nc').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); addCat(); } if (e.key === 'Escape') { e.preventDefault(); newCat(false); } });
      $('#s-nc').addEventListener('input', () => { $('.s-ncerr').hidden = true; });
      $('#s-ncb').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d ? Number(d).toLocaleString('id-ID') : ''; });
      $('#s-ncb').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); addCat(); } });
    }
    const vv = window.visualViewport;
    function fit() { if (!vv || sheet !== wrap) return; const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
      wrap.style.setProperty('--kb', kb + 'px'); wrap.style.setProperty('--vvh', vv.height + 'px'); }
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); wrap._unfit = () => { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }; }
    /* keyboard laptop: angka & Backspace langsung ngisi nominal (buat demo di desktop) */
    wrap.addEventListener('keydown', e => {
      if (e.target.matches('input') || e.metaKey || e.ctrlKey) return;
      const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'del' : null; if (!k) return;
      e.preventDefault(); const b = wrap.querySelector(`.s-key[data-k="${k}"]`); b && b.click();
    });
    setTimeout(() => $('.s-x').focus(), 60);
  }
  function close() {
    if (!sheet) return; const w = sheet; sheet = null; w._unfit && w._unfit();
    w.classList.remove('on'); setTimeout(() => w.remove(), 320);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }

  window.S = S;
})();
