// Version, nombre de téléchargements et mot de remerciement.
import { $, $$ } from './outils.js';

const VERSIONS = 'https://api.github.com/repos/ludvdber/AccioLauncher/releases?per_page=100';
const FICHIERS = ['AccioLauncher.exe', 'AccioLauncher-x86_64.AppImage'];

async function lisVersions(mots) {
  const reponse = await fetch(VERSIONS);
  if (!reponse.ok) return;
  const versions = await reponse.json();
  const derniere = versions.find((v) => !v.prerelease && !v.draft);
  if (derniere) $('#version').textContent = `Version ${derniere.tag_name.replace(/^v/, '')}`;
  // Seuls les fichiers du launcher comptent : les signatures servent à vérifier, pas à jouer.
  const total = versions.flatMap((v) => v.assets).filter((f) => FICHIERS.includes(f.name)).reduce((n, f) => n + f.download_count, 0);
  if (!total) return;
  const nombre = document.createElement('b');
  nombre.textContent = total.toLocaleString(document.documentElement.lang, { useGrouping: 'always' }).replace(/\s/g, '\u00a0');
  const compte = $('#compte');
  compte.replaceChildren(nombre, ` ${mots.telechargements}`);
  compte.hidden = false;
}

export function demarre(mots) {
  lisVersions(mots).catch(() => {}); // sans réseau, le lien garde « Notes de version »

  const merci = $('#merci');
  $$('.telecharge').forEach((bouton) => bouton.addEventListener('click', () => {
    bouton.closest('.choix').after(merci);
    $$('[data-os]', merci).forEach((p) => { p.hidden = p.dataset.os !== bouton.dataset.os; });
    merci.hidden = false;
  }));

  // Le bouton du menu télécharge directement pour le système du visiteur ; sur
  // téléphone, où rien ne s'installe, il ramène aux deux boutons.
  const systeme = navigator.userAgent;
  if (!/Android|iPhone|iPad/.test(systeme)) {
    const os = /Linux/.test(systeme) ? 'linux' : 'windows';
    $('.nav-dl').href = $(`.telecharge[data-os=${os}]`).href;
  }
}
