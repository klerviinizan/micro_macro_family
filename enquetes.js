// Les enquêtes : une grande carte en tuiles + un volet de questions.
// Tout le contenu (textes, positions des réponses) est dans enquetes.json.
(async function () {
  const BASE = document.getElementById("jeu").dataset.base;
  const V = document.getElementById("jeu").dataset.version ? "?v=" + document.getElementById("jeu").dataset.version : "";
  const vue = document.getElementById("vue"), plan = document.getElementById("plan"), volet = document.getElementById("volet");
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let D;
  try {
    const integre = document.getElementById("donnees"); // page ouverte par double-clic : les textes sont dedans
    if (integre) D = JSON.parse(integre.textContent);
    else {
      const r = await fetch(BASE + "enquetes.json" + V);
      if (!r.ok) throw new Error(r.status);
      D = await r.json();
    }
  } catch (err) {
    volet.textContent = "Impossible de charger les enquêtes. Recharge la page.";
    return;
  }
  const W = D.largeur, H = D.hauteur;

  // ---------------------------------------------------------------- carte
  // a : vue d'ensemble (toujours là) ; b, c : détails chargés seulement là où on regarde
  const NIVEAUX = [{ n: "a", z: 1 / 4, t: 2400 }, { n: "b", z: 1, t: 2400 }, { n: "c", z: 2, t: 2400 }];
  const ZMAX = 3;
  const tuiles = new Map();
  let x = 0, y = 0, z = 0.2, zmin = 0.1, attente = 0;
  plan.style.width = W + "px"; plan.style.height = H + "px";

  function poser(niv, i, j) {
    const cle = `${niv.n}_${i}_${j}`;
    if (tuiles.has(cle)) return;
    const im = new Image(), pas = niv.t / niv.z;
    im.alt = ""; im.draggable = false;
    im.style.cssText = `left:${i * pas}px;top:${j * pas}px;width:${Math.min(pas, W - i * pas)}px;height:${Math.min(pas, H - j * pas)}px;z-index:${NIVEAUX.indexOf(niv)}`;
    im.src = `${BASE}tuiles/${cle}.webp${V}`;
    plan.appendChild(im);
    tuiles.set(cle, im);
  }
  function charger() {
    const besoin = z * Math.min(devicePixelRatio || 1, 2);
    const k = besoin <= 0.3 ? 0 : besoin <= 1.15 ? 1 : 2;
    const garder = new Set(["a_0_0"]);
    if (k) {
      const niv = NIVEAUX[k], pas = niv.t / niv.z;
      const i0 = Math.max(0, Math.floor(-x / z / pas)), i1 = Math.min(Math.ceil(W / pas) - 1, Math.floor((vue.clientWidth - x) / z / pas));
      const j0 = Math.max(0, Math.floor(-y / z / pas)), j1 = Math.min(Math.ceil(H / pas) - 1, Math.floor((vue.clientHeight - y) / z / pas));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { poser(niv, i, j); garder.add(`${niv.n}_${i}_${j}`); }
    }
    // on libère la mémoire des tuiles loin de l'écran, une fois les nouvelles prêtes
    if (tuiles.size > 14) for (const [cle, im] of tuiles) if (!garder.has(cle)) { im.remove(); tuiles.delete(cle); }
  }
  function appliquer() {
    z = Math.min(ZMAX, Math.max(zmin, z));
    const vw = vue.clientWidth, vh = vue.clientHeight, lw = W * z, lh = H * z;
    x = lw <= vw ? (vw - lw) / 2 : Math.min(0, Math.max(vw - lw, x));
    y = lh <= vh ? (vh - lh) / 2 : Math.min(0, Math.max(vh - lh, y));
    plan.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    plan.style.setProperty("--loupe", 1 / z); // les jetons gardent la même taille à l'écran
    clearTimeout(attente);
    attente = setTimeout(charger, 90);
  }
  // au départ : toute la carte sur ordinateur ; sur téléphone, une carte qui remplit l'écran
  const petit = matchMedia("(max-width: 820px), (max-height: 520px)");
  let depart = false;
  function debut() {
    toutVoir();
    if (petit.matches) zoomer(Math.max(vue.clientWidth / W, vue.clientHeight / H) / z, ...milieu());
    depart = true;
  }
  function mesurer() { zmin = Math.min(vue.clientWidth / W, vue.clientHeight / H); }
  function toutVoir() { arreter(); mesurer(); z = zmin; x = (vue.clientWidth - W * z) / 2; y = (vue.clientHeight - H * z) / 2; appliquer(); }
  function zoomer(f, px, py) {
    const nz = Math.min(ZMAX, Math.max(zmin, z * f));
    x = px - (px - x) * (nz / z); y = py - (py - y) * (nz / z); z = nz; appliquer();
  }
  const milieu = () => [vue.clientWidth / 2, vue.clientHeight / 2];
  let vol = 0;
  function arreter() { cancelAnimationFrame(vol); depart = false; }
  function aller(cx, cy, nz) {
    arreter();
    nz = Math.max(zmin, nz);
    const [mx, my] = milieu();
    const c0 = [(mx - x) / z, (my - y) / z, z], t0 = performance.now(), duree = calme ? 1 : 900;
    (function pas(t) {
      const q = Math.min(1, Math.max(0, (t - t0) / duree)), e = q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
      z = c0[2] * (nz / c0[2]) ** e;
      x = mx - (c0[0] + (cx - c0[0]) * e) * z; y = my - (c0[1] + (cy - c0[1]) * e) * z;
      appliquer();
      if (q < 1) vol = requestAnimationFrame(pas);
    })(t0);
  }

  vue.addEventListener("wheel", (e) => {
    e.preventDefault(); arreter();
    const r = vue.getBoundingClientRect();
    zoomer(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  const doigts = new Map();
  let ecart = 0, chemin = 0, multi = false;
  let modeJ = false, tenu = null; // mode « jetons » ouvert ; jeton sous le doigt
  vue.addEventListener("pointerdown", (e) => {
    arreter();
    try { vue.setPointerCapture(e.pointerId); } catch (_) { /* pointeur déjà relâché */ }
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (doigts.size === 1) { chemin = 0; multi = false; tenu = modeJ ? jetonSous(e) : null; } else { multi = true; tenu = null; }
    vue.classList.add("saisie");
  });
  vue.addEventListener("pointermove", (e) => {
    const a = doigts.get(e.pointerId);
    if (!a) return;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    chemin += Math.hypot(e.clientX - a[0], e.clientY - a[1]);
    if (tenu) { if (chemin >= 9) glisser(tenu, e); }
    else if (doigts.size === 1) { x += e.clientX - a[0]; y += e.clientY - a[1]; appliquer(); }
    else if (doigts.size === 2) {
      const [p, q] = [...doigts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), r = vue.getBoundingClientRect();
      if (ecart) zoomer(d / ecart, (p[0] + q[0]) / 2 - r.left, (p[1] + q[1]) / 2 - r.top);
      ecart = d;
    }
  });
  function lacher(e) {
    const etait = doigts.delete(e.pointerId);
    ecart = 0;
    if (doigts.size) return;
    vue.classList.remove("saisie");
    if (etait && e.type === "pointerup" && !multi && chemin < 9) {
      const r = vue.getBoundingClientRect();
      const cx = (e.clientX - r.left - x) / z, cy = (e.clientY - r.top - y) / z;
      if (tenu) enlever(tenu); else if (modeJ) placer(cx, cy); else toucher(cx, cy);
    } else if (tenu) garderJetons();
    tenu = null;
  }
  vue.addEventListener("pointerup", lacher);
  vue.addEventListener("pointercancel", lacher);
  vue.addEventListener("keydown", (e) => {
    const f = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
    if (f) { arreter(); x += f[0]; y += f[1]; appliquer(); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") zoomer(1.4, ...milieu());
    else if (e.key === "-") zoomer(1 / 1.4, ...milieu());
    else if (e.key === "0") toutVoir();
    else if (e.key === "Enter") { const [mx, my] = milieu(); (modeJ ? placer : toucher)((mx - x) / z, (my - y) / z); }
  });
  document.getElementById("zplus").onclick = () => { arreter(); zoomer(1.6, ...milieu()); };
  document.getElementById("zmoins").onclick = () => { arreter(); zoomer(1 / 1.6, ...milieu()); };
  document.getElementById("ztout").onclick = toutVoir;
  // quand on tourne le téléphone ou qu'on agrandit la carte, on garde le même endroit au centre
  let lv = vue.clientWidth, hv = vue.clientHeight;
  new ResizeObserver(() => {
    const nl = vue.clientWidth, nh = vue.clientHeight;
    if (!nl || !nh || (nl === lv && nh === hv)) return;
    const tout = z <= zmin * 1.001;
    x += (nl - lv) / 2; y += (nh - hv) / 2; lv = nl; hv = nh;
    if (depart) return debut();
    mesurer(); if (tout) z = zmin;
    appliquer();
  }).observe(vue);

  function rond(q, classe, r = q.r, cx = q.x, cy = q.y) {
    const d = document.createElement("div");
    d.className = "rond " + classe;
    d.style.cssText = `left:${cx}px;top:${cy}px;width:${2 * r}px;height:${2 * r}px;z-index:9`;
    plan.appendChild(d);
  }
  const effacer = () => plan.querySelectorAll(".rond").forEach((d) => d.remove());

  // ---------------------------------------------------------------- jetons de couleur
  // Tout se passe dans le navigateur : rien n'est envoyé, chaque joueur a ses propres jetons.
  const COULEURS = [["rouge", "#e02b2b"], ["orange", "#f08a00"], ["jaune", "#ffd21f"], ["vert", "#23a455"], ["bleu", "#1f77e0"], ["violet", "#8e44c9"]];
  const CLEJ = "brest-jetons-v1";
  const barre = document.getElementById("jetons"), bjetons = document.getElementById("bjetons");
  let jetons = [], retires = [], derniere = 0; // un jeton : [x, y, numéro de couleur]
  try { jetons = (JSON.parse(localStorage.getItem(CLEJ)) || []).filter((j) => COULEURS[j[2]]); } catch (_) { /* stockage indisponible */ }
  function garderJetons() { try { localStorage.setItem(CLEJ, JSON.stringify(jetons)); } catch (_) { /* idem */ } }
  function dessinerJetons() {
    plan.querySelectorAll(".jeton").forEach((d) => d.remove());
    for (const j of jetons) {
      const d = document.createElement("div");
      d.className = "jeton";
      d.style.cssText = `left:${j[0]}px;top:${j[1]}px;background:${COULEURS[j[2]][1]}`;
      plan.appendChild(d);
    }
  }
  function changerJetons() { garderJetons(); dessinerJetons(); dessinerBarre(); }
  function placer(cx, cy) {
    if (cx < 0 || cy < 0 || cx > W || cy > H) return;
    retires = []; jetons.push([Math.round(cx), Math.round(cy), derniere]); changerJetons();
  }
  function enlever(j) { retires = []; jetons = jetons.filter((k) => k !== j); changerJetons(); }
  function jetonSous(e) {
    const r = vue.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    return jetons.findLast((j) => Math.hypot(j[0] * z + x - px, j[1] * z + y - py) < 20) || null;
  }
  function glisser(j, e) {
    const r = vue.getBoundingClientRect();
    j[0] = Math.round(Math.min(W, Math.max(0, (e.clientX - r.left - x) / z)));
    j[1] = Math.round(Math.min(H, Math.max(0, (e.clientY - r.top - y) / z)));
    dessinerJetons();
  }
  function dessinerBarre() {
    const pions = COULEURS.map(([nom, c], k) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "choix"; b.title = nom; b.style.background = c;
      b.setAttribute("aria-label", `Jeton ${nom}`); b.setAttribute("aria-pressed", String(k === derniere));
      b.onclick = () => { derniere = k; dessinerBarre(); barre.querySelectorAll(".choix")[k].focus(); };
      return b;
    });
    const vider = document.createElement("button");
    vider.type = "button"; vider.className = "vider";
    vider.textContent = retires.length ? "Les remettre" : "Tout enlever";
    vider.disabled = !jetons.length && !retires.length;
    vider.onclick = () => { [jetons, retires] = retires.length ? [retires, []] : [[], jetons]; changerJetons(); };
    const mot = document.createElement("p");
    mot.textContent = "Touche la carte pour poser un jeton. Touche un jeton pour l'enlever, glisse-le pour le déplacer.";
    barre.replaceChildren(mot, ...pions, vider);
  }
  bjetons.onclick = () => {
    modeJ = !modeJ; barre.hidden = !modeJ;
    bjetons.setAttribute("aria-expanded", String(modeJ)); bjetons.classList.toggle("actif", modeJ);
    if (modeJ) dessinerBarre();
  };
  dessinerJetons();

  // ---------------------------------------------------------------- enquêtes
  const CLE = "brest-enquetes-v1";
  let avance = {};           // id de l'enquête -> numéros des questions résolues, dans l'ordre où on les résout
  try { avance = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (_) { /* stockage indisponible */ }
  for (const [id, v] of Object.entries(avance)) if (!Array.isArray(v)) avance[id] = [...Array(v).keys()]; // ancien format : un nombre
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(avance)); } catch (_) { /* idem */ } };
  let cas = null, trouve = false, aide = 0, ici = 0; // ici : numéro de la question affichée

  function el(tag, attrs = {}, ...enfants) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === "onclick" ? (n.onclick = v) : n.setAttribute(k, v);
    n.append(...enfants);
    return n;
  }
  const bouton = (t, f, c = "bouton") => el("button", { class: c, type: "button", onclick: f }, t);
  const resolue = (c, i) => (avance[c.id] || []).includes(i);
  const faits = (c) => c.questions.filter((_, i) => resolue(c, i)).length;
  // la prochaine question pas encore résolue après i, en revenant au début s'il le faut (-1 s'il n'y en a plus)
  function suivante(i) {
    const n = cas.questions.length;
    for (let k = 1; k < n; k++) if (!resolue(cas, (i + k) % n)) return (i + k) % n;
    return -1;
  }
  function afficher(...n) { volet.replaceChildren(...n); volet.scrollTop = 0; agrandir(false); }

  // petits écrans : on peut cacher le volet pour chercher sur toute la surface, la question reste affichée
  const bascule = document.getElementById("bascule"), rappel = document.getElementById("rappel");
  function agrandir(oui) {
    document.body.classList.toggle("grand", oui);
    bascule.textContent = !oui ? "Carte en grand" : cas ? "Indices" : "Enquêtes";
    bascule.setAttribute("aria-expanded", String(!oui));
    rappel.textContent = cas && !trouve ? cas.questions[ici].question : "";
  }
  bascule.onclick = () => agrandir(!document.body.classList.contains("grand"));
  function pleinEcran() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }

  function menu() {
    cas = null; effacer();
    const finies = D.enquetes.filter((c) => faits(c) === c.questions.length).length;
    const liste = [];
    D.enquetes.forEach((c, k) => {
      if (!k || D.enquetes[k - 1].niveau !== c.niveau) liste.push(el("h3", { class: "niveau" }, c.niveau));
      const n = faits(c), t = c.questions.length;
      liste.push(el("button", { class: n === t ? "cas fini" : "cas", type: "button", onclick: () => ouvrir(c) },
        el("img", { src: `${BASE}icones/${c.icone}${V}`, alt: "" }),
        el("span", {}, el("strong", {}, `${k + 1}. ${c.titre}`), el("small", {}, n === t ? "Résolue" : n ? `${n} indices sur ${t}` : `${t} indices`))));
    });
    afficher(el("h2", {}, "Choisis une enquête"),
      el("p", {}, "Tout s'est passé sur cette carte, à différents moments. Zoome, retrouve les personnages et remonte l'histoire."),
      el("p", { class: "gris" }, finies ? `${finies} sur ${D.enquetes.length} résolues. ` : `${D.enquetes.length} affaires, de la plus simple à la plus folle.`),
      ...(document.fullscreenEnabled ? [el("div", { class: "actions mobile" }, bouton("Plein écran", pleinEcran))] : []),
      ...liste,
      ...[...document.querySelectorAll(".entete a")].map((a) => el("a", { class: "lien mobile", href: a.href }, a.textContent)));
  }
  function ouvrir(c) {
    cas = c;
    if (faits(c) === c.questions.length) return fin();
    if (faits(c)) return question(suivante(-1));
    effacer(); trouve = true;
    afficher(el("h2", {}, c.titre), el("p", { class: "question" }, c.intro),
      el("div", { class: "actions" }, bouton("Commencer", () => question(0), "bouton fort"), bouton("Autres enquêtes", menu)));
  }
  function points() {
    return el("div", { class: "points", role: "group", "aria-label": `${faits(cas)} indices trouvés sur ${cas.questions.length}` },
      ...cas.questions.map((_, i) => {
        const ok = resolue(cas, i), b = bouton("", () => (ok ? revoir(i) : question(i)), (ok ? "ok" : "") + (i === ici ? " ici" : ""));
        b.setAttribute("aria-label", `Question ${i + 1}${ok ? ", résolue" : ""}`); b.title = `Question ${i + 1}`;
        if (i === ici) b.setAttribute("aria-current", "step");
        return b;
      }));
  }
  function question(i) {
    ici = i; trouve = false; aide = 0; effacer(); dessinerQuestion();
  }
  function dessinerQuestion() {
    const q = cas.questions[ici];
    const n = [el("h2", {}, cas.titre), points(), el("p", { class: "question" }, q.question), el("p", { class: "gris" }, "Touche l'endroit sur la carte.")];
    if (aide) n.push(el("div", { class: "encadre" }, el("p", {}, q.indice)));
    const a = el("div", { class: "actions" });
    if (aide === 0) a.append(bouton("Un indice", () => { aide = 1; dessinerQuestion(); }));
    if (aide === 1) a.append(bouton("Montrer le quartier", () => {
      aide = 2; dessinerQuestion();
      const r = { "Très difficile": 800, "Diabolique": 950 }[cas.niveau] || 650, cx = q.x + (q.x % 7 - 3) * 110, cy = q.y + (q.y % 5 - 2) * 110;
      rond(q, "zone", r, cx, cy);
      aller(cx, cy, Math.min(vue.clientWidth, vue.clientHeight) / (2.3 * r));
    }));
    if (aide === 2) a.append(bouton("Voir la réponse", () => gagner(q, false)));
    const apres = suivante(ici);
    a.append(apres < 0 ? bouton("Passer et lire l'histoire", fin) : bouton("Question suivante", () => question(apres)));
    a.append(bouton("Autres enquêtes", menu, "lien"));
    n.push(a);
    afficher(...n);
  }
  function toucher(cx, cy) {
    if (!cas || trouve) return;
    const q = cas.questions[ici];
    if (Math.hypot(cx - q.x, cy - q.y) <= Math.max(q.r * 1.1, (matchMedia("(pointer: coarse)").matches ? 22 : 14) / z)) return gagner(q, true);
    const d = el("div", { class: "rate" }, "Pas ici");
    d.style.left = x + cx * z + "px"; d.style.top = y + cy * z + "px";
    vue.appendChild(d);
    setTimeout(() => d.remove(), 1100);
  }
  function montrer(q) {
    effacer(); rond(q, "trouve");
    aller(q.x, q.y, Math.min(1.9, Math.min(vue.clientWidth, vue.clientHeight) / (q.r * 3)));
  }
  function gagner(q, seul) {
    if (!resolue(cas, ici)) { avance[cas.id] = [...(avance[cas.id] || []), ici]; sauver(); }
    reponse(q, seul ? "Bien vu ! " : "C'était là. ");
  }
  function revoir(i) { ici = i; reponse(cas.questions[i], ""); }
  function reponse(q, mot) {
    trouve = true; montrer(q);
    const apres = suivante(ici);
    afficher(el("h2", {}, cas.titre), points(), el("p", { class: "question" }, q.question),
      el("div", { class: "encadre bravo", role: "status" }, el("p", {}, el("b", {}, mot), q.reponse)),
      el("div", { class: "actions" }, bouton(apres < 0 ? "Toute l'histoire" : "Question suivante", apres < 0 ? fin : () => question(apres), "bouton fort")));
  }
  function fin() {
    trouve = true; effacer();
    for (const q of cas.questions) rond(q, "trouve");
    afficher(el("h2", {}, faits(cas) === cas.questions.length ? "Affaire résolue" : "Toute l'histoire"), el("p", {}, cas.morale),
      el("ol", { class: "recit" }, ...cas.recit.map((i, k) => el("li", {}, el("button", { type: "button", onclick: () => montrer(cas.questions[i]) }, `${k + 1}. ${cas.questions[i].reponse}`)))),
      el("div", { class: "actions" }, bouton("Autres enquêtes", menu, "bouton fort"), bouton("Rejouer", () => { delete avance[cas.id]; sauver(); ouvrir(cas); })));
    toutVoir();
  }

  poser(NIVEAUX[0], 0, 0);
  debut();
  menu();
})();
