// La page de l'atelier lit la liste tenue dans le dépôt du launcher.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accueils, lire, pages } from './lib.mjs';

test('les états de la liste ont tous un libellé', () => {
  for (const { chemin, html } of pages.filter((p) => !p.accueil)) {
    const mots = JSON.parse(html.match(/id="mots">([\s\S]*?)<\/script>/)[1]);
    for (const etat of ['cherche', 'cours', 'fait', 'auto', 'echec']) assert.ok(mots[etat], `${chemin} : ${etat}`);
  }
});

test('l’atelier lit le fichier du launcher', () => {
  assert.match(lire('js/atelier.js'), /AccioLauncher\/main\/src\/data\/atelier\.json/);
});

test('chaque accueil mène à l’atelier', () => {
  for (const { chemin, html } of accueils) assert.match(html, /href="atelier\.html"/, chemin);
});
