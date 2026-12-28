// Ce qui casse une page statique sans qu'on s'en aperçoive : une page oubliée à la
// construction, une image renommée, une ancre perdue, un bouton vers un fichier absent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { construire } from '../outils/construire.mjs';
import { RACINE, accueils, fichiers, lire, pages, valeursDe } from './lib.mjs';

const estLocal = (chemin) => chemin && !/^(https?:|mailto:|data:|#)/.test(chemin);
const existe = (depuis, ref) => {
  const chemin = ref.split(/[?#]/)[0];
  const base = chemin.startsWith('/') ? RACINE : join(RACINE, dirname(depuis));
  return existsSync(join(base, chemin));
};
const absents = (depuis, refs) => refs.filter((r) => estLocal(r) && !existe(depuis, r));

test('les pages publiées sortent bien de source/', () => {
  for (const [chemin, contenu] of Object.entries(construire())) {
    assert.ok(lire(chemin) === contenu.replace(/\r\n/g, '\n'), `${chemin} n'est plus à jour : node outils/construire.mjs`);
  }
});

for (const { chemin, html } of [...pages, { chemin: '404.html', html: lire('404.html') }]) {
  test(`${chemin} : fichiers, ancres, identifiants, images`, () => {
    const refs = [
      ...valeursDe(/\s(?:src|href|poster|data-film|data-avant|data-apres|data-apercu)="([^"]+)"/g, html),
      ...valeursDe(/url\(['"]?([^'")]+)['"]?\)/g, html),
    ];
    assert.deepEqual(absents(chemin, refs), [], 'fichiers référencés mais absents du dépôt');

    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], 'identifiants en double');
    const perdues = valeursDe(/href="#([^"]+)"/g, html).filter((a) => !ids.includes(a));
    assert.deepEqual(perdues, [], 'ancres vers une section inexistante');

    const sansAlt = [...html.matchAll(/<img\s[^>]*>/g)].map((m) => m[0]).filter((b) => !/\salt="/.test(b));
    assert.deepEqual(sansAlt, [], 'images sans attribut alt');
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, 'une page a un seul titre principal');
  });
}

test('chaque fichier référencé par les feuilles de style existe', () => {
  for (const feuille of fichiers('css', '.css')) {
    assert.deepEqual(absents(feuille, valeursDe(/url\(['"]?([^'")]+)['"]?\)/g, lire(feuille))), [], feuille);
  }
});

test('le JavaScript est valide et chaque module importé existe', () => {
  for (const module of fichiers('js', '.js')) {
    execFileSync(process.execPath, ['--check', join(RACINE, module)]);
    assert.deepEqual(absents(module, valeursDe(/from '([^']+)'/g, lire(module))), [], module);
  }
});

test('les boutons de téléchargement visent le fichier, pas la page', () => {
  // GitHub résout « latest » tout seul, mais seulement si le nom du fichier ne
  // bouge pas : renommé, un fichier fait tomber ses boutons en 404 silencieux.
  const base = 'https://github.com/ludvdber/AccioLauncher/releases/latest/download/';
  const attendus = { windows: `${base}AccioLauncher.exe`, linux: `${base}AccioLauncher-x86_64.AppImage` };
  for (const { chemin, html } of accueils) {
    const boutons = [...html.matchAll(/<a\s[^>]*href="([^"]*releases\/latest\/download\/[^"]*)"[^>]*>/g)];
    for (const [os, url] of Object.entries(attendus)) {
      const n = boutons.filter((b) => b[1] === url && b[0].includes(`data-os="${os}"`)).length;
      assert.equal(n, 2, `${chemin} : ${n} bouton(s) ${os}, un en haut et un en bas attendus`);
    }
    assert.equal(boutons.length, 4, `${chemin} : lien vers un fichier que la release ne publie pas`);
  }
});

test('les réponses de GitHub et de Discord ne passent jamais par innerHTML', () => {
  for (const module of fichiers('js', '.js')) assert.doesNotMatch(lire(module), /\.innerHTML|insertAdjacentHTML/, module);
});
