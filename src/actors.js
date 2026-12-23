import * as THREE from 'three';
import {OPS} from './operadores.js';
import {aim,makeSkeleton,body,skinned,P as REST} from './corpo.js';
import {bodyMat,fleshMat,eyeMat,visorMat,SKINS} from './skins.js';
import {makeWeapon,weaponGeo} from './weapons.js';
import {arm,fingers,OPEN,BORDA} from './maos.js';
import {Manejo,mixF} from './recarga.js';
import {G,clamp,damp,smooth,lerp} from './state.js';
export {OPS};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
// roupa completa: id de acabamento veste o corpo todo; sem id fica a roupa original do operador
export function matsFor(op,id,lens){const O=OPS[op],o={cor:{metal:{a:0x3a3d40},...O.cor}},F=SKINS[id]?id:null,m={lens:lens||new THREE.MeshBasicMaterial({color:O.led}),skin:fleshMat(op,O.pele||0xb08060,O.pintura),olho:eyeMat,visor:visorMat(...(O.visor||[0x101418,0x39424a]))};for(const k of['cloth','cloth2','gear','armor','boot','glove','metal','fur','folha'])m[k]=bodyMat(op,o,k,F);return m}
const by=V(),bz=V(),bx=V(),m4=new THREE.Matrix4(),t1=V(),t2=V(),t3=V(),t4=V(),q=Q(),q2=Q(),q3=Q(),eu=new THREE.Euler();
const frame=(out,X,Y)=>{by.copy(Y).normalize();bx.copy(X).addScaledVector(by,-X.dot(by)).normalize();bz.crossVectors(bx,by);return out.setFromRotationMatrix(m4.makeBasis(bx,by,bz))};
/* Ragdoll: 15 massas ligadas por hastes (integração de Verlet), com limites de junta e colisão nas caixas do mapa.
   0 quadril 1 pescoço 2 cabeça 3/4 ombros 5/6 cotovelos 7/8 pulsos 9/10 coxas 11/12 joelhos 13/14 tornozelos */
const RAD=[.12,.13,.105,.07,.07,.05,.05,.045,.045,.09,.09,.06,.06,.06,.06],MASS=[.7,.6,1.1,.8,.8,1.6,1.6,2.2,2.2,.8,.8,1.2,1.2,1.7,1.7];
class Ragdoll{
 constructor(D,vel,imp,head){const w=(n,x=0,y=0,z=0)=>D.B[n].localToWorld(V(x,y,z));D.root.updateMatrixWorld(true);
  this.p=[w('hips'),w('neck'),w('head',0,.12,-.01),w('uarmL'),w('uarmR'),w('farmL'),w('farmR'),w('handL'),w('handR'),w('thighL'),w('thighR'),w('shinL'),w('shinR'),w('footL'),w('footR')];
  this.c=[];const L=(i,j,k=1,mn=0)=>this.c.push([i,j,mn||this.p[i].distanceTo(this.p[j]),k,!!mn]);const T=[0,1,3,4,9,10];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)L(T[i],T[j],T[i]<9&&T[j]<9||T[i]>8?1:.75);
  L(1,2);L(2,3,.55);L(2,4,.55);L(2,0,1,.5);for(const s of[0,1]){L(3+s,5+s);L(5+s,7+s);L(9+s,11+s);L(11+s,13+s);L(3+s,7+s,1,.24);L(9+s,13+s,1,.36);L(7+s,0,1,.17)}L(11,12,1,.15);L(13,14,1,.13);
  const S=1/120,tw=(Math.random()-.5)*2.4,rx=t1.copy(this.p[4]).sub(this.p[3]).normalize().clone();
  this.o=this.p.map((p,i)=>{const k=[.75,1.05,head?2.1:.85,1,1,.7,.7,.45,.45,.6,.6,.25,.25,.05,.05][i],v=vel.clone().addScaledVector(imp,k),side=(p.x-this.p[1].x)*rx.x+(p.z-this.p[1].z)*rx.z;v.x+=-rx.z*side*tw*4;v.z+=rx.x*side*tw*4;return p.clone().addScaledVector(v,-S)});
  this.t=0;this.acc=0;this.near=[];this.nt=0;this.hits=0;this.still=0;
  this.f0={L:D.M.L.f,R:D.M.R.f};
  // a arma cai separada do corpo
  const g=D.weapon;D.root.attach(g);this.g=g;this.gp=g.getWorldPosition(V());this.gv=vel.clone().multiplyScalar(.7).addScaledVector(imp,.25).add(V(Math.random()-.5,1.4,Math.random()-.5));this.gs=V(Math.random()*5-2.5,Math.random()*6-3,Math.random()*5-2.5);this.gq=g.getWorldQuaternion(Q())}
 col(p,o,r){for(const b of this.near){const x0=b.x0-r,x1=b.x1+r,y0=b.y0-r,y1=b.y1+r,z0=b.z0-r,z1=b.z1+r;if(p.x<=x0||p.x>=x1||p.y<=y0||p.y>=y1||p.z<=z0||p.z>=z1)continue;const d=[p.x-x0,x1-p.x,p.y-y0,(y1-p.y)*(o.y>=b.y1-.02?.2:1),p.z-z0,z1-p.z];let k=0;for(let i=1;i<6;i++)if(d[i]<d[k])k=i;
   const vx=p.x-o.x,vy=p.y-o.y,vz=p.z-o.z;if(k<2){p.x=k?x1:x0;o.x=p.x+vx*.15;o.y=p.y-vy*.8;o.z=p.z-vz*.8}else if(k<4){p.y=k===3?y1:y0;o.y=p.y+vy*.18;const f=k===3?.62:.9;o.x=p.x-vx*f;o.z=p.z-vz*f;if(vy<-.022)this.thud=Math.max(this.thud||0,-vy)}else{p.z=k===5?z1:z0;o.z=p.z+vz*.15;o.x=p.x-vx*.8;o.y=p.y-vy*.8}}}
 step(){const S=1/120,P=this.p,O=this.o;let e=0;for(let i=0;i<15;i++){const p=P[i],o=O[i],x=p.x,y=p.y,z=p.z;p.x+=(x-o.x)*.996;p.y+=(y-o.y)*.996-17*S*S;p.z+=(z-o.z)*.996;o.set(x,y,z)}
  for(let k=0;k<7;k++){for(const[i,j,l,s,mn]of this.c){const a=P[i],b=P[j],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=Math.sqrt(x*x+y*y+z*z)||1e-6;if(mn&&d>=l)continue;const m=MASS[i]+MASS[j],f=(d-l)/d*s/m,u=f*MASS[i],v=f*MASS[j];a.x+=x*u;a.y+=y*u;a.z+=z*u;b.x-=x*v;b.y-=y*v;b.z-=z*v}
   // joelho só dobra para a frente e cotovelo para trás
   if(k===2||k===5){t1.copy(P[4]).sub(P[3]);t2.copy(P[1]).sub(P[0]);t3.crossVectors(t2,t1).normalize();for(const[a,h,b,sg]of[[9,11,13,1],[10,12,14,1],[3,5,7,-1],[4,6,8,-1]]){const n=((P[h].x*2-P[a].x-P[b].x)*t3.x+(P[h].y*2-P[a].y-P[b].y)*t3.y+(P[h].z*2-P[a].z-P[b].z)*t3.z)*.5*sg;if(n<.01){const c=(.01-n)*.4*sg;P[h].addScaledVector(t3,c);P[a].addScaledVector(t3,-c*.25);P[b].addScaledVector(t3,-c*.6)}}}
   if(k%2===0)for(let i=0;i<15;i++)this.col(P[i],O[i],RAD[i])}
  const L=this.lp??=P.map(p=>p.clone());for(let i=0;i<15;i++){e+=L[i].distanceTo(P[i]);L[i].copy(P[i])}this.e=e}
 update(dt,D){this.t+=dt;this.nt-=dt;if(this.nt<=0){this.nt=.25;const c=this.p[0];this.near=G.world.boxes.filter(b=>b.x0<c.x+3&&b.x1>c.x-3&&b.z0<c.z+3&&b.z1>c.z-3&&b.y0<c.y+3&&b.y1>c.y-7)}
  if(this.still<.5){this.acc=Math.min(.05,this.acc+dt);while(this.acc>=1/120){this.step();this.acc-=1/120}this.still=this.t>1&&this.e<.006?this.still+dt:0;if(this.thud&&this.hits<3&&this.t-(this.lt||0)>.16){this.lt=this.t;this.hits++;G.audio?.fx('corpo',this.p[0],Math.min(1,this.thud*16),.05)}this.thud=0}
  this.pose(D);const g=this.g,p=this.gp,v=this.gv;if(!this.gd){v.y-=17*dt;const q0=V(p.x+v.x*dt,p.y+v.y*dt,p.z+v.z*dt),h=this.near.find(b=>q0.x>b.x0-.04&&q0.x<b.x1+.04&&q0.y>b.y0-.035&&q0.y<b.y1+.035&&q0.z>b.z0-.04&&q0.z<b.z1+.04);if(h){if(p.y>=h.y1-.02){if(v.y<-1.2)G.audio?.click(0,1500,.3,p);p.y=h.y1+.036;v.y*=-.28;v.x*=.6;v.z*=.6;this.gs.multiplyScalar(.45);if(Math.abs(v.y)<.5)this.gd=1}else{v.x*=-.3;v.z*=-.3}}else p.copy(q0);eu.set(this.gs.x*dt,this.gs.y*dt,this.gs.z*dt);this.gq.premultiply(q.setFromEuler(eu))}
  else{// assenta deitada de lado
   bx.set(1,0,0).applyQuaternion(this.gq);const a=bx.y<0?-1:1;q.setFromUnitVectors(bx,V(0,a,0));q2.identity().slerp(q,1-Math.exp(-12*dt));this.gq.premultiply(q2)}
  D.root.updateMatrixWorld();g.position.copy(D.root.worldToLocal(t1.copy(p)));g.quaternion.copy(q.copy(D.root.quaternion).invert()).multiply(this.gq)}
 pose(D){const P=this.p,B=D.B,ir=q3.copy(D.root.quaternion).invert(),X=t1,Y=t2,qh=Q(),qc=Q(),ql=Q(),qf=Q(),loc=(b,par,w)=>b.quaternion.copy(q.copy(par).invert()).multiply(w);
  Y.copy(P[1]).sub(P[0]);frame(qh,X.copy(P[10]).sub(P[9]),Y);frame(qc,X.copy(P[4]).sub(P[3]),Y);B.hips.position.copy(P[0]).sub(D.root.position).applyQuaternion(ir);B.hips.quaternion.copy(ir).multiply(qh);q2.copy(qh).invert().multiply(qc);B.torso.quaternion.identity().slerp(q2,.45);B.chest.quaternion.copy(q.copy(B.torso.quaternion).invert()).multiply(q2);
  frame(ql,X,Y.copy(P[2]).sub(P[1]));q2.copy(qc).invert().multiply(ql);B.neck.quaternion.identity().slerp(q2,.5);B.head.quaternion.copy(q.copy(B.neck.quaternion).invert()).multiply(q2);const F=V(0,0,-1).applyQuaternion(qc),Fh=V(0,0,-1).applyQuaternion(qh),k=clamp(this.t*3,0,1);
  for(const[i,s]of[[0,'L'],[1,'R']]){const u=t3.copy(P[5+i]).sub(P[3+i]).clone(),f=t4.copy(P[7+i]).sub(P[5+i]).clone(),un=u.clone().normalize(),pu=f.clone().addScaledVector(un,-f.dot(un));if(pu.length()<.05)pu.copy(F);B['clav'+s].quaternion.identity();aim(ql,u,pu);loc(B['uarm'+s],qc,ql);const fn=f.clone().normalize(),pf=pu.clone().addScaledVector(fn,-pu.dot(fn));aim(qf,f,pf);loc(B['farm'+s],ql,qf);B['ftw'+s].quaternion.identity();B['hand'+s].quaternion.slerp(q.identity(),k);if(k<1||!this.fd)fingers(B,s,this.f0[s],SOLTA,k);
   aim(ql,t3.copy(P[11+i]).sub(P[9+i]),Fh);loc(B['thigh'+s],qh,ql);aim(qf,t3.copy(P[13+i]).sub(P[11+i]),Fh);loc(B['shin'+s],ql,qf);B['foot'+s].quaternion.setFromEuler(eu.set(-.5,i?-.15:.15,0));B['toe'+s].quaternion.identity()}this.fd=k>=1}
}
const SOLTA=[[.15,.3,.25,0],[.35,.5,.3,0],[.4,.55,.35,0],[.45,.6,.35,0],[.5,.6,.35,0]];
/* Medidas da pose de repouso usadas pela cinemática */
const O_T=V(0,.10,0),O_C=V(0,.17,0),O_N=V(0,.275,.012),CL={L:V(-.03,.235,0),R:V(.03,.235,0)},SH={L:V(-.155,-.015,.005),R:V(.155,-.015,.005)},LT=.43,LS=.42,ANK=REST.ank.y;
// coronha encostada no ombro: ponto da arma que toca o corpo
const BUTT={brasa:[0,-.005,.282],kova:[0,-.05,.352],vespa:[0,.0,.286],trovao:[0,-.045,.35],garoa:[0,-.045,.35],jequi:[0,-.025,.32],caiman:[0,-.02,.29],sabia:[0,-.02,.29],mako:[0,0,.282]};
export class Character{
 constructor(op,skin,weapon,wskin){this.op=op;this.lens=new THREE.MeshBasicMaterial();this.lensC=new THREE.Color(OPS[op].led);const M=matsFor(op,skin,this.lens);this.root=new THREE.Group();const S=this.S=makeSkeleton(),B=this.B=S.B,L=body(op);this.root.add(B.hips);
  this.perto=skinned(L.corpo,M,S,this.root);this.longe=skinned(L.longe,M,S,this.root);for(const m of this.longe)m.visible=false;this.lod=0;this.face('ok');
  this.hold=new THREE.Group();this.root.add(this.hold);this.M=new Manejo();this.setWeapon(weapon,wskin);this.cp=[0,0,0,0,0,0];this.ph=Math.random();this.dead=0;this.reset()}
 reset(){this.crouch=0;this.spd=0;this.recoil=0;this.md=[0,-1];this.air=0;this.sl=0;this.mn=0;this.aw=1;this.ld=0;this.landV=0;this.fr=[0,0,0];this.fv=[0,0,0];this.ln=[0,0];this.lv=[0,0];this.fp=null;this.hg=0;this.M.set(this.wid,this.weapon)}
 setWeapon(id,skin){this.hold.clear();this.wid=id;this.weapon=makeWeapon(id,skin,true);this.hold.add(this.weapon);this.info=weaponGeo(id).info;this.M.set(id,this.weapon)}
 reload(d,vazio,tiros){this.rd=d;this.rn=tiros||0;this.M.start(tiros?'cartucho':vazio?'vazio':'tat',d)}
 shot(){this.recoil=1;this.M.shot();if(this.M.has('ciclo'))this.M.start('ciclo')}
 // o brilho das lentes indica o estado
 face(k){if(this.fk===k)return;this.fk=k;this.lens.color.copy(this.lensC).multiplyScalar({ok:.9,bravo:2.1,x:.015,tonto:.12}[k]??.9)}
 landed(i){this.landV+=clamp(i,0,1.6)*2.6}
 // reação ao tiro: mola no tronco empurrada na direção da bala
 flinch(from,a,dm,head){if(!from||!a)return;const x=a.pos.x-from.x,z=a.pos.z-from.z,l=Math.hypot(x,z)||1,c=Math.cos(a.yaw),s=Math.sin(a.yaw),lx=(x*c-z*s)/l,lz=(x*s+z*c)/l,k=clamp(dm/34,.4,2)*(head?1.5:1);this.fv[0]+=lz*4.6*k;this.fv[2]-=lx*4.6*k;this.fv[1]+=(Math.random()-.5)*5*k}
 setLod(far){if(far===this.lod)return;this.lod=far;for(const m of this.perto)m.visible=!far;for(const m of this.longe)m.visible=!!far}
 update(dt,s){
  const D=this,B=D.B;if(G.cam&&G.world&&s.wx!==undefined){const d=G.cam.position.distanceTo(D.root.position)*G.cam.fov/60;D.setLod(d>(D.lod?12:14)?1:0)}
  if(D.dead>0){D.dead+=dt;D.rag?.update(dt,D);D.cape(dt,0,0,0,0);return}
  D.spd=damp(D.spd,s.speed||0,14,dt);D.crouch=damp(D.crouch,s.crouch||0,11,dt);D.air=damp(D.air,s.air?1:0,s.air?12:18,dt);D.le=damp(D.le||0,s.lean||0,10,dt);D.sl=damp(D.sl,s.slide?1:0,11,dt);D.mn=damp(D.mn,s.mant!==undefined?1:0,16,dt);D.aw=damp(D.aw,s.armed===false&&D.spd>1.2&&!D.M.busy?0:1,9,dt);
  const v=D.spd,run=clamp((v-1.5)/4,0,1),c=D.crouch*(1-D.sl),w=smooth(.25,1.1,v)*(1-D.air)*(1-D.sl)*(1-D.mn),L=lerp(.5,1.02,clamp(v/5.6,0,1))*(1-c*.25),duty=lerp(.62,.38,run),Pi=!!D.info.pistol;
  // direção do passo no espaço do corpo
  {const x=s.side||0,z=-(s.fwd||0),l=Math.hypot(x,z);if(l>.2&&v>.3){D.md[0]=damp(D.md[0],x/l,12,dt);D.md[1]=damp(D.md[1],z/l,12,dt)}}
  const rate=v*duty/L;D.ph=(D.ph+dt*rate)%1; // cadência casada com a velocidade
  const vx=(s.side||0)*v,vz=-(s.fwd||0)*v;for(const[i,n]of[[0,vx],[1,vz]]){const a=clamp((n-D.lv[i])/Math.max(dt,.004),-30,30);D.ln[i]=damp(D.ln[i],a,7,dt);D.lv[i]=n}
  const n=Math.max(1,Math.ceil(dt/.01)),h=dt/n;for(let i=0;i<n;i++){D.landV+=(-170*D.ld-19*D.landV)*h;D.ld+=D.landV*h;for(let k=0;k<3;k++){D.fv[k]+=(-150*D.fr[k]-15*D.fv[k])*h;D.fr[k]+=D.fv[k]*h}}
  const cw=Math.cos(D.ph*12.566),sg=Math.sin(D.ph*6.283),br=Math.sin(G.time*1.9+D.lensC.r*9)*.006,W=D.aw*(1-D.mn);
  let hy=.915-c*.34-run*.045*w-cw*lerp(.012,.028,run)*w-clamp(D.ld,-.05,.3)+D.hg*(1-D.air);hy=lerp(hy,.36,D.sl);
  // quadril: gira para a base de tiro (pé esquerdo à frente) e acompanha a passada
  const base=(Pi?-.06:D.wid==='trovao'?-.56:-.40)*W*(1-D.sl*.5),bk=D.md[1]>.35?-1:1,tw=clamp(D.md[0]*-.55*bk,-.6,.6)*w;
  B.hips.position.set(-sg*.018*w,hy,D.sl*.12+c*.04);const hx=-run*.12*w*(D.md[1]<0?1:-.5)+clamp(D.ln[1]*.007,-.13,.13)+D.sl*.42-D.mn*.25-c*.18;
  B.hips.quaternion.setFromEuler(eu.set(hx,tw+base*.62*(1-w*.5)+sg*.1*w,clamp(-D.ln[0]*.006,-.1,.1)+sg*.03*w,'YXZ'));
  // tronco: metade da curva na lombar, metade no peito
  const p=clamp(s.pitch||0,-1.2,1.2),qH=B.hips.quaternion,qC=D.qC??=Q(),pT=D.pT??=V(),pC=D.pC??=V();
  qC.setFromEuler(eu.set(p*.5-.07-run*.13*w*(D.md[1]<0?1:-.3)-c*.2-D.sl*.05-D.mn*.2+br+D.fr[0]*.32,base-sg*.09*w+D.fr[1]*.2,D.fr[2]*.32+D.le*.36,'YXZ'));
  q2.copy(qH).invert().multiply(qC);B.torso.quaternion.identity().slerp(q2,.45);B.chest.quaternion.copy(q.copy(B.torso.quaternion).invert()).multiply(q2);
  pT.copy(O_T).applyQuaternion(qH).add(B.hips.position);pC.copy(O_C).applyQuaternion(q.copy(qH).multiply(B.torso.quaternion)).add(pT);
  // cabeça olha para onde a arma aponta e encosta o rosto na coronha
  q2.setFromEuler(eu.set(p*.92-.05*W+D.fr[0]*.35,sg*.03*w+D.fr[1]*.3,(Pi?0:-.13*W)+D.fr[2]*.4+D.le*.3,'YXZ'));q3.copy(qC).invert().multiply(q2);B.neck.quaternion.identity().slerp(q3,.45);B.head.quaternion.copy(q.copy(B.neck.quaternion).invert()).multiply(q3);
  D.pernas(dt,s,{v,run,c,w,L,duty,rate,hy,vx,vz});
  // arma: apoiada no ombro, em prontidão baixa ou recolhida na escalada
  D.recoil=damp(D.recoil,0,14,dt);const M=D.M;if(D.rn&&M.busy&&M.t>=1){if(--D.rn>0)M.start('cartucho',D.rd);else M.stop()}M.update(dt);const T=M.T,H=D.hold,wq=H.quaternion,wp=H.position,b=BUTT[D.wid],k3=.62;
  q2.setFromEuler(eu.set(p+D.recoil*.05+T[0]*k3+D.fr[0]*.2,T[1]*k3+sg*.012*w,T[2]*k3+D.le*.3,'YXZ'));
  if(Pi)t1.set(.0,.235,-.40).applyQuaternion(q.setFromEuler(eu.set(p*.85,0,0))).add(t2.copy(pC)).add(t3.set(T[3],T[4],T[5]+D.recoil*.03));else{t1.set(.128,.205,-.112).applyQuaternion(qC).add(pC);t1.sub(t2.set(...b).applyQuaternion(q2)).add(t3.set(T[3]*.5,T[4],T[5]*.5+D.recoil*.022))}
  wp.copy(t1);wq.copy(q2);
  if(W<.999){const r=1-W,m=D.mn;q3.copy(qC).multiply(q.setFromEuler(eu.set(lerp(-.52,.7,m)+Math.abs(sg)*.03*run,lerp(Pi?.25:.72,.1,m)+sg*.07*w,lerp(.12,-.35,m),'YXZ')));t2.set(lerp(Pi?.06:.1,.2,m),lerp(Pi?.02:.03,.02,m)+cw*.012*run*w,lerp(Pi?-.3:-.24,-.2,m)).applyQuaternion(qC).add(pC);wp.lerp(t2,smooth(0,1,r));wq.slerp(q3,smooth(0,1,r))}
  for(const k of['R','L']){const S1=k==='R'?1:-1,g=M[k],hp=t1.copy(g.p).applyQuaternion(wq).add(wp),hq=q3.copy(wq).multiply(g.q);let F=g.f,pole=t4.set(S1>0?.8:-.42,-1,S1>0?.18:.02).applyQuaternion(qC);
   // mão esquerda espalmada na beirada enquanto o corpo sobe
   if(k==='L'&&D.mn>.02&&s.ex!==undefined){const dx=s.ex-s.wx,dz=s.ez-s.wz,yw=s.yaw,cy=Math.cos(yw),sy=Math.sin(yw),lx=dx*cy-dz*sy-.16,lz=dx*sy+dz*cy,u=clamp(D.mn*1.25,0,1)*(1-smooth(.72,1,s.mant??1))*(1-smooth(.0,.3,lz));const pq=PALMA(q);t2.set(lx,s.ey-s.wy+.032,lz+.045);hp.lerp(t2,u);hq.slerp(pq,u);F=mixF(F,BORDA,u);pole.lerp(t3.set(-.7,.1,.6),u)}
   D.braco(k,hp,hq,pole);fingers(B,k,F)}
  D.cape(dt,vz,vx,s.vy||0,hx)}
 // ombro acompanha a mão quando o alvo está longe, depois resolve o braço
 braco(k,hp,hq,pole){const B=this.B,qC=this.qC,ca=bx.copy(CL[k]).applyQuaternion(qC).add(this.pC).clone(),s0=SH[k],cq=B['clav'+k].quaternion,sh=V().copy(s0).applyQuaternion(qC).add(ca),d=sh.distanceTo(hp),ex=clamp(d-.47,0,.1);cq.identity();
  if(ex>0){const a=hp.clone().sub(sh).normalize().multiplyScalar(ex*1.15).applyQuaternion(q.copy(qC).invert()).add(s0).normalize();cq.setFromUnitVectors(s0.clone().normalize(),a);sh.copy(s0).applyQuaternion(cq).applyQuaternion(qC).add(ca)}
  this['e'+k]=Math.max(0,sh.distanceTo(hp)-.5435);arm(B,k,sh,Q().copy(qC).multiply(cq),hp,hq,pole)}
 /* pernas: cada pé fica travado no chão durante o apoio e só anda no balanço */
 pernas(dt,s,{v,run,c,w,L,duty,rate,hy,vx,vz}){const D=this,B=D.B,yw=s.yaw||0,cy=Math.cos(yw),sy=Math.sin(yw),live=s.wx!==undefined&&!!G.world,ry=D.root.position.y,qH=B.hips.quaternion,pH=B.hips.position,Pi=!!D.info.pistol,
   gnd=(wx,wz)=>{if(!live)return 0;const t=G.world.topIn(wx,ry-.42,wz,.92,.05)-ry;return t>-.45&&t<.5?t:0};
  if(!D.fp)D.fp=[0,1].map(()=>({x:0,z:0,y:0,yaw:yw,n:0,t:1,sw:0}));let low=0;
  for(const i of[0,1]){const k=i?'R':'L',sd=i?1:-1,f=D.fp[i],P=(D.ph+i*.5)%1,st=1-D.sl;
   // apoio parado: base de tiro, pé esquerdo à frente
   const rx=sd*(.12+c*.05),rz=(i?.13:-.12)*(1+c*.9)*(Pi?.5:1),ro=(i?-.42:.10)*(Pi?.5:1),TW=(lx,lz)=>[(s.wx||0)+cy*lx+sy*lz,(s.wz||0)-sy*lx+cy*lz];let lift=0,pt=0,fy;
   if(!f.n){[f.x,f.z]=TW(rx,rz);f.yaw=yw+ro;f.n=1;f.y=gnd(f.x,f.z)}
   if(w>.5){f.t=1;const lat=sd*lerp(.1,.055,run);
    if(P<duty){const u=P/duty;if(f.sw){f.sw=0;f.y=gnd(f.x,f.z)}pt=u<.16?.24*(1-u/.16)*run*(D.md[1]<.3?1:0):-smooth(.58,1,u)*lerp(.4,.85,run)*(D.md[1]<.5?1:.4)}
    else{const u=(P-duty)/(1-duty);if(!f.sw){f.sw=1;f.ax=f.x;f.az=f.z;f.ay=f.y;f.a0=f.yaw}const rem=(1-P)/Math.max(rate,.01),[tx,tz]=TW(lat+D.md[0]*L*.5+vx*rem,D.md[1]*L*.5+vz*rem),e=smooth(0,1,u);f.x=lerp(f.ax,tx,e);f.z=lerp(f.az,tz,e);f.yaw=lerp(f.a0,f.a0+Math.atan2(Math.sin(yw-sd*.1-f.a0),Math.cos(yw-sd*.1-f.a0)),e);f.y=lerp(f.ay,gnd(tx,tz),e);lift=Math.sin(Math.PI*Math.pow(u,.8))*lerp(.07,.24,run)+Math.max(0,f.y-f.ay)*Math.sin(Math.PI*u)*.4;pt=lerp(-lerp(.4,.95,run),.24*run,smooth(0,.8,u))}}
   else{const[wx,wz]=TW(rx,rz),dy=Math.atan2(Math.sin(yw+ro-f.yaw),Math.cos(yw+ro-f.yaw));if(f.sw){f.sw=0;f.t=0;f.ax=f.x;f.az=f.z;f.a0=f.yaw}
    // parado: só dá um passo quando o corpo gira ou se afasta
    if(f.t>=1&&D.fp[1-i].t>=1&&(Math.hypot(f.x-wx,f.z-wz)>.15||Math.abs(dy)>.6)){f.t=0;f.ax=f.x;f.az=f.z;f.a0=f.yaw}if(f.t<1){f.t=Math.min(1,f.t+dt/.26);const u=smooth(0,1,f.t);f.x=lerp(f.ax,wx,u);f.z=lerp(f.az,wz,u);f.yaw=lerp(f.a0,f.a0+Math.atan2(Math.sin(yw+ro-f.a0),Math.cos(yw+ro-f.a0)),u);lift=Math.sin(f.t*Math.PI)*.07;pt=-Math.sin(f.t*Math.PI)*.3}f.y=damp(f.y,gnd(f.x,f.z),18,dt)}
   const dx=f.x-(s.wx||0),dz=f.z-(s.wz||0);let x=dx*cy-dz*sy,z=dx*sy+dz*cy,yaw=Math.atan2(Math.sin(f.yaw-yw),Math.cos(f.yaw-yw));const far=Math.hypot(x,z);if(far>.95){x*=.95/far;z*=.95/far;if(far>1.6)f.n=0}
   fy=f.y+lift;low=Math.min(low,f.y);const a=Math.max(0,-pt);let y=fy+ANK+Math.sin(a)*.125-(1-Math.cos(a))*.05+Math.max(0,Math.sin(pt))*.06,toe=lift<.05?a*.85:a*.3;
   if(D.air>.01){const u=clamp((s.vy||0)*.05,-.25,.3);x=lerp(x,sd*.1,D.air);z=lerp(z,(i?.22:-.18)-u*.2,D.air);y=lerp(y,hy-(i?.60:.66)+u*.5,D.air);pt=lerp(pt,-.5,D.air);yaw=lerp(yaw,0,D.air);f.x=(s.wx||0)+cy*x+sy*z;f.z=(s.wz||0)-sy*x+cy*z;f.yaw=yw;f.y=0}
   if(D.sl>.01){x=lerp(x,sd*(i?.2:.1),D.sl);z=lerp(z,i?-.24:-.72,D.sl);y=lerp(y,i?.1:.11,D.sl);pt=lerp(pt,i?0:.6,D.sl);yaw=lerp(yaw,0,D.sl)}
   if(D.mn>.01){const u=s.mant??1;x=lerp(x,sd*.11,D.mn);z=lerp(z,i?.02:-.32*Math.sin(u*3.14),D.mn);y=lerp(y,hy-(s.over?(i?.78-.44*Math.sin(Math.min(1,u*1.15)*3.14):.34+.3*smooth(.6,1,u)):i?.76:.48+.22*u),D.mn);pt=lerp(pt,-.35,D.mn);f.n=0}
   // cinemática inversa: joelho aponta para onde o pé aponta
   const hj=t4.set(sd*.092,-.03,0).applyQuaternion(qH).add(pH).clone();t1.set(x,y,z).sub(hj);const d=clamp(t1.length(),.24,LT+LS-.004);t1.normalize();const A=(LT*LT-LS*LS+d*d)/(2*d),e=Math.sqrt(Math.max(0,LT*LT-A*A));t3.set(-Math.sin(yaw*.7)+sd*.1,0,-Math.cos(yaw*.7));if(D.sl>.3)t3.y=1.2*D.sl;t3.addScaledVector(t1,-t3.dot(t1)).normalize();t2.copy(t1).multiplyScalar(A).addScaledVector(t3,e);const pl=t3.clone();
   const qt=Q(),qs=Q();aim(qt,t2,pl);t1.multiplyScalar(d).sub(t2);aim(qs,t1,pl);B['thigh'+k].quaternion.copy(q.copy(qH).invert()).multiply(qt);B['shin'+k].quaternion.copy(q.copy(qt).invert()).multiply(qs);B['foot'+k].quaternion.copy(q.copy(qs).invert()).multiply(q2.setFromEuler(eu.set(pt,yaw,0,'YXZ')));B['toe'+k].quaternion.setFromEuler(eu.set(toe,0,0))}
  D.hg=damp(D.hg,low*.85,10,dt)}
 // capa: três dobras com mola, arrasto e vento
 cape(dt,vz,vx,vy,lean){if(!OPS[this.op].cape)return;const B=this.B,p=this.cp,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,w=Math.sin(G.time*1.7)*.05+Math.sin(G.time*3.1+1)*.03,g=clamp(vz*-.13,-.05,1.05)+clamp(-vy*.08,0,.8)+w+.05-lean*.5;for(let i=0;i<n;i++){p[1]+=((g-p[0])*60-p[1]*8)*h;p[0]+=p[1]*h;p[3]+=((p[0]*.7+w-p[2])*46-p[3]*6)*h;p[2]+=p[3]*h;p[5]+=((clamp(vx*-.05,-.3,.3)-p[4])*50-p[5]*7)*h;p[4]+=p[5]*h}const a=Math.max(-.02,p[0]);B.capa0.rotation.set(-a*.6,0,p[4]*.6);B.capa1.rotation.set(-a*.4-p[2]*.3,0,p[4]*.5);B.capa2.rotation.set(-p[2]*.45,0,p[4]*.4)}
 raio(r){for(const m of[...this.perto,...this.longe])m.boundingSphere.radius=r}
 die(vel,imp,head){this.dead=.001;this.raio(8);this.face('x');this.M.stop();this.rn=0;this.rag=G.world?new Ragdoll(this,vel,imp,head):null}
 revive(){this.dead=0;this.raio(1.5);this.rag=null;this.hold.add(this.weapon);this.weapon.position.set(0,0,0);this.weapon.quaternion.identity();this.weapon.scale.setScalar(1);this.reset();this.face('ok')}
 muzzle(out){const m=this.info.muzzle;return this.weapon.localToWorld(out.set(m[0],m[1],m[2]))}
}
// palma para baixo, dedos para a frente (mão esquerda)
export const PALMA=o=>o.setFromRotationMatrix(m4.makeBasis(bx.set(0,-1,0),by.set(0,0,1),bz.set(-1,0,0)));
