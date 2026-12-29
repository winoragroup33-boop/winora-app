/* Önizleme sayfası yenilenirse yazılanlar korunur (şifreler hariç). */
const hot = window.claude?.hot; let eski = null;
hot?.snapshot(() => ({ v: [...document.querySelectorAll('#kok input:not([type=password]):not([type=file]),#kok textarea,#kok select')].filter(x => x.id).map(x => [x.id, x.type === 'checkbox' ? x.checked : x.value]), giris: !D, rol: yon(), kayitF: S.kayitF }));
async function basla(d) {
  try {
    const var_ = await V.basla(); siteKur(V.site);
    if (V.demo && d) { eski = d; S.kayitF = d.kayitF; if (d.rol) V.rol('yonetici'); }
    if (var_ && !(d && d.giris)) { await yukle(); await sayfaVeri(); }
    ciz(); if (eski) for (const [i, v] of eski.v || []) { const x = document.getElementById(i); if (x) x.type === 'checkbox' ? x.checked = v : x.value = v; }
  } catch (e) { $('#kok').className = 'tek'; $('#kok').innerHTML = giriB(`<h1>Bağlanılamadı</h1><p class="s">${E(e.message)}</p><button class="btn" id="tekrar">Tekrar dene</button>`); $('#tekrar').onclick = () => location.reload(); }
}
hot?.ready ? hot.ready(d => basla(d && d.v ? d : null)) : basla(null);
if (!V.demo && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
