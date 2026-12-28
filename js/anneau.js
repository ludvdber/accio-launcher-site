// « Et dans le launcher » : un anneau de tableaux à tourner.
import { $, $$, borne, glisser } from './outils.js';

export function demarre() {
  const cercle = $('.cercle');
  const ecrans = $$('.ecran3');
  const textes = $$('.d3');
  const points = $$('.points i');
  const N = ecrans.length;
  let choisi = 0;

  function place(dx = 0) {
    const w = ecrans[0].offsetWidth;
    ecrans.forEach((ecran, i) => {
      const d = ((i - choisi + dx / w + N * 1.5) % N) - N / 2; // le chemin le plus court autour de l'anneau
      const loin = Math.abs(d);
      const cote = Math.sign(d);
      const k = Math.min(loin, 1);
      const plus = Math.max(0, loin - 1);
      ecran.style.transform = `translate3d(${cote * (k * w * 0.62 + plus * w * 0.3)}px,0,${-k * 330 - plus * 260}px) rotateY(${-cote * k * 42}deg)`;
      ecran.style.zIndex = 20 - Math.round(loin * 2);
      ecran.style.opacity = borne(2.6 - loin);
      ecran.style.setProperty('--ombre', borne(loin * 0.4, 0, 0.6));
    });
  }
  function choisis(i, focus = false) {
    choisi = (i + N) % N;
    ecrans.forEach((ecran, k) => {
      ecran.setAttribute('aria-pressed', k === choisi);
      ecran.tabIndex = k === choisi ? 0 : -1;
    });
    for (const liste of [textes, points]) liste.forEach((element, k) => element.classList.toggle('on', k === choisi));
    place();
    if (focus) ecrans[choisi].focus({ preventScroll: true });
  }

  const enGlisse = glisser(cercle, place, (dx) => {
    const pas = Math.round(dx / (ecrans[0].offsetWidth * 0.55)) || (Math.abs(dx) > 50 ? Math.sign(dx) : 0);
    choisis(choisi - pas);
  });
  ecrans.forEach((ecran, i) => { ecran.onclick = () => { if (!enGlisse()) choisis(i); }; });
  cercle.addEventListener('keydown', (e) => {
    const sens = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!sens) return;
    e.preventDefault();
    choisis(choisi + sens, true);
  });
  addEventListener('resize', () => place());
  choisis(0);
}
