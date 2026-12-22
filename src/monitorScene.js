import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// The glass corners also define the aperture for the HTML profile behind the display.
export function mountMonitor(host, anchor, about, playback, subtitle, phone, reduced) {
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
  function roundedFace(width,height,radius) {
    const shape=new THREE.Shape();
    const x=width/2, y=height/2;
    shape.moveTo(-x+radius,-y);
    shape.lineTo(x-radius,-y); shape.quadraticCurveTo(x,-y,x,-y+radius);
    shape.lineTo(x,y-radius); shape.quadraticCurveTo(x,y,x-radius,y);
    shape.lineTo(-x+radius,y); shape.quadraticCurveTo(-x,y,-x,y-radius);
    shape.lineTo(-x,-y+radius); shape.quadraticCurveTo(-x,-y,-x+radius,-y);
    return shape;
  }
  const glassWidth=phone?2.31:4.89, glassHeight=phone?4.88:2.75;
  const glassY=phone?0:.042, glassZ=.127;
  let panelGeometry, powerButton;
  if(phone){
    const shell=new THREE.ExtrudeGeometry(roundedFace(2.39,4.96,.24),{depth:.16,bevelThickness:.035,bevelSize:.035,bevelSegments:3});
    shell.translate(0,0,-.08);
    monitor.add(new THREE.Mesh(shell,aluminum));
    panelGeometry=new THREE.ShapeGeometry(roundedFace(glassWidth,glassHeight,.21));
    const {position,uv}=panelGeometry.attributes;
    for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/glassWidth+.5,position.getY(i)/glassHeight+.5);
    powerButton=part(.045,.44,.08,1.24,.64,0,graphite);
    part(.045,.29,.08,-1.24,.8,0,graphite);
    part(.47,.105,.025,0,2.27,.145,bezel);
  }else{
    part(5.08,2.98,.20,0,0,0,aluminum,.075);
    part(4.42,2.45,.19,0,0,-.15,graphite,.08);
    part(5.02,2.92,.04,0,.008,.103,bezel,.018);
    panelGeometry=new THREE.PlaneGeometry(glassWidth,glassHeight);
  }
  const panel=new THREE.Mesh(panelGeometry,glass);
  panel.position.set(0,glassY,glassZ);
  monitor.add(panel);
  // Keep the lettering at display resolution, independent of the animated portrait.
  const face = document.createElement('canvas');
  face.width=phone?720:1440; face.height=phone?1520:810;
  const ink=face.getContext('2d');
  const faceMap=new THREE.CanvasTexture(face);
  faceMap.colorSpace=THREE.SRGBColorSpace;
  const signalMaterial=new THREE.MeshBasicMaterial({map:faceMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  const signal=new THREE.Mesh(panelGeometry.clone(),signalMaterial);
  signal.position.copy(panel.position);
  signal.position.z+=.002;
  monitor.add(signal);
  const portrait=phone?null:document.createElement('video');
  let compactFace, frameCallback;
  ink.imageSmoothingQuality='high';
  const portraitWidth=828;
  const blend=ink.createLinearGradient(portraitWidth-66,0,portraitWidth,0);
  blend.addColorStop(0,'rgba(16,18,20,0)');
  blend.addColorStop(1,'#101214');
  function paintPortrait(){
    if(!portrait || portrait.readyState<2)return;
    ink.drawImage(portrait,0,0,portraitWidth,face.height);
    ink.fillStyle=blend;
    ink.fillRect(portraitWidth-66,0,66,face.height);
    faceMap.needsUpdate=true;
  }
  function paintDisplay() {
    compactFace=host.clientWidth<700;
    ink.fillStyle='#101214';
    ink.fillRect(0,0,face.width,face.height);
    paintPortrait();
    const x=phone?face.width/2:853;
    const y=phone?550:324;
    ink.textAlign=phone?'center':'left';
    ink.fillStyle='#efefed';
    ink.letterSpacing='-8px';
    ink.font='550 139px Sora';
    ink.fillText('Arthur',x,y);
    ink.save();
    ink.translate(x,y+143);
    ink.transform(1,0,-.19,1,0,0);
    ink.font='700 164px Hanken';
    ink.fillText('Moury',0,0);
    ink.restore();
    ink.letterSpacing='-1px';
    ink.font='450 38px Hanken';
    ink.fillStyle='#cecfd3';
    const [first,second]=subtitle.split('\n');
    ink.fillText(first,x,y+239);
    ink.fillText(second,x,y+286);
    faceMap.needsUpdate=true;
  }
  let led, mouse, keys;
  if(!phone){
    powerButton=led=part(.07,.012,.008,2.27,-1.406,.13,lamp,.003);
    part(.45,1.34,.28,0,-1.58,-.24,aluminum,.07).rotation.x = -.12;
    part(1.68,.09,1.0,0,-2.22,-.06,aluminum,.043);
    part(5.85,.025,1.93,.18,-2.253,.06,bezel,.012);
    // Compact keyboard in front of the stand, clear of the mouse travel area.
    part(2.42,.07,.68,-.13,-2.20,.82,aluminum,.03);
    const keyShape=new THREE.BoxGeometry(.138,.038,.102);
    keys=new THREE.InstancedMesh(keyShape,graphite,61);
    const transform=new THREE.Object3D();
    let index=0;
    for(let row=0;row<5;row++){
      const count=row===4?5:14;
      for(let col=0;col<count;col++){
        const spacebar=row===4 && col===2;
        const x=row===4?[-1.03,-.85,0,.85,1.03][col]:(col-6.5)*.16+(row%2)*.04;
        transform.position.set(x-.13,-2.15,.57+row*.122);
        transform.scale.set(spacebar?9:1,1,1);
        transform.updateMatrix();
        keys.setColorAt(index,new THREE.Color(0xffffff));
        keys.setMatrixAt(index++,transform.matrix);
      }
    }
    monitor.add(keys);
    mouse=new THREE.Group();
    monitor.add(mouse);
    const shell=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),aluminum);
    shell.scale.set(.205,.122,.33);
    mouse.add(shell);
    const wheel=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),graphite);
    wheel.scale.set(.033,.043,.086);
    wheel.position.set(0,.106,-.075);
    mouse.add(wheel);
    // The foot sits flush on the desktop throughout the camera orbit.
    part(7.2,.14,2.6,0,-2.335,0,graphite,.055);
    for (const x of [-3.12,3.12]) {
      for (const z of [-.91,.91]) part(.14,2.65,.14,x,-3.73,z,graphite,.025);
    }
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
  function updatePortrait(){
    if(disposed)return;
    paintPortrait();
    draw();
  }
  if(portrait){
    portrait.muted=true;
    portrait.loop=true;
    portrait.playsInline=true;
    portrait.preload='auto';
    portrait.onloadeddata=updatePortrait;
    portrait.src='/images/monitor-portrait-hd.mp4';
  }
  function syncPlayback(){
    if(!portrait)return;
    if(document.hidden || !signal.visible || reduced){
      portrait.pause();
      if(frameCallback!==undefined){
        if(portrait.cancelVideoFrameCallback)portrait.cancelVideoFrameCallback(frameCallback);
        else clearTimeout(frameCallback);
        frameCallback=undefined;
      }
      return;
    }
    if(frameCallback!==undefined)return;
    if(portrait.paused)portrait.play().catch(()=>{});
    const next=()=>{
      frameCallback=undefined;
      updatePortrait();
    };
    frameCallback=portrait.requestVideoFrameCallback?.(next) ?? setTimeout(next,100);
  }
  function draw() {
    if(disposed || !width || renderer.getContext().isContextLost())return;
    if(document.hidden){syncPlayback();return;}
    const progress=playback.scroll;
    const off=THREE.MathUtils.smootherstep(progress,.14,.62);
    const entry=playback.entry;
    const turn=playback.turn;
    const wake=THREE.MathUtils.smoothstep(turn,.3,.76);
    signal.scale.y=Math.max(.001,wake);
    signal.scale.x=1;
    signalMaterial.opacity=wake*(1-off);
    signal.visible=progress<.62 && wake>0;
    glass.color.setHex(playback.powered?0xffffff:0x111111);
    signal.visible=signal.visible && playback.powered;
    syncPlayback();
    if(led)led.visible=playback.powered;
    if(mouse){
      mouse.position.set(2.05+playback.mouseX,-2.17,.18+playback.mouseZ);
      mouse.rotation.x=playback.mousePressed?-.085:0;
    }
    const align = THREE.MathUtils.smoothstep(progress,0,.65);
    const zoom = THREE.MathUtils.smootherstep(progress,.06,1);
    const orbit=(.25*turn+.28*Math.sin(Math.PI*turn))*(1-align);
    monitor.rotation.set((.06*turn+(phone?playback.pitch:0))*(1-align),phone?playback.yaw*(1-align):0,-.014*turn*(1-align));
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
    {
      const style=host.parentElement.style;
      for(const [key,object] of [['mouse',mouse],['power',powerButton]]){
        if(!object)continue;
        object.getWorldPosition(point).project(camera);
        style.setProperty('--'+key+'-x',((point.x+1)*width/2)+'px');
        style.setProperty('--'+key+'-y',((1-point.y)*height/2)+'px');
      }
    }
    host.parentElement.style.setProperty('--hand-yaw',(phone?playback.yaw:0)+'rad');
    host.parentElement.style.setProperty('--hand-pitch',(phone?playback.pitch:0)+'rad');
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
  const raycaster=new THREE.Raycaster();
  let releaseKey;
  function pressKey(clientX,clientY){
    if(!keys || playback.scroll>.08)return false;
    const rect=host.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);
    const hit=raycaster.intersectObject(keys,false)[0];
    if(!hit)return false;
    releaseKey?.();
    const index=hit.instanceId, rest=new THREE.Matrix4();
    keys.getMatrixAt(index,rest);
    const down=rest.clone();
    down.elements[13]-=.023;
    function paint(matrix,color){
      keys.setMatrixAt(index,matrix);
      keys.setColorAt(index,color);
      keys.instanceMatrix.needsUpdate=keys.instanceColor.needsUpdate=true;
      draw();
    }
    paint(down,new THREE.Color(3,3,3));
    const timer=setTimeout(()=>releaseKey?.(),160);
    releaseKey=()=>{
      clearTimeout(timer);
      releaseKey=null;
      paint(rest,new THREE.Color(1,1,1));
    };
    return true;
  }
  function fit() {
    width=host.clientWidth;
    height=host.clientHeight;
    if (!width || !height) return;
    if(compactFace!==(width<700))paintDisplay();
    const stage=anchor.getBoundingClientRect(), bounds=host.getBoundingClientRect();
    const unit=phone ? Math.min(stage.width/2.53,stage.height/5.1) : Math.min(stage.width/5.85,stage.height/4.35);
    startY=(height/2-(stage.top-bounds.top+stage.height/2))/unit+(phone?0:.33);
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
  Promise.all([document.fonts.load('600 124px Sora'),document.fonts.load('450 38px Hanken')]).then(()=>{
    if(!disposed){paintDisplay();draw();}
  });
  return {phone,draw,pressKey, setSubtitle(value){subtitle=value;paintDisplay();draw();}, dispose() {
    disposed=true;
    signal.visible=false;
    syncPlayback();
    if(portrait){
      portrait.onloadeddata=null;
      portrait.removeAttribute('src');
      portrait.load();
    }
    releaseKey?.();
    resize.disconnect();
    document.removeEventListener('visibilitychange',draw);
    monitor.traverse(node=>{node.geometry?.dispose();if(node.isInstancedMesh)node.dispose();});
    for (const material of [aluminum,graphite,bezel,lamp,glass,signalMaterial]) material.dispose();
    texture.dispose();faceMap.dispose();
    renderer.domElement.removeEventListener('webglcontextlost',showFallback);
    renderer.domElement.removeEventListener('webglcontextrestored',draw);
    renderer.dispose();renderer.forceContextLoss();
    renderer.domElement.remove();
    delete host.dataset.ready;
  }};
}
