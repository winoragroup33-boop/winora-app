// Veri katmanı: config.js doluysa Supabase, boşsa ornek.js kullanılır.
(() => {
  const C = window.WINORA || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) { window.V = window.ORNEK_VERI(); return; }

  let sb, ben, onbellek = new Map(), sonG = null, ed = null, edZ = 0, vt = null;
  const posta = t => t + '@uye.winoratw.com';
  const CEVIRI = [
    [/invalid login/i, 'Kullanıcı adı, telefon veya şifre yanlış.'],
    [/already registered|already been registered/i, 'Bu numarayla zaten bir hesap var. Giriş yap.'],
    [/database error/i, 'Kayıt tamamlanamadı. Bilgileri kontrol edip tekrar dene.'],
    [/row-level security/i, 'Bunun için onaylı bayi üyesi olman gerekiyor.'],
    [/rate limit|too many/i, 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.'],
    [/different from the old/i, 'Yeni şifre eskisiyle aynı olamaz.'],
    [/duplicate key/i, 'Bu kayıt zaten var.'],
    [/fetch|network/i, 'Bağlantı kurulamadı. İnternetini kontrol et.']
  ];
  const hata = e => { const m = String(e && e.message || e); const c = CEVIRI.find(x => x[0].test(m)); throw new Error(c ? c[1] : m); };
  const al = async p => { let r; try { r = await p; } catch (e) { hata(e); } if (r.error) hata(r.error); return r.data; };
  const rpc = (ad, p) => al(sb.rpc(ad, p));
  const betik = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Bağlantı kurulamadı.')); document.head.append(s); });
  const json = async u => { const r = await fetch(u); if (!r.ok) throw new Error('iddaa.com yanıt vermedi.'); return r.json(); };

  window.V = {
    demo: false,
    simdi: () => Date.now(),
    async basla() {
      akisLig().catch(() => {});
      await betik('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js');
      sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
      const a = await sb.from('ayar').select('deger').eq('anahtar', 'site').maybeSingle(); this.site = a.data ? a.data.deger : '{}';
      const { data } = await sb.auth.getSession();
      ben = data.session && data.session.user.id;
      return !!ben;
    },
    async giris(kim, sifre) { const d = await al(sb.auth.signInWithPassword({ email: posta(kim), password: sifre })); ben = d.user.id; },
    async kayit(k) {
      if (!await rpc('rumuz_bos_mu', { r: k.rumuz })) throw new Error('Bu rumuz alınmış, başka bir tane seç.');
      const d = await al(sb.auth.signUp({ email: posta(k.telefon), password: k.sifre,
        options: { data: { ad: k.ad, telefon: k.telefon, rumuz: k.rumuz, kvkk: 'evet' } } }));
      if (!d.session) throw new Error('Bu numara kayıtlı olabilir ya da e-posta onayı açık kalmış. Giriş yapmayı dene.');
      ben = d.user.id;
    },
    async cikis() { await sb.auth.signOut({ scope: 'local' }); ben = null; onbellek.clear(); sonG = null; ed = vt = null; },
    sifre: yeni => al(sb.auth.updateUser({ password: yeni })),
    async ana() {
      const dun = new Date(Date.now() - 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' });
      // İlk açılışta bütün bülten, sonra yalnızca değişen maçlar indirilir.
      const t = sonG && new Date(new Date(sonG) - 12e4).toISOString();
      const macSayfa = i => { let q = sb.from('mac').select('*').gte('baslama', dun + 'T00:00:00+03:00'); if (t) q = q.gte('guncel', t); return al(q.order('baslama').order('id').range(i * 1000, i * 1000 + 999)); };
      const KS = '*, secim(*, m:mac(id,lig,ulke,baslama,ev,dep,durum,ev_gol,dep_gol,iy_ev,iy_dep,dakika,spor,toplam,donem,ev_logo,dep_logo,lig_logo))';
      const IA = 'id,editor,tur,baslik,metin,video,mac,pazar,no,oran,durum,begeni_sayi,zaman,gorsel_var, m:mac(id,lig,ulke,baslama,ev,dep,durum,ev_gol,dep_gol,iy_ev,iy_dep,dakika,spor,toplam,donem,ev_logo,dep_logo,lig_logo)';
      if (!ed || Date.now() - edZ > 3e5) { ed = await rpc('editorler'); edZ = Date.now(); vt = await al(sb.from('vitrin').select('*').order('sira')); }
      const [u, p, ayar, icerik, ibegeni, m0, kuponlar, hazir, yz, kasa, kulup, populer, duyurular, videolar, destek, begeni] = await Promise.all([
        al(sb.from('uye').select('*').eq('id', ben).maybeSingle()), al(sb.from('profil').select('id,rumuz,takim').eq('id', ben).maybeSingle()), al(sb.from('ayar').select('*')),
        al(sb.from('icerik').select(IA).order('zaman', { ascending: false }).limit(60)), al(sb.from('icerik_begeni').select('icerik').eq('uye', ben)), macSayfa(0),
        al(sb.from('kupon').select(KS).eq('uye', ben).eq('hazir', false).order('zaman', { ascending: false }).limit(60)),
        al(sb.from('kupon').select(KS).eq('hazir', true).is('yz', null).order('zaman', { ascending: false }).limit(8)),
        al(sb.from('kupon').select(KS).not('yz', 'is', null).order('zaman', { ascending: false }).order('id').limit(45)),
        rpc('kasam'), rpc('kulup'), rpc('populer'),
        al(sb.from('duyuru').select('*').order('zaman', { ascending: false }).limit(20)),
        al(sb.from('video').select('*').order('zaman', { ascending: false }).limit(30)),
        al(sb.from('destek').select('*').eq('uye', ben).order('zaman', { ascending: false }).limit(20)),
        al(sb.from('begeni').select('konu').eq('uye', ben))
      ]);
      if (!u) { await this.cikis(); throw new Error('Hesap bulunamadı.'); }
      let yeni = m0; for (let i = 1; yeni.length === i * 1000; i++) yeni = yeni.concat(await macSayfa(i));
      for (const m of yeni) { onbellek.set(m.id, m); if (!sonG || m.guncel > sonG) sonG = m.guncel; }
      const maclar = [...onbellek.values()].sort((a, b) => a.baslama < b.baslama ? -1 : a.baslama > b.baslama ? 1 : a.id - b.id);
      return { ben: { ...p, ...u }, ayar: Object.fromEntries(ayar.map(a => [a.anahtar, a.deger])), maclar, vitrin: vt, editorler: ed, icerik, ibegeni: ibegeni.map(x => x.icerik), kuponlar, hazir, yz, kasa, kulup, populer, duyurular, videolar, destek, begeni: begeni.map(b => b.konu) };
    },
    siralama: d => rpc('siralama', { p_donem: d }),
    kuponYap: (secim, bedel, hazir, baslik) => rpc('kupon_yap', { p_secim: secim, p_bedel: bedel, p_hazir: !!hazir, p_baslik: baslik || null }),
    kuponSil: id => al(sb.from('kupon').delete().eq('id', id)),
    async gorsel(id) { const r = await al(sb.from('icerik').select('gorsel').eq('id', id).maybeSingle()); return r && r.gorsel; },
    fotolar: ids => al(sb.from('profil').select('id,foto').in('id', ids.slice(0, 100)).not('foto', 'is', null)),
    fotoKaydet: u => rpc('foto_kaydet', { p_foto: u }),
    kulPaylas: p => rpc('kulup_paylas', { p }),
    kulBegen: (id, ac) => al(ac ? sb.from('paylasim_begeni').insert({ paylasim: id, uye: ben }) : sb.from('paylasim_begeni').delete().eq('paylasim', id).eq('uye', ben)),
    kulSil: id => rpc('kulup_kaldir', { p_id: id }),
    kulLider: d => rpc('kulup_lider', { p_donem: d }),
    karne: id => rpc('editor_karne', { p_id: id }),
    sorular: (mac, ed) => rpc('sorular', { p_mac: mac, p_editor: ed }),
    soruSor: p => rpc('soru_sor', { p }),
    soruYanit: (id, y) => rpc('soru_yanitla', { p_id: id, p_yanit: y }),
    soruSil: id => rpc('soru_sil', { p_id: id }),
    async takip(e, ac) { await al(ac ? sb.from('takip').insert({ editor: e, uye: ben }) : sb.from('takip').delete().eq('editor', e).eq('uye', ben)); ed = null; },
    icerikBegen: (id, ac) => al(ac ? sb.from('icerik_begeni').insert({ icerik: id, uye: ben }) : sb.from('icerik_begeni').delete().eq('icerik', id).eq('uye', ben)),
    icerikEkle: p => rpc('icerik_ekle', { p }),
    async icerikSil(id) { const r = await al(sb.from('icerik').delete().eq('id', id).select('id')); if (!r || !r.length) throw new Error('Maçı başlayan tahmin silinemez.'); ed = null; },
    async editorKaydet(id, p) { ed = null; return rpc('editor_kaydet', { p_id: id, p }); },
    yHesap: (k, s, e) => rpc('yonetim_hesap', { p_kullanici: k, p_sifre: s, p_editor: e }),
    editorBagla: (id, tel) => rpc('editor_bagla', { p_id: id, p_telefon: tel }),
    async editorSil(id) { await al(sb.from('editor').delete().eq('id', id)); ed = null; },
    konular: () => al(sb.from('konu').select('*, p:profil!konu_uye_fkey(rumuz)').order('sabit', { ascending: false }).order('son', { ascending: false }).limit(100)),
    yanitlar: k => al(sb.from('yanit').select('*, p:profil!yanit_uye_fkey(rumuz)').eq('konu', k).order('zaman').limit(500)),
    konuAc: k => al(sb.from('konu').insert({ uye: ben, ...k })),
    yanitla: (konu, metin) => al(sb.from('yanit').insert({ konu, uye: ben, metin })),
    begen: (konu, ac) => al(ac ? sb.from('begeni').insert({ konu, uye: ben }) : sb.from('begeni').delete().eq('konu', konu).eq('uye', ben)),
    konuSil: id => al(sb.from('konu').delete().eq('id', id)),
    yanitSil: id => al(sb.from('yanit').delete().eq('id', id)),
    konuGuncelle: (id, d) => al(sb.from('konu').update(d).eq('id', id)),
    sikayetEt: (konu, yanit) => al(sb.from('sikayet').insert({ konu, yanit, uye: ben })),
    destekYaz: mesaj => al(sb.from('destek').insert({ uye: ben, mesaj })),
    profil: p => rpc('profil_kaydet', { p_rumuz: p.rumuz, p_takim: p.takim }),
    async hesapSil() { await rpc('hesabimi_sil'); await this.cikis(); },

    yUyeler: () => rpc('yonetim_uyeler'),
    yDurum: (id, d) => rpc('yonetim_durum', { p_id: id, p_durum: d }),
    ySustur: (id, d) => rpc('yonetim_sustur', { p_id: id, p_deger: d }),
    yListe: t => rpc('yonetim_liste_yukle', { p_telefonlar: t }),
    yOnayla: () => rpc('yonetim_eslesenleri_onayla'),
    yCikanlar: () => rpc('yonetim_cikanlari_isaretle'),
    ySifre: (id, s) => rpc('yonetim_sifre', { p_id: id, p_sifre: s }),
    async yUye(id, p) { return rpc('yonetim_uye', { p_id: id, p }); },
    yMac: (id, p) => rpc('yonetim_mac', { p_id: id, p }),
    async yVitrin(id, p) { ed = null; return rpc('yonetim_vitrin', { p_id: id, p }); },
    async yVitrinSil(id) { ed = null; await al(sb.from('vitrin').delete().eq('id', id)); },
    yAyar: (a, d) => rpc('yonetim_ayar', { p_anahtar: a, p_deger: String(d) }),
    yDuyuru: (b, m, t) => rpc('yonetim_duyuru', { p_baslik: b, p_metin: m, p_telegram: t }),
    yDuyuruSil: id => al(sb.from('duyuru').delete().eq('id', id)),
    yDestek: () => al(sb.from('destek').select('*, p:profil!destek_uye_fkey(rumuz)').order('zaman', { ascending: false }).limit(100)),
    yDestekYanit: (id, yanit) => al(sb.from('destek').update({ yanit }).eq('id', id)),
    ySikayet: () => al(sb.from('sikayet').select('*, k:konu(id,baslik,metin), y:yanit(id,metin)').order('zaman', { ascending: false }).limit(100)),
    ySikayetSil: id => al(sb.from('sikayet').delete().eq('id', id)),
    // Puan durumu maç sayfası açılınca doğrudan iddaa.com'dan okunur.
    async puanDurumu(id) { const j = await json('https://statisticsv2.iddaa.com/statistics/soccer/standings/' + id); return j.data; },
    // Sunucu iddaa.com'a ulaşamazsa yöneticinin telefonu veriyi taşır.
    async yVeri() {
      const S = 'https://sportsbookv2.iddaa.com/sportsbook/', gun = f => new Date(Date.now() - f * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' }).replace(/-/g, '');
      const [b, l, b1, d0, d1] = await Promise.all([json(S + 'events?st=1&type=0&version=0'), json(S + 'competitions'), json(S + 'events?st=1&type=1&version=0').catch(() => null),
        ...[1, 0].map(f => json('https://statisticsv2.iddaa.com/live-results?sportId=1&date=' + gun(f)))]);
      if (b1 && b1.data) b.data.events = b.data.events.concat(b1.data.events);
      const n = await rpc('yonetim_veri', { p_tur: 'bulten', p_a: b, p_b: l });
      const iste = async (tur, u, b) => { try { return await rpc('yonetim_veri', { p_tur: tur, p_a: await json(u), ...(b ? { p_b: b } : {}) }); } catch { return 0; } };
      let ek = 0; for (const s of [2, 4, 5, 6, 16, 23, 117, 137, 153]) { ek += await iste('bulten:' + s, S + 'events?st=' + s + '&type=0&version=0', l); if (s !== 16 && s !== 117) for (const f of [1, 0]) ek += await iste('skor:' + s, 'https://statisticsv2.iddaa.com/live-results?sportId=' + s + '&date=' + gun(f)); }
      await iste('one', 'https://contentv2.iddaa.com/slider/getbanner?spotType=WEB_SLIDER');
      const eks = [...onbellek.values()].filter(m => m.spor === 1 && !m.ev_logo && m.durum === 'bekliyor').slice(0, 60), k = {}; for (const m of eks) { const c = await json('https://statisticsv2.iddaa.com/statistics/soccer/match-card/' + m.id).catch(() => null); if (c && c.data && c.data.h) k[m.id] = c.data; }
      if (Object.keys(k).length) await rpc('yonetim_veri', { p_tur: 'kart', p_a: k });
      return n + ek + await rpc('yonetim_veri', { p_tur: 'skor', p_a: d0 }) + await rpc('yonetim_veri', { p_tur: 'skor', p_a: d1 });
    }
  };
})();
