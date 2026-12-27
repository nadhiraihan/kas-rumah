/* Dashboard multi-halaman (12 desain). Butuh shared.js. Gaya dari CSS tiap file, variasi lewat window.VARIANT ('a' | 'b').
   Halaman: #beranda, #analisis, #tagihan, #riwayat, #dompet/<id>.
   Dompet bisa ditambah / diubah (nama, warna, ikon, budget) / dihapus. Warna cuma dari palet desain itu
   (window.PALETTE, kalau nggak ada diambil dari 4 warna dompet di CSS). Disimpan di localStorage per desain. */
(function () {
  const V = window.VARIANT || 'a';
  const KEY = 'kas-dompet:' + (window.KAS_KEY || location.pathname.split('/').pop());
  const DEFAULT = [
    { id: 'dapur', name: 'Dapur', cats: ['Belanja Bulanan', 'Meal Plan'], ic: '🍲', color: 'dapur' },
    { id: 'jajan', name: 'Jajan & Jalan', cats: ['Jajan', 'Transport'], ic: '🍜', color: 'jajan' },
    { id: 'pribadi', name: 'Pribadi', cats: ['Skincare Hilda', 'Skincare Nadhir', 'Bekal Nadhir'], ic: '🧴', color: 'pribadi' },
    { id: 'lain', name: 'Sedekah & Lainnya', cats: ['Sedekah', 'Lain-Lain'], ic: '🎁', color: 'lain' },
  ];
  const IC = {
    pot: '<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20M9 6c0-1 1-1.5 1-2.5M14 6c0-1 1-1.5 1-2.5"/>',
    cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 4v2M12 4v2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-1.5-3.5-5-4-5-1.5S10 9 12 9zm0 0c1.5-3.5 5-4 5-1.5S14 9 12 9z"/>',
    paw: '<circle cx="6.5" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="17.5" cy="10" r="2"/><path d="M8 17.5c0-3 1.8-5 4-5s4 2 4 5c0 1.6-1.6 2.5-4 2.5s-4-.9-4-2.5z"/>',
    car: '<path d="M4 16l1.5-5a2 2 0 0 1 1.9-1.5h9.2a2 2 0 0 1 1.9 1.5L20 16v3h-3v-2H7v2H4z"/><path d="M7 13.5h1M16 13.5h1"/>',
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
    shirt: '<path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c0 1.7-1.8 3-4 3S8 5.7 8 4z"/>',
    piggy: '<path d="M4 12a7 6 0 0 1 13-3h2l-1 3 2 1v3h-2l-2 3h-2v-2h-4v2H8l-1.5-3A6 6 0 0 1 4 12z"/><path d="M14.5 10.5h.5"/>',
    plane: '<path d="M2 13l20-8-6 16-4-7z"/><path d="M12 14l4-4"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    med: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M12 10v6M9 13h6"/>',
    game: '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M16 12h.5M18 14h.5"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
    bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 9h8M8 12h8M8 15h5"/>',
    in: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    go: '<path d="M7 17L17 7M9 7h8v8"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  /* Emoji bawaan HP (font emoji sistem). Saran cepat per tema; emoji lain bisa diketik dari keyboard HP. */
  const EMOJI = [
    ['Makan & dapur', '🍲 🍳 🥘 🍜 🍚 🍛 🍱 🍔 🍕 🍗 🥗 🍞 🧁 🍰 🍩 🍦 ☕ 🧋 🥤 🍵 🥛 🧃 🍎 🥦 🥚 🧂'],
    ['Belanja & rumah', '🛒 🛍️ 🧺 🏠 🛋️ 🧹 🧼 🧻 🪴 💡 🔌 🚿 🛏️ 🔧 🧰 📦'],
    ['Pribadi', '🧴 💄 💅 🪞 💇 👗 👕 👟 👜 🎒 👓 ⌚ 💍'],
    ['Kendaraan', '🛵 🏍️ 🚗 🚕 🚌 🚆 ✈️ ⛽ 🅿️ 🚲 🗺️'],
    ['Hiburan', '🎮 🎬 🎵 🎧 📺 📚 🎨 📷 ⚽ 🏸 🎤 🎁 🎉 🎂'],
    ['Kesehatan', '💊 🩺 🏥 🦷 🏃 🧘 💪'],
    ['Anak & hewan', '👶 🍼 🧸 🐱 🐶 🐾 🐟 🐔'],
    ['Uang & kerja', '💰 💵 💳 🏦 🐷 📈 💼 💻 📱 📶 🧾 📄 🎓'],
    ['Ibadah & sosial', '🕌 🤲 🙏 ❤️ 🤝 💌 🎀'],
    ['Liburan', '🏖️ ⛺ 🧳 🏔️ 🌴'],
    ['Lainnya', '⭐ 🔖 🗓️ 🔔 🌱 ☀️ 🌙 🧩'],
  ].map(([t, e]) => [t, e.split(' ')]);
  const OLD = { pot: '🍲', cup: '☕', user: '🧍', gift: '🎁', paw: '🐾', car: '🚗', home: '🏠', heart: '❤️', book: '📚', shirt: '👕', piggy: '🐷', plane: '✈️', phone: '📱', med: '💊', game: '🎮', bag: '🛍️' };
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('id', { granularity: 'grapheme' }) : null;
  function firstEmoji(str) { // ambil 1 emoji pertama dari ketikan (emoji gabungan kayak 👨‍👩‍👧 tetap utuh)
    const parts = seg ? [...seg.segment(String(str))].map(x => x.segment) : Array.from(String(str));
    return parts.find(p => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(p)) || '';
  }
  const emo = g => `<span class="emo" aria-hidden="true">${g.ic}</span>`;
  const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.gift}</svg>`;

  /* ---------- palet ---------- */
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const PAL = (window.PALETTE && window.PALETTE.length) ? window.PALETTE : ['dapur', 'jajan', 'pribadi', 'lain'].map((k, i) => ({
    k, name: ['Warna 1', 'Warna 2', 'Warna 3', 'Warna 4'][i], bg: css('--' + k) || '#888', ink: css('--' + k + '-ink') || css('--wal-ink') || '#fff' }));
  const pal = g => PAL.find(p => p.k === g.color) || PAL[0];
  const sty = g => `--c:${pal(g).bg};--gi:${pal(g).ink}`;

  /* ---------- simpan dompet + kategori ----------
     Tiap dompet punya daftar kategori (cats) + budget per kategori (bud). S.CATS & S.BUDGET dibangun ulang dari sini.
     Lain-Lain wajib ada (tempat pindahan transaksi kalau kategori/dompet dihapus). Ganti nama & hapus dicatat di MAP
     biar transaksi contoh yang dibangun ulang tiap buka tetap ikut (nanti diganti data sheet). */
  const LAIN = 'Lain-Lain', INCOME = ['Gaji', 'Bonus'];
  const MKEY = KEY + ':ganti';
  let MAP = {};
  try { MAP = JSON.parse(localStorage.getItem(MKEY)) || {}; } catch (e) { MAP = {}; }
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { saved = null; }
    const ok = Array.isArray(saved) && saved.length && saved.every(g => g && typeof g.id === 'string' && typeof g.name === 'string' && Array.isArray(g.cats));
    const list = ok ? saved : DEFAULT.map(g => ({ ...g, cats: [...g.cats] }));
    const seen = new Set();
    list.forEach(g => {
      g.name = g.name.slice(0, 24); if (OLD[g.ic]) g.ic = OLD[g.ic]; if (!firstEmoji(g.ic) || g.ic.length > 16) g.ic = '🎁'; if (!PAL.some(p => p.k === g.color)) g.color = PAL[0].k;
      if (!g.bud || typeof g.bud !== 'object') g.bud = g.custom ? { [g.cats[0]]: Number(g.budget) || 0 } : Object.fromEntries(g.cats.map(c => [c, S.BUDGET[c] || 0]));
      g.cats = g.cats.filter(c => typeof c === 'string' && c.trim() && !seen.has(c) && seen.add(c));
    });
    if (!list.some(g => g.cats.includes(LAIN))) { const last = list[list.length - 1]; last.cats.push(LAIN); last.bud[LAIN] = S.BUDGET[LAIN] || 0; }
    syncCats(list);
    S.tx.forEach(t => { if (t.type !== 'Spending') return; let c = t.cat, n = 0; while (MAP[c] && n++ < 10) c = MAP[c]; t.cat = S.CATS.includes(c) ? c : LAIN; });
    return list;
  }
  function syncCats(list) { /* ubah di tempat: panel Catat pegang array S.CATS yang sama */
    const all = list.flatMap(g => g.cats);
    S.CATS.splice(0, S.CATS.length, ...all);
    Object.keys(S.BUDGET).forEach(k => { if (!all.includes(k)) delete S.BUDGET[k]; });
    list.forEach(g => g.cats.forEach(c => { S.BUDGET[c] = Number(g.bud[c]) || 0; }));
  }
  function remap(from, to) { S.tx.forEach(t => { if (t.type === 'Spending' && t.cat === from) t.cat = to; }); Object.keys(MAP).forEach(k => { if (MAP[k] === from) MAP[k] = to; }); MAP[from] = to; delete MAP[to]; }
  let G = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); localStorage.setItem(MKEY, JSON.stringify(MAP)); } catch (e) { S.toast('Gagal nyimpen dompet di HP ini'); } }
  const cleanName = v => String(v || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  /* cek nama kategori baru/ganti. skip = nama-nama yang boleh (lagi diganti di form yang sama) */
  function catNameErr(n, skip) {
    if (!n) return 'Nama kategorinya diisi dulu ya.';
    if (INCOME.some(x => x.toLowerCase() === n.toLowerCase())) return `${n} dipakai buat pemasukan. Pakai nama lain.`;
    const hit = S.CATS.find(c => c.toLowerCase() === n.toLowerCase() && !(skip || []).includes(c));
    if (hit) { const w = G.find(g => g.cats.includes(hit)); return `Kategori ${hit} udah ada${w ? ` di dompet ${w.name}` : ''}.`; }
    return '';
  }
  /* dipakai panel Catat (chip + Kategori) */
  window.KATEGORI = {
    wallets: () => G.map(g => ({ id: g.id, name: g.name, ic: g.ic })),
    walletOf: c => { const g = gOf(c); return g ? g.id : null; },
    add(name, wid, budget) {
      const n = cleanName(name), e = catNameErr(n); if (e) return { err: e };
      const w = G.find(g => g.id === wid) || G[0];
      w.cats.push(n); w.bud[n] = Number(budget) || 0; syncCats(G); save(); render();
      if (Number(budget)) tell({ kind: 'budget', month: S.monthKey, cat: n, amount: Number(budget) });
      return { name: n, wallet: w.name };
    },
  };

  const gOf = cat => G.find(g => g.cats.includes(cat));
  const gSpent = g => g.cats.reduce((s, c) => s + S.spentBy(c), 0);
  const gBudget = g => g.cats.reduce((s, c) => s + (S.BUDGET[c] || 0), 0);
  const day = n => `${S.monthKey}-${String(n).padStart(2, '0')}`;
  const MN = S.month.split(' ')[0], MS3 = MN.slice(0, 3); /* nama bulan aplikasi: Juni / Jun */
  const wk = n => [7 * (n - 1) + 1, Math.min(7 * n, S.daysInMonth)];
  const todayN = Number(S.today.slice(8));
  let hidden = false, q = '', week = 'ini', lastRoute = '', bumped = null;
  const shown = {};
  const pct = (a, b) => b ? Math.min(100, a / b * 100) : 0;
  /* aksen kucing hitam (cuma desain yang pasang window.CATS) */
  const CDIM = {'amplop':[116,118],'bahagia':[107,115],'berbinar':[117,111],'catatan':[117,116],'cinta':[108,105],'dadah':[117,106],'duduk':[108,115],'ekor-hati':[109,114],'huft':[110,116],'ide':[110,112],'jalan':[106,98],'kaget':[108,98],'kedip':[115,111],'keringat':[115,115],'lari':[112,85],'matahari':[117,115],'ngintip':[116,112],'ok':[107,117],'rebahan':[110,86],'senyum':[116,107],'telepon':[108,111],'tidur':[110,107],'tiduran':[112,54]}; // ukuran asli PNG (diambil otomatis dari aset/kucing)
  const cat = (n, cls, w) => window.CATS && CDIM[n] ? `<img class="kcat kcat-${cls}" src="${window.CATS.base}${n}.png" alt="" aria-hidden="true" width="${w}" height="${Math.round(w * CDIM[n][1] / CDIM[n][0])}" decoding="async">` : '';
  if (window.CATS) document.documentElement.classList.add('has-cats');
  /* aksen capybara (permintaan Hilda), cuma desain yang pasang window.CAPY. Kucing tetap di tempatnya. */
  const capy = (n, cls, w) => { const C = window.CAPY; if (!C || !C.dim[n]) return ''; const [iw, ih] = C.dim[n];
    return `<img class="kcat kcapy kcapy-${cls}" src="${C.base}${n}.png" alt="" aria-hidden="true" width="${w}" height="${Math.round(w * ih / iw)}" decoding="async">`; };
  if (window.CAPY) document.documentElement.classList.add('has-capy');
  const CORNER = ['senyum', 'berbinar', 'ekor-hati', 'bahagia', 'kedip', 'ide'];
  const noneMsg = () => `<div class="none-wrap">${cat('keringat', 'none', 58)}<p class="none">Nggak ada yang cocok sama pencarian.</p></div>`;
  const emptyCat = () => (window.CATS ? `<div class="empty-cat">${cat('tidur', 'empty', 84)}</div>` : '') + S.emptyNote();

  function money(n) { return hidden ? 'Rp•••••' : S.rp(n); }
  function row(t, nw) {
    const g = gOf(t.cat);
    return `<button type="button" class="tx ${nw && nw.id === t.id ? 'new' : ''}" data-tx="${t.id}"><span class="tx-ic ${g ? 'gc g-' + g.id : 'g-in'}" ${g ? `style="${sty(g)}"` : ''}>${g ? emo(g) : icon('in')}</span>
      <span class="tx-m"><b>${S.esc(t.note)}</b><small>${S.fmtDate(t.date)} · ${S.esc(t.cat)}${t.who ? ' · ' + t.who : ''}</small></span>
      <span class="tx-a num ${t.type === 'Income' ? 'pos' : ''}">${t.type === 'Income' ? '+' : '-'}${S.rp(t.amount)}</span></button>`;
  }
  function list(items, nw) { return items.length ? items.map(t => row(t, nw)).join('') : ''; }
  function searchBox() {
    return `<label class="search">${icon('search')}<span class="sr-only">Cari transaksi</span><input id="q" type="search" placeholder="Cari transaksi" value="${S.esc(q)}" autocomplete="off"></label>`;
  }
  const match = t => !q || (t.note + ' ' + t.cat).toLowerCase().includes(q.toLowerCase());

  /* ---------- halaman ---------- */
  function walletCard(g, nw) {
    const sp = gSpent(g), b = gBudget(g), p = Math.round(pct(sp, b));
    return `<a class="wal gc g-${g.id} ${(nw && gOf(nw.cat) === g) || bumped === g.id ? 'hit' : ''}" style="${sty(g)}" href="#dompet/${g.id}"><span class="wal-face" aria-hidden="true"></span>
      <svg class="wal-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="rv" cx="22" cy="22" r="18" pathLength="100" style="stroke-dasharray:${p} 100"/><text x="22" y="26" text-anchor="middle">${b ? Math.min(999, Math.round(sp / b * 100)) : 0}%</text></svg>
      <span class="wal-ic">${emo(g)}</span>${V === 'b' ? `<span class="wal-go">${icon('go')}</span>` : ''}
      ${cat(CORNER[G.indexOf(g) % CORNER.length], 'corner', 44)}<span class="wal-n">${S.esc(g.name)}</span><span class="wal-v num">${money(sp)}</span><span class="wal-s">${b ? `sisa ${S.short(b - sp)} dari ${S.short(b)}` : 'Budget belum diisi'}</span></a>`;
  }
  function themeBtn() { // muncul kalau desain punya lebih dari 1 tema (window.THEMES)
    if (!window.THEMES || !window.currentTheme) return '';
    const cur = window.currentTheme(), nx = window.THEMES.find(t => t.k !== cur) || window.THEMES[0];
    return `<button class="round theme" id="theme" aria-label="Ganti ke tema ${nx.name}" title="Ganti ke tema ${nx.name}"><span class="theme-dots" aria-hidden="true">${nx.dots.map(c => `<i style="background:${c}"></i>`).join('')}</span></button>`;
  }
  function home(nw) {
    const s = S.sisa(), used = S.totalSpend(), bud = Object.values(S.BUDGET).reduce((a, b) => a + b, 0);
    const p = Math.round(pct(used, bud));
    const top = V === 'b'
      ? `<section class="bal" aria-label="Sisa uang">${window.CATS ? `<span class="peek-clip" aria-hidden="true">${cat('ngintip', 'peek', 60)}</span>` : ''}${window.CAPY ? `<span class="peek-clip peek-capy" aria-hidden="true">${capy('senyum', 'peek', 54)}</span>` : ''}<div class="bal-top"><span>Sisa uang ${S.month}</span><div class="bal-acts">${window.SCAN ? `<button class="bal-scan" type="button" data-scannota aria-label="Scan nota belanja">${icon('scan')}</button>` : ''}<button class="eye" id="eye" aria-pressed="${hidden}" aria-label="${hidden ? 'Tampilkan' : 'Sembunyikan'} angka">${icon(hidden ? 'eyeoff' : 'eye')}</button></div></div>
          <p class="bal-n num" id="bal">${money(s)}</p><p class="bal-s">${S.rp(S.perDay())} per hari · ${S.daysLeft()} hari lagi</p></section>
        <section class="goal" aria-label="Budget kepakai"><div class="goal-top"><span>Budget kepakai</span><span class="pill">${bud ? `${p}% dari ${S.short(bud)}` : 'Budget belum diisi'}</span></div>
          <div class="gbw">${window.CATS ? `<span class="bar-cat" style="--p:${p}%">${cat('tiduran', 'bar', 54)}</span>` : ''}<div class="goal-bar"><i style="width:${p}%"><span class="num">${S.short(used)}</span></i></div></div></section>`
      : `<section class="bal" aria-label="Sisa uang"><p class="bal-k">Sisa uang ${S.month}</p><div class="bal-row"><p class="bal-n num" id="bal">${money(s)}</p>
          <button class="eye" id="eye" aria-pressed="${hidden}" aria-label="${hidden ? 'Tampilkan' : 'Sembunyikan'} angka">${icon(hidden ? 'eyeoff' : 'eye')}</button></div>
          <p class="bal-s">${S.rp(S.perDay())} per hari sampai akhir bulan</p></section>
        <nav class="acts" aria-label="Aksi cepat">
          <button data-act="catat"><span>${icon('plus')}</span>Catat</button><button data-act="masuk"><span>${icon('in')}</span>Pemasukan</button>
          <a href="#tagihan"><span>${icon('bill')}</span>Tagihan</a><a href="#analisis"><span>${icon('chart')}</span>Analisis</a></nav>`;
    return `<header class="top">${window.CAPY ? (window.KAS_SYNC ? `<button type="button" class="av av-capy" data-settings aria-label="Pengaturan">${capy('hati', 'av', 50)}</button>` : `<span class="av av-capy" aria-hidden="true">${capy('hati', 'av', 50)}</span>`) : '<span class="av" aria-hidden="true">N&amp;H</span>'}<div class="hi"><small>Kas Rumah</small><b>Nadhir &amp; Hilda</b></div>
        ${themeBtn()}${window.BAHASA ? window.BAHASA.button() : V === 'b' ? `<button class="round dark" data-act="catat" aria-label="Catat pengeluaran">${icon('plus')}</button>` : ''}</header>
      ${top}
      <div class="sec"><h2>Dompet${cat('duduk', 'h', 26)}</h2><button class="sec-btn" data-new>${icon('plus')} Tambah</button></div>
      <div class="wallets">${G.map(g => walletCard(g, nw)).join('')}<button class="wal wal-add" data-new>${icon('plus')}<span>Dompet baru</span>${capy('duduk', 'add', 30)}</button></div>
      <div class="sec"><h2>Transaksi terakhir${cat('lari', 'h', 34)}</h2><a href="#riwayat">Lihat semua</a></div>
      <div class="txs">${S.tx.length ? list(S.tx.slice().reverse().slice(0, 5), nw) : emptyCat()}</div>${S.tx.length && window.CATS ? `<div class="cat-foot">${cat('jalan', 'walk', 56)}</div>` : ''}`;
  }

  function lineChart(g) {
    const vals = []; for (let i = 1; i <= todayN; i++) vals.push(S.tx.filter(t => t.date === day(i) && t.type === 'Spending' && g.cats.includes(t.cat)).reduce((s, t) => s + t.amount, 0));
    const max = Math.max(...vals, 1), W = 320, H = 130, px = i => 8 + i * (W - 16) / (vals.length - 1), py = v => H - 10 - v / max * (H - 30);
    const pts = vals.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
    const sel = vals.reduce((bi, v, i) => v > vals[bi] ? i : bi, 0);
    return { vals, html: `<div class="chart" id="chart" tabindex="0" role="img" aria-label="Pengeluaran ${S.esc(g.name)} per hari, 1 sampai ${todayN} ${MN}. Pakai panah kiri kanan buat pindah hari.">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline class="area" points="8,${H - 10} ${pts} ${px(vals.length - 1)},${H - 10}"/><polyline class="line" points="${pts}" pathLength="1"/>
        <line class="cur" id="cur" x1="${px(sel)}" x2="${px(sel)}" y1="6" y2="${H - 10}"/><circle class="dot" id="dot" cx="${px(sel)}" cy="${py(vals[sel])}" r="4"/></svg>
      <div class="tip" id="tip"></div></div><div class="axis"><span>1 ${MS3}</span><span>${Math.ceil(todayN / 2)} ${MS3}</span><span>${todayN} ${MS3}</span></div>`,
      bind(el) { let i = sel; const tip = el.querySelector('#tip'), cur = el.querySelector('#cur'), dot = el.querySelector('#dot');
        const put = k => { i = Math.max(0, Math.min(vals.length - 1, k)); const x = px(i), y = py(vals[i]);
          cur.setAttribute('x1', x); cur.setAttribute('x2', x); dot.setAttribute('cx', x); dot.setAttribute('cy', y);
          tip.innerHTML = `<b class="num">${S.rp(vals[i])}</b><small>${i + 1} ${MN}</small>`; tip.style.left = Math.min(82, Math.max(18, x / W * 100)) + '%'; };
        put(i);
        el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); put(Math.round(((e.clientX - r.left) / r.width * W - 8) / ((W - 16) / (vals.length - 1)))); });
        el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { put(i - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { put(i + 1); e.preventDefault(); } }); } };
  }

  function wallet(id, nw) {
    const g = G.find(x => x.id === id) || G[0];
    if (!g) return '';
    const sp = gSpent(g), b = gBudget(g);
    const items = S.spending().filter(t => g.cats.includes(t.cat) && match(t)).reverse();
    const ch = lineChart(g); wallet.ch = ch;
    return `<header class="bar"><a class="round" href="#beranda" aria-label="Kembali ke beranda">${icon('back')}</a><h1>Detail dompet</h1>
        <button class="round edit" data-edit="${g.id}" aria-label="Ubah dompet ${S.esc(g.name)}">${icon('pen')}</button></header>
      <section class="whead"><span class="mini gc g-${g.id}" style="${sty(g)}">${emo(g)}</span><div><small>${S.esc(g.name)}</small><p class="num">${money(sp)}</p></div>${cat('ok', 'whead', 52)}</section>
      <div class="cats">${g.cats.map(c => { const s = S.spentBy(c), bb = S.BUDGET[c] || 0; return `<div class="cat"><span>${S.esc(c)}</span><span class="num">${S.short(s)} / ${S.short(bb)}</span><i><b class="gc g-${g.id}" style="${sty(g)};width:${pct(s, bb)}%"></b></i></div>`; }).join('')}</div>
      <section class="panel" style="${sty(g)}">${cat('rebahan', 'panel', 62)}<p class="pk">${S.month}</p><p class="pv"><span class="num">${money(sp)}</span> kepakai · sisa ${S.short(b - sp)}</p>${ch.html}</section>
      ${searchBox()}<div class="sec"><h2>Transaksi ${S.esc(g.name)}${cat('kedip', 'h', 26)}</h2></div>
      <div class="txs" id="txs">${S.tx.length ? (list(items, nw) || (q ? noneMsg() : `<p class="none">Belum ada transaksi di dompet ini.</p>`)) : emptyCat()}</div>
      <div class="dock"><button class="cta" data-act="catat" data-cat="${S.esc(g.cats[0])}">${icon('plus')} Catat di ${S.esc(g.name)}</button></div>`;
  }

  function analysis() {
    const total = S.totalSpend(), vals = G.map(g => gSpent(g));
    const wn = Math.ceil(todayN / 7), range = week === 'lalu' && wn > 1 ? wk(wn - 1) : wk(wn), rl = wn > 1 ? wk(wn - 1) : null, ri = wk(wn);
    const days = []; for (let i = range[0]; i <= range[1]; i++) days.push(i);
    const stack = days.map(i => G.map(g => S.tx.filter(t => t.date === day(i) && t.type === 'Spending' && g.cats.includes(t.cat)).reduce((s, t) => s + t.amount, 0)));
    const mx = Math.max(...stack.map(s => s.reduce((a, b) => a + b, 0)), 1);
    return `<header class="bar"><h1>Analisis belanja</h1>${cat('dadah', 'wave', 50)}</header>
      ${window.CAPY ? `<div class="bigrow"><div><p class="bal-k">Total keluar ${S.month}</p><p class="big num">${money(total)}</p></div>${capy('popcorn', 'pop', 56)}</div>` : `<p class="bal-k">Total keluar ${S.month}</p><p class="big num">${money(total)}</p>`}
      <div class="stackbar" role="img" aria-label="Pembagian per dompet">${G.map((g, i) => `<i class="gc g-${g.id}" style="${sty(g)};flex:${vals[i] || 0.0001}"></i>`).join('')}</div>
      <div class="tiles">${G.map((g, i) => `<a class="tile" href="#dompet/${g.id}"><span class="tl"><span class="tl-ic gc" style="${sty(g)}">${emo(g)}</span> ${S.esc(g.name)}</span><b class="num">${money(vals[i])}</b></a>`).join('')}</div>
      <section class="panel"><div class="ph"><h2>Per hari${cat('matahari', 'h', 28)}</h2><div class="seg" role="group" aria-label="Rentang">${rl ? `<button data-week="lalu" aria-pressed="${week === 'lalu'}">${rl[0]} sampai ${rl[1]} ${MS3}</button>` : ''}<button data-week="ini" aria-pressed="${week === 'ini' || !rl}">${ri[0]} sampai ${ri[1]} ${MS3}</button></div></div>
        <div class="cols">${days.map((d, k) => { const sum = stack[k].reduce((a, b) => a + b, 0), fut = d > todayN;
          return `<div class="col ${fut ? 'fut' : ''}" aria-label="${d} ${MN} ${fut ? 'belum lewat' : S.rp(sum)}"><div class="colbar">${fut ? '' : stack[k].map((v, gi) => v ? `<i class="gc g-${G[gi].id}" style="${sty(G[gi])};height:${v / mx * 100}%"></i>` : '').join('')}</div><span>${d}</span></div>`; }).join('')}</div>
        <p class="note">Warna batang ikut warna dompet.</p></section>
      <div class="sec"><h2>Budget per kategori${cat('huft', 'h', 26)}</h2></div>
      <div class="buds">${S.CATS.map(c => { const s = S.spentBy(c), b = S.BUDGET[c] || 0, g = gOf(c); return `<div class="cat"><span>${S.esc(c)}</span><span class="num ${s > b ? 'over' : ''}">${s > b ? 'lebih ' + S.short(s - b) : 'sisa ' + S.short(b - s)}</span><i><b class="gc ${g ? 'g-' + g.id : ''}" style="${g ? sty(g) + ';' : ''}width:${pct(s, b)}%"></b></i></div>`; }).join('')}</div>`;
  }

  /* ---------- tagihan per bulan ----------
     items: rutin (repeat, from..until) atau sekali (month). over[bulan][id] = ubahan khusus bulan itu, skip[bulan] = rutin yang dihapus bulan itu aja,
     paid[bulan][id] = lunas. Disimpan di localStorage per desain. S.bills disamain sama bulan aplikasi (Juni) biar hitungan sisa uang ikut. */
  const BKEY = 'kas-tagihan:' + (window.KAS_KEY || location.pathname.split('/').pop());
  const APP_M = S.today.slice(0, 7);
  const Y0 = Number(S.today.slice(0, 4)); /* tagihan: Januari tahun ini sampai Desember tahun depan */
  const MONTHS = Array.from({ length: 24 }, (_, i) => `${Y0 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`);
  const mLabel = m => new Date(m + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const prevM = m => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 2, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tagihan';
  const SUGGEST = ['Listrik', 'Wifi', 'Air PDAM', 'Gas', 'Cicilan', 'Asuransi', 'BPJS', 'Iuran Warga', 'Arisan', 'Sewa', 'Netflix', 'Spotify'];
  let BS = (function () {
    try { const v = JSON.parse(localStorage.getItem(BKEY)); if (v && Array.isArray(v.items) && v.paid && typeof v.paid === 'object') return { over: {}, skip: {}, ...v }; } catch (e) {}
    const items = S.bills.map(b => ({ id: slug(b.name), name: b.name, amount: b.amount, due: null, repeat: true, from: S.today.slice(0, 7), until: null }));
    const paid = { [APP_M]: {} }; S.bills.forEach(b => { if (b.paid) paid[APP_M][slug(b.name)] = true; });
    return { items, paid, over: {}, skip: {} };
  })();
  let billM = APP_M;
  function billsOf(m) {
    return BS.items.filter(it => it.repeat ? (it.from <= m && (!it.until || m <= it.until) && !(BS.skip[m] || []).includes(it.id)) : it.month === m)
      .map(it => ({ ...it, ...((BS.over[m] || {})[it.id] || {}), base: it, paid: !!(BS.paid[m] || {})[it.id] }));
  }
  function syncS() { S.bills.splice(0, S.bills.length, ...billsOf(APP_M).map(b => ({ name: b.name, amount: b.amount, paid: b.paid }))); }
  function saveBills() { try { localStorage.setItem(BKEY, JSON.stringify(BS)); } catch (e) { S.toast('Gagal nyimpen tagihan di HP ini'); } syncS(); }
  syncS();

  function bills() {
    const list = billsOf(billM), paid = list.filter(b => b.paid).length, left = list.filter(b => !b.paid && b.amount).reduce((s, b) => s + b.amount, 0);
    const i = MONTHS.indexOf(billM), todayD = Number(S.today.slice(8));
    const late = b => !b.paid && (billM < APP_M || (billM === APP_M && b.due && b.due < todayD));
    return `<header class="bar"><h1>Tagihan${cat('telepon', 'h1', 34)}</h1><button class="sec-btn b-add" data-badd>${icon('plus')} Tambah</button></header>
      <div class="mon" role="group" aria-label="Pilih bulan"><button type="button" class="mon-b" data-mon="-1" aria-label="Bulan sebelumnya" ${i <= 0 ? 'disabled' : ''}>${icon('back')}</button>
        <b aria-live="polite">${cat('amplop', 'mon', 24)}${mLabel(billM)}</b><button type="button" class="mon-b nx" data-mon="1" aria-label="Bulan berikutnya" ${i >= MONTHS.length - 1 ? 'disabled' : ''}>${icon('back')}</button></div>
      <p class="bal-k">${list.length ? `${paid} dari ${list.length} lunas` : 'Belum ada tagihan'}</p><div class="bigrow"><p class="big num">${S.rp(left)}</p>${list.length && paid === list.length ? cat('cinta', 'love', 64) : cat('catatan', 'bill', 58)}</div>
      <p class="bal-s">${list.length && paid === list.length ? 'Semua tagihan ' + (billM === APP_M ? 'bulan ini' : mLabel(billM)) + ' udah lunas.' : `masih harus dibayar ${billM === APP_M ? 'bulan ini' : 'di ' + mLabel(billM)} (yang nominalnya udah diisi)`}</p>
      ${list.length ? `<div class="bills">${list.map(b => `<div class="brow"><button class="bill" role="checkbox" aria-checked="${b.paid}" data-bill="${b.id}"><span class="box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg></span>
          <span class="bn"><span class="bn-t">${S.esc(b.name)}</span><small class="bsub">${b.repeat ? 'Tiap bulan' : 'Bulan ini aja'}${b.due ? ' · tgl ' + b.due : ''}${late(b) ? ' · <em class="late">Telat</em>' : ''}</small></span>
          <span class="ba num">${b.amount ? S.rp(b.amount) : 'nominal belum diisi'}</span></button>
          <button class="b-edit" data-bedit="${b.id}" aria-label="Ubah tagihan ${S.esc(b.name)}">${icon('pen')}</button></div>`).join('')}</div>`
        : `${window.CATS ? `<div class="empty-cat">${cat('tidur', 'empty', 84)}</div>` : ''}<div class="s-empty"><p class="s-empty-t">Belum ada tagihan di ${mLabel(billM)}.</p><p class="s-empty-d">Tekan Tambah buat masukin tagihan, misalnya listrik atau wifi.</p></div>`}`;
  }

  let bWrap = null, bFocus = null;
  function openBillEditor(b) {
    bFocus = document.activeElement;
    const isNew = !b, rec = b && b.repeat;
    const st = { name: b ? b.name : '', amount: b && b.amount ? String(b.amount) : '', due: b && b.due ? String(b.due) : '', repeat: b ? b.repeat : true, scope: 'month', confirm: '' };
    const w = document.createElement('div'); w.className = 's-wrap e-wrap'; bWrap = w;
    w.innerHTML = `<div class="s-scrim" data-bclose></div>
      <div class="s-sheet e-sheet" role="dialog" aria-modal="true" aria-labelledby="b-t">
        <div class="s-grab" aria-hidden="true"></div>
        <div class="s-head"><h2 id="b-t">${isNew ? 'Tagihan baru' : 'Ubah tagihan'} · ${mLabel(billM)}</h2><button class="s-x" type="button" data-bclose aria-label="Tutup">${icon('x')}</button></div>
        <label class="s-lbl" for="b-name">Nama tagihan</label>
        <input id="b-name" class="s-note" maxlength="30" autocomplete="off" placeholder="Contoh: Listrik" value="${S.esc(st.name)}">
        ${isNew ? `<div class="b-sug" role="group" aria-label="Saran nama">${SUGGEST.map(n => `<button type="button" data-bsug="${n}">${n}</button>`).join('')}</div>` : ''}
        <div class="b-two"><div><label class="s-lbl" for="b-amt">Nominal <span>(boleh kosong)</span></label><div class="e-bud"><span>Rp</span><input id="b-amt" inputmode="numeric" autocomplete="off" placeholder="0" value="${st.amount ? Number(st.amount).toLocaleString('id-ID') : ''}"></div></div>
          <div><label class="s-lbl" for="b-due">Jatuh tempo <span>(tgl)</span></label><div class="e-bud"><input id="b-due" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="1 sampai 31" value="${st.due}"></div></div></div>
        ${rec ? `<p class="s-lbl" id="b-sl">Perubahan berlaku</p><div class="s-seg" role="radiogroup" aria-labelledby="b-sl"><button type="button" role="radio" data-bscope="month">${mLabel(billM).split(' ')[0]} aja</button><button type="button" role="radio" data-bscope="on">Mulai ${mLabel(billM).split(' ')[0]} dan seterusnya</button></div>`
          : `<p class="s-lbl" id="b-rl">Ulangi</p><div class="s-seg" role="radiogroup" aria-labelledby="b-rl"><button type="button" role="radio" data-brep="1">Tiap bulan</button><button type="button" role="radio" data-brep="0">Bulan ini aja</button></div>`}
        <p class="s-err e-err" role="alert" hidden></p>
        <button type="button" class="s-save" data-bsave>${isNew ? 'Tambah tagihan' : 'Simpan'}</button>
        ${!isNew ? (rec ? `<button type="button" class="e-del" data-bdel="month">Hapus ${mLabel(billM).split(' ')[0]} aja</button><button type="button" class="e-del" data-bdel="on">Hapus mulai ${mLabel(billM).split(' ')[0]} dan seterusnya</button>`
          : `<button type="button" class="e-del" data-bdel="one">Hapus tagihan</button>`) : ''}
      </div>`;
    document.body.appendChild(w);
    const $ = s => w.querySelector(s), $$ = s => [...w.querySelectorAll(s)];
    const paint = () => { $$('[data-brep]').forEach(x => x.setAttribute('aria-checked', (x.dataset.brep === '1') === st.repeat)); $$('[data-bscope]').forEach(x => x.setAttribute('aria-checked', x.dataset.bscope === st.scope)); };
    const err = m => { const e = $('.e-err'); e.textContent = m; e.hidden = !m; if (m) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); } };
    paint(); requestAnimationFrame(() => w.classList.add('on'));
    $('#b-name').addEventListener('input', e => { st.name = e.target.value; err(''); });
    $('#b-amt').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); st.amount = d; e.target.value = d ? Number(d).toLocaleString('id-ID') : ''; });
    $('#b-due').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 2); st.due = d; e.target.value = d; err(''); });
    w.addEventListener('click', e => {
      const t = e.target.closest('button,[data-bclose]'); if (!t) return;
      if (t.hasAttribute('data-bclose')) return closeBill();
      if (t.dataset.bsug) { st.name = t.dataset.bsug; $('#b-name').value = st.name; err(''); return; }
      if (t.dataset.brep) { st.repeat = t.dataset.brep === '1'; return paint(); }
      if (t.dataset.bscope) { st.scope = t.dataset.bscope; return paint(); }
      if (t.dataset.bdel) {
        if (st.confirm !== t.dataset.bdel) { st.confirm = t.dataset.bdel; $$('.e-del').forEach(x => x.classList.remove('warn')); t.classList.add('warn'); t.dataset.txt = t.dataset.txt || t.textContent; t.textContent = 'Yakin? Tekan sekali lagi'; return; }
        const it = b.base, kind = t.dataset.bdel;
        if (kind === 'one') BS.items = BS.items.filter(x => x !== it);
        else if (kind === 'month') (BS.skip[billM] = BS.skip[billM] || []).push(it.id);
        else { if (billM <= it.from) BS.items = BS.items.filter(x => x !== it); else it.until = prevM(billM); }
        saveBills(); closeBill(true); render(); S.toast(`${b.name} dihapus ${kind === 'on' ? 'mulai ' + mLabel(billM) : kind === 'month' ? 'dari ' + mLabel(billM) : ''}`.trim()); return;
      }
      if (t.hasAttribute('data-bsave')) {
        const name = st.name.trim().replace(/\s+/g, ' '), amount = st.amount ? Number(st.amount) : null, due = st.due ? Number(st.due) : null;
        if (!name) return err('Nama tagihannya diisi dulu ya.');
        if (due !== null && (due < 1 || due > 31)) return err('Tanggal jatuh tempo antara 1 sampai 31.');
        const others = billsOf(billM).filter(x => !b || x.id !== b.id);
        if (others.some(x => x.name.toLowerCase() === name.toLowerCase())) return err(`Udah ada tagihan ${name} di ${mLabel(billM)}.`);
        const vals = { name, amount, due };
        if (isNew) {
          let id = slug(name); while (BS.items.some(x => x.id === id)) id += '-' + Math.random().toString(36).slice(2, 5);
          BS.items.push(st.repeat ? { id, ...vals, repeat: true, from: billM, until: null } : { id, ...vals, repeat: false, month: billM });
        } else if (!b.repeat) {
          const it = b.base; Object.assign(it, vals);
          if (st.repeat) { it.repeat = true; it.from = billM; it.until = null; delete it.month; }
        } else if (st.scope === 'month') {
          (BS.over[billM] = BS.over[billM] || {})[b.id] = vals;
        } else {
          const it = b.base;
          Object.keys(BS.over).forEach(m => { if (m >= billM && BS.over[m][it.id]) delete BS.over[m][it.id]; });
          if (billM <= it.from) Object.assign(it, vals);
          else {
            let id = slug(name) + '-' + billM.replace('-', ''); while (BS.items.some(x => x.id === id)) id += 'x';
            BS.items.push({ id, ...vals, repeat: true, from: billM, until: it.until });
            Object.keys(BS.paid).forEach(m => { if (m >= billM && BS.paid[m][it.id]) { BS.paid[m][id] = true; delete BS.paid[m][it.id]; } });
            it.until = prevM(billM);
          }
        }
        tell({ kind: 'bill', month: billM, name, amount: vals.amount || null });
        saveBills(); closeBill(true); render(); S.toast(isNew ? `${name} ditambah ke ${st.repeat ? 'tagihan tiap bulan' : mLabel(billM)}` : `${name} disimpan`);
      }
    });
    const onKey = e => {
      if (bWrap !== w) return document.removeEventListener('keydown', onKey, true);
      if (e.key === 'Escape') { e.stopPropagation(); closeBill(); }
      if (e.key === 'Tab') { const f = $$('button:not([disabled]),input'); const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    };
    document.addEventListener('keydown', onKey, true);
    setTimeout(() => $('#b-name').focus(), 80);
  }
  function closeBill(skipFocus) { if (!bWrap) return; const w = bWrap; bWrap = null; w.classList.remove('on'); setTimeout(() => w.remove(), 320); if (!skipFocus && bFocus && bFocus.focus) bFocus.focus(); }

  function history(nw) {
    const items = S.tx.filter(match).reverse();
    return `<header class="bar"><h1>Riwayat${cat('ide', 'h1', 32)}</h1></header>${searchBox()}
      <div class="txs" id="txs">${S.tx.length ? (list(items, nw) || noneMsg()) : emptyCat()}</div>`;
  }

  /* ---------- detail transaksi (tap baris) ---------- */
  const STOP = ['beli', 'jajan', 'belanja', 'buat', 'bayar', 'dari', 'yang', 'untuk', 'sama', 'dll', 'makan', 'barang', 'nota', 'top', 'rumah', 'juni'];
  function habit(t) { /* kebiasaan bulan ini: kata yang sama di catatan, kalau nggak ada pakai kategori */
    const mon = t.date.slice(0, 7), same = S.tx.filter(x => x.type === t.type && x.date.slice(0, 7) === mon);
    const words = [...new Set(t.note.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !STOP.includes(w)))];
    let best = null;
    words.forEach(w => { const re = new RegExp('\\b' + w + '\\b'); const hit = same.filter(x => re.test(x.note.toLowerCase())); if (hit.length >= 2 && (!best || hit.length > best.hit.length)) best = { w, hit }; });
    if (best) return { label: `Bulan ini ${best.hit.length}× “${best.w[0].toUpperCase() + best.w.slice(1)}”`, total: best.hit.reduce((a, x) => a + x.amount, 0) };
    const hc = same.filter(x => x.cat === t.cat);
    return hc.length >= 2 ? { label: `Bulan ini ${hc.length}× di ${t.cat}`, total: hc.reduce((a, x) => a + x.amount, 0) } : null;
  }
  let dWrap = null, dFocus = null;
  function openDetail(id) {
    const t = S.tx.find(x => x.id === id); if (!t || dWrap) return;
    dFocus = document.activeElement;
    const g = t.type === 'Spending' ? gOf(t.cat) : null, inc = t.type === 'Income';
    const typeL = inc ? 'Pemasukan' : t.type === 'Cicilan' ? 'Cicilan' : 'Pengeluaran';
    const b = S.BUDGET[t.cat] || 0, sp = S.spentBy(t.cat), h = habit(t), sc = t.src && t.src.kind === 'scan' ? t.src : null;
    const w = document.createElement('div'); w.className = 's-wrap e-wrap d-wrap'; dWrap = w;
    w.innerHTML = `<div class="s-scrim" data-dclose></div>
      <div class="s-sheet e-sheet d-sheet" role="dialog" aria-modal="true" aria-labelledby="d-t">
        <div class="s-grab" aria-hidden="true"></div>
        <div class="s-head"><h2 id="d-t">Detail transaksi</h2><button class="s-x" type="button" data-dclose aria-label="Tutup">${icon('x')}</button></div>
        <div class="d-hero ${g ? 'gc' : 'g-in'}" ${g ? `style="${sty(g)}"` : ''}>
          <span class="d-ic">${g ? emo(g) : icon('in')}</span>
          <p class="d-type">${typeL}</p>
          <p class="d-amt num">${inc ? '+' : '−'}${S.rp(t.amount)}</p>
          <p class="d-note">${S.esc(t.note)}</p></div>
        <dl class="d-info">
          ${g ? `<div><dt>Dari dompet</dt><dd><span class="emo">${S.esc(g.ic)}</span> <span class="d-data">${S.esc(g.name)}</span></dd></div>` : ''}
          <div><dt>Kategori</dt><dd class="d-data">${S.esc(t.cat)}</dd></div>
          <div><dt>Tanggal</dt><dd>${S.fmtDate(t.date, true)} ${t.date.slice(0, 4)}</dd></div>
          <div><dt>Dicatat oleh</dt><dd>${t.who ? S.esc(t.who) : 'Data lama sheet'}</dd></div>
          <div><dt>Sumber</dt><dd>${sc ? `Scan nota · <span class="d-data">${S.esc(sc.store)}</span>` : 'Dicatat manual'}</dd></div>
        </dl>
        ${sc ? `<div class="d-scan">${sc.photo ? `<button type="button" class="d-thumb" data-dzoom aria-label="Lihat foto nota lebih besar"><img src="${sc.photo}" alt=""></button>` : ''}
          <ul class="d-items">${sc.items.map(it => `<li><span class="d-data">${S.esc(it.name)}</span><b class="num">${S.rp(it.price)}</b></li>`).join('') || '<li>Nggak ada daftar barang.</li>'}</ul></div>` : ''}
        ${t.type === 'Spending' && b ? `<section class="d-box"><p class="d-k">Budget ${S.esc(t.cat)} bulan ini</p>
          <div class="d-bar"><i class="${g ? 'gc' : ''}" style="${g ? sty(g) + ';' : ''}width:${pct(sp, b)}%"></i></div>
          <p class="d-v ${sp > b ? 'over' : ''}">${sp > b ? 'lebih ' + S.rp(sp - b) + ' dari ' + S.rp(b) : 'sisa ' + S.rp(b - sp) + ' dari ' + S.rp(b)}</p>
          <p class="d-hint">Catatan ini ${Math.round(t.amount / b * 100)}% dari budget sebulan.</p></section>` : ''}
        ${h ? `<section class="d-box d-habit"><p class="d-k">${S.esc(h.label)}</p><p class="d-v">total ${S.rp(h.total)}</p></section>` : ''}
        <p class="d-sync ${window.KAS_SYNC && KAS_SYNC.on() ? 'is-' + (t.sync || 'kirim') : ''}">${window.KAS_SYNC && KAS_SYNC.on() ? (t.sync === 'ok' ? 'Tersimpan di sheet' : t.sync === 'gagal' ? 'Belum masuk sheet, nanti disamain lagi' : 'Nunggu dikirim ke sheet') : S.app ? 'Tersimpan di HP, belum nyambung ke sheet' : 'Belum nyambung ke sheet (demo)'}</p>
        <div class="d-acts"><button type="button" class="d-btn" data-dedit>${icon('pen')} Ubah</button><button type="button" class="d-btn" data-dagain>${icon('plus')} Catat lagi</button></div>
        <button type="button" class="e-del" data-ddel>Hapus catatan</button>
      </div>`;
    document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
    let confirm = false;
    w.addEventListener('click', e => {
      const x = e.target.closest('button,[data-dclose]'); if (!x) return;
      if (x.hasAttribute('data-dclose')) return closeDetail();
      if (x.hasAttribute('data-dzoom')) {
        const z = document.createElement('div'); z.className = 'sc-zoom d-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'Foto nota');
        z.innerHTML = `<img src="${sc.photo}" alt="Foto nota"><button type="button" class="s-x" aria-label="Tutup foto">${icon('x')}</button>`;
        const shut = () => { z.remove(); x.focus(); }; z.addEventListener('click', ev => { ev.stopPropagation(); shut(); }); z.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); shut(); } });
        w.appendChild(z); z.querySelector('button').focus(); return;
      }
      if (x.hasAttribute('data-dedit')) { closeDetail(true); setTimeout(() => S.openAdd({ edit: t }), 330); return; }
      if (x.hasAttribute('data-dagain')) { S.add({ amount: t.amount, type: t.type, cat: t.cat, note: t.note, who: t.who || 'Nadhir', src: t.src }); closeDetail(true); S.toast(`${t.note} dicatat lagi buat hari ini${S.app ? '' : ' (demo)'}`); return; }
      if (x.hasAttribute('data-ddel')) {
        if (!confirm) { confirm = true; x.textContent = 'Yakin? Tekan sekali lagi buat hapus'; x.classList.add('warn'); return; }
        closeDetail(true); S.remove(t.id); S.toast(`${t.note} dihapus`); return;
      }
    });
    const onKey = e => {
      if (dWrap !== w) return document.removeEventListener('keydown', onKey, true);
      if (w.querySelector('.d-zoom')) return;
      if (e.key === 'Escape') { e.stopPropagation(); closeDetail(); }
      if (e.key === 'Tab') { const f = [...w.querySelectorAll('button')].filter(x => x.offsetParent !== null); const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    };
    document.addEventListener('keydown', onKey, true);
    setTimeout(() => { const c = w.querySelector('.s-x'); c && c.focus(); }, 80);
  }
  function closeDetail(skipFocus) {
    if (!dWrap) return; const w = dWrap; dWrap = null; w.classList.remove('on'); setTimeout(() => w.remove(), 320);
    if (!skipFocus && dFocus && dFocus.isConnected && dFocus.focus) dFocus.focus();
  }

  /* ---------- editor dompet ---------- */
  let edWrap = null, edFocus = null;
  function openEditor(g) {
    edFocus = document.activeElement;
    const isNew = !g, custom = isNew || g.custom;
    const st = { name: g ? g.name : '', color: g ? g.color : (PAL.find(p => !G.some(x => x.color === p.k)) || PAL[0]).k, ic: g ? g.ic : '💰', confirm: false,
      rows: g ? g.cats.map(c => ({ orig: c, name: c, budget: String(S.BUDGET[c] || ''), to: 'self', open: false, del: false })) : [{ orig: null, name: '', budget: '', to: 'self', open: false, del: false }] };
    const rp = v => v ? Number(v).toLocaleString('id-ID') : '';
    const w = document.createElement('div'); w.className = 's-wrap e-wrap'; edWrap = w;
    w.innerHTML = `<div class="s-scrim" data-eclose></div>
      <div class="s-sheet e-sheet" role="dialog" aria-modal="true" aria-labelledby="e-t">
        <div class="s-grab" aria-hidden="true"></div>
        <div class="s-head"><h2 id="e-t">${isNew ? 'Dompet baru' : 'Ubah dompet'}</h2><button class="s-x" type="button" data-eclose aria-label="Tutup">${icon('x')}</button></div>
        <div class="e-prev gc" aria-hidden="true"><span class="e-prev-ic"></span><span class="e-prev-t"><b></b><small></small></span></div>
        <label class="s-lbl" for="e-name">Nama dompet</label>
        <input id="e-name" class="s-note" maxlength="24" autocomplete="off" placeholder="Contoh: Kucing, Tabungan, Liburan" value="${S.esc(st.name)}">
        <div class="e-kh"><p class="s-lbl" id="e-kl">Kategori di dompet ini${capy('cinta', 'kat', 34)}</p><span class="e-ktot"></span></div>
        <ul class="e-kats" aria-labelledby="e-kl"></ul>
        <button type="button" class="e-kadd" data-kadd>${icon('plus')} Tambah kategori</button>
        <p class="s-lbl" id="e-cl">Warna</p>
        <div class="e-sw" role="radiogroup" aria-labelledby="e-cl">${PAL.map(p => `<button type="button" role="radio" data-color="${p.k}" aria-label="${p.name}" style="--sw:${p.bg};--swi:${p.ink}">${icon('check')}</button>`).join('')}</div>
        <label class="s-lbl" for="e-emo">Emoji <span>(ketik dari keyboard HP, atau pilih di bawah)</span></label>
        <div class="e-emo"><span class="e-emo-now emo" aria-hidden="true"></span><input id="e-emo" autocomplete="off" enterkeyhint="done" placeholder="Ketik 1 emoji"></div>
        <p class="e-emo-err" hidden>Itu bukan emoji. Coba buka keyboard emoji di HP (tombol 😊 atau 🌐).</p>
        <div class="e-pick" role="radiogroup" aria-label="Saran emoji">${EMOJI.map(([t, list]) => `<p class="e-pt">${t}</p><div class="e-ic">${list.map(e => `<button type="button" role="radio" data-emo="${e}" class="emo">${e}</button>`).join('')}</div>`).join('')}</div>
        <p class="s-err e-err" role="alert" hidden></p>
        <button type="button" class="s-save" data-esave>${isNew ? 'Buat dompet' : 'Simpan'}</button>
        ${!isNew && !g.cats.includes(LAIN) ? `<button type="button" class="e-del" data-edel>Hapus dompet</button>` : ''}
      </div>`;
    document.body.appendChild(w);
    const $ = s => w.querySelector(s), $$ = s => [...w.querySelectorAll(s)];
    function paint() {
      const p = PAL.find(x => x.k === st.color) || PAL[0];
      const pv = $('.e-prev'); pv.style.setProperty('--c', p.bg); pv.style.setProperty('--gi', p.ink);
      $('.e-prev-ic').textContent = st.ic; $('.e-emo-now').textContent = st.ic;
      $('.e-prev-t b').textContent = st.name.trim() || 'Nama dompet';
      const tot = st.rows.filter(r => !r.del && r.to === 'self').reduce((a, r) => a + (Number(r.budget) || 0), 0);
      $('.e-prev-t small').textContent = tot ? 'Budget ' + S.rp(tot) + ' per bulan' : 'Budget belum diisi';
      $('.e-ktot').textContent = tot ? 'Total ' + S.rp(tot) : '';
      $$('[data-color]').forEach(b => b.setAttribute('aria-checked', b.dataset.color === st.color));
      $$('[data-emo]').forEach(b => b.setAttribute('aria-checked', b.dataset.emo === st.ic));
    }
    const others = G.filter(x => x !== g);
    function rows() {
      $('.e-kats').innerHTML = st.rows.map((r, i) => {
        const lain = r.orig === LAIN, label = S.esc(r.name || 'kategori baru');
        if (r.del) return `<li class="e-kat gone" data-r="${i}"><span><s>${S.esc(r.orig)}</s> dihapus, transaksinya nanti pindah ke ${LAIN}</span><button type="button" class="e-kundo" data-kundo="${i}">Batalin</button></li>`;
        const to = others.find(x => x.id === r.to);
        return `<li class="e-kat ${r.open ? 'open' : ''}" data-r="${i}">
          <input class="k-name" data-kn="${i}" maxlength="24" autocomplete="off" enterkeyhint="next" value="${S.esc(r.name)}" placeholder="${isNew && st.rows.length === 1 ? 'Kosongin = sama kayak nama dompet' : 'Nama kategori'}" aria-label="Nama kategori ${i + 1}" ${lain ? 'readonly title="Lain-Lain nggak bisa diganti nama"' : ''}>
          <div class="e-bud k-bud"><span>Rp</span><input data-kb="${i}" inputmode="numeric" autocomplete="off" placeholder="0" value="${rp(r.budget)}" aria-label="Budget per bulan ${label}"></div>
          <button type="button" class="k-more" data-kmore="${i}" aria-expanded="${r.open}" aria-label="Pilihan lain buat ${label}">${icon('more')}</button>
          ${to ? `<p class="k-move">Pindah ke ${S.esc(to.ic)} ${S.esc(to.name)} waktu disimpan</p>` : ''}
          ${r.open ? `<div class="k-opt">${others.length ? `<label class="k-to">Pindah ke dompet<select data-kto="${i}"><option value="self">Tetap di sini</option>${others.map(x => `<option value="${x.id}" ${x.id === r.to ? 'selected' : ''}>${S.esc(x.ic)} ${S.esc(x.name)}</option>`).join('')}</select></label>` : ''}
            ${lain ? `<p class="k-note">${LAIN} nggak bisa dihapus, jadi tempat pindahan transaksi.</p>` : `<button type="button" class="k-del" data-kdel="${i}">Hapus kategori</button>`}</div>` : ''}
        </li>`;
      }).join('');
    }
    rows();
    w.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.kn != null) { st.rows[+t.dataset.kn].name = t.value; err(''); }
      else if (t.dataset.kb != null) { const d = t.value.replace(/\D/g, '').slice(0, 11); st.rows[+t.dataset.kb].budget = d; t.value = rp(d); err(''); paint(); }
    });
    w.addEventListener('change', e => { const t = e.target; if (t.dataset.kto != null) { st.rows[+t.dataset.kto].to = t.value; rows(); paint(); const s2 = w.querySelector(`[data-kto="${t.dataset.kto}"]`); s2 && s2.focus(); } });
    function err(msg) { const e = $('.e-err'); e.textContent = msg; e.hidden = !msg; if (msg) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); } }
    paint(); requestAnimationFrame(() => w.classList.add('on'));
    $('#e-name').addEventListener('input', e => { st.name = e.target.value; err(''); paint(); });
    $('#e-emo').addEventListener('input', e => { const v = e.target.value; if (!v.trim()) { $('.e-emo-err').hidden = true; return; }
      const em = firstEmoji(v); $('.e-emo-err').hidden = !!em;
      if (em) { st.ic = em; e.target.value = em; const pv = $('.e-prev-ic'); pv.classList.remove('pop'); void pv.offsetWidth; pv.classList.add('pop'); paint(); } });
    w.addEventListener('click', e => {
      const t = e.target.closest('button,[data-eclose]'); if (!t) return;
      if (t.hasAttribute('data-eclose')) return closeEditor();
      if (t.dataset.color) { st.color = t.dataset.color; const pv = $('.e-prev'); pv.classList.remove('pop'); void pv.offsetWidth; pv.classList.add('pop'); return paint(); }
      if (t.dataset.emo) { st.ic = t.dataset.emo; $('#e-emo').value = ''; $('.e-emo-err').hidden = true; const pv = $('.e-prev-ic'); pv.classList.remove('pop'); void pv.offsetWidth; pv.classList.add('pop'); return paint(); }
      if (t.dataset.kmore != null) { const i = +t.dataset.kmore; st.rows[i].open = !st.rows[i].open; rows(); const b = w.querySelector(`[data-kmore="${i}"]`); b && b.focus(); return; }
      if (t.dataset.kdel != null) { const i = +t.dataset.kdel, r = st.rows[i];
        if (!r.orig) st.rows.splice(i, 1); else { r.del = true; r.open = false; }
        if (!st.rows.length) st.rows.push({ orig: null, name: '', budget: '', to: 'self', open: false, del: false });
        rows(); paint(); const f2 = w.querySelector(`[data-kundo="${i}"]`) || w.querySelector('[data-kadd]'); f2.focus(); return; }
      if (t.dataset.kundo != null) { const i = +t.dataset.kundo; st.rows[i].del = false; rows(); paint(); w.querySelector(`[data-kn="${i}"]`).focus(); return; }
      if (t.hasAttribute('data-kadd')) { st.rows.push({ orig: null, name: '', budget: '', to: 'self', open: false, del: false }); rows(); paint(); w.querySelector(`[data-kn="${st.rows.length - 1}"]`).focus(); return; }
      if (t.hasAttribute('data-edel')) {
        if (!st.confirm) { st.confirm = true; t.textContent = 'Yakin? Tekan sekali lagi buat hapus'; t.classList.add('warn'); return; }
        const moved = S.tx.filter(x => x.type === 'Spending' && g.cats.includes(x.cat));
        g.cats.forEach(c => remap(c, LAIN));
        G = G.filter(x => x !== g); syncCats(G); save(); closeEditor(true); location.hash = '#beranda'; render();
        S.toast(`Dompet ${g.name} dihapus${moved.length ? `, ${moved.length} transaksi dipindah ke Lain-Lain` : ''}`); return;
      }
      if (t.hasAttribute('data-esave')) {
        const name = cleanName(st.name);
        if (!name) return err('Nama dompetnya diisi dulu ya.');
        if (G.some(x => x !== g && x.name.toLowerCase() === name.toLowerCase())) return err(`Udah ada dompet bernama ${name}.`);
        const live = st.rows.filter(r => !r.del);
        live.forEach(r => { r.name = cleanName(r.name); });
        if (isNew && live.length === 1 && !live[0].name) live[0].name = name;
        if (!live.some(r => r.to === 'self')) return err('Dompet minimal punya 1 kategori. Kalau udah nggak dipakai, hapus dompetnya aja.');
        const mine = st.rows.filter(r => r.orig).map(r => r.orig); /* nama lama di form ini boleh dipakai ulang */
        for (let i = 0; i < live.length; i++) {
          const r = live[i], e2 = catNameErr(r.name, mine);
          if (e2) return err(e2);
          if (live.some((x, j) => j < i && x.name.toLowerCase() === r.name.toLowerCase())) return err(`Kategori ${r.name} dobel. Pakai nama lain.`);
        }
        st.rows.filter(r => r.del && r.orig).forEach(r => remap(r.orig, LAIN));
        live.forEach(r => { if (r.orig && r.orig !== r.name) remap(r.orig, r.name); });
        const tg = isNew ? { id: 'c' + Date.now().toString(36), custom: true } : g;
        Object.assign(tg, { name, ic: st.ic, color: st.color, cats: [], bud: {} });
        live.forEach(r => { const w2 = r.to === 'self' ? tg : G.find(x => x.id === r.to); if (!w2) return; w2.cats.push(r.name); w2.bud[r.name] = Number(r.budget) || 0; });
        if (isNew) G.push(tg);
        const before = { ...S.BUDGET };
        syncCats(G); bumped = tg.id;
        Object.keys(S.BUDGET).forEach(c => { if (S.BUDGET[c] !== before[c]) tell({ kind: 'budget', month: S.monthKey, cat: c, amount: S.BUDGET[c] }); });
        const nMove = live.filter(r => r.to !== 'self').length;
        save(); closeEditor(true); render(); S.toast((isNew ? `Dompet ${name} dibuat` : `Dompet ${name} disimpan`) + (nMove ? `, ${nMove} kategori dipindah` : '')); bumped = null;
      }
    });
    const onKey = e => {
      if (edWrap !== w) return document.removeEventListener('keydown', onKey, true);
      if (e.key === 'Escape') { e.stopPropagation(); closeEditor(); }
      if (e.key === 'Tab') { const f = $$('button:not([disabled]),input,select').filter(x => x.offsetParent !== null); const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
      if (e.key === 'Enter' && e.target.dataset && e.target.dataset.kn != null) { e.preventDefault(); const b = w.querySelector(`[data-kb="${e.target.dataset.kn}"]`); b && b.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    setTimeout(() => $('#e-name').focus(), 80);
  }
  function closeEditor(skipFocus) {
    if (!edWrap) return; const w = edWrap; edWrap = null;
    w.classList.remove('on'); setTimeout(() => w.remove(), 320);
    if (!skipFocus && edFocus && edFocus.focus) edFocus.focus();
  }

  /* ---------- kerangka + navigasi ---------- */
  const TABS = [['beranda', 'Beranda', 'home'], ['analisis', 'Analisis', 'chart'], [null], ['tagihan', 'Tagihan', 'bill'], ['riwayat', 'Riwayat', 'list']];
  function route() { return (location.hash.slice(1) || 'beranda'); }
  function render() {
    const r = route(), nw = S.consumeNew(), base = r.split('/')[0];
    const html = base === 'dompet' ? wallet(r.split('/')[1], nw) : base === 'analisis' ? analysis() : base === 'tagihan' ? bills() : base === 'riwayat' ? history(nw) : home(nw);
    const app = document.getElementById('app');
    const changed = r !== lastRoute; const push = base === 'dompet' && changed, pop = lastRoute.startsWith('dompet') && changed;
    app.innerHTML = `<div class="screen ${changed ? (push ? 'push' : pop ? 'pop' : 'fade') : ''}">${html}</div>`;
    document.getElementById('nav').innerHTML = TABS.map(t => t[0] ? `<a href="#${t[0]}" class="tab" ${base === t[0] ? 'aria-current="page"' : ''} aria-label="${t[1]}">${icon(t[2])}<span>${t[1]}</span></a>`
      : `<button class="tab plus" data-act="catat" aria-label="Catat pengeluaran">${icon('plus')}</button>`).join('');
    document.getElementById('nav').hidden = base === 'dompet';
    if (base === 'dompet' && wallet.ch) wallet.ch.bind(document.getElementById('chart'));
    const bal = document.getElementById('bal'); if (bal && !hidden) { S.tween(bal, shown.bal == null ? S.sisa() : shown.bal, S.sisa()); shown.bal = S.sisa(); }
    if (changed) { window.scrollTo(0, 0); lastRoute = r; }
    if (window.parent !== window) { try { window.parent.postMessage({ kasBg: getComputedStyle(document.body).backgroundColor }, '*'); } catch (e) {} } // bingkai HP: status bar ikut warna latar
  }
  function rerenderList() { // pencarian: cuma ganti daftar, biar fokus input nggak hilang
    const r = route(), box = document.getElementById('txs'); if (!box) return;
    const items = r.startsWith('dompet') ? S.spending().filter(t => (G.find(g => g.id === r.split('/')[1]) || G[0]).cats.includes(t.cat) && match(t)).reverse() : S.tx.filter(match).reverse();
    box.innerHTML = list(items) || noneMsg();
  }
  window.addEventListener('hashchange', () => { q = ''; render(); });
  document.addEventListener('click', e => {
    const tb = e.target.closest('button[data-tx]'); if (tb) { openDetail(Number(tb.dataset.tx)); return; }
    if (e.target.closest('.e-wrap')) return; // panel dompet & tagihan punya handler sendiri
    const a = e.target.closest('[data-act]');
    if (a) { a.dataset.act === 'masuk' ? S.openAdd({ type: 'Income' }) : S.openAdd({ cat: a.dataset.cat }); return; }
    const th = e.target.closest('#theme'); if (th) { window.toggleTheme && window.toggleTheme(th); return; }
    if (e.target.closest('[data-new]')) { openEditor(null); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) { openEditor(G.find(g => g.id === ed.dataset.edit)); return; }
    if (e.target.closest('[data-scannota]')) { window.SCAN && window.SCAN.open(); return; }
    if (e.target.closest('#eye')) { hidden = !hidden; render(); document.getElementById('eye').focus(); return; }
    const w = e.target.closest('[data-week]'); if (w) { week = w.dataset.week; render(); document.querySelector(`[data-week="${week}"]`).focus(); return; }
    const b = e.target.closest('[data-bill]'); if (b) { const id = b.dataset.bill; const pm = BS.paid[billM] = BS.paid[billM] || {}; pm[id] = !pm[id]; if (!pm[id]) delete pm[id];
      saveBills(); render(); const nb = document.querySelector(`[data-bill="${id}"]`); nb && nb.focus(); const it = billsOf(billM).find(x => x.id === id);
      it && tell({ kind: 'bill', month: billM, name: it.name, paid: it.paid }); S.toast(it && it.paid ? `${it.name} ditandai lunas` : `${it ? it.name : 'Tagihan'} balik ke belum lunas`); return; }
    if (e.target.closest('[data-badd]')) { openBillEditor(null); return; }
    const be = e.target.closest('[data-bedit]'); if (be) { openBillEditor(billsOf(billM).find(x => x.id === be.dataset.bedit)); return; }
    const mo = e.target.closest('[data-mon]'); if (mo && !mo.disabled) { const i = MONTHS.indexOf(billM) + Number(mo.dataset.mon); if (MONTHS[i]) { billM = MONTHS[i]; render(); const nb = document.querySelector(`[data-mon="${mo.dataset.mon}"]`); nb && !nb.disabled ? nb.focus() : document.querySelector('.mon b').focus && null; } return; }
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; rerenderList(); } });
  S.mount(render);
  /* ---------- sambungan sheet (sync.js) ---------- */
  function tell(detail) { window.dispatchEvent(new CustomEvent('kas:ubah', { detail })); }
  /* data budget & tagihan dari sheet → app. Balikin yang di app ada tapi di sheet kosong (biar dikirim ke sheet). */
  function applySheet(d) {
    const push = [];
    G.forEach(g => g.cats.forEach(c => {
      const v = d.bud ? d.bud[c] : undefined;
      if (v != null) g.bud[c] = v; else if (v === null && g.bud[c] > 0) push.push({ kind: 'budget', month: d.month, cat: c, amount: g.bud[c] });
    }));
    syncCats(G); save();
    (d.bills || []).forEach(sb => {
      let it = BS.items.find(x => x.name.toLowerCase() === sb.name.toLowerCase());
      if (!it) { let id = slug(sb.name); while (BS.items.some(x => x.id === id)) id += '-2'; it = { id, name: sb.name, amount: sb.amount, due: null, repeat: true, from: d.month, until: null }; BS.items.push(it); }
      else if (it.repeat && it.from > d.month) it.from = d.month;
      const pm = BS.paid[d.month] = BS.paid[d.month] || {}; if (sb.paid) pm[it.id] = true; else delete pm[it.id];
      const cur = billsOf(d.month).find(x => x.id === it.id);
      if (sb.amount != null && cur && cur.amount !== sb.amount) { const om = BS.over[d.month] = BS.over[d.month] || {}; om[it.id] = { ...(om[it.id] || {}), amount: sb.amount }; }
      else if (sb.amount == null && cur && cur.amount) push.push({ kind: 'bill', month: d.month, name: it.name, amount: cur.amount });
    });
    saveBills(); render();
    return push;
  }
  window.DASH = { get GROUPS() { return G; }, PAL, KEY, render, applySheet };
})();
