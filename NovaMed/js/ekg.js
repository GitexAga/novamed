/* TRENING EKG I RTG. Zapisy EKG są symulowane matematycznie, zdjęcia pochodzą z Wikimedia Commons. */
const ODPR = ["I", "aVR", "V1", "V4", "II", "aVL", "V2", "V5", "III", "aVF", "V3", "V6"];
// amplitudy w mV: P, Q, R, S, T
const NORMA_EKG = { I: [.1, -.05, .7, -.1, .2], II: [.15, -.05, 1.1, -.1, .3], III: [.08, -.05, .5, -.1, .12], aVR: [-.12, 0, .05, -.85, -.24], aVL: [.04, -.05, .35, -.1, .08], aVF: [.12, -.05, .8, -.1, .2], V1: [.07, 0, .2, -1, -.05], V2: [.08, 0, .4, -1.4, .4], V3: [.08, 0, .8, -1, .5], V4: [.1, -.05, 1.5, -.5, .5], V5: [.1, -.1, 1.4, -.2, .4], V6: [.1, -.1, 1.1, -.1, .3] };
const gs = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const okno = (x, a, b, r) => 1 / (1 + Math.exp(-(x - a) / r)) - 1 / (1 + Math.exp(-(x - b) / r));
const ST = { stemid: { II: .25, III: .36, aVF: .3, I: -.1, aVL: -.2, V2: -.08 }, stemip: { V1: .16, V2: .38, V3: .42, V4: .3, V5: .1, III: -.08, aVF: -.06 } };
function zapisEkg(id) {
  let los = 7; const rnd = () => ((los = (los * 16807) % 2147483647) / 2147483647);
  const P = [], B = [], T = 10.6, prz = ekgPrzypadki.find((x) => x.id === id), rr = 60 / (prz?.hr || 72);
  if (id === "af") { let t = .3; while (t < T) { B.push(t); t += .34 + rnd() * .45; } }
  else if (id === "wenckebach") { let n = 0; for (let t = .15; t < T; t += .8, n++) { P.push(t); if (n % 4 < 3) B.push(t + [.18, .27, .36][n % 4]); } }
  else if (id === "av3") { for (let t = .1; t < T; t += .74) P.push(t); for (let t = .5; t < T; t += rr) B.push(t); }
  else if (id === "vf") { /* brak uderzeń */ }
  else for (let t = .35; t < T; t += rr) { B.push(t); if (!["psvt", "vt", "afl", "hiperk"].includes(id)) P.push(t - ({ av1: .28, wpw: .1 }[id] || .16)); }
  const qt = .27 * Math.min(1.12, Math.sqrt(Math.max(rr, .33) / .83)) + .02, fazy = [rnd(), rnd(), rnd(), rnd()].map((x) => x * 6);
  return (L, t) => {
    const [p, q, r, s, tw] = NORMA_EKG[L]; let y = .012 * Math.sin(t * 1.7 + r);
    if (id === "vf") return .42 * (Math.sin(t * 29 + fazy[0] + r) * (.7 + .5 * Math.sin(t * 1.3)) + .7 * Math.sin(t * 41 + fazy[1] + s) * Math.sin(t * 2.1 + fazy[2]) + .4 * Math.sin(t * 19 + fazy[3])) * (.6 + Math.abs(r) * .4);
    if (id === "af") y += .035 * (Math.sin(t * 43 + r * 3) + Math.sin(t * 57 + s) + .8 * Math.sin(t * 34)) * (L === "V1" ? 1.6 : 1);
    if (id === "afl") { const f = ((t + .05) * 5) % 1, w = f < .7 ? f / .7 : (1 - f) / .3; y += ({ II: -.26, III: -.28, aVF: -.28, V1: .16, aVR: .14 }[L] ?? -.05) * (w - .5); }
    for (const c of P) if (Math.abs(t - c - .05) < .2) y += p * gs(t, c + .05, .028);
    for (const c of B) {
      const x = t - c; if (x < -.12 || x > .62) continue;
      if (id === "vt" || id === "av3") { const a = { V1: -1.1, V2: -1.3, V3: -.9, aVR: .9, I: .8, aVL: .6 }[L] ?? (id === "vt" ? -1 : .9); y += a * (gs(x, .06, .042) + .35 * gs(x, .1, .03)) - a * .45 * gs(x, id === "vt" ? .21 : .33, id === "vt" ? .05 : .07); continue; }
      if (id === "lbbb") { const lew = ["I", "aVL", "V5", "V6"].includes(L), prawe = /V[123]/.test(L);
        y += lew ? .85 * (gs(x, .035, .024) + .95 * gs(x, .092, .026)) - .28 * gs(x, .32, .06) : prawe ? .1 * gs(x, .01, .01) - 1.6 * (gs(x, .055, .03) + .6 * gs(x, .095, .024)) + .16 * okno(x, .13, .26, .015) + .5 * gs(x, .3, .06) : (r + s) * .7 * (gs(x, .04, .028) + .7 * gs(x, .09, .025)) - (r + s) * .25 * gs(x, .32, .06); continue; }
      if (id === "rbbb") { const v = L === "V1" || L === "V2"; y += v ? .28 * gs(x, .015, .012) - .5 * gs(x, .045, .014) + .95 * gs(x, .095, .02) - .28 * gs(x, .3, .06) : r * gs(x, .035, .014) + (["I", "aVL", "V5", "V6"].includes(L) ? -.36 * gs(x, .095, .024) : (L === "aVR" ? .35 : .08) * gs(x, .095, .024) + s * gs(x, .06, .012)) + tw * gs(x, .31, .055); continue; }
      const k = id === "hiperk" ? 2 : 1;
      y += q * gs(x, .01 * k, .008 * k) + r * gs(x, .035 * k, .013 * k) + s * gs(x, .058 * k, .012 * k);
      if (id === "wpw") y += Math.sign(r + s) * .34 * gs(x, .008, .022);
      if (id === "hiperk") y += (L === "aVR" ? -.6 : L === "V1" ? .5 : 1.05 * Math.max(.5, r)) * gs(x, .29, .04);
      else y += tw * (id === "psvt" ? .5 : 1) * gs(x, qt, .05);
      const st = ST[id]?.[L]; if (st) { y += st * okno(x, .07, qt + .05, .014) + st * .5 * gs(x, qt - .03, .06); if (id === "stemid" && L === "III") y -= .15 * gs(x, .008, .012); }
    }
    return y;
  };
}
function rysujEkg(cv, id) {
  const szer = Math.max(880, cv.parentElement.clientWidth - 2), mm = szer / 256, wys = Math.round(mm * 122), dpr = Math.min(devicePixelRatio || 1, 2), c = cv.getContext("2d"), f = zapisEkg(id);
  cv.width = szer * dpr; cv.height = wys * dpr; cv.style.width = szer + "px"; cv.style.height = wys + "px"; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = "#050912"; c.fillRect(0, 0, szer, wys);
  for (let i = 0; i <= 256; i++) { c.fillStyle = i % 5 ? "rgba(90,130,180,.13)" : "rgba(90,130,180,.34)"; c.fillRect(i * mm, 0, 1, wys); if (i * mm <= wys) c.fillRect(0, i * mm, szer, 1); }
  c.strokeStyle = "#00d4ff"; c.lineWidth = 1.5; c.lineJoin = "round"; c.font = "600 12px 'JetBrains Mono', monospace";
  const tor = (L, x0, y0, t0, dl) => { c.beginPath(); for (let px = 0; px <= dl * 25 * mm; px += .7) { const y = y0 - f(L, t0 + px / (25 * mm)) * 10 * mm; px ? c.lineTo(x0 + px, y) : c.moveTo(x0, y); } c.stroke(); c.fillStyle = "#e6eef8"; c.fillText(L, x0 + 5, y0 - mm * 11); };
  ODPR.forEach((L, i) => tor(L, (3 + (i % 4) * 62.5) * mm, (18 + Math.floor(i / 4) * 29) * mm, (i % 4) * 2.5, 2.5));
  tor("II", 3 * mm, 107 * mm, 0, 10);
  c.fillStyle = "#8fa3bf"; c.fillText("25 mm/s · 10 mm/mV · zapis symulowany", 5 * mm, wys - 6);
}
let ekgAkt = null, ekgTalia = [], ekgOdp = {};
function nowyEkg(id) {
  if (!ekgTalia.length) ekgTalia = tasuj(ekgPrzypadki.filter((x) => x !== ekgAkt));
  ekgAkt = id ? ekgPrzypadki.find((x) => x.id === id) : ekgTalia.pop(); ekgOdp = {};
  $("ekgSyt").textContent = ekgAkt.syt; $("ekgWynik").innerHTML = ""; $("ekgSprawdz").disabled = false;
  const grupa = (k, tyt, l) => `<fieldset data-g="${k}"><legend>${tyt}</legend>${l.map((o, i) => `<button type="button" class="chip" data-i="${i}">${o}</button>`).join("")}</fieldset>`;
  ekgAkt.opcje = tasuj([ekgAkt, ...tasuj(ekgPrzypadki.filter((x) => x !== ekgAkt)).slice(0, 4)]);
  $("ekgPytania").innerHTML = grupa("rytm", "1. Rytm", EKG_LISTY.rytm) + `<fieldset><legend>2. Częstość komór (na minutę)</legend><input type="number" id="ekgHr" class="pole waskie" min="0" max="350" placeholder="np. 75" aria-label="Częstość komór" /><span class="zrodlo"> 300 : liczba dużych kwadratów między R</span></fieldset>` + grupa("p", "3. Załamki P", EKG_LISTY.p) + grupa("qrs", "4. Zespoły QRS", EKG_LISTY.qrs) + grupa("roz", "5. Rozpoznanie", ekgAkt.opcje.map((x) => x.n));
  rysujEkg($("ekg12"), ekgAkt.id);
}
$("ekgPytania").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"), g = e.target.closest("[data-g]"); if (!b || $("ekgSprawdz").disabled) return; g.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === b)); ekgOdp[g.dataset.g] = +b.dataset.i; });
$("ekgSprawdz").addEventListener("click", () => {
  const a = ekgAkt, popr = { rytm: a.o[0], p: a.o[1], qrs: a.o[2], roz: a.opcje.indexOf(a) };
  if (ekgOdp.roz == null) return komunikat("Wybierz rozpoznanie.");
  let pkt = 0; for (const k in popr) { const ok = ekgOdp[k] === popr[k]; if (ok) pkt++; $("ekgPytania").querySelectorAll(`[data-g="${k}"] .chip`).forEach((b, i) => { b.classList.remove("active"); b.classList.add(i === popr[k] ? "correct" : i === ekgOdp[k] ? "wrong" : "x"); }); }
  const hr = parseFloat($("ekgHr").value), hrOk = a.hr === 0 ? !hr : Math.abs(hr - a.hr) <= Math.max(8, a.hr * (a.id === "af" ? .25 : .15)); if (hrOk) pkt++;
  $("ekgSprawdz").disabled = true; zanotujAktywnosc();
  const d = a.ch && diseasesData.find((x) => x.id === a.ch);
  $("ekgWynik").innerHTML = `<h3>${pkt} / 5 · ${a.n}</h3><p><b>Częstość:</b> ${a.hr ? "ok. " + a.hr + "/min" : "nie do oznaczenia"} ${hrOk ? "✓" : ""}</p><p><b>Dlaczego:</b> ${a.wyj}</p><p><b>Co dalej:</b> ${a.dalej}</p><div class="filters"><button type="button" class="btn active" id="ekgNast">Następny zapis</button><button type="button" class="btn" id="ekgFisz">Do fiszek</button>${d ? `<button type="button" class="btn" id="ekgChor">${d.name}</button>` : ""}</div>`;
  $("ekgNast").onclick = () => { nowyEkg(); $("ekgSyt").scrollIntoView({ block: "center" }); }; $("ekgFisz").onclick = () => dodajFiszke("EKG", a.n + ": cechy w EKG?", a.wyj + " " + a.dalej); if (d) $("ekgChor").onclick = () => otworzChorobe(d);
});
$("ekgPomin").addEventListener("click", () => nowyEkg());
$("ekgAtlas").innerHTML = `<option value="">Wybierz zapis z atlasu…</option>` + ekgPrzypadki.map((x) => `<option value="${x.id}">${x.n}</option>`).join("");
$("ekgAtlas").addEventListener("change", (e) => { if (!e.target.value) return; nowyEkg(e.target.value); $("ekgSprawdz").disabled = true; $("ekgPytania").innerHTML = ""; $("ekgSyt").textContent = ekgAkt.n; $("ekgWynik").innerHTML = `<p><b>Cechy:</b> ${ekgAkt.wyj}</p><p><b>Co dalej:</b> ${ekgAkt.dalej}</p><button type="button" class="btn active" id="ekgCw">Wróć do ćwiczeń</button>`; $("ekgCw").onclick = () => { $("ekgAtlas").value = ""; nowyEkg(); }; });

/* ---- RTG i TK ---- */
let rtgNr = -1, rtgKol = [];
async function nowyRtg() {
  if (!rtgKol.length) rtgKol = tasuj(obrazy.map((_, i) => i).filter((i) => i !== rtgNr));
  rtgNr = rtgKol.pop(); const o = obrazy[rtgNr], op = tasuj(o.odp.map((t, i) => ({ t, ok: !i })));
  $("rtgSyt").innerHTML = `<b>${o.bad}.</b> ${o.syt}`; $("rtgWynik").innerHTML = "";
  $("rtgLista").innerHTML = o.patrz.map((p) => `<label class="ptaszek"><input type="checkbox" /> ${p}</label>`).join("");
  $("rtgOpcje").innerHTML = op.map((x) => `<button type="button" class="quiz-option">${x.t}</button>`).join("");
  let zaj = false; const bt = $("rtgOpcje").querySelectorAll("button"), z = wstawZdjecie($("rtgFoto"), o.plik, o.bad); filtrRtg();
  bt.forEach((b, i) => b.addEventListener("click", async () => {
    if (zaj) return; zaj = true; bt.forEach((x, n) => x.classList.add(op[n].ok ? "correct" : x === b ? "wrong" : "x")); zanotujAktywnosc();
    const d = o.id && diseasesData.find((x) => x.id === o.id);
    $("rtgWynik").innerHTML = `<p><b>${op[i].ok ? "Dobrze!" : "Nie tym razem."} ${o.n}.</b> ${o.wyj}</p><p><b>Co dalej:</b> ${o.dalej}</p><div class="filters"><button type="button" class="btn active" id="rtgNast">Następne zdjęcie</button><button type="button" class="btn" id="rtgFisz">Do fiszek</button>${d ? `<button type="button" class="btn" id="rtgCh">${d.name}</button>` : ""}</div><p class="zrodlo"></p>`;
    $("rtgNast").onclick = nowyRtg; $("rtgFisz").onclick = () => dodajFiszke("Radiologia", o.n + ": co widać?", o.wyj); if (d) $("rtgCh").onclick = () => otworzChorobe(d);
    const src = $("rtgWynik").querySelector(".zrodlo"); src.innerHTML = podpisZdjecia(await z);
  }));
}
const filtrRtg = () => { $("rtgFoto").style.filter = `brightness(${$("rtgJas").value}%) contrast(${$("rtgKon").value}%) invert(${$("rtgInv").checked ? 1 : 0})`; };
["rtgJas", "rtgKon", "rtgInv"].forEach((i) => $(i).addEventListener("input", filtrRtg));
$("rtgPomin").addEventListener("click", nowyRtg);
let obrStart = false;
document.addEventListener("widok", (e) => { if (e.detail === "obrazowanie") { if (!obrStart) { obrStart = true; nowyEkg(); nowyRtg(); } else rysujEkg($("ekg12"), ekgAkt.id); } });
