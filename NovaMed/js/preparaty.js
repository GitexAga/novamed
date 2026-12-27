/* PREPARATY + CHEMIA + wspólne pobieranie zdjęć z Wikimedia Commons */
let commonsObietnica = null;
function zdjeciaCommons() {
  return (commonsObietnica ||= (async () => {
    const pliki = [...preparaty, ...obrazy].map((x) => x.plik), out = {};
    for (let i = 0; i < pliki.length; i += 45) {
      const j = await pobierzJson("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", formatversion: 2, origin: "*", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: 960, iiextmetadatafilter: "Artist|LicenseShortName", titles: pliki.slice(i, i + 45).map((p) => "File:" + p).join("|") }));
      for (const s of j.query?.pages || []) if (s.imageinfo) {
        const f = s.imageinfo[0], m = f.extmetadata || {};
        out[s.title.replace(/^File:/, "")] = { url: f.thumburl || f.url, strona: f.descriptionurl, autor: czysty(m.Artist?.value || "").slice(0, 90) || "autor na stronie pliku", lic: czysty(m.LicenseShortName?.value || "") };
      }
    }
    return out;
  })().catch((e) => { commonsObietnica = null; throw e; }));
}
const bezp = (u) => (/^https:\/\/([a-z]+\.)?wikimedia\.org\//.test(u) ? u : "");
/* Wikimedia odrzuca zbyt wiele próśb naraz: pobieramy po 3 zdjęcia i ponawiamy nieudane */
const kolejkaFoto = []; let fotoWToku = 0;
function nastepneFoto() {
  while (fotoWToku < 2 && kolejkaFoto.length) { const z = kolejkaFoto.shift(); fotoWToku++; z().finally(() => { fotoWToku--; nastepneFoto(); }); }
}
function pobierzFoto(img, url) {
  return new Promise((ok, nie) => {
    kolejkaFoto.push(async () => {
      for (let i = 0; i < 7; i++) {
        const udane = await new Promise((r) => { img.onload = () => r(true); img.onerror = () => r(false); img.removeAttribute("src"); img.src = url; });
        if (udane) return ok(); await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
      }
      nie();
    }); nastepneFoto();
  });
}
async function wstawZdjecie(box, plik, alt, male) {
  box.innerHTML = `<span class="pusto">Wczytuję zdjęcie…</span>`;
  try {
    const z = (await zdjeciaCommons())[plik]; if (!z) throw 0;
    const img = new Image(); img.alt = alt; img.decoding = "async";
    const blad = () => { box.innerHTML = `<span class="pusto">Nie udało się wczytać zdjęcia. <a href="${esc(bezp(z.strona))}" target="_blank" rel="noopener">Otwórz na Wikimedia</a></span>`; };
    pobierzFoto(img, male ? bezp(z.url).replace("/960px-", "/330px-") : bezp(z.url)).then(() => { box.innerHTML = ""; box.appendChild(img); }, blad); return z;
  } catch (_) { box.innerHTML = `<span class="pusto">Zdjęcia wymagają internetu. Odśwież stronę, gdy wróci połączenie.</span>`; }
}
const podpisZdjecia = (z) => (z ? `Zdjęcie: ${esc(z.autor)}, ${esc(z.lic)}, <a href="${esc(bezp(z.strona))}" target="_blank" rel="noopener">plik źródłowy</a>` : "");

let prepGrupa = "", prepQuiz = null, widokFoto = null;
const prepGrupy = [...new Set(preparaty.map((p) => p.g))];
$("prepFiltry").innerHTML = ["Wszystkie", ...prepGrupy].map((g, i) => `<button type="button" class="chip${i ? "" : " active"}" data-g="${i ? g : ""}">${g}</button>`).join("");
$("prepFiltry").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (!b) return; prepGrupa = b.dataset.g; $("prepFiltry").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b)); rysujPreparaty(); });
function rysujPreparaty() {
  const l = preparaty.filter((p) => !prepGrupa || p.g === prepGrupa);
  $("prepSiatka").innerHTML = l.map((p) => `<button type="button" class="panel prep-karta" data-p="${preparaty.indexOf(p)}"><span class="prep-mini"></span><small>${p.g}</small><b>${p.n}</b></button>`).join("");
  /* zdjęcie pobiera się dopiero, gdy karta zbliża się do ekranu */
  widokFoto?.disconnect(); widokFoto = new IntersectionObserver((w) => w.forEach((x) => { if (!x.isIntersecting) return; widokFoto.unobserve(x.target); wstawZdjecie(x.target.querySelector(".prep-mini"), preparaty[x.target.dataset.p].plik, "", true); }), { rootMargin: "250px" });
  $("prepSiatka").querySelectorAll("[data-p]").forEach((b) => widokFoto.observe(b));
}
$("prepSiatka").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) pokazPreparat(+b.dataset.p); });
async function pokazPreparat(i) {
  prepQuiz = null; const p = preparaty[i], box = $("prepSzczegol"); box.hidden = false;
  box.innerHTML = `<div class="prep-foto"></div><div><div class="organ-tag">${p.g.toUpperCase()}</div><h3>${p.n}</h3><p class="art-aut">${p.op}</p>
    <h4>Czego szukać pod mikroskopem</h4><ul class="bullet-list">${p.co.map((c) => `<li>${c}</li>`).join("")}</ul><h4>Skład chemiczny</h4><p>${p.ch}</p>
    <details><summary>${p.py}</summary><p>${p.od}</p></details>
    <div class="filters"><button type="button" class="btn" data-x="n">Do notatek</button><button type="button" class="btn" data-x="f">Do fiszek</button><button type="button" class="btn" data-x="z">Zamknij</button></div><p class="zrodlo prep-src"></p></div>`;
  box.querySelector('[data-x="n"]').onclick = () => dodajNotatke("Preparat: " + p.n, "histologia", `Czego szukać:\n- ${p.co.join("\n- ")}\n\nSkład chemiczny:\n${p.ch}\n\n${p.py}\n${p.od}`);
  box.querySelector('[data-x="f"]').onclick = () => dodajFiszke("Histologia", `${p.n}: ${p.py}`, p.od);
  box.querySelector('[data-x="z"]').onclick = () => { box.hidden = true; };
  box.scrollIntoView({ block: "start", behavior: "smooth" });
  const z = await wstawZdjecie(box.querySelector(".prep-foto"), p.plik, p.n); box.querySelector(".prep-src") && (box.querySelector(".prep-src").innerHTML = podpisZdjecia(z));
}
$("prepQuizBtn").addEventListener("click", async function dalej() {
  const pula = preparaty.filter((p) => !prepGrupa || p.g === prepGrupa), p = pula[Math.floor(Math.random() * pula.length)], box = $("prepSzczegol");
  const opcje = tasuj([p, ...tasuj(preparaty.filter((x) => x !== p)).slice(0, 3)]); prepQuiz = p; box.hidden = false;
  box.innerHTML = `<div class="prep-foto"></div><div><div class="organ-tag">ROZPOZNAJ PREPARAT</div><h3>Co widzisz na zdjęciu?</h3><div class="quiz-options jedna">${opcje.map((o) => `<button type="button" class="quiz-option">${o.n}</button>`).join("")}</div><div class="quiz-feedback"></div></div>`;
  box.scrollIntoView({ block: "start", behavior: "smooth" });
  const z = wstawZdjecie(box.querySelector(".prep-foto"), p.plik, "Preparat do rozpoznania");
  let zaj = false; const bt = box.querySelectorAll(".quiz-option");
  bt.forEach((b, i) => b.addEventListener("click", async () => {
    if (zaj) return; zaj = true; bt.forEach((x, n) => x.classList.add(opcje[n] === p ? "correct" : x === b ? "wrong" : "x")); zanotujAktywnosc();
    box.querySelector(".quiz-feedback").innerHTML = `<b>${opcje[i] === p ? "Dobrze!" : "To: " + p.n + "."}</b> Cechy: ${p.co.join("; ")}.<div class="filters" style="margin-top:12px"><button type="button" class="btn active" data-d="1">Następny</button><button type="button" class="btn" data-d="2">Pełny opis</button></div><p class="zrodlo"></p>`;
    box.querySelector('[data-d="1"]').onclick = () => $("prepQuizBtn").click(); box.querySelector('[data-d="2"]').onclick = () => pokazPreparat(preparaty.indexOf(p));
    const src = box.querySelector(".zrodlo"); src.innerHTML = podpisZdjecia(await z);
  }));
});
$("barwTabela").innerHTML = barwienia.map((b) => `<details class="barw"><summary><b>${b[0]}</b><span>${b[1]}</span></summary><p>${b[2]}</p></details>`).join("");

/* ---- chemia ---- */
let molScena = null, molGrupa = null;
$("chemFiltr").innerHTML = [...new Set(zwiazki.map((z) => z.g))].map((g) => `<optgroup label="${g}">${zwiazki.map((z, i) => (z.g === g ? `<option value="${i}">${z.n}</option>` : "")).join("")}</optgroup>`).join("");
function pokazZwiazek(i) {
  const z = zwiazki[i]; $("chemFiltr").value = i;
  $("chemOpis").innerHTML = `<h3>${z.n}</h3><p class="wzor">${z.f}</p><div class="chem-dane"><span>Masa molowa<b>${z.m.toLocaleString("pl-PL")} g/mol</b></span><span>logP (obliczone)<b>${String(z.logp).replace(".", ",")}</b></span><span>Donory / akceptory wiązań H<b>${z.hd} / ${z.ha}</b></span></div>
    <p><b>Rola:</b> ${z.op}</p><p><b>Chemia w praktyce:</b> ${z.ch}</p><div class="filters"><button type="button" class="btn" id="chemN">Do notatek</button><button type="button" class="btn" id="chemF">Do fiszek</button></div>`;
  $("chemWzor").innerHTML = z.svg;
  $("chemN").onclick = () => dodajNotatke(z.n, "biochemia", `${z.f}, ${z.m} g/mol\n\n${z.op}\n${z.ch}`);
  $("chemF").onclick = () => dodajFiszke("Biochemia", `${z.n}: co wynika z budowy?`, z.ch);
  if (!window.THREE) return;
  try { molScena ||= Scena3D($("chemScena"), { wys: 300, dyst: 16, min: 5, max: 50 }); } catch (_) { $("chemScena").textContent = "Brak WebGL."; return; }
  if (molGrupa) { molScena.scene.remove(molGrupa); molGrupa.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); }
  molGrupa = new THREE.Group();
  const K = { C: 0x7d8ba0, H: 0xf2f6fb, O: 0xf04848, N: 0x4a86ff, S: 0xf3cc3c, Cl: 0x3fd07f, F: 0x7ce3c0, I: 0xa25be0 }, R = { H: 0.25, C: 0.4, I: 0.62, S: 0.52, Cl: 0.5 };
  let prom = 1; const v = z.a.map((a) => new THREE.Vector3(a[1], a[2], a[3]));
  z.a.forEach((a, n) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R[a[0]] || 0.38, 20, 14), new THREE.MeshStandardMaterial({ color: K[a[0]] || 0xffffff, roughness: 0.35 })); m.position.copy(v[n]); prom = Math.max(prom, v[n].length()); molGrupa.add(m); });
  z.b.forEach(([a, b, r]) => { const d = v[b].clone().sub(v[a]), ile = Math.min(r, 3), bok = new THREE.Vector3(0.3, 1, 0.2).cross(d).normalize();
    for (let q = 0; q < ile; q++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(ile > 1 ? 0.07 : 0.11, ile > 1 ? 0.07 : 0.11, d.length(), 8), new THREE.MeshStandardMaterial({ color: 0x9fb0c6, roughness: 0.5 })); m.position.copy(v[a]).addScaledVector(d, 0.5).addScaledVector(bok, (q - (ile - 1) / 2) * 0.22); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); molGrupa.add(m); } });
  molScena.scene.add(molGrupa); molScena.dyst = prom * 4; molScena.cel.set(0, 0, 0); molScena.auto = !matchMedia("(prefers-reduced-motion: reduce)").matches; molScena.brudny = true;
}
$("chemFiltr").addEventListener("change", (e) => pokazZwiazek(+e.target.value));
let prepStart = false;
document.addEventListener("widok", (e) => { if (e.detail === "preparaty" && !prepStart) { prepStart = true; rysujPreparaty(); pokazZwiazek(Math.max(0, zwiazki.findIndex((z) => z.n === "Adrenalina"))); } });

/* ---- więcej preparatów: wyszukiwanie na żywo w Wikimedia Commons ---- */
const TEMATY_PREP = { "Skóra": "skin", "Płuco": "lung", "Wątroba": "liver", "Nerka": "kidney", "Serce": "heart myocardium", "Mózg": "brain cerebellum", "Jelito": "intestine colon", "Żołądek": "stomach", "Tarczyca": "thyroid", "Trzustka": "pancreas", "Pierś": "breast", "Macica i jajnik": "uterus ovary", "Jądro i prostata": "prostate testis", "Kość i chrząstka": "bone cartilage", "Mięsień": "muscle", "Krew i szpik": "blood smear bone marrow", "Węzeł chłonny": "lymph node", "Nowotwory": "carcinoma", "Bakterie": "gram stain bacteria", "Pasożyty": "parasite" };
$("wiecejTematy").innerHTML = Object.keys(TEMATY_PREP).map((t) => `<button type="button" class="chip" data-tp="${t}">${t}</button>`).join("");
const wiecej = { q: "", dalej: null, nr: 0 };
async function szukajPreparatow(q, od) {
  const nr = ++wiecej.nr; wiecej.q = q; $("wiecejStan").textContent = "Szukam preparatów…"; if (!od) $("wiecejSiatka").innerHTML = "";
  try {
    const bak = /gram stain|parasite|smear/.test(q), slowa = q.split(" "), gs = `filetype:bitmap (${slowa.length > 1 && !bak ? slowa.join(" OR ") : q})${bak ? "" : " (histology OR histopathology OR micrograph)"}`;
    const j = await pobierzJson("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", formatversion: 2, origin: "*", generator: "search", gsrsearch: gs, gsrnamespace: 6, gsrlimit: 20, gsroffset: od || 0, prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: 330, iiextmetadatafilter: "Artist|LicenseShortName" }));
    if (nr !== wiecej.nr) return; const l = (j.query?.pages || []).filter((x) => x.imageinfo && bezp(x.imageinfo[0].thumburl)).sort((a, b) => a.index - b.index); wiecej.dalej = j.continue?.gsroffset || null;
    $("wiecejSiatka").insertAdjacentHTML("beforeend", l.map((x) => { const f = x.imageinfo[0], m = f.extmetadata || {}; return `<a class="panel prep-karta" target="_blank" rel="noopener" href="${esc(bezp(f.descriptionurl))}"><span class="prep-mini"><img alt="" data-foto="${esc(f.thumburl)}" /></span><b>${esc(x.title.replace(/^File:|\.\w+$/g, "").replace(/_/g, " ").slice(0, 70))}</b><span class="zrodlo ks-aut">${esc(czysty(m.Artist?.value || "").slice(0, 60))} · ${esc(czysty(m.LicenseShortName?.value || ""))}</span></a>`; }).join(""));
    $("wiecejSiatka").querySelectorAll("[data-foto]").forEach((i) => { const u = i.dataset.foto; i.removeAttribute("data-foto"); pobierzFoto(i, u).catch(() => i.remove()); });
    $("wiecejStan").textContent = $("wiecejSiatka").children.length ? "Opisy są po angielsku i pochodzą od autorów zdjęć. Kliknij, żeby zobaczyć pełną rozdzielczość." : "Brak zdjęć. Spróbuj innego hasła."; $("wiecejDalej").hidden = !wiecej.dalej;
  } catch (_) { if (nr === wiecej.nr) $("wiecejStan").textContent = "Nie udało się pobrać zdjęć. Sprawdź internet."; }
}
$("wiecejTematy").addEventListener("click", (e) => { const b = e.target.closest("[data-tp]"); if (!b) return; $("wiecejTematy").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b)); szukajPreparatow(TEMATY_PREP[b.dataset.tp]); });
$("wiecejForm").addEventListener("submit", async (e) => { e.preventDefault(); const q = $("wiecejQ").value.trim(); if (q) szukajPreparatow(((await naAngielski(q)) || q).replace(/[^\p{L}\p{N} ]/gu, " ")); });
$("wiecejDalej").addEventListener("click", () => szukajPreparatow(wiecej.q, wiecej.dalej));
$("prepLinki").innerHTML = [["Histology Guide", "https://histologyguide.com/slidebox/slidebox.html", "Skany z Uniwersytetu Minnesoty, powiększasz jak pod mikroskopem"], ["Human Protein Atlas", "https://www.proteinatlas.org/learn/dictionary/normal", "Prawidłowe tkanki i 20 typów nowotworów"], ["Duke Virtual Slides", "https://histology.oit.duke.edu/SlideIndex.html", "Indeks kolekcji Duke i Michigan"], ["University of Michigan", "https://histology.medicine.umich.edu/full-slide-list", "Pełna lista preparatów do zajęć"], ["Open University", "https://learn5.open.ac.uk/course/format/sciencelab/sectionbyid.php?id=3", "320 opisanych preparatów, także patologia"], ["PathologyOutlines", "https://www.pathologyoutlines.com/", "Kryteria rozpoznań dla patomorfologa"]].map(([n, u, o]) => `<a class="panel info-card" href="${u}" target="_blank" rel="noopener"><b>${n} ↗</b><span>${o}</span></a>`).join("");
