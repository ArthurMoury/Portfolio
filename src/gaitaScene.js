import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const smooth=THREE.MathUtils.smootherstep;
const mix=THREE.MathUtils.lerp;

// The mouthpiece follows the five openings and lettering of the prototype.
// The lower layers illustrate the path of a single input through the electronics.
export function mountGaita(host) {
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(32,1,.1,65);
  const assembly=new THREE.Group();
  scene.add(assembly);
  function layer(){
    const group=new THREE.Group();
    assembly.add(group);
    return group;
  }
  const mouth=layer(), cover=layer(), sensor=layer(), controller=layer(), game=layer();
  const finishes=[];
  function finish(color,metalness=.2,roughness=.45){
    const material=new THREE.MeshStandardMaterial({color,metalness,roughness});
    finishes.push(material);
    return material;
  }
  const black=finish(0x202328), graphite=finish(0x34363d,.35), silver=finish(0xaeb3b9,.55,.31);
  const contacts=finish(0x989ca6,.4), chip=finish(0x101214), solder=finish(0x666a70);
  const lit=new THREE.MeshBasicMaterial({color:0xefefed});
  const screwHead=new THREE.CylinderGeometry(.047,.047,.016,16);
  function screw(parent,x,y,z){
    const head=new THREE.Mesh(screwHead,contacts);
    head.position.set(x,y,z);parent.add(head);
    box(parent,x,y+.009,z,.05,.003,.01,black,0).rotation.y=.6;
  }
  const trackMaterial=new THREE.LineBasicMaterial({color:0x989ca6});
  finishes.push(lit,trackMaterial);
  const shapes=new Map(),textures=[];
  function box(parent,x,y,z,w,h,d,material,r=.025){
    const key=[w,h,d,r].join('/');
    if(!shapes.has(key))shapes.set(key,r?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d));
    const mesh=new THREE.Mesh(shapes.get(key),material);
    mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  function print(parent,words,x,y,z,w,d){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=192;
    const ink=canvas.getContext('2d');
    function paint(){
      ink.clearRect(0,0,768,192);
      ink.font='550 124px Sora';ink.textBaseline='middle';ink.textAlign='center';
      ink.fillStyle='#efefed';ink.fillText(words,384,102,733);
    }
    paint();
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);parent.add(mesh);
    textures.push({texture,paint});finishes.push(material);
  }
  // A thin lip above and below the air channels keeps each aperture hollow.
  box(mouth,0,-.24,0,4.7,.105,1.94,graphite,.045);
  box(mouth,0,.02,-.87,4.55,.48,.13,black);
  for(let i=0;i<=5;i++)box(mouth,(i-2.5)*.90,0,0,.09,.47,1.88,black,.025);
  box(cover,0,0,0,4.7,.11,1.93,graphite,.045);
  const shades=[graphite,solder,contacts,silver,solder];
  for(let i=0;i<5;i++)box(cover,(i-2)*.90,.06,.72,.87,.018,.4,shades[i],.009);
  for(const side of [-1,1]){
    screw(cover,side*2.15,.061,-.77);
    screw(cover,side*2.15,.061,.39);
  }
  print(cover,'GAITA HERO',0,.061,-.18,3.5,.88);

  function circuit(parent,width,depth,chipX){
    box(parent,0,0,0,width,.12,depth,graphite,.075);
    const paths=[];
    for(let i=0;i<7;i++){
      const x=-width*.38+i*.12;
      paths.push(x,.071,depth*.42,x,.071,.3+i*.04,x,.071,.3+i*.04,x+.28,.071,.02+i*.04,x+.28,.071,.02+i*.04,chipX,.071,.02+i*.04);
    }
    const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(paths,3));
    parent.add(new THREE.LineSegments(geometry,trackMaterial));
    for(const side of [-1,1]){
      for(let i=0;i<8;i++){
        box(parent,chipX+(i-3.5)*.096,.12,side*.30,.044,.07,.20,contacts,.012);
      }
      for(const end of [-1,1]){
        const hole=new THREE.Mesh(new THREE.RingGeometry(.047,.087,16),contacts);
        hole.position.set(end*(width/2-.19),.066,side*(depth/2-.19));hole.rotation.x=-Math.PI/2;parent.add(hole);
      }
    }
  }
  circuit(sensor,3.08,1.82,.13);
  box(sensor,.13,.19,0,.91,.22,.57,silver,.045);
  const port=new THREE.Mesh(new THREE.CircleGeometry(.057,20),chip);
  port.rotation.x=-Math.PI/2;port.position.set(.35,.305,.09);sensor.add(port);
  print(sensor,'BMP180',-.75,.069,-.43,1.15,.29);
  for(let i=0;i<3;i++)box(sensor,.92,.13,(i-1)*.26,.28,.12,.14,black);

  circuit(controller,3.9,2.22,-.28);
  box(controller,-.28,.19,0,.94,.21,.52,chip);
  box(controller,-1.61,.28,-.17,.72,.46,.79,silver,.035);
  box(controller,-1.978,.28,-.17,.022,.29,.56,chip,.008);
  for(const z of [-.83,.83]){
    box(controller,.29,.18,z,2.74,.24,.19,black,.025);
    for(let i=0;i<13;i++)box(controller,(i-6)*.20+.29,.304,z,.07,.012,.07,solder,.005);
  }
  print(controller,'Arduino',.75,.07,.20,1.37,.38);
  for(let i=0;i<3;i++)box(controller,.42+i*.3,.12,-.37,.12,.12,.17,contacts);
  const status=box(controller,1.42,.12,-.34,.16,.08,.11,lit);

  // Five lanes echo the five channels. A single note lands on its target.
  box(game,0,0,0,4.6,.12,2.45,black,.08);
  for(let i=0;i<=5;i++)box(game,(i-2.5)*.82,.07,0,.014,.012,2.12,solder,.004);
  for(let i=0;i<5;i++)box(game,(i-2)*.82,.08,.82,.57,.035,.07,contacts,.015);
  const note=box(game,-.82,.095,0,.53,.045,.17,lit);
  const target=box(game,-.82,.10,.82,.64,.05,.10,lit);
  // Draw the breath and its electrical signal along a single continuous path.
  const trailGeometry=new THREE.BufferGeometry();
  const trailSize=24;
  const trailPositions=new Float32Array(trailSize*3);
  trailGeometry.setAttribute('position',new THREE.BufferAttribute(trailPositions,3));
  const pointMaterial=new THREE.PointsMaterial({color:0xefefed,size:.038,transparent:true,depthWrite:false});
  finishes.push(pointMaterial);
  const trail=new THREE.Points(trailGeometry,pointMaterial);
  trail.frustumCulled=false;assembly.add(trail);
  const path=new THREE.CatmullRomCurve3(Array.from({length:8},()=>new THREE.Vector3()));
  const dot=new THREE.Vector3();
  function signal(progress){
    trail.visible=progress>.015&&progress<.94;
    if(!trail.visible)return;
    const v=path.points;
    v[0].set(-.9,mouth.position.y,2.4);v[1].set(-.9,mouth.position.y,.3);
    v[2].set(-.88,mouth.position.y-.36,-.8);
    v[3].set(.35,sensor.position.y+.32,.09);v[4].set(1.12,sensor.position.y+.12,.62);
    v[5].set(-.28,controller.position.y+.34,0);v[6].set(1.42,controller.position.y+.16,-.34);
    v[7].set(-.82,game.position.y+.12,-.92);
    const lead=.94*smooth(progress,.015,.94);
    for(let i=0;i<trailSize;i++){
      path.getPoint(Math.max(0,lead-i*.0025),dot);
      dot.toArray(trailPositions,i*3);
    }
    trailGeometry.attributes.position.needsUpdate=true;
    pointMaterial.opacity=smooth(progress,.015,.07)*(1-smooth(progress,.85,.94));
  }
  scene.add(new THREE.HemisphereLight(0xffffff,0x666a70,2.4));
  for(const [x,y,z,intensity] of [[-5,7,5,3.2],[5,4,-4,3.8],[2,1,5,1.2]]){
    const light=new THREE.DirectionalLight(0xffffff,intensity);
    light.position.set(x,y,z);scene.add(light);
  }

  let entry=1,travel=0,disposed=false;
  function draw(){
    if(disposed)return;
    const open=smooth(travel,0,.44), lower=smooth(travel,.33,.78), play=smooth(travel,.64,.95);
    const build=smooth(entry,.06,.9);
    mouth.position.y=.12+(1-build)*.40+open*.74;
    cover.position.y=.40+(1-build)*1.72+open*1.56;
    sensor.position.y=-2.05+open*.85;
    controller.position.y=-3.80+lower*.50;
    game.position.y=-5.65+play*.65;
    // Reveal electronics from inside the shell before the camera follows them.
    sensor.scale.setScalar(smooth(travel,.04,.37));
    controller.scale.setScalar(smooth(travel,.30,.60));
    game.scale.setScalar(smooth(travel,.55,.85));
    const focusY=mix(.10,-1.18,open)-2.13*lower-1.23*play;
    const yaw=-.30+.58*open-.43*play;
    const elevation=.51+.20*open+.22*play;
    const radius=Math.max(7.6,5.75/(2*Math.tan(THREE.MathUtils.degToRad(16))*camera.aspect));
    camera.position.set(Math.sin(yaw)*Math.cos(elevation)*radius,focusY+Math.sin(elevation)*radius,Math.cos(yaw)*Math.cos(elevation)*radius);
    camera.lookAt(0,focusY,0);
    status.visible=travel>.55;
    note.position.z=mix(-.94,.82,smooth(travel,.70,.95));target.visible=travel>=.93;
    signal(travel);
    renderer.render(scene,camera);
  }
  function fit(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);draw();
  }
  host.appendChild(renderer.domElement);
  const size=new ResizeObserver(fit);
  size.observe(host);fit();
  document.fonts.ready.then(()=>{
    if(disposed)return;
    textures.forEach(({texture,paint})=>{paint();texture.needsUpdate=true;});draw();
  });
  return {
    update(entrance,progress){entry=entrance;travel=progress;draw();},
    dispose(){
      disposed=true;size.disconnect();
      const geometries=new Set();
      scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);});
      geometries.forEach(geometry=>geometry.dispose());
      finishes.forEach(material=>material.dispose());textures.forEach(({texture})=>texture.dispose());
      renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    }
  };
}
