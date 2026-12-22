import * as THREE from 'three';
/* Esqueleto humano em pose de repouso (braços abertos em A), usado pelo escultor (tools/) e pelo jogo.
   Todo osso de membro aponta para -Y e dobra na direção -Z do próprio eixo. Unidade: metro. O corpo olha para -Z. */
const V=(x,y,z)=>new THREE.Vector3(x,y,z),N=(x,y,z)=>V(x,y,z).normalize();
const _x=V(),_y=V(),_z=V(),_m=new THREE.Matrix4();
export const aim=(out,d,pole)=>{_y.copy(d).negate().normalize();_z.copy(pole).negate();_z.addScaledVector(_y,-_z.dot(_y));if(_z.lengthSq()<1e-7)_z.set(0,0,1).addScaledVector(_y,-_y.z);_z.normalize();_x.crossVectors(_y,_z);return out.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))};
export const LEN={ua:.29,fa:.255,th:.43,sh:.42};
export const P={hips:V(0,.95,0),torso:V(0,1.05,0),chest:V(0,1.22,0),neck:V(0,1.495,.012),head:V(0,1.575,0),clav:V(.03,1.455,0),sho:V(.185,1.44,.005),hip:V(.092,.92,0)};
export const D={u:N(.74,-.65,-.16),f:N(.66,-.62,-.42),t:N(.13,-1,-.02),s:N(.07,-1,.05)};
P.elb=P.sho.clone().addScaledVector(D.u,LEN.ua);P.wri=P.elb.clone().addScaledVector(D.f,LEN.fa);P.knee=P.hip.clone().addScaledVector(D.t,LEN.th);P.ank=P.knee.clone().addScaledVector(D.s,LEN.sh);P.toe=P.ank.clone().add(V(0,-.05,-.125));
const pu=D.f.clone().addScaledVector(D.u,-D.f.dot(D.u)).normalize(),pf=pu.clone().addScaledVector(D.f,-pu.dot(D.f)).normalize();
/* Mão direita no próprio eixo: dedos em -Y, polegar para -Z, palma voltada para -X.
   [base, direção, para onde dobra, comprimentos, raios] */
export const FINGERS=[
 [V(-.010,-.022,-.026),N(-.42,-.66,-.62),N(-.62,-.42,.66),[.043,.033,.027],[.0135,.0112,.0102,.0085]],
 [V(.002,-.092,-.0315),N(0,-1,-.07),V(-1,0,0),[.044,.026,.022],[.0102,.0092,.0084,.0072]],
 [V(.004,-.096,-.0105),N(0,-1,-.01),V(-1,0,0),[.048,.030,.023],[.0104,.0095,.0086,.0074]],
 [V(.002,-.092,.0105),N(0,-1,.05),V(-1,0,0),[.044,.028,.022],[.0099,.0089,.0082,.0070]],
 [V(-.002,-.083,.0300),N(0,-1,.13),V(-1,0,0),[.034,.021,.020],[.0088,.0078,.0072,.0062]]];
export const REST_FLEX=[.12,.18,.12];
export const NAMES=['hips','torso','chest','neck','head'];
for(const s of['L','R']){NAMES.push('clav'+s,'uarm'+s,'farm'+s,'ftw'+s,'hand'+s);for(let f=0;f<5;f++)for(let j=0;j<3;j++)NAMES.push('f'+f+j+s);NAMES.push('thigh'+s,'shin'+s,'foot'+s,'toe'+s)}
NAMES.push('capa0','capa1','capa2');
export const BI=Object.fromEntries(NAMES.map((n,i)=>[n,i]));
export const mirV=(v,s)=>V(v.x*s,v.y,v.z);
// base de cada dedo no eixo da mão, já espelhada para o lado s
export const fingerBase=(f,s)=>{const[b,d,p]=FINGERS[f],m=v=>V(v.x*s,v.y,v.z);return{pos:m(b),q:aim(new THREE.Quaternion(),m(d),m(p))}};
export function skeleton(){
 const B={},W={},add=(n,par,pos,q=new THREE.Quaternion())=>{const b=new THREE.Bone();b.name=n;W[n]={pos:pos.clone(),q:q.clone()};if(par){const w=W[par],iq=w.q.clone().invert();b.position.copy(pos).sub(w.pos).applyQuaternion(iq);b.quaternion.copy(iq).multiply(q);B[par].add(b)}else{b.position.copy(pos);b.quaternion.copy(q)}return B[n]=b};
 add('hips',null,P.hips);add('torso','hips',P.torso);add('chest','torso',P.chest);add('neck','chest',P.neck);add('head','neck',P.head);
 for(const[k,s]of[['L',-1],['R',1]]){const m=v=>mirV(v,s),Q=(d,p)=>aim(new THREE.Quaternion(),m(d),m(p));
  add('clav'+k,'chest',m(P.clav));add('uarm'+k,'clav'+k,m(P.sho),Q(D.u,pu));const fq=Q(D.f,pf);add('farm'+k,'uarm'+k,m(P.elb),fq);add('ftw'+k,'farm'+k,m(P.elb.clone().addScaledVector(D.f,LEN.fa*.5)),fq);add('hand'+k,'ftw'+k,m(P.wri),fq);
  for(let f=0;f<5;f++){const b=fingerBase(f,s),l=FINGERS[f][3];let pos=b.pos.clone().applyQuaternion(fq).add(m(P.wri)),q=fq.clone().multiply(b.q);for(let j=0;j<3;j++){q=q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),REST_FLEX[j]));add('f'+f+j+k,j?'f'+f+(j-1)+k:'hand'+k,pos,q);pos=pos.clone().add(V(0,-l[j],0).applyQuaternion(q))}}
  const z=V(0,0,-1);add('thigh'+k,'hips',m(P.hip),Q(D.t,z));add('shin'+k,'thigh'+k,m(P.knee),Q(D.s,z));add('foot'+k,'shin'+k,m(P.ank));add('toe'+k,'foot'+k,m(P.toe))}
 add('capa0','chest',V(0,1.45,.115));add('capa1','capa0',V(0,1.12,.135));add('capa2','capa1',V(0,.78,.15));
 return{B,W,list:NAMES.map(n=>B[n])}}
let INV=null;
export function makeSkeleton(){const s=skeleton();if(!INV)INV=NAMES.map(n=>new THREE.Matrix4().compose(s.W[n].pos,s.W[n].q,V(1,1,1)).invert());s.skel=new THREE.Skeleton(s.list,INV.map(m=>m.clone()));return s}
/* ---------- carregamento das malhas esculpidas ---------- */
const cache={};
export const SCALE=1.95/32767;
export function parse(buf){const h=new DataView(buf),n=h.getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;o+=(4-o%4)%4;const out={};const ARM={bracoR:BI.uarmR,bracoL:BI.uarmL};
 for(const g in J){out[g]=J[g].map(L=>{const at=(T,k)=>{const a=new T(buf,o+L[k][0],L[k][1]);return a},p=at(Int16Array,'p'),q=new Float32Array(p.length);for(let i=0;i<p.length;i++)q[i]=p[i]*SCALE;const J4=at(Uint8Array,'j');if(ARM[g]!==undefined)for(let i=0;i<J4.length;i++)if(J4[i]<ARM[g]||J4[i]>ARM[g]+18)J4[i]=ARM[g];const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(q,3));G.setAttribute('normal',new THREE.BufferAttribute(at(Int8Array,'n'),4,true));G.setAttribute('skinIndex',new THREE.BufferAttribute(J4,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(at(Uint8Array,'w'),4,true));G.setAttribute('aux',new THREE.BufferAttribute(at(Uint8Array,'c'),4,true));G.setIndex(new THREE.BufferAttribute(at(Uint16Array,'i'),1));G.boundingSphere=new THREE.Sphere(V(0,.95,0),1.7);return{slot:L.slot,geo:G}})}
 return out}
export async function loadBody(op){return cache[op]??=await(await fetch('assets/corpo/'+op+'.bin')).arrayBuffer().then(parse)}
export const body=op=>cache[op];
export function skinned(layers,mats,sk,root,shadow=true){return layers.map(l=>{const m=new THREE.SkinnedMesh(l.geo,mats[l.slot]);m.bind(sk.skel,new THREE.Matrix4());m.castShadow=shadow&&!['lens','olho','visor'].includes(l.slot);m.receiveShadow=true;m.boundingSphere=new THREE.Sphere(V(0,.95,0),1.5);m.userData.slot=l.slot;root.add(m);return m})}
