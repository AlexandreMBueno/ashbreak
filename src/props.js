import * as THREE from 'three';
/* Peças de cenário destruído: carros, ônibus, caminhão-tanque, entulho */
const M4=THREE.Matrix4,V3=THREE.Vector3;let sd=9;export const seed=n=>{sd=n};export const rr=(a=0,b=1)=>{sd=sd*16807%2147483647;return a+(sd/2147483647)*(b-a)};
const cache={};
// tira o ar de caixote: laterais entram perto do teto e do chão, e as pontas arredondam vistas de cima
function curva(g,cab){const p=g.attributes.position;g.computeBoundingBox();const L=g.boundingBox.max.x,h0=g.boundingBox.min.y,H=g.boundingBox.max.y;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=(y-h0)/(H-h0),k=cab?1-.2*t*t:(1-.1*Math.pow(Math.abs(x)/L,5)-.05*Math.pow(Math.max(0,t-.55)/.45,2)-.05*Math.pow(Math.max(0,.3-t)/.3,2));p.setZ(i,z*k)}g.computeVertexNormals()}
const ext=(key,pts,w,bev=.05,holes)=>cache[key]||(cache[key]=(()=>{const s=new THREE.Shape();pts.forEach(([x,y,r],i)=>{if(!i)s.moveTo(x,y);else if(r)s.absarc(r[0],r[1],r[2],r[3],r[4],r[5]);else s.lineTo(x,y)});const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:8});g.translate(0,0,-w/2+bev);curva(g,key.endsWith('c'));return g})());
// perfil lateral com arcos de roda; frente em +x
const BODY={sedan:{L:4.3,w:1.74,wb:[-1.32,1.32],low:.26,b:[[-2.1,.3],[-1.72,.3],[0,0,[-1.32,.34,.4,Math.PI,0,true]],[.92,.3],[0,0,[1.32,.34,.4,Math.PI,0,true]],[2.08,.3],[2.12,.62],[1.98,.82],[.95,.93],[-1.62,.95],[-2.1,.88]],c:[[-1.72,.9],[-1.12,1.42],[.18,1.44],[.98,.9]]},
 hatch:{L:3.7,w:1.62,wb:[-1.16,1.16],b:[[-1.78,.3],[-1.56,.3],[0,0,[-1.16,.33,.38,Math.PI,0,true]],[.78,.3],[0,0,[1.16,.33,.38,Math.PI,0,true]],[1.78,.3],[1.84,.62],[1.7,.84],[.9,.95],[-1.7,.97],[-1.82,.7]],c:[[-1.7,.93],[-1.42,1.46],[.1,1.48],[.92,.92]]},
 picape:{L:4.9,w:1.84,wb:[-1.5,1.55],b:[[-2.4,.42],[-1.96,.42],[0,0,[-1.5,.42,.46,Math.PI,0,true]],[1.09,.42],[0,0,[1.55,.42,.46,Math.PI,0,true]],[2.36,.42],[2.42,.8],[2.3,1.02],[1.15,1.12],[-.62,1.12],[-.64,.72],[-2.3,.72],[-2.32,1.1],[-2.42,1.1]],c:[[-.62,1.08],[-.5,1.72],[.42,1.74],[1.12,1.08]]}};
export function wreck(b,kind,x,z,ry,tint,o={}){
 const K=BODY[kind],y=o.y||0,burn=o.burn,mat=burn?'rust':'paint',T=burn?0x5a4a40:tint,lean=o.lean??rr(-.035,.035),pit=o.pitch??rr(-.03,.03),root=new M4().compose(new V3(x,y+(o.roof?1.46:0),z),new THREE.Quaternion().setFromEuler(new THREE.Euler(lean+(o.roof?Math.PI:0),ry,pit,'YXZ')),new V3(1,1,1)),
 put=(g,px,py,pz,m,t,rx=0,ryy=0,rz=0,sc=1)=>b.geoM(g,new M4().multiplyMatrices(root,new M4().compose(new V3(px,py,pz),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ryy,rz)),typeof sc==='number'?new V3(sc,sc,sc):sc)),m,t),bx=(w,h,d,...a)=>put(new THREE.BoxGeometry(w,h,d),...a);
 put(ext(kind+'b',K.b,K.w),0,0,0,mat,T);const cg=ext(kind+'c',K.c,K.w-.26,.04);put(cg,0,0,0,burn?'rust':'vidro',burn?0x15110f:0x0c1012);
 // teto e colunas sobre o vidro escuro
 const c=K.c,rl=c[2][0]-c[1][0];bx(rl+.12,.05,K.w-.2,(c[1][0]+c[2][0])/2,c[1][1]+.035,0,mat,T,0,0,.01);for(const s of[-1,1]){const zz=s*(K.w/2-.12);for(const[p,q]of[[c[0],c[1]],[c[3],c[2]]]){const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);bx(.085,l+.06,.07,(p[0]+q[0])/2,(p[1]+q[1])/2+.02,zz,mat,T,0,0,-Math.atan2(dx,dy))}bx(.09,c[1][1]-c[0][1],.05,(c[1][0]+c[2][0])/2-.05,(c[0][1]+c[1][1])/2,zz,mat,T);
  // frisos, maçaneta, retrovisor
  bx(K.L*.44,.02,.02,-.1,.68,s*(K.w/2+.004),'metal',0x3a3a3a);bx(.14,.03,.03,-.25,.8,s*(K.w/2+.01),'metal',0x777777);if(rr()>.4)bx(.1,.12,.17,c[3][0]-.18,c[3][1]+.1,s*(K.w/2+.07),mat,T);
  const hx=K.L/2-.06;bx(.07,.13,.32,hx,.7,s*(K.w/2-.26),'glass',0x999988);bx(.05,.12,.26,-hx+.01,.74,s*(K.w/2-.22),'paint',0x5a1210)}
 bx(.1,.17,K.w-.08,K.L/2-.02,.4,0,'plaster',0x17181a);bx(.1,.17,K.w-.08,-K.L/2+.02,.42,0,'plaster',0x17181a,0,0,rr(-.05,.12));bx(.03,.12,K.w*.5,K.L/2-.01,.62,0,'metal',0x1a1a1a);
 if(o.hood!==false&&rr()>.35)bx(1.05,.035,K.w-.2,c[3][0]+.42,c[3][1]+.3,0,mat,T,0,0,.62);
 // rodas: pneus murchos ficam ovais e baixos
 K.wb.forEach((wx,i)=>[-1,1].forEach((s,j)=>{const q=rr(),wy=K.b[2][2][1];if(q<.12)return;const flat=burn||q<.72,r=.33;put(new THREE.CylinderGeometry(r,r,.2,18),wx,flat?wy-.085:wy,s*(K.w/2-.1),'plaster',burn?0x120e0c:0x161617,Math.PI/2,0,0,flat?new V3(1.1,1.12,.76):1);put(new THREE.CylinderGeometry(.19,.19,.215,12),wx,flat?wy-.1:wy,s*(K.w/2-.1),'rust',burn?0x4a3626:0x7c7a76,Math.PI/2);put(new THREE.CylinderGeometry(.055,.055,.23,6),wx,flat?wy-.1:wy,s*(K.w/2-.1),'metal',0x222222,Math.PI/2)}));
 if(o.door)bx(.95,.62,.05,.35,.62,o.door*(K.w/2+.38),mat,T,0,o.door*-1.05,0);
 // colisão acompanha o giro com blocos pequenos
 const cs=Math.cos(ry),sn=Math.sin(ry),n=Math.round(K.L/.72),hw=K.w/2-.06,ax=Math.abs(sn)<.12||Math.abs(cs)<.12;if(ax){const hx=Math.abs(cs)>.5?K.L/2:hw,hz=Math.abs(cs)>.5?hw:K.L/2;b.bb(x-hx,x+hx,y,y+.95,z-hz,z+hz,'paint',0,{vis:false});const m=(c[0][0]+c[3][0])/2,l=(c[3][0]-c[0][0])/2-.2;b.box(x+cs*m,y+.95,z-sn*m,Math.abs(cs)>.5?l*2:hw*1.7,c[1][1]-.95,Math.abs(cs)>.5?hw*1.7:l*2,'paint',0,{vis:false})}
 else for(let i=0;i<n;i++)for(const s of[-1,1]){const u=(i+.5)/n*K.L-K.L/2,v=s*hw*.5,px=x+cs*u+sn*v,pz=z-sn*u+cs*v,top=u>c[0][0]+.2&&u<c[3][0]-.2?c[1][1]:.95;b.box(px,y,pz,.86,top,.86,'paint',0,{vis:false})}
 if(burn&&o.fire!==false){const f=o.fire??K.L*.32;b.fire(x+cs*f,y+.75,z-sn*f,o.fs||1)}
 // mancha de óleo e cacos de vidro
 for(let i=0;i<9;i++)b.geo(new THREE.TetrahedronGeometry(rr(.02,.05)),x+rr(-1.9,1.9),y+.03,z+rr(-1.9,1.9),'glass',0xbfd8d8,rr(0,3),rr(0,3))}
export function rubble(b,x,z,y,r,n,mat='concrete',tint=0x8d877e,h=.7){for(let i=0;i<n*1.6;i++){const a=rr(0,6.28),d=Math.sqrt(rr())*r*1.08,s=rr(.1,.55)*(1-d/r*.5),yy=y+Math.max(0,(1-d/r))*h*rr(.35,.95);b.geo(rr()>.45?new THREE.DodecahedronGeometry(s*.62,0):new THREE.BoxGeometry(s*rr(.8,2),s*rr(.25,.6),s),x+Math.cos(a)*d,yy,z+Math.sin(a)*d,rr()>.3?mat:'brick',tint,rr(-.7,.7),rr(0,3),rr(-.7,.7),new V3(1,rr(.55,1),1))}
 const g=new THREE.ConeGeometry(r,h,18,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=p.getX(i),w=p.getZ(i),e=Math.hypot(q,w)/r,k=1+.16*Math.sin(q*5.1+x)*Math.cos(w*4.3+z);p.setXYZ(i,q*k,-h/2+h*(1-e)*(1-e*.45)*(1+.35*Math.sin(q*7+w*5+x)*e),w*k)}g.computeVertexNormals();b.geo(g,x,y+h/2-.02,z,'entulho',0x8a8278);for(let i=0;i<n;i++){const a=rr(0,6.28),d=r*rr(.8,1.35),s=rr(.03,.09);b.geo(new THREE.DodecahedronGeometry(s,0),x+Math.cos(a)*d,y+s*.4,z+Math.sin(a)*d,mat,tint)}
 for(const[q,t]of[[.62,.3],[.36,.62]])b.box(x,y,z,r*q*2,h*t,r*q*2,'concrete',0,{vis:false})}
export const rebar=(b,x,y,z,n=5,w=1)=>{for(let i=0;i<n;i++)b.geo(new THREE.CylinderGeometry(.014,.014,rr(.5,1.3),4),x+rr(-w,w),y,z+rr(-.15,.15),'rust',0x7a4a2c,rr(-.9,.9),0,rr(-.9,.9))};
export function bus(b,x,z,ry,o={}){const q=Math.abs(Math.sin(ry))>.5,L=10,w=2.5,h=2.7,P=(lx,ly,lz,a,c,d,m,t,op={})=>q?b.box(x+lz,ly,z-lx,d,c,a,m,t,op):b.box(x+lx,ly,z+lz,a,c,d,m,t,op),N={solid:false};
 P(0,.45,0,L,.85,w,'paint',0xc9b24a,N);P(0,2.35,0,L,.35,w,'paint',0xc9b24a,N);P(0,2.7,0,L-.3,.12,w-.3,'rust',0x8d8d88,N);P(0,.3,0,L-.6,.15,w-.3,'plaster',0x0d0d0e,N);P(0,1.3,0,L-.1,1.05,w-.12,'plaster',0x060708,N);for(let i=0;i<=8;i++)for(const s of[-1,1])P(-L/2+.1+i*(L-.2)/8,1.3,s*(w/2-.03),.13,1.05,.07,'paint',0xc9b24a,N);for(let i=0;i<8;i++)for(const s of[-1,1])if(rr()>.45)P(-L/2+.72+i*(L-.2)/8,1.33,s*(w/2-.02),1.05,rr(.4,1),.02,'glass',0x8faaa8,N);
 P(0,.95,0,L+.02,.1,w+.02,'paint',0x6a2a22,N);P(L/2,.35,0,.12,.35,w-.1,'plaster',0x151515,N);for(const s of[-1,1])P(L/2,.8,s*.85,.05,.2,.35,'glass',0x999988,N);
 for(const u of[-3,3.1])for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.48,.48,.3,18);b.geo(g,q?x+s*(w/2-.16):x+u,.38,q?z-u:z+s*(w/2-.16),'plaster',0x141415,q?0:Math.PI/2,0,q?Math.PI/2:0,q?new V3(.8,1,1.08):new V3(1.08,1,.8))}
 P(0,0,0,L,2.8,w,'paint',0,{vis:false})}
export function barrel(b,x,z,y=0,fire){b.prop(rr()>.5||fire?'tambor':'barril',x,y,z,rr(0,6),fire?[1.1,1,1.1]:1,fire?0x9a7a66:0xffffff);b.box(x,y,z,.52,.88,.52,'rust',0,{vis:false});if(fire)b.fire(x,y+.78,z,.55)}
// sacos de areia de verdade, empilhados e tortos
export function sacos(b,x,z,q,n=5,y=0){for(let r=0;r<4;r++)for(let i=0;i<n-(r&1);i++){const o=(i-(n-1)/2+(r&1)*.5)*.58;b.prop('saco',x+(q?rr(-.03,.03):o),y+r*.19,z+(q?o:rr(-.03,.03)),(q?0:Math.PI/2)+rr(-.09,.09),[1.05,1.15,.86],[0xcdbfa2,0xc0b090,0xd8ccb0][i%3],0,rr(-.03,.03))}b.box(x,y,z,q?.55:n*.58,.82,q?n*.58:.55,'entulho',0,{vis:false})}
// barreira de concreto de estrada
export function barreira(b,x,z,q,y=0,t=0xffffff){b.prop('barreira',x,y,z,(q?Math.PI/2:0)+rr(-.04,.04),[1.36,.88,1.25],t);b.box(x,y,z,q?.52:2.12,.96,q?2.12:.52,'concrete',0,{vis:false})}
export function pneus(b,x,z,n=3,y=0){for(let i=0;i<n;i++)b.prop('pneu',x+rr(-.05,.05),y+.083+i*.166,z+rr(-.05,.05),rr(0,6),1,0xffffff,Math.PI/2);if(n>2)b.box(x,y,z,.55,n*.166,.55,'borracha',0,{vis:false})}
export function carroCoberto(b,x,z,q,y=0,t=0xffffff){b.prop('carro',x,y,z,q*Math.PI/2,1,t);const h=q%2;b.box(x,y,z,h?4.1:1.6,.95,h?1.6:4.1,'paint',0,{vis:false});b.box(x,y+.95,z,h?2:1.4,.42,h?1.4:2,'paint',0,{vis:false})}
/* Prédio com fachada de verdade: vãos fundos, vidro, caixilho, peitoril, porta de enrolar, varanda, calha e telhado.
   o: {mat,tint,seed,ruina,colonial,loja,acesa(0..1),telha,vida} */
export function predio(b,x0,x1,z0,z1,h,face,o={}){let q=(o.seed||1)*7919+13;const R=(a=0,c=1)=>{q=q*16807%2147483647;return a+q/2147483647*(c-a)};R();R();
 const ax=face[1]==='z',out=face[0]==='+'?1:-1,at=ax?(out>0?z1:z0):(out>0?x1:x0),a0=ax?x0:z0,a1=ax?x1:z1,D=.3,mat=o.mat||'plaster',T=o.tint??0xb0a898,ru=o.ruina,N={solid:false},
 // u: ao longo da fachada, y, d0..d1: profundidade para dentro (positivo) ou para fora (negativo)
 F=(u0,u1,y0,y1,d0,d1,m,t,e)=>{const p=at-out*d0,r=at-out*d1,l=Math.min(p,r),g=Math.max(p,r);return ax?b.bb(u0,u1,y0,y1,l,g,m,t,{...N,...e}):b.bb(l,g,y0,y1,u0,u1,m,t,{...N,...e})},
 Pt=(u,y,d)=>ax?[u,y,at-out*d]:[at-out*d,y,u];
 b.bb(x0,x1,-.2,h,z0,z1,mat,T,{vis:false});
 {const i=at-out*D;ax?b.bb(x0,x1,-.2,h,out>0?z0:i,out>0?i:z1,mat,T,N):b.bb(out>0?x0:i,out>0?i:x1,-.2,h,z0,z1,mat,T,N)}
 const fh=o.colonial?3.4:3.15,nf=Math.max(1,Math.floor((h-.3)/fh)),n=Math.max(1,Math.round((a1-a0)/(o.colonial?2.7:2.35))),s=(a1-a0)/n,mold=o.colonial?0xcfc4ae:0x8a857a,mad=[0x4a3626,0x2f4a3a,0x34506a,0x6a3428,0x55504a][o.seed%5];
 for(let f=0;f<nf;f++){const y=f*fh,top=f===nf-1?h:y+fh;let c=a0;for(let i=0;i<n;i++){const m=a0+s*(i+.5),loja=f===0&&(o.loja?i%3!==1:i%4===2)&&!o.colonial,porta=f===0&&!loja&&(i%3===1||n<3),w=loja?s*.86:porta?1.15:Math.min(1.35,s*.6),lo=loja||porta?0:.95,hi=loja?2.75:porta?2.45:2.35,r=R();
   // paredes em volta do vão
   F(c,m-w/2,y,top,0,D,mat,T,{eh:1,eb:y,et:h-top});if(lo)F(m-w/2,m+w/2,y,y+lo,0,D,mat,T,{eh:1,eb:y,et:9});F(m-w/2,m+w/2,y+hi,top,0,D,mat,T,{eh:1,eb:y+hi,et:h-top});c=m+w/2;
   if(loja){const t=R()>.45?'enrolar':'enrolarG';if(r>.2){const P=Pt(m,y,D-.03);b.prop(t,P[0],P[1],P[2],ax?(out>0?0:Math.PI):(out>0?Math.PI/2:-Math.PI/2),[w/1.08,hi/2.4,.6],[0xffffff,0xb0c0c8,0xc8b098,0xa8b8a0][i%4])}else F(m-w/2,m+w/2,y,y+hi,D-.03,D,'vidro',0x050607);
    F(m-w/2-.05,m+w/2+.05,y+hi,y+hi+.46,-.07,.02,'paint',[0x7a2f28,0x2c4a5c,0x3c5a40,0x8a6a30][(o.seed+i)%4]);if(!ru&&R()>.45){const A=Pt(m-w/2,y+hi+.02,-1.05),B=Pt(m+w/2,y+hi+.02,-1.05),C=Pt(m+w/2,y+hi+.5,-.05),E=Pt(m-w/2,y+hi+.5,-.05),t=[0x8a3a30,0x3a5a4a,0x9a8a60][i%3];(ax?out>0:out<0)?b.quad('lona',t,A,B,C,E,1):b.quad('lona',t,B,A,E,C,1)}continue}
   if(porta){F(m-w/2,m+w/2,y,y+hi,D-.09,D-.02,'wood',mad);for(const g of[-1,1]){F(m+g*w/4-w*.17,m+g*w/4+w*.17,y+.25,y+1.05,D-.13,D-.08,'wood',mad);F(m+g*w/4-w*.17,m+g*w/4+w*.17,y+1.25,y+2.15,D-.13,D-.08,'wood',mad)}for(const g of[-1,1])F(m+g*(w/2+.06)-.07,m+g*(w/2+.06)+.07,y,y+hi+.12,-.04,.06,o.colonial?'plaster':'concrete',mold);F(m-w/2-.13,m+w/2+.13,y+hi,y+hi+.14,-.05,.06,o.colonial?'plaster':'concrete',mold);F(m-w/2-.1,m+w/2+.1,y-.02,y+.13,-.35,0,'laje',0x9a958b);continue}
   // janela
   const aceso=!ru?r<(o.acesa??.22):r>.965,quebrada=ru&&r<.55;F(m-w/2,m+w/2,y+lo,y+hi,D-.04,D,aceso?'led':'vidro',aceso?[0x6a4218,0x5a3c1c,0x3a4a54][i%3]:quebrada?0x020202:0x10161a);
   const cx=o.colonial?0xc8c0b0:0x4a4c4c;if(!quebrada||r<.2){F(m-.03,m+.03,y+lo,y+hi,D-.09,D-.03,'wood',cx);F(m-w/2,m+w/2,y+lo+(hi-lo)*.62,y+lo+(hi-lo)*.62+.05,D-.09,D-.03,'wood',cx)}for(const g of[-1,1])F(m+g*(w/2-.03)-.035,m+g*(w/2-.03)+.035,y+lo,y+hi,D-.11,D-.02,'wood',cx);F(m-w/2,m+w/2,y+hi-.06,y+hi,D-.11,D-.02,'wood',cx);
   F(m-w/2-.12,m+w/2+.12,y+lo-.1,y+lo+.02,-.11,D,'concrete',0xb0aa9c);if(o.colonial){for(const g of[-1,1]){F(m+g*(w/2+.05)-.06,m+g*(w/2+.05)+.06,y+lo,y+hi+.1,-.03,.02,'plaster',mold);if(R()>.3)F(m+g*(w*.75+.1)-w*.25,m+g*(w*.75+.1)+w*.25,y+lo+.02,y+hi,-.075,-.03,'wood',mad)}F(m-w/2-.11,m+w/2+.11,y+hi,y+hi+.13,-.05,.02,'plaster',mold)}
   if(aceso&&R()>.4)F(m-w/2,m+(R()-.5)*w,y+lo,y+hi,D-.055,D-.04,'entulho',0x5a4a38);
   if(ru&&r>.4&&r<.5)F(m-w*.6,m+w*.6,y+lo+.3,y+lo+.52,-.05,0,'wood',0x7a6a54);
   // varanda, ar-condicionado
   if(f>0&&R()<(o.colonial?.3:.2)){F(m-s*.42,m+s*.42,y-.12,y+.02,-.85,0,'concrete',0x9a958b);for(let g=0;g<=8;g++){const u=m-s*.4+s*.8*g/8;F(u-.012,u+.012,y,y+.95,-.83,-.806,'metal',0x24262a)}F(m-s*.42,m+s*.42,y+.93,y+.98,-.85,-.79,'metal',0x24262a);for(const g of[-1,1])F(m+g*s*.41-.015,m+g*s*.41+.015,y+.93,y+.98,-.85,0,'metal',0x24262a)}else if(f>0&&R()<.24){F(m-.38,m+.38,y+.3,y+.82,-.4,-.04,'metal',0xb8b8b0);F(m-.2,m+.2,y+.37,y+.75,-.415,-.4,'metal',0x2a2c2e)}}
  F(c,a1,y,top,0,D,mat,T,{eh:1,eb:y,et:h-top});if(f)F(a0,a1,y-.09,y+.06,-.06,0,o.colonial?'plaster':'concrete',mold)}
 // embasamento, cunhais, cimalha e calha
 F(a0,a1,0,.42,-.045,0,'concrete',0x7a756c);for(const u of[a0+.16,a1-.16])F(u-.16,u+.16,0,h,-.05,0,o.colonial?'plaster':mat,o.colonial?mold:T,{eb:0});
 if(!ru){F(a0-.05,a1+.05,h-.22,h,-.14,.1,o.colonial?'plaster':'concrete',mold);F(a0-.08,a1+.08,h,h+.1,-.22,.1,o.colonial?'plaster':'concrete',mold)}
 const g=a0+.42;b.cano(Pt(g,.1,-.1),Pt(g,h,-.1),.05,'metal',0x5a5c5a,8);
 if(!ru&&(o.telha??o.colonial))b.telhado(x0+.1,x1-.1,z0+.1,z1-.1,h+.1,[0xb5603f,0x9c5038,0xc07048][o.seed%3]);
 else if(!ru){// laje com caixa d'água, antena e parapeito
  const cx=(x0+x1)/2+R(-1.5,1.5),cz=(z0+z1)/2;b.cyl(cx,h,cz,.75,1.15,'paint',0x3a6a94,{solid:false});b.cyl(cx,h+1.15,cz,.8,.12,'paint',0x3a6a94,{solid:false,r2:.6});b.cano([cx+1.6,h,cz],[cx+1.6,h+2.6,cz],.02,'metal',0x6a6a6a,4);for(let i=0;i<4;i++)b.cano([cx+1.1,h+1.7+i*.24,cz],[cx+2.1,h+1.7+i*.24,cz],.01,'metal',0x6a6a6a,3)}
 else{// topo quebrado em dentes, com ferros à mostra
  let u=a0;while(u<a1){const w=R(.5,1.5),t=R(0,1);if(t>.25)F(u,Math.min(a1,u+w),h,h+t*R(.4,2.2),0,.35,mat,T);if(R()>.6){const P=Pt(u+w/2,h,.18);rebar(b,P[0],h+.3,P[2],3,.3)}u+=w}for(let i=0;i<5;i++){const u=R(a0+1,a1-1),y=R(2,h-1);F(u-R(.3,.9),u+R(.3,.9),y,y+R(.3,.8),-.012,0,'brick',0x9a8272)}}
 // cartazes e pichação no térreo
 const nn=ax?[0,out]:[out,0];for(let i=0;i<(ru?2:1);i++){const u=a0+s*(Math.floor(R(0,n))+1);if(u>a1-.6)continue;const P=Pt(u,R(1.3,1.7),-.055);b.ades(['cartaz1','cartaz2','cartaz3','pixo1','pixo2'][R(0,5)|0],P[0],P[1],P[2],R(1.1,1.5),0,nn)}
 if(o.quadro!==false&&R()>.5){const P=Pt(a0+s,0,-.24);b.prop('quadro',P[0],P[1],P[2],ax?(out>0?0:Math.PI):(out>0?Math.PI/2:-Math.PI/2))}}
export function ruin(b,x0,x1,z0,z1,h,face,k){seed(k*37+5);predio(b,x0,x1,z0,z1,h,face,{seed:k+3,ruina:1,mat:['reboco','brick','concrete','tijolo','reboco'][k%5],tint:[0x9a948a,0x9a7a6a,0xa09a8e,0x8a7468,0x8a8f90][k%5]})}
