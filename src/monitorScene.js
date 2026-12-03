import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// The glass corners also define the aperture for the HTML profile behind the display.
export function mountMonitor(host, anchor, about, playback, subtitle) {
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
  // Paint once at display resolution. Only the plane changes during the power cycle.
  const face = document.createElement('canvas');
  face.width=1440; face.height=810;
  const ink=face.getContext('2d');
  const faceMap=new THREE.CanvasTexture(face);
  faceMap.colorSpace=THREE.SRGBColorSpace;
  const signalMaterial=new THREE.MeshBasicMaterial({map:faceMap,transparent:true,depthWrite:false});
  const signal=new THREE.Mesh(new THREE.PlaneGeometry(glassWidth,glassHeight),signalMaterial);
  signal.position.copy(panel.position);
  signal.position.z+=.002;
  monitor.add(signal);
  let compactFace;
  function paintDisplay() {
    compactFace=host.clientWidth<700;
    const rows=compactFace?40:76;
    ink.fillStyle='#101214';
    ink.fillRect(0,0,face.width,face.height);
    const fade=ink.createLinearGradient(555,100,1440,660);
    fade.addColorStop(0,'#202328');fade.addColorStop(.52,'#aeb3b9');fade.addColorStop(1,'#34363d');
    ink.strokeStyle=fade;
    ink.lineWidth=compactFace?3:1.8;
    for(let row=0;row<rows;row++) {
      ink.beginPath();
      const v=row/(rows-1);
      for(let col=0;col<=145;col++){
        const u=col/145;
        const x=550+u*1050+55*Math.sin(v*4);
        const envelope=Math.sin(u*Math.PI);
        const y=365+v*342+120*Math.cos(u*5.6+v*3.4)*envelope-225*envelope*envelope*Math.sin(6*u-3.8*v);
        if(col===0)ink.moveTo(x,y);else ink.lineTo(x,y);
      }
      ink.stroke();
    }
    ink.fillStyle='#efefed';ink.font='450 145px Sora';ink.textBaseline='alphabetic';
    ink.letterSpacing='-7px';
    ink.fillText('Arthur',90,346);ink.fillText('Moury.',90,494);
    ink.letterSpacing='0px';ink.fillStyle='#bbc0c5';ink.font=compactFace?'450 58px Hanken':'450 34px Hanken';
    ink.fillText(subtitle,99,592);
    faceMap.needsUpdate=true;
  }
  const led=part(.07,.012,.008,2.27,-1.406,.13,lamp,.003);
  part(.45,1.34,.28,0,-1.58,-.24,aluminum,.07).rotation.x = -.12;
  part(1.68,.09,1.0,0,-2.22,-.06,aluminum,.043);
  // The foot sits flush on the desktop throughout the camera orbit.
  part(7.2,.14,2.6,0,-2.335,0,graphite,.055);
  for (const x of [-3.12,3.12]) {
    for (const z of [-.91,.91]) part(.14,2.65,.14,x,-3.73,z,graphite,.025);
  }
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
  let width, height, startY, distance, finish;
  let disposed = false;
  function draw() {
    if (disposed || !width || document.hidden || renderer.getContext().isContextLost()) return;
    const progress=playback.scroll;
    const off=THREE.MathUtils.smootherstep(progress,.14,.62);
    const entry=playback.entry;
    const turn=playback.turn;
    const wake=THREE.MathUtils.smoothstep(turn,.3,.76);
    signal.scale.y=Math.max(.001,wake);
    signal.scale.x=1;
    signalMaterial.opacity=wake*(1-off);
    signal.visible=progress<.62 && wake>0;
    led.visible=signal.visible;
    const align = THREE.MathUtils.smoothstep(progress,0,.65);
    const zoom = THREE.MathUtils.smootherstep(progress,.06,1);
    const orbit=(.25*turn+.28*Math.sin(Math.PI*turn))*(1-align);
    monitor.rotation.set(.06*turn*(1-align),0,-.014*turn*(1-align));
    const radius=THREE.MathUtils.lerp(distance*(1+.20*(1-entry)-.06*Math.sin(Math.PI*turn)),finish,zoom);
    camera.position.set(Math.sin(orbit)*radius,((1-entry)*.08+.035*Math.sin(Math.PI*turn))*radius,Math.cos(orbit)*radius);
    camera.lookAt(0,0,0);
    monitor.position.set(0,startY*(1-align),0);
    // Keep the projected glass centered as the camera orbits and the header opens.
    camera.projectionMatrix.elements[8]=0;
    camera.updateMatrixWorld();
    monitor.updateMatrixWorld();
    let left=Infinity,right=-Infinity;
    for(const corner of corners){
      const x=point.copy(corner).applyMatrix4(monitor.matrixWorld).project(camera).x;
      left=Math.min(left,x);right=Math.max(right,x);
    }
    camera.projectionMatrix.elements[8]=(left+right)/2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    renderer.render(scene,camera);
    host.dataset.ready = 'true';
    if(turn<1){
      point.copy(panel.position).applyMatrix4(monitor.matrixWorld).project(camera);
      host.parentElement.style.setProperty('--glass-x',((point.x+1)*width/2)+'px');
      host.parentElement.style.setProperty('--glass-y',((1-point.y)*height/2)+'px');
    }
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
    if(compactFace!==(width<700))paintDisplay();
    const stage=anchor.getBoundingClientRect(), bounds=host.getBoundingClientRect();
    const unit=Math.min(stage.width/5.85,stage.height/4.35);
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
  function showFallback() {
    delete host.dataset.ready;
    host.parentElement.style.removeProperty('--glass-x');
    host.parentElement.style.removeProperty('--glass-y');
  }
  renderer.domElement.addEventListener('webglcontextlost',showFallback);
  renderer.domElement.addEventListener('webglcontextrestored',draw);
  fit();
  Promise.all([document.fonts.load('450 145px Sora'),document.fonts.load('450 34px Hanken')]).then(()=>{
    if(!disposed){paintDisplay();draw();}
  });
  return {draw, setSubtitle(value){subtitle=value;paintDisplay();draw();}, dispose() {
    disposed=true;
    resize.disconnect();
    document.removeEventListener('visibilitychange',draw);
    monitor.traverse(node=>node.geometry?.dispose());
    for (const material of [aluminum,graphite,bezel,lamp,glass,signalMaterial]) material.dispose();
    texture.dispose();faceMap.dispose();
    renderer.domElement.removeEventListener('webglcontextlost',showFallback);
    renderer.domElement.removeEventListener('webglcontextrestored',draw);
    renderer.dispose();renderer.forceContextLoss();
    renderer.domElement.remove();
    delete host.dataset.ready;
  }};
}
