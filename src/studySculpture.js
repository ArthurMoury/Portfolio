import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// One machine, four configurations. The same physical parts (boxes, cylinders,
// rings and three gears) travel, rotate and resize from one stage to the next:
// conveyor -> code editor -> analytics board -> prompt lens.

const TAU = Math.PI * 2;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = v => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = v => ((v % TAU) + TAU) % TAU;

const COUNTS = { box: 40, cyl: 12, thin: 6, thick: 6 };
// slot layout: [px, py, pz, rx, ry, rz, sx, sy, sz, tone]
const S = (px, py, pz, sx, sy, sz, tone = 2, rx = 0, ry = 0, rz = 0) => [px, py, pz, rx, ry, rz, sx, sy, sz, tone];

function pad(list, count, dock) {
  const out = list.slice(0, count);
  for (let i = out.length; i < count; i++) {
    const src = list.length ? list[i % list.length] : dock;
    out.push([src[0], src[1], src[2], src[3], src[4], src[5], 0, 0, 0, src[9]]);
  }
  return out;
}

// Gear outline (12 teeth, root radius 0.8, outer radius 1).
function gearShape() {
  const teeth = 12, root = 0.8, outer = 1, hole = 0.22;
  const shape = new T.Shape();
  const step = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [a, root], [a + step * 0.22, root], [a + step * 0.34, outer], [a + step * 0.62, outer], [a + step * 0.74, root],
    ];
    pts.forEach(([ang, r], k) => {
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
      if (i === 0 && k === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const bore = new T.Path();
  bore.absarc(0, 0, hole, 0, TAU, true);
  shape.holes.push(bore);
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + Math.PI / 4;
    const h = new T.Path();
    h.absarc(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.11, 0, TAU, true);
    shape.holes.push(h);
  }
  return shape;
}
// The disc morph target clamps every tooth vertex back to the root circle,
// keeping vertex order identical so the teeth retract in place.
function gearGeometry() {
  const geo = new T.ExtrudeGeometry(gearShape(), { depth: 0.15, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 10 });
  geo.translate(0, 0, -0.075);
  const src = geo.getAttribute('position').array;
  const disc = new Float32Array(src.length);
  for (let i = 0; i < src.length; i += 3) {
    const x = src[i], y = src[i + 1], r = Math.hypot(x, y), k = r > 0.82 ? 0.82 / r : 1;
    disc[i] = x * k; disc[i + 1] = y * k; disc[i + 2] = src[i + 2];
  }
  geo.morphAttributes.position = [new T.Float32BufferAttribute(disc, 3)];
  return geo;
}

function checkGeometry() {
  const s = new T.Shape();
  s.moveTo(-0.18, 0.01); s.lineTo(-0.05, -0.12); s.lineTo(0.2, 0.14); s.lineTo(0.15, 0.19); s.lineTo(-0.05, -0.02); s.lineTo(-0.13, 0.06); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
}

// ---------------------------------------------------------------------------
// Stage layouts. Each returns slots for every part family at a given time, so
// idle motion (rollers, bars, lens) keeps running while parts are in flight.
// ---------------------------------------------------------------------------
const codeRows = [
  [[0, 0.26, 4], [0.31, 0.56, 2], [0.92, 0.24, 1]],
  [[0.16, 0.22, 2], [0.43, 0.68, 4]],
  [[0.16, 0.34, 2], [0.55, 0.44, 1], [1.04, 0.38, 2]],
  [[0.34, 0.2, 4], [0.59, 0.64, 2]],
  [[0.34, 0.48, 2], [0.87, 0.32, 4]],
  [[0.16, 0.18, 1]],
  [[0, 0.28, 4], [0.33, 0.52, 2], [0.9, 0.34, 2]],
  [[0.16, 0.42, 2], [0.63, 0.58, 4]],
];
const treeSpecs = [[0, 0.34, 3], [1, 0.26, 2], [1, 0.32, 2], [2, 0.22, 1], [1, 0.28, 2], [0, 0.3, 3], [1, 0.25, 2]];
const commits = [[-1.2, 0, 0], [-0.85, 0, 0], [-0.28, 0.34, 0.12], [0.28, 0.34, 0.12], [0.85, 0, 0], [1.2, 0, 0]];
const GIT = [-0.22, 1.32, 0.22];
const LENS = [0, -0.05, 0.18];
const conduitY = [0.52, -0.05, -0.62];

function automation(t) {
  const box = [], cyl = [], thin = [], thick = [];
  let nearest = 9;
  const work = [];
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.2 + i / 4) % 1;
    const x = -1.92 + u * 3.84;
    const fade = smooth(u / 0.1) * smooth((1 - u) / 0.1);
    nearest = Math.min(nearest, Math.abs(x));
    work.push([x, fade, smooth((x - 0.04) / 0.24)]);
  }
  const engage = 1 - smooth((nearest - 0.06) / 0.36);
  box.push(S(0, -0.22, -0.52, 4.2, 0.18, 0.12, 3), S(0, -0.22, 0.52, 4.2, 0.18, 0.12, 3));
  box.push(S(0, 0.38, -0.66, 0.2, 1.56, 0.22, 0), S(0, 0.38, 0.66, 0.2, 1.56, 0.22, 0));
  box.push(S(0, 1.12, 0, 0.36, 0.22, 1.58, 3));
  box.push(S(0, 0.62 - engage * 0.24, 0, 0.42, 0.2, 0.64, 0));
  box.push(S(0, 0.94 - engage * 0.12, 0, 0.1, 0.5, 0.1, 4));
  work.forEach(([x, f]) => box.push(S(x, 0.03, 0, 0.46 * f, 0.3 * f, 0.54 * f, 1)));
  work.forEach(([x, f, done]) => box.push(S(x, 0.195, 0, 0.3 * f, 0.05 * f, 0.36 * f, 1 + done * 3)));
  for (const lx of [-1.9, 1.9]) for (const lz of [-0.42, 0.42]) box.push(S(lx, -0.62, lz, 0.12, 0.7, 0.12, 0));
  box.push(S(2.42, 0.05, 0.32, 0.3, 0.04, 0.02, 4));
  const roll = wrap(-t * 2.4);
  for (let i = 0; i < 9; i++) cyl.push(S(-1.84 + i * 0.46, -0.22, 0, 0.17, 0.96, 0.17, 2, Math.PI / 2, roll));
  for (const gx of [-0.96, -0.14, 0.61]) cyl.push(S(gx, -0.78, 0.4, 0.15, 0.28, 0.15, 0, Math.PI / 2));
  thin.push(S(0, 0.05, 0, 0.7, 0.7, 0.7, 3, 0, Math.PI / 2));
  const spin = -t * 1.3;
  return {
    box, cyl, thin, thick,
    gears: [
      [...S(-0.96, -0.78, 0.46, 0.52, 0.52, 0.8, 3, 0, 0, wrap(spin)), 0],
      [...S(-0.14, -0.78, 0.46, 0.39, 0.39, 0.8, 4, 0, 0, wrap(-spin * 1.33 + 0.26)), 0],
      [...S(0.61, -0.78, 0.46, 0.46, 0.46, 0.8, 2, 0, 0, wrap(spin * 1.13 + 0.12)), 0],
    ],
    panels: [S(0, -0.26, 0, 4.06, 0.92, 0.12, 0, -Math.PI / 2), S(2.42, -0.18, 0, 0.5, 0.86, 0.44, 0)],
    pulse: engage,
  };
}

function software(t) {
  const box = [], cyl = [], thin = [], thick = [];
  box.push(S(0, 0.81, 0.072, 2.94, 0.22, 0.02, 1));
  box.push(S(-1.14, -0.11, 0.074, 0.66, 1.58, 0.02, 0.5));
  treeSpecs.forEach(([indent, len, tone], i) => box.push(S(-1.38 + indent * 0.08 + len / 2, 0.52 - i * 0.17, 0.09, len, 0.048, 0.025, tone)));
  const row = Math.floor((t * 1.4) % codeRows.length);
  codeRows.forEach((tokens, r) => tokens.forEach(([x0, len, tone]) =>
    box.push(S(-0.66 + x0 + len / 2, 0.54 - r * 0.17, r === row ? 0.13 : 0.095, len, 0.057, 0.03, tone))));
  const card = [-1.62, -0.72 + Math.sin(t * 1.4) * 0.04, 0.44];
  for (let i = 0; i < 3; i++) box.push(S(card[0] + 0.18 - i * 0.025, card[1] + 0.1 - i * 0.11, card[2] + 0.052, 0.28 - i * 0.05, 0.048, 0.025, i ? 2 : 3));
  const blink = Math.sin(t * 9) > -0.2 ? 1 : 0;
  box.push(S(-0.15 + ((t * 1.4) % 1) * 0.95, 0.54 - row * 0.17, 0.12, 0.032, 0.1 * blink, 0.04, 4));
  commits.forEach(([x, y, z]) => cyl.push(S(GIT[0] + x, GIT[1] + y, GIT[2] + z, 0.084, 0.04, 0.084, 0, Math.PI / 2)));
  cyl.push(S(1.74, -0.34, -0.44, 0.16, 1.12, 0.16, 3));
  [-0.36, 0, 0.36].forEach(dy => thin.push(S(1.74, -0.34 + dy + 0.12, -0.44, 0.57, 0.57, 0.57, 4, Math.PI / 2)));
  commits.forEach(([x, y, z]) => thick.push(S(GIT[0] + x, GIT[1] + y, GIT[2] + z, 0.085, 0.085, 0.085, 4)));
  const spin = wrap(t * 0.6);
  return {
    box, cyl, thin, thick,
    gears: [-1, 0, 1].map((k, i) => [...S(1.74, -0.34 + k * 0.36 + Math.sin(t * 1.6 + i) * 0.03, -0.44, 0.7, 0.7, 1.6, i === 2 ? 3 : 0, -Math.PI / 2, 0, spin), 1]),
    panels: [S(0, 0, 0, 3.12, 2.02, 0.12, 0), S(card[0], card[1], card[2], 0.88, 0.62, 0.08, 0)],
    card,
  };
}

function analytics(t) {
  const box = [], cyl = [], thin = [], thick = [];
  for (let i = 0; i < 7; i++) {
    const h = Math.max(0.24, 0.45 + (i % 4) * 0.32 + Math.sin(t * 1.7 + i * 0.85) * (0.26 + (i % 3) * 0.14));
    box.push(S(-1.82 + i * 0.3, -0.86 + h / 2, -0.58, 0.22, h, 0.24, i % 3 === 0 ? 4 : i % 3 === 1 ? 2 : 1));
  }
  for (let i = 0; i < 4; i++) {
    const z = 0.16 + i * 0.26;
    const len = 1.66 * (0.32 + 0.58 * (0.5 + 0.5 * Math.sin(t * 1.25 + i * 1.15)));
    box.push(S(-0.96, -0.82, z, 1.76, 0.08, 0.14, 1));
    box.push(S(-1.79 + len / 2, -0.79, z, len, 0.11, 0.1, i % 2 ? 3 : 4));
  }
  box.push(S(0, -0.88, 0, 4.24, 2.44, 0.03, 1, -Math.PI / 2));
  cyl.push(S(1.12, -0.45, 0.52, 0.12, 0.9, 0.12, 4));
  thin.push(S(1.12, -0.86, 0.52, 0.86, 0.86, 0.86, 3, Math.PI / 2));
  thin.push(S(1.12, -0.22, 0.52, 0.6, 0.6, 0.6, 2, Math.PI / 2 + Math.sin(t * 0.8) * 0.12));
  const spin = wrap(t * 0.35);
  const layers = [[0.72, 0.12, -0.81, 0], [0.54, 0.2, -0.65, 2], [0.36, 0.3, -0.4, 4]];
  return {
    box, cyl, thin, thick,
    gears: layers.map(([r, h, y, tone], i) => [...S(1.12, y, 0.52, r / 0.8, r / 0.8, h / 0.15, tone, -Math.PI / 2, 0, spin * (i % 2 ? -1 : 1)), 1]),
    panels: [S(0, -0.96, 0, 4.35, 2.55, 0.14, 0, -Math.PI / 2), S(1.12, -0.87, 0.52, 1.6, 1.6, 0.04, 3, -Math.PI / 2)],
  };
}

function prompt(t, curves) {
  const box = [], cyl = [], thin = [], thick = [];
  const turn = t * 0.26;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + turn;
    box.push(S(LENS[0] + Math.cos(a) * 0.76, LENS[1] + Math.sin(a) * 0.76, LENS[2], 0.05, 0.14, 0.08, 0, 0, 0, wrap(a + Math.PI / 2)));
  }
  const cycle = (t * 0.42) % 3;
  const active = Math.floor(cycle);
  const p = smooth(cycle - active);
  const pos = new T.Vector3(), tan = new T.Vector3();
  curves.forEach((curve, i) => {
    curve.getPoint(i === active ? p : 0, pos);
    curve.getTangent(i === active ? p : 0, tan);
    const on = i === active ? Math.sin(p * Math.PI) : 0;
    box.push(S(pos.x, pos.y, pos.z, 0.16 * on, 0.06 * on, 0.06 * on, 4, 0, 0, Math.atan2(tan.y, tan.x)));
  });
  thin.push(S(LENS[0], LENS[1], LENS[2], 0.76, 0.76, 0.76, 3));
  thin.push(S(LENS[0], LENS[1], LENS[2], 0.58, 0.58, 0.58, 2, 0, 0, wrap(-t * 0.44)));
  thin.push(S(LENS[0], LENS[1], LENS[2], 0.5, 0.5, 0.5, 4, 0.6 + Math.sin(t * 0.5) * 0.2, wrap(t * 0.5)));
  const spin = t * 0.7;
  return {
    box, cyl, thin, thick,
    gears: [0.62, 0.48, 0.34].map((r, i) => [...S(LENS[0], LENS[1], LENS[2] - 0.08 + i * 0.07, r / 0.8, r / 0.8, 0.3, i === 1 ? 4 : 1, 0, 0, wrap(spin * (i % 2 ? -1 : 1))), 1]),
    panels: [S(-2.06, -0.05, 0.12, 1.78, 2.2, 0.11, 3, 0, 0.24), S(2.06, -0.05, 0.12, 1.78, 2.2, 0.11, 4, 0, -0.24)],
    active, p,
  };
}

const ANCHORS = {
  wide: [
    { x: 0.62, y: -0.22, rx: 0.24, ry: -0.32, s: 1 },
    { x: -0.78, y: -0.14, rx: 0.14, ry: 0.28, s: 0.96 },
    { x: 0.88, y: 0.14, rx: 0.32, ry: -0.34, s: 0.94 },
    { x: 0, y: -0.34, rx: 0.08, ry: 0, s: 1 },
  ],
  compact: [
    { x: 0, y: -0.15, rx: 0.24, ry: -0.32, s: 0.7 },
    { x: 0, y: -0.15, rx: 0.14, ry: 0.28, s: 0.68 },
    { x: 0, y: -0.1, rx: 0.32, ry: -0.34, s: 0.66 },
    { x: 0, y: -0.12, rx: 0.08, ry: 0, s: 0.6 },
  ],
};

export function createStudyRenderer(canvas) {
  const compact = canvas.ownerDocument.documentElement.clientWidth < 900;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact ? 1.25 : 1.6));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  let env = null;
  const scene = new T.Scene();
  if (!compact) {
    const generator = new T.PMREMGenerator(renderer);
    const studio = new RoomEnvironment();
    env = generator.fromScene(studio, 0.04);
    scene.environment = env.texture;
    studio.dispose();
    generator.dispose();
  }
  scene.add(new T.HemisphereLight(0xf1f1ef, 0x16191e, compact ? 2.2 : 1.35));
  const key = new T.DirectionalLight(0xf7f8fa, compact ? 3 : 2.5);
  key.position.set(-3.5, 5.8, 5.6);
  const rim = new T.DirectionalLight(0xd5d9df, compact ? 2.3 : 1.95);
  rim.position.set(5, 3, -4);
  const fill = new T.DirectionalLight(0x8e949e, compact ? 1.4 : 1.05);
  fill.position.set(2.5, -4, 4.2);
  scene.add(key, rim, fill);

  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
  const assembly = new T.Group();
  scene.add(assembly);

  const disposables = [];
  const keep = x => { disposables.push(x); return x; };
  const palette = [0x202329, 0x4b5059, 0x868c96, 0xd4d7dc, 0xebedf0].map(c => new T.Color(c));
  const toneColor = (tone, out) => {
    const k = Math.max(0, Math.min(3.999, tone));
    const i = Math.floor(k);
    return out.lerpColors(palette[i], palette[i + 1], k - i);
  };
  const metal = () => keep(new T.MeshStandardMaterial({ color: 0xffffff, metalness: compact ? 0.62 : 0.86, roughness: compact ? 0.32 : 0.26 }));

  const families = {
    box: new T.InstancedMesh(keep(new RoundedBoxGeometry(1, 1, 1, 2, 0.06)), metal(), COUNTS.box),
    cyl: new T.InstancedMesh(keep(new T.CylinderGeometry(0.5, 0.5, 1, 24)), metal(), COUNTS.cyl),
    thin: new T.InstancedMesh(keep(new T.TorusGeometry(1, 0.03, 10, compact ? 48 : 80)), metal(), COUNTS.thin),
    thick: new T.InstancedMesh(keep(new T.TorusGeometry(1, 0.26, 10, 24)), metal(), COUNTS.thick),
  };
  Object.values(families).forEach(m => { m.frustumCulled = false; assembly.add(m); });

  const gearGeo = keep(gearGeometry());
  const gears = [0, 1, 2].map(() => {
    const mesh = new T.Mesh(gearGeo, keep(new T.MeshStandardMaterial({ color: 0xffffff, metalness: compact ? 0.65 : 0.9, roughness: 0.22 })));
    mesh.morphTargetInfluences = [0];
    assembly.add(mesh);
    return mesh;
  });

  const panelGeo = keep(new RoundedBoxGeometry(1, 1, 1, 3, 0.05));
  const screenGeo = keep(new T.PlaneGeometry(0.92, 0.93));
  const screens = [];
  const panels = [0, 1].map(() => {
    const mesh = new T.Mesh(panelGeo, keep(new T.MeshStandardMaterial({ color: 0xffffff, metalness: compact ? 0.6 : 0.85, roughness: 0.28 })));
    const c = document.createElement('canvas');
    c.width = 512; c.height = 640;
    const tex = keep(new T.CanvasTexture(c));
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const screen = new T.Mesh(screenGeo, keep(new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0 })));
    screen.position.z = 0.51;
    mesh.add(screen);
    assembly.add(mesh);
    screens.push({ ctx: c.getContext('2d'), tex, mat: screen.material });
    return mesh;
  });

  // Stage-only details that fade with their configuration.
  const decorMetal = keep(new T.MeshStandardMaterial({ color: 0x868c96, metalness: 0.85, roughness: 0.3, transparent: true }));
  const gitCurves = [
    new T.CatmullRomCurve3([new T.Vector3(-1.35, 0, 0), new T.Vector3(1.35, 0, 0)]),
    new T.CatmullRomCurve3([new T.Vector3(-0.85, 0, 0), new T.Vector3(-0.42, 0.36, 0.12), new T.Vector3(0.42, 0.36, 0.12), new T.Vector3(0.85, 0, 0)]),
  ];
  const git = new T.Group();
  git.position.set(...GIT);
  gitCurves.forEach(c => git.add(new T.Mesh(keep(new T.TubeGeometry(c, 28, 0.024, 8, false)), decorMetal)));
  assembly.add(git);

  const check = new T.Mesh(keep(checkGeometry()), keep(new T.MeshStandardMaterial({ color: 0xebedf0, metalness: 0.9, roughness: 0.2 })));
  assembly.add(check);

  const areaCols = 28;
  const areaIndex = [];
  for (let i = 0; i < areaCols; i++) { const a = i * 2; areaIndex.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const areas = [[0xd4d7dc, -0.46, 0], [0x626873, -0.82, 1]].map(([color, z, k]) => {
    const geo = keep(new T.BufferGeometry());
    const attr = new T.BufferAttribute(new Float32Array((areaCols + 1) * 6), 3);
    attr.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position', attr);
    geo.setIndex(areaIndex);
    const mesh = new T.Mesh(geo, keep(new T.MeshStandardMaterial({ color, metalness: 0.8, roughness: 0.26, side: T.DoubleSide })));
    mesh.position.set(0.28, -0.86, z);
    mesh.frustumCulled = false;
    assembly.add(mesh);
    return { mesh, attr, geo, k };
  });

  const conduitCurves = conduitY.map(cy => new T.CatmullRomCurve3([
    new T.Vector3(-1.22, cy, 0.02), new T.Vector3(-0.62, cy * 0.52, 0.16), new T.Vector3(...LENS),
    new T.Vector3(0.62, cy * 0.52, 0.16), new T.Vector3(1.22, cy, 0.02),
  ]));
  const conduits = new T.Group();
  conduitCurves.forEach(c => conduits.add(new T.Mesh(keep(new T.TubeGeometry(c, 36, 0.016, 8, false)), decorMetal)));
  assembly.add(conduits);
  const conduitMat = keep(decorMetal.clone());
  conduits.children.forEach(m => { m.material = conduitMat; });

  const prism = new T.Group();
  prism.position.set(...LENS);
  const prismCore = new T.Mesh(keep(new T.OctahedronGeometry(0.34, 0)), keep(new T.MeshPhysicalMaterial({ color: 0xdcdddf, metalness: 0.85, roughness: 0.1, clearcoat: 1, flatShading: true })));
  const prismShell = new T.Mesh(keep(new T.OctahedronGeometry(0.42, 0)), keep(new T.MeshBasicMaterial({ color: 0xf1f1ef, wireframe: true, transparent: true, opacity: 0.28 })));
  prism.add(prismCore, prismShell);
  assembly.add(prism);

  function drawCards(lang, row) {
    const en = lang === 'en';
    const cards = [
      { title: 'PROMPT', tag: en ? 'Input' : 'Entrada', rows: en ? [['Context', 'User goal and system limits'], ['Instruction', 'Structure clear next steps'], ['Format', 'Concise verified response']] : [['Contexto', 'Cenário e limites do sistema'], ['Objetivo', 'Estruturar etapas com clareza'], ['Formato', 'Resposta direta e verificável']] },
      { title: en ? 'OUTPUT' : 'RESPOSTA', tag: en ? 'Ready' : 'Pronto', rows: en ? [['Intent mapped', 0.88], ['Rules validated', 0.74], ['Structured result', 0.94]] : [['Intenção mapeada', 0.88], ['Regras validadas', 0.74], ['Entrega estruturada', 0.94]], output: true },
    ];
    cards.forEach((card, ci) => {
      const { ctx, tex } = screens[ci];
      ctx.fillStyle = '#13161b'; ctx.fillRect(0, 0, 512, 640);
      ctx.fillStyle = '#1c2027'; ctx.fillRect(0, 0, 512, 74);
      ctx.fillStyle = card.output ? '#f1f1ef' : '#aeb3b9';
      ctx.font = '500 22px Sora, sans-serif'; ctx.fillText(card.title, 34, 46);
      ctx.fillStyle = '#6c727d'; ctx.font = '400 18px Hanken, sans-serif'; ctx.fillText(card.tag, 400, 45);
      card.rows.forEach(([label, extra], i) => {
        const y = 112 + i * 162;
        const current = i === row, lit = card.output ? i <= row : current;
        ctx.fillStyle = current ? '#252932' : '#181b21';
        ctx.beginPath(); ctx.roundRect(30, y, 452, 134, 14); ctx.fill();
        ctx.strokeStyle = current ? '#f1f1ef' : '#32363f'; ctx.lineWidth = current ? 3 : 1.5; ctx.stroke();
        if (card.output) {
          ctx.beginPath(); ctx.arc(64, y + 48, 14, 0, TAU); ctx.fillStyle = lit ? '#f1f1ef' : '#2d3139'; ctx.fill();
          ctx.fillStyle = lit ? '#f1f1ef' : '#7b808a'; ctx.font = '500 25px Sora, sans-serif'; ctx.fillText(label, 94, y + 57);
          ctx.fillStyle = '#272b33'; ctx.beginPath(); ctx.roundRect(54, y + 88, 396, 14, 7); ctx.fill();
          ctx.fillStyle = current ? '#f1f1ef' : lit ? '#aeb3b9' : '#434852';
          ctx.beginPath(); ctx.roundRect(54, y + 88, Math.round(396 * extra), 14, 7); ctx.fill();
        } else {
          if (current) { ctx.fillStyle = '#f1f1ef'; ctx.fillRect(30, y + 20, 6, 94); }
          ctx.fillStyle = current ? '#f1f1ef' : '#9aa0a8'; ctx.font = '500 28px Sora, sans-serif'; ctx.fillText(label, 56, y + 54);
          ctx.fillStyle = current ? '#d4d7dc' : '#6c727c'; ctx.font = '400 21px Hanken, sans-serif'; ctx.fillText(extra, 56, y + 96);
        }
      });
      tex.needsUpdate = true;
    });
  }
  let lastRow = -1, lastLang = '';
  document.fonts?.ready.then(() => { lastRow = -1; });

  const dummy = new T.Object3D();
  const color = new T.Color();
  const stages = [automation, software, analytics, t => prompt(t, conduitCurves)];
  let w = 0, h = 0;

  function place(obj, a, b, k, i) {
    const tt = k.t, arc = Math.sin(tt * Math.PI);
    const lift = 0.3 + (i % 5) * 0.08;
    const kick = ((i % 3) - 1) * 0.35;
    obj.position.set(lerp(a[0], b[0], tt), lerp(a[1], b[1], tt) + arc * lift, lerp(a[2], b[2], tt) + arc * kick);
    obj.rotation.set(lerp(a[3], b[3], tt) + arc * 0.5 * ((i % 2) * 2 - 1), lerp(a[4], b[4], tt) + arc * 0.8, lerp(a[5], b[5], tt) + arc * 0.3);
    obj.scale.set(Math.max(1e-4, lerp(a[6], b[6], tt)), Math.max(1e-4, lerp(a[7], b[7], tt)), Math.max(1e-4, lerp(a[8], b[8], tt)));
    return lerp(a[9], b[9], tt);
  }
  // Leading parts depart first: a left-to-right wave through the machine.
  const timing = (u, targetX) => ({ t: smooth((u - 0.1 - clamp01((targetX + 2.4) / 4.8) * 0.2) / 0.6) });

  return {
    paint(frame) {
      const { width, height, slide = 0, vertical: isCompact, time = 0, presence = 1, language = 'pt' } = frame;
      if (!width || !height) return;
      if (width !== w || height !== h) {
        w = width; h = height;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const s = Math.max(0, Math.min(3, slide));
      const k = Math.min(2, Math.floor(s));
      const u = s - k;
      const A = stages[k](time);
      const B = stages[k + 1](time);
      const weight = j => 1 - smooth((Math.abs(s - j) - 0.15) / 0.45);

      for (const fam of ['box', 'cyl', 'thin', 'thick']) {
        const dock = A.box[0];
        const from = pad(A[fam], COUNTS[fam], dock);
        const to = pad(B[fam], COUNTS[fam], B.box[0]);
        const mesh = families[fam];
        for (let i = 0; i < COUNTS[fam]; i++) {
          const tone = place(dummy, from[i], to[i], timing(u, to[i][0]), i);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          mesh.setColorAt(i, toneColor(tone, color));
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      gears.forEach((mesh, i) => {
        const a = A.gears[i], b = B.gears[i];
        const tm = timing(u, b[0]);
        const tone = place(mesh, a, b, tm, i + 7);
        mesh.morphTargetInfluences[0] = lerp(a[10], b[10], smooth(tm.t * 1.4));
        toneColor(tone, mesh.material.color);
      });
      panels.forEach((mesh, i) => {
        const a = A.panels[i], b = B.panels[i];
        const tone = place(mesh, a, b, timing(u, b[0] * 0.5), i + 3);
        toneColor(tone, mesh.material.color);
      });

      const w1 = weight(1), w2 = weight(2), w3 = weight(3);
      git.visible = w1 > 0.01; git.scale.setScalar(Math.max(1e-4, w1));
      decorMetal.opacity = w1;
      const card = software(time).card;
      check.visible = w1 > 0.01;
      check.position.set(card[0] - 0.2, card[1], card[2] + 0.045);
      check.scale.setScalar(Math.max(1e-4, w1));
      areas.forEach(({ mesh, attr, geo, k: series }) => {
        mesh.visible = w2 > 0.01;
        if (!mesh.visible) return;
        const arr = attr.array;
        for (let i = 0; i <= areaCols; i++) {
          const x = i / areaCols * 1.72, q = i / areaCols;
          const hgt = series ? 0.84 + 0.36 * Math.cos(q * 4 + time * 0.9) + 0.2 * Math.sin(q * 6.8 - time * 0.6)
            : 0.56 + 0.48 * Math.sin(q * 4.8 - time * 1.15) + 0.26 * Math.cos(q * 8.4 + time * 0.7);
          arr.set([x, 0, 0, x, Math.max(0.18, hgt) * w2, 0], i * 6);
        }
        attr.needsUpdate = true;
        geo.computeVertexNormals();
      });
      conduits.visible = w3 > 0.01; conduitMat.opacity = w3;
      prism.visible = w3 > 0.01;
      prism.scale.setScalar(Math.max(1e-4, w3) * (1 + Math.sin(time * 1.3) * 0.05));
      prismCore.rotation.set(Math.sin(time * 0.55) * 0.35, time * 0.72, 0);
      prismShell.rotation.y = -time * 0.45;
      const screenAlpha = smooth((w3 - 0.35) / 0.65);
      screens.forEach(sc => { sc.mat.opacity = screenAlpha; });
      if (w3 > 0.01) {
        const row = Math.floor((time * 0.42) % 3);
        if (row !== lastRow || language !== lastLang) { lastRow = row; lastLang = language; drawCards(language, row); }
      }

      const anchors = isCompact ? ANCHORS.compact : ANCHORS.wide;
      const ga = anchors[k], gb = anchors[k + 1];
      const gt = smooth((u - 0.08) / 0.84);
      assembly.position.set(lerp(ga.x, gb.x, gt), lerp(ga.y, gb.y, gt), 0);
      assembly.rotation.set(lerp(ga.rx, gb.rx, gt), lerp(ga.ry, gb.ry, gt) + Math.sin(time * 0.35) * 0.05, 0);
      assembly.scale.setScalar(lerp(ga.s, gb.s, gt) * (0.88 + 0.12 * presence));

      const fov = T.MathUtils.degToRad(camera.fov);
      const fitH = isCompact ? 5.6 : 4.9, fitW = isCompact ? 4.4 : 7.6;
      const radius = Math.max(fitH / (2 * Math.tan(fov / 2)), fitW / (2 * Math.tan(fov / 2) * Math.max(0.42, width / height)));
      const lookY = 2 * Math.tan(fov / 2) * radius * (isCompact ? 0.11 : 0.04);
      camera.position.set(0, lookY, radius);
      camera.lookAt(0, lookY, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      disposables.forEach(d => d.dispose());
      Object.values(families).forEach(m => m.dispose());
      env?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
