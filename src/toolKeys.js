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
    const key=new THREE.Mesh(shell,finish);
    const logo=new THREE.Mesh(face,makeLegend(tools[index]));
    logo.position.z=.122;
    key.add(logo);
    scene.add(key);
    return {key,logo,element,amount:0,active:false};
  });
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  grid.append(canvas);
  let frame=0;
  function draw(){
    frame=0;
    let moving=false;
    for(const item of keys){
      const target=Number(item.active);
      item.amount+=(target-item.amount)*(reduced?1:.18);
      if(Math.abs(target-item.amount)<.003)item.amount=target;
      else moving=true;
      item.key.rotation.set(.39*(1-item.amount),-.14*(1-item.amount),0);
      item.key.position.y=item.y+item.size*.05*item.amount;
      item.key.scale.setScalar(item.size*(1+.08*item.amount));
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
      item.key.position.x=box.left-bounds.left+box.width/2;
      item.y=bounds.bottom-box.bottom+box.height/2;
      item.size=Math.min(box.width,box.height);
    }
    queue();
  }
  const events=new AbortController();
  for(const item of keys){
    const activate=active=>{item.active=active;queue();};
    const options={signal:events.signal};
    item.element.addEventListener('pointerenter',()=>activate(true),options);
    item.element.addEventListener('pointerleave',()=>activate(false),options);
    item.element.addEventListener('pointercancel',()=>activate(false),options);
  }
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
    for(const {logo} of keys){logo.material.map.dispose();logo.material.dispose();}
    face.dispose();
    shell.dispose();
    finish.dispose();
    renderer.dispose();
  };
}
