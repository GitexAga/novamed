/* NovaMed: rdzeń strony (EKG, encyklopedia, leki, laboratorium, zapis sesji).
   Treści są w folderze dane/, atlas 3D, artykuły i nauka w folderze js/. */
const STORAGE_KEY = "novamed_edu_v2";
let selectedOrganKey = "heart";

/* ================= NARZĘDZIA WSPÓLNE ================= */
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const bezOgonkow = (t) => String(t).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const magazyn = {
  czytaj(k, domyslne) { try { return JSON.parse(localStorage.getItem("novamed_" + k)) ?? domyslne; } catch (_) { return domyslne; } },
  zapisz(k, v) { try { localStorage.setItem("novamed_" + k, JSON.stringify(v)); return true; } catch (_) { return false; } }
};
let toastTimer;
function komunikat(tekst) {
  const t = $("toast");
  t.textContent = tekst; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
/* Zakładki: każda sekcja należy do widoku (data-widok), w menu widać tylko jeden naraz */
let widokAkt = "";
function przejdzDo(id) {
  const cel = $(id)?.dataset.widok ? $(id) : $("monitor"), v = cel.dataset.widok;
  if (v !== widokAkt) {
    widokAkt = v;
    document.querySelectorAll("[data-widok]").forEach((s) => { s.hidden = s.dataset.widok !== v; });
    document.querySelectorAll(".nav a").forEach((a) => { const on = $(a.hash.slice(1))?.dataset.widok === v; a.classList.toggle("active", on); if (on) { a.setAttribute("aria-current", "page"); a.scrollIntoView({ block: "nearest", inline: "center" }); } else a.removeAttribute("aria-current"); });
    document.dispatchEvent(new CustomEvent("widok", { detail: v }));
  }
  if (location.hash !== "#" + cel.id) history.pushState(null, "", "#" + cel.id);
  const pierwsza = document.querySelector(`[data-widok="${v}"]`);
  if (cel === pierwsza) scrollTo(0, 0); else cel.scrollIntoView();
}
addEventListener("popstate", () => przejdzDo(location.hash.slice(1)));
document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); przejdzDo(a.hash.slice(1)); } });
function pobierzPlik(nazwa, tresc, typ) {
  const url = URL.createObjectURL(new Blob([tresc], { type: typ }));
  const a = document.createElement("a"); a.href = url; a.download = nazwa; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ================= EKG CANVAS (HiDPI) ================= */
const rhythms = {
  normal: { hr: 72, spo2: "99%", bp: "118/76", speed: 2.2, amp: 1 },
  tachy: { hr: 118, spo2: "97%", bp: "136/86", speed: 3.6, amp: 1.15 },
  brady: { hr: 49, spo2: "98%", bp: "106/68", speed: 1.4, amp: 0.9 },
  exercise: { hr: 142, spo2: "96%", bp: "152/82", speed: 4.3, amp: 1.25 }
};
let currentRhythmKey = "normal";
let currentRhythm = rhythms.normal;
let ecgPaused = false;

const ecgCanvas = document.getElementById("ecgCanvas");
const ecgCtx = ecgCanvas.getContext("2d");
let ecgW = 640, ecgH = 280, ecgX = 0, ecgY = 140;

function resizeEcg() {
  const rect = ecgCanvas.getBoundingClientRect();
  ecgW = Math.max(300, Math.round(rect.width || 640));
  ecgH = Math.max(180, Math.round(rect.height || 280));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ecgCanvas.width = Math.round(ecgW * dpr);
  ecgCanvas.height = Math.round(ecgH * dpr);
  ecgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ecgCtx.fillStyle = "#050912";
  ecgCtx.fillRect(0, 0, ecgW, ecgH);
  ecgX = 0;
  ecgY = ecgH / 2;
}

function ecgSample(phase) {
  const p = phase % 1;
  if (p > 0.12 && p < 0.2) return -14 * Math.sin(((p - 0.12) / 0.08) * Math.PI);
  if (p > 0.28 && p < 0.32) return 18;
  if (p >= 0.32 && p < 0.37) return -78;
  if (p >= 0.37 && p < 0.42) return 32;
  if (p > 0.54 && p < 0.72) return -24 * Math.sin(((p - 0.54) / 0.18) * Math.PI);
  return 0;
}

function loopEcg() {
  if (!ecgPaused) {
    const mid = ecgH / 2;
    ecgCtx.fillStyle = "#050912";
    ecgCtx.fillRect(ecgX + 1, 0, 26, ecgH);
    const nextX = (ecgX + currentRhythm.speed) % ecgW;
    const phase = (nextX / 130) * (currentRhythm.hr / 72);
    const nextY = mid + ecgSample(phase) * currentRhythm.amp;

    ecgCtx.strokeStyle = "#00d4ff";
    ecgCtx.lineWidth = 2.2;
    ecgCtx.beginPath();
    if (nextX > ecgX) {
      ecgCtx.moveTo(ecgX, ecgY);
      ecgCtx.lineTo(nextX, nextY);
    } else {
      ecgCtx.moveTo(0, mid);
      ecgCtx.lineTo(nextX, nextY);
    }
    ecgCtx.stroke();
    ecgX = nextX;
    ecgY = nextY;
  }
  requestAnimationFrame(loopEcg);
}

resizeEcg();
window.addEventListener("resize", resizeEcg);
document.addEventListener("widok", (e) => { if (e.detail === "start") resizeEcg(); });
loopEcg();

function setRhythm(key) {
  currentRhythmKey = rhythms[key] ? key : "normal";
  currentRhythm = rhythms[currentRhythmKey];
  document.querySelectorAll("[data-rhythm]").forEach((b) => b.classList.toggle("active", b.dataset.rhythm === currentRhythmKey));
  document.getElementById("hrValue").textContent = `${currentRhythm.hr} bpm`;
  document.getElementById("spo2Value").textContent = currentRhythm.spo2;
  document.getElementById("bpValue").textContent = currentRhythm.bp;
  saveSession();
}

document.querySelectorAll("[data-rhythm]").forEach((btn) => btn.addEventListener("click", () => setRhythm(btn.dataset.rhythm)));
document.getElementById("toggleEcgBtn").addEventListener("click", (e) => {
  ecgPaused = !ecgPaused;
  e.currentTarget.textContent = ecgPaused ? "Wznów EKG" : "Pauza EKG";
  const st = document.getElementById("ecgStatus");
  st.textContent = ecgPaused ? "PAUSED" : "ONLINE";
  st.style.color = ecgPaused ? "#f59e0b" : "";
});

/* ================= CHOROBY & FARMAKOLOGIA ================= */
let activeSys = "all";
let audienceDetailed = true;
let activeDrugClass = "all";
const searchInput = document.getElementById("globalSearch");
const encSearch = document.getElementById("encSearch");

const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
let lastFocused = null;

function openModal(cat, title, body, blocks, akcje = []) {
  lastFocused = document.activeElement;
  document.getElementById("modalCat").textContent = cat;
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").textContent = body;
  document.getElementById("modalSections").innerHTML = blocks
    .map((b) => `<div class="modal-block"><h4>${b.label}</h4><ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`)
    .join("");
  const box = $("modalActions");
  box.innerHTML = "";
  akcje.forEach((a) => {
    const el = document.createElement(a.href ? "a" : "button");
    el.className = "btn"; el.textContent = a.label;
    if (a.href) { el.href = a.href; el.target = "_blank"; el.rel = "noopener"; }
    else { el.type = "button"; el.addEventListener("click", a.fn); }
    box.appendChild(el);
  });
  modalBackdrop.hidden = false;
  document.body.classList.add("modal-open");
  modalClose.focus();
}

function closeModal() {
  if (modalBackdrop.hidden) return;
  modalBackdrop.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocused?.focus) lastFocused.focus();
}

modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => { if (e.target === modalBackdrop) closeModal(); });
document.addEventListener("keydown", (e) => {
  if (modalBackdrop.hidden) return;
  if (e.key === "Escape") return closeModal();
  if (e.key !== "Tab") return;
  const f = modalBackdrop.querySelectorAll("button, a[href]");
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

const scholarUrl = (q) => `https://scholar.google.com/scholar?hl=pl&q=${encodeURIComponent(q)}`;

function otworzChorobe(d) {
  const bloki = [
    { label: "Patofizjologia", items: d.patho },
    { label: "Diagnostyka", items: d.diag },
    { label: "Czerwone flagi", items: d.redFlags },
    { label: "Leczenie", items: d.drugs }
  ];
  const akcje = [
    { label: "Najnowsze artykuły", fn: () => { closeModal(); szukajArtykulow(d.en, d.name); } },
    { label: "Dodaj do notatek", fn: () => { dodajNotatke(d.name, d.system, `${d.summary}\n${d.studentDetail}\n\n` + bloki.map((b) => `${b.label}:\n` + b.items.map((i) => `- ${i}`).join("\n")).join("\n\n")); } },
    { label: "Google Scholar", href: scholarUrl(d.en) }
  ];
  if (d.organ) akcje.push({ label: "Model 3D narządu", fn: () => { closeModal(); przejdzDo("atlas3d"); trybAtlasu("narzady"); pokazNarzad(d.organ); } });
  openModal(`${d.system.toUpperCase()} · ICD-10 ${d.icd}`, d.name, `${d.summary} ${d.studentDetail}`, bloki, akcje);
}

function otworzLek(dr) {
  const bloki = [
    { label: "Farmakokinetyka i uwagi praktyczne", items: [dr.pk] },
    { label: "Przeciwwskazania i uwagi", items: dr.contra },
    { label: "Wskazania / powiązania", items: dr.diseases }
  ];
  const nazwa = dr.name.replace(/\s*\(.*/, "");
  openModal(`FARMAKOLOGIA · ${dr.cls.toUpperCase()}`, dr.name, dr.moa, bloki, [
    { label: "Dodaj do notatek", fn: () => dodajNotatke(dr.name, "farmakologia", `${dr.moa}\n\n` + bloki.map((b) => `${b.label}:\n` + b.items.map((i) => `- ${i}`).join("\n")).join("\n\n")) },
    { label: "Najnowsze artykuły", fn: () => { closeModal(); szukajArtykulow(nazwa); } },
    { label: "Google Scholar", href: scholarUrl(nazwa) }
  ]);
}

/* Filtry budowane z danych: nowa dziedzina w pliku = nowy przycisk na stronie */
function zbudujFiltry(boxId, wartosci, atrybut, przed) {
  const box = $(boxId);
  wartosci.forEach((v) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.dataset[atrybut] = v;
    b.textContent = v[0].toUpperCase() + v.slice(1);
    box.insertBefore(b, przed);
  });
}
zbudujFiltry("diseaseFilters", [...new Set(diseasesData.map((d) => d.system))], "sys", $("audienceToggle"));
zbudujFiltry("drugFilters", [...new Set(drugsData.map((d) => d.cls))], "drugClass", null);

function renderDiseases() {
  const q = bezOgonkow(encSearch.value.trim());
  const list = diseasesData.filter((d) => {
    const sysOk = activeSys === "all" || d.system === activeSys;
    const text = bezOgonkow([d.name, d.en, d.icd, d.summary, ...d.patho, ...d.diag, ...d.drugs].join(" "));
    return sysOk && (!q || text.includes(q));
  });

  const grid = document.getElementById("diseasesGrid");
  grid.innerHTML = list.map((d) => `
    <article class="panel info-card" tabindex="0" role="button" data-disease="${d.id}">
      <div class="meta-line">${d.system.toUpperCase()} · ICD-10: ${d.icd}</div>
      <h3>${d.name}</h3>
      <p style="color:var(--muted);margin:0 0 10px;">${audienceDetailed ? d.studentDetail : d.summary}</p>
      <div class="tag-row">${d.drugs.map((dr) => `<span class="tag-pill">${dr}</span>`).join("")}</div>
    </article>
  `).join("") || `<p class="pusto">Nie ma tego w podręcznej encyklopedii. Kliknij „Szukaj w sieci”, żeby pobrać hasło z Wikipedii.</p>`;
  $("diseaseCount").textContent = `${list.length} z ${diseasesData.length} chorób`;

  grid.querySelectorAll("[data-disease]").forEach((card) => {
    const d = diseasesData.find((x) => x.id === card.dataset.disease);
    const open = () => otworzChorobe(d);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

function renderDrugs() {
  const q = bezOgonkow($("drugSearch").value.trim());
  const list = drugsData.filter((dr) => {
    const clsOk = activeDrugClass === "all" || dr.cls === activeDrugClass;
    const text = bezOgonkow([dr.name, dr.cls, dr.moa, dr.pk, ...dr.contra, ...dr.diseases].join(" "));
    return clsOk && (!q || text.includes(q));
  });

  const grid = document.getElementById("drugsGrid");
  grid.innerHTML = list.map((dr) => `
    <article class="panel info-card" tabindex="0" role="button" data-drug="${drugsData.indexOf(dr)}">
      <div class="meta-line">${dr.cls.toUpperCase()}</div>
      <h3>${dr.name}</h3>
      <p style="color:var(--muted);margin:0 0 10px;">${dr.moa}</p>
      <div class="tag-row">${dr.diseases.map((ds) => `<span class="tag-pill">${ds}</span>`).join("")}</div>
    </article>
  `).join("") || `<p style="color:var(--muted);">Brak leków spełniających kryteria.</p>`;

  grid.querySelectorAll("[data-drug]").forEach((card) => {
    const dr = drugsData[Number(card.dataset.drug)];
    const open = () => otworzLek(dr);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

document.querySelectorAll("#diseaseFilters .chip").forEach((ch) => ch.addEventListener("click", () => {
  document.querySelectorAll("#diseaseFilters .chip").forEach((c) => c.classList.remove("active"));
  ch.classList.add("active");
  activeSys = ch.dataset.sys;
  renderDiseases();
}));

document.getElementById("audienceToggle").addEventListener("click", (e) => {
  audienceDetailed = !audienceDetailed;
  e.currentTarget.textContent = audienceDetailed ? "Tryb: Student (szczegóły)" : "Tryb: Skrót";
  renderDiseases();
});

document.querySelectorAll("#drugFilters .chip").forEach((ch) => ch.addEventListener("click", () => {
  document.querySelectorAll("#drugFilters .chip").forEach((c) => c.classList.remove("active"));
  ch.classList.add("active");
  activeDrugClass = ch.dataset.drugClass;
  renderDrugs();
}));

encSearch.addEventListener("input", renderDiseases);
$("drugSearch").addEventListener("input", renderDrugs);

/* Encyklopedia z sieci: polska Wikipedia (otwarte API) */
async function szukajWWikipedii(haslo) {
  const box = $("wikiResults");
  if (!haslo) { komunikat("Najpierw wpisz nazwę choroby lub pojęcie."); encSearch.focus(); return; }
  box.innerHTML = `<p class="pusto">Szukam: ${esc(haslo)}…</p>`;
  try {
    const u = "https://pl.wikipedia.org/w/api.php?" + new URLSearchParams({
      action: "query", format: "json", origin: "*", redirects: 1, generator: "search", gsrsearch: haslo, gsrlimit: 6,
      prop: "extracts|langlinks", exintro: 1, explaintext: 1, exlimit: "max", lllang: "en", lllimit: "max" });
    const j = await pobierzJson(u);
    const strony = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index);
    if (!strony.length) { box.innerHTML = `<p class="pusto">Brak wyników dla „${esc(haslo)}”. Sprawdź pisownię albo poszukaj w artykułach.</p>`; return; }
    box.innerHTML = `<p class="zrodlo">Wyniki z polskiej Wikipedii (CC BY-SA). Traktuj je jako wstęp, a szczegóły sprawdzaj w podręczniku.</p>` + strony.map((s, i) => `
      <article class="panel wiki-card">
        <h3>${esc(s.title)}</h3>
        <p>${esc((s.extract || "Brak wstępu w haśle.").slice(0, 420))}${(s.extract || "").length > 420 ? "…" : ""}</p>
        <div class="filters">
          <a class="btn" target="_blank" rel="noopener" href="https://pl.wikipedia.org/wiki/${encodeURIComponent(s.title.replace(/ /g, "_"))}">Całe hasło</a>
          <button type="button" class="btn" data-wn="${i}">Do notatek</button>
          <button type="button" class="btn" data-wa="${i}">Artykuły</button>
        </div>
      </article>`).join("");
    box.querySelectorAll("[data-wn]").forEach((b) => b.addEventListener("click", () => { const s = strony[b.dataset.wn]; dodajNotatke(s.title, "encyklopedia", (s.extract || "") + "\n\nŹródło: Wikipedia, " + s.title); }));
    box.querySelectorAll("[data-wa]").forEach((b) => b.addEventListener("click", () => { const s = strony[b.dataset.wa]; szukajArtykulow(s.langlinks?.[0]?.["*"] || s.title, s.title); }));
  } catch (_) {
    box.innerHTML = `<p class="pusto">Nie udało się połączyć z Wikipedią. Sprawdź internet i spróbuj ponownie.</p>`;
  }
}
$("wikiBtn").addEventListener("click", () => szukajWWikipedii(encSearch.value.trim()));
encSearch.addEventListener("keydown", (e) => { if (e.key === "Enter") szukajWWikipedii(encSearch.value.trim()); });

/* Wyszukiwarka w górnym pasku: podpowiedzi ze wszystkich działów */
const wyniki = $("searchResults");
function podpowiedzi() {
  const surowe = searchInput.value.trim(), q = bezOgonkow(surowe);
  if (q.length < 2) { wyniki.hidden = true; return; }
  const traf = [];
  const dodaj = (typ, nazwa, fn) => traf.push({ typ, nazwa, fn });
  diseasesData.filter((d) => bezOgonkow(d.name + " " + d.en).includes(q)).slice(0, 4).forEach((d) => dodaj("choroba", d.name, () => otworzChorobe(d)));
  drugsData.filter((d) => bezOgonkow(d.name).includes(q)).slice(0, 3).forEach((d) => dodaj("lek", d.name, () => otworzLek(d)));
  (window.CIALO_SPIS || []).filter((x) => bezOgonkow(x[2] + " " + x[3] + " " + x[4]).includes(q))
    .sort((a, b) => bezOgonkow(b[2]).startsWith(q) - bezOgonkow(a[2]).startsWith(q) || (b[2] ? 1 : 0) - (a[2] ? 1 : 0)).slice(0, 5)
    .forEach((x) => dodaj("model 3D", (x[2] || x[3] || x[4]) + (x[5] === "l" ? " (lewa)" : x[5] === "r" ? " (prawa)" : ""), () => { przejdzDo("atlas3d"); trybAtlasu("cialo"); cialo.pokaz(x[0], x[1]); }));
  preparaty.filter((x) => bezOgonkow(x.n).includes(q)).slice(0, 2).forEach((x) => dodaj("preparat", x.n, () => { przejdzDo("preparaty"); pokazPreparat(preparaty.indexOf(x)); }));
  zwiazki.filter((x) => bezOgonkow(x.n).includes(q)).slice(0, 2).forEach((x) => dodaj("chemia", x.n, () => { przejdzDo("preparaty"); pokazZwiazek(zwiazki.indexOf(x)); $("chemOpis").scrollIntoView({ block: "center" }); }));
  fiszkiStart.filter((x) => bezOgonkow(x.a).includes(q)).slice(0, 2).forEach((x) => dodaj("pojęcie", x.a, () => openModal("POJĘCIE · " + x.cat.toUpperCase(), x.a, x.b, [])));
  specjalizacje.filter((x) => bezOgonkow(x.n).includes(q)).slice(0, 3).forEach((x) => dodaj("specjalizacja", x.n, () => { przejdzDo("specjalizacje"); pokazSpecjalizacje(specjalizacje.indexOf(x)); }));
  katalogOperacji.filter((x) => bezOgonkow(x.n + " " + x.org).includes(q)).slice(0, 4).forEach((x) => dodaj("operacja", x.n, () => { przejdzDo("sala"); novyKatalog.pokaz(x.id); }));
  procedury.filter((x) => bezOgonkow(x.n).includes(q)).slice(0, 2).forEach((x) => dodaj("procedura", x.n, () => openModal("PROCEDURA", x.n, "Uważaj: " + x.u, [{ label: "Kroki", items: x.k }])));
  pierwiastki.forEach((x, i) => { if (bezOgonkow(x[1]).startsWith(q)) dodaj("pierwiastek", x[1], () => { przejdzDo("pierwiastki"); pokazPierwiastek(i + 1); }); });
  dodaj("artykuły", `Szukaj publikacji: ${surowe}`, () => szukajArtykulow(surowe));
  dodaj("encyklopedia", `Szukaj hasła w sieci: ${surowe}`, () => { encSearch.value = surowe; renderDiseases(); przejdzDo("choroby"); szukajWWikipedii(surowe); });
  wyniki.innerHTML = traf.map((t, i) => `<button type="button" data-i="${i}"><small>${t.typ}</small>${esc(t.nazwa)}</button>`).join("");
  wyniki.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { wyniki.hidden = true; traf[b.dataset.i].fn(); }));
  wyniki.hidden = false;
}
searchInput.addEventListener("input", podpowiedzi);
searchInput.addEventListener("focus", podpowiedzi);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); wyniki.querySelector("button")?.click(); }
  if (e.key === "ArrowDown") { e.preventDefault(); wyniki.querySelector("button")?.focus(); }
  if (e.key === "Escape") wyniki.hidden = true;
});
wyniki.addEventListener("keydown", (e) => {
  const a = document.activeElement;
  if (e.key === "ArrowDown") { e.preventDefault(); a.nextElementSibling?.focus(); }
  if (e.key === "ArrowUp") { e.preventDefault(); (a.previousElementSibling || searchInput).focus(); }
  if (e.key === "Escape") { wyniki.hidden = true; searchInput.focus(); }
});
document.addEventListener("click", (e) => { if (!e.target.closest(".search-box")) wyniki.hidden = true; });

/* ================= LAB & KALKULATORY ================= */
const labParams = [
  { id: "trop", name: "hs-Troponina I", unit: "ng/L", min: 1, max: 500, val: 12, low: 0, high: 26 },
  { id: "bnp", name: "NT-proBNP", unit: "pg/mL", min: 20, max: 3000, step: 10, val: 90, low: 0, high: 125 },
  { id: "tsh", name: "TSH", unit: "µIU/mL", min: 0.1, max: 12, step: 0.1, val: 1.8, low: 0.4, high: 4.0 },
  { id: "egfr", name: "eGFR", unit: "mL/min", min: 10, max: 120, val: 95, low: 60, high: 120 }
];
const labPresets = {
  baseline: { trop: 12, bnp: 90, tsh: 1.8, egfr: 95 },
  acs: { trop: 380, bnp: 620, tsh: 1.6, egfr: 82 },
  hypothyroid: { trop: 10, bnp: 110, tsh: 9.4, egfr: 78 },
  ckd: { trop: 22, bnp: 980, tsh: 2.3, egfr: 28 }
};

document.getElementById("labGrid").innerHTML = labParams.map((p) => `
  <div class="panel lab-card">
    <strong>${p.name}</strong>
    <input type="range" id="range-${p.id}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${p.val}" />
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span id="val-${p.id}" style="font-family:'JetBrains Mono',monospace;">${p.val} ${p.unit}</span>
      <span id="status-${p.id}" class="status-pill ok">Norma</span>
    </div>
  </div>
`).join("");

function evalLab(p, v) {
  if (v >= p.low && v <= p.high) return { cls: "ok", label: "Norma" };
  if (v < p.low * 0.8 || v > p.high * 1.5) return { cls: "bad", label: "Odchylenie" };
  return { cls: "warn", label: "Granica" };
}

function syncLab() {
  labParams.forEach((p) => {
    const v = parseFloat(document.getElementById(`range-${p.id}`).value);
    const r = evalLab(p, v);
    document.getElementById(`val-${p.id}`).textContent = `${v} ${p.unit}`;
    const st = document.getElementById(`status-${p.id}`);
    st.className = `status-pill ${r.cls}`;
    st.textContent = r.label;
  });
}

labParams.forEach((p) => document.getElementById(`range-${p.id}`).addEventListener("input", () => { syncLab(); saveSession(); }));
document.querySelectorAll("[data-preset]").forEach((btn) => btn.addEventListener("click", () => {
  const pr = labPresets[btn.dataset.preset];
  if (!pr) return;
  document.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("active", b === btn));
  Object.entries(pr).forEach(([k, v]) => { const el = document.getElementById(`range-${k}`); if (el) el.value = v; });
  syncLab();
  saveSession();
}));

document.getElementById("crclForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const age = parseFloat(document.getElementById("cgAge").value);
  const w = parseFloat(document.getElementById("cgWeight").value);
  const scr = parseFloat(document.getElementById("cgScr").value);
  const sex = document.getElementById("cgSex").value === "f" ? 0.85 : 1;
  if (!age || !w || !scr || scr <= 0) return;
  const crcl = (((140 - age) * w) / (72 * scr)) * sex;
  const note = crcl < 30 ? "Uwaga: metformina przeciwwskazana" : crcl < 60 ? "Rozważ redukcję dawek nerkowych" : "Zwykle bez korekty";
  document.getElementById("crclResult").textContent = `CrCl: ${crcl.toFixed(1)} mL/min · ${note}`;
});

function calcBmi() {
  const h = parseFloat(document.getElementById("heightCm").value) / 100;
  const w = parseFloat(document.getElementById("weightKg").value);
  if (!h || !w) return;
  const bmi = w / (h * h);
  const label = bmi < 18.5 ? "Niedowaga" : bmi < 25 ? "Norma" : bmi < 30 ? "Nadwaga" : "Otyłość";
  document.getElementById("bmiResult").textContent = `BMI: ${bmi.toFixed(1)} — ${label} · Woda: ${(w * 0.035).toFixed(2)} L/d`;
  document.getElementById("bmiMarker").style.left = `${Math.max(0, Math.min(100, ((bmi - 15) / 25) * 100))}%`;
}
document.getElementById("bmiForm").addEventListener("submit", (e) => { e.preventDefault(); calcBmi(); saveSession(); });

/* ================= ZAPIS & EKSPORT ================= */
function saveSession() {
  try {
    const lab = Object.fromEntries(labParams.map((p) => [p.id, parseFloat(document.getElementById(`range-${p.id}`).value)]));
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ rhythm: currentRhythmKey, organ: selectedOrganKey, lab, v: 3 }));
  } catch (_) {}
}

document.getElementById("exportReportBtn").addEventListener("click", () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    rhythm: currentRhythmKey,
    selectedOrgan: selectedOrganKey,
    lab: Object.fromEntries(labParams.map((p) => [p.id, parseFloat(document.getElementById(`range-${p.id}`).value)]))
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `novamed-student-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (saved?.rhythm) setRhythm(saved.rhythm);
  if (saved?.organ && organsData[saved.organ] && saved.v === 3) selectedOrganKey = saved.organ;
  if (saved?.lab) Object.entries(saved.lab).forEach(([k, v]) => { const el = document.getElementById(`range-${k}`); if (el && typeof v === "number") el.value = v; });
} catch (_) {}

syncLab();
calcBmi();
renderDiseases();
renderDrugs();