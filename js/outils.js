// Petits outils communs aux scripts de l'accueil.
export const $ = (q, dans = document) => dans.querySelector(q);
export const $$ = (q, dans = document) => [...dans.querySelectorAll(q)];

/** Le visiteur a demandé moins de mouvement : pas d'animation, des fondus. */
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Petit écran : la scène est à plat (même requête que dans accueil.css). */
export const petit = matchMedia('(max-width: 768px), (max-height: 480px)');

export const borne = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
/** Où en est `x` entre `a` et `b`, de 0 à 1. */
export const part = (x, a, b) => borne((x - a) / (b - a));
export const mix = (a, b, t) => a + (b - a) * t;
export const doux = (t) => t * t * (3 - 2 * t);
export const freine = (t) => 1 - (1 - t) ** 4;
export const lance = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/** Appelle `fait` une fois, quand l'élément approche de l'écran. */
export function aLApproche(element, fait, marge = '100% 0px') {
  new IntersectionObserver((entrees, observateur) => {
    if (!entrees.some((e) => e.isIntersecting)) return;
    observateur.disconnect();
    fait();
  }, { rootMargin: marge }).observe(element);
}

/** Appelle `image(secondes écoulées)` à chaque image, seulement quand l'élément est visible. */
export function tantQueVisible(element, image) {
  let visible = false;
  let avant = 0;
  const suite = (t) => {
    if (!visible) return;
    image(Math.min(0.05, (t - avant) / 1000));
    avant = t;
    requestAnimationFrame(suite);
  };
  new IntersectionObserver((entrees) => {
    const etait = visible;
    visible = entrees[entrees.length - 1].isIntersecting;
    if (visible && !etait) {
      avant = performance.now();
      requestAnimationFrame(suite);
    }
  }).observe(element);
}

/**
 * Glisser horizontal à la souris ou au doigt. `bouge(dx)` pendant le geste,
 * `lache(dx)` à la fin. Rend une fonction : vrai si le clic en cours est un glissé.
 */
export function glisser(zone, bouge, lache) {
  let depart = null;
  let glisse = false;
  zone.addEventListener('pointerdown', (e) => { depart = e.clientX; glisse = false; });
  addEventListener('pointermove', (e) => {
    if (depart === null) return;
    const dx = e.clientX - depart;
    if (Math.abs(dx) > 8) {
      glisse = true;
      zone.classList.add('tire');
      bouge(dx);
    }
  });
  const fin = (e) => {
    if (depart === null) return;
    const dx = e.clientX - depart;
    depart = null;
    zone.classList.remove('tire');
    if (glisse) lache(dx);
    setTimeout(() => { glisse = false; }, 30);
  };
  addEventListener('pointerup', fin);
  addEventListener('pointercancel', fin);
  return () => glisse;
}
