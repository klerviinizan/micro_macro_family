// Visionneuse : déplacement à la souris / au doigt, zoom molette / pincement / boutons.
(function () {
  const ZMAX = 8;
  let W = 2400, H = 1400; // remplacés par la vraie taille de la carte au chargement
  const vue = document.getElementById("vue");
  const plan = document.getElementById("plan");
  let x = 0, y = 0, z = 1, zmin = 0.2;

  function limiter() {
    const vw = vue.clientWidth, vh = vue.clientHeight;
    z = Math.min(ZMAX, Math.max(zmin, z));
    const lw = W * z, lh = H * z;
    // Carte centrée si plus petite que l'écran, sinon on ne sort pas des bords.
    x = lw <= vw ? (vw - lw) / 2 : Math.min(0, Math.max(vw - lw, x));
    y = lh <= vh ? (vh - lh) / 2 : Math.min(0, Math.max(vh - lh, y));
  }
  function appliquer() {
    limiter();
    plan.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
  }
  function toutVoir() {
    zmin = Math.min(vue.clientWidth / W, vue.clientHeight / H);
    z = zmin; appliquer();
  }
  // Zoom en gardant fixe le point (px, py) de l'écran.
  function zoomer(facteur, px, py) {
    const nz = Math.min(ZMAX, Math.max(zmin, z * facteur));
    x = px - (px - x) * (nz / z);
    y = py - (py - y) * (nz / z);
    z = nz; appliquer();
  }
  function centreEcran() { return [vue.clientWidth / 2, vue.clientHeight / 2]; }

  // Molette
  vue.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = vue.getBoundingClientRect();
    zoomer(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // Glisser + pincer (pointer events)
  const pointeurs = new Map();
  let distAvant = 0;
  vue.addEventListener("pointerdown", (e) => {
    vue.setPointerCapture(e.pointerId);
    pointeurs.set(e.pointerId, [e.clientX, e.clientY]);
    vue.classList.add("saisie");
  });
  vue.addEventListener("pointermove", (e) => {
    if (!pointeurs.has(e.pointerId)) return;
    const [ax, ay] = pointeurs.get(e.pointerId);
    pointeurs.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointeurs.size === 1) {
      x += e.clientX - ax; y += e.clientY - ay; appliquer();
    } else if (pointeurs.size === 2) {
      const [p1, p2] = [...pointeurs.values()];
      const d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
      const r = vue.getBoundingClientRect();
      if (distAvant) zoomer(d / distAvant, (p1[0] + p2[0]) / 2 - r.left, (p1[1] + p2[1]) / 2 - r.top);
      distAvant = d;
    }
  });
  function relacher(e) {
    pointeurs.delete(e.pointerId);
    distAvant = 0;
    if (!pointeurs.size) vue.classList.remove("saisie");
  }
  vue.addEventListener("pointerup", relacher);
  vue.addEventListener("pointercancel", relacher);

  // Double-clic : zoom avant
  vue.addEventListener("dblclick", (e) => {
    const r = vue.getBoundingClientRect();
    zoomer(2, e.clientX - r.left, e.clientY - r.top);
  });

  // Clavier : flèches pour bouger, + / - pour zoomer, 0 pour tout voir
  vue.addEventListener("keydown", (e) => {
    const pas = 80;
    const actions = {
      ArrowLeft: () => { x += pas; }, ArrowRight: () => { x -= pas; },
      ArrowUp: () => { y += pas; }, ArrowDown: () => { y -= pas; },
    };
    if (actions[e.key]) { actions[e.key](); appliquer(); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") zoomer(1.4, ...centreEcran());
    else if (e.key === "-") zoomer(1 / 1.4, ...centreEcran());
    else if (e.key === "0") toutVoir();
  });

  // Boutons
  document.getElementById("zoom-plus").onclick = () => zoomer(1.5, ...centreEcran());
  document.getElementById("zoom-moins").onclick = () => zoomer(1 / 1.5, ...centreEcran());
  document.getElementById("zoom-reset").onclick = toutVoir;

  // Liste des scènes à trouver
  const liste = document.getElementById("liste");
  const btnListe = document.getElementById("btn-liste");
  btnListe.onclick = () => {
    liste.hidden = !liste.hidden;
    btnListe.setAttribute("aria-expanded", String(!liste.hidden));
  };

  // Clic sur une énigme : une fiche s'ouvre avec le nom et l'image de la solution.
  const fiche = document.getElementById("fiche");
  const btnCarte = document.getElementById("fiche-carte");
  let cible = null;
  liste.addEventListener("click", (e) => {
    const b = e.target.closest("button.enigme");
    if (!b) return;
    document.getElementById("fiche-titre").textContent = b.dataset.titre;
    document.getElementById("fiche-indice").textContent = b.dataset.indice;
    const img = document.getElementById("fiche-image");
    img.src = b.dataset.image;
    img.alt = "Solution : " + b.dataset.titre;
    cible = b.dataset.x !== undefined ? [+b.dataset.x, +b.dataset.y] : null;
    btnCarte.hidden = !cible;
    fiche.showModal();
  });
  document.getElementById("fiche-fermer").onclick = () => fiche.close();
  fiche.addEventListener("click", (e) => { if (e.target === fiche) fiche.close(); }); // clic à côté

  // « Voir sur la carte » : on ferme la fiche, on zoome dessus et on l'entoure.
  btnCarte.onclick = () => {
    if (!cible) return;
    const [sx, sy] = cible;
    fiche.close();
    z = Math.max(zmin, 3);
    x = vue.clientWidth / 2 - sx * z;
    y = vue.clientHeight / 2 - sy * z;
    appliquer();
    let rond = plan.querySelector(".repere");
    if (!rond) {
      rond = document.createElement("div");
      rond.className = "repere";
      plan.appendChild(rond);
    }
    rond.style.left = sx + "px";
    rond.style.top = sy + "px";
    liste.hidden = true; btnListe.setAttribute("aria-expanded", "false");
  };

  window.addEventListener("resize", () => {
    const etaitTout = z <= zmin + 1e-6;
    zmin = Math.min(vue.clientWidth / W, vue.clientHeight / H);
    if (etaitTout) z = zmin;
    appliquer();
  });

  // Chargement de la carte : une image SVG est insérée dans la page (pour garder
  // les polices), une image PNG / JPG est affichée telle quelle.
  function carteChargee(largeur, hauteur) {
    W = largeur; H = hauteur;
    plan.style.width = W + "px";
    plan.style.height = H + "px";
    toutVoir();
    // Écran en hauteur (téléphone) : on part d'une carte qui remplit la hauteur.
    if (vue.clientHeight > vue.clientWidth) zoomer(vue.clientHeight / H / z, ...centreEcran());
  }
  function erreur() { plan.innerHTML = '<p class="chargement">Impossible de charger la carte.</p>'; }

  const src = vue.dataset.src;
  if (/\.svg(\?|$)/i.test(src)) {
    fetch(src)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((texte) => {
        plan.innerHTML = texte;
        const svg = plan.querySelector("svg");
        const vb = svg.viewBox.baseVal;
        carteChargee(vb && vb.width ? vb.width : 2400, vb && vb.height ? vb.height : 1400);
      })
      .catch(erreur);
  } else {
    const img = new Image();
    img.alt = "Carte à fouiller du regard";
    img.draggable = false;
    img.onload = () => { plan.innerHTML = ""; plan.appendChild(img); carteChargee(img.naturalWidth, img.naturalHeight); };
    img.onerror = erreur;
    img.src = src;
  }

  toutVoir();
})();
