// Dil: ana adres İngilizcedir, tarayıcı dili Türkçe olan tr.html'e gider. Sağ üstten seçilen dil (#en, #tr) bundan önce gelir;
// seçim yalnız ziyaretçinin tarayıcısında durur. Sayfa çizilmeden çalışsın diye <head> içinde, beklemeden yüklenir.
(() => {
  const secim = /^#(en|tr)$/.exec(location.hash)?.[1];
  if (secim) {
    try { localStorage.setItem('dil', secim); } catch { /* saklanamazsa bu sayfa yine doğru dilde */ }
    history.replaceState(null, '', location.pathname + location.search);
    return;
  }
  if (document.documentElement.lang !== 'en') return;
  let dil = null;
  try { dil = localStorage.getItem('dil'); } catch { /* tarayıcı diline bakılır */ }
  if (/^tr\b/i.test(dil || navigator.language || '')) location.replace('tr.html' + location.search);
})();
