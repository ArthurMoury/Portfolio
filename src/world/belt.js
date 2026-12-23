import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { Card, place, texture } from './card';
import { clamp, damp, lerp, smooth, wrap } from './math';
import { tools } from '../data/tools';
import { certificates } from '../data/certificates';

/** Extruda o ícone vetorial de cada tecnologia em uma peça de metal. */
function build(tool, env, chrome) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${tool.path}"/></svg>`), shapes = data.paths.flatMap(p => p.toShapes());
  const g = new THREE.ExtrudeGeometry(shapes, { depth: 3.4, bevelEnabled: true, bevelSize: .2, bevelThickness: .42, bevelSegments: 3, curveSegments: 7 });
  g.rotateX(Math.PI); g.center(); g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), k = 1.55 / Math.max(s.x, s.y); g.scale(k, k, k);
  const face = new THREE.MeshStandardMaterial({ color: tool.color, metalness: .86, roughness: .27, envMap: env, envMapIntensity: 1.9, emissive: tool.color, emissiveIntensity: .10 });
  return new THREE.Mesh(g, [face, chrome]);
}

export class Belt extends THREE.Group {
  constructor(env) {
    super(); this.visible = false; this.env = env; this.chrome = new THREE.MeshStandardMaterial({ color: '#c9cdd3', metalness: 1, roughness: .2, envMap: env, envMapIntensity: 1.1 });
    this.tokens = tools.map((t, i) => { const g = new THREE.Group(); Object.assign(g, { tool: t, i, slot: i, on: 1, hoverT: 0, turn: i * .9, at: new THREE.Vector3(), from: new THREE.Vector3(), scaleNow: 0, fromScale: 0 }); this.add(g); return g; });
    this.sheets = certificates.map((c, i) => { const s = new Card(); s.row = i % 2; s.slot = (i - s.row) / 2; s.hoverT = 0; s.token = this.tokens[i]; s.size(1.4 * c.width / c.height, 1.4); this.add(s); return s; });
    this.count = [Math.ceil(certificates.length / 2), Math.floor(certificates.length / 2)];
    this.offset = 0; this.velocity = 0; this.rows = [0, 0]; this.rowV = [0, 0]; this.list = this.tokens; this.change = 1; this.hover = this.focus = this.sheetHover = this.sheetFocus = -1; this.queue = [...this.tokens]; this.time = 0;
    this.light = new THREE.DirectionalLight('#fff', 1.6); this.light.position.set(3, 5, 6); this.add(this.light, this.light.target); this.v = new THREE.Vector3(); this.e = new THREE.Euler();
  }
  layout(view) {
    this.view = view; this.portrait = view.aspect < .85; this.D = this.portrait ? 10.5 : 11; const s = view.at(this.D); this.space = this.portrait ? 1.75 : 2.25; this.half = Math.max(s.w * .5 + 3.2, 6); this.big = this.portrait ? .84 : 1.02;
    { const v = view.at(this.D - 1.2), from = 248 / view.height, to = 1 - 34 / view.height; this.zone = { top: v.h * (.5 - from), h: v.h * (to - from), w: v.w }; } this.CD = 10; const c = view.at(this.CD); this.ch = this.portrait ? c.h * .225 : c.h * .275; this.cg = this.ch * (this.portrait ? 1.62 : 1.66); this.short = view.height < 520 && !this.portrait; if (this.short) { this.big = .8; this.ch = c.h * .235; } this.cg = this.ch * (this.portrait ? 1.62 : 1.66); this.cy = this.short ? [-c.h * .045, -c.h * .33] : this.portrait ? [c.h * .085, -c.h * .2] : [c.h * .075, -c.h * .265];
  }
  /** Constrói uma peça por quadro, para não travar a rolagem. */
  work() { const t = this.queue.shift(); if (!t) return false; const m = build(t.tool, this.env, this.chrome); t.mesh = m; t.add(m); return true; }
  loadSheets(mobile) { if (this.loaded) return; this.loaded = true; certificates.forEach((c, i) => texture(mobile ? c.thumbnail : c.image.replace('.webp', '-md.webp'), t => this.sheets[i].setA(t))); }
  filter(category) {
    const next = this.tokens.filter(t => category === 'all' || t.tool.category === category);
    this.tokens.forEach(t => { t.from.copy(t.at); t.fromScale = t.scaleNow; t.on = next.includes(t) ? 1 : 0; }); next.forEach((t, i) => { t.slot = i; }); this.list = next; this.change = 0; this.offset = 0; this.velocity = 0;
  }
  tokenPose(t) {
    // Em pé, as peças correm em duas faixas. Deitado, em uma.
    const total = this.list.length;
    if (this.portrait && total <= 8) { // categoria filtrada: todas as peças visíveis de uma vez
      const cols = total > 2 ? 2 : 1, rows = Math.ceil(total / cols), h = Math.min(this.zone.h / rows, 2.1), r = Math.floor(t.slot / cols), alone = cols === 2 && total % 2 && t.slot === total - 1;
      const x = cols === 1 || alone ? 0 : (t.slot % 2 - .5) * this.zone.w * .47, y = this.zone.top - this.zone.h / 2 + ((rows - 1) / 2 - r) * h + .16;
      this.v.set(x + Math.sin(this.time * .5 + r) * .05, y + Math.sin(this.time * .8 + t.i) * .04, -this.D + 1.2); return t.on * Math.min(.84, (h - .36) / 1.6);
    }
    const lanes = this.portrait ? 2 : 1, lane = t.slot % lanes, slot = Math.floor(t.slot / lanes) + lane * .5, n = Math.ceil(this.list.length / lanes), length = n * this.space, loop = length > this.half * 1.7;
    let x = loop ? wrap(slot * this.space - this.offset + length / 2, length) - length / 2 : (slot - (n - 1) / 2 - (lanes - 1) * .25) * this.space + Math.sin(this.time * .35) * .35;
    if (!loop && length > this.view.at(this.D).w * .96) x = wrap(slot * this.space - this.offset + length / 2, Math.max(length, this.half * 2)) - Math.max(length, this.half * 2) / 2;
    const edge = smooth(this.half, this.half - 1.6, Math.abs(x)); this.v.set(x, (lanes === 2 ? this.zone.top - this.zone.h * (lane + .5) / 2 + .16 : this.short ? -1.1 : -.55) + Math.sin(x * .72 + 1 + lane * 2) * (lanes === 2 ? .09 : this.portrait ? .4 : this.short ? .25 : .62) + Math.sin(this.time * .8 + t.i) * .06, -this.D - x * x * .035 + 1.2); return edge * t.on * (lanes === 2 ? Math.min(this.big, (this.zone.h / 2 - .4) / 1.6) : this.big);
  }
  /** Traz a peça ao centro, usado pelo teclado. */
  center(i) { const lanes = this.portrait ? 2 : 1, s = this.tokens[i].slot; this.offset = (Math.floor(s / lanes) + (s % lanes) * .5) * this.space; this.velocity = 0; }
  sheetPose(s, out) {
    const n = this.count[s.row], length = n * this.cg, x = wrap(s.slot * this.cg + this.rows[s.row] + length / 2, length) - length / 2; out.set(x, this.cy[s.row], -this.CD - x * x * .012); return smooth(length / 2, length / 2 - this.cg * .5, Math.abs(x));
  }
  /** a: entrada das ferramentas. m: ferramentas viram certificados. out: saída. */
  update(dt, { a, m, out }, pointer, camera, view, toolHits, sheetHits, still, day) {
    this.visible = a > .001 && out < .999; if (!this.visible) { toolHits.forEach(h => place(h, null, 0, 0, camera, view, false)); sheetHits.forEach(h => place(h, null, 0, 0, camera, view, false)); return; }
    this.time += dt; this.change = Math.min(1, this.change + dt * 1.5); const ce = smooth(0, 1, this.change), run = still ? 0 : 1;
    this.velocity = damp(this.velocity, 0, 2.4, dt); this.offset += (.55 * run + this.velocity) * dt; this.rowV = this.rowV.map(v => damp(v, 0, 2.4, dt)); this.rows[0] += (-.32 * run + this.rowV[0]) * dt; this.rows[1] += (.32 * run + this.rowV[1]) * dt;
    this.updateMatrixWorld();
    const at = this.at ||= new THREE.Vector3();
    this.tokens.forEach((t, i) => {
      let s = this.tokenPose(t); at.copy(this.v); if (ce < 1) { at.lerpVectors(t.from, at, ce); at.y += Math.sin(ce * Math.PI) * .5 * (t.i % 2 ? 1 : -1); s = lerp(t.fromScale, s, ce); }
      t.at.copy(at); t.scaleNow = s; const active = this.hover === i || this.focus === i; t.hoverT = damp(t.hoverT, active ? 1 : 0, 8, dt);
      const rise = smooth(.1 + clamp(at.x / 24 + .25, 0, .5), .5 + clamp(at.x / 24 + .25, 0, .5), a); at.y -= (1 - rise) * 6;
      const d = clamp(at.x * .03 + .22, 0, .45), k = smooth(d, d + .5, m), sheet = this.sheets[i]; let flip = 0;
      if (k > 0) { const f = this.sheetPose(sheet, this.v); at.lerp(this.v, k); at.z += Math.sin(k * Math.PI) * 1.6; s *= lerp(1, .5 * Math.max(f, .2), Math.min(k * 2, 1)); flip = Math.min(k * 2, 1) * Math.PI / 2; }
      t.k = k; t.position.copy(at); t.position.z += t.hoverT * .8; t.scale.setScalar(Math.max(s * (1 + t.hoverT * .16), .0001)); t.turn += dt * (.5 + t.hoverT * 3.4) * run;
      const sway = Math.sin(t.turn) * .42 * (1 - t.hoverT) + t.hoverT * wrapAngle(t.turn); t.rotation.set(.10 - pointer.y * .08, lerp(sway + at.x * .05, flip, smooth(0, .2, k)), 0);
      t.visible = !!t.mesh && s > .01 && k < .5 && a > .02; if (t.mesh) t.mesh.material[0].emissiveIntensity = .10 + t.hoverT * .35;
      t.updateMatrixWorld(); const box = (this.box ||= new THREE.Object3D()); box.position.copy(t.position); box.scale.copy(t.scale); box.matrixWorld.compose(box.position, box.quaternion, box.scale).premultiply(this.matrixWorld);
      place(toolHits[i], box, 1.7, 1.8, camera, view, t.visible && s > this.big * .22 && Math.abs(at.x) < this.half - 1 && a > .6 && m < .08);
    });
    this.sheets.forEach((s, i) => {
      const f = this.sheetPose(s, this.v); s.position.copy(this.v); const t = s.token, k = t ? t.k : smooth(.4, .9, m), c = certificates[i], active = this.sheetHover === i || this.sheetFocus === i; s.hoverT = damp(s.hoverT, active ? 1 : 0, 9, dt);
      let ry = 0; if (t && k < 1) { s.position.copy(t.position); ry = -(1 - clamp(k * 2 - 1)) * Math.PI / 2; }
      const leave = smooth(clamp(this.v.x * .02 + .2, 0, .4), clamp(this.v.x * .02 + .2, 0, .4) + .6, out); s.position.y += leave * (s.row ? 9 : 11); s.position.z += leave * 3 + s.hoverT * .9;
      let H = this.ch, W = H * c.width / c.height; const max = this.cg * .92; if (W > max) { W = max; H = W * c.height / c.width; }
      const grow = (t ? smooth(.5, .85, k) * .4 + .6 : k); if (Math.abs(s.w - W) > 1e-3) s.size(W, H); s.scale.setScalar(grow);
      s.rotation.set(leave * -.6, ry - this.v.x * .035, 0); s.visible = k > .5 && f > .01; s.u.uOpacity.value = f * (1 - smooth(.6, 1, leave)) * smooth(.5, .56, k); s.u.uDim.value = .93; s.u.uEdge.value = .4 * (1 - day); s.u.uGlint.value = active ? s.hoverT : 0; s.renderOrder = 3 + (s.hoverT > .05 ? 4 : 0);
      s.updateMatrixWorld(); place(sheetHits[i], s, W, H, camera, view, s.visible && f > .5 && m > .92 && out < .25);
    });
  }
}
const wrapAngle = a => { const x = wrap(a + Math.PI, Math.PI * 2) - Math.PI; return x; };
