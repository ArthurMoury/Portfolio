import * as THREE from 'three';
import { asset } from './math';

const geometry = new THREE.PlaneGeometry(1, 1, 28, 1);
const loader = new THREE.TextureLoader(), cache = new Map();
export const blank = new THREE.DataTexture(new Uint8Array([20, 21, 23, 255]), 1, 1); blank.needsUpdate = true; blank.colorSpace = THREE.SRGBColorSpace;

export function setup(t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }
export function texture(path, done) {
  if (!cache.has(path)) cache.set(path, new Promise(resolve => loader.load(asset(path), t => resolve(setup(t)), undefined, () => resolve(null))));
  return cache.get(path).then(t => { if (t) done?.(t); return t; });
}

/** Lâmina de imagem com cantos arredondados, curvatura e borda de vidro. */
export class Card extends THREE.Mesh {
  constructor() {
    super(geometry, new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide,
      uniforms: {
        uA: { value: blank }, uB: { value: blank }, uFitA: { value: new THREE.Vector2(1, 1) }, uFitB: { value: new THREE.Vector2(1, 1) },
        uMix: { value: 0 }, uSize: { value: new THREE.Vector2(1, 1) }, uBend: { value: 0 }, uRadius: { value: .1 }, uOpacity: { value: 1 }, uDim: { value: 1 }, uEdge: { value: .5 }, uGlint: { value: 0 },
      },
      vertexShader: /* glsl */`
        uniform vec2 uSize; uniform float uBend; varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv; vec3 p = vec3(position.x * uSize.x, position.y * uSize.y, 0.); vec3 n = vec3(0.,0.,1.);
          if(abs(uBend) > .0005){ float a = p.x * uBend; p.x = sin(a) / uBend; p.z = (cos(a) - 1.) / uBend; n = vec3(sin(a),0.,cos(a)); }
          vec4 m = modelViewMatrix * vec4(p,1.); vN = normalize(normalMatrix * n); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uA, uB; uniform vec2 uFitA, uFitB, uSize; uniform float uMix, uRadius, uOpacity, uDim, uEdge, uGlint;
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vec2 q = abs(vUv - .5) * uSize - uSize * .5 + uRadius; float sd = length(max(q, 0.)) + min(max(q.x,q.y),0.) - uRadius;
          float w = fwidth(sd); float alpha = (1. - smoothstep(-w, 0., sd)) * uOpacity; if(alpha < .004) discard;
          vec3 c;
          if(gl_FrontFacing){
            vec3 a = texture2D(uA, (vUv - .5) * uFitA + .5).rgb;
            if(uMix > .001){ float edge = smoothstep(uMix * 1.3 - .3, uMix * 1.3, vUv.x * .7 + vUv.y * .3); vec3 b = texture2D(uB, (vUv - .5) * uFitB + .5).rgb; a = mix(b, a, edge); }
            c = a * uDim;
          } else c = vec3(.018,.019,.021);
          float facing = abs(dot(normalize(vN), normalize(vV)));
          float line = smoothstep(-.022 - w, -.004, sd);
          float sheen = .35 + .65 * pow(1. - facing, 1.5) + .5 * smoothstep(.2, 1., vUv.y);
          c += vec3(.62,.65,.69) * line * uEdge * sheen;
          float band = smoothstep(.12, 0., abs(vUv.x * .8 + vUv.y * .35 - mix(-.2, 1.4, uGlint))); c += band * .16 * step(.001, uGlint) * step(uGlint, .999);
          gl_FragColor = vec4(c, alpha);
          #include <colorspace_fragment>
        }`,
    }));
    this.frustumCulled = false; this.u = this.material.uniforms; this.ratioA = this.ratioB = 1; this.w = this.h = 1;
  }
  size(w, h) { this.w = w; this.h = h; this.u.uSize.value.set(w, h); this.u.uRadius.value = Math.min(w, h) * .055; this.#fit(this.u.uFitA.value, this.ratioA); this.#fit(this.u.uFitB.value, this.ratioB); return this; }
  #fit(target, ratio) { const r = this.w / this.h; if (r > ratio) target.set(1, ratio / r); else target.set(r / ratio, 1); }
  setA(t) { this.u.uA.value = t; this.ratioA = t.image.width / t.image.height; this.size(this.w, this.h); }
  setB(t) { this.u.uB.value = t; this.ratioB = t.image.width / t.image.height; this.size(this.w, this.h); }
}

const corner = new THREE.Vector3();
/** Alinha um botão HTML transparente ao objeto 3D, para foco, toque e leitores de tela. */
export function place(el, object, w, h, camera, view, visible) {
  if (!el) return null;
  if (!visible) { if (el.dataset.off !== '1') { el.dataset.off = '1'; el.style.visibility = 'hidden'; } return null; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [sx, sy] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) {
    corner.set(sx * w, sy * h, 0).applyMatrix4(object.matrixWorld).project(camera);
    const x = (corner.x * .5 + .5) * view.width, y = (.5 - corner.y * .5) * view.height;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (corner.z > 1 || x1 < 0 || x0 > view.width || y1 < 0 || y0 > view.height) { el.dataset.off = '1'; el.style.visibility = 'hidden'; return null; }
  el.dataset.off = '0'; el.style.visibility = 'visible'; el.style.transform = `translate3d(${x0.toFixed(1)}px,${y0.toFixed(1)}px,0)`; el.style.width = (x1 - x0).toFixed(1) + 'px'; el.style.height = (y1 - y0).toFixed(1) + 'px';
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
