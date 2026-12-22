import * as THREE from 'three';
import {G,S,clamp,lerp,damp,rnd,pick,smooth} from './state.js';
import {WEAPONS,makeWeapon,weaponGeo} from './weapons.js';
import {Character,OPS,mk} from './actors.js';
import {SKINS} from './skins.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),GR=18;
export const DIFF=[{n:'Recruta',err:.085,react:.75,dmg:.32,tok:2,see:.75},{n:'Regular',err:.055,react:.48,dmg:.46,tok:2,see:.9},{n:'Veterano',err:.036,react:.3,dmg:.62,tok:3,see:1},{n:'Lenda',err:.022,react:.17,dmg:.85,tok:4,see:1.1}];
const NAMES=['Zunido','Pavio','Lamparina','Trovoada','Fagulha'];
const eye=(a,o=V())=>o.set(a.pos.x,a.pos.y+a.h-.15,a.pos.z);
const falloff=(w,d)=>lerp(w.dmg[0],w.dmg[1],clamp((d-w.rng[0])/(w.rng[1]-w.rng[0]),0,1));
export const enemies=a=>S.mode==='solo'?(a===G.player?G.bots:[G.player]):[G.player,...G.bots].filter(b=>b!==a);
function rayActor(o,d,a){ // devolve {t,head}
 const hy=a.pos.y+a.h-.14,ox=o.x-a.pos.x,oy=o.y-hy,oz=o.z-a.pos.z,b=ox*d.x+oy*d.y+oz*d.z,c=ox*ox+oy*oy+oz*oz-.0324,q=b*b-c;let r=null;if(q>0){const t=-b-Math.sqrt(q);if(t>0)r={t,head:true}}
 const w=.29,lo=[-w,a.pos.y-hy,-w],hi=[w,-.12,w],O=[ox,oy,oz],D=[d.x,d.y,d.z];let t0=0,t1=1e9;for(let i=0;i<3;i++){const iv=1/(D[i]||1e-9);let p=(lo[i]-O[i])*iv,k=(hi[i]-O[i])*iv;if(p>k)[p,k]=[k,p];t0=Math.max(t0,p);t1=Math.min(t1,k)}if(t0<=t1&&(!r||t0<r.t))r={t:t0,head:false};return r}
export function shoot(sh,o,d,wid,mz,mult=1){
 const w=WEAPONS[wid],hit=G.world.ray(o,d,160);let best=hit?hit.t:160,tg=null,head=false;for(const e of enemies(sh)){if(e.dead)continue;const r=rayActor(o,d,e);if(r&&r.t<best){best=r.t;tg=e;head=r.head}}
 const end=o.clone().addScaledVector(d,best);G.fx.tracer(mz,end,sh===G.player?w.led:0xff9a5a);
 if(tg){let dm=falloff(w,best)*(head?w.head:1)*mult;if(tg!==G.player)G.fx.hitBot(end,d,OPS[tg.op].led,head);damage(tg,dm,sh,wid,head,o)}else if(hit){G.fx.impact(end,hit.n,hit.box.mat)}
 if(sh!==G.player&&tg!==G.player&&!G.player.dead){const e=eye(G.player),k=e.clone().sub(o),t=k.dot(d);if(t>3&&t<best&&k.addScaledVector(d,-t).length()<1.3)G.audio.whiz(o.clone().addScaledVector(d,t))}
 return tg}
export function damage(t,dm,by,wid,head,from){
 if(t.dead||t.prot>0||G.over)return;t.hp-=dm;t.lastHurt=G.time;if(by===G.player&&t!==by){G.ui.hitmark(t.hp<=0?'kill':head?'head':'');G.audio.hit(head,t.hp<=0);G.stats.hits++}
 if(t===G.player){G.audio.hurt();G.hurt=Math.min(1,(G.hurt||0)+dm/70);if(from)G.ui.dmgDir(from);G.player.punch(dm)}else t.alert(by);
 if(t.hp<=0)kill(t,by,wid,head)}
function kill(t,by,wid,head){
 t.dead=true;t.deaths++;const self=t===by||!by;if(!self){by.kills++;by.score+=head?150:100;by.streak++}t.streak=0;G.ui.feed(self?t:by,t,wid,head);
 if(t===G.player){t.onDeath(by,wid)}else t.onDeath(by);
 if(by===G.player&&!self){G.heat=1;G.stats.head+=head?1:0;G.ui.pop(head?'NA LATA! +150':'BAIXA +100',head);G.addXP(head?150:100);const s=by.streak;const now=G.time;by.multi=now-(by.lastKill||-9)<4?by.multi+1:1;by.lastKill=now;if(by.multi>1)G.ui.medal(['','','DOBRADINHA','TRINCA','QUADRA','CURTO-CIRCUITO TOTAL'][Math.min(5,by.multi)]);
  [3,5,8].forEach((n,i)=>{if(s===n||s>8&&(s-8)%8===0&&i===2){by.rewards[i]++;G.ui.medal(['PIPA-RADAR PRONTA','CHUVA DE ROJÕES PRONTA','SOBRECARGA PRONTA'][i]);G.audio.jingle('streak')}})}
 G.checkEnd()}
export function pickSpawn(a){const f=enemies(a).filter(e=>!e.dead),ey=V();let best=null,bs=-1e9;for(const s of G.mapDef.spawns){const p=V(...s);let sc=rnd(9),near=1e9;const h=p.clone();h.y+=1.6;for(const e of f){const d=p.distanceTo(e.pos);near=Math.min(near,d);if(d<45&&G.world.los(h,eye(e,ey)))sc-=30}for(const b of G.bots)if(b!==a&&!b.dead&&b.pos.distanceTo(p)<3)sc-=40;sc+=Math.min(near,34)*(a===G.player?1:.8);if(near<12)sc-=50;if(sc>bs){bs=sc;best=s}}const n=G.world.nearNode({x:best[0],y:best[1],z:best[2]});return V(n.x,n.y+.02,n.z)}
/* ================= JOGADOR ================= */
export class Player{
 constructor(vmScene,cam){this.cam=cam;this.isP=true;this.name='Você';this.op=S.op;this.pos=V();this.vel=V();this.h=1.8;this.yaw=0;this.pitch=0;this.keys={};this.mb={};this.step=0;
  this.vm=new THREE.Group();vmScene.add(this.vm);this.gunH=new THREE.Group();this.vm.add(this.gunH);this.setArms();
  const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d');k.translate(64,64);const g=k.createRadialGradient(0,0,0,0,0,62);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,215,140,.95)');g.addColorStop(1,'rgba(255,90,20,0)');k.fillStyle=g;for(let i=0;i<7;i++){k.rotate(6.283/7);k.beginPath();k.moveTo(-9,0);k.lineTo(0,-34-(i%3)*13);k.lineTo(9,0);k.fill()}k.beginPath();k.arc(0,0,22,0,7);k.fill();
  this.mf=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));this.mf.material.color.setScalar(3);this.mf.visible=false;this.vm.add(this.mf);this.vl=new THREE.PointLight(0xffb060,0,3);this.vm.add(this.vl);
  this.reset()}
 reset(){this.kills=this.deaths=this.score=this.streak=0;this.rewards=[0,0,0];this.multi=0;this.dead=false;this.radar=0;this.over=0}
 setArms(){const L=OPS[S.op].led;if(this.ar){this.vm.remove(this.ar,this.al)}this.ar=mk('vmarm',S.opSkin,L);this.al=mk('vmarm',S.opSkin,L);this.al.scale.x=-1;this.vm.add(this.ar,this.al);for(const a of[this.ar,this.al])a.traverse(m=>m.castShadow=false)}
 spawn(){this.op=S.op;this.setArms();const p=pickSpawn(this);this.pos.copy(p);this.vel.set(0,0,0);const b=G.mapDef.bounds,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;this.yaw=Math.atan2(p.x-cx,p.z-cz);this.pitch=0;this.hp=100;this.dead=false;this.h=1.8;this.stance=0;this.prot=2;this.grounded=true;this.ads=0;this.rec=V();this.recT=V();this.slide=0;this.lastHurt=-9;this.sprint=0;this.guns=[S.primary,S.secondary].map(id=>({id,ammo:WEAPONS[id].mag,res:WEAPONS[id].res}));this.cur=-1;this.lethal=2;this.tact=2;this.cool=0;this.rl=0;this.knife=0;this.sway=V();this.swayP=V();this.bob=0;this.kick=0;this.kickR=0;this.shake=0;this.insp=0;this.throwT=0;this.cook=null;this.over=0;this.pump=0;this.vault=0;this.land=0;this.breath=4;this.equip(0,true);G.ui.death(null);G.hurt=0;G.audio.muffle(false)}
 get W(){return WEAPONS[this.guns[this.cur].id]}
 equip(i,quick){if(i===this.cur||this.dead)return;this.cur=i;const id=this.guns[i].id;this.gunH.clear();this.gun=makeWeapon(id,S.weaponSkins[id]||'fosco');this.gun.traverse(m=>m.frustumCulled=false);this.gunH.add(this.gun);this.info=weaponGeo(id).info;this.swap=quick?.35:.42;this.rl=0;this.insp=0;G.audio.click(0,1200,.25)}
 punch(d){this.shake=Math.min(1,this.shake+d/90)}
 onDeath(by,wid){this.respawn=3;this.killer=by;G.ui.death(by&&by!==this?by.name:null,wid);G.audio.muffle(true);G.audio.zap(null);this.deadPos=this.pos.clone();this.mb={}}
 reload(){const g=this.guns[this.cur],w=this.W;if(this.rl>0||g.ammo>=w.mag||g.res<=0||this.knife>0||this.throwT>0)return;this.rl=this.rlMax=w.reload;this.insp=0;G.audio.reload(w.reload,w.shell)}
 key(k,down){if(this.dead||G.over){if(down&&k==='pular'&&this.dead&&this.respawn<2)this.respawn=0;return}if(!down){if((k==='granada'||k==='tatica')&&this.cook===k){this.throwNade(k);this.cook=null}return}
  if(k==='agachar'){if(this.sprinting&&this.grounded&&this.slideCd<=0){this.slide=.62;this.slideCd=1.1;this.stance=1;this.slideDir=V(this.vel.x,0,this.vel.z).normalize();G.audio.swing()}else this.stance=this.stance===1?0:1}
  else if(k==='deitar')this.stance=this.stance===2?0:2;else if(k==='pular')this.jump();else if(k==='recarregar')this.reload();else if(k==='arma1')this.equip(0);else if(k==='arma2')this.equip(1);else if(k==='inspecionar'&&!this.insp&&this.rl<=0)this.insp=2.6;
  else if(k==='faca')this.melee();else if((k==='granada'&&this.lethal>0||k==='tatica'&&this.tact>0)&&!this.cook&&this.throwT<=0){this.cook=k;this.rl=0;this.insp=0;G.audio.click(0,2200,.3)}
  else if(k==='serie1')this.reward(0);else if(k==='serie2')this.reward(1);else if(k==='serie3')this.reward(2)}
 jump(){if(this.stance){if(!G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.8))this.stance=0;if(this.slide<=0)return}if(!this.grounded)return;this.slide=0;const f=V(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),p=this.pos;let v=6.1;
  // escalada automática de obstáculos na frente
  const x=p.x+f.x*.7,z=p.z+f.z*.7,b=G.world.hit(x,p.y+.6,z,.4,.2);if(b){const t=G.world.topIn(x,p.y,z,1.7,.2),dh=t-p.y;if(dh>.8&&dh<=1.7&&!G.world.hit(x,t+.02,z,1.2,.3)){v=Math.sqrt(2*GR*(dh+.22));this.vault=.55;G.audio.swing()}}this.vel.y=v;this.grounded=false;G.audio.step(null,'cobble',.7)}
 melee(){if(this.knife>0)return;this.knife=.55;this.rl=0;this.insp=0;G.audio.swing();const o=eye(this),d=this.dir();let best=null,bd=2.5;for(const e of enemies(this)){if(e.dead)continue;const k=eye(e).sub(o);k.y*=.5;const l=k.length();if(l<bd&&k.normalize().dot(d)>.6&&G.world.los(o,eye(e))){bd=l;best=e}}if(best)setTimeout(()=>{if(!best.dead){G.fx.hitBot(eye(best),d,OPS[best.op].led,true);damage(best,135,this,'faca',false,o)}},110)}
 dir(){return V(0,0,-1).applyEuler(new THREE.Euler(this.pitch+this.rec.x,this.yaw+this.rec.y,0,'YXZ'))}
 throwNade(k){const l=k==='granada';l?this.lethal--:this.tact--;this.throwT=.45;G.audio.swing();const d=this.dir(),o=eye(this).addScaledVector(d,.4);nade(this,l?'rojao':'pulso',o,d.multiplyScalar(17).add(V(0,3.2,0)).addScaledVector(this.vel,.5))}
 reward(i){if(!this.rewards[i])return;this.rewards[i]--;G.audio.jingle('streak');if(i===0){this.radar=22;G.ui.medal('PIPA NO AR')}else if(i===1){G.ui.medal('CHUVA DE ROJÕES!');barrage(this)}else{this.over=12;G.ui.medal('SOBRECARGA!')}}
 fire(){const g=this.guns[this.cur],w=this.W;if(g.ammo<=0){if(!this.dry){G.audio.click(0,2600,.3);this.dry=true}if(g.res>0)this.reload();return}
  if(this.rl>0){if(w.shell)this.rl=0;else return}this.insp=0;if(!(this.over>0))g.ammo--;this.cool=60/w.rpm*(this.over>0?.8:1);this.prot=0;this.shotT=G.time;G.stats.shots++;
  const o=eye(this),e=new THREE.Euler(this.pitch+this.rec.x,this.yaw+this.rec.y,0,'YXZ'),q=new THREE.Quaternion().setFromEuler(e),a=smooth(.3,1,this.ads),mv=Math.hypot(this.vel.x,this.vel.z)/6,sp=lerp(w.spread*(1+mv*.8+(this.grounded?0:1.3)+this.bloom*.9)*(this.stance?.72:1),w.ads*(1+mv*.7),a);
  const mz=V(lerp(.15,0,a),lerp(-.1,-.045,a),-.85).applyQuaternion(q).add(o);let hits=0;for(let i=0;i<(w.pellets||1);i++){const r=Math.sqrt(Math.random())*sp,t=rnd(6.283),d=V(Math.cos(t)*r,Math.sin(t)*r,-1).normalize().applyQuaternion(q);if(shoot(this,o,d,g.id,mz))hits++}
  this.bloom=Math.min(1,this.bloom+.22);const st=this.stance?.75:1;this.recT.x+=w.kick[0]*st*(.8+rnd(.4));this.recT.y+=rnd(-1,1)*w.kick[1]*st;this.kick=Math.min(1.6,this.kick+(w.pellets||w.scope?1.5:.62));this.kickR=rnd(-1,1);this.pump=(w.pellets||w.scope)?.6:0;
  this.mfT=.045;this.mf.rotation.z=rnd(6);this.mf.scale.setScalar(rnd(.7,1.2)*(w.pellets?1.5:g.id==='vespa'||g.id==='sagui'?.75:1.05));G.fx.muzzle(mz,0xffb868);G.audio.shot(w.snd);if(!w.pellets&&!w.scope){const rt=V(1,0,0).applyQuaternion(q);G.fx.shell(o.clone().addScaledVector(rt,.17).add(V(0,-.12,0)).addScaledVector(this.dir(),.35),rt.multiplyScalar(rnd(1.6,2.6)).add(V(0,rnd(1.6,2.6),0)))}
  for(const b of G.bots)if(!b.dead&&b.pos.distanceTo(this.pos)<34)b.hear(this)}
 look(dx,dy){if(this.dead)return;const z=lerp(1,1/this.W.zoom*S.adsSens,this.ads)*.0021*S.sens;this.yaw-=dx*z;this.pitch=clamp(this.pitch-dy*z*(S.invert?-1:1),-1.5,1.5);this.sway.x+=dx;this.sway.y+=dy}
 update(dt){
  this.radar=Math.max(0,this.radar-dt);if(this.dead){this.respawn-=dt;const k=this.killer,t=this.deadPos.clone().add(V(0,2.4,0)),l=k&&k!==this?eye(k):this.pos.clone();const back=t.clone().sub(l).setY(0).normalize();t.addScaledVector(back,1.2);const o=this.deadPos.clone().add(V(0,1,0)),dd=t.clone().sub(o),L=dd.length(),r=G.world.ray(o,dd.normalize(),L);if(r)t.copy(o).addScaledVector(dd,Math.max(0,r.t-.2));this.cam.position.lerp(t,1-Math.exp(-5*dt));const m=new THREE.Matrix4().lookAt(this.cam.position,l,UP);this.cam.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(m),1-Math.exp(-7*dt));this.cam.fov=damp(this.cam.fov,55,4,dt);this.cam.updateProjectionMatrix();this.vm.visible=false;G.ui.resp(this.respawn);if(this.respawn<=0)this.spawn();return}
  const w=this.W,K=this.keys;this.prot=Math.max(0,this.prot-dt);this.over=Math.max(0,this.over-dt);this.cool-=dt;this.swap=Math.max(0,this.swap-dt);this.knife=Math.max(0,this.knife-dt);this.throwT=Math.max(0,this.throwT-dt);this.slideCd=(this.slideCd||0)-dt;this.bloom=damp(this.bloom||0,0,7,dt);
  // movimento
  let f=(K.frente?1:0)-(K.tras?1:0),s=(K.direita?1:0)-(K.esquerda?1:0);const l=Math.hypot(f,s)||1;f/=l;s/=l;const wantAds=this.mb[2]&&this.rl<=0&&this.knife<=0&&this.swap<=.1&&!this.cook&&this.throwT<=0||this.mb[2]&&w.shell&&this.knife<=0;
  this.sprinting=K.correr&&f>.5&&!wantAds&&!this.mb[0]&&this.stance===0&&this.knife<=0&&this.slide<=0;this.sprint=damp(this.sprint,this.sprinting&&this.grounded?1:0,10,dt);
  const th=[1.8,1.25,.72][this.stance];if(th<this.h||!G.world.hit(this.pos.x,this.pos.y,this.pos.z,Math.min(1.8,this.h+.12)))this.h=damp(this.h,th,this.stance===2?8:13,dt);
  let sp=(this.stance===2?1.3:this.stance===1?2.6:this.sprinting?6.9:4.7)*w.move*lerp(1,.62,this.ads)*(this.over>0?1.15:1);const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);let tx=(-sy*f+cy*s)*sp,tz=(-cy*f-sy*s)*sp;
  if(this.slide>0){this.slide-=dt;const k=lerp(3.2,9.4,this.slide/.62);tx=this.slideDir.x*k;tz=this.slideDir.z*k;if(this.slide<=0&&!K.agachar)this.stance=1}
  const ac=this.grounded?12:2.4;this.vel.x=damp(this.vel.x,tx,ac,dt);this.vel.z=damp(this.vel.z,tz,ac,dt);if(this.vault>0){this.vault-=dt;if(this.pos.y>0){this.vel.x=damp(this.vel.x,-sy*3.2,6,dt);this.vel.z=damp(this.vel.z,-cy*3.2,6,dt)}}
  this.vel.y-=GR*dt;const vy=this.vel.y,was=this.grounded,ox=this.pos.x,oz=this.pos.z;G.world.move(this,this.vel.x*dt,this.vel.y*dt,this.vel.z*dt);if(!was&&this.grounded&&vy<-4){this.land=Math.min(1,-vy/14);G.audio.step(null,this.ground(),1.5);if(vy<-13)damage(this,(-vy-13)*9,null,'queda')}
  if(this.pos.y<(G.mapDef.killY??-6)){this.hp=0;kill(this,null,'queda');return}
  const mv=Math.hypot(this.pos.x-ox,this.pos.z-oz)/Math.max(dt,.001);if(this.grounded&&this.slide<=0){this.bob+=mv*dt*1.25;const ph=Math.floor(this.bob/Math.PI*1.0);if(ph!==this.lp){this.lp=ph;if(mv>1.5&&this.stance<2)G.audio.step(null,this.ground(),this.sprinting?1.3:this.stance?.4:.8)}}
  // regeneração
  if(this.hp<100&&G.time-this.lastHurt>(this.over>0?1:4.2))this.hp=Math.min(100,this.hp+dt*42);G.hurt=damp(G.hurt||0,(1-this.hp/100)*.75,3,dt);if(this.hp<35&&G.time-(this.hb||0)>.8){this.hb=G.time;G.audio.tn(G.audio.uiB,G.audio.ctx?.currentTime||0,.13,'sine',62,40,.7)}
  // mira
  this.ads=clamp(this.ads+(wantAds?dt/w.adsT:-dt/(w.adsT*.75)),0,1);const A=smooth(0,1,this.ads);if(w.scope&&this.ads>.9&&K.correr&&this.breath>0)this.breath-=dt;else this.breath=Math.min(4,this.breath+dt*.7);
  // tiro
  if(!this.mb[0]){this.dry=false;this.semi=false}if(this.mb[0]&&this.cool<=0&&this.swap<=0&&this.knife<=0&&!this.cook&&this.throwT<=0&&(w.auto||!this.semi)){this.semi=true;this.fire()}
  if(this.rl>0){this.rl-=dt;if(this.rl<=0){const g=this.guns[this.cur];if(w.shell){g.ammo++;g.res--;if(g.ammo<w.mag&&g.res>0&&!this.mb[0]){this.rl=this.rlMax=w.reload;G.audio.reload(w.reload,true)}}else{const n=Math.min(w.mag-g.ammo,g.res);g.ammo+=n;g.res-=n}}}
  else if(this.guns[this.cur].ammo===0&&this.cool<=-.15&&this.swap<=0)this.reload();
  // recuo com retorno parcial
  this.rec.x=damp(this.rec.x,this.recT.x,28,dt);this.rec.y=damp(this.rec.y,this.recT.y,28,dt);const back=this.cool>-.08?1.4:8;const px=this.recT.x;this.recT.x=damp(this.recT.x,0,back,dt);this.recT.y=damp(this.recT.y,0,back,dt);if(this.cool>-.05){this.pitch=clamp(this.pitch+(px-this.recT.x)*.5,-1.5,1.5)}
  // câmera
  this.step=damp(this.step,0,14,dt);this.land=damp(this.land,0,9,dt);this.shake=damp(this.shake,0,6,dt);const c=this.cam,B=mv/6*(1-A*.85)*(this.grounded?1:0),sh=this.shake*S.shake;eye(this,c.position);c.position.y+=-this.step-this.land*.16+Math.abs(Math.sin(this.bob))*.035*B;
  const br=w.scope&&A>.9?(K.correr&&this.breath>0?.0004:.0032):0;c.rotation.set(this.pitch+this.rec.x+Math.sin(G.time*1.3)*br+rnd(-1,1)*sh*.02,this.yaw+this.rec.y+Math.cos(G.time*.9)*br*1.3+rnd(-1,1)*sh*.02,-s*.012*(1-A)+Math.sin(this.bob)*.004*B+rnd(-1,1)*sh*.03-(this.slide>0?.06:0),'YXZ');
  const hf=S.fov*Math.PI/180/1,vf=2*Math.atan(Math.tan(hf/2)*9/16),zf=2*Math.atan(Math.tan(vf/2)/lerp(1,w.zoom,A));c.fov=damp(c.fov,(zf*180/Math.PI)*(1+this.sprint*.05+(this.slide>0?.06:0)),24,dt);c.updateProjectionMatrix();
  this.viewmodel(dt,w,A,B);G.ui.scope(w.scope&&A>.93)}
 ground(){const p=this.pos;let m='cobble',t=-99;for(const b of G.world.boxes)if(p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&b.y1<=p.y+.1&&b.y1>t){t=b.y1;m=b.mat}return m}
 viewmodel(dt,w,A,B){
  const g=this.gunH,I=this.info,sw=this.sway;this.swayP.x=damp(this.swayP.x,clamp(sw.x*.0011,-.05,.05),10,dt);this.swayP.y=damp(this.swayP.y,clamp(sw.y*.0011,-.05,.05),10,dt);sw.set(0,0,0);this.kick=damp(this.kick,0,15,dt);
  const H=1-A,sp=this.sprint*H,P=I.pistol,bx=Math.sin(this.bob)*.013*B,by=-Math.abs(Math.cos(this.bob))*.013*B,idle=Math.sin(G.time*1.7)*.0025*H;
  let x=lerp(P?.13:.16,0,A)+bx+this.swayP.x*H,y=lerp(P?-.13:-.17,-I.sight,A)+by+idle-this.swayP.y*H-this.land*.05,z=lerp(P?-.46:-.44,P?-.42:-.3,A)+this.kick*lerp(.05,.028,A),rx=this.kick*lerp(.06,.012,A)-this.swayP.y*1.6*H,ry=this.swayP.x*-1.8*H+.02*H,rz=this.swayP.x*-1.5*H+this.kickR*this.kick*.02;
  x-=sp*.05;y-=sp*.05;ry+=sp*.62;rx-=sp*.22;rz+=sp*.18+Math.sin(this.bob)*sp*.07;y+=Math.cos(this.bob*2)*sp*.012;if(this.slide>0){rz+=.25;y-=.02}
  const sk=smooth(0,.35,this.swap);y-=sk*.32;rx-=sk*.7;
  let lh=I.fore,mg=0,bolt=0,hideL=0;
  if(this.rl>0){const t=1-this.rl/this.rlMax,k=Math.sin(Math.PI*clamp(t*1.02,0,1)),e=smooth(0,.14,t)*(1-smooth(.86,1,t));if(w.shell){rx+=.22;rz-=.3;y-=.015;x-=.02;const d=Math.sin(Math.PI*t);lh=[I.mag[0],I.mag[1]-.16*(1-d),I.mag[2]+.05*(1-d)]}else{rx+=e*.3;rz-=e*.42;y+=e*.015;x-=e*.03;const out=smooth(.13,.3,t)*(1-smooth(.42,.58,t));mg=out*.34;lh=t>.72&&t<.93?[P?0:.05,.05,P?.03:.02+smooth(.8,.88,t)*.05]:[I.mag[0],I.mag[1]-mg,I.mag[2]+out*.06];bolt=smooth(.76,.85,t)*(1-smooth(.87,.9,t));if(t>.93||t<.06)lh=I.fore}}
  if(this.pump>0){this.pump-=dt;const t=1-this.pump/.6;bolt=Math.sin(Math.PI*clamp((t-.35)/.6,0,1));rz-=bolt*.09*H;rx+=bolt*.05*H}else if(!w.pellets&&!w.scope)bolt=Math.max(bolt,clamp(this.kick,0,1));
  if(this.insp>0){this.insp-=dt;const t=2.6-this.insp,e=smooth(0,.35,t)*(1-smooth(2.2,2.6,t));ry+=e*(.95*Math.sin(t*1.35));rz+=e*-.6*Math.cos(t*1.35);rx+=e*.25;x-=e*.09;y+=e*.05;hideL=e}
  if(this.knife>0){const t=1-this.knife/.55,k=Math.sin(Math.PI*clamp(t*1.4,0,1));ry+=k*1;x-=k*.16;z-=k*.16;rx+=k*.12;rz+=k*.7}
  const th=this.cook?1:this.throwT>0?this.throwT/.45:0;if(th){y-=.09*th;rx-=.3*th;hideL=1}
  g.position.set(x,y,z);g.rotation.set(rx,ry,rz);const U=this.gun.userData;if(U.mag){U.mag.position.set(0,-mg,mg*.2);U.mag.visible=mg<.3&&!(w.shell&&this.rl<=0)}if(U.bolt)U.bolt.position.z=bolt*(I.pump?.085:P?.04:.05);
  g.updateMatrix();const T=V(),dn=V(0,-1,0),place=(m,p,el)=>{T.set(p[0],p[1],p[2]).applyMatrix4(g.matrix);const d=T.clone().sub(el).normalize();m.quaternion.setFromUnitVectors(dn,d);m.position.copy(T).addScaledVector(d,-.335)};
  place(this.ar,[I.grip[0]+.004,I.grip[1]+.01,I.grip[2]+.02],V(.3+x*.3,-.42,.28));const thr=this.throwT>0?Math.sin(this.throwT/.45*3.14):0;if(hideL>.5){const p=this.cook?V(-.16,-.1,-.32):V(-.2,-.32+thr*.3,-.25-thr*.35);const d=p.clone().sub(V(-.32,-.5,.15)).normalize();this.al.quaternion.setFromUnitVectors(dn,d);this.al.position.copy(p).addScaledVector(d,-.3)}else place(this.al,[lh[0]-.005,lh[1]-.012,lh[2]],V(-.27,-.4,.12));
  this.mfT=(this.mfT||0)-dt;const on=this.mfT>0;this.mf.visible=on;this.vl.intensity=on?1.6:0;if(on){this.mf.position.set(...I.muzzle).applyMatrix4(g.matrix);this.vl.position.copy(this.mf.position)}
  this.vm.visible=!(w.scope&&A>.93)}
}
/* ================= GRANADAS E ROJÕES ================= */
const nG=new THREE.SphereGeometry(.07,10,8),nM={rojao:new THREE.MeshBasicMaterial({color:new THREE.Color(3,.7,.2)}),pulso:new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.6,3)})};
export function nade(by,type,p,v){const m=new THREE.Mesh(nG,nM[type]);G.scene.add(m);G.nades.push({by,type,pos:p.clone(),vel:v,t:type==='rojao'?2.1:1.25,m,b:0})}
export function explode(p,by,type,r=6.2,dm=150){
 const o=p.clone().add(V(0,.35,0));if(type==='pulso'){G.fx.explode(p,0x23c5ff,7);G.audio.zap(p);G.audio.boom(p,.35)}else{G.fx.explode(p,pick([0xff7a2e,0xff3b7e,0xffc53b]),r);G.audio.boom(p)}
 const pd=G.player.pos.distanceTo(p);G.player.punch(clamp(70-pd*4,0,70));for(const e of new Set([...enemies(by),...(by===G.player?[by]:[])])){if(e.dead)continue;const c=e.pos.clone().add(V(0,e.h*.55,0)),d=c.distanceTo(o);if(d>(type==='pulso'?8:r)||!G.world.los(o,c)&&!G.world.los(o,eye(e)))continue;if(type==='pulso'){if(e===G.player)G.flash=1;else e.stun=3.2;if(by===G.player&&e!==by)G.ui.hitmark('')}else damage(e,dm*(1-d/r*.75)*(e===G.player&&by!==G.player?DIFF[S.diff].dmg+.2:1)*(e===by?.7:1),by,'rojao',false,p)}}
function barrage(by){for(let i=0;i<14;i++)G.later(.6+i*.28,()=>{const E=enemies(by).filter(e=>!e.dead),b=G.mapDef.bounds,t=E.length&&Math.random()<.8?pick(E).pos:V(rnd(b.x0,b.x1),0,rnd(b.z0,b.z1)),x=t.x+rnd(-3,3),z=t.z+rnd(-3,3),o=V(x,30,z),h=G.world.ray(o,V(0,-1,0),60);if(!h)return;const y=30-h.t;G.audio.whistle(V(x,y+6,z));G.rockets.push({x,z,y:36,gy:y,by})})}
export function updateNades(dt){
 for(const n of[...G.nades]){n.t-=dt;n.vel.y-=16*dt;const sp=n.vel.length();if(sp>.05){const d=n.vel.clone().divideScalar(sp),h=G.world.ray(n.pos,d,sp*dt+.08);if(h){n.vel.addScaledVector(h.n,-1.45*n.vel.dot(h.n)).multiplyScalar(.62);if(n.b++<4)G.audio.click(0,1700,.35,n.pos)}else n.pos.addScaledVector(n.vel,dt)}n.m.position.copy(n.pos);if(Math.random()<.7)G.fx.sparks(n.pos,null,n.type==='rojao'?0xff8a3a:0x3ac5ff,1,1.2,.03);if(n.t<=0||n.pos.y<-5){G.scene.remove(n.m);G.nades.splice(G.nades.indexOf(n),1);if(n.pos.y>-4)explode(n.pos,n.by,n.type)}}
 for(const r of[...G.rockets]){r.y-=34*dt;const p=V(r.x,Math.max(r.y,r.gy),r.z);G.fx.sparks(p,null,pick([0xff2e7e,0x23e5ff,0xffc53b]),4,2,.07);if(r.y<=r.gy+.1){G.rockets.splice(G.rockets.indexOf(r),1);explode(V(r.x,r.gy+.1,r.z),r.by,'rojao',5.2,170)}}}
/* ================= BOTS ================= */
export class Bot{
 constructor(i){const ops=Object.keys(OPS).filter(o=>o!==S.op),sk=Object.keys(SKINS).filter(s=>s!=='fosco');this.name=NAMES[i];this.op=ops[i%ops.length];this.w=['brasa','vespa','trovao','jequi','brasa'][i];this.skin=sk[(i*2+1)%sk.length];this.pos=V(0,-50,0);this.vel=V();this.h=1.8;this.kills=this.deaths=this.score=this.streak=0;this.ch=new Character(this.op,this.skin,this.w,sk[(i*3+2)%sk.length]);G.scene.add(this.ch.root);this.dead=true;this.respawn=.3+i*.35;this.yaw=0;this.pitch=0;this.think=i*.03;this.i=i;this.path=null;this.fear=0}
 spawn(){this.pos.copy(pickSpawn(this));this.vel.set(0,0,0);this.hp=100;this.dead=false;this.prot=.6;this.h=1.8;this.crouch=0;this.ch.revive();this.path=null;this.tgt=null;this.track=0;this.last=null;this.ammo=WEAPONS[this.w].mag;this.rl=0;this.cool=.5;this.burst=0;this.pause=0;this.stun=0;this.stuck=0;this.grounded=true;this.step=0;this.nadeCd=rnd(6,20);this.yaw=rnd(6.28);G.fx.sparks(this.pos.clone().add(V(0,1,0)),null,OPS[this.op].led,24,4,.05);G.fx.ring(this.pos,OPS[this.op].led,1.6)}
 onDeath(by){this.respawn=2.6+rnd(1);const f=by&&by!==this?by.pos.clone().sub(this.pos):V(0,0,1),a=Math.atan2(-f.x,-f.z)-this.yaw;this.ch.die(Math.cos(a)>0?1:-1);G.fx.burst(this.pos.clone().add(V(0,1.1,0)));G.audio.zap(this.pos);this.free()}
 free(){if(this.token){G.tokens--;this.token=false}}
 alert(by){if(by&&by!==this&&by.pos){this.last=by.pos.clone();this.lastT=G.time;this.alertT=G.time;if(!this.tgt){this.path=null;this.lookAt=by.pos.clone()}}}
 hear(a){if(Math.random()<.35&&!this.tgt){this.last=a.pos.clone().add(V(rnd(-4,4),0,rnd(-4,4)));this.lastT=G.time}}
 goal(){const N=G.world,D=DIFF[S.diff];if(this.last&&G.time-this.lastT<9){const p=this.last;this.last=null;return p}const e=pick(enemies(this).filter(x=>!x.dead));if(e&&Math.random()<.55*D.see){const c=N.good.filter(n=>{const d=Math.hypot(n.x-e.pos.x,n.z-e.pos.z);return d>4&&d<16});if(c.length)return pick(c)}return pick(N.good)}
 see(){const D=DIFF[S.diff],o=eye(this);let best=null,bd=75*D.see;for(const e of enemies(this)){if(e.dead||e.prot>.3)continue;const d=e.pos.distanceTo(this.pos);if(d>bd)continue;const a=Math.atan2(-(e.pos.x-this.pos.x),-(e.pos.z-this.pos.z)),da=Math.abs(Math.atan2(Math.sin(a-this.yaw),Math.cos(a-this.yaw)));if(da>1.05&&d>3.5&&!(G.time-(this.alertT||-9)<1.5)&&e!==this.tgt)continue;const c=e.pos.clone();c.y+=e.h*.6;if(G.world.los(o,eye(e))||G.world.los(o,c)){best=e;bd=d}}return best}
 update(dt){
  const c=this.ch,D=DIFF[S.diff],W=WEAPONS[this.w];if(this.dead){if(c.dead)c.update(dt,{});this.respawn-=dt;if(this.respawn<=0&&!G.over)this.spawn();return}
  this.prot=Math.max(0,this.prot-dt);this.think-=dt;this.cool-=dt;this.nadeCd-=dt;if(this.stun>0){this.stun-=dt;c.face('tonto')}
  if(G.time-(this.lastHurt||-9)>6&&this.hp<100)this.hp=Math.min(100,this.hp+dt*25);
  if(this.think<=0){this.think=.12+rnd(.06);const t=this.stun>0?null:this.see();if(t){if(t!==this.tgt){this.tgt=t;this.track=0;this.react=D.react*rnd(.75,1.35)}this.last=t.pos.clone();this.lastT=G.time;this.lost=0}else if(this.tgt){this.lost=(this.lost||0)+.15;if(this.lost>.5){this.tgt=null;this.path=null;this.free()}}
   if(this.tgt&&!this.token&&G.tokens<D.tok){this.token=true;G.tokens++}}
  if(this.rl>0){this.rl-=dt;if(this.rl<=0)this.ammo=W.mag}
  const T=this.tgt;let sp=0,mx=0,mz=0;const dT=T?T.pos.distanceTo(this.pos):99;
  // caminho
  if(this.stun<=0){if(!this.path||this.pi>=this.path.length){let g;if(T){const ideal=this.w==='trovao'?5:this.w==='vespa'?10:18;const near=G.world.good.filter(n=>{const d=Math.hypot(n.x-this.pos.x,n.z-this.pos.z);if(d<1.5||d>6||Math.abs(n.y-this.pos.y)>1.3)return false;return true});let bs=-1e9;for(let i=0;i<7&&near.length;i++){const n=pick(near),d=Math.hypot(n.x-T.pos.x,n.z-T.pos.z),s=-Math.abs(d-ideal)+rnd(7);if(s>bs){bs=s;g=n}}this.pathT=rnd(.8,1.7)}else{g=this.goal();this.pathT=14}
    this.path=g?G.world.path(this.pos,g):null;this.pi=1;if(this.path&&this.path.length<2)this.path=null}
   if(this.path){this.pathT-=dt;if(this.pathT<=0)this.path=null;else{const n=this.path[this.pi];if(n){mx=n.x-this.pos.x;mz=n.z-this.pos.z;const d=Math.hypot(mx,mz);if(d<.32){this.pi++}if(d>.01){mx/=d;mz/=d;sp=(T?3.1:this.last?5.6:4.5)*W.move}}}}
   if(T&&this.strafeHold>G.time)sp=0;else if(T&&Math.random()<dt*.35&&dT>12)this.strafeHold=G.time+rnd(.5,1.3)}
  for(const b of G.bots)if(b!==this&&!b.dead){const x=this.pos.x-b.pos.x,z=this.pos.z-b.pos.z,d=Math.hypot(x,z);if(d<.8&&d>.01&&Math.abs(b.pos.y-this.pos.y)<1.5){mx+=x/d*.5;mz+=z/d*.5}}
  this.crouch=T&&this.strafeHold>G.time&&this.i%2?1:0;this.h=damp(this.h,this.crouch?1.42:1.8,10,dt);
  this.vel.x=damp(this.vel.x,mx*sp,9,dt);this.vel.z=damp(this.vel.z,mz*sp,9,dt);this.vel.y-=GR*dt;const ox=this.pos.x,oz=this.pos.z;G.world.move(this,this.vel.x*dt,this.vel.y*dt,this.vel.z*dt);const real=Math.hypot(this.pos.x-ox,this.pos.z-oz)/Math.max(dt,.001);
  if(sp>1&&real<.5){this.stuck+=dt;if(this.stuck>.6){this.stuck=0;this.path=null;const n=G.world.nearNode(this.pos);if(n&&Math.random()<.5&&!G.world.hit(n.x,n.y+.01,n.z,1.75)){this.pos.x=lerp(this.pos.x,n.x,.5);this.pos.z=lerp(this.pos.z,n.z,.5);if(G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.7))this.pos.set(n.x,n.y+.02,n.z)}}}else this.stuck=0;if(this.pos.y<-6){this.spawn();return}
  // olhar e atirar
  let ty=this.yaw,tp=0;if(T){const e=eye(this),k=T.pos.clone();k.y+=T.h*.68;k.sub(e);ty=Math.atan2(-k.x,-k.z);tp=Math.atan2(k.y,Math.hypot(k.x,k.z))}else if(G.time-(this.alertT||-9)<1.2&&this.lookAt){ty=Math.atan2(-(this.lookAt.x-this.pos.x),-(this.lookAt.z-this.pos.z))}else if(sp>.5)ty=Math.atan2(-mx,-mz);if(this.stun>0){ty=this.yaw+Math.sin(G.time*9)*.5;tp=-.4}
  let dy=Math.atan2(Math.sin(ty-this.yaw),Math.cos(ty-this.yaw));this.yaw+=dy*(1-Math.exp(-(T?11:6.5)*dt));this.pitch=damp(this.pitch,tp,10,dt);
  if(T){this.track+=dt;if(this.nadeCd<0&&dT>9&&dT<26&&this.token){this.nadeCd=rnd(16,34);const e=eye(this),k=T.pos.clone().sub(e),t=Math.max(.7,dT/14);nade(this,'rojao',e,V(k.x/t,k.y/t+8*t,k.z/t).multiplyScalar(.93));this.cool=.8}
   if(this.rl<=0&&this.token&&this.track>this.react&&Math.abs(dy)<.3&&this.cool<=0&&!G.over&&!(this.w==='trovao'&&dT>17)){if(this.pause>0)this.pause-=dt;else{if(this.burst<=0)this.burst=W.auto?Math.ceil(rnd(3,8)):1;this.fire(T,W,D,dT);if(--this.burst<=0)this.pause=rnd(.22,.7)*(1.5-S.diff*.25)}}c.face(this.stun>0?'tonto':'bravo')}else if(c.fk==='bravo')c.face('ok');
  const f=-Math.sin(this.yaw)*this.vel.x-Math.cos(this.yaw)*this.vel.z,s=Math.cos(this.yaw)*this.vel.x-Math.sin(this.yaw)*this.vel.z;this.step=damp(this.step,0,14,dt);c.root.position.set(this.pos.x,this.pos.y-this.step,this.pos.z);c.root.rotation.y=this.yaw;c.update(dt,{speed:real,fwd:f/(real+.1),side:s/(real+.5)*(f<-.1?-1:1),crouch:this.crouch,pitch:this.pitch,air:!this.grounded});
  if(real>2){this.sd=(this.sd||0)+real*dt;if(this.sd>2.1){this.sd=0;const d=this.pos.distanceTo(G.player.pos);if(d<24)G.audio.step(this.pos,G.mapDef.weather==='snow'?'snow':G.mapDef.weather==='storm'?'deck':'cobble',.9)}}}
 fire(T,W,D,d){this.cool=60/W.rpm*(W.auto?1.12:1.25);if(--this.ammo<=0){this.rl=W.reload*(W.shell?4:1.15);this.ch.reload=Math.min(2,this.rl)}this.shotT=G.time;const o=eye(this),k=T.pos.clone();k.y+=T.h*(Math.random()<.12+S.diff*.05?.92:.62);k.sub(o).normalize();const mz=this.ch.muzzle(V());this.ch.recoil=1;const er=D.err*lerp(1.5,.55,clamp(this.track/2.4,0,1))*(1+Math.hypot(T.vel.x,T.vel.z)*.085)*(d<6?.75:1);
  for(let i=0;i<(W.pellets||1);i++){const a=rnd(6.283),r=(Math.random()+Math.random()-1)*(er+(W.pellets?.04:0)),dir=k.clone(),u=V().crossVectors(dir,UP).normalize(),v=V().crossVectors(u,dir);dir.addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r).normalize();shoot(this,o,dir,this.w,mz,T===G.player?D.dmg:.8)}
  G.fx.flash(mz,0xffa050,26,.06);G.fx.add.emit(mz.x,mz.y,mz.z,0,0,0,3,1.9,.8,1,.42,.06);G.audio.shot(W.snd,this.pos)}
}
