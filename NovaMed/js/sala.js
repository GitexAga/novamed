/* SALA OPERACYJNA: silnik i rysunki pola operacyjnego (treść w dane/operacje.js) */
(() => {
  const ekran = $("salaEkran"); let op, st = null, zegar = 0, wyniki = magazyn.czytaj("sala", {});
  const ikona = (k) => `<svg viewBox="0 0 220 90" aria-hidden="true"><g fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${NARZ_OP[k][1]}</g></svg>`;
  const ma = (x) => st.po.has(x), sr = (t) => (t.length ? t.reduce((a, b) => a + b, 0) / t.length : 100);

  /* ---------- RYSUNKI ---------- */
  const obloz = (tresc, otwor = "M120 60Q400 20 680 60Q730 250 680 440Q400 485 120 440Q70 250 120 60Z") => `<rect width="800" height="500" fill="#0f5a52"/><g stroke="#0b463f" stroke-width="3" fill="none"><path d="M0 90Q90 120 60 260T20 500M800 70Q710 140 745 270T790 500M220 0Q300 30 420 12T640 0M180 500Q330 470 470 488T700 500"/></g><path d="${otwor}" fill="#0a3b35" transform="translate(0 5)"/><clipPath id="otwor"><path d="${otwor}"/></clipPath><g clip-path="url(#otwor)">${tresc}</g>`;
  const skora = `<radialGradient id="sk" cx=".45" cy=".35" r=".8"><stop stop-color="#f0c3a0"/><stop offset="1" stop-color="#cf9470"/></radialGradient><rect width="800" height="500" fill="url(#sk)"/>`;
  const szew = (x, y1, y2, dl) => `<path d="M${x} ${y1}V${y2}" stroke="#1d2b6b" stroke-width="3.500" stroke-linecap="round"/><path d="M${x} ${y1 + 2}l-6 ${-dl}M${x} ${y1 + 2}l7 ${-dl + 3}" stroke="#1d2b6b" stroke-width="2.500" stroke-linecap="round" fill="none"/>`;
  const POLA = {
    rana() {
      const k = krok(), wsz = [400, 320, 480, 272, 528], n = ma("obciete") || k.po === "obciete" ? 5 : k.szwy ? Math.floor(st.i / 2) : 0, zam = wsz.slice(0, n), gora = [], dol = [];
      for (let x = 240; x <= 560; x += 8) { const b = 30 * Math.pow(Math.max(0, Math.sin(Math.PI * (x - 240) / 320)), .65) * Math.min(1, ...zam.map((s) => Math.max(.05, Math.abs(x - s) / (n > 2 ? 230 : 70)))), f = Math.sin(x / 23) * 2.500; gora.push(`${x} ${(260 - b + f).toFixed(1)}`); dol.unshift(`${x} ${(260 + b + f).toFixed(1)}`); }
      const d = "M" + gora.concat(dol).join("L") + "Z", obc = k.po === "obciete" ? st.i : ma("obciete") ? 5 : 0;
      return obloz(`${skora}<path d="M60 170Q400 120 740 175M60 360Q400 400 740 350" stroke="#b97f5c" stroke-width="2" opacity=".35" fill="none"/>${ma("znieczulona") || k.n === "strzykawka" ? `<g fill="#fff" opacity=".2">${[[290, 205], [400, 192], [510, 205], [400, 318]].slice(0, k.n === "strzykawka" ? st.i : 4).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="46" ry="20"/>`).join("")}</g>` : ""}<path d="${d}" fill="none" stroke="#e58a76" stroke-width="15" stroke-linejoin="round" opacity=".7"/><path d="${d}" fill="#8c1420"/><path d="${d}" fill="none" stroke="#f3d16b" stroke-width="3.500" opacity=".85"/>
        ${n < 3 ? `<path d="M300 263Q400 246 500 264" stroke="#5d0a14" stroke-width="7" fill="none" opacity=".7"/>` : ""}${!ma("czysta") && n === 0 && !k.szwy ? `<path d="M440 270L450 247L463 254L468 272Z" fill="#dff5ff" stroke="#8fd3f0" stroke-width="2" opacity=".95"/>` : ""}${zam.map((x, i) => szew(x, Math.abs(x - 400) > 100 ? 230 : 223, Math.abs(x - 400) > 100 ? 290 : 297, i < obc ? 11 : 32)).join("")}${k.szwy && st.i % 2 ? `<path d="M${k.p[st.i - 1][0]} ${k.p[st.i - 1][1]}q-34 -60 -70 -70" stroke="#1d2b6b" stroke-width="3" fill="none"/><circle cx="${k.p[st.i - 1][0]}" cy="${k.p[st.i - 1][1]}" r="4" fill="#5d0a14"/>` : ""}`);
    },
    brzuch(zszywam) {
      const k = krok(), c = ma("ciecie"), otw = c ? 11 : 0, L = "M250 209", kr = k.n === "koag" ? k.p.slice(st.i) : [], sz = zszywam ? st.i : ma("zszyte") ? 4 : 0;
      const luk = (o) => `M250 209Q${291 + o * 1.7} ${278 - o} 332 347Q${291 - o * 1.7} ${278 + o} 250 209Z`;
      return obloz(`${skora}<path d="M120 60Q250 150 400 130Q560 150 690 60" stroke="#b97f5c" stroke-width="5" fill="none" opacity=".4"/><path d="M90 420Q170 380 205 322M720 420Q650 380 612 322" stroke="#b97f5c" stroke-width="7" fill="none" opacity=".45"/><ellipse cx="470" cy="170" rx="15" ry="11" fill="#a86a4a"/><ellipse cx="470" cy="168" rx="8" ry="5" fill="#7c4630"/><circle cx="200" cy="330" r="17" fill="#f7d6bb" opacity=".6"/>
        <g font-size="16" font-family="Inter, sans-serif" fill="#4a2616" font-weight="600"><text x="492" y="176">pępek</text><text x="132" y="372">kolec biodrowy</text><text x="132" y="391">przedni górny</text></g><path d="M200 330L470 170" stroke="#6d28d9" stroke-width="2.500" stroke-dasharray="3 9" stroke-linecap="round"/>${ma("punkt") && !c ? `<path d="M280 267l20 20M300 267l-20 20" stroke="#6d28d9" stroke-width="5"/>` : ""}
        ${c ? `<path d="${luk(zszywam || ma("zszyte") ? 9 * (1 - sz / 4) + 1 : 15)}" fill="#8c1420" stroke="#f3d16b" stroke-width="${zszywam || ma("zszyte") ? 2.500 : 5}"/>` : ""}${kr.map(([x, y]) => `<g fill="#c5121f"><circle cx="${x}" cy="${y}" r="9"/><path d="M${x - 4} ${y}q2 26 -3 36q12 -6 9 -36Z"/></g>`).join("")}${[[262, 229], [282, 263], [303, 298], [323, 332]].slice(0, sz).map(([x, y]) => `<path d="M${x - 19} ${y + 11}L${x + 19} ${y - 11}M${x + 17} ${y - 10}l13 -3M${x + 17} ${y - 10}l7 -13" stroke="#1d2b6b" stroke-width="3.500" stroke-linecap="round"/>`).join("")}`);
    },
    zamkniecie() { return POLA.brzuch(true); },
    warstwy(srodek, rozw = 1) {
      const e = (rx, ry, f, s = "") => `<ellipse cx="400" cy="250" rx="${rx * rozw}" ry="${ry}" fill="${f}" ${s}/>`, zeb = (rx, ry, kol, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return `<circle cx="${(400 + Math.cos(a) * rx * rozw).toFixed(0)}" cy="${(250 + Math.sin(a) * ry).toFixed(0)}" r="${9 + i % 4 * 2}" fill="${kol}"/>`; }).join("");
      return obloz(`${skora}${e(262, 206, "#c9614f")}${e(255, 199, "#f3cf63")}${zeb(236, 181, "#f8dd86", 40)}${e(214, 160, "#8e2f2b")}<g stroke="#b5483f" stroke-width="4" fill="none" opacity=".75">${[0, 1, 2, 3].map((i) => `<ellipse cx="400" cy="250" rx="${(208 - i * 7) * rozw}" ry="${154 - i * 7}"/>`).join("")}</g><clipPath id="wn"><ellipse cx="400" cy="250" rx="${184 * rozw}" ry="132"/></clipPath><g clip-path="url(#wn)">${srodek}</g>${e(184, 132, "none", 'stroke="#4d1512" stroke-width="5" opacity=".6"')}`);
    },
    glebia() {
      const k = krok(), h = k.n === "haki" ? st.i : 2, nam = k.n === "peseta" ? st.i : ma("namiot") ? 2 : 0, rozw = .74 + h * .16;
      return POLA.warstwy(`<rect width="800" height="500" fill="#d9b8b0"/><path d="M200 210Q400 170 600 215M200 270Q400 240 600 280M210 330Q400 305 590 335" stroke="#fff" stroke-width="3" opacity=".45" fill="none"/><g stroke="#b1564f" stroke-width="2.500" fill="none" opacity=".6"><path d="M240 300q60 -50 120 -30t110 -40M330 350q40 -40 90 -30t90 -50"/></g>${nam ? `<path d="M320 262Q400 ${262 - nam * 26} 480 262Q400 ${262 - nam * 8} 320 262Z" fill="#f0d8d2"/>` : ""}`, rozw)
        + (h > 0 ? `<path d="M0 236H176V286" stroke="#c4ced9" stroke-width="18" fill="none" stroke-linejoin="round"/>` : "") + (h > 1 ? `<path d="M800 236H624V286" stroke="#c4ced9" stroke-width="18" fill="none" stroke-linejoin="round"/>` : "") + [[362, 232, -1], [438, 232, 1]].slice(0, nam).map(([x, y, z]) => `<path d="M${x} ${y}L${x + z * 90} 18M${x} ${y}L${x + z * 112} 26" stroke="#c4ced9" stroke-width="6" stroke-linecap="round"/>`).join("");
    },
    jelito() {
      const k = krok(), kl = (n) => (k.po === n ? st.i : ma(n) ? 9 : 0), odc = ma("odciety"), krez = ma("krezka3"), pean = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-22 -5H150M-22 5H150" stroke="#aeb9c5" stroke-width="7" stroke-linecap="round"/><path d="M-22 0H20" stroke="#6b7683" stroke-width="3"/></g>`;
      return POLA.warstwy(`<rect width="800" height="500" fill="#a34a43"/><g fill="#d98f84" stroke="#b9695f" stroke-width="3"><path d="M560 390Q640 330 700 380V500H540Z"/><path d="M200 420Q280 370 350 430T500 430V500H190Z"/></g>
        ${krez ? "" : `<path d="M442 336Q520 330 612 226Q628 330 560 392Q510 430 470 424Q440 390 442 336Z" fill="#eebd62" stroke="#c9913c" stroke-width="3"/>`}${krez ? `<path d="M452 372Q520 372 590 330Q580 372 552 396Q510 430 470 424Q448 400 452 372Z" fill="#eebd62" stroke="#c9913c" stroke-width="3"/>` : ""}<path d="M470 424Q500 380 548 350${krez ? "" : "T600 262"}M500 388Q498 366 486 346" stroke="#c5121f" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M214 130Q330 96 400 170Q468 246 446 322Q420 372 340 366Q230 372 200 300Z" fill="#e6a296" stroke="#bd6f63" stroke-width="4"/><path d="M250 140Q340 180 374 240T440 318M232 300Q320 330 440 322" stroke="#f6d5cb" stroke-width="13" fill="none" stroke-linecap="round" opacity=".85"/><path d="M262 170q60 40 40 90M330 150q50 50 30 110M250 240q60 20 80 80" stroke="#b9564b" stroke-width="2.500" fill="none" opacity=".6"/>
        ${odc ? `<ellipse cx="455" cy="315" rx="17" ry="13" fill="#e6a296" stroke="#8c1420" stroke-width="4"/>` : `<path d="M436 322C484 298 548 302 614 214" stroke="#8c2a28" stroke-width="42" stroke-linecap="round" fill="none"/><path d="M436 322C484 298 548 302 614 214" stroke="#d3594f" stroke-width="35" stroke-linecap="round" fill="none"/><path d="M450 312C490 292 548 290 606 212" stroke="#f08a7c" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M520 318q14 -20 6 -40M560 296q16 -14 10 -38" stroke="#8c1420" stroke-width="3" fill="none" opacity=".7"/>`}
        ${k.alarm ? `<path d="M300 352Q360 316 450 334Q540 300 584 322Q600 400 440 400Q330 400 300 352Z" fill="#c5121f" opacity=".85"/>` : ""}`)
        + (kl("krezka1") > 0 && !krez ? pean(492, 388, 62) : "") + (kl("krezka1") > 1 && !krez ? pean(532, 366, 48) : "") + (kl("krezka2") > 0 ? `<path d="M462 392l28 22M466 412l18 -20" stroke="#c4b5fd" stroke-width="4.500" stroke-linecap="round"/>` : "") + (kl("podst1") > 0 ? `<path d="M438 298Q456 316 452 338M448 300l22 -16" stroke="#c4b5fd" stroke-width="5" fill="none" stroke-linecap="round"/>` : "") + (kl("podst2") > 0 && !odc ? pean(500, 303, -70) : "");
    },
    porty() {
      const n = krok().pole === "porty" ? st.i : 4;
      return obloz(`${skora}<path d="M120 170Q270 60 400 92Q530 60 690 170" stroke="#b97f5c" stroke-width="7" fill="none" opacity=".5"/><ellipse cx="400" cy="328" rx="15" ry="11" fill="#a86a4a"/><ellipse cx="400" cy="326" rx="8" ry="5" fill="#7c4630"/><path d="M150 180Q260 110 380 130Q400 200 300 230Q200 250 150 180Z" fill="#8c2a28" opacity=".12"/><text x="196" y="160" font-size="15" font-family="Inter, sans-serif" fill="#4a2616">wątroba</text><text x="424" y="334" font-size="16" font-family="Inter, sans-serif" fill="#4a2616" font-weight="600">pępek</text>${[[400, 300], [400, 150], [300, 190], [220, 235]].slice(0, n).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < 2 ? 21 : 15}" fill="#26303c" stroke="#c4ced9" stroke-width="6"/><circle cx="${x}" cy="${y}" r="6" fill="#00d4ff"/>`).join("")}`);
    },
    kamera() {
      const k = krok(), un = ma("uniesiony") ? 2 : k.po === "uniesiony" ? st.i : 0, cz = ma("czysty"), odd = ma("oddzielony"), wor = ma("worek"), klP = k.po === "klipsyP" ? st.i : ma("klipsyP") ? 3 : 0, klT = k.po === "klipsyT" ? st.i : ma("klipsyT") ? 3 : 0, prz = ma("przewod"), tet = ma("tetnica");
      const klips = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-4" y="-15" width="8" height="30" rx="2" fill="#e8eef5" stroke="#5b6776" stroke-width="1.500"/></g>`;
      const pech = `<g transform="${odd ? "translate(24 92) rotate(18 480 205)" : ""}"><path d="M404 306Q396 268 424 236Q440 140 520 92Q580 70 588 128Q590 210 500 268Q446 330 404 306Z" fill="#3f8a63" stroke="#255c40" stroke-width="4"/><path d="M440 240Q462 160 530 116" stroke="#8fd3ae" stroke-width="11" fill="none" stroke-linecap="round" opacity=".7"/><path d="M470 270q50 -30 74 -84M452 250q30 -50 62 -70" stroke="#b63a3a" stroke-width="2.500" fill="none" opacity=".6"/></g>`;
      return `<rect width="800" height="500" fill="#04070d"/><clipPath id="kam"><circle cx="400" cy="250" r="242"/></clipPath><radialGradient id="ks" cx=".5" cy=".5" r=".55"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient><g clip-path="url(#kam)"><rect width="800" height="500" fill="#c98b6d"/><path d="M130 0H670V190Q600 120 540 190Q470 270 410 220Q330 170 130 236Z" fill="#7a2a24"/><path d="M160 60Q330 30 520 70M170 120Q300 96 400 130" stroke="#a34a3f" stroke-width="7" fill="none" opacity=".6"/>${odd ? `<path d="M424 236Q440 140 520 92Q560 84 560 120Q540 200 440 254Z" fill="#a5443a"/>` : ""}<path d="M140 470Q320 400 660 470V500H140Z" fill="#e7bd63"/><path d="M420 420Q520 370 640 400V500H400Z" fill="#dc9a8d" stroke="#b9695f" stroke-width="3"/>
        <path d="M232 170V500" stroke="#7d0d18" stroke-width="21"/><path d="M232 170V500" stroke="#d92d3a" stroke-width="15"/><path d="M270 150Q262 300 272 500" stroke="#4d6b1f" stroke-width="35" fill="none"/><path d="M270 150Q262 300 272 500" stroke="#9fb84a" stroke-width="27" fill="none"/><path d="M262 160Q254 300 264 490" stroke="#d3e38a" stroke-width="5" fill="none"/>
        ${prz ? `<path d="M272 370L334 341M366 326L404 308" stroke="#4d6b1f" stroke-width="21" stroke-linecap="round"/><path d="M272 370L334 341M366 326L404 308" stroke="#9fb84a" stroke-width="14" stroke-linecap="round"/>` : `<path d="M272 370L404 308" stroke="#4d6b1f" stroke-width="21"/><path d="M272 370L404 308" stroke="#9fb84a" stroke-width="14"/>`}
        ${tet ? `<path d="M236 249L308 258M346 263L410 271" stroke="#7d0d18" stroke-width="13" stroke-linecap="round"/><path d="M236 249L308 258M346 263L410 271" stroke="#e2404d" stroke-width="8" stroke-linecap="round"/>` : `<path d="M236 249L410 271" stroke="#7d0d18" stroke-width="13"/><path d="M236 249L410 271" stroke="#e2404d" stroke-width="8"/>`}
        ${wor ? `<path d="M400 330H540Q530 440 470 446Q410 440 400 330Z" fill="#cfe8fb" opacity=".85" stroke="#7fb3d6" stroke-width="4"/><path d="M428 350Q470 330 512 352Q500 420 470 424Q440 420 428 350Z" fill="#3f8a63" opacity=".6"/>` : pech}
        ${cz ? "" : `<path d="M296 236Q350 214 408 246Q424 290 402 320Q350 366 290 366Q276 300 296 236Z" fill="#edc562"/><g fill="#f8dd86">${[[316, 262, 18], [350, 250, 20], [386, 268, 17], [330, 300, 21], [370, 304, 20], [310, 336, 17], [344, 340, 16]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`}
        ${[[316, 349], [330, 342], [370, 324]].slice(0, klP).map(([x, y]) => klips(x, y, -25)).join("")}${[[286, 255], [300, 257], [350, 263]].slice(0, klT).map(([x, y]) => klips(x, y, 7)).join("")}${ma("nazwane") && !ma("oddzielony") ? `<g font-size="13" font-family="Inter, sans-serif" fill="#fff" font-weight="600" paint-order="stroke" stroke="#000" stroke-width="3"><text x="296" y="394">przewód pęcherzykowy</text><text x="290" y="232">tętnica</text></g>` : ""}
        ${un > 0 && !odd ? `<path d="M548 118L690 -20" stroke="#aeb9c5" stroke-width="12" stroke-linecap="round"/>` : ""}${un > 1 && !odd ? `<path d="M428 300L640 470" stroke="#aeb9c5" stroke-width="12" stroke-linecap="round"/>` : ""}<rect width="800" height="500" fill="url(#ks)"/></g><circle cx="400" cy="250" r="242" fill="none" stroke="#1b2636" stroke-width="5"/><text x="26" y="40" font-size="14" font-family="JetBrains Mono, monospace" fill="#8fa3bf">CAM 1</text>`;
    }
  };
  /* ---------- EKRANY ---------- */
  const krok = () => op.kroki[st.k];
  function menu() {
    clearInterval(zegar); st = null; op = null;
    ekran.innerHTML = `<div class="cards-grid sala-wybor">${operacje.map((o) => `<button type="button" class="panel info-card" data-op="${o.id}"><small>${o.poz} · ${o.czas}</small><b>${o.n}</b><span>${o.opis}</span>${wyniki[o.id] ? `<em>Najlepszy wynik: ${wyniki[o.id]}%</em>` : ""}</button>`).join("")}</div>
      <p class="zrodlo odstep">To uproszczona symulacja do nauki kolejności i nazw. Nie uczy prawdziwej techniki operacyjnej i nie zastępuje szkolenia pod okiem chirurga.</p>`;
  }
  function start(id) {
    op = operacje.find((o) => o.id === id); st = { k: 0, i: 0, n: null, po: new Set(), prec: [], wied: [], narz: 0, krew: 0, od: Date.now(), msg: null, odp: null, wyb: new Set(), slad: null, tryb: $("salaEgz")?.checked ? "egz" : "pom", tasca: {} };
    ekran.innerHTML = `<div class="sala"><div class="sala-lewa"><div class="sala-monitor"><span>HR <b id="sHr"></b></span><span>RR <b id="sBp"></b></span><span>SpO₂ <b id="sSp"></b></span><span>Krew <b id="sKr"></b></span><span>Czas <b id="sCz"></b></span></div>
        <div class="sala-pole"><svg id="salaSvg" viewBox="0 0 800 500" role="img" aria-label="Pole operacyjne"><g id="sObraz"></g><g id="sCele"></g><path id="sSlad" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g id="sNarz" pointer-events="none"></g></svg></div><div class="sala-taca" id="sTaca" role="group" aria-label="Narzędzia"></div></div>
      <div class="panel sala-bok"><div id="sKrok" aria-live="polite"></div><div class="filters odstep"><button type="button" class="btn" data-s="menu">Zakończ</button><button type="button" class="btn" data-s="od-nowa">Od nowa</button></div></div></div>`;
    $("sTaca").innerHTML = op.taca.map((n) => `<button type="button" class="btn" data-n="${n}">${ikona(n)}<span>${NARZ_OP[n][0]}</span></button>`).join("");
    podepnij(); clearInterval(zegar); zegar = setInterval(() => { if (!$("sCz")) return clearInterval(zegar); monitor(); }, 1000); rysuj(); ekran.scrollIntoView({ block: "start" });
  }
  function monitor() {
    const a = krok()?.alarm && st.odp == null, s = Math.floor((Date.now() - st.od) / 1000), hr = a ? 128 : op.tetno + Math.min(20, Math.round(st.krew / 12)), b = a ? [84, 50] : [op.cisn[0] - Math.min(20, Math.round(st.krew / 12)), op.cisn[1]];
    $("sHr").textContent = hr + (s % 3 ? 0 : 1); $("sBp").textContent = b.join("/"); $("sSp").textContent = (a ? 95 : 99) + "%"; $("sKr").textContent = `${st.krew + (a ? 240 : 0)} ml`; $("sCz").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; document.querySelector(".sala-monitor").classList.toggle("alarm", !!a);
  }
  const ostPole = () => { for (let i = st.k; i >= 0; i--) if (op.kroki[i].pole) return op.kroki[i].pole; return op.kroki.find((x) => x.pole).pole; };
  function rysuj() {
    const k = krok(), pole = k.pole || ostPole(), pom = st.tryb === "pom", tasuje = st.tasca[st.k] ||= k.typ === "pyt" ? tasuj(k.o) : k.typ === "lista" ? tasuj([...k.tak, ...k.nie]) : 0;
    $("sObraz").innerHTML = POLA[pole](); $("sSlad").setAttribute("d", "");
    const cel = k.typ === "punkty" ? k.p[st.i] : null, gotowe = st.odp != null;
    $("sCele").innerHTML = gotowe ? "" : cel && pom && !k.ukryj ? `<circle class="cel" cx="${cel[0]}" cy="${cel[1]}" r="17"/><circle cx="${cel[0]}" cy="${cel[1]}" r="4" fill="#00d4ff"/>` : k.typ === "linia" ? `<path class="prowadnica" d="M${k.l[0]} ${k.l[1]}L${k.l[2]} ${k.l[3]}" ${pom ? "" : 'opacity="0"'}/><circle class="cel" cx="${k.l[0]}" cy="${k.l[1]}" r="14"/>` : "";
    $("sTaca").querySelectorAll("[data-n]").forEach((b) => { b.classList.toggle("active", b.dataset.n === st.n); b.classList.toggle("podp", pom && !!k.n && k.n === b.dataset.n && st.n !== k.n); });
    const ile = op.kroki.length; let h = `<div class="sala-postep"><i style="width:${(st.k / ile) * 100}%"></i></div><small class="zrodlo">Krok ${st.k + 1} z ${ile}</small><h3>${k.t}</h3>`;
    if (st.k === 0 && !gotowe) h += `<p class="sala-pacjent">${op.pacjent}</p>`;
    if (k.typ === "pyt") h += `<p>${k.q}</p><div class="quiz-options jedna">${tasuje.map((o) => `<button type="button" class="quiz-option${gotowe ? (o === k.o[0] ? " correct" : o === st.odp ? " wrong" : "") : ""}" data-odp="${esc(o)}" ${gotowe ? "disabled" : ""}>${o}</button>`).join("")}</div>`;
    if (k.typ === "lista") h += `<p>${k.q}</p><div class="sala-lista">${tasuje.map((o) => `<label class="${gotowe ? (k.tak.includes(o) ? "dobre" : st.wyb.has(o) ? "zle" : "") : ""}"><input type="checkbox" data-poz="${esc(o)}" ${st.wyb.has(o) ? "checked" : ""} ${gotowe ? "disabled" : ""}><span>${o}</span></label>`).join("")}</div>${gotowe ? "" : `<button type="button" class="btn active" data-s="sprawdz">Sprawdź</button>`}`;
    if (k.n) h += `<p>${k.d}</p>${gotowe ? "" : `<p class="sala-zadanie">${st.n === k.n ? (k.typ === "linia" ? "Przytrzymaj i przeciągnij od kółka do końca." : `Kliknij miejsce${k.p.length > 1 ? ` (${st.i + 1} z ${k.p.length})` : ""}.`) : pom ? `Weź narzędzie: <b>${NARZ_OP[k.n][0]}</b>.` : "Wybierz właściwe narzędzie."}</p>`}`;
    if (gotowe && k.w) h += `<p class="sala-wyj"><b>${st.odp === true || st.odp === k.o?.[0] ? "Dobrze." : "Nie tym razem."}</b> ${k.w}</p>`;
    if (st.msg) h += `<p class="sala-msg">${st.msg}</p>`;
    if (gotowe) h += `<button type="button" class="btn active" data-s="dalej">${st.k + 1 < ile ? "Dalej" : "Zakończ operację"}</button>`;
    else if (k.n) h += `<button type="button" class="sala-pomin" data-s="pomin">Zrób ten krok za mnie</button>`;
    $("sKrok").innerHTML = h; monitor(); if (!st.n) $("sNarz").innerHTML = "";
  }
  function zakoncz() {
    clearInterval(zegar); const p = Math.round(sr(st.prec)), w = Math.round(sr(st.wied)), kara = Math.min(20, st.narz * 3), razem = Math.max(0, Math.round(p * .45 + w * .55 - kara)), s = Math.round((Date.now() - st.od) / 1000); if (razem > (wyniki[op.id] || 0)) { wyniki[op.id] = razem; magazyn.zapisz("sala", wyniki); } zanotujAktywnosc();
    const bledy = st.bledy || [];
    ekran.innerHTML = `<div class="panel sala-koniec"><small class="zrodlo">${op.n}</small><h3>${razem >= 85 ? "Świetna operacja" : razem >= 60 ? "Pacjent bezpieczny, jest co poprawić" : "Trzeba poćwiczyć"}</h3><div class="plan-row sala-wyn">${[["Wynik", razem + "%"], ["Precyzja", p + "%"], ["Wiedza", w + "%"], ["Złe narzędzie", st.narz + "×"], ["Utrata krwi", st.krew + " ml"], ["Czas", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`]].map(([a, b]) => `<div class="vital-card"><span>${a}</span><strong>${b}</strong></div>`).join("")}</div>
      ${bledy.length ? `<h4>Do powtórki</h4><ul class="bullet-list">${bledy.map((b) => `<li><b>${b.t}.</b> ${b.w}</li>`).join("")}</ul>` : "<p>Wszystkie pytania dobrze.</p>"}<h4>Przebieg operacji</h4><ol class="kroki">${op.kroki.map((k) => `<li>${k.t}</li>`).join("")}</ol><p class="zrodlo">Źródła: ${op.zrodla.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(", ")}</p>
      <div class="filters"><button type="button" class="btn active" data-s="od-nowa">Operuj jeszcze raz</button><button type="button" class="btn" data-s="menu">Inne operacje</button><button type="button" class="btn" data-s="notatka">Do notatek</button></div></div>`; ekran.scrollIntoView({ block: "start" });
  }
  /* ---------- DZIAŁANIE ---------- */
  function dalej() { const k = krok(); if (k.po) st.po.add(k.po); st.k++; st.i = 0; st.odp = null; st.msg = null; st.wyb = new Set(); if (st.k >= op.kroki.length) { st.k--; return zakoncz(); } if (krok().n !== st.n) st.n = null; rysuj(); }
  const blad = (t, krew = 0) => { st.msg = t; st.krew += krew; rysuj(); };
  const zapamietajBlad = (k) => (st.bledy ||= []).push({ t: k.t, w: k.w });
  function punkt(x, y) {
    const k = krok(); if (st.odp != null || k.typ !== "punkty" && k.typ !== "linia") return;
    if (!st.n) return blad("Najpierw weź narzędzie z tacy.");
    if (st.n !== k.n) { st.narz++; return blad(`Instrumentariuszka: „Na pewno ${NARZ_OP[st.n][0].toLowerCase()}?”`); }
    if (k.typ === "linia") return;
    const [cx, cy] = k.p[st.i], od = Math.hypot(x - cx, y - cy), r = k.r * (st.tryb === "egz" ? 1.35 : 1), z = (k.zle || []).find(([a, b, q]) => Math.abs(x - a) < q && Math.abs(y - b) < 130 && od > r);
    if (z) { st.prec.push(0); return blad(z[3], 5); }
    if (od > r) { st.prec.push(30); return blad("To nie tutaj. Spróbuj bliżej właściwego miejsca.", 5); }
    st.prec.push(Math.round(100 - Math.max(0, od - 6) / r * 55)); st.msg = null; st.i++; if (st.i >= k.p.length) st.odp = true, k.po && st.po.add(k.po), st.i = k.p.length; rysuj(); if (st.odp === true && !k.w) setTimeout(() => { if (st && krok() === k && st.odp === true) dalej(); }, 750);
  }
  function podepnij() {
    const svg = $("salaSvg"), gdzie = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
    svg.addEventListener("pointermove", (e) => { const [x, y] = gdzie(e); if (st.n && e.pointerType !== "touch") $("sNarz").innerHTML = `<g transform="translate(${x} ${y}) rotate(38) scale(.78) translate(-204 -45)"><g fill="none" stroke="#04070d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".45">${NARZ_OP[st.n][1]}</g><g fill="none" stroke="#dfe7f0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${NARZ_OP[st.n][1]}</g></g>`;
      if (!st.slad) return; const k = krok(), [x1, y1, x2, y2] = k.l, L = Math.hypot(x2 - x1, y2 - y1), t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (L * L), od = Math.abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / L;
      st.slad.pkt.push([x, y]); st.slad.od.push(od); $("sSlad").setAttribute("d", "M" + st.slad.pkt.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")); $("sSlad").setAttribute("stroke", k.n === "hak" ? "#2b1408" : "#b3121f"); $("sSlad").setAttribute("stroke-width", 6);
      if (od > 46) { st.slad = null; st.prec.push(20); return blad("Zjechało poza linię. Wróć do kółka i spróbuj spokojniej.", 15); }
      if (t > .93) { const d = sr(st.slad.od); st.slad = null; st.prec.push(Math.round(Math.max(30, 100 - Math.max(0, d - 3) * 5))); st.msg = null; st.odp = true; if (k.po) st.po.add(k.po); if (k.n === "skalpel") st.krew += 10; rysuj(); setTimeout(() => { if (st && krok() === k && st.odp === true) dalej(); }, 750); } });
    svg.addEventListener("pointerleave", () => { $("sNarz").innerHTML = ""; });
    svg.addEventListener("pointerdown", (e) => { const [x, y] = gdzie(e), k = krok(); if (k.typ === "linia" && st.n === k.n && st.odp == null) { e.preventDefault(); if (Math.hypot(x - k.l[0], y - k.l[1]) > 34) return blad("Zacznij od kółka."); svg.setPointerCapture?.(e.pointerId); st.msg = null; st.slad = { pkt: [[x, y]], od: [] }; } else punkt(x, y); });
    ["pointerup", "pointercancel"].forEach((t) => svg.addEventListener(t, () => { if (st?.slad) { st.slad = null; blad("Linia nie jest skończona. Zacznij jeszcze raz od kółka."); } }));
  }
  $("sala").addEventListener("change", (e) => { const o = e.target.dataset?.poz; if (o && st) e.target.checked ? st.wyb.add(o) : st.wyb.delete(o); if (e.target.id === "salaEgz" && st && $("sKrok")) { st.tryb = e.target.checked ? "egz" : "pom"; rysuj(); } });
  $("sala").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.op) return start(d.op); if (d.s === "menu") return menu(); if (d.s === "od-nowa") return start(op.id);
    if (d.s === "notatka") return dodajNotatke(`Operacja: ${op.n}`, "chirurgia", op.kroki.map((k, i) => `${i + 1}. ${k.t}${k.n ? ` (${NARZ_OP[k.n][0].toLowerCase()})` : ""}\n   ${k.d || k.w}`).join("\n")); if (!st) return; const k = krok();
    if (d.n) { st.n = st.n === d.n ? null : d.n; st.msg = null; rysuj(); $("sTaca").querySelector(`[data-n="${d.n}"]`)?.focus({ preventScroll: true }); if (innerWidth < 900 && st.n) $("salaSvg").scrollIntoView({ block: "center" }); }
    if (d.odp != null && st.odp == null) { st.odp = d.odp; const ok = d.odp === k.o[0]; st.wied.push(ok ? 100 : 0); if (!ok) { zapamietajBlad(k); if (k.alarm) st.krew += 300; } if (k.alarm) st.krew += 60; rysuj(); $("sKrok").querySelector('[data-s="dalej"]')?.focus({ preventScroll: true }); }
    if (d.s === "sprawdz") { const zle = [...k.tak.filter((x) => !st.wyb.has(x)), ...k.nie.filter((x) => st.wyb.has(x))].length; st.wied.push(Math.max(0, 100 - zle * 25)); st.odp = zle === 0 ? true : "blad"; if (zle) zapamietajBlad(k); rysuj(); $("sKrok").querySelector('[data-s="dalej"]')?.focus({ preventScroll: true }); }
    if (d.s === "dalej") dalej(); if (d.s === "pomin") { st.prec.push(40); dalej(); }
  });
  menu(); window.novaSala = { start, stan: () => st, op: () => op };
})();
