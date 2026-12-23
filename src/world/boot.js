import * as THREE from 'three';
import { clamp, smooth } from './math';
// O código que aparece na inicialização é o do próprio site.
import terrainSource from './terrain.js?raw';
import roomSource from './room.js?raw';

const lines = (terrainSource + '\n' + roomSource).split('\n').filter(l => l.trim()).map(l => l.slice(0, 118));
const NAME = 'Arthur Moury', GLYPHS = 'ABCDEFGHKLMNPRSTUVXYZ0123456789{}[]()<>=+*/';

export class Boot {
  constructor(portrait) {
    this.canvas = document.createElement('canvas'); this.portrait = portrait;
    this.canvas.width = portrait ? 620 : 1600; this.canvas.height = portrait ? 1320 : 900;
    this.g = this.canvas.getContext('2d'); this.texture = new THREE.CanvasTexture(this.canvas); this.texture.colorSpace = THREE.SRGBColorSpace;
    this.last = -1;
  }
  /** t em segundos. Devolve true quando o nome está completo. */
  draw(t) {
    const step = Math.floor(t * 24); if (step === this.last) return; this.last = step;
    const { g, canvas: { width: W, height: H }, portrait } = this;
    g.fillStyle = '#050607'; g.fillRect(0, 0, W, H);
    const size = portrait ? 15 : 17, gap = size * 1.62, offset = t * (t < 2.6 ? 260 : 26) + (t >= 2.6 ? 608 : 0), rows = Math.ceil(H / gap) + 1;
    g.font = `400 ${size}px ui-monospace, Menlo, Consolas, monospace`; g.textBaseline = 'middle';
    const calm = smooth(1.5, 3, t), first = Math.floor(offset / gap);
    for (let r = 0; r <= rows; r++) {
      const text = lines[(first + r) % lines.length], y = r * gap - offset % gap;
      const near = Math.abs(y - H * .43) / (H * .5);
      const alpha = smooth(0, .5, t) * (.16 + .36 * clamp(near)) * (1 - calm * .62);
      const typed = r > rows - 3 ? Math.floor((t * 90 + r * 13) % 118) : 118;
      g.fillStyle = `rgba(196,202,210,${alpha})`; g.fillText(text.slice(0, typed), portrait ? 26 : 54, y);
      if (step % 3 === r % 3) { g.fillStyle = `rgba(255,255,255,${alpha * 1.6})`; const c = (step * 7 + r * 31) % 100; g.fillText(text[c] || '', (portrait ? 26 : 54) + g.measureText(text.slice(0, c)).width, y); }
    }
    // Nome, letra por letra
    const v = g.createRadialGradient(W / 2, H * .41, 10, W / 2, H * .41, W * .55); v.addColorStop(0, `rgba(5,6,7,${.94 * smooth(.5, 1.4, t)})`); v.addColorStop(1, 'rgba(5,6,7,0)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    const fs = portrait ? 82 : 142; g.font = `600 ${fs}px Sora, sans-serif`; g.letterSpacing = `${-fs * .045}px`; g.textAlign = 'left';
    const full = g.measureText(NAME).width; let x = (W - full) / 2; const y = H * .385;
    for (let i = 0; i < NAME.length; i++) {
      const start = .75 + i * .115, a = smooth(start - .25, start, t), done = t > start + .32;
      const char = NAME[i] === ' ' ? ' ' : done ? NAME[i] : GLYPHS[(step * 5 + i * 17) % GLYPHS.length];
      g.fillStyle = done ? '#f3f4f5' : `rgba(160,166,174,${a * .8})`;
      const w = g.measureText(NAME.slice(0, i + 1)).width - g.measureText(NAME.slice(0, i)).width;
      if (done || a > 0) g.fillText(char, x, y); x += w;
    }
    g.letterSpacing = '0px'; this.texture.needsUpdate = true;
  }
}

/** Nome e linha que ficam sobre a paisagem. Metade da linha acesa: metade da graduação. */
export function drawLabel(portrait) {
  const c = document.createElement('canvas'); c.width = portrait ? 930 : 2496; c.height = portrait ? 1980 : 1404;
  const g = c.getContext('2d'), fs = portrait ? 118 : 190, x = portrait ? 92 : 210, y = portrait ? 400 : 360;
  g.font = `600 ${fs}px Sora, sans-serif`; g.letterSpacing = `${-fs * .045}px`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(NAME, x, y);
  const w = g.measureText(NAME).width; g.letterSpacing = '0px';
  g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y + fs * .5, w, portrait ? 4 : 6); g.fillStyle = '#fff'; g.fillRect(x, y + fs * .5, w / 2, portrait ? 4 : 6);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
