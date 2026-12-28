// Le sous-titre s'écrit, passe aux phrases suivantes, puis revient à la première.
import { $, calme } from './outils.js';

const attends = (ms) => new Promise((suite) => { setTimeout(suite, ms); });

export async function ecris(phrases) {
  const zone = $('.frappe');
  if (calme) { zone.textContent = phrases[0]; return; }
  await attends(650);
  for (const [n, phrase] of [...phrases, phrases[0]].entries()) {
    for (let i = 1; i <= phrase.length; i++) {
      zone.textContent = phrase.slice(0, i);
      await attends(28 + Math.random() * 24);
    }
    if (n === phrases.length) return;
    await attends(n ? 1500 : 2600);
    for (let i = phrase.length; i >= 0; i--) {
      zone.textContent = phrase.slice(0, i);
      await attends(13);
    }
  }
}
