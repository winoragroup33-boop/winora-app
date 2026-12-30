// Önizleme verisi. Maçlar, oranlar, armalar ve formlar iddaa.com'un 29 Aralık 2026, 21.30 bülteninden (ornek-bulten.json); üyeler, tahminler ve forum örnektir.
window.ORNEK_VERI = () => {
  const KAYIT = 1798569030e3, S = 60e3; let canliMi = false; const simdi = () => canliMi ? Date.now() : KAYIT, iso = f => new Date(simdi() - f * S).toISOString();
  let maclar = [], GR = {}, AKIS = [], tik = {};
  const macKur = l => l.map(a => ({ id: a[0], lig: a[1], ulke: a[2], baslama: new Date(a[3] * 1e3).toISOString(), ev: a[4], dep: a[5], populer: a[6], oranlar: a[7], durum: a[8], ev_gol: a[9] ? a[9][0] : null, dep_gol: a[9] ? a[9][1] : null, iy_ev: a[10] ? a[10][0] : null, iy_dep: a[10] ? a[10][1] : null, dakika: a[11],
    ...Object.fromEntries(['ev_logo', 'dep_logo', 'lig_logo'].map((k, i) => [k, GR[a[12 + i]] || null])), ev_form: a[15], dep_form: a[16], spor: a[17] || 1, toplam: a[18] ?? null, donem: a[19] ?? null, gizli: false, one: false }));
  const mac = id => maclar.find(m => m.id === id);
  const uyeler = [['u1', 'Kerem Aydın', '5320000001', 'ofsaytbekcisi', 'onayli', 1], ['u2', 'Levent Koç', '5320000002', 'dorduncuhakem', 'onayli', 1], ['u3', 'Seda Yıldız', '5320000003', 'kornerbayragi', 'onayli', 1],
    ['u4', 'Umut Arslan', '5320000004', 'altikapan', 'onayli', 0], ['u5', 'Hakan Şen', '5320000005', 'uzatmadakikasi', 'bekliyor', 1], ['u6', 'Elif Demir', '5320000006', 'golsesi', 'bekliyor', 1], ['u7', 'Ozan Kaya', '5320000007', 'tribun33', 'bekliyor', 0]]
    .map((a, i) => ({ id: a[0], ad: a[1], telefon: a[2], rumuz: a[3], durum: a[4], listede: !!a[5], rol: 'uye', susturuldu: false, kayit: iso(i * 700 + 30), takim: '' }));
  let D; let ben = uyeler[0], nid = 100, yon = false;
  const kur = () => D = { ayar: { one_cikan: '[3414478,3414427,3414425,3414426,3414400]', site: '{}', gunun_maci: '3414426', haftalik_puan: '1000', liste_tarih: iso(1500) },
    kuponlar: [
      { id: 10412, uye: 'u1', bedel: 200, durum: 'bekliyor', kazanc: 0, zaman: iso(110), secim: [[3414478, 'MK', 1, 1.38, 'bekliyor'], [3414426, 'KG', 1, 1.43, 'bekliyor'], [3414425, 'AU:2.5', 2, 1.41, 'bekliyor']] },
      { id: 10398, uye: 'u1', bedel: 100, durum: 'kazandi', kazanc: 389, zaman: iso(420), secim: [[3414337, 'MS', 1, 1.85, 'tuttu'], [3414326, 'MS', 3, 2.1, 'tuttu']] },
      { id: 10377, uye: 'u1', bedel: 150, durum: 'kaybetti', kazanc: 0, zaman: iso(660), secim: [[3414317, 'MS', 1, 2.05, 'yatti'], [3414325, 'KG', 1, 1.95, 'tuttu']] }],
    hazir: [
      { id: 10405, uye: 'u1', hazir: true, baslik: 'Premier Lig gecesi', bedel: 0, durum: 'bekliyor', kazanc: 0, zaman: iso(200), secim: [[3414426, 'KG', 1, 1.43, 'bekliyor'], [3414425, 'AU:2.5', 2, 1.41, 'bekliyor'], [3414427, 'CS', 3, 1.09, 'bekliyor']] },
      { id: 10406, uye: 'u1', hazir: true, baslik: 'Yarının favorileri', bedel: 0, durum: 'bekliyor', kazanc: 0, zaman: iso(190), secim: [[3416411, 'MS', 1, 1.42, 'bekliyor'], [3416409, 'MS', 3, 1.34, 'bekliyor'], [3416410, 'MS', 3, 1.47, 'bekliyor'], [3416312, 'MS', 1, 1.54, 'bekliyor']] }],
    populer: [[3414426, 'KG', 1, 41], [3414425, 'MS', 3, 37], [3409915, 'MS', 1, 33], [3414406, 'AU:2.5', 2, 28], [3416409, 'MS', 3, 24], [3414427, 'MS', 3, 19], [3416408, 'AU:2.5', 2, 17], [3414409, 'MS', 3, 12]].map(a => ({ mac: a[0], pazar: a[1], no: a[2], kisi: a[3] })),
    editorler: [
      { id: 1, ad: 'DHAKA', unvan: 'Maç analizi', bio: 'İki Adam Futbol Saati. Gol beklentisi ve korner tarafına bakar.', renk: '#14532d', tema: 'tahta', sira: 1, tutan: 14, toplam: 22, takipci: 86, takipte: true },
      { id: 2, ad: 'ATG', unvan: 'Maç analizi', bio: 'İki Adam Futbol Saati. Favorinin oranı ne zaman doğru, onu arar.', renk: '#c8102e', tema: 'yayin', sira: 2, tutan: 17, toplam: 25, takipci: 94, takipte: false },
      { id: 3, ad: 'Sado', unvan: 'Futbol analisti', bio: 'Futbolu çözdü, hayatı çözemedi.', renk: '#7a1f2b', tema: 'gazete', sira: 3, tutan: 9, toplam: 17, takipci: 112, takipte: false }],
    icerik: [
      [1, 'hikaye', null, 'Bu gece Premier Lig var. İlk düdük 22.30, kuponu erkenden hazırlayın.', null, null, null, null, 35],
      [1, 'analiz', 'Tottenham - Brighton: gol iki kalede de aranır', 'Karşılıklı gol var 1.44. Deplasman oranı 2.11 ile ev sahibinin altında açılmış, yani maç ortada görülüyor. Taraf seçmek yerine iki takımın da gol bulmasını tercih ediyorum.', 3414426, 'KG', 1, 'bekliyor', 48],
      [2, 'hikaye', null, 'Son program yayında: 3 günlük bülten analizi.', null, null, null, null, 70, 'Bem7_7ID0PU'],
      [2, 'analiz', 'Everton - Manchester City: üst tarafındayım', 'City 1.41, tek başına kupona değer katmıyor. 2.5 üst 1.41 ile neredeyse aynı oran, üstelik kimin attığına bakmıyor.', 3414425, 'AU:2.5', 2, 'bekliyor', 82],
      [3, 'hikaye', null, 'Kombinenin son maçını eklemeden önce bir kahve iç. Ben içmedim, sonucu biliyorsunuz.', null, null, null, null, 15],
      [3, 'analiz', 'Benfica - Sporting: derbide ev sahibi', 'Ev sahibi 1.53, beraberlik 3.63. Handikaplı 2.42 cazip duruyor ama derbide fark aramak istemem. Düz ev sahibi.', 3409915, 'MS', 1, 'bekliyor', 95],
      [2, 'analiz', 'Sharjah - Al-Nasr Dubai', 'Ev sahibi tarafında kaldım.', 3414337, 'MS', 1, 'tuttu', 620, null, 1.85],
      [1, 'analiz', 'Melbourne Victory - Wellington', 'İki takım da gol bulur diye düşündüm.', 3414317, 'KG', 1, 'tuttu', 900, null, 1.62],
      [3, 'analiz', 'Kheybar - Esteghlal', 'Deplasman favoriydi, ben de favoriye inandım.', 3414325, 'MS', 3, 'yatti', 700, null, 1.9]
    ].map((a, i) => { const m = a[4] ? mac(a[4]) : null; return { id: i + 1, editor: a[0], tur: a[1], baslik: a[2], metin: a[3], mac: a[4], m, pazar: a[5], no: a[6], durum: a[7], oran: a[10] || (m ? m.oranlar[a[5]][a[6] - 1] : null), zaman: iso(a[8]), video: a[9] || null, gorsel_var: false, begeni_sayi: [6, 21, 9, 18, 31, 14, 12, 8, 5][i] }; }),
    ibegeni: [2],
    vitrin: [],
    duyurular: [{ id: 1, baslik: 'Günün Maçı: Tottenham - Brighton', metin: 'Bu akşamın öne çıkan maçı saat 22.30’da. Bütün seçenekleri bültende bulabilirsiniz.', zaman: iso(95) }, { id: 2, baslik: 'Kupon Ligi başladı', metin: 'Her hafta 1.000 Wino Puan ile başlıyorsunuz. Kuponunuz tutarsa kasanız büyür, sıralama pazartesi sıfırlanır.', zaman: iso(2900) }],
    videolar: [['Bem7_7ID0PU', '26-27-28 Aralık · 3 Günlük Bülten Analizi | İki Adam Futbol Saati', 5000], ['nmZlaAjSuTM', 'Braga: Gol atmadığı maç yok, hücumdaki form sürecek mi?', 460], ['wxt2VZK2IzM', 'Porto - Nacional: İki yarıda da ev sahibi üstünlüğü gelir mi?', 462], ['OM8iICrNJlA', 'Crystal Palace - Arsenal: Arsenal 3 puanı bırakır mı?', 465]].map(a => ({ id: a[0], baslik: a[1], zaman: iso(a[2]) })),
    destek: [{ id: 1, uye: 'u1', mesaj: 'Telefon numaram değişti, bayi kaydımı nasıl güncellerim?', yanit: 'Yeni numaranı buraya yaz, listemizde güncelleyelim.', zaman: iso(1300), p: { rumuz: 'ofsaytbekcisi' } }, { id: 2, uye: 'u3', mesaj: 'V.I.P gruba başvurum ne durumda?', yanit: null, zaman: iso(140), p: { rumuz: 'kornerbayragi' } }],
    konular: [['u2', 'mac', 'Tottenham - Brighton için ne düşünüyorsunuz?', 'Deplasman oranı 2.09, bana biraz yüksek geldi. KG Var 1.44 daha mantıklı duruyor. Siz ne oynarsınız?', true, 3, 9, 25], ['u3', 'mac', 'Championship gecesi: hangi maçlar gollü geçer?', 'Bu akşam 12 maç var. Middlesbrough - Bolton üst 1.33 açılmış. Alternatif arıyorum.', false, 2, 5, 70], ['u4', 'soru', 'Kuponumu sonradan değiştirebilir miyim?', 'Kuponu onayladıktan sonra maç eklemek mümkün mü?', false, 1, 2, 240]]
      .map((a, i) => ({ id: i + 1, uye: a[0], kategori: a[1], baslik: a[2], metin: a[3], sabit: a[4], kilitli: false, yanit_sayi: a[5], begeni_sayi: a[6], zaman: iso(a[7] + 60), son: iso(a[7]) })),
    yanitlar: [[1, 'u3', 'Ben de KG Var tarafındayım.', 60], [1, 'u4', 'Beraberlik 3.10. Risk seven denesin.', 40], [1, 'u1', 'KG Var ile Everton üstü birleştirdim, bakalım.', 25], [2, 'u2', 'Norwich - Charlton üst 1.48 de iyi.', 90], [2, 'u1', 'Swansea - QPR karşılıklı gol bekliyorum.', 70], [3, 'u2', 'Hayır, onaylanan kupon değişmiyor. Yeni bir kupon yapabilirsin.', 240]].map(a => ({ id: nid++, konu: a[0], uye: a[1], metin: a[2], zaman: iso(a[3]) })),
    begeni: [1], sikayet: [] };
  const LIG = { hafta: [['u2', 640, 4, 7], ['u3', 318, 3, 6], ['u1', 139, 1, 2], ['u4', -90, 1, 5]], ay: [['u3', 2140, 14, 31], ['u2', 1875, 12, 34], ['u4', 410, 9, 27], ['u1', 265, 7, 22]] };
  const kul = x => JSON.parse(JSON.stringify(x)), uy = id => uyeler.find(u => u.id === id), H = m => { throw new Error(m); };
  const p = x => ({ ...x, p: { rumuz: (uy(x.uye) || { rumuz: 'silinen üye' }).rumuz } });
  const kg = k => { const secim = k.secim.map(a => ({ mac: a[0], pazar: a[1], no: a[2], oran: a[3], durum: a[4], m: mac(a[0]) })); return { hazir: false, ...k, oran: Math.min(Infinity, Math.round(secim.reduce((t, x) => t * x.oran, 1) * 100) / 100), secim }; };
  const kasa = () => +D.ayar.haftalik_puan + D.kuponlar.filter(k => k.uye === ben.id).reduce((t, k) => t - k.bedel + k.kazanc, 0);
  // Biten maçlara göre deneme kuponlarını sonuçlandırır.
  const oturt = () => { for (const k of [...D.kuponlar, ...D.hazir]) { if (k.durum !== 'bekliyor') continue; for (const a of k.secim) { const m = mac(a[0]); if (a[4] !== 'bekliyor' || !m) continue; if (m.durum === 'iptal') a[4] = 'iptal'; else if (m.durum === 'bitti') { const r = sonuc(a[1], a[2], m); a[4] = r == null ? 'iptal' : r ? 'tuttu' : 'yatti'; } }
    if (k.secim.some(a => a[4] === 'yatti')) k.durum = 'kaybetti'; else if (k.secim.every(a => a[4] !== 'bekliyor')) { if (k.secim.every(a => a[4] === 'iptal')) { k.durum = 'iptal'; k.kazanc = k.bedel; } else { k.durum = 'kazandi'; k.kazanc = Math.round(k.bedel * k.secim.reduce((t, a) => t * (a[4] === 'tuttu' ? a[3] : 1), 1)); } } } };
  // iddaa.com'a ulaşılabiliyorsa örnek kupon, analiz ve konular bugünün gerçek maçlarından kurulur.
  async function canliKur(b) {
    await Promise.all([akisLig(), akisCek(1, true)]); canliMi = true; const eski = new Set([3414337, 3414326, 3414317, 3414325]); maclar = macKur(b); kur(); const gec = maclar.filter(m => eski.has(m.id)); maclar = akisSatir(1, []);
    const gun = [gunK(Date.now() - 864e5), gunK(Date.now())]; for (const g of gun) for (const x of await akisSon(1, g).catch(() => [])) { let m = mac(x.i); if (!m) maclar.push(m = satir(x.i, 1, x.ci, x.d, x.ev, x.dep, 0, {})); Object.assign(m, x.s, { durum: x.durum }); }
    maclar.push(...gec.filter(m => !mac(m.id)));
    const P = maclar.filter(m => acikO(m) && m.oranlar.KG && m.oranlar['AU:2.5']).sort((x, y) => pop(y) - pop(x)), F = [...P].sort((x, y) => Math.min(x.oranlar.MS[0], x.oranlar.MS[2]) - Math.min(y.oranlar.MS[0], y.oranlar.MS[2])); if (P.length < 6) throw new Error('Bülten boş');
    const s = (m, p, n) => [m.id, p, n, m.oranlar[p][n - 1], 'bekliyor'], fv = m => m.oranlar.MS[0] <= m.oranlar.MS[2] ? 1 : 3, ad = m => m.ev + ' - ' + m.dep, o = (m, p, n) => od(m.oranlar[p][n - 1]), yer = m => gunAd(gunK(m.baslama)) + ' ' + saat(m.baslama), [a, c, d, e] = P;
    D.kuponlar[0].secim = [s(a, 'KG', 1), s(c, 'AU:2.5', 2), s(d, 'MS', fv(d))]; D.hazir[0].secim = [s(a, 'AU:2.5', 2), s(c, 'KG', 1), s(e, 'MS', fv(e))]; D.hazir[0].baslik = 'Günün kuponu'; D.hazir[1].baslik = 'Favoriler kuponu'; D.hazir[1].secim = F.filter(m => m.oranlar.MS[fv(m) - 1] >= 1.2).slice(0, 4).map(m => s(m, 'MS', fv(m)));
    D.populer = P.slice(0, 8).map((m, i) => ({ mac: m.id, pazar: ['KG', 'MS', 'AU:2.5'][i % 3], no: [1, fv(m), 2][i % 3], kisi: [41, 37, 33, 28, 24, 19, 17, 12][i] })); D.ayar.gunun_maci = String(a.id);
    D.ayar.one_cikan = JSON.stringify(await akJ('https://contentv2.iddaa.com/slider/getbanner?spotType=WEB_SLIDER').then(x => x.sliderBannerList.map(z => z.ep && z.ep.e && z.ep.e.i).filter(Boolean)).catch(() => P.slice(0, 5).map(m => m.id)));
    const yz = (i, baslik, metin, m, p, n) => Object.assign(D.icerik[i], { baslik, metin, mac: m.id, m, pazar: p, no: n, oran: m.oranlar[p][n - 1] });
    yz(1, ad(a) + ': gol iki kalede de aranır', `Karşılıklı gol var ${o(a, 'KG', 1)}. Taraf seçmek yerine iki takımın da gol bulmasını tercih ediyorum.`, a, 'KG', 1); yz(3, ad(c) + ': üst tarafındayım', `2.5 üst ${o(c, 'AU:2.5', 2)}. Kimin attığına bakmıyor, bu maçta bana daha yakın duruyor.`, c, 'AU:2.5', 2); yz(5, ad(d) + ': favoride kalıyorum', `Maç sonucu ${o(d, 'MS', fv(d))}. Handikaba girmeden düz favori.`, d, 'MS', fv(d));
    D.icerik[0].metin = 'Bugünün öne çıkan maçı ' + ad(a) + '. Kuponu erkenden hazırlayın.'; Object.assign(D.duyurular[0], { baslik: 'Günün Maçı: ' + ad(a), metin: `Maç ${yer(a)}. Bütün seçenekleri bültende bulabilirsiniz.` });
    Object.assign(D.konular[0], { baslik: ad(a) + ' için ne düşünüyorsunuz?', metin: `KG Var ${o(a, 'KG', 1)} bana mantıklı duruyor. Siz ne oynarsınız?` }); Object.assign(D.konular[1], { baslik: 'Bugün hangi maçlar gollü geçer?', metin: `${ad(c)} üst ${o(c, 'AU:2.5', 2)} açılmış. Alternatif arıyorum.` });
    [[1, `Beraberlik ${o(a, 'MS', 2)}. Risk seven denesin.`], [2, 'KG Var ile bir üst birleştirdim, bakalım.'], [3, ad(d) + ' da olabilir.'], [4, ad(e) + ' karşılıklı gol bekliyorum.']].forEach(([i, t]) => D.yanitlar[i].metin = t);
    // Öteki sporlar arkadan yüklenir; ilk ekran beklemez.
    Promise.allSettled(ST.spor.filter(k => k !== 1).map(k => akisCek(k, true).then(() => maclar.push(...akisSatir(k, maclar))))).then(() => otomatik());
  }
  return {
    demo: true, arsiv: true, simdi,
    rol(r) { yon = r === 'yonetici'; ben = uyeler[0]; ben.rol = yon ? 'yonetici' : 'uye'; ben.durum = 'onayli'; },
    async basla() {
      const dosya = async x => (await fetch(`ornek-${x}.json`)).json(), b = await dosya('bulten');
      try { await canliKur(b); this.arsiv = false; }
      catch (e) { console.warn("Canlı bülten açılamadı:", e.message); canliMi = false; AK.sp = {}; const [g, k] = await Promise.all(['gorsel', 'canli'].map(dosya)); GR = g; AKIS = k; maclar = macKur(b); kur(); }
      this.site = D.ayar.site; return true;
    },
    // Sunucusuz çalışırken akıştaki yeni maçlar listeye buradan eklenir.
    yeniMac(sp) { if (!canliMi) return []; const l = akisSatir(sp, maclar); maclar.push(...l); return kul(l); },
    kartYaz(id, k) { const m = mac(id); if (m) Object.assign(m, k, { kd: 1 }); },
    async giris() { this.rol('uye'); },
    async kayit(k) { const u = { id: 'y' + nid++, ...k, durum: 'bekliyor', listede: false, rol: 'uye', susturuldu: false, kayit: iso(0), takim: '' }; delete u.sifre;
      if (uyeler.some(x => x.rumuz === k.rumuz)) H('Bu rumuz alınmış, başka bir tane seç.'); uyeler.unshift(u); ben = u; },
    async cikis() { }, async sifre() { },
    async ana() { if (canliMi) { maclar.forEach(koruM); oturt(); } return kul({ ben, ayar: D.ayar, maclar, vitrin: D.vitrin, kuponlar: D.kuponlar.filter(k => k.uye === ben.id).map(kg), editorler: D.editorler.map(e => ({ ...e, benim: yon })), icerik: D.icerik, ibegeni: D.ibegeni, hazir: D.hazir.map(kg), kasa: kasa(), populer: D.populer, duyurular: D.duyurular, videolar: D.videolar, destek: D.destek.filter(d => d.uye === ben.id), begeni: ben.id === 'u1' ? D.begeni : [] }); },
    async siralama(d) { let s = 0; return (LIG[d] || LIG.ay).filter(a => uy(a[0]) && uy(a[0]).durum === 'onayli').map(a => ({ sira: ++s, id: a[0], rumuz: uy(a[0]).rumuz, takim: '', net: a[1], tutan: a[2], toplam: a[3] })); },
    async kuponYap(l, bedel, hazir, baslik) {
      if (!l.length) H('Kupon boş.'); if (l.length > 15) H('Kuponda 1 ile 15 arasında maç olmalı.');
      if (!hazir) { if (!(bedel >= 10)) H('En az 10 Wino Puan yatırabilirsin.'); if (bedel > kasa()) H('Kasanda bu kadar Wino Puan yok.'); }
      const k = { id: 10412 + nid++, uye: ben.id, bedel: hazir ? 0 : bedel, durum: 'bekliyor', kazanc: 0, hazir: !!hazir, baslik, zaman: iso(0), secim: l.map(x => [x.mac, x.pazar, x.no, x.oran, 'bekliyor']) };
      (hazir ? D.hazir : D.kuponlar).unshift(k); return k.id;
    },
    async kuponSil(id) { D.hazir = D.hazir.filter(k => k.id !== id); },
    async gorsel(id) { return D.icerik.find(x => x.id === id).gorsel; },
    async takip(id, ac) { const e = D.editorler.find(x => x.id === id); e.takipte = ac; e.takipci += ac ? 1 : -1; },
    async icerikBegen(id, ac) { D.ibegeni = ac ? [...D.ibegeni, id] : D.ibegeni.filter(x => x !== id); D.icerik.find(x => x.id === id).begeni_sayi += ac ? 1 : -1; },
    async icerikEkle(p) { const m = p.mac ? mac(p.mac) : null; D.icerik.unshift({ id: nid++, editor: p.editor, tur: p.tur, baslik: p.baslik || null, metin: p.metin || '', video: p.video || null, gorsel: p.gorsel, gorsel_var: !!p.gorsel, mac: p.mac || null, m, pazar: p.pazar, no: p.no, oran: m ? m.oranlar[p.pazar][p.no - 1] : null, durum: m ? 'bekliyor' : null, begeni_sayi: 0, zaman: iso(0) }); },
    async icerikSil(id) { D.icerik = D.icerik.filter(x => x.id !== id); },
    async editorKaydet(id, p) { if (id) Object.assign(D.editorler.find(e => e.id === id), p); else { const az = (l, k) => [...l].sort((a, b) => D.editorler.filter(e => e[k] === a).length - D.editorler.filter(e => e[k] === b).length)[0]; D.editorler.push({ id: nid++, sira: 9, tutan: 0, toplam: 0, takipci: 0, takipte: false, tema: az(['tahta', 'yayin', 'gazete', 'skor', 'kart', 'sohbet'], 'tema'), renk: az(['#0b5cab', '#b45309', '#6d28d9', '#0f766e', '#be185d', '#374151'], 'renk'), ...p }); } },
    async editorBagla(id, t) { if (t && !uyeler.some(u => u.telefon === t)) H('Bu numarayla kayıtlı üye yok.'); },
    async editorSil(id) { D.editorler = D.editorler.filter(e => e.id !== id); D.icerik = D.icerik.filter(x => x.editor !== id); },
    async konular() { return kul(D.konular.map(p).sort((a, b) => b.sabit - a.sabit || (a.son < b.son ? 1 : -1))); },
    async yanitlar(k) { return kul(D.yanitlar.filter(y => y.konu === k).map(p)); },
    async konuAc(k) { if (ben.durum !== 'onayli') H('Bunun için onaylı bayi üyesi olman gerekiyor.'); D.konular.push({ id: nid++, uye: ben.id, ...k, sabit: false, kilitli: false, yanit_sayi: 0, begeni_sayi: 0, zaman: iso(0), son: iso(0) }); },
    async yanitla(konu, metin) { if (ben.durum !== 'onayli') H('Bunun için onaylı bayi üyesi olman gerekiyor.'); D.yanitlar.push({ id: nid++, konu, uye: ben.id, metin, zaman: iso(0) }); D.konular.find(k => k.id === konu).yanit_sayi++; },
    async begen(k, ac) { D.begeni = ac ? [...D.begeni, k] : D.begeni.filter(x => x !== k); D.konular.find(x => x.id === k).begeni_sayi += ac ? 1 : -1; },
    async konuSil(id) { D.konular = D.konular.filter(k => k.id !== id); D.sikayet = D.sikayet.filter(s => s.k.id !== id); },
    async yanitSil(id) { const y = D.yanitlar.find(x => x.id === id); D.yanitlar = D.yanitlar.filter(x => x.id !== id); if (y) D.konular.find(k => k.id === y.konu).yanit_sayi--; D.sikayet = D.sikayet.filter(s => !s.y || s.y.id !== id); },
    async konuGuncelle(id, d) { Object.assign(D.konular.find(k => k.id === id), d); },
    async sikayetEt(k, y) { D.sikayet.push({ id: nid++, k: D.konular.find(x => x.id === k), y: y ? D.yanitlar.find(x => x.id === y) : null, zaman: iso(0) }); },
    async destekYaz(mesaj) { D.destek.unshift({ id: nid++, uye: ben.id, mesaj, yanit: null, zaman: iso(0), p: { rumuz: ben.rumuz } }); },
    async profil(x) { if (uyeler.some(u => u !== ben && u.rumuz === x.rumuz)) H('Bu rumuz alınmış.'); Object.assign(ben, x); },
    async hesapSil() { },
    async yUyeler() { return kul(uyeler); }, async yDurum(id, d) { uy(id).durum = d; }, async ySustur(id, d) { uy(id).susturuldu = d; },
    async yListe(t) { uyeler.forEach(u => u.listede = t.includes(u.telefon)); D.ayar.liste_tarih = iso(0); return new Set(t).size; },
    async yOnayla() { const l = uyeler.filter(u => u.listede && ['bekliyor', 'cikti'].includes(u.durum)); l.forEach(u => u.durum = 'onayli'); return l.length; },
    async yCikanlar() { const l = uyeler.filter(u => !u.listede && u.durum === 'onayli' && u.rol === 'uye'); l.forEach(u => u.durum = 'cikti'); return l.length; },
    async ySifre() { }, async yUye(id, p) { if (p.sil) { uyeler.splice(uyeler.findIndex(u => u.id === id), 1); return; } const u = uy(id); ['ad', 'telefon', 'rumuz', 'rol'].forEach(k => { if (p[k] != null) u[k] = p[k]; }); },
    async yMac(id, p) { const m = mac(id); ['gizli', 'one'].forEach(k => { if (k in p) m[k] = p[k]; }); if (p.durum === 'bitti') { if (new Date(m.baslama) > simdi()) H('Maç henüz başlamadı.'); Object.assign(m, { durum: 'bitti', ev_gol: p.ev, dep_gol: p.dep, iy_ev: p.iyEv, iy_dep: p.iyDep }); } if (p.durum === 'iptal') m.durum = 'iptal'; },
    async yVitrin(id, p) { if (id) Object.assign(D.vitrin.find(v => v.id === id), p); else D.vitrin.push({ id: nid++, baslik: '', yazi: '', dugme: '', link: '', renk: '#0a7a4b', gorsel: null, sira: D.vitrin.length + 1, acik: true, ...p }); D.vitrin.sort((a, b) => a.sira - b.sira); },
    async yVitrinSil(id) { D.vitrin = D.vitrin.filter(v => v.id !== id); },
    async canli(sp) { const n = tik[sp] = ((tik[sp] ?? -1) + 1) % AKIS.length; return AKIS[n][sp] || []; },
    async puanDurumu(id) { return canliMi ? akJ(STT + 'statistics/soccer/standings/' + id) : null; },
    async yAyar(a, d) { D.ayar[a] = String(d); },
    async yDuyuru(baslik, metin, t) { D.duyurular.unshift({ id: nid++, baslik, metin, zaman: iso(0) }); return t ? 'onizleme' : 'yayinda'; },
    async yDuyuruSil(id) { D.duyurular = D.duyurular.filter(d => d.id !== id); },
    async yDestek() { return kul(D.destek); }, async yDestekYanit(id, y) { D.destek.find(d => d.id === id).yanit = y; },
    async ySikayet() { return kul(D.sikayet); }, async ySikayetSil(id) { D.sikayet = D.sikayet.filter(s => s.id !== id); },
    async yVeri() { if (!canliMi) H('Önizlemede canlı veri çekilmez.'); return maclar.filter(m => !kapali(m)).length; }
  };
};
