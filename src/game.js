import * as THREE from 'three';
import {G,S,clamp,lerp,damp,rnd,pick,smooth} from './state.js';
import {WEAPONS,makeWeapon,weaponGeo} from './weapons.js';
import {Character,OPS,matsFor,PALMA} from './actors.js';
import {makeSkeleton,body,skinned} from './corpo.js';import {arm,fingers,frameQ,FIST,BORDA,OPEN} from './maos.js';import {Manejo,mixF} from './recarga.js';import {SKINS} from './skins.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),GR=18;
export const DIFF=[{n:'Recruta',err:.085,react:.75,dmg:.32,tok:2,see:.75},{n:'Regular',err:.055,react:.48,dmg:.46,tok:2,see:.9},{n:'Veterano',err:.036,react:.3,dmg:.62,tok:3,see:1},{n:'Lenda',err:.022,react:.17,dmg:.85,tok:4,see:1.1}];
const NAMES=['Reaper','Wolfgang','Cinder','Hollow','Viper'];
const eye=(a,o=V())=>o.set(a.pos.x,a.pos.y+a.h-.15,a.pos.z);
const falloff=(w,d)=>lerp(w.dmg[0],w.dmg[1],clamp((d-w.rng[0])/(w.rng[1]-w.rng[0]),0,1));
export const enemies=a=>S.mode==='solo'?(a===G.player?G.bots:[G.player]):[G.player,...G.bots].filter(b=>b!==a);
function rayActor(o,d,a){ // devolve {t,head}
 const hy=a.pos.y+a.h-.14,ox=o.x-a.pos.x,oy=o.y-hy,oz=o.z-a.pos.z,b=ox*d.x+oy*d.y+oz*d.z,c=ox*ox+oy*oy+oz*oz-.0324,q=b*b-c;let r=null;if(q>0){const t=-b-Math.sqrt(q);if(t>0)r={t,head:true}}
 const w=.29,lo=[-w,a.pos.y-hy,-w],hi=[w,-.12,w],O=[ox,oy,oz],D=[d.x,d.y,d.z];let t0=0,t1=1e9;for(let i=0;i<3;i++){const iv=1/(D[i]||1e-9);let p=(lo[i]-O[i])*iv,k=(hi[i]-O[i])*iv;if(p>k)[p,k]=[k,p];t0=Math.max(t0,p);t1=Math.min(t1,k)}if(t0<=t1&&(!r||t0<r.t))r={t:t0,head:false};return r}
export function shoot(sh,o,d,wid,mz,mult=1){
 const w=WEAPONS[wid],hit=G.world.ray(o,d,160);let best=hit?hit.t:160,tg=null,head=false;for(const e of enemies(sh)){if(e.dead)continue;const r=rayActor(o,d,e);if(r&&r.t<best){best=r.t;tg=e;head=r.head}}
 const end=o.clone().addScaledVector(d,best);G.fx.tracer(mz,end,sh===G.player?w.led:0xff9a5a);
 if(tg){let dm=falloff(w,best)*(head?w.head:1)*mult;if(tg!==G.player)G.fx.hitBot(end,d,OPS[tg.op].led,head);G.audio.fx('corpo',end,.5,.01,.1,3);damage(tg,dm,sh,wid,head,o)}else if(hit){G.fx.impact(end,hit.n,hit.box.mat)}
 if(sh!==G.player&&tg!==G.player&&!G.player.dead){const e=eye(G.player),k=e.clone().sub(o),t=k.dot(d);if(t>3&&t<best&&k.addScaledVector(d,-t).length()<1.3)G.audio.whiz(o.clone().addScaledVector(d,t))}
 return tg}
export function damage(t,dm,by,wid,head,from){
 if(t.dead||t.prot>0||G.over)return;t.hp-=dm;t.lastHurt=G.time;if(by===G.player&&t!==by){G.ui.hitmark(t.hp<=0?'kill':head?'head':'');G.audio.hit(head,t.hp<=0);G.stats.hits++}
 if(t===G.player){G.audio.hurt();G.hurt=Math.min(1,(G.hurt||0)+dm/70);if(from)G.ui.dmgDir(from);G.player.punch(dm)}else{t.alert(by);t.ch.flinch(from,t,dm,head)}
 if(t.hp<=0)kill(t,by,wid,head)}
function kill(t,by,wid,head){
 t.dead=true;t.deaths++;const self=t===by||!by;if(!self){by.kills++;by.score+=head?150:100;by.streak++}t.streak=0;G.ui.feed(self?t:by,t,wid,head);
 if(t===G.player){t.onDeath(by,wid)}else t.onDeath(by,wid,head);
 if(by===G.player&&!self){G.heat=1;G.stats.head+=head?1:0;G.ui.pop(head?'TIRO NA CABEÇA +150':'BAIXA +100',head);G.addXP(head?150:100);const s=by.streak;const now=G.time;by.multi=now-(by.lastKill||-9)<4?by.multi+1:1;by.lastKill=now;if(by.multi>1)G.ui.medal(['','','DOBRADINHA','TRINCA','QUADRA','EXTERMÍNIO'][Math.min(5,by.multi)]);
  [3,5,8].forEach((n,i)=>{if(s===n||s>8&&(s-8)%8===0&&i===2){by.rewards[i]++;G.ui.medal(['RADAR PRONTO','BOMBARDEIO PRONTO','ADRENALINA PRONTA'][i]);G.audio.jingle('streak')}})}
 G.checkEnd()}
export function pickSpawn(a){const f=enemies(a).filter(e=>!e.dead),ey=V();let best=null,bs=-1e9;for(const s of G.mapDef.spawns){const p=V(...s);let sc=rnd(9),near=1e9;const h=p.clone();h.y+=1.6;for(const e of f){const d=p.distanceTo(e.pos);near=Math.min(near,d);if(d<45&&G.world.los(h,eye(e,ey)))sc-=30}for(const b of G.bots)if(b!==a&&!b.dead&&b.pos.distanceTo(p)<3)sc-=40;sc+=Math.min(near,34)*(a===G.player?1:.8);if(near<12)sc-=50;if(sc>bs){bs=sc;best=s}}const n=G.world.nearNode({x:best[0],y:best[1],z:best[2]});return V(n.x,n.y+.02,n.z)}
export function startMantle(a,L){a.mant={t:0,d:L.over?.5+L.dh*.16:.4+L.dh*.3,x0:a.pos.x,y0:a.pos.y,z0:a.pos.z,...L};a.vel.set(0,0,0);a.grounded=false}
export function stepMantle(a,dt){const m=a.mant;m.t=Math.min(1,m.t+dt/m.d);const up=smooth(0,m.over?.45:.68,m.t),fw=m.over?smooth(.2,1,m.t):smooth(.45,1,m.t),pk=m.top+(m.over?-.2:.05);a.pos.x=lerp(m.x0,m.x,fw);a.pos.z=lerp(m.z0,m.z,fw);a.pos.y=m.over?(m.t<.66?lerp(m.y0,pk,up):lerp(pk,m.y,smooth(.66,1,m.t))):lerp(m.y0,m.y,up);if(m.t>=1){const dx=m.x-m.x0,dz=m.z-m.z0,l=Math.hypot(dx,dz)||1,v=m.over?3.9:2.2;a.vel.set(dx/l*v,0,dz/l*v);a.grounded=!!G.world.hit(a.pos.x,a.pos.y-.06,a.pos.z,.05,.3);a.mant=null;if(a.landV!==undefined)a.landV+=1}}
/* ================= JOGADOR ================= */
export class Player{
 constructor(vmScene,cam){this.cam=cam;this.isP=true;this.name='Você';this.op=S.op;this.pos=V();this.vel=V();this.h=1.8;this.yaw=0;this.pitch=0;this.keys={};this.mb={};this.step=0;
  this.vm=new THREE.Group();vmScene.add(this.vm);this.gunH=new THREE.Group();this.vm.add(this.gunH);this.M=new Manejo();this.som=k=>G.audio.peca(k);this.lf=0;this.lP=V();this.lQ=new THREE.Quaternion();this.gren=new THREE.Mesh(nG,nM.casca);this.gren.scale.set(.42,.52,.42);this.gren.visible=false;
  const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d');k.translate(64,64);const g=k.createRadialGradient(0,0,0,0,0,62);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,215,140,.95)');g.addColorStop(1,'rgba(255,90,20,0)');k.fillStyle=g;for(let i=0;i<7;i++){k.rotate(6.283/7);k.beginPath();k.moveTo(-9,0);k.lineTo(0,-34-(i%3)*13);k.lineTo(9,0);k.fill()}k.beginPath();k.arc(0,0,22,0,7);k.fill();
  this.mf=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));this.mf.material.color.setScalar(3);this.mf.visible=false;this.vm.add(this.mf);this.vl=new THREE.PointLight(0xffb060,0,3);this.vm.add(this.vl);
  this.reset()}
 reset(){this.kills=this.deaths=this.score=this.streak=0;this.rewards=[0,0,0];this.multi=0;this.dead=false;this.radar=0;this.over=0}
 // braços do mesmo corpo esculpido do operador, com o mesmo acabamento
 setArms(){const k=S.op+S.opSkin,L=body(S.op);if(k===this.armK||!L)return;this.armK=k;if(this.arms)this.vm.remove(this.arms);const M=matsFor(S.op,S.opSkin),K=this.sk=makeSkeleton();this.arms=new THREE.Group();this.arms.add(K.B.hips);for(const m of[...skinned(L.bracoR,M,K,this.arms,false),...skinned(L.bracoL,M,K,this.arms,false)])m.frustumCulled=false;K.B.handL.add(this.gren);this.gren.position.set(.045,-.075,-.005);this.vm.add(this.arms)}
 spawn(){this.op=S.op;this.setArms();const p=pickSpawn(this);this.pos.copy(p);this.vel.set(0,0,0);const b=G.mapDef.bounds,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;this.yaw=Math.atan2(p.x-cx,p.z-cz);this.pitch=0;this.hp=100;this.dead=false;this.h=1.8;this.stance=0;this.prot=2;this.grounded=true;this.ads=0;this.rec=V();this.recT=V();this.slide=0;this.lastHurt=-9;this.sprint=0;this.guns=[S.primary,S.secondary].map(id=>({id,ammo:WEAPONS[id].mag,res:WEAPONS[id].res}));this.cur=-1;this.lethal=2;this.tact=2;this.cool=0;this.rl=0;this.knife=0;this.sway=V();this.swayP=V();this.bob=0;this.kick=0;this.kickR=0;this.shake=0;this.insp=0;this.throwT=0;this.cook=null;this.over=0;this.pump=0;this.mant=null;this.land=0;this.landV=0;this.stam=3.4;this.tac=false;this.dive=0;this.slideCd=0;this.jb=0;this.coy=0;this.latA=0;this.svx=this.svy=0;this.breath=4;this.equip(0,true);G.ui.death(null);G.hurt=0;G.audio.muffle(false)}
 get W(){return WEAPONS[this.guns[this.cur].id]}
 equip(i,quick){if(i===this.cur||this.dead)return;this.cur=i;const id=this.guns[i].id;this.gunH.clear();this.gun=makeWeapon(id,S.weaponSkins[id]);this.gun.traverse(m=>m.frustumCulled=false);this.gunH.add(this.gun);this.info=weaponGeo(id).info;this.M.set(id,this.gun);this.swap=quick?.35:.42;this.rl=0;this.insp=0;G.audio.click(0,1200,.25)}
 punch(d){this.shake=Math.min(1,this.shake+d/90)}
 onDeath(by,wid){this.respawn=3;this.killer=by;G.ui.death(by&&by!==this?by.name:null,wid);G.audio.muffle(true);G.audio.death(null);this.deadPos=this.pos.clone();this.mb={}}
 reload(){const g=this.guns[this.cur],w=this.W;if(this.rl>0||g.ammo>=w.mag||g.res<=0||this.knife>0||this.throwT>0)return;const vazio=g.ammo<=0;this.rlV=vazio;this.rl=this.rlMax=w.reload*(w.shell?1:vazio?1.1:.92);this.insp=0;this.M.start(w.shell?'cartucho':vazio?'vazio':'tat',this.rl,this.som)}
 // larga a recarga no meio: a mão volta para o apoio
 solta(){if(this.rl>0||this.M.busy){this.rl=0;this.M.stop()}}
 key(k,down){if(this.dead||G.over){if(down&&k==='pular'&&this.dead&&this.respawn<2)this.respawn=0;return}if(!down){if((k==='granada'||k==='tatica')&&this.cook===k){this.throwNade(k);this.cook=null}return}
  if(k==='correr'){if(G.time-(this.tap||-9)<.32&&this.stam>1)this.tac=true;this.tap=G.time;if(this.stance&&!G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.8)&&this.slide<=0)this.stance=0}
  else if(k==='agachar'){if(this.slide>0){this.slide=0;this.stance=0}else if((this.sprinting||Math.hypot(this.vel.x,this.vel.z)>5.4)&&this.slideCd<=0&&!this.mant){this.slideQ=.35}else this.stance=this.stance===1?0:1}
  else if(k==='deitar'){if(this.sprinting&&this.grounded&&this.stam>.4){const f=this.fwd();this.vel.set(f.x*8.4,3.6,f.z*8.4);this.grounded=false;this.dive=1;this.stance=2;this.stam-=.4;G.audio.swing();G.audio.fx('corpo',null,.5)}else this.stance=this.stance===2?0:2}
  else if(k==='pular'){this.jb=.14}else if(k==='recarregar')this.reload();else if(k==='arma1')this.equip(0);else if(k==='arma2')this.equip(1);else if(k==='inspecionar'&&!this.insp&&this.rl<=0)this.insp=2.6;
  else if(k==='faca')this.melee();else if((k==='granada'&&this.lethal>0||k==='tatica'&&this.tact>0)&&!this.cook&&this.throwT<=0&&!this.mant){this.cook=k;this.solta();this.insp=0;G.audio.click(0,2200,.3)}
  else if(k==='serie1')this.reward(0);else if(k==='serie2')this.reward(1);else if(k==='serie3')this.reward(2)}
 fwd(){return V(-Math.sin(this.yaw),0,-Math.cos(this.yaw))}
 // escalada: trajeto suave em vez de um pulo forçado
 climb(maxH,minH){const f=this.fwd();let L=null;for(const a of[0,.3,-.3,.6,-.6]){const c=Math.cos(a),k=Math.sin(a);if(L=G.world.ledge(this.pos,f.x*c-f.z*k,f.x*k+f.z*c,maxH,minH))break}if(!L)return false;startMantle(this,L);this.solta();this.slide=0;this.tac=false;if(L.low)this.stance=1;G.audio.swing();G.audio.fx('corpo',null,.55,.06);return true}
 tryJump(){if(this.mant)return;if(this.stance===2){if(!G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.25))this.stance=1;this.jb=0;return}if(this.stance===1&&this.slide<=0){if(!G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.8))this.stance=0;this.jb=0;return}
  if(!this.grounded&&this.coy<=0)return;this.jb=0;if(this.climb(2.15,.6))return;const tired=G.time-(this.landT||-9)<.28?.84:1,sl=this.slide>0;this.slide=0;if(sl&&!G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.8))this.stance=0;this.vel.y=6.55*tired;this.grounded=false;this.coy=0;this.landV-=.9;G.audio.step(null,this.ground(),.8);G.audio.fx('corpo',null,.22)}
 melee(){if(this.knife>0)return;this.knife=.55;this.solta();this.insp=0;G.audio.swing();const o=eye(this),d=this.dir();let best=null,bd=2.5;for(const e of enemies(this)){if(e.dead)continue;const k=eye(e).sub(o);k.y*=.5;const l=k.length();if(l<bd&&k.normalize().dot(d)>.6&&G.world.los(o,eye(e))){bd=l;best=e}}if(best)setTimeout(()=>{if(!best.dead){G.fx.hitBot(eye(best),d,OPS[best.op].led,true);damage(best,135,this,'faca',false,o)}},110)}
 dir(){return V(0,0,-1).applyEuler(new THREE.Euler(this.pitch+this.rec.x,this.yaw+this.rec.y,0,'YXZ'))}
 throwNade(k){const l=k==='granada';l?this.lethal--:this.tact--;this.throwT=.45;G.audio.swing();const d=this.dir(),o=eye(this).addScaledVector(d,.4);nade(this,l?'rojao':'pulso',o,d.multiplyScalar(17).add(V(0,3.2,0)).addScaledVector(this.vel,.5))}
 reward(i){if(!this.rewards[i])return;this.rewards[i]--;G.audio.jingle('streak');if(i===0){this.radar=22;G.ui.medal('RADAR ATIVO')}else if(i===1){G.ui.medal('BOMBARDEIO A CAMINHO');barrage(this)}else{this.over=12;G.ui.medal('ADRENALINA')}}
 fire(){const g=this.guns[this.cur],w=this.W;if(g.ammo<=0){if(!this.dry){G.audio.dry();this.dry=true}if(g.res>0)this.reload();return}
  if(this.rl>0){if(w.shell)this.solta();else return}this.insp=0;if(!(this.over>0))g.ammo--;this.cool=60/w.rpm*(this.over>0?.8:1);this.prot=0;this.shotT=G.time;G.stats.shots++;
  const o=eye(this),e=new THREE.Euler(this.pitch+this.rec.x,this.yaw+this.rec.y,0,'YXZ'),q=new THREE.Quaternion().setFromEuler(e),a=smooth(.3,1,this.ads),mv=Math.hypot(this.vel.x,this.vel.z)/6,sp=lerp(w.spread*(1+mv*.8+(this.grounded?0:1.3)+this.bloom*.9)*(this.stance?.72:1),w.ads*(1+mv*.7),a);
  const mz=V(lerp(.15,0,a),lerp(-.1,-.045,a),-.85).applyQuaternion(q).add(o);let hits=0;for(let i=0;i<(w.pellets||1);i++){const r=Math.sqrt(Math.random())*sp,t=rnd(6.283),d=V(Math.cos(t)*r,Math.sin(t)*r,-1).normalize().applyQuaternion(q);if(shoot(this,o,d,g.id,mz))hits++}
  this.bloom=Math.min(1,this.bloom+.22);const st=this.stance?.75:1;this.recT.x+=w.kick[0]*st*(.8+rnd(.4));this.recT.y+=rnd(-1,1)*w.kick[1]*st;this.kick=Math.min(1.6,this.kick+(w.pellets||w.scope?1.5:.62));this.kickR=rnd(-1,1);this.M.shot();if(w.pellets||w.scope)this.M.start('ciclo',0,this.som);
  this.mfT=.045;this.mf.rotation.z=rnd(6);this.mf.scale.setScalar(rnd(.7,1.2)*(w.pellets?1.5:g.id==='vespa'||g.id==='sagui'?.75:1.05));G.fx.muzzle(mz,0xffb868);G.audio.shot(w.snd);if(!w.pellets&&!w.scope){const rt=V(1,0,0).applyQuaternion(q);G.fx.shell(o.clone().addScaledVector(rt,.17).add(V(0,-.12,0)).addScaledVector(this.dir(),.35),rt.multiplyScalar(rnd(1.6,2.6)).add(V(0,rnd(1.6,2.6),0)));G.audio.casing(this.pos)}
  for(const b of G.bots)if(!b.dead&&b.pos.distanceTo(this.pos)<34)b.hear(this)}
 look(dx,dy){if(this.dead)return;const z=lerp(1,1/this.W.zoom*S.adsSens,this.ads)*.0021*S.sens;this.yaw-=dx*z;this.pitch=clamp(this.pitch-dy*z*(S.invert?-1:1),-1.5,1.5);this.sway.x+=dx;this.sway.y+=dy}
 update(dt){
  this.radar=Math.max(0,this.radar-dt);if(this.dead){this.respawn-=dt;const k=this.killer,t=this.deadPos.clone().add(V(0,2.4,0)),l=k&&k!==this?eye(k):this.pos.clone();const back=t.clone().sub(l).setY(0).normalize();t.addScaledVector(back,1.2);const o=this.deadPos.clone().add(V(0,1,0)),dd=t.clone().sub(o),L=dd.length(),r=G.world.ray(o,dd.normalize(),L);if(r)t.copy(o).addScaledVector(dd,Math.max(0,r.t-.2));this.cam.position.lerp(t,1-Math.exp(-5*dt));const m=new THREE.Matrix4().lookAt(this.cam.position,l,UP);this.cam.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(m),1-Math.exp(-7*dt));this.cam.fov=damp(this.cam.fov,55,4,dt);this.cam.updateProjectionMatrix();this.vm.visible=false;G.ui.resp(this.respawn);if(this.respawn<=0)this.spawn();return}
  const w=this.W,K=this.keys;this.prot=Math.max(0,this.prot-dt);this.over=Math.max(0,this.over-dt);this.cool-=dt;this.swap=Math.max(0,this.swap-dt);this.knife=Math.max(0,this.knife-dt);this.throwT=Math.max(0,this.throwT-dt);this.slideCd=(this.slideCd||0)-dt;this.bloom=damp(this.bloom||0,0,7,dt);
  // movimento: aceleração, atrito, inércia no ar, deslize e escalada
  let f=(K.frente?1:0)-(K.tras?1:0),s=(K.direita?1:0)-(K.esquerda?1:0);const l=Math.hypot(f,s)||1;f/=l;s/=l;const wantAds=!this.mant&&(this.mb[2]&&this.rl<=0&&this.knife<=0&&this.swap<=.1&&!this.cook&&this.throwT<=0||this.mb[2]&&w.shell&&this.knife<=0);
  this.jb=(this.jb||0)-dt;this.coy=this.grounded?.11:(this.coy||0)-dt;this.slideQ=(this.slideQ||0)-dt;if(this.jb>0)this.tryJump();
  this.sprinting=!!K.correr&&f>.5&&!wantAds&&!this.mb[0]&&this.stance===0&&this.knife<=0&&this.slide<=0&&!this.mant;if(!this.sprinting||this.stam<=0)this.tac=false;this.stam=clamp(this.stam+(this.tac?-dt:dt*.55),0,3.4);this.sprint=damp(this.sprint,this.sprinting?1:0,this.sprinting?9:15,dt);this.tacK=damp(this.tacK||0,this.tac?1:0,9,dt);
  const th=this.mant?1.3:[1.8,1.25,.72][this.stance];if(th<this.h||!G.world.hit(this.pos.x,this.pos.y,this.pos.z,Math.min(1.8,this.h+.12)))this.h=damp(this.h,th,this.stance===2?9:12,dt);
  const sp=(this.stance===2?1.3:this.stance===1?2.7:this.tac?7.9:this.sprinting?6.7:4.6)*w.move*lerp(1,.6,this.ads)*(this.over>0?1.15:1)*(f<-.1?.82:1)*(Math.abs(s)>.8?.92:1),sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),wx=-sy*f+cy*s,wz=-cy*f-sy*s;
  if(this.slideQ>0&&this.grounded&&!this.mant){this.slideQ=0;const v=Math.max(8.6,Math.hypot(this.vel.x,this.vel.z)+1.6),d=V(this.vel.x,0,this.vel.z);if(d.lengthSq()<1)d.copy(this.fwd());d.normalize();this.slide=.95;this.slideCd=1.25;this.stance=1;this.vel.x=d.x*v;this.vel.z=d.z*v;this.tac=false;G.audio.fx('corpo',null,.5);G.audio.nz(G.audio.uiB,G.audio.ctx?.currentTime||0,.55,'bandpass',900,300,.3,1)}
  const ox=this.pos.x,oy=this.pos.y,oz=this.pos.z,was=this.grounded;
  if(this.mant)stepMantle(this,dt);else{
   const V0=this.vel;if(this.slide>0){// atrito baixo: perde velocidade aos poucos e aceita leve correção de rumo
     this.slide-=dt;const v=Math.hypot(V0.x,V0.z),nv=Math.max(0,v-(this.slide>.6?3:9.5)*dt),k=v>.01?nv/v:0;V0.x=V0.x*k+wx*5*dt;V0.z=V0.z*k+wz*5*dt;if(nv<2.6)this.slide=0}
   else if(this.grounded&&!this.dive){const tx=wx*sp,tz=wz*sp,turn=V0.x*tx+V0.z*tz<0,ac=f||s?(turn?15:Math.hypot(V0.x,V0.z)<sp*.6?13:8.5):11.5;V0.x=damp(V0.x,tx,ac,dt);V0.z=damp(V0.z,tz,ac,dt)}
   else if(f||s){const add=2.6-(V0.x*wx+V0.z*wz);if(add>0){const a=Math.min(add,30*dt);V0.x+=wx*a;V0.z+=wz*a}const v=Math.hypot(V0.x,V0.z),mx=Math.max(sp,Math.hypot(this.airV||0));if(v>mx+.4){V0.x*=1-1.5*dt;V0.z*=1-1.5*dt}}
   // sobe rápido, cai com peso; soltar o botão encurta o pulo
   V0.y-=(V0.y>0?(K.pular||this.dive?GR:GR*1.75):GR*1.28)*dt;V0.y=Math.max(V0.y,-32);const vy=V0.y;const bl=G.world.move(this,V0.x*dt,V0.y*dt,V0.z*dt);if(bl&&dt>0){V0.x=lerp(V0.x,(this.pos.x-ox)/dt,.5);V0.z=lerp(V0.z,(this.pos.z-oz)/dt,.5)}
   if(was&&!this.grounded)this.airV=Math.hypot(V0.x,V0.z);
   if(!this.grounded&&K.frente&&vy<2.4&&!this.dive&&this.climb(1.7,.55));
   else if(!was&&this.grounded){const i=clamp(-vy/13,0,1.4);if(i>.2){this.landV+=i*3.4;this.landT=G.time;this.shake=Math.min(1,this.shake+i*.18);G.audio.step(null,this.ground(),.7+i);if(i>.5)G.audio.fx('corpo',null,i*.5);if(i>.6){V0.x*=.62;V0.z*=.62}}if(this.dive){this.dive=0;V0.x*=.35;V0.z*=.35}if(vy<-15)damage(this,(-vy-15)*8,null,'queda')}}
  if(this.pos.y<(G.mapDef.killY??-6)){this.hp=0;kill(this,null,'queda');return}
  const mv=this.mant?0:Math.hypot(this.pos.x-ox,this.pos.z-oz)/Math.max(dt,.001);if(this.grounded&&this.slide<=0){this.bob+=mv*dt*(this.tac?1.12:1.25);const ph=Math.floor(this.bob/Math.PI);if(ph!==this.lp){this.lp=ph;if(mv>1.5&&this.stance<2){G.audio.step(null,this.ground(),this.sprinting?1.3:this.stance?.4:.8);this.landV+=.1+.16*this.sprint}}}
  this.latA=damp(this.latA||0,clamp(((cy*this.vel.x-sy*this.vel.z)-(this.lv||0))/Math.max(dt,.004)*.0016,-.05,.05),9,dt);this.lv=cy*this.vel.x-sy*this.vel.z;
  this.landV+=(-190*this.land-17*this.landV)*dt;this.land+=this.landV*dt;
  // regeneração
  if(this.hp<100&&G.time-this.lastHurt>(this.over>0?1:4.2))this.hp=Math.min(100,this.hp+dt*42);G.hurt=damp(G.hurt||0,(1-this.hp/100)*.75,3,dt);if(this.hp<35&&G.time-(this.hb||0)>.8){this.hb=G.time;G.audio.tn(G.audio.uiB,G.audio.ctx?.currentTime||0,.16,'sine',58,36,.8)}
  // mira
  this.ads=clamp(this.ads+(wantAds?dt/w.adsT:-dt/(w.adsT*.75)),0,1);const A=smooth(0,1,this.ads);if(w.scope&&this.ads>.9&&K.correr&&this.breath>0)this.breath-=dt;else this.breath=Math.min(4,this.breath+dt*.7);
  // tiro
  if(!this.mb[0]){this.dry=false;this.semi=false}if(this.mb[0]&&this.cool<=0&&this.swap<=0&&this.knife<=0&&!this.cook&&this.throwT<=0&&!this.mant&&this.sprint<.35&&(w.auto||!this.semi)){this.semi=true;this.fire()}
  if(this.rl>0){this.rl-=dt;if(this.rl<=0){const g=this.guns[this.cur];if(w.shell){g.ammo++;g.res--;if(g.ammo<w.mag&&g.res>0&&!this.mb[0]){this.rl=this.rlMax=w.reload;this.M.start('cartucho',this.rl,this.som)}else{this.M.stop();if(this.rlV)this.M.start('ciclo',0,this.som)}}else{const n=Math.min(w.mag-g.ammo,g.res);g.ammo+=n;g.res-=n}}}
  else if(this.guns[this.cur].ammo===0&&this.cool<=-.15&&this.swap<=0)this.reload();
  this.M.lock=this.guns[this.cur].ammo===0&&this.M.D.trava?(this.info.pistol?.82:1):0;
  // recuo com retorno parcial
  this.rec.x=damp(this.rec.x,this.recT.x,28,dt);this.rec.y=damp(this.rec.y,this.recT.y,28,dt);const back=this.cool>-.08?1.4:8;const px=this.recT.x;this.recT.x=damp(this.recT.x,0,back,dt);this.recT.y=damp(this.recT.y,0,back,dt);if(this.cool>-.05){this.pitch=clamp(this.pitch+(px-this.recT.x)*.5,-1.5,1.5)}
  // câmera
  this.step=damp(this.step,0,14,dt);this.shake=damp(this.shake,0,6,dt);const c=this.cam,B=mv/6*(1-A*.85)*(this.grounded?1:0),sh=this.shake*S.shake;eye(this,c.position);c.position.y+=-this.step-this.land*.3+Math.abs(Math.sin(this.bob))*.035*B;
  const br=w.scope&&A>.9?(K.correr&&this.breath>0?.0004:.0032):0;c.rotation.set(this.pitch-this.land*.09+(this.mant?-Math.sin(this.mant.t*Math.PI)*.09:0)+this.rec.x+Math.sin(G.time*1.3)*br+rnd(-1,1)*sh*.02,this.yaw+this.rec.y+Math.cos(G.time*.9)*br*1.3+rnd(-1,1)*sh*.02,(this.roll=damp(this.roll||0,-s*.02*(1-A*.7)-(this.mant?.05:0)-(this.slide>0?.055:0),9,dt))+Math.sin(this.bob)*.004*B+rnd(-1,1)*sh*.03,'YXZ');
  const hf=S.fov*Math.PI/180/1,vf=2*Math.atan(Math.tan(hf/2)*9/16),zf=2*Math.atan(Math.tan(vf/2)/lerp(1,w.zoom,A));c.fov=damp(c.fov,(zf*180/Math.PI)*(1+this.sprint*.05+(this.tacK||0)*.05+(this.slide>0?.07:0)),24,dt);c.updateProjectionMatrix();
  this.viewmodel(dt,w,A,B);G.ui.scope(w.scope&&A>.93)}
 ground(){const p=this.pos;let m='cobble',t=-99;for(const b of G.world.boxes)if(p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&b.y1<=p.y+.1&&b.y1>t){t=b.y1;m=b.mat}return m}
 viewmodel(dt,w,A,B){
  const g=this.gunH,I=this.info,sw=this.sway;{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n,gx=clamp(sw.x*.0016,-.06,.06),gy=clamp(sw.y*.0016,-.06,.06);for(let i=0;i<n;i++){this.svx+=((gx-this.swayP.x)*210-this.svx*17)*h;this.svy+=((gy-this.swayP.y)*210-this.svy*17)*h;this.swayP.x+=this.svx*h;this.swayP.y+=this.svy*h}}sw.set(0,0,0);this.kick=damp(this.kick,0,15,dt);
  const H=1-A,sp=this.sprint*H,P=I.pistol,bx=Math.sin(this.bob)*.013*B,by=-Math.abs(Math.cos(this.bob))*.013*B,idle=Math.sin(G.time*1.7)*.0025*H;
  let x=lerp(P?.1:.135,0,A)+bx+this.swayP.x*H,y=lerp(P?-.135:-.165,-I.sight,A)+by+idle-this.swayP.y*H-this.land*.05,z=lerp(P?-.42:-.35,P?-.42:-.29,A)+this.kick*lerp(.05,.028,A),rx=this.kick*lerp(.06,.012,A)-this.swayP.y*1.6*H,ry=this.swayP.x*-1.8*H+.02*H,rz=this.swayP.x*-1.5*H+this.kickR*this.kick*.02;
  x-=(this.latA||0)*H;rz-=(this.latA||0)*2.2*H;if(!this.grounded&&!this.mant){y+=clamp(-this.vel.y*.004,-.03,.03)*H;rx+=clamp(this.vel.y*.012,-.09,.09)*H}if(this.mant){const k=Math.sin(Math.pow(this.mant.t,.7)*Math.PI);y-=k*.1;x+=k*.06;rx+=k*.35;ry+=k*.35;rz-=k*.5}const tk=this.tacK||0;x-=sp*lerp(.05,.02,tk);y-=sp*lerp(.05,.01,tk);ry+=sp*lerp(.62,.18,tk);rx+=sp*lerp(-.22,.72,tk);rz+=sp*.18+Math.sin(this.bob)*sp*.07;y+=Math.cos(this.bob*2)*sp*.012;if(this.slide>0){rz+=.25;y-=.02}
  const sk=smooth(0,.35,this.swap);y-=sk*.32;rx-=sk*.7;
  this.M.update(dt);const T=this.M.T;rx+=T[0];ry+=T[1];rz+=T[2];x+=T[3];y+=T[4];z+=T[5];
  // na troca a arma sobe e gira para mostrar o encaixe do carregador
  {const k=this.M.kind,t=this.M.t,al=k==='tat'||k==='vazio'?smooth(0,.14,t)*(1-smooth(k==='tat'?.66:.6,k==='tat'?.86:.74,t)):k==='cartucho'?1:0;this.ms=damp(this.ms||0,al,14,dt);const m=this.ms;y+=m*(P?.075:w.shell?.07:.115);x-=m*(P?.03:.045);z-=m*(P?.02:.07);rz-=m*(P?.12:.2);rx+=m*.06;ry+=m*(P?.1:.16)}
  if(this.insp>0){this.insp-=dt;const t=2.6-this.insp,e=smooth(0,.35,t)*(1-smooth(2.2,2.6,t));ry+=e*(.95*Math.sin(t*1.35));rz+=e*-.6*Math.cos(t*1.35);rx+=e*.25;x-=e*.07;y+=e*.05}
  if(this.knife>0){const t=1-this.knife/.55,k=Math.sin(Math.PI*clamp(t*1.4,0,1));ry+=k*1;x-=k*.16;z-=k*.16;rx+=k*.12;rz+=k*.7}
  const th=this.cook?1:this.throwT>0?this.throwT/.45:0;if(th){y-=.05*th;x+=.03*th;rz-=.25*th}
  g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.updateMatrix();if(this.arms)this.maos(dt,g);
  this.mfT=(this.mfT||0)-dt;const on=this.mfT>0;this.mf.visible=on;this.vl.intensity=on?1.6:0;if(on){this.mf.position.set(...I.muzzle).applyMatrix4(g.matrix);this.vl.position.copy(this.mf.position)}
  this.vm.visible=!(w.scope&&A>.93)}
 // as duas mãos seguem a arma; a esquerda também arremessa e se apoia nas beiradas
 maos(dt,g){const B=this.sk.B,M=this.M,I0=IQ;let on=0;
  if(this.cook||this.throwT>0){on=1;const t=this.cook?0:1-this.throwT/.45,k=smooth(0,.45,t),b=smooth(.5,1,t);TP.set(lerp(-.2,-.04,k),lerp(-.13,-.06,k)-b*.35,lerp(-.3,-.56,k)+b*.15);TQ.copy(QG[0]).slerp(QG[1],k);this.lF=k>.6?OPEN:SEG;this.gren.visible=!!this.cook||t<.3}else this.gren.visible=false;
  if(this.mant){const m=this.mant;on=1-smooth(.68,.95,m.t);this.cam.updateMatrixWorld();const f=this.fwd();TP.set(m.hx+f.z*.17,m.hy+.03,m.hz-f.x*.17);TP.addScaledVector(f,-.05).applyMatrix4(this.cam.matrixWorldInverse);TQ.setFromAxisAngle(UP,this.yaw);PALMA(q1);TQ.multiply(q1).premultiply(q1.copy(this.cam.quaternion).invert());this.lF=BORDA;const l=TP.length();if(l>.62)TP.multiplyScalar(.62/l)}
  this.lf=damp(this.lf,on,on?16:11,dt);if(on){this.lP.copy(TP);this.lQ.copy(TQ)}const u=this.lf;
  for(const k of['R','L']){const s=k==='R'?1:-1,h=M[k];HP.copy(h.p).applyQuaternion(g.quaternion).add(g.position);HQ.copy(g.quaternion).multiply(h.q);let F=h.f;if(k==='L'&&u>.01){HP.lerp(this.lP,u);HQ.slerp(this.lQ,u);F=mixF(F,this.lF||OPEN,u)}
   // ombro abaixo da câmera, avança quando o braço não alcança
   SP.set(s*.19,-.25,s>0?.05:-.03);const d=SP.distanceTo(HP);if(d>.5)SP.lerp(HP,(d-.5)/d);const cl=B['clav'+k];B['uarm'+k].position.set(SP.x-s*.03,SP.y-1.455,SP.z);PO.set(s>0?.62:-.55,-1,.22);arm(B,k,SP,I0,HP,HQ,PO);fingers(B,k,F)}}
}
const IQ=new THREE.Quaternion(),TP=V(),TQ=new THREE.Quaternion(),HP=V(),HQ=new THREE.Quaternion(),SP=V(),PO=V(),q1=new THREE.Quaternion(),QG=[frameQ(V(.25,.8,-.35),V(.75,-.1,.6),-1),frameQ(V(.2,.35,-1),V(.35,-1,-.2),-1)],SEG=[[.35,.5,.4,.3],[.6,.85,.5,0],[.62,.88,.5,0],[.66,.9,.5,0],[.7,.9,.5,0]];
/* ================= GRANADAS E ROJÕES ================= */
const nG=new THREE.SphereGeometry(.07,10,8),nM={casca:new THREE.MeshStandardMaterial({color:0x2c3324,roughness:.6,metalness:.4}),rojao:new THREE.MeshBasicMaterial({color:new THREE.Color(3,.7,.2)}),pulso:new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.6,3)})};
export function nade(by,type,p,v){const m=new THREE.Mesh(nG,nM[type]);G.scene.add(m);G.nades.push({by,type,pos:p.clone(),vel:v,t:type==='rojao'?2.1:1.25,m,b:0})}
export function explode(p,by,type,r=6.2,dm=150){
 const o=p.clone().add(V(0,.35,0));if(type==='pulso'){G.fx.explode(p,0x23c5ff,7);G.audio.zap(p);G.audio.boom(p,.35)}else{G.fx.explode(p,0xff7a2e,r);G.audio.boom(p)}
 const pd=G.player.pos.distanceTo(p);G.player.punch(clamp(70-pd*4,0,70));for(const e of new Set([...enemies(by),...(by===G.player?[by]:[])])){if(e.dead)continue;const c=e.pos.clone().add(V(0,e.h*.55,0)),d=c.distanceTo(o);if(d>(type==='pulso'?8:r)||!G.world.los(o,c)&&!G.world.los(o,eye(e)))continue;if(type==='pulso'){if(e===G.player)G.flash=1;else e.stun=3.2;if(by===G.player&&e!==by)G.ui.hitmark('')}else damage(e,dm*(1-d/r*.75)*(e===G.player&&by!==G.player?DIFF[S.diff].dmg+.2:1)*(e===by?.7:1),by,'rojao',false,p)}}
function barrage(by){for(let i=0;i<14;i++)G.later(.6+i*.28,()=>{const E=enemies(by).filter(e=>!e.dead),b=G.mapDef.bounds,t=E.length&&Math.random()<.8?pick(E).pos:V(rnd(b.x0,b.x1),0,rnd(b.z0,b.z1)),x=t.x+rnd(-3,3),z=t.z+rnd(-3,3),o=V(x,30,z),h=G.world.ray(o,V(0,-1,0),60);if(!h)return;const y=30-h.t;G.audio.whistle(V(x,y+6,z));G.rockets.push({x,z,y:36,gy:y,by})})}
export function updateNades(dt){
 for(const n of[...G.nades]){n.t-=dt;n.vel.y-=16*dt;const sp=n.vel.length();if(sp>.05){const d=n.vel.clone().divideScalar(sp),h=G.world.ray(n.pos,d,sp*dt+.08);if(h){n.vel.addScaledVector(h.n,-1.45*n.vel.dot(h.n)).multiplyScalar(.62);if(n.b++<4)G.audio.click(0,1700,.35,n.pos)}else n.pos.addScaledVector(n.vel,dt)}n.m.position.copy(n.pos);if(Math.random()<.7)G.fx.sparks(n.pos,null,n.type==='rojao'?0xff8a3a:0x3ac5ff,1,1.2,.03);if(n.t<=0||n.pos.y<-5){G.scene.remove(n.m);G.nades.splice(G.nades.indexOf(n),1);if(n.pos.y>-4)explode(n.pos,n.by,n.type)}}
 for(const r of[...G.rockets]){r.y-=34*dt;const p=V(r.x,Math.max(r.y,r.gy),r.z);G.fx.sparks(p,null,0xff9a40,4,2,.06);if(r.y<=r.gy+.1){G.rockets.splice(G.rockets.indexOf(r),1);explode(V(r.x,r.gy+.1,r.z),r.by,'rojao',5.2,170)}}}
/* ================= BOTS ================= */
// cada bot com um operador diferente do seu
export const botOps=()=>{const o=Object.keys(OPS),k=o.indexOf(S.op);return[1,2,3,4,5].map(i=>o[(k+i)%o.length])};
const real0=b=>Math.hypot(b.vel.x,b.vel.z);
export class Bot{
 constructor(i){const ops=botOps();this.name=NAMES[i];this.op=ops[i];this.w=['kova','vespa','trovao','jequi','brasa'][i];const ids=Object.keys(SKINS);this.pos=V(0,-50,0);this.vel=V();this.h=1.8;this.kills=this.deaths=this.score=this.streak=0;this.ch=new Character(this.op,'original',this.w,Math.random()<.35?'fabrica':pick(ids));G.scene.add(this.ch.root);this.dead=true;this.respawn=.3+i*.35;this.yaw=0;this.pitch=0;this.think=i*.03;this.i=i;this.path=null;this.fear=0}
 spawn(){this.pos.copy(pickSpawn(this));this.vel.set(0,0,0);this.hp=100;this.dead=false;this.prot=.6;this.h=1.8;this.crouch=0;this.ch.revive();this.path=null;this.tgt=null;this.track=0;this.last=null;this.ammo=WEAPONS[this.w].mag;this.rl=0;this.rlN=0;this.cool=.5;this.burst=0;this.pause=0;this.stun=0;this.stuck=0;this.grounded=true;this.step=0;this.mant=null;this.slide=0;this.hadT=false;this.nadeCd=rnd(6,20);this.yaw=rnd(6.28);}
 onDeath(by,wid,head){this.respawn=3.2+rnd(1);const f=by&&by!==this?this.pos.clone().sub(by.pos).setY(0).normalize():V(rnd(-1,1),0,rnd(-1,1)),W=WEAPONS[wid],bl=wid==='rojao';this.ch.die(this.vel,f.multiplyScalar(bl?6:W?.pellets?5.5:W?.scope?5:wid==='faca'?3:2.6).setY(bl?5.5:.7),head,this);G.fx.burst(this.pos.clone().add(V(0,1.1,0)));G.audio.death(this.pos);this.free()}
 free(){if(this.token){G.tokens--;this.token=false}}
 alert(by){if(by&&by!==this&&by.pos){this.last=by.pos.clone();this.lastT=G.time;this.alertT=G.time;if(!this.tgt){this.path=null;this.lookAt=by.pos.clone()}}}
 hear(a){if(Math.random()<.35&&!this.tgt){this.last=a.pos.clone().add(V(rnd(-4,4),0,rnd(-4,4)));this.lastT=G.time}}
 goal(){const N=G.world,D=DIFF[S.diff];if(this.last&&G.time-this.lastT<9){const p=this.last;this.last=null;return p}const e=pick(enemies(this).filter(x=>!x.dead));if(e&&Math.random()<.55*D.see){const c=N.good.filter(n=>{const d=Math.hypot(n.x-e.pos.x,n.z-e.pos.z);return d>4&&d<16});if(c.length)return pick(c)}return pick(N.good)}
 see(){const D=DIFF[S.diff],o=eye(this);let best=null,bd=Math.min(75,1.7/(G.mapDef.fogD*S.fogAmt+.001))*D.see;for(const e of enemies(this)){if(e.dead||e.prot>.3)continue;const d=e.pos.distanceTo(this.pos);if(d>bd)continue;const a=Math.atan2(-(e.pos.x-this.pos.x),-(e.pos.z-this.pos.z)),da=Math.abs(Math.atan2(Math.sin(a-this.yaw),Math.cos(a-this.yaw)));if(da>1.05&&d>3.5&&!(G.time-(this.alertT||-9)<1.5)&&e!==this.tgt)continue;const c=e.pos.clone();c.y+=e.h*.6;if(G.world.los(o,eye(e))||G.world.los(o,c)){best=e;bd=d}}return best}
 update(dt){
  const c=this.ch,D=DIFF[S.diff],W=WEAPONS[this.w];if(this.dead){if(c.dead)c.update(dt,{});this.respawn-=dt;if(this.respawn<=0&&!G.over)this.spawn();return}
  this.prot=Math.max(0,this.prot-dt);this.think-=dt;this.cool-=dt;this.nadeCd-=dt;if(this.stun>0){this.stun-=dt;c.face('tonto')}
  if(G.time-(this.lastHurt||-9)>6&&this.hp<100)this.hp=Math.min(100,this.hp+dt*25);
  if(this.think<=0){this.think=.12+rnd(.06);const t=this.stun>0?null:this.see();if(t){if(t!==this.tgt){this.tgt=t;this.track=0;this.react=D.react*rnd(.75,1.35)}this.last=t.pos.clone();this.lastT=G.time;this.lost=0}else if(this.tgt){this.lost=(this.lost||0)+.15;if(this.lost>.5){this.tgt=null;this.path=null;this.free()}}
   if(this.tgt&&!this.token&&G.tokens<D.tok){this.token=true;G.tokens++}}
  if(this.rlN>0){this.rlN-=dt;if(this.rlN<=0){this.rl=W.reload*(W.shell?W.mag:1.15);c.reload(W.shell?W.reload:this.rl,true,W.shell?W.mag:0)}}if(this.rl>0){this.rl-=dt;if(this.rl<=0)this.ammo=W.mag}
  const T=this.tgt;let sp=0,mx=0,mz=0;const dT=T?T.pos.distanceTo(this.pos):99;
  // caminho
  if(this.stun<=0){if(!this.path||this.pi>=this.path.length){let g;if(T){const ideal=this.w==='trovao'?5:this.w==='vespa'?10:18;const near=G.world.good.filter(n=>{const d=Math.hypot(n.x-this.pos.x,n.z-this.pos.z);if(d<1.5||d>6||Math.abs(n.y-this.pos.y)>1.3)return false;return true});let bs=-1e9;for(let i=0;i<7&&near.length;i++){const n=pick(near),d=Math.hypot(n.x-T.pos.x,n.z-T.pos.z),s=-Math.abs(d-ideal)+rnd(7);if(s>bs){bs=s;g=n}}this.pathT=rnd(.8,1.7)}else{g=this.goal();this.pathT=14}
    this.path=g?G.world.path(this.pos,g):null;this.pi=1;if(this.path&&this.path.length<2)this.path=null}
   if(this.path){this.pathT-=dt;if(this.pathT<=0)this.path=null;else{const n=this.path[this.pi];if(n){mx=n.x-this.pos.x;mz=n.z-this.pos.z;const d=Math.hypot(mx,mz);if(d<.32){this.pi++}if(d>.01){mx/=d;mz/=d;sp=(T?3.1:this.last?5.6:4.5)*W.move}}}}
   if(T&&this.strafeHold>G.time)sp=0;else if(T&&Math.random()<dt*.35&&dT>12)this.strafeHold=G.time+rnd(.5,1.3)}
  for(const b of G.bots)if(b!==this&&!b.dead){const x=this.pos.x-b.pos.x,z=this.pos.z-b.pos.z,d=Math.hypot(x,z);if(d<.8&&d>.01&&Math.abs(b.pos.y-this.pos.y)<1.5){mx+=x/d*.5;mz+=z/d*.5}}
  this.slide=Math.max(0,(this.slide||0)-dt);if(T&&!this.hadT&&real0(this)>4.2&&this.grounded&&Math.random()<.3+S.diff*.12){this.slide=.7;const v=Math.hypot(this.vel.x,this.vel.z);this.vel.x*=7.6/v;this.vel.z*=7.6/v}this.hadT=!!T;this.crouch=this.slide>0||T&&this.strafeHold>G.time&&this.i%2?1:0;this.h=damp(this.h,this.slide>0?1.15:this.crouch?1.42:1.8,10,dt);
  if(T&&this.grounded&&!this.mant&&this.slide<=0&&this.track>.4&&sp>1&&Math.random()<dt*(.1+S.diff*.12)){this.vel.y=6.2;this.grounded=false}
  if(!this.mant&&this.grounded&&this.path&&this.path[this.pi]&&this.path[this.pi].y-this.pos.y>.6){const n=this.path[this.pi],d=Math.hypot(n.x-this.pos.x,n.z-this.pos.z)||1,L=G.world.ledge(this.pos,(n.x-this.pos.x)/d,(n.z-this.pos.z)/d,1.6,.5);if(L)startMantle(this,L)}
  // atravessa janelas e muretas no caminho
  if(!this.mant&&this.grounded&&this.path&&this.pi>0){const a=this.path[this.pi-1],n=this.path[this.pi];if(a&&n&&G.world.vault.has(a.id*65536+n.id)){const x=n.x-this.pos.x,z=n.z-this.pos.z,d=Math.hypot(x,z)||1,L=G.world.ledge(this.pos,x/d,z/d,1.6,.55);if(L&&L.over){startMantle(this,L);this.slide=0}}}
  if(this.slide>0){this.vel.x*=1-1.5*dt;this.vel.z*=1-1.5*dt}else if(this.grounded){const a=sp>.5?7:10;this.vel.x=damp(this.vel.x,mx*sp,a,dt);this.vel.z=damp(this.vel.z,mz*sp,a,dt)}this.vel.y-=GR*(this.vel.y<0?1.28:1)*dt;const ox=this.pos.x,oz=this.pos.z,wasG=this.grounded,vy0=this.vel.y;if(this.mant)stepMantle(this,dt);else G.world.move(this,this.vel.x*dt,this.vel.y*dt,this.vel.z*dt);if(!wasG&&this.grounded&&vy0<-3)c.landed(-vy0/12);const real=Math.hypot(this.pos.x-ox,this.pos.z-oz)/Math.max(dt,.001);
  if(sp>1&&real<.5&&!this.mant&&this.slide<=0){this.stuck+=dt;if(this.stuck>.6){this.stuck=0;this.path=null;const n=G.world.nearNode(this.pos);if(n&&Math.random()<.5&&!G.world.hit(n.x,n.y+.01,n.z,1.75)){this.pos.x=lerp(this.pos.x,n.x,.5);this.pos.z=lerp(this.pos.z,n.z,.5);if(G.world.hit(this.pos.x,this.pos.y,this.pos.z,1.7))this.pos.set(n.x,n.y+.02,n.z)}}}else this.stuck=0;if(this.pos.y<-6){this.spawn();return}
  // olhar e atirar
  let ty=this.yaw,tp=0;if(T){const e=eye(this),k=T.pos.clone();k.y+=T.h*.68;k.sub(e);ty=Math.atan2(-k.x,-k.z);tp=Math.atan2(k.y,Math.hypot(k.x,k.z))}else if(G.time-(this.alertT||-9)<1.2&&this.lookAt){ty=Math.atan2(-(this.lookAt.x-this.pos.x),-(this.lookAt.z-this.pos.z))}else if(sp>.5)ty=Math.atan2(-mx,-mz);if(this.stun>0){ty=this.yaw+Math.sin(G.time*9)*.5;tp=-.4}
  let dy=Math.atan2(Math.sin(ty-this.yaw),Math.cos(ty-this.yaw));this.yaw+=dy*(1-Math.exp(-(T?11:6.5)*dt));this.pitch=damp(this.pitch,tp,10,dt);
  if(T){this.track+=dt;if(this.nadeCd<0&&dT>9&&dT<26&&this.token){this.nadeCd=rnd(16,34);const e=eye(this),k=T.pos.clone().sub(e),t=Math.max(.7,dT/14);nade(this,'rojao',e,V(k.x/t,k.y/t+8*t,k.z/t).multiplyScalar(.93));this.cool=.8}
   if(this.rl<=0&&!(this.rlN>0)&&this.token&&this.track>this.react&&Math.abs(dy)<.3&&this.cool<=0&&!G.over&&!(this.w==='trovao'&&dT>17)){if(this.pause>0)this.pause-=dt;else{if(this.burst<=0)this.burst=W.auto?Math.ceil(rnd(3,8)):1;this.fire(T,W,D,dT);if(--this.burst<=0)this.pause=rnd(.22,.7)*(1.5-S.diff*.25)}}c.face(this.stun>0?'tonto':'bravo')}else if(c.fk==='bravo')c.face('ok');
  const f=-Math.sin(this.yaw)*this.vel.x-Math.cos(this.yaw)*this.vel.z,s=Math.cos(this.yaw)*this.vel.x-Math.sin(this.yaw)*this.vel.z;this.step=damp(this.step,0,14,dt);c.root.position.set(this.pos.x,this.pos.y-this.step,this.pos.z);c.root.rotation.y=this.yaw;c.update(dt,{speed:real,fwd:f/(real+.1),side:s/(real+.1),crouch:this.mant?1:this.crouch,pitch:this.pitch,air:!this.grounded&&!this.mant,slide:this.slide>0,mant:this.mant?.t,over:this.mant?.over,ex:this.mant?.hx,ey:this.mant?.hy,ez:this.mant?.hz,armed:!!T||G.time-(this.shotT||-9)<1.5,vy:this.vel.y,yaw:this.yaw,wx:this.pos.x,wy:this.pos.y,wz:this.pos.z});
  if(real>2){this.sd=(this.sd||0)+real*dt;if(this.sd>2.1){this.sd=0;const d=this.pos.distanceTo(G.player.pos);if(d<24)G.audio.step(this.pos,G.mapDef.weather==='snow'?'snow':G.mapDef.sea?'deck':'cobble',.9)}}}
 fire(T,W,D,d){this.cool=60/W.rpm*(W.auto?1.12:1.25);if(--this.ammo<=0)this.rlN=.3;this.shotT=G.time;const o=eye(this),k=T.pos.clone();k.y+=T.h*(Math.random()<.12+S.diff*.05?.92:.62);k.sub(o).normalize();const mz=this.ch.muzzle(V());this.ch.shot();const er=D.err*lerp(1.5,.55,clamp(this.track/2.4,0,1))*(1+Math.hypot(T.vel.x,T.vel.z)*.085)*(d<6?.75:1);
  for(let i=0;i<(W.pellets||1);i++){const a=rnd(6.283),r=(Math.random()+Math.random()-1)*(er+(W.pellets?.04:0)),dir=k.clone(),u=V().crossVectors(dir,UP).normalize(),v=V().crossVectors(u,dir);dir.addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r).normalize();shoot(this,o,dir,this.w,mz,T===G.player?D.dmg:.8)}
  G.fx.flash(mz,0xffa050,26,.06);G.fx.add.emit(mz.x,mz.y,mz.z,0,0,0,3,1.9,.8,1,.42,.06);G.audio.shot(W.snd,this.pos)}
}
