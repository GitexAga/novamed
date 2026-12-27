/* STÓŁ Z ODCZYNNIKAMI
   odczynniki: id: [nazwa, wzór, kolor roztworu ("" = bezbarwny), grupa, opis]
   reakcje: jest = wszystko, co musi być w zlewce, gor = trzeba ogrzać, bez = czego nie może być
     kol = kolor roztworu, osad = kolor osadu, gaz = 1–3, r = równanie, t = co widać, m = znaczenie w medycynie */
const odczynniki = {
  hcl: ["Kwas solny 0,1 M", "HCl", "", "Kwasy i zasady", "Główny kwas soku żołądkowego."],
  naoh: ["Wodorotlenek sodu 0,1 M", "NaOH", "", "Kwasy i zasady", "Mocna zasada, żrąca w wyższych stężeniach."],
  ocet: ["Kwas octowy 0,1 M", "CH₃COOH", "", "Kwasy i zasady", "Słaby kwas."],
  nh3: ["Woda amoniakalna", "NH₃·H₂O", "", "Kwasy i zasady", "Słaba zasada o ostrym zapachu."],
  nahco3: ["Wodorowęglan sodu", "NaHCO₃", "", "Kwasy i zasady", "Najważniejszy bufor krwi."],
  caco3: ["Węglan wapnia (proszek)", "CaCO₃", "#f4f4f1", "Kwasy i zasady", "Kreda, skorupka jaja, lek na zgagę."],
  nacl: ["Chlorek sodu", "NaCl", "", "Sole", "W stężeniu 0,9% to sól fizjologiczna."],
  agno3: ["Azotan srebra", "AgNO₃", "", "Sole", "Wykrywa chlorki. Barwi skórę na czarno."],
  bacl2: ["Chlorek baru", "BaCl₂", "", "Sole", "Rozpuszczalny i dlatego trujący."],
  mgso4: ["Siarczan magnezu", "MgSO₄", "", "Sole", "Stosowany w rzucawce i torsade de pointes."],
  cuso4: ["Siarczan miedzi(II)", "CuSO₄", "#3f9fe0", "Sole", "Niebieski dzięki jonom Cu²⁺."],
  fecl3: ["Chlorek żelaza(III)", "FeCl₃", "#d9a441", "Sole", "Źródło jonów Fe³⁺."],
  kscn: ["Rodanek potasu", "KSCN", "", "Sole", "Bardzo czuły odczynnik na Fe³⁺."],
  ki: ["Jodek potasu", "KI", "", "Sole", "Tabletki KI chronią tarczycę po skażeniu radiojodem."],
  cacl2: ["Chlorek wapnia", "CaCl₂", "", "Sole", "Czynnik IV krzepnięcia to właśnie Ca²⁺."],
  fosforan: ["Fosforan sodu", "Na₂HPO₄", "", "Sole", "Bufor w komórkach i w moczu."],
  kmno4: ["Nadmanganian potasu", "KMnO₄", "#a21caf", "Utleniacze", "Silny utleniacz, dawniej do odkażania."],
  h2o2: ["Woda utleniona 3%", "H₂O₂", "", "Utleniacze", "Rozkłada się na wodę i tlen."],
  lugol: ["Płyn Lugola", "I₂ + KI", "#b9601b", "Utleniacze", "Jod w roztworze jodku potasu."],
  witc: ["Witamina C", "C₆H₈O₆", "", "Biologiczne", "Kwas askorbinowy, silny reduktor."],
  skrobia: ["Kleik skrobiowy", "(C₆H₁₀O₅)ₙ", "#eef0f2", "Biologiczne", "Zapasowy cukier roślin."],
  bialko: ["Białko jaja", "albumina", "#f7f0c4", "Biologiczne", "Roztwór białka."],
  krew: ["Krew z cytrynianem", "", "#a3121d", "Biologiczne", "Cytrynian wiąże wapń, dlatego nie krzepnie."],
  moczC: ["Mocz pacjenta A", "", "#f0d95a", "Pacjenci", "Pacjent dużo pije, chudnie i pachnie acetonem."],
  moczB: ["Mocz pacjenta B", "", "#eadf8e", "Pacjenci", "Pacjent ma obrzęki, a mocz się pieni."],
  moczS: ["Mocz pacjenta C", "", "#ecd873", "Pacjenci", "Pacjent szybko oddycha i słyszy szum w uszach."],
  benedict: ["Odczynnik Benedicta", "Cu²⁺", "#38a3d8", "Odczynniki", "Na cukry redukujące, wymaga ogrzania."],
  nitro: ["Nitroprusydek sodu", "[Fe(CN)₅NO]²⁻", "#e3a08a", "Odczynniki", "Na ciała ketonowe, wymaga zasady."],
  fenolo: ["Fenoloftaleina", "", "", "Wskaźniki", "Malinowa powyżej pH ok. 8,2–10."],
  bromo: ["Błękit bromotymolowy", "", "", "Wskaźniki", "Żółty w kwasie, zielony przy pH 7, niebieski w zasadzie."],
  uniw: ["Wskaźnik uniwersalny", "", "", "Wskaźniki", "Od czerwieni (pH 1) do fioletu (pH 13)."]
};
const reakcjeStolu = [
  { id: "struwit", n: "Struwit", jest: ["mgso4", "fosforan", "nh3"], osad: "#f4f1e6", r: "Mg²⁺ + NH₄⁺ + PO₄³⁻ + 6 H₂O → MgNH₄PO₄·6H₂O↓", t: "Powstaje biały krystaliczny osad.", m: "Z tego są kamienie struwitowe, także odlewowe. Tworzą się przy zakażeniach bakteriami rozkładającymi mocznik, np. Proteus." },
  { id: "tollens0", n: "Rozpuszczony chlorek srebra", jest: ["agno3", "nacl", "nh3"], kol: "#e9eef2", r: "AgCl + 2 NH₃ → [Ag(NH₃)₂]⁺ + Cl⁻", t: "Biały osad znika, roztwór się przejaśnia.", m: "Tak odróżnia się chlorek srebra od jodku srebra, który w amoniaku się nie rozpuszcza." },
  { id: "tromm", n: "Próba Trommera", jest: ["cuso4", "naoh", "moczC"], gor: 1, kol: "#c98a3c", osad: "#a83a12", r: "2 Cu(OH)₂ + R‑CHO → Cu₂O↓ + R‑COOH + 2 H₂O", t: "Ceglasty osad po ogrzaniu.", m: "Glukoza zredukowała miedź. Dziś cukier w moczu wykrywa się paskiem z oksydazą glukozową." },
  { id: "ketony", n: "Ciała ketonowe w moczu", jest: ["moczC", "nitro", "naoh"], kol: "#6d1a8c", t: "Roztwór robi się purpurowy.", r: "acetooctan + nitroprusydek → barwny kompleks", m: "Wykryto acetooctan. Ta próba nie widzi kwasu β‑hydroksymasłowego, dlatego w kwasicy ketonowej może zaniżać wynik." },
  { id: "cukier", n: "Cukier w moczu", jest: ["moczC", "benedict"], gor: 1, kol: "#c2571a", osad: "#a83a12", r: "2 Cu²⁺ + R‑CHO → Cu₂O↓ + R‑COOH", t: "Niebieski roztwór zmienia się w ceglasty.", m: "Glukoza pojawia się w moczu, gdy we krwi przekroczy próg nerkowy, ok. 180 mg/dl. Wyjątek: flozyny i zaburzenia cewek." },
  { id: "bialkomocz", n: "Białko w moczu", jest: ["moczB"], gor: 1, kol: "#f3eecb", osad: "#ffffff", r: "denaturacja albuminy", t: "Po ogrzaniu mocz robi się mętny.", m: "Ścięła się albumina. Pienisty mocz i obrzęki sugerują zespół nerczycowy: białkomocz powyżej 3,5 g na dobę." },
  { id: "salic", n: "Salicylany w moczu", jest: ["moczS", "fecl3"], kol: "#5b1a78", r: "Fe³⁺ + salicylan → fioletowy kompleks", t: "Natychmiast pojawia się fiolet.", m: "Dodatni wynik mówi tylko, że pacjent przyjął salicylany. Zatrucie ocenia się po stężeniu we krwi i gazometrii: typowa jest zasadowica oddechowa z kwasicą metaboliczną." },
  { id: "biuret", n: "Reakcja biuretowa", jest: ["bialko", "cuso4", "naoh"], kol: "#7c3aed", r: "Cu²⁺ + wiązania peptydowe → fioletowy kompleks", t: "Roztwór staje się fioletowy.", m: "Tą metodą oznacza się białko całkowite w surowicy. Zobacz stanowisko „Spektrofotometr”." },
  { id: "cuo", n: "Tlenek miedzi", jest: ["cuso4", "naoh"], gor: 1, bez: ["bialko", "moczC"], osad: "#1c1917", kol: "#d8e3ea", r: "Cu(OH)₂ → CuO + H₂O", t: "Niebieski osad czernieje po ogrzaniu.", m: "Ciepło rozłożyło wodorotlenek." },
  { id: "cuoh", n: "Wodorotlenek miedzi", jest: ["cuso4", "naoh"], osad: "#4aa3df", kol: "#dcecf7", r: "Cu²⁺ + 2 OH⁻ → Cu(OH)₂↓", t: "Wypada galaretowaty, niebieski osad.", m: "Punkt wyjścia do próby Trommera i reakcji biuretowej." },
  { id: "cunh", n: "Kompleks miedzi z amoniakiem", jest: ["cuso4", "nh3"], kol: "#1e2fa8", r: "Cu²⁺ + 4 NH₃ → [Cu(NH₃)₄]²⁺", t: "Kolor pogłębia się do ciemnego granatu.", m: "Metale chętnie tworzą kompleksy. Na tym polega chelatacja: w chorobie Wilsona penicylamina wiąże nadmiar miedzi." },
  { id: "agcl", n: "Chlorek srebra", jest: ["agno3", ["nacl", "hcl", "cacl2", "bacl2", "fecl3"]], osad: "#f5f5f4", kol: "#eef1f4", r: "Ag⁺ + Cl⁻ → AgCl↓", t: "Biały, serowaty osad.", m: "Tak wykrywa się chlorki. Stężenie chlorków w pocie powyżej 60 mmol/l przemawia za mukowiscydozą." },
  { id: "agi", n: "Jodek srebra", jest: ["agno3", "ki"], osad: "#e9d75b", kol: "#f3efcf", r: "Ag⁺ + I⁻ → AgI↓", t: "Żółty osad.", m: "Halogenki srebra ciemnieją na świetle. Na tym opierały się dawne klisze rentgenowskie." },
  { id: "baso", n: "Siarczan baru", jest: ["bacl2", ["mgso4", "cuso4"]], osad: "#ffffff", kol: "", r: "Ba²⁺ + SO₄²⁻ → BaSO₄↓", t: "Gęsty, biały osad.", m: "To kontrast do badań przełyku i jelit. Jest bezpieczny, bo się nie rozpuszcza. Nie podaje się go przy podejrzeniu perforacji." },
  { id: "rodanek", n: "Krwista czerwień żelaza", jest: ["fecl3", "kscn"], kol: "#7f0d14", r: "Fe³⁺ + SCN⁻ → [Fe(SCN)]²⁺", t: "Roztwór robi się czerwony jak krew.", m: "Wykryto żelazo(III). W laboratorium żelazo w surowicy oznacza się podobnie, innymi barwnikami." },
  { id: "feoh", n: "Wodorotlenek żelaza", jest: ["fecl3", ["naoh", "nh3"]], osad: "#9a4a1c", kol: "#f0dcc4", r: "Fe³⁺ + 3 OH⁻ → Fe(OH)₃↓", t: "Rdzawobrązowy osad.", m: "W środowisku zasadowym żelazo wypada z roztworu. Dlatego leki zmniejszające kwaśność żołądka utrudniają wchłanianie żelaza." },
  { id: "mgoh", n: "Mleczko magnezjowe", jest: ["mgso4", "naoh"], osad: "#fbfbf9", kol: "#f3f5f6", r: "Mg²⁺ + 2 OH⁻ → Mg(OH)₂↓", t: "Biała, delikatna zawiesina.", m: "Mg(OH)₂ zobojętnia kwas żołądkowy. Działa też przeczyszczająco." },
  { id: "skrzep", n: "Skrzep krwi", jest: ["krew", "cacl2"], kol: "#e6cf9a", osad: "#7a0d14", r: "Ca²⁺ → kaskada krzepnięcia → fibryna", t: "Krew żeluje i powstaje skrzep.", m: "Nadmiar wapnia pokonał cytrynian. Przy masywnym przetoczeniu dzieje się odwrotnie: cytrynian z krwi wiąże wapń pacjenta, dlatego trzeba go kontrolować i uzupełniać." },
  { id: "katalaza", n: "Katalaza we krwi", jest: ["krew", "h2o2"], bez: ["cacl2"], gaz: 3, r: "2 H₂O₂ → 2 H₂O + O₂↑", t: "Bardzo się pieni.", m: "Katalaza z erytrocytów rozkłada nadtlenek. Dlatego woda utleniona pieni się na ranie." },
  { id: "pasta", n: "Rozkład katalizowany", jest: ["h2o2", "ki"], gaz: 3, kol: "#e8cf7a", r: "2 H₂O₂ → 2 H₂O + O₂↑ (katalizator: I⁻)", t: "Gwałtownie powstaje tlen, a roztwór żółknie od jodu.", m: "Jodek tylko przyspiesza reakcję i się nie zużywa. Tak samo działają enzymy." },
  { id: "mno4", n: "Odbarwiony nadmanganian", jest: ["kmno4", ["witc", "h2o2"]], kol: "#f5ece2", gaz: 1, r: "MnO₄⁻ (fiolet) → Mn²⁺ (bezbarwny)", t: "Fiolet znika.", m: "Reduktor oddał elektrony. Witamina C robi to samo z wolnymi rodnikami." },
  { id: "jodskr", n: "Jod ze skrobią", jest: ["lugol", "skrobia"], bez: ["witc"], kol: "#17153f", r: "I₂ + amyloza → kompleks", t: "Granatowy kolor.", m: "W próbie Minora tak samo szuka się miejsc nadmiernego pocenia: skóra z jodem i skrobią ciemnieje tam, gdzie jest pot." },
  { id: "jodc", n: "Jod i witamina C", jest: ["lugol", "witc"], kol: "#f7f3ea", r: "I₂ + C₆H₈O₆ → 2 I⁻ + C₆H₆O₆ + 2 H⁺", t: "Jod się odbarwia.", m: "Tą reakcją mierzy się ilość witaminy C. Jej duże dawki mogą zafałszować paskowe badanie moczu." },
  { id: "cafos", n: "Fosforan wapnia", jest: ["cacl2", "fosforan"], osad: "#fbfaf3", kol: "#f1f3f2", r: "Ca²⁺ + HPO₄²⁻ → CaHPO₄↓", t: "Roztwór mętnieje, wypada biały osad.", m: "Dlatego wapnia i fosforanów nie miesza się dowolnie w kroplówce. Kryształki w żyle mogą zatkać naczynia płuc." },
  { id: "caco", n: "Węglan wapnia", jest: ["cacl2", "nahco3"], bez: ["hcl"], osad: "#ffffff", kol: "#f1f3f2", r: "Ca²⁺ + 2 HCO₃⁻ → CaCO₃↓ + CO₂ + H₂O", t: "Powoli pojawia się biały osad.", m: "Wapnia i wodorowęglanu nie podaje się tym samym wkłuciem bez przepłukania." },
  { id: "kreda", n: "Rozpuszczona kreda", jest: ["caco3", ["hcl", "ocet"]], gaz: 2, r: "CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂↑ + H₂O", t: "Proszek znika, uciekają pęcherzyki.", m: "Tak działa lek na zgagę z węglanem wapnia. Stąd też odbijanie po tabletce." },
  { id: "soda", n: "Wodorowęglan i kwas", jest: ["nahco3", ["hcl", "ocet"]], gaz: 3, r: "HCO₃⁻ + H⁺ → H₂O + CO₂↑", t: "Burzy się i uwalnia CO₂.", m: "To najważniejszy bufor krwi. Płuca usuwają CO₂, a nerki odtwarzają wodorowęglan." },
  { id: "scinanie", n: "Ścięte białko", jest: ["bialko"], gor: 1, osad: "#ffffff", kol: "#f7f6ee", r: "denaturacja", t: "Białko bieleje i się ścina.", m: "Wysoka temperatura niszczy kształt białka. W organizmie enzymy zaczynają zawodzić już powyżej ok. 41–42 °C." },
  { id: "bialkokw", n: "Białko w kwasie", jest: ["bialko", "hcl"], osad: "#fbfaf0", kol: "#f4f1dc", r: "denaturacja", t: "Pojawia się zmętnienie.", m: "Kwas w żołądku rozwija białka, a wtedy pepsyna może je pociąć." }
];
/* tego się nie robi: strona wyjaśnia, zamiast pokazywać */
const zakazane = [
  { jest: ["kmno4", "hcl"], t: "Tego nie mieszamy. Nadmanganian utlenia kwas solny do chloru, trującego gazu. W laboratorium zakwasza się go rozcieńczonym kwasem siarkowym." }
];
const zlecenia = [
  { id: "cukier", t: "Pacjent A dużo pije i chudnie. Sprawdź, czy ma cukier w moczu.", r: ["cukier", "tromm"] },
  { id: "ketony", t: "Ten sam pacjent pachnie acetonem. Wykryj ciała ketonowe.", r: ["ketony"] },
  { id: "bialkomocz", t: "Pacjent B ma pienisty mocz. Potwierdź białko.", r: ["bialkomocz"] },
  { id: "salic", t: "Pacjent C: szum w uszach i szybki oddech. Czy przyjął salicylany?", r: ["salic"] },
  { id: "ph", t: "Zobojętnij kwas solny. Traf w pH od 6,5 do 7,5.", ph: [6.5, 7.5], jest: ["hcl"] },
  { id: "baso", t: "Zrób z trującego chlorku baru bezpieczny kontrast.", r: ["baso"] },
  { id: "skrzep", t: "Krew z cytrynianem nie krzepnie. Spraw, żeby zakrzepła.", r: ["skrzep"] },
  { id: "struwit", t: "Wyhoduj w zlewce kamień nerkowy, który tworzy się przy zakażeniach.", r: ["struwit"] }
];
