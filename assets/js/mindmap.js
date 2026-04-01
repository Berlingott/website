/*
  =====================================================
  mindmap.js — Logique principale de la mind map 3D
  Dépendance : Three.js (chargé avant ce fichier)

  PLAN DU FICHIER :
    1. Données de la mind map
    2. Initialisation Three.js (scène, caméra, renderer)
    3. Création des sphères 3D
    4. Création des lignes de connexion
    5. Arbre de parenté + état de visibilité
    6. Synchronisation des étiquettes HTML
    7. Animation (flottement fluide)
    8. Gestion des clics
    9. Resize responsive
   10. Lancement
  =====================================================
*/


/* =====================================================
   BLOC 1 — DONNÉES DE LA MIND MAP

   Chaque noeud :
     id       : doit correspondre exactement au data-node HTML
     position : coordonnées 3D (x→droite, y→haut, z→vers toi)
     couleur  : hex Three.js
     rayon    : taille de la sphère invisible (pour le clic)
     url      : si présent, clic = ouvrir lien
     children : sous-noeuds (profondeur illimitée)
   ===================================================== */

const TREE = {
  id: 'root',
  position: { x: 0, y: 0, z: 0 },
  couleur: 0xffffff,
  rayon: 0.38,
  children: [

    /* ---- Hobbies ---- */
    {
      id: 'hobbies',
      position: { x: 0, y: -4, z: 0 },
      couleur: 0xf472b6, rayon: 0.26,
      children: [
        /* Photography */
        {
          id: 'Photography',
          position: { x: -4.5, y: -6, z: -0.5 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'MaGalerie',      position: { x: -6,   y: -7.5, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'galerie.html' },
            { id: 'instagram',      position: { x: -3,   y: -7.5, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://instagram.com/' },
            {
              id: 'BestArtistsPhoto',
              position: { x: -4.5, y: -8, z: -1 }, couleur: 0xfcd3e4, rayon: 0.12,
              children: [
                { id: 'BestArtistsPhoto1', position: { x: -7,   y: -9.5, z: -0.5 }, couleur: 0xfde8f0, rayon: 0.10, url: 'https://www.liamwong.com/' },
                { id: 'BestArtistsPhoto2', position: { x: -5.8, y: -10,  z: -1   }, couleur: 0xfde8f0, rayon: 0.10, url: 'http://www.toddhido.com/' },
                { id: 'BestArtistsPhoto3', position: { x: -4.5, y:-10.3, z: -0.5 }, couleur: 0xfde8f0, rayon: 0.10, url: 'https://www.sugimotohiroshi.com/artworks' },
                { id: 'BestArtistsPhoto4', position: { x: -3.2, y: -10,  z: -1   }, couleur: 0xfde8f0, rayon: 0.10, url: 'https://www.michaelkenna.com/imagearchive.php' },
                { id: 'BestArtistsPhoto5', position: { x: -2,   y: -9.5, z: -0.5 }, couleur: 0xfde8f0, rayon: 0.10, url: 'https://rinkokawauchi.com/en/articles/' },
              ]
            },
          ]
        },
        /* Film */
        {
          id: 'Film',
          position: { x: -3, y: -6.5, z: -1 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'letterboxd', position: { x: -3.5, y: -8, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://letterboxd.com/Berlingott/' },
          ]
        },
        /* Lecture */
        {
          id: 'Reading',
          position: { x: -1.5, y: -6.8, z: -0.5 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'goodreads', position: { x: -1.5, y: -8.5, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://www.goodreads.com/user/show/135985289-simon-duchesne' },
          ]
        },
        /* Boardgames */
        {
          id: 'Boardgames',
          position: { x: 0, y: -7, z: -1 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'boardgamegeek',        position: { x: -0.8, y: -8.8, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://boardgamegeek.com/profile/berlingott' },
            { id: 'boardgamegeekmygames', position: { x:  0.8, y: -8.8, z: -1   }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://boardgamegeek.com/collection/user/berlingott?subtype=boardgame&own=1&ff=1' },
          ]
        },
        /* Entrainement */
        {
          id: 'Training',
          position: { x: 1.5, y: -6.8, z: -0.5 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'hevy', position: { x: 2, y: -8.5, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://hevy.com/user/berlingot' },
          ]
        },
        /* Cuisine */
        {
          id: 'Cooking',
          position: { x: 3, y: -6.5, z: -1 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'ButterChicken', position: { x: 3.5, y: -8, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12 },
          ]
        },
        /* Cocktail */
        {
          id: 'Cocktail',
          position: { x: 4.5, y: -6, z: -0.5 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'WhiskeySour',   position: { x: 5.5, y: -7,   z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'OldFashioned',  position: { x: 6.5, y: -6.5, z: -1   }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'PaperPlane',    position: { x: 7.5, y: -6,   z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'RamosGinFizz',  position: { x: 7.5, y: -5,   z: -1   }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'CoffeeMartini', position: { x: 7.5, y: -4,   z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'MoscewMule',    position: { x: 7.5, y: -3,   z: -1   }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'PincheChivo',   position: { x: 7.5, y: -2,   z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'AssassinSerin', position: { x: 7.5, y: -1,   z: -1   }, couleur: 0xfcd3e4, rayon: 0.12 },
            { id: 'Vesper',        position: { x: 7.5, y:  0,   z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12 },
          ]
        },
        /* Mon jeu de cartes */
        {
          id: 'MyCardGame',
          position: { x: -6, y: -5.5, z: -0.5 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: 'mycardgame-yt', position: { x: -7.5, y: -6.5, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://www.youtube.com/@Berlingott' },
          ]
        },
        /* Impression 3D */
        {
          id: 'Impression3D',
          position: { x: 3, y: -7.5, z: -1 }, couleur: 0xfba4c8, rayon: 0.16,
          children: [
            { id: '3dprinting-yt', position: { x: 4, y: -9, z: -0.5 }, couleur: 0xfcd3e4, rayon: 0.12, url: 'https://www.thingiverse.com/Berlingot/designs' },
          ]
        },
      ]
    },

    /* ---- Réseaux ---- */
    {
      id: 'Network',
      position: { x: 5, y: 2, z: 0 },
      couleur: 0x34d399, rayon: 0.26,
      children: [
        { id: 'linkedin', position: { x: 7,   y: 3.5, z: -0.5 }, couleur: 0x6ee7b7, rayon: 0.16, url: 'https://www.linkedin.com/in/simonduchesneca/' },
        { id: 'github',   position: { x: 7.5, y: 2,   z: -1   }, couleur: 0x6ee7b7, rayon: 0.16, url: 'https://github.com/berlingott' },
        { id: 'email',    position: { x: 7,   y: 0.5, z: -0.5 }, couleur: 0x6ee7b7, rayon: 0.16 },
      ]
    },

    /* ---- Profession ---- */
    {
      id: 'Profession',
      position: { x: 5, y: -1.5, z: 0 },
      couleur: 0xa78bfa, rayon: 0.26,
      children: [
        { id: 'pro-notes', position: { x: 7,   y: -0.5, z: -0.5 }, couleur: 0xc4b5fd, rayon: 0.16, url: 'https://obsidian.md/' },
        {
          id: 'skills',
          position: { x: 7.5, y: -2, z: -1 }, couleur: 0xc4b5fd, rayon: 0.16,
          children: [
            { id: 'res1', position: { x: 9, y: -2.5, z: -0.5 }, couleur: 0xddd6fe, rayon: 0.12, url: 'https://www.youtube.com/@AliAbdaal' },
          ]
        },
      ]
    },

    /* ---- Projets ---- */
    { id: 'project',     position: { x: -4, y: 2,    z: 0 }, couleur: 0xa78bfa, rayon: 0.26 },

    /* ---- Ce site ---- */
    { id: 'thiswebsite', position: { x: -4, y: -1.5, z: 0 }, couleur: 0xa78bfa, rayon: 0.26 },

  ]
};


/* =====================================================
   BLOC 2 — INITIALISATION THREE.JS
   ===================================================== */

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 8;

/* Cible de la caméra — la boucle d'animation fait un lerp vers ces valeurs */
let cibleX = 0;
let cibleY = 0;
let cibleZ = 8;

const canvas     = document.getElementById('bg');
const isFirefox  = navigator.userAgent.toLowerCase().includes('firefox');

const rendererOptions = {
  canvas,
  antialias: !isFirefox,
  alpha:     true,
  failIfMajorPerformanceCaveat: false,
};
if (!isFirefox) rendererOptions.powerPreference = 'default';

let renderer;
try {
  renderer = new THREE.WebGLRenderer(rendererOptions);
} catch (e) {
  const msg = document.createElement('div');
  msg.style.cssText = 'position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#f1f5f9;font-family:sans-serif;';
  msg.innerHTML = '<div style="font-size:22px;font-weight:500">Simon Duchesne</div>'
    + '<div style="font-size:13px;color:rgba(241,245,249,0.4)">WebGL non disponible.<br>Dans Firefox : Paramètres → Général → activer l\'accélération matérielle.</div>';
  document.body.appendChild(msg);
  throw e;
}
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));


/* =====================================================
   BLOC 3 — ÉCLAIRAGE
   ===================================================== */

scene.add(new THREE.AmbientLight(0xffffff, 0.4));

const pointLight1 = new THREE.PointLight(0xa78bfa, 2.5, 30);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x34d399, 1.8, 30);
pointLight2.position.set(-5, -3, 3);
scene.add(pointLight2);

const pointLight3 = new THREE.PointLight(0xf472b6, 1.5, 30);
pointLight3.position.set(0, -5, 2);
scene.add(pointLight3);


/* =====================================================
   BLOC 4 — CRÉATION DES SPHÈRES (récursif)
   ===================================================== */

const spheres     = new Map();
const labelsMap   = new Map();
const nodesData   = new Map();
const floatParams = new Map();

document.querySelectorAll('.label').forEach(el => {
  labelsMap.set(el.dataset.node, el);
});

function creerSpheres(noeud) {
  const geo = new THREE.SphereGeometry(noeud.rayon, 32, 32);
  const mat = new THREE.MeshStandardMaterial({
    color:       noeud.couleur,
    metalness:   0.15,
    roughness:   0.08,
    transparent: true,
    opacity:     0,
  });

  const sphere = new THREE.Mesh(geo, mat);
  sphere.position.set(noeud.position.x, noeud.position.y, noeud.position.z);
  sphere.userData.id  = noeud.id;
  sphere.userData.url = noeud.url || null;

  scene.add(sphere);
  spheres.set(noeud.id, sphere);
  nodesData.set(noeud.id, noeud);

  floatParams.set(noeud.id, {
    vitesseX: 0.28 + Math.random() * 0.35,
    vitesseY: 0.22 + Math.random() * 0.30,
    vitesseZ: 0.18 + Math.random() * 0.25,
    phaseX:   Math.random() * Math.PI * 2,
    phaseY:   Math.random() * Math.PI * 2,
    phaseZ:   Math.random() * Math.PI * 2,
    ampX:     0.10 + Math.random() * 0.12,
    ampY:     0.10 + Math.random() * 0.12,
    ampZ:     0.06 + Math.random() * 0.08,
  });

  if (noeud.children) noeud.children.forEach(enfant => creerSpheres(enfant));
}

creerSpheres(TREE);


/* =====================================================
   BLOC 5 — LIGNES DE CONNEXION (récursif)

   On utilise "|" comme séparateur dans la clé
   pour éviter les conflits avec les IDs contenant "-"
   (ex: pro-notes, poke-yt, mycardgame-yt…)
   ===================================================== */

const lignes = new Map();

function creerLigne(parentId, enfantId) {
  const parent = nodesData.get(parentId);
  const enfant = nodesData.get(enfantId);

  const points = [
    new THREE.Vector3(parent.position.x, parent.position.y, parent.position.z),
    new THREE.Vector3(enfant.position.x, enfant.position.y, enfant.position.z),
  ];

  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.25 });

  const ligne = new THREE.Line(geo, mat);
  ligne.visible = false;
  scene.add(ligne);
  lignes.set(`${parentId}|${enfantId}`, ligne);
}

function creerLignesRecursif(noeud) {
  if (!noeud.children) return;
  noeud.children.forEach(enfant => {
    creerLigne(noeud.id, enfant.id);
    creerLignesRecursif(enfant);
  });
}

creerLignesRecursif(TREE);


/* =====================================================
   BLOC 6 — ARBRE DE PARENTÉ + ÉTAT DE VISIBILITÉ

   parentMap : id → parentId (construit une fois au démarrage)
   expanded  : Set des noeuds "ouverts" (montrant leurs enfants)

   Un noeud est visible si tous ses ancêtres sont dans expanded.
   ===================================================== */

const parentMap = new Map();

function buildParentMap(noeud, parentId) {
  if (parentId !== null) parentMap.set(noeud.id, parentId);
  if (noeud.children) noeud.children.forEach(c => buildParentMap(c, noeud.id));
}

buildParentMap(TREE, null);

const expanded = new Set();

function estVisible(id) {
  if (id === 'root') return true;
  const parentId = parentMap.get(id);
  if (parentId === undefined) return false;
  return expanded.has(parentId) && estVisible(parentId);
}

function majVisibilite() {
  nodesData.forEach((_noeud, id) => {
    if (id === 'root') return;

    const visible  = estVisible(id);
    const sphere   = spheres.get(id);
    const label    = labelsMap.get(id);
    const parentId = parentMap.get(id);
    const ligne    = lignes.get(`${parentId}|${id}`);

    if (sphere) sphere.visible = visible;
    if (label)  label.classList.toggle('visible', visible);
    if (ligne)  ligne.visible = visible;
  });
}

/* État initial : seul le noeud racine est visible */
const labelRacine = labelsMap.get('root');
if (labelRacine) labelRacine.classList.add('visible');
majVisibilite();


/* =====================================================
   BLOC 7 — SYNCHRONISATION DES ÉTIQUETTES HTML
   ===================================================== */

const vecteurTemp = new THREE.Vector3();

function syncEtiquettes() {
  spheres.forEach((sphere, id) => {
    const label = labelsMap.get(id);
    if (!label) return;

    vecteurTemp.copy(sphere.position);
    vecteurTemp.project(camera);

    label.style.left = `${ ( vecteurTemp.x * 0.5 + 0.5) * window.innerWidth  }px`;
    label.style.top  = `${ (-vecteurTemp.y * 0.5 + 0.5) * window.innerHeight }px`;
  });
}


/* =====================================================
   BLOC 8 — MISE À JOUR DES LIGNES (flottement)
   ===================================================== */

function majLignes() {
  lignes.forEach((ligne, cle) => {
    if (!ligne.visible) return;

    const sep          = cle.indexOf('|');
    const parentId     = cle.slice(0, sep);
    const enfantId     = cle.slice(sep + 1);
    const sphereParent = spheres.get(parentId);
    const sphereEnfant = spheres.get(enfantId);
    if (!sphereParent || !sphereEnfant) return;

    const positions = ligne.geometry.attributes.position.array;
    positions[0] = sphereParent.position.x;
    positions[1] = sphereParent.position.y;
    positions[2] = sphereParent.position.z;
    positions[3] = sphereEnfant.position.x;
    positions[4] = sphereEnfant.position.y;
    positions[5] = sphereEnfant.position.z;

    ligne.geometry.attributes.position.needsUpdate = true;
  });
}


/* =====================================================
   BLOC 9 — BOUCLE D'ANIMATION
   ===================================================== */

function animer(temps) {
  requestAnimationFrame(animer);

  const t = temps * 0.001;

  spheres.forEach((sphere, id) => {
    const p  = floatParams.get(id);
    const nd = nodesData.get(id);

    sphere.position.x = nd.position.x + Math.sin(t * p.vitesseX + p.phaseX) * p.ampX;
    sphere.position.y = nd.position.y + Math.sin(t * p.vitesseY + p.phaseY) * p.ampY;
    sphere.position.z = nd.position.z + Math.cos(t * p.vitesseZ + p.phaseZ) * p.ampZ;

    sphere.rotation.y += 0.003;
    sphere.rotation.x += 0.001;
  });

  /* Lerp caméra vers la cible (0.07 = vitesse d'approche) */
  camera.position.x += (cibleX - camera.position.x) * 0.07;
  camera.position.y += (cibleY - camera.position.y) * 0.07;
  camera.position.z += (cibleZ - camera.position.z) * 0.07;

  majLignes();
  syncEtiquettes();
  renderer.render(scene, camera);
}


/* =====================================================
   BLOC 10 — PANELS EXPLICATIFS
   ===================================================== */

const PANELS = {
  thiswebsite: {
    title: 'Ce site',
    html: `
      <p>« L'âme se colore de la couleur de ses pensées. » - Marcus Aurelius, Meditations, Livre V, §16</p>
      <p>Nous sommes le produit de ce que nous lisons, regardons et apprenons.</p>
      <p>Le moyen le plus honnête de comprendre quelqu'un n'est pas ce qu'il dit, mais ce qu'il retient.</p>
      <p>Ce site est donc construit comme un ensemble de notes et de références : Cela me semblait être un bon moyen de me présenter.</p>
      <p>J'ai toujours pris des notes sur tout — même si la majorité existent sur papier. Ce que vous voyez ici n'est qu'une partie, mais c'est la plus accessible.</p>
    `,
  },
   WhiskeySour: {
    title: 'Whiskey Sour',
    html: `
     <p>Ajouter au shaker:<br>
     Glace<br>
     1½ Oz scotch<br>
     ¾ Oz Sirop simple<br>
     ⅓ Oz Blanc d'œuf<br>
     ¾ Oz Sirop simple<br>
     1 Oz jus de citron</p>

     <p>Filtrer</p>
     
     <p>Server sur glace et garnir d'une cerise.</p>
    `,
  },
   OldFashioned: {
    title: 'Old Fashioned',
    html: `
      <p>Ajouter au verre:<br>
        Glace<br>
        1 Oz sirop simple<br>
        2 Oz whisky<br>
        3 splash de bitter Angostura</p>

        <p>Mélanger à la cuillère</p>
 
        <p>Garnir d'un grand zeste d'orange.</p>
    `,
  },
   PaperPlane: {
    title: 'Paper Plane',
html: `
 <p>Ajouter au shaker:<br>
 Glace<br>
 ½ Oz bourbon<br>
 ½ Oz amaro<br>
 ½ Oz Aperol<br>
 ½ Oz jus de citron</p>

 <p>Filtrer</p>
 
 <p>Servir dans un verre refroidi.</p>
    `,
  },
   RamosGinFizz: {
    title: 'Ramos Gin Fizz',
html: `
 <p>Refroidir un verre Collins</p>

 <p>Ajouter au shaker:<br>
 Glace<br>
 ½ Oz jus de lime<br>
 ½ Oz jus de citron<br>
 1 Oz sirop simple<br>
 2 Oz gin<br>
 1 Oz crème 35%</p>

 <p>Shaker 20 sec</p>

 <p>Ajouter:<br>
 1 blanc d'œuf</p>

 <p>Shaker sans glace 20 sec</p>

 <p>Servir dans le verre Collins refroidi</p>

 <p>Laisser décanter 30 sec puis verser au centre:<br>
 2 Oz d'eau pétillante</p>
    `,
  },
   AssassinSerin: {
    title: 'Assassin Serin',
html: `
 <p>Ajouter au verre:<br>
 Glace<br>
 1 dash absinthe<br>
 3 dash bitter à l'orange<br>
 ½ Oz jus d'orange<br>
 1½ Oz curaçao bleu<br>
 1 Oz sirop simple</p>

 <p>Mélanger à la cuillère</p>
 
 <p>Allonger avec:<br>
 1 bière agrume blanche (1994)</p>
    `,
  },
   PincheChivo: {
    title: 'Pinche Chivo',
html: `
 <p>Ajouter au verre:<br>
 Glace<br>
 3 tranches de concombres brouillés<br>
 2 Oz tequila blanche<br>
 ¾ Oz vermouth sec<br>
 ½ Oz sirop d'agave dilué<br>
 ¾ Oz jus de lime</p>

 <p>Mélanger à la cuillère</p>
    `,
  },
  MoscewMule: {
    title: 'Moscow Mule',
html: `
 <p>Ajouter au shaker:<br>
 Glace<br>
 2 Oz vodka (ou autre spiritueux)<br>
 1 Oz jus de lime<br>
 1½ Oz sirop de gingembre épicé maison</p>

 <p>Filtrer</p>

 <p>Ajouter:<br>
 Eau gazéifiée</p>
    `,
  },
  CoffeeMartini: {
   title: 'Martini au Café',
html: `
 <p>Ajouter au shaker:<br>
 Glace<br>
 ½ Oz vodka<br>
 ½ Oz expresso<br>
 ½ Oz liqueur de café<br>
 ¼ Oz crème 35% (optionnel)</p>

 <p>Filtrer</p>

 <p>Garnir de 3 grains de café délicatement posés.</p>
    `,
  },
  Vesper: {
    title: 'Vesper',
html: `
 <p>Ajouter au verre à mélange:<br>
 Glace<br>
 3 Oz gin<br>
 1 Oz vodka<br>
 ½ Oz Lillet Blanc</p>

 <p>Mélanger à la cuillère</p>

 <p>Filtrer</p>

 <p>Garnir d'un zeste de citron.</p>
    `,
  },
  ButterChicken: {
    title: 'Butter Chicken',
html: `
 <p>Mariner le poulet:<br>
 1 tasse yogourt nature<br>
 1 CàS garam masala<br>
 1 CàS sel<br>
 1.5 lb poulet (morceaux)<br>
 Laisser reposer 30 min (ou idéalement toute la nuit)</p>

 <p>Saisir le poulet:<br>
 Dans une poêle avec huile<br>
 Colorer rapidement puis réserver</p>

 <p>Préparer la sauce:<br>
 1 oignon<br>
 Gingembre<br>
 Ail<br>
 Sel & poivre<br>
 2 c.à.t paprika<br>
 2 c.à.t cumin<br>
 1 CàS garam masala<br>
 1.5 c.à.t curcuma (optionnel)</p>

 <p>Ajouter:<br>
 Tomates concassées<br>
 Eau<br>
 Laisser réduire 5 - 8 min</p>

 <p>Remettre le poulet<br>
 Cuire 3 - 5 min</p>

 <p>Ajouter:<br>
 1 tasse crème<br>
 2 CàS beurre<br>
 Mélanger jusqu'à texture lisse</p>

 <p>Servir avec riz et coriandre.</p>
    `,
  },
};

const panelEl    = document.getElementById('panel');
const panelTitle = document.getElementById('panel-title');
const panelBody  = document.getElementById('panel-body');

function ouvrirPanel(id) {
  const contenu = PANELS[id];
  if (!contenu) return;
  panelTitle.textContent = contenu.title;
  panelBody.innerHTML    = contenu.html;
  panelEl.classList.add('open');
  panelEl.setAttribute('aria-hidden', 'false');
}

function fermerPanel() {
  panelEl.classList.remove('open');
  panelEl.setAttribute('aria-hidden', 'true');
}

document.getElementById('panel-close').addEventListener('click', fermerPanel);


/* =====================================================
   BLOC 11 — GESTION DES CLICS

   Priorité :
     1. URL → ouvre dans un nouvel onglet
     2. Panel → affiche le panel
     3. Noeud avec enfants → bascule ouvert/fermé
        (replier = ferme aussi tous les descendants)
   ===================================================== */

const raycaster = new THREE.Raycaster();
const souris    = new THREE.Vector2();

function replier(id) {
  expanded.delete(id);
  const noeud = nodesData.get(id);
  if (noeud && noeud.children) noeud.children.forEach(c => replier(c.id));
}

function centrerSur(id) {
  const noeud = nodesData.get(id);
  if (!noeud) return;
  cibleX = noeud.position.x;
  cibleY = noeud.position.y;
}

function gererClic(id) {
  const noeud = nodesData.get(id);

  if (noeud && noeud.url) {
    window.open(noeud.url, '_blank', 'noopener,noreferrer');
    return;
  }

  centrerSur(id);

  if (PANELS[id]) {
    ouvrirPanel(id);
    return;
  }

  if (expanded.has(id)) {
    replier(id);
  } else {
    expanded.add(id);
  }

  majVisibilite();
}

/* ---- Drag pour déplacer la caméra ---- */
let dragActif   = false;
let dragDeplacement = false;
const posSourisDown = { x: 0, y: 0 };
const cibleDown     = { x: 0, y: 0 };

renderer.domElement.addEventListener('mousedown', (e) => {
  dragActif       = true;
  dragDeplacement = false;
  posSourisDown.x = e.clientX;
  posSourisDown.y = e.clientY;
  cibleDown.x     = cibleX;
  cibleDown.y     = cibleY;
  renderer.domElement.style.cursor = 'grabbing';
});

window.addEventListener('mousemove', (e) => {
  if (!dragActif) return;
  const dx = e.clientX - posSourisDown.x;
  const dy = e.clientY - posSourisDown.y;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragDeplacement = true;
  /* Facteur de conversion pixels → unités monde (dépend du zoom) */
  const facteur = cibleZ / 500;
  cibleX = cibleDown.x - dx * facteur;
  cibleY = cibleDown.y + dy * facteur;
});

window.addEventListener('mouseup', () => {
  dragActif = false;
  renderer.domElement.style.cursor = 'default';
});

/* ---- Zoom à la molette ---- */
renderer.domElement.addEventListener('wheel', (e) => {
  e.preventDefault();
  cibleZ = Math.max(3, Math.min(22, cibleZ + e.deltaY * 0.015));
}, { passive: false });

/* ---- Clic sur le canvas (sphères invisibles) — ignoré si c'était un drag ---- */
renderer.domElement.addEventListener('click', (e) => {
  if (dragDeplacement) return;

  souris.x =  (e.clientX / window.innerWidth)  * 2 - 1;
  souris.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(souris, camera);
  const meshes        = Array.from(spheres.values()).filter(s => s.visible);
  const intersections = raycaster.intersectObjects(meshes);

  if (intersections.length > 0) {
    gererClic(intersections[0].object.userData.id);
  }
});

/* Clic sur les étiquettes HTML */
labelsMap.forEach((label, id) => {
  label.addEventListener('click', () => gererClic(id));
});

/* Curseur pointeur si la sphère a une URL */
renderer.domElement.addEventListener('mousemove', (e) => {
  if (dragActif) return;
  souris.x =  (e.clientX / window.innerWidth)  * 2 - 1;
  souris.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(souris, camera);
  const meshes        = Array.from(spheres.values()).filter(s => s.visible);
  const intersections = raycaster.intersectObjects(meshes);

  renderer.domElement.style.cursor =
    (intersections.length > 0 && intersections[0].object.userData.url)
      ? 'pointer' : 'default';
});


/* =====================================================
   BLOC 12 — RESIZE RESPONSIVE
   ===================================================== */

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


/* =====================================================
   BLOC 13 — LANCEMENT
   ===================================================== */

animer(0);
