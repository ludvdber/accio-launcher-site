// Le Discord en direct : le widget public du serveur, à notre style. Sans réponse, la
// carte garde seulement son nom et son bouton. Tout passe par textContent.
import { $, aLApproche } from './outils.js';

const WIDGET = 'https://discord.com/api/guilds/155745867779801090/widget.json';
const INVITATION = 'https://discord.com/api/v10/invites/TNwDQd7KGe?with_counts=true';
const RANGS = { online: 0, idle: 1, dnd: 2 };

const lis = (adresse) => fetch(adresse).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));

function cree(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte) element.textContent = texte;
  return element;
}

export function demarre(mots) {
  const carte = $('#discord');
  let recu = false;

  const membre = (m) => {
    const ligne = cree('li');
    const tete = cree('span', `av-d ${m.status in RANGS ? m.status : ''}`);
    const image = new Image(36, 36);
    image.alt = '';
    image.loading = 'lazy';
    image.src = m.avatar_url;
    tete.append(image);
    const qui = cree('span', 'qui');
    qui.append(cree('b', '', m.username), cree('small', '', m.game ? mots.joue + m.game.name : mots[m.status] ?? ''));
    ligne.append(tete, qui);
    return ligne;
  };
  // Ceux qui jouent d'abord, puis en ligne, absents, occupés.
  const ordre = (m) => (m.game ? 0 : 4) + (RANGS[m.status] ?? 3);

  async function actualise() {
    try {
      const serveur = await lis(WIDGET);
      $('#d-ligne').textContent = serveur.presence_count;
      $('#d-gens').replaceChildren(...serveur.members.filter((m) => !/bot\b/i.test(m.username)).sort((a, b) => ordre(a) - ordre(b)).map(membre));
      recu = true;
      carte.classList.remove('muet', 'absent');
    } catch {
      if (!recu) carte.classList.add('absent');
    }
  }

  aLApproche(carte, () => {
    actualise();
    lis(INVITATION).then((i) => { $('#d-total').textContent = i.approximate_member_count; }).catch(() => {});
    setInterval(() => { if (!document.hidden) actualise(); }, 60000);
  });
}
