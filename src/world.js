import * as THREE from 'three';
import {G,S,clamp} from './state.js';
/* ---------- texturas procedurais ---------- */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R0=mulberry(77),LAT=Float32Array.from({length:4096},()=>R0());
const lat=(x,y,p)=>LAT[((((y%p)+p)%p)*61+(((x%p)+p)%p)*17+p*7)&4095];
function vn(u,v,p){const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=lat(i,j,p),b=lat(i+1,j,p),c=lat(i,j+1,p),d=lat(i+1,j+1,p);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
const fbm=(u,v,p,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(u,v,p);n+=a;a*=.5;p*=2}return s/n};
const edge=(x,w)=>clamp(Math.min(x,1-x)/w,0,1);
// cada função devolve [tom, altura, rugosidade, metal, corR, corG, corB]
const crack=(u,v,p,w)=>{const a=Math.abs(fbm(u,v,p,4)-.5),b=Math.abs(fbm(u+.37,v+.61,p+1,4)-.5);return clamp(1-Math.min(a,b*1.3)/w,0,1)};
const TEX={
 asphalt:[512,(u,v)=>{const g=vn(u,v,170),g2=vn(u,v,90),n=fbm(u,v,4,5),k=crack(u,v,3,.011)*(vn(u,v,4)>.42?1:.15),pt=clamp((fbm(u+.2,v+.7,3,3)-.6)*9,0,1);return[(.3+.2*n+.16*g*g2)*(1-.78*k)*(1-.3*pt),g*.3+g2*.2+n*.25-k*.7-pt*.2,.72+.22*g-.15*pt,0,1,.99,.96]},.3],
 rust:[512,(u,v)=>{const n=fbm(u,v,5,6),m=fbm(u+.4,v+.2,14,4),p=clamp((n-.46)*8,0,1),f=vn(u,v,110);return[(.62-.2*p+.25*(m-.5)+.1*f)*(1-.25*p),p*.3+m*.3+f*.1,.5+.42*p,.55-.5*p,1,1-.42*p,1-.68*p]},.35],
 paint:[512,(u,v)=>{const n=fbm(u,v,4,6),m=fbm(u+.1,v+.5,22,3),p=clamp((n-.6)*14,0,1),d=fbm(u,v+.3,3,4),s=vn(u,v,140)>.93?.1:0;return[(.74-.25*d)*(1-.45*p)+s,(1-p)*.35+m*.08,.34+.3*d+.4*p,.35*(1-p),1,1-.4*p,1-.66*p]},.4],
 entulho:[512,(u,v)=>{const a=vn(u,v,18),b=vn(u+.3,v,42),c=fbm(u,v,7,5);return[.3+.3*c+.22*(b>.6?b:.2)+.12*a,a*.7+b*.6+c*.4,.92,0,1,.95,.88]},.35],
 cobble:[512,(u,v)=>{const r=8,y=v*r,j=Math.floor(y),x=u*r+(j&1)*.5,i=Math.floor(x),e=Math.min(edge(x-i,.16),edge(y-j,.16)),t=lat(i,j,8),n=fbm(u,v,16);return[.32+.28*t*e+.22*n,.2+e*.6+n*.25,.28+.5*n+(1-e)*-.15,0,1,1,1.06]},.5],
 plaster:[512,(u,v)=>{const n=fbm(u,v,8,5),m=fbm(u+.2,v+.4,3,5),p=clamp((m-.6)*26,0,1),y=v*14,j=Math.floor(y),x=u*7+(j&1)*.5,e=Math.min(edge(x%1,.07),edge(y-j,.14)),k=crack(u,v,4,.006);return[((.7+.25*n)*(1-p)+(.28+.2*e)*p)*(1-.5*k*(1-p)),(1-p)*.8+n*.15+p*e*.4-k*.3,.88,0,1,1-.22*p,1-.34*p]},.3],
 brick:[512,(u,v)=>{const y=v*16,j=Math.floor(y),x=u*8+(j&1)*.5,i=Math.floor(x),e=Math.min(edge(x-i,.07),edge(y-j,.14)),t=lat(i,j,8),n=fbm(u,v,32,3);return[(.4+.35*t)*e+.35*(1-e)+.15*n,e*.7+n*.2,.85,0,1,.96,.92]},.5],
 concrete:[512,(u,v)=>{const n=fbm(u,v,6,6),l=Math.min(edge(u*2%1,.012),edge(v*2%1,.012)),k=crack(u,v,4,.008)*(vn(u,v,3)>.5?1:.1),st=fbm(u,v*.14,20,3);return[(.42+.35*n+.12*st)*(.65+.35*l)*(1-.65*k),n*.3+l*.4-k*.5,.6+.36*n,0,1,.985,.955]},.3],
 wood:[512,(u,v)=>{const x=u*6,i=Math.floor(x),e=edge(x-i,.06),g=fbm(u*1+i*.13,v*.12+i*.3,48,3),t=lat(i,3,6);return[(.4+.25*t+.3*g)*(.4+.6*e),e*.6+g*.25,.7,0,1,.82,.62]},.5],
 metal:[512,(u,v)=>{const x=u*2,y=v*2,e=Math.min(edge(x%1,.02),edge(y%1,.02)),n=fbm(u,v,24,3),bx=Math.hypot((x%1-.5)*2,(y%1-.5)*2),s=fbm(u,v,5,4);return[(.55+.18*n)*(.5+.5*e)-(s>.6?(s-.6)*.8:0),e*.6+(bx>1.18&&bx<1.24?.3:0)+n*.05,.38+.35*s,.75,1,1,1.03]},.3],
 corr:[256,(u,v)=>{const w=.5+.5*Math.sin(u*Math.PI*2*8),k=clamp(w*1.8-.4,0,1),s=fbm(u,v,6,5);return[(.5+.2*k)-(s>.58?(s-.58)*1.3:0),k,.5+.3*s,.35,1,1,1]},.25],
 deck:[512,(u,v)=>{const a=u*20,b=v*20,i=Math.floor(a),j=Math.floor(b),q=(i+j)&1,p=a-i-.5,r=b-j-.5,d=q?Math.hypot(p*.45,r*1.7):Math.hypot(p*1.7,r*.45),k=d<.2?1:0,s=fbm(u,v,5,5);return[.42+.2*k+.2*s-(s>.6?.2:0),k*.7+s*.1,.32+.5*s,.55,1,1,1]},.4],
 snow:[512,(u,v)=>{const n=fbm(u,v,5,6),g=vn(u,v,256);return[.84+.12*n+.04*g,n+.04*g,.75-.25*(g>.93?1:0),0,.94,.98,1.06]},.25],
 ice:[256,(u,v)=>{const n=fbm(u,v,4,5),c=Math.abs(fbm(u+.3,v,6,4)-.5);return[.6+.3*n+(c<.012?.3:0),n*.4,.12+.25*n,0,.75,.92,1.12]},.3],
 tile:[256,(u,v)=>{const x=u*8,y=v*6,w=Math.abs(Math.sin(x*Math.PI)),e=y%1;return[.4+.3*w+.15*e+.15*lat(Math.floor(x),Math.floor(y),24),w*.8+e*.4,.75,0,1,.9,.85]},.5],
 floor:[512,(u,v)=>{const x=u*4,y=v*4,i=Math.floor(x),j=Math.floor(y),e=Math.min(edge(x-i,.03),edge(y-j,.03)),n=fbm(u,v,12,4),c=(i+j)&1;return[((c?.72:.38)+.12*n)*(.5+.5*e),e*.4+n*.05,.22+.3*n,0,1,1,1]},.25],
 leaf:[256,(u,v)=>{const n=fbm(u,v,24,3),m=fbm(u,v,8);return[.3+.7*n*m*1.6,n,.8,0,1,1,1]},.4]};
const cache={};
export function texSet(name){
 if(cache[name])return cache[name];
 const [n,fn,uvs]=TEX[name],a=new Uint8Array(n*n*4),nm=new Uint8Array(n*n*4),rm=new Uint8Array(n*n*4),h=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,r=fn(x/n,y/n),g=clamp(r[0],0,1);h[k]=r[1];a[k*4]=clamp(g*r[4],0,1)*255;a[k*4+1]=clamp(g*r[5],0,1)*255;a[k*4+2]=clamp(g*r[6],0,1)*255;a[k*4+3]=255;rm[k*4+1]=clamp(r[2],.04,1)*255;rm[k*4+2]=r[3]*255;rm[k*4+3]=255}
 const st=n/512*3.2;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*st,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*st,l=1/Math.hypot(dx,dy,1);nm[k*4]=(-dx*l*.5+.5)*255;nm[k*4+1]=(-dy*l*.5+.5)*255;nm[k*4+2]=(l*.5+.5)*255;nm[k*4+3]=255}
 const mk=(d,srgb)=>{const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=S.tex;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
 return cache[name]={map:mk(a,1),normalMap:mk(nm),orm:mk(rm),uvs}}
const mats={};
export const wetU={value:.5};let noiseT=null;
function noiseTex(){if(noiseT)return noiseT;const n=256,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,u=x/n,v=y/n;d[k]=fbm(u,v,4,6)*255;d[k+1]=fbm(u+.5,v+.3,9,5)*255;d[k+2]=vn(u,v,96)*255;d[k+3]=255}noiseT=new THREE.DataTexture(d,n,n);noiseT.wrapS=noiseT.wrapT=THREE.RepeatWrapping;noiseT.magFilter=THREE.LinearFilter;noiseT.minFilter=THREE.LinearMipmapLinearFilter;noiseT.generateMipmaps=true;noiseT.anisotropy=4;noiseT.needsUpdate=true;return noiseT}
let detT=null;
function detTex(){if(detT)return detT;const n=512,h=new Float32Array(n*n),d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,pit=vn(u+.4,v+.1,70);h[y*n+x]=vn(u,v,200)*.45+vn(u,v,96)*.35+fbm(u,v,24,3)*.5-(pit>.82?(pit-.82)*3.2:0)}for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*2.4,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*2.4,l=1/Math.hypot(dx,dy,1);d[k*4]=(-dx*l*.5+.5)*255;d[k*4+1]=(-dy*l*.5+.5)*255;d[k*4+2]=clamp(h[k]*.85,0,1)*255;d[k*4+3]=255}
 detT=new THREE.DataTexture(d,n,n);detT.wrapS=detT.wrapT=THREE.RepeatWrapping;detT.magFilter=THREE.LinearFilter;detT.minFilter=THREE.LinearMipmapLinearFilter;detT.generateMipmaps=true;detT.anisotropy=S.tex;detT.needsUpdate=true;return detT}
export const lampU={value:1},snowU={value:0};
// quebra a repetição, escorre sujeira nas paredes e cria poças no chão
function surface(m,name){const gnd=/cobble|asphalt|deck|concrete/.test(name)?1:0;m.onBeforeCompile=s=>{s.uniforms.uN={value:noiseTex()};s.uniforms.uWet=wetU;s.uniforms.uD={value:detTex()};s.uniforms.uSn=snowU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;vWN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform sampler2D uN,uD;uniform float uWet,uSn;float gPud=0.,gSn=0.;vec3 gDt=vec3(.5);').replace('#include <color_fragment>',`#include <color_fragment>
{vec3 an=abs(vWN);vec2 q=an.y>.6?vWP.xz:an.x>an.z?vWP.zy:vWP.xy;vec3 a=texture2D(uN,q*.037).rgb,b=texture2D(uN,q*.21+a.rg*.05).rgb;float dt=texture2D(uN,q*1.9).b;float k=mix(.62,1.22,smoothstep(.25,.75,a.r))*mix(.8,1.14,b.g)*mix(.86,1.12,dt);
 if(an.y<.4){float st=texture2D(uN,vec2(q.x*.33,q.y*.018)).g;k*=mix(1.,.55,smoothstep(.5,.72,st));}else if(vWN.y>.6){gPud=float(${gnd})*uWet*smoothstep(.53,.6,a.r*.65+b.r*.35);k*=1.-.62*gPud;}
 gDt=texture2D(uD,q*1.15).rgb;k*=mix(.74,1.22,gDt.b);if(vWN.y>.5){gSn=uSn*smoothstep(.2,.42,a.g*.6+b.r*.4+gDt.b*.12);gPud*=1.-gSn;}
 diffuseColor.rgb*=k;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.04,.98,.9),.22);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.72,.77)*mix(.85,1.08,gDt.b),gSn);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor+(gDt.b-.5)*.22,.04,1.),.045,gPud);roughnessFactor=mix(roughnessFactor,.82,gSn);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=(1.-gPud)*(1.-gSn);').replace('#include <normal_fragment_maps>','vec3 gN0=normal;\n#include <normal_fragment_maps>\n{vec3 dn=vec3(gDt.rg*2.-1.,0.);vec3 T=abs(vWN.y)>.6?vec3(1,0,0):abs(vWN.x)>abs(vWN.z)?vec3(0,0,1):vec3(1,0,0),B=abs(vWN.y)>.6?vec3(0,0,1):vec3(0,1,0);normal=normalize(mix(normal,gN0,gSn*.7)+((viewMatrix*vec4(T*dn.x+B*dn.y,0.)).xyz)*.75);}normal=normalize(mix(normal,gN0,gPud*.96));')};m.customProgramCacheKey=()=>'sf'+gnd}
const LEDFX={led:'1.0',ledChase:'.12+1.6*pow(.5+.5*sin((vLU.x+vLU.y)*2.6-uT*5.),6.)',ledPulse:'.35+.75*(.5+.5*sin(uT*2.2+vLU.x*.4))',ledFlick:'(fract(sin(floor(uT*14.)*12.9)*437.5)>.12?1.:.15)',ledRainbow:'1.',ledBlinkA:'(step(fract(uT*.8),.5)*.96+.04)',ledBlinkB:'(step(fract(uT*.8+.5),.5)*.96+.04)'};
export function getMat(name){
 if(mats[name])return mats[name];let m;
 if(name in LEDFX){m=new THREE.MeshBasicMaterial({vertexColors:true});m.color.setScalar(name==='led'?2.1:2.6);
  m.onBeforeCompile=s=>{s.uniforms.uT=G.timeU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLU=uv;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLU;uniform float uT;').replace('#include <color_fragment>','#include <color_fragment>\n'+(name==='ledRainbow'?'diffuseColor.rgb=diffuse*(.08+.92*clamp(abs(fract(vec3((vLU.x+vLU.y)*.22-uT*.35)+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.));':`diffuseColor.rgb*=${LEDFX[name]};`))};m.customProgramCacheKey=()=>name;
 }else if(name==='glass')m=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.22,roughness:.06,metalness:.5,depthWrite:false,side:THREE.DoubleSide});
 else{const t=texSet(name);m=new THREE.MeshStandardMaterial({map:t.map,normalMap:t.normalMap,roughnessMap:t.orm,metalnessMap:t.orm,roughness:1,metalness:1,vertexColors:true});m.userData.uvs=t.uvs;surface(m,name)}
 return mats[name]=m}
/* ---------- construtor de mapas ---------- */
const col=new THREE.Color();
export class Builder{
 constructor(){this.g={};this.boxes=[];this.lights=[];this.signs=[];this.extra=new THREE.Group();this.fires=[];this.cones=[];this.plain=[]}
 buf(m){return this.g[m]||(this.g[m]={p:[],n:[],u:[],c:[]})}
 // x,z = centro; y = base
 box(x,y,z,w,h,d,mat='concrete',tint=0xffffff,o={}){
  const x0=x-w/2,x1=x+w/2,y1=y+h,z0=z-d/2,z1=z+d/2;
  if(o.solid!==false)this.boxes.push({x0,y0:y,z0,x1,y1,z1,mat});
  if(o.vis===false)return this;
  const b=this.buf(mat),us=getMat(mat).userData.uvs||1;col.set(tint);const c=[col.r,col.g,col.b],lit=mat.startsWith('led')||mat==='glass',ao=lit||h<.5?1:h>1.5?.5:.72;
  const F=(vs,n,uv)=>{for(const i of[0,1,2,0,2,3]){const v=vs[i];b.p.push(...v);b.n.push(...n);b.u.push(uv[i][0]*us,uv[i][1]*us);const k=n[1]===0&&v[1]===y?ao:n[1]<0?.6:1;b.c.push(c[0]*k,c[1]*k,c[2]*k)}};
  F([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[[x0,-z1],[x1,-z1],[x1,-z0],[x0,-z0]]);
  if(!o.noBottom)F([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,-1,0],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
  F([[x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],[[x0,y],[x1,y],[x1,y1],[x0,y1]]);
  F([[x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],[[-x1,y],[-x0,y],[-x0,y1],[-x1,y1]]);
  F([[x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],[[-z1,y],[-z0,y],[-z0,y1],[-z1,y1]]);
  F([[x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],[[z0,y],[z1,y],[z1,y1],[z0,y1]]);
  return this}
 // por limites
 bb(x0,x1,y0,y1,z0,z1,mat,tint,o){return this.box((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,mat,tint,o)}
 fire(x,y,z,s=1){this.fires.push({x,y,z,s});this.lights.push({p:new THREE.Vector3(x,y+.9*s,z),c:new THREE.Color(0xff7a2a),i:52*s,range:15,flick:4});return this}
 cone(x,y,z,h,r,color,k=1){this.cones.push([x,y,z,h,r,new THREE.Color(color),k]);return this}
 geoM(geo,M,mat,tint=0xffffff){const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(M);const b=this.buf(mat);col.set(tint);const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array;for(let i=0;i<P.length;i++){b.p.push(P[i]);b.n.push(N[i])}for(let i=0;i<U.length;i++)b.u.push(U[i]);for(let i=0;i<P.length/3;i++)b.c.push(col.r,col.g,col.b);return this}
 geo(geo,x,y,z,mat,tint=0xffffff,rx=0,ry=0,rz=0,sc=1){
  const g=geo.index?geo.toNonIndexed():geo.clone(),m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof sc==='number'?new THREE.Vector3(sc,sc,sc):sc);g.applyMatrix4(m);
  const b=this.buf(mat);col.set(tint);const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array;
  for(let i=0;i<P.length;i++){b.p.push(P[i]);b.n.push(N[i])}for(let i=0;i<U.length;i++)b.u.push(U[i]*2);for(let i=0;i<P.length/3;i++)b.c.push(col.r,col.g,col.b);return this}
 cyl(x,y,z,r,h,mat,tint,o={}){this.geo(new THREE.CylinderGeometry(o.r2??r,r,h,o.seg||16),x,y+h/2,z,mat,tint);if(o.solid!==false)this.boxes.push({x0:x-r*.88,x1:x+r*.88,y0:y,y1:y+h,z0:z-r*.88,z1:z+r*.88,mat});return this}
 light(x,y,z,color,i=40,range=16,flick=0){this.lights.push({p:new THREE.Vector3(x,y,z),c:new THREE.Color(color),i,range,flick});return this}
 stairs(x0,x1,z0,z1,y0,y1,dir,mat,tint){ // dir: '+x','-x','+z','-z' = sentido em que sobe
  const n=Math.ceil((y1-y0)/.27),ax=dir[1]==='x',L=ax?x1-x0:z1-z0;
  for(let i=0;i<n;i++){const t=(y1-y0)*(i+1)/n;let a=L*i/n,b=L;if(dir[0]==='-'){a=0;b=L*(1-i/n)}
   ax?this.bb(x0+a,x0+b,y0+t-(y1-y0)/n,y0+t,z0,z1,mat,tint,{noBottom:1}):this.bb(x0,x1,y0+t-(y1-y0)/n,y0+t,z0+a,z0+b,mat,tint,{noBottom:1})}return this}
 wall(ax,at,a0,a1,y,h,t,mat,tint,ops=[]){
  const P=(s,e,b,u)=>{if(e-s>.02&&u-b>.02)ax==='x'?this.bb(s,e,y+b,y+u,at-t/2,at+t/2,mat,tint):this.bb(at-t/2,at+t/2,y+b,y+u,s,e,mat,tint)};
  let c=a0;for(const[m,w,b,u]of[...ops].sort((p,q)=>p[0]-q[0])){P(c,m-w/2,0,h);P(m-w/2,m+w/2,0,b);P(m-w/2,m+w/2,u,h);c=m+w/2}P(c,a1,0,h);return this}
 room(x0,x1,z0,z1,y,h,mat,tint,o={}){const t=.3;
  this.wall('x',z0+t/2,x0,x1,y,h,t,mat,tint,o.n);this.wall('x',z1-t/2,x0,x1,y,h,t,mat,tint,o.s);this.wall('z',x0+t/2,z0+t,z1-t,y,h,t,mat,tint,o.w);this.wall('z',x1-t/2,z0+t,z1-t,y,h,t,mat,tint,o.e);
  if(o.roof!==false)this.bb(x0-.15,x1+.15,y+h,y+h+.3,z0-.15,z1+.15,o.roofMat||'concrete',o.roofTint||0x9aa0aa);if(o.floor)this.bb(x0+t,x1-t,y-.02,y+.02,z0+t,z1-t,o.floor,o.floorTint||0xffffff,{solid:false});return this}
 sign(text,x,y,z,ry,w,h,color,o={}){
  const c=document.createElement('canvas');c.width=512;c.height=Math.max(64,Math.round(512*h/w));const k=c.getContext('2d');if(o.bg){k.fillStyle=o.bg;k.fillRect(0,0,c.width,c.height)}
  let fs=c.height*.62;k.font=`${o.italic?'italic ':''}900 ${fs}px "Trebuchet MS",Ubuntu,sans-serif`;const tw=k.measureText(text).width;if(tw>470){fs*=470/tw;k.font=`${o.italic?'italic ':''}900 ${fs}px "Trebuchet MS",Ubuntu,sans-serif`}
  k.textAlign='center';k.textBaseline='middle';k.shadowColor=color;k.shadowBlur=22;k.strokeStyle=color;k.lineWidth=7;k.lineJoin='round';k.strokeText(text,256,c.height/2);k.shadowBlur=0;k.fillStyle='#fff';k.fillText(text,256,c.height/2);
  if(o.frame!==false){k.strokeStyle=color;k.lineWidth=6;k.strokeRect(8,8,496,c.height-16)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry;this.extra.add(m);this.signs.push({m,k:o.k||1.7,flick:o.flick||0});return this}
 // varal de luzinhas entre dois pontos
 string(ax,ay,az,bx,by,bz,n=16,sag=1.1,cols=[0xff3b6b,0xffc53b,0x3bffb0,0x3b9bff,0xd14bff]){
  this.bulbs=this.bulbs||[];let px=ax,py=ay,pz=az;for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=ay+(by-ay)*t-Math.sin(t*Math.PI)*sag;if(i){const l=Math.hypot(x-px,y-py,z-pz),g=new THREE.CylinderGeometry(.012,.012,l,3),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x-px,y-py,z-pz).normalize()),e=new THREE.Euler().setFromQuaternion(q);this.geo(g,(x+px)/2,(y+py)/2,(z+pz)/2,'plaster',0x111111,e.x,e.y,e.z)}
   if(i&&i<n)this.bulbs.push([x,y-.09,z,cols[i%cols.length]]);px=x;py=y;pz=z}return this}
 lamp(x,z,y=0,color=0xffb45e,h=4.4,o={}){this.cyl(x,y,z,.09,h,'metal',0x2b2f38,{seg:8});this.box(x,y,z,.36,.5,.36,'metal',0x22262e);this.box(x,y+h,z,.5,.12,.5,'metal',0x22262e,{solid:false});this.box(x,y+h-.34,z,.3,.34,.3,'led',color,{solid:false});this.cone(x,y+h-.36,z,h-.4,2.5,color);return this.light(x,y+h-.5,z,color,46,17,o.flick||0)}
 crate(x,z,y=0,s=1.1,tint=0xc79a63){this.box(x,y,z,s,s,s,'wood',tint);const e=s/2+.01,k=.09;for(const a of[-1,1])for(const b of[-1,1]){this.box(x+a*(e-k/2),y,z+b*(e-k/2),k,s+.02,k,'wood',0x7a5a38,{solid:false})}return this}
 build(){
  const root=new THREE.Group();
  for(const k in this.g){const b=this.g[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));const m=new THREE.Mesh(g,getMat(k)),lit=k.startsWith('led')||k==='glass';m.castShadow=!lit;m.receiveShadow=!lit;m.matrixAutoUpdate=false;root.add(m)}
  if(this.bulbs){const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.065,6,5),new THREE.MeshBasicMaterial(),this.bulbs.length),M=new THREE.Matrix4();this.bulbs.forEach((b,i)=>{im.setMatrixAt(i,M.makeTranslation(b[0],b[1],b[2]));im.setColorAt(i,col.set(b[3]).multiplyScalar(2.4))});im.frustumCulled=false;root.add(im);this.bulbMesh=im}
  // poças de luz no chão: baratas e valem para todas as lâmpadas
  if(this.lights.length){const pos=[],uv=[],c=[];for(const l of this.lights){let gy=-99;for(const b of this.boxes)if(l.p.x>b.x0&&l.p.x<b.x1&&l.p.z>b.z0&&l.p.z<b.z1&&b.y1<l.p.y-.4&&b.y1>gy)gy=b.y1;if(gy<-50||l.p.y-gy>9)continue;const r=Math.min(4.2,l.range*.27),k=.13;for(const[a,b]of[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){pos.push(l.p.x+a*r,gy+.035,l.p.z+b*r);uv.push(a,b);c.push(l.c.r*k,l.c.g*k,l.c.b*k)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
   root.add(new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uL:lampU},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'varying vec2 u;varying vec3 c;void main(){u=uv;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uL;varying vec2 u;varying vec3 c;void main(){float d=max(0.,1.-length(u));gl_FragColor=vec4(c*d*d*uL,1.);}'})))}
  // passada só de profundidade: evita sombrear pixels que ficarão cobertos
  {const P=[];for(const k in this.g)if(!k.startsWith('led')&&k!=='glass')P.push(this.g[k].p);const n=P.reduce((s,p)=>s+p.length,0),a=new Float32Array(n);let o=0;for(const p of P){a.set(p,o);o+=p.length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2}));m.renderOrder=-20;m.matrixAutoUpdate=false;root.add(m)}
  this.contact(root);
  if(this.cones.length){const P=[],C=[],F=[],N=[];for(const[x,y,z,h,r,c,k]of this.cones){const n=28;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,t=[Math.cos(a),Math.sin(a)],u=[Math.cos(b),Math.sin(b)],r0=.12;for(const[q,l]of[[t,0],[t,1],[u,1],[t,0],[u,1],[u,0]]){const R=l?r:r0;P.push(x+q[0]*R,y-l*h,z+q[1]*R);N.push(q[0],.25,q[1]);C.push(c.r*k,c.g*k,c.b*k);F.push(1-l)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('f',new THREE.Float32BufferAttribute(F,1));
   const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uL:lampU},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexColors:true,vertexShader:'attribute float f;varying float a;varying vec3 c,vn,vp;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);vn=normalMatrix*normal;vp=-m.xyz;a=f*smoothstep(1.,4.,-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float uL;varying float a;varying vec3 c,vn,vp;void main(){float e=abs(dot(normalize(vn),normalize(vp)));gl_FragColor=vec4(c*a*a*e*e*e*.17*uL*uL,1.);}'}));m.renderOrder=2;root.add(m)}
  root.add(this.extra);return root}
 // sombra de contato assada: ancora objetos no chão quase de graça
 contact(root){const P=[],U=[],H=[];for(const b of this.boxes){const w=b.x1-b.x0,d=b.z1-b.z0,h=b.y1-b.y0;if(h<.35||b.y0<-.2&&h>12&&w>60||w>45||d>45)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;let gy=-99;for(const q of this.boxes)if(q!==b&&q.y1<=b.y0+.06&&q.y1>gy&&cx>q.x0&&cx<q.x1&&cz>q.z0&&cz<q.z1)gy=q.y1;if(b.y0-gy>.5)continue;const e=Math.min(.95,.3+h*.28),x0=b.x0-e,x1=b.x1+e,z0=b.z0-e,z1=b.z1+e,y=gy+.018+(P.length%7)*.0008;for(const[x,z]of[[x0,z0],[x0,z1],[x1,z1],[x0,z0],[x1,z1],[x1,z0]]){P.push(x,y,z);U.push(x-cx,z-cz);H.push(w/2,d/2,e)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('hf',new THREE.Float32BufferAttribute(H,3));const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,vertexShader:'attribute vec3 hf;varying vec2 u;varying vec3 h;void main(){u=uv;h=hf;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying vec3 h;void main(){vec2 q=max(abs(u)-h.xy,0.);float d=clamp(1.-length(q)/h.z,0.,1.);gl_FragColor=vec4(0.,0.,0.,d*d*.62);}'}));m.renderOrder=1;root.add(m)}
}
/* ---------- colisão ---------- */
export class World{
 constructor(boxes){this.boxes=boxes;this.shots=boxes.filter(b=>b.mat!=='glass')}
 hit(x,y,z,h,r=.35){for(const b of this.boxes)if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&y+h>b.y0&&y<b.y1)return b;return null}
 topIn(x,y,z,h,r=.35){let t=-1e9;for(const b of this.boxes)if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&y+h>b.y0&&y<b.y1&&b.y1>t)t=b.y1;return t}
 move(a,dx,dy,dz){ // a:{pos,h,grounded}
  const p=a.pos,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))/.28));dx/=n;dy/=n;dz/=n;let was=a.grounded,blocked=false;
  for(let i=0;i<n;i++){
   for(const ax of['x','z']){const d=ax==='x'?dx:dz;if(!d)continue;const o=p[ax];p[ax]+=d;if(this.hit(p.x,p.y,p.z,a.h)){const t=this.topIn(p.x,p.y,p.z,a.h);if((was||dy<=0)&&t-p.y<=.56&&!this.hit(p.x,t+.002,p.z,a.h)){a.step=(a.step||0)+t+.002-p.y;p.y=t+.002}else{p[ax]=o;blocked=true}}}
   p.y+=dy;const b=this.hit(p.x,p.y,p.z,a.h);if(b){if(dy<=0){const t=this.topIn(p.x,p.y,p.z,.6);if(t-p.y>.6){// invadiu uma caixa pelo lado: sai pelo lado, nunca para cima
     p.y-=dy;const c=this.hit(p.x,p.y,p.z,a.h);if(c){const e=[[p.x+.352-c.x0,'x',-1],[c.x1-p.x+.352,'x',1],[p.z+.352-c.z0,'z',-1],[c.z1-p.z+.352,'z',1]].sort((u,v)=>u[0]-v[0]);for(const[k,ax,sg]of e){const o=p[ax];p[ax]+=sg*k;if(!this.hit(p.x,p.y,p.z,a.h))break;p[ax]=o}}}else p.y=t>-1e8?t+.002:p.y-dy;a.grounded=true}else{p.y-=dy}a.vel.y=0;dy=0}else if(dy<0)a.grounded=false}
  if(dy>0)a.grounded=false;
  if(was&&!a.grounded&&a.vel.y<=0){for(let s=.08;s<=.56;s+=.08)if(this.hit(p.x,p.y-s,p.z,a.h)){const t=this.topIn(p.x,p.y-s,p.z,.6);if(t<=p.y){a.step=(a.step||0)+t+.002-p.y;p.y=t+.002;a.grounded=true;a.vel.y=0}break}}
  return blocked}
 // topo mais alto abaixo de y numa área de raio r
 chao(x,z,y,r=.3){let t=-1e9;for(const b of this.boxes)if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&b.y1<=y&&b.y1>t)t=b.y1;return t}
 /* procura uma beirada na direção (dx,dz). Fina (mureta, peitoril de janela): passa por cima e desce do outro lado.
    Larga (caixote, carro, laje): sobe e fica em pé, ou agachado se o teto for baixo. hx,hy,hz: onde a mão apoia */
 ledge(p,dx,dz,maxH=2.1,minH=.58){const tops=new Set(),nx=-dz,nz=dx;
  for(const d of[.44,.62,.8,1.02]){tops.clear();const x=p.x+dx*d,z=p.z+dz*d;for(const b of this.boxes)if(x+.12>b.x0&&x-.12<b.x1&&z+.12>b.z0&&z-.12<b.z1&&b.y1>p.y+minH&&b.y1<=p.y+maxH&&b.y0<p.y+maxH)tops.add(b.y1);
   for(const top of[...tops].sort((a,b)=>a-b)){const dh=top-p.y;if(this.hit(p.x,p.y+.5,p.z,dh+.7,.2))continue;let e=.12;while(e<d&&!this.hit(p.x+dx*e,top-.06,p.z+dz*e,.04,.015))e+=.04;
    const face=e,hx=p.x+dx*(e+.07),hz=p.z+dz*(e+.07);
    // desvios laterais: encaixa no vão da janela mesmo chegando torto
    for(const s of[0,.17,-.17,.34,-.34,.5,-.5]){const ex=p.x+dx*(face+.2)+nx*s,ez=p.z+dz*(face+.2)+nz*s;if(this.hit(ex,top+.02,ez,1.12,.26))continue;
     if(dh<1.55)for(const o of[.62,.78,.95,1.12]){const ox=p.x+dx*(face+o)+nx*s,oz=p.z+dz*(face+o)+nz*s,g=this.chao(ox,oz,top-.3,.3);if(g<-50||this.hit(ox,top-.28,oz,1.38,.3))continue;const y=Math.max(g+.02,p.y-.5);if(this.hit(ox,y,oz,1.26,.355))continue;return{x:ox,y,z:oz,top,dh,over:true,low:!!this.hit(ox,y,oz,1.8,.34),hx,hy:top,hz}}
     for(const o of[.34,.46]){const cx=p.x+dx*(face+o)+nx*s,cz=p.z+dz*(face+o)+nz*s;if(!this.hit(cx,top+.02,cz,1.26,.355))return{x:cx,y:top+.02,z:cz,top,dh,over:false,low:!!this.hit(cx,top+.02,cz,1.8,.33),hx,hy:top,hz}}}}}
  return null}
 ray(o,d,max=200){let best=max,hb=null,ax=0,sg=1;const ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9);
  for(const b of this.shots){let t1=(b.x0-o.x)*ix,t2=(b.x1-o.x)*ix,lo=t1<t2?t1:t2,hi=t1<t2?t2:t1,a=0;
   t1=(b.y0-o.y)*iy;t2=(b.y1-o.y)*iy;let l=t1<t2?t1:t2,h=t1<t2?t2:t1;if(l>lo){lo=l;a=1}if(h<hi)hi=h;if(lo>hi)continue;
   t1=(b.z0-o.z)*iz;t2=(b.z1-o.z)*iz;l=t1<t2?t1:t2;h=t1<t2?t2:t1;if(l>lo){lo=l;a=2}if(h<hi)hi=h;if(lo>hi||lo<0||lo>=best)continue;best=lo;hb=b;ax=a}
  if(!hb)return null;const n=new THREE.Vector3();n.setComponent(ax,-Math.sign(d.getComponent(ax)));return{t:best,n,box:hb}}
 los(a,b){const d=_d.copy(b).sub(a),l=d.length();d.multiplyScalar(1/l);const ox=a.x,oy=a.y,oz=a.z,ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9);
  for(const q of this.shots){let t1=(q.x0-ox)*ix,t2=(q.x1-ox)*ix,lo=Math.min(t1,t2),hi=Math.max(t1,t2);t1=(q.y0-oy)*iy;t2=(q.y1-oy)*iy;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));t1=(q.z0-oz)*iz;t2=(q.z1-oz)*iz;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo<=hi&&hi>0&&lo<l&&lo>0)return false}return true}
 /* malha de navegação em camadas, gerada sozinha a partir das caixas */
 buildNav(b,seed){
  const N=[],cells=new Map(),key=(i,j)=>i*1000+j,W=Math.ceil(b.x1-b.x0),D=Math.ceil(b.z1-b.z0);
  for(let i=0;i<W;i++)for(let j=0;j<D;j++){const x=b.x0+i+.5,z=b.z0+j+.5,near=this.boxes.filter(q=>x+.38>q.x0&&x-.38<q.x1&&z+.38>q.z0&&z-.38<q.z1),ys=[...new Set(near.map(q=>q.y1))],L=[];
   for(const y of ys){if(y>(b.maxY??9)||y<(b.minY??-1))continue;const Y=y+.01;if(near.some(q=>Y+1.8>q.y0&&Y<q.y1))continue;L.push(N.length);N.push({x,y:Y,z,i,j,e:[],id:N.length})}if(L.length)cells.set(key(i,j),L)}
  for(const n of N)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c)continue;const L=cells.get(key(n.i+a,n.j+c));if(!L)continue;for(const k of L){const m=N[k],dy=m.y-n.y;if(dy>1.4||dy<-4.6)continue;let jump=0;if(dy>.56){const t=this.topIn((n.x+m.x)/2,n.y,(n.z+m.z)/2,1.2,.34);if(t-n.y>.56||m.y-t>.56){if(a&&c||this.hit(n.x,m.y+.02,n.z,1.7,.34))continue;jump=4}}const top=Math.max(n.y,m.y)+.02;if(this.hit((n.x+m.x)/2,top,(n.z+m.z)/2,1.75,.34))continue;if(a&&c&&(this.hit(n.x,top,m.z,1.75,.34)||this.hit(m.x,top,n.z,1.75,.34)))continue;n.e.push([k,jump+Math.hypot(a,c)+(dy<-.6?3:Math.abs(dy)*.6)])}}
  // passagens por janelas e muretas: liga células separadas por um obstáculo que dá para pular
  this.vault=new Set();const has=(n,k)=>n.e.some(e=>e[0]===k);for(const n of N)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const L1=cells.get(key(n.i+a,n.j+c));if(L1&&L1.some(k=>has(n,k)))continue;if(!this.hit(n.x+a*.62,n.y+.6,n.z+c*.62,.1,.2)&&!this.hit(n.x+a*.9,n.y+.6,n.z+c*.9,.1,.2))continue;const L=this.ledge(n,a,c,1.5,.58);if(!L||!L.over)continue;let m=null,md=1.05;const ci=Math.floor(L.x-b.x0),cj=Math.floor(L.z-b.z0);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const k of cells.get(key(ci+u,cj+v))||[]){const q=N[k],d=Math.hypot(q.x-L.x,q.z-L.z);if(d>=md||Math.abs(q.y-L.y)>.6||(q.x-n.x)*a+(q.z-n.z)*c<.9||this.hit((q.x+L.x)/2,Math.max(q.y,L.y)+.1,(q.z+L.z)/2,1.2,.26))continue;md=d;m=q}if(!m||has(n,m.id))continue;n.e.push([m.id,4.5]);this.vault.add(n.id*65536+m.id)}
  this.nodes=N;let s=this.nearNode(seed,true),f=new Uint8Array(N.length),r=new Uint8Array(N.length),rev=N.map(()=>[]);N.forEach(n=>n.e.forEach(e=>rev[e[0]].push(n.id)));
  const flood=(m,adj)=>{const q=[s.id];m[s.id]=1;while(q.length){for(const k of adj(q.pop()))if(!m[k]){m[k]=1;q.push(k)}}};flood(f,i=>N[i].e.map(e=>e[0]));flood(r,i=>rev[i]);
  N.forEach(n=>{n.ok=f[n.id]&&r[n.id]});N.forEach(n=>{n.e=n.e.filter(e=>N[e[0]].ok)});this.good=N.filter(n=>n.ok);this.cells=cells;this.nb=b;this.g=new Float32Array(N.length);this.from=new Int32Array(N.length);this.stamp=new Int32Array(N.length);this.done=new Int32Array(N.length);this.run=0}
 nearNode(p,any){if(this.cells&&!any){const i=Math.floor(p.x-this.nb.x0),j=Math.floor(p.z-this.nb.z0);let best=null,bd=1e9;for(let r=0;r<4&&!best;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const L=this.cells.get((i+a)*1000+j+c);if(L)for(const k of L){const n=this.nodes[k];if(!n.ok)continue;const d=(n.x-p.x)**2+(n.z-p.z)**2+(n.y-p.y)**2*6;if(d<bd){bd=d;best=n}}}if(best)return best}
  let b=null,bd=1e9;for(const n of(any?this.nodes:this.good)){const d=(n.x-p.x)**2+(n.z-p.z)**2+(n.y-p.y)**2*4;if(d<bd){bd=d;b=n}}return b}
 path(from,to){const N=this.nodes,a=this.nearNode(from),b=this.nearNode(to);if(!a||!b||a===b)return[];const run=++this.run,H=[],{g,from:fr,stamp,done}=this,h=n=>Math.hypot(n.x-b.x,n.z-b.z)+Math.abs(n.y-b.y)*.5;
  const push=(k,f)=>{let i=H.length;H.push([f,k]);while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return t[1]};
  g[a.id]=0;stamp[a.id]=run;fr[a.id]=-1;push(a.id,h(a));while(H.length){const k=pop();if(k===b.id)break;if(done[k]===run)continue;done[k]=run;for(const[m,c]of N[k].e){const t=g[k]+c;if(stamp[m]!==run||t<g[m]){stamp[m]=run;g[m]=t;fr[m]=k;push(m,t+h(N[m]))}}}
  if(stamp[b.id]!==run)return null;const P=[];let k=b.id;while(k!==-1){P.push(N[k]);k=fr[k]}return P.reverse()}
}
const _d=new THREE.Vector3();
/* ---------- céu ---------- */
export function makeSky(o){
 const u={uT:G.timeU,top:{value:new THREE.Color(o.top)},hor:{value:new THREE.Color(o.hor)},glow:{value:new THREE.Color(o.glow)},moon:{value:new THREE.Vector3(...o.sunDir).normalize()},moonC:{value:new THREE.Color(o.sunColor)},stars:{value:o.stars??1},clouds:{value:o.clouds??.5},sunK:{value:o.sunK??1},aur:{value:o.aurora??0},flash:{value:0}};
 const m=new THREE.Mesh(new THREE.SphereGeometry(420,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 d;uniform float uT,stars,clouds,aur,flash,sunK;uniform vec3 top,hor,glow,moon,moonC;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.5));c+=glow*exp(-y*7.);
 vec2 q=v.xz/(v.y+.22);
 vec2 sp=v.xz/(1.+v.y)*150.;float s=h(floor(sp));vec2 fp=fract(sp)-.5;c+=stars*step(.985,s)*smoothstep(.28,.0,length(fp))*(.5+.5*sin(uT*2.+s*900.))*y*2.2;
 float md=dot(v,moon);c+=sunK*moonC*(smoothstep(.9992,.9995,md)*2.2*(.75+.25*n(v.xy*90.))+pow(max(md,0.),220.)*.35+pow(max(md,0.),12.)*.08);
 if(aur>0.){for(int i=0;i<3;i++){float f=float(i);float w=q.y*.9+f*.55+sin(q.x*.9+uT*.12+f)*.5+fb(q*.8+uT*.03+f)*1.1;float b=exp(-abs(fract(w*.45)-.5)*11.);c+=aur*b*(.55+.45*n(vec2(q.x*9.+uT*.5,f)))*mix(vec3(.05,1.,.5),vec3(.65,.15,1.),clamp(y*1.6+f*.15,0.,1.))*smoothstep(.04,.3,y)*.5;}}
 float cl=smoothstep(.45,.85,fb(q*1.3+uT*.012))*clouds*smoothstep(.0,.2,y);c=mix(c,hor*1.5+moonC*.05,cl*.8);
 c+=flash*vec3(.7,.8,1.)*(.25+cl);gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;m.userData.u=u;return m}
export function makeSea(color){const m=new THREE.Mesh(new THREE.PlaneGeometry(700,700,90,90).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uT:G.timeU,c:{value:new THREE.Color(color.sea)},f:{value:new THREE.Color(color.fog)},m:{value:new THREE.Vector3(...color.sunDir).normalize()},mc:{value:new THREE.Color(color.sunColor)}},vertexShader:`uniform float uT;varying vec3 w;void main(){vec3 p=position;float k=smoothstep(8.,40.,abs(p.z)+max(0.,abs(p.x)-40.));p.y+=(sin(p.x*.09+uT*1.1)*1.1+sin(p.z*.13-uT*.9+p.x*.04)*.9)*(.35+.65*k);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float uT;uniform vec3 c,f,m,mc;varying vec3 w;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}
 float s(vec2 p){return n(p*.35+uT*.35)*.55+n(p*.9-uT*.6)*.3+n(p*2.3+uT)*.15;}
 void main(){vec2 p=w.xz;float a=s(p),e=.25;vec3 N=normalize(vec3(a-s(p+vec2(e,0)),.32,a-s(p+vec2(0,e))));vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(N,V),0.),4.);vec3 o=c*(.5+a*.8)+fr*f*2.2;o+=mc*pow(max(dot(reflect(-V,N),m),0.),90.)*1.6;o+=vec3(.35,.42,.48)*smoothstep(.7,.86,a+w.y*.05);float d=length(cameraPosition-w);gl_FragColor=vec4(mix(o,f,1.-exp(-d*.0095)),1.);}`}));m.position.y=-2.6;m.frustumCulled=false;return m}
