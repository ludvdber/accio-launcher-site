// La poussière d'or : elle monte doucement, file avec le défilement, et des
// étincelles partent des jaquettes, de la pièce ou de la souris qui tient le clic.
import { $, $$, borne, calme, petit } from './outils.js';

const hasard = (a, b) => a + Math.random() * (b - a);
const MAX = 340;
let grains = [];
let etincelles = [];
let OR;
let ARGENT;

function lueur(couleur) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, `rgba(${couleur},1)`);
  g.addColorStop(0.22, `rgba(${couleur},.75)`);
  g.addColorStop(0.5, `rgba(${couleur},.16)`);
  g.addColorStop(1, `rgba(${couleur},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return c;
}

/** Une gerbe d'étincelles au point (x, y) de la fenêtre. */
export function gerbe(x, y, nombre, force = 1) {
  if (calme) return;
  for (let i = 0; i < nombre && etincelles.length < MAX; i++) {
    const angle = hasard(0, 6.3);
    const vitesse = hasard(20, 190) * force;
    etincelles.push({
      x, y, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse - 40 * force,
      age: 0, duree: hasard(0.45, 1.15), r: hasard(2, 6), image: Math.random() < 0.85 ? OR : ARGENT,
    });
  }
}

/** Une gerbe au centre d'un élément. */
export function gerbeSur(element, nombre, force) {
  const b = element.getBoundingClientRect();
  gerbe(b.left + b.width / 2, b.top + b.height / 2, nombre, force);
}

export function demarre() {
  if (calme) return;
  OR = lueur('240,196,80');
  ARGENT = lueur('205,208,232');
  const scene = $('.scene');
  const toile = document.createElement('canvas');
  toile.id = 'poussiere';
  toile.setAttribute('aria-hidden', 'true');
  document.body.append(toile);
  const x = toile.getContext('2d');
  let tenue = null;
  let largeur = 0;
  let hauteur = 0;
  let finScene = 0;

  const mesure = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    const change = innerWidth !== largeur;
    largeur = innerWidth;
    hauteur = innerHeight;
    finScene = petit.matches ? 0 : scene.offsetHeight - hauteur;
    toile.width = largeur * d;
    toile.height = hauteur * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    // Sur téléphone, la barre d'adresse change la hauteur sans arrêt : les grains restent.
    if (change) {
      grains = Array.from({ length: largeur < 769 ? 26 : 64 }, () => ({
        x: hasard(0, largeur), y: hasard(0, hauteur), z: hasard(0.35, 1), r: hasard(1.6, 5.4), v: hasard(9, 30),
        phase: hasard(0, 6.3), rythme: hasard(0.5, 1.6), a: hasard(0.3, 0.95), image: Math.random() < 0.7 ? OR : ARGENT,
      }));
    }
  };
  mesure();
  addEventListener('resize', mesure);

  addEventListener('pointerdown', (e) => {
    if (e.button || e.pointerType !== 'mouse' || !e.target.closest('.plateau, .fin') || e.target.closest('a, button')) return;
    e.preventDefault();
    document.body.classList.add('tient');
    tenue = { x: e.clientX, y: e.clientY };
    gerbe(tenue.x, tenue.y, 24, 1.4);
  });
  addEventListener('pointermove', (e) => { if (tenue) tenue = { x: e.clientX, y: e.clientY }; });
  for (const fin of ['pointerup', 'pointercancel', 'blur']) {
    addEventListener(fin, () => { tenue = null; document.body.classList.remove('tient'); });
  }

  let avant = 0;
  let defile = scrollY;
  let elan = 0;
  let force = 1;
  const image = (t) => {
    requestAnimationFrame(image);
    if (document.hidden) return;
    const dt = Math.min(0.05, (t - avant) / 1000);
    avant = t;
    elan += (borne(scrollY - defile, -90, 90) - elan) * 0.25;
    if (Math.abs(elan) < 0.05) elan = 0;
    defile = scrollY;
    // Rien ne bouge devant les textes : la poussière s'éteint à la sortie de la scène.
    force = borne(force + (defile < finScene ? dt : -dt) * 2);
    x.clearRect(0, 0, largeur, hauteur);
    x.globalCompositeOperation = 'lighter';
    if (force) for (const g of grains) {
      g.phase += g.rythme * dt;
      g.y -= g.v * g.z * dt + elan * g.z * 0.55;
      if (g.y < -20) { g.y = hauteur + 15; g.x = hasard(0, largeur); } else if (g.y > hauteur + 20) { g.y = -15; g.x = hasard(0, largeur); }
      const r = g.r * g.z * 1.5;
      const trainee = Math.abs(elan) * g.z * 1.5;
      x.globalAlpha = g.a * force * (0.65 + 0.35 * Math.sin(g.phase * 2.3));
      x.drawImage(g.image, g.x + Math.sin(g.phase) * 14 - r, g.y - r - trainee / 2, r * 2, r * 2 + trainee);
    }
    if (tenue) gerbe(tenue.x, tenue.y, 5);
    for (const e of etincelles) {
      e.age += dt;
      e.vy += 210 * dt;
      e.vx *= 0.985;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const vie = 1 - e.age / e.duree;
      if (vie <= 0) continue;
      const r = e.r * (0.5 + vie) * 1.6;
      x.globalAlpha = vie;
      x.drawImage(e.image, e.x - r, e.y - r, r * 2, r * 2);
    }
    etincelles = etincelles.filter((e) => e.age < e.duree);
    x.globalAlpha = 1;
  };
  requestAnimationFrame(image);

  // Le titre arrive lettre par lettre, chacune avec ses étincelles.
  if (scrollY < 9) $$('.mot i').forEach((lettre, n) => setTimeout(() => { if (scrollY < innerHeight * 0.4) gerbeSur(lettre, 7, 0.6); }, 120 + n * 45));
}
