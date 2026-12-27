/* Kas Rumah ↔ Google Sheet (lewat Apps Script di sheet). Dipasang di app asli (desain 2), setelah shared.js.
   - Catatan baru/ubah/hapus masuk antrian di HP dulu, lalu dikirim ke sheet (aman kalau lagi nggak ada sinyal).
   - Tiap app dibuka / balik dibuka: data bulan ini ditarik dari sheet (sheet = sumber utama), plus budget & tagihan.
   - Kode sambung (alamat Apps Script + token rahasia) ditempel sekali per HP di Pengaturan (tap avatar).
   - Scan nota lewat sheet: kunci Gemini disimpan di Apps Script, HP nggak perlu kunci. */
(function () {
  const K = (window.KAS_KEY || location.pathname.split('/').pop());
  const CK = 'kas-sheet:sambung:' + K, QK = 'kas-sheet:antrian:' + K, LK = 'kas-sheet:terakhir:' + K;
  const FLOW_OF = { Spending: 'Spending', Income: 'Income', Cicilan: 'Bayar Cicilan / Utang' };
  const TYPE_OF = f => f === 'Income' || f === 'Cicilan / Utang Baru' ? 'Income' : f === 'Spending' || !f ? 'Spending' : 'Cicilan';
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let cfg = read(CK, null), Q = read(QK, []), busy = false, last = read(LK, null), state = 'idle', lastErr = '';
  const on = () => !!(cfg && cfg.u && cfg.t);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const fp = t => ({ date: t.date, note: t.note, amount: t.amount });
  const saveQ = () => write(QK, Q);

  /* ---------- kirim ke Apps Script ---------- */
  async function api(body, timeout = 25000) {
    if (!on()) throw Object.assign(new Error('belum'), { kind: 'belum' });
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), timeout);
    let r;
    try { r = await fetch(cfg.u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, token: cfg.t }), signal: ctl.signal, redirect: 'follow' }); }
    catch (e) { throw Object.assign(new Error('jaringan'), { kind: 'jaringan' }); }
    finally { clearTimeout(tm); }
    let j; try { j = await r.json(); } catch (e) { throw Object.assign(new Error('server'), { kind: 'server' }); }
    if (!j.ok) throw Object.assign(new Error(j.msg || j.err), { kind: j.err || 'server' });
    return j;
  }

  /* ---------- tempel ke fungsi catat yang udah ada ---------- */
  const _add = S.add, _update = S.update, _remove = S.remove;
  S.add = function (o) {
    const t = _add(o);
    if (on()) { t.cid = uid(); t.sync = 'kirim'; Q.push({ op: 'add', cid: t.cid }); saveQ(); S.save(); flush(); }
    return t;
  };
  S.update = function (id, patch) {
    const t = _update(id, patch);
    if (t && on()) {
      if (!t.cid) t.cid = uid();
      const pendingAdd = Q.some(q => q.op === 'add' && q.cid === t.cid);
      if (!pendingAdd && !Q.some(q => q.op === 'update' && q.cid === t.cid)) Q.push({ op: 'update', cid: t.cid });
      t.sync = 'kirim'; saveQ(); S.save(); flush();
    }
    return t;
  };
  S.remove = function (id) {
    const before = S.tx.find(x => x.id === id);
    const t = _remove(id);
    if (t && on()) {
      const hadAdd = Q.some(q => q.op === 'add' && q.cid === t.cid);
      Q = Q.filter(q => q.cid !== t.cid || q.op === 'remove');
      if (!hadAdd && t.row) Q.push({ op: 'remove', cid: t.cid || uid(), row: t.row, mon: t.mon, old: t.sent || fp(before || t) });
      saveQ(); flush();
    }
    return t;
  };
  window.addEventListener('kas:ubah', e => {
    if (!on()) return; const d = e.detail || {};
    if (d.kind === 'bill') { Q = Q.filter(q => !(q.op === 'bill' && q.month === d.month && q.name === d.name && ('paid' in d) === ('paid' in q))); Q.push({ op: 'bill', ...d }); }
    if (d.kind === 'budget') { Q = Q.filter(q => !(q.op === 'budget' && q.month === d.month && q.cat === d.cat)); Q.push({ op: 'budget', month: d.month, cat: d.cat, amount: d.amount }); }
    saveQ(); flush();
  });
  const txBody = t => ({ date: t.date, note: t.note, amount: t.amount, type: t.flow && TYPE_OF(t.flow) === t.type ? t.flow : FLOW_OF[t.type] || 'Spending', cat: t.cat });

  /* ---------- antrian ---------- */
  async function flush() {
    if (busy || !on() || !Q.length) return;
    if (navigator.onLine === false) { setState('offline'); return; }
    busy = true; setState('kirim');
    try {
      while (Q.length) {
        const q = Q[0], t = q.cid ? S.tx.find(x => x.cid === q.cid) : null;
        try {
          if (q.op === 'add') {
            if (t) { const r = await api({ action: 'add', cid: q.cid, tx: txBody(t) }); t.row = r.row; t.mon = r.month; t.sent = fp(t); t.sync = 'ok'; t.flow = t.flow || FLOW_OF[t.type]; }
          } else if (q.op === 'update') {
            if (t && t.row) { const r = await api({ action: 'update', month: t.mon, row: t.row, old: t.sent, tx: txBody(t) }); t.row = r.row; t.mon = r.month; t.sent = fp(t); t.sync = 'ok'; }
            else if (t && !t.row) { Q.push({ op: 'add', cid: t.cid }); }
          } else if (q.op === 'remove') {
            await api({ action: 'remove', month: q.mon, row: q.row, old: q.old });
          } else if (q.op === 'bill') {
            const b = { action: 'bill', month: q.month, name: q.name }; if ('paid' in q) b.paid = q.paid; if ('amount' in q) b.amount = q.amount;
            await api(b);
          } else if (q.op === 'budget') {
            await api({ action: 'budget', month: q.month, cat: q.cat, amount: q.amount });
          }
          Q.shift(); saveQ(); S.save();
        } catch (e) {
          if (e.kind === 'jaringan' || e.kind === 'server') { q.tries = (q.tries || 0) + 1; saveQ(); if (q.tries < 6) { setState('offline'); return; } }
          if (e.kind === 'token') { setState('token'); return; }
          if (e.kind === 'tahun' || e.kind === 'tab') { if (t) t.sync = 'gagal'; S.save(); setState('tahun', e.message); return; }
          /* berubah / data / lainnya: buang dari antrian, nanti disamain lagi waktu tarik data */
          if (t) t.sync = 'gagal'; lastErr = e.message; Q.shift(); saveQ(); S.save();
        }
      }
      setState('ok'); last = Date.now(); write(LK, last);
    } finally { busy = false; S.emit(); }
  }

  /* ---------- tarik data bulan ini dari sheet ---------- */
  async function pull(month = S.monthKey) {
    if (!on()) return;
    await flush(); /* kirim yang nunggu dulu biar nggak ketimpa */
    if (Q.length) return;
    let d; try { d = await api({ action: 'load', month }); }
    catch (e) { setState(e.kind === 'token' ? 'token' : e.kind === 'tahun' ? 'tahun' : 'offline', e.message); return; }
    const mine = S.tx.filter(t => t.date.slice(0, 7) === month || t.mon === month);
    const fromSheet = d.tx.map(r => {
      const hit = mine.find(t => t.mon === month && t.row === r.row && t.date === r.date && t.amount === r.amount && t.note === r.note)
        || mine.find(t => !t.row && t.sync === 'ok' && t.date === r.date && t.amount === r.amount && t.note === r.note);
      return { ...(hit || {}), id: hit ? hit.id : undefined, date: r.date, note: r.note || r.cat, amount: r.amount, type: TYPE_OF(r.flow), flow: r.flow, cat: r.cat, row: r.row, mon: month, sent: { date: r.date, note: r.note, amount: r.amount }, sync: 'ok', who: hit ? hit.who : null };
    });
    const keep = S.tx.filter(t => !(t.date.slice(0, 7) === month || t.mon === month) || (!t.row && t.sync !== 'ok')); /* bulan lain + yang belum kekirim */
    let maxId = S.tx.reduce((m, t) => Math.max(m, t.id || 0), 0);
    fromSheet.forEach(t => { if (!t.id) t.id = ++maxId; });
    S.tx.splice(0, S.tx.length, ...keep, ...fromSheet.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.row - b.row));
    S.save();
    const push = window.DASH && window.DASH.applySheet ? window.DASH.applySheet(d) : [];
    push.forEach(p => window.dispatchEvent(new CustomEvent('kas:ubah', { detail: p })));
    if (d.cats && d.cats.spending) cfg.cats = d.cats; write(CK, cfg);
    last = Date.now(); write(LK, last); setState('ok'); S.emit();
  }

  /* ---------- status ---------- */
  const listeners = [];
  function setState(s, msg) { state = s; if (msg) lastErr = msg; listeners.forEach(f => f()); }
  function status() {
    const wait = Q.filter(q => q.op !== 'bill' && q.op !== 'budget').length;
    if (!on()) return { kind: 'belum', text: 'Belum nyambung ke sheet' };
    if (state === 'token') return { kind: 'gagal', text: 'Kode sambung udah nggak berlaku. Tempel kode baru.' };
    if (state === 'tahun') return { kind: 'gagal', text: lastErr || 'Sheet buat tahun ini belum disiapin.' };
    if (state === 'kirim') return { kind: 'kirim', text: 'Lagi ngirim ke sheet…' };
    if (wait || state === 'offline') return { kind: 'kirim', text: wait ? `${wait} catatan nunggu internet buat dikirim ke sheet` : 'Nggak ada internet, data disimpan di HP dulu' };
    return { kind: 'ok', text: last ? `Nyambung ke sheet · disamain ${new Date(last).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : 'Nyambung ke sheet' };
  }

  /* ---------- sambung / putus ---------- */
  function decode(raw) {
    let s = String(raw || '').trim(); const m = s.match(/#sambung=([A-Za-z0-9_\-=]+)/); if (m) s = m[1];
    try { const o = JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/'))); if (o.u && o.t && (/^https:\/\/script\.google(usercontent)?\.com\//.test(o.u) || (location.hostname === 'localhost' && /^http:\/\/localhost:\d+\//.test(o.u)))) return o; /* localhost cuma buat tes */ } catch (e) {}
    return null;
  }
  async function connect(raw) {
    const o = decode(raw); if (!o) throw Object.assign(new Error('kode'), { kind: 'kode' });
    if (/\/dev$/.test(o.u)) throw Object.assign(new Error('dev'), { kind: 'dev' }); /* alamat tes Apps Script: cuma bisa dibuka pemilik yang login */
    const prev = cfg; cfg = { u: o.u, t: o.t };
    try { const r = await api({ action: 'ping' }); cfg.sheet = r.sheet; cfg.gemini = r.gemini; write(CK, cfg); }
    catch (e) { cfg = prev; throw e; }
    /* catatan yang dibikin sebelum nyambung: ikut dikirim ke sheet (bulan ini aja) */
    S.tx.filter(t => !t.row && !t.cid && t.date.slice(0, 7) === S.monthKey).forEach(t => { t.cid = uid(); t.sync = 'kirim'; Q.push({ op: 'add', cid: t.cid }); });
    saveQ(); S.save();
    await pull();
    return cfg;
  }
  function disconnect() { cfg = null; Q = []; try { localStorage.removeItem(CK); localStorage.removeItem(QK); localStorage.removeItem(LK); } catch (e) {} S.tx.forEach(t => { delete t.sync; }); S.save(); setState('idle'); S.emit(); }

  /* ---------- scan lewat sheet ---------- */
  async function scan(image, prompt) { const r = await api({ action: 'scan', image, prompt }, 60000); return r.text; }

  /* ---------- otomatis ---------- */
  addEventListener('online', () => flush());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
  /* link #sambung=... (kalau dibuka di browser yang sama dengan app) */
  if (/#sambung=/.test(location.hash)) {
    const raw = location.hash; history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => connect(raw).then(c => S.toast(`Nyambung ke sheet ${c.sheet || ''}`.trim())).catch(e => S.toast(e.kind === 'kode' ? 'Kode sambungnya nggak valid' : 'Gagal nyambung ke sheet. Coba lagi.')), 400);
  } else if (on()) setTimeout(() => pull(), 600);


  /* ---------- layar Pengaturan (tap avatar) ---------- */
  let pw = null, pFocus = null;
  const kodeOf = () => cfg ? btoa(JSON.stringify({ u: cfg.u, t: cfg.t })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : '';
  function paintSettings() {
    if (!pw) return;
    const st = status(), hasKey = (() => { try { return !!localStorage.getItem('kas-gemini:kunci'); } catch (e) { return false; } })();
    pw.querySelector('.set-body').innerHTML = `
      <section class="set-card">
        <div class="set-h"><h3>Google Sheet</h3><span class="set-dot is-${st.kind}" aria-hidden="true"></span></div>
        <p class="set-st" aria-live="polite">${S.esc(st.text)}</p>
        ${on() ? `${cfg.sheet ? `<p class="set-sub">File: <b>${S.esc(cfg.sheet)}</b></p>` : ''}
          <div class="set-acts"><button type="button" class="d-btn" data-sync>Samain sekarang</button><button type="button" class="d-btn" data-share>Kode buat HP lain</button></div>
          <button type="button" class="e-del" data-unlink>Putuskan dari sheet</button>`
        : `<p class="set-sub">Tempel <b>kode sambung</b> dari Apps Script (fungsi linkSambung). Cukup sekali per HP, data kamu dan Hilda jadi gabung.</p>
          <label class="s-lbl" for="set-kode">Kode sambung</label>
          <textarea id="set-kode" class="s-note set-kode" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tempel kode atau link sambung di sini"></textarea>
          <p class="s-err set-err" role="alert" hidden></p>
          <button type="button" class="s-save" data-link>Sambungkan</button>`}
      </section>
      <section class="set-card">
        <div class="set-h"><h3>Scan nota</h3></div>
        <p class="set-st">${on() && cfg.gemini ? 'Pakai kunci Gemini yang ada di sheet. HP ini nggak perlu kunci.' : hasKey ? 'Pakai kunci Gemini yang tersimpan di HP ini.' : 'Belum ada kunci Gemini.'}</p>
        ${on() && cfg.gemini ? '' : `<button type="button" class="d-btn set-wide" data-gem>${hasKey ? 'Ganti kunci Gemini' : 'Pasang kunci Gemini'}</button>`}
      </section>`;
  }
  function openSettings() {
    if (pw) return; pFocus = document.activeElement;
    pw = document.createElement('div'); pw.className = 's-wrap e-wrap set-wrap';
    pw.innerHTML = `<div class="s-scrim" data-pclose></div><div class="s-sheet e-sheet" role="dialog" aria-modal="true" aria-labelledby="set-t">
      <div class="s-grab" aria-hidden="true"></div><div class="s-head"><h2 id="set-t">Pengaturan</h2><button class="s-x" type="button" data-pclose aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="set-body"></div></div>`;
    document.body.appendChild(pw); paintSettings(); requestAnimationFrame(() => pw && pw.classList.add('on'));
    setTimeout(() => { const x = pw && pw.querySelector('.s-x'); x && x.focus(); }, 80);
    let confirmUnlink = false;
    pw.addEventListener('click', async e => {
      const b = e.target.closest('button,[data-pclose]'); if (!b) return;
      if (b.hasAttribute('data-pclose')) return closeSettings();
      if (b.hasAttribute('data-link')) {
        const ta = pw.querySelector('#set-kode'), er = pw.querySelector('.set-err');
        b.disabled = true; b.textContent = 'Lagi nyambung…'; er.hidden = true;
        try { const c = await connect(ta.value); S.toast(`Nyambung ke sheet ${c.sheet || ''}`.trim()); paintSettings(); }
        catch (x) { b.disabled = false; b.textContent = 'Sambungkan'; er.textContent = x.kind === 'dev' ? 'Kode ini pakai alamat tes Apps Script (/dev), jadi HP nggak bisa masuk. Di Apps Script: Deploy → Manage deployments → salin URL Web app (/exec) → tempel di URL_WEB_APP → simpan → jalankan linkSambung lagi.' : x.kind === 'kode' ? 'Kodenya nggak valid. Salin ulang dari Apps Script.' : x.kind === 'token' ? 'Kodenya udah nggak berlaku. Jalankan linkSambung lagi.' : x.kind === 'jaringan' ? 'Nggak bisa ngehubungin sheet. Cek internet, atau pastiin Apps Script udah di-Deploy sebagai Web app (akses: Anyone).' : 'Gagal nyambung: ' + (x.message || x.kind); er.hidden = false; ta.focus(); }
        return;
      }
      if (b.hasAttribute('data-sync')) { b.disabled = true; b.textContent = 'Lagi nyamain…'; await pull(); S.toast(status().kind === 'ok' ? 'Udah sama dengan sheet' : status().text); paintSettings(); return; }
      if (b.hasAttribute('data-share')) {
        const k = kodeOf();
        try { if (navigator.share) await navigator.share({ title: 'Kode sambung Kas Rumah', text: k }); else { await navigator.clipboard.writeText(k); S.toast('Kode disalin. Tempel di Pengaturan HP lain.'); } } catch (x) {}
        return;
      }
      if (b.hasAttribute('data-unlink')) {
        if (!confirmUnlink) { confirmUnlink = true; b.textContent = 'Yakin? Tekan sekali lagi buat putuskan'; b.classList.add('warn'); return; }
        disconnect(); S.toast('Kas Rumah diputus dari sheet. Catatan tetap ada di HP.'); paintSettings(); return;
      }
      if (b.hasAttribute('data-gem')) { closeSettings(true); setTimeout(() => window.SCAN && SCAN.open({ key: true }), 330); return; }
    });
    pw.addEventListener('keydown', e => { if (e.target.matches('textarea,input')) e.stopPropagation(); });
    document.addEventListener('keydown', escP, true);
  }
  function escP(e) { if (e.key === 'Escape' && pw) { e.stopPropagation(); closeSettings(); } }
  function closeSettings(skip) {
    if (!pw) return; const w = pw; pw = null; document.removeEventListener('keydown', escP, true);
    w.classList.remove('on'); setTimeout(() => w.remove(), 320); if (!skip && pFocus && pFocus.isConnected) pFocus.focus();
  }
  listeners.push(paintSettings);
  document.addEventListener('click', e => { if (e.target.closest('[data-settings]')) openSettings(); });

  window.KAS_SYNC = { on, connect, disconnect, pull, flush, status, scan, onChange: f => listeners.push(f), get cfg() { return cfg; }, get queue() { return Q.slice(); }, decode, openSettings };
})();
