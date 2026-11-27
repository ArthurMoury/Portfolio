import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// The glass corners also define the aperture for the HTML profile behind the display.
export function mountMonitor(host, anchor, about, readProgress) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 900 ? 1.5 : 2));
  renderer.setClearColor(0x0b0d10, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .05, 100);
  const monitor = new THREE.Group();
  scene.add(monitor);

  const aluminum = new THREE.MeshStandardMaterial({ color: 0x989ca6, metalness: .62, roughness: .35 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x34363d, metalness: .45, roughness: .48 });
  const bezel = new THREE.MeshStandardMaterial({ color: 0x101214, roughness: .65 });
  const lamp = new THREE.MeshBasicMaterial({color:0xbcc0c4});
  const screen = document.createElement('canvas');
  screen.width = 768;
  screen.height = 432;
  const ctx = screen.getContext('2d');
  const gloss = ctx.createLinearGradient(0, 0, 580, 430);
  for (const [at, color] of [[0,'#34363d'],[.34,'#202328'],[.45,'#101214'],[.84,'#0b0d10'],[1,'#101214']]) gloss.addColorStop(at,color);
  ctx.fillStyle = gloss;
  ctx.fillRect(0,0,768,432);
  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace = THREE.SRGBColorSpace;
  const glass = new THREE.MeshBasicMaterial({map:texture});
  function part(width, height, depth, x, y, z, finish, radius = .03) {
    const geometry = new RoundedBoxGeometry(width, height, depth, 3, radius);
    const mesh = new THREE.Mesh(geometry, finish);
    mesh.position.set(x,y,z);
    monitor.add(mesh);
    return mesh;
  }
  part(5.08,2.98,.20,0,0,0,aluminum,.075);
  part(4.42,2.45,.19,0,0,-.15,graphite,.08);
  part(5.02,2.92,.04,0,.008,.103,bezel,.018);
  const glassWidth = 4.89, glassHeight = 2.75, glassY = .042, glassZ = .127;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(glassWidth,glassHeight),glass);
  panel.position.set(0,glassY,glassZ);
  monitor.add(panel);
  part(.07,.012,.008,2.27,-1.406,.13,lamp,.003);
  part(.45,1.34,.28,0,-1.58,-.24,aluminum,.07).rotation.x = -.12;
  part(1.68,.09,1.0,0,-2.22,-.06,aluminum,.043);
  scene.add(new THREE.HemisphereLight(0xffffff,0x34363d,1.9));
  const key = new THREE.DirectionalLight(0xffffff,3.0);
  key.position.set(-3,5,4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff,1.8);
  rim.position.set(4,1,-2);
  scene.add(rim);
  host.appendChild(renderer.domElement);

  const corners = [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y]) =>
    new THREE.Vector3(x*glassWidth/2,y*glassHeight/2+glassY,glassZ));
  const point = new THREE.Vector3();
  const focal = 2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  let width, height, startX, startY, distance, finish;
  let disposed = false;
  function draw() {
    if (disposed || !width || document.hidden) return;
    const progress = readProgress();
    const align = THREE.MathUtils.smoothstep(progress,0,.65);
    const zoom = THREE.MathUtils.smootherstep(progress,.06,1);
    monitor.rotation.set(.07*(1-align),-.34*(1-align),-.018*(1-align));
    monitor.position.set(startX*(1-align),startY*(1-align),0);
    camera.position.z = THREE.MathUtils.lerp(distance,finish,zoom);
    renderer.render(scene,camera);
    host.dataset.ready = 'true';
    if (progress > .15 && progress < .998) {
      const points = corners.map(corner=>{
        point.copy(corner).applyMatrix4(monitor.matrixWorld).project(camera);
        return [(point.x+1)*width/2,(1-point.y)*height/2];
      });
      about.style.clipPath = 'polygon('+points.map(([x,y])=>x+'px '+y+'px').join(',')+')';
      const scale = Math.min(1,(points[1][0]-points[0][0])/width,(points[3][1]-points[0][1])/height);
      const cx = (points[0][0]+points[2][0])/2, cy = (points[0][1]+points[2][1])/2;
      about.firstElementChild.style.transform = 'translate('+ (cx-width/2)+'px,'+(cy-height/2)+'px) scale('+scale+')';
    } else {
      about.style.removeProperty('clip-path');
      about.firstElementChild.style.removeProperty('transform');
    }
  }
  function fit() {
    width=host.clientWidth;
    height=host.clientHeight;
    if (!width || !height) return;
    const stage=anchor.getBoundingClientRect(), bounds=host.getBoundingClientRect();
    const unit=Math.min(stage.width/5.85,stage.height/4.35);
    startX=(stage.left-bounds.left+stage.width/2-width/2)/unit;
    startY=(height/2-(stage.top-bounds.top+stage.height/2))/unit+.33;
    distance=height/(focal*unit);
    camera.aspect=width/height;
    finish=Math.min(glassHeight/focal,glassWidth/(camera.aspect*focal))*.93+glassZ;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    draw();
  }
  const resize = new ResizeObserver(fit);
  resize.observe(host);
  resize.observe(anchor);
  document.addEventListener('visibilitychange',draw);
  fit();
  return {draw, dispose() {
    disposed=true;
    resize.disconnect();
    document.removeEventListener('visibilitychange',draw);
    monitor.traverse(node=>node.geometry?.dispose());
    for (const material of [aluminum,graphite,bezel,lamp,glass]) material.dispose();
    texture.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    delete host.dataset.ready;
  }};
}
