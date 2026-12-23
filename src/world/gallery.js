import * as THREE from 'three';
import { Card, place, setup, texture } from './card';
import { createPeak } from './terrain';
import { asset, clamp, damp, lerp, smooth, wrap } from './math';
import { projects, chapters } from '../data/portfolio';

const wallPath = (file, mobile) => `/wall/${file}${mobile ? '-m' : ''}.webp`;
export const wallName = path => path.split('/').pop().replace(/\.\w+$/, '');

// 5 colunas por 5 linhas. As experiências ocupam as três colunas centrais.
const chapterFile = c => wallName(c.featureImage || c.image);
const by = id => ({ file: chapterFile(chapters.find(c => c.id === id)), chapter: chapters.findIndex(c => c.id === id) });
const LAYOUT = [
  [{ file: 'tyde' }, { file: 'sollie' }, { file: 'recenter-sources' }, { file: 'roomi-builder-cover' }, { file: 'card0' }],
  [by('gaita-hero'), { file: 'betterway' }, by('boop'), { file: 'nexo-ai' }, { file: 'roomi-reservas-cover' }],
  [{ file: 'freesb' }, by('formacao'), { file: 'recenter' }, by('roomi'), { file: 'dozao' }],
  [{ file: 'roomi-scene' }, { file: 'recenter-dashboard' }, by('echo'), { file: 'sollie-landing' }, by('autoria')],
  [{ file: 'gaita-hero' }, { file: 'nexo-ai' }, { file: 'roomi-builder-cover' }, { file: 'tyde' }, { file: 'freesb' }],
];
// No celular a mesma parede vira 3 colunas de 8 imagens menores, para caber mais de uma coluna na tela.
const NARROW = [
  ['tyde', 'cesar', 'roomi-scene', 'betterway', 'roomi-wallpaper', 'card0', 'nexo-ai', 'recenter-sources'],
  ['recenter', 'freesb', 'gaita-prototipo', 'dozao', 'sollie-landing', 'boop', 'roomi-builder-cover', 'tyde'],
  ['roomi-reservas-cover', 'nexo-ai', 'echo', 'sollie', 'recenter-dashboard', 'gaita-hero', 'sollie-brand', 'freesb'],
];
const LIGHT = i => i % 2 === 0;

async function cover(project, i) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), light = LIGHT(i);
  const f = g.createLinearGradient(0, 0, 1080, 1350); if (light) { f.addColorStop(0, '#f6f7f8'); f.addColorStop(1, '#cfd3d7'); } else { f.addColorStop(0, '#202226'); f.addColorStop(1, '#0c0d0f'); }
  g.fillStyle = f; g.fillRect(0, 0, 1080, 1350);
  const img = new Image(); await new Promise(r => { img.onload = img.onerror = r; img.src = asset(project.mark); });
  if (img.width || img.naturalWidth) { const ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1), w = Math.min(660, 560 * ratio), h = w / ratio; g.imageSmoothingQuality = 'high'; g.drawImage(img, 540 - w / 2, 580 - h / 2, w, h); }
  g.fillStyle = light ? '#101113' : '#f3f4f5'; g.font = '600 92px Sora, sans-serif'; g.letterSpacing = '-4px'; g.fillText(project.name, 78, 1254);
  return setup(new THREE.CanvasTexture(c));
}

export class Gallery extends THREE.Group {
  constructor(mobile) {
    super(); this.mobile = mobile; this.spin = .35; this.velocity = 0; this.speed = .11; this.time = 0; this.hover = -1; this.focus = -1; this.shift = [0, 0, 0, 0, 0]; this.weights = chapters.map(() => 0);
    this.peak = createPeak(); this.peak.material.uniforms.uQuiet = { value: .8 }; this.add(this.peak);
    this.cards = projects.map(p => { const c = new Card(); c.p = p; c.hoverT = 0; this.add(c); return c; });
    this.tiles = LAYOUT.flatMap((column, col) => column.map((t, row) => { const c = new Card(); Object.assign(c, { file: t.file, chapter: t.chapter ?? -1, col, row, wide: [col, row], f: 0 }); this.add(c); return c; }));
    const free = [...this.tiles]; NARROW.forEach((column, col) => column.forEach((file, row) => { const i = free.findIndex(t => t.file === file); if (i >= 0) free.splice(i, 1)[0].narrow = [col, row]; }));
    // Cada projeto parte da galeria para o lugar da sua própria imagem na parede.
    this.cards.forEach(c => { const f = wallName(c.p.image); c.tile = this.tiles.find(t => t.file === f) || this.tiles.find(t => t.file === 'recenter-sources'); c.morph = c.tile.file === f; });
    this.tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(.42, -.34, .16)); this.flat = new THREE.Quaternion(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.pa = { p: new THREE.Vector3(), q: new THREE.Quaternion(), w: 1, h: 1, bend: 0 }; this.pb = { p: new THREE.Vector3(), q: new THREE.Quaternion(), w: 1, h: 1, bend: 0 };
    this.visible = false;
  }
  async loadRing() { if (this.ringLoaded) return; this.ringLoaded = true; await Promise.all(this.cards.map(async (c, i) => { c.setA(await cover(c.p, i)); if (c.morph) texture(wallPath(c.tile.file, this.mobile), t => c.setB(t)); })); }
  loadWall() { if (this.wallLoaded) return; this.wallLoaded = true; const order = [...this.tiles].sort((a, b) => (b.chapter >= 0) - (a.chapter >= 0)); order.forEach(t => texture(wallPath(t.file, this.mobile), x => t.setA(x))); }

  layout(view) {
    this.view = view; const portrait = view.aspect < .85;
    this.R = portrait ? 2.55 : 4.9; this.D = portrait ? 11.4 : 14.2; const front = view.at(this.D - this.R);
    this.ch = portrait ? Math.min(front.h * .44, front.w * .62 * 1.25) : Math.min(front.h * .43, 2.7); this.cw = this.ch * .8;
    if (this.cw * 8 * 1.13 > this.R * Math.PI * 2) this.R = this.cw * 8 * 1.13 / (Math.PI * 2);
    this.cy = portrait ? -.25 : -.5; if (view.height < 520 && !portrait) { this.cy = -.8; this.ch *= .92; this.cw = this.ch * .8; } this.WD = 13.5; const vis = view.at(this.WD);
    if (portrait) { this.tw = Math.max(vis.w * .43, vis.h * .178); this.th = this.tw / 1.42; this.gap = this.tw * .07; } else { this.th = vis.h * .285; this.tw = this.th * 1.6; this.gap = this.th * .11; }
    this.columns = portrait ? 3 : 5; this.period = (portrait ? 8 : 5) * (this.th + this.gap); this.pace = portrait ? .27 : this.th * .109;
    this.tiles.forEach(t => { const at = portrait ? t.narrow : t.wide; t.off = !at; if (at) [t.col, t.row] = at; });
    this.tilt.setFromEuler(this.e.set(...(portrait ? [.34, -.26, .13] : [.42, -.34, .16])));
    this.portrait = portrait;
  }
  ringPose(i, out, rise) {
    const a = i / 8 * Math.PI * 2 + this.spin, t = .20, R = this.R, x = Math.sin(a) * R, z = Math.cos(a) * R, wave = Math.sin(a * 2 + this.time * .5) * .10;
    const y = wave; out.p.set(x, this.cy + y * Math.cos(t) - z * Math.sin(t) - (1 - rise) * 7, -this.D + y * Math.sin(t) + z * Math.cos(t));
    this.e.set(t, a, 0, 'XYZ'); out.q.setFromEuler(this.e); out.w = this.cw; out.h = this.ch; out.bend = 1 / R; out.front = Math.cos(a); return out;
  }
  tilePose(t, out) {
    const y = wrap(t.row * (this.th + this.gap) + this.shift[t.col], this.period) - this.period / 2, x = (t.col - (this.columns - 1) / 2) * (this.tw + this.gap);
    this.v.set(x, y, 0).applyQuaternion(this.tilt); out.p.set(this.v.x, this.v.y, this.v.z - this.WD); out.q.copy(this.tilt); out.w = this.tw; out.h = this.th; out.bend = 0; out.y = y;
    out.fade = smooth(this.period / 2, this.period / 2 - this.th * .5, Math.abs(y)); return out;
  }
  featurePose(t, out, pointer) {
    const D = 7.6, s = this.view.at(D), ratio = t.ratioA || 1.6;
    if (this.portrait) { // entre a navegação e o texto
      const top = 98 / this.view.height, end = .487; out.w = Math.min(s.w * .9, s.h * (end - top) * ratio); out.h = out.w / ratio; out.p.set(0, s.h * (.5 - (top + end) / 2), -D);
    }
    else { out.w = Math.min(s.w * .47, s.h * .68 * ratio); out.h = out.w / ratio; out.p.set((t.chapter % 2 ? -1 : 1) * s.w * .215, -s.h * .02, -D); }
    this.e.set(-pointer.y * .05, (t.chapter % 2 ? 1 : -1) * .10 + pointer.x * .07, 0); out.q.setFromEuler(this.e); out.bend = 0; return out;
  }
  turnTo(i) { this.goal = -i / 8 * Math.PI * 2; this.goal += Math.round((this.spin - this.goal) / (Math.PI * 2)) * Math.PI * 2; }

  /** r: entrada da galeria. m: passagem para a parede. w: capítulos. out: saída. */
  update(dt, { r, m, w, out }, pointer, camera, view, hits, still) {
    this.visible = r > .001 && out < .999; if (!this.visible) { hits.forEach(h => place(h, null, 0, 0, camera, view, false)); return; }
    this.time += dt; const N = chapters.length;
    if (this.goal !== undefined) { this.spin = damp(this.spin, this.goal, 5, dt); if (this.focus < 0 && Math.abs(this.spin - this.goal) < .01) this.goal = undefined; }
    else { this.velocity = damp(this.velocity, 0, 2.2, dt); this.spin += ((still ? 0 : this.speed) + this.velocity) * dt; }
    const rise = smooth(.15, 1, r);
    this.peak.visible = m < .8; this.peak.position.set(0, this.cy - this.R * .52 - (1 - rise) * 5 - smooth(0, .8, m) * 9, -this.D); this.peak.scale.set(this.R * .80, this.R * (this.portrait ? 1.15 : .92), this.R * .80); this.peak.rotation.y = this.spin * .35;
    this.updateMatrixWorld();

    // Capítulos: qual imagem está destacada
    const q = (w - .07) / .91 * N; let dim = 0, next = clamp(Math.ceil(q - .15), 0, N - 1);
    chapters.forEach((c, i) => { const s = q - i, a = i === N - 1 ? 1 : 1 - smooth(.80, 1.06, s); this.weights[i] = smooth(-.02, .30, s) * a; dim = Math.max(dim, this.weights[i]); });
    const title = 1 - smooth(.035, .085, w);
    for (let c = 0; c < this.columns; c++) {
      let v = this.pace * (1 + (c % 2) * .3); const t = this.tiles.find(t => t.chapter === next && t.col === c);
      if (t && this.weights[next] < .02) { this.tilePose(t, this.pa); if (Math.abs(this.pa.y) > this.period * .2) v *= 5; }
      this.shift[c] += v * dt * (still ? 0 : 1);
    }
    const arrive = smooth(.12, .95, m);
    for (const t of this.tiles) {
      if (t.off) { t.visible = false; continue; }
      const pose = this.tilePose(t, this.pa), f = t.chapter >= 0 ? this.weights[t.chapter] : 0, order = clamp((pose.p.x * .035 + pose.p.y * .06) + .5);
      const show = smooth(order * .5 + .15, order * .5 + .5, m) * (1 - smooth(order * .4, order * .4 + .5, out));
      let opacity = show * pose.fade, z = lerp(-9, 0, smooth(order * .4, order * .4 + .6, m)) + smooth(order * .3, 1, out) * 9;
      t.position.copy(pose.p); t.position.z += z; t.quaternion.copy(pose.q); let W = pose.w, H = pose.h, D = lerp(1, this.portrait ? .2 : .12, Math.max(dim, title * .62)), bend = 0;
      if (f > .001) {
        const e = f * f * (3 - 2 * f), b = this.featurePose(t, this.pb, pointer);
        t.position.lerp(b.p, e); t.position.z += Math.sin(e * Math.PI) * 1.1; t.quaternion.slerp(b.q, e); W = lerp(W, b.w, e); H = lerp(H, b.h, e); D = lerp(D, 1, e); opacity = lerp(opacity, 1 - smooth(.03, .42, out), e); bend = Math.sin(e * Math.PI) * .22;
        t.u.uGlint.value = clamp((f - .4) / .6);
      } else t.u.uGlint.value = 0;
      if (this.cards.some(c => c.tile === t && c.morph) && m < .999) opacity *= smooth(.90, .99, m);
      t.visible = opacity > .004; if (Math.abs(t.w - W) > 1e-3 || Math.abs(t.h - H) > 1e-3) t.size(W, H); t.u.uOpacity.value = opacity; t.u.uDim.value = D * .92; t.u.uBend.value = bend; t.renderOrder = f > .001 ? 5 : 1; t.u.uEdge.value = .35;
    }
    this.cards.forEach((c, i) => {
      const a = this.ringPose(i, this.pa, smooth(i * .035, .62 + i * .035, rise)), front = a.front, active = this.hover === i || this.focus === i; c.hoverT = damp(c.hoverT, active ? 1 : 0, 7, dt);
      c.position.copy(a.p); c.quaternion.copy(a.q); let W = a.w, H = a.h, bend = a.bend, opacity = 1, mix = 0;
      c.position.addScaledVector(this.v.set(0, .12, .5).applyQuaternion(a.q), c.hoverT); c.u.uGlint.value = active ? c.hoverT : 0;
      const k = smooth(i * .03, .72 + i * .03, m);
      if (k > 0) {
        const b = this.tilePose(c.tile, this.pb); c.position.lerp(b.p, k); c.position.z += Math.sin(k * Math.PI) * (this.portrait ? .3 : 2.2); c.quaternion.slerp(b.q, k); W = lerp(W, b.w, k); H = lerp(H, b.h, k); bend *= 1 - k; mix = c.morph ? smooth(.15, .8, k) : 0; opacity = c.morph ? 1 - smooth(.94, 1, m) : 1 - smooth(.3, .8, k); opacity *= lerp(1, b.fade, k);
      }
      if (Math.abs(c.w - W) > 1e-3 || Math.abs(c.h - H) > 1e-3) c.size(W, H);
      c.visible = opacity > .004 && r > .02; c.u.uBend.value = bend; c.u.uOpacity.value = opacity; c.u.uMix.value = mix; c.u.uDim.value = lerp(lerp(.34, 1, smooth(-.6, .85, front)), .92, k); c.u.uEdge.value = .55 + c.hoverT * .6; c.renderOrder = 2 + Math.round((front + 1) * 4);
      c.updateMatrixWorld(); place(hits[i], c, W, H, camera, view, c.visible && front > .15 && m < .1 && r > .6);
    });
  }
}
