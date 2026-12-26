/* SYLWETKI: przeliczanie proporcji atlasu (dorosły mężczyzna) na kobietę i dziecko.
   To przybliżenie proporcji, nie skan konkretnej osoby. */
const Sylwetki = (() => {
  const gl = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const krzywa = (p, y) => { for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * gl(p[i - 1][0], p[i][0], y); return p[p.length - 1][1]; };
  const S = 0.93;
  const TUL = [[0, 0.97], [0.5, 1], [0.8, 1.06], [0.95, 1.05], [1.12, 0.92], [1.3, 0.92], [1.45, 0.94], [1.52, 0.95], [1.8, 0.97]];
  function kobieta(x, y, z) {
    const ax = Math.abs(x), r = gl(0.165, 0.205, ax) * gl(0.55, 0.7, y) * (1 - gl(1.44, 1.5, y)), f = krzywa(TUL, y);
    const tul = ax * f, reka = ax - 0.014;
    return [Math.sign(x) * (tul * (1 - r) + reka * r) * S, y * S, z * (1 - 0.06 * gl(1.1, 1.25, y)) * S];
  }
  // wiek: [nogi, tułów, głowa, szerokość nóg, szerokość tułowia, ręce]
  const WIEK = { 1: [0.33, 0.44, 0.78, 0.5, 0.56, 0.38], 3: [0.47, 0.53, 0.86, 0.56, 0.6, 0.49], 6: [0.61, 0.65, 0.9, 0.64, 0.68, 0.62], 10: [0.78, 0.77, 0.93, 0.77, 0.78, 0.77], 14: [0.92, 0.93, 0.96, 0.89, 0.9, 0.92] };
  function dziecko(w) {
    const [n, t, h, sn, st, rk] = WIEK[w], B = 0.87, K = 1.47;
    return (x, y, z) => {
      const yn = y * n, yt = B * n + (y - B) * t, yh = B * n + (K - B) * t + (y - K) * h;
      const a = gl(B - 0.1, B + 0.1, y), b = gl(K - 0.05, K + 0.05, y), Y = (yn * (1 - a) + yt * a) * (1 - b) + yh * b;
      const s = (sn * (1 - a) + st * a) * (1 - b) + h * b, ax = Math.abs(x);
      const r = gl(0.165, 0.205, ax) * gl(0.5, 0.62, y) * (1 - gl(1.42, 1.48, y));
      const barkY = B * n + (1.4 - B) * t, X = ax * s, Xr = 0.165 * st + (ax - 0.165) * rk, Yr = barkY + (y - 1.4) * rk;
      return [Math.sign(x) * (X * (1 - r) + Xr * r), Y * (1 - r) + Yr * r, z * (s * (1 - r) + rk * 1.05 * r)];
    };
  }
  const MESKIE = /penis|testic|^Testis|Epididymis|Ductus deferens|Seminal gland|Prostat|Cremaster|spermatic|scrot/i;
  const ZASTAPIONE = /^(Hip bone|Sacrum|Coccyx|Urinary bladder|Mammary region|Inframammary region)$/;
  return { kobieta, dziecko, WIEK, meska: (e) => MESKIE.test(e), zastapiona: (e) => ZASTAPIONE.test(e) };
})();
if (typeof module !== "undefined") module.exports = Sylwetki;
