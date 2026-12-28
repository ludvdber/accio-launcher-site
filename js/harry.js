// Harry, vivant : un film de son modèle, un tour en dix secondes. Le film porte
// l'image à gauche et sa transparence à droite ; la carte graphique les réunit.
// La souris (ou le doigt) l'accélère, puis il reprend son rythme.
import { $, aLApproche, borne, calme, tantQueVisible } from './outils.js';

const VITE = 8;
const SOMMETS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const COULEURS = `precision mediump float;varying vec2 v;uniform sampler2D film;
void main(){
  float a=smoothstep(.08,.92,texture2D(film,vec2(v.x*.5+.5,v.y)).r);
  gl_FragColor=vec4(min(texture2D(film,vec2(v.x*.5,v.y)).rgb,vec3(a)),a);
}`;

function peintre(toile) {
  const gl = toile.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const programme = gl.createProgram();
  for (const [genre, source] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, COULEURS]]) {
    const s = gl.createShader(genre);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(programme, s);
  }
  gl.linkProgram(programme);
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) return null;
  gl.useProgram(programme);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(programme, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(programme, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const reglage of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, reglage, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return (film) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, film);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

export function demarre() {
  const harry = $('.harry');
  if (calme) return; // l'image fixe reste en place
  // La scène reste collée à l'écran : sans ce premier défilement, le film se chargerait dès l'ouverture.
  addEventListener('scroll', () => aLApproche(harry, () => {
    const toile = document.createElement('canvas');
    toile.width = 480;
    toile.height = 640;
    const peins = peintre(toile);
    if (!peins) return;
    const film = document.createElement('video');
    Object.assign(film, { src: harry.dataset.film, muted: true, loop: true, playsInline: true, preload: 'auto' });
    let elan = 0;
    let instant = -1;
    addEventListener('pointermove', (e) => { if (harry.dataset.visible) elan = borne(elan + Math.abs(e.movementX) * 0.05, 0, VITE - 1); }, { passive: true });
    tantQueVisible(harry, (dt) => {
      // Cachée par la scène, la case garde sa place à l'écran : on ne joue que le tableau montré.
      const montre = harry.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      harry.dataset.visible = montre ? '1' : '';
      if (!montre) { if (!film.paused) film.pause(); return; }
      if (film.paused) film.play().catch(() => {});
      elan *= Math.exp(-1.7 * dt);
      const vitesse = 1 + elan;
      if (Math.abs(film.playbackRate - vitesse) > 0.06 || (elan < 0.03 && film.playbackRate !== 1)) film.playbackRate = elan < 0.03 ? 1 : vitesse;
      if (film.readyState < 2 || film.currentTime === instant) return;
      instant = film.currentTime;
      peins(film);
      if (!toile.isConnected) { harry.append(toile); harry.classList.add('vivant'); }
    });
  }), { once: true, passive: true });
}
