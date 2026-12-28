// L'ouverture, l'envol des neuf jaquettes et le launcher : une seule scène fixe,
// dessinée selon `u`, le défilement compté en hauteurs d'écran.
import { gerbeSur } from './etincelles.js';
import { $, $$, borne, calme, doux, freine, lance, mix, part, petit } from './outils.js';

// Centre et largeur de chaque jaquette dans la capture du launcher (1920 × 1080).
const CASES = [[530, 949, 79], [633, 949, 79], [1389.5, 949, 79], [736, 949, 79], [839.5, 949, 79], [947, 940, 88], [1063, 932, 96], [1179, 940, 88], [1286.5, 949, 79]];
const RANGS = [0, 1, 8, 2, 3, 4, 5, 6, 7]; // place dans l'arc, dans l'ordre du launcher
const POSE = 3.05; // le launcher est posé, premier texte affiché
const PAS = 0.62; // d'un écran du launcher au suivant

// Le voyage automatique : où en est `u` à chaque instant (en ms). Pente continue.
const TEMPS = [0, 600, 1150, 2400, 2900];
const LIEUX = [0, 1.18, 1.42, 2.3, POSE];
const PENTES = LIEUX.map((lieu, i) => {
  if (i === 0) return (LIEUX[1] / TEMPS[1]) * 1.5;
  if (i === LIEUX.length - 1) return 0;
  const avant = (lieu - LIEUX[i - 1]) / (TEMPS[i] - TEMPS[i - 1]);
  const apres = (LIEUX[i + 1] - lieu) / (TEMPS[i + 1] - TEMPS[i]);
  return (2 * avant * apres) / (avant + apres);
});
function lieuA(t) {
  if (t >= TEMPS[TEMPS.length - 1]) return POSE;
  const i = TEMPS.findLastIndex((debut) => t >= debut);
  const duree = TEMPS[i + 1] - TEMPS[i];
  const x = (t - TEMPS[i]) / duree;
  const [x2, x3] = [x * x, x * x * x];
  return (2 * x3 - 3 * x2 + 1) * LIEUX[i] + (x3 - 2 * x2 + x) * duree * PENTES[i]
    + (3 * x2 - 2 * x3) * LIEUX[i + 1] + (x3 - x2) * duree * PENTES[i + 1];
}

export function demarre() {
  const scene = $('.scene');
  const plateau = $('.plateau');
  const video = $('.ouv-video');
  const ouverture = $('.ouverture');
  const contenu = $('.ouverture .large');
  const bas = $('.bas');
  const passer = $('.passer');
  const voile = $('.voile');
  const lueur = $('.lueur');
  const envol = $('.envol');
  const fenetre = $('.fen');
  const ecrans = $$('.fen > *');
  const jaquettes = $$('.vol').map((element, i) => ({ element, place: CASES[i], rang: RANGS[i], posee: false }));
  const etapes = $('.etapes');
  const textes = $$('.et');
  const onglets = $$('.pas button');

  // Sur un petit écran, rien n'est collé ni animé : la feuille de style pose tout à la suite.
  const dessines = [ouverture, contenu, bas, envol, fenetre, etapes, video, ...ecrans, ...textes, ...jaquettes.map((j) => j.element)];
  let W, H, L, J;
  let cible = 0; // où en est la page
  let u = 0; // où en est le dessin, qui la rattrape en douceur
  let tourne = false;
  let souris = { x: 0, y: 0 };
  let regard = { x: 0, y: 0 };
  let pauseVoulue = calme;

  const visible = (element, opacite) => {
    element.style.opacity = opacite;
    element.style.visibility = opacite <= 0.001 ? 'hidden' : 'visible';
  };

  function mesure() {
    W = plateau.clientWidth;
    H = petit.matches ? innerHeight : plateau.clientHeight;
    L = Math.min(1240, W * 0.55, ((H - 190) * 16) / 9);
    J = Math.min(176, W * 0.094, H * 0.25);
    plateau.style.setProperty('--L', `${L}px`);
    plateau.style.setProperty('--J', `${J}px`);
  }

  function joueVideo() {
    const cachee = u > 1.5;
    if (cachee && !video.paused) video.pause();
    else if (!cachee && video.paused && !pauseVoulue) video.play().catch(() => {});
  }

  function dessineOuverture() {
    const o = 1 - part(u, 0.05, 0.5);
    visible(ouverture, o);
    visible(bas, 1 - part(u, 0.02, 0.25));
    if (!calme) {
      contenu.style.transform = `translateY(${-(1 - o) * 70}px)`;
      video.style.transform = `scale(${1 + part(u, 0, 1.4) * 0.16})`;
    }
    voile.style.opacity = part(u, 0.15, 1.15) * 0.94;
    lueur.style.opacity = part(u, 0.7, 1.7);
    visible(envol, doux(part(u, 0.75, 1.05)) * (1 - part(u, 1.55, 1.8)));
    if (!calme) envol.style.transform = `translateZ(${mix(-260, 0, part(u, 0.7, 1.2))}px)`;
  }

  function dessineFenetre(pose, fin) {
    const leve = calme ? 1 : lance(part(u, 1.4, 2.15));
    const penche = calme ? 0 : fin;
    const x = mix(0, W * 0.5 - L * 0.5 - W * 0.05, fin);
    const y = mix(H * 0.02, -H * 0.01, fin);
    const ry = mix(0, -15, penche) + regard.x * 5 * pose;
    const rx = mix(66, 0, leve) + mix(0, 5, penche) - regard.y * 4 * pose;
    visible(fenetre, calme ? part(u, 1.6, 1.9) : part(u, 1.4, 1.62));
    fenetre.style.transform = `translate3d(${x}px,${y + (1 - leve) * H * 0.62}px,${mix(-420, 0, leve)}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  // Du fond vers l'arc, puis de l'arc vers leur case du launcher.
  function dessineJaquettes(pose) {
    for (const jaquette of jaquettes) {
      const { element, place, rang } = jaquette;
      const k = rang - 4;
      const retard = ((rang * 5) % 9) * 0.045;
      const opacite = calme ? 0 : borne(Math.min(part(u, 0.16 + retard, 0.4 + retard), 1 - pose * 1.02));
      const range = lance(part(u, 1.5 + rang * 0.022, 2.06 + rang * 0.022));
      if (range >= 1 && !jaquette.posee && u < 2.3) gerbeSur(element, 14, 0.8);
      jaquette.posee = range >= 1;
      visible(element, opacite);
      if (!opacite) continue;
      const arrive = freine(part(u, 0.1 + retard, 1.02 + retard));
      const arc = { x: k * Math.min(W * 0.086, J * 1.02), y: H * 0.11 - k * k * H * 0.0035, z: k * k * 15 - 40, ry: -k * 9 };
      const loin = { x: Math.sin(rang * 2.4) * W * 0.55, y: Math.cos(rang * 1.7) * H * 0.55 - H * 0.1, z: -5200 };
      const vague = Math.sin(range * Math.PI);
      const x = mix(mix(loin.x, arc.x, arrive), (place[0] / 1920 - 0.5) * L, range);
      const y = mix(mix(loin.y, arc.y, arrive), (place[1] / 1080 - 0.5) * 0.5625 * L + H * 0.02, range) - vague * H * 0.1;
      const z = mix(mix(loin.z, arc.z, arrive), 1, range) + vague * 160;
      const ry = mix(mix(420 + k * 30, arc.ry, arrive), 0, range);
      const rz = mix(mix(k * 22, 0, arrive), 0, range);
      element.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${mix(1, (place[2] * L) / 1920 / J, range)})`;
    }
  }

  // Une pile : l'écran de devant s'en va, le suivant avance.
  function dessineEtapes(pose, fin) {
    const N = textes.length;
    const b = borne((u - POSE) / PAS, 0, N - 1);
    const depart = Math.min(N - 2, Math.floor(b));
    const s = depart + lance(part(b - depart, 0.3, 0.9));
    ecrans.forEach((element, i) => {
      if (i === 0) { visible(element, calme ? 0 : 1 - pose); return; }
      const d = i - 1 - s;
      let opacite;
      let place = '';
      if (calme) {
        opacite = borne(1 - Math.abs(d) * 1.6);
      } else if (d >= 0) {
        const n = Math.min(d, 3) * fin;
        opacite = (d > 3 ? 0 : d < 1 ? mix(1, 0.72, d) : 0.72 - (d - 1) * 0.24) * (i === 1 ? pose : fin);
        place = `translate3d(${n * L * 0.022}px,${-n * L * 0.05}px,${-n * 130}px)`;
      } else {
        opacite = borne(1 + d * 1.15);
        place = `translate3d(${d * L * 0.12}px,${-d * L * 0.42}px,${-d * 330}px) rotateX(${d * 38}deg)`;
      }
      element.style.transform = place;
      element.style.zIndex = 20 - i;
      visible(element, opacite);
    });
    visible(etapes, part(u, 2.6, 2.95));
    textes.forEach((element, i) => {
      const d = i - s;
      visible(element, borne(1 - Math.abs(d) * 2.4));
      element.style.transform = `translateY(calc(-50% + ${calme ? 0 : d * 90}px))`;
    });
    onglets.forEach((element, i) => element.setAttribute('aria-current', i === Math.round(s) && u > 2.5));
  }

  function dessine() {
    joueVideo();
    if (petit.matches) return;
    const pose = part(u, 2.26, 2.4);
    const fin = doux(part(u, 2.5, 2.98));
    dessineOuverture();
    dessineFenetre(pose, fin);
    dessineJaquettes(pose);
    dessineEtapes(pose, fin);
  }

  const debut = () => scene.getBoundingClientRect().top + scrollY;
  const lis = () => { cible = borne(-scene.getBoundingClientRect().top / H, 0, 20); };
  const recale = () => { lis(); u = cible; dessine(); };

  function boucle() {
    u += (cible - u) * (calme ? 1 : 0.2);
    regard.x += (souris.x - regard.x) * 0.08;
    regard.y += (souris.y - regard.y) * 0.08;
    const fini = Math.abs(cible - u) < 0.0006 && Math.abs(souris.x - regard.x) < 0.004 && Math.abs(souris.y - regard.y) < 0.004;
    if (fini) u = cible;
    dessine();
    tourne = !fini;
    if (tourne) requestAnimationFrame(boucle);
  }
  function reveille() {
    lis();
    if (petit.matches) { u = cible; dessine(); return; }
    if (u > 8 && cible > 8) { u = cible; return; } // la scène est loin au-dessus
    if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
  }

  // --- le voyage automatique -------------------------------------------------
  let voyage = 0; // numéro du voyage en cours, 0 si aucun
  let numero = 0;
  let parti = scrollY > H * 0.3;

  function mene(position, fini) {
    if (calme) { scrollTo(0, debut() + fini * H); return; }
    const moi = ++numero;
    const t0 = performance.now();
    voyage = moi;
    const image = (t) => {
      if (voyage !== moi) return;
      const v = position(Math.max(0, t - t0));
      scrollTo(0, debut() + v * H);
      if (v !== fini) requestAnimationFrame(image);
      else arrete();
    };
    image(t0);
  }
  function arrete() {
    voyage = 0;
    passer.hidden = true;
  }
  function vers(fini, duree) {
    const depart = (scrollY - debut()) / H;
    mene((t) => (t >= duree ? fini : mix(depart, fini, 0.5 - Math.cos((t / duree) * Math.PI) / 2)), fini);
  }
  /** Droit au launcher, là où il se trouve : un point de la scène, ou plus bas sur un petit écran. */
  const auLauncher = (duree) => {
    if (petit.matches) textes[0].scrollIntoView({ behavior: calme || duree < 2 ? 'instant' : 'smooth' });
    else vers(POSE, duree);
  };
  function envole() {
    if (petit.matches) { auLauncher(600); return; }
    const depart = (scrollY - debut()) / H;
    parti = true;
    mene((t) => Math.max(depart, lieuA(t)), POSE);
    passer.hidden = calme;
    gestes = { depuis: performance.now(), dernier: performance.now(), total: 0 };
  }
  /** Droit au launcher : l'envol ne retient jamais personne. */
  function saute() {
    passer.hidden = true;
    auLauncher(260);
  }
  passer.onclick = saute;

  // Le premier geste vers le bas lance l'envol ; un nouveau geste le passe. Une molette
  // libre ou un pavé tactile continue d'envoyer des événements après le geste : on ne
  // compte qu'un arrêt suivi d'une reprise, ou un défilement franc qui insiste.
  let gestes = { depuis: 0, dernier: 0, total: 0 };
  let dernierY = scrollY;
  const enVol = () => voyage && !passer.hidden;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (!petit.matches && !voyage && !parti && !calme && y > dernierY && y < H * 0.6) envole();
    if (y < 4 && y < dernierY) parti = false;
    dernierY = y;
    document.body.classList.toggle('dansscene', y < (petit.matches ? H * 0.3 : debut() + scene.offsetHeight - H * 0.6));
    reveille();
  }, { passive: true });
  addEventListener('wheel', (e) => {
    if (!voyage) return;
    if (e.deltaY < 0) { arrete(); return; }
    if (passer.hidden) return;
    const t = performance.now();
    const nouveau = t - gestes.dernier > 180;
    gestes.dernier = t;
    if (t - gestes.depuis < 250) return;
    gestes.total += e.deltaY * (e.deltaMode ? 30 : 1);
    if (nouveau || gestes.total > 350) saute();
  }, { passive: true });
  addEventListener('touchstart', (e) => {
    if (enVol() && !e.target.closest('.passer')) saute();
    else if (voyage) arrete();
  }, { passive: true });
  const DESCENDRE = ['ArrowDown', 'PageDown', ' '];
  addEventListener('keydown', (e) => {
    // Le navigateur ajouterait son propre défilement à celui du voyage.
    if (!petit.matches && !voyage && !parti && !calme && DESCENDRE.includes(e.key) && !e.target.closest('a, button, input, [tabindex]')) {
      e.preventDefault();
      envole();
      return;
    }
    if (!voyage || e.repeat) return;
    if (['ArrowUp', 'PageUp', 'Home', 'Tab'].includes(e.key)) arrete();
    else if (enVol() && [...DESCENDRE, 'End', 'Escape'].includes(e.key)) { e.preventDefault(); saute(); }
  });

  $('.suite').onclick = envole;
  onglets.forEach((onglet, i) => { onglet.onclick = () => vers(POSE + i * PAS, 600); });

  /** Un lien du menu va droit à sa section, sans traverser la scène. */
  document.addEventListener('click', (e) => {
    const lien = e.target.closest('a[href^="#"]');
    const section = lien && $(lien.getAttribute('href'));
    if (!section) return;
    e.preventDefault();
    arrete();
    parti = true;
    if ('envol' in lien.dataset) {
      auLauncher(1);
    } else if (section.closest('.plateau') || section === scene) {
      scrollTo({ top: 0, behavior: 'instant' });
      parti = false;
      recale();
    } else {
      section.scrollIntoView({ behavior: 'instant' });
      history.replaceState(null, '', lien.getAttribute('href'));
      recale();
    }
  });

  if (!calme && matchMedia('(hover: hover)').matches) {
    plateau.addEventListener('pointermove', (e) => {
      souris = { x: (e.clientX / W) * 2 - 1, y: (e.clientY / H) * 2 - 1 };
      reveille();
    });
  }
  const bouton = $('.pause');
  const montre = () => bouton.setAttribute('aria-pressed', pauseVoulue);
  bouton.onclick = () => {
    pauseVoulue = !pauseVoulue;
    if (pauseVoulue) video.pause();
    else video.play().catch(() => {});
    montre();
  };
  if (calme) { video.autoplay = false; video.pause(); }
  montre();

  addEventListener('resize', () => { mesure(); recale(); });
  petit.addEventListener('change', () => {
    arrete();
    dessines.forEach((element) => element.removeAttribute('style'));
    mesure();
    recale();
  });
  mesure();
  recale();
}
