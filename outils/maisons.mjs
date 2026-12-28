// Dessine le décor des tickets, un par maison : l'écu, le cadre gravé et la tenture.
// Dessins à nous : ni animal ni blason officiel. À relancer après un changement :
//
//   node outils/maisons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SORTIE = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'maisons');

// Symboles centrés sur (0, 0), environ 32 de haut.
const FLAMME = '<path d="M1-18C3-9 12-5 12 5A12 12 0 0 1-12 5C-12-1-9-4-7-9-6-5-5-3-3-3-5-9-3-14 1-18Z"/><path fill="var(--creux)" d="M1-3C2 2 6 4 6 9A6 6 0 0 1-6 9C-6 6-4 4-3 2-2 4-1 4 0 4-1 1 0-1 1-3Z"/>';
const PLUME = '<path d="M13-18C-3-16-12-5-9 7L-14 17-12 18-7 9C5 9 13-2 13-18Z"/><path fill="none" stroke="var(--creux)" stroke-width="1.5" stroke-linecap="round" d="M9-12L-8 8M-3-6L-3 2H5M2-9L2-4H8"/>';
const RAMEAU = '<path d="M0-18C5-13 5-8 0-4-5-8-5-13 0-18ZM-2 3C-9 3-12-1-12-8-6-8-2-4-2 3ZM2 3C9 3 12-1 12-8 6-8 2-4 2 3ZM-2 13C-9 13-12 9-12 2-6 2-2 6-2 13ZM2 13C9 13 12 9 12 2 6 2 2 6 2 13Z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M0-6V18"/>';
const CHAUDRON = '<path d="M-14-5H14V-1H11.5C14 3 13 11 7 14L9 18H5.5L4 15H-4L-5.5 18H-9L-7 14C-13 11-14 3-11.5-1H-14Z"/><circle cx="-4" cy="-10" r="2.6"/><circle cx="4" cy="-13" r="3.4"/><circle cx="0" cy="-18" r="1.6"/>';

const MAISONS = {
  gryffondor: { symbole: FLAMME, emaux: ['#9c1f27', '#6d121b'], metal: ['#fff0b8', '#d6a72c', '#8a6314'] },
  serdaigle: { symbole: PLUME, emaux: ['#2451a4', '#17336f'], metal: ['#f8dcc0', '#c08a57', '#7a4d28'] },
  poufsouffle: { symbole: RAMEAU, emaux: ['#4a3910', '#231a08'], metal: ['#fff0a0', '#f0bd2a', '#94690c'] },
  serpentard: { symbole: CHAUDRON, emaux: ['#1c6a49', '#0d3f2a'], metal: ['#ffffff', '#b9c4c9', '#66747b'] },
};

const etoile = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0-10Q1-1 10 0 1 1 0 10-1 1-10 0-1-1 0-10Z"/>`;
const degrade = (id, [clair, moyen, sombre]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${moyen}"/><stop offset=".3" stop-color="${clair}"/><stop offset=".55" stop-color="${moyen}"/><stop offset=".8" stop-color="${sombre}"/><stop offset="1" stop-color="${moyen}"/></linearGradient>`;
const svg = (boite, contenu) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${boite}">${contenu}</svg>\n`;

const ECU = 'M-34-40Q-17-34 0-46 17-34 34-40V2C34 26 16 36 0 48-16 36-34 26-34 2Z';
const ecu = ({ symbole, emaux, metal }) => svg('-50 -66 100 124', `<defs>${degrade('m', metal)}<linearGradient id="e" x2="0" y2="1"><stop stop-color="${emaux[0]}"/><stop offset="1" stop-color="${emaux[1]}"/></linearGradient></defs>`
  + `<g fill="url(#m)">${etoile(0, -56, 9)}${etoile(-44, -8, 5)}${etoile(44, -8, 5)}</g>`
  + `<path d="${ECU}" fill="url(#e)" stroke="url(#m)" stroke-width="5" stroke-linejoin="round"/>`
  + `<path d="${ECU}" transform="scale(.84)" fill="none" stroke="url(#m)" stroke-width="1.2" opacity=".7"/>`
  + `<g fill="url(#m)" color="${metal[1]}" style="--creux:${emaux[1]}">${symbole}</g>`);

// Un coin de 110 : deux filets qui contournent le creux, une volute de chaque côté, l'étoile du logo dans le creux.
const VOLUTE = 'M56 56C72 58 82 42 97 43 108 44 107 57 98 56 93 55 94 49 98 50';
const COIN = '<path stroke-width="2.6" d="M111 10H61.2A62 62 0 0 1 10 61.2V111"/><path stroke-width="1" d="M111 19H69.4A72 72 0 0 1 19 69.4V111"/>'
  + `<path stroke-width="1.8" stroke-linecap="round" d="${VOLUTE}"/><path stroke-width="1.8" stroke-linecap="round" transform="matrix(0 1 1 0 0 0)" d="${VOLUTE}"/>`;
const cadre = ({ metal }) => svg('0 0 240 240', ['', 'matrix(-1 0 0 1 240 0)', 'matrix(1 0 0 -1 0 240)', 'matrix(-1 0 0 -1 240 240)'].map((place) =>
    `<g transform="${place || 'scale(1)'}"><g fill="none" stroke="${metal[1]}">${COIN}</g><g fill="${metal[0]}">${etoile(27, 27, 15)}${etoile(57, 57, 6)}</g></g>`).join('')
  + `<g fill="none" stroke="${metal[1]}">${[10, 230].map((v) => `<path stroke-width="2.6" d="M110 ${v}H130M${v} 110V130"/>`).join('')}${[19, 221].map((v) => `<path d="M110 ${v}H130M${v} 110V130"/>`).join('')}</g>`);

// La tenture : des losanges, le symbole de la maison et des étoiles, ton sur ton.
const tenture = ({ symbole, metal }) => svg('0 0 120 160', `<g opacity=".085" fill="${metal[1]}" color="${metal[1]}" stroke="none"><path fill="none" stroke="${metal[1]}" stroke-width="1.5" d="M0 80Q40 60 60 0 80 60 120 80 80 100 60 160 40 100 0 80Z"/>`
  + `<g transform="translate(60 80)" style="--creux:transparent">${symbole}</g>${[[0, 0], [120, 0], [0, 160], [120, 160]].map(([x, y]) => etoile(x, y, 14)).join('')}</g>`);

mkdirSync(SORTIE, { recursive: true });
for (const [nom, maison] of Object.entries(MAISONS)) {
  writeFileSync(join(SORTIE, `${nom}-ecu.svg`), ecu(maison));
  writeFileSync(join(SORTIE, `${nom}-cadre.svg`), cadre(maison).replace('<svg ', '<svg width="240" height="240" '));
  writeFileSync(join(SORTIE, `${nom}-tenture.svg`), tenture(maison));
}
// Le filet sous un titre : sa couleur vient de la feuille de style.
writeFileSync(join(SORTIE, 'filet.svg'), svg('0 0 200 16', `${etoile(100, 8, 8)}${etoile(80, 8, 3)}${etoile(120, 8, 3)}<path d="M0 8L72 7.4V8.6ZM200 8L128 7.4V8.6Z"/>`));
