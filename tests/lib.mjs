// Outils communs aux tests. Le site n'a aucune dépendance et les tests non plus :
// tout se lit avec Node seul, rien à installer.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = 'https://acciolauncher.be/';
export const LANGUES = ['fr', 'en', 'es'];

export const lire = (chemin) => readFileSync(join(RACINE, chemin), 'utf8').replace(/\r\n/g, '\n');
export const lireJson = (chemin) => JSON.parse(lire(chemin));
export const fichiers = (dossier, fin) =>
  readdirSync(join(RACINE, dossier)).filter((f) => f.endsWith(fin)).map((f) => `${dossier}/${f}`);

const dossier = (langue) => (langue === 'fr' ? '' : `${langue}/`);
/** Les six pages publiées, telles qu'elles sont dans le dépôt. */
export const pages = LANGUES.flatMap((langue) => ['index.html', 'atelier.html'].map((nom) => ({
  chemin: dossier(langue) + nom,
  accueil: nom === 'index.html',
  adresse: SITE + dossier(langue) + (nom === 'index.html' ? '' : nom),
  langue,
  html: lire(dossier(langue) + nom),
})));
export const accueils = pages.filter((p) => p.accueil);

/** Toutes les valeurs distinctes du premier groupe d'un motif. */
export const valeursDe = (motif, source) => [...new Set([...source.matchAll(motif)].map((m) => m[1]))];

const ENTITES = { '&amp;': '&', '&quot;': '"', '&lt;': '<', '&gt;': '>' };
export const sansEntites = (s) => s.replace(/&(amp|quot|lt|gt);/g, (e) => ENTITES[e]);
