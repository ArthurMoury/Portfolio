import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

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

export function mountKeys(grid,tools,reduced){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(0,1,1,0,.1,2000);
  camera.position.z=1000;
  const light=new THREE.DirectionalLight(0xffffff,3.3);
  light.position.set(-3,5,4);
  scene.add(light,new THREE.HemisphereLight(0xffffff,0x565960,1.7));
  const shell=new RoundedBoxGeometry(.78,.78,.24,4,.085);
  const face=new THREE.PlaneGeometry(.42,.42);
  const finish=new THREE.MeshStandardMaterial({color:0x454950,roughness:.38,metalness:.52});
  const keys=Array.from(grid.querySelectorAll('[data-key]'),(element,index)=>{
    const key=new THREE.Mesh(shell,finish.clone());
    const logo=new THREE.Mesh(face,makeLegend(tools[index%tools.length]));
    logo.position.z=.122;
    key.add(logo);
    scene.add(key);
    return {key,logo,element,amount:0,active:false,tilt:new THREE.Vector2(),targetTilt:new THREE.Vector2()};
  });
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  grid.append(canvas);
  let frame=0;
  function draw(){
    frame=0;
    canvas.style.transform='translateX('+grid.scrollLeft+'px)';
    camera.left=grid.scrollLeft;
    camera.right=camera.left+grid.clientWidth;
    camera.updateProjectionMatrix();
    let moving=false;
    for(const item of keys){
      const target=Number(item.active);
      item.amount+=(target-item.amount)*(reduced?1:.18);
      if(Math.abs(target-item.amount)<.003)item.amount=target;
      else moving=true;
      item.tilt.lerp(item.targetTilt,.16);
      if(item.tilt.distanceToSquared(item.targetTilt)>.00001)moving=true;
      const lift=reduced?0:item.amount;
      const side=THREE.MathUtils.clamp((item.key.position.x-camera.left)/grid.clientWidth*2-1,-1,1);
      const curve=reduced?0:side*side;
      item.key.rotation.set(.28*(1-lift)+item.tilt.y,item.tilt.x-side*.48*(1-lift),side*.08*(1-lift));
      item.element.parentElement.style.setProperty('--rise',(-curve*item.size*.22)+'px');
      item.key.position.y=item.y+item.size*(.07*lift+.22*curve);
      item.key.scale.setScalar(item.size*(1+.1*lift-.16*curve));
      item.key.material.emissive.setScalar(.13*item.amount);
    }
    renderer.render(scene,camera);
    if(moving)frame=requestAnimationFrame(draw);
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
  const observer=new ResizeObserver(resize);
  observer.observe(grid);
  resize();
  grid.dataset.rendered='true';
  return ()=>{
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    delete grid.dataset.rendered;
    canvas.remove();
    for(const {key,logo} of keys){
      key.material.dispose();
      logo.material.map.dispose();
      logo.material.dispose();
    }
    face.dispose();
    shell.dispose();
    finish.dispose();
    renderer.dispose();
  };
}
