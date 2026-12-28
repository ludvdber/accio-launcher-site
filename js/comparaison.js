// Avant / après : treize scènes, un trait à glisser, les voisines de chaque côté.
import { $, $$, aLApproche, borne, calme, lance, mix } from './outils.js';

const charge = (adresse) => {
  const image = new Image();
  image.src = adresse;
  return image.decode().catch(() => {}); // une image absente laisse l'aperçu
};

export function demarre() {
  const section = $('.comparaison');
  const cadre = $('.cadre', section);
  const glissiere = $('#glissiere');
  const avant = $('.avant', glissiere);
  const apres = $('.apres', glissiere);
  const lieu = $('.lieu', section);
  const voisins = $$('.voisin', section);
  const zone = $('.vignettes', section);
  const scenes = $$('.vignette', section);
  const N = scenes.length;
  let ici = 0;
  let demande = 0;
  let place = 50;

  const pose = (pourcent) => {
    place = borne(pourcent, 0, 100);
    glissiere.style.setProperty('--p', `${place}%`);
    glissiere.setAttribute('aria-valuenow', Math.round(place));
  };

  function habille() {
    const { apercu } = scenes[ici].dataset;
    glissiere.style.backgroundImage = `url(${apercu})`;
    $('.ambi', section).style.backgroundImage = `url(${apercu})`;
    voisins.forEach((voisin, k) => {
      const d = scenes[(ici + (k ? 1 : -1) + N) % N].dataset;
      voisin.firstElementChild.style.backgroundImage = `url(${d.apres}), url(${d.apercu})`;
    });
  }

  async function choisis(i) {
    const precedent = ici;
    const moi = ++demande;
    ici = (i + N) % N;
    const scene = scenes[ici];
    scenes.forEach((s, k) => {
      s.classList.toggle('on', k === ici);
      s.setAttribute('aria-pressed', k === ici);
    });
    lieu.firstElementChild.textContent = $('b', scene).textContent;
    lieu.lastElementChild.textContent = scene.title;
    habille();
    pose(50);
    zone.scrollTo({ left: scene.offsetLeft - zone.clientWidth / 2 + scene.offsetWidth / 2, behavior: calme ? 'auto' : 'smooth' });
    if (!calme && precedent !== ici) {
      const sens = ici === (precedent + 1) % N ? 1 : precedent === (ici + 1) % N ? -1 : Math.sign(ici - precedent);
      cadre.animate([{ transform: `translateX(${sens * 38}%) scale(.86)`, opacity: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.85,.2,1)' });
    }
    glissiere.classList.add('attend');
    await Promise.all([charge(scene.dataset.avant), charge(scene.dataset.apres)]);
    if (moi !== demande) return; // une autre scène a été choisie entre-temps
    avant.src = scene.dataset.avant;
    apres.src = scene.dataset.apres;
    requestAnimationFrame(() => glissiere.classList.remove('attend'));
  }

  scenes.forEach((scene, i) => { scene.onclick = () => choisis(i); });
  voisins.forEach((voisin, k) => { voisin.onclick = () => choisis(ici + (k ? 1 : -1)); });

  // Le trait suit le doigt ou la souris ; un geste vertical continue de faire défiler la page.
  let tenu = false;
  let touche = false;
  const suis = (e) => {
    const b = glissiere.getBoundingClientRect();
    pose(((e.clientX - b.left) / b.width) * 100);
  };
  glissiere.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    touche = tenu = true;
    glissiere.setPointerCapture(e.pointerId);
    suis(e);
  });
  glissiere.addEventListener('pointermove', (e) => { if (tenu) suis(e); });
  for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) glissiere.addEventListener(fin, () => { tenu = false; });
  glissiere.addEventListener('keydown', (e) => {
    const cible = { ArrowLeft: place - 2, ArrowDown: place - 2, ArrowRight: place + 2, ArrowUp: place + 2, PageDown: place - 10, PageUp: place + 10, Home: 0, End: 100 }[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    touche = true;
    pose(cible);
  });

  aLApproche(section, async () => {
    habille();
    for (const { dataset } of scenes) await Promise.all([charge(dataset.avant), charge(dataset.apres)]);
  }, '150% 0px');

  // En arrivant, le trait balaie l'image une fois, sauf si on y a déjà touché.
  if (calme) return;
  new IntersectionObserver((entrees, observateur) => {
    if (!entrees[0].isIntersecting) return;
    observateur.disconnect();
    const t0 = performance.now();
    const image = (t) => {
      if (touche || ici !== 0) return;
      const k = borne((t - t0) / 1700);
      pose(mix(96, 50, lance(k)));
      if (k < 1) requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  }, { threshold: 0.45 }).observe(glissiere);
}
