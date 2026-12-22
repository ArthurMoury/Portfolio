import * as THREE from 'three';
import { toolDetails } from './data/toolDetails';


function makeLegend(tool) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#efefed';
  if(tool.path){
    ctx.scale(256/24,256/24);
    ctx.fill(new Path2D(tool.path));
  }else{
    ctx.font='600 86px Sora, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(tool.mark,128,128,246);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map,transparent:true});
}

export function mountKeys(grid,tools,reduced,shapes){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(0,1,1,0,.1,2000);
  camera.position.z=1000;
  const light=new THREE.DirectionalLight(0xffffff,3.3);
  light.position.set(-3,5,4);
  scene.add(light,new THREE.HemisphereLight(0xffffff,0x565960,1.7));
  const geometries=[
    new THREE.DodecahedronGeometry(.51),
    new THREE.BoxGeometry(.72,.72,.72),
    new THREE.IcosahedronGeometry(.53),
    new THREE.CylinderGeometry(.46,.46,.69,6),
    new THREE.OctahedronGeometry(.59),
    new THREE.CylinderGeometry(.48,.48,.68,12),
  ];
  const edges=geometries.map(shape=>new THREE.EdgesGeometry(shape));
  const face=new THREE.PlaneGeometry(.36,.36);
  const finish=new THREE.MeshStandardMaterial({
    color:0x929aa5,metalness:.38,roughness:.26,flatShading:true,
    transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide
  });
  const wire=new THREE.LineBasicMaterial({color:0xe1e5eb,transparent:true,opacity:.65,depthWrite:false});
  const keys=Array.from(grid.querySelectorAll('[data-key]'),(element,index)=>{
    const id=index%tools.length;
    const shape=shapes[id];
    const key=new THREE.Group();
    const crystal=new THREE.Mesh(geometries[shape],finish.clone());
    const outline=new THREE.LineSegments(edges[shape],wire.clone());
    const [accent]=toolDetails[tools[id].title];
    crystal.material.color.set(accent);
    outline.material.color.set(accent).lerp(new THREE.Color(0xffffff),.32);
    crystal.add(outline);
    const logo=new THREE.Mesh(face,makeLegend(tools[id]));
    logo.material.depthTest=false;
    logo.renderOrder=2;
    key.add(crystal,logo);
    scene.add(key);
    return {key,crystal,outline,logo,element,phase:id*1.7,amount:0,active:false,tilt:new THREE.Vector2(),targetTilt:new THREE.Vector2()};
  });
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  grid.append(canvas);
  let frame=0,visible=false;
  function draw(now){
    frame=0;
    canvas.style.transform='translateX('+grid.scrollLeft+'px)';
    camera.left=grid.scrollLeft;
    camera.right=camera.left+grid.clientWidth;
    camera.updateProjectionMatrix();
    const time=reduced?0:now*.00024;
    let moving=false;
    for(const item of keys){
      item.key.visible=item.size>0 && item.key.position.x>camera.left-item.size && item.key.position.x<camera.right+item.size;
      if(!item.key.visible)continue;
      const target=Number(item.active);
      item.amount+=(target-item.amount)*(reduced?1:.18);
      if(Math.abs(target-item.amount)<.003)item.amount=target;
      else moving=true;
      item.tilt.lerp(item.targetTilt,.16);
      if(item.tilt.distanceToSquared(item.targetTilt)>.00001)moving=true;
      const lift=reduced?0:item.amount;
      const side=THREE.MathUtils.clamp((item.key.position.x-camera.left)/grid.clientWidth*2-1,-1,1);
      const curve=reduced?0:side*side;
      const angle=time+item.phase;
      item.crystal.rotation.set(.32+.24*Math.sin(angle)+item.tilt.y,angle+item.tilt.x+lift*.6,.12*Math.cos(angle));
      const rise=item.size*(.18*curve+.04*Math.sin(2*angle));
      item.element.parentElement.style.setProperty('--rise',-rise+'px');
      item.key.position.y=item.y+rise+item.size*.04*lift;
      item.key.scale.setScalar(item.size*(.9+.1*lift-.12*curve));
      item.crystal.material.emissive.setScalar(.12*item.amount);
      item.outline.material.opacity=.55+.42*item.amount;
    }
    renderer.render(scene,camera);
    if(visible && (moving || !reduced))queue();
  }
  function queue(){if(!frame)frame=requestAnimationFrame(draw);}
  function resize(){
    const bounds=grid.getBoundingClientRect();
    camera.right=grid.clientWidth;
    camera.top=grid.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(camera.right,camera.top,false);
    for(const item of keys){
      const box=item.element.getBoundingClientRect();
      item.key.position.x=box.left-bounds.left+box.width/2+grid.scrollLeft;
      item.y=bounds.bottom-box.bottom+box.height/2;
      item.size=Math.min(box.width,box.height);
    }
    queue();
  }
  const events=new AbortController();
  for(const item of keys){
    const surface=item.element.parentElement;
    const options={signal:events.signal};
    const follow=event=>{
      item.active=true;
      if(!reduced){
        const rect=surface.getBoundingClientRect();
        item.targetTilt.set(
          ((event.clientX-rect.left)/rect.width-.5)*.68,
          ((event.clientY-rect.top)/rect.height-.5)*.55
        );
      }
      queue();
    };
    const reset=()=>{
      item.active=false;
      item.targetTilt.set(0,0);
      queue();
    };
    surface.addEventListener('pointerenter',follow,options);
    surface.addEventListener('pointermove',follow,options);
    surface.addEventListener('pointerleave',reset,options);
    surface.addEventListener('pointercancel',reset,options);
  }
  grid.addEventListener('scroll',queue,{passive:true,signal:events.signal});
  const visibility=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)queue();
  });
  visibility.observe(grid);
  const observer=new ResizeObserver(resize);
  observer.observe(grid);
  resize();
  grid.dataset.rendered='true';
  return ()=>{
    events.abort();
    observer.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    delete grid.dataset.rendered;
    canvas.remove();
    for(const {crystal,outline,logo} of keys){
      crystal.material.dispose();
      outline.material.dispose();
      logo.material.map.dispose();
      logo.material.dispose();
    }
    face.dispose();
    for(const geometry of [...geometries,...edges])geometry.dispose();
    wire.dispose();
    finish.dispose();
    renderer.dispose();
  };
}
