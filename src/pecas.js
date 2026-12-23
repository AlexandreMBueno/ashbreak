import * as THREE from 'three';
import {foto,snowU,noiseTex} from './materiais.js';
import {comVolume} from './volume.js';
/* Objetos reais (Poly Haven, CC0) reduzidos por tools/pecas.mjs e desenhados em lote */
export const TAM={};const GEO={},MAT={};let META;
export async function carregaPecas(){if(META)return;const[m,b]=await Promise.all([fetch('assets/real/obj/pecas.json').then(r=>r.json()),fetch('assets/real/obj/pecas.bin').then(r=>r.arrayBuffer())]);META=m;
 for(const k in m){TAM[k]=m[k].t;GEO[k]=m[k].p.map(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b,p.P,p.nv*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b,p.N,p.nv*3),3,true));const u=new Float32Array(b,p.U,p.nv*2).slice();for(let i=1;i<u.length;i+=2)u[i]=1-u[i];g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,p.I,p.ni),1));return{g,m:p.m}})}}
const luz=m=>/_glass$/.test(m),base=m=>m.replace(/_(glass|bulb)$/,'');
function faz(nome,t){if(luz(nome))return new THREE.MeshBasicMaterial();
 const m=new THREE.MeshStandardMaterial({map:t[0],normalMap:t[1],roughnessMap:t[2],metalnessMap:t[2],roughness:1,metalness:1});m.onBeforeCompile=s=>{comVolume(s);s.uniforms.uSn=snowU;s.uniforms.uN={value:noiseTex()};
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSn;uniform sampler2D uN;float gS=0.;').replace('#include <color_fragment>','#include <color_fragment>\n{float n=texture2D(uN,vVP.xz*.21+vVP.y*.13).g;diffuseColor.rgb*=mix(.74,1.12,n)*mix(1.,texture2D(roughnessMap,vRoughnessMapUv).r,.8);}').replace('#include <lights_physical_fragment>','{float up=(vec4(normal,0.)*viewMatrix).y;gS=uSn*smoothstep(.45,.8,up);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.72,.77),gS);roughnessFactor=mix(roughnessFactor,.85,gS);metalnessFactor*=1.-gS;}\n#include <lights_physical_fragment>')};m.customProgramCacheKey=()=>'peca';return m}
// carrega só as fotos dos objetos que o mapa usa
export async function carregaMatPecas(nomes){const U=new Set();for(const n of nomes)for(const p of META[n].p)U.add(p.m);await Promise.all([...U].map(async m=>{if(MAT[m])return;const b='assets/real/obj/'+base(m),t=luz(m)?[]:await Promise.all([foto(b+'_d.webp',1),foto(b+'_n.webp'),foto(b+'_a.webp')]);MAT[m]=faz(m,t)}))}
export function pecaMeshes(props){const out=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),C=new THREE.Color(),Sc=new THREE.Vector3();
 for(const k in props)for(const{g,m}of GEO[k]){const L=props[k],im=new THREE.InstancedMesh(g,MAT[m],L.length),li=luz(m);L.forEach(([x,y,z,ry,s,tint,rx,rz],i)=>{im.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),Sc.set(...s)));im.setColorAt(i,li?C.set(tint).multiplyScalar(2.4):k==='poste'?C.set(0xffffff):C.set(tint))});im.castShadow=im.receiveShadow=!li;im.computeBoundingSphere();im.userData.fixo=1;out.push(im)}return out}
export const temPecas=()=>Object.keys(TAM);
