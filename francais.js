// Traduction française — remet automatiquement la langue « fr » au démarrage.
// Le jeu lit la langue avant le chargement des mods : sans ce script, il repasse en anglais.
export default function setup() {
  const wanted = () => {
    try {
      const s = JSON.parse(localStorage.getItem("megaship.settings") || "{}");
      const lang = s && s.gameplay && s.gameplay.language;
      return !lang || lang === "fr"; // français par défaut, sauf si le joueur a choisi une autre langue
    } catch (e) { return true; }
  };
  if (!wanted()) return;
  const apply = () => {
    const settings = window.__sys && window.__sys.settings;
    if (!settings || typeof settings.set !== "function") return false;
    settings.set("gameplay", "language", "fr");
    return true;
  };
  if (apply()) return;
  let tries = 0;
  const timer = setInterval(() => { if (apply() || ++tries > 150) clearInterval(timer); }, 200);
}
