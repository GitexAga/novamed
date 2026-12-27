# NovaMed

Interaktywna strona do nauki medycyny po polsku: atlas 3D całego ciała, wirtualni pacjenci, laboratorium i przygotowanie do LEK.

**Zobacz na żywo:** https://gitexaga.github.io/novamed/

![Strona startowa](zrzut.jpg)

## Co jest w środku

- **Atlas 3D:** ponad 3000 struktur, ciało mężczyzny, kobiety i dziecka, egzamin ze szpilkami
- **Procesy:** przepływ krwi, krążenie płodowe, cykl miesiączkowy, ciąża, nefron, impuls nerwowy
- **Dyżur bez końca:** 24 scenariusze, wywiad, badania, rozpoznanie, leczenie i omówienie
- **Sala operacyjna:** 142 operacje z 15 dziedzin, od kolana po serce. Wskazujesz miejsce, bierzesz narzędzie i robisz kroki po kolei
- **Laboratorium:** stół z 31 odczynnikami i 29 reakcjami do odkrycia, miareczkowanie, spektrofotometr, próby w probówce, grupy krwi, barwienie Grama, osmoza, gazometria
- **Nauka:** plan do dnia egzaminu, sprawa dnia, mylące pary i fiszki
- **Pierwiastki:** układ okresowy z rolą w medycynie
- **77 specjalizacji:** tematy, zabiegi, narzędzia, procedury krok po kroku
- **EKG, RTG, preparaty, leki, encyklopedia chorób, artykuły naukowe, darmowe podręczniki, notatki i fiszki**

## Jak uruchomić u siebie

Pobierz repozytorium (Code → Download ZIP), rozpakuj i otwórz `NovaMed/bio.html`. Niczego nie trzeba instalować. Internet jest potrzebny do zdjęć, artykułów i książek.

## Uwagi i błędy

Projekt jest w fazie testów. Znaleziony błąd, także merytoryczny, zgłoś w zakładce **Issues**. Podaj zakładkę strony i, jeśli to możliwe, źródło.

## Zastrzeżenie

Strona służy tylko do nauki. Treści powstały z pomocą AI i nie przeszły jeszcze pełnej recenzji lekarskiej. Nie zastępują podręczników, wytycznych, ChPL ani decyzji lekarza. Ciało kobiety i dziecka to w dużej części przeliczone proporcje atlasu dorosłego mężczyzny.

## Źródła i licencje

- Całe ciało (`NovaMed/dane/cialo`): [Z-Anatomy](https://www.z-anatomy.com) na bazie BodyParts3D, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pl). Siatki uproszczone i opisane po polsku.
- Kobieca skóra, miednica i narządy (`NovaMed/dane/cialo/kobieta.js`) oraz narządy z bliska (`NovaMed/dane/modele3d.js`): [HuBMAP Human Reference Atlas](https://humanatlas.io), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pl), siatki uproszczone i dopasowane.
- Zdjęcia: Wikimedia Commons, autor i licencja przy każdym zdjęciu.
- Biblioteki: three.js (MIT), pdf.js (Apache 2.0).
