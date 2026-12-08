// Menu de triche pour Dropnauts — F8 pour ouvrir/fermer (en partie).
export default function setup() {
  const G = () => window.__game;
  const ship = () => G() && G().campaign && G().campaign.ship;
  let panel = null, msgEl = null;
  const state = { build: false, god: false };
  let buildTimer = null, godTimer = null;

  const hub = () => ship() && ship().hub;
  const factions = () => { const c = G() && G().campaign; if (!c || !c.factions) return []; return Object.keys(c.factions).filter((k) => !k.startsWith("sf:")).map((k) => c.factions[k]); };
  const TECHS = ["fortify","agronomy","extraction","fabrication","colonisation","power","medicine","training","soylentProcessing","logistics","lifesupport","bombardment","refitDrills","apRounds","nightOptics","towerMarksman","energyWeapons","reactorEfficiency","damageControl","cryptanalysis","governorAdmin","animalHusbandry","marketNetworks","occupationAdmin","workshopFabrication","armourPlating","advancedArmour","deepSurvey","sortieTurnaround","precisionCAS","tiltrotorRefit","airframeArmour","torpedoDefence","boardingPods","shieldRecharge"];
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
    ["Équipage et colonie", null],
    ["+100 population du méga-vaisseau", () => { const h = hub(); if (!need(h, "Pas en partie")) return; h.pop = (h.pop || 0) + 100; say("Population : " + h.pop); }],
    ["Moral au maximum (équipage)", () => { const h = hub(); if (!need(h, "Pas en partie")) return; h.morale = 100; const m = G().campaign.crewMorale; if (m) { m.unpaid = false; m.unrest = 0; m.loss = 0; } for (const u of G().squad || []) if (typeof u.morale === "number") u.morale = 100; say("Moral à 100"); }],
    ["Recherche", null],
    ["Débloquer toute la recherche", () => { const h = hub(); if (!need(h && h.tech, "Pas en partie")) return; let n = 0; for (const id of TECHS) if (!h.tech.done.includes(id)) { h.tech.done.push(id); n++; } h.tech.current = null; h.tech.queue = []; h.tech.progress = 0; say(n + " technologie(s) débloquée(s)"); }],
    ["Diplomatie", null],
    ["Réputation maximale avec tous", () => { const f = factions(); if (!need(f.length, "Pas en partie")) return; for (const x of f) { x.rep = 100; x.stance = "friendly"; x.war = false; } say("Réputation 100 avec " + f.length + " factions"); }],
    ["Pacte avec tous (fin des guerres)", () => { const f = factions(); if (!need(f.length, "Pas en partie")) return; for (const x of f) { x.war = false; x.pact = true; if (x.stance === "war" || x.stance === "hostile") x.stance = "neutral"; if (x.rep < 0) x.rep = 0; } say("Pactes signés avec " + f.length + " factions"); }],
    ["Base", null],
    ["Construction instantanée", "build"],
    ["Terminer les constructions en cours", () => { const n = finishAll(); say(n + " bâtiment(s) terminé(s)"); }],
    ["Réparer tous les bâtiments", () => { const f = G() && G().fob; if (!need(f, "Pas de base au sol")) return; let n = 0; for (const s of f.structures || []) { if (s.built && !s.wrecked && s.hp < s.maxHp) { s.hp = s.maxHp; n++; } } say(n + " bâtiment(s) réparé(s)"); }],
    ["Soldats", null],
    ["Soigner l'escouade (sans réanimer)", () => { const n = healAll(); say(n + " soldat(s) soignés"); }],
    ["Mode dieu (escouade invincible)", "god"],
    ["+1 niveau à toutes les compétences (max 5)", () => { const sq = G() && G().squad; if (!need(sq && sq.length, "Pas d'escouade")) return; let n = 0; for (const u of sq) { if (!u.skills) continue; for (const k of Object.keys(u.skills)) u.skills[k] = Math.min(5, (u.skills[k] || 0) + 1); u.xp = (u.xp || 0) + 100; n++; } say(n + " soldat(s) améliorés"); }],
    ["Soigner les blessures de tous", () => { const sq = G() && G().squad; if (!need(sq && sq.length, "Pas d'escouade")) return; let n = 0; for (const u of sq) { if (u.dead || u._dead) continue; if (Array.isArray(u.wounds) && u.wounds.length) { u.wounds.length = 0; n++; } u.limp = 0; u.legHurt = 0; u.armHurt = 0; } say(n + " soldat(s) soigné(s)"); }],
    ["Ressusciter les soldats tombés (en mission)", () => { let n = 0; for (const u of (G() && G().squad) || []) { if (u.dead || u._dead || u.downed || u._downed) { u.dead = u._dead = u.downed = u._downed = false; if (u.maxHp) u.hp = u.maxHp; n++; } } say(n + " soldat(s) relevé(s)"); }],
    ["Combat", null],
    ["Tuer tous les ennemis (en mission)", () => { const g = G(); if (!need(g && g.enemies && g.enemies.length, "Aucun ennemi")) return; let n = 0; for (const e of g.enemies.slice()) { if (e.alive === false || e.dead) continue; try { e.damage(1e6, null, g); n++; } catch (err) { try { e.hp = 0; e.alive = false; n++; } catch (_) {} } } say(n + " ennemi(s) éliminé(s)"); }],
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
