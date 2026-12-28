// « Et dans le launcher » : un sommaire à gauche, le tableau choisi à droite.
import { $, $$ } from './outils.js';

export function demarre() {
  const atouts = $$('.atout');
  const tableaux = $$('.tableau');
  atouts.forEach((atout, choisi) => {
    $('button', atout).onclick = () => atouts.forEach((autre, i) => {
      autre.classList.toggle('on', i === choisi);
      tableaux[i].classList.toggle('on', i === choisi);
      $('button', autre).setAttribute('aria-expanded', i === choisi);
    });
  });
}
