// Écrit les pages publiées à partir de `source/` : une page par langue, à sa propre
// adresse, avec tout son texte dans le HTML. Rien à installer :
//
//   node outils/construire.mjs
//
// Dans les gabarits : {{cle}} = un texte de textes.json, {{=nom}} = une valeur de la
// page (langue, racine…), {{>nom}} = un morceau de source/morceaux, {{ic:nom}} = une
// icône, {{#nom}} = un bloc fabriqué ici.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://acciolauncher.be/';
const TELECHARGEMENT = 'https://github.com/ludvdber/AccioLauncher/releases/latest/download/';

const LANGUES = {
  fr: { dossier: '', region: 'fr_FR' },
  en: { dossier: 'en/', region: 'en_GB' },
  es: { dossier: 'es/', region: 'es_ES' },
};
// L'accueil s'ouvre par son dossier, l'atelier par son nom.
const PAGES = {
  accueil: { fichier: 'index.html', adresse: '', prefixe: '' },
  atelier: { fichier: 'atelier.html', adresse: 'atelier.html', prefixe: 'atelier_' },
};
const FAMILLES = ['c', 'i', 'f', 'p'];
const FAMILLE_OUVERTE = 'i';
const ICONES_FAMILLES = { c: 'manette', i: 'image', f: 'vitesse', p: 'baguette' };
const JEU_OUVERT = 'hp3';
const QUESTIONS = ['sur', 'legal', 'installer', 'configuration', 'avertissement', 'linux'];
// Par jeu : [texte, fichier] de chaque scène.
const SCENES = [
  ['HP1', [['hp1_couloir', 'hp1-couloir']]],
  ['HP2', [['hp2_couloir', 'hp2-couloir-aux-torches']]],
  ['HP3', [['hp3_couloir', 'hp3-couloir-de-poudlard']]],
  ['HP4', [['hp4_foret', 'hp4-foret-interdite']]],
  ['HP5', [['hp5_salle_commune', 'hp5-salle-commune'], ['hp5_bibliotheque', 'hp5-bibliotheque'], ['hp5_chateau', 'hp5-chateau']]],
  ['HP6', [['hp6_parc', 'hp6-parc'], ['hp6_terrier', 'hp6-terrier']]],
  ['HP7A', [['hp7a_mariage', 'hp7a-mariage']]],
  ['HP7B', [['hp7b_gringotts', 'hp7b-gringotts']]],
  ['Quidditch', [['qwc_stade', 'qwc-stade'], ['qwc_defi', 'qwc-defi']]],
];
const JEU_COMPARE = 'HP2'; // montré en premier

const lire = (chemin) => readFileSync(join(RACINE, 'source', chemin), 'utf8');
const textes = JSON.parse(lire('textes.json'));
const jeux = JSON.parse(lire('jeux.json'));
const ameliorations = JSON.parse(lire('ameliorations.json'));
const icones = JSON.parse(lire('icones.json'));

const attribut = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const icone = (nom) => {
  if (!icones[nom]) throw new Error(`icône inconnue : ${nom}`);
  return `<svg class="ic" aria-hidden="true"><use href="#ic-${nom}"/></svg>`;
};
const desJeux = (jeu, famille) =>
  ameliorations.filter((a) => a.jeux.includes(jeu.id) && a.famille === famille);
// « Plus de 150 » : le palier de 50 juste en dessous, pour ne pas changer à chaque ajout.
const NOMBRE = jeux.reduce((n, jeu) => n + FAMILLES.reduce((m, f) => m + desJeux(jeu, f).length, 0), 0);
const PALIER = Math.floor((NOMBRE - 1) / 50) * 50;

const adresse = (page, langue) => SITE + LANGUES[langue].dossier + PAGES[page].adresse;

// --- blocs fabriqués --------------------------------------------------------

function tete({ page, langue, t }) {
  const p = PAGES[page].prefixe;
  const url = adresse(page, langue);
  const image = `${SITE}assets/partage/${langue}.jpg`;
  const autres = Object.keys(LANGUES).filter((l) => l !== langue);
  const titre = t(p ? `${p}page_titre` : 'partage_titre');
  return [
    `<title>${t(`${p}page_titre`)}</title>`,
    `<meta name="description" content="${attribut(t(`${p}page_description`))}">`,
    `<link rel="canonical" href="${url}">`,
    ...Object.keys(LANGUES).map((l) => `<link rel="alternate" hreflang="${l}" href="${adresse(page, l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${adresse(page, 'en')}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Accio Launcher">',
    `<meta property="og:title" content="${attribut(titre)}">`,
    `<meta property="og:description" content="${attribut(t(`${p}page_description`))}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${LANGUES[langue].region}">`,
    ...autres.map((l) => `<meta property="og:locale:alternate" content="${LANGUES[l].region}">`),
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${attribut(t('partage_image'))}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n  ');
}

function donneesStructurees({ langue, t }) {
  const url = adresse('accueil', langue);
  const graphe = [
    { '@type': 'WebSite', '@id': `${SITE}#site`, name: 'Accio Launcher', alternateName: 'Accio', url: SITE, inLanguage: Object.keys(LANGUES) },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}#launcher`,
      name: 'Accio Launcher',
      description: t('page_description'),
      url,
      image: `${SITE}assets/partage/${langue}.jpg`,
      screenshot: `${SITE}assets/launcher/${langue}/catalogue.webp`,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Windows 10, Windows 11, Linux',
      downloadUrl: `${TELECHARGEMENT}AccioLauncher.exe`,
      releaseNotes: 'https://github.com/ludvdber/AccioLauncher/releases/latest',
      license: 'https://www.gnu.org/licenses/gpl-3.0.html',
      isAccessibleForFree: true,
      inLanguage: Object.keys(LANGUES),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      author: { '@type': 'Person', name: 'ludvdber', url: 'https://github.com/ludvdber' },
      sameAs: ['https://github.com/ludvdber/AccioLauncher'],
    },
    {
      '@type': 'ItemList',
      name: t('jeux_titre'),
      itemListElement: jeux.map((jeu, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'VideoGame', name: jeu.nom[langue], description: jeu.texte[langue], datePublished: jeu.annee, gamePlatform: 'PC', image: `${SITE}assets/covers/${jeu.id}.jpg`, url: `${url}#${jeu.id}` },
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: langue,
      mainEntity: QUESTIONS.map((q) => ({
        '@type': 'Question',
        name: t(`faq_${q}_q`),
        acceptedAnswer: { '@type': 'Answer', text: t(`faq_${q}_r`) },
      })),
    },
  ];
  // « < » échappé : une réponse contient des liens, et rien ne doit pouvoir fermer le script.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graphe }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

const langues = ({ page, langue, racine, t }) =>
  `<div class="langues" role="group" aria-label="${attribut(t('choix_langue'))}">` +
  Object.keys(LANGUES).map((l) =>
    `<a href="${racine + LANGUES[l].dossier + PAGES[page].adresse || './'}" hreflang="${l}" lang="${l}" data-langue="${l}"${l === langue ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`,
  ).join('') + '</div>';

const planche = (contenu) => {
  const noms = [...new Set([...contenu.matchAll(/href="#ic-([\w-]+)"/g)].map((m) => m[1]))];
  return '<svg class="planche" aria-hidden="true">' + noms.map((n) => `<symbol id="ic-${n}" viewBox="0 0 24 24"><path d="${icones[n]}"/></symbol>`).join('') + '</svg>';
};

const titreAnime = () => {
  let n = 0;
  return 'Accio Launcher'.split(' ').map((mot) =>
    `<span class="mot">${[...mot].map((c) => `<i style="--n:${n++}">${c}</i>`).join('')}</span>`).join(' ');
};

const boites = ({ langue, racine }) => jeux.map((jeu) =>
  `<button type="button" class="boite" data-jeu="${jeu.id}" aria-label="${attribut(jeu.nom[langue])}, ${jeu.annee}" aria-pressed="${jeu.id === JEU_OUVERT}" style="--tranche:${jeu.tranche}">` +
  `<span class="omb"></span><span class="tr g">${jeu.titre[langue]}</span><span class="tr d">${jeu.titre[langue]}</span>` +
  `<span class="av"><img src="${racine}assets/covers/${jeu.id}.jpg" alt="${attribut(jeu.nom[langue])}" width="480" height="720" draggable="false"></span></button>`,
).join('\n      ');

const decors = () => jeux.map((jeu) => `<i data-jeu="${jeu.id}"></i>`).join('');

function fiches({ langue, t }) {
  return jeux.map((jeu) => {
    const onglets = FAMILLES.map((f) =>
      `<button type="button" data-famille="${f}" aria-pressed="${f === FAMILLE_OUVERTE}">${icone(ICONES_FAMILLES[f])}<span>${t(`famille_${f}`)}</span><b>${desJeux(jeu, f).length}</b></button>`).join('');
    const listes = FAMILLES.map((f) =>
      `<ul data-famille="${f}"${f === FAMILLE_OUVERTE ? ' class="on"' : ''}>` + desJeux(jeu, f).map((a, n) =>
        `<li style="--n:${n}"><i>${icone(a.icone)}</i><div><b>${a.titre[langue]}${a.marque ? ` <em class="${a.marque}">${t(`marque_${a.marque}`)}</em>` : ''}</b><p>${a.texte[langue]}</p></div></li>`).join('') + '</ul>').join('\n        ');
    return `<article class="coffret${jeu.id === JEU_OUVERT ? ' on' : ''}" id="${jeu.id}">
        <div class="volet"><div class="art" data-jeu="${jeu.id}"></div><div><p class="an">${jeu.annee}</p><h3>${jeu.nom[langue]}</h3><p class="desc">${jeu.texte[langue]}</p></div></div>
        <div class="livret"><div class="filtres" role="group">${onglets}</div>
        ${listes}</div>
      </article>`;
  }).join('\n      ');
}

const adresseScene = (racine, image) => `${racine}assets/compare/${image}`;
const jeuxCompares = () => SCENES.map(([jeu]) =>
  `<button type="button" data-jeu="${jeu}" aria-pressed="${jeu === JEU_COMPARE}">${jeu}</button>`).join('\n      ');
const lieux = ({ racine, t }) => SCENES.flatMap(([jeu, scenes]) => scenes.map(([cle, image], n) => {
  const base = adresseScene(racine, image);
  const montre = jeu === JEU_COMPARE;
  return `<button type="button" data-jeu="${jeu}" data-avant="${base}-before.avif" data-apres="${base}-after.avif" data-apercu="${base}-mini.webp" aria-pressed="${montre && !n}"${montre ? '' : ' hidden'}>${t(`scene_${cle}`)}</button>`;
})).join('\n      ');
const premiereScene = ({ racine, t }) => {
  const image = SCENES.find(([jeu]) => jeu === JEU_COMPARE)[1][0][1];
  return [['avant', 'before', 'sans_accio'], ['apres', 'after', 'avec_accio']].map(([classe, suffixe, texte]) =>
    `<img class="${classe}" src="${adresseScene(racine, image)}-${suffixe}.avif" alt="${attribut(t(texte))}" width="1920" height="1080" loading="lazy" draggable="false">`,
  ).join('\n      ');
};

const questions = ({ t }) => QUESTIONS.map((q) =>
  `<details name="faq"><summary><h3>${t(`faq_${q}_q`)}</h3>${icone('bas')}</summary><p>${t(`faq_${q}_r`)}</p></details>`).join('\n      ');

// Les mots que seul le script écrit.
const mots = ({ t }) => `<script type="application/json" id="mots">${JSON.stringify({
  accroches: ['accroche', 'accroche_2', 'accroche_3', 'accroche_4'].map(t),
  telechargements: t('telechargements'),
  joue: t('discord_joue'),
  online: t('discord_online'),
  idle: t('discord_idle'),
  dnd: t('discord_dnd'),
}).replace(/</g, '\\u003c')}</script>`;

const motsAtelier = ({ t }) => `<script type="application/json" id="mots">${JSON.stringify(
  Object.fromEntries(['cherche', 'cours', 'fait', 'auto', 'echec'].map((c) => [c, t(`atelier_etat_${c}`)])),
).replace(/</g, '\\u003c')}</script>`;

// Seule l'adresse principale choisit une langue : /en/ et /es/ restent ce qu'on a demandé.
const visiteur = ({ langue }) => (langue === 'fr' ? lire('morceaux/langue-du-visiteur.html').trim() : '');

const BLOCS = { tete, visiteur, donneesStructurees, langues, titreAnime, boites, decors, fiches, jeuxCompares, lieux, premiereScene, questions, mots, motsAtelier };

// --- assemblage -------------------------------------------------------------

function rendre(page, langue) {
  const { dossier } = LANGUES[langue];
  const racine = dossier ? '../' : '';
  const valeurs = { langue, racine, ameliorations: String(PALIER) };
  const t = (cle) => {
    const texte = textes[cle]?.[langue];
    if (!texte) throw new Error(`texte absent : ${cle} (${langue})`);
    return texte.replace(/\{\{=(\w+)\}\}/g, (_, v) => valeurs[v]);
  };
  const contexte = { page, langue, racine, t };
  let html = lire(`${page}.html`).replace(/\{\{>([\w-]+)\}\}/g, (_, nom) => lire(`morceaux/${nom}.html`).trim());
  html = html
    .replace(/\{\{#(\w+)\}\}/g, (_, nom) => BLOCS[nom](contexte))
    .replace(/\{\{ic:(\w+)\}\}/g, (_, nom) => icone(nom))
    .replace(/\{\{=(\w+)\}\}/g, (_, nom) => valeurs[nom])
    .replace(/="\{\{(\w+)\}\}"/g, (_, cle) => `="${attribut(t(cle))}"`)
    .replace(/\{\{(\w+)\}\}/g, (_, cle) => t(cle));
  const reste = html.match(/\{\{.*?\}\}/);
  if (reste && reste[0] !== '{{@planche}}') throw new Error(`marque inconnue dans ${page}.html : ${reste[0]}`);
  return html.replace('{{@planche}}', planche(html));
}

function planDuSite() {
  const entrees = Object.keys(PAGES).flatMap((page) => Object.keys(LANGUES).map((langue) => {
    const liens = Object.keys(LANGUES).map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${adresse(page, l)}"/>`);
    liens.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${adresse(page, 'en')}"/>`);
    return `  <url>\n    <loc>${adresse(page, langue)}</loc>\n${liens.join('\n')}\n  </url>`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entrees.join('\n')}\n</urlset>\n`;
}

/** Tous les fichiers produits : { chemin: contenu }. */
export function construire() {
  const sortie = { 'sitemap.xml': planDuSite() };
  for (const [page, { fichier }] of Object.entries(PAGES)) {
    for (const [langue, { dossier }] of Object.entries(LANGUES)) sortie[dossier + fichier] = rendre(page, langue);
  }
  return sortie;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const [chemin, contenu] of Object.entries(construire())) {
    mkdirSync(dirname(join(RACINE, chemin)), { recursive: true });
    writeFileSync(join(RACINE, chemin), contenu);
    console.log(`${chemin} : ${Math.round(contenu.length / 1024)} Ko`);
  }
}
