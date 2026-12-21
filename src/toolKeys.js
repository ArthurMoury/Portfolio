import * as THREE from 'three';
import gsap from 'gsap';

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

export function mountKeys(stage,initial,reduced){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(32,1,.1,30);
  camera.position.z=4.5;
  const light=new THREE.DirectionalLight(0xffffff,4);
  light.position.set(-3,5,4);
  scene.add(light,new THREE.HemisphereLight(0xffffff,0x454950,2));
  const disk=new THREE.Group();
  scene.add(disk);
  const metal=new THREE.MeshStandardMaterial({color:0xaeb3bb,metalness:.66,roughness:.28});
  const graphite=new THREE.MeshStandardMaterial({color:0x24272e,metalness:.38,roughness:.42});
  function layer(radius,depth,z,material){
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,96),material);
    mesh.rotation.x=Math.PI/2;
    mesh.position.z=z;
    disk.add(mesh);
  }
  layer(1,.15,-.1,metal);
  layer(.985,.05,0,graphite);
  layer(1,.045,.045,metal);
  layer(.955,.04,.085,graphite);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.965,.018,12,96),metal);
  rim.position.z=.092;
  disk.add(rim);
  const logo=new THREE.Mesh(new THREE.PlaneGeometry(1.13,1.13),makeLegend(initial));
  logo.position.z=.11;
  disk.add(logo);
  const canvas=renderer.domElement;
  stage.append(canvas);
  stage.dataset.rendered='true';
  const draw=()=>renderer.render(scene,camera);
  function tilt(x,y,duration){
    gsap.to(disk.rotation,{x,y,duration:reduced?0:duration,ease:'power3.out',overwrite:true,onUpdate:draw});
  }
  function show(tool){
    logo.material.map.dispose();
    logo.material.dispose();
    logo.material=makeLegend(tool);
    if(!reduced)disk.rotation.y=-1.25;
    tilt(.13,-.28,.62);
    draw();
  }
  function move(event){
    if(reduced)return;
    const box=stage.getBoundingClientRect();
    tilt((.5-(event.clientY-box.top)/box.height)*1.25,((event.clientX-box.left)/box.width-.5)*1.65,.35);
  }
  const reset=()=>tilt(.13,-.28,.6);
  stage.addEventListener('pointermove',move);
  stage.addEventListener('pointerleave',reset);
  const resize=new ResizeObserver(()=>{
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    draw();
  });
  resize.observe(stage);
  reset();
  return {show,dispose(){
    gsap.killTweensOf(disk.rotation);
    resize.disconnect();
    stage.removeEventListener('pointermove',move);
    stage.removeEventListener('pointerleave',reset);
    delete stage.dataset.rendered;
    canvas.remove();
    disk.traverse(node=>node.geometry?.dispose());
    logo.material.map.dispose();
    logo.material.dispose();
    metal.dispose();
    graphite.dispose();
    renderer.dispose();
  }};
}
