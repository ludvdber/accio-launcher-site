// L'accueil : lance chaque partie de la page. Une panne dans l'une n'arrête pas les autres.
import * as accroche from './accroche.js';
import * as anneau from './anneau.js';
import * as comparaison from './comparaison.js';
import * as discord from './discord.js';
import * as etincelles from './etincelles.js';
import * as harry from './harry.js';
import * as jeux from './jeux.js';
import * as menu from './menu.js';
import { $, $$, calme } from './outils.js';
import * as piece from './piece.js';
import * as scene from './scene.js';
import * as telechargement from './telechargement.js';

// Les textes que seul le script écrit, dans la langue de la page.
const mots = JSON.parse($('#mots').textContent);

function pile() {
  // Fin de page : les colonnes de jaquettes glissent avec le défilement.
  const fin = $('.fin');
  const colonnes = $$('.col');
  addEventListener('scroll', () => {
    const b = fin.getBoundingClientRect();
    if (b.top > innerHeight || b.bottom < 0) return;
    const k = (innerHeight - b.top) / (innerHeight + b.height) - 0.5;
    colonnes.forEach((colonne, i) => { colonne.style.transform = `translateY(${(i % 2 ? 1 : -1) * k * 220}px)`; });
  }, { passive: true });
}

for (const partie of [
  scene.demarre, etincelles.demarre, menu.demarre, () => accroche.ecris(mots.accroches), jeux.demarre, anneau.demarre,
  comparaison.demarre, harry.demarre, piece.demarre, () => telechargement.demarre(mots), () => discord.demarre(mots),
  () => { if (!calme) pile(); },
]) {
  try { partie(); } catch (erreur) { console.error(erreur); }
}
