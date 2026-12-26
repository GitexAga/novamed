/* WIRTUALNY PACJENT */
let pac = null;
const pacWyniki = magazyn.czytaj("pacjenci", {});
/* DYŻUR: po każdym pacjencie przychodzi następny. Kolejka miesza wszystkie przypadki i losuje osobę. */
const IMIONA = { m: ["Adam", "Tomasz", "Krzysztof", "Jan", "Piotr", "Michał", "Wojciech", "Karol", "Rafał", "Stefan"], k: ["Anna", "Maria", "Katarzyna", "Ewa", "Joanna", "Zofia", "Halina", "Magda", "Teresa", "Iwona"], dm: ["Staś", "Antek", "Franek", "Leon"], dk: ["Hania", "Lena", "Zuzia", "Maja"] };
const dyzur = magazyn.czytaj("dyzur", { kolejka: [], ilu: 0, suma: 0 });
const lat = (n) => `${n} ${n === 1 ? "rok" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? "lata" : "lat"}`;
function wylosuj(sc) {
  if (!sc.plec) return sc;
  const los = (t) => t[Math.floor(Math.random() * t.length)], pl = los([...sc.plec]), wiek = sc.wiek[0] + Math.floor(Math.random() * (sc.wiek[1] - sc.wiek[0] + 1)), k = pl === "k";
  const t = (x) => x.replace(/\{([^|{}"]*)\|([^{}"]*)\}/g, (_, a, b) => (k ? b : a)).replace(/Pan\/Pani/g, k ? "Pani" : "Pan"), szum = (v, o) => Math.round(v + (Math.random() * 2 - 1) * o);
  const p = JSON.parse(t(JSON.stringify(sc))), [s, d] = sc.vit.bp.split("/").map(Number);
  p.kto = `${wiek < 14 ? "" : k ? "Pani " : "Pan "}${los(IMIONA[(wiek < 14 ? "d" : "") + pl])}, ${lat(wiek)}`; p.sc = sc.id;
  p.vit = { ...sc.vit, hr: szum(sc.vit.hr, 4), bp: `${szum(s, 5)}/${szum(d, 3)}`, spo2: Math.min(100, szum(parseInt(sc.vit.spo2), 1)) + "%", rr: szum(sc.vit.rr, 1) };
  return p;
}
const przypadek = (id) => pacjenci.find((x) => x.id === id) || scenariusze.find((x) => x.id === id);
function nastepnyPacjent() {
  dyzur.kolejka = dyzur.kolejka.filter(przypadek);
  if (!dyzur.kolejka.length) dyzur.kolejka = tasuj([...pacjenci, ...scenariusze].map((x) => x.id)).filter((x) => x !== dyzur.ost);
  dyzur.ost = dyzur.kolejka.shift(); magazyn.zapisz("dyzur", dyzur); startPacjenta(dyzur.ost, true);
}
function listaPacjentow() {
  $("pacGra").hidden = true; $("pacLista").hidden = false;
  $("pacDyzur").hidden = false;
  $("pacStan").innerHTML = dyzur.ilu ? `Przyjętych pacjentów: <b>${dyzur.ilu}</b> · średni wynik: <b>${Math.round(dyzur.suma / dyzur.ilu)}%</b>` : `${pacjenci.length + scenariusze.length} scenariuszy w losowej kolejności. Imię, wiek i parametry zmieniają się za każdym razem.`;
  $("pacLista").innerHTML = [...pacjenci, ...scenariusze.map((x) => ({ ...x, kto: "Przypadek " + (pacjenci.length + 1 + scenariusze.indexOf(x)), skarga: wylosuj(x).skarga }))].map((p) => `<button type="button" class="panel info-card pac-karta" data-p="${p.id}"><span class="meta-line">${p.gdzie}</span><b>${p.kto}</b><span>${p.skarga}</span><small>${pacWyniki[p.id] != null ? `Najlepszy wynik: ${pacWyniki[p.id]}%` : "Nowy przypadek"}</small></button>`).join("");
}
$("pacLista").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) startPacjenta(b.dataset.p); });
function startPacjenta(id, naDyzurze) {
  const p = wylosuj(przypadek(id));
  $("pacDyzur").hidden = true;
  pac = { p, naDyzurze, czas: 0, log: [], w: new Set(), b: new Set(), z: new Set(), l: new Set(), etap: "wywiad", roz: null, opcje: tasuj(p.rozp), kolej: Object.fromEntries(["wywiad", "badanie", "zlec", "leczenie"].map((k) => [k, tasuj(p[k].map((_, i) => i))])) };
  $("pacLista").hidden = true; $("pacGra").hidden = false; pac.log.push(["pacjent", p.skarga]); rysujPacjenta(); przejdzDo("pacjent");
}
const MIN = { wywiad: 1, badanie: 2 };
function rysujPacjenta() {
  const { p } = pac, pog = pac.czas > p.limit, v = { ...p.vit };
  if (pog) { v.hr = Math.round(v.hr * 1.12); v.spo2 = parseInt(v.spo2) - 4 + "%"; }
  const etapy = [["wywiad", "Wywiad"], ["badanie", "Badanie"], ["zlec", "Zleć badania"], ["roz", "Rozpoznanie"], ["leczenie", "Leczenie"]];
  const lista = (k, zb, op) => pac.kolej[k].map((i) => `<button type="button" class="quiz-option" data-k="${k}" data-i="${i}" ${zb.has(i) ? "disabled" : ""}>${p[k][i][0]}${op ? ` <small>${op(p[k][i])}</small>` : ""}</button>`).join("");
  const tresc = pac.etap === "wywiad" ? lista("wywiad", pac.w) : pac.etap === "badanie" ? lista("badanie", pac.b) : pac.etap === "zlec" ? lista("zlec", pac.z, (x) => x[2] + " min")
    : pac.etap === "roz" ? pac.opcje.map((o) => `<button type="button" class="quiz-option${pac.roz === o ? " wybrana" : ""}" data-r="${esc(o)}">${o}</button>`).join("")
    : pac.roz ? pac.kolej.leczenie.map((i) => `<button type="button" class="quiz-option${pac.l.has(i) ? " wybrana" : ""}" data-l="${i}">${p.leczenie[i][0]}</button>`).join("") : `<p class="pusto">Najpierw postaw rozpoznanie.</p>`;
  $("pacGra").innerHTML = `<div class="pac-gora panel"><div><div class="organ-tag">${p.gdzie}</div><h3>${p.kto}</h3></div>
    <div class="pac-vit"><span>HR<b>${v.hr}</b></span><span>RR<b>${v.bp}</b></span><span>SpO₂<b>${v.spo2}</b></span><span>Oddechy<b>${v.rr}</b></span><span>Temp.<b>${v.t} °C</b></span><span class="${pog ? "nie" : ""}">Czas<b>${pac.czas} min</b></span></div></div>
    <div class="notes-grid odwrotnie"><div class="panel"><div class="filters">${etapy.map(([k, n]) => `<button type="button" class="chip${pac.etap === k ? " active" : ""}" data-e="${k}">${n}</button>`).join("")}</div>
    <div class="quiz-options">${tresc}</div>${pac.etap === "leczenie" && pac.roz ? `<p class="zrodlo" style="margin-top:12px">Zaznacz wszystkie działania, które wdrażasz teraz.</p><button type="button" class="btn active" id="pacKoniec" style="margin-top:8px">Zakończ i oceń</button>` : ""}</div>
    <div class="panel"><div class="panel-head"><span>KARTA PACJENTA</span><button type="button" class="btn" id="pacWyjdz">Zakończ dyżur</button></div>${pog ? `<p class="nie">Stan się pogarsza: minęło ponad ${p.limit} minut. Podejmij decyzję.</p>` : ""}<div class="pac-log" id="pacLog">${pac.log.map(([k, t]) => `<p class="log-${k}">${t}</p>`).join("")}</div></div></div>`;
  $("pacLog").scrollTop = 1e6;
}
$("pacGra").addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t || !pac) return; const { p } = pac, d = t.dataset;
  if (t.id === "pacWyjdz" || t.id === "pacInny") return listaPacjentow();
  if (t.id === "pacZnow") return startPacjenta(p.id, pac.naDyzurze);
  if (t.id === "pacNast") return nastepnyPacjent();
  if (t.id === "pacKoniec") return ocenaPacjenta();
  if (d.e) pac.etap = d.e;
  if (d.k) { const i = +d.i, x = p[d.k][i]; ({ wywiad: pac.w, badanie: pac.b, zlec: pac.z })[d.k].add(i); pac.czas += d.k === "zlec" ? x[2] : MIN[d.k]; pac.log.push(["ty", x[0]], [d.k === "wywiad" ? "pacjent" : "wynik", d.k === "wywiad" ? `„${x[1]}”` : x[1]]); if (p.ekg && x[0].startsWith("EKG 12")) pac.log.push(["wynik", `<button type="button" class="btn" data-ekg="${p.ekg}">Obejrzyj zapis</button>`]); }
  if (d.ekg) { przejdzDo("obrazowanie"); $("ekgAtlas").value = d.ekg; $("ekgAtlas").dispatchEvent(new Event("change")); return; }
  if (d.r) { pac.roz = d.r; pac.log.push(["ty", "Rozpoznanie: " + d.r]); pac.etap = "leczenie"; }
  if (d.l) { const i = +d.l; pac.l.has(i) ? pac.l.delete(i) : pac.l.add(i); }
  rysujPacjenta();
});
function ocenaPacjenta() {
  const { p } = pac, kl = (l, zb) => { const w = l.map((x, i) => [x, i]).filter(([x]) => (x[3] ?? x[2]) === 1); return w.filter(([, i]) => zb.has(i)).length / Math.max(1, w.length); };
  const wyw = kl(p.wywiad, pac.w), bad = kl(p.badanie, pac.b), zle = p.zlec.filter((x, i) => pac.z.has(i) && x[3] === -1), zlec = Math.max(0, p.zlec.filter((x, i) => pac.z.has(i) && x[3] === 1).length / p.zlec.filter((x) => x[3] === 1).length - zle.length * .2);
  const rozOk = pac.roz === p.rozp[0], dob = p.leczenie.filter((x) => x[1] === 1).length, ld = p.leczenie.filter((x, i) => x[1] === 1 && pac.l.has(i)).length, lz = p.leczenie.filter((x, i) => x[1] === -1 && pac.l.has(i)).length, lecz = Math.max(0, ld / dob - lz * .5), czas = pac.czas <= p.limit ? 1 : .4;
  const wynik = Math.round(wyw * 15 + bad * 10 + zlec * 20 + (rozOk ? 25 : 0) + lecz * 25 + czas * 5);
  pacWyniki[p.id] = Math.max(pacWyniki[p.id] || 0, wynik); magazyn.zapisz("pacjenci", pacWyniki); zanotujAktywnosc();
  dyzur.ilu++; dyzur.suma += wynik; magazyn.zapisz("dyzur", dyzur);
  const d = diseasesData.find((x) => x.id === p.ch), pasek = (n, w) => `<div class="pasek"><span>${n}</span><i><b style="width:${Math.round(w * 100)}%"></b></i><em>${Math.round(w * 100)}%</em></div>`;
  const pomin = p.wywiad.filter((x, i) => x[2] && !pac.w.has(i)).map((x) => x[0]).concat(p.zlec.filter((x, i) => x[3] === 1 && !pac.z.has(i)).map((x) => x[0]));
  $("pacGra").innerHTML = `<div class="panel"><div class="organ-tag">OMÓWIENIE PRZYPADKU</div><h3>${wynik}% · ${p.rozp[0]}</h3><p>${rozOk ? "Rozpoznanie prawidłowe." : `Twoje rozpoznanie: ${esc(pac.roz)}.`} Czas: ${pac.czas} min (bezpieczny limit: ${p.limit} min).</p>
    ${pasek("Wywiad", wyw)}${pasek("Badanie", bad)}${pasek("Zlecenia", zlec)}${pasek("Leczenie", lecz)}
    <h4>Decyzje terapeutyczne</h4><ul class="bullet-list">${p.leczenie.map((x, i) => `<li class="${x[1] === 1 ? "tak" : x[1] < 0 ? "nie" : ""}"><b>${x[0]}</b>${pac.l.has(i) ? " (Twój wybór)" : ""}: <span>${x[2]}</span></li>`).join("")}</ul>
    ${zle.length ? `<h4>Zbędne lub ryzykowne zlecenia</h4><ul class="bullet-list">${zle.map((x) => `<li>${x[0]}: ${x[1]}</li>`).join("")}</ul>` : ""}${pomin.length ? `<h4>Czego zabrakło</h4><p>${pomin.join(" · ")}</p>` : ""}
    <h4>Najważniejszy wniosek</h4><p>${p.om}</p><div class="filters"><button type="button" class="btn active" id="pacNast">Następny pacjent</button><button type="button" class="btn" id="pacInny">Lista przypadków</button><button type="button" class="btn" id="pacZnow">Jeszcze raz</button><button type="button" class="btn" id="pacNot">Do notatek</button>${d ? `<button type="button" class="btn" id="pacCh">${d.name}</button>` : ""}</div></div>`;
  $("pacNot").onclick = (e) => { e.stopPropagation(); dodajNotatke("Przypadek: " + p.rozp[0], "przypadki", p.om + "\n\nLeczenie:\n" + p.leczenie.map((x) => `- ${x[0]}: ${x[2]}`).join("\n")); }; if (d) $("pacCh").onclick = (e) => { e.stopPropagation(); otworzChorobe(d); };
  przejdzDo("pacjent");
}
$("pacStart").addEventListener("click", nastepnyPacjent);
$("pacZeruj").addEventListener("click", () => { Object.assign(dyzur, { kolejka: [], ilu: 0, suma: 0 }); magazyn.zapisz("dyzur", dyzur); listaPacjentow(); });
listaPacjentow();
