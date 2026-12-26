/* Menu: jedno otwarte naraz, zamyka się po wyborze i kliknięciu obok */
const menu = [...document.querySelectorAll(".menu")];
menu.forEach((m) => m.addEventListener("toggle", () => { if (m.open) menu.forEach((x) => { if (x !== m) x.open = false; }); }));
document.addEventListener("click", (e) => menu.forEach((m) => { if (!m.contains(e.target) || e.target.closest(".menu a")) m.open = false; }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.forEach((m) => { m.open = false; }); });
document.addEventListener("widok", () => menu.forEach((m) => m.classList.toggle("akt", !!m.querySelector("a.active"))));
/* Na końcu: pokaż zakładkę z adresu strony */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
przejdzDo(location.hash.slice(1) || "monitor");
