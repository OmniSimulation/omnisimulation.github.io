// Tanıtım sayfası: platform canlanır, kalkar, kısa bir sürüş gösterir ve durur. Pedallar ziyaretçinindir.
import { Cizim } from './cizim.js';

const $ = (s) => document.querySelector(s);
const sakin = matchMedia('(prefers-reduced-motion: reduce)');
const ciz = new (Cizim(Object))();
const dort = (b) => [b, b, b, b];
const SONUK = { cizgi: 'var(--ink-disabled)', renk: 'var(--meter-track)', taban: 'var(--bg-400)' };
const BEYAZ = { cizgi: 'var(--ink)', renk: 'var(--ink)', taban: 'var(--bg-400)' };
const YESIL = { ...BEYAZ, renk: 'var(--cat-game)', taban: 'var(--cat-game)' };

// Yollar bir kez kurulur, sonra yalnız değişen özellikleri yazılır
function yazici(svg) {
  const yollar = [];
  return (c, kokpit) => {
    const l = [{ d: c.zemin, f: 'none', c: 'var(--line-subtle)', w: 2, k: '6 6' }];
    const ayak = (a) => {
      l.push({ d: `M${a.x - 22} ${a.y}a22 8 0 1 0 44 0a22 8 0 1 0-44 0z`, f: a.taban, c: 'none', w: 0 }, { d: a.mil, f: 'none', c: a.renk, w: 14, k: '3 2' });
      for (const y of a.govde) l.push({ ...y, c: a.cizgi });
    };
    c.uzak.forEach(ayak); l.push(...c.tabla, ...kokpit); c.yakin.forEach(ayak);
    l.forEach((y, i) => {
      const p = (yollar[i] ??= { e: svg.appendChild(document.createElementNS(svg.namespaceURI, 'path')) });
      const ozellik = { d: y.d, fill: y.f, stroke: y.c, 'stroke-width': y.w, 'stroke-dasharray': y.k ?? 'none', 'fill-rule': 'evenodd', 'stroke-linejoin': 'round', 'stroke-linecap': y.k ? 'butt' : 'round' };
      for (const k in ozellik) if (p[k] !== ozellik[k]) p.e.setAttribute(k, (p[k] = ozellik[k]));
    });
    for (const p of yollar.splice(l.length)) p.e.remove();
  };
}
const yazSonuk = yazici($('#sonuk')), yazCanli = yazici($('#canli'));

// Sürüş. Bacak sırası çizimdeki gibi: sol ön, sağ ön, sol arka, sağ arka
const ORTA = 48, SEYIR = 0.8;
const basili = {}, dugme = {};
let frenHizi = SEYIR, h = dort(0), hiz = dort(0), kalkti = false, surat = 0, yol = 0, yon = -1, sonIs = 0, tumsek = -9, son = 0, kare = null, gorunur = true, tur = [];

function hedef(t) {
  let yunus = 0, yalpa = 0;
  if (basili.gaz) yunus += surat < 1.55 ? 17 : 6;
  // Hızlıyken fren, viraj ve tümsek daha sert gelir
  if (basili.fren && surat > 0.02) yunus -= 12 + 11 * frenHizi;
  if (basili.viraj) yalpa = (11 + 6 * surat) * yon;
  return h.map((_, i) => {
    const on = i < 2, gecen = t - tumsek - (on ? 0 : 0.14);
    return ORTA + (on ? yunus : -yunus) + (i % 2 ? yalpa : -yalpa) + (gecen > 0 && gecen < 0.13 ? 16 + 14 * surat : 0) + (sakin.matches ? 0 : Math.sin(t * 31 + i * 1.9) * surat * 0.9);
  });
}

function goster() {
  yazCanli(...((c) => [c, c.canli])(ciz.ciz(h, { kurulu: true, aktif: kalkti, bacak: dort(kalkti ? YESIL : BEYAZ), t: 1 + yol })));
}

function adim(an) {
  kare = null;
  const t = an / 1000, dt = Math.min(0.05, t - (son || t));
  son = t;
  while (tur.length && t >= tur[0][0]) { const [, is, bas] = tur.shift(); bas ? basla(is, t) : birak(is); }
  if (Object.values(basili).some(Boolean)) sonIs = t;
  if (basili.tumsek && t - tumsek > 0.55) tumsek = t;
  const istenen = basili.fren ? 0 : basili.gaz ? 1.6 : t - sonIs < 3 ? SEYIR : 0, oran = basili.fren ? 1.3 : basili.gaz ? 1.1 : 0.5;
  surat += Math.max(-oran * dt, Math.min(oran * dt, istenen - surat));
  yol += surat * dt;
  const hd = hedef(t), w = t - kalkis < 1.2 ? 9 : 27;
  // Yaylı izleme, küçük adımlarla: yavaş bilgisayarda da taşmaz
  for (let n = 0; n < 8; n++) h.forEach((x, i) => { hiz[i] += ((hd[i] - x) * w * w - hiz[i] * 0.9 * w) * dt / 8; h[i] = Math.max(0, Math.min(88, x + hiz[i] * dt / 8)); });
  goster();
  const duruyor = !tur.length && surat === 0 && t - sonIs > 3 && hiz.every((v) => Math.abs(v) < 0.05);
  if (duruyor) son = 0; else iste();
}
function iste() { if (gorunur && kalkti && !sakin.matches) kare ??= requestAnimationFrame(adim); }

function basla(is, t = performance.now() / 1000) {
  if (basili[is]) return;
  basili[is] = t; dugme[is].classList.add('basili');
  if (is === 'viraj') yon = -yon;
  if (is === 'tumsek') tumsek = t;
  if (is === 'fren') frenHizi = surat = Math.max(surat, SEYIR);
  if (sakin.matches && kalkti) { h = hedef(is === 'tumsek' ? t + 0.05 : t); goster(); }
  iste();
}
function birak(is) {
  basili[is] = 0; dugme[is].classList.remove('basili');
  if (sakin.matches && kalkti) { surat = 0; tumsek = -9; h = dort(ORTA); goster(); }
}
// Kısa dokunuş da görülsün: en az 0,4 sn basılı sayılır
const birakSonra = (is) => { const b = basili[is]; if (b) setTimeout(() => { if (basili[is] === b) birak(is); }, Math.max(0, 400 - performance.now() + b * 1000)); };
function benim() { for (const [, is] of tur.splice(0)) birak(is); }

for (const b of document.querySelectorAll('[data-is]')) {
  const is = b.dataset.is;
  dugme[is] = b;
  b.addEventListener('pointerdown', (e) => { if (e.button) return; benim(); basla(is); });
  for (const ad of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) b.addEventListener(ad, () => { if (!tur.length) birakSonra(is); });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) { benim(); basla(is); } });
  b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); birakSonra(is); } });
  // Ekran okuyucu yalnız tıklama yollar
  b.addEventListener('click', (e) => { if (e.detail === 0 && !basili[is]) { benim(); basla(is); birakSonra(is); } });
}

// Açılış: sönük dur, aşağıdan yukarı canlan, kalk, kısa tur
let kalkis = 0;
function kalk() {
  $('#sonuk').remove(); $('.cizim').classList.remove('uyaniyor');
  kalkti = true;
  if (sakin.matches) { h = dort(ORTA); goster(); return; }
  kalkis = sonIs = performance.now() / 1000;
  const T = kalkis + 1.5;
  if (!Object.values(basili).some(Boolean)) tur = [['gaz', 0, 0.8], ['viraj', 1.1, 1.8], ['viraj', 1.95, 2.65], ['tumsek', 3, 3.3], ['fren', 3.9, 4.6]].flatMap(([is, a, b]) => [[T + a, is, true], [T + b, is, false]]);
  iste();
}
const s = ciz.ciz(h, { yok: true, kurulu: false, bacak: dort(SONUK), t: 0 });
yazSonuk(s, s.sonuk);
if (sakin.matches) kalk();
else {
  $('#canli').style.visibility = 'hidden'; goster();
  setTimeout(() => { $('#canli').style.visibility = ''; $('.cizim').classList.add('uyaniyor'); }, 500);
  setTimeout(kalk, 1650);
}
sakin.addEventListener('change', () => { if (!kalkti) return; tur = []; for (const is in dugme) birak(is); h = dort(ORTA); hiz = dort(0); surat = 0; goster(); });
new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; son = 0; iste(); }).observe($('.cizim'));

// Bekleme listesi: adres Google E-Tablo'ya gider. Alıcı kodu bekleme/kod.gs
const ALICI = 'https://script.google.com/macros/s/AKfycbw2UdYCaA57rY0iZm2J3N_yC3XbFSZ5oOBttUzVoJ4xzosPE6UdXbnmikaows2D6kEN/exec';
const NOT = document.documentElement.lang === 'en'
  ? { gider: 'Sending.', tamam: 'Done. We will email you when it goes on sale.', adres: 'Check your email address.', hata: 'That did not work. Try again in a moment.' }
  : { gider: 'Gönderiliyor.', tamam: 'Kaydedildi. Satışa çıkınca e-posta gönderilecek.', adres: 'E-posta adresini kontrol edin.', hata: 'Gönderilemedi. Biraz sonra yeniden deneyin.' };
const form = $('form.liste');
function bildir(is, alan) {
  const n = $('#not'), yanlis = is !== 'gider' && is !== 'tamam';
  n.textContent = NOT[is];
  n.classList.toggle('om-field__note--error', yanlis);
  $('#eposta').removeAttribute('aria-invalid');
  if (alan) { alan.setAttribute('aria-invalid', 'true'); alan.focus(); }
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const adres = $('#eposta'), dugmesi = form.querySelector('button');
  if (dugmesi.disabled) return;
  if (!adres.value.trim() || !adres.validity.valid) return bildir('adres', adres);
  const veri = new URLSearchParams(new FormData(form));
  veri.set('dil', document.documentElement.lang);
  dugmesi.disabled = true; bildir('gider');
  try {
    const y = await (await fetch(ALICI, { method: 'POST', body: veri, signal: AbortSignal.timeout(20000) })).json();
    if (y.tamam) { bildir('tamam'); adres.value = ''; }
    else bildir(y.neden === 'gecersiz' ? 'adres' : 'hata', y.neden === 'gecersiz' ? adres : null);
  } catch { bildir('hata'); }
  dugmesi.disabled = false;
});
