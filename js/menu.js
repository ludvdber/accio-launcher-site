// Le menu, la musique, le retour en haut, la langue choisie et un clin d'œil caché.
import { gerbe } from './etincelles.js';
import { $, $$ } from './outils.js';

export function demarre() {
  const nav = $('#nav');
  const avance = $('#avance');
  const haut = $('#haut');
  const burger = $('#burger');
  const liens = $('#liens');

  const suit = () => {
    const course = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('plein', scrollY > 60);
    avance.style.transform = `scaleX(${course > 0 ? scrollY / course : 0})`;
    haut.classList.toggle('on', scrollY > innerHeight && !document.body.classList.contains('dansscene'));
  };
  addEventListener('scroll', suit, { passive: true });
  suit();
  haut.onclick = () => scrollTo({ top: 0, behavior: 'instant' });

  // La section au milieu de l'écran s'allume dans le menu.
  const guet = new IntersectionObserver((entrees) => entrees.forEach(({ target, isIntersecting }) => {
    const lien = target.id && $(`#liens a[href="#${target.id}"]`);
    if (!lien) return;
    if (isIntersecting) lien.setAttribute('aria-current', 'location');
    else lien.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -55% 0px' });
  $$('main > section').forEach((section) => guet.observe(section));

  const ouvre = (oui) => {
    liens.classList.toggle('ouvert', oui);
    burger.setAttribute('aria-expanded', oui);
  };
  burger.onclick = () => ouvre(!liens.classList.contains('ouvert'));
  liens.addEventListener('click', (e) => { if (e.target.closest('a')) ouvre(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && liens.classList.contains('ouvert')) { ouvre(false); burger.focus(); } });

  $$('.langues a').forEach((lien) => lien.addEventListener('click', () => {
    try { localStorage.setItem('accio-lang', lien.dataset.langue); } catch { /* navigation privée : la page s'ouvre quand même */ }
  }));

  const ambiance = $('#ambiance');
  const musique = $('#musique');
  ambiance.volume = 0.15;
  musique.onclick = () => {
    const joue = ambiance.paused;
    if (joue) ambiance.play().catch(() => {});
    else ambiance.pause();
    musique.setAttribute('aria-pressed', joue);
  };

  // Taper « marauder » n'importe où dans la page.
  const FORMULE = 'marauder';
  const carte = $('#maraudeur');
  let frappe = '';
  addEventListener('keydown', (e) => {
    if (e.key.length !== 1) return;
    frappe = (frappe + e.key.toLowerCase()).slice(-FORMULE.length);
    if (frappe !== FORMULE) return;
    frappe = '';
    carte.classList.add('on');
    gerbe(innerWidth / 2, innerHeight / 2, 120, 2);
    setTimeout(() => carte.classList.remove('on'), 4000);
  });
}
