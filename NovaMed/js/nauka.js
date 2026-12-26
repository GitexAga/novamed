/* NAUKA: notatki, fiszki z powtórkami, postępy (pytania i egzamin są w js/lek.js) */
const dzis = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const DOBA = 86400000;
const doDaty = (iso) => { const [r, m, d] = iso.split("-").map(Number); return new Date(r, m - 1, d).getTime(); };
const noweId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tasuj = (t) => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---- postępy ---- */
let postep = { dni: [], dobre: 0, wszystkie: 0, egzaminy: [], data: "", ...magazyn.czytaj("postep", {}) };
function zanotujAktywnosc() {
  const d = dzis();
  if (!postep.dni.includes(d)) postep.dni = [...postep.dni, d].slice(-400);
  magazyn.zapisz("postep", postep); pokazPostep();
}
function pokazPostep() {
  const mam = new Set(postep.dni);
  let seria = 0, d = new Date(); d.setHours(0, 0, 0, 0);
  if (!mam.has(d.getTime())) d.setDate(d.getDate() - 1);
  while (mam.has(d.getTime())) { seria++; d.setDate(d.getDate() - 1); }
  $("statSeria").textContent = seria === 1 ? "1 dzień" : `${seria} dni`;
  $("statQuiz").textContent = postep.wszystkie ? `${Math.round((postep.dobre / postep.wszystkie) * 100)}%` : "–";
  $("statFiszki").textContent = doPowtorki().length;
  const il = postep.data ? Math.round((doDaty(postep.data) - dzis()) / DOBA) : null;
  $("statEgz").textContent = il === null ? "ustaw datę" : il > 1 ? `${il} dni` : il === 1 ? "jutro" : il === 0 ? "dzisiaj" : "minął";
}
$("examDate").value = postep.data;
$("examDate").addEventListener("change", (e) => { postep.data = e.target.value; magazyn.zapisz("postep", postep); pokazPostep(); });

/* ---- notatki ---- */
let notatki = magazyn.czytaj("notatki", []), aktywna = notatki[0]?.id || null;
function zapiszNotatki() { if (!magazyn.zapisz("notatki", notatki)) komunikat("Przeglądarka nie pozwala zapisać notatek. Pobierz kopię."); }
function dodajNotatke(tytul, tag, tresc) {
  const stara = notatki.find((n) => n.tytul === tytul && n.tag === tag && tresc);
  if (stara) { aktywna = stara.id; komunikat("Ta notatka już jest w notatniku"); }
  else {
    const n = { id: noweId(), tytul, tag, tresc, czas: Date.now() };
    notatki.unshift(n); aktywna = n.id; zapiszNotatki();
    komunikat(`Dodano do notatek: ${tytul.slice(0, 50)}`);
  }
  $("noteSearch").value = ""; zanotujAktywnosc(); listaNotatek(); edytor();
}
function listaNotatek() {
  const q = bezOgonkow($("noteSearch").value.trim());
  const l = notatki.filter((n) => !q || bezOgonkow(`${n.tytul} ${n.tag} ${n.tresc}`).includes(q));
  $("noteList").innerHTML = l.map((n) => `<button type="button" class="note-item${n.id === aktywna ? " active" : ""}" data-id="${n.id}"><small>${esc(n.tag || "bez tematu")} · ${new Date(n.czas).toLocaleDateString("pl-PL")}</small>${esc(n.tytul || "Bez tytułu")}</button>`).join("")
    || `<p class="pusto">${q ? "Brak pasujących notatek." : "Tu pojawią się Twoje notatki. Utwórz pierwszą albo kliknij „Do notatek” przy chorobie, leku lub artykule."}</p>`;
}
function edytor() {
  const n = notatki.find((x) => x.id === aktywna);
  $("noteEditor").classList.toggle("nieaktywny", !n);
  ["noteTitle", "noteTag", "noteText", "noteDel", "noteToCard"].forEach((id) => { $(id).disabled = !n; });
  $("noteTitle").value = n?.tytul || ""; $("noteTag").value = n?.tag || ""; $("noteText").value = n?.tresc || "";
}
$("noteList").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) { aktywna = b.dataset.id; listaNotatek(); edytor(); } });
$("noteSearch").addEventListener("input", listaNotatek);
$("noteNew").addEventListener("click", () => { dodajNotatke("Nowa notatka", "", ""); $("noteTitle").focus(); $("noteTitle").select(); });
[["noteTitle", "tytul"], ["noteTag", "tag"], ["noteText", "tresc"]].forEach(([id, pole]) => $(id).addEventListener("input", (e) => {
  const n = notatki.find((x) => x.id === aktywna); if (!n) return;
  n[pole] = e.target.value; n.czas = Date.now(); zapiszNotatki(); listaNotatek();
}));
let usunieta = null;
$("noteDel").addEventListener("click", () => {
  const i = notatki.findIndex((x) => x.id === aktywna); if (i < 0) return;
  usunieta = { n: notatki[i], i }; notatki.splice(i, 1); aktywna = notatki[0]?.id || null;
  zapiszNotatki(); listaNotatek(); edytor(); $("noteUndo").hidden = false;
});
$("noteUndo").addEventListener("click", () => { if (!usunieta) return; notatki.splice(usunieta.i, 0, usunieta.n); aktywna = usunieta.n.id; usunieta = null; $("noteUndo").hidden = true; zapiszNotatki(); listaNotatek(); edytor(); });
$("noteToCard").addEventListener("click", () => {
  const t = $("noteText"), zazn = t.value.slice(t.selectionStart, t.selectionEnd).trim();
  if (!zazn) { komunikat("Zaznacz w notatce fragment, który ma być odpowiedzią."); t.focus(); return; }
  dodajFiszke($("noteTag").value || "Moje", $("noteTitle").value, zazn);
});
$("noteMd").addEventListener("click", () => {
  if (!notatki.length) return komunikat("Nie masz jeszcze notatek.");
  pobierzPlik("novamed-notatki.md", notatki.map((n) => `# ${n.tytul}\n\n*${n.tag}*\n\n${n.tresc}`).join("\n\n---\n\n"), "text/markdown");
});
function drukuj(lista) {
  if (!lista.length) return komunikat("Nie masz jeszcze notatek.");
  $("wydruk").innerHTML = lista.map((n) => `<article><h1>${esc(n.tytul || "Bez tytułu")}</h1><p class="wydruk-tag">${esc(n.tag || "")}${n.tag ? " · " : ""}${new Date(n.czas).toLocaleDateString("pl-PL")}</p><div>${esc(n.tresc)}</div></article>`).join("");
  document.body.classList.add("drukowanie"); window.print();
}
addEventListener("afterprint", () => document.body.classList.remove("drukowanie"));
$("notePrint").addEventListener("click", () => drukuj(notatki.filter((n) => n.id === aktywna)));
$("notePrintAll").addEventListener("click", () => drukuj(notatki));
$("backupBtn").addEventListener("click", () => pobierzPlik("novamed-kopia.json", JSON.stringify({ novamed: 1, notatki, fiszki, postep }, null, 1), "application/json"));
$("restoreFile").addEventListener("change", async (e) => {
  const plik = e.target.files[0]; if (!plik) return;
  try {
    const k = JSON.parse(await plik.text());
    if (!k.novamed) throw 0;
    const tekst = (v) => String(v ?? "");
    const mamN = new Set(notatki.map((n) => n.id)), mamF = new Set(fiszki.map((x) => x.id));
    const nn = (k.notatki || []).filter((n) => /^[\w-]+$/.test(n.id) && !mamN.has(n.id)).map((n) => ({ id: n.id, tytul: tekst(n.tytul), tag: tekst(n.tag), tresc: tekst(n.tresc), czas: Number(n.czas) || Date.now() }));
    const nf = (k.fiszki || []).filter((x) => /^[\w-]+$/.test(x.id) && !mamF.has(x.id)).map((x) => ({ id: x.id, cat: tekst(x.cat), a: tekst(x.a), b: tekst(x.b), pudelko: Math.min(5, Math.max(0, Number(x.pudelko) || 0)), termin: Number(x.termin) || 0 }));
    notatki.push(...nn); fiszki.push(...nf);
    aktywna ||= notatki[0]?.id; zapiszNotatki(); zapiszFiszki(); listaNotatek(); edytor(); nowaSesja();
    komunikat(`Wczytano: notatki ${nn.length}, fiszki ${nf.length}`);
  } catch (_) { komunikat("To nie jest plik kopii NovaMed."); }
  e.target.value = "";
});

/* ---- fiszki: 5 pudełek Leitnera ---- */
const PRZERWY = [0, 1, 3, 7, 14, 30];
let fiszki = magazyn.czytaj("fiszki", []);
fiszkiStart.forEach((s, i) => { const id = "s-" + i; const x = fiszki.find((y) => y.id === id); if (x) Object.assign(x, s); else fiszki.push({ id, ...s, pudelko: 0, termin: 0 }); });
let kolejka = [], odkryta = false;
function zapiszFiszki() { magazyn.zapisz("fiszki", fiszki); }
function doPowtorki(kat) { return fiszki.filter((x) => x.termin <= dzis() && (!kat || x.cat === kat)); }
function dodajFiszke(cat, a, b) {
  if (fiszki.some((x) => x.a === a && x.b === b)) return komunikat("Taka fiszka już istnieje");
  fiszki.push({ id: noweId(), cat, a, b, pudelko: 0, termin: 0 }); zapiszFiszki(); nowaSesja(); komunikat("Dodano fiszkę");
}
function nowaSesja() {
  const kat = $("cardCat").value, katy = [...new Set(fiszki.map((x) => x.cat))].sort((a, b) => a.localeCompare(b, "pl"));
  $("cardCat").innerHTML = `<option value="">Wszystkie dziedziny</option>` + katy.map((c) => `<option${c === kat ? " selected" : ""}>${esc(c)}</option>`).join("");
  kolejka = tasuj(doPowtorki(katy.includes(kat) ? kat : "")); pokazFiszke(); pokazPostep();
}
function pokazFiszke() {
  odkryta = false;
  const x = kolejka[0];
  $("cardRate").hidden = true; $("cardShow").hidden = !x;
  $("cardCount").textContent = `Do powtórki: ${kolejka.length} · wszystkich: ${fiszki.length}`;
  $("cardFace").innerHTML = x ? `<small>${esc(x.cat)} · pudełko ${x.pudelko}/5</small><strong>${esc(x.a)}</strong>` : `<strong>Na dziś wszystko powtórzone</strong><p>Kolejne fiszki wrócą w swoim terminie. Możesz dodać własne poniżej.</p>`;
}
function odkryj() { const x = kolejka[0]; if (!x || odkryta) return; odkryta = true; $("cardFace").innerHTML += `<p>${esc(x.b)}</p>`; $("cardShow").hidden = true; $("cardRate").hidden = false; }
$("cardShow").addEventListener("click", odkryj);
$("cardFace").addEventListener("click", odkryj);
$("cardRate").addEventListener("click", (e) => {
  const o = e.target.closest("[data-rate]")?.dataset.rate; if (!o) return;
  const x = kolejka.shift();
  if (o === "nie") { x.pudelko = 0; x.termin = 0; kolejka.push(x); }
  else { x.pudelko = Math.min(5, x.pudelko + (o === "latwe" ? 2 : 1)); const t = new Date(dzis()); t.setDate(t.getDate() + PRZERWY[x.pudelko]); x.termin = t.getTime(); }
  zapiszFiszki(); zanotujAktywnosc(); pokazFiszke(); if (kolejka.length) $("cardShow").focus();
});
$("cardCat").addEventListener("change", nowaSesja);
$("cardForm").addEventListener("submit", (e) => { e.preventDefault(); dodajFiszke($("cardNewCat").value.trim() || "Moje", $("cardFront").value.trim(), $("cardBack").value.trim()); $("cardFront").value = $("cardBack").value = ""; });

listaNotatek(); edytor(); nowaSesja();
