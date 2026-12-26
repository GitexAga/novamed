/* ARTYKUŁY NA BIEŻĄCO
   Europe PMC (zawiera bazę PubMed/MEDLINE i preprinty) oraz ClinicalTrials.gov. Bez kluczy i logowania. */
async function pobierzJson(url) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(t); }
}

const dziedziny = {
  "Dermatologia": '"dermatology" OR psoriasis OR "atopic dermatitis" OR melanoma OR "acne vulgaris"',
  "Kardiologia": 'cardiology OR "heart failure" OR "atrial fibrillation" OR "myocardial infarction"',
  "Neurologia": 'neurology OR stroke OR epilepsy OR "multiple sclerosis"',
  "Pulmonologia": 'asthma OR COPD OR pneumonia OR "pulmonary embolism"',
  "Onkologia": 'oncology OR "cancer immunotherapy" OR chemotherapy',
  "Diabetologia": '"type 2 diabetes" OR "type 1 diabetes" OR insulin',
  "Pediatria": 'pediatrics OR paediatrics OR neonatology',
  "Ginekologia": 'obstetrics OR gynecology OR preeclampsia OR endometriosis',
  "Psychiatria": 'psychiatry OR depression OR schizophrenia',
  "Chirurgia": 'surgery OR laparoscopic OR perioperative',
  "Gastroenterologia": 'gastroenterology OR "Crohn disease" OR cirrhosis',
  "Choroby zakaźne": '"infectious diseases" OR sepsis OR "antimicrobial resistance"',
  "Medycyna ratunkowa": '"emergency medicine" OR "cardiac arrest" OR resuscitation'
};
const typy = {
  "": "", review: '(PUB_TYPE:"Review" OR PUB_TYPE:"review-article")', meta: '(PUB_TYPE:"Meta-Analysis" OR PUB_TYPE:"Systematic Review")',
  rct: 'PUB_TYPE:"Randomized Controlled Trial"', guide: '(PUB_TYPE:"Practice Guideline" OR PUB_TYPE:"Guideline" OR TITLE:guideline OR TITLE:guidelines)', case: 'PUB_TYPE:"Case Reports"'
};
const art = { zapytanie: null, etykieta: "", kursor: "*", lista: [], nr: 0 };

$("artTopics").innerHTML = Object.keys(dziedziny).map((d) => `<button type="button" class="chip" data-topic="${d}">${d}</button>`).join("");

/* „łuszczyca” → „Psoriasis”: tłumaczenie przez powiązania haseł Wikipedii */
async function naAngielski(haslo) {
  const h = bezOgonkow(haslo);
  const d = diseasesData.find((x) => bezOgonkow(x.name).split(" (")[0] === h || bezOgonkow(x.name).replace(/.*\((.*)\).*/, "$1") === h || x.en.toLowerCase() === h);
  if (d) return d.en;
  const baza = "https://pl.wikipedia.org/w/api.php?";
  const wspolne = { action: "query", format: "json", origin: "*", redirects: 1, prop: "langlinks", lllang: "en", lllimit: "max" };
  const wyjmij = (j) => Object.values(j.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).map((s) => s.langlinks?.[0]?.["*"]).find(Boolean);
  try {
    let en = wyjmij(await pobierzJson(baza + new URLSearchParams({ ...wspolne, titles: haslo })));
    if (!en && /[ąćęłńóśźż]/i.test(haslo)) en = wyjmij(await pobierzJson(baza + new URLSearchParams({ ...wspolne, generator: "search", gsrsearch: haslo, gsrlimit: 3 })));
    return en ? en.replace(/\s*\(.*\)$/, "") : null;
  } catch (_) { return null; }
}

function linkiZewnetrzne(q) {
  const e = encodeURIComponent(q);
  $("extLinks").innerHTML = [
    ["Google Scholar", `https://scholar.google.com/scholar?hl=pl&q=${e}`],
    ["Scholar: ostatni rok", `https://scholar.google.com/scholar?hl=pl&as_ylo=${new Date().getFullYear() - 1}&q=${e}`],
    ["PubMed", `https://pubmed.ncbi.nlm.nih.gov/?term=${e}&sort=date`],
    ["Cochrane", `https://www.cochranelibrary.com/advanced-search?q=${e}&t=1`],
    ["Radiopaedia", `https://radiopaedia.org/search?scope=all&q=${e}`],
    ["DermNet", `https://dermnetnz.org/search.html?q=${e}`],
    ["Bookshelf", `https://www.ncbi.nlm.nih.gov/books/?term=${e}`],
    ["PMC: pełne teksty", `https://pmc.ncbi.nlm.nih.gov/search/?term=${e}`],
    ["medRxiv", `https://www.medrxiv.org/search/${e}`],
    ["MedlinePlus", `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=${e}`],
    ["WHO", `https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=${e}`]
  ].map(([n, u]) => `<a class="btn" target="_blank" rel="noopener" href="${u}">${n} ↗</a>`).join("");
}

/* Wejście z dowolnego miejsca strony: szukajArtykulow("psoriasis", "Łuszczyca") */
async function szukajArtykulow(haslo, etykieta) {
  if (!haslo) return;
  $("artQuery").value = etykieta || haslo;
  przejdzDo("artykuly");
  document.querySelectorAll("[data-topic]").forEach((b) => b.classList.remove("active"));
  const nr = ++art.nr;
  $("artStatus").textContent = "Szukam…";
  const en = etykieta ? haslo : await naAngielski(haslo);
  if (nr !== art.nr) return;
  const termin = en || haslo;
  art.haslo = termin; art.etykieta = etykieta || haslo;
  const slowa = termin.replace(/["()]/g, " ").trim().split(/\s+/);
  art.zapytanie = en && !etykieta ? `"${slowa.join(" ")}"` : slowa.join(" AND ");
  linkiZewnetrzne(termin);
  $("artTranslate").textContent = en && en.toLowerCase() !== (etykieta || haslo).toLowerCase() ? `Szukam po angielsku: „${en}”, bo większość publikacji jest w tym języku.` : "";
  pobierzArtykuly(true);
}

async function pobierzArtykuly(odNowa) {
  if (!art.zapytanie) return;
  const nr = ++art.nr;
  if (odNowa) { art.kursor = "*"; art.lista = []; $("artList").innerHTML = ""; }
  $("artMore").hidden = true; $("artStatus").textContent = "Pobieram najnowsze publikacje…";
  try {
    const zr = $("artSource").value;
    let nowe, razem;
    $("artType").disabled = $("artSort").disabled = $("artOpen").disabled = ["CT", "OA", "CR", "DOAJ"].includes(zr);
    const proste = art.zapytanie.replace(/["()]/g, "").replace(/ AND /g, " "), dzis = new Date().toISOString().slice(0, 10), str = art.kursor === "*" ? 1 : +art.kursor;
    if (zr === "CT") {
      const q = { "query.term": art.zapytanie, sort: "LastUpdatePostDate:desc", pageSize: 10, countTotal: true, fields: "NCTId,BriefTitle,OverallStatus,LastUpdatePostDate,LeadSponsorName,BriefSummary" };
      if (art.kursor !== "*") q.pageToken = art.kursor;
      const j = await pobierzJson("https://clinicaltrials.gov/api/v2/studies?" + new URLSearchParams(q));
      razem = j.totalCount ?? art.razem; art.nast = j.nextPageToken;
      nowe = (j.studies || []).map((s) => { const p = s.protocolSection; return {
        tytul: p.identificationModule.briefTitle, autorzy: p.sponsorCollaboratorsModule?.leadSponsor?.name || "", zrodlo: "ClinicalTrials.gov · " + p.identificationModule.nctId,
        data: p.statusModule.lastUpdatePostDateStruct?.date || "", abstrakt: p.descriptionModule?.briefSummary || "", url: "https://clinicaltrials.gov/study/" + p.identificationModule.nctId,
        znak: { RECRUITING: "Rekrutuje", COMPLETED: "Zakończone", NOT_YET_RECRUITING: "Przed rekrutacją", ACTIVE_NOT_RECRUITING: "W toku", TERMINATED: "Przerwane" }[p.statusModule.overallStatus] || "" }; });
    } else if (zr === "OA") {
      const j = await pobierzJson("https://api.openalex.org/works?" + new URLSearchParams({ search: art.zapytanie.replace(/ OR .*/, ""), filter: `to_publication_date:${dzis},type:article`, sort: "publication_date:desc", "per-page": 10, page: str }));
      razem = j.meta?.count; art.nast = str * 10 < razem ? str + 1 : null;
      nowe = j.results.map((a) => ({ tytul: czysty(a.title), autorzy: (a.authorships || []).slice(0, 8).map((x) => x.author.display_name).join(", "), zrodlo: a.primary_location?.source?.display_name || "OpenAlex", data: a.publication_date, abstrakt: odwroc(a.abstract_inverted_index), url: a.doi || a.id, cyt: a.cited_by_count, znak: a.open_access?.is_oa ? "Otwarty dostęp" : "" }));
    } else if (zr === "CR") {
      const j = (await pobierzJson("https://api.crossref.org/works?" + new URLSearchParams({ query: proste.replace(/ OR .*/, ""), filter: `type:journal-article,until-pub-date:${dzis},from-pub-date:${new Date().getFullYear() - 1}`, rows: 10, offset: (str - 1) * 10 }))).message;
      razem = j["total-results"]; art.nast = str * 10 < razem ? str + 1 : null;
      nowe = j.items.map((a) => ({ tytul: czysty([a.title].flat()[0] || "Bez tytułu"), autorzy: (a.author || []).slice(0, 8).map((x) => [x.given, x.family].filter(Boolean).join(" ")).join(", "), zrodlo: czysty([a["container-title"]].flat()[0] || "Crossref"), data: (a.published?.["date-parts"]?.[0] || []).map((x) => String(x).padStart(2, "0")).join("-"), abstrakt: czysty(a.abstract), url: "https://doi.org/" + a.DOI, cyt: a["is-referenced-by-count"], znak: "" }));
    } else if (zr === "DOAJ") {
      const j = await pobierzJson(`https://doaj.org/api/search/articles/${encodeURIComponent(proste.replace(/ OR .*/, ""))}?` + new URLSearchParams({ page: str, pageSize: 10, sort: "created_date:desc" }));
      razem = j.total; art.nast = str * 10 < razem ? str + 1 : null;
      nowe = j.results.map(({ id, bibjson: a }) => { const doi = a.identifier?.find((x) => x.type.toLowerCase() === "doi")?.id; return { tytul: czysty(a.title), autorzy: (a.author || []).slice(0, 8).map((x) => x.name).join(", "), zrodlo: a.journal?.title || "DOAJ", data: [a.year, a.month && String(a.month).padStart(2, "0")].filter(Boolean).join("-"), abstrakt: czysty(a.abstract), url: doi ? "https://doi.org/" + doi : "https://doaj.org/article/" + id, znak: "Otwarty dostęp" }; });
    } else {
      const cz = [`TITLE_ABS:(${art.zapytanie})`];
      cz.push(zr === "PPR" ? "SRC:PPR" : "SRC:MED", `FIRST_PDATE:[1900-01-01 TO ${dzis}]`);
      if (zr === "POL") cz.push("LANG:pol");
      if (typy[$("artType").value] && zr !== "PPR") cz.push(typy[$("artType").value]);
      if ($("artOpen").checked) cz.push("OPEN_ACCESS:y");
      const sort = { date: " sort_date:y", cited: " sort_cited:y", rel: "" }[$("artSort").value];
      const j = await pobierzJson("https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + new URLSearchParams({ query: cz.join(" AND ") + sort, format: "json", resultType: "core", pageSize: 10, cursorMark: art.kursor }));
      razem = j.hitCount; art.nast = j.nextCursorMark !== art.kursor ? j.nextCursorMark : null;
      nowe = (j.resultList?.result || []).map((a) => ({
        tytul: czysty(a.title), autorzy: a.authorString || "", zrodlo: a.journalInfo?.journal?.isoabbreviation || a.bookOrReportDetails?.publisher || (a.source === "PPR" ? "Preprint" : a.source),
        data: a.firstPublicationDate || a.pubYear, abstrakt: czysty(a.abstractText), url: a.doi ? "https://doi.org/" + a.doi : `https://europepmc.org/article/${a.source}/${a.id}`,
        cyt: a.citedByCount, znak: a.source === "PPR" ? "Preprint: bez recenzji" : a.isOpenAccess === "Y" ? "Otwarty dostęp" : "" }));
    }
    if (nr !== art.nr) return;
    art.razem = razem;
    const start = art.lista.length; art.lista.push(...nowe);
    $("artStatus").textContent = art.lista.length ? `${art.etykieta}: ${Number(razem || art.lista.length).toLocaleString("pl-PL")} wyników · pobrano ${new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}` : "Brak wyników. Usuń filtr albo wpisz ogólniejsze hasło, najlepiej po angielsku.";
    $("artList").insertAdjacentHTML("beforeend", nowe.map((a, i) => karta(a, start + i)).join(""));
    $("artMore").hidden = !art.nast || !nowe.length;
  } catch (_) {
    if (nr !== art.nr) return;
    $("artStatus").textContent = "Nie udało się pobrać artykułów. Sprawdź internet i kliknij „Szukaj” ponownie, albo użyj przycisków poniżej.";
  }
}

function odwroc(ix) { if (!ix) return ""; const s = []; for (const w in ix) for (const i of ix[w]) s[i] = w; return s.join(" "); }
function czysty(html) {
  if (!html) return "";
  return new DOMParser().parseFromString(html.replace(/<\/h\d>/g, ": ").replace(/<h\d>/g, " "), "text/html").body.textContent.trim();
}
const karta = (a, i) => `
  <article class="panel art-card">
    <div class="meta-line">${esc(a.zrodlo)} · ${esc(a.data)}${a.cyt ? ` · cytowania: ${a.cyt}` : ""}${a.znak ? ` · <span class="art-znak">${esc(a.znak)}</span>` : ""}</div>
    <h3><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.tytul)}</a></h3>
    <p class="art-aut">${esc(a.autorzy.length > 130 ? a.autorzy.slice(0, 130) + "…" : a.autorzy)}</p>
    ${a.abstrakt ? `<details><summary>Streszczenie</summary><p>${esc(a.abstrakt)}</p></details>` : ""}
    <div class="filters">
      <button type="button" class="btn" data-an="${i}">Do notatek</button>
      <a class="btn" target="_blank" rel="noopener" href="https://scholar.google.com/scholar?hl=pl&q=${encodeURIComponent(a.tytul)}">Scholar: cytowania ↗</a>
    </div>
  </article>`;

$("artList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-an]"); if (!b) return;
  const a = art.lista[b.dataset.an];
  dodajNotatke(a.tytul, "artykuł", `${a.autorzy}\n${a.zrodlo}, ${a.data}\n${a.url}\n\nNajważniejsze wnioski:\n- `);
});
$("artForm").addEventListener("submit", (e) => { e.preventDefault(); szukajArtykulow($("artQuery").value.trim()); });
["artSource", "artType", "artSort", "artOpen"].forEach((id) => $(id).addEventListener("change", () => pobierzArtykuly(true)));
$("artMore").addEventListener("click", () => { art.kursor = art.nast; pobierzArtykuly(false); });

function temat(nazwa) {
  document.querySelectorAll("[data-topic]").forEach((b) => b.classList.toggle("active", b.dataset.topic === nazwa));
  art.zapytanie = dziedziny[nazwa]; art.etykieta = nazwa; $("artQuery").value = ""; $("artTranslate").textContent = "";
  linkiZewnetrzne(dziedziny[nazwa].split(" OR ")[0].replace(/"/g, ""));
  magazyn.zapisz("temat", nazwa);
  pobierzArtykuly(true);
}
document.querySelectorAll("[data-topic]").forEach((b) => b.addEventListener("click", () => temat(b.dataset.topic)));

/* Pierwsze pobranie dopiero, gdy student dojdzie do tej sekcji */
new IntersectionObserver((w, o) => {
  if (!w[0].isIntersecting) return;
  o.disconnect();
  if (!art.zapytanie && !art.nr) { const t = magazyn.czytaj("temat", "Dermatologia"); temat(dziedziny[t] ? t : "Dermatologia"); }
}, { rootMargin: "200px" }).observe($("artykuly"));
linkiZewnetrzne("dermatology");
