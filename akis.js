// Anlık akış: bülten, oran, skor ve sonuçlar doğrudan iddaa.com'dan okunur.
// Her spor için bir kez tam liste indirilir; sonraki sorgular "version" ile yalnızca değişenleri getirir (yaklaşık yarım KB).
const SB = 'https://sportsbookv2.iddaa.com/sportsbook/', STT = 'https://statisticsv2.iddaa.com/';
// Pazar kodları, veritabanındaki oran_topla ile aynıdır.
const OPZ = { 1: { '1_1': 'MS', '2_100': 'HMS', '2_101': 'AU', '2_89': 'KG', '2_92': 'CS', '2_91': 'TC', '2_4': 'TG', '2_603': 'EAU', '2_604': 'DAU', '2_88': 'IY', '2_60': 'IYAU', '2_90': 'IYMS', '2_36': '2Y', '2_7': 'MSAU', '2_700': 'AUKG', '2_698': 'MSKG', '2_77': 'IYCS', '2_720': 'IYKG' },
  2: { '1_2': 'MK', '2_113': 'HK', '2_114': 'TS', '2_619': 'EAU', '2_620': 'DAU', '2_621': 'IY', '2_115': 'IYHK', '2_116': 'IYTS' }, 4: { '1_21': 'MS' }, 5: { '1_9': 'MK', '2_168': 'TS' }, 6: { '1_16': 'MS' }, 16: { '2_875': 'MK', '2_877': 'TS' }, 23: { '1_10': 'MK', '2_217': 'TS' }, 117: { '2_637': 'MK' }, 137: { '2_884': 'MS', '2_887': 'AU' }, 153: { '2_888': 'MK' } };
const KARTAD = { 1: 'soccer', 2: 'basketball', 4: 'icehockey', 5: 'tennis', 6: 'handball', 23: 'volleyball' };
const AK = { sp: {}, lig: new Map(), son: new Map(), o: new WeakMap() };
const akJ = async u => { const c = new AbortController(), z = setTimeout(() => c.abort(), 9e3); try { const r = await fetch(u, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw new Error('iddaa.com yanıt vermedi.'); return (await r.json()).data; } finally { clearTimeout(z); } };
const adCoz = t => String(t || '').replace(/\bTurkey\b/g, 'Türkiye').replace(/&apos;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
const anaK = e => e.mpi || e.i;
function oranTopla(l, sp) { const o = {}, z = OPZ[sp] || {}; for (const m of l || []) { const a = z[m.t + '_' + m.st]; if (a && (m.s ?? 1) === 1) o[a + (m.sov != null ? ':' + m.sov : '')] = [...m.o].sort((p, q) => p.no - q.no).map(p => p.odd); } return o; }
const akO = (e, sp) => { let o = AK.o.get(e); if (!o) { o = oranTopla(e.m, sp); if (!o.MS && !o.MK) o = {}; AK.o.set(e, o); } return o; };
// 0: aynı, 1: yalnızca oranlar değişti, 2: açılan veya kapanan seçenek var
const oranFark = (a, b) => { const x = Object.keys(a || {}), y = Object.keys(b || {}); if (x.length !== y.length || y.some(k => !a[k] || a[k].length !== b[k].length)) return 2; return y.some(k => b[k].some((v, i) => v !== a[k][i])) ? 1 : 0; };

async function akisLig() { for (const x of await akJ(SB + 'competitions')) AK.lig.set(String(x.i), [adCoz(x.n), x.cid || '']); }
// Bir sporun son sorgudan beri değişenlerini alır. Aynı spor için iki sorgu üst üste binmez.
async function akisCek(sp, canliVar) {
  const a = AK.sp[sp] ||= { v: [0, 0], e: [new Map(), new Map()], ana: new Map(), kim: {}, tam: false, z1: 0 }; if (a.mes) return null; a.mes = true;
  try {
    const u = t => akJ(`${SB}events?st=${sp}&type=${t}&version=${a.v[t]}`), t1 = !a.tam || canliVar || Date.now() - a.z1 > 5e3;
    const [x, y] = await Promise.all([u(0), t1 ? u(1).catch(() => null) : null]); if (!x || !Array.isArray(x.events)) throw new Error('iddaa.com yanıt vermedi.');
    const deg = new Set(); let ilk = !a.tam;
    const isle = (d, t) => { const e = a.e[t]; if (!d.isdiff) { ilk = true; e.clear(); if (!t) a.ana.clear(); }
      for (const i of d.rmi || []) { const o = e.get(i); if (!o) continue; e.delete(i); if (!t) a.ana.delete(anaK(o)); deg.add(anaK(o)); }
      for (const o of d.events) { e.set(o.i, o); if (!t) a.ana.set(anaK(o), o); deg.add(anaK(o)); } a.v[t] = d.version; };
    isle(x, 0); let canli = [];
    if (y && Array.isArray(y.events)) { a.z1 = Date.now(); isle(y, 1); const eski = { ...a.kim }; if (!y.isdiff) a.kim = {}; for (const i of y.rmi || []) delete a.kim[i]; canli = canliCoz(y, sp, a.kim); const v = new Set(Object.values(a.kim)); for (const i of new Set(Object.values(eski))) if (!v.has(i)) canli.push({ i, kapandi: true }); }
    a.tam = true; return { deg, ilk, canli };
  } finally { a.mes = false; }
}
// Başlamamış maçın oranını akıştaki son haline getirir.
function akisMac(m, sessiz) {
  const a = AK.sp[m.spor]; if (!a || !a.tam || m.durum !== 'bekliyor' || new Date(m.baslama) <= V.simdi()) return 0;
  const e = a.ana.get(m.id); if (!e && a.ana.size <= (m.spor === 1 ? 20 : 0)) return 0;
  if (e && Math.abs(e.d * 1e3 - new Date(m.baslama)) > 999) m.baslama = new Date(e.d * 1e3).toISOString();
  const o = e ? akO(e, m.spor) : {}, f = oranFark(m.oranlar, o); if (f) { if (!sessiz) yonYaz(m.id, m.oranlar, o); m.oranlar = o; } return f;
}
const satir = (id, sp, ci, d, ev, dep, oc, o) => { const l = AK.lig.get(String(ci)) || ['Diğer', '']; return { id, lig: l[0], ulke: l[1], baslama: new Date(d * 1e3).toISOString(), ev: adCoz(ev), dep: adCoz(dep), populer: oc || 0, oranlar: o, durum: 'bekliyor', ev_gol: null, dep_gol: null, iy_ev: null, iy_dep: null, dakika: null, spor: sp, toplam: null, donem: null, ev_logo: null, dep_logo: null, lig_logo: null, ev_form: null, dep_form: null, gizli: false, one: false }; };
const ayniM = m => new Date(m.baslama).getTime() + '|' + m.ev + '|' + m.dep;
// Akıştaki maçlardan listede olmayanları satıra çevirir (sunucusuz çalışırken kullanılır).
function akisSatir(sp, var_) {
  const a = AK.sp[sp], l = [], kim = new Set(), ad = new Set(); for (const m of var_) { kim.add(m.id); if (m.spor === sp) ad.add(ayniM(m)); }
  const ek = (e, o) => { const id = anaK(e); if (!e.an || kim.has(id)) return; const m = satir(id, sp, e.ci, e.d, e.hn, e.an, e.oc, o), k = ayniM(m); if (ad.has(k)) return; kim.add(id); ad.add(k); l.push(m); };
  if (!a) return l; for (const e of a.e[0].values()) { const o = akO(e, sp); if (Object.keys(o).length) ek(e, o); }
  for (const e of a.e[1].values()) if (e.bp === 1 || (sp === 1 && !(e.m || []).length)) ek(e, {}); return l;
}
// Biten ve oynanan maçların skoru
async function akisSon(sp, gun) {
  const d = await akJ(`${STT}live-results?sportId=${sp}&date=${gun.replace(/-/g, '')}`), l = [];
  for (const e of (d && d.events) || []) { if (e.phase !== 1 && e.phase !== 2) continue; const b = e.phase === 2, s = canliSkor(sp, d.sc && d.sc[e.eventId], b); if (!s) continue; const t = s.ev_gol + s.dep_gol;
    if (b && ((sp === 2 && t < 40) || (sp === 153 && t < 20) || (sp === 23 && Math.max(s.ev_gol, s.dep_gol) < 3) || (sp === 5 && s.ev_gol === s.dep_gol))) continue;
    l.push({ i: e.eventId, sp, ci: e.ci, d: e.eventDate, ev: e.homeTeam, dep: e.awayTeam, durum: b ? 'bitti' : 'canli', s }); if (b) AK.son.set(e.eventId, { ...s, durum: 'bitti' }); }
  return l;
}
const kartOku = async m => { const k = await akJ(`${STT}statistics/${KARTAD[m.spor]}/match-card/${m.id}`), f = t => Array.isArray(t && t.lfive) ? t.lfive.join('').slice(0, 5) : null; return k && k.h ? { ev_logo: k.h.lu || null, dep_logo: k.a && k.a.lu || null, lig_logo: k.lg && k.lg.dlu || null, ev_form: f(k.h), dep_form: f(k.a) } : {}; };
