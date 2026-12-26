/* ATLAS CAŁEGO CIAŁA: warstwy wczytują się z dane/cialo/ dopiero wtedy, gdy są potrzebne */
const WARSTWY = [
  ["skora", "Skóra", "#d8a78c", 0.28], ["miesnie", "Mięśnie", "#b4483f"], ["powiezie", "Powięzie i kaletki", "#cfc6ae", 0.5], ["kosci", "Kości", "#e9dfc6"],
  ["stawy", "Stawy i więzadła", "#86c5d4"], ["tetnice", "Tętnice", "#e0362f"], ["zyly", "Żyły", "#4274dd"], ["nerwy", "Nerwy", "#f3cf3a"],
  ["mozg", "Mózg i rdzeń", "#d99a9f"], ["chlonny", "Układ chłonny", "#57b974"], ["narzady", "Narządy", "#c98066"]
];
const OBSZARY = {
  "Całe ciało": { c: [0, 0.87, 0], d: 3 }, "Głowa i szyja": { c: [0, 1.6, 0], d: 0.75, f: (x, y) => y > 1.4 && Math.abs(x) < 0.13 },
  "Klatka piersiowa": { c: [0, 1.3, 0], d: 0.95, f: (x, y) => y > 1.1 && y < 1.5 && Math.abs(x) < 0.2 }, "Brzuch": { c: [0, 1.05, 0], d: 0.85, f: (x, y) => y > 0.9 && y < 1.22 && Math.abs(x) < 0.18 },
  "Miednica": { c: [0, 0.9, 0], d: 0.8, f: (x, y) => y > 0.74 && y < 1.03 && Math.abs(x) < 0.19 }, "Kończyna górna": { c: [0.24, 1.1, 0], d: 1.35, f: (x, y) => x > 0.12 && y > 0.6 && y < 1.5 },
  "Ręka": { c: [0.3, 0.78, 0.02], d: 0.5, f: (x, y) => x > 0.2 && y < 0.92 && y > 0.55 }, "Kończyna dolna": { c: [0.1, 0.45, 0], d: 1.7, f: (x, y) => x > 0.01 && y < 0.95 }, "Stopa": { c: [0.12, 0.05, 0.03], d: 0.55, f: (x, y) => x > 0 && y < 0.14 }
};
const KOLORY_NARZ = [[/lung|bronch|trachea|pleura|epiglottis/i, "#dc9a98"], [/liver/i, "#a44b36"], [/gallbladder|bile/i, "#5f9e4a"], [/kidney|renal/i, "#9b3f3c"], [/stomach|oesoph|duoden|jejun|colon|appendix|taenia/i, "#d9907c"], [/pancrea/i, "#e2b25d"], [/spleen/i, "#7d3353"], [/atrium|ventricle|leaflet|papillary/i, "#b9403c"], [/omentum|mesocolon|meso-/i, "#e5cf86"], [/thyroid|adeno|neuro|suprarenal|pineal|thymus/i, "#c86f86"], [/bladder|ureter|urethra|prostate|test|epidid|deferens|seminal|penis/i, "#d8ad86"], [/retina|sclera|cornea|lens|iris|vitreous|eyeball/i, "#cfe0ea"], [/gland/i, "#dcb48c"]];
const cialo = { gotowe: false, warstwy: {}, siatki: [], wybrany: null, obszar: "Całe ciało", quiz: null, ukryte: [], typ: "m", wiek: 6 };
const etykietaW = (k) => (k === "kobieta" ? "Ciało kobiety" : WARSTWY.find((w) => w[0] === k)[1]);

const nazwaS = (u) => u.p || u.l || u.e;
const strona = (u) => (u.b === "l" ? " (lewa strona)" : u.b === "r" ? " (prawa strona)" : "");
function opisStruktury(u) {
  const l = (u.l || "").toLowerCase(), e = u.e.toLowerCase();
  let naj = ""; for (const k in OPISY_CIALA) if ((l.startsWith(k) || e.endsWith(k)) && k.length > naj.length) naj = k;
  return naj ? OPISY_CIALA[naj] : "";
}
function wczytajSkrypt(src) { return new Promise((ok, nie) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = nie; document.head.appendChild(s); }); }

function startCiala() {
  if (cialo.gotowe) return; cialo.gotowe = true;
  const box = $("cialoScena");
  if (!window.THREE) { box.innerHTML = `<p class="atlas-blad">Nie wczytano biblioteki 3D. Sprawdź folder „lib”.</p>`; return; }
  let s;
  try { s = Scena3D(box, { wys: innerWidth < 900 ? 460 : 640, dyst: 3, klik, najazd }); } catch (_) { box.innerHTML = `<p class="atlas-blad">Ta przeglądarka nie obsługuje WebGL.</p>`; return; }
  cialo.s = s; s.cel.set(0, 0.87, 0);
  const mats = {}, widocznosc = {};
  const mat = (k, kolor, op) => mats[k + kolor + op] ||= new THREE.MeshStandardMaterial({ color: kolor, roughness: 0.55, metalness: 0.02, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
  const matWyb = new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x0088aa, roughness: 0.4, side: THREE.DoubleSide });
  const odcien = (hex, t) => "#" + new THREE.Color(hex).offsetHSL(((t % 5) - 2) * 0.008, 0, ((t % 7) - 3) * 0.018).getHexString();
  const bajty = (b) => { const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; };

  $("cialoWarstwy").innerHTML = WARSTWY.map(([k, n, c]) => `<label class="warstwa"><input type="checkbox" data-w="${k}" /><i style="background:${c}"></i>${n}</label>`).join("");
  $("cialoObszary").innerHTML = Object.keys(OBSZARY).map((o, i) => `<button type="button" class="chip${i ? "" : " active"}" data-o="${o}">${o}</button>`).join("");

  async function warstwa(k, wl) {
    const pole = document.querySelector(`[data-w="${k}"]`) || { parentElement: { textContent: "ciało kobiety" } }; pole.checked = wl; widocznosc[k] = wl;
    if (wl && !cialo.warstwy[k]) {
      const w = (cialo.warstwy[k] = { m: [], op: WARSTWY.find((x) => x[0] === k)?.[3] || 1 });
      $("cialoStan").textContent = `Wczytuję: ${pole.parentElement.textContent}…`;
      w.obietnica = (async () => {
        try { await wczytajSkrypt(`dane/cialo/${k}.js`); } catch (_) { delete cialo.warstwy[k]; pole.checked = widocznosc[k] = false; $("cialoStan").textContent = "Nie udało się wczytać warstwy. Sprawdź folder dane/cialo."; return; }
        const dane = CIALO[k], baza = WARSTWY.find((x) => x[0] === k)?.[2];
        for (let i = 0; i < dane.length; i++) {
          const c = dane[i], q = new Uint16Array(bajty(c.v)), p = new Float32Array(q.length);
          for (let j = 0; j < q.length; j++) p[j] = c.o[j % 3] + (q[j] / 65535) * c.s[j % 3];
          const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p.slice(), 3));
          g.setIndex(new THREE.BufferAttribute(c.w === 4 ? new Uint32Array(bajty(c.i)) : new Uint16Array(bajty(c.i)), 1));
          c.v = c.i = null; ksztalt(g, p, k === "kobieta");
          let kol = c.c || baza || WARSTWY.find((x) => x[0] === c.k)[2]; if (k === "narzady") kol = KOLORY_NARZ.find(([r]) => r.test(c.e))?.[1] || baza;
          let h = 0; for (const z of c.e) h = (h * 31 + z.charCodeAt(0)) >>> 0;
          if (["miesnie", "mozg", "kosci", "narzady"].includes(k)) kol = odcien(kol, h);
          const m = new THREE.Mesh(g, mat(c.k || k, kol, przezr(c.k || k))); m.matrixAutoUpdate = false;
          m.userData = { ...c, k: c.k || k, tylko: k === "kobieta", baza: p, nr: i, kol, sr: [c.o[0] + c.s[0] / 2, c.o[1] + c.s[1] / 2].map((v) => (k === "kobieta" ? v / 0.93 : v)) }; if (przezr(c.k || k) < 1) m.renderOrder = 2;
          w.m.push(m); cialo.siatki.push(m); m.visible = czyWidac(m); s.scene.add(m);
          if (i % 45 === 44) { s.brudny = true; await new Promise((r) => setTimeout(r)); }
        }
        $("cialoStan").textContent = ""; filtr();
      })();
    }
    if (cialo.warstwy[k]?.obietnica) await cialo.warstwy[k].obietnica;
    filtr();
  }
  /* proporcje: mężczyzna = oryginał, kobieta i dziecko = przeliczenie z sylwetki.js */
  const przelicznik = () => (cialo.typ === "k" ? Sylwetki.kobieta : cialo.typ === "d" ? Sylwetki.dziecko(cialo.wiek) : null);
  function ksztalt(g, baza, gotowy) {
    const f = gotowy ? null : przelicznik(), a = g.attributes.position.array;
    if (!f) a.set(baza); else for (let i = 0; i < a.length; i += 3) { const v = f(baza[i], baza[i + 1], baza[i + 2]); a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  }
  const pasuje = (u) => (cialo.typ === "m" ? !u.tylko : cialo.typ === "k" ? u.tylko || (!Sylwetki.meska(u.e) && !Sylwetki.zastapiona(u.e) && u.k !== "skora") : !u.tylko && !Sylwetki.meska(u.e) && u.k !== "skora");
  let zmiana = 0;
  async function ustawCialo(typ, wiek) {
    if (cialo.quiz) koniecQuizu();
    const nr = ++zmiana; cialo.typ = typ; if (wiek) cialo.wiek = wiek; cialo.solo = null; cialo.duch = false; wybierz(null);
    document.querySelectorAll("#cialoTyp [data-typ]").forEach((b) => b.classList.toggle("active", b.dataset.typ === typ));
    $("cialoWiek").hidden = typ !== "d"; $("cialoWiek").value = cialo.wiek;
    const sk = document.querySelector('[data-w="skora"]'); sk.disabled = typ === "d"; opisTypu();
    if (typ === "k") await warstwa("kobieta", true);
    let i = 0; for (const m of cialo.siatki) { if (m.userData.tylko) continue; ksztalt(m.geometry, m.userData.baza); if (++i % 160 === 0) { $("cialoStan").textContent = "Dopasowuję proporcje…"; await new Promise((r) => setTimeout(r)); if (nr !== zmiana) return; } }
    $("cialoStan").textContent = ""; ustawObszar(cialo.obszar); materialy();
  }
  cialo.ustaw = ustawCialo;
  function opisTypu() {
    const T = { m: "", k: "Skóra, miednica, macica, jajniki, jajowody, pęcherz i piersi pochodzą z kobiecego modelu Visible Human. Reszta to atlas przeliczony na kobiece proporcje. Model źródłowy nie zawiera pochwy ani sromu.",
      d: { 1: "<b>1 rok:</b> głowa to ok. 1/4 długości ciała, ciemię przednie zwykle jeszcze otwarte (zarasta najczęściej między 9. a 18. miesiącem). Częstość oddechów ok. 30/min, tętno ok. 120/min.", 3: "<b>3 lata:</b> komplet 20 zębów mlecznych, względnie duża wątroba, krótka i podatna tchawica. Najwęższe miejsce dróg oddechowych jest nisko, w okolicy krtani.", 6: "<b>6 lat:</b> wyrzynają się pierwsze trzonowce stałe. Kości mają chrząstki wzrostowe, dlatego złamania ocenia się w skali Saltera-Harrisa.", 10: "<b>10 lat:</b> tkanka limfatyczna (migdałki, grasica) jest największa w tym okresie. Dawki leków nadal liczy się na kilogram masy ciała.", 14: "<b>14 lat:</b> skok pokwitaniowy, chrząstki wzrostowe stopniowo się zamykają. Typowe są choroba Osgooda-Schlattera i złuszczenie głowy kości udowej." }[cialo.wiek] + " Model to atlas dorosłego przeliczony na proporcje dziecka: nie pokazuje chrząstek wzrostowych ani ciemiączek." };
    $("cialoInfo").innerHTML = T[cialo.typ]; $("cialoInfo").hidden = !T[cialo.typ];
  }
  $("cialoTyp").addEventListener("click", (e) => { const t = e.target.closest("[data-typ]")?.dataset.typ; if (t && t !== cialo.typ) ustawCialo(t); });
  $("cialoWiek").addEventListener("change", (e) => ustawCialo("d", +e.target.value));

  const czyWidac = (m) => { const u = m.userData, f = OBSZARY[cialo.obszar].f; return !!widocznosc[u.k] && pasuje(u) && !u.ukryta && !(cialo.obszar === "Miednica" && /omentum|jejun|^ileum|mesentery|^mesocolon/i.test(u.e)) && (!cialo.solo || cialo.solo === m) && (!f || f(...u.sr)); };
  function filtr() { let n = 0; cialo.siatki.forEach((m) => { m.visible = czyWidac(m); if (m.visible) n++; }); $("cialoIle").textContent = `${n} widocznych struktur`; s.brudny = true; }
  cialo.warstwa = warstwa;

  function wybierz(m) {
    if (cialo.wybrany) { const u = cialo.wybrany.userData; cialo.wybrany.material = mat(u.k, u.kol, przezr(u.k)); }
    cialo.wybrany = m; s.brudny = true;
    if (m) m.material = matWyb;
    if (!cialo.quiz) karta(m);
  }
  const przezr = (k) => { const op = WARSTWY.find((x) => x[0] === k)[3] || 1; return cialo.duch ? Math.min(0.12, op) : op; };
  function materialy() { cialo.siatki.forEach((m) => { if (m !== cialo.wybrany) m.material = mat(m.userData.k, m.userData.kol, przezr(m.userData.k)); }); s.brudny = true; }

  function karta(m) {
    const box = $("cialoKarta");
    if (!m) { box.innerHTML = `<p class="pusto">Kliknij dowolną strukturę na modelu albo wpisz jej nazwę powyżej.</p>`; return; }
    const u = m.userData, op = opisStruktury(u);
    box.innerHTML = `<div class="organ-tag">${WARSTWY.find((w) => w[0] === u.k)[1].toUpperCase()}</div><h3>${esc(nazwaS(u) + strona(u))}</h3>
      <p class="art-aut">${u.p && u.l ? `łac. <em>${esc(u.l)}</em><br>` : ""}ang. ${esc(u.e)}</p>${op ? `<p class="kliniczny"><b>W klinice:</b> ${op}</p>` : ""}
      <div class="filters">${[["ukryj", "Ukryj"], ["solo", cialo.solo ? "Pokaż resztę" : "Pokaż tylko to"], ["duch", cialo.duch ? "Otoczenie pełne" : "Otoczenie przezroczyste"], ["zbliz", "Przybliż"], ["fiszka", "Do fiszek"], ["notatka", "Do notatek"], ["art", "Artykuły"]].map(([a, n]) => `<button type="button" class="btn" data-a="${a}">${n}</button>`).join("")}</div>`;
  }
  $("cialoKarta").addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a, m = cialo.wybrany; if (!a || !m) return; const u = m.userData;
    if (a === "ukryj") { u.ukryta = true; cialo.ukryte.push(m); wybierz(null); filtr(); }
    if (a === "solo") { cialo.solo = cialo.solo ? null : m; filtr(); karta(m); }
    if (a === "duch") { cialo.duch = !cialo.duch; materialy(); karta(m); }
    if (a === "zbliz") zbliz(m);
    if (a === "fiszka") dodajFiszke("Anatomia", `${nazwaS(u)}: ${opisStruktury(u) ? "znaczenie kliniczne?" : "nazwa łacińska?"}`, opisStruktury(u) || u.l || u.e);
    if (a === "notatka") dodajNotatke(nazwaS(u), "anatomia", `łac. ${u.l || "–"}\nang. ${u.e}\n\n${opisStruktury(u)}\n`);
    if (a === "art") szukajArtykulow(u.e.replace(/\(.*?\)/g, "").trim(), nazwaS(u));
  });
  function zbliz(m) { const b = m.geometry.boundingSphere; s.cel.copy(b.center); s.dyst = Math.max(0.18, b.radius * 4.2); s.brudny = true; }

  function trafiony(e) { const h = s.promien(e).intersectObjects(cialo.siatki.filter((m) => m.visible), false); return (h.find((x) => x.object.material.opacity > 0.2 || cialo.duch) || h[0])?.object || null; }
  function klik(e) { if (cialo.quiz) return; const m = trafiony(e); wybierz(m === cialo.wybrany ? null : m); }
  function najazd(e) {
    const t = $("cialoDymek"); if (!e || cialo.quiz) { t.hidden = true; return; }
    const m = trafiony(e); s.el.style.cursor = m ? "pointer" : "grab"; t.hidden = !m; if (!m) return;
    const r = box.getBoundingClientRect(); t.textContent = nazwaS(m.userData) + strona(m.userData);
    t.style.left = Math.min(e.clientX - r.left + 14, r.width - 230) + "px"; t.style.top = e.clientY - r.top + 14 + "px";
  }

  /* przejście do struktury ze spisu */
  cialo.pokaz = async (k, nr) => {
    if (cialo.quiz) koniecQuizu();
    cialo.solo = null; if (!OBSZARY[cialo.obszar].f || true) ustawObszar("Całe ciało", false);
    if (k === "kobieta" && cialo.typ !== "k") await ustawCialo("k");
    if (!widocznosc[k]) await warstwa(k, true); else await cialo.warstwy[k]?.obietnica;
    const m = cialo.warstwy[k]?.m[nr]; if (!m) return;
    if (!pasuje(m.userData)) await ustawCialo("m"); if (!widocznosc[m.userData.k]) await warstwa(m.userData.k, true);
    m.userData.ukryta = false; filtr(); if (!cialo.duch) { cialo.duch = true; } wybierz(m); materialy(); zbliz(m); karta(m);
  };
  function ustawObszar(o, kamera = true) {
    cialo.obszar = o; document.querySelectorAll("#cialoObszary .chip").forEach((b) => b.classList.toggle("active", b.dataset.o === o));
    if (kamera) { const f = przelicznik(), c = f ? f(...OBSZARY[o].c) : OBSZARY[o].c, sk = f ? f(0, 1.74, 0)[1] / 1.74 : 1; s.cel.set(...c); s.dyst = OBSZARY[o].d * sk; } filtr();
  }
  $("cialoObszary").addEventListener("click", (e) => { const o = e.target.closest("[data-o]")?.dataset.o; if (o) { cialo.solo = null; ustawObszar(o); } });
  $("cialoWarstwy").addEventListener("change", (e) => warstwa(e.target.dataset.w, e.target.checked));
  $("cialoWidok").addEventListener("click", (e) => { const v = e.target.closest("[data-v]")?.dataset.v; if (v == null) return; s.th = +v; s.ph = 1.5; s.brudny = true; });
  $("cialoPlus").addEventListener("click", () => s.zoom(0.75)); $("cialoMinus").addEventListener("click", () => s.zoom(1.33));
  $("cialoCofnij").addEventListener("click", () => { const m = cialo.ukryte.pop(); if (m) { m.userData.ukryta = false; filtr(); } else komunikat("Nic nie jest ukryte"); });
  $("cialoReset").addEventListener("click", () => { if (cialo.quiz) koniecQuizu(); cialo.ukryte = []; cialo.solo = null; cialo.duch = false; cialo.siatki.forEach((m) => { m.userData.ukryta = false; }); wybierz(null); materialy(); s.th = 0; s.ph = 1.5; ustawObszar("Całe ciało"); });

  $("cialoSzukaj").addEventListener("input", (e) => {
    const q = bezOgonkow(e.target.value.trim()), box = $("cialoLista");
    if (q.length < 2) { box.innerHTML = ""; return; }
    const t = CIALO_SPIS.filter((x) => bezOgonkow(x[2] + " " + x[3] + " " + x[4]).includes(q)).sort((a, b) => (b[2] ? 1 : 0) - (a[2] ? 1 : 0)).slice(0, 40);
    box.innerHTML = t.map((x) => `<button type="button" class="note-item" data-k="${x[0]}" data-nr="${x[1]}"><small>${etykietaW(x[0])}</small>${esc(x[2] || x[3] || x[4])}${strona({ b: x[5] })}</button>`).join("") || `<p class="pusto">Brak takiej struktury.</p>`;
  });
  $("cialoLista").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) cialo.pokaz(b.dataset.k, +b.dataset.nr); });

  /* egzamin ze szpilkami: rozpoznaj podświetloną strukturę */
  function koniecQuizu() { cialo.quiz = null; $("cialoQuizBtn").textContent = "Egzamin ze szpilkami"; cialo.duch = false; wybierz(null); materialy(); karta(null); }
  function nastepna() {
    const q = cialo.quiz;
    if (q.nr >= 10) { const w = q.pkt; koniecQuizu(); zanotujAktywnosc(); $("cialoKarta").innerHTML = `<h3>Wynik: ${w} / 10</h3><p class="pusto">Zmień warstwy lub obszar i spróbuj jeszcze raz. Pytania powstają z tego, co jest widoczne.</p>`; return; }
    const m = q.pula[Math.floor(Math.random() * q.pula.length)], u = m.userData; q.cel = m; q.nr++;
    const inne = tasuj([...new Set(q.pula.filter((x) => x.userData.k === u.k && x.userData.p !== u.p).map((x) => x.userData.p))]).slice(0, 3);
    if (inne.length < 3) inne.push(...tasuj([...new Set(q.pula.map((x) => x.userData.p))].filter((x) => x !== u.p && !inne.includes(x))).slice(0, 3 - inne.length));
    wybierz(m); zbliz(m); s.dyst = Math.max(0.5, s.dyst * 1.8); if (u.sr) s.th = 0;
    $("cialoKarta").innerHTML = `<div class="organ-tag">PYTANIE ${q.nr} / 10 · PUNKTY: ${q.pkt}</div><h3>Co jest podświetlone?</h3><div class="quiz-options jedna">${tasuj([u.p, ...inne]).map((n) => `<button type="button" class="quiz-option" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div><p id="szpilka" class="quiz-feedback"></p>`;
    $("cialoKarta").querySelectorAll(".quiz-option").forEach((b) => b.addEventListener("click", () => {
      if (q.zaj) return; q.zaj = true; const ok = b.dataset.n === u.p; if (ok) q.pkt++;
      $("cialoKarta").querySelectorAll(".quiz-option").forEach((x) => x.classList.add(x.dataset.n === u.p ? "correct" : x === b ? "wrong" : "x"));
      $("szpilka").innerHTML = `${ok ? "Dobrze!" : "To " + esc(u.p) + "."} <em>${esc(u.l || "")}</em> ${opisStruktury(u)}<br><button type="button" class="btn active" id="szpDalej" style="margin-top:10px">Dalej</button>`;
      $("szpDalej").addEventListener("click", () => { q.zaj = false; if (cialo.quiz) nastepna(); });
    }));
  }
  $("cialoQuizBtn").addEventListener("click", () => {
    if (cialo.quiz) return koniecQuizu();
    const pula = cialo.siatki.filter((m) => m.visible && m.userData.p && m.userData.k !== "skora");
    if (new Set(pula.map((m) => m.userData.p)).size < 4) return komunikat("Włącz więcej warstw, żeby utworzyć pytania.");
    cialo.solo = null; cialo.duch = true; cialo.quiz = { pula, nr: 0, pkt: 0 }; $("cialoQuizBtn").textContent = "Zakończ egzamin"; $("cialoDymek").hidden = true; materialy(); nastepna();
  });

  karta(null);
  (async () => { for (const k of ["kosci", "tetnice", "zyly", "nerwy", "narzady"]) await warstwa(k, true); })();
}

/* przełącznik: całe ciało / narządy z bliska */
function trybAtlasu(t) {
  $("cialoBox").hidden = t !== "cialo"; $("narzadyBox").hidden = t !== "narzady";
  document.querySelectorAll("[data-tryb]").forEach((b) => b.classList.toggle("active", b.dataset.tryb === t));
  if (t === "cialo") startCiala();
}
document.querySelectorAll("[data-tryb]").forEach((b) => b.addEventListener("click", () => trybAtlasu(b.dataset.tryb)));
document.addEventListener("widok", (e) => { if (e.detail === "atlas" && !$("cialoBox").hidden) startCiala(); });
