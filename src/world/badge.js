import * as THREE from 'three';
import { clamp, damp } from './math';
import { setup } from './card';

const N = 11;                       // pontos do cordão, o último é o fecho do crachá
const image = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

async function face(photo, labels) {
  const c = document.createElement('canvas'); c.width = 1000; c.height = 1420; const g = c.getContext('2d');
  g.fillStyle = '#141518'; g.fillRect(0, 0, 1000, 1420);
  const l = g.createLinearGradient(0, 0, 1000, 1420); l.addColorStop(0, 'rgba(255,255,255,.10)'); l.addColorStop(.5, 'rgba(255,255,255,.015)'); l.addColorStop(1, 'rgba(255,255,255,.05)'); g.fillStyle = l; g.fillRect(0, 0, 1000, 1420);
  g.fillStyle = '#050506'; g.beginPath(); g.roundRect(405, 62, 190, 40, 20); g.fill();
  const img = await image(photo); g.save(); g.beginPath(); g.roundRect(70, 168, 860, 860, 26); g.clip(); if (img) g.drawImage(img, 70, 168, 860, 860); g.restore();
  g.fillStyle = '#f3f4f5'; g.font = '600 96px Sora, sans-serif'; g.letterSpacing = '-4px'; g.fillText('Arthur Moury', 66, 1158);
  g.fillStyle = '#b4b9bf'; g.font = '500 47px Hanken, sans-serif'; g.letterSpacing = '0px'; g.fillText(labels[0], 70, 1238); g.fillText(labels[1], 70, 1300);
  g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(70, 1352, 860, 4); g.fillStyle = '#fff'; g.fillRect(70, 1352, 430, 4);
  return setup(new THREE.CanvasTexture(c));
}

export class Badge extends THREE.Group {
  constructor(env, metal) {
    super(); this.visible = false; this.w = 2; this.h = 2.84; this.live = false; this.free = false; this.yaw = 0; this.yawV = 0;
    const { w, h } = this, r = .13, shape = new THREE.Shape();
    shape.moveTo(-w / 2 + r, -h / 2); shape.lineTo(w / 2 - r, -h / 2); shape.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); shape.lineTo(w / 2, h / 2 - r); shape.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
    shape.lineTo(-w / 2 + r, h / 2); shape.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); shape.lineTo(-w / 2, -h / 2 + r); shape.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    const g = new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -.025);
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    this.front = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .5, metalness: 0, specularIntensity: .25, clearcoat: .3, clearcoatRoughness: .34, envMap: env, envMapIntensity: .22, toneMapped: false });
    const side = new THREE.MeshStandardMaterial({ color: '#c3c7cc', metalness: 1, roughness: .25, envMap: env });
    this.card = new THREE.Mesh(g, [this.front, side]); this.body = new THREE.Group(); this.card.position.y = -h / 2 - .16; this.body.add(this.card);
    const chrome = new THREE.MeshStandardMaterial({ color: '#d5d8dc', metalness: 1, roughness: .16, envMap: env });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.12, .024, 10, 28), chrome); ring.position.y = -.17; ring.rotation.y = Math.PI / 2; this.body.add(ring);
    const clip = new THREE.Mesh(new THREE.CapsuleGeometry(.062, .13, 6, 14), chrome); clip.position.y = .02; this.body.add(clip); this.add(this.body);
    this.points = Array.from({ length: N + 1 }, () => ({ p: new THREE.Vector3(), o: new THREE.Vector3() }));
    this.curve = new THREE.CatmullRomCurve3(Array.from({ length: N }, () => new THREE.Vector3()));
    this.S = 40; const strap = new THREE.BufferGeometry(); strap.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.S + 1) * 6), 3)); strap.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((this.S + 1) * 4), 2));
    const idx = []; for (let i = 0; i < this.S; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } strap.setIndex(idx);
    for (let i = 0; i <= this.S; i++) { strap.attributes.uv.setXY(i * 2, 0, i * .35); strap.attributes.uv.setXY(i * 2 + 1, .12, i * .35); }
    this.strap = new THREE.Mesh(strap, new THREE.MeshStandardMaterial({ color: '#5b6067', roughness: .72, metalness: .35, side: THREE.DoubleSide, envMap: env, envMapIntensity: .6, bumpMap: metal, bumpScale: .6 })); this.strap.frustumCulled = false; this.add(this.strap);
    this.anchor = new THREE.Vector3(); this.length = 3; this.grab = null; this.v = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
  }
  async label(photo, labels) { this.front.map?.dispose(); this.front.map = this.front.emissiveMap = await face(photo, labels); this.front.emissive.set('#fff'); this.front.emissiveIntensity = .52; this.front.needsUpdate = true; }
  layout(x, top, length, scale) { this.anchor.set(x / scale, top / scale, 0); this.length = length / scale; this.scale.setScalar(scale); if (!this.free) this.park(); }
  /** Guarda o crachá acima da tela até a queda. */
  park() { this.free = false; this.points.forEach((n, i) => { n.p.copy(this.anchor); n.p.y += 3.6 + (N - i) * .1; n.o.copy(n.p); }); }
  drop() { if (this.free) return; this.free = true; this.yaw = this.yawV = 0; }
  settle() { this.free = true; this.points.forEach((n, i) => { n.p.copy(this.anchor); n.p.y -= i < N ? this.length * i / (N - 1) : this.length + this.h + .16; n.o.copy(n.p); }); this.yawV = 0; this.#pose(0); }

  update(dt) {
    if (!this.free) { this.visible = false; return; } this.visible = true;
    const steps = Math.max(1, Math.min(6, Math.round(dt / .0083))), h = Math.min(dt / steps, .0125);
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i <= N; i++) { const { p, o } = this.points[i]; const heavy = i >= N - 1; this.v.copy(p).sub(o).multiplyScalar(heavy ? .986 : .975); if (this.v.y > 0 && !this.grab) this.v.y *= .84; o.copy(p); p.add(this.v); p.y -= 22 * h * h; }
      const seg = this.length / (N - 1);
      for (let k = 0; k < 9; k++) {
        this.points[0].p.copy(this.anchor);
        for (let i = 0; i < N - 1; i++) this.#link(this.points[i], this.points[i + 1], seg, i === 0 ? 0 : .5, i >= N - 2 ? .16 : .5, .82);
        this.#link(this.points[N - 1], this.points[N], this.h + .16, .72, .28, 1);
        if (this.grab) this.points[N].p.lerp(this.grab, .22);
      }
      const push = (this.points[N].p.x - this.points[N].o.x) * 26; this.yawV += (-this.yaw * 26 - this.yawV * 5 + push * 5) * h; this.yaw += this.yawV * h;
    }
    this.#pose(dt);
  }
  #link(a, b, rest, ka, kb, stiff) { const d = this.a.copy(b.p).sub(a.p), l = d.length() || 1e-4, f = l > rest || stiff === 1 ? (l - rest) / l * stiff : 0, s = ka + kb; a.p.addScaledVector(d, f * ka / s); b.p.addScaledVector(d, -f * kb / s); }
  #pose() {
    const clip = this.points[N - 1].p, end = this.points[N].p, down = this.a.copy(end).sub(clip).normalize();
    this.q.setFromUnitVectors(this.b.set(0, -1, 0), down); this.body.position.copy(clip); this.body.quaternion.copy(this.q); this.body.rotateY(clamp(this.yaw, -2.2, 2.2));
    this.points.slice(0, N).forEach((n, i) => this.curve.points[i].copy(n.p));
    const pos = this.strap.geometry.attributes.position, t = this.b, side = this.v;
    for (let i = 0; i <= this.S; i++) {
      this.curve.getPoint(i / this.S, this.a); const n = this.curve.points[Math.min(N - 1, Math.floor(i / this.S * (N - 1)) + 1)], m = this.curve.points[Math.floor(i / this.S * (N - 1) * .999)];
      t.copy(n).sub(m).normalize(); const twist = this.yaw * (i / this.S) ** 2 * .8; side.set(Math.cos(twist), 0, Math.sin(twist)); side.addScaledVector(t, -side.dot(t)).normalize().multiplyScalar(.105);
      pos.setXYZ(i * 2, this.a.x - side.x, this.a.y - side.y, this.a.z - side.z); pos.setXYZ(i * 2 + 1, this.a.x + side.x, this.a.y + side.y, this.a.z + side.z);
    }
    pos.needsUpdate = true; this.strap.geometry.computeVertexNormals();
  }
}
