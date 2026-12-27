/* WIRTUALNE LABORATORIUM: każde stanowisko ma przycisk „Od nowa” */
const LABY = { stol: "Stół z odczynnikami", miar: "Miareczkowanie", spek: "Spektrofotometr", prob: "Próby w probówce", krwi: "Grupy krwi", gram: "Barwienie Grama", osmo: "Krwinka w roztworze", gaz: "pH krwi" };
$("labTryb").innerHTML = Object.entries(LABY).map(([k, n], i) => `<button type="button" class="chip${i ? "" : " active"}" data-stan="${k}">${n}</button>`).join("");
$("labTryb").addEventListener("click", (e) => { const b = e.target.closest("[data-stan]"); if (!b) return; $("labTryb").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b)); Object.keys(LABY).forEach((k) => { $("lab-" + k).hidden = k !== b.dataset.stan; }); });

/* ---------- PROBÓWKA ---------- */
(() => {
  const PROBKI = { skrobia: ["Kleik skrobiowy", "#eef2f7"], glukoza: ["Roztwór glukozy", "#dbeafe"], bialko: ["Białko jaja", "#fef9c3"], sacharoza: ["Roztwór sacharozy", "#dbeafe"], olej: ["Olej roślinny", "#fde047"], watroba: ["Miazga wątroby", "#8f3d2e"], woda: ["Woda", "#cfe8fb"], ocet: ["Ocet (kwas octowy)", "#e5efe0"], mydlo: ["Roztwór mydła", "#e8f0f5"] };
  const ODCZ = { lugol: ["Płyn Lugola", "#b45309"], benedict: ["Odczynnik Benedicta", "#38bdf8"], biuret: ["Odczynnik biuretowy", "#7dd3fc"], h2o2: ["Woda utleniona 3%", "#e0f2fe"], soda: ["Soda oczyszczona", "#f8fafc"], kapusta: ["Wywar z czerwonej kapusty", "#8b5cf6"], amylaza: ["Amylaza ślinowa", "#e2e8f0"], sudan: ["Sudan III", "#f97316"], etanol: ["Etanol 96%", "#e0f2fe"] };
  let z, zag = null;
  const ma = (k) => z.s.includes(k) || z.o.includes(k), pr = (k) => z.s.includes(k);
  function wynik() {
    const w = { kol: z.s.length ? PROBKI[z.s[0]][1] : z.o.length ? ODCZ[z.o[z.o.length - 1]][1] : null, bab: 0, osad: null, warstwa: null, t: [] };
    const bezSkrobi = pr("skrobia") && z.o.includes("amylaza") && z.strawione, cukier = pr("glukoza") || bezSkrobi;
    if (!z.s.length && !z.o.length) return w;
    if (z.s.includes("olej") && z.s.length + z.o.length > 1 && !(z.s.length === 1 && z.o.every((o) => o === "sudan"))) { if (pr("mydlo") && z.wym) { w.kol = "#f3ecc2"; w.t.push("Mydło rozbiło olej na drobne krople (emulsja). Tak samo działają sole żółciowe w dwunastnicy."); } else { w.warstwa = "#fde047"; w.t.push("Olej pływa na wierzchu: tłuszcze są hydrofobowe."); } }
    if (ma("lugol")) { if (pr("skrobia") && !bezSkrobi) { w.kol = z.gor ? "#c9a46b" : "#1e1b4b"; w.t.push(z.gor ? "Po ogrzaniu granat znika: helisa amylozy się rozluźnia i oddaje jod. Po ostudzeniu wraca." : "Granatowy kolor: jod wszedł do helisy amylozy. Wykryto skrobię."); } else { w.kol = "#b9772b"; w.t.push(bezSkrobi ? "Brak granatu: amylaza rozłożyła skrobię na maltozę." : "Kolor jodyny bez zmian: nie ma skrobi."); } }
    if (ma("benedict")) { if (!z.gor) { w.kol = "#38a3d8"; w.t.push("Niebieski roztwór jonów Cu²⁺. Ta reakcja wymaga ogrzania."); } else if (cukier) { w.kol = "#c2410c"; w.osad = "#9a3412"; w.t.push("Ceglasty osad Cu₂O: wykryto cukier redukujący. Dawniej tak badano cukromocz."); } else { w.kol = "#38a3d8"; w.t.push(pr("sacharoza") ? "Bez zmian: sacharoza nie jest cukrem redukującym." : "Bez zmian: brak cukru redukującego."); } }
    if (ma("biuret")) { if (pr("bialko") || pr("watroba")) { w.kol = "#7c3aed"; w.t.push("Fiolet: jony Cu²⁺ tworzą kompleks z wiązaniami peptydowymi. Tą metodą oznacza się białko całkowite w surowicy."); } else { w.kol = "#7dd3fc"; w.t.push("Kolor niebieski: brak białka."); } }
    if (ma("h2o2") && pr("watroba")) { if (z.gor) w.t.push("Prawie brak pęcherzyków: ogrzanie zdenaturowało katalazę."); else { w.bab = 3; w.t.push("Burzliwe pienienie: katalaza rozkłada H₂O₂ na wodę i tlen."); } }
    if (ma("soda") && pr("ocet")) { w.bab = 3; w.t.push("Uwalnia się CO₂: NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂. Tak wodorowęglan buforuje kwasy we krwi."); }
    if (ma("kapusta")) { const kw = pr("ocet"), zas = ma("soda") || pr("mydlo"); w.kol = kw && !zas ? "#e11d48" : zas && !kw ? "#0d9488" : "#8b5cf6"; w.t.push(kw && !zas ? "Czerwień: odczyn kwaśny." : zas && !kw ? "Zieleń morska: odczyn zasadowy." : kw && zas ? "Kwas i zasada się zobojętniły: kolor wraca do fioletu." : "Fiolet: odczyn obojętny."); }
    if (ma("sudan")) { if (pr("olej")) { w.t.push("Tłuszcz zabarwił się na pomarańczowo: Sudan III rozpuszcza się w lipidach. Tak szuka się tłuszczu w stolcu."); if (w.warstwa) w.warstwa = "#ea580c"; else w.kol = "#ea580c"; } else w.t.push("Barwnik się nie rozpuszcza: brak tłuszczu."); }
    if (pr("bialko") && (z.gor || ma("etanol") || pr("ocet"))) { w.osad = "#ffffff"; if (!ma("biuret")) w.kol = "#f5f5f4"; w.t.push(`Białko się ścięło: ${z.gor ? "temperatura" : ma("etanol") ? "alkohol" : "kwas"} niszczy strukturę trzeciorzędową. To denaturacja.`); }
    if (ma("amylaza") && pr("skrobia") && !ma("lugol") && !ma("benedict")) w.t.push(z.strawione ? "Amylaza strawiła skrobię. Sprawdź to płynem Lugola albo Benedictem." : z.gor ? "Ogrzanie zniszczyło enzym, skrobia została." : "Poczekaj: kliknij „Odczekaj 10 minut w 37 °C”.");
    if (!w.t.length) w.t.push(z.s.length && z.o.length ? "Nic się nie dzieje. Brak reakcji to też wynik." : z.s.length ? "Teraz dodaj odczynnik." : "Teraz dodaj próbkę.");
    return w;
  }
  function rysuj() {
    const w = wynik(), ile = Math.min(6, z.s.length * 1.7 + z.o.length * .8), h = ile * 38, y = 330 - h, tajna = zag && !zag.odp;
    if (zag && w.t.length) w.kol = z.o.length ? w.kol : "#e8edf3";
    $("probObraz").innerHTML = `<svg viewBox="0 0 260 420" role="img" aria-label="Probówka"><defs><clipPath id="prob"><path d="M92 40V318a38 38 0 0 0 76 0V40Z"/></clipPath></defs>${z.gor ? `<path class="plomien" d="M130 420c-26-8-22-32-6-46 2 12 8 12 8 2 16 12 24 36-2 44Z" fill="#f59e0b"/>` : ""}<g clip-path="url(#prob)">${w.kol ? `<rect class="ciecz" x="88" y="${y}" width="84" height="${h + 40}" fill="${w.kol}"/>` : ""}${w.warstwa ? `<rect x="88" y="${y - 22}" width="84" height="26" fill="${w.warstwa}"/>` : ""}${w.osad ? `<path d="M88 ${322 - (z.gor ? 10 : 0)}q42-18 84 0v50h-84Z" fill="${w.osad}"/>` : ""}${w.bab ? Array.from({ length: 22 }, (_, i) => `<circle class="babel" style="animation-delay:${-(i * .17).toFixed(2)}s" cx="${98 + ((i * 29) % 64)}" cy="${345}" r="${3 + (i % 4)}" fill="none" stroke="#fff" stroke-width="1.6"/>`).join("") + `<ellipse cx="130" cy="${y}" rx="40" ry="13" fill="#fff" opacity=".85"/>` : ""}</g><path d="M86 34h88M92 36V318a38 38 0 0 0 76 0V36" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><path d="M104 60V300" stroke="#fff" stroke-width="4" opacity=".25" stroke-linecap="round"/></svg>`;
    $("probOpis").innerHTML = `<h4>W probówce</h4><p>${[...(tajna ? ["Nieznana próbka"] : z.s.map((k) => PROBKI[k][0])), ...z.o.map((k) => ODCZ[k][0]), z.gor ? "ogrzana" : "", z.strawione ? "po 10 min w 37 °C" : ""].filter(Boolean).join(" + ") || "Pusto. Zacznij od próbki."}</p><h4>Obserwacja</h4>${w.t.map((t) => `<p>${tajna ? t.split(":")[0] + "." : t}</p>`).join("")}${zag ? `<h4>Co było w probówce?</h4><div class="filters">${["skrobia", "glukoza", "bialko", "olej", "sacharoza"].map((k) => `<button type="button" class="chip${zag.odp ? (k === zag.k ? " active" : "") : ""}" data-zg="${k}">${PROBKI[k][0]}</button>`).join("")}</div>${zag.odp ? `<p><b>${zag.odp === zag.k ? "Dobrze!" : "Nie, to: " + PROBKI[zag.k][0] + "."}</b></p>` : ""}` : ""}`;
    document.querySelectorAll("[data-pr]").forEach((b) => { b.classList.toggle("active", !tajna && z.s.includes(b.dataset.pr)); b.disabled = !!zag; }); document.querySelectorAll("[data-od]").forEach((b) => b.classList.toggle("active", z.o.includes(b.dataset.od)));
    $("probGrzej").classList.toggle("active", z.gor);
  }
  const nowa = () => { z = { s: [], o: [], gor: false, wym: false, strawione: false }; };
  const przyc = (o, a) => Object.entries(o).map(([k, [n, c]]) => `<button type="button" class="btn odczynnik" data-${a}="${k}"><i style="background:${c}"></i>${n}</button>`).join("");
  $("probProbki").innerHTML = przyc(PROBKI, "pr"); $("probOdcz").innerHTML = przyc(ODCZ, "od");
  $("lab-prob").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.pr && !z.s.includes(d.pr)) { if (z.s.length > 2) return komunikat("Probówka jest pełna. Kliknij „Od nowa”."); z.s.push(d.pr); z.wym = false; }
    if (d.od && !z.o.includes(d.od)) { if (z.o.length > 3) return komunikat("Probówka jest pełna. Kliknij „Od nowa”."); z.o.push(d.od); z.wym = false; }
    if (b.id === "probGrzej") z.gor = !z.gor; if (b.id === "probMiesz") { z.wym = true; komunikat("Wymieszano"); }
    if (b.id === "probCzekaj") { if (z.o.includes("amylaza") && z.s.includes("skrobia") && !z.gor) z.strawione = true; else komunikat("Czas minął, ale nic się nie zmieniło."); }
    if (b.id === "probReset") { zag = null; nowa(); } if (b.id === "probWyplucz") { const k = zag?.k; nowa(); if (k && !zag.odp) z.s = [k]; else zag = null; }
    if (b.id === "probZagadka") { nowa(); zag = { k: ["skrobia", "glukoza", "bialko", "olej", "sacharoza"][Math.floor(Math.random() * 5)] }; z.s = [zag.k]; }
    if (b.id === "probNot") dodajNotatke("Doświadczenie: " + ([...z.s.map((k) => PROBKI[k][0]), ...z.o.map((k) => ODCZ[k][0])].join(" + ") || "pusta probówka"), "laboratorium", wynik().t.join("\n"));
    if (d.zg && !zag.odp) { zag.odp = d.zg; zanotujAktywnosc(); }
    rysuj();
  });
  nowa(); rysuj();
})();

/* ---------- GRUPY KRWI ---------- */
(() => {
  let g, uz, odp;
  const los = () => { const r = Math.random(); g = { abo: r < .33 ? "0" : r < .71 ? "A" : r < .9 ? "B" : "AB", d: Math.random() < .83 }; uz = {}; odp = null; };
  const reag = (k) => (k === "D" ? g.d : g.abo.includes(k)), nazwa = (a, d) => a + (d ? " Rh+" : " Rh−"), WSZ = ["0", "A", "B", "AB"].flatMap((a) => [[a, true], [a, false]]);
  function rysuj() {
    $("krwiPlytka").innerHTML = ["A", "B", "D"].map((k) => { const jest = uz[k], agl = jest && reag(k); return `<button type="button" class="dolek" data-sur="${k}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#f1f5f9"/><circle cx="60" cy="60" r="44" fill="${agl ? "#fbd5d5" : "#c81e2b"}"/>${agl ? Array.from({ length: 26 }, (_, i) => `<circle cx="${60 + Math.cos(i * 2.4) * (6 + i * 1.35)}" cy="${60 + Math.sin(i * 2.4) * (6 + i * 1.35)}" r="${3 + (i % 3) * 1.6}" fill="#8f0f1c"/>`).join("") : ""}</svg><b>anty-${k}</b><small>${jest ? (agl ? "aglutynacja" : "brak reakcji") : "kliknij, aby dodać"}</small></button>`; }).join("");
    const pelne = uz.A && uz.B && uz.D, biorca = g.abo;
    const zgodni = WSZ.filter(([a, d]) => [...a.replace("0", "")].every((x) => biorca.includes(x)) && (g.d || !d)).map((x) => nazwa(...x));
    $("krwiOpis").innerHTML = pelne ? `<h4>Jaka to grupa?</h4><div class="filters">${WSZ.map((x) => { const n = nazwa(...x), ok = n === nazwa(g.abo, g.d); return `<button type="button" class="chip${odp && ok ? " active" : ""}" data-gr="${n}" ${odp ? "disabled" : ""}>${n}</button>`; }).join("")}</div>${odp ? `<p><b>${odp === nazwa(g.abo, g.d) ? "Dobrze!" : `To ${nazwa(g.abo, g.d)}.`}</b> Aglutynacja oznacza, że antygen jest na krwince.</p><h4>Krwinki, które może dostać ten pacjent</h4><p>${zgodni.join(", ")}</p><p>Przed przetoczeniem zawsze wykonuje się próbę zgodności. Osocze działa odwrotnie: uniwersalne jest osocze AB.</p>` : ""}` : `<p>Dodaj wszystkie trzy surowice do kropli krwi pacjenta.</p>`;
  }
  $("lab-krwi").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sur) uz[b.dataset.sur] = true; if (b.dataset.gr) { odp = b.dataset.gr; zanotujAktywnosc(); } if (b.id === "krwiNowy") los(); if (b.id === "krwiReset") { uz = {}; odp = null; } rysuj(); });
  los(); rysuj();
})();

/* ---------- GRAM ---------- */
(() => {
  const B = { "Staphylococcus aureus": [1, "grona"], "Streptococcus pneumoniae": [1, "dwoinki"], "Escherichia coli": [0, "pałeczki"], "Neisseria meningitidis": [0, "dwoinki"], "Bacillus cereus": [1, "laseczki"] };
  const K = { fiolet: "Fiolet krystaliczny", lugol: "Płyn Lugola", alkohol: "Alkohol (odbarwienie)", safranina: "Safranina" }; let kr = [], bk = "Staphylococcus aureus";
  function stan() {
    let f = 0, zw = 0, s = 0; for (const k of kr) { if (k === "fiolet") f = 1; if (k === "lugol" && f) zw = 1; if (k === "alkohol") { if (!(B[bk][0] && zw)) f = 0; } if (k === "safranina") s = 1; } return { f, zw, s };
  }
  function rysuj() {
    const { f, s } = stan(), dod = B[bk][0], kol = f ? "#5b21b6" : s ? "#ec4899" : "#dfe7ee", ks = B[bk][1], pkt = Array.from({ length: 16 }, (_, i) => [150 + Math.cos(i * 2.4) * (18 + i * 6.6), 150 + Math.sin(i * 2.4) * (18 + i * 6.6), i * 47]);
    const ob = pkt.map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${ks === "grona" ? [[0, 0], [9, 3], [3, 10], [-7, 5], [-3, -8], [8, -7]].map(([q, w]) => `<circle cx="${q}" cy="${w}" r="5"/>`).join("") : ks === "dwoinki" ? `<ellipse cx="-5" rx="5" ry="6"/><ellipse cx="6" rx="5" ry="6"/>` : `<rect x="${ks === "laseczki" ? -16 : -10}" y="-4" width="${ks === "laseczki" ? 32 : 20}" height="8" rx="4"/>`}</g>`).join("");
    $("gramObraz").innerHTML = `<svg viewBox="0 0 300 300" role="img" aria-label="Pole widzenia mikroskopu"><circle cx="150" cy="150" r="142" fill="#f8fafc" stroke="#0b1220" stroke-width="12"/><g fill="${kol}" stroke="${kol === "#dfe7ee" ? "#cbd5e1" : "none"}">${ob}</g></svg>`;
    document.querySelectorAll("[data-gram]").forEach((b) => { b.disabled = kr.includes(b.dataset.gram); });
    const kon = kr.length === 4, ok = kr.join() === "fiolet,lugol,alkohol,safranina";
    $("gramOpis").innerHTML = `<h4>Wykonane kroki</h4><p>${kr.map((k) => K[k]).join(" → ") || "Wybierz pierwszy odczynnik."}</p>${kon ? `<p><b>${ok ? "Kolejność prawidłowa." : "Zła kolejność, wynik jest niewiarygodny."}</b> ${ok ? `${bk}: ${dod ? "Gram-dodatnia, fioletowa. Gruby peptydoglikan zatrzymał kompleks fioletu z jodem." : "Gram-ujemna, różowa. Alkohol rozpuścił błonę zewnętrzną i wypłukał fiolet."} Kształt: ${ks}.` : "Poprawnie: fiolet, Lugol, alkohol, safranina."}</p>` : ""}`;
  }
  $("gramBakt").innerHTML = Object.keys(B).map((b) => `<option>${b}</option>`).join(""); $("gramKroki").innerHTML = tasuj(Object.keys(K)).map((k) => `<button type="button" class="btn" data-gram="${k}">${K[k]}</button>`).join("");
  $("gramBakt").addEventListener("change", (e) => { bk = e.target.value; kr = []; rysuj(); });
  $("lab-gram").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.gram) kr.push(b.dataset.gram); if (b.id === "gramReset") kr = []; rysuj(); }); rysuj();
})();

/* ---------- OSMOZA ---------- */
(() => {
  function rysuj() {
    const n = +$("osmoNacl").value, liza = n < .45, v = Math.max(.55, Math.min(1.6, .4 + .6 * (.9 / Math.max(n, .35)))), r = 62 * Math.cbrt(v), kurcz = n > 1.4;
    const krw = kurcz ? `<path d="${Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 2 * Math.PI, q = i % 4 < 2 ? r * 1.02 : r * .8; return (i ? "L" : "M") + (150 + q * Math.cos(a)).toFixed(1) + " " + (130 + q * Math.sin(a)).toFixed(1); }).join("")}Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3" stroke-linejoin="round"/>` : liza ? `<circle cx="150" cy="130" r="80" fill="none" stroke="#fca5a5" stroke-width="3" stroke-dasharray="16 10"/>` : `<circle cx="150" cy="130" r="${r}" fill="#dc2626" stroke="#991b1b" stroke-width="3"/><circle cx="150" cy="130" r="${r * (n < .75 ? .12 : .4)}" fill="#f87171" opacity=".7"/>`;
    const dir = n < .85 ? 1 : n > .95 ? -1 : 0, st = liza ? "" : [0, 1, 2, 3].map((i) => dir ? `<path transform="rotate(${i * 90} 150 130)" d="${dir > 0 ? "M150 16V46" : "M150 46V16"}" stroke="#38bdf8" stroke-width="5" marker-end="url(#os)"/>` : "").join("");
    $("osmoObraz").innerHTML = `<svg viewBox="0 0 300 260" role="img" aria-label="Erytrocyt w roztworze NaCl"><defs><marker id="os" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#38bdf8"/></marker></defs><rect width="300" height="260" rx="14" fill="${liza ? "#7f1d1d" : "#12314d"}"/>${krw}${st}</svg>`;
    $("osmoT").textContent = `${n.toFixed(2).replace(".", ",")}% NaCl · ok. ${Math.round(n * 308 / .9)} mOsm/l`;
    $("osmoOpis").innerHTML = `<h3>${liza ? "Hemoliza" : n < .85 ? "Roztwór hipotoniczny" : n <= .95 ? "Roztwór izotoniczny" : "Roztwór hipertoniczny"}</h3><p>${liza ? "Woda wpłynęła do krwinki, błona pękła. Dlatego nie podaje się dożylnie czystej wody. W sferocytozie krwinki pękają już przy wyższym stężeniu soli." : n < .85 ? "Woda wpływa do komórki i krwinka pęcznieje. Podobnie obrzęka mózg w ostrej hiponatremii." : n <= .95 ? "Woda przepływa w obie strony tak samo. To sól fizjologiczna 0,9%." : "Woda wypływa z komórki. 3% NaCl wykorzystuje się w obrzęku mózgu i ciężkiej hiponatremii, pod ścisłą kontrolą."}</p>`;
  }
  $("osmoNacl").addEventListener("input", rysuj); $("osmoReset").addEventListener("click", () => { $("osmoNacl").value = .9; rysuj(); }); rysuj();
})();

/* ---------- GAZOMETRIA ---------- */
(() => {
  function rysuj() {
    const co2 = +$("gazCo2").value, h = +$("gazHco3").value, ph = 6.1 + Math.log10(h / (.0301 * co2)), kw = ph < 7.35, zas = ph > 7.45, odd = co2 > 45, hip = co2 < 35, niski = h < 22, wys = h > 26;
    const r = kw ? (odd && niski ? "Kwasica mieszana" : odd ? "Kwasica oddechowa" + (wys ? ", częściowo wyrównana przez nerki" : "") : "Kwasica metaboliczna" + (hip ? ", płuca próbują ją wyrównać" : "")) : zas ? (hip && wys ? "Zasadowica mieszana" : hip ? "Zasadowica oddechowa" + (niski ? ", częściowo wyrównana" : "") : "Zasadowica metaboliczna" + (odd ? ", płuca próbują ją wyrównać" : "")) : (odd || hip || niski || wys ? "pH w normie, ale zaburzenie jest wyrównane lub mieszane" : "Prawidłowa gazometria");
    const przy = /oddechowa/.test(r) ? (kw ? "POChP, opioidy, zmęczenie mięśni oddechowych." : "Zator płucny, lęk, gorączka, wysokość.") : /metaboliczna/.test(r) ? (kw ? "Kwasica ketonowa, mleczanowa, niewydolność nerek, biegunka. Policz lukę anionową: Na − (Cl + HCO₃), norma ok. 8–12." : "Wymioty, diuretyki, nadmiar mineralokortykoidów.") : /mieszana/.test(r) ? "Dwa zaburzenia naraz, np. sepsa z wyczerpaniem oddechowym." : "Zmień suwak i zobacz, co się stanie.";
    $("gazCo2T").textContent = co2 + " mmHg"; $("gazHco3T").textContent = h + " mmol/l";
    $("gazOpis").innerHTML = `<div class="ph-skala"><i style="left:${Math.max(0, Math.min(100, ((ph - 6.8) / 1) * 100))}%"></i></div><h3>pH ${ph.toFixed(2).replace(".", ",")} · ${r}</h3><p>${przy}</p><p class="zrodlo">Wzór Hendersona i Hasselbalcha: pH = 6,1 + log(HCO₃⁻ / (0,03 × pCO₂)). Życie jest zagrożone poniżej ok. 6,8 i powyżej ok. 7,8.</p>`;
  }
  ["gazCo2", "gazHco3"].forEach((i) => $(i).addEventListener("input", rysuj)); $("gazReset").addEventListener("click", () => { $("gazCo2").value = 40; $("gazHco3").value = 24; rysuj(); });
  document.querySelectorAll("[data-gaz]").forEach((b) => b.addEventListener("click", () => { [$("gazCo2").value, $("gazHco3").value] = b.dataset.gaz.split(","); rysuj(); })); rysuj();
})();
