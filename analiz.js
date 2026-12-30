// Oran analizi ve sistemin kupon seçimi.
// Maç sonucu ve 2.5 alt/üst oranlarından bayi payı çıkarılır, iki takımın beklenen golü bulunur (Poisson) ve bütün seçeneklerin ihtimali hesaplanır.
// Son 5 maç ve oranın açılıştan beri değişimi küçük düzeltmeler yapar. Aynı hesap veritabanında yz_ işlevlerindedir.
const GM = new WeakMap(), topla = a => a.reduce((t, x) => t + x, 0), paysiz = a => { const q = a.map(x => 1 / x), t = topla(q); return q.map(x => x / t); };
const golIzgara = (a, b) => { const p = l => { const x = [Math.exp(-l)]; for (let i = 1; i <= 10; i++) x[i] = x[i - 1] * l / i; return x; }, x = p(a), y = p(b), t = topla(x) * topla(y); return x.map(i => y.map(j => i * j / t)); };
function golModel(o) {
  if (!o || !o.MS || !o['AU:2.5'] || [...o.MS, ...o['AU:2.5']].some(x => !(x > 1))) return null; if (GM.has(o)) return GM.get(o);
  const [h, , a] = paysiz(o.MS), alt = paysiz(o['AU:2.5'])[0]; let x = .2, y = 8; for (let i = 0; i < 40; i++) { const t = (x + y) / 2; if (Math.exp(-t) * (1 + t + t * t / 2) > alt) x = t; else y = t; }
  const T = (x + y) / 2; x = .05 - T; y = T - .05; for (let i = 0; i < 40; i++) { const d = (x + y) / 2, g = golIzgara((T + d) / 2, (T - d) / 2); let f = 0; g.forEach((r, i) => r.forEach((v, j) => f += i > j ? v : i < j ? -v : 0)); if (f < h - a) x = d; else y = d; }
  const d = (x + y) / 2, r = { ev: (T + d) / 2, dep: (T - d) / 2 }; r.g = golIzgara(r.ev, r.dep); GM.set(o, r); return r;
}
const ihtimal = (m, p, no) => { const g = golModel(m.oranlar); if (!g) return null; let t = 0; g.g.forEach((r, i) => r.forEach((v, j) => { if (sonuc(p, no, { ev_gol: i, dep_gol: j })) t += v; })); return t; };
const formP = f => f && f.length >= 3 ? topla([...f].map(x => x === 'G' ? 3 : x === 'B' ? 1 : 0)) / (3 * f.length) : null;
const acilisO = (m, p, no) => m.acilis && m.acilis[p] ? m.acilis[p][no - 1] : null;
function yzIhtimal(m, p, no) {
  let t = ihtimal(m, p, no); if (t == null) return null; const a = formP(m.ev_form), b = formP(m.dep_form), k = tur(p), yon_ = (k === 'MS' && no === 1) || (k === 'CS' && no === 1) ? 1 : (k === 'MS' && no === 3) || (k === 'CS' && no === 3) ? -1 : 0;
  if (a != null && b != null) t += .04 * (a - b) * yon_; const o = oranAl(m, p, no), c = acilisO(m, p, no); if (c > 1 && o > 1) t += Math.max(-.03, Math.min(.03, (c - o) / c * .2)); return Math.max(.01, Math.min(.99, t));
}
const YZA = [['MS', 3], ['CS', 3], ['AU:1.5', 2], ['AU:2.5', 2], ['AU:3.5', 2], ['KG', 2]];
const YZT = { saglam: ['Sağlam kupon', 'İhtimali en yüksek seçenekler', .70, .99, 1.18, 1.7], dengeli: ['Dengeli kupon', 'Oran ile ihtimal arasında denge', .52, .70, 1.4, 2.1], yuksek: ['Yüksek oranlı kupon', 'Tutması zor, kazancı büyük', .33, .52, 2, 3.4] };
function yzSec(maclar, simdi) {
  const son = simdi + 936e5, L = maclar.filter(m => m.spor === 1 && m.durum === 'bekliyor' && !m.gizli && !m.kalkti && +new Date(m.baslama) > simdi + 18e5 && +new Date(m.baslama) < son && golModel(m.oranlar)).sort((a, b) => b.populer - a.populer || a.id - b.id).slice(0, 60), kul_ = new Set(), r = [];
  const P = x => Math.round(x.t * x.oran * 1e9), A = L.flatMap(m => YZA.flatMap(([p, n], s) => m.oranlar[p] ? Array.from({ length: n }, (_, i) => ({ mac: m.id, pazar: p, no: i + 1, oran: m.oranlar[p][i], t: yzIhtimal(m, p, i + 1), s: s * 10 + i })) : []).filter(x => x.oran > 1 && !(x.pazar === 'CS' && x.no === 2))).sort((x, y) => P(y) - P(x) || x.mac - y.mac || x.s - y.s);
  // Bir kuponda aynı tür seçim iki kez, bir günde aynı maç iki kuponda yer almaz.
  for (const k in YZT) { const [, , a, b, c, d] = YZT[k], tr = new Set(), s = []; for (const x of A) { if (s.length === 3) break; if (kul_.has(x.mac) || tr.has(x.pazar + x.no) || x.t < a || x.t >= b || x.oran < c || x.oran > d) continue; s.push(x); kul_.add(x.mac); tr.add(x.pazar + x.no); }
    if (s.length > 1) r.push({ yz: k, secim: s }); }
  return r;
}
const yuz = x => '%' + Math.round(x * 100);
// Seçimin gerekçesi, yalnızca eldeki sayılardan yazılır.
function neden(m, p, no, oran) {
  const t = yzIhtimal(m, p, no); if (t == null) return ''; const l = [`Hesaplanan ihtimal ${yuz(t)}`], c = acilisO(m, p, no), k = tur(p), f = (ad, x) => { const g = [...x].filter(y => y === 'G').length; return `${ad} son ${x.length} maçta ${g} galibiyet`; };
  if (c > 1 && Math.abs(c - oran) / c >= .02) l.push(`oran ${od(c)} açıldı, ${od(oran)} oldu`); if ((k === 'MS' || k === 'CS') && no !== 2) { const x = no === 1 ? m.ev_form : m.dep_form; if (x && x.length >= 3) l.push(f(no === 1 ? 'ev sahibi' : 'deplasman', x)); } else { const g = golModel(m.oranlar); l.push(`beklenen toplam gol ${(g.ev + g.dep).toFixed(1)}`); }
  return l.join(', ') + '.';
}

/* ── ekran ── */
const olasC = m => { const [a, b, c] = [1, 2, 3].map(n => ihtimal(m, 'MS', n)); return `<div class="olc" role="img" aria-label="Ev sahibi ${yuz(a)}, beraberlik ${yuz(b)}, deplasman ${yuz(c)}"><i style="flex:${a}"><b>1</b> ${yuz(a)}</i><i style="flex:${b}"><b>0</b> ${yuz(b)}</i><i style="flex:${c}"><b>2</b> ${yuz(c)}</i></div>`; };
const olasO = m => { const g = golModel(m.oranlar); return `<dl class="olo"><div><dt>Beklenen gol</dt><dd>${g.ev.toFixed(1)} - ${g.dep.toFixed(1)}</dd></div><div><dt>Üst 2.5</dt><dd>${yuz(ihtimal(m, 'AU:2.5', 2))}</dd></div><div><dt>KG Var</dt><dd>${yuz(ihtimal(m, 'KG', 1))}</dd></div></dl>`; };
const olasM = m => golModel(m.oranlar) && !kapali(m) ? `<section class="pn"><div class="bh"><h2>Oran analizi</h2><a href="#oran">Tümü</a></div><div class="olk">${olasC(m)}${olasO(m)}</div></section>` : '';
function hareketL() {
  const l = []; for (const m of MC()) { if (!acikO(m) || !m.acilis) continue; for (const [p, n] of [['MS', 3], ['MK', 2], ['AU:2.5', 2], ['KG', 2]]) if (m.oranlar[p] && m.acilis[p]) for (let i = 1; i <= n; i++) { const o = oranAl(m, p, i), a = acilisO(m, p, i); if (o > 1 && a > 1 && a < 15 && Math.abs(o - a) / a >= .03) l.push({ m, p, no: i, a, o, y: (o - a) / a }); } } return l;
}
const harS = x => `<article class="har"><div class="ara"><a href="#mac-${+x.m.id}">${E(x.m.ev)} - ${E(x.m.dep)}</a><small>${E(pzAd(x.p))}: <b>${E(scAd(x.p, x.no))}</b>, ${gunAd(gunK(x.m.baslama))} ${saat(x.m.baslama)}</small></div><span class="hrf ${x.y < 0 ? 'eks' : 'art'}"><small>${od(x.a)}</small>${x.y < 0 ? '−' : '+'}%${Math.abs(x.y * 100).toFixed(0)}</span>${orBtn(x.m, x.p, x.no, 'Şimdi')}</article>`;
const YZ = () => D.yz || [];
const yzGun = () => { const g = YZ().length ? gunK(YZ()[0].zaman) : ''; return YZ().filter(k => gunK(k.zaman) === g); };
const yzK = k => { const T = YZT[k.yz] || ['Kupon', ''], ac = k.secim.filter(x => !kapali(macBul(x.mac) || x.m)); return `<article class="fis yzk"><header><h2>${T[0]}<small>${T[1]}</small></h2><span class="etiket ${k.durum === 'bekliyor' ? '' : KD[k.durum][1] || 'yes'}">${k.durum === 'bekliyor' ? 'Oran ' + od(k.oran) : KD[k.durum][0]}</span></header>${k.secim.map(x => { const m = macBul(x.mac) || x.m, n = m && m.oranlar && !kapali(m) ? neden(m, x.pazar, x.no, x.oran) : ''; return bacak(x) + (n ? `<p class="ndn">${E(n)}</p>` : ''); }).join('')}<footer>${k.durum !== 'bekliyor' ? '' : ac.length ? `<button class="btn" data-a="hazirAl" data-id="${+k.id}">Kuponuma ekle</button>` : '<span class="k s">Bütün maçlar başladı.</span>'}</footer></article>`; };
function karne() { const b = YZ().filter(k => k.durum === 'kazandi' || k.durum === 'kaybetti'), s = YZ().flatMap(k => k.secim).filter(x => x.durum === 'tuttu' || x.durum === 'yatti'), t = s.filter(x => x.durum === 'tuttu').length; return `<section class="ozt"><div><span>Tutan tahmin</span><b>${s.length ? `${t}/${s.length}` : '–'}</b></div><div><span>Tutan kupon</span><b>${b.length ? `${b.filter(k => k.durum === 'kazandi').length}/${b.length}` : '–'}</b></div><div><span>İsabet</span><b>${s.length ? yuz(t / s.length) : '–'}</b></div></section>`; }
SAD.oran = 'Oran analizi'; BOLAD.yz = 'Winora YZ kuponları';
SY.oran = () => {
  const t = S.oa || 'yz'; let h = '';
  if (t === 'yz') { const b = yzGun(), e = YZ().filter(k => !b.includes(k)).slice(0, 20); h = karne() + (b.length ? `<div class="fsl">${b.map(yzK).join('')}</div>` : '<div class="bos"><b>Bugünün kuponları hazırlanıyor</b>Oranlar açıldıkça her sabah yeni kupon çıkar.</div>') + `<p class="ust">Sistem kuponları kendi seçer. Oranlara, takımların son 5 maçına ve oranın değişimine bakar. Tahmindir, tutacağı kesin değildir.</p>` + (e.length ? `<h2 class="gcm">Önceki kuponlar</h2><div class="fsl">${e.map(yzK).join('')}</div>` : ''); }
  if (t === 'hareket') { const l = hareketL(), d = l.filter(x => x.y < 0).sort((a, b) => a.y - b.y).slice(0, 20), y = l.filter(x => x.y > 0).sort((a, b) => b.y - a.y).slice(0, 20), g = (ad, a, x) => x.length ? `<section class="pn"><div class="bh"><h2>${ad}</h2></div><p class="alb">${a}</p>${x.map(harS).join('')}</section>` : ''; h = g('Düşen oranlar', 'İhtimali artmış görülen seçenekler. İlk oran ve şimdiki oran.', d) + g('Yükselen oranlar', 'İhtimali azalmış görülen seçenekler.', y) || `<div class="bos"><b>Belirgin değişim yok</b>${V.arsiv ? 'Bu önizleme tek bir ana ait kayıt olduğu için değişim görünmez.' : 'Oranlar ilk görüldüğü andan beri en az %3 değişince burada listelenir.'}</div>`; }
  if (t === 'ihtimal') { const l = MC().filter(m => m.spor === 1 && acikO(m) && golModel(m.oranlar)).sort((a, b) => pop(b) - pop(a)).slice(0, S.oaN || 20), n = MC().filter(m => m.spor === 1 && acikO(m) && golModel(m.oranlar)).length; h = `<p class="ust">Oranlardan bayi payı çıkarılarak hesaplanan ihtimaller.</p>` + l.map(m => `<article class="pn olm"><a href="#mac-${+m.id}"><span class="cft">${am(m, 'ev')}${am(m, 'dep')}</span><span class="ara"><b>${E(m.ev)} - ${E(m.dep)}</b><small>${E(m.lig)}, ${gunAd(gunK(m.baslama))} ${saat(m.baslama)}</small></span></a>${olasC(m)}${olasO(m)}</article>`).join('') + (n > l.length ? '<div class="ygz"><button class="btn ikinci" data-a="oaDaha">Daha fazla maç</button></div>' : ''); }
  return bas(sAd('oran'), 'ana') + sek('Bölüm', [['yz', 'YZ kuponları'], ['hareket', 'Oran hareketleri'], ['ihtimal', 'Maç ihtimalleri']], t, 'oa', 'k') + h;
};
BOL.yz = () => { const b = yzGun().filter(k => k.durum === 'bekliyor' && k.secim.some(x => !kapali(macBul(x.mac) || x.m))); return b.length ? `<section class="pn">${kalin(bAd('yz'), 'Tümü', '#oran')}${b.map(k => `<div class="hzs"><div class="ara"><h3>${YZT[k.yz] ? YZT[k.yz][0] : 'Kupon'}</h3><span class="cfs">${k.secim.map(x => `<span class="cft">${am(x.m, 'ev')}${am(x.m, 'dep')}</span>`).join('')}</span></div><div class="hzo"><small>${k.secim.length} maç</small><b>${od(k.oran)}</b></div><button class="btn kucuk" data-a="hazirAl" data-id="${+k.id}">Ekle</button></div>`).join('')}</section>` : ''; };
Object.assign(A, { oa(b) { S.oa = b.dataset.k; S.oaN = 20; ciz(); scrollTo(0, 0); }, oaDaha() { S.oaN = (S.oaN || 20) + 20; ciz(); } });

/* ── profil resmi ── Resimler ayrı ve bir kez yüklenir; yoksa rumuzun ilk harfi görünür. */
const PFOTO = new Map(), fotoG = u => typeof u === 'string' && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : null;
function fotoAl() {
  const e = [...document.querySelectorAll('#kok [data-av]')], ek = [...new Set(e.map(x => x.dataset.av))].filter(i => i && !PFOTO.has(i)); if (!ek.length || !V.fotolar) return; ek.forEach(i => PFOTO.set(i, null));
  V.fotolar(ek).then(l => { for (const x of l) { const u = fotoG(x.foto); if (!u) continue; PFOTO.set(x.id, u); document.querySelectorAll(`[data-av="${CSS.escape(x.id)}"]`).forEach(k => k.replaceChildren(Object.assign(new Image(), { src: u, alt: '' }))); if (x.id === D?.ben.id && yol()[0] === 'ayarlar' && !yaziyor()) ciz(); } }).catch(() => ek.forEach(i => PFOTO.delete(i)));
}
Object.assign(A, { async fotoSil() { await V.fotoKaydet(null); PFOTO.set(D.ben.id, null); ciz(); bildir('Profil resmin kaldırıldı.'); } });
document.addEventListener('change', e => { if (e.target.id !== 'p-foto' || !e.target.files[0]) return; const f = e.target.files[0]; dene(async () => { const u = await kucult(f, 200, true); await V.fotoKaydet(u); PFOTO.set(D.ben.id, u); ciz(); bildir('Profil resmin güncellendi.'); }); });
