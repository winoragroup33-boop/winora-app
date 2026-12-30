// iddaa.com canlı bülteni: anlık oran, skor ve maç istatistiği. Yalnızca okunur; kupon sonuçları sunucudaki skordan hesaplanır.
const CPZ = { 1: { '4_4': 'MS', '4_14': 'AU', '4_131': 'KG', '4_34': 'SG', '4_23': 'KM' }, 2: { '4_71': 'MK', '4_286': 'HK', '4_606': 'IY', '4_769': 'CY' }, 4: { '4_1': 'MS' }, 6: { '4_3': 'MS' }, 23: { '4_114': 'MK', '4_18': 'TS' }, 137: { '4_779': 'MS', '4_780': 'AU', '4_815': 'SG' }, 153: { '4_786': 'MK' } };
const canliSkor = (sp, s, bitti) => {
  const h = s && s.ht, a = s && s.at; if (!h || !a) return null; const p = x => x.qs || x.ss || [], r = { iy_ev: h.ht ?? null, iy_dep: a.ht ?? null, donem: null, toplam: null, dakika: null };
  let e = h.c ?? h.r, d = a.c ?? a.r; if (sp === 1) { e = h.r; d = a.r; } if (sp === 4 || sp === 6) { e = h.r ?? h.c; d = a.r ?? a.c; }
  if (sp === 1 || sp === 6 || sp === 137) r.dakika = s.min ?? null; if (sp === 4) r.donem = p(h).filter(q => q.n > 0).length;
  if (sp === 2 || sp === 153) { r.donem = p(h).filter(q => q.n < 5).length; r.toplam = e + d; }
  if (sp === 5 || sp === 23) { const n = p(h).length; r.donem = n; r.toplam = n ? [...p(h), ...p(a)].reduce((t, q) => t + q.s, 0) + (sp === 5 ? p(h).filter((q, i) => q.s === 6 && (p(a)[i] || {}).s === 6).length : 0) : null; if (sp === 23 && bitti) { const b = p(h).map((q, i) => [q.s, (p(a)[i] || {}).s || 0]).filter(z => Math.max(...z) >= 15 && Math.abs(z[0] - z[1]) >= 2); e = b.filter(z => z[0] > z[1]).length; d = b.length - e; } else if (sp === 23 && String(s.s) !== '73' && (e || 0) + (d || 0) < n - 1) { const b = p(h).slice(0, n - 1).map((q, i) => q.s > (p(a)[i] || {}).s); e = b.filter(Boolean).length; d = b.length - e; } }
  if (e == null || d == null) return null; r.ev_gol = e; r.dep_gol = d; if (sp === 1) r.ist = { ko: [h.co || 0, a.co || 0], sk: [h.yc || 0, a.yc || 0], kk: [h.rc || 0, a.rc || 0] }; return r;
};
// Yanıtı maç listesine çevirir. kim: iddaa'nın ikinci kimliğini asıl maça bağlar ve sorgular arasında saklanır.
function canliCoz(d, sp, kim) {
  const l = new Map(), al = i => { if (!l.has(i)) l.set(i, { i }); return l.get(i); };
  for (const x of d.events || []) { if (!x.an) continue; const i = x.mpi || x.i; if (x.bp !== 1) { delete kim[x.i]; continue; } kim[x.i] = i; const y = al(i); y.ev = x.hn; y.dep = x.an; y.d = x.d; y.o = {}; y.k = {};
    for (const m of x.m) { const a = (CPZ[sp] || {})[m.t + '_' + m.st]; if (!a) continue; const k = a + (m.sov ? ':' + m.sov : ''); if (y.o[k] && m.s !== 1) continue; y.o[k] = [...m.o].sort((p, q) => p.no - q.no).map(p => p.odd); if (m.s !== 1) y.k[k] = 1; else delete y.k[k]; } }
  for (const id in d.sc || {}) { const i = kim[id]; if (!i) continue; const s = canliSkor(sp, d.sc[id]); if (s) al(i).s = s; }
  return [...l.values()];
}
