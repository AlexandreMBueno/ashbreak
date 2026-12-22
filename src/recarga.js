import * as THREE from 'three';
import {GRIPS,OPEN,FIST} from './maos.js';
import {clamp,lerp,smooth} from './state.js';
/* Manejo da arma, igual em primeira pessoa e nos bots. Tudo em coordenadas da arma.
   A mão segue a peça que segura: carregador, alavanca, ferrolho, tampa ou telha. Tempos vão de 0 a 1.
   M: carregador [t,x,y,z,giro] em torno do encaixe. L/R: por onde passam as mãos. T: inclinação da arma [t,rx,ry,rz,x,y,z] */
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),X=V(1,0,0),Z=V(0,0,1);
const FORA=[-.14,-.40,.20,.35]; // bolso do colete: onde a mão busca o carregador novo
const INCL=[[0,0,0,0,0,0,0],[.13,.26,-.06,-.42,-.02,.015,.02],[.62,.24,-.05,-.38,-.02,.015,.02],[.66,.31,-.05,-.36,-.02,.03,.02],[.72,.2,-.04,-.3,-.02,.012,.02],[1,0,0,0,0,0,0]];
const RACK=[[0,0,0,0,0,0,0],[.11,.26,-.06,-.42,-.02,.015,.02],[.54,.24,-.05,-.38,-.02,.015,.02],[.58,.31,-.05,-.34,-.02,.03,.02],[.7,.12,.05,.3,-.03,.0,.03],[.78,.16,.07,.34,-.03,.0,.05],[.84,.08,.03,.28,-.03,.0,.02],[1,0,0,0,0,0,0]];
const troca=(baixo,rx=0)=>[[.15,0,0,0,0],[.21,0,-baixo*.35,0,rx],[.27,-.02,-baixo*1.6,.02,rx*1.1],[.37,...FORA],[.45,...FORA],[.57,-.012,-baixo*1.3,.015,rx*1.1+.06],[.61,0,-baixo*.3,0,rx],[.66,0,0,0,0]];
const cai=(baixo,rx=0)=>[[.27,...FORA],[.36,...FORA],[.49,-.012,-baixo*1.3,.015,rx*1.1+.06],[.53,0,-baixo*.3,0,rx],[.58,0,0,0,0]];
const Lt=[[0,'L'],[.13,'mag'],[.70,'mag'],[.86,'L']],St=[[.17,'magout'],[.63,'magin']];
const Lq=[[0,'L'],[.05,'L'],[.22,'fora'],[.272,'fora'],[.34,'mag'],[.61,'mag']];
export const MANEJO={
 brasa:{piv:[0,-.05,-.1],alt:.1,curso:.05,trava:1,tat:{L:Lt,M:troca(.1),T:INCL,S:St},
  vazio:{cai:1,L:[...Lq,[.71,'ferro'],[.77,'ferro'],[.92,'L']],M:cai(.1),B:[[0,1],[.735,1],[.75,0]],T:INCL,S:[[.05,'magout'],[.56,'magin'],[.735,'boltfwd']]}},
 kova:{piv:[0,-.02,-.125],alt:.09,curso:.075,tat:{L:Lt,M:troca(.09,.5),T:INCL,S:St},
  vazio:{L:[[0,'L'],[.11,'mag'],[.6,'mag'],[.72,'L']],M:[[.13,0,0,0,0],[.18,0,-.03,0,.5],[.23,-.02,-.14,.02,.55],[.32,...FORA],[.39,...FORA],[.49,-.012,-.12,.015,.6],[.53,0,-.03,0,.5],[.58,0,0,0,0]],R:[[.6,'R'],[.70,'ferro'],[.80,'ferro'],[.801,'ferroT'],[.94,'R']],B:[[.71,0],[.77,1],[.80,1],[.815,0]],T:RACK,S:[[.15,'magout'],[.56,'magin'],[.74,'boltback'],[.805,'boltfwd']]}},
 vespa:{piv:[0,-.05,-.072],alt:.12,curso:.06,tat:{L:Lt,M:troca(.12),T:INCL,S:St},
  vazio:{cai:1,L:[...Lq,[.71,'ferro'],[.80,'ferro'],[.801,'ferroT'],[.94,'L']],M:cai(.12),B:[[.72,0],[.775,1],[.80,1],[.815,0]],T:INCL,S:[[.05,'magout'],[.56,'magin'],[.74,'boltback'],[.805,'boltfwd']]}},
 garoa:{piv:[0,-.04,-.055],alt:.06,curso:.08,tat:{L:Lt,M:troca(.06),T:INCL,S:St},
  vazio:{L:[[0,'L'],[.11,'mag'],[.6,'mag'],[.72,'L']],M:troca(.06).map(k=>[k[0]*.88,...k.slice(1)]),R:[[.6,'R'],[.7,'ferro'],[.88,'ferro'],[.98,'R']],B:[[.735,0],[.785,1],[.815,1],[.86,0]],G:[[.70,0],[.735,1],[.86,1],[.885,0]],T:RACK,S:[[.15,'magout'],[.56,'magin'],[.74,'boltback'],[.84,'boltfwd']]},
  ciclo:{d:1.05,R:[[.1,'R'],[.28,'ferro'],[.84,'ferro'],[1,'R']],G:[[.28,0],[.38,1],[.72,1],[.83,0]],B:[[.38,0],[.52,1],[.59,1],[.72,0]],T:[[0,0,0,0,0,0,0],[.3,.03,.02,.1,0,-.005,.0],[.52,.08,.03,.14,0,0,.03],[.75,.0,.01,.08,0,-.005,-.01],[1,0,0,0,0,0,0]],S:[[.4,'boltback'],[.66,'boltfwd']]}},
 jequi:{piv:[-.012,-.05,-.075],alt:.13,curso:.06,tampaPiv:[0,.04,.1],
  tat:{L:[[0,'L'],[.08,'tampa'],[.15,'tampa'],[.22,'mag'],[.60,'mag'],[.68,'tampa'],[.76,'tampa'],[.9,'L']],M:[[.23,0,0,0,0],[.28,-.02,-.07,0,0],[.38,-.16,-.42,.16,.2],[.45,-.16,-.42,.16,.2],[.54,-.02,-.09,0,.05],[.59,0,0,0,0]],C:[[.08,0],[.15,1],[.68,1],[.75,0]],T:[[0,0,0,0,0,0,0],[.1,.18,-.05,-.34,-.02,-.02,.02],[.6,.2,-.05,-.36,-.02,-.01,.02],[.75,.1,-.03,-.25,-.02,-.03,.02],[1,0,0,0,0,0,0]],S:[[.1,'boltback'],[.25,'magout'],[.57,'magin'],[.74,'boltfwd']]}},
 trovao:{piv:[0,-.055,-.03],alt:.05,curso:.085,bomba:1,
  cartucho:{L:[[0,'fora'],[.02,'mag'],[.74,'mag'],[1,'fora']],M:[[0,-.1,-.2,.16,.35],[.36,-.012,-.055,.05,-.2],[.56,0,-.004,.008,-.06],[.74,0,.034,-.05,0]],vis:[0,.74],S:[[.5,'shell']]},
  ciclo:{d:.6,B:[[.18,0],[.42,1],[.5,1],[.78,0]],T:[[0,0,0,0,0,0,0],[.42,.06,0,-.07,0,-.006,.012],[.8,-.01,0,-.02,0,0,-.012],[1,0,0,0,0,0,0]],S:[[.2,'pump']]}},
 sagui:{piv:[0,-.01,.018],alt:.1,curso:.042,trava:1,eixo:[0,-.97,.24],
  tat:{L:Lt,M:troca(.1),T:[[0,0,0,0,0,0,0],[.13,.24,-.1,-.3,-.01,.03,.04],[.6,.24,-.1,-.3,-.01,.03,.04],[.66,.32,-.1,-.26,-.01,.045,.04],[1,0,0,0,0,0,0]],S:St},
  vazio:{cai:1,L:[...Lq,[.71,'ferro'],[.77,'ferro'],[.9,'L']],M:cai(.1),B:[[0,.82],[.71,.82],[.755,1],[.775,1],[.79,0]],T:[[0,0,0,0,0,0,0],[.13,.24,-.1,-.3,-.01,.03,.04],[.58,.3,-.1,-.28,-.01,.04,.04],[.7,.05,-.05,-.12,0,.02,.03],[.78,.1,-.05,-.1,0,.02,.05],[1,0,0,0,0,0,0]],S:[[.05,'magout'],[.56,'magin'],[.78,'boltfwd']]}}};
MANEJO.jequi.vazio={...MANEJO.jequi.tat,L:MANEJO.jequi.tat.L.map(([t,k])=>[t*.86,k]),M:MANEJO.jequi.tat.M.map(k=>[k[0]*.86,...k.slice(1)]),C:MANEJO.jequi.tat.C.map(([t,v])=>[t*.86,v]),R:[[.72,'R'],[.8,'ferro'],[.89,'ferro'],[.891,'ferroT'],[.99,'R']],B:[[.81,0],[.86,1],[.89,1],[.9,0]],S:[[.09,'boltback'],[.21,'magout'],[.49,'magin'],[.63,'boltfwd'],[.83,'boltback'],[.895,'boltfwd']]};
const at=(K,t,i=1)=>{if(!K)return 0;if(t<=K[0][0])return K[0][i];for(let j=1;j<K.length;j++)if(t<K[j][0]){const a=K[j-1],b=K[j];return lerp(a[i],b[i],smooth(a[0],b[0],t))}return K[K.length-1][i]};
const mix=(a,b,t)=>a.map((f,i)=>[0,1,2,3].map(j=>lerp(f[j]||0,b[i][j]||0,t)));
const tq=Q(),tv=V(),pA={p:V(),q:Q(),f:null},pB={p:V(),q:Q(),f:null};
export class Manejo{
 constructor(){this.kind=null;this.t=0;this.L={p:V(),q:Q(),f:OPEN};this.R={p:V(),q:Q(),f:OPEN};this.S={L:{p:V(),q:Q(),f:OPEN},R:{p:V(),q:Q(),f:OPEN}};this.bl=1;this.fk=0;this.T=[0,0,0,0,0,0]}
 set(id,gun){this.id=id;this.D=MANEJO[id];this.G=GRIPS[id];this.gun=gun;this.U=gun.userData;this.kind=null;this.bl=1;this.fk=0;this.lock=0;this.mp=V();this.mq=Q();this.fall=0;this.T.fill(0);this.update(0)}
 has(k){return!!this.D[k]}
 guarda(){for(const k of['L','R']){this.S[k].p.copy(this[k].p);this.S[k].q.copy(this[k].q);this.S[k].f=this[k].f}this.bl=0}
 // kind: tat (sobrou bala), vazio, cartucho, ciclo. d em segundos
 start(kind,d,som){if(!this.D[kind])kind='tat';const seq=kind==='cartucho'&&this.kind===kind;this.kind=kind;this.d=d||this.D[kind].d;this.t=0;this.som=som;this.si=0;this.trava0=this.lock;if(!seq)this.guarda()}
 stop(){if(this.kind){this.kind=null;this.guarda()}}
 shot(){this.fk=1}
 get busy(){return!!this.kind}
 magT(t,K){const D=this.D,P=D.piv;tq.setFromAxisAngle(X,at(K.M,t,4));this.mq.copy(tq);this.mp.set(at(K.M,t,1),at(K.M,t,2),at(K.M,t,3));if(D.eixo){const y=this.mp.y;if(y>-.2){this.mp.y=y*.97;this.mp.z-=y*.24}}tv.set(...P);this.mp.add(tv).sub(tv.applyQuaternion(tq))}
 parte(k,o){// pose da mão presa a uma peça
  const D=this.D,G=this.G,b=this.b||0;if(k==='L'||k==='R'){const g=G[k];o.p.copy(g.p);o.q.copy(g.q);o.f=g.f;if(k==='L'&&D.bomba)o.p.z+=b*D.curso;return o}
  if(k==='mag'){const g=G.mag;o.p.copy(g.p).applyQuaternion(this.mq).add(this.mp);o.q.copy(this.mq).multiply(g.q);o.f=g.f;return o}
  if(k==='fora'){const g=G.mag,c=this.id==='trovao'?[-.1,-.2,.16,.35]:FORA;tq.setFromAxisAngle(X,c[3]);tv.set(...D.piv);o.p.copy(g.p).sub(tv).applyQuaternion(tq).add(tv);o.p.x+=c[0];o.p.y+=c[1];o.p.z+=c[2];o.q.copy(tq).multiply(g.q);o.f=this.id==='trovao'?g.f:OPEN;return o}
  if(k==='tampa'){const g=G.tampa,c=(this.c||0)*1.05;tq.setFromAxisAngle(X,c);tv.set(...D.tampaPiv);o.p.copy(g.p).sub(tv).applyQuaternion(tq).add(tv);o.q.copy(tq).multiply(g.q);o.f=g.f;return o}
  const g=G.ferro,z=(k==='ferroT'?1:b)*D.curso;o.p.copy(g.p);o.q.copy(g.q);o.f=g.f;if(this.g){tq.setFromAxisAngle(Z,this.g*.95);tv.set(.012,.024,0);o.p.sub(tv).applyQuaternion(tq).add(tv);o.q.premultiply(tq)}if(!(this.id==='brasa'))o.p.z+=z;return o}
 mao(K,t,k,out){if(!K){this.parte(k,out);return}let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];if(t<a[0]||!b){this.parte(t<a[0]?a[1]:a[1],out);return}
  this.parte(a[1],pA);if(a[1]===b[1]){out.p.copy(pA.p);out.q.copy(pA.q);out.f=pA.f;return}this.parte(b[1],pB);const u=smooth(a[0],b[0],t),s=Math.sin(Math.PI*u);
  // no caminho a mão se afasta da arma e abre os dedos
  out.p.lerpVectors(pA.p,pB.p,u);const l=pA.p.distanceTo(pB.p),sd=k==='L'?-1:1;out.p.x+=sd*s*Math.min(.06,l*.3);out.p.y-=s*Math.min(.03,l*.12);out.q.slerpQuaternions(pA.q,pB.q,u);out.f=mix(mix(pA.f,pB.f,u),OPEN,s*.8)}
 update(dt){const D=this.D,U=this.U,K=this.kind?D[this.kind]:null;this.fk=Math.max(0,this.fk-dt*15);let vis=!D.bomba,fita=true;
  if(K){this.t+=dt/this.d;const t=Math.min(1,this.t);while(K.S&&this.si<K.S.length&&t>=K.S[this.si][0]){const e=K.S[this.si++][1];this.som?.(e)}
   if(K.M){this.magT(t,K);vis=true;if(K.cai&&t<.27){const s=Math.max(0,t-.05)*this.d;this.mp.set(0,-5.2*s*s-.25*s,D.eixo?1.2*s*s:.1*s);this.mq.setFromAxisAngle(X,-s*1.6);vis=this.mp.y>-1.6}if(K.vis)vis=t>=K.vis[0]&&t<K.vis[1];fita=t<K.M[0][0]||t>K.M[K.M.length-1][0]-.02}else{this.mp.set(0,0,0);this.mq.identity()}
   this.b=K.B?at(K.B,t):0;if(this.kind==='vazio'&&D.trava&&!K.B)this.b=1;this.g=at(K.G,t);this.c=at(K.C,t);for(let i=0;i<6;i++)this.T[i]=K.T?at(K.T,t,i+1):lerp(this.T[i],[.22,0,-.36,-.02,-.01,.03][i],1-Math.exp(-9*dt));
   if(K.B&&this.kind==='vazio')this.lock=0;this.mao(K.L,t,'L',this.L);this.mao(K.R,t,'R',this.R);if(this.t>=1&&this.kind!=='cartucho'){this.kind=null}
  }else{this.mp.set(0,0,0);this.mq.identity();this.b=Math.max(this.lock,D.bomba||this.id==='garoa'?0:this.fk);this.g=this.c=0;const k=Math.exp(-10*dt);for(let i=0;i<6;i++)this.T[i]*=k;this.parte('L',this.L);this.parte('R',this.R)}
  if(this.bl<1){this.bl=Math.min(1,this.bl+dt/.17);const u=smooth(0,1,this.bl);for(const k of['L','R']){const a=this.S[k],o=this[k];o.p.lerp(a.p,1-u);o.q.slerp(a.q,1-u);o.f=mix(a.f,o.f,u)}}
  if(U.mag){U.mag.visible=vis;U.mag.position.copy(this.mp);U.mag.quaternion.copy(this.mq)}if(U.fita)U.fita.visible=fita;
  if(U.bolt){U.bolt.position.set(0,0,this.b*D.curso);U.bolt.quaternion.identity();if(this.g){tq.setFromAxisAngle(Z,this.g*.95);U.bolt.quaternion.copy(tq);tv.set(.012,.024,0);U.bolt.position.add(tv).sub(tv.applyQuaternion(tq))}}
  if(U.tampa){U.tampa.quaternion.setFromAxisAngle(X,this.c*1.05);tv.set(...(D.tampaPiv||[0,0,0]));U.tampa.position.copy(tv).sub(tv.applyQuaternion(U.tampa.quaternion))}}
}
export {mix as mixF,FIST,OPEN};
