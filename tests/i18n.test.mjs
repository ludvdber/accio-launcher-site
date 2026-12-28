// Trois langues, trois adresses : un texte sans traduction empêche la construction,
// mais une traduction vide, un lien perdu ou une clé oubliée passeraient inaperçus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUES, fichiers, lire, lireJson, pages, valeursDe } from './lib.mjs';

const textes = lireJson('source/textes.json');
const jeux = lireJson('source/jeux.json');
const ameliorations = lireJson('source/ameliorations.json');
// Creative Commons a une page par langue (deed.fr, deed.es) : c'est le même lien.
const liens = (t) => valeursDe(/href="([^"]+)"/g, t).map((l) => l.replace(/deed\.\w+$/, '')).sort();
const balises = (t) => [...t.matchAll(/<(\w+)/g)].map((m) => m[1]).sort();

function verifie(nom, traductions) {
  assert.deepEqual(Object.keys(traductions).sort(), [...LANGUES].sort(), `${nom} : langues`);
  for (const langue of LANGUES) {
    const texte = traductions[langue];
    assert.ok(texte.trim(), `${nom} : vide en ${langue}`);
    assert.deepEqual(liens(texte), liens(traductions.fr), `${nom} : lien changé en ${langue}`);
    assert.deepEqual(balises(texte), balises(traductions.fr), `${nom} : mise en forme changée en ${langue}`);
  }
}

test('chaque texte existe dans les trois langues, avec les mêmes liens', () => {
  for (const [cle, traductions] of Object.entries(textes)) verifie(cle, traductions);
});

test('les neuf jeux et leurs améliorations sont complets', () => {
  assert.equal(jeux.length, 9);
  for (const jeu of jeux) for (const champ of ['nom', 'titre', 'texte']) verifie(`${jeu.id}.${champ}`, jeu[champ]);
  const connus = jeux.map((j) => j.id);
  for (const a of ameliorations) {
    verifie(a.titre.fr, a.titre);
    verifie(`${a.titre.fr} (texte)`, a.texte);
    assert.deepEqual(a.jeux.filter((id) => !connus.includes(id)), [], `${a.titre.fr} : jeu inconnu`);
  }
});

test('aucun texte ne reste sans usage', () => {
  const sources = [...fichiers('source', '.html'), ...fichiers('source/morceaux', '.html'), 'outils/construire.mjs'].map(lire).join('\n');
  // Ces familles sont appelées par un nom composé dans outils/construire.mjs.
  const composees = /^(faq_\w+_[qr]|scene_|famille_|marque_|atelier_etat_|(atelier_)?page_)/;
  const oubliees = Object.keys(textes).filter((c) => !composees.test(c) && !new RegExp(`\\b${c}\\b`).test(sources));
  assert.deepEqual(oubliees, []);
});

test('chaque page se déclare dans sa langue et mène aux deux autres', () => {
  for (const { chemin, langue, html } of pages) {
    assert.match(html, new RegExp(`<html lang="${langue}"`), chemin);
    assert.deepEqual(valeursDe(/data-langue="(\w+)"/g, html), LANGUES, chemin);
  }
});
