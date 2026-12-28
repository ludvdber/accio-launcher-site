// La page de l'atelier. La liste vient du MÊME atelier.json que le launcher, lu sur la
// branche publiée : le site et le launcher ne peuvent pas diverger. Tout ce qui vient du
// fichier passe par textContent, jamais par innerHTML.
const SOURCE = 'https://raw.githubusercontent.com/ludvdber/AccioLauncher/main/src/data/atelier.json';
const langue = document.documentElement.lang;
const mots = JSON.parse(document.getElementById('mots').textContent);
const etat = document.getElementById('etat');

document.querySelectorAll('.langues a').forEach((lien) => lien.addEventListener('click', () => {
  try { localStorage.setItem('accio-lang', lien.dataset.langue); } catch { /* navigation privée : la page s'ouvre quand même */ }
}));

const texte = (champ) => champ?.[langue] || champ?.fr || '';

function cree(balise, classe, contenu, ...enfants) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (contenu) element.textContent = contenu;
  element.append(...enfants);
  return element;
}

function besoin(b) {
  const quoi = cree('span', 'besoin-quoi', texte(b.quoi));
  if (b.detail) quoi.append(cree('small', '', texte(b.detail)));
  const cle = b.etat in mots ? b.etat : 'cherche';
  return cree('li', 'besoin', '', cree('span', 'besoin-jeu', b.jeu), quoi, cree('span', `besoin-etat besoin-etat--${cle}`, mots[cle]));
}

function metier(m) {
  const carte = cree('article', 'metier', '',
    cree('div', 'metier-tete', '', cree('h3', '', texte(m.nom)), cree('span', 'metier-ou', texte(m.ou))),
    cree('p', 'metier-texte', texte(m.texte)),
    cree('ul', 'metier-formats', '', ...(m.formats ?? []).map((f) => cree('li', '', texte(f)))));
  if (m.auto) carte.append(cree('p', '', mots.auto));
  else if (m.besoins?.length) carte.append(cree('ul', 'besoins', '', ...m.besoins.map(besoin)));
  return carte;
}

try {
  const reponse = await fetch(SOURCE);
  if (!reponse.ok) throw new Error(reponse.status);
  const { metiers } = await reponse.json();
  document.getElementById('metiers').replaceChildren(...metiers.map(metier));
  etat.hidden = true;
} catch {
  etat.textContent = mots.echec;
}
