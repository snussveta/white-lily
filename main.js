import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const stage = document.querySelector('#stage');
const audio = document.querySelector('#song');
const intro = document.querySelector('#intro');
const ending = document.querySelector('#ending');
const startBtn = document.querySelector('#start');
const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();
tg?.setHeaderColor?.('#030407');
tg?.setBackgroundColor?.('#030407');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030407);
const camera = new THREE.PerspectiveCamera(38, innerWidth/innerHeight, .1, 100);
camera.position.set(0, 0.2, 8.4);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
stage.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x9da8c0, 1.25));
const key = new THREE.PointLight(0xffffff, 95, 30); key.position.set(2.5,4,5); scene.add(key);
const rim = new THREE.PointLight(0xc8d9ff, 65, 25); rim.position.set(-4,1,-2); scene.add(rim);
const warm = new THREE.PointLight(0xffe9d5, 22, 20); warm.position.set(0,-2,3); scene.add(warm);

const flower = new THREE.Group(); scene.add(flower);
const petals = [];
const petalMat = new THREE.MeshPhysicalMaterial({color:0xf8f8f5, roughness:.27, metalness:.02, clearcoat:.7, clearcoatRoughness:.2, side:THREE.DoubleSide});
const petalBack = new THREE.MeshPhysicalMaterial({color:0xe3e7ed, roughness:.34, side:THREE.DoubleSide});
function makePetal(angle, length, width, tilt, phase){
  const verts=[], indices=[], uvs=[];
  const seg=28, across=16;
  for(let i=0;i<=seg;i++){
    const t=i/seg;
    for(let j=0;j<=across;j++){
      const v=(j/across-.5)*2;
      const w=width*Math.pow(Math.sin(Math.PI*t),.72)*(0.22+0.78*Math.pow(1-Math.abs(v),.55));
      const x=v*w;
      const y=length*t;
      const z=0.20*Math.sin(Math.PI*t)+0.19*v*v*Math.sin(Math.PI*t)+0.08*Math.sin(t*Math.PI*2+phase)*t;
      verts.push(x,y,z); uvs.push(j/across,t);
    }
  }
  for(let i=0;i<seg;i++) for(let j=0;j<across;j++){
    const a=i*(across+1)+j,b=a+across+1; indices.push(a,b,a+1,b,b+1,a+1);
  }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2)); g.setIndex(indices); g.computeVertexNormals();
  const pivot=new THREE.Group(); pivot.rotation.y=angle; pivot.rotation.x=tilt; pivot.position.y=-.08;
  const mesh=new THREE.Mesh(g,[petalMat,petalBack]); pivot.add(mesh); flower.add(pivot);
  petals.push({pivot,mesh,angle,tilt});
}
for(let i=0;i<6;i++) makePetal(i*Math.PI/3, 2.25, .57, -.18 + (i%2)*.08, i*.8);
for(let i=0;i<3;i++) makePetal(i*2*Math.PI/3+.45, 1.72, .48, -.56, i+2);

const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0,-.05,0),new THREE.Vector3(.05,-.8,0),new THREE.Vector3(-.08,-1.7,0),new THREE.Vector3(-.18,-2.7,0)]);
const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve,32,.035,8,false),new THREE.MeshStandardMaterial({color:0x647e70,roughness:.7}));
flower.add(stem);
for(let i=0;i<4;i++){
  const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),new THREE.MeshStandardMaterial({color:0x536f63,roughness:.65}));
  leaf.scale.set(.14,.62,.045); leaf.position.set(i%2?-.35:.32,-1.25-i*.28,0); leaf.rotation.z=i%2?-.8:.8; flower.add(leaf);
}
// Stamens
const center = new THREE.Group(); flower.add(center);
const filamentMat=new THREE.MeshStandardMaterial({color:0xf4eee2,roughness:.4});
const pollenMat=new THREE.MeshStandardMaterial({color:0xc8a56a,roughness:.6});
for(let i=0;i<6;i++){
  const a=i*Math.PI/3, x=Math.cos(a)*.23, z=Math.sin(a)*.23;
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.02,0),new THREE.Vector3(x*.6,.42,z*.6),new THREE.Vector3(x,.66,z)]);
  center.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.012,6,false),filamentMat));
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),pollenMat); tip.position.set(x,.66,z); tip.scale.set(.65,1.7,.65); center.add(tip);
}

const count=2600, positions=new Float32Array(count*3), velocities=[], sizes=new Float32Array(count);
for(let i=0;i<count;i++){
  const r=Math.random()*3.5, a=Math.random()*Math.PI*2;
  positions[i*3]=(Math.random()-.5)*5;
  positions[i*3+1]=(Math.random()-.5)*5;
  positions[i*3+2]=(Math.random()-.5)*2;
  velocities.push(new THREE.Vector3((Math.random()-.5)*.025,Math.random()*.035+.006,(Math.random()-.5)*.025));
  sizes[i]=Math.random();
}
const particleGeo=new THREE.BufferGeometry(); particleGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const particleMat=new THREE.PointsMaterial({color:0xf5f7ff,size:.018,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
const dust=new THREE.Points(particleGeo,particleMat); scene.add(dust);

let started=false, startTime=0, last=0;
const duration=30;
function animate(now){
  requestAnimationFrame(animate);
  const elapsed=started ? Math.min((now-startTime)/1000,duration) : 0;
  const t=elapsed/duration;
  flower.rotation.y = started ? Math.sin(elapsed*.25)*.12 + elapsed*.11 : Math.sin(now*.0002)*.05;
  flower.rotation.x = Math.sin(now*.0003)*.035;
  const open=Math.min(1,elapsed/3.5);
  petals.forEach((p,i)=>{
    p.pivot.rotation.x=p.tilt*(1-open*.82) + Math.sin(now*.0008+i)*.018;
    p.pivot.rotation.z=Math.sin(now*.00045+i*1.7)*.018;
  });
  flower.scale.setScalar(.88+open*.12);
  // dissolve ramps up over the final 8 seconds
  const dissolve=started ? THREE.MathUtils.smoothstep(elapsed,21.5,29.8) : 0;
  particleMat.opacity=dissolve*.9;
  const arr=particleGeo.attributes.position.array;
  if(dissolve>0){
    for(let i=0;i<count;i++){
      const k=i*3, v=velocities[i];
      arr[k]+=v.x*(.5+dissolve*5); arr[k+1]+=v.y*(.5+dissolve*5); arr[k+2]+=v.z*(.5+dissolve*5);
      if(arr[k+1]>4.5 || Math.abs(arr[k])>5){arr[k]=(Math.random()-.5)*1.8;arr[k+1]=-2.8-Math.random()*1.5;arr[k+2]=(Math.random()-.5)*1.5;}
    }
    particleGeo.attributes.position.needsUpdate=true;
  }
  flower.visible=dissolve<.995;
  if(started && elapsed>=duration){
    ending.classList.add('show');
    particleMat.opacity=0;
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);

startBtn.addEventListener('click', async()=>{
  if(started) return;
  started=true; startTime=performance.now();
  intro.classList.add('hidden');
  try { audio.currentTime=0; await audio.play(); }
  catch(e){ console.warn('Автовоспроизведение не удалось:',e); }
});
audio.addEventListener('ended',()=>{ ending.classList.add('show'); });
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
});
