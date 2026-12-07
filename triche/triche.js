// Menu de triche pour Dropnauts — F8 pour ouvrir/fermer (en partie).
export default function setup() {
  const G = () => window.__game;
  const ship = () => G() && G().campaign && G().campaign.ship;
  let panel = null, msgEl = null;
  const state = { build: false, god: false };
  let buildTimer = null, godTimer = null;

  const say = (t) => { if (msgEl) { msgEl.textContent = t; } };
  const need = (cond, why) => { if (!cond) { say(why); return false; } return true; };

  const actions = [
    ["Ressources", null],
    ["+1 000 supply (vaisseau)", () => { const s = ship(); if (!need(s, "Pas en partie")) return; s.supply = (s.supply || 0) + 1000; say("Supply du vaisseau : " + Math.round(s.supply)); }],
    ["+1 000 supply (base au sol)", () => { const f = G() && G().fob; if (!need(f, "Pas de base au sol")) return; f.supply = (f.supply || 0) + 1000; say("Supply de la base : " + Math.round(f.supply)); }],
    ["+5 000 crédits", () => { const s = ship(); if (!need(s, "Pas en partie")) return; s.credits = (s.credits || 0) + 5000; if ("crOk" in s) s.crOk = s.credits; say("Crédits : " + Math.round(s.credits)); }],
    ["Nourriture au maximum", () => { const s = ship(); if (!need(s, "Pas en partie")) return; s.food = Math.max(s.food || 0, s.foodCap || 0); say("Nourriture : " + Math.round(s.food)); }],
    ["Vaisseau", null],
    ["Réparer le méga-vaisseau et le Kestrel", () => { const s = ship(); if (!need(s, "Pas en partie")) return; s.hull = 100; s.kestrelHp = 100; if (G()) G().kestrelHp = 100; say("Coque et Kestrel à 100 %"); }],
    ["Base", null],
    ["Construction instantanée", "build"],
    ["Terminer les constructions en cours", () => { const n = finishAll(); say(n + " bâtiment(s) terminé(s)"); }],
    ["Réparer tous les bâtiments", () => { const f = G() && G().fob; if (!need(f, "Pas de base au sol")) return; let n = 0; for (const s of f.structures || []) { if (s.built && !s.wrecked && s.hp < s.maxHp) { s.hp = s.maxHp; n++; } } say(n + " bâtiment(s) réparé(s)"); }],
    ["Soldats", null],
    ["Soigner l'escouade (sans réanimer)", () => { const n = healAll(); say(n + " soldat(s) soignés"); }],
    ["Mode dieu (escouade invincible)", "god"],
    ["Remplir les grenades", () => { let n = 0; for (const u of friendly()) { if (typeof u.grenades === "number") { u.grenades = Math.max(u.grenades, 4); n++; } } say(n + " soldat(s) réarmés en grenades"); }],
  ];

  function friendly() {
    const g = G(); if (!g) return [];
    return (g.units || []).filter((u) => u && u.side === "friendly" && !u.dead && !u._dead && !u.civilian);
  }
  function healAll() {
    let n = 0;
    for (const u of friendly()) {
      if (u.downed || u._downed) continue;
      if (typeof u.maxHp === "number") { u.hp = u.maxHp; n++; }
      if ("bleed" in u) u.bleed = 0;
    }
    return n;
  }
  function finishAll() {
    const f = G() && G().fob; if (!f || typeof f.finish !== "function") return 0;
    let n = 0;
    for (const s of f.structures || []) {
      if (s.built || s.wrecked || s.kind === "clearLZ") continue;
      if (!(s.progress > 0) && !s.placed && s.spent === 0) { /* pas encore commencé : on le termine quand même */ }
      try { s.progress = 1; f.finish(s); s.online = true; n++; } catch (e) { /* ignore */ }
    }
    return n;
  }
  function toggle(key) {
    state[key] = !state[key];
    if (key === "build") {
      clearInterval(buildTimer);
      if (state.build) buildTimer = setInterval(finishAll, 500);
      say("Construction instantanée : " + (state.build ? "activée" : "désactivée"));
    }
    if (key === "god") {
      clearInterval(godTimer);
      if (state.god) godTimer = setInterval(healAll, 300);
      say("Mode dieu : " + (state.god ? "activé" : "désactivé"));
    }
    render();
  }

  function build() {
    panel = document.createElement("div");
    panel.id = "triche-menu";
    panel.style.cssText = "position:fixed;top:70px;right:20px;z-index:2147483000;width:290px;max-height:80vh;overflow:auto;" +
      "background:rgba(14,18,22,.96);border:1px solid #c9a24a;border-radius:6px;padding:10px 12px;font:13px/1.35 system-ui,sans-serif;color:#e8e2d0;display:none;box-shadow:0 8px 30px rgba(0,0,0,.6)";
    document.body.appendChild(panel);
    render();
  }
  function render() {
    if (!panel) return;
    panel.innerHTML = "";
    const h = document.createElement("div");
    h.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:6px";
    h.innerHTML = '<b style="color:#c9a24a;letter-spacing:.08em">MENU DE TRICHE</b><span style="opacity:.6">F8</span>';
    panel.appendChild(h);
    for (const [label, act] of actions) {
      if (act === null) {
        const t = document.createElement("div");
        t.textContent = label.toUpperCase();
        t.style.cssText = "margin:8px 0 3px;font-size:11px;opacity:.6;letter-spacing:.1em";
        panel.appendChild(t); continue;
      }
      const b = document.createElement("button");
      const on = typeof act === "string" && state[act];
      b.textContent = typeof act === "string" ? label + (on ? " : ON" : " : OFF") : label;
      b.style.cssText = "display:block;width:100%;margin:2px 0;padding:5px 8px;text-align:left;cursor:pointer;border-radius:4px;" +
        "border:1px solid " + (on ? "#7fbf6a" : "#3a4048") + ";background:" + (on ? "#24361f" : "#1d2329") + ";color:inherit;font:inherit";
      b.onclick = (e) => { e.stopPropagation(); try { typeof act === "string" ? toggle(act) : act(); } catch (err) { say("Erreur : " + err.message); } };
      panel.appendChild(b);
    }
    msgEl = document.createElement("div");
    msgEl.style.cssText = "margin-top:8px;min-height:18px;color:#c9a24a;font-size:12px";
    panel.appendChild(msgEl);
  }
  addEventListener("keydown", (e) => {
    if (e.key !== "F8") return;
    e.preventDefault(); e.stopPropagation();
    if (!panel) build();
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  }, true);
  for (const ev of ["mousedown", "pointerdown", "pointerup", "mouseup", "wheel"]) {
    addEventListener(ev, (e) => { if (panel && panel.contains(e.target)) e.stopPropagation(); }, true);
  }
}
