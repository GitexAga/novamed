/* ATLAS 3D: prawdziwe modele anatomiczne (dane/modele3d.js) */
let xrayMode = false;
let pokazNarzad = (key) => panelNarzadu(key);

function panelNarzadu(key) {
  const d = organsData[key] || organsData.heart;
  selectedOrganKey = d.key;
  $("organTag").textContent = d.tag;
  $("organTitle").textContent = d.title;
  $("organDesc").textContent = d.desc;
  $("organFunctions").innerHTML = d.functions.map((f) => `<li>${f}</li>`).join("");
  const wypelnij = (id, lista, znajdz, otworz) => {
    const box = $(id);
    box.parentElement.hidden = !lista.length;
    box.innerHTML = "";
    lista.forEach((nazwa) => {
      const cel = znajdz(nazwa);
      const el = document.createElement(cel ? "button" : "span");
      el.className = "tag-pill" + (cel ? " klik" : ""); el.textContent = nazwa;
      if (cel) { el.type = "button"; el.addEventListener("click", () => otworz(cel)); }
      box.appendChild(el);
    });
  };
  const rdzen = (t) => bezOgonkow(t).split(" (")[0];
  wypelnij("organDiseases", d.diseases, (n) => diseasesData.find((x) => bezOgonkow(x.name).includes(rdzen(n))), otworzChorobe);
  wypelnij("organDrugs", d.drugs, (n) => drugsData.find((x) => bezOgonkow(x.name).includes(rdzen(n))), otworzLek);
  document.querySelectorAll("[data-organ-focus]").forEach((c) => c.classList.toggle("active", c.dataset.organFocus === d.key));
  saveSession();
}

$("organChips").innerHTML = Object.values(organsData).map((o) => `<button type="button" class="chip" data-organ-focus="${o.key}">${o.short}</button>`).join("");
document.querySelectorAll("[data-organ-focus]").forEach((c) => c.addEventListener("click", () => pokazNarzad(c.dataset.organFocus)));

(function initAtlas() {
  const box = $("threeContainer");
  const blad = (t) => { box.insertAdjacentHTML("beforeend", `<p class="atlas-blad">${t}</p>`); $("atlasTools").hidden = true; panelNarzadu(selectedOrganKey); };
  if (!window.THREE || !window.MODELE3D) return blad("Nie wczytano modeli 3D. Sprawdź, czy obok strony są foldery „lib” i „dane”.");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (_) { return blad("Ta przeglądarka nie obsługuje WebGL. Opisy narządów działają normalnie."); }

  const H = 540;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 50);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  box.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3a55, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x00d4ff, 1.1); rim.position.set(-4, 1, -3); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);          // obrót
  const inner = new THREE.Group(); root.add(inner);         // środek i skala
  const geo = {};                                           // pamięć podręczna siatek
  let narzad = null, meshes = [], wybrany = null, hover = null, dyst = 3.6, gra = null, srodek = new THREE.Vector3(), spoczynek = true;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const bajty = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  function siatka(k, i) {
    const id = k + i;
    if (geo[id]) return geo[id];
    const c = MODELE3D[k][i], q = new Uint16Array(bajty(c.v)), p = new Float32Array(q.length);
    for (let j = 0; j < q.length; j++) p[j] = c.o[j % 3] + (q[j] / 65535) * c.s[j % 3];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setIndex(new THREE.BufferAttribute(c.w === 4 ? new Uint32Array(bajty(c.i)) : new Uint16Array(bajty(c.i)), 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    return (geo[id] = g);
  }

  function dodajCzesci(k) {
    MODELE3D[k].forEach((c, i) => {
      const skora = k === "skin";
      const m = new THREE.Mesh(siatka(k, i), new THREE.MeshStandardMaterial({
        color: c.c, roughness: 0.5, metalness: 0.04, side: THREE.DoubleSide, transparent: skora, opacity: skora ? 0.13 : 1, depthWrite: !skora }));
      m.userData = { k, c, i, centrum: m.geometry.boundingBox.getCenter(new THREE.Vector3()) };
      inner.add(m);
      if (!skora) meshes.push(m);
    });
  }

  function wczytaj(k) {
    inner.children.slice().forEach((m) => { m.material.dispose(); inner.remove(m); });
    meshes = []; wybrany = hover = null; narzad = k;
    if (k === "body") Object.keys(MODELE3D).forEach(dodajCzesci); else dodajCzesci(k);
    const b = new THREE.Box3(); inner.children.forEach((m) => b.union(m.geometry.boundingBox));
    b.getCenter(srodek);
    const skala = 1.05 / (b.getSize(new THREE.Vector3()).length() / 2);
    inner.scale.setScalar(skala); inner.position.copy(srodek).multiplyScalar(-skala);
    root.rotation.set(0.08, k === "brain" ? -0.9 : k === "eye" ? 0.7 : 0, 0);
    dyst = k === "body" ? 2.7 : 3.4; spoczynek = !reduced;
    $("explodeRange").value = 0; rozloz(0);
    $("explodeRange").disabled = $("gameBtn").disabled = k === "body";
    listaStruktur(); material(); podpis(null);
  }

  function rozloz(t) {
    if (narzad === "body") return;
    meshes.forEach((m) => {
      if (narzad === "eye") {
        const kol = ["Rogówka", "Tęczówka", "Utkanie", "Soczewka", "Ciało rzęskowe", "Ciało szkliste", "Plamka", "Tarcza", "Siatkówka", "Naczyniówka", "Twardówka"];
        const r = kol.findIndex((n) => m.userData.c.n.startsWith(n));
        m.position.set(0, 0, (4.5 - r) * 0.011 * t);
      } else m.position.copy(m.userData.centrum).sub(srodek).multiplyScalar(t * 1.1);
    });
  }

  function material() {
    meshes.forEach((m) => {
      const sel = m === wybrany, mat = m.material, przezr = xrayMode && !sel;
      mat.transparent = przezr; mat.opacity = przezr ? 0.16 : 1; mat.depthWrite = !przezr; mat.needsUpdate = true;
      mat.emissive.set(sel ? 0x00d4ff : m === hover ? 0xffffff : 0x000000);
      mat.emissiveIntensity = sel ? 0.42 : m === hover ? 0.14 : 0;
    });
    document.querySelectorAll("#structList button").forEach((b) => {
      const m = meshes[b.dataset.i];
      b.classList.toggle("active", m === wybrany); b.classList.toggle("ukryta", m && !m.visible);
    });
  }

  function podpis(m) {
    const l = $("structLabel");
    l.hidden = !m; $("structActions").hidden = !m || !!gra;
    if (m) { $("structName").textContent = m.userData.c.n; $("structLat").textContent = m.userData.c.l; $("structHide").textContent = m.visible ? "Ukryj" : "Pokaż"; }
  }

  function wybierz(m) { wybrany = m; spoczynek = false; material(); podpis(m); }

  function listaStruktur() {
    const box = $("structList");
    box.parentElement.hidden = narzad === "body";
    if (narzad === "body") { box.innerHTML = ""; return; }
    box.innerHTML = meshes.map((m, i) => `<button type="button" class="tag-pill klik" data-i="${i}"><i style="background:${m.userData.c.c}"></i>${m.userData.c.n}</button>`).join("");
    box.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { if (gra) return komunikat("W trakcie gry klikaj na modelu."); const m = meshes[b.dataset.i]; m.visible = true; wybierz(m === wybrany ? null : m); }));
  }

  pokazNarzad = (k, struktura) => {
    if (!organsData[k]) k = "heart";
    koniecGry();
    if (k !== narzad) wczytaj(k);
    panelNarzadu(k);
    if (struktura) { const m = meshes.find((x) => x.userData.c.n === struktura); if (m) { m.visible = true; xrayMode = true; xrayNapis(); wybierz(m); } }
  };

  /* ---- gra: znajdź strukturę ---- */
  function koniecGry(tekst) {
    if (!gra) return;
    gra = null; $("gameBox").hidden = true; $("gameBtn").textContent = "Gra: znajdź strukturę"; $("structList").classList.remove("zakryta");
    if (tekst) { komunikat(tekst); zanotujAktywnosc(); }
    material(); podpis(wybrany);
  }
  function nastepne() {
    if (gra.nr >= gra.kolejka.length) return koniecGry(`Koniec gry: ${gra.pkt} z ${gra.kolejka.length} za pierwszym razem`);
    gra.blad = false;
    $("gameBox").innerHTML = `<b>${gra.nr + 1}/${gra.kolejka.length}</b> Kliknij: <strong>${gra.kolejka[gra.nr].userData.c.n}</strong><span id="gameMsg"></span>`;
  }
  $("gameBtn").addEventListener("click", () => {
    if (gra) return koniecGry();
    wybrany = null; hover = null; meshes.forEach((m) => { m.visible = true; });
    gra = { nr: 0, pkt: 0, blad: false, kolejka: meshes.slice().sort(() => Math.random() - 0.5).slice(0, 8) };
    $("gameBox").hidden = false; $("gameBtn").textContent = "Zakończ grę"; $("structList").classList.add("zakryta");
    if (+$("explodeRange").value < 40) { $("explodeRange").value = 55; rozloz(0.55); }
    spoczynek = false; material(); podpis(null); nastepne();
  });
  function strzal(m) {
    const cel = gra.kolejka[gra.nr];
    if (m === cel) {
      if (!gra.blad) gra.pkt++;
      $("gameMsg").textContent = " Dobrze!"; $("gameMsg").className = "tak";
      wybrany = m; material(); gra.nr++;
      const g = gra; setTimeout(() => { if (gra === g) { wybrany = null; material(); nastepne(); } }, 900);
      gra.czekaj = Date.now() + 900;
    } else {
      gra.ile = gra.blad ? (gra.ile || 0) + 1 : 1; gra.blad = true;
      $("gameMsg").textContent = ` To: ${m.userData.c.n}.` + (gra.ile >= 3 ? " Podświetlam właściwą." : ""); $("gameMsg").className = "nie";
      if (gra.ile >= 3) { hover = cel; cel.material.emissive.set(0xf59e0b); cel.material.emissiveIntensity = 0.8; }
    }
  }

  /* ---- sterowanie ---- */
  const el = renderer.domElement, ray = new THREE.Raycaster(), pt = new THREE.Vector2(), palce = new Map();
  let down = null, rozstaw = 0;
  const traf = (e) => {
    const r = el.getBoundingClientRect();
    pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, camera);
    let h = ray.intersectObjects(meshes.filter((m) => m.visible));
    return h[0]?.object || null;
  };
  const zoom = (d) => { dyst = Math.max(0.9, Math.min(6, dyst + d)); };
  el.addEventListener("pointerdown", (e) => { palce.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); down = { x: e.clientX, y: e.clientY, ruch: palce.size > 1 }; spoczynek = false; });
  el.addEventListener("pointermove", (e) => {
    const s = palce.get(e.pointerId);
    if (!s) { ostatni = e; return; }
    const dx = e.clientX - s[0], dy = e.clientY - s[1];
    palce.set(e.pointerId, [e.clientX, e.clientY]);
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.ruch = true;
    if (palce.size === 2) {
      const [a, b] = [...palce.values()], r = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (rozstaw) zoom((rozstaw - r) * 0.012); rozstaw = r; return;
    }
    root.rotation.y += dx * 0.008;
    root.rotation.x = Math.max(-1.4, Math.min(1.4, root.rotation.x + dy * 0.006));
  });
  const puść = (e) => { palce.delete(e.pointerId); rozstaw = 0; };
  el.addEventListener("pointercancel", puść);
  el.addEventListener("pointerup", (e) => {
    puść(e);
    if (!down || down.ruch) return;
    const m = traf(e);
    if (gra) { if (m && !(gra.czekaj > Date.now())) strzal(m); return; }
    if (narzad === "body") { if (m) pokazNarzad(m.userData.k); return; }
    wybierz(m === wybrany ? null : m);
  });
  let ostatni = null;
  el.addEventListener("pointerleave", () => { ostatni = null; if (hover && !gra) { hover = null; material(); podpis(wybrany); } });
  el.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY * 0.002); spoczynek = false; }, { passive: false });
  $("zoomIn").addEventListener("click", () => zoom(-0.4));
  $("zoomOut").addEventListener("click", () => zoom(0.4));
  $("explodeRange").addEventListener("input", (e) => { rozloz(e.target.value / 100); spoczynek = false; });
  const xrayNapis = () => { $("xrayToggleBtn").textContent = `Tryb X-Ray: ${xrayMode ? "WŁ" : "WYŁ"}`; $("xrayToggleBtn").classList.toggle("active", xrayMode); };
  $("xrayToggleBtn").addEventListener("click", () => { xrayMode = !xrayMode; xrayNapis(); material(); });
  $("resetBtn").addEventListener("click", () => { koniecGry(); xrayMode = false; xrayNapis(); const k = narzad; wczytaj(k); });
  $("structHide").addEventListener("click", () => { if (!wybrany) return; wybrany.visible = !wybrany.visible; if (!wybrany.visible) wybrany = null; material(); podpis(wybrany); });
  $("structCard").addEventListener("click", () => { if (wybrany) dodajFiszke("Anatomia", wybrany.userData.c.n + " – nazwa łacińska?", wybrany.userData.c.l); });
  $("structNote").addEventListener("click", () => { if (wybrany) dodajNotatke(wybrany.userData.c.n, "anatomia", `Nazwa łacińska: ${wybrany.userData.c.l}\nNarząd: ${organsData[narzad].title}\n\n`); });

  function rozmiar() { const w = box.clientWidth || 600; camera.aspect = w / H; camera.updateProjectionMatrix(); renderer.setSize(w, H); }
  new ResizeObserver(() => { if (box.clientWidth) rozmiar(); }).observe(box); rozmiar();

  let widac = true;
  new IntersectionObserver((w) => { widac = w[0].isIntersecting; }).observe(box);
  function klatka() {
    requestAnimationFrame(klatka);
    if (!widac || document.hidden) return;
    if (ostatni && !gra) {
      const m = traf(ostatni); const e = ostatni; ostatni = null;
      if (m !== hover && e.pointerType === "mouse") {
        hover = m; el.style.cursor = m ? "pointer" : "grab"; material();
        if (narzad === "body") { $("structLabel").hidden = !m; $("structActions").hidden = true; if (m) { $("structName").textContent = organsData[m.userData.k].short; $("structLat").textContent = "kliknij, aby otworzyć model"; } }
        else podpis(hover || wybrany);
      }
    }
    if (spoczynek && !palce.size) root.rotation.y += 0.0035;
    camera.position.z += (dyst - camera.position.z) * 0.15;
    renderer.render(scene, camera);
  }
  camera.position.z = 3.4;
  pokazNarzad(selectedOrganKey);
  klatka();
})();
