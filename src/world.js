import * as THREE from 'three';
import {G,S,clamp} from './state.js';
import {getMat,ESC,GIRO,PLANO,LUZ,lampU,foto,ADES} from './materiais.js';
import {pecaMeshes,TAM} from './pecas.js';
export {wetU,lampU,snowU} from './materiais.js';
/* ---------- construtor de mapas ---------- */
const col=new THREE.Color(),h2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const E9=[9,9,9,9],TOPO={concrete:'laje',plaster:'laje',fachada:'laje',reboco:'laje',siding:'laje',brick:'laje',tijolo:'laje'},V=(x,y,z)=>new THREE.Vector3(x,y,z);
// acabamento das aberturas conforme o material da parede: [material, cor, largura, saliência]
const GUARN={siding:['siding',0xf0ece0,.11,.045],plaster:['wood',0xb8ae9c,.09,.035],fachada:['wood',0xd8d0c0,.1,.04],reboco:['wood',0x8a7a66,.09,.035],brick:['concrete',0xa8a296,.14,.05],tijolo:['concrete',0xb0aa9c,.14,.05],barro:['wood',0x6a4a30,.13,.05],metal:['metal',0x3c4248,.08,.05],corr:['metal',0x4a4a48,.08,.05],concrete:['metal',0x4a4c4e,.07,.03],azulejo:['metal',0x5a5c5e,.07,.03]};
export class Builder{
 constructor(){this.g={};this.boxes=[];this.lights=[];this.signs=[];this.extra=new THREE.Group();this.fires=[];this.cones=[];this.props={};this.k=1}
 rnd(a=0,b=1){this.k=this.k*16807%2147483647;return a+this.k/2147483647*(b-a)}
 buf(m){return this.g[m]||(this.g[m]={p:[],n:[],u:[],c:[],e:[]})}
 // face de 4 pontos: uv em metros, ed = distância até cada borda (baixo, alto, esquerda, direita) nos quatro cantos
 face(m,tint,vs,n,uv,ed){const b=this.buf(m),pl=PLANO(m);col.set(tint);const c=pl?[col.r,col.g,col.b]:[Math.sqrt(col.r),Math.sqrt(col.g),Math.sqrt(col.b)];for(const i of[0,1,2,0,2,3]){b.p.push(vs[i][0],vs[i][1],vs[i][2]);b.n.push(n[0],n[1],n[2]);b.u.push(uv[i][0],uv[i][1]);b.c.push(c[0],c[1],c[2]);if(!pl){const e=ed?ed[i]:E9;b.e.push(e[0],e[1],e[2],e[3])}}}
 // x,z = centro; y = base
 box(x,y,z,w,h,d,mat='concrete',tint=0xffffff,o={}){
  const x0=x-w/2,x1=x+w/2,y1=y+h,z0=z-d/2,z1=z+d/2;
  if(o.solid!==false)this.boxes.push({x0,y0:y,z0,x1,y1,z1,mat});
  if(o.vis===false)return this;
  const pl=PLANO(mat),sm=!pl&&Math.max(w,h,d)<6&&!o.eh?1:0,ou=sm*h2(x,z+y)*7,ov=sm*h2(z,x-y)*7,eh=o.eh?9:0,bs=h>1.2?0:9,eb=(o.eb||0)+bs,et=o.et||0;
  const F=(m,vs,n,uv,W,H,hz)=>{const k=pl?1:ESC(m),g=!pl&&n[1]===0&&GIRO(m)===2||!pl&&GIRO(m)===1&&W>H*1.15,U=uv.map(([a,b])=>g?[(b+ov)*k,-(a+ou)*k]:[(a+ou)*k,(b+ov)*k]);this.face(m,tint,vs,n,U,pl?null:hz)};
  const eT=[[d,0,0,w],[d,0,w,0],[0,d,w,0],[0,d,0,w]];
  F(w*d>.5&&TOPO[mat]||mat,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[[x0,-z1],[x1,-z1],[x1,-z0],[x0,-z0]],w,d,eT);
  if(!o.noBottom)F(mat,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,-1,0],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],w,d,null);
  // nas laterais: lo = distância do lado de menor coordenada
  const L=(W,inv)=>{const a=[eb,h+et,0+eh,W+eh],b=[eb,h+et,W+eh,0+eh],c=[h+eb,et,W+eh,0+eh],e=[h+eb,et,0+eh,W+eh];return inv?[b,a,e,c]:[a,b,c,e]};
  F(mat,[[x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],[[x0,y],[x1,y],[x1,y1],[x0,y1]],w,h,L(w));
  F(mat,[[x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],[[-x1,y],[-x0,y],[-x0,y1],[-x1,y1]],w,h,L(w,1));
  F(mat,[[x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],[[-z1,y],[-z0,y],[-z0,y1],[-z1,y1]],d,h,L(d,1));
  F(mat,[[x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],[[z0,y],[z1,y],[z1,y1],[z0,y1]],d,h,L(d));
  return this}
 // por limites
 bb(x0,x1,y0,y1,z0,z1,mat,tint,o){return this.box((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,mat,tint,o)}
 // enfeite sem colisão
 viz(...a){const o=a[8]||{};a[8]={...o,solid:false};return this.box(...a)}
 // quadrilátero solto (telhado, toldo, adesivo): a→b é a base, d fica acima de a; dupla: vê dos dois lados
 quad(m,tint,a,b,c,d,dupla,uv){const A=V(...a),B=V(...b),D=V(...d),u=B.clone().sub(A),v=D.clone().sub(A),n=u.clone().cross(v).normalize(),k=PLANO(m)?1:ESC(m),W=u.length()*k,H=v.length()*k,U=uv||[[0,0],[W,0],[W,H],[0,H]],lw=u.length(),lh=v.length(),e=[[9,9,0,lw],[9,9,lw,0],[9,9,lw,0],[9,9,0,lw]];this.face(m,tint,[a,b,c,d],[n.x,n.y,n.z],U,e);if(dupla)this.face(m,tint,[b,a,d,c],[-n.x,-n.y,-n.z],[U[1],U[0],U[3],U[2]],e);return this}
 fire(x,y,z,s=1){this.fires.push({x,y,z,s});this.lights.push({p:V(x,y+.9*s,z),c:new THREE.Color(0xff7a2a),i:52*s,range:15,flick:4});return this}
 cone(x,y,z,h,r,color,k=1){this.cones.push([x,y,z,h,r,new THREE.Color(color),k]);return this}
 geoM(geo,M,mat,tint=0xffffff){const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(M);const b=this.buf(mat),pl=PLANO(mat),P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array,k=ESC(mat),gi=mat==='wood';col.set(tint);const c=pl?[col.r,col.g,col.b]:[Math.sqrt(col.r),Math.sqrt(col.g),Math.sqrt(col.b)];
  for(let i=0;i<P.length;i+=9){let nx=N[i]+N[i+3]+N[i+6],ny=N[i+1]+N[i+4]+N[i+7],nz=N[i+2]+N[i+5]+N[i+8];const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);for(let j=0;j<9;j+=3){const x=P[i+j],y=P[i+j+1],z=P[i+j+2],l=1/(Math.hypot(N[i+j],N[i+j+1],N[i+j+2])||1);b.p.push(x,y,z);b.n.push(N[i+j]*l,N[i+j+1]*l,N[i+j+2]*l);b.c.push(...c);if(pl){const q=(i+j)/3*2;b.u.push(U[q],U[q+1])}else{b.e.push(9,9,9,9);ay>ax&&ay>az?b.u.push(x*k,-z*k):ax>az?b.u.push((nx>0?-z:z)*k,y*k):b.u.push((nz>0?x:-x)*k,y*k)}}}return this}
 geo(geo,x,y,z,mat,tint=0xffffff,rx=0,ry=0,rz=0,sc=1){return this.geoM(geo,new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof sc==='number'?V(sc,sc,sc):sc),mat,tint)}
 cyl(x,y,z,r,h,mat,tint,o={}){this.geo(new THREE.CylinderGeometry(o.r2??r,r,h,o.seg||18),x,y+h/2,z,mat,tint);if(o.solid!==false)this.boxes.push({x0:x-r*.88,x1:x+r*.88,y0:y,y1:y+h,z0:z-r*.88,z1:z+r*.88,mat});return this}
 // cano ou cabo entre dois pontos
 cano(a,b,r,mat,tint,seg=6){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();if(l<1e-4)return this;return this.geoM(new THREE.CylinderGeometry(r,r,l,seg,1,r<.03),new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(l)),V(1,1,1)),mat,tint)}
 fio(a,b,s=.8,n=10,r=.016,tint=0x141414){let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*s,a[2]+(b[2]-a[2])*t];this.cano(p,q,r,'plaster',tint,3);p=q}return this}
 light(x,y,z,color,i=40,range=16,flick=0){this.lights.push({p:V(x,y,z),c:new THREE.Color(color),i,range,flick});return this}
 // objeto real (assets/real/obj); base em y, centro em x,z; esc: número ou [x,y,z]
 prop(nome,x,y,z,ry=0,esc=1,tint=0xffffff,rx=0,rz=0){(this.props[nome]||=[]).push([x,y,z,ry,typeof esc==='number'?[esc,esc,esc]:esc,tint,rx,rz]);return this}
 // objeto real esticado para caber numa medida, com colisão
 movel(nome,x,y,z,w,h,d,q=0,tint,o={}){const t=TAM[nome],r=q%2?[d,h,w]:[w,h,d];this.prop(nome,x,y,z,q*Math.PI/2,[r[0]/t[0],r[1]/t[1],r[2]/t[2]],tint);if(o.solid!==false)this.box(x,y,z,w,h,d,o.mat||'wood',0,{vis:false});return this}
 // adesivo no chão ou na parede. n: 'y' ou [nx,nz]
 ades(tipo,x,y,z,t=1,ry=0,n='y',tint=0xffffff){const i=ADES[tipo],u0=(i&3)/4+.003,v1=1-(i>>2)/4-.003,s=.244,uv=[[u0,v1-s],[u0+s,v1-s],[u0+s,v1],[u0,v1]],[w,h]=typeof t==='number'?[t/2,t/2]:[t[0]/2,t[1]/2];if(n==='y'){const c=Math.cos(ry),q=Math.sin(ry),P=(a,b)=>[x+a*c+b*q,y+.012,z-a*q+b*c];return this.quad('ades',tint,P(-w,h),P(w,h),P(w,-h),P(-w,-h),0,uv)}const[a,b]=n,P=(u,v)=>[x+b*u+a*.012,y+v,z-a*u+b*.012];return this.quad('ades',tint,P(-w,-h),P(w,-h),P(w,h),P(-w,h),0,uv)}
 topo(x,z,y=1){let t=null;for(const b of this.boxes)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1<=y&&(t===null||b.y1>t))t=b.y1;return t}
 aberto(x,z,y){for(const b of this.boxes)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y0>y+1)return false;return true}
 livre(x,z,r,y){for(const b of this.boxes)if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&b.y1>y+.05&&b.y0<y+1)return false;return true}
 // espalha marcas e lixo pelo chão livre
 sujar(n,x0,x1,z0,z1,tipos,ymax=1,k=1){for(let i=0;i<n;i++){const x=this.rnd(x0,x1),z=this.rnd(z0,z1),t=tipos[i%tipos.length],s=this.rnd(.9,2.4)*(t.startsWith('mancha')?1.7:t==='papel'?.75:1)*k,y=this.topo(x,z,ymax);if(y===null||(t==='folhas'||t==='pneu'||t==='rachado')&&!this.aberto(x,z,y))continue;const r=s*.5;if([[r,r],[-r,r],[r,-r],[-r,-r]].some(([a,b])=>Math.abs((this.topo(x+a,z+b,ymax)??-9)-y)>.02))continue;this.ades(t,x,y+.004*this.rnd(),z,s,this.rnd(0,6.28))}return this}
 // cacos, tijolos e pedras soltas, mais juntos perto das paredes
 cacos(n,x0,x1,z0,z1,tints=[0x8a5a48,0x8d877e,0x77726a],ymax=1){for(let i=0;i<n;i++){let x=this.rnd(x0,x1),z=this.rnd(z0,z1);const y=this.topo(x,z,ymax);if(y===null||!this.aberto(x,z,y))continue;const t=this.rnd(),s=this.rnd(.05,.16);t<.35?this.geo(new THREE.BoxGeometry(.21,.065,.1),x,y+.035,z,'brick',tints[0],this.rnd(-.15,.15),this.rnd(0,6),0):this.geo(new THREE.DodecahedronGeometry(s,0),x,y+s*.35,z,'concrete',tints[1+i%2],this.rnd(0,3),this.rnd(0,3),0,V(1,.6,1))}return this}
 // moita de capim ou galho: dois planos cruzados
 moita(x,y,z,s=1,cel=2,tint=0xffffff,n=2){const u=(cel&1)*.5+.004,v=cel>1?.004:.504,uv=[[u,v],[u+.492,v],[u+.492,v+.492],[u,v+.492]],a0=this.rnd(0,3);for(let i=0;i<n;i++){const a=a0+i*Math.PI/n,c=Math.cos(a)*s*.5,q=Math.sin(a)*s*.5;this.quad('folha',tint,[x-c,y,z-q],[x+c,y,z+q],[x+c,y+s,z+q],[x-c,y+s,z-q],0,uv)}return this}
 mato(n,x0,x1,z0,z1,s0=.25,s1=.55,tint=0xb0b890){for(let i=0;i<n;i++){const x=this.rnd(x0,x1),z=this.rnd(z0,z1),y=this.topo(x,z,.3);if(y===null||!this.livre(x,z,.12,y)||!this.aberto(x,z,y))continue;this.moita(x,y-.02,z,this.rnd(s0,s1),2,tint)}return this}
 arvore(x,z,y=0,h=4.2,tint=0xffffff){const g=(a,b,r0,r1)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();this.geoM(new THREE.CylinderGeometry(r1,r0,l,8),new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(l)),V(1,1,1)),'wood',0x7a6450)},t=h*.45,lx=this.rnd(-.25,.25),lz=this.rnd(-.25,.25);g([x,y,z],[x+lx,y+t,z+lz],.24,.16);this.box(x,y,z,.42,t,.42,'wood',0,{vis:false});
  for(let i=0;i<6;i++){const a=i*1.05+this.rnd(0,.5),r=this.rnd(.8,1.5)*h/4.2,e=[x+lx+Math.cos(a)*r,y+t+this.rnd(.6,1.5)*h/4.2,z+lz+Math.sin(a)*r];g([x+lx,y+t-.1,z+lz],e,.1,.035);for(let j=0;j<4;j++){const s=this.rnd(1.3,2)*h/4.2;this.moita(e[0]+this.rnd(-.6,.6),e[1]-s*.42+this.rnd(-.35,.5),e[2]+this.rnd(-.6,.6),s,0,tint,2)}}for(let j=0;j<4;j++)this.moita(x+lx+this.rnd(-.5,.5),y+t+.9*h/4.2,z+lz+this.rnd(-.5,.5),1.8*h/4.2,0,tint,2);return this}
 palmeira(x,z,y=0,h=6){let px=x,pz=z;const n=8,a0=this.rnd(0,6.28);for(let i=0;i<n;i++){const o=Math.pow((i+1)/n,2)*.7,qx=x+Math.cos(a0)*o,qz=z+Math.sin(a0)*o,r=.2-.07*i/n;this.cano([px,y+h*i/n,pz],[qx,y+h*(i+1)/n+.03,qz],r,'wood',i&1?0x8d7a62:0x7c6a54,9);px=qx;pz=qz}this.box(x,y,z,.4,h*.6,.4,'wood',0,{vis:false});
  for(let i=0;i<13;i++){const a=i/13*6.283+this.rnd(0,.3),L=this.rnd(2.2,2.9),up=i%3===0?.75:i%3===1?.25:-.25,W=.62,c=Math.cos(a),s=Math.sin(a);let r=0,Y=y+h,sl=up;const pt=[];for(let j=0;j<=4;j++){pt.push([r,Y]);r+=L/4*Math.cos(sl);Y+=L/4*Math.sin(sl);sl-=.42}for(let j=0;j<4;j++){const[r0,y0]=pt[j],[r1,y1]=pt[j+1],v0=.504+.123*j,v1=v0+.123,P=(r,y,w)=>[px+c*r-s*w,y-Math.abs(w)*.22,pz+s*r+c*w];for(const g of[-1,1]){const u0=.75,u1=.75+g*.245;this.quad('folha',0xd8e0b0,P(r0,y0,0),P(r0,y0,g*W),P(r1,y1,g*W),P(r1,y1,0),0,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])}}}return this}
 // cerca viva: miolo escuro coberto de folhas
 cerca(x0,x1,z0,z1,h=1.1,y=0){this.bb(x0,x1,y,y+h,z0,z1,'grama',0x2c3a20);const n=((x1-x0)+(z1-z0))*7;for(let i=0;i<n;i++){const X=this.rnd(x0,x1),Z=this.rnd(z0,z1),u=.504,v=.004,s=this.rnd(.5,.8);this.moita(X,y+this.rnd(-.1,h-.35),Z,s,3,0xc8d0b0,2)}return this}
 stairs(x0,x1,z0,z1,y0,y1,dir,mat,tint){ // dir: '+x','-x','+z','-z' = sentido em que sobe
  const n=Math.ceil((y1-y0)/.27),ax=dir[1]==='x',L=ax?x1-x0:z1-z0,s=(y1-y0)/n,nar=.04;
  for(let i=0;i<n;i++){const t=(y1-y0)*(i+1)/n;let a=L*i/n,b=L;if(dir[0]==='-'){a=0;b=L*(1-i/n)}
   ax?this.bb(x0+a,x0+b,y0+t-s,y0+t,z0,z1,mat,tint,{noBottom:1}):this.bb(x0,x1,y0+t-s,y0+t,z0+a,z0+b,mat,tint,{noBottom:1});
   // nariz do degrau
   const e=dir[0]==='+'?a:b,m=mat==='metal'||mat==='rust'?'metal':mat,c=mat==='metal'?0x3a3e42:tint;ax?this.viz(x0+e-(dir[0]==='+'?nar/2:-nar/2),y0+t-.05,(z0+z1)/2,nar,.052,z1-z0+.03,m,c):this.viz((x0+x1)/2,y0+t-.05,z0+e-(dir[0]==='+'?nar/2:-nar/2),x1-x0+.03,.052,nar,m,c)}return this}
 wall(ax,at,a0,a1,y,h,t,mat,tint,ops=[],o={}){
  const P=(s,e,b,u)=>{if(e-s>.02&&u-b>.02){const q={eh:1,eb:b,et:h-u};ax==='x'?this.bb(s,e,y+b,y+u,at-t/2,at+t/2,mat,tint,q):this.bb(at-t/2,at+t/2,y+b,y+u,s,e,mat,tint,q)}},E=(s,e,b,u,d,m,c)=>ax==='x'?this.bb(s,e,y+b,y+u,at-d/2,at+d/2,m,c,{solid:false}):this.bb(at-d/2,at+d/2,y+b,y+u,s,e,m,c,{solid:false});
  let c=a0;const O=[...ops||[]].sort((p,q)=>p[0]-q[0]);for(const[m,w,b,u]of O){P(c,m-w/2,0,h);P(m-w/2,m+w/2,0,b);P(m-w/2,m+w/2,u,h);c=m+w/2}P(c,a1,0,h);
  if(o.cru)return this;
  const[gm,gc,gw,gs]=GUARN[mat]||GUARN.concrete,cor=this.esq||gc,D=t+gs*2;
  for(const[m,w,b,u]of O){const l=m-w/2,r=m+w/2;if(mat==='barro'){E(l-.3,r+.3,u-.02,Math.min(h,u+.2),D,gm,gc);if(b>0)E(l-.12,r+.12,b-.06,b+.03,D,gm,gc);continue}
   E(l-gw,l+.035,b,u+gw,D,gm,cor);E(r-.035,r+gw,b,u+gw,D,gm,cor);E(l+.035,r-.035,u-.035,Math.min(h,u+gw),D,gm,cor);if(b>0){E(l-gw-.06,r+gw+.06,b-.09,b+.02,D+.12,mat==='metal'||mat==='corr'?gm:'concrete',mat==='metal'||mat==='corr'?cor:0xb0aa9e)}else E(l,r,-.01,.022,t,'concrete',0x6a665e)}
  // rodapé e moldura do teto
  if(mat==='plaster'||mat==='fachada'||mat==='reboco'){let s=a0;const seg=[];for(const[m,w,b]of O)if(b<=0){seg.push([s,m-w/2-gw]);s=m+w/2+gw}seg.push([s,a1]);for(const[p,q]of seg)if(q-p>.1)E(p,q,.0,.16,t+.05,'wood',0x5a4a3a);if(h>2.6)E(a0,a1,h-.12,h-.02,t+.07,gm,cor)}
  else if(mat==='metal'&&h>1.8){let n=Math.round((a1-a0)/1.6);for(let i=1;i<n;i++){const p=a0+(a1-a0)*i/n;if(O.some(([m,w])=>Math.abs(p-m)<w/2+.12))continue;E(p-.035,p+.035,0,h,t+.12,'metal',tint)}E(a0,a1,h*.5-.04,h*.5+.04,t+.03,'metal',tint)}
  else if(mat==='brick'||mat==='tijolo')E(a0,a1,h-.16,h,t+.08,'concrete',0x9a958b);
  return this}
 room(x0,x1,z0,z1,y,h,mat,tint,o={}){const t=.3;
  this.wall('x',z0+t/2,x0,x1,y,h,t,mat,tint,o.n);this.wall('x',z1-t/2,x0,x1,y,h,t,mat,tint,o.s);this.wall('z',x0+t/2,z0+t,z1-t,y,h,t,mat,tint,o.w);this.wall('z',x1-t/2,z0+t,z1-t,y,h,t,mat,tint,o.e);
  if(o.roof!==false){const rm=o.roofMat||'concrete',rt=o.roofTint||0x9aa0aa;if(rm==='tile'||rm==='telhaplana'){this.bb(x0-.15,x1+.15,y+h,y+h+.3,z0-.15,z1+.15,'wood',0x8a7a68);this.telhado(x0,x1,z0,z1,y+h+.3,rt,rm==='tile'?.42:.55,.45,rm)}else{this.bb(x0-.15,x1+.15,y+h,y+h+.3,z0-.15,z1+.15,rm,rt);if(rm==='corr'){for(const s of[z0-.2,z1+.2])this.viz((x0+x1)/2,y+h+.02,s,x1-x0+.5,.16,.14,'metal',0x5a5c5c)}}
   // vigas aparentes
   const lx=x1-x0>z1-z0,L=lx?x1-x0:z1-z0,n=Math.max(1,Math.round(L/2.6)),vm=rm==='metal'||rm==='corr'||rm==='deck'?'metal':rm==='tile'||rm==='telhaplana'||mat==='barro'?'wood':'concrete',vc=vm==='wood'?0x5a4432:vm==='metal'?0x5a6066:0x9a958b;for(let i=1;i<n;i++){const p=(lx?x0:z0)+L*i/n;lx?this.viz(p,y+h-.2,(z0+z1)/2,.16,.2,z1-z0-.6,vm,vc):this.viz((x0+x1)/2,y+h-.2,p,x1-x0-.6,.2,.16,vm,vc)}}
  if(o.floor)this.bb(x0+t,x1-t,y-.02,y+.02,z0+t,z1-t,o.floor,o.floorTint||0xffffff,{solid:false});return this}
 // telhado de quatro águas com beiral
 telhado(x0,x1,z0,z1,y,tint=0xb5603f,k=.42,be=.45,tm='tile'){const lx=x1-x0>=z1-z0;x0-=be;x1+=be;z0-=be;z1+=be;const m=Math.min(x1-x0,z1-z0)/2,h=m*k,Y=y+h,cx=(x0+x1)/2,cz=(z0+z1)/2,A=[x0,y,z1],B=[x1,y,z1],C=[x1,y,z0],D=[x0,y,z0],p=lx?[x0+m,Y,cz]:[cx,Y,z0+m],q=lx?[x1-m,Y,cz]:[cx,Y,z1-m],T=(a,b,c,d)=>{// face com o veio subindo a água
   const a3=V(...a),u=V(...b).sub(a3),uw=u.length();u.normalize();const mid=V(...c).add(V(...d)).multiplyScalar(.5),v=mid.sub(a3);v.addScaledVector(u,-v.dot(u));const vh=v.length();v.normalize();const n=u.clone().cross(v),e=ESC(tm),uv=[a,b,c,d].map(P=>{const w=V(...P).sub(a3);return[w.dot(u)*e,w.dot(v)*e]});this.face(tm,tint,[a,b,c,d],[n.x,n.y,n.z],uv,null)};
  if(lx){T(A,B,q,p);T(C,D,p,q);T(B,C,q,q);T(D,A,p,p)}else{T(B,C,p,q);T(D,A,q,p);T(A,B,q,q);T(C,D,p,p)}
  for(const[a,b]of[[p,q],[A,lx?p:q],[B,q],[C,lx?q:p],[D,p]])this.cano([a[0],a[1]+.02,a[2]],[b[0],b[1]+.02,b[2]],.1,tm,tint,7);
  this.viz(cx,y-.1,z0+.03,x1-x0,.12,.05,'wood',0x5a4634);this.viz(cx,y-.1,z1-.03,x1-x0,.12,.05,'wood',0x5a4634);this.viz(x0+.03,y-.1,cz,.05,.12,z1-z0,'wood',0x5a4634);this.viz(x1-.03,y-.1,cz,.05,.12,z1-z0,'wood',0x5a4634);return this}
 sign(text,x,y,z,ry,w,h,color,o={}){
  const c=document.createElement('canvas');c.width=512;c.height=Math.max(64,Math.round(512*h/w));const k=c.getContext('2d');if(o.bg){k.fillStyle=o.bg;k.fillRect(0,0,c.width,c.height)}
  let fs=c.height*.62;k.font=`${o.italic?'italic ':''}900 ${fs}px "Trebuchet MS",Ubuntu,sans-serif`;const tw=k.measureText(text).width;if(tw>470){fs*=470/tw;k.font=`${o.italic?'italic ':''}900 ${fs}px "Trebuchet MS",Ubuntu,sans-serif`}
  k.textAlign='center';k.textBaseline='middle';k.shadowColor=color;k.shadowBlur=22;k.strokeStyle=color;k.lineWidth=7;k.lineJoin='round';k.strokeText(text,256,c.height/2);k.shadowBlur=0;k.fillStyle='#fff';k.fillText(text,256,c.height/2);
  if(o.frame!==false){k.strokeStyle=color;k.lineWidth=6;k.strokeRect(8,8,496,c.height-16)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry;this.extra.add(m);this.signs.push({m,k:o.k||1.7,flick:o.flick||0});
  // caixa da placa atrás do letreiro
  if(o.placa!==false){const nx=Math.round(Math.sin(ry)),nz=Math.round(Math.cos(ry)),g=.09;nz?this.viz(x,y-h/2-.06,z-nz*.07,w+.16,h+.12,g,'metal',0x1c1e22):this.viz(x-nx*.07,y-h/2-.06,z,g,h+.12,w+.16,'metal',0x1c1e22)}return this}
 // varal de luzinhas entre dois pontos
 string(ax,ay,az,bx,by,bz,n=16,sag=1.1,cols=[0xffc88a,0xffb060,0xffd8a0,0xff9a5a]){
  this.bulbs=this.bulbs||[];let px=ax,py=ay,pz=az;for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=ay+(by-ay)*t-Math.sin(t*Math.PI)*sag;if(i)this.cano([px,py,pz],[x,y,z],.012,'plaster',0x111111,3);
   if(i&&i<n)this.bulbs.push([x,y-.09,z,cols[i%cols.length]]);px=x;py=y;pz=z}return this}
 lamp(x,z,y=0,color=0xffb45e,h=4.4,o={}){const e=h/3.869;this.prop('poste',x,y,z,this.rnd(0,3),[Math.min(e,1.1),e,Math.min(e,1.1)],color);this.box(x,y,z,.3,h*.8,.3,'metal',0,{vis:false});this.cone(x,y+h-.36,z,h-.4,2.5,color);return this.light(x,y+h-.5,z,color,46,17,o.flick||0)}
 // caixote de tábuas pregadas, ou pilha de baús
 crate(x,z,y=0,s=1.1,tint=0xc79a63){this.box(x,y,z,s,s,s,'wood',0,{vis:false});const r=h2(x*3.1,z*1.7+y);if(r<.28){const e=[s/1.24*.98,s/2/.464,s/2/.518*.96],q=r<.14;for(let i=0;i<4;i++){const o=(i&1?1:-1)*s*.25;this.prop('bau',x+(q?o:0),y+(i>>1)*s/2,z+(q?0:o),(q?Math.PI/2:0)+(i%3===0?Math.PI:0),e,0xffffff)}return this}
  const c=s-.07,k=.1,T=.04;this.viz(x,y+.02,z,c,s-.04,c,'wood',tint);const f=s/2-T/2;for(const a of[-1,1])for(const g of[0,1]){const P=(u,v,w,h,rz=0)=>g?(rz?this.geo(new THREE.BoxGeometry(T,h,w),x+a*f,y+v+h/2,z+u,'wood',0x9a7a54,rz,0,0):this.viz(x+a*f,y+v,z+u,T,h,w,'wood',0x9a7a54)):(rz?this.geo(new THREE.BoxGeometry(w,h,T),x+u,y+v+h/2,z+a*f,'wood',0x9a7a54,0,0,rz):this.viz(x+u,y+v,z+a*f,w,h,T,'wood',0x9a7a54));P(0,0,s,k);P(0,s-k,s,k);P(-s/2+k/2,k,k,s-2*k);P(s/2-k/2,k,k,s-2*k);P(0,k,k*.95,s-2*k,(r>.6?1:-1)*.74)}return this}
 build(){
  const root=new THREE.Group(),n8=a=>{const o=new Int8Array(a.length);for(let i=0;i<o.length;i++)o[i]=Math.round(a[i]*127);return o},c8=a=>{const o=new Uint8Array(a.length);for(let i=0;i<o.length;i++)o[i]=Math.min(255,a[i]*255+.5);return o};
  for(const k in this.g){const b=this.g[k],g=new THREE.BufferGeometry(),pl=PLANO(k);g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.BufferAttribute(n8(b.n),3,true));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));if(pl||k==='vidro')g.setAttribute('color',new THREE.Float32BufferAttribute(k==='vidro'?b.c.map(v=>v*v):b.c,3));else{g.setAttribute('cor',new THREE.BufferAttribute(c8(b.c),3,true));g.setAttribute('ed',new THREE.Float32BufferAttribute(b.e,4))}const m=new THREE.Mesh(g,getMat(k)),lit=LUZ(k)||k==='ades';m.castShadow=!lit;m.receiveShadow=!lit||k==='ades';if(k==='ades')m.renderOrder=1;m.matrixAutoUpdate=false;root.add(m)}
  for(const m of pecaMeshes(this.props))root.add(m);
  if(this.bulbs){const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.065,6,5),new THREE.MeshBasicMaterial(),this.bulbs.length),M=new THREE.Matrix4();this.bulbs.forEach((b,i)=>{im.setMatrixAt(i,M.makeTranslation(b[0],b[1],b[2]));im.setColorAt(i,col.set(b[3]).multiplyScalar(2.4))});im.frustumCulled=false;root.add(im);this.bulbMesh=im}
  // poças de luz no chão: baratas e valem para todas as lâmpadas
  if(this.lights.length){const pos=[],uv=[],c=[];for(const l of this.lights){let gy=-99;for(const b of this.boxes)if(l.p.x>b.x0&&l.p.x<b.x1&&l.p.z>b.z0&&l.p.z<b.z1&&b.y1<l.p.y-.4&&b.y1>gy)gy=b.y1;if(gy<-50||l.p.y-gy>9)continue;const r=Math.min(4.2,l.range*.27),k=.13;for(const[a,b]of[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){pos.push(l.p.x+a*r,gy+.035,l.p.z+b*r);uv.push(a,b);c.push(l.c.r*k,l.c.g*k,l.c.b*k)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
   root.add(new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uL:lampU},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'varying vec2 u;varying vec3 c;void main(){u=uv;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uL;varying vec2 u;varying vec3 c;void main(){float d=max(0.,1.-length(u));gl_FragColor=vec4(c*d*d*uL,1.);}'})))}
  // passada só de profundidade: evita sombrear pixels que ficarão cobertos
  {const P=[];for(const k in this.g)if(!PLANO(k))P.push(this.g[k].p);const n=P.reduce((s,p)=>s+p.length,0),a=new Float32Array(n);let o=0;for(const p of P){a.set(p,o);o+=p.length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2}));m.renderOrder=-20;m.matrixAutoUpdate=false;root.add(m)}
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
// foto do céu (Poly Haven) dá as nuvens e as estrelas; as cores continuam as do mapa e da hora
const CEUS={dia:['kloofendal_43d_clear_puresky',.600,.80],tarde:['industrial_sunset_puresky',.601,.62],noite:['qwantani_night_puresky',.783,.35],fechado:['overcast_soil_puresky',.467,.30]},ceuT={};
export const qualCeu=o=>o.clouds>.9?'fechado':o.stars>.35?'noite':o.sunDir[1]<.4?'tarde':'dia';
export async function carregaCeu(o){const k=qualCeu(o);if(!ceuT[k]){const b=await(await fetch('assets/real/ceu/'+CEUS[k][0]+'.webp')).blob(),t=new THREE.Texture(await createImageBitmap(b,{imageOrientation:'flipY'}));t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;ceuT[k]=t}}
export function makeSky(o){const q=qualCeu(o),C=CEUS[q],az=Math.atan2(o.sunDir[2],o.sunDir[0]);
 const u={uT:G.timeU,uC:{value:ceuT[q]},uGi:{value:C[1]-az/6.28318-.5},uR:{value:C[2]*(o.stars>.35?1:1)},top:{value:new THREE.Color(o.top)},hor:{value:new THREE.Color(o.hor)},glow:{value:new THREE.Color(o.glow)},moon:{value:V(...o.sunDir).normalize()},moonC:{value:new THREE.Color(o.sunColor)},stars:{value:o.stars??1},clouds:{value:o.clouds??.5},sunK:{value:o.sunK??1},flash:{value:0}};
 const m=new THREE.Mesh(new THREE.SphereGeometry(420,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 d;uniform sampler2D uC;uniform float uT,stars,clouds,flash,sunK,uGi,uR;uniform vec3 top,hor,glow,moon,moonC;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 g=mix(hor,top,pow(y,.5))+glow*exp(-y*7.);
 vec2 uv=vec2(atan(v.z,v.x)/6.28318+.5+uGi+uT*.00035,asin(clamp(max(v.y,.012),-1.,1.))/3.14159+.5);vec3 t=textureLod(uC,uv,0.).rgb;t=min(t/(1.02-min(t,.98)),6.);
 float l=dot(t,vec3(.3,.59,.11)),lg=dot(g,vec3(.3,.59,.11));vec3 f=g*(.25+l*.95),r=t*lg*1.25;vec3 c=mix(f,r,uR);c=mix(g,c,smoothstep(0.,.16,v.y));
 if(stars>.35){vec2 sp=v.xz/(1.+v.y)*150.;float s=h(floor(sp));vec2 fp=fract(sp)-.5;c+=stars*step(.988,s)*smoothstep(.28,.0,length(fp))*(.5+.5*sin(uT*2.+s*900.))*y*1.6;}
 float md=dot(v,moon);c+=sunK*moonC*(smoothstep(.9992,.9995,md)*2.2+pow(max(md,0.),220.)*.35+pow(max(md,0.),12.)*.08);
 c+=flash*vec3(.7,.8,1.)*(.2+min(l,1.5)*.8);gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;m.userData.u=u;return m}
export function makeSea(color){const m=new THREE.Mesh(new THREE.PlaneGeometry(700,700,90,90).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uT:G.timeU,c:{value:new THREE.Color(color.sea)},f:{value:new THREE.Color(color.fog)},m:{value:new THREE.Vector3(...color.sunDir).normalize()},mc:{value:new THREE.Color(color.sunColor)}},vertexShader:`uniform float uT;varying vec3 w;void main(){vec3 p=position;float k=smoothstep(8.,40.,abs(p.z)+max(0.,abs(p.x)-40.));p.y+=(sin(p.x*.09+uT*1.1)*1.1+sin(p.z*.13-uT*.9+p.x*.04)*.9)*(.35+.65*k)*${(color.calmo?.3:1).toFixed(1)};w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float uT;uniform vec3 c,f,m,mc;varying vec3 w;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}
 float s(vec2 p){return n(p*.35+uT*.35)*.55+n(p*.9-uT*.6)*.3+n(p*2.3+uT)*.15;}
 void main(){vec2 p=w.xz;float a=s(p),e=.25;vec3 N=normalize(vec3(a-s(p+vec2(e,0)),.32,a-s(p+vec2(0,e))));vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(N,V),0.),4.);vec3 o=c*(.5+a*.8)+fr*f*2.2;o+=mc*pow(max(dot(reflect(-V,N),m),0.),90.)*1.6;o+=vec3(.35,.42,.48)*smoothstep(.7,.86,a+w.y*.05);float d=length(cameraPosition-w);gl_FragColor=vec4(mix(o,f,1.-exp(-d*.0095)),1.);}`}));m.position.y=-2.6;m.frustumCulled=false;return m}
