// Kokpitin çizimi: dört bacağın yüksekliğinden SVG yolları.
export const Cizim = (Taban) => class extends Taban {
  // Kokpitin parçaları. x sağ, y ön, z yukarı (cm). Kamera sağ arkada: ön taraf ekranda sağa bakar.
  // Bir kez kurulur; her karede yalnız izdüşümü alınır.
  kokpitKur() {
    const FI = 33 * Math.PI / 180, PS = 20 * Math.PI / 180, SF = Math.sin(FI), CF = Math.cos(FI), SP = Math.sin(PS), CP = Math.cos(PS);
    const KAM = [CF * CP, -SF * CP, SP], X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
    const kap = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const art = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const bir = (a) => { const n = Math.hypot(...a) || 1; return a.map((x) => x / n); };
    const ton = (n) => (n[2] > 0.55 ? 400 : -n[1] > n[0] ? 300 : 200);
    const duz = (O, U, V, q) => q.map(([a, b]) => art(art(O, U, a), V, b));
    // Düz bir şekli kalınlaştırır; yalnız kameraya bakan yüzleri verir. s: 2 dış çizgi, 1 iç çizgi, 0 çizgisiz
    const kati = (O, U, V, dis, t, f, delik, kt, kenarVar) => {
      const N = bir(kap(U, V)); let alan = 0;
      dis.forEach(([a, b], i) => { const [c, d] = dis[(i + 1) % dis.length]; alan += a * d - c * b; });
      const on = duz(O, U, V, alan < 0 ? [...dis].reverse() : dis), ar = on.map((p) => art(p, N, -t)), n = on.length, gor = ic(N, KAM) > 0, obur = gor ? ar : on;
      const yan = on.map((p, i) => { const m = bir(kap(art(on[(i + 1) % n], p, -1), N)); return { m, g: ic(m, KAM) > 0.001 && (!kenarVar || kenarVar(i)) }; });
      const out = [], grup = {}, cizgi = [];
      yan.forEach((y, i) => {
        const j = (i + 1) % n, once = yan[(i + n - 1) % n], k = kt || ton(y.m);
        if (y.g) { (grup[k] = grup[k] || []).push([on[i], ar[i], ar[j], on[j]]); cizgi.push([obur[i], obur[j]]); }
        if ((y.g || once.g) && (y.g !== once.g || ic(y.m, once.m) < 0.86)) cizgi.push([on[i], ar[i]]);
      });
      Object.keys(grup).forEach((k) => out.push({ p: grup[k], f: Number(k), s: 0 }));
      if (cizgi.length) out.push({ p: cizgi, f: 0, s: 1 });
      const kapak = [gor ? on : ar]; if (delik) kapak.push(duz(art(O, N, gor ? 0 : -t), U, V, delik));
      out.push({ p: kapak, f: f || ton(gor ? N : N.map((x) => -x)), s: 2 });
      return out;
    };
    const profil = (x0, x1, pr, kt) => kati([x1, 0, 0], Y, Z, pr, x1 - x0, 0, 0, kt);
    const kutu = (x0, x1, y0, y1, z0, z1) => profil(x0, x1, [[y0, z0], [y1, z0], [y1, z1], [y0, z1]]);
    const yumusat = (p, k = 5) => p.flatMap((b, i) => {
      const n = p.length, a = p[(i + n - 1) % n], c = p[(i + 1) % n], d = p[(i + 2) % n];
      return Array.from({ length: k }, (_, j) => { const t = j / k; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); });
    });
    // Uçları açık eğri: ilk ve son nokta yerinde kalır
    const egri = (p, k = 6) => p.slice(1).flatMap((c, i) => {
      const b = p[i], a = p[i - 1] || b, d = p[i + 2] || c;
      return Array.from({ length: k }, (_, j) => { const t = j / k; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); });
    }).concat([p[p.length - 1]]);
    const yon = (g) => [0, Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180)], k = [];
    // Ekran ve ayağı
    k.push(...kutu(-14, 14, 42, 55, 0, 3), ...kutu(-5, 5, 50, 55, 3, 52));
    const EO = [0, 46, 49], ekr = (a, b) => [a, EO[1], EO[2] + b];
    k.push(...kati(EO, X, Z, [[-42, 0], [42, 0], [42, 40], [-42, 40]], 4, 300));
    k.push({ p: [[ekr(-39.5, 2.5), ekr(39.5, 2.5), ekr(39.5, 37.5), ekr(-39.5, 37.5)]], ozel: 'ekran' });
    // Pedallar
    k.push(...kati([0, 29, 3], X, yon(52), [[-21, 0], [21, 0], [21, 20], [-21, 20]], 2.5));
    [[-13, 13], [0, 13], [12, 17]].forEach(([x, b]) => k.push(...kati([x, 36, 9], X, yon(18), [[-3.2, 0], [3.2, 0], [3.2, b], [-3.2, b]], 1.5, 400)));
    // Direksiyon ayağı, motoru ve direksiyon
    const dik = [[24, 0], [31, 0], [27, 50], [20, 50]], DV = yon(22), DO = [0, 4, 60];
    k.push(...profil(-29, -25, dik), ...kutu(-25, 25, 19, 27, 45, 51), ...kutu(-8, 8, 12, 32, 51, 65), ...profil(25, 29, dik), ...kutu(-3, 3, 5, 12, 56, 62));
    k.push(...kati(DO, X, DV, [[-13, 3.5], [-13, -2.5], [-5, -5], [-3, -12.5], [3, -12.5], [5, -5], [13, -2.5], [13, 3.5], [5, 5.5], [-5, 5.5]], 2.5, 300));
    k.push({ p: [duz(DO, X, DV, [[-4, -2], [4, -2], [4, 3], [-4, 3]])], ozel: 'gosterge' });
    const jant = (r, alt) => Array.from({ length: 44 }, (_, i) => { const t = (i / 44) * 2 * Math.PI; return [r * Math.cos(t), Math.max(r * Math.sin(t), -alt)]; });
    k.push(...kati(DO, X, DV, jant(16.5, 13), 3, 400, jant(13.2, 10.4), 200));
    // Koltuk tek kabuk: yan desteğin arka kenarı sırtlık düzleminde, üst ucu omuzla aynı noktada
    const EG = 18, KAL = 8, OMUZ = 54, SO = [0, -26, 8], SV = yon(-EG), sn = Math.sin(EG * Math.PI / 180), cs = Math.cos(EG * Math.PI / 180);
    const sirt = (v, on) => [SO[1] - v * sn + on * cs, SO[2] + v * cs + on * sn];
    [-16, 13].forEach((x) => k.push(...kutu(x, x + 3, -24, 10, 0, 9)));
    const yanlik = [sirt(0, 0), ...egri([[-4, 8], [9, 9], [19, 13], [23, 20], [17, 27], [3, 28], [-9, 32], [-17, 42], [-25, 53], sirt(OMUZ, KAL)]), sirt(OMUZ, 0)];
    const minder = [sirt(3, 0), [12, 10], [19, 14], [19, 18], [15, 21], sirt(12, 0)];
    k.push(...profil(-25, -19, yanlik, 400), ...profil(-19, 19, minder, 400), ...profil(19, 25, yanlik, 400));
    const yari = [[25, OMUZ], [23, 60], [17.5, 65], [14.5, 71], [14, 78], [11.5, 84.5], [5, 88]];
    const kabuk = [[-25, 0], [25, 0], ...egri([...yari, ...[...yari].reverse().map(([a, b]) => [-a, b])], 5)];
    k.push(...kati(SO, X, SV, kabuk, KAL, 300, 0, 200, (i) => i >= 2 && i < kabuk.length - 1));
    const SA = art(SO, kap(X, SV), 0.05), dikis = (m) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [m * (17 - 7 * t * t), 52 - 47 * t]; });
    k.push({ p: [duz(SA, X, SV, dikis(-1)), duz(SA, X, SV, dikis(1))], f: 0, s: 1, acik: true });
    k.push({ p: [-7.5, 7.5].map((m) => duz(SA, X, SV, yumusat([[m - 4.5, 60], [m + 4.5, 60], [m + 4.5, 65], [m - 4.5, 65]], 4))), ozel: 'kemer' });
    const bacak = [[-37, 50], [37, 50], [-37, -50], [37, -50]];
    return {
      k, tabla: kutu(-32, 32, -56, 56, -5, 0), kenar: [[-32, -56, 0], [32, -56, 0], [32, 56, 0], [-32, 56, 0]], ekr, bacak,
      govde: bacak.map(([x, y]) => kutu(x - 5, x + 5, y - 5, y + 5, -7, 20)),
      pr: ([x, y, z]) => [392 + 3.3 * (x * SF + y * CF), 446 - 3.3 * (z * CP - (x * CF - y * SF) * SP)],
    };
  }

  ciz(h, o) {
    const K = this.kokpit || (this.kokpit = this.kokpitKur());
    // Boy ekranda üç kat abartılı: 90 mm hareket gözle görülsün
    const g = h.map((x) => 12 + x * 0.3), zc = (g[0] + g[1] + g[2] + g[3]) / 4, ea = (g[1] + g[3] - g[0] - g[2]) / 4 / 37, eb = (g[0] + g[1] - g[2] - g[3]) / 4 / 50;
    const T = ([x, y, z]) => K.pr([x - ea * z, y - eb * z, z + zc + ea * x + eb * y]);
    const yol = (ps, f, acik) => ps.map((p) => 'M' + p.map((q) => { const v = f(q); return v[0].toFixed(1) + ' ' + v[1].toFixed(1); }).join('L') + (acik || p.length < 3 ? '' : 'Z')).join('');
    const boya = (liste, dis, ici) => liste.map((e) => ({ d: yol(e.p, T, e.acik), f: e.f ? 'var(--bg-' + e.f + ')' : 'none', c: e.s === 2 ? dis : e.s ? ici : 'var(--bg-' + e.f + ')', w: e.s === 2 ? 2 : e.s ? 1.4 : 1 }));
    const kokpit = (dis, ici, canli) => K.k.flatMap((e) => {
      if (!e.ozel) return boya([e], dis, ici);
      const d = yol(e.p, T);
      if (e.ozel === 'kemer') return [{ d, f: 'var(--bg-000)', c: dis, w: 1.6 }];
      if (e.ozel === 'gosterge') return [{ d, f: canli ? 'var(--cat-game)' : 'var(--meter-track)', c: 'none', w: 0 }];
      const out = [{ d, f: canli ? 'var(--bg-000)' : 'var(--bg-100)', c: ici, w: 1 }];
      if (!o.aktif || !canli) return out;
      // Oyun açıkken ekranda akan yol
      const ufuk = 21, yer = (u, m) => { const y = ufuk - 18.5 * m; return K.ekr(u * (2 + 26 * m), y); };
      out.push({ d: yol([[K.ekr(-39.5, ufuk), K.ekr(39.5, ufuk)], [yer(-1, 1), yer(-1, 0)], [yer(1, 1), yer(1, 0)]], T), f: 'none', c: 'var(--cat-game)', w: 2 });
      const cizgi = [0, 1, 2].map((i) => { const m = ((i + o.t * 2.4) % 3) / 3, a = m * m, b = Math.min(1, (m + 0.13) * (m + 0.13)); return [yer(-0.06, a), yer(0.06, a), yer(0.06, b), yer(-0.06, b)]; });
      out.push({ d: yol(cizgi, T), f: 'var(--cat-game)', c: 'none', w: 0 });
      return out;
    });
    const ayak = (i) => {
      const [x, y] = K.bacak[i], a = K.pr([x, y, 0]), u = T([x, y, -6]);
      return { x: a[0].toFixed(1), y: a[1].toFixed(1), tepe: T([x, y, 20]), yer: a, mil: 'M' + a.map((v) => v.toFixed(1)).join(' ') + 'L' + u.map((v) => v.toFixed(1)).join(' '), govde: boya(K.govde[i], 'x', 'x'), ...o.bacak[i] };
    };
    const b = [0, 1, 2, 3].map(ayak);
    return {
      b, uzak: [b[0], b[2]], yakin: [b[1], b[3]],
      zemin: yol([[K.bacak[2], K.bacak[3], K.bacak[1], K.bacak[0]].map(([x, y]) => [x, y, 0])], K.pr), kenar: yol([K.kenar], T),
      tabla: boya(K.tabla, o.yok ? 'var(--ink-disabled)' : 'var(--ink)', o.yok ? 'var(--ink-disabled)' : 'var(--ink-muted)'),
      sonuk: o.kurulu && o.t > 0.6 ? [] : kokpit('var(--ink-disabled)', 'var(--meter-track)', false),
      canli: o.kurulu ? kokpit('var(--ink)', 'var(--ink-muted)', true) : [],
    };
  }
};
