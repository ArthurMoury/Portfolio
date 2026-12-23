import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { asset, clamp, damp, lerp, smooth } from './math';
import { Boot, drawLabel } from './boot';
import { uniforms as world } from './terrain';

const ROWS = [
  ['Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace:2 Delete'],
  ['Tab:1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash:1.5 PageUp'],
  ['CapsLock:1.75 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter:2.25 PageDown'],
  ['ShiftLeft:2.25 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight:1.75 ArrowUp End'],
  ['ControlLeft:1.25 AltLeft:1.25 MetaLeft:1.25 Space:6.25 MetaRight AltRight ArrowLeft ArrowDown ArrowRight'],
].map(r => r[0].split(' ').map(k => { const [code, w] = k.split(':'); return { code, w: +w || 1 }; }));
const UNIT = 4.12 / 16, TILT = THREE.MathUtils.degToRad(2.6);
const FOV = 35, T = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const screenShader = {
  vertexShader: `varying vec2 vUv; void main(){ vUv = vec2(uv.x, 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D uWorld, uBootMap, uLabel; uniform vec2 uRes, uCrop; uniform float uK, uReveal, uPower, uName, uInk;
    varying vec2 vUv;
    void main(){
      float open = smoothstep(.0,.75,uPower), wide = smoothstep(0.,.35,uPower);
      vec2 s = vUv; s.y = (s.y - .5) / max(open, .004) + .5; s.x = (s.x - .5) / max(wide, .002) + .5;
      float inside = step(0.,s.x)*step(s.x,1.)*step(0.,s.y)*step(s.y,1.) * step(.001,uPower);
      vec2 uv = mix((s - .5) * uCrop + .5, gl_FragCoord.xy / uRes, uK);
      vec3 view = texture2D(uWorld, uv).rgb;
      float label = texture2D(uLabel, s).a; view = mix(view, mix(vec3(.95), vec3(.004), uInk), label * uName);
      vec3 boot = texture2D(uBootMap, s).rgb;
      float edge = abs(s.y - .5) - uReveal * .56, line = exp(-abs(edge) * 60.) * step(.001,uReveal) * step(uReveal,.999);
      vec3 c = mix(view, boot, step(0., edge) * step(uReveal,.999)) + line * .9;
      c += (1. - open) * vec3(1.6) * step(.001,uPower);
      c *= inside; c += vec3(.010,.011,.012) * smoothstep(.55,.0,abs(vUv.x * .7 + vUv.y * .5 - .42)) * (1. - uK);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
};

export class Room {
  constructor({ mobile, env, metal, target }) {
    this.mobile = mobile; this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#070809'); this.scene.environment = env;
    this.camera = new THREE.PerspectiveCamera(FOV, 1.6, .02, 60); this.boot = new Boot(mobile);
    this.power = 0; this.powerTarget = 1; this.reveal = 0; this.pose = 0; this.poseTarget = 0; this.spin = new THREE.Vector2(0, 0); this.spinV = new THREE.Vector2();
    this.pointer = new THREE.Vector2(); this.soft = new THREE.Vector2(); this.ray = new THREE.Raycaster(); this.keys = []; this.pulse = 0; this.metal = metal; this.ready = false; this.time = 0;
    this.screen = new THREE.ShaderMaterial({ ...screenShader, uniforms: {
      uWorld: { value: target.texture }, uBootMap: { value: this.boot.texture }, uLabel: { value: drawLabel(mobile) }, uRes: { value: new THREE.Vector2(1, 1) }, uCrop: { value: new THREE.Vector2(1, 1) },
      uK: { value: 0 }, uReveal: { value: 0 }, uPower: { value: 0 }, uName: { value: 1 }, uInk: { value: 0 } } });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.ShaderMaterial({
      depthWrite: false, uniforms: { uLight: { value: 0 } }, vertexShader: `varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec2 v; uniform float uLight; void main(){ vec2 p = (v - vec2(.5,.52)) * vec2(1.5,1.); float d = length(p);
        vec3 c = vec3(.0024,.0026,.003) + vec3(.030,.032,.036) * exp(-d * 5.4) * (.35 + uLight); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.98,78.23))) * 43758.5) - .5) / 420.; gl_FragColor = vec4(max(c,0.),1.);
        #include <colorspace_fragment>
      }` }));
    this.halo.position.set(0, mobile ? 0 : 3, -5); this.scene.add(this.halo);
    const keyLight = new THREE.DirectionalLight('#eef2f7', 1.5); keyLight.position.set(-5, 7, 3); this.scene.add(keyLight);
    this.glow = new THREE.PointLight('#e8edf4', 0, 9, 1.6); this.glow.position.set(0, mobile ? 0 : 2.4, mobile ? 2 : 1.7); this.scene.add(this.glow);
  }

  async load() {
    const gltf = await new GLTFLoader().loadAsync(asset(this.mobile ? '/models/celular.glb' : '/models/mesa.glb'));
    const device = this.device = gltf.scene, tex = new THREE.TextureLoader();
    const std = (color, metalness, roughness, env = .5) => new THREE.MeshStandardMaterial({ color, metalness, roughness, envMapIntensity: env });
    const M = { Aluminio: std('#9ea2a8', 1, .3, .8), Moldura: std('#050506', .4, .2, .3), TeclaMat: std('#1b1c1f', .25, .5, .5), MouseMat: std('#aeb2b8', .95, .26, .75), MouseEscuro: std('#0b0b0c', .3, .5, .3), Vidro: std('#1a1b1e', .75, .22, .6), Lente: std('#020203', .5, .04, 1), Tela: this.screen };
    M.Aluminio.roughnessMap = this.metal; M.Aluminio.roughness = .62;
    if (!this.mobile) {
      const [key, spill] = await Promise.all(['mesa-luz', 'mesa-tela'].map(n => tex.loadAsync(asset(`/textures/${n}.webp`))));
      this.spill = { value: 0 };
      const surface = (color, rough, env) => {
        const m = std(color, .3, rough, env);
        m.onBeforeCompile = s => {
          Object.assign(s.uniforms, { uKey: { value: key }, uSpillMap: { value: spill }, uSpill: this.spill, uMetalMap: { value: this.metal } });
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvW = (modelMatrix * vec4(transformed,1.)).xyz;');
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D uKey, uSpillMap, uMetalMap; uniform float uSpill;')
            .replace('#include <opaque_fragment>', `vec2 q = vec2((vW.x + 6.2) / 12.4, (3.65 - vW.z) / 5.2); float ao = texture2D(uKey, q).r, sp = texture2D(uSpillMap, q).r;
              float grain = texture2D(uMetalMap, vW.xz * .16).g; ao = min(ao * ao, .42); sp = sp * sp;
              outgoingLight = outgoingLight * (.10 + ao * .55) * (.7 + grain * 1.6) + diffuseColor.rgb * (ao * .22 + sp * uSpill * 5.) * (.6 + grain * 2.);
              float edge = smoothstep(7.2, 3.2, length(vec2(vW.x * .82, vW.z - 1.)));  outgoingLight *= edge;
              #include <opaque_fragment>`);
        };
        return m;
      };
      M.Mesa = surface('#26282b', .42, .55); M.Tapete = surface('#101113', .92, .12);
    }
    device.traverse(o => { if (o.isMesh) { o.material = M[o.material.name] || M.Aluminio; o.frustumCulled = false; } });
    const get = n => device.getObjectByName(n); this.energy = get('Energia'); this.panel = get('Tela');
    if (this.mobile) { this.holder = new THREE.Group(); this.holder.add(device); this.scene.add(this.holder); this.dim = { w: 1.86, h: 3.96, y: 0, z: .1125 }; }
    else { this.dim = { w: 6.24, h: 3.51, y: 3.02, z: .0365 }; this.scene.add(device); this.#keyboard(get('Tecla'), M.TeclaMat); this.#mouse(device); }
    this.ready = true;
  }

  #keyboard(source, material) {
    const by = new Map(); source.removeFromParent();
    ROWS.forEach((row, r) => { let x = -8; row.forEach(k => { const cx = (x + k.w / 2) * UNIT; x += k.w; if (!by.has(k.w)) by.set(k.w, []); by.get(k.w).push({ code: k.code, x: cx, row: r, down: 0, target: 0, heat: 0 }); }); });
    this.board = new THREE.Group(); this.board.position.set(-.62, .205, 2.02); this.board.rotation.x = TILT; this.scene.add(this.board);
    this.sets = [];
    for (const [w, list] of by) {
      const g = source.geometry.clone(), p = g.attributes.position, s = UNIT - .024;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * s + (Math.abs(x) > 1e-4 ? Math.sign(x) * (w - 1) * UNIT / 2 : 0), p.getY(i) * .125, p.getZ(i) * s); }
      g.computeVertexNormals();
      const mesh = new THREE.InstancedMesh(g, material.clone(), list.length); mesh.frustumCulled = false;
      list.forEach((k, i) => { k.mesh = mesh; k.i = i; k.z = (k.row - 2) * UNIT * 1.04; mesh.setColorAt(i, new THREE.Color(1, 1, 1)); this.keys.push(k); });
      mesh.userData.list = list; this.board.add(mesh); this.sets.push(mesh);
    }
    this.#pose(true);
  }
  #pose(force) {
    const m = this.m ||= new THREE.Matrix4(), c = this.c ||= new THREE.Color();
    for (const k of this.keys) {
      if (!force && Math.abs(k.down) < .001 && k.heat < .004 && !k.live) continue; k.live = Math.abs(k.down) > .001 || k.heat > .004;
      m.makeTranslation(k.x, -k.down * .055, k.z); k.mesh.setMatrixAt(k.i, m); k.mesh.instanceMatrix.needsUpdate = true;
      k.mesh.setColorAt(k.i, c.setScalar(1 + k.heat * 9)); k.mesh.instanceColor.needsUpdate = true;
    }
  }
  #mouse(device) {
    this.mouse = new THREE.Group(); this.mouse.position.set(2.95, 0, 2); device.updateMatrixWorld(true);
    device.children.filter(o => o.name.startsWith('Mouse')).forEach(o => { o.removeFromParent(); o.position.x -= 2.95; o.position.z -= 2; this.mouse.add(o); });
    this.left = this.mouse.getObjectByName('MouseEsquerdo'); this.scene.add(this.mouse); this.mouseTarget = new THREE.Vector2(2.95, 2); this.click = 0;
    const g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), r = x.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.55, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.y = .037; this.mouse.add(shade);
  }

  press(code) { const k = this.keys.find(k => k.code === code); if (!k || !this.isOn) return; k.target = 1; k.heat = 1; this.emit(clamp(k.x / 2.2, -1, 1)); }
  release(code) { const k = this.keys.find(k => k.code === code); if (k) k.target = 0; }
  emit(x) { const p = world.uPulse.value[this.pulse++ % 5]; p.set(x, 0, 0); }
  get isOn() { return this.powerTarget > .5; }
  toggle(on = !this.isOn) { this.powerTarget = on ? 1 : 0; }

  /** Retorna o cursor adequado ao que está sob o ponteiro. */
  move(x, y, down) {
    this.pointer.set(x, y);
    if (!this.ready) return '';
    if (this.mobile) return '';
    this.ray.setFromCamera(this.pointer, this.camera);
    const hit = this.ray.intersectObjects(this.sets)[0], k = hit && hit.object.userData.list[hit.instanceId];
    if (k !== this.over) { if (this.over && this.over !== this.held) this.over.target = 0; this.over = k; if (k) { k.target = Math.max(k.target, .35); k.heat = Math.max(k.heat, .3); } }
    const plane = this.plane ||= new THREE.Plane(new THREE.Vector3(0, 1, 0), -.04), at = this.at ||= new THREE.Vector3();
    this.onPad = false;
    if (!k && this.ray.ray.intersectPlane(plane, at) && at.z > .95 && at.z < 3.15 && at.x > 1.75 && at.x < 4.6) { this.onPad = true; this.mouseTarget.set(clamp(at.x, 2.05, 4.25), clamp(at.z, 1.3, 2.75)); }
    return k ? 'pointer' : this.onPad ? 'grab' : '';
  }
  down() { if (this.over) { this.held = this.over; this.press(this.over.code); } else if (this.onPad) { this.click = 1; this.emit((this.mouse.position.x - 3.1) / 1.1); } }
  up() { if (this.held) { this.held.target = this.held === this.over ? .35 : 0; this.held = null; } }
  drag(dx, dy) { this.spinV.x += dx * .00045; this.spinV.y += dy * .0002; }

  resize(w, h, ratio) {
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.screen.uniforms.uRes.value.set(w * ratio, h * ratio);
    this.aspect = w / h;
  }

  /** zoom: 0 na mesa, 1 dentro da tela. */
  update(dt, zoom, { light = 0, still = false } = {}) {
    if (!this.ready) return; this.time += dt;
    const { w, h, y, z } = this.dim, A = this.aspect, cam = this.camera, u = this.screen.uniforms;
    if (zoom > .02 && !this.isOn) this.toggle(true);
    this.power = damp(this.power, this.powerTarget, this.powerTarget ? 5 : 8, dt); if (Math.abs(this.power - this.powerTarget) < .003) this.power = this.powerTarget;
    this.pose = damp(this.pose, this.poseTarget, 1.7, dt); this.soft.x = damp(this.soft.x, this.pointer.x, 3, dt); this.soft.y = damp(this.soft.y, this.pointer.y, 3, dt);
    const Sa = w / h; u.uCrop.value.set(A > Sa ? Sa / A : 1, A > Sa ? 1 : A / Sa);
    u.uK.value = smooth(.66, .97, zoom); u.uName.value = 1 - smooth(.42, .74, zoom); u.uPower.value = this.power; u.uInk.value = light; u.uReveal.value = this.reveal;
    const lit = this.power * (.75 + light * 2.4); this.halo.material.uniforms.uLight.value = lit; this.glow.intensity = lit * (this.mobile ? 2 : 7); if (this.spill) this.spill.value = lit;

    const e = clamp(zoom), near = Math.min(h / (2 * T), w / (2 * T * A)) * .985;
    const turn = 1 - smooth(0, .62, e), free = this.pose * turn;
    if (this.mobile) {
      const far = Math.max(4.1 / .70 / (2 * T), 2 / .62 / (2 * T * A));
      this.spin.add(this.spinV); this.spinV.multiplyScalar(Math.exp(-dt * 3)); if (!this.dragging) { this.spin.x = damp(this.spin.x, 0, 1.4, dt); this.spin.y = damp(this.spin.y, 0, 1.4, dt); }
      this.holder.rotation.set((this.spin.y + (still ? 0 : Math.sin(this.time * .7) * .035)) * turn, (this.spin.x - .42 * this.pose + (still ? 0 : Math.sin(this.time * .5) * .07)) * turn, -.05 * free);
      this.holder.position.y = Math.sin(this.time * .9) * .04 * turn;
      cam.position.set(0, .06 * turn, z + (far) * Math.pow(near / far, e)); cam.lookAt(0, .06 * turn, 0);
      world.uSun.value.set(.86 - this.spin.x * .9, .3, -.30).normalize();
    } else {
      const far = Math.max(6.6 / .60 / (2 * T * A), 5.4 / .86 / (2 * T)), dist = far * Math.pow(near / far, e);
      const side = -2.7 * free + this.soft.x * .55 * turn, rise = lerp(2.85, 3.05, this.pose) + this.soft.y * .25;
      const base = lerp(2.42, 2.28, this.pose);
      cam.position.set(side, lerp(rise, y, 1 - turn), z + Math.sqrt(Math.max(dist * dist - side * side, .01))); cam.lookAt(.12 * free, lerp(base, y, smooth(0, .5, e)), 0);
      for (const k of this.keys) { k.down = damp(k.down, k.target, 26, dt); k.heat = damp(k.heat, k.target > .9 ? .8 : k.target * .7, 4, dt); if (k.target === 1 && !this.held && k.auto) k.target = 0; }
      this.#pose();
      this.mouse.position.x = damp(this.mouse.position.x, this.mouseTarget.x, 9, dt); this.mouse.position.z = damp(this.mouse.position.z, this.mouseTarget.y, 9, dt);
      this.mouse.rotation.y = (this.mouse.position.x - this.mouseTarget.x) * .25; this.click = damp(this.click, 0, 9, dt); this.left.rotation.x = -this.click * .05;
      // O mouse move o sol da paisagem.
      const a = (this.mouse.position.x - 2.95) * .8, b = .3 - (this.mouse.position.z - 2) * .16; world.uSun.value.set(.86 + a * .5, b, -.30 - a * .35).normalize();
    }
    cam.near = Math.min(.05, dist2(cam.position.z)); cam.updateMatrixWorld();
  }
}
const dist2 = z => Math.max(.01, z * .02);
