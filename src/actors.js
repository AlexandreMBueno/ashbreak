import * as THREE from 'three';
import {RoundedBoxGeometry} from '../vendor/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from '../vendor/addons/utils/BufferGeometryUtils.js';
import {skinMat,PM,ledMat} from './skins.js';
import {makeWeapon,weaponGeo} from './weapons.js';
import {clamp,damp,smooth} from './state.js';
// Elenco original: brincantes de metal com máscaras de LED
export const OPS={
 boi:{name:'Boi Faísca',led:0xff5a2e,desc:'Chifres de neon, passo pesado.'},
 tucano:{name:'Tucana Volt',led:0xffc53b,desc:'Bico luminoso e olhar afiado.'},
 onca:{name:'Onça Pixel',led:0xff2e7e,desc:'Orelhas atentas, ataque rápido.'},
 sapo:{name:'Sapo Cururu',led:0x7dff4a,desc:'Olhos enormes, salto longo.'},
 coruja:{name:'Coruja Lume',led:0x23c5ff,desc:'Enxerga tudo no escuro.'},
 tatu:{name:'Tatu Bomba',led:0xb44bff,desc:'Placas grossas, nervos de aço.'}};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const gc={};
function bone(key,fn){if(gc[key])return gc[key];const s={},a=(slot,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));(s[slot]??=[]).push(g)};fn(a);const o={};for(const k in s)o[k]=mergeGeometries(s[k]);return gc[key]=o}
const rb=(w,h,d,r=.25)=>new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*r),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,3,10),sp=r=>new THREE.SphereGeometry(r,14,10),cone=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n),tor=(r,t,a=6.283)=>new THREE.TorusGeometry(r,t,6,18,a);
const B={
 hips:a=>{a('cloth',rb(.32,.2,.22),0,0,0);a('dark',rb(.35,.06,.25),0,.08,0);for(const s of[-1,1]){a('skin',rb(.1,.16,.2),s*.18,-.03,0);a('dark',rb(.08,.09,.06),s*.09,.05,.13)}a('led',rb(.07,.035,.01),0,.08,-.128)},
 torso:a=>{a('cloth',rb(.34,.44,.22),0,.2,0);a('skin',rb(.38,.28,.12,.35),0,.3,-.075);a('skin',rb(.36,.32,.1,.35),0,.27,.09);a('dark',rb(.28,.12,.13),0,.08,-.07);a('dark',rb(.22,.28,.1),0,.26,.17);for(const s of[-1,1]){a('skin',sp(.105),s*.235,.4,0);a('led',tor(.07,.009),s*.235,.4,-.075);a('dark',rb(.05,.3,.02),s*.12,.27,-.14);a('led',rb(.012,.2,.012),s*.075,.27,.225)}a('led',rb(.11,.024,.012),0,.35,-.14);a('dark',cap(.07,.06),0,.47,0)},
 head_:a=>{a('skin',sp(.145),0,.12,.015);a('dark',rb(.2,.2,.11,.4),0,.09,-.07);a('led',tor(.148,.007,3.1416),0,.12,.015,0,Math.PI/2,0);for(const s of[-1,1])a('dark',new THREE.CylinderGeometry(.045,.045,.03,12),s*.143,.1,.01,0,0,Math.PI/2)},
 head_boi:a=>{for(const s of[-1,1]){a('skin',new THREE.CylinderGeometry(.028,.045,.12,8),s*.16,.21,0,0,0,-s*1.15);a('led',cone(.028,.2),s*.225,.31,-.01,0,0,-s*.12)}a('led',tor(.035,.007),0,.0,-.14)},
 head_tucano:a=>{a('skin',cone(.075,.3,10),0,.06,-.25,-Math.PI/2-.18);a('led',cone(.03,.1,8),0,.02,-.38,-Math.PI/2-.3);for(let i=0;i<3;i++)a('led',rb(.015,.13,.05),0,.27-i*.012,.0+i*.06,.4+i*.35)},
 head_onca:a=>{for(const s of[-1,1]){a('skin',cone(.06,.12,4),s*.1,.265,.01,0,.78,-s*.25);a('led',cone(.03,.07,4),s*.1,.265,-.022,0,.78,-s*.25);for(let i=0;i<3;i++)a('led',rb(.09,.005,.005),s*.16,.05-i*.022,-.115,0,s*.5,s*(.15-i*.15))}},
 head_sapo:a=>{for(const s of[-1,1]){a('skin',sp(.072),s*.09,.255,-.03);a('led',sp(.045),s*.095,.268,-.068)}a('dark',rb(.24,.03,.05),0,0,-.12)},
 head_coruja:a=>{for(const s of[-1,1]){a('skin',cone(.045,.16,5),s*.1,.28,0,-.2,0,-s*.5);a('led',tor(.057,.008),s*.06,.13,-.142)}a('led',cone(.022,.06,4),0,.065,-.155,-2.4)},
 head_tatu:a=>{for(let i=0;i<4;i++)a(i&1?'led':'skin',new THREE.TorusGeometry(.15-i*.006,i&1?.009:.026,6,18,3.1416),0,.11,-.05+i*.045)},
 uarm:a=>{a('cloth',cap(.056,.2),0,-.14,0);a('skin',rb(.1,.13,.12,.35),0,-.09,0);a('led',rb(.104,.012,.124),0,-.165,0)},
 farm:a=>{a('cloth',cap(.045,.18),0,-.12,0);a('skin',rb(.085,.15,.09,.35),0,-.12,0);a('glove',rb(.075,.1,.08,.35),0,-.27,0)},
 vmarm:a=>{a('cloth',new THREE.CylinderGeometry(.036,.056,.34,12),0,-.1,0);a('skin',rb(.088,.17,.082,.35),0,-.13,0);a('led',rb(.091,.008,.085),0,-.2,0);a('dark',rb(.074,.03,.07,.3),0,-.255,0);a('glove',rb(.07,.085,.045,.4),0,-.31,0);for(let i=0;i<4;i++){a('glove',cap(.0105,.035),-.027+i*.018,-.362,-.012,-.5);a('glove',cap(.0095,.024),-.027+i*.018,-.375,-.04,-1.7);a('skin',rb(.014,.02,.012),-.027+i*.018,-.345,.012)}a('glove',cap(.012,.04),.042,-.315,-.022,-.7,0,.5)},
 thigh:a=>{a('cloth',cap(.082,.28),0,-.21,0);a('skin',rb(.12,.2,.08,.35),0,-.18,-.055);a('dark',rb(.16,.045,.17),0,-.1,0)},
 shin:a=>{a('cloth',cap(.06,.28),0,-.19,0);a('skin',rb(.105,.24,.07,.35),0,-.19,-.045);a('skin',sp(.07),0,-.01,-.03);a('dark',rb(.11,.1,.26,.35),0,-.41,-.04);a('led',rb(.114,.014,.24),0,-.445,-.04)}};
export function mk(key,skin,led){const o=bone(key,B[key]),g=new THREE.Group();for(const s in o){const m=new THREE.Mesh(o[s],s==='skin'?skinMat(skin,.42):s==='led'?ledMat(led):PM[s]);m.castShadow=s!=='led';g.add(m)}return g}
const visorGeo=(()=>{const g=new THREE.CylinderGeometry(.158,.158,.135,16,1,true,Math.PI-1,2);return g})();
const q=new THREE.Quaternion(),dn=V(0,-1,0),t1=V(),t2=V(),t3=V(),t4=V();
export class Character{
 constructor(op,skin,weapon,wskin){this.op=op;const L=OPS[op].led;this.root=new THREE.Group();const R=this.root;
  this.hips=mk('hips',skin,L);R.add(this.hips);this.torso=mk('torso',skin,L);this.torso.position.y=.1;this.hips.add(this.torso);
  this.head=mk('head_',skin,L);this.head.add(mk('head_'+op,skin,L));this.head.position.y=.52;this.torso.add(this.head);
  const c=this.cv=document.createElement('canvas');c.width=64;c.height=28;this.ctx=c.getContext('2d');this.tex=new THREE.CanvasTexture(c);this.tex.magFilter=THREE.NearestFilter;this.tex.colorSpace=THREE.SRGBColorSpace;
  this.visorM=new THREE.MeshBasicMaterial({map:this.tex});this.visorM.color.setScalar(2.2);const v=new THREE.Mesh(visorGeo,this.visorM);v.position.set(0,.115,-.0);this.head.add(v);this.ledCss='#'+L.toString(16).padStart(6,'0');this.face('ok');
  this.legs=[-1,1].map(s=>{const t=mk('thigh',skin,L),n=mk('shin',skin,L);t.position.set(s*.105,-.06,0);n.position.y=-.43;t.add(n);this.hips.add(t);return[t,n]});
  this.arms=[-1,1].map(s=>{const u=mk('uarm',skin,L),f=mk('farm',skin,L);u.position.set(s*.235,.4,0);f.position.y=-.29;u.add(f);this.torso.add(u);return[u,f,s]});
  this.hold=new THREE.Group();this.torso.add(this.hold);this.setWeapon(weapon,wskin);this.ph=Math.random()*6;this.crouch=0;this.spd=0;this.dead=0;this.recoil=0;this.reload=0;this.lean=0;this.blink=2}
 setWeapon(id,skin){this.hold.clear();this.weapon=makeWeapon(id,skin,true);this.weapon.scale.setScalar(1.08);this.hold.add(this.weapon);this.info=weaponGeo(id).info}
 face(k){if(this.fk===k)return;this.fk=k;const c=this.ctx;c.fillStyle='#04060c';c.fillRect(0,0,64,28);c.fillStyle=this.ledCss;const R=(...a)=>c.fillRect(...a);
  for(const x of[13,39]){if(k==='ok'){R(x+2,6,8,14);R(x,8,12,10);c.fillStyle='#fff';R(x+3,9,3,4);c.fillStyle=this.ledCss}else if(k==='blink')R(x,13,12,3);else if(k==='bravo'){for(let i=0;i<12;i++){const h=x<30?i:11-i;R(x+i,6+h*.55,1,14-h*.55)}}else if(k==='x'){for(let i=0;i<12;i++){R(x+i,6+i,2,2);R(x+11-i,6+i,2,2)}}else if(k==='feliz'){for(let i=0;i<12;i++)R(x+i,14-Math.sin(i/11*3.14)*7,2,4)}else if(k==='tonto'){R(x,6,12,2);R(x+10,6,2,12);R(x+2,16,10,2);R(x+2,10,2,8);R(x+2,10,6,2)}}
  if(k==='feliz')R(24,22,16,2);if(k==='bravo')for(let i=0;i<8;i++)R(24+i*2,22+(i&1),2,2);this.tex.needsUpdate=true}
 // s: {speed, fwd, side, crouch(0..1), pitch, air, dt}
 update(dt,s){
  const D=this;if(D.dead>0){D.dead+=dt;const t=D.dead,k=smooth(0,.55,t);D.hips.rotation.x=(D.fall||1)*k*1.5;D.hips.position.y=damp(D.hips.position.y,.17,9,dt);D.hips.rotation.z=k*.25;for(const[u,f,sd]of D.arms){u.rotation.set(-k*1.2,0,sd*k*1.3);f.rotation.set(-k*.5,0,0)}D.legs[0][0].rotation.x=k*.5;D.legs[1][0].rotation.x=-k*.35;D.legs[0][1].rotation.x=-k*.8;D.hold.position.y-=dt*.4*(t<.6);const sc=t>1.7?Math.max(.001,1-(t-1.7)*3.2):1;D.root.scale.setScalar(sc);return}
  D.spd=damp(D.spd,s.speed,12,dt);D.crouch=damp(D.crouch,s.crouch||0,12,dt);const v=D.spd,run=clamp(v/6.5,0,1);D.ph+=dt*(v>.2?4.2+v*1.25:0);const sw=Math.sin(D.ph),amp=clamp(v/5,0,1)*.78,c=D.crouch,f=s.fwd>=-.1?1:-1;
  D.hips.position.y=.93-c*.36+Math.abs(Math.cos(D.ph))*.045*run-(s.air?0:0);D.hips.rotation.set(-run*.12*f,clamp((s.side||0)*-.5,-.6,.6),0);
  D.legs.forEach(([t,n],i)=>{const k=i?-sw:sw,b=c*1.05;let a=k*amp*f+b,kn=-(Math.max(0,-Math.cos(D.ph+(i?Math.PI:0))*f)*1.15*clamp(v/3,0,1)+c*1.75+.05);if(s.air){a=i?.75:.2;kn=i?-1.2:-.5}t.rotation.set(a,0,(i?1:-1)*.05);n.rotation.x=kn});
  D.torso.rotation.set(clamp(s.pitch||0,-1,1)*.75+run*.05-c*.12,-D.hips.rotation.y,0);D.head.rotation.x=clamp(s.pitch||0,-1,1)*.2;D.torso.position.y=.1+Math.sin(D.ph*2)*.008;
  D.recoil=damp(D.recoil,0,14,dt);D.reload=Math.max(0,D.reload-dt);const rl=D.reload>0?Math.sin(Math.min(1,D.reload)*3.14):0;
  const P=D.info.pistol;D.hold.position.set(P?.04:.1,(P?.34:.3)-rl*.08+Math.sin(D.ph*2)*.012*run,(P?-.42:-.27)+D.recoil*.07);D.hold.rotation.set(D.recoil*.07-rl*.35,0,rl*.4);
  // cinemática inversa de dois ossos para segurar a arma
  D.arms.forEach(([u,fo],i)=>{const p=i?D.info.grip:(rl>.25?D.info.mag:D.info.fore);t1.set(p[0],p[1],p[2]).multiplyScalar(1.08).applyEuler(D.hold.rotation).add(D.hold.position);t2.copy(t1).sub(u.position);const A=.29,Bb=.29,d=clamp(t2.length(),.12,.572);t2.normalize();const x=(A*A-Bb*Bb+d*d)/(2*d),h=Math.sqrt(Math.max(0,A*A-x*x));t3.set(i?.75:-.75,-1,.35);t3.addScaledVector(t2,-t3.dot(t2)).normalize();t4.copy(t2).multiplyScalar(x).addScaledVector(t3,h);u.quaternion.setFromUnitVectors(dn,t1.copy(t4).normalize());t1.copy(t2).multiplyScalar(d).sub(t4).normalize().applyQuaternion(q.copy(u.quaternion).invert());fo.quaternion.setFromUnitVectors(dn,t1)});
  D.blink-=dt;if(D.fk==='ok'&&D.blink<0)D.face('blink');else if(D.fk==='blink'&&D.blink<-.12){D.face('ok');D.blink=1.5+Math.random()*3}
 }
 die(from){this.dead=.001;this.fall=from;this.face('x')}
 revive(){this.dead=0;this.root.scale.setScalar(1);this.hips.rotation.set(0,0,0);this.face('ok')}
 muzzle(out){const m=this.info.muzzle;return this.weapon.localToWorld(out.set(m[0],m[1],m[2]))}
}
