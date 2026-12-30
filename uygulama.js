// WinoraTV uygulaması. Sayfalar SY, dokunma eylemleri A, formlar F içinde. Çizimler cizim.js, site ayarları site.js, yönetim yonetim.js.
const TZ = 'Europe/Istanbul', $ = s => document.querySelector(s);
const DURUM = { bekliyor: 'Onay bekliyor', onayli: 'Onaylı bayi üyesi', cikti: 'Bayiden çıktı', engelli: 'Engelli' };
const fmt = (d, o) => new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, ...o }).format(new Date(d));
const saat = d => fmt(d, { hour: '2-digit', minute: '2-digit' });
const gunK = d => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ });
const bugun = (k = 0) => gunK(V.simdi() + k * 864e5);
const gunAd = k => k === bugun() ? 'Bugün' : k === bugun(1) ? 'Yarın' : k === bugun(-1) ? 'Dün' : fmt(k + 'T12:00:00+03:00', { weekday: 'short', day: 'numeric', month: 'short' });
const once = d => { const s = Math.max(0, V.simdi() - new Date(d)) / 6e4; return s < 1 ? 'şimdi' : s < 60 ? Math.floor(s) + ' dk önce' : s < 1440 ? Math.floor(s / 60) + ' sa önce' : fmt(d, { day: 'numeric', month: 'short' }); };
const od = n => n == null ? '–' : n < 1e4 ? Number(n).toFixed(2) : n < 1e6 ? Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) : Number(n).toLocaleString('tr-TR', { notation: 'compact', maximumFractionDigits: 2 });
const telD = t => { const d = String(t).replace(/\D/g, ''); return /5\d{9}$/.test(d) && d.length <= 14 ? d.slice(-10) : null; };
const telG = t => !t ? 'Kullanıcı adıyla giriyor' : '0' + t.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');

let D = null, S = { spor: 1, cs: 0, gun: null, ara: '', lig: '', kap: {}, sekme: 'ana', saate: false, kf: 'acik', bedel: 100, yer: {}, ed: 0, pt: 'hikaye', pe: 0, kasaE: null, donem: 'hafta', kat: '', sira: {}, konular: null, yanit: null, ySek: 'onay', Y: null, yAra: '', kayitF: false };
const tema = t => { document.documentElement.dataset.tema = t; depo.koy('w-tema4', t); };
document.documentElement.dataset.tema = depo.al('w-tema4') || 'acik';
const PD = {};
// Yönetimde gizlenen maç ve ligler listelerde görünmez; eski kuponlar yine de maçını bulur.
const SPOR = { 1: 'Futbol', 2: 'Basketbol', 137: 'E-Futbol', 153: 'E-Basketbol', 23: 'Voleybol', 5: 'Tenis', 16: 'Amerikan Futbolu', 4: 'Buz Hokeyi', 6: 'Hentbol', 117: 'MMA' };
// iddaa bu iki sporun sonucunu yayınlamıyor; oranlar görünür ama kupona eklenmez.
const SONUCSUZ = [16, 117];
const MC = () => D.maclar.filter(m => ST.spor.includes(m.spor) && !m.gizli && !m.kalkti && !ST.ligGizli.includes(m.lig));
const acikO = m => !kapali(m) && !!(m.oranlar && (m.oranlar.MS || m.oranlar.MK));
const bolumY = m => m.spor === 23 || m.spor === 5 ? `${+m.donem || 1}. set` : +m.donem ? `${+m.donem}. periyot` : 'Canlı';
const canliY = m => m.donem != null ? bolumY(m) : m.dakika ? (m.spor === 1 ? +m.dakika + '. dakika' : +m.dakika + "'") : 'Canlı';
// Oranı açılmamış maçta oynanma sayısı 0 gelir; büyük ligler yine de üstte dursun.
const BUYUK = /^(İngiltere Premier Lig|İspanya La Liga|İtalya Serie A|Almanya Bundesliga|Fransa Ligue 1|UEFA .*|Avrupa .*Ligi)$/;
const pop = m => (m.one ? 1e9 : 0) + (ST.ligOne.includes(m.lig) ? 1e7 * (20 - ST.ligOne.indexOf(m.lig)) : 0) + (m.ulke === 'TR' ? (m.spor === 1 ? 1e6 : 1e5) : 0) + (m.populer || 0) + (BUYUK.test(m.lig) ? 900 : 0);


/* ── ortak ── */
let bz;
function bildir(m, geri) {
  const b = $('#bildir'); b.replaceChildren(Object.assign(document.createElement('span'), { textContent: m }));
  if (geri) b.append(Object.assign(document.createElement('button'), { textContent: 'Geri al', onclick: () => { b.hidden = true; geri(); } }));
  b.hidden = true; void b.offsetWidth; b.hidden = false; clearTimeout(bz); bz = setTimeout(() => b.hidden = true, geri ? 6000 : 3500);
}
const sor = (b, m, evet, tehlike) => new Promise(ok => {
  const p = $('#pencere'); p.innerHTML = `<h2>${E(b)}</h2><p class="s" style="margin-top:8px">${E(m)}</p><div class="satir"><button class="btn ikinci" value="0">Vazgeç</button><button class="btn" value="1" ${tehlike ? 'style="background:#bb2c1c"' : ''}>${E(evet)}</button></div>`;
  p.onclick = e => { const x = e.target.closest('button'); if (x) p.close(x.value); }; p.onclose = () => ok(p.returnValue === '1'); p.returnValue = '0'; p.showModal();
});
const goster = (b, h) => { const p = $('#pencere'); p.innerHTML = `<h2>${E(b)}</h2><div class="k" style="margin-top:10px;max-height:60dvh;overflow:auto">${h}</div><div class="satir"><button class="btn">Kapat</button></div>`; p.onclick = e => { if (e.target.closest('.btn')) p.close(); }; p.onclose = null; p.showModal(); };
const iskelet = '<div class="isk" role="status" aria-label="Yükleniyor"><i></i><i></i><i></i><i></i></div>';
const yon = () => D && D.ben.rol === 'yonetici';
const benEd = () => yon() ? null : D.editorler.find(e => e.benim);
const yazar = () => D.ben.durum === 'onayli' && !D.ben.susturuldu;
const kapali = m => m.durum !== 'bekliyor' || new Date(m.baslama) <= V.simdi();
const dis = (u, ic, c = '') => `<a href="${u}" target="_blank" rel="noopener" class="${c}">${ic}</a>`;
const SAD = { ana: 'Ana sayfa', bulten: 'Bülten', analiz: 'Analiz', kuponlarim: 'Kuponlar', canli: 'Canlı', populer: 'Popüler', hazir: 'Hazır kuponlar', siralama: 'Sıralama', forum: 'Forum', bayi: 'Bayi', video: 'Videolar', kural: 'Nasıl oynanır' };
const sAd = k => ST.menuAd[k] || SAD[k];
const bas = (b, g) => `<header class="bas">${g ? `<a class="ib" href="#${g === 'geri' ? 'bulten' : g}" ${g === 'geri' ? 'data-a="geri"' : ''} aria-label="Geri">${ik('geri')}</a>` : `<a class="lgb" href="#ana" aria-label="${E(ST.ad)} ana sayfa"><img src="${logoS()}" alt=""></a>`}<h1>${E(b)}</h1>${g ? '' : yon() ? `<a class="ynt" href="#yonetim">Yönetim${S.bekleyen ? ` <b>${S.bekleyen}</b>` : ''}</a>` : benEd() ? `<a class="ynt" href="#editor-${+benEd().id}">Profilim</a>` : ''}<a class="kasa" href="#kuponlarim" aria-label="Kasan ${sayi(D.kasa)} Wino Puan">${sayi(D.kasa)}<small>Wino Puan</small></a>${g ? '' : `<a class="ib" href="#ayarlar" aria-label="Hesabım">${av(D.ben.id, D.ben.rumuz, "kc")}</a>`}</header>`;
const serit = a => { const n = { canli: MC().filter(m => m.durum === 'canli').length }; const sv = ST.spor.length > 1 && ST.bolum.some(b => b[0] === 'spor' && b[1]); return ST.serit.length ? `<nav class="ser" aria-label="Bölümler">${ST.serit.filter(k => SAD[k] && !(sv && k === 'canli')).map(k => `<a href="#${k}" ${a === k ? 'aria-current="page"' : ''}>${E(sAd(k))}${n[k] ? ` <b>${n[k]}</b>` : ''}</a>`).join('')}</nav>` : ''; };
const sek = (ad, l, sec, ey, dt) => `<div class="cip" role="group" aria-label="${ad}">${l.map(x => `<button data-a="${ey}" data-${dt}="${E(x[0])}" aria-pressed="${String(sec) === String(x[0])}">${E(x[1])}</button>`).join('')}</div>`;
const sosyal = () => `<nav class="sos" aria-label="Sosyal medya">${['youtube', 'instagram', 'telegram'].filter(n => BAYI[n]).map(n => dis(E(BAYI[n]), ik(n) + { youtube: 'YouTube', instagram: 'Instagram', telegram: 'Telegram' }[n])).join('')}</nav>`;
const kalin = (b, s, l) => `<div class="bh"><h2>${E(b)}</h2>${l ? (l[0] === '#' ? `<a href="${l}">${s}</a>` : dis(E(l), s)) : ''}</div>`;

/* ── oyun türleri ── */
const U3 = ['1', '0', '2'], AU = ['Alt', 'Üst'], VY = ['Var', 'Yok'];
const PZ = { MS: ['Maç Sonucu', U3], CS: ['Çifte Şans', ['1-0', '1-2', '0-2']], AU: ['Alt/Üst', AU], KG: ['Karşılıklı Gol', VY], HMS: ['Handikaplı Maç Sonucu', U3], TG: ['Toplam Gol', ['0-1', '2-3', '4-5', '6+']], TC: ['Tek / Çift', ['Tek', 'Çift']],
  MSAU: ['Maç Sonucu ve Alt/Üst', ['1 ve Alt', '0 ve Alt', '2 ve Alt', '1 ve Üst', '0 ve Üst', '2 ve Üst']], MSKG: ['Maç Sonucu ve Karşılıklı Gol', ['1 ve Var', '1 ve Yok', '0 ve Var', '0 ve Yok', '2 ve Var', '2 ve Yok']], AUKG: ['Alt/Üst ve Karşılıklı Gol', ['Alt ve Var', 'Üst ve Var', 'Alt ve Yok', 'Üst ve Yok']],
  IY: ['İlk Yarı Sonucu', U3], IYMS: ['İlk Yarı / Maç Sonucu', ['1/1', '1/0', '1/2', '0/1', '0/0', '0/2', '2/1', '2/0', '2/2']], IYCS: ['İlk Yarı Çifte Şans', ['1-0', '1-2', '0-2']], IYAU: ['İlk Yarı Alt/Üst', AU], IYKG: ['İlk Yarı Karşılıklı Gol', VY], '2Y': ['İkinci Yarı Sonucu', U3], EAU: ['Ev Sahibi Alt/Üst', AU], DAU: ['Deplasman Alt/Üst', AU], MK: ['Maç Sonucu', ['1', '2']], HK: ['Handikap', ['1', '2']], TS: ['Toplam Alt/Üst', AU], IYHK: ['İlk Yarı Handikap', ['1', '2']], IYTS: ['İlk Yarı Toplam Alt/Üst', AU], SG: ['Sıradaki Gol', ['1', 'Olmaz', '2']], KM: ['Maçın Kalanı', U3], CY: ['Çeyrek Sonucu', U3] };
const cizgi = p => p.split(':')[1] || '', tur = p => p.split(':')[0];
const pzAd = p => { const c = cizgi(p), t = tur(p); if (t === 'SG') return `${c}. Golü Kim Atar`; if (t === 'KM') return `Kalan Süreyi Kim Kazanır (${p.split(':').slice(1).join('-')} iken)`; if (t === 'CY') return `${c}. Çeyrek Sonucu`; return (PZ[t] ? PZ[t][0] : p) + (c ? ' ' + (t === 'HMS' || t === 'HK' || t === 'IYHK' ? '(' + (c > 0 ? '+' : '') + c + ')' : c) : ''); };
const scAd = (p, no) => { const o = PZ[tur(p)]; return o ? o[1][no - 1] : no; };
// Skora göre seçim tutuyor mu? null: henüz belli değil. Veritabanındaki secim_sonuc ile aynı kurallar.
function sonuc(p, no, m) {
  const e = m.ev_gol, d = m.dep_gol, ie = m.iy_ev, id = m.iy_dep, k = tur(p), l = +cizgi(p), R = (a, b) => 2 - Math.sign(a - b); if (e == null) return null;
  const r = R(e, d), g = e + d, kg = e > 0 && d > 0, cs = x => no === 1 ? x !== 3 : no === 2 ? x !== 2 : x !== 1;
  switch (k) { case 'MS': return r === no; case 'HMS': return R(e + l, d) === no; case 'AU': return (g > l) === (no === 2); case 'EAU': return (e > l) === (no === 2); case 'DAU': return (d > l) === (no === 2); case 'KG': return kg === (no === 1); case 'CS': return cs(r); case 'TC': return (g % 2 === 1) === (no === 1);
    case 'TG': return Math.min(g >> 1, 3) + 1 === no; case 'MSAU': return (g > l) === (no > 3) && r === (no - 1) % 3 + 1; case 'AUKG': return (g > l) === (no % 2 === 0) && kg === (no < 3); case 'MSKG': return r === (no + 1 >> 1) && kg === (no % 2 === 1); }
  if (k === 'KM') { const [, a, b] = p.split(':').map(Number); return R(e - a, d - b) === no; }
  const T = m.toplam, ik2 = (x, y) => x === y ? null : (x > y) === (no === 1);
  switch (k) { case 'MK': return ik2(e, d); case 'HK': return ik2(e + l, d); case 'TS': return T == null || T === l ? null : (T > l) === (no === 2); }
  if (ie == null) return null; if (k === 'IYHK') return ik2(ie + l, id); if (k === 'IYTS') return ie + id === l ? null : (ie + id > l) === (no === 2); const ir = R(ie, id);
  switch (k) { case 'IY': return ir === no; case 'IYCS': return cs(ir); case 'IYAU': return (ie + id > l) === (no === 2); case 'IYKG': return (ie > 0 && id > 0) === (no === 1); case 'IYMS': return (ir - 1) * 3 + r === no; case '2Y': return R(e - ie, d - id) === no; }
  return null;
}
/* Bültende sekmeye göre görünen sütunlar */
const bul = (m, t) => Object.keys(m.oranlar || {}).find(k => tur(k) === t) || t;
const SEKME = [['ana', 'MS ve 2.5 A/Ü', () => [['MS', 1], ['MS', 2], ['MS', 3], ['AU:2.5', 1], ['AU:2.5', 2]]], ['hms', 'Handikap', m => { const h = bul(m, 'HMS'); return [[h, 1], [h, 2], [h, 3]]; }], ['cs', 'Çifte Şans', () => [['CS', 1], ['CS', 2], ['CS', 3]]], ['kg', 'KG', () => [['KG', 1], ['KG', 2]]], ['tg', 'Toplam Gol', () => [['TG', 1], ['TG', 2], ['TG', 3], ['TG', 4]]], ['iy', 'İlk Yarı', () => [['IY', 1], ['IY', 2], ['IY', 3]]], ['au', '1.5 ve 3.5 A/Ü', () => [['AU:1.5', 1], ['AU:1.5', 2], ['AU:3.5', 1], ['AU:3.5', 2]]]];
const col = (m, t) => { const h = bul(m, t); return [[h, 1], [h, 2]]; }, iyA = t => t === 'IY';
const SEKB = [['ana', 'MS ve Toplam', m => [['MK', 1], ['MK', 2], ...col(m, 'TS')]], ['hk', 'Handikap', m => col(m, 'HK')], ['iy', 'İlk Yarı', m => [...col(m, 'IYHK'), ...col(m, 'IYTS')]], ['tk', 'Takım Sayıları', m => [...col(m, 'EAU'), ...col(m, 'DAU')]]];
const SEKT = [['ana', 'Maç Sonucu', m => [...(m.oranlar.MS ? [['MS', 1], ['MS', 2], ['MS', 3]] : [['MK', 1], ['MK', 2]]), ...['TS', 'AU'].filter(t => bul(m, t) !== t).flatMap(t => col(m, t))]]];
const sekmeler = s => s === 1 ? SEKME : s === 2 ? SEKB : SEKT;
const kisa = (p, no) => { const t = tur(p), c = cizgi(p), s = scAd(p, no); return t === 'AU' || t === 'TS' || t === 'IYTS' || t === 'EAU' || t === 'DAU' ? s + ' ' + c : t === 'HK' || t === 'IYHK' ? s + ' (' + ((no === 1) === (c > 0) ? '+' : '-') + Math.abs(c) + ')' : t === 'HMS' ? s + ' (' + (c > 0 ? '+' : '') + c + ')' : t === 'KG' ? 'KG ' + s : t === 'TG' ? s + ' gol' : s; };

/* ── kupon (yapılmakta olan) ── */
let KP = []; try { KP = JSON.parse(depo.al('w-kupon') || '[]'); } catch {}
const kpKoy = () => depo.koy('w-kupon', JSON.stringify(KP));
const macBul = id => D.maclar.find(m => m.id === id);
const oranAl = (m, p, no) => m && m.oranlar && m.oranlar[p] ? m.oranlar[p][no - 1] : null;
// Canlı maçta sonucu sonradan kesin belirlenebilen seçenekler kupona eklenebilir.
const CANLIP = ['MS', 'MK', 'AU', 'TS', 'HK', 'KG', 'KM', 'IY'];
const secO = (m, p, no) => { if (!m) return null; if (!kapali(m)) return oranAl(m, p, no); const c = CAN.get(m.id); return m.durum === 'canli' && canliAcik() && c && c.o && c.o[p] && !(c.k || {})[p] && CANLIP.includes(tur(p)) ? c.o[p][no - 1] : null; };
const canliAcik = () => ST.kupon.canli !== 0;
const toplam = l => Math.round(l.reduce((t, x) => t * x.oran, 1) * 100) / 100;
const sayi = n => Number(n).toLocaleString('tr-TR');
// Kuponu güncel tutar: başlayan maçın ön oranı düşer, canlı seçim kapanırsa askıda bekler. Değişiklik olduysa true döner.
function kpDenetle() {
  let d = false; KP = KP.filter(x => { const m = macBul(x.mac), o = secO(m, x.pazar, x.no); if (!m || m.durum === 'bitti' || m.durum === 'iptal' || (kapali(m) && !x.canli) || (!x.canli && !(o > 1))) { d = true; return false; }
    const ask = !(o > 1); if (ask !== !!x.ask) { x.ask = ask; d = true; } if (!ask && o !== x.oran) { x.oran = o; d = true; } return true; });
  if (d) kpKoy(); return d;
}
const orBtn = (m, p, no, ad) => { const o = oranAl(m, p, no), x = KP.find(k => k.mac === m.id), sec = x && x.pazar === p && x.no === no; const yn = kapali(m) ? '' : yonS(m.id, p, no); return `<button class="o${yn}" data-a="sec" data-id="${+m.id}" data-p="${E(p)}" data-n="${no}" aria-pressed="${!!sec}" ${kapali(m) || !(o > 1) || SONUCSUZ.includes(m.spor) ? 'disabled' : ''}><small>${E(ad)}</small><span>${od(o)}${yonA(yn)}</span></button>`; };
const secSay = m => Object.values(m.oranlar || {}).reduce((t, a) => t + a.length, 0);
const zmn = m => m.durum === 'canli' ? `<span class="z c">${m.donem != null ? bolumY(m).replace('periyot', 'P') : m.dakika ? +m.dakika + "'" : 'Canlı'}</span>` : `<time class="z">${m.durum === 'bitti' ? 'MS' : m.durum === 'iptal' ? 'Ert.' : saat(m.baslama)}</time>`;
let FAV = new Set((depo.al('w-fav') || '').split(',').filter(Boolean).map(Number));
function macH(m) {
  const sk = m.ev_gol != null, kp = kapali(m), sc = (l => l.find(s => s[0] === S.sekme) || l[0])(sekmeler(m.spor)), c = kp ? [] : sc[2](m), x = KP.find(k => k.mac === m.id), gor = x && !c.some(a => a[0] === x.pazar && a[1] === x.no);
  return `<article class="mac" data-m="${+m.id}" data-c="h"><div class="mb">${zmn(m)}<a href="#mac-${+m.id}"><span>${am(m, 'ev')}${E(m.ev)}</span><span>${am(m, 'dep')}${E(m.dep)}</span></a>${sk ? `<div class="skor"><span>${+m.ev_gol}</span><span>${+m.dep_gol}</span></div>` : ''}<button class="yil" data-a="fav" data-id="${+m.id}" aria-pressed="${FAV.has(m.id)}" aria-label="${E(m.ev)} - ${E(m.dep)} favori">${ik('yildiz', FAV.has(m.id))}</button></div>${kp ? canliOr(m) : !acikO(m) ? '<p class="oyk">Oranlar henüz açılmadı</p>' : `<div class="or" style="--n:${c.length + 1}">${c.map(a => orBtn(m, a[0], a[1], kisa(a[0], a[1]))).join('')}<a class="o tum ${gor ? 'var' : ''}" href="#mac-${+m.id}" aria-label="Bütün seçenekler"><small>Tümü</small><span>+${secSay(m)}</span></a></div>`}</article>`;
}

const skorY = m => m.ev_gol != null ? `<b>${+m.ev_gol} - ${+m.dep_gol}</b><small>${m.durum === 'canli' ? canliY(m) : 'Maç sonu'}</small>` : `<b>${saat(m.baslama)}</b><small>${gunAd(gunK(m.baslama))}</small>`;
const sahneM = (m, c = '') => `<div class="shg ${c}">${macSahne(m)}<div class="srt" data-m="${+m.id}" data-c="s">${skorY(m)}</div></div>`;

/* ── kupon fişi ── */
const bacS = (x, m) => {  const c = m.durum === 'canli', t = x.durum === 'bekliyor' && c ? sonuc(x.pazar, x.no, m) : null; return `${m.ev_gol != null ? `${c ? canliY(m) + ', ' : 'Bitti '}${+m.ev_gol}-${+m.dep_gol}${t === true ? ', şu an tutuyor' : t === false ? ', şu an tutmuyor' : ''}` : m.durum === 'iptal' ? 'Ertelendi' : m.baslama ? gunAd(gunK(m.baslama)) + ' ' + saat(m.baslama) : ''}`; };
const bacak = (x, sil) => { const m = x.m || macBul(x.mac) || { ev: 'Maç', dep: '', baslama: 0, ulke: '' }, d = { tuttu: 'Tuttu', yatti: 'Tutmadı', iptal: 'İade' }[x.durum];
  return `<div class="bac ${x.durum}"><span class="cft">${am(m, 'ev')}${am(m, 'dep')}</span><div><b>${E(m.ev)} - ${E(m.dep)}</b><p>${E(pzAd(x.pazar))}: <b>${E(scAd(x.pazar, x.no))}</b>${x.ask ? ' <span class="etiket kir">Şu an kapalı</span>' : x.canli ? ' <span class="etiket">Canlı oran</span>' : ''}</p><p class="s" data-b="${+m.id}|${E(x.pazar)}|${+x.no}|${x.durum}">${bacS(x, m)}</p></div><span class="od">${x.durum === 'iptal' ? '1.00' : od(x.oran)}${d ? `<small>${d}</small>` : ''}</span>${sil ? `<button class="yil" data-a="kpsil" data-id="${+x.mac}" aria-label="${E(m.ev)} - ${E(m.dep)} maçını çıkar">${ik('carpi')}</button>` : ''}</div>`; };

const KD = { bekliyor: ['Devam ediyor', 'sari'], kazandi: ['Kazandı', ''], kaybetti: ['Kaybetti', 'kir'], iptal: ['İade edildi', ''] };
const paylas = (b, l, o) => dis('https://t.me/share/url?url=' + encodeURIComponent(BAYI.telegram) + '&text=' + encodeURIComponent(b + '\n' + l.map(x => `${x.m.ev} - ${x.m.dep}: ${pzAd(x.pazar)} ${scAd(x.pazar, x.no)} (${od(x.oran)})`).join('\n') + '\nToplam oran: ' + od(o)), ik('telegram') + 'Paylaş', 'btn ikinci kucuk');
const kuponF = (k, p = 1) => `<article class="fis ${k.durum}"><header><h2>Kupon ${+k.id}<small>${once(k.zaman)}, ${k.secim.length} maç</small></h2><span class="etiket ${KD[k.durum][1]}">${KD[k.durum][0]}</span></header>${k.secim.map(x => bacak(x)).join('')}<div class="top"><div><span>Bedel</span><b>${sayi(k.bedel)}</b></div><div><span>Oran</span><b>${od(k.oran)}</b></div><div><span>${k.durum === 'bekliyor' ? 'Olası kazanç' : 'Kazanç'}</span><b class="${k.durum === 'kazandi' ? 'art' : ''}">${sayi(k.durum === 'bekliyor' ? Math.round(k.bedel * k.oran) : k.kazanc)}</b></div></div>${p ? `<footer>${paylas(ST.ad + ' kuponum', k.secim, k.oran)}</footer>` : ''}</article>`;
const hazirF = k => { const ac = k.secim.filter(x => !kapali(macBul(x.mac) || x.m)); return `<article class="fis"><header><h2>${E(k.baslik)}<small>Winora ekibi, ${once(k.zaman)}</small></h2><span class="etiket ${KD[k.durum][1]}">${k.durum === 'bekliyor' ? 'Oran ' + od(k.oran) : KD[k.durum][0]}</span></header>${k.secim.map(x => bacak(x)).join('')}<footer>${ac.length ? `<button class="btn kucuk" data-a="hazirAl" data-id="${+k.id}">Kuponuma ekle</button>` : '<span class="k s">Bütün maçlar başladı.</span>'}${paylas(k.baslik, k.secim, k.oran)}${yon() ? `<button class="btn sil kucuk" data-a="hazirSil" data-id="${+k.id}">Sil</button>` : ''}</footer></article>`; };

/* ── editörler, analiz ve hikâye ── */
const edBul = id => D.editorler.find(e => e.id === id) || { id: 0, ad: 'Editör', renk: '#0a7a4b', unvan: '', bio: '', tutan: 0, toplam: 0, takipci: 0 };
const tmS = e => `tm-${temaA(e)}" style="--r:${koyult(renkT(e.renk))}`;
let GOR = new Set((depo.al('w-hik') || '').split(',').filter(Boolean).map(Number));
const hikL = e => D.icerik.filter(x => x.editor === e && V.simdi() - new Date(x.zaman) < 864e5 && !['tuttu', 'yatti', 'iptal'].includes(x.durum)).sort((a, b) => a.zaman < b.zaman ? -1 : 1);
const halka = e => { const h = hikL(e.id), y = h.some(x => !GOR.has(x.id)); return `<button class="hlk ${h.length ? (y ? 'yeni' : 'eski') : ''}" style="--r:${renkT(e.renk)}" data-a="${h.length ? 'hik' : 'edgit'}" data-id="${+e.id}" aria-label="${E(e.ad)}${h.length ? ` hikâyeleri, ${h.length} adet` : ' profili'}"><i>${edFoto(e)}</i><span>${E(e.ad)}</span></button>`; };
const hikSer = () => `<section class="pn hsr" aria-label="Editör hikâyeleri">${D.editorler.some(e => e.benim) ? `<a class="hlk ekl" href="#paylas"><i>${ik('arti')}</i><span>Paylaş</span></a>` : ''}${[...D.editorler].sort((a, b) => hikL(b.id).some(x => !GOR.has(x.id)) - hikL(a.id).some(x => !GOR.has(x.id))).map(halka).join('')}${BAYI.youtube ? `<a class="hlk wn" href="${E(BAYI.youtube)}" target="_blank" rel="noopener"><i><span class="ef"><img src="${logoS()}" alt=""></span></i><span>${E(ST.ad)}</span></a>` : ''}</section>`;
const secimCip = x => { const m = macBul(x.mac) || x.m; if (!m || !x.pazar) return ''; const o = oranAl(m, x.pazar, x.no) || x.oran, var_ = KP.some(k => k.mac === m.id && k.pazar === x.pazar && k.no === x.no);
  return `<div class="scp"><div class="ara"><span>${E(pzAd(x.pazar))}</span><b>${E(scAd(x.pazar, x.no))}</b></div><b class="odb">${od(kapali(m) ? x.oran : o)}</b>${x.durum === 'tuttu' || x.durum === 'yatti' ? `<span class="etiket ${x.durum === 'yatti' ? 'kir' : 'yes'}">${x.durum === 'tuttu' ? 'Tuttu' : 'Tutmadı'}</span>` : kapali(m) ? `<span class="etiket">${x.durum === 'iptal' ? 'İade' : 'Oynanıyor'}</span>` : `<button class="btn kucuk ${var_ ? 'ikinci' : ''}" data-a="cipEkle" data-m="${+m.id}" data-p="${E(x.pazar)}" data-n="${+x.no}">${var_ ? 'Kuponda' : 'Kupona ekle'}</button>`}</div>`; };
const macBant = m => `<a class="bnt" href="#mac-${+m.id}"><span>${am(m, 'ev', 'b')}<b>${E(m.ev)}</b></span><span class="bso">${skorY(m)}</span><span>${am(m, 'dep', 'b')}<b>${E(m.dep)}</b></span></a>`;
const analizK = x => { const e = edBul(x.editor), m = macBul(x.mac) || x.m, bg = D.ibegeni.includes(x.id); return `<article class="ank ${tmS(e)}"><header><a href="#editor-${+e.id}">${edFoto(e)}<span><b>${E(e.ad)}</b><small>${once(x.zaman)}</small></span></a>${e.benim ? `<button class="yil" data-a="icsil" data-id="${+x.id}" aria-label="Analizi sil">${ik('carpi')}</button>` : ''}</header><div class="agv">${x.baslik ? `<h3>${E(x.baslik)}</h3>` : ''}${m ? macBant(m) : ''}<p class="metin">${E(x.metin)}</p>${x.gorsel_var ? `<div class="grs" data-gorsel="${+x.id}"></div>` : ''}${secimCip(x)}${degerS(x)}<button class="bgn" data-a="ibegen" data-id="${+x.id}" aria-pressed="${bg}">${ik('kalp', bg)}${+x.begeni_sayi} beğeni</button></div></article>`; };

/* ── ana sayfa ── Sıra, görünürlük ve başlıklar yönetimden gelir. */
const BOLAD = { spor: 'Sporlar', hikaye: 'Editör hikâyeleri', vitrin: 'Vitrin', ligler: 'Ligler', one: 'Öne çıkan maçlar', kupon: 'Devam eden kuponun', analiz: 'Editör analizleri', siralama: 'Haftanın sıralaması', hazir: 'Hazır kuponlar', video: 'Son videolar', forum: 'Forumda konuşulanlar', duyuru: 'Duyurular', sosyal: 'Bizi takip et' };
const bAd = k => ST.bolumAd[k] || BOLAD[k];
const baglanti = (u, h, c) => /^#[a-z0-9-]+$/.test(u || '') ? `<a class="${c}" href="${u}">${h}</a>` : /^https:\/\/[^\s<>"']+$/.test(u || '') ? dis(u, h, c) : '';
const av = (id, ad, c = '') => { const u = PFOTO.get(id); return `<span class="av ${c}" data-av="${E(id || '')}" aria-hidden="true">${u ? `<img src="${u}" alt="">` : E((String(ad || '?').trim()[0] || '?').toLocaleUpperCase('tr'))}</span>`; };
const satirS = x => `<div class="sr ${x.id === D.ben.id ? 'ben' : ''}"><b>${+x.sira}</b>${av(x.id, x.rumuz)}<div><b data-ham>${E(x.rumuz)}</b><small>${x.takim ? `<span data-ham>${E(x.takim)}</span>, ` : ''}${+x.tutan}/${+x.toplam} tuttu</small></div><b class="${x.net < 0 ? 'eks' : 'art'}">${x.net > 0 ? '+' : ''}${sayi(x.net)}</b></div>`;
const konuS = x => `<a class="kns" href="#konu-${+x.id}">${av(x.uye, x.p && x.p.rumuz)}<div class="ara"><h3 class="metin">${x.sabit ? '<span class="etiket sari">Sabit</span> ' : ''}${E(x.baslik)}</h3><small><span data-ham>${E(x.p && x.p.rumuz)}</span>, ${once(x.son)}</small></div><span class="ysy"><b>${+x.yanit_sayi}</b>yanıt</span></a>`;
const sporSer = (sec, ac) => { const n = {}; MC().forEach(m => { if (m.durum === 'canli') n.c = (n.c || 0) + 1; else if (!kapali(m)) n[m.spor] = (n[m.spor] || 0) + 1; }); return `<nav class="sps" aria-label="Sporlar"><a href="#canli" ${sec === 'canli' ? 'aria-current="page"' : ''}><i class="nokta"></i>Canlı <b class="cn">${n.c || 0}</b></a>${ST.spor.filter(k => n[k] || k === sec).map(k => `<button data-a="spor" data-k="${k}" ${sec === k ? 'aria-current="page"' : ''}>${ik('s' + k)}${SPOR[k]} <b>${n[k] || 0}</b></button>`).join('')}</nav>`; };
const gunMac = () => { const l = MC().filter(m => m.spor === 1); return l.find(m => String(m.id) === D.ayar.gunun_maci && m.durum !== 'iptal') || l.filter(acikO).sort((x, y) => pop(y) - pop(x))[0]; };
const slayt = (m, et) => `<article class="vit">${sahneM(m)}<div class="cam pnl"><p class="vlg">${lgR(m.lig, m.ulke, m.lig_logo, m.spor)}<span class="ara">${E(m.lig)}</span><span>${m.durum === 'canli' ? '<b class="eks">Canlı</b>' : et}</span></p><h2><a href="#mac-${+m.id}">${E(m.ev)} - ${E(m.dep)}</a></h2>${!acikO(m) ? `<a class="btn" href="#mac-${+m.id}">Maça git</a>` : (l => `<div class="or" style="--n:${l.length}">${l.map(a => orBtn(m, a[0], a[1], kisa(a[0], a[1]))).join('')}</div>`)(m.spor === 1 ? [['MS', 1], ['MS', 2], ['MS', 3], ['AU:2.5', 2], ['KG', 1]] : sekmeler(m.spor)[0][2](m))}</div></article>`;
// iddaa.com'un öne çıkardığı maçlar (ayar: one_cikan) ve yönetimin öne aldıkları
const oneCikan = () => { let l = []; try { l = JSON.parse(D.ayar.one_cikan || '[]'); } catch {} const h = MC(); return [...new Set([...h.filter(m => m.one), ...(Array.isArray(l) ? l : []).map(i => h.find(m => m.id === +i))])].filter(m => m && m.durum !== 'bitti' && m.durum !== 'iptal').slice(0, 10); };
const BOL = {
  spor: () => ST.spor.length > 1 ? sporSer() : '',
  hikaye: () => D.editorler.length ? hikSer() : '',
  vitrin() {
    const gm = gunMac(), v = (D.vitrin || []).filter(x => x.acik); const oc = oneCikan().filter(m => m !== gm), ay = D.ayar.gunun_maci && gm && String(gm.id) === D.ayar.gunun_maci; if (!gm && !v.length && !oc.length) return ''; const cn = oc.filter(m => m.durum === 'canli'), kl = oc.filter(m => m.durum !== 'canli');
    return `<section class="kay vtr" role="region" aria-label="${E(bAd('vitrin'))}" tabindex="0">${ay ? slayt(gm, 'Günün Maçı') : ''}${cn.map(m => slayt(m, '')).join('')}${gm && !ay ? slayt(gm, 'Günün Maçı') : ''}${v.map(x => { const g = guvenli(x.gorsel); return `<article class="vit afs" style="--a:${koyult(renkT(x.renk))}">${g ? `<img class="afg" src="${E(g)}" alt="">` : ''}${x.baslik || x.yazi || x.dugme ? `<div class="${g ? 'cam ' : ''}pnl">${x.baslik ? `<h2>${E(x.baslik)}</h2>` : ''}${x.yazi ? `<p>${E(x.yazi)}</p>` : ''}${x.dugme ? baglanti(x.link, E(x.dugme), 'btn') : ''}</div>` : ''}</article>`; }).join('')}${kl.map(m => slayt(m, 'Öne çıkan')).join('')}</section>`;
  },
  ligler() {
    const l = {}; MC().filter(m => m.spor === 1 && !kapali(m)).forEach(m => { const x = l[m.lig] ||= { n: 0, p: 0, m }; x.n++; x.p = Math.max(x.p, pop(m)); }); const s = Object.entries(l).sort((a, b) => b[1].p - a[1].p).slice(0, 14);
    return s.length ? `<section class="pn">${kalin(bAd('ligler'), 'Bülten', '#bulten')}<div class="lgs">${s.map(([a, x]) => `<button data-a="lige" data-l="${E(a)}">${lgR(a, x.m.ulke, x.m.lig_logo)}<span>${E(a)}</span><small>${x.n} maç</small></button>`).join('')}</div></section>` : '';
  },
  one() { const g = gunMac(), l = MC().filter(m => acikO(m) && m !== g).sort((x, y) => pop(y) - pop(x)).slice(0, 6); return l.length ? `<section class="pn">${kalin(bAd('one'), 'Tümü', '#bulten')}${l.map(macH).join('')}</section>` : ''; },
  kupon() { const l = D.kuponlar.filter(k => k.durum === 'bekliyor'); return l.length ? `<section class="pn">${kalin(bAd('kupon'), l.length > 1 ? `Tümü (${l.length})` : 'Kuponlarım', '#kuponlarim')}${kuponO(l[0])}</section>` : ''; },
  analiz() { const l = D.icerik.filter(x => x.tur === 'analiz').slice(0, 6); return l.length ? `<section class="pn">${kalin(bAd('analiz'), 'Tümü', '#analiz')}<div class="kay ans">${l.map(analizK).join('')}</div></section>` : ''; },
  siralama() { const l = S.sira.hafta || [], b = l.find(x => x.id === D.ben.id); return l.length ? `<section class="pn">${kalin(bAd('siralama'), 'Tümü', '#siralama')}${l.slice(0, 5).map(satirS).join('')}${b && b.sira > 5 ? satirS(b) : ''}</section>` : ''; },
  hazir() { const l = D.hazir.filter(k => k.durum === 'bekliyor' && k.secim.some(x => !kapali(macBul(x.mac) || x.m))).slice(0, 3); return l.length ? `<section class="pn">${kalin(bAd('hazir'), 'Tümü', '#hazir')}${l.map(k => `<div class="hzs"><div class="ara"><h3>${E(k.baslik)}</h3><span class="cfs">${k.secim.slice(0, 5).map(x => `<span class="cft">${am(x.m, 'ev')}${am(x.m, 'dep')}</span>`).join('')}</span></div><div class="hzo"><small>${k.secim.length} maç</small><b>${od(k.oran)}</b></div><button class="btn kucuk" data-a="hazirAl" data-id="${+k.id}">Ekle</button></div>`).join('')}</section>` : ''; },
  video() { return D.videolar.length ? `<section class="pn">${kalin(bAd('video'), 'Tümü', '#video')}<div class="kay">${D.videolar.slice(0, 6).map(v => `<button class="vid" data-a="izle" data-id="${E(v.id)}"><span class="kare">${kapakV(v.id)}<i>${ik('oynat', 1)}</i></span><b>${E(v.baslik)}</b></button>`).join('')}</div></section>` : ''; },
  forum() { const l = (S.konular || []).slice(0, 4); return l.length ? `<section class="pn">${kalin(bAd('forum'), 'Tümü', '#forum')}${l.map(konuS).join('')}</section>` : ''; },
  duyuru() { return D.duyurular.length ? `<section class="pn">${kalin(bAd('duyuru'))}<div class="ic liste">${D.duyurular.slice(0, 3).map(d => `<div><h3>${E(d.baslik)}</h3><p class="k metin">${E(d.metin)}</p><small class="s">${once(d.zaman)}</small></div>`).join('')}</div></section>` : ''; },
  sosyal() { return `<section class="pn">${kalin(bAd('sosyal'))}${sosyal()}</section>`; }
};
SY.ana = () => { const b = D.ben; return bas(ST.ad) + serit('ana') + (b.durum === 'bekliyor' ? `<div class="not"><b>Bayi üyeliğin kontrol ediliyor.</b> Onaylanınca editör kuponları açılır, forumda yazabilirsin. ${E(BAYI.no)} numaralı bayimize <a href="#uyelik">nasıl üye olacağını gör</a>.</div>` : b.durum === 'cikti' ? '<div class="not"><b>Bayi listemizde görünmüyorsun.</b> Bir yanlışlık varsa <a href="#bayi">bize yaz</a>.</div>' : '') + ST.bolum.filter(x => x[1]).map(x => BOL[x[0]]()).join('') + `<p class="alt">${E(ST.sorumlu)}</p>`; };
const kuponO = k => `<a class="kpo" href="#kuponlarim"><div class="kps">${k.secim.map(x => { const t = x.durum !== 'bekliyor' ? x.durum : x.m.durum === 'canli' ? (sonuc(x.pazar, x.no, x.m) ? 'tuttu' : 'yatti') : ''; return `<span class="${t}"><span class="cft">${am(x.m, 'ev')}${am(x.m, 'dep')}</span><b>${E(scAd(x.pazar, x.no))}</b><small>${x.m.ev_gol != null ? `${+x.m.ev_gol}-${+x.m.dep_gol}${x.m.durum === 'canli' && x.m.dakika ? `, ${+x.m.dakika}'` : ''}` : saat(x.m.baslama)}</small></span>`; }).join('')}</div><div class="kpa"><span>${sayi(k.bedel)} Wino Puan, oran ${od(k.oran)}</span><b class="art">${sayi(Math.round(k.bedel * k.oran))}</b></div></a>`;

SY.analiz = () => { const l = D.icerik.filter(x => x.tur === 'analiz' && (!S.ed || x.editor === S.ed)); return bas(sAd('analiz')) + hikSer() + sek('Editör', [[0, 'Hepsi'], ...D.editorler.map(e => [e.id, e.ad])], S.ed, 'edf', 'id') + `<div class="ans2">${l.map(analizK).join('') || '<div class="bos"><b>Henüz analiz yok</b>Editörler yazdıkça burada toplanır.</div>'}</div>`; };
const profilB = (e, d = '') => `<section class="prf ${tmS(e)}">${TEMA[temaA(e)].bas(e)}${d}</section>`;
SY.editor = id => {
  const e = D.editorler.find(x => x.id === id); if (!e) return bas('Editör', 'analiz') + '<div class="bos"><b>Editör bulunamadı</b></div>';
  const l = D.icerik.filter(x => x.editor === id && x.tur === 'analiz'), h = hikL(id).length;
  return bas(e.ad, 'geri') + `<div class="${tmS(e)}" data-sayfa>` + profilB(e, `<div class="pdg">${benEd()?.id === e.id ? '<a class="btn" href="#paylas">Paylaşım yap</a>' : `<button class="btn ${e.takipte ? 'ikinci' : ''}" data-a="takip" data-id="${+e.id}">${e.takipte ? 'Takip ediyorsun' : 'Takip et'}</button>`}${h ? `<button class="btn ikinci" data-a="hik" data-id="${+e.id}">Hikâyeler (${h})</button>` : ''}${e.benim ? `<a class="btn ikinci" href="#duzenle-${+e.id}">Düzenle</a>` : ''}</div>`) + karneB(id) + kulE(id) + `<div class="ans2">${l.map(analizK).join('') || '<div class="bos"><b>Henüz analiz yok</b></div>'}</div></div>` + soruB('e' + id, null, id);
};
SY.duzenle = id => { const y = id === 0, e = y ? { id: 0, ad: '', unvan: 'Maç analizi', bio: '', renk: '#0b5cab', tema: '', benim: yon(), tutan: 0, toplam: 0, takipci: 0 } : edBul(id); if (!e.benim) return bas('Profil', 'geri') + '<div class="bos">Bu profili düzenleme yetkin yok.</div>';
  return bas(y ? 'Yeni editör' : e.ad, 'geri') + `<form class="blok" data-f="editor" data-id="${+e.id}"><label>Ad<input id="e-ad" required minlength="2" maxlength="24" value="${E(e.ad)}"></label><label>Unvan<input id="e-unvan" maxlength="40" value="${E(e.unvan)}"></label><label>Kısa tanıtım<textarea id="e-bio" maxlength="240" style="min-height:80px">${E(e.bio)}</textarea></label><label>Fotoğraf <small>(boş bırakırsan aynı kalır)</small><input id="e-foto" type="file" accept="image/*"></label>
  <fieldset class="tms"><legend>Arayüz${y ? ' <small>(seçmezsen kullanılmayan bir tanesi verilir)</small>' : ''}</legend>${Object.entries(TEMA).map(([k, t]) => `<label><input type="radio" name="e-tema" value="${k}" ${!y && temaA(e) === k ? 'checked' : ''}><span class="tmk ${tmS({ tema: k, renk: e.renk })}"><i></i></span>${t.ad}</label>`).join('')}</fieldset><label>Profil rengi<input id="e-renk" type="color" value="${renkT(e.renk)}"></label><div id="e-on" ${y ? 'hidden' : ''}>${y ? '' : profilB(e)}</div><button class="btn">Kaydet</button></form>` +
  (yon() && !y ? `<form class="blok" data-f="edhesap" data-id="${+e.id}"><h2>Editörün giriş bilgisi</h2><p class="k s">Bu bilgilerle girince yalnızca kendi profilini düzenler, hikâye ve analiz paylaşır. Var olan hesabın adını yazarsan şifresi yenilenir.</p><label>Kullanıcı adı<input id="eh-ad" required minlength="3" maxlength="20" autocapitalize="none" autocomplete="off" placeholder="ornek"></label><label>Şifre <small>(en az 8 karakter)</small><input id="eh-sifre" type="text" required minlength="8" autocapitalize="none" autocomplete="off"></label><button class="btn ikinci">Hesabı kaydet</button></form><section class="blok"><button class="btn sil" data-a="edsil" data-id="${+e.id}">Editörü sil</button></section>` : ''); };
function edOnizle() { const f = $('[data-f=editor]'), e = { ...edBul(+f.dataset.id), ad: $('#e-ad').value || 'Editör', unvan: $('#e-unvan').value, bio: $('#e-bio').value, renk: $('#e-renk').value, tema: f.querySelector('[name=e-tema]:checked')?.value || 'tahta' }; $('#e-on').hidden = false; $('#e-on').innerHTML = profilB(e); f.querySelectorAll('.tmk').forEach(t => t.style.setProperty('--r', koyult(e.renk))); }
SY.paylas = () => { const l = D.editorler.filter(e => e.benim); if (!l.length) return bas('Paylaş', 'analiz') + '<div class="bos">Paylaşım yetkisi editörlerdedir.</div>'; if (!l.some(e => e.id === S.pe)) S.pe = l[0].id; const an = S.pt === 'analiz', ms = MC().filter(acikO).sort((a, b) => pop(b) - pop(a)).slice(0, 160);
  return bas('Paylaş', 'geri') + sek('Tür', [['hikaye', 'Hikâye (24 saat)'], ['analiz', 'Analiz']], S.pt, 'ptur', 't') + `<form class="blok" data-f="icerik">${l.length > 1 ? `<label>Editör<select id="i-ed">${l.map(e => `<option value="${+e.id}" ${e.id === S.pe ? 'selected' : ''}>${E(e.ad)}</option>`).join('')}</select></label>` : ''}${an ? '<label>Başlık<input id="i-baslik" required maxlength="90"></label>' : ''}<label>${an ? 'Analiz' : 'Yazı'}<textarea id="i-metin" ${an ? 'required' : ''} maxlength="${an ? 2000 : 220}"></textarea></label><label>Maç <small>${an ? '' : '(isteğe bağlı)'}</small><select id="i-mac" ${an ? 'required' : ''}><option value="">Maç seç</option>${ms.map(m => `<option value="${+m.id}">${E(m.ev)} - ${E(m.dep)}, ${gunAd(gunK(m.baslama))} ${saat(m.baslama)}</option>`).join('')}</select></label><label>Tahmin<select id="i-sec" ${an ? 'required' : ''}><option value="">Önce maç seç</option></select></label><label>Görsel <small>(isteğe bağlı)</small><input id="i-foto" type="file" accept="image/*"></label>${an ? '' : '<label>YouTube linki <small>(isteğe bağlı)</small><input id="i-video" inputmode="url" placeholder="https://youtu.be/…"></label>'}<button class="btn">Paylaş</button></form>`; };

/* ── hikâye izleyici ── */
let H = null;
function hikAc(id, el) {
  const sira = D.editorler.filter(e => hikL(e.id).length).map(e => e.id), l = hikL(id), ilk = l.findIndex(x => !GOR.has(x.id)); H = { sira, ed: id, i: Math.max(0, ilk) };
  const d = $('#hik'), k = el && el.getBoundingClientRect(); d.showModal(); hikCiz(); document.body.style.overflow = 'hidden';
  if (!AZ) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
}
async function hikKapat() { const d = $('#hik'); if (!d.open || H?.kapan) return; H.kapan = 1; if (!AZ) await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in' }).finished; d.close(); document.body.style.overflow = ''; H = null; depo.koy('w-hik', [...GOR].slice(-300).join()); if (D) ciz(); }
function hikCiz(yon_) {
  const l = hikL(H.ed), x = l[H.i], e = edBul(H.ed), m = x && (macBul(x.mac) || x.m), d = $('#hik'); if (!x) return hikKapat(); GOR.add(x.id); const bg = D.ibegeni.includes(x.id);
  d.innerHTML = `<div class="hk ${tmS(e)}"><div class="fon">${TEMA[temaA(e)].fon(e)}</div>${x.gorsel_var ? `<div class="hgr" data-gorsel="${+x.id}"></div>` : ''}<div class="cub">${l.map((_, i) => `<i class="${i < H.i ? 'd' : i === H.i ? 'a' : ''}"><b></b></i>`).join('')}</div><header>${edFoto(e)}<div class="ara"><b>${E(e.ad)}</b><small>${once(x.zaman)}</small></div><button class="yil" data-h="kapat" aria-label="Kapat">${ik('carpi')}</button></header><button class="zon sol" data-h="geri" aria-label="Önceki"></button><button class="zon sag" data-h="ileri" aria-label="Sonraki"></button><div class="hic"><div class="hyz">${x.tur === 'analiz' && x.baslik ? `<h2>${E(x.baslik)}</h2><p>${E(x.metin.length > 190 ? x.metin.slice(0, 188).replace(/\s\S*$/, '') + '…' : x.metin)}</p>` : `<p class="bym">${E(x.metin)}</p>`}</div>${m ? `<div class="hmc">${macBant(m)}${secimCip(x)}</div>` : ''}${x.video ? `<button class="btn" data-a="izle" data-id="${E(x.video)}">Videoyu izle</button>` : ''}</div><footer><button class="btn ikinci" data-h="profil">${E(e.ad)} profili</button><button class="kbg" data-a="ibegen" data-id="${+x.id}" aria-pressed="${bg}" aria-label="Beğen">${ik('kalp', bg)}</button></footer></div>`;
  d.setAttribute('aria-label', e.ad + ' hikâyesi'); gorselAl(); d.querySelector('.bnt')?.addEventListener('click', () => { H.nok = null; hikKapat(); });
  if (!AZ) d.querySelector('.hic').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
}

function hikGit(n) { const l = hikL(H.ed), i = H.i + n; if (i >= 0 && i < l.length) { H.i = i; return hikCiz(); } const s = H.sira.indexOf(H.ed) + n; if (s < 0) return hikCiz(); if (s >= H.sira.length) return hikKapat(); H.ed = H.sira[s]; H.i = n > 0 ? 0 : hikL(H.ed).length - 1; hikCiz(n); }
{ const d = $('#hik'); let t0 = 0;
  d.addEventListener('animationend', e => { if (e.target.matches('.cub .a b') && H) hikGit(1); });
  const dur = v => d.classList.toggle('dur', v);
  d.addEventListener('pointerdown', e => { t0 = Date.now(); if (e.target.closest('.zon')) dur(true); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => d.addEventListener(n, () => dur(false)));
  d.addEventListener('click', e => { const h = e.target.closest('[data-h]')?.dataset.h; if (!h || !H) return; if (h === 'kapat') hikKapat(); else if (h === 'profil') { const id = H.ed; H.nok = null; hikKapat(); location.hash = 'editor-' + id; } else if (Date.now() - t0 < 350 || !e.detail) hikGit(h === 'ileri' ? 1 : -1); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') hikGit(1); if (e.key === 'ArrowLeft') hikGit(-1); }); d.addEventListener('cancel', e => { e.preventDefault(); hikKapat(); });
  document.addEventListener('visibilitychange', () => dur(document.hidden)); }
const GB = new Map();
function gorselAl() { document.querySelectorAll('[data-gorsel]:empty').forEach(async k => { const id = +k.dataset.gorsel; try { if (!GB.has(id)) GB.set(id, await V.gorsel(id)); const g = GB.get(id); if (g && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(g) && k.isConnected && !k.firstChild) k.append(Object.assign(new Image(), { src: g, alt: '' })); } catch {} }); }
async function kucult(dosya, en, kare, seffaf) { const b = await createImageBitmap(dosya).catch(() => { throw new Error('Bu görsel açılamadı. JPG veya PNG dene.'); }), c = document.createElement('canvas'), k = Math.min(b.width, b.height), w = kare ? k : b.width, h = kare ? k : b.height, o = Math.min(1, en / Math.max(w, h)); c.width = Math.round(w * o); c.height = Math.round(h * o); c.getContext('2d').drawImage(b, (b.width - w) / 2, (b.height - h) / 2, w, h, 0, 0, c.width, c.height);
  if (seffaf) { const u = c.toDataURL('image/webp', .9), v = u.startsWith('data:image/webp') ? u : c.toDataURL('image/png'); if (v.length < 14e4) return v; throw new Error('Görsel çok büyük, daha küçük bir tane seç.'); }
  for (const q of [.82, .68, .5]) { const u = c.toDataURL('image/jpeg', q); if (u.length < (kare ? 115e3 : 58e4)) return u; } throw new Error('Görsel çok büyük, daha küçük bir tane seç.'); }

const bultenM = () => { const q = S.ara.trim().toLocaleLowerCase('tr'); return MC().filter(m => m.spor === S.spor && (S.gun === 'fav' ? FAV.has(m.id) : gunK(m.baslama) === S.gun) && (!S.lig || m.lig === S.lig) && (!q || (m.ev + ' ' + m.dep + ' ' + m.lig).toLocaleLowerCase('tr').includes(q))); };
SY.bulten = () => {
  if (!ST.spor.includes(S.spor)) S.spor = ST.spor[0]; const say = {}, hp = MC().filter(m => m.spor === S.spor); hp.forEach(m => { if (!kapali(m)) { const g = gunK(m.baslama); say[g] = (say[g] || 0) + 1; } }); const gs = Object.keys(say).sort(), sk = S.spor !== 1 ? sekmeler(S.spor) : SEKME.filter(s => ST.oyun.includes(s[0])).sort((a, b) => ST.oyun.indexOf(a[0]) - ST.oyun.indexOf(b[0]));
  if (S.gun !== 'fav' && !gs.includes(S.gun)) S.gun = gs[0] || bugun(); if (!sk.some(s => s[0] === S.sekme)) S.sekme = (sk[0] || SEKME[0])[0];
  const ligler = [...new Set(hp.filter(m => !kapali(m) && (S.gun === 'fav' || gunK(m.baslama) === S.gun)).map(m => m.lig))].sort((a, b) => a.localeCompare(b, 'tr')); if (S.lig && !ligler.includes(S.lig)) S.lig = '';
  return bas(sAd('bulten')) + (ST.spor.length > 1 ? sporSer(S.spor) : '') + sek('Gün', [...gs.map(g => [g, `${gunAd(g)} (${say[g]})`]), ['fav', `Favoriler (${hp.filter(m => FAV.has(m.id)).length})`]], S.gun, 'gun', 'g') +
  `<div class="arac"><input id="ara" type="search" placeholder="Takım veya lig ara" aria-label="Takım veya lig ara" value="${E(S.ara)}"><select id="ligsec" aria-label="Lig"><option value="">Tüm ligler</option>${ligler.map(l => `<option ${l === S.lig ? 'selected' : ''}>${E(l)}</option>`).join('')}</select><button data-a="sirala">${S.saate ? 'Lige göre' : 'Saate göre'}</button></div>${SONUCSUZ.includes(S.spor) ? '<p class="ust">Bu sporun sonuçları otomatik gelmediği için maçlar kupona eklenmiyor, oranları görebilirsin.</p>' : ''}${sk.length > 1 ? `<div class="paz">${sek('Oyun türü', sk, S.sekme, 'sekme', 's')}</div>` : ''}${anlS()}<div id="maclar">${macListe()}</div>`;
};
const grup = (id, bs, ms, c = '') => { const ac = !S.kap[id]; return `<section class="pn lig"><button class="serit ${c}" data-a="kapat" data-id="${E(id)}" aria-expanded="${ac}">${bs}<small>${ms.length}</small>${ik('asagi')}</button>${ac ? ms.map(macH).join('') : ''}</section>`; };
function macListe() {
  const h = bultenM(), a = h.filter(m => !kapali(m)), c = h.filter(m => m.durum === 'canli'), z = {}; let g;
  if (S.saate) { a.forEach(m => (z[gunK(m.baslama) + saat(m.baslama)] ||= []).push(m)); g = Object.entries(z).map(([k, x]) => grup('z' + k, `<span class="ara">${gunAd(gunK(x[0].baslama))} ${saat(x[0].baslama)}</span>`, x)).join(''); }
  else { a.forEach(m => (z[m.lig] ||= []).push(m)); g = Object.entries(z).sort((x, y) => Math.max(...y[1].map(pop)) - Math.max(...x[1].map(pop))).map(([l, x]) => grup('l' + l, `${lgR(l, x[0].ulke, x[0].lig_logo, x[0].spor)}<span class="ara">${E(l)}</span>`, x)).join(''); }
  return (c.length ? grup('canli', '<span class="ara">Canlı maçlar</span>', c, 'canli') : '') + g || `<div class="bos"><b>${S.gun === 'fav' ? 'Favori maçın yok' : 'Maç bulunamadı'}</b>${S.gun === 'fav' ? 'Maçın yanındaki yıldıza dokun, burada toplansın.' : S.ara ? 'Başka bir takım adı dene.' : 'Bülten birazdan güncellenecek.'}</div>`;
}
const sade = a => String(a || '').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
const puanT = m => { const d = PD[m.id], g = d && d.g; if (!Array.isArray(g)) return ''; const ben = t => [m.ev, m.dep].some(x => sade(x) === sade(t.n)), gr = g.find(x => (x.t || []).some(ben)) || (g.length === 1 ? g[0] : null); if (!gr || !gr.t || !gr.t.length) return '';
  return `<section class="pn"><div class="bh"><h2>Puan durumu</h2></div><div class="tbk"><table><thead><tr><th></th><th>Takım</th><th>O</th><th>G</th><th>B</th><th>M</th><th>AV</th><th>P</th></tr></thead><tbody>${gr.t.map(t => `<tr class="${ben(t) ? 'ben' : ''}"><td>${+t.r}</td><td>${E(t.n)}</td><td>${+t.p}</td><td>${+t.w}</td><td>${+t.d}</td><td>${+t.l}</td><td>${(+t.gf || 0) - (+t.ga || 0)}</td><td><b>${+t.pt}</b></td></tr>`).join('')}</tbody></table></div></section>`; };
SY.mac = id => {
  const m = macBul(id); if (!m) return bas('Maç', 'bulten') + '<div class="bos"><b>Maç bulunamadı</b>Bültenden kalkmış olabilir.</div>';
  const o = m.oranlar || {}, sr = Object.keys(PZ), ks = Object.keys(o).filter(k => PZ[tur(k)]).sort((a, b) => sr.indexOf(tur(a)) - sr.indexOf(tur(b)) || cizgi(a) - cizgi(b)), l = D.icerik.filter(x => x.mac === id && x.tur === 'analiz');
  return bas(m.lig, 'geri') + `<section class="mky">${sahneM(m)}<div class="mkb"><div><h2>${E(m.ev)}</h2>${form(m.ev_form)}</div><div><h2>${E(m.dep)}</h2>${form(m.dep_form)}</div></div>${m.iy_ev != null && (m.durum === 'bitti' || (m.spor === 1 ? m.dakika > 45 : m.donem > 2)) ? `<p class="iyb">İlk yarı ${+m.iy_ev} - ${+m.iy_dep}</p>` : ''}${m.toplam && (m.spor === 23 || m.spor === 5) ? `<p class="iyb">Toplam ${+m.toplam} ${m.spor === 5 ? 'oyun' : 'sayı'}</p>` : ''}</section>` + (yon() ? `<div class="ygz"><button class="btn ikinci kucuk" data-a="macyon" data-id="${id}">Bu maçı yönet</button></div>` : '') +
  (l.length ? `<section class="pn">${kalin('Editörler ne diyor')}<div class="kay ans">${l.map(analizK).join('')}</div></section>` : '') +
  olasM(m) + (m.durum === 'canli' ? canliSayfa(m) : kapali(m) ? `<div class="bos">${m.durum === 'iptal' ? 'Maç ertelendi, kuponlarda oranı 1.00 sayılır.' : 'Maç başladığı için seçimler kapandı.'}</div>` : !acikO(m) ? '<div class="bos"><b>Oranlar henüz açılmadı</b>iddaa oranları açınca burada görünür.</div>' : ks.map(k => { const n = PZ[tur(k)][1].length; return `<section class="pn"><h2 class="pzb">${E(pzAd(k))}</h2><div class="or pzo" style="--n:${n === 6 || n === 9 ? 3 : n}">${o[k].map((_, i) => orBtn(m, k, i + 1, scAd(k, i + 1))).join('')}</div></section>`; }).join('')) + soruB('m' + id, id) + puanT(m);
};
SY.canli = () => {
  const t = MC(), sy = {}; t.forEach(m => { if (m.durum === 'canli') sy[m.spor] = (sy[m.spor] || 0) + 1; }); if (S.cs && !ST.spor.includes(S.cs)) S.cs = 0; const h = S.cs ? t.filter(m => m.spor === S.cs) : t, b = h.filter(m => m.durum === 'canli'), g = {}, cl = {}; b.sort((x, y) => pop(y) - pop(x)).forEach(m => (cl[m.spor] ||= []).push(m)); h.filter(m => m.durum === 'bitti').reverse().forEach(m => (g[gunK(m.baslama)] ||= []).push(m));
  return bas(sAd('canli'), 'ana') + sek('Spor', [[0, `Hepsi (${t.filter(m => m.durum === 'canli').length})`], ...ST.spor.filter(k => sy[k] || k === S.cs).map(k => [k, `${SPOR[k]} (${sy[k] || 0})`])], S.cs || 0, 'cs', 'k') + anlS() + (b.length ? ST.spor.filter(k => cl[k]).map(k => grup('canli' + k, `${ik('s' + k)}<span class="ara">${SPOR[k]}</span>`, cl[k], 'spb')).join('') : '<div class="bos"><b>Şu an oynanan maç yok</b>Başlayan maçlar burada görünür.</div>') + Object.entries(g).map(([k, x]) => grup('b' + k, `<span class="ara">${gunAd(k)} biten maçlar</span>`, x)).join('');
};
SY.populer = () => bas(sAd('populer'), 'ana') + `<p class="ust">Üyelerin en çok kuponuna eklediği seçimler.</p>` + (D.populer.length ? `<section class="pn">${D.populer.map(x => { const m = macBul(x.mac); return m && !m.gizli ? `<article class="pps"><span class="cft">${am(m, 'ev')}${am(m, 'dep')}</span><div class="ara"><b>${E(m.ev)} - ${E(m.dep)}</b><p>${E(pzAd(x.pazar))}, ${gunAd(gunK(m.baslama))} ${saat(m.baslama)}</p><p>${+x.kisi} üye seçti</p></div>${orBtn(m, x.pazar, x.no, scAd(x.pazar, x.no))}</article>` : ''; }).join('')}</section>` : '<div class="bos"><b>Henüz veri yok</b>Üyeler kupon yaptıkça burası dolar.</div>');
SY.hazir = () => bas(sAd('hazir'), 'ana') + `<div class="fsl">${D.hazir.map(hazirF).join('')}</div>` + (D.hazir.length ? '' : '<div class="bos"><b>Hazır kupon yok</b>Winora ekibinin kuponları burada yayınlanır.</div>') + (yon() ? '<p class="ust">Yeni hazır kupon için bültenden maçları seç, sonra Kupon ekranında "Hazır kupon olarak yayınla"yı kullan.</p>' : '');
SY.kupon = () => {
  kpDenetle(); if (!KP.length) return bas('Kuponum', 'geri') + `<section class="pn bosk"><h2>Kuponun boş</h2><p class="s">Bültende bir orana dokun, maç buraya eklensin.</p><a class="btn" href="#bulten">Bültene git</a></section>${BOL.hazir()}${BOL.yz()}`;
  const o = toplam(KP), az = ST.kupon.enAzPuan, eksik = ST.kupon.enAzMac - KP.length, yok = D.kasa < az, ask = KP.filter(x => x.ask).length; S.bedel = Math.max(az, Math.min(S.bedel || az, Math.max(az, D.kasa)));
  return bas('Kuponum', 'geri') + `<section class="pn"><div class="bh"><h2>Seçimlerin (${KP.length})</h2><button class="btn sil kucuk" data-a="kpbos">Temizle</button></div>${KP.map(x => bacak({ ...x, durum: 'bekliyor' }, true)).join('')}</section>
  <form class="blok kpfr" data-f="kupon"><label for="b-bedel">Kaç Wino Puan yatırıyorsun? <small>Kasanda ${sayi(D.kasa)} var, en az ${sayi(az)}</small></label><div class="bedel"><button type="button" data-a="bedel" data-d="-50" aria-label="50 azalt">−</button><input id="b-bedel" type="number" inputmode="numeric" min="${az}" max="${+D.kasa}" step="1" required value="${S.bedel}"><button type="button" data-a="bedel" data-d="50" aria-label="50 artır">+</button></div><div class="hz">${[az, az * 2.5, az * 5].map(n => `<button type="button" data-a="bedel" data-n="${n}">${sayi(n)}</button>`).join('')}<button type="button" data-a="bedel" data-n="${+D.kasa}">Hepsi</button></div>
  <dl class="hspt"><div><dt>Yatırdığın</dt><dd id="b-yat">${sayi(S.bedel)}</dd></div><div><dt>Toplam oran</dt><dd id="b-oran">× ${od(o)}</dd></div><div class="son"><dt>Tutarsa kasana gelecek</dt><dd id="b-kaz">${sayi(Math.round(S.bedel * o))}</dd></div></dl><button class="btn" ${yok || eksik > 0 || ask ? 'disabled' : ''}>Kuponu onayla</button><p class="k s orta">${yok ? `Kasanda en az ${sayi(az)} Wino Puan olmalı. Pazartesi yeniden başlarsın.` : ask ? 'Bir canlı oran şu an kapalı. Açılmasını bekle ya da o maçı çıkar.' : eksik > 0 ? `Kuponda en az ${ST.kupon.enAzMac} maç olmalı.` : 'Onaydan sonra kupon değişmez. Bir maç tutmazsa kupon kaybeder.'}</p></form>
  ${yon() && !KP.some(x => x.canli) ? `<form class="blok" data-f="hazir"><h2>Hazır kupon olarak yayınla</h2><label>Kupon adı<input id="h-baslik" required minlength="3" maxlength="60" placeholder="Akşamın kuponu"></label><button class="btn ikinci">Üyelere yayınla</button></form>` : ''}
  <p class="alt">Bu kupon Wino Puan ile yapılır. Wino Puan'ın para değeri yoktur.<br>Gerçek kupon için ${dis('https://www.iddaa.com/program/futbol', 'iddaa.com')} (18+)</p>`;
};
// Kupon satırı: kapalıyken sonucu ve kazancı, dokununca maçları gösterir.
// Paylaşılan bir kuponun hâlâ oynanabilen maçlarını kupona ekler.
function kuponaAl(secim) { const l = secim.map(x => { const m = macBul(x.mac); return m && !kapali(m) && { mac: x.mac, pazar: x.pazar, no: x.no, oran: oranAl(m, x.pazar, x.no) }; }).filter(x => x && x.oran > 1), e = KP; KP = [...KP.filter(x => !l.some(y => y.mac === x.mac)), ...l].slice(0, ST.kupon.enCokMac); kpKoy(); location.hash = 'kupon'; ciz(); bildir(l.length + ' maç kuponuna eklendi.', () => { KP = e; kpKoy(); ciz(); }); }
const kpAcik = k => S.kac && k.id in S.kac ? S.kac[k.id] : k.durum === 'bekliyor';
const kpDurum = k => { const n = { t: 0, y: 0, c: 0, b: 0, i: 0 }; k.secim.forEach(x => { const m = x.m || {}; n[x.durum === 'tuttu' ? 't' : x.durum === 'yatti' ? 'y' : x.durum === 'iptal' ? 'i' : m.durum === 'canli' ? 'c' : 'b']++; }); return [[n.t, 'tuttu'], [n.y, 'tutmadı'], [n.c, 'oynanıyor'], [n.b, 'bekliyor'], [n.i, 'iade']].filter(x => x[0]).map(x => x.join(' ')).join(', '); };
function kuponK(k) {
  const a = kpAcik(k), B = { bekliyor: ['Devam ediyor', sayi(Math.round(k.bedel * k.oran)), 'tutarsa gelecek', 'saat'], kazandi: ['Kazandı', '+' + sayi(k.kazanc), 'kasana eklendi', 'tik'], kaybetti: ['Kaybetti', '−' + sayi(k.bedel), 'yatırdığın gitti', 'carpi'], iptal: ['İade edildi', sayi(k.bedel), 'kasana döndü', 'geri'] }[k.durum];
  return `<article class="kpn ${k.durum}"><button class="kpb" data-a="kpac" data-id="${+k.id}" aria-expanded="${a}"><i>${ik(B[3])}</i><span class="ara"><b>${B[0]}</b><small>${k.secim.length} maç, ${once(k.zaman)}</small></span><span class="kpt"><b>${B[1]}</b><small>${B[2]}</small></span></button><div class="kpc"><span>${k.secim.map(x => `<i class="${x.durum === 'bekliyor' && x.m && x.m.durum === 'canli' ? 'canli' : x.durum}"></i>`).join('')}</span><small>${kpDurum(k)}</small></div>${a ? k.secim.map(x => bacak(x)).join('') + `<p class="kph"><b>${sayi(k.bedel)}</b> Wino Puan × <b>${od(k.oran)}</b> oran = <b>${sayi(Math.round(k.bedel * k.oran))}</b> Wino Puan</p><footer><span class="k s ara">Kupon no ${+k.id}</span>${paylas(ST.ad + ' kuponum', k.secim, k.oran)}${kulDugme(k)}</footer>` : ''}</article>`;
}
SY.kuponlarim = () => {
  const f = { acik: k => k.durum === 'bekliyor', biten: k => k.durum !== 'bekliyor', hepsi: () => 1 }; if (!f[S.kf]) S.kf = 'acik'; const l = D.kuponlar.filter(f[S.kf]), ac = D.kuponlar.filter(f.acik), b = D.kuponlar.filter(k => k.durum === 'kazandi' || k.durum === 'kaybetti');
  return bas('Kuponlarım') + `<section class="ozt"><div><span>Kasan</span><b>${sayi(D.kasa)}</b></div><div><span>Oyunda</span><b>${sayi(ac.reduce((t, k) => t + k.bedel, 0))}</b></div><div><span>Tutan kupon</span><b>${b.length ? `${b.filter(k => k.durum === 'kazandi').length}/${b.length}` : '–'}</b></div></section>` + sek('Durum', [['acik', `Devam eden (${ac.length})`], ['biten', `Sonuçlanan (${D.kuponlar.length - ac.length})`], ['hepsi', 'Hepsi']], S.kf, 'kf', 'k') + (l.length ? `<div class="kpl">${l.map(kuponK).join('')}</div>` : `<div class="bos"><b>${S.kf === 'biten' ? 'Sonuçlanan kuponun yok' : 'Devam eden kuponun yok'}</b>${S.kf === 'biten' ? 'Maçlar bitince sonuç burada görünür.' : '<a class="btn" href="#bulten">Kupon yap</a>'}</div>`);
};
SY.siralama = () => { const r = S.sira[S.donem]; return bas(sAd('siralama'), 'ana') + sek('Dönem', [['hafta', 'Bu hafta'], ['ay', 'Bu ay'], ['genel', 'Genel']], S.donem, 'donem', 'd') + (!r ? iskelet : r.length ? `<section class="pn">${r.map(satirS).join('')}</section><p class="ust">Net Wino Puan: sonuçlanan kuponların kazancından bedeli düşülür.</p>` : '<div class="bos"><b>Sıralama henüz boş</b>İlk kuponlar sonuçlanınca burada görünür.</div>'); };
const paragraf = t => t.split(/\n{2,}/).filter(x => x.trim()).map(x => `<p>${E(x.trim())}</p>`).join('');
const kuralM = () => { const k = ST.kupon; return ST.kural || `Her hafta ${sayi(D.ayar.haftalik_puan || 1000)} Wino Puan ile başlarsın. Bültenden ya da canlı maçlardan seçimini yap, Wino Puan yatır, kuponu onayla. Kupon tutarsa yatırdığın miktar toplam oranla çarpılıp kasana eklenir.\n\nÖrnek: 100 Wino Puan yatırdın, toplam oran 4.20. Kupon tutarsa kasana 420 Wino Puan gelir, bir maç bile tutmazsa 0.\n\nKuponda en az ${k.enAzMac}, en fazla ${k.enCokMac} maç olur ve bir maçtan bir seçim yapılır. En az ${k.enAzPuan} Wino Puan yatırılır. Toplam oranda üst sınır yoktur.\n\nOnaylanan kupon değişmez ve iptal edilmez. Oranlar onay anındaki haliyle kalır.\n\nCanlı maçta oran, onay anında iddaa.com'daki orandır. Oran değişir ya da kapanırsa kupon onaylanmaz, yeni oranı görüp tekrar onaylarsın.\n\nErtelenen maçın oranı 1.00 sayılır, kupon diğer maçlarla devam eder.\n\nKasa ve haftalık sıralama her pazartesi yeniden başlar. Sıralamada yalnızca onaylı bayi üyeleri yer alır.\n\nWino Puan sanaldır. Para değeri yoktur, paraya çevrilemez ve gerçek bahis değildir.`; };
SY.kural = () => bas(sAd('kural'), 'ana') + `<section class="blok yazi">${paragraf(kuralM())}</section>`;

// Forum artık Topluluk sayfasının bir bölümü; eski #forum adresi oraya açılır.
SY.forum = () => { S.kl = 'forum'; history.replaceState(null, '', '#topluluk'); return SY.topluluk(); };
const forumG = () => {
  const k = S.konular && S.konular.filter(x => !S.kat || x.kategori === S.kat);
  return sek('Kategori', [['', 'Tümü'], ...Object.entries(ST.kategori)], S.kat, 'kat', 'k') + `<div class="ygz">${yazar() ? '<a class="btn" href="#yeni-konu">Yeni konu aç</a>' : `<p class="k s">${D.ben.susturuldu ? 'Forumda yazma iznin kapalı.' : 'Bayi üyeliğin onaylanınca konu açıp yanıt yazabilirsin.'}</p>`}</div>` + (!k ? iskelet : k.length ? `<section class="pn">${k.map(konuS).join('')}</section>` : '<div class="bos"><b>Burada henüz konu yok</b>İlk konuyu sen aç.</div>');
};
SY['yeni-konu'] = () => bas('Yeni konu', 'forum') + `<form class="blok" data-f="konu"><label>Kategori<select id="k-kat">${Object.entries(ST.kategori).map(c => `<option value="${E(c[0])}">${E(c[1])}</option>`).join('')}</select></label><label>Başlık<input id="k-baslik" required minlength="3" maxlength="90"></label><label>Mesaj<textarea id="k-metin" required maxlength="2000"></textarea></label><button class="btn">Konuyu yayınla</button></form>`;
SY.konu = id => {
  const x = (S.konular || []).find(k => k.id === id); if (!x) return bas('Konu', 'forum') + `<div class="bos">${S.konular ? '<b>Konu bulunamadı</b>Silinmiş olabilir.' : 'Yükleniyor…'}</div>`;
  const beg = D.begeni.includes(id), sil = u => u === D.ben.id || yon();
  return bas('Konu', 'forum') + `<article class="blok"><h1 class="metin" style="font-size:22px">${E(x.baslik)}</h1><p class="k s yzr">${av(x.uye, x.p && x.p.rumuz)}<b data-ham>${E(x.p && x.p.rumuz)}</b> <span>${E(ST.kategori[x.kategori] || x.kategori)}, ${once(x.zaman)}</span></p><p class="metin">${E(x.metin)}</p><div class="satir" style="margin-top:14px;flex-wrap:wrap;gap:6px"><button class="btn ikinci kucuk" data-a="begen" data-id="${id}" aria-pressed="${beg}" ${beg ? 'style="background:var(--sari);color:var(--sariink)"' : ''}>${ik('kalp')}${+x.begeni_sayi} beğeni</button>${sil(x.uye) ? `<button class="btn sil kucuk" data-a="ksil" data-id="${id}">Sil</button>` : `<button class="btn sil kucuk" data-a="sikayet" data-id="${id}">Şikâyet et</button>`}${yon() ? `<button class="btn ikinci kucuk" data-a="kguncel" data-id="${id}" data-n="sabit">${x.sabit ? 'Sabitlemeyi kaldır' : 'Sabitle'}</button><button class="btn ikinci kucuk" data-a="kguncel" data-id="${id}" data-n="kilitli">${x.kilitli ? 'Yanıta aç' : 'Yanıta kapat'}</button>` : ''}</div></article>` +
  `<section class="blok"><h2>${+x.yanit_sayi} yanıt</h2>${!S.yanit ? iskelet : `<div class="liste">${S.yanit.map(y => `<div><div class="satir">${av(y.uye, y.p && y.p.rumuz)}<b class="ara" data-ham>${E(y.p && y.p.rumuz)}</b><span class="k s">${once(y.zaman)}</span></div><p class="metin" style="margin-top:4px">${E(y.metin)}</p>${sil(y.uye) ? `<button class="k" style="color:var(--kirmizi);min-height:44px" data-a="ysil" data-id="${+y.id}">Sil</button>` : `<button class="k s" style="min-height:44px" data-a="sikayet" data-id="${id}" data-y="${+y.id}">Şikâyet et</button>`}</div>`).join('') || '<p class="s">İlk yanıtı sen yaz.</p>'}</div>`}</section>` +
  (x.kilitli ? '<p class="bos">Bu konu yanıta kapalı.</p>' : yazar() ? `<form class="blok" data-f="yanit" data-id="${id}"><label>Yanıtın<textarea id="y-metin" required maxlength="1000" style="min-height:80px"></textarea></label><button class="btn">Yanıtla</button></form>` : '');
};

SY.bayi = () => bas(sAd('bayi'), 'ana') + `<section class="byb"><p>iddaa bayi numaramız</p><strong>${E(BAYI.no)}</strong><div class="ygz">${dis(E(BAYI.uyeOl), 'Bayimize üye ol', 'btn')}<button class="btn beyaz" data-a="kopya" data-m="${E(BAYI.no)}">Numarayı kopyala</button></div></section>
 <section class="blok"><div class="satir"><h2 class="ara">Üyelik durumun</h2><span class="etiket ${D.ben.durum === 'onayli' ? 'yes' : 'sari'}">${DURUM[D.ben.durum]}</span></div>${D.ben.durum === 'onayli' ? '' : `<ol class="k"><li>Üstteki düğmeyle iddaa.com'da ${E(BAYI.no)} numaralı bayiyle üye ol.</li><li>Bu uygulamada kullandığın telefon numarası, iddaa hesabındakiyle aynı olsun: <b>${telG(D.ben.telefon)}</b></li><li>Listemizi kontrol edip üyeliğini onaylayalım.</li></ol>`}</section>
 <section class="blok"><h2>Bize yaz</h2><form data-f="destek"><label>Mesajın<textarea id="d-mesaj" required minlength="3" maxlength="1000" style="min-height:80px"></textarea></label><p class="k s">Şifreni veya kart bilgini yazma. Ekibimiz bunları hiçbir zaman istemez.</p><button class="btn">Gönder</button></form>${D.destek.length ? `<div class="liste" style="margin-top:20px">${D.destek.map(d => `<div class="k"><p class="metin"><b>Sen:</b> ${E(d.mesaj)}</p><p class="metin">${d.yanit ? `<b>Winora:</b> ${E(d.yanit)}` : '<span class="s">Yanıt bekleniyor</span>'}</p></div>`).join('')}</div>` : ''}</section>
 <section class="blok"><h2>İletişim</h2><dl>${[['Telefon', `<a href="tel:${E(BAYI.tel.replace(/[^\d+]/g, ''))}">${E(BAYI.tel)}</a>`], ['E-posta', `<a href="mailto:${E(BAYI.posta)}">${E(BAYI.posta)}</a>`], ['Web', BAYI.site ? dis(E(BAYI.site), E(BAYI.site.replace(/^https:\/\/|\/$/g, ''))) : ''], ['Adres', E(BAYI.yer)]].filter(a => a[1]).map(a => `<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('')}</dl></section><section class="pn">${sosyal()}</section>
 <p class="alt">${E(BAYI.unvan)}<br>${E(ST.sorumlu)}</p>`;

SY.ayarlar = () => { const b = D.ben, t = document.documentElement.dataset.tema; return bas('Hesabım', 'ana') + `<section class="blok"><div class="satir">${av(b.id, b.rumuz, 'buy')}<div class="ara"><h2 data-ham>${E(b.ad)}</h2><p class="k s">${telG(b.telefon)}</p><span class="etiket ${b.durum === 'onayli' ? 'yes' : 'sari'}">${DURUM[b.durum]}</span></div></div><div class="ftd"><label class="btn ikinci kucuk">${PFOTO.get(b.id) ? 'Resmi değiştir' : 'Profil resmi ekle'}<input id="p-foto" type="file" accept="image/*" class="gizli"></label>${PFOTO.get(b.id) ? '<button class="btn sil kucuk" data-a="fotoSil">Kaldır</button>' : ''}</div></section>
 <section class="blok"><h2>Görünüm</h2>${sek('Görünüm', [['acik', 'Açık'], ['koyu', 'Koyu'], ['oto', 'Telefona göre']], t, 'tema', 't')}</section>
 <form class="blok" data-f="profil"><h2>Profil</h2><label>Rumuz <small>(sıralama ve forumda görünür)</small><input id="p-rumuz" required minlength="3" maxlength="20" value="${E(b.rumuz)}"></label><label>Tuttuğun takım<input id="p-takim" maxlength="30" value="${E(b.takim)}"></label><button class="btn">Kaydet</button></form>
 <form class="blok" data-f="sifre"><h2>Şifre değiştir</h2><label>Yeni şifre <small>(en az 8 karakter)</small><input id="s-sifre" type="password" required minlength="8" autocomplete="new-password"></label><button class="btn ikinci">Şifreyi değiştir</button></form>
 <section class="pn lst"><button data-a="kur">Ana ekrana ekle${ik('ok')}</button>${BAYI.telegram ? dis(E(BAYI.telegram), 'Bildirimler için Telegram kanalı' + ik('ok')) : ''}<a href="#kural">${E(sAd('kural'))}${ik('ok')}</a><a href="#bayi">Bayi ve iletişim${ik('ok')}</a><button data-a="kvkk">Aydınlatma metni${ik('ok')}</button></section>
 <section class="blok"><button class="btn ikinci" data-a="cikis">Çıkış yap</button><button class="btn sil" data-a="hsil">Hesabımı sil</button></section>`; };

/* ── giriş ── */
const giriB = ic => `<div class="gir"><div class="grb"><img src="${logoS()}" alt="${E(ST.ad)}"></div><div class="grf">${ic}</div></div>`;
const girisH = () => giriB(S.kayitF ? `<h1>Üye ol</h1><p class="s">Bülten, kupon ligi ve forum için tek hesap.</p><form data-f="kayit">
 <label>Ad soyad<input id="r-ad" required minlength="3" maxlength="60" autocomplete="name"></label><label>Telefon <small>(iddaa hesabındaki numara)</small><input id="r-tel" required type="tel" autocomplete="tel" placeholder="05__ ___ __ __"></label><label>Rumuz <small>(sıralama ve forumda görünür)</small><input id="r-rumuz" required minlength="3" maxlength="20" autocomplete="off"></label><label>Şifre <small>(en az 8 karakter, iddaa şifrenden farklı)</small><input id="r-sifre" type="password" required minlength="8" autocomplete="new-password"></label>
 <label class="onay"><input type="checkbox" id="r-18" required><span>18 yaşından büyüğüm.</span></label><label class="onay"><input type="checkbox" id="r-kvkk" required><span><button type="button" class="lnk" data-a="kvkk">Aydınlatma metnini</button> okudum.</span></label><button class="btn">Üye ol</button></form><button class="btn ikinci" data-a="kayitF">Zaten hesabım var</button>` :
 `<h1>Hoş geldin</h1><p class="s">Winora Group bayi üyelerinin uygulaması.</p><form data-f="giris"><label>Telefon veya kullanıcı adı<input id="g-tel" required type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label><label>Şifre<input id="g-sifre" type="password" required autocomplete="current-password"></label><button class="btn">Giriş yap</button></form><button class="btn ikinci" data-a="kayitF">Üye ol</button><p class="k s">Şifreni mi unuttun? ${dis(E(BAYI.telegram), 'Telegram')} üzerinden veya ${E(BAYI.tel)} numarasından yaz, yeni şifre tanımlayalım.</p>`);
const KVKK0 = () => `Veri sorumlusu: ${BAYI.unvan}, ${BAYI.yer}\n\nİşlenen veriler: ad soyad, telefon numarası, rumuz, varsa tuttuğun takım ve profil resmin; kuponların, forum yazıların ve bize gönderdiğin mesajlar.\n\nAmaç: üyeliğini oluşturmak, ${BAYI.no} numaralı bayiye kayıtlı olup olmadığını telefon numaranla kontrol etmek, kupon ligini ve forumu yürütmek, sorularını yanıtlamak.\n\nHukuki sebep: üyelik ilişkisinin kurulması ve yürütülmesi ile veri sorumlusunun meşru menfaati (KVKK m. 5/2-c ve f).\n\nKim görür: rumuzun, profil resmin, takımın, Wino Puan'ın ve forum yazıların diğer üyelere görünür. Adın ve telefonun yalnızca yöneticilere görünür. Veriler, uygulamanın barındırıldığı Supabase altyapısında, yurt dışındaki sunucularda saklanır.\n\nSüre ve hakların: hesabını "Hesabım" sayfasından sildiğinde bu veriler silinir. KVKK m. 11 kapsamındaki talepler için ${BAYI.posta} adresine yazabilirsin.`;
const kvkkM = () => `<div class="yazi">${paragraf(ST.kvkk || KVKK0())}</div>`;

/* ── çizim ve gezinme ── */
const OZEL = ['konu', 'mac', 'editor', 'duzenle'];
const yol = () => { const h = location.hash.slice(1), m = h.match(/^(konu|mac|editor|duzenle)-(\d+)$/), y = h.match(/^yonetim-([a-z]+)$/); return m ? [m[1], +m[2]] : y ? ['yonetim', y[1]] : [SY[h] && !OZEL.includes(h) ? h : 'ana']; };
const MENU = () => { const m = ST.menu.filter(k => SAD[k]).slice(0, 4); while (m.length < 4) m.push(Object.keys(SAD).find(k => !m.includes(k))); return [...m, 'kupon']; };
const kpDugme = a => `<a class="kp ${KP.length ? 'dolu' : ''}" href="#kupon" ${a === 'kupon' ? 'aria-current="page"' : ''} aria-label="Kuponum, ${KP.length} maç"><b>${KP.length ? od(toplam(KP)) : 'Kupon'}</b><small>${KP.length} maç</small></a>`;

// Alt menü sayfayla birlikte yeniden çizilmez; yalnızca seçili simge ve kupon koçanı değişir.
function altMenu(a) {
  const n = $('#altmenu'), m = MENU(), ad = JSON.stringify(m.map(x => x === 'kupon' ? x : [x, sAd(x)]));
  if (n.dataset.m !== ad) { n.dataset.m = ad; n.innerHTML = m.map(x => x === 'kupon' ? kpDugme(a) : `<a href="#${x}" data-s="${x}">${ik(x)}<span>${E(sAd(x))}</span></a>`).join(''); }
  n.querySelectorAll('[data-s]').forEach(e => { const v = e.dataset.s === a; if (v === e.hasAttribute('aria-current')) return; if (v) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current'); e.querySelector('svg').outerHTML = ik(e.dataset.s, v); });
  const k = n.querySelector('.kp'), y = kpDugme(a); if (k.outerHTML !== y) { k.outerHTML = y; } n.hidden = false;
}

// ayni: içerik değişmediyse sayfaya dokunma, armalar titremesin.
function ciz(ayni) {
  const k = $('#kok'); if (!D || D.ben.durum === 'engelli') $('#altmenu').hidden = true;
  if (!D) { k.className = 'tek'; k.innerHTML = girisH(); return; }
  if (D.ben.durum === 'engelli') { k.className = 'tek'; k.innerHTML = giriB(`<h1>Hesabın kapalı</h1><p class="s">Bir yanlışlık olduğunu düşünüyorsan ${E(BAYI.tel)} numarasından bize ulaş.</p><button class="btn ikinci" data-a="cikis">Çıkış yap</button>`); return; }
  const [s, id] = yol(), a = { mac: 'bulten', editor: 'analiz', paylas: 'analiz', kpaylas: 'kuponlarim', konu: 'topluluk', 'yeni-konu': 'topluluk', forum: 'topluluk', uyelik: '-' }[s] || s, KY = '.cip,.kay,.lgs,.ser,.sps', cip = [...k.querySelectorAll(KY)].map(c => c.scrollLeft);
  const h = SY[s](id); if (ayni === 1 && S.sonC === location.hash && S.sonH === h && !S.duz) return void altMenu(a);
  k.className = ''; k.innerHTML = S.sonH = h; altMenu(a);
  if (S.sonC === location.hash) k.querySelectorAll(KY).forEach((c, i) => c.scrollLeft = cip[i] || 0); else k.querySelectorAll('.cip [aria-pressed=true],.sps [aria-current]').forEach(b => { const c = b.parentNode; c.scrollLeft = b.offsetLeft - c.offsetLeft - 12; }); S.sonC = location.hash; gorselAl(); fotoAl(); hareket();
}

const onceki = () => new Map((D ? D.maclar : []).filter(m => m.durum === 'bekliyor').map(m => [m.id, m.oranlar]));
const farkBul = e => { canliKoru(); if (e.size) D.maclar.forEach(m => { const o = e.get(m.id); if (o && o !== m.oranlar) yonYaz(m.id, o, m.oranlar || {}); }); };
async function yukle() { const eo = onceki(); D = await V.ana(); farkBul(eo); genelBul(D.maclar); if (D.ayar.site && D.ayar.site !== S.siteJ) { S.siteJ = D.ayar.site; siteKur(S.siteJ); } kpDenetle(); S.sira.hafta = await V.siralama('hafta'); if (yon()) await yYukle(); }

async function yYukle() { const [uyeler, destek, sikayet] = await Promise.all([V.yUyeler(), V.yDestek(), V.ySikayet()]); S.Y = { uyeler, destek, sikayet }; S.bekleyen = uyeler.filter(u => u.durum === 'bekliyor').length + destek.filter(d => !d.yanit).length + sikayet.length; }
async function sayfaVeri() {
  if (!D || D.ben.durum === 'engelli') return; const [s, id] = yol();
  if (['forum', 'topluluk', 'konu', 'ana'].includes(s)) S.konular = await V.konular();
  if (s === 'konu') S.yanit = await V.yanitlar(id);
  if (s === 'siralama') S.sira[S.donem] = await V.siralama(S.donem);
  await kulupVeri(s, id);
  if (s === 'mac' && !(id in PD) && macBul(id)?.spor === 1) { PD[id] = null; try { PD[id] = await V.puanDurumu(id); } catch {} }
}
const dene = async (f, btn) => { if (btn) btn.disabled = true; try { return await f(); } catch (e) { bildir(e.message || 'Bir sorun oldu, tekrar dene.'); } finally { if (btn && btn.isConnected) btn.disabled = false; } };
const yaziyor = () => S.kirli || !!$('#ekr iframe') || $('#pencere').open || [...document.querySelectorAll('#kok input:not([type=search]):not(#b-bedel),#kok textarea')].some(e => e === document.activeElement || (e.type === 'radio' ? false : e.type === 'checkbox' ? e.checked !== e.defaultChecked : e.value !== e.defaultValue)) || document.activeElement?.type === 'search';
const tazele = () => dene(async () => { await yukle(); await sayfaVeri(); ciz(); });

Object.assign(A, {
  spor(b) { S.spor = +b.dataset.k; S.sekme = 'ana'; S.gun = null; S.lig = S.ara = ''; if (yol()[0] === 'bulten') { ciz(); scrollTo(0, 0); } else location.hash = 'bulten'; }, cs(b) { S.cs = +b.dataset.k; ciz(); },
  sec(b) {
    const id = +b.dataset.id, p = b.dataset.p, no = +b.dataset.n, i = KP.findIndex(x => x.mac === id), ayni = i >= 0 && KP[i].pazar === p && KP[i].no === no;
    if (ayni) KP.splice(i, 1); else { if (i < 0 && KP.length >= ST.kupon.enCokMac) throw new Error(`Kuponda en fazla ${ST.kupon.enCokMac} maç olabilir.`); const m = macBul(id), x = { mac: id, pazar: p, no, oran: secO(m, p, no) }; if (!(x.oran > 1)) throw new Error('Bu oran şu an kapalı.'); if (kapali(m)) x.canli = true; i >= 0 ? KP[i] = x : KP.push(x); }
    kpKoy(); tazeleOran(id);
  },
  kpac(b) { const k = D.kuponlar.find(x => x.id === +b.dataset.id); (S.kac ||= {})[k.id] = !kpAcik(k); ciz(); },
  kpsil(b) { KP = KP.filter(x => x.mac !== +b.dataset.id); kpKoy(); ciz(); },
  kpbos() { const e = KP; KP = []; kpKoy(); ciz(); bildir('Kupon temizlendi.', () => { KP = e; kpKoy(); ciz(); }); },
  bedel(b) { const i = $('#b-bedel'), v = b.dataset.n ? +b.dataset.n : (+i.value || 0) + +b.dataset.d; i.value = Math.max(ST.kupon.enAzPuan, Math.min(v, D.kasa)); i.dispatchEvent(new Event('input', { bubbles: true })); },
  hazirAl(b) { kuponaAl([...D.hazir, ...(D.yz || [])].find(x => x.id === +b.dataset.id).secim); },
  async hazirSil(b) { if (!await sor('Hazır kupon silinsin mi?', 'Üyelerin kendi yaptığı kuponlar etkilenmez.', 'Sil', 1)) return; await V.kuponSil(+b.dataset.id); await tazele(); },
  fav(b) { const id = +b.dataset.id; FAV.has(id) ? FAV.delete(id) : FAV.add(id); depo.koy('w-fav', [...FAV].join()); ciz(); },
  sekme(b) { S.sekme = b.dataset.s; ciz(); }, sirala() { S.saate = !S.saate; ciz(); }, kapat(b) { const id = b.dataset.id; S.kap[id] = !S.kap[id]; ciz(); }, kf(b) { S.kf = b.dataset.k; ciz(); },
  gune(b) { S.gun = b.dataset.g === 'bugun' ? bugun() : bugun(1); S.ara = S.lig = ''; }, lige(b) { S.spor = 1;  S.lig = b.dataset.l; S.ara = ''; S.gun = gunK(MC().find(m => m.spor === 1 && m.lig === S.lig && !kapali(m)).baslama); location.hash = 'bulten'; },
  hik(b) { hikAc(+b.dataset.id, b.querySelector('i')); }, edgit(b) { location.hash = 'editor-' + b.dataset.id; }, edf(b) { S.ed = +b.dataset.id; ciz(); }, ptur(b) { S.pt = b.dataset.t; ciz(); },
  cipEkle(b) { const id = +b.dataset.m, x = { mac: id, pazar: b.dataset.p, no: +b.dataset.n, oran: oranAl(macBul(id), b.dataset.p, +b.dataset.n) }; if (!(x.oran > 1)) throw new Error('Bu oran şu an kapalı.'); const i = KP.findIndex(k => k.mac === id), ayni = i >= 0 && KP[i].pazar === x.pazar && KP[i].no === x.no; if (ayni) { if (H) hikKapat(); location.hash = 'kupon'; return; } if (i < 0 && KP.length >= ST.kupon.enCokMac) throw new Error(`Kuponda en fazla ${ST.kupon.enCokMac} maç olabilir.`); i >= 0 ? KP[i] = x : KP.push(x); kpKoy(); tazeleOran(id); b.textContent = 'Kuponda'; b.classList.add('ikinci'); },
  async ibegen(b) { const id = +b.dataset.id, ac = !D.ibegeni.includes(id); b.setAttribute('aria-pressed', ac); D.ibegeni = ac ? [...D.ibegeni, id] : D.ibegeni.filter(x => x !== id); await V.icerikBegen(id, ac); D = await V.ana(); if (!H) ciz(); },
  async takip(b) { const e = edBul(+b.dataset.id); await V.takip(e.id, !e.takipte); await tazele(); bildir(e.takipte ? 'Takibi bıraktın.' : e.ad + ' takip ediliyor.'); },
  async icsil(b) { if (!await sor('Analiz silinsin mi?', 'Uygulamadan kalkar ve isabet hesabından düşer.', 'Sil', 1)) return; await V.icerikSil(+b.dataset.id); await tazele(); },
  async edsil(b) { if (!await sor('Editör silinsin mi?', 'Bütün analiz ve hikâyeleri de silinir.', 'Sil', 1)) return; await V.editorSil(+b.dataset.id); location.hash = 'yonetim-editor'; await tazele(); },
  geri(b, e) { if (S.onceki) { e.preventDefault(); history.back(); } },
  gun(b) { S.gun = b.dataset.g; ciz(); }, kat(b) { S.kat = b.dataset.k; ciz(); },
  async donem(b) { S.donem = b.dataset.d; ciz(); await sayfaVeri(); ciz(); },
  async begen(b) { const id = +b.dataset.id; await V.begen(id, !D.begeni.includes(id)); await tazele(); },
  async ksil(b) { if (!await sor('Konu silinsin mi?', 'Konu ve altındaki bütün yanıtlar kalıcı olarak silinir.', 'Sil', 1)) return; await V.konuSil(+b.dataset.id); if (yol()[0] === 'konu') location.hash = 'forum'; await tazele(); bildir('Konu silindi.'); },
  async ysil(b) { if (!await sor('Yanıt silinsin mi?', 'Bu işlem geri alınamaz.', 'Sil', 1)) return; await V.yanitSil(+b.dataset.id); await tazele(); bildir('Yanıt silindi.'); },
  async kguncel(b) { const k = S.konular.find(x => x.id === +b.dataset.id); await V.konuGuncelle(k.id, { [b.dataset.n]: !k[b.dataset.n] }); await tazele(); },
  async sikayet(b) { if (!await sor('Şikâyet edilsin mi?', 'Yöneticiler bu mesajı inceler.', 'Şikâyet et')) return; await V.sikayetEt(+b.dataset.id, b.dataset.y ? +b.dataset.y : null); bildir('Şikâyetin yöneticilere iletildi.'); },
  async kopya(b) { try { await navigator.clipboard.writeText(b.dataset.m); bildir('Bayi numarası kopyalandı.'); } catch { bildir('Kopyalanamadı. Bayi numarası: ' + b.dataset.m); } },
  tema(b) { tema(b.dataset.t); ciz(); },
  yolla(b) { location.hash = b.dataset.h; },
  kvkk() { goster('Aydınlatma metni', kvkkM()); },
  async kur() { if (S.kur) { S.kur.prompt(); S.kur = null; return; } goster('Ana ekrana ekle', '<p><b>iPhone:</b> Safari\'de Paylaş düğmesine, sonra "Ana Ekrana Ekle"ye dokun.</p><br><p><b>Android:</b> Chrome\'da sağ üstteki üç noktaya, sonra "Ana ekrana ekle"ye dokun.</p>'); },
  async cikis() { await V.cikis(); D = null; S.Y = null; S.sira = {}; S.bekleyen = 0; location.hash = 'ana'; ciz(); },
  async hsil() { if (!await sor('Hesabın silinsin mi?', 'Profilin, Wino Puan hesabın, tahminlerin ve forum yazıların kalıcı olarak silinir.', 'Hesabımı sil', 1)) return; await V.hesapSil(); D = null; ciz(); bildir('Hesabın silindi.'); },
  kayitF() { S.kayitF = !S.kayitF; ciz(); scrollTo(0, 0); },
  ysek(b) { S.ySek = b.dataset.s; ciz(); },
  async eslesen() { const n = await V.yOnayla(); await tazele(); bildir(n + ' üye onaylandı.'); },
  async cikanlar() { if (!await sor('Bayiden çıktı yapılsın mı?', 'Son listede olmayan onaylı üyeler sıralamadan çıkar ve forumda yazamaz. Numaraları listeye dönünce tekrar onaylayabilirsin.', 'Onayla')) return; const n = await V.yCikanlar(); await tazele(); bildir(n + ' üye bayiden çıktı olarak işaretlendi.'); },
  async udurum(b) { const d = b.dataset.d; if (d === 'engelli' && !await sor('Üye engellensin mi?', 'Uygulamayı kullanamaz. Sonra Üyeler bölümünden yeniden onaylayabilirsin.', 'Engelle', 1)) return; await V.yDurum(b.dataset.id, d); await tazele(); bildir('Durum güncellendi.'); },
  async usustur(b) { const u = S.Y.uyeler.find(x => x.id === b.dataset.id); await V.ySustur(u.id, !u.susturuldu); await tazele(); bildir(u.susturuldu ? 'Forum yazma izni açıldı.' : 'Forum yazma izni kapatıldı.'); },
  async usifre(b) { const u = S.Y.uyeler.find(x => x.id === b.dataset.id); if (!await sor('Yeni şifre oluşturulsun mu?', u.ad + ' için eski şifre geçersiz olur. Şifreyi vermeden önce kişinin kendisi olduğundan emin ol.', 'Oluştur')) return;
    const c = 'abcdefghjkmnpqrstuvwxyz23456789', s = [...crypto.getRandomValues(new Uint8Array(10))].map(x => c[x % c.length]).join(''); await V.ySifre(u.id, s); goster('Yeni şifre', `<p>${E(u.ad)} için geçici şifre:</p><p style="font-size:24px;font-weight:800;margin:10px 0;user-select:all">${s}</p><p>Girişten sonra Hesabım sayfasından değiştirmesini iste.</p>`); },
  async dsil(b) { if (!await sor('Duyuru silinsin mi?', 'Uygulamadan kalkar. Telegram\'a gönderildiyse orada kalır.', 'Sil', 1)) return; await V.yDuyuruSil(+b.dataset.id); await tazele(); },
  async sksil(b) { await V.ySikayetSil(+b.dataset.id); await tazele(); bildir('Şikâyet kapatıldı.'); },
  async veri() { const n = await V.yVeri(); await tazele(); bildir(n + ' maç güncellendi.'); }
});
const telZor = i => telD($(i).value) || (() => { throw new Error('Telefonu 05 ile başlayan 11 hane olarak yaz.'); })();
Object.assign(F, {
  async kupon() {
    const b = Math.round(+$('#b-bedel').value); let id;
    try { id = await V.kuponYap(KP, b); } catch (e) { if (!/ORAN_DEGISTI|başladı|kapandı|bültende yok/.test(e.message)) throw e; await yukle(); ciz(); throw new Error(e.message === 'ORAN_DEGISTI' ? 'Oranlar değişti, kuponun güncellendi. Yeni oranı görüp tekrar onayla.' : e.message); }
    KP = []; kpKoy(); S.kf = 'acik'; await yukle(); await sayfaVeri(); location.hash = 'kuponlarim'; ciz(); scrollTo(0, 0); bildir(`Kuponun onaylandı. Kasanda ${sayi(D.kasa)} Wino Puan kaldı.`);
  },
  async editor(f) { const id = +f.dataset.id, d = $('#e-foto').files[0], p = { ad: $('#e-ad').value.trim(), unvan: $('#e-unvan').value.trim(), bio: $('#e-bio').value.trim(), renk: $('#e-renk').value, tema: f.querySelector('[name=e-tema]:checked')?.value }; if (!id && !S.edSec) { delete p.renk; delete p.tema; }; if (d) p.gorsel = await kucult(d, 256, true); await V.editorKaydet(id || null, p); const yeni = !id; await tazele(); if (yeni) { const e = D.editorler.reduce((a, b) => b.id > a.id ? b : a); S.edSec = 0; location.hash = 'editor-' + e.id; bildir(`${e.ad} eklendi. Arayüzü: ${TEMA[temaA(e)].ad}.`); } else bildir('Profil kaydedildi.'); },
  async edhesap(f) { const k = $('#eh-ad').value.trim().toLowerCase(); await V.yHesap(k, $('#eh-sifre').value, +f.dataset.id); f.reset(); await tazele(); bildir(`${k} artık bu editör olarak girebilir.`); },
  async icerik() {
    const m = $('#i-mac').value, sc = $('#i-sec').value, d = $('#i-foto').files[0], v = $('#i-video')?.value.trim(), an = S.pt === 'analiz', p = { editor: +($('#i-ed')?.value || S.pe), tur: S.pt, baslik: $('#i-baslik')?.value.trim() || null, metin: $('#i-metin').value.trim() };
    if (v) { const y = v.match(/(?:youtu\.be\/|v=|shorts\/|live\/)([\w-]{11})/); if (!y) throw new Error('YouTube linkini tanıyamadım. Videonun paylaş linkini yapıştır.'); p.video = y[1]; }
    if (m && sc) { const [pz, no] = sc.split('|'); Object.assign(p, { mac: +m, pazar: pz, no: +no }); } else if (m) throw new Error('Maç için bir tahmin seç.');
    if (d) p.gorsel = await kucult(d, 1080); if (!p.metin && !p.gorsel && !p.video && !p.mac) throw new Error('Yazı, görsel, video veya maç ekle.');
    await V.icerikEkle(p); location.hash = 'analiz'; await tazele(); bildir(an ? 'Analiz yayında.' : 'Hikâye yayında, 24 saat görünür.');
  },
  async hazir() { await V.kuponYap(KP, 0, true, $('#h-baslik').value.trim()); KP = []; kpKoy(); await yukle(); location.hash = 'hazir'; ciz(); bildir('Hazır kupon üyelere yayınlandı.'); },
  async giris() { const v = $('#g-tel').value.trim(), k = telD(v) || v.toLowerCase(); if (!telD(v) && !/^[a-z][a-z0-9]{2,19}$/.test(k)) throw new Error('Kullanıcı adını ya da 05 ile başlayan telefonunu yaz.'); await V.giris(k, $('#g-sifre').value); await yukle(); const e = benEd(); location.hash = yon() ? 'yonetim' : e ? 'editor-' + e.id : 'ana'; ciz(); scrollTo(0, 0); },
  async kayit() { const k = { ad: $('#r-ad').value.trim(), telefon: telZor('#r-tel'), rumuz: $('#r-rumuz').value.trim(), sifre: $('#r-sifre').value }; if (k.rumuz.length < 3) throw new Error('Rumuz en az 3 karakter olmalı.'); await V.kayit(k); await yukle(); location.hash = 'ana'; ciz(); scrollTo(0, 0); bildir('Hoş geldin! Bayi üyeliğini kontrol edeceğiz.'); },
  async konu() { await V.konuAc({ kategori: $('#k-kat').value, baslik: $('#k-baslik').value.trim(), metin: $('#k-metin').value.trim() }); location.hash = 'forum'; bildir('Konun yayında.'); },
  async yanit(f) { await V.yanitla(+f.dataset.id, $('#y-metin').value.trim()); await tazele(); },
  async destek() { await V.destekYaz($('#d-mesaj').value.trim()); await tazele(); bildir('Mesajın iletildi. Yanıtı bu sayfada göreceksin.'); },
  async profil() { await V.profil({ rumuz: $('#p-rumuz').value.trim(), takim: $('#p-takim').value.trim() }); await tazele(); bildir('Profilin kaydedildi.'); },
  async sifre(f) { await V.sifre($('#s-sifre').value); f.reset(); bildir('Şifren değişti.'); },
  async liste() {
    const d = $('#l-dosya').files[0]; let m = $('#l-metin').value;
    if (d && /\.xlsx?$/i.test(d.name)) {
      if (!window.XLSX) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = () => no(new Error('Excel okuyucu yüklenemedi. Numaraları yapıştırabilirsin.')); document.head.append(s); });
      const w = XLSX.read(await d.arrayBuffer()); m += '\n' + w.SheetNames.map(n => XLSX.utils.sheet_to_json(w.Sheets[n], { header: 1, raw: true }).map(r => r.join('\n')).join('\n')).join('\n');
    } else if (d) m += '\n' + await d.text();
    const t = [...new Set([...m.matchAll(/(?:^|[^\d])((?:\+?90|0)?[ ]?\(?5\d{2}\)?[ -]?\d{3}[ -]?\d{2}[ -]?\d{2})(?!\d)/g)].map(x => telD(x[1])).filter(Boolean))];
    if (!t.length) throw new Error('Listede telefon numarası bulunamadı.');
    if (!await sor(t.length + ' numara bulundu', 'Bu liste eskisinin yerine geçsin mi?', 'Listeyi yükle')) return;
    const n = await V.yListe(t); await tazele(); const e = S.Y.uyeler.filter(u => u.listede && u.durum === 'bekliyor').length; bildir(`${n} numara yüklendi.` + (e ? ` ${e} bekleyen üye eşleşti, Onay bölümünde.` : ''));
  },
  async dyanit(f) { await V.yDestekYanit(+f.dataset.id, f.querySelector('textarea').value.trim()); await tazele(); bildir('Yanıt gönderildi.'); },
  async duyuru() { const r = await V.yDuyuru($('#du-baslik').value.trim(), $('#du-metin').value.trim(), $('#du-tg').checked); await tazele(); bildir({ yayinda: 'Duyuru yayında.', telegram_tamam: 'Duyuru uygulamada ve Telegram\'da yayında.', bot_yok: 'Uygulamada yayında. Telegram için önce bot anahtarını tanımla.', onizleme: 'Uygulamada yayında. Önizlemede Telegram\'a gönderilmez.' }[r] || 'Uygulamada yayında ama Telegram\'a gönderilemedi.'); },
  async mac() { await V.yAyar('haftalik_puan', $('#m-hak').value); await V.yAyar('gunun_maci', $('#m-gm').value); await tazele(); bildir('Maç ayarı kaydedildi.'); }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) dene(() => A[b.dataset.a](b, e), b.tagName === 'BUTTON' ? b : null); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); dene(() => F[f.dataset.f](f), f.querySelector('button.btn:not([type=button])')); });
document.addEventListener('input', e => {
  if (e.target.id === 'ara') { S.ara = e.target.value; macYenile(); }
  if (e.target.id === 'ligsec') { S.lig = e.target.value; macYenile(); }
  if (e.target.id === 'b-bedel') { S.bedel = +e.target.value || 0; $('#b-yat').textContent = sayi(S.bedel); $('#b-kaz').textContent = sayi(Math.round(S.bedel * toplam(KP))); }
  if (e.target.id === 'i-mac') { const m = macBul(+e.target.value), o = m ? m.oranlar : {}, sr = Object.keys(PZ); $('#i-sec').innerHTML = `<option value="">${m ? 'Tahmin seç' : 'Önce maç seç'}</option>` + Object.keys(o).filter(k => PZ[tur(k)]).sort((a, b) => sr.indexOf(tur(a)) - sr.indexOf(tur(b))).map(k => `<optgroup label="${E(pzAd(k))}">${o[k].map((v, i) => v > 1 ? `<option value="${E(k)}|${i + 1}">${E(pzAd(k))}: ${E(scAd(k, i + 1))} (${od(v)})</option>` : '').join('')}</optgroup>`).join(''); }
  if (e.target.id === 'i-ed') S.pe = +e.target.value;
  if (e.target.id === 'yara') { S.yAra = e.target.value; $('#uyeler').innerHTML = uyeListe(); }
  if (e.target.name === 'e-tema' || e.target.id === 'e-renk') { S.edSec = 1; edOnizle(); }
});
const macYenile = () => { $('#maclar').innerHTML = macListe(); };
// Oran seçiminde yalnızca o maçın düğmeleri ve kupon düğmesi değişir; liste yeniden çizilmez.
function tazeleOran(id) {
  const x = KP.find(k => k.mac === id);
  document.querySelectorAll(`[data-a=sec][data-id="${id}"]`).forEach(b => b.setAttribute('aria-pressed', !!x && x.pazar === b.dataset.p && x.no === +b.dataset.n));
  document.querySelectorAll('.mac').forEach(a => { const t = a.querySelector(`.tum[href="#mac-${id}"]`); if (t) t.classList.toggle('var', !!x && !a.querySelector('.o[aria-pressed=true]')); });
  $('.dip .kp').outerHTML = kpDugme(yol()[0]);
}
let sonYol = location.hash;
addEventListener('scroll', () => { S.yer[sonYol] = scrollY; }, { passive: true });
addEventListener('hashchange', () => { sonYol = location.hash; if (sonYol !== '#video') { S.oyna = false; S.vid = null; } S.onceki = true; if (!D) return ciz(); if (yol()[0] === 'konu') S.yanit = null; const y = /^#(ana|bulten|kuponlarim|topluluk|analiz|yonetim)?$/.test(sonYol) ? S.yer[sonYol] || 0 : 0; ciz(); scrollTo(0, y); dene(async () => { await sayfaVeri(); if (!yaziyor()) ciz(1); canliTik(); }); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.kur = e; });
const otomatik = () => { if (D && !V.arsiv && !document.hidden && !H && !yaziyor()) V.ana().then(async d => { if (yaziyor() || !D) return; const eo = onceki(); D = d; farkBul(eo); S.sira.hafta = await V.siralama('hafta'); if (yon()) await yYukle(); if (!yaziyor()) ciz(); }).catch(() => {}); };
setInterval(otomatik, 45e3); document.addEventListener('visibilitychange', otomatik);


/* ── yazı değiştirme ──
   Yönetimde "eski yazı → yeni yazı" olarak saklanır ve ekrana basılırken uygulanır. Üyelerin yazdıklarına (.metin, data-ham) dokunmaz. */
const HAM = '.metin,[data-ham],textarea,script,style,option', harf = t => /[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(t);
function yaziUygula(kok) {
  const M = ST.metin; if (!Object.keys(M).length || !kok) return;
  const el = kok.nodeType === 3 ? kok.parentElement : kok; if (!el || el.closest(HAM)) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT); for (let n = kok.nodeType === 3 ? kok : w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.trim(), y = Object.hasOwn(M, t) && M[t]; if (y && y !== t && !n.parentElement.closest(HAM)) { n._o = t; n.nodeValue = n.nodeValue.replace(t, () => y); } }
  if (el.querySelectorAll) el.querySelectorAll('[placeholder]').forEach(x => { const y = Object.hasOwn(M, x.placeholder) && M[x.placeholder]; if (y) x.placeholder = y; });
}
new MutationObserver(l => l.forEach(r => r.addedNodes.forEach(yaziUygula))).observe(document.body, { childList: true, subtree: true });

/* ── anlık akış ──
   Ekrandaki sporlar iddaa.com'a saniyede bir sorulur. Sayfa yeniden çizilmeden yalnızca değişen oran, skor ve kupon satırı yenilenir. */
const CAN = new Map(), YON = new Map(), CBAG = new Map();
const yonYaz = (id, eski, yeni) => { for (const k in yeni) yeni[k].forEach((o, i) => { const e = eski && eski[k] && eski[k][i]; if (e && o && e !== o) YON.set(id + '|' + k + '|' + (i + 1), [o > e ? 1 : -1, Date.now()]); }); };
const yonS = (id, p, no) => { const y = YON.get(id + '|' + p + '|' + no); return y ? (y[0] > 0 ? ' yuk' : ' dus') + (Date.now() - y[1] < 1500 ? ' yeni' : '') : ''; };
const yonA = s => s.includes('yuk') ? '<span class="gizli"> yükseldi</span>' : s.includes('dus') ? '<span class="gizli"> düştü</span>' : '';
const cHuc = (m, c, p, no) => { const o = c.o[p] && c.o[p][no - 1], k = (c.k || {})[p] || !(o > 1), y = k ? '' : yonS(m.id, p, no), x = KP.find(z => z.mac === m.id), ek = canliAcik() && CANLIP.includes(tur(p)); return `<button class="o cno${y}${k ? ' klt' : ''}" ${ek ? `data-a="sec" data-cn data-id="${+m.id}" data-p="${E(p)}" data-n="${no}" aria-pressed="${!!x && x.pazar === p && x.no === no}"` : ''} ${k || !ek ? 'disabled' : ''}><small>${E(kisa(p, no))}</small><span>${k ? '–<span class="gizli">kapalı</span>' : od(o) + yonA(y)}</span></button>`; };
const CSIRA = ['MS', 'MK', 'AU', 'TS', 'HK', 'KG', 'SG', 'KM', 'IY', 'CY'];
const canliOr = m => { const c = CAN.get(m.id); if (!c || !c.o || m.durum !== 'canli') return ''; const ks = Object.keys(c.o).sort((a, b) => CSIRA.indexOf(tur(a)) - CSIRA.indexOf(tur(b))).slice(0, 2), l = ks.flatMap(k => c.o[k].map((_, i) => [k, i + 1])).slice(0, 5); return l.length ? `<div class="or" style="--n:${l.length}">${l.map(a => cHuc(m, c, a[0], a[1])).join('')}</div>` : ''; };
const istS = (ad, a) => { const t = a[0] + a[1]; return `<div class="ist2"><b>${+a[0]}</b><span>${ad}</span><b>${+a[1]}</b><i style="--p:${t ? Math.round(100 * a[0] / t) : 50}%" class="${t ? '' : 'bs'}"></i></div>`; };
function canliSayfa(m) {
  const c = CAN.get(m.id); if (m.durum !== 'canli') return ''; const ks = c && c.o ? Object.keys(c.o).sort((a, b) => CSIRA.indexOf(tur(a)) - CSIRA.indexOf(tur(b))) : [];
  return `<div data-m="${+m.id}" data-c="p">${m.ist ? `<section class="pn iss">${istS('Korner', m.ist.ko)}${istS('Sarı kart', m.ist.sk)}${istS('Kırmızı kart', m.ist.kk)}</section>` : ''}${ks.length ? `<section class="pn"><div class="bh"><h2>Canlı oranlar</h2><span class="k s"><i class="nokta"></i> anlık</span></div>${ks.map(k => `<div class="cpz"><h3>${E(pzAd(k))}</h3><div class="or" style="--n:${c.o[k].length}">${c.o[k].map((_, i) => cHuc(m, c, k, i + 1)).join('')}</div></div>`).join('')}<p class="k s cnt">${canliAcik() ? 'Orana dokun, maç canlı haliyle kuponuna eklensin. Sıradaki gol ve çeyrek sonucu yalnızca bilgi içindir.' : 'Canlı oranlar bilgi içindir.'}</p></section>` : '<div class="bos">Canlı oranlar bekleniyor.</div>'}</div>`;
}
function cBul(y, sp) {
  if (CBAG.has(y.i)) return macBul(CBAG.get(y.i)); let m = macBul(y.i); if (!m && y.ev) { const t = y.d * 1e3, e = sade(y.ev), d = sade(y.dep); m = D.maclar.find(x => x.spor === sp && Math.abs(new Date(x.baslama) - t) < 36e5 && (sade(x.ev) === e || sade(x.dep) === d)); }
  if (m) CBAG.set(y.i, m.id); return m;
}
function canliUygula(l, sp) {
  const deg = new Set(); let yeni = false;
  for (const y of l) { const m = cBul(y, sp); if (!m || m.durum === 'bitti' || m.durum === 'iptal') continue; const c = CAN.get(m.id) || {}; if (y.kapandi) { if (c.o) { c.k = Object.fromEntries(Object.keys(c.o).map(k => [k, 1])); deg.add(m.id); } continue; } if (m.durum === 'bekliyor') { m.durum = 'canli'; yeni = true; if (m.ev_gol == null) { m.ev_gol = 0; m.dep_gol = 0; } }
    if (y.o) { yonYaz(m.id, c.o, y.o); c.o = y.o; c.k = y.k || {}; } if (y.s) { c.s = y.s; Object.assign(m, y.s); for (const k of [...D.kuponlar, ...D.hazir, ...(D.yz || []), ...kulS()]) for (const s of k.secim) if (s.mac === m.id && s.m && s.m !== m && s.m.durum !== 'bitti') Object.assign(s.m, y.s, { durum: 'canli' }); }
    CAN.set(m.id, c); deg.add(m.id); }
  return [deg, yeni];
}
const BEK = new Set();
function canliBas(deg) {
  document.querySelectorAll('#kok [data-m][data-c]').forEach(e => { const id = +e.dataset.m; if (!deg.has(id)) return; const m = macBul(id), c = e.dataset.c; if (!m) return; if (e.matches(':active')) return void BEK.add(id);
    if (c === 's') e.innerHTML = skorY(m); else { const h = c === 'p' ? canliSayfa(m) : macH(m); if (h) e.outerHTML = h; } });
  document.querySelectorAll('#kok [data-b]').forEach(e => { const [i, p, n, d] = e.dataset.b.split('|'); if (!deg.has(+i)) return; const m = macBul(+i); if (m) e.innerHTML = bacS({ pazar: p, no: +n, durum: d }, m); });
  cubukVur(); golVur();
}
// Oran düğmesi yerinde yenilenir; parmak düğmenin üzerindeyken dokunma kaybolmaz.
function oranBas(deg) {
  document.querySelectorAll('button[data-a=sec]:not([data-cn])').forEach(b => { const id = +b.dataset.id; if (!deg.has(id)) return; const m = macBul(id), p = b.dataset.p, n = +b.dataset.n; if (!m) return; const o = oranAl(m, p, n), y = kapali(m) ? '' : yonS(id, p, n);
    b.className = 'o' + y; b.disabled = kapali(m) || !(o > 1) || SONUCSUZ.includes(m.spor); b.lastElementChild.innerHTML = od(o) + yonA(y); });
  document.querySelectorAll('.scp button[data-a=cipEkle]').forEach(b => { const id = +b.dataset.m; if (!deg.has(id)) return; const o = oranAl(macBul(id), b.dataset.p, +b.dataset.n), x = b.closest('.scp').querySelector('.odb'); if (o > 1 && x) x.textContent = od(o); });
}
// Sunucudan gelen liste geride olabilir; ekrandaki oran ve skor eskiye dönmesin.
const koruM = m => { const s = AK.son.get(m.id), c = CAN.get(m.id); if (m.durum === 'iptal' || m.durum === 'bitti') return; if (s) Object.assign(m, s); else if (c && c.s && (m.durum === 'canli' || kapali(m))) Object.assign(m, c.s, { durum: 'canli' }); else akisMac(m, true); };
function canliKoru() { D.maclar.forEach(koruM); for (const k of [...D.kuponlar, ...D.hazir, ...(D.yz || []), ...kulS()]) for (const x of k.secim) if (x.m) { const s = AK.son.get(x.mac), c = CAN.get(x.mac); if (x.m.durum === 'bitti' || x.m.durum === 'iptal') continue; if (s) Object.assign(x.m, s); else if (c && c.s) Object.assign(x.m, c.s, { durum: 'canli' }); } }

let cTik = 0, cHata = 0, cIs = false, sonZ = 0, gecZ = 0, kIs = false, cSon = 0;
const anlY = () => cHata > 1 ? 'Bağlantı koptu, yeniden deneniyor' : V.arsiv ? 'Kayıt gösteriliyor, canlı değil' : cSon ? 'Anlık, son kontrol ' + fmt(cSon, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Bağlanıyor';
const anlS = () => `<p class="anl ${cHata > 1 || V.arsiv ? 'kop' : ''}" id="anl"><i class="nokta"></i><span>${anlY()}</span></p>`;
const anlBas = () => { const e = $('#anl'); if (e) { e.classList.toggle('kop', cHata > 1 || !!V.arsiv); e.lastElementChild.textContent = anlY(); } };
// Ekranda hangi sporlar varsa onlar sorulur.
function akisSpor() {
  const s = new Set(), y = yol()[0], ek = id => { const m = macBul(+id); if (m && m.durum !== 'bitti' && m.durum !== 'iptal') s.add(m.spor); };
  if (y === 'bulten') s.add(S.spor); if (y === 'ana') s.add(1); if (y === 'canli') D.maclar.forEach(m => { if (m.durum === 'canli' || (m.durum === 'bekliyor' && kapali(m) && V.simdi() - new Date(m.baslama) < 144e5)) s.add(m.spor); });
  const g = new Set(); document.querySelectorAll('[data-m][data-c],button[data-a=sec],button[data-a=cipEkle],[data-b]').forEach(e => g.add(e.dataset.b ? e.dataset.b.split('|')[0] : e.dataset.m || e.dataset.id)); g.forEach(ek); KP.forEach(x => ek(x.mac)); if (y === 'oran') s.add(1);
  return [...s].filter(k => ST.spor.includes(k));
}
const cizilir = () => !yaziyor() && !H && !basili();
const basili = () => !!document.querySelector('#kok button:active,#kok a:active');
function akisBas(sp, r) {
  const deg = new Set(BEK), yapi = new Set(BEK), can = new Set(); BEK.clear(); let yeni = false; const [y, yid] = yol();
  r.forEach((x, i) => { if (!x) return; const s = sp[i];
    if (V.yeniMac) { const l = V.yeniMac(s); if (l.length) { D.maclar.push(...l); D.maclar.sort((a, b) => a.baslama < b.baslama ? -1 : a.baslama > b.baslama ? 1 : a.id - b.id); yeni = true; } }
    for (const m of x.ilk ? D.maclar.filter(m => m.spor === s) : [...x.deg].map(macBul)) { const f = m && akisMac(m); if (f) deg.add(m.id); if (f > 1) yapi.add(m.id); }
    const [c, z] = canliUygula(x.canli, s); c.forEach(k => can.add(k)); yeni ||= z; });
  // Saati gelen maç kapanır.
  const t = V.simdi(); if (gecZ && D.maclar.some(m => { const b = +new Date(m.baslama); return b > gecZ && b <= t; })) yeni = true; gecZ = t;
  if ((yeni || deg.size) && kpDenetle()) { if (y === 'kupon' && document.activeElement?.id !== 'b-bedel') yeni = true; else if (y === 'kupon' && $('#b-oran')) { $('#b-oran').textContent = '× ' + od(toplam(KP)); $('#b-yat').textContent = sayi(S.bedel); $('#b-kaz').textContent = sayi(Math.round(S.bedel * toplam(KP))); } const k = $('.dip .kp'); if (k) k.outerHTML = kpDugme(y); }
  if (cizilir() && ((yeni && ['ana', 'bulten', 'canli', 'mac', 'kupon', 'kuponlarim', 'oran'].includes(y)) || (y === 'mac' && yapi.has(yid)))) ciz();
  else { if (yeni && y === 'bulten' && $('#maclar')) $('#maclar').innerHTML = macListe(); if (yapi.size) canliBas(yapi); if (deg.size) oranBas(deg); if (can.size) canliBas(can); }
}
// Biten maçlar: başlamış ama sonuçlanmamış maçı olan sporlar 10 saniyede bir sorulur.
async function sonTur() {
  const g = {}, t = V.simdi(), gun = {}; for (const m of D.maclar) if (m.durum === 'canli' || (m.durum === 'bekliyor' && kapali(m) && t - new Date(m.baslama) < 432e5)) (g[m.spor] ||= new Set()).add(gunK(m.baslama));
  const l = (await Promise.all(Object.entries(g).flatMap(([s, d]) => KARTAD[s] || s === '137' || s === '153' ? [...d].map(x => akisSon(+s, x).catch(() => [])) : []))).flat(); if (!D) return; let n = 0; const can = new Set();
  for (const x of l) { const m = macBul(x.i); if (!m || m.durum === 'bitti' || m.durum === 'iptal' || (x.durum === 'canli' && (CAN.get(m.id) || {}).s)) continue; if (m.durum !== x.durum) n++; Object.assign(m, x.s, { durum: x.durum }); can.add(m.id); }
  if (can.size) { canliKoru(); if (n && cizilir()) ciz(); else canliBas(can); } if (n && V.demo) otomatik();
}
async function kartTur() {
  const l = [...new Set([...document.querySelectorAll('#kok [data-m],#kok [data-b]')].map(e => +(e.dataset.b ? e.dataset.b.split('|')[0] : e.dataset.m)))].map(macBul).filter(m => m && !m.ev_logo && !m.kd && KARTAD[m.spor]).slice(0, 24); if (!l.length) return;
  kIs = true; try { await Promise.all(l.map(async m => { m.kd = 1; V.kartYaz(m.id, await kartOku(m).then(k => Object.assign(m, k) && k).catch(() => ({}))); })); if (!D) return; genelBul(D.maclar); if (cizilir()) ciz(); else canliBas(new Set(l.map(m => m.id))); } finally { kIs = false; }
}
async function canliTik() {
  clearTimeout(cTik); if (cIs) return; cIs = true; const t0 = Date.now(); let ara = 1e3;
  try {
    if (D && D.ben.durum !== 'engelli' && !document.hidden) {
      if (V.arsiv) { ara = 3e3; const sp = akisSpor().filter(s => CPZ[s]), r = await Promise.all(sp.map(s => V.canli(s).then(l => canliUygula(l, s)))), deg = new Set(r.flatMap(x => [...x[0]])); if (deg.size && D) canliBas(deg); }
      else {
        const sp = akisSpor(), cv = new Set(D.maclar.filter(m => m.durum === 'canli').map(m => m.spor)), r = await Promise.allSettled(sp.map(s => akisCek(s, cv.has(s)))); if (D) akisBas(sp, r.map(x => x.value));
        if (r.length && r.every(x => x.status === 'rejected')) throw r[0].reason; cSon = Date.now(); if (D && t0 - sonZ > 1e4) { sonZ = t0; sonTur().catch(() => {}); } if (D && V.kartYaz && !kIs) kartTur().catch(() => {});
      }
    }
    cHata = 0;
  } catch { cHata = Math.min(cHata + 1, 5); ara = 1e3 * 2 ** cHata; }
  cIs = false; anlBas(); cTik = setTimeout(canliTik, Math.max(150, ara - (Date.now() - t0)));
}

/* ── videolar ── Uygulamadan çıkmadan izlenir; bağlantı açılmadan YouTube'dan hiçbir şey yüklenmez. */
const kapakV = id => V.arsiv ? `<img class="yer" src="${logoS()}" alt="">` : `<img src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg" alt="" loading="lazy">`;
const cerceve = id => `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
SY.video = () => {
  const l = D.videolar, v = l.find(x => x.id === S.vid) || (S.vid ? { id: S.vid, baslik: '' } : l[0]); if (!v) return bas(sAd('video'), 'ana') + '<div class="bos"><b>Henüz video yok</b>Kanala video yüklendikçe burada görünür.</div>';
  return bas(sAd('video'), 'ana') + `<section class="izl"><div class="ekr" id="ekr">${S.oyna ? (V.arsiv ? "<p>Önizleme YouTube'a bağlanamıyor. Kurulu uygulamada video burada oynar.</p>" : cerceve(v.id)) : `<button data-a="izle" data-id="${E(v.id)}" aria-label="Oynat">${kapakV(v.id)}<i>${ik('oynat', 1)}</i></button>`}</div><div class="izb">${v.baslik ? `<h2>${E(v.baslik)}</h2>` : ''}<p class="k s">${v.zaman ? once(v.zaman) : ''}</p><div class="dgs">${dis('https://www.youtube.com/watch?v=' + encodeURIComponent(v.id), "YouTube'da aç", 'btn ikinci kucuk')}${BAYI.youtube ? dis(E(BAYI.youtube) + '?sub_confirmation=1', 'Abone ol', 'btn kucuk') : ''}</div></div></section><section class="pn">${l.filter(x => x.id !== v.id).map(x => `<button class="vst" data-a="izle" data-id="${E(x.id)}"><span class="kare">${kapakV(x.id)}</span><span class="ara"><b>${E(x.baslik)}</b><small>${once(x.zaman)}</small></span></button>`).join('')}</section>`;
};
Object.assign(A, { izle(b) { S.vid = b.dataset.id; S.oyna = true; if (H) { H.nok = null; hikKapat(); } if (yol()[0] === 'video') { ciz(); scrollTo(0, 0); } else location.hash = 'video'; } });
canliTik(); document.addEventListener('visibilitychange', () => { if (!document.hidden) canliTik(); });
