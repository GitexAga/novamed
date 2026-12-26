/* Wspólne sterowanie sceną 3D: obrót, przesuwanie, zoom, dotyk. Rysuje tylko wtedy, gdy coś się zmienia. */
function Scena3D(box, { wys = 560, dyst = 3, min = 0.15, max = 6, klik, najazd }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.01, 60);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  box.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3a55, 1.4));
  const a = new THREE.DirectionalLight(0xffffff, 2), b = new THREE.DirectionalLight(0x00d4ff, 0.7);
  a.position.set(0.6, 0.9, 1.4); b.position.set(-1, 0.2, -1.2); camera.add(a, b); scene.add(camera);
  const el = renderer.domElement, ray = new THREE.Raycaster(), pt = new THREE.Vector2(), palce = new Map();
  const s = { scene, camera, el, cel: new THREE.Vector3(), th: 0, ph: 1.5, dyst, brudny: true, auto: false, ray };
  let akt = { x: 0, y: 0, z: 0, th: 0, ph: 1.5, d: dyst }, down = null, rozstaw = 0, srodekP = null, poz = null, ostHover = 0;
  s.przesun = (dx, dy) => {
    const k = (s.dyst * 0.65) / wys, m = camera.matrixWorld.elements;
    s.cel.x -= (m[0] * dx - m[4] * dy) * k; s.cel.y -= (m[1] * dx - m[5] * dy) * k; s.cel.z -= (m[2] * dx - m[6] * dy) * k; s.brudny = true;
  };
  s.zoom = (f) => { s.dyst = Math.max(min, Math.min(max, s.dyst * f)); s.brudny = true; };
  s.promien = (e) => { const r = el.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(pt, camera); return ray; };
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  el.addEventListener("pointerdown", (e) => { palce.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); down = { x: e.clientX, y: e.clientY, ruch: palce.size > 1, pan: e.button === 2 || e.shiftKey }; s.auto = false; });
  el.addEventListener("pointermove", (e) => {
    const p = palce.get(e.pointerId);
    if (!p) { poz = e.pointerType === "mouse" ? e : null; return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; palce.set(e.pointerId, [e.clientX, e.clientY]);
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.ruch = true;
    if (palce.size === 2) {
      const [q, w] = [...palce.values()], r = Math.hypot(q[0] - w[0], q[1] - w[1]), c = [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2];
      if (rozstaw) { s.zoom(rozstaw / r); s.przesun(c[0] - srodekP[0], c[1] - srodekP[1]); } rozstaw = r; srodekP = c; return;
    }
    if (down.pan) return s.przesun(dx, dy);
    s.th -= dx * 0.008; s.ph = Math.max(0.05, Math.min(3.09, s.ph - dy * 0.006)); s.brudny = true;
  });
  const pusc = (e) => { palce.delete(e.pointerId); rozstaw = 0; };
  el.addEventListener("pointercancel", pusc);
  el.addEventListener("pointerup", (e) => { pusc(e); if (down && !down.ruch && klik) klik(e); });
  el.addEventListener("pointerleave", () => { poz = null; najazd?.(null); });
  el.addEventListener("wheel", (e) => { e.preventDefault(); s.auto = false; s.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  const rozmiar = () => { const w = box.clientWidth; if (!w) return; camera.aspect = w / wys; camera.updateProjectionMatrix(); renderer.setSize(w, wys); s.brudny = true; };
  new ResizeObserver(rozmiar).observe(box); rozmiar();
  let widac = false; new IntersectionObserver((w) => { widac = w[0].isIntersecting; s.brudny = true; }).observe(box);
  (function klatka(t) {
    requestAnimationFrame(klatka);
    if (!widac || document.hidden) return;
    if (poz && najazd && !palce.size && t - ostHover > 70) { ostHover = t; const e = poz; poz = null; najazd(e); }
    if (s.auto) { s.th += 0.006; s.brudny = true; }
    if (!s.brudny) return;
    const g = 0.22, d = (x, y) => x + (y - x) * g; let r = 0;
    const n = { x: d(akt.x, s.cel.x), y: d(akt.y, s.cel.y), z: d(akt.z, s.cel.z), th: s.auto ? s.th : d(akt.th, s.th), ph: d(akt.ph, s.ph), d: d(akt.d, s.dyst) };
    for (const k in n) r += Math.abs(n[k] - akt[k]); akt = n;
    camera.position.set(akt.x + akt.d * Math.sin(akt.ph) * Math.sin(akt.th), akt.y + akt.d * Math.cos(akt.ph), akt.z + akt.d * Math.sin(akt.ph) * Math.cos(akt.th));
    camera.lookAt(akt.x, akt.y, akt.z); renderer.render(scene, camera);
    if (r < 0.0004 && !s.auto) s.brudny = false;
  })(0);
  return s;
}
