// L'étagère des neuf jeux, et le coffret du jeu choisi.
import { $, $$, aLApproche, borne, glisser, mix } from './outils.js';

export function demarre() {
  const section = $('.jeux');
  const rayon = $('.rayon');
  const boites = $$('.boite');
  const fiches = $$('.coffret');
  const decors = $$('.fondjeu i');
  let choisi = boites.findIndex((b) => b.getAttribute('aria-pressed') === 'true');

  function range(dx = 0) {
    const largeur = rayon.clientWidth;
    const b = boites[0].offsetWidth;
    boites.forEach((boite, i) => {
      const d = i - choisi + dx / (b * 0.9);
      const loin = Math.abs(d);
      const cote = Math.sign(d);
      const k = Math.min(loin, 1);
      const x = cote * (k * b * 0.98 + Math.max(0, loin - 1) * b * 0.5);
      boite.style.transform = `translate3d(${x}px,0,${-k * 170 - Math.max(0, loin - 1) * 60}px) rotateY(${mix(24, -cote * 52, k)}deg)`;
      boite.style.zIndex = 20 - Math.round(loin);
      boite.style.opacity = Math.abs(x) - b > largeur / 2 ? 0 : 1;
    });
  }

  function choisis(i, focus = false) {
    const change = i !== choisi;
    choisi = (i + boites.length) % boites.length;
    range();
    boites.forEach((boite, k) => {
      boite.setAttribute('aria-pressed', k === choisi);
      boite.tabIndex = k === choisi ? 0 : -1;
    });
    decors.forEach((decor, k) => {
      decor.classList.toggle('on', k === choisi);
      decor.classList.toggle('proche', Math.abs(k - choisi) === 1);
    });
    fiches.forEach((fiche, k) => {
      fiche.classList.toggle('on', k === choisi);
      fiche.classList.toggle('ouvre', change && k === choisi);
    });
    if (focus) boites[choisi].focus({ preventScroll: true });
  }

  // La même famille d'améliorations reste ouverte d'un jeu à l'autre.
  $$('.filtres button').forEach((bouton) => { bouton.onclick = () => {
    const { famille } = bouton.dataset;
    $$('.filtres button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.famille === famille));
    $$('.livret ul').forEach((liste) => liste.classList.toggle('on', liste.dataset.famille === famille));
  }; });

  $$('.fleches button').forEach((bouton, sens) => { bouton.onclick = () => choisis(choisi + (sens ? 1 : -1)); });
  rayon.addEventListener('keydown', (e) => {
    const sens = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!sens) return;
    e.preventDefault();
    choisis(choisi + sens, true);
  });
  const enGlisse = glisser(rayon, range, (dx) => choisis(borne(choisi - Math.round(dx / (boites[0].offsetWidth * 0.6)), 0, boites.length - 1)));
  boites.forEach((boite, i) => { boite.onclick = () => { if (!enGlisse()) choisis(i); }; });
  addEventListener('resize', () => range());

  // Un lien vers un jeu (…/#hp5) ouvre sa fiche.
  const demande = fiches.findIndex((f) => `#${f.id}` === location.hash);
  if (demande >= 0) {
    choisis(demande);
    fiches[demande].scrollIntoView({ behavior: 'instant' });
  } else {
    choisis(choisi);
  }
  aLApproche(section, () => section.classList.add('pret'), '200% 0px');
}
