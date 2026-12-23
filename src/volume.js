import * as THREE from 'three';
/* Volume de luz: uma grade 3D calculada das caixas do mapa, com quanto céu cada ponto enxerga (alfa)
   e a luz de todas as lâmpadas já com paredes no caminho (cor). Custa uma leitura de textura por pixel. */
const vazio=new THREE.Data3DTexture(new Uint8Array([0,0,0,255]),1,1,1);vazio.needsUpdate=true;
export const volU={uVol:{value:vazio},uV0:{value:new THREE.Vector3()},uVi:{value:new THREE.Vector3(1,1,1)},uVk:{value:new THREE.Vector2(.2,1)},uVm:{value:0},uVc:{value:new THREE.Vector4(0,0,0,1)}};
const EMAX=7;let V=null;
export function fazVolume(boxes,lights,B){
 const x0=Math.floor(B.x0-6),x1=Math.ceil(B.x1+6),z0=Math.floor(B.z0-6),z1=Math.ceil(B.z1+6),y0=Math.floor(Math.min(-1,B.minY??-1)),y1=Math.ceil((B.maxY??8)+6),C=1,O=.5,nx=(x1-x0)/C,ny=(y1-y0)/C,nz=(z1-z0)/C,ox=nx*2,oy=ny*2,oz=nz*2,oc=new Uint8Array(ox*oy*oz);
 const fx=(a,b,o,n)=>{let p=Math.floor((a-o+.12)/O),q=Math.floor((b-o-.12)/O);if(q<p)p=q=Math.floor(((a+b)/2-o)/O);return[Math.max(0,p),Math.min(n-1,q)]};
 for(const b of boxes){if(b.mat==='glass'||b.y1-b.y0<.25&&Math.max(b.x1-b.x0,b.z1-b.z0)<3)continue;const[a,c]=fx(b.x0,b.x1,x0,ox),[d,e]=fx(b.y0,b.y1,y0,oy),[f,g]=fx(b.z0,b.z1,z0,oz);for(let y=d;y<=e;y++)for(let z=f;z<=g;z++)oc.fill(1,(y*oz+z)*ox+a,(y*oz+z)*ox+c+1)}
 const cheio=(x,y,z)=>x<0||z<0||x>=ox||z>=oz||y>=oy?0:y<0?1:oc[(y*oz+z)*ox+x];
 const D=[];for(let i=0;i<13;i++){const h=.12+.86*(i+.5)/13,a=i*2.39996,r=Math.sqrt(1-h*h);D.push([Math.cos(a)*r,h,Math.sin(a)*r,.35+h])}const W=D.reduce((s,d)=>s+d[3],0);
 const n=nx*ny*nz,L=new Float32Array(n*4),ok=new Uint8Array(n),id=(x,y,z)=>((z*ny+y)*nx+x);
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const k=id(x,y,z);
   // ponto de partida: um canto livre da célula
   let px=-1,py,pz,liv=0;for(let q=0;q<8;q++){const X=x*2+(q&1),Y=y*2+(q>>1&1),Z=z*2+(q>>2);if(!cheio(X,Y,Z)){liv++;if(px<0){px=X;py=Y;pz=Z}}}if(px<0)continue;ok[k]=1;
   let s=0;for(const[dx,dy,dz,w]of D){let X=px+.5+dx*.6,Y=py+.5+dy*.6,Z=pz+.5+dz*.6,v=1;for(let i=0;i<30;i++){X+=dx*.9;Y+=dy*.9;Z+=dz*.9;if(Y>=oy)break;if(cheio(X|0,Y|0,Z|0)){v=i/60;break}}s+=v*w}L[k*4+3]=s/W}
 for(const l of lights){const r=l.range,cx=(l.p.x-x0)/C,cy=(l.p.y-y0)/C,cz=(l.p.z-z0)/C,m=l.flick===2||l.flick===3?.45:l.flick===5||l.flick===1?.75:1;
  for(let z=Math.max(0,cz-r|0);z<Math.min(nz,cz+r);z++)for(let y=Math.max(0,cy-r|0);y<Math.min(ny,cy+r);y++)for(let x=Math.max(0,cx-r|0);x<Math.min(nx,cx+r);x++){const k=id(x,y,z);if(!ok[k])continue;const dx=x+.5-cx,dy=y+.5-cy,dz=z+.5-cz,d=Math.hypot(dx,dy,dz);if(d>=r)continue;
    let vis=1;const st=Math.ceil(d*2);for(let i=1;i<st;i++){const t=i/st;if(cheio((cx+dx*t)*2|0,(cy+dy*t)*2|0,(cz+dz*t)*2|0)){vis=0;break}}if(!vis)continue;
    const f=1-(d/r)**4,e=l.i*m*.2*f*f/(2+d*d);L[k*4]+=l.c.r*e;L[k*4+1]+=l.c.g*e;L[k*4+2]+=l.c.b*e}}
 // espalha para as vizinhas (rebatida) e preenche as células dentro de paredes
 let A=L;for(let it=0;it<2;it++){const N=new Float32Array(n*4),nk=ok.slice();for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const k=id(x,y,z),me=ok[k];let s=0,a=0,b=0,c=0,d=0;for(const[u,v,w,p]of VZ){const X=x+u,Y=y+v,Z=z+w;if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)continue;const j=id(X,Y,Z);if(!ok[j])continue;const q=u||v||w?p:me?4:0;s+=q;a+=A[j*4]*q;b+=A[j*4+1]*q;c+=A[j*4+2]*q;d+=A[j*4+3]*q}if(s){N[k*4]=a/s;N[k*4+1]=b/s;N[k*4+2]=c/s;N[k*4+3]=d/s;nk[k]=1}}A=N;ok.set(nk)}
 const d=new Uint8Array(n*4);for(let i=0;i<n*4;i++)d[i]=(i&3)===3?Math.min(255,A[i]*255):Math.min(255,Math.sqrt(A[i]/EMAX)*255);
 const t=new THREE.Data3DTexture(d,nx,ny,nz);t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;V?.t.dispose();V={t,A,nx,ny,nz,x0,y0,z0};volU.uVol.value=t;volU.uV0.value.set(x0,y0,z0);volU.uVi.value.set(1/(nx*C),1/(ny*C),1/(nz*C))}
const VZ=[[0,0,0,0],[1,0,0,1],[-1,0,0,1],[0,1,0,1],[0,-1,0,1],[0,0,1,1],[0,0,-1,1]];
// luz num ponto, para a arma em primeira pessoa
export function luzEm(p){if(!V)return[0,0,0,1];const x=Math.min(V.nx-1,Math.max(0,p.x-V.x0|0)),y=Math.min(V.ny-1,Math.max(0,p.y-V.y0|0)),z=Math.min(V.nz-1,Math.max(0,p.z-V.z0|0)),k=((z*V.ny+y)*V.nx+x)*4;return[V.A[k],V.A[k+1],V.A[k+2],V.A[k+3]].map((v,i)=>i<3?Math.sqrt(v/EMAX):v)}
const DEF='uniform highp sampler3D uVol;uniform vec3 uV0,uVi;uniform vec2 uVk;uniform float uVm;uniform vec4 uVc;';
const FIM=`#include <lights_fragment_maps>
{vec3 vn=inverseTransformDirection(normal,viewMatrix);vec4 vo=uVm>.5?uVc:texture(uVol,(vVP+vn*.55-uV0)*uVi);float sk=mix(uVk.x,1.,smoothstep(.04,.8,vo.a));irradiance*=sk;iblIrradiance*=sk;radiance*=mix(sk,1.,.12)*(1.-.35*(1.-vo.a));irradiance+=vo.rgb*vo.rgb*(${EMAX.toFixed(1)}*3.*uVk.y);}`;
/* liga o volume a um material padrão; com 'pos' o material já calcula a posição no mundo em vVP */
export function comVolume(s,pos){Object.assign(s.uniforms,volU);
 if(!pos){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVP;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvVP=(modelMatrix*q).xyz;}')}
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+DEF+(pos?'':'varying vec3 vVP;')).replace('#include <lights_fragment_maps>',FIM)}
