import * as THREE from 'three';
/* Armas reais: modelos com licença livre (créditos no README), separados em peças e remontados na posição do jogo.
   Cada peça solta do modelo recebe um número (da maior para a menor) dentro do seu material. */
const FONTES=['rifle_m4','rifle_ak','smg','shotgun','sniper','pistol'];
const N={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},D={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
export const PECAS={},IMAGENS={};
// lê um GLB: geometria por material, partida em peças soltas
export function lerGLB(nome,buf){const dv=new DataView(buf),n=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),b0=28+n;
 const ler=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],T=N[a.componentType],k=D[a.type],o=b0+(v.byteOffset||0)+(a.byteOffset||0),st=v.byteStride||T.BYTES_PER_ELEMENT*k,out=new T(a.count*k);for(let e=0;e<a.count;e++){const s=new T(buf.slice(o+e*st,o+e*st+T.BYTES_PER_ELEMENT*k));out.set(s,e*k)}return out};
 const img=i=>{const t=j.textures[i],m=j.images[t.source],v=j.bufferViews[m.bufferView];return{tipo:m.mimeType,dados:new Uint8Array(buf,b0+(v.byteOffset||0),v.byteLength)}};
 const P=PECAS[nome]={};
 for(const m of j.meshes)for(const p of m.primitives){const M=j.materials[p.material],pos=ler(p.attributes.POSITION),nor=ler(p.attributes.NORMAL),uv=ler(p.attributes.TEXCOORD_0),ix=ler(p.indices),q=pos.length/3,pai=new Int32Array(q).map((_,i)=>i),f=i=>{while(pai[i]!==i)i=pai[i]=pai[pai[i]];return i},K=new Map();
  for(let i=0;i<q;i++){const k=[0,1,2].map(c=>Math.round(pos[i*3+c]*2e4)).join();if(K.has(k))pai[f(i)]=f(K.get(k));else K.set(k,i)}for(let i=0;i<ix.length;i+=3){pai[f(ix[i])]=f(ix[i+1]);pai[f(ix[i+2])]=f(ix[i+1])}
  const C={};for(let i=0;i<q;i++)C[f(i)]=(C[f(i)]||0)+1;const ks=Object.keys(C).sort((a,b)=>C[b]-C[a]),num={};ks.forEach((k,i)=>num[k]=i);
  const L=ks.map(()=>({p:[],n:[],u:[]}));for(const i of ix){const o=L[num[f(i)]];o.p.push(pos[i*3],pos[i*3+1],pos[i*3+2]);o.n.push(nor[i*3],nor[i*3+1],nor[i*3+2]);o.u.push(uv[i*2],uv[i*2+1])}
  P[M.name]=L;const B=M.pbrMetallicRoughness||{};IMAGENS[nome+'/'+M.name]={cor:B.baseColorTexture&&img(B.baseColorTexture.index),orm:B.metallicRoughnessTexture&&img(B.metallicRoughnessTexture.index),nor:M.normalTexture&&img(M.normalTexture.index),alfa:M.alphaMode==='BLEND',rf:B.roughnessFactor??1,mf:B.metallicFactor??1}}}
export async function carregar(ler){await Promise.all(FONTES.map(async f=>lerGLB(f,await ler(f))))}
// corta uma peça por um plano z: fica só o lado pedido
function corta(o,z0,lado){const r={p:[],n:[],u:[]},v=(i,k)=>k===0?o.p.slice(i*3,i*3+3):k===1?o.n.slice(i*3,i*3+3):o.u.slice(i*2,i*2+2),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 for(let t=0;t<o.p.length/3;t+=3){let P=[0,1,2].map(i=>[v(t+i,0),v(t+i,1),v(t+i,2)]),O=[];for(let i=0;i<3;i++){const a=P[i],b=P[(i+1)%3],da=(a[0][2]-z0)*lado,db=(b[0][2]-z0)*lado;if(da>=0)O.push(a);if(da>=0!==db>=0){const s=da/(da-db);O.push([0,1,2].map(k=>mix(a[k],b[k],s)))}}for(let i=1;i+1<O.length;i++)for(const q of[O[0],O[i],O[i+1]]){r.p.push(...q[0]);r.n.push(...q[1]);r.u.push(...q[2])}}return r}
// fica só o que está acima de y (tubo da luneta sem o suporte lateral)
function acima(o,y0){const t=a=>{const r=[];for(let i=0;i<a.length;i+=3)r.push(a[i],-a[i+2],a[i+1]);return r},d=a=>{const r=[];for(let i=0;i<a.length;i+=3)r.push(a[i],a[i+2],-a[i+1]);return r},c=corta({p:t(o.p),n:t(o.n),u:o.u},y0,1);return{p:d(c.p),n:d(c.n),u:c.u}}
/* montagem: M.põe(grupo, fonte, material, peças, {d:[x,y,z] desloca, s:[x,y,z] escala, o:origem da escala, r:giro em x, corta:[z,lado], tom}) */
class Mont{constructor(d){this.d=d;this.g={}}
 poe(g,f,mat,ids,o={}){const L=PECAS[f][mat],S=o.s||[1,1,1],O=o.o||[0,0,0],d=o.d||[0,0,0],r=o.r||0,c=Math.cos(r),s=Math.sin(r),key=f+'/'+mat+(o.tom?'|'+o.tom:'')+(o.cru?'#':''),A=(this.g[g]??={})[key]??={p:[],n:[],u:[]};
  for(const i of ids==='*'?L.keys():ids){let q=L[i];if(!q)continue;if(o.corta)q=corta(q,...o.corta);if(o.acima!==undefined)q=acima(q,o.acima);for(let i=0;i<q.p.length;i+=3){let x=(q.p[i]-O[0])*S[0],y=(q.p[i+1]-O[1])*S[1],z=(q.p[i+2]-O[2])*S[2],nx=q.n[i]/S[0],ny=q.n[i+1]/S[1],nz=q.n[i+2]/S[2];if(r){[y,z]=[y*c-z*s,y*s+z*c];[ny,nz]=[ny*c-nz*s,ny*s+nz*c]}const l=Math.hypot(nx,ny,nz)||1;A.p.push(x+O[0]+d[0]+this.d[0],y+O[1]+d[1]+this.d[1],z+O[2]+d[2]+this.d[2]);A.n.push(nx/l,ny/l,nz/l);A.u.push(q.u[i/3*2],q.u[i/3*2+1])}}return this}
 fim(){const R={};for(const g in this.g){R[g]={};for(const k in this.g[g]){const a=this.g[g][k],b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));R[g][k]=b}}return R}}
const menos=(f,m,...x)=>[...PECAS[f][m].keys()].filter(i=>!x.includes(i)),M4='rifle_m4',AK='rifle_ak',A1='M4-1',A2='M4-2',K='Material';
const ALCA=[6,9,14,15,16,27,34,35],CORONHA=[13,17,18,30,31,12*0+20],FRENTE=[0,1,3,36];// alça de transporte, coronha e ponta do M4
const faixa=(f,m,z0,z1)=>[...PECAS[f][m].keys()].filter(i=>{const p=PECAS[f][m][i].p;let s=0;for(let k=2;k<p.length;k+=3)s+=p[k];s/=p.length/3;return s>=z0&&s<z1});
const TUBO={acima:.1228},LC='bolt_action_rifle_7_62_accesories',SN='bolt_action_rifle_7_62',PT='service_pistol',CRU={cru:1};
export const ARMAS={
 brasa(){const m=new Mont([0,-.076,0]);m.poe('mag',M4,A1,[1]).poe('main',M4,A1,[0,2,4,5]).poe('mira',M4,A1,[3]).poe('mira',M4,A2,ALCA,CRU).poe('main',M4,A2,[4]).poe('main',M4,A2,menos(M4,A2,4,...ALCA),CRU);return m},
 // 9 mm: cano curto, carregador reto, sem alça de transporte
 vespa(){const m=new Mont([0,-.076,0]),q=faixa(M4,A2,-.6,-.303);m.poe('main',M4,A1,[0,2,4]).poe('main',M4,A1,[5],{s:[.96,.96,.72],o:[0,.1,-.138]}).poe('main',M4,A2,[4]).poe('main',M4,A2,menos(M4,A2,4,...ALCA,...q,11,42),CRU).poe('main',M4,A2,[11],{d:[0,0,.044],cru:1}).poe('main',M4,A2,[3],{s:[1,1,.55],o:[0,.1,-.3],d:[0,0,.06],cru:1}).poe('main',M4,A2,[0],{d:[0,0,.142],cru:1}).poe('mag','smg','Magazine','*',{s:[.98,.6,.86],o:[0,.1,-.236],r:.33,d:[0,-.045,.16]});return m},
 // precisão: guarda-mão alongado, cano pesado, carregador curto
 sabia(){const m=new Mont([0,-.076,0]),t='areia',q=faixa(M4,A2,-.6,-.303);m.poe('mag',M4,A1,[1],{s:[1,.72,1],o:[0,.06,-.08]}).poe('main',M4,A1,[0,2,4,5],{tom:t}).poe('main',M4,A1,[5],{d:[0,0,-.155],tom:t}).poe('main',M4,A2,[4]).poe('main',M4,A2,menos(M4,A2,4,...ALCA,...q,11),CRU).poe('main',M4,A2,[11],{d:[0,0,-.155],cru:1}).poe('main',M4,A2,[3],{d:[0,0,-.152],cru:1}).poe('main',M4,A2,[3],{s:[1.12,1.12,1.4],o:[0,.1,-.479],d:[0,0,-.29],cru:1}).poe('main',M4,A2,[0],{s:[1.15,1.15,1.5],o:[0,.1,-.479],d:[0,0,-.29],cru:1});return m},
 kova(){const m=new Mont([0,-.09,.005]),t=[0,3,7,9,14];m.poe('mag',AK,K,[13]).poe('bolt',AK,K,[11],CRU).poe('main',AK,K,t).poe('main',AK,K,menos(AK,K,11,13,...t),CRU);return m},
 // AK modernizada: mobília preta e coronha retrátil
 caiman(){const m=new Mont([0,-.09,.005]),t='preto',q=[0,3,7,14];m.poe('mag',AK,K,[13],{s:[1,.84,1],o:[0,.07,-.12],tom:t}).poe('bolt',AK,K,[11],{tom:t,cru:1}).poe('main',AK,K,q,{tom:t}).poe('main',AK,K,menos(AK,K,9,11,13,...q),{tom:t,cru:1}).poe('main',AK,K,[9],{corta:[.092,-1],tom:t}).poe('main',M4,A1,[4],{d:[0,-.013,.012]}).poe('main',M4,A2,[13,17,18,20,30,31],{d:[0,-.013,.012],cru:1});return m},
 // apoio: cano longo e tambor
 jequi(){const m=new Mont([0,-.09,.005]),q=[1,2,6,16,26,27],t=[0,3,7,9,14],d=-.16;m.poe('bolt',AK,K,[11],CRU).poe('main',AK,K,t).poe('main',AK,K,menos(AK,K,11,13,18,21,...t,...q),CRU).poe('main',AK,K,q,{d:[0,0,d],cru:1}).poe('main',AK,K,[2],CRU).poe('main',AK,K,[21],{s:[1.18,1.18,1.7],o:[0,.102,-.274],cru:1}).poe('mag',AK,K,[13],{s:[1.04,.34,1.0],o:[0,.08,-.09]});return m},
 mako(){const m=new Mont([0,-.14,.028]),V='Vector';m.poe('main','smg',V,menos('smg',V,3)).poe('bolt','smg',V,[3],CRU).poe('mag','smg','Magazine','*').poe('main','smg','Grip','*',CRU);return m},
 trovao(){const m=new Mont([0,-.077,.015]),V='Mossberg500';m.poe('main','shotgun',V,[0]).poe('main','shotgun',V,menos('shotgun',V,0),CRU).poe('main','shotgun','Stock','*').poe('main','shotgun','MagazineTube','*',CRU).poe('bolt','shotgun','Forend','*');return m},
 garoa(){const m=new Mont([0,-.09,.015]),s={s:[1.55,1.55,1.75],o:[0,.112,-.088],d:[0,.006,0],cru:1},t=[0,2,5];m.poe('mag','sniper',SN,[6,7,8],CRU).poe('bolt','sniper',SN,[1],CRU).poe('main','sniper',SN,t).poe('main','sniper',SN,menos('sniper',SN,1,6,7,8,...t),CRU).poe('main','sniper',LC,[1],CRU).poe('mira','sniper',LC,menos('sniper',LC,1),s).poe('mira','sniper',LC+'_glass','*',s);return m},
 sagui(){const m=new Mont([0,-.052,.022]),f=[5,8,9,7,18];m.poe('bolt','pistol',PT,[1]).poe('bolt','pistol',PT,f,CRU).poe('main','pistol',PT,[0]).poe('main','pistol',PT,menos('pistol',PT,0,1,...f),CRU);return m},
 zagaia(){const m=new Mont([0,-.052,.022]),f=[5,8,9,7,18],t='preto';m.poe('bolt','pistol',PT,[1],{tom:t}).poe('bolt','pistol',PT,f,{tom:t,cru:1}).poe('main','pistol',PT,[0],{tom:t}).poe('main','pistol',PT,menos('pistol',PT,0,1,2,11,...f),{tom:t,cru:1}).poe('main','pistol',PT,[2],{s:[1.12,1.12,1],o:[0,.065,-.1],corta:[-.158,1],tom:t,cru:1}).poe('main','pistol',PT,[11],{d:[0,.001,.02],tom:t,cru:1});return m}};
// acessórios tirados dos mesmos modelos; a base de cada um fica em y=0, z=0
const lente=(s,o={})=>{const m=new Mont([0,-.1345,.088]),e={s,o:[0,.1345,-.088],cru:1,...o};return m.poe('tubo','sniper',LC,menos('sniper',LC,1),e).poe('tubo','sniper',LC+'_glass','*',e)};
export const ACES={
 holo:()=>new Mont([0,-.176,.147]).poe('p','smg','Holosight','*',CRU).poe('p','smg','Glass',[0],CRU),
 luneta:()=>lente([1.9,1.9,1.55],TUBO),reflex:()=>lente([1.75,1.75,.6],TUBO),longa:()=>lente([1.95,1.95,2.5]),
 vertical:()=>new Mont([0,-.077,.344]).poe('p','smg','Grip','*',CRU),
 boca:()=>new Mont([0,-.1,.479]).poe('p',M4,A2,[0],{s:[1.45,1.45,1.7],o:[0,.1,-.479],cru:1})};
/* ---- texturas ---- */
export const TEX={};
// cobre as marcas estampadas na mira holográfica com a própria pintura dela
function limpa(b){const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d'),e=b.width/512;x.drawImage(b,0,0);for(const[X,Y,w,h]of[[76,236,106,34],[102,278,66,38],[118,400,36,30]])for(let y=0;y<h;y+=30)x.drawImage(b,112*e,335*e,46*e,Math.min(30,h-y)*e,X*e,(Y+y)*e,w*e,Math.min(30,h-y)*e);return c}
export async function texturas(aniso=4){await Promise.all(Object.entries(IMAGENS).map(async([k,m])=>{const t=async(i,srgb)=>{if(!i)return null;let b=await createImageBitmap(new Blob([i.dados],{type:i.tipo}));if(k==='smg/Holosight'&&srgb)b=limpa(b);const x=new THREE.Texture(b);x.flipY=false;x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=aniso;x.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;x.needsUpdate=true;return x};
  const r=TEX[k]={cor:await t(m.cor,1),orm:await t(m.orm),nor:await t(m.nor),alfa:m.alfa,rf:m.rf,mf:m.mf,lum:.05};
  if(r.cor){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(r.cor.image,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let s=0;for(let i=0;i<d.length;i+=4)s+=((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255)**2.2;r.lum=Math.max(.012,s/256)}}))}
