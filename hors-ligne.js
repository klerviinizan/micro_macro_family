// Garde tout le jeu dans le téléphone : après la première ouverture, il marche sans internet.
const CACHE = "brest-a418dd1a52";
const FICHIERS = ["./", "appli.webmanifest", "appli/icone-180.png", "appli/icone-192.png", "appli/icone-512.png", "enquetes.css", "enquetes.js", "enquetes.json", "icones/bague.svg", "icones/baleine.svg", "icones/billet.svg", "icones/chute.svg", "icones/corbeau.svg", "icones/crepe.svg", "icones/egout.svg", "icones/evades.svg", "icones/fantome.svg", "icones/feu.svg", "icones/goeland.svg", "icones/homard.svg", "icones/jumelles.svg", "icones/kouign.svg", "icones/maire.svg", "icones/mariniere.svg", "icones/mouton.svg", "icones/ovni.svg", "icones/parapluie.svg", "icones/tableau.svg", "icones/thon.svg", "icones/tresor.svg", "icones/trophee.svg", "icones/ventouse.svg", "polices/lilita.woff2", "polices/nunito.woff2", "polices/polices.css", "tuiles/a_0_0.webp", "tuiles/b_0_0.webp", "tuiles/b_0_1.webp", "tuiles/b_0_2.webp", "tuiles/b_1_0.webp", "tuiles/b_1_1.webp", "tuiles/b_1_2.webp", "tuiles/b_2_0.webp", "tuiles/b_2_1.webp", "tuiles/b_2_2.webp", "tuiles/b_3_0.webp", "tuiles/b_3_1.webp", "tuiles/b_3_2.webp", "tuiles/c_0_0.webp", "tuiles/c_0_1.webp", "tuiles/c_0_2.webp", "tuiles/c_0_3.webp", "tuiles/c_0_4.webp", "tuiles/c_1_0.webp", "tuiles/c_1_1.webp", "tuiles/c_1_2.webp", "tuiles/c_1_3.webp", "tuiles/c_1_4.webp", "tuiles/c_2_0.webp", "tuiles/c_2_1.webp", "tuiles/c_2_2.webp", "tuiles/c_2_3.webp", "tuiles/c_2_4.webp", "tuiles/c_3_0.webp", "tuiles/c_3_1.webp", "tuiles/c_3_2.webp", "tuiles/c_3_3.webp", "tuiles/c_3_4.webp", "tuiles/c_4_0.webp", "tuiles/c_4_1.webp", "tuiles/c_4_2.webp", "tuiles/c_4_3.webp", "tuiles/c_4_4.webp", "tuiles/c_5_0.webp", "tuiles/c_5_1.webp", "tuiles/c_5_2.webp", "tuiles/c_5_3.webp", "tuiles/c_5_4.webp", "tuiles/c_6_0.webp", "tuiles/c_6_1.webp", "tuiles/c_6_2.webp", "tuiles/c_6_3.webp", "tuiles/c_6_4.webp", "tuiles/c_7_0.webp", "tuiles/c_7_1.webp", "tuiles/c_7_2.webp", "tuiles/c_7_3.webp", "tuiles/c_7_4.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "no-cache" })))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith("brest-") && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE)
      .then((c) => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }))
      .then((r) => r || fetch(e.request)),
  );
});
