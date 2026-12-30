// Yönetim panelinden değiştirilebilen her şeyin varsayılanı. Değişiklikler veritabanındaki "site" ayarında durur, yalnızca farklar saklanır.
const SITE0 = {
  ad: 'WinoraTV', logo: '', renk: '#14110b', vurgu: '#f7bf22', zemin: '#eceae5', kose: 10, yazi: 'Archivo', tema: 'acik',
  bayi: { no: '305675', uyeOl: 'https://www.iddaa.com/uye-ol/305675', tel: '0850 242 37 33', posta: 'winoragroup33@gmail.com', site: 'https://winoratw.com/', unvan: 'Winora Group Yazılım ve Danışmanlık Ltd. Şti.', yer: 'Yenişehir / Mersin' },
  sosyal: { youtube: 'https://www.youtube.com/@Winoratvv', instagram: 'https://www.instagram.com/winoratv', telegram: 'https://t.me/winoratw' },
  bolum: [['spor', 1], ['hikaye', 1], ['vitrin', 1], ['ligler', 1], ['one', 1], ['topluluk', 1], ['yz', 1], ['kupon', 1], ['analiz', 1], ['siralama', 1], ['hazir', 1], ['video', 1], ['forum', 1], ['duyuru', 1], ['sosyal', 1]],
  bolumAd: {}, menu: ['ana', 'bulten', 'kuponlarim', 'topluluk'], menuAd: {},
  serit: ['canli', 'analiz', 'oran', 'video', 'populer', 'hazir', 'siralama', 'bayi'],
  spor: [1, 2, 137, 153, 23, 5, 16, 4, 6, 117],
  oyun: ['ana', 'hms', 'cs', 'kg', 'tg', 'iy', 'au'], ligGizli: [], ligOne: [], logolar: {},
  kupon: { enAzPuan: 100, enAzMac: 1, enCokMac: 15, canli: 1 },
  kategori: { mac: 'Maç yorumu', genel: 'Genel', soru: 'Soru' },
  metin: {}, kural: '', kvkk: '', sorumlu: '18 yaşından küçükler iddaa oynayamaz. Bütçeni aşma, kaybını kovalamak için oynama.'
};
const YAZILAR = ['Archivo', 'Barlow', 'Roboto Flex', 'Inter Tight', 'Saira'];
let SR = {}, ST = structuredClone(SITE0);
const nesne = x => x && typeof x === 'object' && !Array.isArray(x);
const BIRLES = new Set(['bayi', 'sosyal', 'kupon']);
// Bozuk ya da eksik ayar uygulamayı düşürmesin diye her alan türüyle denetlenir.
function siteKur(json) {
  try { SR = JSON.parse(json || '{}'); if (!nesne(SR)) SR = {}; } catch { SR = {}; }
  ST = structuredClone(SITE0);
  for (const k in SITE0) { const v = SR[k]; if (v == null || Array.isArray(v) !== Array.isArray(SITE0[k]) || typeof v !== typeof SITE0[k]) continue; ST[k] = BIRLES.has(k) ? { ...SITE0[k], ...v } : v; }
  ST.renk = renkT(ST.renk, SITE0.renk); ST.vurgu = renkT(ST.vurgu, SITE0.vurgu); ST.zemin = renkT(ST.zemin, SITE0.zemin); ST.kose = Math.max(0, Math.min(24, +ST.kose || 0)); if (!YAZILAR.includes(ST.yazi)) ST.yazi = 'Archivo';
  const web = (o, y) => { for (const k in y) if (/^https:/.test(y[k]) && !/^https:\/\/[^\s<>"']+$/.test(o[k] || '')) o[k] = ''; }; web(ST.bayi, SITE0.bayi); web(ST.sosyal, SITE0.sosyal);
  if (!Array.isArray(SR.bolum) || !SR.bolum.some(b => b[0] === 'spor')) ST.bolum = [['spor', 1], ...ST.bolum.filter(b => b[0] !== 'spor')]; ST.spor = ST.spor.map(Number).filter(x => SITE0.spor.includes(x)); if (!ST.spor.length) ST.spor = [1];
  ST.bolum = [...ST.bolum.filter(b => SITE0.bolum.some(x => x[0] === b[0])), ...SITE0.bolum.filter(x => !ST.bolum.some(b => b[0] === x[0]))];
  Object.assign(BAYI, ST.bayi, ST.sosyal);
  const s = document.documentElement.style, k = koyult(ST.renk);
  s.setProperty('--ana', k); s.setProperty('--sari', ST.vurgu); s.setProperty('--sariink', parlak(ST.vurgu) > .3 ? '#1b1400' : '#ffffff'); s.setProperty('--zeminA', ST.zemin); s.setProperty('--k', ST.kose + 'px'); s.setProperty('--yazi', `"${ST.yazi}"`);
  document.getElementById('yz')?.remove(); if (ST.yazi !== 'Archivo') { const l = document.createElement('link'); l.id = 'yz'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + ST.yazi.replace(/ /g, '+') + ':wght@400;500;600;700;800&display=swap'; document.head.append(l); }
  document.title = ST.ad; document.querySelector('meta[name=theme-color]').content = k;
  if (!depo.al('w-tema4')) document.documentElement.dataset.tema = ['acik', 'koyu', 'oto'].includes(ST.tema) ? ST.tema : 'acik';
}
const BAYI = {};
const logoS = () => E(guvenli(ST.logo) || 'logo.webp');
