/*
  galerie.js — Corridor de galerie infini
  Dépendance : Three.js

  PLAN :
    1. Données des œuvres
    2. Scène, caméra, renderer
    3. Géométrie du corridor
    4. Cadres et photos sur les murs
    5. Éclairage
    6. Audio (bruits de pas)
    7. Boucle d'animation + défilement
    8. Étiquette (titre + description)
    9. Resize
*/


/* =====================================================
   BLOC 1 — ŒUVRES
   Remplace les placeholders par tes vraies images.
   url  : chemin vers l'image (relatif à galerie.html)
   titre / desc : affichés en bas quand la photo est proche
   cote : 'gauche' ou 'droite'
   ===================================================== */

const OEUVRES = [
  { url: null, titre: 'Titre 1',  desc: 'Description de la première œuvre.',  cote: 'gauche' },
  { url: null, titre: 'Titre 2',  desc: 'Description de la deuxième œuvre.',  cote: 'droite' },
  { url: null, titre: 'Titre 3',  desc: 'Description de la troisième œuvre.', cote: 'gauche' },
  { url: null, titre: 'Titre 4',  desc: 'Description de la quatrième œuvre.', cote: 'droite' },
  { url: null, titre: 'Titre 5',  desc: 'Description de la cinquième œuvre.',  cote: 'gauche' },
  { url: null, titre: 'Titre 6',  desc: 'Description de la sixième œuvre.',   cote: 'droite' },
  { url: null, titre: 'Titre 7',  desc: 'Description de la septième œuvre.',  cote: 'gauche' },
  { url: null, titre: 'Titre 8',  desc: 'Description de la huitième œuvre.',  cote: 'droite' },
  { url: null, titre: 'Titre 9',  desc: 'Description de la neuvième œuvre.',  cote: 'gauche' },
  { url: null, titre: 'Titre 10', desc: 'Description de la dixième œuvre.',   cote: 'droite' },
];

/* Espacement entre les cadres sur l'axe Z */
const ESPACEMENT = 6;

/* Hauteur de la caméra (yeux) */
const HAUTEUR_CAM = 1.7;


/* =====================================================
   BLOC 2 — SCÈNE, CAMÉRA, RENDERER
   ===================================================== */

const scene  = new THREE.Scene();
scene.fog    = new THREE.Fog(0x0a0a0f, 8, 35);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.set(0, HAUTEUR_CAM, 0);

const canvas    = document.getElementById('bg');
const isFirefox = navigator.userAgent.toLowerCase().includes('firefox');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isFirefox,
  alpha: false,
  failIfMajorPerformanceCaveat: false,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;


/* =====================================================
   BLOC 3 — GÉOMÉTRIE DU CORRIDOR

   Le corridor est un long tunnel fermé.
   On utilise des PlaneGeometry pour chaque face.
   La longueur totale couvre toutes les œuvres + marge.
   ===================================================== */

const longueur  = OEUVRES.length * ESPACEMENT + 20;
const largeur   = 5;   // distance mur à mur
const hauteur   = 4;   // hauteur du plafond

const matMur = new THREE.MeshStandardMaterial({
  color: 0x1a1a24,
  roughness: 0.95,
  metalness: 0.0,
  side: THREE.BackSide,
});

/* On crée une boîte ouverte (BoxGeometry avec BackSide) */
const corridor = new THREE.Mesh(
  new THREE.BoxGeometry(largeur, hauteur, longueur),
  matMur
);
corridor.position.set(0, hauteur / 2, -(longueur / 2 - 2));
scene.add(corridor);

/* Sol avec couleur légèrement différente */
const matSol = new THREE.MeshStandardMaterial({ color: 0x111118, roughness: 1 });
const sol = new THREE.Mesh(new THREE.PlaneGeometry(largeur, longueur), matSol);
sol.rotation.x = -Math.PI / 2;
sol.position.set(0, 0, -(longueur / 2 - 2));
scene.add(sol);


/* =====================================================
   BLOC 4 — CADRES ET PHOTOS SUR LES MURS

   Chaque œuvre = un cadre (bord) + un plan (image).
   Les cadres alternent gauche/droite selon OEUVRES[i].cote.
   ===================================================== */

const loader    = new THREE.TextureLoader();
const cadres    = [];   // pour l'étiquette : { mesh, oeuvre, posZ }

/* Couleur placeholder selon l'index */
const COULEURS_PH = [0x2d2d3a, 0x2a2d35, 0x2d2a35, 0x2a352d, 0x352d2a];

OEUVRES.forEach((oeuvre, i) => {
  const posZ  = -(i * ESPACEMENT + 4);
  const xMur  = oeuvre.cote === 'gauche' ? -(largeur / 2 - 0.05) : (largeur / 2 - 0.05);
  const rotY  = oeuvre.cote === 'gauche' ?  Math.PI / 2 : -Math.PI / 2;

  /* Dimensions du cadre (proportion mixte portrait/paysage) */
  const estPaysage = i % 2 === 1;
  const w = estPaysage ? 1.8 : 1.2;
  const h = estPaysage ? 1.2 : 1.8;

  /* Bord du cadre */
  const matCadre = new THREE.MeshStandardMaterial({ color: 0xd4c5a9, metalness: 0.3, roughness: 0.6 });
  const cadreGeo = new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.06);
  const cadreMesh = new THREE.Mesh(cadreGeo, matCadre);
  cadreMesh.position.set(xMur, HAUTEUR_CAM, posZ);
  cadreMesh.rotation.y = rotY;
  scene.add(cadreMesh);

  /* Plan de l'image */
  let matPhoto;
  if (oeuvre.url) {
    const tex = loader.load(oeuvre.url);
    matPhoto  = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  } else {
    /* Placeholder : couleur unie + croix */
    matPhoto = new THREE.MeshStandardMaterial({
      color: COULEURS_PH[i % COULEURS_PH.length],
      roughness: 0.9,
    });
  }

  const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matPhoto);
  const offset    = oeuvre.cote === 'gauche' ? 0.04 : -0.04;
  photoMesh.position.set(xMur + offset, HAUTEUR_CAM, posZ);
  photoMesh.rotation.y = rotY;
  scene.add(photoMesh);

  cadres.push({ mesh: photoMesh, oeuvre, posZ });
});


/* =====================================================
   BLOC 5 — ÉCLAIRAGE

   Lumière ambiante faible + spots au plafond tous les ~6 unités.
   Chaque spot éclaire la zone d'un cadre.
   ===================================================== */

scene.add(new THREE.AmbientLight(0xffffff, 0.15));

OEUVRES.forEach((_, i) => {
  const posZ = -(i * ESPACEMENT + 4);

  const spot = new THREE.SpotLight(0xfff5e0, 2.5, 10, Math.PI / 5, 0.4, 1.5);
  spot.position.set(0, hauteur - 0.2, posZ);
  spot.target.position.set(
    _ .cote === 'gauche' ? -(largeur / 2 - 0.5) : (largeur / 2 - 0.5),
    HAUTEUR_CAM,
    posZ
  );
  scene.add(spot);
  scene.add(spot.target);
});

/* Petites lumières au sol pour ambiance */
for (let i = 0; i < OEUVRES.length * ESPACEMENT; i += 3) {
  const pt = new THREE.PointLight(0x3333aa, 0.3, 4);
  pt.position.set(0, 0.1, -i);
  scene.add(pt);
}


/* =====================================================
   BLOC 6 — AUDIO (bruits de pas)

   Approche par timestamp : on note l'heure du dernier pas
   et on attend l'intervalle calculé avant d'en jouer un autre.
   Cela évite le bug de reset d'intervalle à chaque frame.
   ===================================================== */

let audioCtx      = null;
let enMouvement   = false;
let dernierPasMs  = 0;
let intervallesPas = 600;   // ms entre deux pas

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
}

function jouerPas() {
  if (!audioCtx || audioCtx.state === 'suspended') return;

  const sr   = audioCtx.sampleRate;
  const dur  = 0.12;
  const buf  = audioCtx.createBuffer(1, sr * dur, sr);
  const data = buf.getChannelData(0);

  for (let i = 0; i < data.length; i++) {
    /* Deux composantes : impact grave + claquement court */
    const t    = i / sr;
    const env1 = Math.exp(-t / 0.03);   // grave, lent
    const env2 = Math.exp(-t / 0.008);  // claquement, rapide
    data[i]    = (Math.random() * 2 - 1) * (env1 * 0.7 + env2 * 0.3);
  }

  const src = audioCtx.createBufferSource();
  src.buffer = buf;

  const filtre = audioCtx.createBiquadFilter();
  filtre.type            = 'lowpass';
  filtre.frequency.value = 220;
  filtre.Q.value         = 1.2;

  const gain = audioCtx.createGain();
  gain.gain.value = 0.5;

  src.connect(filtre);
  filtre.connect(gain);
  gain.connect(audioCtx.destination);
  src.start();
}

function majPas(vitesse) {
  const absV = Math.abs(vitesse);
  enMouvement = absV > 0.003;
  if (!enMouvement) return;

  /* Intervalle : plus vite = plus court (entre 280ms et 650ms) */
  intervallesPas = Math.max(280, 650 - absV * 15000);

  const maintenant = performance.now();
  if (maintenant - dernierPasMs >= intervallesPas) {
    jouerPas();
    dernierPasMs = maintenant;
  }
}


/* =====================================================
   BLOC 7 — PLEIN ÉCRAN AU CLIC
   ===================================================== */

const overlayEl      = document.getElementById('overlay');
const overlayVisuel  = document.getElementById('overlay-visuel');
const overlayTitre   = document.getElementById('overlay-titre');
const overlayDesc    = document.getElementById('overlay-desc');
const raycasterGal   = new THREE.Raycaster();
const sourisGal      = new THREE.Vector2();
const photoMeshes    = cadres.map(c => c.mesh);

function ouvrirOverlay(cadre) {
  overlayVisuel.innerHTML = '';

  if (cadre.oeuvre.url) {
    const img   = document.createElement('img');
    img.src     = cadre.oeuvre.url;
    img.alt     = cadre.oeuvre.titre;
    overlayVisuel.appendChild(img);
  } else {
    const ph        = document.createElement('div');
    ph.className    = 'ph';
    ph.textContent  = 'placeholder';
    overlayVisuel.appendChild(ph);
  }

  overlayTitre.textContent = cadre.oeuvre.titre;
  overlayDesc.textContent  = cadre.oeuvre.desc;
  overlayEl.classList.add('open');
}

function fermerOverlay() {
  overlayEl.classList.remove('open');
}

document.getElementById('overlay-fermer').addEventListener('click', fermerOverlay);
overlayEl.addEventListener('click', (e) => {
  if (e.target === overlayEl) fermerOverlay();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fermerOverlay();
});

canvas.addEventListener('click', (e) => {
  if (overlayEl.classList.contains('open')) return;

  sourisGal.x =  (e.clientX / window.innerWidth)  * 2 - 1;
  sourisGal.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycasterGal.setFromCamera(sourisGal, camera);

  const hits = raycasterGal.intersectObjects(photoMeshes);
  if (hits.length > 0) {
    const idx = photoMeshes.indexOf(hits[0].object);
    if (idx !== -1) ouvrirOverlay(cadres[idx]);
  }
});

/* Curseur pointeur au survol d'une photo */
canvas.addEventListener('mousemove', (e) => {
  if (overlayEl.classList.contains('open')) return;
  sourisGal.x =  (e.clientX / window.innerWidth)  * 2 - 1;
  sourisGal.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycasterGal.setFromCamera(sourisGal, camera);
  const hits = raycasterGal.intersectObjects(photoMeshes);
  canvas.style.cursor = hits.length > 0 ? 'pointer' : 'default';
});


/* =====================================================
   BLOC 8 — DÉFILEMENT + BOUCLE D'ANIMATION
   ===================================================== */

let vitesseCam  = 0;
let cibleZ      = camera.position.z;

const Z_MIN = -(OEUVRES.length * ESPACEMENT + 2);
const Z_MAX = 0;

window.addEventListener('wheel', (e) => {
  if (overlayEl.classList.contains('open')) return;
  initAudio();
  e.preventDefault();
  cibleZ = Math.max(Z_MIN, Math.min(Z_MAX, cibleZ - e.deltaY * 0.025));
}, { passive: false });

/* =====================================================
   BLOC 9 — ÉTIQUETTE (titre + description)
   ===================================================== */

const labelEl   = document.getElementById('photo-label');
const labelTitre = document.getElementById('label-titre');
const labelDesc  = document.getElementById('label-desc');
let   dernierIdx = -1;

function majEtiquette() {
  /* Trouve le cadre le plus proche de la caméra */
  let plusProche = null;
  let distMin    = Infinity;

  cadres.forEach((c, i) => {
    const dist = Math.abs(camera.position.z - c.posZ);
    if (dist < distMin) { distMin = dist; plusProche = i; }
  });

  if (plusProche !== null && distMin < 3) {
    if (plusProche !== dernierIdx) {
      dernierIdx        = plusProche;
      const o           = cadres[plusProche].oeuvre;
      labelTitre.textContent = o.titre;
      labelDesc.textContent  = o.desc;
    }
    labelEl.classList.add('visible');
  } else {
    labelEl.classList.remove('visible');
    dernierIdx = -1;
  }
}

/* =====================================================
   BLOC 10 — BOUCLE D'ANIMATION
   ===================================================== */

function animer() {
  requestAnimationFrame(animer);

  /* Lerp position Z */
  const precedent  = camera.position.z;
  camera.position.z += (cibleZ - camera.position.z) * 0.08;
  vitesseCam        = camera.position.z - precedent;

  majPas(vitesseCam);
  majEtiquette();

  renderer.render(scene, camera);
}


/* =====================================================
   BLOC 8 — RESIZE
   ===================================================== */

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


/* =====================================================
   BLOC 9 — LANCEMENT
   ===================================================== */

animer();
