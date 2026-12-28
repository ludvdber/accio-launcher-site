// Ce que lisent les moteurs de recherche et les aperçus de liens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { LANGUES, RACINE, SITE, accueils, lire, pages, sansEntites, valeursDe } from './lib.mjs';

const un = (motif, html) => sansEntites(html.match(motif)?.[1] ?? '');
const donnees = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const alternatives = (html) => Object.fromEntries([...html.matchAll(/rel="alternate" hreflang="([\w-]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));

test('titres et descriptions : uniques, et assez courts pour ne pas être coupés', () => {
  const titres = pages.map((p) => un(/<title>([^<]+)/, p.html));
  const descriptions = pages.map((p) => un(/name="description" content="([^"]+)"/, p.html));
  assert.equal(new Set(titres).size, pages.length);
  assert.equal(new Set(descriptions).size, pages.length);
  titres.forEach((t) => assert.ok(t.length >= 30 && t.length <= 70, `${t.length} caractères : ${t}`));
  descriptions.forEach((d) => assert.ok(d.length >= 90 && d.length <= 160, `${d.length} caractères : ${d}`));
});

test('chaque page donne son adresse et celles des autres langues, dans les deux sens', () => {
  for (const page of pages) {
    assert.equal(un(/rel="canonical" href="([^"]+)"/, page.html), page.adresse, page.chemin);
    const autres = alternatives(page.html);
    assert.deepEqual(Object.keys(autres), [...LANGUES, 'x-default'], page.chemin);
    assert.equal(autres[page.langue], page.adresse, page.chemin);
    assert.equal(autres['x-default'], autres.en, page.chemin);
    for (const l of LANGUES) {
      const soeur = pages.find((p) => p.adresse === autres[l]);
      assert.deepEqual(alternatives(soeur.html), autres, `${page.chemin} et ${soeur.chemin}`);
    }
  }
});

test('les aperçus de lien ont leur image', () => {
  for (const { chemin, adresse, html } of pages) {
    assert.equal(un(/property="og:url" content="([^"]+)"/, html), adresse, chemin);
    const image = un(/property="og:image" content="([^"]+)"/, html);
    assert.ok(image.startsWith(SITE) && existsSync(join(RACINE, image.slice(SITE.length))), `${chemin} : ${image}`);
  }
});

test('les données structurées décrivent le launcher, les neuf jeux et la FAQ', () => {
  for (const { chemin, html, langue } of accueils) {
    const graphe = donnees(html);
    const type = (nom) => graphe.find((n) => n['@type'] === nom);
    assert.ok(type('WebSite'), chemin);
    const launcher = type('SoftwareApplication');
    assert.equal(launcher.offers.price, '0');
    // Écrite en dur, la version serait fausse dès la sortie suivante.
    assert.equal(launcher.softwareVersion, undefined);
    assert.ok(html.includes(`href="${launcher.downloadUrl}"`), 'même fichier que le bouton');
    const jeux = type('ItemList').itemListElement;
    assert.equal(jeux.length, 9);
    for (const { item } of jeux) assert.ok(html.includes(`id="${item.url.split('#')[1]}"`), item.url);
    const faq = type('FAQPage');
    assert.equal(faq.inLanguage, langue);
    for (const { name, acceptedAnswer } of faq.mainEntity) {
      assert.ok(html.includes(name) && html.includes(acceptedAnswer.text), `${chemin} : « ${name} » absente de la page`);
    }
    const locales = JSON.stringify(graphe).match(/https:\/\/acciolauncher\.be\/assets\/[^"\\]+/g);
    for (const u of new Set(locales)) assert.ok(existsSync(join(RACINE, u.slice(SITE.length))), u);
  }
});

test('le plan du site liste les six pages, et robots.txt y mène', () => {
  assert.deepEqual(valeursDe(/<loc>([^<]+)<\/loc>/g, lire('sitemap.xml')).sort(), pages.map((p) => p.adresse).sort());
  const robots = lire('robots.txt');
  assert.match(robots, new RegExp(`^Sitemap: ${SITE}sitemap\\.xml$`, 'm'));
  assert.doesNotMatch(robots, /^Disallow: \/$/m);
});

test('seule la page d’erreur se cache des moteurs', () => {
  assert.match(lire('404.html'), /name="robots" content="noindex"/);
  for (const { chemin, html } of pages) assert.doesNotMatch(html, /noindex/, chemin);
});
