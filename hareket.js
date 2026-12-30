// Küçük hareketler. Sayfa sık sık yeniden çizildiği için her hareketin başlangıç anı saklanır; yeni çizimde kaldığı yerden sürer.
// Telefonunda hareketi azalt seçili olanlarda hiçbiri çalışmaz.
const HR = { an: new Map(), cip: {}, ac: {}, beg: {}, gol: new Map(), yol: null, dip: null, kasa: null, kim: null };
function oynat(el, ad, kare, ms, ek = {}) {
  if (AZ || !el) return; const t = performance.now(); if (!HR.an.has(ad)) HR.an.set(ad, t); const g = t - HR.an.get(ad); if (g >= ms) return;
  try { const a = el.animate(kare, { duration: ms, easing: 'cubic-bezier(.3,.7,.2,1)', ...ek }); a.currentTime = g; } catch {}
}
const hrBas = ad => HR.an.set(ad, performance.now());
function hareket() {
  if (AZ || !D) return; const k = $('#kok'), h = location.hash || '#ana', yeni = HR.yol !== h;
  if (yeni) { HR.yol = h; HR.cip = {}; HR.ac = {}; HR.beg = {}; HR.an.clear(); if (HR.ilk) hrBas('sayfa'); HR.ilk = 1; }
  // Sayfa değişince üst bölüm ve alt menü sabit kalır, yalnızca içerik belirir.
  if (HR.an.has('sayfa')) [...k.children].slice(0, 24).forEach(e => { if (!e.matches('.bas')) oynat(e, 'sayfa', [{ opacity: .5 }, { opacity: 1 }], 200, { easing: 'ease-out' }); });
  // Sekme çizgisi eski yerinden yenisine kayar.
  k.querySelectorAll('.cip').forEach((c, i) => {
    const b = c.querySelector('[aria-pressed=true]'); if (!b) return; const ad = i + c.getAttribute('aria-label'), e = HR.cip[ad], s = { x: b.offsetLeft, w: b.offsetWidth - 22, m: b.textContent };
    if (e && e.m !== s.m) { s.ex = e.x; s.ew = e.w; hrBas('cip' + ad); } else if (e) { s.ex = e.ex; s.ew = e.ew; } HR.cip[ad] = s;
    if (e && e.m !== s.m) hrBas('ic' + ad);
    if (HR.an.has('ic' + ad)) { let n = c.nextElementSibling, q = 0; while (n && q++ < 15) { oynat(n, 'ic' + ad, [{ opacity: .5 }, { opacity: 1 }], 180); n = n.nextElementSibling; } }
    if (s.ew) oynat(b, 'cip' + ad, [{ transform: `translateX(${s.ex - s.x}px) scaleX(${s.ew / s.w})` }, { transform: 'none' }], 220, { pseudoElement: '::after' });
  });
  // Açılan lig ve kupon yumuşakça belirir, oku döner.
  k.querySelectorAll('[data-a=kapat],[data-a=kpac]').forEach(b => {
    const ad = b.dataset.a + b.dataset.id, ac = b.getAttribute('aria-expanded') === 'true'; if (ad in HR.ac && HR.ac[ad] !== ac) { if (ac) hrBas('ac' + ad); else HR.an.delete('ac' + ad); } HR.ac[ad] = ac;
    if (ac && HR.an.has('ac' + ad)) { let e = b.nextElementSibling, n = 0; while (e && n++ < 12) { oynat(e, 'ac' + ad, [{ opacity: 0 }, { opacity: 1 }], 200); e = e.nextElementSibling; } if (b.dataset.a === 'kapat') oynat(b.querySelector('svg:last-child'), 'ac' + ad, [{ rotate: '0deg' }, { rotate: '180deg' }], 200); }
  });
  k.querySelectorAll('.bgn[data-id]').forEach(b => { const ad = b.dataset.a + b.dataset.id, v = b.getAttribute('aria-pressed') === 'true'; if (ad in HR.beg && !HR.beg[ad] && v) hrBas('beg' + ad); HR.beg[ad] = v; if (v && HR.an.has('beg' + ad)) oynat(b.querySelector('svg'), 'beg' + ad, [{ scale: .6, opacity: .4 }, { scale: 1, opacity: 1 }], 200); });
  cubukVur();
  // Alt menüde seçilen simge altın rengine döner.
  const d = document.querySelector('.dip [aria-current]:not(.kp)'), dh = d && d.getAttribute('href'); if (HR.dip && dh && HR.dip !== dh) hrBas('dip'); if (dh) HR.dip = dh; if (d && HR.an.has('dip')) oynat(d.querySelector('svg'), 'dip', [{ color: '#ffffffc7' }, { color: ST.vurgu }], 260);
  // Tutan kupon ilk görüldüğünde üstünden bir ışık geçer.
  const gor = JSON.parse(depo.al('w-tutan') || '[]');
  k.querySelectorAll('.kpn.kazandi').forEach(a => { const id = +a.querySelector('.kpb').dataset.id, ad = 'tut' + id; if (gor.includes(id) && !HR.an.has(ad)) return; if (!gor.includes(id)) { gor.push(id); depo.koy('w-tutan', JSON.stringify(gor.slice(-200))); } const i = document.createElement('i'); i.className = 'isik'; a.append(i); oynat(i, ad, [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], 1100, { easing: 'ease-in-out' }); });
  kasaVur(); golVur();
}
// Yüzde çubukları sayfa açılınca bir kez dolar.
function cubukVur() { document.querySelectorAll('#kok .ist2 i:not(.bs),#kok .nbz i').forEach((e, i) => oynat(e, 'cub' + i, [{ '--p': '0%' }, { '--p': e.style.getPropertyValue('--p') }], 500)); }
// Kasa değişince Wino Puan eski sayıdan yenisine akar.
function kasaVur() {
  const y = D.kasa, e = HR.kasa; HR.kasa = y; if (HR.kim !== D.ben.id) { HR.kim = D.ben.id; HR.say = null; return; } if (e != null && e !== y) HR.say = { e, y, t: performance.now() }; if (!HR.say) return;
  const adim = () => { const s = HR.say, n = $('#kok .kasa')?.firstChild; if (!s || !n || !D) return; const o = Math.min(1, (performance.now() - s.t) / 600); n.data = sayi(Math.round(s.e + (s.y - s.e) * (1 - (1 - o) ** 3))); if (o < 1) HR.kare = requestAnimationFrame(adim); else HR.say = null; };
  cancelAnimationFrame(HR.kare); adim();
}
// Gol: skoru değişen takımın sayısı birkaç saniye altın renkte kalır.
function golVur() {
  if (AZ || !D) return; const t = performance.now();
  for (const m of MC()) if (m.durum === 'canli' && m.ev_gol != null && m.spor === 1) { const e = HR.gol.get(m.id); if (!e) HR.gol.set(m.id, { s: [m.ev_gol, m.dep_gol] }); else if (e.s[0] !== m.ev_gol || e.s[1] !== m.dep_gol) { e.y = [m.ev_gol > e.s[0], m.dep_gol > e.s[1]]; e.t = t; e.s = [m.ev_gol, m.dep_gol]; } }
  for (const [id, e] of HR.gol) { if (!e.t || t - e.t > 4000) continue; document.querySelectorAll(`#kok .mac[data-m="${id}"] .skor`).forEach(s => e.y.forEach((v, i) => { if (!v || !s.children[i]) return; const a = s.children[i].animate([{ background: ST.vurgu, color: '#1b1400' }, { background: ST.vurgu, color: '#1b1400', offset: .7 }, {}], { duration: 4000 }); a.currentTime = t - e.t; })); document.querySelectorAll(`#kok .srt[data-m="${id}"]`).forEach(s => { const a = s.animate([{ background: ST.vurgu }, { background: ST.vurgu, offset: .7 }, {}], { duration: 4000 }); a.currentTime = t - e.t; }); }
}
