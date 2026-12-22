import * as THREE from 'three';
import {aim,fingerBase,LEN} from './corpo.js';
import {clamp,lerp} from './state.js';
/* Mãos: braço por cinemática inversa, punho com torção distribuída e dedos pousados na superfície da arma */
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
export const GRIPS={};
export async function loadGrips(){const J=await(await fetch('assets/pegadas.json')).json();for(const w in J){GRIPS[w]={};for(const k in J[w]){const g=J[w][k];GRIPS[w][k]={s:g.s,p:V(...g.p),q:new THREE.Quaternion(...g.q),f:g.f}}}}
export const OPEN=[[.05,.12,.1,-.1],[.12,.22,.15,-.05],[.14,.26,.18,0],[.18,.3,.2,0],[.24,.34,.22,.05]],FIST=[[.7,.6,.6,.3],[1.2,1.5,.9,0],[1.25,1.55,.9,0],[1.3,1.55,.9,0],[1.3,1.5,.9,0]],BORDA=[[.0,.1,.1,-.3],[.35,.75,.5,-.06],[.35,.8,.5,0],[.4,.8,.5,.04],[.45,.75,.5,.1]];
// eixo da mão pela direção dos dedos (f) e da palma (n)
export const frameQ=(f,n,s)=>{f=f.clone().normalize();n=n.clone().addScaledVector(f,-n.dot(f)).normalize();const x=n.clone().multiplyScalar(-s),y=f.clone().negate();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))};
const base={L:[0,1,2,3,4].map(i=>fingerBase(i,-1).q),R:[0,1,2,3,4].map(i=>fingerBase(i,1).q)},q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion();
export function fingers(B,k,F,G,t=0){const s=k==='R'?1:-1;for(let i=0;i<5;i++){const a=F[i],b=G?G[i]:a,m=j=>lerp(a[j]||0,b[j]||0,t);B['f'+i+'0'+k].quaternion.copy(base[k][i]).multiply(q1.setFromAxisAngle(Z,m(3)*s)).multiply(q1.setFromAxisAngle(X,m(0)));B['f'+i+'1'+k].quaternion.setFromAxisAngle(X,m(1));B['f'+i+'2'+k].quaternion.setFromAxisAngle(X,m(2))}}
const d=V(),h=V(),e=V(),u=V(),f=V(),qu=new THREE.Quaternion(),qf=new THREE.Quaternion(),qt=new THREE.Quaternion();
/* sh: ombro, pq: rotação do osso pai, p/q: alvo do punho (tudo no mesmo espaço), pole: para onde o cotovelo aponta */
export function arm(B,k,sh,pq,p,q,pole){
 const A=LEN.ua,C=LEN.fa;d.copy(p).sub(sh);let L=d.length();d.multiplyScalar(1/(L||1));L=clamp(L,.09,(A+C)*.997);const x=(A*A-C*C+L*L)/(2*L),r=Math.sqrt(Math.max(1e-6,A*A-x*x));h.copy(pole);h.addScaledVector(d,-h.dot(d));if(h.lengthSq()<1e-6)h.set(0,-1,0).addScaledVector(d,d.y);h.normalize();
 e.copy(d).multiplyScalar(x).addScaledVector(h,r);u.copy(e).normalize();f.copy(d).multiplyScalar(L).sub(e).normalize();h.negate();aim(qu,u,h);aim(qf,f,h);
 B['uarm'+k].quaternion.copy(q3.copy(pq).invert()).multiply(qu);B['farm'+k].quaternion.copy(q3.copy(qu).invert()).multiply(qf);
 // torção: parte no meio do antebraço, resto no punho
 q1.copy(qf).invert().multiply(q);let t=2*Math.atan2(q1.y,q1.w);t=Math.atan2(Math.sin(t),Math.cos(t));qt.setFromAxisAngle(Y,t*.62);B['ftw'+k].quaternion.copy(qt);B['hand'+k].quaternion.copy(q3.copy(qf).multiply(qt).invert()).multiply(q);return L}
