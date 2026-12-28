// La pièce du soutien : elle tourne seule, suit la souris, et un clic la lance.
import { gerbe, gerbeSur } from './etincelles.js';
import { $, borne, calme, tantQueVisible } from './outils.js';

const REPOS = 26; // degrés par seconde

export function demarre() {
  const table = $('.table');
  const piece = $('.piece');
  const ombre = $('.ombre');
  for (let z = -6; z <= 6; z++) {
    const tranche = document.createElement('i');
    tranche.style.setProperty('--z', z);
    piece.prepend(tranche);
  }
  let angle = -28;
  let vitesse = REPOS;
  let saut = 0; // de 1 à 0 pendant le lancer
  let penche = 0;
  let voulu = 0;

  const pose = () => {
    const h = saut > 0 ? Math.sin(saut * Math.PI) : 0;
    piece.style.transform = `translateY(${-h * 130}px) rotateX(${-10 + penche}deg) rotateY(${angle}deg)`;
    ombre.style.transform = `scale(${1 - h * 0.45})`;
    ombre.style.opacity = 1 - h * 0.55;
  };
  pose();
  if (calme) return;

  tantQueVisible(table, (dt) => {
    vitesse += (REPOS - vitesse) * dt * 0.9;
    angle += vitesse * dt;
    penche += (voulu - penche) * 0.08;
    if (saut > 0) {
      saut -= dt / 1.05;
      if (saut <= 0) {
        saut = 0;
        const b = table.getBoundingClientRect();
        gerbe(b.left + b.width / 2, b.top + b.height * 0.8, 46, 1.1);
      }
    }
    pose();
  });
  table.addEventListener('pointermove', (e) => {
    const b = table.getBoundingClientRect();
    vitesse = borne(vitesse + e.movementX * 5, -900, 900);
    voulu = (0.5 - (e.clientY - b.top) / b.height) * 34;
  });
  table.addEventListener('pointerleave', () => { voulu = 0; });
  table.onclick = () => {
    if (saut > 0) return;
    saut = 1;
    vitesse = 1300;
    gerbeSur(table, 24);
  };
}
