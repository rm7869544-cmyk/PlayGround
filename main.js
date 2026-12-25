import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';

const canvas = document.querySelector('#world');
const panel = document.querySelector('#panel');
const panelContent = document.querySelector('#panel-content');
const hint = document.querySelector('#action-hint');
const hintText = document.querySelector('#hint-text');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;

const scene=new THREE.Scene(); scene.background=new THREE.Color('#91b3b3'); scene.fog=new THREE.FogExp2('#91b3b3',.0042);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,700); camera.position.set(18,10,22);
const world=new THREE.Group(); scene.add(world);
const clock=new THREE.Clock();

const mat=(c,rough=0.85)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:0.04});
const M={ground:mat('#c4b58c'),road:mat('#343d3e'),road2:mat('#465052'),sidewalk:mat('#b8ae98'),cream:mat('#ead8b4'),white:mat('#f2eee2'),brick:mat('#a85c45'),brick2:mat('#bd7454'),gold:mat('#d59b4a'),dark:mat('#263035'),glass:mat('#83abb3',.25),green:mat('#56785c'),leaf:mat('#427151'),blue:mat('#4f7e99'),red:mat('#a94d3d'),wood:mat('#806047')};

function box(parent,x,y,z,w,h,d,material,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,x,y,z,r,material){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,x,y,z,r,h,material){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}

const sun=new THREE.DirectionalLight('#fff0ca',2.8);sun.position.set(60,90,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-130;sun.shadow.camera.right=130;sun.shadow.camera.top=130;sun.shadow.camera.bottom=-130;scene.add(sun);
const hemi=new THREE.HemisphereLight('#b8d7de','#6b6447',1.5);scene.add(hemi);

// Ground and road grid
box(world,0,-.12,0,260,.2,260,M.ground,false);
for(const x of [-75,-25,25,75]){box(world,x,.01,0,8,.03,250,M.road,false);box(world,x,.025,0,9,.04,250,mat('#74745f'),false);box(world,x,.035,0,7.7,.05,250,M.road,false);for(let z=-120;z<120;z+=12)box(world,x,.07,z,.18,.025,4,M.cream,false)}
for(const z of [-75,-25,25,75]){box(world,0,.01,z,250,.03,8,M.road,false);for(let x=-120;x<120;x+=12)box(world,x,.07,z,4,.025,.18,M.cream,false)}
for(let x=-120;x<120;x+=24)for(let z=-120;z<120;z+=24){if(Math.abs(x%50)<10||Math.abs(z%50)<10)continue;box(world,x+10,.02,z+10,18,.08,18,mat('#9a916f'),false)}

function building(x,z,w,d,h,color=M.brick,roof=true){const g=new THREE.Group();world.add(g);box(g,x,h/2,z,w,h,d,color);if(roof){box(g,x,h+.12,z,w*.9,.24,d*.9,M.cream,false);cylinder(g,x,h+.5,z,1.1,.5,M.dark)}for(let yy=3;yy<h-1;yy+=3.2){for(let xx=x-w*.35;xx<x+w*.35;xx+=3){box(g,xx,yy,z+d/2+.02,1.35,1.45,.08,M.glass,false)}}return g}

// Dense old-city buildings
for(const [x,z,w,d,h,c] of [[-50,-10,16,14,11,M.brick],[-50,12,15,16,8,M.brick2],[-10,-48,14,16,14,M.cream],[12,-48,15,15,9,M.brick],[-49,-48,15,15,12,M.cream],[48,-12,14,13,13,M.brick2],[50,48,18,15,10,M.cream],[10,48,14,17,12,M.brick],[ -10,48,16,14,8,M.brick2],[48,12,16,13,9,M.cream]])building(x,z,w,d,h,c);

// Bazaar awnings and stalls
for(let i=-70;i<=70;i+=12){const z=-i*.05-2;box(world,i,1.0,z,9,.12,5,mat(i%24===0?'#c95f49':'#d69b4a'),false);box(world,i,.55,z,7,.8,.12,M.wood,false);for(const s of [-3,3])box(world,i+s,.5,z, .12,2, .12,M.dark,false)}

// Temple
const temple=new THREE.Group();world.add(temple);box(temple,0,2.5,-82,16,.12,16,M.cream);for(let i=0;i<5;i++){cylinder(temple,-6+i*3,1.2,-82,.45,2.4,M.cream)}box(temple,0,5,-82,8,.12,8,M.gold);const spire=cylinder(temple,0,7.2,-82,3.2,5,M.gold);for(let i=0;i<5;i++)sphere(temple,0,8+i*.65,-82,2-i*.28,i%2?M.gold:M.cream);temple.position.set(0,0,0);

// Park and zoo
for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=3+(i%4)*2.2;cylinder(world,-58+Math.sin(a)*r,.9,48+Math.cos(a)*r,.55,1.8,M.wood);sphere(world,-58+Math.sin(a)*r,2.3,48+Math.cos(a)*r,1.4,M.leaf)}
for(const [x,z] of [[-92,-62],[-72,-62],[-92,-82],[-72,-82]]){box(world,x,.04,z,16,.12,16,mat('#76865a'),false);box(world,x,2,z,16,4,.25,M.dark,false)}
function animal(x,z,color){const g=new THREE.Group();world.add(g);box(g,0,.55,0,2,.9,1.1,color);sphere(g,.85,.85,0,.48,color);g.position.set(x,.05,z);return g}
animal(-92,-62,mat('#c77c43'));animal(-72,-62,mat('#788c78'));animal(-92,-82,mat('#637c50'));animal(-72,-82,mat('#c2a15f'));

// Airport and railway on the eastern/northern edges
box(world,92,.03,75,42,.08,18,M.road,false);box(world,92,2.2,69,24,4.4,7,M.glass);box(world,92,4.7,69,24,.28,7,M.cream);box(world,92,.04,96,55,.12,12,M.road,false);for(let x=72;x<112;x+=8)box(world,x,.12,96,4,.04,.18,M.white,false);
box(world,-92,.4,-105,55,.7,6,M.dark,false);box(world,-92,.5,-101,55,.7,6,M.dark,false);for(let i=0;i<3;i++){box(world,-105+i*13,1.5,-103,10,3,4,M.blue);for(let j=0;j<4;j++)box(world,-108+i*13+j*2.5,1.9,-101.03,1.5,1,.06,M.glass,false)}

// Home
building(38,-34,18,14,7,M.cream,false);box(world,38,.14,-34,18,.14,14,mat('#b9a98a'),false);const homeLamp=new THREE.PointLight('#ffc979',1.8,12);homeLamp.position.set(38,3,-34);scene.add(homeLamp);box(world,38,.38,-29,2,.8,1.2,M.wood);

// Player
const player=new THREE.Group();world.add(player);const avatar=new THREE.Group();player.add(avatar);const skin=mat('#9a6545'),shirt=mat('#32818a'),pants=mat('#263a47');
box(avatar,0,1.15,0,.95,1.45,.55,shirt);sphere(avatar,0,2.15,0,.38,skin);const cap=sphere(avatar,0,2.42,0,.42,mat('#d59b4a'));cap.scale.y=.35;
const legs=[],arms=[];for(const s of [-1,1]){legs.push(box(avatar,s*.23,.35,0,.28,1.1,.32,pants));arms.push(box(avatar,s*.65,1.12,0,.22,1.25,.22,skin))}player.position.set(0,0,5);

// NPCs
const npcDefs=[[-20,-5,M.gold],[18,-18,M.red],[34,12,M.green],[-42,28,M.blue],[58,-42,M.cream],[-18,58,M.red],[78,58,M.gold]];
const npcs=npcDefs.map(([x,z,shirtC])=>{const g=new THREE.Group();world.add(g);box(g,0,1.05,0,.75,1.35,.45,shirtC);sphere(g,0,2,0,.32,skin);g.position.set(x,0,z);return{g,x,z,origin:new THREE.Vector3(x,0,z),radius:2.5,phase:Math.random()*8,speed:.25}});

// Vehicles
const vehicles=[];
function makeCar(x,z,color){const g=new THREE.Group();world.add(g);box(g,0,.65,0,3.2,1,1.7,color);box(g,0,1.35,0,1.8,.75,1.5,M.glass);for(const sx of [-1,1])for(const sz of [-1,1]){const w=cylinder(g,sx*1.15,.25,sz*.72,.38,.22,M.dark);w.rotation.z=Math.PI/2}g.position.set(x,0,z);g.userData={speed:0,type:'city taxi'};vehicles.push(g);return g}
const taxi=makeCar(-22,.01,mat('#c9a33d'));taxi.rotation.y=Math.PI/2;makeCar(66,25,mat('#9e4c43'));makeCar(-66,-76,mat('#4d7b86'));makeCar(28,-22,mat('#c4c3b1'));

let started=false, firstPerson=false, driving=null, quality='high', zoom=9, lookYaw=0, lookPitch=.35, walkTime=0, clockHours=9.7, money=2450, progress=0, lastInteract=null;
const keys={}, joy={x:0,y:0};
const targets=[
 {pos:new THREE.Vector3(-12,-2,0),label:'CHAI & CHAAT · Press E',type:'shop'},
 {pos:new THREE.Vector3(38,0,-34),label:'MY HOME · Press E',type:'home'},
 {pos:new THREE.Vector3(-58,0,48),label:'CITY PARK · Press E',type:'park'},
 {pos:new THREE.Vector3(92,0,69),label:'CITY AIRPORT · Press E',type:'airport'},
 {pos:new THREE.Vector3(-92,0,-62),label:'CITY ZOO · Press E',type:'zoo'},
 {pos:new THREE.Vector3(-92,0,-103),label:'RAILWAY STATION · Press E',type:'rail'},
 {pos:new THREE.Vector3(0,0,-82),label:'TEMPLE · Press E',type:'temple'},
 {pos:new THREE.Vector3(-22,0,0),label:'ENTER TAXI · Press E',type:'taxi'}
];

function setHint(text,visible){hint.classList.toggle('shown',visible);hintText.textContent=text}
function closestTarget(){let best=null;for(const t of targets){const p=t.type==='taxi'?taxi.position:t.pos;const d=player.position.distanceTo(p);if(!best||d<best.distance)best={...t,distance:d}}return best}

function openPanel(title,html){panelContent.innerHTML=`<span class="eyebrow">MONSOON CITY</span><h2>${title}</h2>${html}`;panel.classList.remove('hidden')}
function closePanel(){panel.classList.add('hidden')}
function interact(){if(!lastInteract)return;const t=lastInteract.type;if(t==='taxi'){driving=driving?null:taxi;document.querySelector('#player-state').textContent=driving?'DRIVING · CITY TAXI':'ON FOOT · EXPLORING';return}progress=Math.min(3,progress+1);document.querySelector('#quest-count').textContent=`${progress} / 3 EXPERIENCES`;document.querySelector('#quest-progress').style.width=`${progress/3*100}%`;if(t==='shop')openPanel('Chai & Chaat','<p>Fresh cutting chai, spicy samosas and rain-warm conversation.</p><button class="primary-btn buy" data-cost="80">ORDER SPECIAL · ₹80</button>');else if(t==='home')openPanel('My Home','<p>Shabby shoes at the door, family portraits and the old ceiling fan.</p><button class="primary-btn home-action" data-action="nap">TAKE A SHORT REST</button><button class="secondary-btn home-action" data-action="charge">CHARGE PHONE</button>');else if(t==='zoo')openPanel('City Zoo','<p>Quiet habitats, shady paths and a first close look at India’s wildlife.</p>');else if(t==='airport')openPanel('City Airport','<p>Domestic departures are boarding. The apron is ready for the next route.</p>');else if(t==='rail')openPanel('Railway Station','<p>Platform 4 · Mumbai express 08:20<br>Platform 6 · Local 08:26</p>');else if(t==='temple')openPanel('Old Temple','<p>A brass bell, marigold garlands and a cool stone courtyard.</p>');else openPanel('Gulmohar Park','<p>Jogging paths, neem shade and a lively evening adda.</p>')}

document.querySelector('#start-game').addEventListener('click',()=>{started=true;document.querySelector('#start-card').classList.add('hidden');showToast('Welcome to Chowk, Aarav')});
document.querySelector('#close-panel').addEventListener('click',closePanel);document.querySelector('#settings-toggle').addEventListener('click',()=>document.querySelector('#settings').classList.remove('hidden'));document.querySelector('#close-settings').addEventListener('click',()=>document.querySelector('#settings').classList.add('hidden'));document.querySelector('#resume').addEventListener('click',()=>document.querySelector('#settings').classList.add('hidden'));document.querySelector('#quality').addEventListener('change',e=>{quality=e.target.value});
document.querySelector('#outfit').addEventListener('change',e=>{const c=e.target.value==='cream'?'#eee4cc':e.target.value==='saffron'?'#d9a43f':'#32818a';shirt.color.set(c)});
panelContent.addEventListener('click',e=>{const buy=e.target.closest('.buy');if(buy){const cost=Number(buy.dataset.cost);if(money>=cost){money-=cost;document.querySelector('#money').textContent=money.toLocaleString('en-IN');closePanel();showToast('Cutting chai enjoyed · -₹80')}else showToast('Not enough money')}const rest=e.target.closest('[data-action="nap"]');if(rest){clockHours=(clockHours+2)%24;closePanel();showToast('You rested for two hours')}const charge=e.target.closest('[data-action="charge"]');if(charge){closePanel();showToast('Phone fully charged')}});

window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='KeyC')toggleCamera();if(e.code==='Escape'){closePanel();document.querySelector('#settings').classList.add('hidden')}});window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function toggleCamera(){firstPerson=!firstPerson;document.querySelector('#camera-mode').textContent=firstPerson?'FIRST PERSON':'ORBIT'}
document.querySelector('#camera-mode').addEventListener?.('click',toggleCamera);
canvas.addEventListener('mousedown',()=>canvas.isDragging=true);window.addEventListener('mouseup',()=>canvas.isDragging=false);canvas.addEventListener('mousemove',e=>{if(canvas.isDragging){lookYaw-=e.movementX*.004;lookPitch=THREE.MathUtils.clamp(lookPitch+e.movementY*.003,-.2,.9)}});canvas.addEventListener('wheel',e=>{zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.008,4.5,16);e.preventFocus=true},{passive:true});

const mobileJoy=document.querySelector('.joystick');let joyPointer=null;function moveJoy(e){const r=mobileJoy.getBoundingClientRect(),t=e.touches?.[0]||e;const dx=t.clientX-(r.left+r.width/2),dy=t.clientY-(r.top+r.height/2);const len=Math.max(1,Math.hypot(dx,dy));const scale=Math.min(22,len);joy.x=dx/len*scale/22;joy.y=dy/len*scale/22;mobileJoy.querySelector('span').style.transform=`translate(${dx/len*scale}px,${dy/len*scale}px)`}mobileJoy.addEventListener('touchstart',e=>{e.preventDefault();moveJoy(e)});mobileJoy.addEventListener('touchmove',e=>{e.preventDefault();moveJoy(e)});mobileJoy.addEventListener('touchend',()=>{joy.x=0;joy.y=0;mobileJoy.querySelector('span').style.transform='translate(0,0)'});document.querySelector('#mobile-interact').addEventListener('touchstart',interact);document.querySelector('#mobile-jump').addEventListener('touchstart',()=>{if(!driving&&player.position.y<.02)player.userData.jump=5});

function showToast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),2600)}

const mapToggle=document.querySelector('#map-toggle');
let fullMapExpanded=false;
mapToggle.addEventListener('click',()=>{
  fullMapExpanded=!fullMapExpanded;
  const wrap=document.querySelector('.minimap-wrap');
  wrap.classList.toggle('expanded',fullMapExpanded);
  showToast(fullMapExpanded?'Map expanded':'Map restored');
});

const minimap=document.querySelector('#minimap'),mctx=minimap.getContext('2d');function drawMap(){mctx.clearRect(0,0,220,160);mctx.fillStyle='#2a3a38';mctx.fillRect(0,0,220,160);mctx.strokeStyle='#8a9a91';mctx.lineWidth=7;for(const x of [35,85,135,185]){mctx.beginPath();mctx.moveTo(x,0);mctx.lineTo(x,160);mctx.stroke()}for(const y of [35,80,125]){mctx.beginPath();mctx.moveTo(0,y);mctx.lineTo(220,y);mctx.stroke()}const actor=driving||player,mx=110+(actor.position.x/260)*220,my=80+(actor.position.z/260)*160;mctx.fillStyle='#e9bd78';mctx.beginPath();mctx.arc(mx,my,5,0,Math.PI*2);mctx.fill();mctx.fillStyle='#b85d48';mctx.fillRect(8,7,8,8)}

function update(dt){clockHours=(clockHours+dt*.012)%24;const day=Math.max(.08,Math.sin((clockHours-6)/24*Math.PI*2));sun.intensity=.18+Math.max(0,day)*3;hemi.intensity=.45+Math.max(0,day)*1.3;renderer.toneMappingExposure=.72+Math.max(0,day)*.38;const sky=new THREE.Color().setHSL(.54,.19,.12+Math.max(0,day)*.48);scene.background.copy(sky);scene.fog.color.copy(sky);
const hh=Math.floor(clockHours).toString().padStart(2,'0'),mm=Math.floor((clockHours%1)*60).toString().padStart(2,'0');document.querySelector('#clock').textContent=`${hh}:${mm}`;document.querySelector('#sun-icon').textContent=day>.22?'☀':'☾';
let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,iz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+joy.y;
if(driving){const speed=(keys.KeyW||keys.ArrowUp)?(keys.ShiftLeft?15:8):(keys.KeyS||keys.ArrowDown?-5:0);driving.userData.speed=THREE.MathUtils.damp(driving.userData.speed,speed,2.5,dt);driving.rotation.y+=ix*dt*1.25*(driving.userData.speed>=0?1:-1);driving.position.x+=Math.sin(driving.rotation.y)*driving.userData.speed*dt;driving.position.z+=Math.cos(driving.rotation.y)*driving.userData.speed*dt;driving.position.x=THREE.MathUtils.clamp(driving.position.x,-120,120);driving.position.z=THREE.MathUtils.clamp(driving.position.z,-120,120)}else if(started&&!panel.classList.contains('hidden')===false){const len=Math.hypot(ix,iz);if(len>.08){ix/=len;iz/=len;const sp=(keys.ShiftLeft?8:4.2);const angle=Math.atan2(ix,iz)+lookYaw;player.position.x+=Math.sin(angle)*sp*dt;player.position.z+=Math.cos(angle)*sp*dt;player.rotation.y=angle;walkTime+=dt*sp;legs.forEach((l,i)=>l.rotation.x=Math.sin(walkTime)*(i?-.55:.55));arms.forEach((a,i)=>a.rotation.x=Math.sin(walkTime)*(i?.35:-.35));player.position.x=THREE.MathUtils.clamp(player.position.x,-124,124);player.position.z=THREE.MathUtils.clamp(player.position.z,-124,124)}else{legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,6,dt));arms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,6,dt))}}
if(player.userData.jump>0){player.position.y+=player.userData.jump*dt;player.userData.jump-=13*dt;if(player.position.y<0){player.position.y=0;player.userData.jump=0}}npcs.forEach(n=>{n.phase+=dt*n.speed;n.g.position.x=n.origin.x+Math.sin(n.phase*.7)*n.radius;n.g.position.z=n.origin.z+Math.cos(n.phase*.7)*n.radius;n.g.rotation.y=n.phase*.7;});
const actor=driving||player,target=new THREE.Vector3(actor.position.x,driving?1.2:1.4+player.position.y,actor.position.z);if(firstPerson){camera.position.set(target.x,target.y+(driving?.5:.4),target.z);camera.rotation.order='YXZ';camera.rotation.set(lookPitch,actor.rotation.y+lookYaw,0)}else{const yaw=actor.rotation.y+lookYaw;const desired=new THREE.Vector3(target.x+Math.sin(yaw)*Math.cos(lookPitch)*zoom,target.y+2.8+Math.sin(lookPitch)*zoom,target.z+Math.cos(yaw)*Math.cos(lookPitch)*zoom);camera.position.lerp(desired,1-Math.exp(-7*dt));camera.lookAt(target)}
const near=closestTarget();if(started&&!driving&&near&&near.distance<(driving?4:3.8)){setHint(near.label,true);lastInteract=near}else{setHint('',false);lastInteract=null}drawMap();}

function animate(){requestAnimationFrame(animate);update(Math.min(clock.getDelta(),.04));renderer.render(scene,camera)}animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?1.7:quality==='medium'?1.25:1))});
