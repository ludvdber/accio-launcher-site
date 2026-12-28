// Avant / après : quelques scènes, un trait à glisser entre les deux images.
import { $, $$, aLApproche, borne } from './outils.js';

const charge = (adresse) => {
  const image = new Image();
  image.src = adresse;
  return image.decode().catch(() => {}); // une image absente laisse l'aperçu
};

export function demarre() {
  const section = $('.comparaison');
  const glissiere = $('#glissiere');
  const avant = $('.avant', glissiere);
  const apres = $('.apres', glissiere);
  const change = $('.change', section);
  const scenes = $$('.scenes button', section);
  let demande = 0;
  let place = 50;

  const pose = (pourcent) => {
    place = borne(pourcent, 0, 100);
    glissiere.style.setProperty('--p', `${place}%`);
    glissiere.setAttribute('aria-valuenow', Math.round(place));
  };
  const apercu = (scene) => { glissiere.style.backgroundImage = `url(${scene.dataset.apercu})`; };

  async function choisis(scene) {
    const moi = ++demande;
    scenes.forEach((s) => s.setAttribute('aria-pressed', s === scene));
    change.textContent = scene.dataset.change;
    apercu(scene);
    pose(50);
    glissiere.classList.add('attend');
    await Promise.all([charge(scene.dataset.avant), charge(scene.dataset.apres)]);
    if (moi !== demande) return; // une autre scène a été choisie entre-temps
    avant.src = scene.dataset.avant;
    apres.src = scene.dataset.apres;
    requestAnimationFrame(() => glissiere.classList.remove('attend'));
  }
  scenes.forEach((scene) => { scene.onclick = () => choisis(scene); });
  aLApproche(section, () => apercu(scenes[0]));

  // Le trait suit le doigt ou la souris ; un geste vertical continue de faire défiler la page.
  let tenu = false;
  const suis = (e) => {
    const b = glissiere.getBoundingClientRect();
    pose(((e.clientX - b.left) / b.width) * 100);
  };
  glissiere.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    tenu = true;
    glissiere.setPointerCapture(e.pointerId);
    suis(e);
  });
  glissiere.addEventListener('pointermove', (e) => { if (tenu) suis(e); });
  for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) glissiere.addEventListener(fin, () => { tenu = false; });
  glissiere.addEventListener('keydown', (e) => {
    const cible = { ArrowLeft: place - 2, ArrowDown: place - 2, ArrowRight: place + 2, ArrowUp: place + 2, PageDown: place - 10, PageUp: place + 10, Home: 0, End: 100 }[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    pose(cible);
  });
}
