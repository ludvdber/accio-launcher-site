// L'ouverture, puis le launcher posé à droite : une seule scène fixe,
// dessinée selon `u`, le défilement compté en hauteurs d'écran.
import { $, $$, borne, calme, doux, freine, lance, mix, part, petit } from './outils.js';

const POSE = 1.1; // le launcher est posé, premier texte affiché
const PAS = 0.62; // d'un écran du launcher au suivant

export function demarre() {
  const scene = $('.scene');
  const plateau = $('.plateau');
  const video = $('.ouv-video');
  const ouverture = $('.ouverture');
  const contenu = $('.ouverture .large');
  const bas = $('.bas');
  const voile = $('.voile');
  const lueur = $('.lueur');
  const fenetre = $('.fen');
  const ecrans = $$('.fen > *');
  const etapes = $('.etapes');
  const textes = $$('.et');
  const onglets = $$('.pas button');

  // Sur un petit écran, rien n'est collé ni animé : la feuille de style pose tout à la suite.
  const dessines = [ouverture, contenu, bas, fenetre, etapes, video, ...ecrans, ...textes];
  let W, H, L;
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
    plateau.style.setProperty('--L', `${L}px`);
  }

  function joueVideo() {
    const cachee = u > 1;
    if (cachee && !video.paused) video.pause();
    else if (!cachee && video.paused && !pauseVoulue) video.play().catch(() => {});
  }

  function dessineOuverture() {
    const o = 1 - part(u, 0.05, 0.45);
    visible(ouverture, o);
    visible(bas, 1 - part(u, 0.02, 0.25));
    if (!calme) {
      contenu.style.transform = `translateY(${-(1 - o) * 70}px)`;
      video.style.transform = `scale(${1 + part(u, 0, 1.4) * 0.16})`;
    }
    voile.style.opacity = part(u, 0.1, 0.8) * 0.94;
    lueur.style.opacity = part(u, 0.4, 1.1);
  }

  // Le launcher monte et se pose à droite, sans détour.
  function dessineFenetre() {
    const leve = calme ? 1 : freine(part(u, 0.45, 1.08));
    const x = W * 0.5 - L * 0.5 - W * 0.05;
    const y = -H * 0.01 + (1 - leve) * H * 0.5;
    const ry = (calme ? 0 : -15) + regard.x * 5 * leve;
    const rx = (calme ? 0 : 5) + (1 - leve) * 24 - regard.y * 4 * leve;
    visible(fenetre, part(u, 0.46, 0.72));
    fenetre.style.transform = `translate3d(${x}px,${y}px,0) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  // Une pile : l'écran de devant s'en va, le suivant avance.
  function dessineEtapes() {
    const N = textes.length;
    const b = borne((u - POSE) / PAS, 0, N - 1);
    const depart = Math.min(N - 2, Math.floor(b));
    const s = depart + lance(part(b - depart, 0.3, 0.9));
    ecrans.forEach((element, i) => {
      const d = i - s;
      let opacite;
      let place = '';
      if (calme) {
        opacite = borne(1 - Math.abs(d) * 1.6);
      } else if (d >= 0) {
        const n = Math.min(d, 3);
        opacite = d > 3 ? 0 : d < 1 ? mix(1, 0.72, d) : 0.72 - (d - 1) * 0.24;
        place = `translate3d(${n * L * 0.022}px,${-n * L * 0.05}px,${-n * 130}px)`;
      } else {
        opacite = borne(1 + d * 1.15);
        place = `translate3d(${d * L * 0.12}px,${-d * L * 0.42}px,${-d * 330}px) rotateX(${d * 38}deg)`;
      }
      element.style.transform = place;
      element.style.zIndex = 20 - i;
      visible(element, opacite);
    });
    visible(etapes, part(u, 0.8, 1.05));
    textes.forEach((element, i) => {
      const d = i - s;
      visible(element, borne(1 - Math.abs(d) * 2.4));
      element.style.transform = `translateY(calc(-50% + ${calme ? 0 : d * 90}px))`;
    });
    onglets.forEach((element, i) => element.setAttribute('aria-current', i === Math.round(s) && u > 0.8));
  }

  function dessine() {
    joueVideo();
    if (petit.matches) return;
    dessineOuverture();
    dessineFenetre();
    dessineEtapes();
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
  let sens = 1; // 1 vers le bas, -1 vers le haut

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
  const arrete = () => { voyage = 0; };
  function vers(fini, duree) {
    const depart = (scrollY - debut()) / H;
    sens = Math.sign(fini - depart);
    mene((t) => (t >= duree ? fini : mix(depart, fini, 0.5 - Math.cos((t / duree) * Math.PI) / 2)), fini);
  }
  /** Droit au launcher, là où il se trouve : un point de la scène, ou plus bas sur un petit écran. */
  const auLauncher = (duree) => {
    if (petit.matches) textes[0].scrollIntoView({ behavior: calme || duree < 2 ? 'instant' : 'smooth' });
    else vers(POSE, duree);
  };
  function envole() {
    auLauncher(900);
  }

  // Entre l'ouverture et le launcher, un geste mène d'un bout à l'autre, dans les deux sens.
  // Repartir dans l'autre sens ou toucher l'écran rend la main.
  let dernierY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    const lieu = (y - debut()) / H;
    if (!petit.matches && !voyage && !calme && y !== dernierY && lieu > 0.004 && lieu < POSE - 0.01) {
      if (y > dernierY) envole();
      else vers(0, 900);
    }
    dernierY = y;
    document.body.classList.toggle('dansscene', y < (petit.matches ? H * 0.3 : debut() + scene.offsetHeight - H * 0.6));
    reveille();
  }, { passive: true });
  addEventListener('wheel', (e) => { if (voyage && Math.sign(e.deltaY) !== sens) arrete(); }, { passive: true });
  addEventListener('touchstart', arrete, { passive: true });
  const DESCENDRE = ['ArrowDown', 'PageDown', ' '];
  addEventListener('keydown', (e) => {
    // Le navigateur ajouterait son propre défilement à celui du voyage.
    if (!petit.matches && !voyage && !calme && scrollY < 4 && DESCENDRE.includes(e.key) && !e.target.closest('a, button, input, [tabindex]')) {
      e.preventDefault();
      envole();
      return;
    }
    if (voyage && !e.repeat) arrete();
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
    if ('envol' in lien.dataset) {
      auLauncher(1);
    } else if (section.closest('.plateau') || section === scene) {
      scrollTo({ top: 0, behavior: 'instant' });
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
