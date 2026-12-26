/* FARMAKOLOGIA */
const drugsData = [
  {
    name: "Ramipryl (ACEi)",
    cls: "układ krążenia",
    organ: "kidneys",
    moa: "Hamuje konwertazę angiotensyny -> spadek Ang II i aldosteronu, wzrost bradykininy.",
    pk: "Prolek aktywowany w wątrobie; wydalanie nerkowe (korekta przy niskim eGFR).",
    contra: ["Ciąża (teratogenność)", "Obrzęk naczynioruchowy w wywiadzie", "Obustronne zwężenie tętnic nerkowych"],
    diseases: ["HFrEF", "PChN"]
  },
  {
    name: "Bisoprolol (β1-bloker)",
    cls: "układ krążenia",
    organ: "heart",
    moa: "Selektywna blokada receptorów β1 -> spadek HR, zużycia tlenu i aktywacji reniny.",
    pk: "t1/2 ~10–12 h; równoważny klirens wątrobowo-nerkowy.",
    contra: ["Wstrząs kardiogenny", "Blok AV II/III stopnia (bez stymulatora)", "Ciężka bradykardia"],
    diseases: ["ACS", "HFrEF"]
  },
  {
    name: "Empagliflozyna (SGLT2i)",
    cls: "metabolizm",
    organ: "kidneys",
    moa: "Hamuje kotransporter SGLT2 w cewce proksymalnej -> glukozuria, natriureza, spadek ciśnienia śródkłębuszkowego.",
    pk: "Nie wymaga korekty dawki w łagodnej PChN; efekt nefro- i kardioprotekcyjny.",
    contra: ["Kwasica ketonowa", "Zakażenia okolic intymnych (ryzyko)", "Głębokie odwodnienie"],
    diseases: ["Cukrzyca typu 2", "HFrEF", "PChN"]
  },
  {
    name: "Metformina",
    cls: "metabolizm",
    organ: "liver",
    moa: "Aktywacja AMPK, hamowanie glukoneogenezy wątrobowej i poprawa wrażliwości obwodowej.",
    pk: "Nie metabolizowana w wątrobie; eliminacja wyłącznie przez nerki.",
    contra: ["eGFR < 30 mL/min", "Ostra niewydolność narządowa / hipoksja", "Kwasica mleczanowa"],
    diseases: ["Cukrzyca typu 2"]
  },
  {
    name: "Lewotyroksyna (LT4)",
    cls: "endokrynologia",
    organ: "brain",
    moa: "Syntetyczny T4 -> obwodowa dejodynacja do aktywnego T3 wiążącego receptory jądrowe.",
    pk: "t1/2 ~7 dni; wchłanianie na czczo (odstęp od żelaza, Ca2+, IPP).",
    contra: ["Nieleczona niedoczynność kory nadnerczy", "Ostre zapalenie mięśnia sercowego / świeży zawał"],
    diseases: ["Niedoczynność tarczycy"]
  },
  {
    name: "Lewetyracetam",
    cls: "neurologia",
    organ: "brain",
    moa: "Wiązanie z białkiem pęcherzykowym SV2A -> modulacja uwalniania neuroprzekaźników.",
    pk: "Minimalny metabolizm CYP450; brak istotnych interakcji enzymatycznych.",
    contra: ["Nadwrażliwość na substancję czynną", "Uwaga na objawy neuropsychiatryczne"],
    diseases: ["Padaczka ogniskowa"]
  }
];

const _lek = (name, cls, organ, moa, pk, contra, diseases) =>
  drugsData.push({ name, cls, organ, moa, pk, contra: contra.split("|"), diseases: diseases.split("|") });

_lek("Kwas acetylosalicylowy (ASA)","układ krążenia","heart","Nieodwracalnie hamuje COX-1 w płytkach -> brak tromboksanu A2 przez całe życie płytki (7–10 dni).","Efekt przeciwpłytkowy już przy małych dawkach; przed trombolizą i 24 h po niej nie podaje się leków przeciwpłytkowych.","Czynne krwawienie|Astma aspirynowa|Dzieci z infekcją wirusową (zespół Reye'a)","ACS|Udar niedokrwienny|Choroba Kawasakiego");
_lek("Atorwastatyna","układ krążenia","liver","Hamuje reduktazę HMG-CoA -> wzrost liczby receptorów LDL w wątrobie i spadek LDL-C.","Metabolizm CYP3A4: uwaga na klarytromycynę, azole i sok grejpfrutowy.","Czynna choroba wątroby|Ciąża i karmienie|Bóle mięśni z wysokim CK","ACS|Prewencja sercowo-naczyniowa");
_lek("Apiksaban (DOAC)","układ krążenia","heart","Bezpośredni, odwracalny inhibitor czynnika Xa.","t1/2 ~12 h, wydalanie nerkowe ok. 27%; odwracanie: andeksanet alfa lub PCC.","Mechaniczna zastawka serca|Czynne istotne krwawienie|Zespół antyfosfolipidowy potrójnie dodatni","Migotanie przedsionków|Zatorowość płucna");
_lek("Furosemid","układ krążenia","kidneys","Hamuje kotransporter NKCC2 w ramieniu wstępującym pętli Henlego -> silna diureza.","Początek po i.v. ~5 min; biodostępność doustna zmienna.","Bezmocz|Ciężka hipokaliemia lub hiponatremia|Uwaga: ototoksyczność z aminoglikozydami","Niewydolność serca|Obrzęki");
_lek("Spironolakton (MRA)","układ krążenia","kidneys","Blokuje receptor aldosteronu w cewce zbiorczej -> oszczędza potas, zmniejsza włóknienie serca.","Aktywny metabolit kanrenon; kontrola K+ i kreatyniny po włączeniu.","Hiperkaliemia|Ciężka niewydolność nerek|Ginekomastia (działanie niepożądane)","HFrEF|Marskość z wodobrzuszem");
_lek("Semaglutyd (agonista GLP-1)","metabolizm","pancreas","Pobudza receptor GLP-1 -> insulina zależna od glukozy, spadek glukagonu, wolniejsze opróżnianie żołądka, mniejszy apetyt.","t1/2 ~7 dni, podanie raz w tygodniu. Lek na receptę: preparaty „do badań” z internetu nie są zarejestrowanym lekiem.","Zapalenie trzustki|Ciąża|Uwaga: retinopatia przy szybkim spadku HbA1c","Cukrzyca typu 2|Otyłość");
_lek("Insulina","metabolizm","pancreas","Receptor o aktywności kinazy tyrozynowej -> translokacja GLUT4, hamowanie lipolizy i glukoneogenezy.","Analogi szybko działające ~10–15 min, bazowe do 24 h i dłużej; w DKA wyłącznie krótkodziałająca i.v.","Hipoglikemia|Hipokaliemia przed podaniem w DKA","Cukrzyca|DKA|Hiperkaliemia (z glukozą)");
_lek("Salbutamol (SABA)","pulmonologia","lungs","Agonista β2 -> wzrost cAMP i rozkurcz mięśni gładkich oskrzeli.","Początek w kilka minut, działanie 4–6 h.","Uwaga: tachykardia, drżenie, hipokaliemia|Częste użycie = źle kontrolowana astma","Astma|POChP");
_lek("Budezonid (ICS)","pulmonologia","lungs","Glikokortykosteroid: hamuje transkrypcję cytokin prozapalnych (NF-κB).","Silny efekt pierwszego przejścia -> mało działań ogólnych; po inhalacji płukać usta.","Kandydoza jamy ustnej|Nieleczone zakażenie płuc","Astma|Choroba Leśniowskiego-Crohna");
_lek("Pantoprazol (IPP)","gastroenterologia",null,"Nieodwracalnie blokuje pompę H+/K+-ATPazę komórek okładzinowych.","Prolek aktywowany w kwaśnym środowisku; przyjmować 30 min przed posiłkiem.","Długo: niedobór Mg2+ i B12|Może maskować objawy raka żołądka","Choroba wrzodowa|GERD");
_lek("Amoksycylina","antybiotyki",null,"β-laktam: wiąże PBP i hamuje syntezę ściany bakteryjnej.","Wydalanie nerkowe; działanie zależne od czasu powyżej MIC.","Nadwrażliwość na penicyliny|Mononukleoza (wysypka)","Zapalenie płuc|Angina paciorkowcowa");
_lek("Sertralina (SSRI)","psychiatria","brain","Hamuje wychwyt zwrotny serotoniny (SERT).","t1/2 ~26 h; pełny efekt po kilku tygodniach.","Inhibitory MAO (zespół serotoninowy)|Mania w wywiadzie|Uwaga: hiponatremia u osób starszych","Depresja|Zaburzenia lękowe");
_lek("Metotreksat","reumatologia","bones","Hamuje reduktazę dihydrofolianową i nasila uwalnianie adenozyny (działanie przeciwzapalne).","W RZS i łuszczycy podawany RAZ W TYGODNIU, z kwasem foliowym. Podawanie codzienne to groźna pomyłka.","Ciąża|Ciężka niewydolność nerek|Choroba wątroby, cytopenia","RZS|Łuszczyca|Ciąża ektopowa");
_lek("Izotretynoina","dermatologia",null,"Retinoid: zmniejsza gruczoły łojowe, normalizuje rogowacenie i działa przeciwzapalnie.","Przyjmować z tłustym posiłkiem; kontrola lipidów i ALT.","Ciąża (silna teratogenność)|Łączenie z tetracyklinami (guz rzekomy mózgu)|Hiperlipidemia","Trądzik ciężki");
