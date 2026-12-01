/* Visite 3D — Médiathèque Elsa Triolet et Louis Aragon (démo non officielle)
   Étages empilés en vue isométrique · Three.js r128 · aucune autre dépendance. */
(function () {
  "use strict";
  const D = window.MEDIA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Hasard reproductible ---------- */
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- Données ---------- */
  const ET = Object.fromEntries(D.etages.map((e) => [e.id, e]));
  const RY = Object.fromEntries(D.rayons.map((r) => [r.id, r]));
  // Dos de livres : tons pastel de l'illustration de référence + quelques tons profonds
  const PASTEL = ["#F2A7A2", "#F6D58E", "#9FD3C7", "#A9C6EA", "#C8B6E2", "#F3B987", "#B8DA9F", "#E9A3C0", "#90B9DE", "#F4E49A", "#D9A9A3", "#9CC5C4", "#E8C3A0", "#B4A5D6", "#7FB4A3"];
  const DEEP = ["#2F4858", "#8C3B3B", "#33658A", "#3D5A40", "#7A4069", "#1F2041", "#B5651D", "#A63A50", "#0D3B66", "#55505C"];
  const NOMS = ["Nadia B.", "Karim S.", "Léa M.", "Thomas R.", "Fatou D.", "Hugo L.", "Inès K.", "Paul V.", "Amel H.", "Julien T.", "Sofia G.", "Bastien P."];
  const AVIS = ["Je l'ai lu d'une traite.", "Un livre qui reste longtemps en tête.", "Conseillé par une bibliothécaire, je ne regrette pas.", "Un classique qu'il fallait que je lise enfin.", "Parfait pour découvrir l'auteur.", "J'ai mis un peu de temps à entrer dedans, puis impossible de le lâcher.", "À offrir autour de soi.", "Relu avec plaisir, toujours aussi fort.", "Beaucoup d'émotion, et une belle écriture.", "Idéal pour les longues soirées d'hiver."];
  const today = new Date();
  const fmtDate = (d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

  function mkBook(o) {
    const { titre, auteur, annee, rayon } = o;
    const R = rng(hash(titre));
    const last = (norm(String(auteur).replace(/\(.*\)/, "").split(" et ")[0].trim().split(" ").pop()).replace(/[^a-z]/g, "").toUpperCase() + "XXX").slice(0, 3);
    const roll = R(), ex = 1 + Math.floor(R() * 3);
    const dispo = roll < 0.6 ? { etat: "ok", ex } : roll < 0.85 ? { etat: "warn", retour: new Date(+today + (3 + Math.floor(R() * 18)) * 864e5) } : { etat: "ko", resa: 1 + Math.floor(R() * 4) };
    const note = Math.round((3.4 + R() * 1.5) * 10) / 10;
    const nb = 3 + Math.floor(R() * 45);
    const avis = [0, 1].map(() => ({ nom: NOMS[Math.floor(R() * NOMS.length)], txt: AVIS[Math.floor(R() * AVIS.length)], n: Math.min(5, Math.max(3, Math.round(note + (R() - .5) * 1.4))) }));
    const h = hash(titre + "c");
    return Object.assign({ id: slug(titre), titre, auteur, annee, rayon, resume: o.resume, cdc: !!o.cdc, etage: RY[rayon].etage, cote: `${RY[rayon].code} ${last}`, cover: o.cover || 0,
      color: h % 3 === 0 ? DEEP[h % DEEP.length] : PASTEL[h % PASTEL.length], dispo, note: Math.min(4.9, note), nb, avis, loc: null },
      o.dyn ? { dyn: true, ol: o.ol, olEd: o.olEd, pages: o.pages, subjects: o.subjects || [] } : {});
  }
  const BOOKS = D.livres.map((l, i) => mkBook({ titre: l[0], auteur: l[1], annee: l[2], rayon: l[3], resume: l[4], cdc: l[5], cover: (D.couvertures || [])[i] || 0 }));
  const BYID = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
  const COEUR = BOOKS.filter((b) => b.cdc && b.rayon !== "coeur");
  const rayonBooks = (rid) => (rid === "coeur" ? COEUR : BOOKS.filter((b) => b.rayon === rid)).slice().sort((a, b) => a.cote.localeCompare(b.cote, "fr"));

  /* ---------- Plan des étages (calcul pur) ---------- */
  const STACK = ["-1", "0", "5", "6", "7", "8"];          // du bas vers le haut
  const LEVEL = 4.6, WALL_H = 2.7, RW = 16, RD = 10;       // écart entre étages, hauteur des murs, pièce 16 × 10
  const UNIT_W = 1.2, DEPTH = 0.4;
  const KIDS = (fid) => fid === "5";
  const unitH = (fid) => (KIDS(fid) ? 1.35 : 2.0);
  const nShelves = (fid) => (KIDS(fid) ? 3 : 5);
  const levelY = (fid) => STACK.indexOf(fid) * LEVEL;
  const LAYOUT = {};
  function layout(fid) {
    if (LAYOUT[fid]) return LAYOUT[fid];
    const rs = D.rayons.filter((r) => r.etage === fid);
    const rowA = rs.length <= 3 ? rs : rs.slice(0, Math.ceil(rs.length / 2));
    const rowB = rs.length <= 3 ? [] : rs.slice(Math.ceil(rs.length / 2));
    const out = [];
    [[rowA, -3.5, "le long du mur du fond"], [rowB, -0.6, "dans l'allée centrale"]].forEach(([row, z, side]) => row.forEach((r, k) => {
      out.push({ r, x: (k - (row.length - 1) / 2) * 3.6 + 0.4, z, side, units: 2 });
    }));
    out.forEach((L) => {
      const R = rng(hash(L.r.id)), ns = nShelves(fid), shelves = [];
      for (let u = 0; u < L.units; u++) for (let s = 0; s < ns; s++) {
        const list = []; let w = 0;
        while (true) { const t = 0.024 + R() * 0.028; if (w + t > UNIT_W - 0.1) break; const p = R(); list.push({ t, h: (KIDS(fid) ? 0.2 : 0.23) + R() * 0.1, c: p < .22 ? DEEP[Math.floor(R() * DEEP.length)] : PASTEL[Math.floor(R() * PASTEL.length)] }); w += t + 0.003; }
        shelves.push({ u, s, list });
      }
      // Les livres du catalogue sont rangés sur la tranche, par cote, meuble par meuble, de haut en bas
      const slots = []; shelves.forEach((sh, si) => sh.list.forEach((_, pi) => slots.push([si, pi])));
      const bs = rayonBooks(L.r.id);
      bs.forEach((b, k) => {
        const [si, pi] = slots[Math.floor((k + 0.5) * slots.length / bs.length)];
        const sh = shelves[si];
        sh.list[pi] = { book: b, t: 0.05, h: KIDS(fid) ? 0.26 : 0.3 };
        const loc = { etage: fid, rayon: L.r.id, meuble: sh.u + 1, tablette: sh.s + 1, pos: pi + 1, side: L.side };
        if (L.r.id === "coeur") b.locCoeur = loc; else b.loc = loc;
      });
      // Plage de cotes de chaque tablette (« SF ASI → SF DIC ») : c'est ce qui permet de passer à des milliers de livres
      shelves.forEach((sh) => { const c = sh.list.filter((x) => x.book).map((x) => x.book.cote.split(" ")[1]); sh.range = c.length ? (c[0] === c[c.length - 1] ? c[0] : `${c[0]} → ${c[c.length - 1]}`) : ""; });
      L.shelves = shelves;
    });
    return (LAYOUT[fid] = out);
  }
  STACK.forEach(layout);

  /* ---------- Petits utilitaires d'interface ---------- */
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("is-on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("is-on"), 3200); };
  const coverHTML = (b, big) => `<div class="cover" style="--c:${b.color}"><div class="gen" aria-hidden="true"><span>${esc(b.titre)}</span><small>${esc(b.auteur)}</small></div>${b.cover ? `<img src="https://covers.openlibrary.org/b/id/${b.cover}-${big ? "L" : "M"}.jpg" alt="" loading="lazy" onerror="this.remove()" onload="if(this.naturalWidth<10)this.remove()">` : ""}</div>`;
  const dispoTxt = (b) => b.dispo.etat === "ok" ? `Disponible · ${b.dispo.ex} exemplaire${b.dispo.ex > 1 ? "s" : ""} en rayon` : b.dispo.etat === "warn" ? `Emprunté · retour prévu le ${fmtDate(b.dispo.retour)}` : `Réservé · ${b.dispo.resa} personne${b.dispo.resa > 1 ? "s" : ""} en attente`;
  const dispoColor = (b) => ({ ok: "#3E8E63", warn: "#C08A2E", ko: "#C9544F" }[b.dispo.etat]);
  const floorLabel = (fid) => (fid === "0" ? "Rez-de-chaussée" : fid === "-1" ? "Niveau −1" : `Étage ${fid}`);
  const floorOf = (rid) => RY[rid].etage;
  const L_of = (rid) => layout(floorOf(rid)).find((l) => l.r.id === rid);
  // Ma liste de lecture (gardée dans le navigateur)
  const favs = new Set((() => { try { return JSON.parse(localStorage.getItem("favs") || "[]"); } catch (e) { return []; } })());
  const saveFavs = () => { try { localStorage.setItem("favs", JSON.stringify([...favs])); } catch (e) {} const c = $("#fav-count"); c.textContent = favs.size; c.hidden = !favs.size; };
  saveFavs();

  /* =====================================================================
     3D : étages empilés en vue isométrique
     ===================================================================== */
  const hasGL = (() => { try { const c = document.createElement("canvas"); return !!(window.THREE && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } })();
  let renderer, scene, camera, raycaster, pointer, marker;
  const FL = {};                   // objets 3D par étage
  const view = { mode: "building", floor: null, rayon: null };
  const cam = { target: null, az: Math.PI / 4, el: 0.6, zoomH: 30 };
  let fly = null, hoverObj = null, selected = null;

  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; return t;
  }
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  function spineTex(b) {
    const dark = lum(b.color) < 0.6;
    return canvasTex(64, 384, (g, w, h) => {
      g.fillStyle = b.color; g.fillRect(0, 0, w, h);
      g.fillStyle = dark ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.12)"; g.fillRect(0, 16, w, 3); g.fillRect(0, h - 88, w, 3);
      g.fillStyle = "#FBF9F4"; g.fillRect(7, h - 76, w - 14, 58);
      g.fillStyle = "#1F2128"; g.font = "700 18px Montserrat, Arial"; g.textAlign = "center";
      const [c1, c2] = b.cote.split(" "); g.fillText(c1, w / 2, h - 52); g.fillText(c2, w / 2, h - 29);
      g.save(); g.translate(w / 2 + 8, h - 100); g.rotate(-Math.PI / 2); g.fillStyle = dark ? "#fff" : "#1F2128"; g.font = "26px Marcellus, Georgia"; g.textAlign = "left";
      let t = b.titre; while (g.measureText(t).width > h - 124 && t.length > 4) t = t.slice(0, -2); if (t !== b.titre) t += "…";
      g.fillText(t, 0, 0); g.restore();
    });
  }
  // Couverture dessinée en attendant la vraie (Open Library)
  function coverTex(b) {
    const dark = lum(b.color) < 0.6;
    return canvasTex(160, 240, (g, w, h) => {
      g.fillStyle = b.color; g.fillRect(0, 0, w, h);
      g.fillStyle = dark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.08)"; g.fillRect(0, 0, 8, h);
      g.fillStyle = dark ? "#fff" : "#1F2128"; g.font = "22px Marcellus, Georgia";
      const words = b.titre.split(" "); let line = "", y = 40; const lines = [];
      words.forEach((wd) => { const t = line ? line + " " + wd : wd; if (g.measureText(t).width > w - 30) { lines.push(line); line = wd; } else line = t; }); lines.push(line);
      lines.slice(0, 5).forEach((l) => { g.fillText(l, 16, y); y += 26; });
      g.font = "500 12px Montserrat, Arial"; g.fillText(String(b.auteur).slice(0, 24), 16, h - 18);
    });
  }
  const covLoader = () => { const l = new THREE.TextureLoader(); l.setCrossOrigin("anonymous"); return l; };
  // Charge les vraies couvertures d'un étage (une seule fois)
  function loadCovers(fid) {
    const F = FL[fid]; if (!F || F.coversLoaded) return; F.coversLoaded = true;
    const L = covLoader();
    F.books.forEach((m) => {
      const b = m.userData.book; if (!b.cover) return;
      L.load(`https://covers.openlibrary.org/b/id/${b.cover}-M.jpg`, (tex) => {
        if (!tex.image || tex.image.width < 10) return;
        tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
        const mt = m.material[4]; if (mt.map) mt.map.dispose(); mt.map = tex; mt.needsUpdate = true;
      }, undefined, () => {});
    });
  }
  function woodTex(dark) {
    const t = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = dark ? "#3A3150" : "#E3AE80"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { g.fillStyle = dark ? (i % 2 ? "#3E3556" : "#362E4B") : (i % 2 ? "#E8B78B" : "#DDA678"); g.fillRect(0, i * 32, w, 30); g.fillStyle = dark ? "#2E2840" : "#CF9868"; g.fillRect(((i * 137) % 400) + 40, i * 32, 2, 30); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t;
  }

  function init3D() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    $("#three").appendChild(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
    cam.target = new THREE.Vector3(0, 10, 0);
    raycaster = new THREE.Raycaster(); pointer = new THREE.Vector2(); tmpV = new THREE.Vector3();
    // Lumière douce d'illustration isométrique : faces bien différenciées, pas d'ombres dures
    scene.add(new THREE.AmbientLight(0xFFF6EA, 0.62));
    const key = new THREE.DirectionalLight(0xFFFFFF, 0.55); key.position.set(4, 10, 7); scene.add(key);
    const fill = new THREE.DirectionalLight(0xFFE2C8, 0.18); fill.position.set(-8, 4, -2); scene.add(fill);
    marker = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 24), new THREE.MeshBasicMaterial({ color: 0xE06A65 })); cone.rotation.x = Math.PI; marker.add(cone);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 32), new THREE.MeshBasicMaterial({ color: 0xE06A65 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.15; marker.add(ring);
    marker.visible = false; scene.add(marker);
    STACK.forEach(buildFloor);
    resize(); addEventListener("resize", resize);
    bindControls();
    renderer.setAnimationLoop(loop);
  }
  function resize() {
    if (!renderer) return;
    const el = $("#three"); renderer.setSize(el.clientWidth, el.clientHeight, false);
    applyCam();
  }
  function dispose(g) { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => { if (mm.map) mm.map.dispose(); mm.dispose(); }); }); }

  function buildFloor(fid) {
    if (FL[fid]) { scene.remove(FL[fid].group); dispose(FL[fid].group); }
    const E = ET[fid], dark = fid === "-1";
    const g = new THREE.Group(); g.position.y = levelY(fid);
    const F = FL[fid] = { fid, group: g, mats: [], hit: null, cases: [], books: [], baseY: levelY(fid), lift: 0, opacity: 1 };
    const mat = (c, o = {}) => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o)); F.mats.push(m); return m; };
    let cur = g;
    const box = (w, h, d, m, x, y, z, parent = cur) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "number" || typeof m === "string" ? mat(m) : m); b.position.set(x, y, z); parent.add(b); return b; };
    const cyl = (r, h, c, x, y, z, seg = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(c)); m.position.set(x, y, z); cur.add(m); return m; };
    const ball = (r, c, x, y, z, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(c)); m.position.set(x, y, z); m.scale.y = sy; cur.add(m); return m; };

    // Dalle (dessus en parquet, tranche plus sombre)
    const top = mat(0xffffff, { map: woodTex(dark) }), sideM = mat(dark ? 0x2A2338 : 0xC98E63);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.32, RD), [sideM, sideM, top, sideM, sideM, sideM]); slab.position.y = -0.16; g.add(slab);
    // Deux murs « en coupe », comme sur l'illustration
    const wallBack = dark ? 0x3B3355 : 0xF3E7E3, wallLeft = dark ? 0x342D4C : 0xEADCD7;
    box(RW + 0.25, WALL_H, 0.25, wallBack, 0.125, WALL_H / 2, -RD / 2 - 0.125);
    box(0.25, WALL_H, RD, wallLeft, -RW / 2 - 0.125, WALL_H / 2, 0);
    box(RW + 0.25, 0.12, 0.3, dark ? 0x4A4166 : 0xFFFFFF, 0.125, WALL_H + 0.06, -RD / 2 - 0.125);
    box(0.3, 0.12, RD, dark ? 0x4A4166 : 0xFFFFFF, -RW / 2 - 0.125, WALL_H + 0.06, 0);
    if (!dark) {
      // Fenêtres sur le mur du fond (façade à lames du bâtiment)
      [-5.6, -2.6, 0.4, 3.4, 6.4].forEach((x) => {
        box(2.2, 1.7, 0.06, 0xFFFFFF, x, 1.45, -RD / 2 + 0.01);
        box(1.96, 1.46, 0.07, mat(0xCFE2EE), x, 1.45, -RD / 2 + 0.02);
        for (let i = -2; i <= 2; i++) box(0.04, 1.46, 0.08, 0xFFFFFF, x + i * 0.4, 1.45, -RD / 2 + 0.03);
      });
      // Cadres sur le mur de gauche
      [[-1.5, 0xE9A3C0], [0.4, 0xA9C6EA], [2.2, 0xF6D58E]].forEach(([z, c]) => { box(0.05, 0.75, 0.6, 0xFFFFFF, -RW / 2 + 0.03, 1.7, z); box(0.06, 0.6, 0.45, c, -RW / 2 + 0.05, 1.7, z); });
    }
    // Panneau d'étage peint sur le mur de gauche
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(640, 160, (c, w, h) => { c.fillStyle = E.couleur; c.font = "110px Marcellus, Georgia"; c.textBaseline = "middle"; c.fillText(E.num, 6, h / 2 + 6); c.fillStyle = dark ? "#EDE6FF" : "#1F2128"; c.font = "54px Marcellus, Georgia"; c.fillText(E.nom, 190, h / 2 + 4); }) }));
    F.mats.push(sign.material); sign.rotation.y = Math.PI / 2; sign.position.set(-RW / 2 + 0.02, 2.3, -3.2); g.add(sign);

    const dg = new THREE.Group(); g.add(dg); F.decor = dg; cur = dg;
    decor(fid, { box, cyl, ball, mat, g, dark });
    cur = g;

    // Rayons : meubles bibliothèques en bois clair, livres colorés
    const H = unitH(fid), ns = nShelves(fid), gap = (H - 0.1) / ns;
    const caseM = mat(KIDS(fid) ? 0xF6D58E : 0xF1DCB8), caseSide = mat(KIDS(fid) ? 0xEFC56E : 0xE7CDA2), backM = mat(KIDS(fid) ? 0xFFF3D6 : 0xF7EAD2);
    const fillM = mat(0xffffff), fillGeo = new THREE.BoxGeometry(1, 1, 1);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), one = new THREE.Vector3();
    layout(fid).forEach((L) => {
      const cg = new THREE.Group(); cg.position.set(L.x, 0, L.z); g.add(cg);
      const W = L.units * UNIT_W;
      box(W + 0.08, H, 0.04, backM, 0, H / 2, -DEPTH / 2 + 0.02, cg);
      for (let u = 0; u <= L.units; u++) box(0.05, H, DEPTH, caseSide, -W / 2 + u * UNIT_W, H / 2, 0, cg);
      for (let s = 0; s <= ns; s++) box(W, 0.035, DEPTH, caseM, 0, 0.05 + s * gap, 0, cg);
      box(W + 0.12, 0.06, DEPTH + 0.06, caseM, 0, H + 0.03, 0, cg);
      // plinthe colorée du rayon
      box(W, 0.05, 0.02, mat(L.r.couleur), 0, 0.03, DEPTH / 2 + 0.005, cg);
      const nf = L.shelves.reduce((m, s) => m + s.list.filter((x) => !x.book).length, 0);
      const fillers = new THREE.InstancedMesh(fillGeo, fillM, Math.max(1, nf)); let fi = 0;
      L.shelves.forEach((sh) => {
        const baseY = 0.05 + (ns - 1 - sh.s) * gap + 0.018;
        let x = -W / 2 + sh.u * UNIT_W + 0.05;
        if (sh.range) {
          const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.06), mat(0xffffff, { map: canvasTex(340, 60, (c, w, hh) => { c.fillStyle = "#FBF9F4"; c.fillRect(0, 0, w, hh); c.fillStyle = L.r.couleur; c.fillRect(0, 0, 10, hh); c.fillStyle = "#1F2128"; c.font = "600 30px Montserrat, Arial"; c.textBaseline = "middle"; c.fillText(`${L.r.code} ${sh.range}`, 20, hh / 2 + 2); }) }));
          tag.position.set(x + 0.17, baseY - 0.035, DEPTH / 2 + 0.006); cg.add(tag);
        }
        sh.list.forEach((it) => {
          const t = it.t, h = it.h, d = 0.26;
          if (it.book) {
            const c = it.book.color, side = mat(c);
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), [side, side, mat(0xF4EFE6), side, mat(0xffffff, { map: spineTex(it.book) }), side]);
            mesh.position.set(x + t / 2, baseY + h / 2, DEPTH / 2 - d / 2 - 0.012);
            mesh.userData = { book: it.book, baseZ: mesh.position.z, pull: 0, rayon: L.r.id, fid };
            cg.add(mesh); F.books.push(mesh);
          } else {
            m4.compose(one.set(x + t / 2, baseY + h / 2, DEPTH / 2 - d / 2 - 0.03), q, new THREE.Vector3(t, h, d));
            fillers.setMatrixAt(fi, m4); fillers.setColorAt(fi, col.set(it.c)); fi++;
          }
          x += t + 0.003;
        });
      });
      fillers.count = fi; cg.add(fillers);
      // Zone cliquable du meuble
      const hit = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, H + 0.4, DEPTH + 0.6), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(0, H / 2, 0.15); hit.userData = { rayon: L.r.id, fid }; cg.add(hit); F.cases.push(hit);
      L.group = cg;
    });
    // Zone cliquable de l'étage entier
    const fh = new THREE.Mesh(new THREE.BoxGeometry(RW, WALL_H + 0.4, RD), new THREE.MeshBasicMaterial({ visible: false })); fh.position.y = WALL_H / 2 - 0.2; fh.userData = { floor: fid }; g.add(fh); F.hit = fh;
    scene.add(g);
    if (F.opacity !== 1) setOpacity(fid, F.opacity, true);
  }

  // Mobilier : tables, chaises, canapés, plantes (d'après l'illustration)
  function decor(fid, { box, cyl, ball, mat }) {
    const white = 0xFBF8F3, wood = 0xEBCB9E, woodD = 0xD8B07E;
    const table = (x, z, w = 2.2, dd = 1.1, chairs = true) => {
      box(w, 0.07, dd, wood, x, 0.76, z);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.06, 0.74, 0.06, woodD, x + a * (w / 2 - 0.1), 0.37, z + b * (dd / 2 - 0.1)));
      if (chairs) [[-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]].forEach(([a, b]) => { box(0.46, 0.06, 0.44, white, x + a, 0.46, z + b * (dd / 2 + 0.32)); box(0.46, 0.52, 0.06, white, x + a, 0.74, z + b * (dd / 2 + 0.52)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([c, e]) => box(0.04, 0.44, 0.04, 0xD9D3C8, x + a + c * 0.19, 0.22, z + b * (dd / 2 + 0.32) + e * 0.18)); });
    };
    const sofa = (x, z, c = white, w = 2.2) => { box(w, 0.36, 0.86, c, x, 0.3, z); box(w, 0.5, 0.2, c, x, 0.62, z - 0.34); box(0.2, 0.46, 0.86, c, x - w / 2 + 0.1, 0.44, z); box(0.2, 0.46, 0.86, c, x + w / 2 - 0.1, 0.44, z); };
    const coffee = (x, z) => { box(1.1, 0.06, 0.62, white, x, 0.4, z); box(0.9, 0.36, 0.5, 0xEFE9DF, x, 0.2, z); };
    const plant = (x, z, s = 1) => { cyl(0.18 * s, 0.36 * s, 0xFBF8F3, x, 0.18 * s, z); ball(0.32 * s, 0x7FB48A, x, 0.62 * s, z); ball(0.22 * s, 0x95C79C, x + 0.12 * s, 0.82 * s, z + 0.06); };
    const desk = (x, z, front = 0xFFFFFF) => { box(2.2, 0.9, 0.7, front, x, 0.45, z); box(2.3, 0.05, 0.8, wood, x, 0.92, z); box(0.62, 0.4, 0.04, 0x2A2B30, x - 0.4, 1.2, z - 0.15); box(0.08, 0.18, 0.08, 0x2A2B30, x - 0.4, 1.0, z - 0.15); box(0.5, 0.06, 0.5, white, x + 0.2, 0.5, z - 0.75); box(0.5, 0.6, 0.06, white, x + 0.2, 0.8, z - 1.0); };
    const rug = (x, z, r, c) => cyl(r, 0.02, c, x, 0.01, z, 40);
    const puff = (x, z, c) => ball(0.38, c, x, 0.24, z, 0.62);

    if (fid === "8") { table(-4.6, 2.9); table(-1.2, 2.9); sofa(3.4, 3.3); coffee(3.4, 2.4); plant(6.6, 3.8); plant(-7.2, -4.2, 1.2); }
    if (fid === "7") { [-5, -2.2, 0.6].forEach((x) => desk(x, 3.4)); table(4.4, 2.9, 2.6, 1.2); plant(7.1, 4.1); plant(-7.2, 3.6, 1.1); }
    if (fid === "6") {
      box(2.6, 1.5, 0.08, 0x2A2B30, 4.6, 1.5, -RD / 2 + 0.12); box(2.4, 1.32, 0.09, mat(0x6C8FD8), 4.6, 1.5, -RD / 2 + 0.16);
      sofa(4.6, 3.3, 0xE9A3C0); puff(3.2, 2.2, 0xF6D58E); puff(6, 2.2, 0x9FD3C7);
      box(1.5, 0.9, 0.6, 0x1F2128, -5, 0.45, 3.4); box(1.5, 0.04, 0.6, 0xFBF8F3, -5, 0.92, 3.4); plant(-7.2, 3.8);
    }
    if (fid === "5") { rug(-2.5, 2.6, 2.1, 0xF2A7A2); rug(3.5, 2.8, 1.7, 0x9FD3C7); [[-3.3, 2], [-1.6, 3.2], [-2.6, 3.8]].forEach(([x, z], i) => puff(x, z, [0xF6D58E, 0xA9C6EA, 0xB8DA9F][i])); table(3.5, 2.8, 1.5, 0.9, false); [[2.9, 2], [4.1, 2], [2.9, 3.6], [4.1, 3.6]].forEach(([x, z]) => cyl(0.2, 0.34, 0xF3B987, x, 0.17, z)); plant(7, 4); }
    if (fid === "0") {
      desk(4.6, 3.4, 0xDA3838); box(2.4, 0.12, 0.04, mat(0xDA3838), 4.6, 1.9, 2.95);
      [0.8, 1.7].forEach((x) => { box(0.6, 1.4, 0.5, 0x2A2B30, x, 0.7, 4.3); box(0.42, 0.3, 0.02, mat(0x8ED3F0), x, 1.1, 4.04); });
      sofa(-4.4, 3.4); coffee(-4.4, 2.5); plant(-7.2, 4); plant(7.2, 1.2, 1.2);
      [-3.4, -0.6, 2.2].forEach((x, i) => { box(1.4, 1.6, 0.06, 0xFFFFFF, x, 0.95, 0.9); box(1.2, 1.1, 0.07, mat([0xF2A7A2, 0xA9C6EA, 0xF6D58E][i]), x, 1.05, 0.93); });
    }
    if (fid === "-1") {
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.1), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#4B2C8C"); gr.addColorStop(.55, "#E06A65"); gr.addColorStop(1, "#3FB7D6"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.92)"; c.textAlign = "center"; c.font = "64px Marcellus, Georgia"; c.fillText("Salle Georgia-O'Keeffe", w / 2, h / 2 + 4); c.font = "500 26px Montserrat, Arial"; c.fillText("Expériences numériques immersives", w / 2, h / 2 + 52); }) }));
      FL["-1"].mats.push(scr.material); scr.position.set(1, 1.35, -RD / 2 + 0.02); FL["-1"].group.add(scr);
      for (let i = 0; i < 18; i++) box(0.06, 0.5, 0.5, i % 4 ? 0x524870 : 0xE06A65, -RW / 2 + 0.06, 0.3 + Math.floor(i / 6) * 0.55, -1.4 + (i % 6) * 0.55);
      rug(1, 1.8, 2.6, 0x4A4166); [[-0.4, 1.2], [1, 2.6], [2.4, 1.2]].forEach(([x, z], i) => puff(x, z, [0xE06A65, 0x3FB7D6, 0xC8B6E2][i]));
    }
  }

  /* ---------- Caméra orthographique (vue isométrique) ---------- */
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function camDir(az, el) { return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); }
  function applyCam() {
    if (!camera) return;
    const el = $("#three"), asp = el.clientWidth / Math.max(1, el.clientHeight);
    const h = cam.zoomH / 2;
    camera.left = -h * asp; camera.right = h * asp; camera.top = h; camera.bottom = -h; camera.updateProjectionMatrix();
    camera.position.copy(cam.target).add(camDir(cam.az, cam.el).multiplyScalar(120));
    camera.lookAt(cam.target);
  }
  // Cadre une boîte à l'écran (en tenant compte d'une fiche ouverte qui masque la droite)
  function frame(min, max, az, el, pad = 1.12) {
    const dir = camDir(az, el), up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(up, dir).normalize(), camUp = new THREE.Vector3().crossVectors(dir, right).normalize();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) { const p = new THREE.Vector3(x, y, z); const a = p.dot(right), b = p.dot(camUp); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    const cv = $("#three"), W = cv.clientWidth, Hh = Math.max(1, cv.clientHeight);
    const cover = coveredPx(), coverB = coveredBottom();
    const visW = Math.max(160, W - cover), visH = Math.max(160, Hh - coverB);
    const zoomH = Math.max((y1 - y0) * pad * Hh / visH, ((x1 - x0) * pad) * Hh / visW);
    const center = new THREE.Vector3().addVectors(min, max).multiplyScalar(0.5);
    const worldW = zoomH * W / Hh;
    const shift = (cover / 2) / W * worldW, shiftY = (coverB / 2) / Hh * zoomH;
    // centre de la boîte projeté sur le plan caméra, puis décalé vers la droite pour qu'il apparaisse dans la zone visible
    const target = center.clone().add(right.clone().multiplyScalar(((x0 + x1) / 2 - center.dot(right)) + shift)).add(camUp.clone().multiplyScalar((y0 + y1) / 2 - center.dot(camUp) - shiftY));
    return { target, az, el, zoomH };
  }
  function coveredPx() {
    const b = $("#book"); if (!b || b.hidden || innerWidth <= 820) return 0;
    const s = $("#three").getBoundingClientRect(), r = b.getBoundingClientRect();
    return Math.max(0, s.right - r.left);
  }
  function coveredBottom() {
    if (innerWidth > 820) return 0;
    const s = $("#three").getBoundingClientRect(), p = $("#panel").getBoundingClientRect();
    return Math.max(0, s.bottom - p.top);
  }
  function flyTo(to, ms = 1000) {
    const from = { tx: cam.target.x, ty: cam.target.y, tz: cam.target.z, az: cam.az, el: cam.el, zoomH: cam.zoomH };
    let dAz = to.az - from.az; dAz = Math.atan2(Math.sin(dAz), Math.cos(dAz));
    const dest = { tx: to.target.x, ty: to.target.y, tz: to.target.z, az: from.az + dAz, el: to.el, zoomH: to.zoomH };
    if (still) ms = 1;
    return new Promise((res) => { if (fly) fly.res(); fly = { from, dest, t0: performance.now(), ms, res }; });
  }
  function stepFly(now) {
    if (!fly) return;
    const k = Math.min(1, (now - fly.t0) / fly.ms), e = ease(k), f = fly.from, d = fly.dest;
    cam.target.set(f.tx + (d.tx - f.tx) * e, f.ty + (d.ty - f.ty) * e, f.tz + (d.tz - f.tz) * e);
    cam.az = f.az + (d.az - f.az) * e; cam.el = f.el + (d.el - f.el) * e; cam.zoomH = f.zoomH + (d.zoomH - f.zoomH) * e;
    if (k === 1) { const r = fly.res; fly = null; r(); }
  }
  const ISO_AZ = Math.PI / 4, ISO_EL = 0.58;
  const viewBuilding = () => frame(new THREE.Vector3(-RW / 2, -0.4, -RD / 2), new THREE.Vector3(RW / 2, levelY("8") + WALL_H, RD / 2), ISO_AZ, ISO_EL, 1.04);
  const viewFloor = (fid) => frame(new THREE.Vector3(-RW / 2, levelY(fid) - 0.4, -RD / 2), new THREE.Vector3(RW / 2, levelY(fid) + WALL_H, RD / 2), ISO_AZ, ISO_EL, 1.06);
  function viewShelf(rid) {
    const fid = floorOf(rid), L = L_of(rid), y = levelY(fid), W = L.units * UNIT_W, H = unitH(fid);
    return frame(new THREE.Vector3(L.x - W / 2, y, L.z - DEPTH / 2), new THREE.Vector3(L.x + W / 2, y + H + 0.1, L.z + DEPTH / 2), 0.12, 0.16, 1.16);
  }

  /* ---------- Transparence des étages du dessus ---------- */
  function setOpacity(fid, o, now) {
    const F = FL[fid]; if (!F) return; F.opacity = o;
    F.targetO = o; if (now) F.curO = o;
  }
  function stepOpacity() {
    STACK.forEach((fid) => {
      const F = FL[fid]; if (!F) return;
      const t = F.targetO === undefined ? 1 : F.targetO;
      if (F.curO === undefined) F.curO = 1;
      F.curO += (t - F.curO) * 0.14; if (Math.abs(F.curO - t) < 0.003) F.curO = t;
      if (F.applied === F.curO) return;
      const o = F.curO;
      F.mats.forEach((m) => { const tr = o < 0.999 || !!m.map; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; m.depthWrite = o > 0.5; });
      F.group.visible = o > 0.02;
      F.applied = o;
    });
  }
  function isolate(fid, rid) {
    STACK.forEach((f) => { const F = FL[f]; if (!F) return; layout(f).forEach((L) => { if (L.group) L.group.visible = !rid || f !== fid || L.r.id === rid; }); if (F.decor) F.decor.visible = !rid || f !== fid; });
  }
  function fadeFor(mode, fid) {
    isolate(fid, mode === "shelf" ? view.rayon : null);
    STACK.forEach((f) => setOpacity(f, mode === "building" ? 1 : STACK.indexOf(f) > STACK.indexOf(fid) ? 0.0 : (f === fid ? 1 : 0.55)));
  }

  /* ---------- Contrôles ---------- */
  function bindControls() {
    // Vue isométrique fixe : pas de rotation ni de zoom libres, seulement survol et clic
    const el = renderer.domElement; let down = null;
    el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
    el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") hover(e); });
    el.addEventListener("pointerup", (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) { $("#hint").classList.add("is-off"); click(e); } down = null; });
    el.addEventListener("pointerleave", () => setHover(null));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  const clampZoom = (z) => Math.max(1.2, Math.min(120, z));
  function pickables() {
    if (view.mode === "building") return STACK.map((f) => FL[f].hit);
    const F = FL[view.floor], arr = [];
    if (view.mode === "shelf") arr.push(...F.books.filter((b) => b.userData.rayon === view.rayon));
    arr.push(...F.cases.filter((c) => view.mode !== "shelf" || c.userData.rayon !== view.rayon));
    return arr;
  }
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables(), false)[0];
    return hit ? hit.object : null;
  }
  function setHover(o) {
    if (hoverObj === o) return;
    const prev = hoverObj; hoverObj = o;
    if (prev && prev.userData.book && (!selected || selected.mesh !== prev)) prev.material.forEach((m) => m.emissive && m.emissive.setHex(0));
    $$(".is-hover").forEach((x) => x.classList.remove("is-hover"));
    STACK.forEach((f) => (FL[f].liftT = 0));
    renderer.domElement.classList.toggle("is-pointer", !!o);
    const tip = $("#tip");
    if (!o) { tip.hidden = true; return; }
    const u = o.userData;
    if (u.floor !== undefined) { FL[u.floor].liftT = view.mode === "building" ? 0.35 : 0; $$(`[data-floor="${u.floor}"]`).forEach((x) => x.classList.add("is-hover")); tip.innerHTML = `<b>${esc(floorLabel(u.floor))} · ${esc(ET[u.floor].nom)}</b>${esc(ET[u.floor].accroche)}`; }
    else if (u.book) { if (!selected || selected.mesh !== o) o.material.forEach((m) => m.emissive.setHex(0x3A2A10)); tip.innerHTML = `<div class="tip-book">${coverHTML(u.book)}<div><b>${esc(u.book.titre)}</b>${esc(u.book.auteur)}<br><span class="cote-s">${esc(u.book.cote)}</span><br><span class="dot" style="background:${dispoColor(u.book)}"></span>${esc(dispoTxt(u.book))}</div></div>`; }
    else if (u.rayon) { $$(`[data-rayon="${u.rayon}"]`).forEach((x) => x.classList.add("is-hover")); tip.innerHTML = `<b>${esc(RY[u.rayon].nom)}</b>${rayonBooks(u.rayon).length} livres · cliquez pour ouvrir l'étagère`; }
    tip.hidden = false;
  }
  function hover(e) {
    const o = pick(e); setHover(o);
    if (o) { const r = $("#stage").getBoundingClientRect(), tip = $("#tip"); tip.style.left = e.clientX - r.left + "px"; tip.style.top = e.clientY - r.top + "px"; }
  }
  function click(e) {
    const o = pick(e); if (!o) return; const u = o.userData;
    if (u.book) openBook(u.book, { viaCoeur: u.rayon === "coeur", fromScene: true });
    else if (u.rayon) goShelf(u.rayon);
    else if (u.floor !== undefined) goFloor(u.floor);
  }

  /* ---------- Boucle de rendu + étiquettes HTML ---------- */
  let tmpV = null;
  function project(x, y, z) { tmpV.set(x, y, z).project(camera); const el = $("#three"); return [(tmpV.x + 1) / 2 * el.clientWidth, (1 - tmpV.y) / 2 * el.clientHeight]; }
  function loop(now) {
    stepFly(now); applyCam(); stepOpacity();
    STACK.forEach((f) => { const F = FL[f]; F.lift += ((F.liftT || 0) - F.lift) * 0.15; F.group.position.y = F.baseY + F.lift; });
    const F = view.floor && FL[view.floor];
    if (F) F.books.forEach((p) => { const want = selected && p === selected.mesh ? 0.14 : 0; p.userData.pull += (want - p.userData.pull) * 0.12; p.position.z = p.userData.baseZ + p.userData.pull; });
    if (selected && selected.mesh && FL[selected.fid] && FL[selected.fid].curO > 0.5) {
      selected.mesh.getWorldPosition(tmpV);
      marker.position.set(tmpV.x, tmpV.y + selected.mesh.geometry.parameters.height / 2 + 0.2 + Math.sin(now / 280) * 0.03, tmpV.z + 0.05);
      marker.visible = true;
      const p = 0.22 + 0.18 * Math.sin(now / 220); selected.mesh.material.forEach((m) => m.emissive.setRGB(p, p * 0.35, p * 0.3));
    } else marker.visible = false;
    renderer.render(scene, camera);
    placeLabels();
  }
  function placeLabels() {
    $$("#labels .flabel").forEach((el) => {
      const f = el.dataset.floor, F = FL[f]; const [x, y] = project(RW / 2, F.baseY + F.lift + 1.2, -RD / 2 + 0.5);
      el.style.left = x + 12 + "px"; el.style.top = y + "px";
      el.classList.toggle("is-off", view.mode !== "building" || F.curO < 0.4);
    });
    $$("#labels .rlabel").forEach((el) => {
      const L = L_of(el.dataset.rayon), f = floorOf(el.dataset.rayon), F = FL[f];
      const [x, y] = project(L.x, F.baseY + F.lift + unitH(f) + 0.2, L.z + DEPTH / 2);
      el.style.left = x + "px"; el.style.top = y + "px";
      el.classList.toggle("is-off", view.mode !== "floor" || f !== view.floor);
    });
  }
  function buildLabels() {
    $("#labels").innerHTML = STACK.map((f) => { const E = ET[f]; return `<button type="button" class="flabel" data-floor="${f}" style="--c:${E.couleur}"><b><span>${E.num}</span>${esc(E.nom)}</b><small>${esc(E.accroche)}</small></button>`; }).join("")
      + D.rayons.map((r) => `<button type="button" class="rlabel" data-rayon="${r.id}" style="--c:${r.couleur}"><i>${esc(r.code)}</i><span class="rn">${esc(r.nom)}</span></button>`).join("");
    $$("#labels .flabel").forEach((b) => { b.addEventListener("click", () => goFloor(b.dataset.floor)); b.addEventListener("mouseenter", () => (FL[b.dataset.floor].liftT = view.mode === "building" ? 0.35 : 0)); b.addEventListener("mouseleave", () => (FL[b.dataset.floor].liftT = 0)); });
    $$("#labels .rlabel").forEach((b) => b.addEventListener("click", () => goShelf(b.dataset.rayon)));
  }

  /* =====================================================================
     Navigation : bâtiment → étage → étagère → livre
     ===================================================================== */
  async function goBuilding() {
    view.mode = "building"; view.floor = null; view.rayon = null; clearSel();
    renderPanel(); renderCrumbs(); setHash("");
    if (hasGL) { fadeFor("building"); await flyTo(viewBuilding(), 1100); }
    $("#hint").textContent = "Cliquez sur un étage, puis sur une étagère"; $("#hint").classList.remove("is-off");
  }
  async function goFloor(fid) {
    view.mode = "floor"; view.floor = fid; view.rayon = null;
    if (!$("#book").hidden) closeBook(true);
    clearSel(); renderPanel(); renderCrumbs(); setHash("etage=" + fid);
    loadFloor(fid).then(() => setTimeout(preloadAll, 1200));
    if (hasGL) { fadeFor("floor", fid); await flyTo(viewFloor(fid), 1100); }
    $("#hint").textContent = ET[fid].sansLivres ? "Cet espace n'a pas de livres : explorez les autres étages" : "Cliquez sur une étagère pour voir ses livres";
  }
  async function goShelf(rid, { keepBook = false } = {}) {
    const fid = floorOf(rid);
    if (view.floor !== fid) { view.floor = fid; loadFloor(fid); }
    view.mode = "shelf"; view.rayon = rid;
    if (!keepBook) { if (!$("#book").hidden) closeBook(true); clearSel(); }
    renderPanel(); renderCrumbs(); if (!keepBook) setHash("rayon=" + rid);
    if (hasGL) { fadeFor("shelf", fid); await flyTo(viewShelf(rid), 1100); }
    $("#hint").textContent = "Survolez une tranche pour voir la couverture, cliquez pour ouvrir la fiche";
  }
  function back() {
    if (!$("#book").hidden) { closeBook(); return; }
    if (view.mode === "shelf") goFloor(view.floor); else if (view.mode === "floor") goBuilding();
  }
  function clearSel() {
    if (selected && selected.mesh) selected.mesh.material.forEach((m) => m.emissive && m.emissive.setHex(0));
    selected = null;
  }
  function meshFor(b, viaCoeur) {
    const loc = viaCoeur && b.locCoeur ? b.locCoeur : b.loc; const F = FL[loc.etage]; if (!F) return null;
    return F.books.find((p) => p.userData.book === b && (viaCoeur ? p.userData.rayon === "coeur" : p.userData.rayon !== "coeur"));
  }
  async function locate(b, viaCoeur) {
    const loc = viaCoeur && b.locCoeur ? b.locCoeur : b.loc;
    if (view.mode !== "shelf" || view.rayon !== loc.rayon) await goShelf(loc.rayon, { keepBook: true });
    else if (hasGL) await flyTo(viewShelf(loc.rayon), 700);
    clearSel();
    const m = hasGL && meshFor(b, viaCoeur);
    selected = { book: b, mesh: m, fid: loc.etage, rayon: loc.rayon, loc };
    renderPanel();
  }
  function setHash(h) { history.replaceState(null, "", h ? "#" + h : location.pathname); }
  function renderCrumbs() {
    const c = $("#crumbs"), parts = [["building", "La médiathèque"]];
    if (view.floor) parts.push(["floor", `${ET[view.floor].num} · ${ET[view.floor].nom}`]);
    if (view.mode === "shelf") parts.push(["shelf", RY[view.rayon].nom]);
    const backTxt = view.mode === "shelf" ? `← Revenir à l'étage ${ET[view.floor].num} · ${ET[view.floor].nom}` : "← Choisir un autre étage";
    c.innerHTML = (view.mode !== "building" ? `<button type="button" class="back" id="back-btn">${esc(backTxt)}</button>` : "") + parts.map(([k, t], i) => (i ? '<span class="sep">›</span>' : "") + (i === parts.length - 1 ? `<span aria-current="location">${esc(t)}</span>` : `<button type="button" data-crumb="${k}">${esc(t)}</button>`)).join("");
    $$("[data-crumb]", c).forEach((b) => b.addEventListener("click", () => (b.dataset.crumb === "building" ? goBuilding() : goFloor(view.floor))));
    const bb = $("#back-btn"); if (bb) bb.addEventListener("click", back);
    $$(".side [data-nav]").forEach((b) => b.setAttribute("aria-current", b.dataset.nav === "building" && $("#liste").hidden));
  }

  /* ---------- Panneau de droite ---------- */
  const covers = (list, opts = {}) => `<div class="covers${opts.row ? " row" : ""}">${list.map((b) => `<button type="button" data-book="${b.id}"${opts.coeur ? ' data-coeur="1"' : ""}>${coverHTML(b)}<b>${esc(b.titre)}</b><small>${opts.dot ? `<span class="dot" style="background:${dispoColor(b)}"></span>` : ""}${esc(b.auteur)}</small></button>`).join("")}</div>`;
  let shelfFilter = "all";
  function renderPanel() {
    const p = $("#panel"); let h = "";
    if (view.mode === "building") {
      const star = COEUR[Math.floor(Date.now() / 864e5) % COEUR.length] || BOOKS[0];
      const reviews = BOOKS.filter((b) => b.cover).sort((a, b) => hash(a.id + "r") - hash(b.id + "r")).slice(0, 3);
      h = `<p class="eyebrow">Fontenay-sous-Bois · visite 3D</p><h1>Bonne lecture, trouvez votre prochain livre</h1>
        <p>Six niveaux en coupe : cliquez sur un étage pour entrer, puis sur une étagère pour voir ses livres.</p>
        <article class="feature" style="--c:${star.color}">
          <button type="button" class="feature-cover" data-book="${star.id}" aria-label="Ouvrir ${esc(star.titre)}">${coverHTML(star, true)}</button>
          <div><p class="feature-k">Le coup de cœur du jour</p><h2 class="feature-t">${esc(star.titre)}</h2>
          <p class="feature-m"><b>${esc(floorLabel(star.loc.etage))}</b> · ${esc(RY[star.rayon].nom)}</p>
          <p class="feature-r">${esc((star.resume || "").split(/(?<=[.!?])\s/)[0])}</p><p class="feature-a">— ${esc(star.auteur)}</p></div>
        </article>
        <h2>Populaires en ce moment <button type="button" class="more" data-nav-open="liste" aria-label="Voir tous les livres">••</button></h2>${covers(COEUR.filter((b) => b !== star).slice(0, 4), { row: true })}
        <h2>Les étages</h2><ul class="floors">${STACK.slice().reverse().map((f) => { const E = ET[f]; return `<li><button type="button" data-floor="${f}" style="--c:${E.couleur}"><span class="n">${E.num}</span><span><b>${esc(E.nom)}</b><small>${esc(E.accroche)}</small></span><span class="arrow">›</span></button></li>`; }).join("")}</ul>
        <h2>Les lecteurs en parlent</h2>
        <ol class="friends">${reviews.map((b, i) => { const a = b.avis[0]; return `<li><span class="avatar" style="--c:${PASTEL[hash(a.nom) % PASTEL.length]}">${esc(a.nom.split(" ").map((x) => x[0]).join(""))}</span><div><b>${esc(a.nom)}</b><p>${esc(a.txt)}</p><span class="friend-meta"><button type="button" data-book="${b.id}">✓ ${esc(b.titre)}</button><small>il y a ${[2, 18, 45][i]} min</small></span></div></li>`; }).join("")}</ol>
        <p class="note" style="margin-top:26px">Démo non officielle : disponibilités et avis simulés.</p>`;
    } else if (view.mode === "floor") {
      const E = ET[view.floor], rs = layout(view.floor), S = LOAD[view.floor];
      const pool = BOOKS.filter((b) => b.etage === view.floor); const pick = pool.slice().sort((a, b) => hash(a.id + "d") - hash(b.id + "d")).slice(0, 6);
      h = `<button type="button" class="panel-back" data-go="building">← Choisir un autre étage</button><p class="eyebrow">${esc(floorLabel(E.id))}</p><h1>${esc(E.nom)}</h1><p>${esc(E.texte)}</p>
        <ul class="services">${E.services.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        ${S ? `<p class="ol-state ${S.state}">${S.state === "loading" ? "Chargement de nouveaux livres depuis Open Library…" : S.state === "done" ? `+ ${BOOKS.filter((b) => b.dyn && b.etage === view.floor).length} livres chargés depuis Open Library` : "Catalogue en ligne indisponible : livres de démonstration uniquement."}</p>` : ""}
        ${rs.length ? `<h2>Les rayons</h2><ul class="rayons">${rs.map((L) => `<li><button type="button" data-rayon="${L.r.id}" style="--c:${L.r.couleur}"><span class="code">${esc(L.r.code)}</span><span><b>${esc(L.r.nom)}</b><small>${rayonBooks(L.r.id).length} livres · ${esc(L.side)}</small></span><span>›</span></button></li>`).join("")}</ul>
        <h2>Populaires à cet étage</h2>${covers(pick)}` : `<p class="note" style="margin-top:20px">Pas de livres à cet étage.</p>`}`;
    } else {
      const R = RY[view.rayon], E = ET[floorOf(view.rayon)];
      let bs = rayonBooks(view.rayon); if (shelfFilter === "ok") bs = bs.filter((b) => b.dispo.etat === "ok");
      h = `<button type="button" class="panel-back" data-go="floor">← Revenir à l'étage ${esc(E.num)} · ${esc(E.nom)}</button><p class="eyebrow">${esc(floorLabel(E.id))} · ${esc(E.nom)}</p><h1>${esc(R.nom)}</h1>
        <p>Meubles ${esc(R.code)}·1 et ${esc(R.code)}·2, ${esc(L_of(view.rayon).side)}. Livres rangés sur la tranche par cote, de A à Z, de haut en bas : chaque tablette indique sa plage de cotes.</p>
        <div class="filter" role="group" aria-label="Filtrer"><button type="button" data-filter="all" aria-pressed="${shelfFilter === "all"}">Tous (${rayonBooks(view.rayon).length})</button><button type="button" data-filter="ok" aria-pressed="${shelfFilter === "ok"}">Disponibles</button></div>
        ${covers(bs, { dot: true, coeur: view.rayon === "coeur" })}`;
    }
    p.innerHTML = h;
    $$("[data-floor]", p).forEach((b) => { b.addEventListener("click", () => goFloor(b.dataset.floor)); b.addEventListener("mouseenter", () => FL[b.dataset.floor] && (FL[b.dataset.floor].liftT = 0.35)); b.addEventListener("mouseleave", () => FL[b.dataset.floor] && (FL[b.dataset.floor].liftT = 0)); });
    $$("[data-rayon]", p).forEach((b) => b.addEventListener("click", () => goShelf(b.dataset.rayon)));
    $$("[data-book]", p).forEach((b) => b.addEventListener("click", () => openBook(BYID[b.dataset.book], { viaCoeur: !!b.dataset.coeur })));
    $$("[data-go]", p).forEach((b) => b.addEventListener("click", () => (b.dataset.go === "building" ? goBuilding() : goFloor(view.floor))));
    $$("[data-nav-open]", p).forEach((b) => b.addEventListener("click", () => openSheet(b.dataset.navOpen)));
    $$("[data-filter]", p).forEach((b) => b.addEventListener("click", () => { shelfFilter = b.dataset.filter; renderPanel(); }));
  }

  /* ---------- Fiche livre (mise en page de la maquette de référence) ---------- */
  const ICON = {
    mark: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  };
  const stars = (n) => { const f = Math.round(n); return `<span class="stars" aria-hidden="true">${"★".repeat(f)}<span class="off">${"★".repeat(5 - f)}</span></span>`; };
  let current = null, lastFocus = null;
  function openBook(b, { viaCoeur = false, fromScene = false, noFly = false } = {}) {
    if (!b) return;
    if (!current) lastFocus = document.activeElement;
    current = { b, viaCoeur };
    const loc = viaCoeur && b.locCoeur ? b.locCoeur : b.loc;
    const E = ET[loc.etage], R = RY[loc.rayon];
    const list = rayonBooks(loc.rayon), idx = list.indexOf(b);
    const sim = BOOKS.filter((x) => x.rayon === b.rayon && x !== b).sort((x, y) => hash(b.id + x.id) - hash(b.id + y.id)).slice(0, 4);
    const tag = b.resume ? (b.resume.split(/(?<=[.!?])\s/)[0] || b.resume) : "";
    const el = $("#book"), isFav = favs.has(b.id);
    el.style.setProperty("--c", R.couleur);
    el.innerHTML = `<button class="x" type="button" data-close="book" aria-label="Fermer la fiche">×</button>
      <div class="b-top">
        <div class="b-nav"><button type="button" data-step="-1" aria-label="Livre précédent du rayon" ${idx <= 0 ? "disabled" : ""}>↑</button><small>${idx + 1}/${list.length}</small><button type="button" data-step="1" aria-label="Livre suivant du rayon" ${idx >= list.length - 1 ? "disabled" : ""}>↓</button></div>
        <div class="b-cover">${coverHTML(b, true)}</div>
        <div class="b-head"><p class="eyebrow" style="margin:0">${esc(R.nom)} · ${esc(floorLabel(E.id))}</p><h2 id="b-title">${esc(b.titre)}</h2><p class="au">${esc(b.auteur)}</p><p class="tag" id="b-tag">${esc(tag)}</p></div>
      </div>
      <div class="b-body">
        <div class="b-actions">
          <button class="pill" type="button" data-act="resa">${b.dispo.etat === "ok" ? "Le mettre de côté" : "Réserver"} ↗</button>
          <button class="round push" type="button" data-act="fav" aria-pressed="${isFav}" aria-label="${isFav ? "Retirer de ma liste" : "Ajouter à ma liste"}">${ICON.mark}</button>
          <button class="round" type="button" data-act="share" aria-label="Copier le lien du livre">${ICON.share}</button>
          <button class="round" type="button" data-act="locate" aria-label="Voir le livre sur l'étagère">${ICON.pin}</button>
        </div>
        <div class="b-grid">
          <div>
            <h3>Résumé</h3><p id="b-resume">${b.resume === null || b.resume === undefined ? '<span class="note">Chargement du résumé depuis Open Library…</span>' : resumeHTML(b)}</p>
            <h3 style="margin-top:22px">Avis des lecteurs</h3>
            <p style="display:flex;gap:10px;align-items:center;margin:0">${stars(b.note)}<b>${b.note.toFixed(1).replace(".", ",")}</b><span class="note">sur 5 · ${b.nb} avis</span></p>
            ${b.avis.map((a) => `<div class="review"><span class="avatar" style="--c:${PASTEL[hash(a.nom) % PASTEL.length]}">${esc(a.nom.split(" ").map((x) => x[0]).join(""))}</span><div><b>${esc(a.nom)} <span class="stars">${"★".repeat(a.n)}</span></b><p>${esc(a.txt)}</p></div></div>`).join("")}
          </div>
          <div>
            <h3>Disponibilité</h3><div class="avail"><span class="dot" style="background:${dispoColor(b)};margin-top:7px"></span><div><b>${esc(dispoTxt(b))}</b><small>${b.dispo.etat === "warn" ? "Réservez-le : vous serez prévenu·e à son retour." : b.dispo.etat === "ko" ? "Ajoutez-vous à la liste d'attente." : "Vous pouvez venir l'emprunter aujourd'hui."}</small></div></div>
            <h3 style="margin-top:22px">Où le trouver <span class="cote">${esc(b.cote)}</span></h3>
            <ol class="steps" id="b-steps">${stepsHTML(b, loc)}</ol>
            <h3 style="margin-top:22px">Édition</h3><p>${b.annee ? b.annee + " · " : ""}${b.pages ? b.pages + " pages · " : ""}${b.dyn ? `fiche <a href="https://openlibrary.org${b.ol}" target="_blank" rel="noopener">Open Library ↗</a>` : "fonds de la médiathèque (démo)"}</p>
          </div>
        </div>
        ${sim.length ? `<h3 style="margin:30px 0 14px;font:600 15px var(--sans)">Dans le même rayon</h3><div class="similar">${sim.map((s) => `<button type="button" data-book="${s.id}">${coverHTML(s)}${esc(s.titre)}</button>`).join("")}</div>` : ""}
        <p class="note" style="margin-top:22px">Disponibilités et avis simulés pour la démo · <a href="${D.infos.site}" target="_blank" rel="noopener">catalogue officiel de la médiathèque ↗</a></p>
      </div>`;
    el.hidden = false; el.scrollTop = 0; if (!noFly) el.focus();
    $$("[data-book]", el).forEach((x) => x.addEventListener("click", () => openBook(BYID[x.dataset.book])));
    $$("[data-step]", el).forEach((x) => x.addEventListener("click", () => openBook(list[idx + +x.dataset.step], { viaCoeur })));
    $("[data-act=resa]", el).addEventListener("click", () => toast("Démo : la réservation se fait avec votre compte lecteur sur le site de la médiathèque."));
    $("[data-act=fav]", el).addEventListener("click", (e) => { const on = !favs.has(b.id); on ? favs.add(b.id) : favs.delete(b.id); saveFavs(); e.currentTarget.setAttribute("aria-pressed", on); toast(on ? "Ajouté à votre liste de lecture." : "Retiré de votre liste."); });
    $("[data-act=share]", el).addEventListener("click", async () => { const url = `${location.origin}${location.pathname}#livre=${b.id}`; try { await navigator.clipboard.writeText(url); toast("Lien copié."); } catch (e) { toast(url); } });
    $("[data-act=locate]", el).addEventListener("click", () => { if (innerWidth <= 820) closeBook(true); locate(b, viaCoeur); });
    if (b.dyn && b.resume === null) fetchDetails(b).then(() => { if (current && current.b === b) { $("#b-resume").innerHTML = resumeHTML(b); if (b.resume) $("#b-tag").textContent = b.resume.split(/(?<=[.!?])\s/)[0]; } });
    setHash("livre=" + b.id);
    if (hasGL && !noFly && innerWidth > 820) locate(b, viaCoeur); else if (!hasGL) { selected = null; }
  }
  function stepsHTML(b, loc) {
    const E = ET[loc.etage], R = RY[loc.rayon];
    return `<li><span>1</span><span>${loc.etage === "0" ? "Rez-de-chaussée" : "Étage " + E.num} · ${esc(E.nom)}</span></li>
      <li><span>2</span><span>Rayon <b>${esc(R.nom)}</b>, ${esc(loc.side)}</span></li>
      <li><span>3</span><span>Meuble <b>${esc(R.code)}·${loc.meuble}</b>, ${loc.tablette}${loc.tablette === 1 ? "re" : "e"} tablette en partant du haut</span></li>
      <li><span>4</span><span>${loc.pos}${loc.pos === 1 ? "er" : "e"} livre en partant de la gauche</span></li>`;
  }
  function resumeHTML(b) {
    if (!b.resume) return `<span class="note">Pas de résumé disponible pour ce livre.${b.subjects && b.subjects.length ? " Thèmes : " + esc(b.subjects.slice(0, 5).join(", ")) + "." : ""}</span>`;
    return esc(b.resume) + (b.resumeLang === "vo" ? ' <span class="note">(résumé en version originale)</span>' : "");
  }
  function closeBook(silent) {
    $("#book").hidden = true; current = null;
    if (!silent) { clearSel(); renderPanel(); if (hasGL && view.mode === "shelf") flyTo(viewShelf(view.rayon), 700); setHash(view.rayon ? "rayon=" + view.rayon : view.floor ? "etage=" + view.floor : ""); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
  }

  /* ---------- Catalogue en ligne : Open Library (gratuit, sans clé) ---------- */
  const OL = "https://openlibrary.org";
  const OL_FIELDS = "key,title,author_name,cover_i,first_publish_year,subject,number_of_pages_median,editions,editions.title,editions.key,editions.cover_i";
  const QUERIES = {
    romans: 'subject:"French fiction"', sf: 'subject:"science fiction"', polar: 'subject:"detective and mystery stories"',
    poesie: 'subject:"French poetry"', vo: 'subject:"fiction"', sciences: 'subject:"social sciences"',
    pratique: 'subject:"cookbooks"', numerique: 'subject:"computers"', bd: 'subject:"comic books, strips, etc."',
    mangas: 'subject:"manga"', arts: 'subject:"art history"', albums: 'subject:"picture books for children"',
    jeunesse: 'subject:"juvenile fiction"', nouveau: 'subject:"fiction" AND first_publish_year:[2022 TO 2026]',
  };
  const PER_RAYON = 14;
  const cacheGet = (k) => { try { const v = JSON.parse(localStorage.getItem("ol1:" + k)); if (v && Date.now() - v.t < 7 * 864e5) return v.d; } catch (e) {} return null; };
  const cacheSet = (k, d) => { try { localStorage.setItem("ol1:" + k, JSON.stringify({ t: Date.now(), d })); } catch (e) {} };
  async function olFetch(url, ms = 9000) { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms); try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
  function fromDoc(d, rayon) {
    const ed = ((d.editions && d.editions.docs) || [])[0] || {};
    const titre = String(ed.title || d.title || "").replace(/\s+/g, " ").trim();
    if (!titre || titre.length > 90) return null;
    return { titre, auteur: (d.author_name || ["Auteur inconnu"]).slice(0, 2).join(" et "), annee: d.first_publish_year || "", rayon, resume: null, cover: ed.cover_i || d.cover_i || 0, ol: d.key, olEd: ed.key || null, pages: d.number_of_pages_median || null, subjects: (d.subject || []).slice(0, 8), dyn: true };
  }
  function guessRayon(subjects) {
    const t = norm((subjects || []).join(" | "));
    const rules = [["mangas", /manga/], ["bd", /comic|bande dessin|graphic novel/], ["albums", /picture book|album/], ["jeunesse", /juvenile|children|jeunesse/],
      ["sf", /science fiction|fantasy|dystop/], ["polar", /detective|mystery|crime|thriller|polici/], ["poesie", /poetry|poesie|drama|theatre/], ["pratique", /cook|cuisine|self-help|garden|health/],
      ["numerique", /internet|computer|digital|numerique/], ["arts", /\bart\b|cinema|motion picture|music|photograph/], ["sciences", /history|science|sociolog|philosoph|econom|politic/]];
    for (const [r, re] of rules) if (re.test(t)) return r;
    return "romans";
  }
  function addBooks(list) {
    const added = [];
    list.forEach((o) => { if (!o || !RY[o.rayon]) return; const n = norm(o.titre); if (BYID[slug(o.titre)] || BOOKS.some((b) => norm(b.titre) === n)) return; const b = mkBook(o); BOOKS.push(b); BYID[b.id] = b; added.push(b); });
    new Set(added.map((b) => b.etage)).forEach((f) => { delete LAYOUT[f]; layout(f); if (hasGL && renderer) rebuild(f); });
    return added;
  }
  function rebuild(fid) {
    const sel = selected && selected.book, via = selected && selected.rayon === "coeur", o = FL[fid] ? FL[fid].opacity : 1;
    buildFloor(fid); setOpacity(fid, o, true); FL[fid].applied = undefined;
    isolate(view.floor, view.mode === "shelf" ? view.rayon : null);
    if (sel && selected.fid === fid) { selected.mesh = meshFor(sel, via); selected.loc = via ? sel.locCoeur : sel.loc; }
    if (current && current.b.etage === fid) { const loc = current.viaCoeur ? current.b.locCoeur : current.b.loc; const s = $("#b-steps"); if (s) s.innerHTML = stepsHTML(current.b, loc); }
    if (view.floor === fid) renderPanel();
  }
  const LOAD = {};
  async function loadRayon(rid) {
    if (!QUERIES[rid]) return [];
    const c = cacheGet(rid); if (c) return c;
    const q = QUERIES[rid] + (rid === "vo" ? " AND language:eng" : " AND language:fre");
    const j = await olFetch(`${OL}/search.json?q=${encodeURIComponent(q)}&lang=fr&sort=rating&limit=${rid === "romans" ? 60 : 40}&fields=${OL_FIELDS}`);
    const fits = (o) => { const g = guessRayon(o.subjects); return rid === "vo" || rid === "nouveau" || g === rid || (g === "romans" && !["bd", "mangas", "albums"].includes(rid)); };
    const list = (j.docs || []).map((d) => fromDoc(d, rid)).filter((o) => o && o.cover && fits(o)).slice(0, PER_RAYON);
    cacheSet(rid, list); return list;
  }
  async function loadFloor(fid) {
    if (LOAD[fid] && LOAD[fid].state !== "error") return;
    const rs = D.rayons.filter((r) => r.etage === fid && QUERIES[r.id]); if (!rs.length) return;
    LOAD[fid] = { state: "loading" }; if (view.floor === fid) renderPanel();
    try {
      const lists = await Promise.all(rs.map((r) => loadRayon(r.id).catch(() => [])));
      addBooks(lists.flat());
      LOAD[fid] = { state: lists.some((l) => l.length) ? "done" : "error" };
    } catch (e) { LOAD[fid] = { state: "error" }; }
    if (view.floor === fid) renderPanel();
    if (!$("#liste").hidden && $("#liste").dataset.kind === "liste") renderListe();
  }
  let preloading = false;
  async function preloadAll() { if (preloading) return; preloading = true; for (const f of STACK) { if (!LOAD[f]) { await loadFloor(f); await wait(400); } } }
  async function fetchDetails(b) {
    if (!b.dyn || b.resume !== null) return;
    const txt = (v) => (typeof v === "string" ? v : v && v.value) || "";
    const clean = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/-{3,}[\s\S]*$/, "").replace(/\s+/g, " ").trim();
    let r = "", lang = "";
    try { if (b.olEd) { const e = await olFetch(OL + b.olEd + ".json"); r = clean(txt(e.description)); if (r) lang = "fr"; if (!b.pages && e.number_of_pages) b.pages = e.number_of_pages; } } catch (e) {}
    if (!r) try { const w = await olFetch(OL + b.ol + ".json"); r = clean(txt(w.description)); if (r) lang = "vo"; } catch (e) {}
    b.resume = r ? (r.length > 700 ? r.slice(0, 680).replace(/\s\S*$/, "") + "…" : r) : "";
    b.resumeLang = lang;
  }

  /* ---------- Recherche (fonds + Open Library) ---------- */
  const q = $("#q"), res = $("#results"); let active = -1, items = [], olItems = [], olTimer = null, olQuery = "";
  function search(v) {
    const n = norm(v.trim()); if (!n) return [];
    const words = n.split(/\s+/);
    const score = (s, w) => { const t = norm(s).replace(/['’-]/g, " "); return t.startsWith(w) ? 3 : t.includes(" " + w) ? 2 : t.includes(w) ? 1 : 0; };
    const out = [];
    D.rayons.forEach((r) => { if (words.every((w) => norm(r.nom + " " + r.code).includes(w))) out.push({ type: "r", r, s: words.reduce((a, w) => a + score(r.nom + " " + r.code, w), 0) + 1 }); });
    BOOKS.forEach((b) => { const hay = `${b.titre} ${b.auteur} ${b.cote} ${RY[b.rayon].nom}`; if (words.every((w) => norm(hay).includes(w))) out.push({ type: "b", b, s: words.reduce((a, w) => a + score(b.titre, w) * 2 + score(b.auteur, w), 0) }); });
    return out.sort((a, b) => b.s - a.s).slice(0, 8);
  }
  function onlineSearch(v) {
    clearTimeout(olTimer); olItems = [];
    const t = v.trim(); if (t.length < 3) return;
    olTimer = setTimeout(async () => {
      olQuery = t;
      try {
        const j = await olFetch(`${OL}/search.json?q=${encodeURIComponent(t)}&lang=fr&limit=8&fields=${OL_FIELDS}`, 7000);
        if (olQuery !== q.value.trim()) return;
        const have = new Set(BOOKS.map((b) => norm(b.titre)));
        olItems = (j.docs || []).map((d) => { const o = fromDoc(d, "romans"); if (o) o.rayon = guessRayon(o.subjects); return o; }).filter((o) => o && !have.has(norm(o.titre))).slice(0, 5);
        renderResults(true);
      } catch (e) {}
    }, 380);
  }
  function renderResults(keepOnline) {
    if (keepOnline !== true) onlineSearch(q.value);
    items = search(q.value).concat(keepOnline === true ? olItems.map((o) => ({ type: "ol", o })) : []); active = -1;
    if (!q.value.trim()) { res.hidden = true; q.setAttribute("aria-expanded", "false"); return; }
    const firstOl = items.findIndex((x) => x.type === "ol");
    res.innerHTML = items.length ? items.map((it, i) => it.type === "b"
      ? `<li role="option" id="opt-${i}" data-i="${i}"><span class="mini-cover" style="background-color:${it.b.color};${it.b.cover ? `background-image:url(https://covers.openlibrary.org/b/id/${it.b.cover}-S.jpg)` : ""}"></span><span><b>${esc(it.b.titre)}</b><small>${esc(it.b.auteur)} · ${floorLabel(it.b.etage)} · ${esc(it.b.cote)}</small></span><span class="dot" title="${esc(dispoTxt(it.b))}" style="background:${dispoColor(it.b)}"></span></li>`
      : it.type === "ol"
      ? `<li role="option" id="opt-${i}" data-i="${i}"${i === firstOl ? ' class="ol-first"' : ""}><span class="mini-cover" style="background-color:#ddd;${it.o.cover ? `background-image:url(https://covers.openlibrary.org/b/id/${it.o.cover}-S.jpg)` : ""}"></span><span><b>${esc(it.o.titre)}</b><small>${esc(it.o.auteur)}${it.o.annee ? " · " + it.o.annee : ""} · ${esc(RY[it.o.rayon].nom)}</small></span><span class="ol-tag">+ Ajouter</span></li>`
      : `<li role="option" id="opt-${i}" data-i="${i}"><span class="mini-cover" style="background:${it.r.couleur};display:grid;place-items:center;color:#fff;font:13px var(--serif)">${esc(it.r.code)}</span><span><b>Rayon ${esc(it.r.nom)}</b><small>${floorLabel(it.r.etage)} · ${esc(ET[it.r.etage].nom)}</small></span><span></span></li>`).join("")
      : `<li class="empty" role="option" aria-disabled="true">${q.value.trim().length >= 3 ? "Recherche dans Open Library…" : "Essayez « Dune », « Aragon » ou « policier »."}</li>`;
    res.hidden = false; q.setAttribute("aria-expanded", "true");
    $$("li[data-i]", res).forEach((li) => li.addEventListener("mousedown", (e) => { e.preventDefault(); choose(+li.dataset.i); }));
  }
  function choose(i) {
    const it = items[i]; if (!it) return;
    res.hidden = true; q.setAttribute("aria-expanded", "false"); q.blur(); closeSheet();
    if (it.type === "b") openBook(it.b);
    else if (it.type === "ol") { const [b] = addBooks([it.o]); const bk = b || BOOKS.find((x) => norm(x.titre) === norm(it.o.titre)); if (bk) { toast(`« ${bk.titre} » rangé au rayon ${RY[bk.rayon].nom}.`); openBook(bk); } }
    else goShelf(it.r.id);
  }
  q.addEventListener("input", () => renderResults());
  q.addEventListener("focus", () => q.value && renderResults());
  q.addEventListener("blur", () => setTimeout(() => (res.hidden = true), 120));
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!items.length) return; active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; $$("li[data-i]", res).forEach((li, k) => li.setAttribute("aria-selected", k === active)); q.setAttribute("aria-activedescendant", "opt-" + active); }
    else if (e.key === "Enter") { e.preventDefault(); choose(active >= 0 ? active : 0); }
    else if (e.key === "Escape") res.hidden = true;
  });

  /* ---------- Feuilles : liste, ma liste, horaires ---------- */
  function renderListe() {
    const only = $("#only-dispo").checked;
    $("#liste-body").innerHTML = STACK.slice().reverse().filter((f) => layout(f).length).map((f) => { const e = ET[f]; return `<section class="lf" style="--c:${e.couleur}"><h3><span>${e.num}</span>${esc(e.nom)}</h3><p class="note" style="margin:0">${esc(e.accroche)}</p>
      ${layout(f).map((L) => { const bs = rayonBooks(L.r.id).filter((b) => !only || b.dispo.etat === "ok"); return `<div class="lr" style="--c:${L.r.couleur}"><h4>${esc(L.r.code)} · ${esc(L.r.nom)}</h4>${bs.length ? `<ul>${bs.map((b) => `<li><button type="button" data-b="${b.id}" data-coeur="${L.r.id === "coeur"}"><span><b>${esc(b.titre)}</b><small>${esc(b.auteur)} · <span class="dot" style="background:${dispoColor(b)}"></span>${esc(dispoTxt(b))}</small></span><span class="cote-s">${esc(b.cote)}</span></button></li>`).join("")}</ul>` : `<p class="note">Aucun livre disponible dans ce rayon pour le moment.</p>`}</div>`; }).join("")}</section>`; }).join("");
    $$("#liste-body [data-b]").forEach((x) => x.addEventListener("click", () => { closeSheet(); openBook(BYID[x.dataset.b], { viaCoeur: x.dataset.coeur === "true" }); }));
  }
  function openSheet(kind) {
    const s = $("#liste"); s.dataset.kind = kind; closeBook(true);
    $(".check", s).hidden = kind !== "liste";
    if (kind === "liste") { preloadAll(); $("#liste-t").textContent = "Tous les rayons"; renderListe(); }
    if (kind === "favs") {
      $("#liste-t").textContent = "Ma liste de lecture";
      const bs = [...favs].map((id) => BYID[id]).filter(Boolean);
      $("#liste-body").innerHTML = bs.length ? `<p class="note">Gardée dans ce navigateur.</p><div class="covers" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr));margin-top:14px">${bs.map((b) => `<button type="button" data-b="${b.id}">${coverHTML(b)}<b>${esc(b.titre)}</b><small><span class="dot" style="background:${dispoColor(b)}"></span>${esc(b.auteur)}</small></button>`).join("")}</div>` : `<p>Votre liste est vide. Ouvrez la fiche d'un livre et touchez le marque-page pour l'ajouter.</p>`;
      $$("#liste-body [data-b]").forEach((x) => x.addEventListener("click", () => { closeSheet(); openBook(BYID[x.dataset.b]); }));
    }
    if (kind === "infos") {
      const I = D.infos;
      $("#liste-t").textContent = "Horaires et accès";
      $("#liste-body").innerHTML = `<p><b>${esc(I.nom)}</b><br>${esc(I.adresse)}<br><a href="tel:+33149747960">${esc(I.tel)}</a></p>
        <table class="hours"><caption class="visually-hidden">Horaires d'ouverture</caption>${I.horaires.map(([j, h]) => `<tr><td>${j}</td><td>${h}</td></tr>`).join("")}</table>
        <a class="pill" href="${I.site}" target="_blank" rel="noopener">Site de la médiathèque ↗</a>
        <p class="note" style="margin-top:14px">Horaires relevés sur le site officiel en décembre 2026, susceptibles de changer.</p>`;
    }
    s.hidden = false; s.focus();
    $$(".side [data-nav]").forEach((b) => b.setAttribute("aria-current", b.dataset.nav === kind));
  }
  function closeSheet() { const s = $("#liste"); if (s.hidden) return; s.hidden = true; renderCrumbs(); }
  $("#only-dispo").addEventListener("change", renderListe);
  $(".skip").addEventListener("click", (e) => { e.preventDefault(); openSheet("liste"); });
  $$(".side [data-nav]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.nav; if (k === "building") { closeSheet(); goBuilding(); } else openSheet(k); }));
  $("#logo").addEventListener("click", (e) => { e.preventDefault(); closeSheet(); goBuilding(); });
  document.addEventListener("click", (e) => { const c = e.target.closest("[data-close]"); if (!c) return; if (c.dataset.close === "book") closeBook(); else closeSheet(); });
  addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (!$("#book").hidden) closeBook(); else if (!$("#liste").hidden) closeSheet(); else if (view.mode !== "building") back(); });

  /* ---------- Démarrage ---------- */
  async function start() {
    try { await Promise.race([Promise.all(["26px Marcellus", "700 18px Montserrat"].map((f) => document.fonts.load(f))), wait(1500)]); } catch (e) {}
    if (hasGL) {
      init3D(); buildLabels();
      const v0 = viewBuilding(); cam.target.copy(v0.target); cam.zoomH = v0.zoomH * 1.25; cam.az = ISO_AZ - 0.35; cam.el = ISO_EL;
    } else { $("#stage").hidden = true; toast("La 3D n'est pas disponible sur cet appareil : voici la liste des rayons."); }
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get("livre") && BYID[h.get("livre")]) { renderPanel(); openBook(BYID[h.get("livre")]); }
    else if (h.get("rayon") && RY[h.get("rayon")]) goShelf(h.get("rayon"));
    else if (h.get("etage") && ET[h.get("etage")]) goFloor(h.get("etage"));
    else await goBuilding();
    renderCrumbs();
    if (!hasGL) { openSheet("liste"); preloadAll(); } else setTimeout(preloadAll, 2500);
  }
  window.__MEDIA_APP = { BOOKS, layout, search, addBooks, loadFloor, fromDoc, guessRayon, LOAD, openBook, goFloor, goShelf, goBuilding, view };
  start();
})();
