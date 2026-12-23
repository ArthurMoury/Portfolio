import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { asset, clamp, damp, lerp, smooth } from './math';
import { createClouds, createSky, createTerrain, pathX, uniforms } from './terrain';
import { Room } from './room';
import { Badge } from './badge';
import { Gallery } from './gallery';
import { Belt } from './belt';
import { place, texture } from './card';

gsap.registerPlugin(ScrollTrigger);
const T = Math.tan(THREE.MathUtils.degToRad(17.5));
const ALT = [[-50, 13], [0, 13], [110, 15], [280, 24], [480, 33], [780, 37], [900, 46], [1040, 84], [1190, 132], [1400, 140]];
const PITCH = [[0, 13], [110, 8], [400, 1], [900, -2], [1190, -12], [1400, -12]];
const track = (keys, d) => { let i = 1; while (i < keys.length - 1 && d > keys[i][0]) i++; const [a, b] = [keys[i - 1], keys[i]]; return lerp(a[1], b[1], smooth(a[0], b[0], d)); };
export const isMobile = () => innerWidth < 820 || (matchMedia('(pointer: coarse)').matches && innerHeight < 520);
export function canRender() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } }

export class Stage {
  constructor(canvas, { onState, onBoot, skip }) {
    this.canvas = canvas; this.onState = onState; this.onBoot = onBoot; this.mobile = isMobile(); this.root = document.documentElement;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.setClearColor('#050506');
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(35, 1.6, .1, 2600); this.scene.add(this.camera);
    this.target = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: this.mobile ? 0 : 4 });
    this.s = { hero: 0, about: [0, 0], ring: [0, 0], wall: [0, 0], tools: [0, 0], certs: [0, 0], day: 0, end: 0, endIn: 0 };
    this.pointer = new THREE.Vector2(); this.soft = new THREE.Vector2(); this.pointerPower = 0; this.time = 0; this.bootTime = 0; this.booted = skip; this.skip = skip; this.quality = 1; this.slow = 0; this.ray = new THREE.Raycaster(); this.dead = false; this.drift = 0;
    this.abort = new AbortController(); this.ready = this.#load();
  }

  async #load() {
    const loader = new THREE.TextureLoader(), tex = n => loader.loadAsync(asset(`/textures/${n}.webp`));
    const [studio, a, b, ridge, metal] = await Promise.all(['estudio', 'nuvens-a', 'nuvens-b', 'cordilheira', 'metal'].map(tex));
    for (const t of [a, b, ridge]) t.colorSpace = THREE.SRGBColorSpace; metal.wrapS = metal.wrapT = THREE.RepeatWrapping; metal.anisotropy = 4; this.metal = metal; uniforms.uMetal.value = metal;
    const env = this.env = this.#environment(studio.image);
    this.sky = createSky(ridge); this.terrain = createTerrain(); this.clouds = createClouds(a, b); this.scene.add(this.sky, this.terrain, this.clouds);
    this.room = new Room({ mobile: this.mobile, env, metal, target: this.target }); if (this.skip) { this.room.reveal = 1; this.room.poseTarget = this.room.pose = 1; this.room.power = 1; }
    this.badge = new Badge(env, metal); this.gallery = new Gallery(this.mobile); this.belt = new Belt(env); this.badge.position.z = -9; this.camera.add(this.badge, this.gallery, this.belt);
    const key = new THREE.DirectionalLight('#f4f7fb', 1.1); key.position.set(3, 4, 6); this.camera.add(key, key.target); this.key = key; key.target.position.set(0, 0, -9);
    this.belt.remove(this.belt.light, this.belt.light.target);
    await Promise.all([this.room.load(), document.fonts.load('600 40px Sora'), document.fonts.load('500 40px Hanken')]);
    if (this.dead) return;
    this.#measure(); this.#triggers(); this.#listen(); gsap.ticker.add(this.tick);
    texture('/images/arthur-profile.webp');
  }
  #environment(image) {
    const w = 512, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(image, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data, data = new Float32Array(w * h * 4);
    // As softboxes da imagem ganham intensidade de luz real para refletir no metal.
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4, v = px[i] / 255, l = Math.pow(v, 2.2) * (1 + 11 * smooth(.72, 1, v)) + .012; data[o] = l * .985; data[o + 1] = l; data[o + 2] = l * 1.02; data[o + 3] = 1; }
    const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true; t.minFilter = t.magFilter = THREE.LinearFilter;
    const p = new THREE.PMREMGenerator(this.renderer), out = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); return out;
  }

  #measure() {
    const w = innerWidth, h = this.canvas.clientHeight || innerHeight, limit = this.mobile ? 1.6 : 1.75, ratio = Math.min(devicePixelRatio || 1, limit) * this.quality;
    this.width = w; this.height = h; this.ratio = ratio; this.renderer.setPixelRatio(ratio); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); uniforms.uAspect.value = w / h;
    this.target.setSize(Math.round(w * ratio), Math.round(h * ratio));
    this.view = { width: w, height: h, aspect: w / h, at: D => ({ h: 2 * D * T, w: 2 * D * T * w / h }) }; this.portrait = w / h < .85;
    this.room.resize(w, h, ratio); this.gallery.layout(this.view); this.belt.layout(this.view);
    const v = this.view.at(9), scale = this.portrait ? Math.min(v.h * .30 / 2.84, .8) : Math.min(v.h * .54 / 2.84, v.w * .26 / 2, 1.12);
    this.badge.layout(this.portrait ? 0 : -v.w * .255, v.h * .5 + .5, this.portrait ? v.h * .06 + .5 : v.h * .17 + .5, scale);
  }

  #triggers() {
    const s = this.s, add = (id, key) => {
      const el = document.getElementById(id); if (!el) return;
      const write = i => self => { if (Array.isArray(s[key])) s[key][i] = self.progress; else s[key] = self.progress; };
      if (Array.isArray(s[key])) this.st.push(ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top top', onUpdate: write(0), onRefresh: write(0) }));
      this.st.push(ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: write(1), onRefresh: write(1) }));
    };
    this.st = []; this.veils = {}; add('inicio', 'hero'); add('sobre', 'about'); add('projetos', 'ring'); add('trajetoria', 'wall'); add('ferramentas', 'tools'); add('certificados', 'certs');
    const flow = document.getElementById('curriculo'), fim = document.getElementById('fim');
    this.st.push(ScrollTrigger.create({ trigger: flow, start: 'top bottom', end: 'top top', onUpdate: e => { s.day = e.progress; }, onRefresh: e => { s.day = e.progress; } }));
    this.st.push(ScrollTrigger.create({ trigger: fim, start: 'top top', end: 'bottom bottom', onUpdate: e => { s.end = e.progress; }, onRefresh: e => { s.end = e.progress; } }));
    this.f = structuredClone(s); this.snap = true;
    const pick = q => [...document.querySelectorAll(q)];
    this.hits = { ring: pick('[data-hit=ring]'), tools: pick('[data-hit=tool]'), certs: pick('[data-hit=cert]'), badge: document.querySelector('[data-hit=badge]'), power: document.querySelector('[data-hit=power]') };
    this.articles = pick('[data-chapter]'); this.wallTitle = document.querySelector('[data-wall-title]'); this.panel = document.querySelector('[data-screen]');
    this.aboutLine = gsap.timeline({ paused: true }).fromTo('[data-about]', { autoAlpha: 0, y: 34, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, ease: 'power3.out', stagger: .16 }, .85);
    pick('[data-rise]').forEach(el => { this.st.push(ScrollTrigger.create({ trigger: el.closest('section'), start: 'top 45%', end: 'bottom top', toggleClass: { targets: el, className: 'on' } })); });
  }

  #listen() {
    const o = { signal: this.abort.signal }, ndc = e => this.pointer.set(e.clientX / this.width * 2 - 1, 1 - e.clientY / this.height * 2);
    addEventListener('resize', () => { if (this.mobile && innerWidth === this.width && Math.abs(innerHeight - this.height) < 130) return; if (isMobile() !== this.mobile) { location.reload(); return; } this.#measure(); }, o);
    addEventListener('pointermove', e => {
      ndc(e); if (e.pointerType === 'mouse') this.pointerPower = 1; const hero = this.idle && this.booted;
      if (hero && !this.paused) { const c = this.room.move(this.pointer.x, this.pointer.y); this.root.dataset.cursor = e.target.closest?.('a,button') ? '' : c; if (this.room.dragging && this.mobile) this.room.drag(e.clientX - this.px, e.clientY - this.py); } else this.root.dataset.cursor = '';
      if (this.badge.grab) this.#grab();
      const g = this.gesture; if (g) { const dx = e.clientX - g.x; if (!g.on && Math.abs(dx) > 7) { g.on = true; g.el.setPointerCapture?.(e.pointerId); } if (g.on) { this.#slide(g.kind, e.clientX - g.last, e.clientY); g.last = e.clientX; } }
      this.px = e.clientX; this.py = e.clientY;
    }, { ...o, passive: true });
    addEventListener('pointerdown', e => {
      ndc(e); this.px = e.clientX; this.py = e.clientY; if (this.paused) return;
      if (this.idle && this.booted && !e.target.closest('a,button')) { this.room.move(this.pointer.x, this.pointer.y); this.room.down(); this.room.dragging = this.mobile; }
      if (e.target.closest('[data-hit=badge]')) { e.preventDefault(); this.badge.grab = new THREE.Vector3(); this.#grab(); e.target.setPointerCapture?.(e.pointerId); }
      const el = e.target.closest('[data-drag]'); if (el && e.button === 0) this.gesture = { el, kind: el.dataset.drag, x: e.clientX, last: e.clientX, on: false };
    }, o);
    const up = () => { this.room.up(); this.room.dragging = false; this.badge.grab = null; if (this.gesture?.on) this.dragged = performance.now(); this.gesture = null; };
    addEventListener('pointerup', up, o); addEventListener('pointercancel', up, o);
    addEventListener('click', e => { if (performance.now() - (this.dragged || 0) < 120) { e.preventDefault(); e.stopPropagation(); } }, { ...o, capture: true });
    const typing = e => /INPUT|TEXTAREA/.test(e.target.tagName) || !this.idle || !this.booted;
    addEventListener('keydown', e => { if (!typing(e) && !e.repeat) this.room.press(e.code); }, o); addEventListener('keyup', e => this.room.release(e.code), o);
    this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }, o); this.canvas.addEventListener('webglcontextrestored', () => { this.lost = false; }, o);
  }
  #grab() { const v = this.view.at(9), k = this.badge.scale.x, off = this.badge.position; this.badge.grab.set((this.pointer.x * v.w / 2 - off.x) / k, (this.pointer.y * v.h / 2 - off.y) / k - .9, .35); }
  #slide(kind, dx, y) {
    if (kind === 'ring') { const u = this.view.at(this.gallery.D - this.gallery.R).w / this.width / this.gallery.R; this.gallery.goal = undefined; this.gallery.spin += dx * u; this.gallery.velocity = dx * u * 42; }
    if (kind === 'tools') { const u = this.view.at(this.belt.D).w / this.width; this.belt.offset -= dx * u; this.belt.velocity = -dx * u * 42; }
    if (kind === 'certs') { const u = this.view.at(this.belt.CD).w / this.width, r = y < this.height * (this.portrait ? .5 : .52) ? 0 : 1; this.belt.rows[r] += dx * u; this.belt.rowV[r] = dx * u * 42; }
  }

  /** Escolha de idioma concluída: abre a paisagem e leva a câmera ao lugar. */
  enter() { this.booted = true; gsap.to(this.room, { reveal: 1, duration: 1.5, ease: 'power3.inOut' }); gsap.delayedCall(.55, () => { this.room.poseTarget = 1; }); this.emitState(); }
  emitState() { this.last = null; }

  tick = (_, ms) => {
    if (this.dead || this.lost || this.paused || document.hidden) return; const raw = ms / 1000, dt = Math.min(raw, .05); this.step(dt); this.#adapt(raw);
  };
  #adapt(raw) {
    if (raw > .2) return; this.avg = lerp(this.avg ?? .016, raw, .05); this.slow = this.avg > .030 ? this.slow + 1 : 0;
    if (this.slow > 50 && this.quality > .55) { this.quality *= .8; this.slow = -60; this.avg = .016; this.#measure(); }
  }

  step(dt) {
    const s = this.s, f = this.f, k = this.snap ? 400 : 9; this.time += dt; uniforms.uTime.value = this.time;
    for (const key in s) if (Array.isArray(s[key])) for (let i = 0; i < 2; i++) f[key][i] = this.#ease(f[key][i], s[key][i], k, dt); else f[key] = this.#ease(f[key], s[key], k, dt); this.snap = false;
    this.soft.x = damp(this.soft.x, this.pointer.x, 4, dt); this.soft.y = damp(this.soft.y, this.pointer.y, 4, dt);
    // Inicialização
    if (!this.booted || this.room.reveal < 1) { this.bootTime += dt; this.room.boot.draw(this.bootTime); if (!this.bootDone && this.bootTime > 2.45) { this.bootDone = true; this.onBoot(); } }
    const day = smooth(.05, .95, f.day); uniforms.uDay.value = day;
    // Atrás do conteúdo a paisagem escurece; nas passagens ela volta a brilhar.
    const busy = Math.max(smooth(.35, .8, f.about[0]) * smooth(.98, 1, f.hero), 0), pass = [f.ring[0], f.wall[0], f.tools[0], f.certs[0]].reduce((m, x) => Math.max(m, Math.sin(x * Math.PI)), 0);
    uniforms.uQuiet.value = lerp(1, lerp(lerp(.40, .62, pass), 1, day), busy);
    // Percurso
    const d = 44 * smooth(.5, 1, f.hero) + 60 * f.about[0] + 60 * f.about[1] + 100 * f.ring[0] + 105 * f.ring[1] + 95 * f.wall[0] + 220 * f.wall[1] + 90 * f.tools[0] + 95 * f.tools[1] + 90 * f.certs[0] + 95 * f.certs[1] + 130 * f.day;
    this.drift += dt; const cam = this.camera, sway = Math.sin(this.drift * .12) * 1.2;
    cam.position.set(pathX(d) + this.soft.x * 1.6 + sway, track(ALT, d) + this.soft.y * .7, -d); cam.up.set(Math.sin((pathX(d + 60) - pathX(d)) * .004), 1, 0); cam.lookAt(pathX(d + 74) * .92 + pathX(d) * .08 + (this.portrait ? 15 * (1 - smooth(20, 130, d)) : 0), track(ALT, d) + track(PITCH, d), -d - 74); cam.updateMatrixWorld();
    this.sky.position.copy(cam.position); this.sky.material.uniforms.uTurn.value = -pathX(d) * .0025 + .1;
    this.clouds.children.forEach(c => { c.position.x = c.userData.x + Math.sin(this.drift * .03 * c.userData.drift / 8 + c.userData.phase) * 26; });
    const inWorld = f.hero > .9 && f.end < .1; this.pointerPower = damp(this.pointerPower, 0, .25, dt); uniforms.uPointer.value.set(this.soft.x, this.soft.y, inWorld || !this.mobile ? this.pointerPower * smooth(.8, 1, f.hero) * (1 - f.end) : 0, 0);
    uniforms.uPulse.value.forEach(p => { p.y += dt; });
    if (f.hero > .3 && !this.mobile) uniforms.uSun.value.lerp(this.sunHome ||= new THREE.Vector3(.86, .3, -.30).normalize(), 1).normalize();

    // Crachá
    const drop = f.hero > .985 && f.about[0] > .42, gone = f.ring[0];
    if (drop && !this.badge.free) { this.badge.drop(); this.aboutLine.timeScale(1).play(); } else if (f.about[0] < .12 && this.badge.free) { this.badge.park(); this.aboutLine.timeScale(3).reverse(); }
    this.badge.position.y = smooth(.05, .8, gone) * 9 - (this.portrait ? 0 : 0); if (gone < .85) this.badge.update(dt); else this.badge.visible = false; this.badge.updateMatrixWorld(true);
    place(this.hits.badge, this.badge.card, this.badge.w, this.badge.h, cam, this.view, this.badge.visible && gone < .3);

    // Galeria, parede, ferramentas e certificados
    if (f.about[0] > .2) this.gallery.loadRing(); if (f.ring[0] > .3) this.gallery.loadWall(); if (f.wall[1] > .5 || f.tools[0] > 0) this.belt.loadSheets(this.mobile);
    if (f.about[1] > .2 && this.belt.work()) { if (f.tools[0] > .05) for (let i = 0; i < 3; i++) this.belt.work(); }
    this.gallery.update(dt, { r: f.ring[0], m: f.wall[0], w: f.wall[1], out: f.tools[0] }, this.soft, cam, this.view, this.hits.ring, false);
    this.belt.update(dt, { a: f.tools[0], m: f.certs[0], out: f.day }, this.soft, cam, this.view, this.hits.tools, this.hits.certs, false, day);
    this.#chapters();

    // Desenho: a tela do monitor recebe o mesmo vale em que a câmera entra
    const r = this.renderer, zoom = f.end > .0005 ? 1 - smooth(.06, .82, f.end) : smooth(.035, .80, f.hero), inside = f.end > .0005 ? false : f.hero > .84;
    this.idle = !inside && zoom < .02;
    if (inside) { if (this.hits.power) this.hits.power.style.visibility = 'hidden'; r.render(this.scene, cam); }
    else {
      this.room.update(dt, zoom, { light: day }); if (this.room.ready) { r.setRenderTarget(this.target); r.render(this.scene, cam); r.setRenderTarget(null); r.render(this.room.scene, this.room.camera); }
      this.#overlay(zoom);
    }
    this.#state(day, zoom, inside);
  }
  #ease(a, b, k, dt) { const v = damp(a, b, k, dt); return Math.abs(v - b) < .0004 ? b : v; }

  #overlay(zoom) {
    const { panel, energy, camera } = this.room; if (!panel) return; const v = this.v ||= new THREE.Vector3();
    if (energy && this.hits.power) { energy.updateWorldMatrix(true, false); energy.getWorldPosition(v).project(camera); const show = zoom < .02 && this.booted; this.hits.power.style.visibility = show ? 'visible' : 'hidden'; if (show) this.hits.power.style.transform = `translate3d(${((v.x * .5 + .5) * this.width).toFixed(1)}px,${((.5 - v.y * .5) * this.height).toFixed(1)}px,0) translate(-50%,-50%)`; }
    if (!this.booted || this.room.reveal < 1) { const { w, h } = this.room.dim; place(this.panel, panel, w, h, camera, this.view, true); }
  }
  #chapters() {
    const veil = (id, x) => { const el = this.veils[id] ||= document.querySelector(`#${id} .pin`), o = 1 - smooth(.04, .34, x); if (el.__o !== o) { el.__o = o; el.style.setProperty('--shown', o.toFixed(3)); } };
    veil('projetos', this.f.wall[0]); veil('ferramentas', this.f.certs[0]);
    const w = this.gallery.weights, live = this.f.wall[0] > .5 && this.f.tools[0] < .9;
    this.articles.forEach((a, i) => { const o = live ? smooth(this.portrait ? .7 : .45, 1, w[i]) * (1 - smooth(.05, .5, this.f.tools[0])) : 0, on = o > .01; if (a.__o === o) return; a.__o = o; a.style.opacity = o; a.style.visibility = on ? 'visible' : 'hidden'; a.style.transform = `translate3d(0,${((1 - o) * 26).toFixed(1)}px,0)`; a.style.pointerEvents = o > .6 ? 'auto' : 'none'; });
    if (this.wallTitle) { const o = smooth(.55, 1, this.f.wall[0]) * (1 - smooth(.035, .085, this.f.wall[1])); this.wallTitle.style.opacity = o; this.wallTitle.style.transform = `translate3d(0,${((1 - o) * -30).toFixed(1)}px,0)`; }
  }
  #state(day, zoom, inside) {
    const f = this.f, nav = f.end > .12 ? 'hidden' : !this.booted ? 'hidden' : f.hero < .03 ? 'clear' : f.hero < .99 || f.about[0] < .9 ? 'hidden' : 'full';
    const tone = day > .5 && f.end < .30 ? 'light' : 'dark', section = f.day > .5 ? 'contato' : f.certs[0] > .5 ? 'certificados' : f.tools[0] > .5 ? 'ferramentas' : f.wall[0] > .5 ? 'trajetoria' : f.ring[0] > .5 ? 'projetos' : f.about[0] > .5 ? 'sobre' : 'inicio';
    const power = this.room.isOn, idle = zoom < .02, end = f.end > .84, key = [nav, tone, section, power, idle, end].join();
    if (key !== this.last) { this.last = key; this.root.dataset.tone = tone; this.onState({ nav, tone, section, power, idle, end }); }
  }
  chapterScroll(i) { const el = document.getElementById('trajetoria'), h = el.offsetHeight - this.height; return el.getBoundingClientRect().top + scrollY + h * (.07 + .91 * (i + .5) / this.articles.length); }
  dispose() { this.dead = true; this.abort.abort(); gsap.ticker.remove(this.tick); this.st?.forEach(t => t.kill()); this.aboutLine?.kill(); this.renderer.dispose(); }
}
