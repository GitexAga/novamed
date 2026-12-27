/* KSIĄŻKI: własne PDF-y (zostają w tej przeglądarce), stare atlasy z archive.org i rozdziały z NCBI Bookshelf */
const polka = (tryb, fn) => new Promise((ok, nie) => { const r = indexedDB.open("novamed_ksiazki", 1); r.onupgradeneeded = () => r.result.createObjectStore("pdf", { keyPath: "id" }); r.onerror = () => nie(r.error); r.onsuccess = () => { const t = r.result.transaction("pdf", tryb), q = fn(t.objectStore("pdf")); t.oncomplete = () => { ok(q?.result); r.result.close(); }; t.onerror = () => nie(t.error); }; });
const czyt = { pdf: null, str: 1, skala: 1, id: null, nr: 0 };
async function mojePdf() {
  let l = []; try { l = (await polka("readonly", (s) => s.getAll())) || []; } catch (_) { $("ksMoje").innerHTML = `<p class="pusto">Ta przeglądarka nie pozwala zapisywać plików.</p>`; return; }
  $("ksMoje").innerHTML = l.map((k) => `<div class="ks-moja"><button type="button" class="btn" data-pdf="${k.id}">${esc(k.nazwa)}<small> strona ${k.str || 1}</small></button><button type="button" class="btn" data-usun="${k.id}" aria-label="Usuń ${esc(k.nazwa)}">Usuń</button></div>`).join("") || `<p class="pusto">Brak plików. Wczytaj podręcznik, skrypt albo artykuł w PDF.</p>`;
}
$("ksPlik").addEventListener("change", async (e) => {
  for (const f of e.target.files) { const id = noweId(); try { await polka("readwrite", (s) => s.put({ id, nazwa: f.name.replace(/\.pdf$/i, ""), plik: f, str: 1 })); await otworzPdf(id); } catch (_) { komunikat("Nie udało się zapisać pliku. Może brakować miejsca."); } }
  e.target.value = ""; mojePdf();
});
$("ksMoje").addEventListener("click", async (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.pdf) otworzPdf(b.dataset.pdf); if (b.dataset.usun && confirm("Usunąć ten PDF z przeglądarki?")) { await polka("readwrite", (s) => s.delete(b.dataset.usun)); if (czyt.id === b.dataset.usun) $("ksCzytnik").hidden = true; mojePdf(); } });
async function otworzPdf(id) {
  const k = await polka("readonly", (s) => s.get(id)); if (!k) return;
  $("ksCzytnik").hidden = false; $("ksRamka").hidden = true; $("ksRamka").innerHTML = ""; $("ksPdf").hidden = false; $("ksTytul").textContent = k.nazwa;
  try { const lib = await pdfjs(); czyt.pdf = await lib.getDocument({ data: new Uint8Array(await k.plik.arrayBuffer()), isEvalSupported: false }).promise; } catch (_) { komunikat("Tego pliku nie da się otworzyć."); return; }
  czyt.id = id; czyt.nazwa = k.nazwa; czyt.tekst = {}; await stronaPdf(k.str || 1); $("ksCzytnik").scrollIntoView();
}
async function stronaPdf(n) {
  if (!czyt.pdf) return; czyt.str = Math.max(1, Math.min(czyt.pdf.numPages, n)); const nr = ++czyt.nr;
  $("ksStr").value = czyt.str; $("ksIle").textContent = "z " + czyt.pdf.numPages;
  const s = await czyt.pdf.getPage(czyt.str), v1 = s.getViewport({ scale: 1 }), sz = Math.min($("ksPdf").clientWidth - 20, 900) * czyt.skala, v = s.getViewport({ scale: (sz / v1.width) * Math.min(2, devicePixelRatio || 1) }), cv = document.createElement("canvas");
  cv.width = v.width; cv.height = v.height; cv.style.width = sz + "px"; await s.render({ canvasContext: cv.getContext("2d"), viewport: v }).promise;
  if (nr !== czyt.nr) return; $("ksKartka").replaceChildren(cv);
  const k = await polka("readonly", (x) => x.get(czyt.id)); if (k) { k.str = czyt.str; await polka("readwrite", (x) => x.put(k)); }
}
const tekstStr = async (n) => (czyt.tekst[n] ??= (await (await czyt.pdf.getPage(n)).getTextContent()).items.map((x) => x.str).join(" ").replace(/\s+/g, " "));
$("ksPop").onclick = () => stronaPdf(czyt.str - 1); $("ksNast").onclick = () => stronaPdf(czyt.str + 1); $("ksStr").onchange = (e) => stronaPdf(+e.target.value || 1);
$("ksWiecej").onclick = () => { czyt.skala = Math.min(2.5, czyt.skala * 1.2); stronaPdf(czyt.str); }; $("ksMniej").onclick = () => { czyt.skala = Math.max(0.5, czyt.skala / 1.2); stronaPdf(czyt.str); };
$("ksZamknij").onclick = () => { $("ksCzytnik").hidden = true; $("ksRamka").innerHTML = ""; mojePdf(); };
$("ksNotatka").onclick = async () => dodajNotatke(`${czyt.nazwa}, s. ${czyt.str}`, "książki", ((await tekstStr(czyt.str)).slice(0, 1200) || "Strona jest skanem bez tekstu.") + "\n\nMoje uwagi:\n- ");
$("ksZnajdz").addEventListener("submit", async (e) => {
  e.preventDefault(); const q = bezOgonkow($("ksHaslo").value.trim()); if (!q || !czyt.pdf) return; const N = czyt.pdf.numPages, pdf = czyt.pdf; komunikat("Szukam w pliku…");
  for (let i = 1; i <= N; i++) { const n = ((czyt.str - 1 + i) % N) + 1; if (bezOgonkow(await tekstStr(n)).includes(q)) { if (pdf === czyt.pdf) { stronaPdf(n); komunikat(`Znaleziono na stronie ${n}`); } return; } }
  komunikat("Nie ma tego słowa. Skany bez warstwy tekstowej nie dają się przeszukać.");
});
/* ---- archive.org ---- */
function czytajArchiwum(id, tytul) {
  if (!/^[\w.\-]+$/.test(id)) return; $("ksCzytnik").hidden = false; $("ksPdf").hidden = true; $("ksRamka").hidden = false; $("ksTytul").textContent = tytul;
  $("ksRamka").innerHTML = `<iframe src="https://archive.org/embed/${id}" title="${esc(tytul)}" allowfullscreen loading="lazy"></iframe><p class="zrodlo">Książka otwiera się z Internet Archive. <a href="https://archive.org/details/${id}" target="_blank" rel="noopener">Otwórz w nowej karcie i pobierz PDF ↗</a></p>`; $("ksCzytnik").scrollIntoView();
}
const okladka = (id, t, a, g) => `<button type="button" class="panel prep-karta" data-arch="${esc(id)}" data-t="${esc(t)}"><span class="prep-mini okl"><img loading="lazy" alt="" src="https://archive.org/services/img/${encodeURIComponent(id)}" onerror="this.remove()" /></span><small>${esc(g)}</small><b>${esc(t)}</b><span class="zrodlo ks-aut">${esc(a)}</span></button>`;
const polkaArch = (l) => { $("ksPolka").innerHTML = l.map((k) => okladka(...k)).join(""); };
$("ksPolka").addEventListener("click", (e) => { const b = e.target.closest("[data-arch]"); if (b) czytajArchiwum(b.dataset.arch, b.dataset.t); });
$("ksArch").addEventListener("submit", async (e) => {
  e.preventDefault(); const q = $("ksArchQ").value.trim().replace(/[^\p{L}\p{N} ]/gu, " "); if (!q) return polkaArch(ksiazki); $("ksArchStan").textContent = "Szukam…";
  try {
    const en = (await naAngielski(q)) || q, p = new URLSearchParams({ q: `(title:(${en}) OR subject:(${en})) AND mediatype:texts AND year:[1500 TO 1928] AND (medicine OR medical OR anatomy OR surgery OR physiology OR histology OR diseases)`, rows: 18, output: "json" }); ["identifier", "title", "creator", "year"].forEach((f) => p.append("fl[]", f)); p.append("sort[]", "downloads desc");
    const l = (await pobierzJson("https://archive.org/advancedsearch.php?" + p)).response.docs; polkaArch(l.map((d) => [d.identifier, [d.title].flat()[0], [[d.creator].flat()[0], d.year].filter(Boolean).join(", "), "Internet Archive"]));
    $("ksArchStan").textContent = l.length ? `Wyniki dla „${en}” wydane do 1928 roku.` : "Brak książek. Spróbuj hasła po angielsku.";
  } catch (_) { $("ksArchStan").textContent = "Internet Archive nie odpowiada. Spróbuj za chwilę."; }
});
$("ksArchReset").onclick = () => { $("ksArchQ").value = ""; $("ksArchStan").textContent = ""; polkaArch(ksiazki); };
/* ---- NCBI Bookshelf ---- */
async function szukajRozdzialow(q) {
  $("ksNcbiQ").value = q; $("ksNcbiStan").textContent = "Szukam rozdziałów…"; $("ksNcbi").innerHTML = "";
  try {
    const en = /^[\x00-\x7F]+$/.test(q) && q.includes(" ") ? q : (await naAngielski(q)) || q, B = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";
    const ids = (await pobierzJson(B + "esearch.fcgi?" + new URLSearchParams({ db: "books", term: `${en} AND statpearls[book] AND chapter[rtype]`, retmode: "json", retmax: 16, sort: "relevance" }))).esearchresult.idlist || [];
    const w = ids.length ? (await pobierzJson(B + "esummary.fcgi?" + new URLSearchParams({ db: "books", id: ids.join(), retmode: "json" }))).result : {}, byly = new Set();
    const l = ids.map((i) => w[i]).filter((x) => x && /^NBK\d+$/.test(x.chapteraccessionid || "") && !byly.has(x.chapteraccessionid) && byly.add(x.chapteraccessionid));
    $("ksNcbi").innerHTML = l.map((x) => `<a class="btn" target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/books/${x.chapteraccessionid}/">${esc(czysty((x.bookinfo || "").match(/type="chapter"[^>]*><Title>(.*?)<\/Title>/)?.[1] || x.title))} ↗</a>`).join("");
    $("ksNcbiStan").textContent = l.length ? `StatPearls, hasło „${en}”.` : "Brak rozdziałów. Spróbuj krótszego hasła.";
  } catch (_) { $("ksNcbiStan").textContent = "Bookshelf nie odpowiada. Spróbuj za chwilę."; }
}
$("ksNcbiF").addEventListener("submit", (e) => { e.preventDefault(); const q = $("ksNcbiQ").value.trim(); if (q) szukajRozdzialow(q); });
let ksDzial = "";
const rysujLinki = () => { $("ksDz").innerHTML = ["", ...new Set(wspolczesne.map((x) => x[3]))].map((d) => `<button type="button" class="chip${d === ksDzial ? " active" : ""}" data-ksd="${d}">${d || "Wszystkie"}</button>`).join(""); $("ksLinki").innerHTML = wspolczesne.filter((x) => !ksDzial || x[3] === ksDzial).map(([n, u, o, d]) => `<a class="panel info-card" href="${u}" target="_blank" rel="noopener"><b>${n} ↗</b><span>${o}</span><small class="ks-dz">${d}</small></a>`).join(""); };
$("ksDz").addEventListener("click", (e) => { const b = e.target.closest("[data-ksd]"); if (b) { ksDzial = b.dataset.ksd; rysujLinki(); } }); rysujLinki();
let ksStart = false; document.addEventListener("widok", (e) => { if (e.detail === "ksiazki" && !ksStart) { ksStart = true; mojePdf(); polkaArch(ksiazki); } });
