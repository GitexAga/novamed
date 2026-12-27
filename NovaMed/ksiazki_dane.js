/* KSIĄŻKI: [identyfikator archive.org, tytuł, autor i rok, dziedzina]. Wszystkie są na tyle stare, że czyta się je dla rysunków i historii. */
const ksiazki = [
["dbc.wroc.pl.Bochenek_A_Anatomja_Czlowieka_Tom_1","Anatomja człowieka, tom 1","Adam Bochenek, 1924","Po polsku"],
["anatomyofhumanbo1918gray","Anatomy of the Human Body","Henry Gray, 1918","Anatomia"],
["surgicalanatomyo00mcgr","Surgical Anatomy","McGrath, 1902","Chirurgia"],
["plasticsurgeryof00gilluoft","Plastic Surgery of the Face","Harold Gillies, 1920","Chirurgia"],
["normalhistologyw00pieruoft","Normal Histology","George Piersol, 1920","Histologia"],
["textbookofhistol00jord","A Textbook of Histology","Harvey Jordan, 1916","Histologia"],
["textbookofphysio00howe","A Text-book of Physiology","William Howell, 1921","Fizjologia"],
["b21513508_0001","An Atlas of Clinical Medicine","Byrom Bramwell, 1901","Interna"]
];
/* współczesne, legalnie darmowe: [tytuł, adres, opis, dział] */
const wspolczesne = [
["OpenStax: Anatomy and Physiology 2e","https://openstax.org/details/books/anatomy-and-physiology-2e","Anatomia i fizjologia od podstaw, także w PDF","Podstawy"],
["OpenStax: Microbiology","https://openstax.org/details/books/microbiology","Bakterie, wirusy, odporność i antybiotyki","Podstawy"],
["OpenStax: Pharmacology for Nurses","https://openstax.org/details/books/pharmacology","Leki układ po układzie, prostym językiem","Podstawy"],
["Surgical Care at the District Hospital","https://www.who.int/publications/i/item/9241545755","Podręcznik WHO: podstawowe operacje w małym szpitalu","Chirurgia"],
["War Surgery, tom 1","https://www.icrc.org/en/doc/assets/files/other/icrc-002-0973.pdf","Czerwony Krzyż: rany, oparzenia, segregacja","Chirurgia"],
["War Surgery, tom 2","https://www.icrc.org/en/publication/4105-war-surgery-working-limited-resources-armed-conflict-and-other-situations-violence","Czerwony Krzyż: urazy poszczególnych części ciała","Chirurgia"],
["AO Surgery Reference","https://surgeryreference.aofoundation.org/","Operacje złamań krok po kroku, z rysunkami","Chirurgia"],
["Atlas of Otolaryngology, Head and Neck Surgery","https://open.uct.ac.za/handle/11427/7549","Operacje ucha, nosa, gardła i szyi, rozdziały w PDF","Chirurgia"],
["Procedures in Obstetrics and Gynaecology","https://open.umich.edu/find/open-educational-resources/global-health/african-health-oer-network-procedures-obstetrics-gynaecology","Zabiegi położnicze i ginekologiczne","Chirurgia"],
["GLOWM: podręczniki","https://www.glowm.com/recommended-textbooks","Ginekologia i położnictwo, kilka książek do pobrania","Klinika"],
["StatPearls","https://www.ncbi.nlm.nih.gov/books/NBK430685/","Tysiące krótkich rozdziałów, stale odświeżanych","Klinika"],
["OpenStax: Medical-Surgical Nursing","https://openstax.org/details/books/medical-surgical-nursing","Choroby i opieka przed operacją i po niej","Klinika"],
["OpenStax: Clinical Nursing Skills","https://openstax.org/details/books/clinical-nursing-skills","Umiejętności praktyczne krok po kroku","Klinika"],
["OpenStax: Maternal-Newborn Nursing","https://openstax.org/details/books/maternal-newborn-nursing","Ciąża, poród i noworodek","Klinika"],
["Interna, mały podręcznik","https://www.mp.pl/interna/","Medycyna Praktyczna, część treści wymaga konta","Po polsku"],
["Polona","https://polona.pl/","Stare polskie książki medyczne","Po polsku"],
["NCBI Bookshelf","https://www.ncbi.nlm.nih.gov/books/","Wielka biblioteka z wyszukiwarką","Zbiory"],
["Directory of Open Access Books","https://www.doabooks.org/","Katalog otwartych książek naukowych","Zbiory"],
["Open Library","https://openlibrary.org/subjects/medicine","Wypożyczanie cyfrowe","Zbiory"]
];
