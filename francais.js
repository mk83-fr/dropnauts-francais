// Traduction française — met le jeu en français dès que le mod est activé,
// au menu principal comme en partie. Pour revenir à l'anglais, désactiver le mod.
export default function setup() {
  const settings = () => {
    const s = window.__sys && window.__sys.settings;
    return s && typeof s.set === "function" ? s : null;
  };
  // Au démarrage : on force le français (le jeu lit la langue avant le chargement des mods).
  let forced = false;
  const start = setInterval(() => {
    const s = settings();
    if (!s) return;
    s.set("gameplay", "language", "fr");
    forced = true;
    clearInterval(start);
  }, 200);
  setTimeout(() => clearInterval(start), 60000);
  // Ensuite : si la langue repasse en anglais (chargement d'une partie, réglage), on la remet.
  setInterval(() => {
    const s = settings();
    if (!s || !forced) return;
    if (s.get("gameplay", "language") !== "fr") s.set("gameplay", "language", "fr");
  }, 2000);
}
