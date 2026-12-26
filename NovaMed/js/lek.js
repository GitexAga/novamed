/* LEK: pytania NovaMed (z wyjaśnieniami) + oficjalna baza CEM wczytana z plików PDF */
const DZIEDZINY_LEK = { "Choroby wewnętrzne": 39, "Pediatria": 29, "Chirurgia": 27, "Położnictwo i ginekologia": 26, "Medycyna rodzinna": 20, "Medycyna ratunkowa i intensywna terapia": 20, "Psychiatria": 14, "Bioetyka i prawo medyczne": 10, "Zdrowie publiczne": 8, "Orzecznictwo lekarskie": 7 };
const NA_LEK = { Interna: "Choroby wewnętrzne", Neurologia: "Choroby wewnętrzne", Dermatologia: "Choroby wewnętrzne", Farmakologia: "Choroby wewnętrzne", Ginekologia: "Położnictwo i ginekologia", "Medycyna ratunkowa": "Medycyna ratunkowa i intensywna terapia" };
const CEM = "https://cem.edu.pl/pytcem/pdf/lek/LEK-";
const PLIKI_CEM = { "Choroby wewnętrzne": "choroby_wewnętrzne", "Pediatria": "pediatria", "Chirurgia": "chirurgia_ogólna", "Położnictwo i ginekologia": "położnictwo_i_ginekologia", "Medycyna rodzinna": "medycyna_rodzinna", "Medycyna ratunkowa i intensywna terapia": "medycyna_ratunkowa_i_intensywna_terapia", "Psychiatria": "psychiatria", "Bioetyka i prawo medyczne": "bioetyka_i_prawo_medyczne", "Zdrowie publiczne": "zdrowie_publiczne", "Orzecznictwo lekarskie": "orzecznictwo" };
const skrot = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };

const wlasne = quizBank.map((q) => ({ id: "n" + skrot(q.q), cat: NA_LEK[q.cat] || q.cat, q: q.q, o: q.opts, ok: 0, exp: q.exp, zr: "NovaMed" }));
let bazaCem = [], klucz = magazyn.czytaj("lek_klucz", {}), statP = magazyn.czytaj("lek_stat", {}), lek = null, licznik = null;

/* ---- baza CEM w IndexedDB ---- */
const baza = (tryb, fn) => new Promise((ok, nie) => { const r = indexedDB.open("novamed_lek", 1); r.onupgradeneeded = () => r.result.createObjectStore("pytania", { keyPath: "id" }); r.onerror = () => nie(r.error); r.onsuccess = () => { const t = r.result.transaction("pytania", tryb), q = fn(t.objectStore("pytania")); t.oncomplete = () => { ok(q?.result); r.result.close(); }; t.onerror = () => nie(t.error); }; });
async function wczytajBaze() {
  try { await wczytajSkrypt("dane/lek_baza.js"); } catch (_) { /* plik jest opcjonalny */ }
  let lok = []; try { lok = (await baza("readonly", (s) => s.getAll())) || []; } catch (_) {}
  const m = new Map(); (window.LEK_BAZA?.pytania || []).forEach((q) => m.set(q.id, q)); lok.forEach((q) => m.set(q.id, q));
  klucz = { ...(window.LEK_BAZA?.klucz || {}), ...klucz }; bazaCem = [...m.values()]; rysujBaze(); poczatekLek();
}
const wszystkie = () => { const z = $("lekZrodlo").value, c = bazaCem.map((q) => ({ ...q, ok: klucz[q.id] ?? null, zr: "CEM" })); return z === "cem" ? c : z === "nova" ? wlasne : [...wlasne, ...c]; };
const pulaLek = () => wszystkie().filter((q) => !$("lekDzial").value || q.cat === $("lekDzial").value);

/* ---- odczyt PDF ---- */
async function pdfjs() {
  if (!window.pdfjsLib) { await wczytajSkrypt("lib/pdf.worker.min.js"); await wczytajSkrypt("lib/pdf.min.js"); pdfjsLib.GlobalWorkerOptions.workerSrc = "lib/pdf.worker.min.js"; }
  return pdfjsLib;
}
function linieStrony(tc) {
  const w = [];
  for (const i of tc.items) { if (!i.str) continue; const x = i.transform[4], y = i.transform[5], h = Math.abs(i.transform[3]) || i.height || 10; let l = w.find((q) => Math.abs(q.y - y) < Math.max(3.5, q.h * 0.45)); if (!l) w.push((l = { y, h, t: [] })); l.t.push({ x, s: i.str, w: i.width, h }); l.h = Math.max(l.h, h); }
  return w.sort((a, b) => b.y - a.y).map((l) => {
    l.t.sort((a, b) => a.x - b.x); let s = "", kon = null;
    for (const t of l.t) { if (kon !== null && t.x - kon > t.h * 0.18 && !/\s$/.test(s) && !/^\s/.test(t.s)) s += " "; s += t.s; if (t.s.trim() || t.w) kon = t.x + t.w; }
    return { y: l.y, h: l.h, s: s.replace(/\s+/g, " ").trim() };
  }).filter((l) => l.s);
}
async function czytajPdf(plik, postepFn) {
  const lib = await pdfjs(), pdf = await lib.getDocument({ data: new Uint8Array(await plik.arrayBuffer()), isEvalSupported: false }).promise, out = [];
  let cat = "", q = null, poCzesci = false; const nazwa = bezOgonkow(plik.name);
  for (const d in PLIKI_CEM) if (nazwa.includes(bezOgonkow(PLIKI_CEM[d]))) cat = d;
  const zamknij = () => { if (q && q.o.length >= 4) { q.q = q.q.trim(); q.o = q.o.map((x) => x.trim()); out.push(q); } q = null; };
  for (let n = 1; n <= pdf.numPages; n++) {
    const str = await pdf.getPage(n), lin = linieStrony(await str.getTextContent()); postepFn(n, pdf.numPages);
    for (const l of lin) {
      if (/^Baza pyta/i.test(l.s) || /^Zmodyfikowano/i.test(l.s) || (/^\d{1,3}$/.test(l.s) && l.y < 60)) continue;
      if (/^Cz\S* \d+$/i.test(l.s) && !out.length && !q) { poCzesci = true; continue; }
      if (poCzesci) { poCzesci = false; if (!cat) { const t = bezOgonkow(l.s); cat = Object.keys(PLIKI_CEM).find((d) => t.includes(bezOgonkow(d)) || t.includes(bezOgonkow(PLIKI_CEM[d]).replace(/_/g, " "))) || l.s; } if (!/^Pytanie nr/i.test(l.s)) continue; }
      let m = l.s.match(/^(?:Pytanie nr|Nr)\s*(\d+)\.?$/i);
      if (m) { zamknij(); q = { nr: +m[1], q: "", o: [], str: n, y1: l.y - 4, y2: null }; continue; }
      if (!q) continue;
      m = l.s.match(/^([A-E])\.\s*(.*)$/);
      if (m && "ABCDE"[q.o.length] === m[1]) { if (!q.o.length) { q.str2 = n; q.y2 = l.y + l.h; } q.o.push(m[2]); continue; }
      if (q.o.length) q.o[q.o.length - 1] += " " + l.s;
      else q.q += (q.q ? (/^(\d+\)|Prawid\S+ odpowied)/.test(l.s) ? "\n" : " ") : "") + l.s;
    }
  }
  zamknij();
  // pytania z ryciną: zapisz wycinek strony
  for (const p of out.filter((x) => /rycin|zdj[eę]ci|rysun|wykres|poni[zż]sz\S+ (obraz|zapis|ekg)|przedstawion\S+ (zapis|obraz|ekg)/i.test(x.q))) {
    try {
      const st = await pdf.getPage(p.str), vp = st.getViewport({ scale: 1.6 }), cv = document.createElement("canvas"); cv.width = vp.width; cv.height = vp.height;
      await st.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
      const a = Math.max(0, vp.height - p.y1 * 1.6), b = p.str2 === p.str ? vp.height - p.y2 * 1.6 : vp.height; if (b - a < 60) continue;
      const w = document.createElement("canvas"); w.width = cv.width; w.height = b - a; w.getContext("2d").drawImage(cv, 0, -a); p.img = w.toDataURL("image/jpeg", 0.75);
    } catch (_) {}
  }
  return out.map((p) => ({ id: "c" + skrot(cat + p.q + p.o.join()), cat, nr: p.nr, q: p.q, o: p.o, ...(p.img ? { img: p.img } : {}) }));
}
$("lekPliki").addEventListener("change", async (e) => {
  const pliki = [...e.target.files]; e.target.value = ""; let razem = 0;
  for (const p of pliki) {
    try {
      const l = await czytajPdf(p, (a, b) => { $("lekStan").textContent = `${p.name}: strona ${a} z ${b}`; });
      if (!l.length) { komunikat(`${p.name}: nie znaleziono pytań`); continue; }
      const m = new Map(bazaCem.map((q) => [q.id, q])); l.forEach((q) => m.set(q.id, q)); bazaCem = [...m.values()]; razem += l.length;
      try { await baza("readwrite", (s) => { l.forEach((q) => s.put(q)); }); } catch (_) { komunikat("Pytania działają, ale przeglądarka ich nie zapamięta."); }
    } catch (_) { komunikat(`Nie udało się odczytać pliku ${p.name}`); }
  }
  $("lekStan").textContent = razem ? `Wczytano pytań: ${razem}` : ""; if (razem) $("lekZrodlo").value = "cem"; rysujBaze(); poczatekLek();
});
$("lekKluczBtn").addEventListener("click", () => {
  const d = $("lekKluczDzial").value, n = bazaCem.filter((q) => q.cat === d); let ile = 0;
  for (const [, nr, l] of $("lekKluczTxt").value.matchAll(/(\d{1,4})\s*[.):\-–]?\s*([A-Ea-e])\b/g)) { const q = n.filter((x) => x.nr === +nr); if (q.length === 1) { klucz[q[0].id] = "ABCDE".indexOf(l.toUpperCase()); ile++; } }
  if (!ile) return komunikat(n.some((q, i) => n.findIndex((x) => x.nr === q.nr) !== i) ? "Numery się powtarzają (część 1 i 2). Zaznacz odpowiedzi podczas nauki." : "Nie rozpoznano odpowiedzi. Format: 1 B, 2 D, 3 A…");
  magazyn.zapisz("lek_klucz", klucz); $("lekKluczTxt").value = ""; komunikat(`Zapisano odpowiedzi: ${ile}`); rysujBaze();
});
$("lekEksport").addEventListener("click", () => {
  if (!bazaCem.length) return komunikat("Najpierw wczytaj pliki PDF.");
  pobierzPlik("lek_baza.js", "/* Pytania: Centrum Egzaminów Medycznych, cem.edu.pl. Plik włóż do folderu dane/ */\nwindow.LEK_BAZA=" + JSON.stringify({ pytania: bazaCem, klucz }) + ";\n", "text/javascript");
});
function rysujBaze() {
  $("lekTabela").innerHTML = Object.entries(DZIEDZINY_LEK).map(([d, n]) => {
    const w = [...wlasne, ...bazaCem].filter((q) => q.cat === d), um = w.filter((q) => statP[q.id]?.[2]).length, c = bazaCem.filter((q) => q.cat === d), k = c.filter((q) => klucz[q.id] != null).length;
    return `<tr><td>${d}</td><td>${n}</td><td>${w.length}</td><td>${c.length ? `${k} / ${c.length}` : "–"}</td><td><div class="pasek"><i><b style="width:${w.length ? (um / w.length) * 100 : 0}%"></b></i><em>${w.length ? Math.round((um / w.length) * 100) : 0}%</em></div></td><td><a href="${encodeURI(CEM + PLIKI_CEM[d])}.pdf" target="_blank" rel="noopener">część 1</a>, <a href="${encodeURI(CEM + PLIKI_CEM[d])}_2.pdf" target="_blank" rel="noopener">część 2</a></td></tr>`;
  }).join("");
  $("lekIle").textContent = `Pytania NovaMed: ${wlasne.length} · z bazy CEM: ${bazaCem.length}`;
}

/* ---- nauka i egzamin ---- */
const cemUklad = (q) => ({ ...q, kol: q.zr === "CEM" ? q.o.map((_, i) => i) : tasuj(q.o.map((_, i) => i)) });
function zapiszStat(q, ok) { const s = statP[q.id] || [0, 0, 0]; s[ok ? 0 : 1]++; s[2] = ok ? 1 : 0; statP[q.id] = s; magazyn.zapisz("lek_stat", statP); postep.wszystkie++; if (ok) postep.dobre++; zanotujAktywnosc(); }
function poczatekLek() {
  clearInterval(licznik); lek = null; $("lekEkran").hidden = true; $("lekUstaw").hidden = false;
  const p = pulaLek(), bl = p.filter((q) => statP[q.id] && !statP[q.id][2]).length, nowe = p.filter((q) => !statP[q.id]).length;
  $("lekInfo").textContent = `W tym wyborze: ${p.length} pytań, nowych ${nowe}, do poprawy ${bl}.`;
}
["lekZrodlo", "lekDzial"].forEach((i) => $(i).addEventListener("change", poczatekLek));
$("lekDzial").innerHTML = `<option value="">Wszystkie dziedziny</option>` + Object.keys(DZIEDZINY_LEK).map((d) => `<option>${d}</option>`).join(""); $("lekKluczDzial").innerHTML = Object.keys(DZIEDZINY_LEK).map((d) => `<option>${d}</option>`).join("");

$("lekTryby").addEventListener("click", (e) => {
  const t = e.target.closest("[data-t]")?.dataset.t; if (!t) return; let p = pulaLek();
  if (t === "nauka") p = [...tasuj(p.filter((q) => !statP[q.id])), ...tasuj(p.filter((q) => statP[q.id] && !statP[q.id][2])), ...tasuj(p.filter((q) => statP[q.id]?.[2]))];
  if (t === "bledy") { p = tasuj(p.filter((q) => statP[q.id] && !statP[q.id][2])); if (!p.length) return komunikat("Nie masz tu błędów do poprawy."); }
  if (t === "egzamin") {
    p = p.filter((q) => q.ok != null); const n = Math.min(+$("lekIlePyt").value, p.length);
    if (!n) return komunikat("Te pytania nie mają jeszcze klucza. Wybierz pytania NovaMed albo dodaj odpowiedzi.");
    if (!$("lekDzial").value) { // proporcje jak na prawdziwym LEK
      const w = [], reszta = []; for (const [d, x] of Object.entries(DZIEDZINY_LEK)) { const s = tasuj(p.filter((q) => q.cat === d)), ile = Math.min(s.length, Math.round((x / 200) * n)); w.push(...s.slice(0, ile)); reszta.push(...s.slice(ile)); }
      p = tasuj([...w, ...tasuj(reszta)].slice(0, n));
    } else p = tasuj(p).slice(0, n);
  }
  if (!p.length) return komunikat("Brak pytań w tym wyborze.");
  lek = { t, p: p.map(cemUklad), nr: 0, wyb: [], ok: 0, il: 0 }; $("lekUstaw").hidden = true; $("lekEkran").hidden = false;
  if (t === "egzamin") { lek.koniec = Date.now() + lek.p.length * 72000; licznik = setInterval(czasLek, 500); }
  pytanieLek();
});
function czasLek() { const s = Math.max(0, Math.round((lek.koniec - Date.now()) / 1000)), h = Math.floor(s / 3600); $("lekCzas").textContent = `${h ? h + ":" : ""}${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; if (!s) wynikLek(); }
function pytanieLek() {
  const q = lek.p[lek.nr], eg = lek.t === "egzamin", w = lek.wyb[lek.nr];
  $("lekEkran").innerHTML = `<div class="panel-head"><span>${esc(q.cat)} · ${q.zr === "CEM" ? `baza CEM, nr ${q.nr}` : "NovaMed"} · ${lek.nr + 1} / ${lek.p.length}</span><span id="lekCzas">${eg ? "" : `Wynik: ${lek.ok} / ${lek.il}`}</span></div>
    ${q.img ? `<img class="lek-img" src="${q.img.startsWith("data:image/jpeg") ? q.img : ""}" alt="Treść pytania z ryciną" />` : `<h3 class="lek-q">${esc(q.q)}</h3>`}
    <div class="quiz-options jedna">${q.kol.map((k, i) => `<button type="button" class="quiz-option${eg && w === k ? " wybrana" : ""}" data-k="${k}"><b>${"ABCDE"[i]}</b> ${esc(q.o[k])}</button>`).join("")}</div><div class="quiz-feedback" id="lekFb" aria-live="polite"></div>
    <div class="filters" style="margin:16px 0 0">${eg ? `<button type="button" class="btn" id="lekWst" ${lek.nr ? "" : "disabled"}>Poprzednie</button>` : ""}<button type="button" class="btn active" id="lekDal">${lek.nr === lek.p.length - 1 ? (eg ? "Zakończ i oceń" : "Koniec") : "Następne"}</button>${eg ? `<button type="button" class="btn" id="lekKon">Zakończ i oceń</button>` : ""}<button type="button" class="btn" id="lekStop">${eg ? "Przerwij" : "Wróć do menu"}</button></div>`;
  if (eg) czasLek();
  $("lekEkran").querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
    const k = +b.dataset.k; if (eg) { lek.wyb[lek.nr] = k; return pytanieLek(); }
    if (lek.wyb[lek.nr] != null) return; lek.wyb[lek.nr] = k; q.ok == null ? bezKlucza(q, k) : ocenaLek(q, k);
  }));
  $("lekDal").onclick = () => { if (lek.nr === lek.p.length - 1) return eg ? wynikLek() : poczatekLek(); lek.nr++; pytanieLek(); };
  if (eg) { $("lekWst").onclick = () => { lek.nr--; pytanieLek(); }; $("lekKon").onclick = wynikLek; } $("lekStop").onclick = () => { poczatekLek(); rysujBaze(); };
}
function ocenaLek(q, k) {
  const ok = k === q.ok; lek.il++; if (ok) lek.ok++; zapiszStat(q, ok);
  $("lekEkran").querySelectorAll("[data-k]").forEach((b) => b.classList.add(+b.dataset.k === q.ok ? "correct" : +b.dataset.k === k ? "wrong" : "x"));
  $("lekCzas").textContent = `Wynik: ${lek.ok} / ${lek.il}`; naukaPod(q, ok);
}
/* co powtórzyć: powiązane choroby i leki z tej strony */
function naukaPod(q, ok) {
  const t = bezOgonkow(q.q + " " + q.o[q.ok]), rdz = (n) => bezOgonkow(n).split(/[ (,/]/).filter((w) => w.length > 6).map((w) => w.slice(0, -2));
  const pow = [...diseasesData.filter((d) => { const r = rdz(d.name); return r.length && r.slice(0, 2).every((w) => t.includes(w)); }).map((d) => [d.name, () => otworzChorobe(d)]), ...drugsData.filter((d) => t.includes(bezOgonkow(d.name).split(" ")[0].slice(0, -2))).map((d) => [d.name, () => otworzLek(d)])].slice(0, 4);
  $("lekFb").innerHTML = `<b>${ok ? "Dobrze!" : "Poprawnie: " + esc(q.o[q.ok])}</b> ${q.exp ? esc(q.exp) : ""}<div class="filters" style="margin:10px 0 0">${pow.map((p, i) => `<button type="button" class="btn" data-pow="${i}">Powtórz: ${esc(p[0])}</button>`).join("")}<button type="button" class="btn" data-f="1">Do fiszek</button><button type="button" class="btn" data-n="1">Do notatek</button>${q.zr === "CEM" ? `<button type="button" class="btn" data-zm="1">Popraw klucz</button>` : ""}</div>`;
  $("lekFb").onclick = (e) => { const d = e.target.closest("button")?.dataset; if (!d) return; if (d.pow) pow[d.pow][1](); if (d.f) dodajFiszke(q.cat, q.q, q.o[q.ok] + (q.exp ? ". " + q.exp : "")); if (d.n) dodajNotatke(q.q.slice(0, 80), "LEK", `${q.q}\n\nOdpowiedź: ${q.o[q.ok]}\n${q.exp || ""}\n`); if (d.zm) bezKlucza(q, null); };
}
function bezKlucza(q, k) {
  $("lekEkran").querySelectorAll("[data-k]").forEach((b) => { b.classList.remove("correct", "wrong", "x"); if (+b.dataset.k === k) b.classList.add("wybrana"); });
  $("lekFb").onclick = null;
  $("lekFb").innerHTML = `<b>CEM nie podaje klucza w plikach PDF.</b> Sprawdź odpowiedź w podręczniku i zaznacz poprawną. Strona ją zapamięta.<div class="filters" style="margin:10px 0 0">${q.o.map((_, i) => `<button type="button" class="chip" data-kl="${i}">${"ABCDE"[i]}</button>`).join("")}<a class="btn" target="_blank" rel="noopener" href="${scholarUrl(q.q.split("\n")[0].slice(0, 120))}">Szukaj w Scholar</a></div>`;
  $("lekFb").querySelectorAll("[data-kl]").forEach((b) => b.addEventListener("click", () => { q.ok = klucz[q.id] = +b.dataset.kl; magazyn.zapisz("lek_klucz", klucz); $("lekEkran").querySelectorAll("[data-k]").forEach((x) => x.classList.remove("wybrana")); if (k != null) ocenaLek(q, k); else { $("lekEkran").querySelectorAll("[data-k]").forEach((x) => +x.dataset.k === q.ok && x.classList.add("correct")); naukaPod(q, false); } }));
}
function wynikLek() {
  clearInterval(licznik); const { p, wyb } = lek, dz = {}; let ok = 0;
  p.forEach((q, i) => { const d = wyb[i] === q.ok; if (d) ok++; (dz[q.cat] ||= [0, 0])[1]++; if (d) dz[q.cat][0]++; const s = statP[q.id] || [0, 0, 0]; s[d ? 0 : 1]++; s[2] = d ? 1 : 0; statP[q.id] = s; });
  magazyn.zapisz("lek_stat", statP); postep.dobre += ok; postep.wszystkie += p.length; postep.egzaminy = [...postep.egzaminy, { d: Date.now(), ok, z: p.length }].slice(-30); zanotujAktywnosc();
  const zdany = ok / p.length >= 0.56, zle = p.map((q, i) => [q, wyb[i]]).filter(([q, w]) => w !== q.ok), slabe = Object.entries(dz).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  $("lekEkran").innerHTML = `<h3>${Math.round((ok / p.length) * 100)}% <span class="status-pill ${zdany ? "ok" : "bad"}">${zdany ? "Zaliczony" : "Poniżej progu 56%"}</span></h3><p>${ok} z ${p.length} poprawnych. Ostatnie próby: ${postep.egzaminy.slice(-6).map((x) => Math.round((x.ok / x.z) * 100) + "%").join(", ")}</p>
    <h4>Od najsłabszej dziedziny</h4>${slabe.map(([d, [a, b]]) => `<div class="pasek"><span>${d}</span><i><b style="width:${(a / b) * 100}%"></b></i><em>${a}/${b}</em></div>`).join("")}
    ${zle.length ? `<h4>Błędy</h4><ul class="bullet-list">${zle.map(([q, w]) => `<li><b>${esc(q.q)}</b><br>${w == null ? "Brak odpowiedzi." : `Twoja odpowiedź: ${esc(q.o[w])}.`} Poprawnie: ${esc(q.o[q.ok])}. ${esc(q.exp || "")}</li>`).join("")}</ul>` : ""}
    <div class="filters" style="margin-top:14px">${zle.length ? `<button type="button" class="btn active" id="lekZle">Zamień błędy na fiszki</button>` : ""}<button type="button" class="btn" id="lekMenu">Wróć do menu</button></div>`;
  if (zle.length) $("lekZle").onclick = () => { let n = 0; zle.forEach(([q]) => { if (!fiszki.some((x) => x.a === q.q)) { fiszki.push({ id: noweId(), cat: q.cat, a: q.q, b: `${q.o[q.ok]}. ${q.exp || ""}`, pudelko: 0, termin: 0 }); n++; } }); zapiszFiszki(); nowaSesja(); komunikat(n ? `Dodano fiszki: ${n}` : "Te błędy są już w fiszkach"); };
  $("lekMenu").onclick = () => { poczatekLek(); rysujBaze(); }; rysujBaze();
}
rysujBaze(); poczatekLek(); wczytajBaze();
