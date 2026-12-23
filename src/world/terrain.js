import * as THREE from 'three';
import { clamp, noise, random2, ridged, smooth } from './math';

// O percurso inteiro acontece neste vale. "d" é a distância percorrida pela câmera.
export const pathX = d => Math.sin(d * .0062) * 42 * smooth(90, 320, d);

// Cada montanha é uma pirâmide irregular de quatro a seis faces.
const CELL = 76;
function pyramid(dx, dy, seed, tall, slope) {
  const sides = 4 + Math.floor(random2(seed, 3) * 3), turn = random2(seed, 7) * 6.28; let reach = 0;
  for (let i = 0; i < sides; i++) { const a = turn + (i + (random2(seed, i + 11) - .5) * .5) / sides * 6.283; reach = Math.max(reach, dx * Math.cos(a) + dy * Math.sin(a)); }
  return tall - reach * slope;
}
function range(x, d) {
  let h = -40; const i = Math.floor(x / CELL), j = Math.floor(d / CELL);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const u = i + a, v = j + b, seed = u * 17.13 + v * 5.71, px = (u + .15 + random2(u, v) * .7) * CELL, pd = (v + .15 + random2(v + 40, u) * .7) * CELL;
    h = Math.max(h, pyramid(x - px, d - pd, seed, 26 + random2(u + 9, v) * 62, .92 + random2(u, v + 5) * .5));
  }
  return h;
}
export function height(x, d) {
  const off = Math.abs(x - pathX(d)), valley = smooth(16, 118, off);
  const rough = ridged(x * .045, d * .045 + 9) * 9 + noise(x * .11, d * .11) * 5;
  let h = Math.max(range(x, d), -4) * (.02 + .98 * valley) + rough * (.35 + .65 * valley) - 7;
  h = Math.max(h, pyramid(x - 74, d - 268, 4.2, 98, .98) + rough - 7);
  const rise = smooth(900, 1130, d);
  return h * (1 - .2 * rise) + rise * 26 * valley;
}

export const uniforms = {
  uTime: { value: 0 }, uDay: { value: 0 }, uSun: { value: new THREE.Vector3(.86, .30, -.30).normalize() },
  uPointer: { value: new THREE.Vector4(0, 0, 0, 0) }, uAspect: { value: 1.6 },
  uPulse: { value: Array.from({ length: 5 }, () => new THREE.Vector3(0, 99, 0)) },
  uMetal: { value: null }, uQuiet: { value: 1 },
};

const common = /* glsl */`
  uniform float uDay; uniform vec3 uSun;
  vec3 fogTone(vec3 dir){
    float glow = pow(max(dot(normalize(vec3(dir.x,0.,dir.z)), normalize(vec3(uSun.x,0.,uSun.z))),0.),5.);
    vec3 night = mix(vec3(.0042,.0046,.0054), vec3(.030,.033,.038), glow);
    vec3 day = mix(vec3(.60,.625,.66), vec3(.92,.93,.94), glow);
    return mix(night, day, uDay);
  }`;

export function terrainMaterial({ fog = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uFog: { value: fog } },
    vertexShader: /* glsl */`
      attribute float aRnd; attribute vec3 aBary;
      varying vec3 vN, vP, vB, vL; varying float vR, vD; varying vec2 vS;
      void main(){
        vN = normalize(mat3(modelMatrix) * normal); vB = aBary; vR = aRnd; vL = position;
        vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz;
        vec4 m = viewMatrix * w; vD = -m.z; gl_Position = projectionMatrix * m; vS = gl_Position.xy / gl_Position.w;
      }`,
    fragmentShader: /* glsl */`
      ${common}
      uniform float uTime, uFog, uAspect, uQuiet; uniform vec4 uPointer; uniform vec3 uPulse[5]; uniform sampler2D uMetal;
      varying vec3 vN, vP, vB, vL; varying float vR, vD; varying vec2 vS;
      void main(){
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        vec3 metal = texture2D(uMetal, vL.xz * .021 + vL.y * .017).rgb;
        float ndl = max(dot(n, uSun), 0.);
        float spec = pow(max(dot(reflect(-uSun, n), v), 0.), 14.);
        float rim = pow(1. - max(dot(n, v), 0.), 4.);
        float tone = .75 + .5 * vR;
        vec3 night = vec3(.0052,.0056,.0064) * (1. + n.y) ;
        night += vec3(.60,.625,.66) * pow(ndl, 3.4) * tone * 1.05;
        night += vec3(.95,.97,1.) * spec * .7 * tone + vec3(.05,.053,.06) * rim * .22;
        vec3 day = mix(vec3(.20,.215,.235), vec3(.90,.91,.92), smoothstep(.30,.78, n.y * .55 + ndl * .7 + (vR - .5) * .22));
        day += vec3(1.) * spec * .3;
        vec3 c = mix(night, day, uDay) * mix(.55 + metal * 3.2, vec3(.66) + metal * .62, uDay);
        // Arestas
        vec3 b = vB / max(fwidth(vB), 1e-4); float e = 1. - clamp(min(min(b.x,b.y),b.z) - .25, 0., 1.);
        float far = 1. - smoothstep(60., 260., vD * uFog);
        c += vec3(.62,.65,.70) * e * far * (.006 + pow(ndl, 2.) * .30) * (1. - uDay * .85);
        // Luz do ponteiro
        vec2 q = (vS - uPointer.xy) * vec2(uAspect, 1.);
        c += vec3(.55,.58,.63) * exp(-dot(q,q) * 7.) * uPointer.z * (.10 + .55 * tone * pow(max(dot(n, v), 0.), 2.)) * .16;
        // Pulsos das teclas
        for(int i=0;i<5;i++){
          float a = uPulse[i].y; float d = vD - a * 170.;
          float s = exp(-abs(d) / 11.) * exp(-pow((vS.x - uPulse[i].x) * 3.2, 2.)) * exp(-a * 1.5) * step(a, 4.);
          c += vec3(.8,.85,.92) * s * (.25 + e * 1.6);
        }
        float f = 1. - exp(-pow(vD * mix(.0030,.0036,uDay), 1.55));
        f = max(f, (1. - smoothstep(-8., mix(16., 74., uDay), vP.y)) * smoothstep(25., 170., vD) * mix(.62,.97,uDay));
        c = mix(c, fogTone(-v), clamp(f * uFog, 0., 1.)) * uQuiet;
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5) - .5) / 420.;
        gl_FragColor = vec4(max(c, 0.), 1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** Malha facetada: vértices não indexados, com normal por face e coordenadas baricêntricas. */
export function facet(columns, rows, point) {
  const count = (columns - 1) * (rows - 1) * 6, P = new Float32Array(count * 3), N = new Float32Array(count * 3), B = new Float32Array(count * 3), R = new Float32Array(count);
  const grid = []; for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) grid.push(point(c, r));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(); let k = 0;
  const tri = (p, q, s, seed) => {
    n.copy(a.copy(q).sub(p).cross(b.copy(s).sub(p))).normalize();
    [p, q, s].forEach((v, i) => { v.toArray(P, k * 3); n.toArray(N, k * 3); B[k * 3 + i] = 1; R[k++] = seed; });
  };
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < columns - 1; c++) {
    const i = r * columns + c, A = grid[i], C = grid[i + 1], D = grid[i + columns], E = grid[i + columns + 1], s = random2(c, r);
    if (s > .5) { tri(A, C, D, s); tri(C, E, D, random2(r, c)); } else { tri(A, C, E, s); tri(A, E, D, random2(r, c)); }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, array, size] of [['position', P, 3], ['normal', N, 3], ['aBary', B, 3], ['aRnd', R, 1]]) g.setAttribute(name, new THREE.BufferAttribute(array, size));
  return g;
}

export function createTerrain() {
  const cell = 8.6, cols = 58, rows = 200;
  const g = facet(cols, rows, (c, r) => {
    const d = -50 + r * cell + (random2(c, r * 1.7) - .5) * 5;
    const x = (c - cols / 2) * cell + (random2(c * 1.3, r) - .5) * 5 + pathX(d);
    return new THREE.Vector3(x, height(x, d), -d);
  });
  const mesh = new THREE.Mesh(g, terrainMaterial()); mesh.frustumCulled = false;
  return mesh;
}

/** Pico solto, usado como eixo da galeria. */
export function createPeak() {
  const cols = 34, rows = 15;
  const g = facet(cols, rows, (c, r) => {
    const t = r / (rows - 1), a = -(c % (cols - 1)) / (cols - 1) * Math.PI * 2, j = c % (cols - 1);
    const spur = .78 + .42 * ridged(j * .62 + 2, t * 2.2 + 4) + .12 * random2(j, r);
    const radius = Math.pow(t, .92) * (spur + (.95 - spur) * t * t) ;
    return new THREE.Vector3(Math.cos(a) * radius, 1 - Math.pow(t, .86) * 1.12 + (random2(j + 7, r) - .5) * .05 * t, Math.sin(a) * radius);
  });
  return new THREE.Mesh(g, terrainMaterial({ fog: 0 }));
}

export function createSky(ridge) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: { ...uniforms, uRidge: { value: ridge }, uTurn: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${common}
      uniform sampler2D uRidge; uniform float uTurn, uTime; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vD); float up = max(d.y, 0.);
        vec3 base = fogTone(d);
        vec3 top = mix(vec3(.0012,.0013,.0016), vec3(.40,.43,.47), uDay);
        vec3 c = mix(base, top, 1. - exp(-up * mix(5.2, 2.6, uDay)));
        // Estrelas
        vec2 s = vec2(atan(d.x,-d.z) * 34., d.y * 42.); vec2 id = floor(s); float r = h(id);
        vec2 o = vec2(h(id + 3.), h(id + 7.)) * .7 + .15; float w = fwidth(s.x) * 1.1;
        c += vec3(.8,.85,.95) * (1. - smoothstep(0., w, length(fract(s) - o))) * step(.955, r) * smoothstep(.06,.35,d.y) * (1. - uDay) * (.35 + .4 * sin(uTime * .7 + r * 90.));
        // Sol
        float sun = max(dot(d, normalize(vec3(uSun.x, .13, uSun.z))), 0.);
        c += vec3(.9,.93,1.) * (pow(sun, 420.) * .7 + pow(sun, 26.) * .055 * mix(1., 4., uDay));
        // Cordilheira distante
        float az = atan(d.x, -d.z) - uTurn; vec2 q = vec2(az / 1.9 + .5, (d.y + .052) / .176);
        float inside = smoothstep(0.,.12,q.x) * smoothstep(1.,.88,q.x) * step(0.,q.y) * step(q.y,1.);
        vec3 t = texture2D(uRidge, clamp(q, 0., 1.)).rgb;
        c += t * inside * .5 * smoothstep(0.,.25,q.y) * (1. - uDay);
        c += (h(gl_FragCoord.xy) - .5) / 380.;
        gl_FragColor = vec4(max(c, 0.), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); mesh.renderOrder = -10; mesh.frustumCulled = false;
  return mesh;
}

/** Nuvens geradas como imagem, usadas em mistura aditiva ao longo do vale. */
export function createClouds(a, b) {
  const group = new THREE.Group(), geometry = new THREE.PlaneGeometry(1, 1);
  const put = (map, d, side, y, w, power, flat = 0) => {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { ...uniforms, uMap: { value: map }, uPower: { value: power }, uNear: { value: flat ? 20 : 34 } },
      vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position,1.); vD = -m.z; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uPower, uNear, uDay, uQuiet; varying vec2 vUv; varying float vD;
        void main(){ vec3 c = texture2D(uMap, vUv).rgb; c = max(c - .004, 0.);
          float f = smoothstep(uNear * .35, uNear * 2.4, vD) * (1. - smoothstep(330., 620., vD));
          gl_FragColor = vec4(c * uPower * f * uQuiet * mix(1., .62, uDay), 1.);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(geometry, m); mesh.scale.set(w, w * (map === a ? .563 : .5), 1);
    mesh.position.set(pathX(d) + side, y, -d); if (flat) mesh.rotation.x = -flat;
    mesh.userData = { x: mesh.position.x, drift: 5 + (d % 7), phase: d }; group.add(mesh);
  };
  put(a, 215, -70, 17, 190, .30); put(b, 150, 34, 15, 170, .55); put(a, 400, 80, 26, 230, .34); put(b, 470, -30, 30, 220, .7);
  put(a, 610, -84, 27, 230, .32); put(b, 700, 40, 34, 230, .7); put(a, 830, 66, 34, 250, .36); put(b, 930, -40, 46, 260, .7);
  for (let i = 0; i < 6; i++) put(a, 1210 + i * 62, (i % 2 ? 1 : -1) * 78, 66 + i * 4, 330, .34, .95);
  return group;
}
