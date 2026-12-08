// Traduction française — met le jeu en français dès que le mod est activé,
// au menu principal comme en partie. Pour revenir à l'anglais, désactiver le mod.
// Retraduit aussi les anciens messages du Fil, enregistrés en anglais avant le mod.
const BASE = new URL(".", import.meta.url).href;

export default function setup() {
  forceFrench();
  setTimeout(() => { startRetro().catch((e) => console.warn("[francais] retro", e)); }, 3000);
  setTimeout(() => { startVehicules().catch((e) => console.warn("[francais] vehicules", e)); }, 1500);
  setTimeout(() => { startDur().catch((e) => console.warn("[francais] dur", e)); }, 1500);
}

// ---------- 4. Textes écrits en dur dans le jeu (panneaux, infobulles, Fil) ----------
async function startDur() {
  const d = await fetch(BASE + "dur.json", { cache: "no-cache" }).then((r) => r.json());
  const exact = d.exact || {};
  const subs = d.sub || [];
  const res = (d.re || []).map(([p, f, r]) => [new RegExp(p, f), r]);
  const tr = (s) => {
    if (!s || !/[A-Za-z]{2}/.test(s)) return s;
    const t = s.trim();
    if (exact[t]) return s.replace(t, exact[t]);
    let o = s;
    for (const [en, fr] of subs) if (o.includes(en)) o = o.split(en).join(fr);
    for (const [re, fr] of res) { re.lastIndex = 0; if (re.test(o)) { re.lastIndex = 0; o = o.replace(re, fr); } }
    return o;
  };
  const trHtml = (h) => h.replace(/>([^<]+)</g, (m, x) => ">" + tr(x) + "<").replace(/^([^<]+)/, (m, x) => tr(x));
  const ATTRS = ["data-tip", "data-tip-html", "title", "aria-label"];
  const skip = (el) => el && el.closest && el.closest("#triche-menu, script, style, textarea, input");
  const fixText = (n) => {
    if (skip(n.parentElement)) return;
    const v = n.nodeValue, o = tr(v);
    if (o !== v) n.nodeValue = o;
  };
  const fixAttrs = (el) => {
    if (skip(el)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v || !/[A-Za-z]{2}/.test(v)) continue;
      const o = a === "data-tip-html" ? trHtml(v) : tr(v);
      if (o !== v) el.setAttribute(a, o);
    }
  };
  const scan = (root) => {
    if (root.nodeType === 3) return fixText(root);
    if (root.nodeType !== 1) return;
    fixAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) fixText(n); else fixAttrs(n); }
  };
  scan(document.body);
  let queue = new Set(), pending = false;
  new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === "characterData") queue.add(r.target);
      else if (r.type === "attributes") queue.add(r.target);
      else r.addedNodes.forEach((n) => queue.add(n));
    }
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const q = queue; queue = new Set();
      q.forEach((n) => { if (n.nodeType === 1 && q.size > 400) fixAttrs(n); else scan(n); });
    });
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

// ---------- 3. Noms et descriptions des véhicules (écrits en dur dans le jeu) ----------
async function startVehicules() {
  const d = await fetch(BASE + "vehicules.json", { cache: "no-cache" }).then((r) => r.json());
  const up = (s) => s.toUpperCase();
  const rules = [];
  for (const [en, fr] of d.noms) {
    rules.push([new RegExp("\\b" + esc(en) + "\\b", "g"), fr]);
    rules.push([new RegExp("\\b" + esc(up(en)) + "\\b", "g"), up(fr)]);
  }
  for (const [en, fr] of d.generiques) {
    const tail = "(?=\\s[A-Z]{1,3}-\\d+\\b)";
    rules.push([new RegExp("\\b" + esc(en) + tail, "g"), fr]);
    rules.push([new RegExp("\\b" + esc(up(en)) + tail, "g"), up(fr)]);
    rules.push([new RegExp("^(\\s*)" + esc(en) + "(\\s*)$"), "$1" + fr + "$2"]);
    rules.push([new RegExp("^(\\s*)" + esc(up(en)) + "(\\s*)$"), "$1" + up(fr) + "$2"]);
  }
  for (const [en, fr] of d.infos) {
    rules.push([new RegExp(esc(en), "g"), fr]);
    rules.push([new RegExp(esc(en[0].toUpperCase() + en.slice(1)), "g"), fr[0].toUpperCase() + fr.slice(1)]);
  }
  const quick = /Tank|TANK|Walker|WALKER|Bike|BIKE|Truck|TRUCK|Dozer|DOZER|Ambulance|AMBULANCE|Hover|HOVER|Crawler|CRAWLER|Howitzer|HOWITZER|Half-track|HALF-TRACK|tracked|biped|scout|quad|armoured|4x4|8x8|6x6/;
  const fix = (node) => {
    const v = node.nodeValue;
    if (!v || !quick.test(v)) return;
    let o = v;
    for (const [re, fr] of rules) o = o.replace(re, fr);
    if (o !== v) node.nodeValue = o;
  };
  const scan = (root) => {
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) fix(n);
  };
  scan(document.body);
  let queue = new Set(), pending = false;
  new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === "characterData") queue.add(r.target);
      else r.addedNodes.forEach((n) => queue.add(n));
    }
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; const q = queue; queue = new Set(); q.forEach(scan); });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}

// ---------- 1. Langue forcée en français ----------
function forceFrench() {
  const settings = () => {
    const s = window.__sys && window.__sys.settings;
    return s && typeof s.set === "function" ? s : null;
  };
  let forced = false;
  const start = setInterval(() => {
    const s = settings();
    if (!s) return;
    s.set("gameplay", "language", "fr");
    forced = true;
    clearInterval(start);
  }, 200);
  setTimeout(() => clearInterval(start), 60000);
  setInterval(() => {
    const s = settings();
    if (!s || !forced) return;
    if (s.get("gameplay", "language") !== "fr") s.set("gameplay", "language", "fr");
  }, 2000);
}

// ---------- 2. Retraduction des anciens messages ----------
const PH = /\{([\w]+)(?:\|[\w]+)?\}/g;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PREFIX = /^(n|raid|subwar|hz|enc|tl|army|inbox|p\.director)\./;

async function loadEnglish() {
  const srcs = [...new Set(performance.getEntriesByType("resource").map((e) => e.name)
    .filter((n) => /\.js(\?|$)/.test(n) && n.startsWith(location.origin)))];
  const EN = {};
  const re = /"((?:[a-z][a-zA-Z0-9_-]*)(?:\.[a-zA-Z0-9_-]+)+)":"((?:[^"\\]|\\.)*)"/g;
  for (const src of srcs) {
    let txt;
    try { txt = await (await fetch(src)).text(); } catch (e) { continue; }
    let m;
    while ((m = re.exec(txt))) {
      if (!PREFIX.test(m[1]) || m[1] in EN) continue;
      try { EN[m[1]] = JSON.parse('"' + m[2] + '"'); } catch (e) { /* ignore */ }
    }
  }
  return EN;
}

function compile(en, fr) {
  const names = [];
  const lits = en.replace(/\.$/, "").split(/\{[\w|]+\}/);
  let m; PH.lastIndex = 0;
  while ((m = PH.exec(en))) names.push(m[1]);
  const litLen = lits.join("").replace(/[\s·:,—-]/g, "").length;
  if (litLen < 5) return null;
  const body = lits.map(esc).join("(.+?)");
  return { re: new RegExp("^" + body + "\\.?$", "is"), names, fr, first: lits[0].trim().slice(0, 3).toLowerCase() };
}

async function startRetro() {
  const [fr, extra, EN] = await Promise.all([
    fetch(BASE + "fr.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch(BASE + "retro.json", { cache: "no-cache" }).then((r) => r.json()).catch(() => []),
    loadEnglish(),
  ]);
  const pairs = [];
  for (const k in fr) if (EN[k] && EN[k] !== fr[k] && /\{|\s/.test(EN[k])) pairs.push([EN[k], fr[k]]);
  for (const p of extra) pairs.push(p);
  const buckets = new Map();
  const generic = [];
  for (const [en, f] of pairs) {
    const c = compile(en, f);
    if (!c) continue;
    if (c.first.length < 3) generic.push(c);
    else { if (!buckets.has(c.first)) buckets.set(c.first, []); buckets.get(c.first).push(c); }
  }
  const translate = (s) => {
    const t = s.trim();
    if (t.length < 6) return null;
    const list = (buckets.get(t.slice(0, 3).toLowerCase()) || []).concat(generic);
    for (const c of list) {
      const m = c.re.exec(t);
      if (!m) continue;
      const vals = {};
      c.names.forEach((n, i) => { if (!(n in vals)) vals[n] = m[i + 1]; });
      let out = c.fr.replace(PH, (_, n) => (n in vals ? vals[n] : ""));
      const upper = /[A-Z]/.test(t) && t === t.toUpperCase();
      if (upper) out = out.toUpperCase();
      if (/\.$/.test(t) && !/[.!?]$/.test(out)) out += ".";
      return s.replace(t, out);
    }
    return null;
  };
  // Libellés fixes du Fil, construits par le jeu avant le passage en français.
  const LABELS = {
    "Mark all read": "Tout marquer comme lu", "Clear": "Effacer", "All": "Tout", "Alerts": "Alertes",
    "Needs you": "À traiter", "Filter": "Filtrer", "Snooze": "Reporter", "Go to": "Aller à", "Feed": "Fil",
    "Dismiss": "Ignorer", "Bring back": "Faire revenir", "Log": "Journal", "Everything": "Tout",
    "Critical": "Critique", "Important": "Important", "Routine": "Routine", "Snoozed": "Reportés",
    "Nothing here": "Rien ici", "All clear": "Rien à signaler", "Show": "Afficher", "unread": "non lus",
  };
  const CATS = { Crisis: "Crise", War: "Guerre", Economy: "Économie", "Colony and life": "Colonie et vie", Combat: "Combat", Ship: "Vaisseau" };
  const translateLabel = (s) => {
    const t = s.trim();
    if (LABELS[t]) return s.replace(t, LABELS[t]);
    const m = /^(Crisis|War|Economy|Colony and life|Combat|Ship)( · .*)$/.exec(t);
    if (m) return s.replace(t, CATS[m[1]] + m[2]);
    return null;
  };
  const done = new WeakMap();
  const fixNode = (node) => {
    if (node.nodeType !== 3) return;
    const v = node.nodeValue;
    if (!v || done.get(node) === v) return;
    const inFeed = node.parentElement && node.parentElement.closest("#ui-inbox");
    const out = (inFeed && translateLabel(v)) || translate(v);
    if (out && out !== v) node.nodeValue = out;
    done.set(node, node.nodeValue);
  };
  const SEL = "#ui-inbox, .ui-log, [class*='toast'], [class*='alert'], [class*='notice']";
  const scan = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) fixNode(n);
  };
  const scanAll = () => document.querySelectorAll(SEL).forEach(scan);
  scanAll();
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; scanAll(); });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}
