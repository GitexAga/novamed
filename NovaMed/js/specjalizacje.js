/* SPECJALIZACJE: osobna strona dla każdej, z odhaczaniem nauki, procedurami i narzędziami */
(() => {
  const zrob = magazyn.czytaj("specjalizacje", {}); let grupa = "", akt = null;
  $("specIle").textContent = specjalizacje.length;
  const grupy = [...new Set(specjalizacje.map((s) => s.g))];
  $("specFiltr").innerHTML = ["Wszystkie", ...grupy].map((g, i) => `<button type="button" class="chip${i ? "" : " active"}" data-sg="${i ? g : ""}">${g}</button>`).join("");
  const wsz = (s) => [...s.ucz.map((x) => "n:" + x), ...s.zab.map((x) => "z:" + x)], proc = (s) => { const w = wsz(s), z = zrob[s.n] || []; return Math.round((w.filter((x) => z.includes(x)).length / w.length) * 100); };
  function lista() {
    const q = bezOgonkow($("specSzukaj").value.trim()), l = specjalizacje.filter((s) => (!grupa || s.g === grupa) && (!q || bezOgonkow([s.n, s.op, ...s.ucz, ...s.zab, ...s.nar].join(" ")).includes(q)));
    $("specLista").innerHTML = l.map((s) => `<button type="button" class="panel info-card pac-karta" data-spec="${specjalizacje.indexOf(s)}"><span class="meta-line">${s.g}</span><b>${s.n}</b><span>${s.op}</span>${proc(s) ? `<small>Opanowane: ${proc(s)}%</small>` : ""}</button>`).join("") || `<p class="pusto">Nic nie pasuje. Spróbuj krótszego hasła.</p>`;
  }
  const google = (q) => `https://www.google.com/search?udm=2&q=${encodeURIComponent(q)}`;
  window.pokazSpecjalizacje = (i) => {
    akt = i; const s = specjalizacje[i], z = zrob[s.n] || [], p = procedury.filter((x) => x.dla.test(s.n)), chor = s.ch.map((c) => diseasesData.find((d) => d.id === c)).filter(Boolean), sc = [...scenariusze, ...pacjenci].filter((x) => s.ch.includes(x.ch));
    const ptaki = (l, k) => l.map((x) => `<label class="ptaszek duzy"><input type="checkbox" data-zr="${k}:${esc(x)}" ${z.includes(k + ":" + x) ? "checked" : ""}/> ${x}</label>`).join("");
    $("specLista").hidden = $("specPasek").hidden = true; $("specStrona").hidden = false;
    $("specStrona").innerHTML = `<button type="button" class="btn" id="specWroc">← Wszystkie specjalizacje</button><div class="organ-tag" style="margin-top:18px">${s.g.toUpperCase()}</div><h2 class="spec-tytul">${s.n}</h2><p class="lead">${s.op}</p><div class="pasek"><span>Opanowane</span><i><b id="specPas" style="width:${proc(s)}%"></b></i><em id="specPro">${proc(s)}%</em></div>
      <div class="spec-siatka"><div class="panel"><h3>Czego się uczyć</h3>${ptaki(s.ucz, "n")}</div><div class="panel"><h3>Zabiegi i umiejętności</h3>${ptaki(s.zab, "z")}</div><div class="panel"><h3>Narzędzia i sprzęt</h3><ul class="bullet-list">${s.nar.map((x) => `<li>${x} <a href="${google(x + " narzędzie medyczne")}" target="_blank" rel="noopener" aria-label="Zdjęcia: ${esc(x)}">zdjęcia ↗</a></li>`).join("")}</ul></div></div>
      ${p.length ? `<h3 class="odstep">Praktyka krok po kroku</h3>${p.map((x) => `<details class="barw"><summary><b>${x.n}</b></summary><ol class="proc-kroki">${x.k.map((k) => `<li>${k}</li>`).join("")}</ol><p class="kliniczny"><b>Uważaj:</b> ${x.u}</p></details>`).join("")}<p class="zrodlo">Do nauki przed zajęciami. Na pacjencie ćwicz tylko pod nadzorem i według procedur swojego szpitala.</p>` : ""}
      ${chor.length ? `<h3 class="odstep">Choroby w encyklopedii</h3><div class="filters">${chor.map((d) => `<button type="button" class="btn" data-ch="${d.id}">${d.name}</button>`).join("")}</div>` : ""}
      ${sc.length ? `<h3 class="odstep">Przećwicz na pacjencie</h3><div class="filters">${sc.map((x) => `<button type="button" class="btn" data-sc="${x.id}">${x.rozp ? "Przypadek: " + x.gdzie : ""}</button>`).join("")}</div>` : ""}
      <h3 class="odstep">Szukaj dalej</h3><div class="filters"><button type="button" class="btn active" id="specArt">Najnowsze artykuły</button><button type="button" class="btn" id="specKs">Rozdziały w książkach</button><button type="button" class="btn" id="specNot">Plan nauki do notatek</button><a class="btn" target="_blank" rel="noopener" href="https://www.cmkp.edu.pl/">Programy specjalizacji (CMKP) ↗</a></div>`;
    $("specWroc").onclick = () => { akt = null; $("specStrona").hidden = true; $("specLista").hidden = $("specPasek").hidden = false; lista(); };
    $("specArt").onclick = () => szukajArtykulow(s.en, s.n); $("specKs").onclick = () => { przejdzDo("ksiazki"); szukajRozdzialow(s.en); };
    $("specNot").onclick = () => dodajNotatke("Plan nauki: " + s.n, "specjalizacje", `Nauka:\n- ${s.ucz.join("\n- ")}\n\nZabiegi:\n- ${s.zab.join("\n- ")}\n\nNarzędzia:\n- ${s.nar.join("\n- ")}`);
    $("specjalizacje").scrollIntoView();
  };
  $("specStrona").addEventListener("change", (e) => { const k = e.target.dataset.zr; if (!k) return; const s = specjalizacje[akt], l = (zrob[s.n] ||= []); e.target.checked ? l.push(k) : l.splice(l.indexOf(k), 1); magazyn.zapisz("specjalizacje", zrob); zanotujAktywnosc(); $("specPas").style.width = $("specPro").textContent = proc(s) + "%"; });
  $("specStrona").addEventListener("click", (e) => { const d = e.target.closest("button")?.dataset; if (d?.ch) otworzChorobe(diseasesData.find((x) => x.id === d.ch)); if (d?.sc) startPacjenta(d.sc); });
  $("specLista").addEventListener("click", (e) => { const b = e.target.closest("[data-spec]"); if (b) pokazSpecjalizacje(+b.dataset.spec); });
  $("specFiltr").addEventListener("click", (e) => { const b = e.target.closest("[data-sg]"); if (!b) return; grupa = b.dataset.sg; $("specFiltr").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b)); lista(); });
  $("specSzukaj").addEventListener("input", lista); lista();
  /* narzędzia */
  $("narzSiatka").innerHTML = narzedziaRys.map(([n, o, r]) => `<div class="panel narz">${r}<b>${n}</b><p>${o}</p></div>`).join("");
  function quiz() {
    const o = tasuj([...narzedziaRys]).slice(0, 4), d = o[Math.floor(Math.random() * 4)]; $("narzQuiz").hidden = false;
    $("narzQuiz").innerHTML = `<div class="narz duze">${d[2]}</div><div><h3>Co to za narzędzie?</h3><div class="quiz-options jedna">${o.map((x) => `<button type="button" class="quiz-option">${x[0]}</button>`).join("")}</div><div class="quiz-feedback"></div></div>`;
    const b = [...$("narzQuiz").querySelectorAll(".quiz-option")]; b.forEach((x, i) => x.onclick = () => { b.forEach((y, j) => { y.disabled = true; if (o[j] === d) y.classList.add("correct"); else if (y === x) y.classList.add("wrong"); }); zanotujAktywnosc(); const f = $("narzQuiz").querySelector(".quiz-feedback"); f.innerHTML = `${o[i] === d ? "<b>Dobrze!</b>" : `<b>To ${d[0].toLowerCase()}.</b>`} ${d[1]} <button type="button" class="btn active" style="margin-top:10px">Następne</button>`; f.querySelector("button").onclick = quiz; });
  }
  $("narzStart").addEventListener("click", quiz);
})();
