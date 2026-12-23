import * as THREE from 'three';
import {Builder} from './world.js';
import {wreck,barrel,seed,rr,sacos,barreira,pneus,carroCoberto} from './props.js';
const N={solid:false},I={vis:false};

/* ---------- Estúdio 9: rua de subúrbio cenográfica dentro de um estúdio de TV abandonado ---------- */
// cruzamento em T: casa verde a noroeste, galpão de filmagem a nordeste, lanchonete a sudoeste, casa coral a sudeste
export function estudio(){const b=new Builder(),H=3.05,Y=3.35,BR=0xf0ece0;seed(909);
 b.bb(-60,60,-1,-.02,-50,50,'laje',0xa8a094);
 b.bb(-29,29,-.02,0,-23,23,'gramado',0x6f8f45,N);b.bb(-29,29,-1,-.001,-23,23,'grama',0,I);
 // ruas, calçadas e faixas
 b.bb(-29,29,0,.02,-5,4,'asphalt',0xa0a09c,N);b.bb(-3.5,5,0,.021,4,23,'asphalt',0xa0a09c,N);
 for(const[x0,x1,z0,z1]of[[-29,29,-7,-5],[-29,-3.5,4,6],[5,29,4,6],[-5.3,-3.5,6,23],[5,6.8,6,23]]){b.bb(x0,x1,-.01,.12,z0,z1,'calcada',0xc4bcae)}
 for(let x=-27;x<28;x+=3.4)if(Math.abs(x-.8)>4)b.bb(x,x+1.7,.02,.026,-.62,-.48,'paint',0xd8b040,N);for(let z=8;z<22;z+=3.4)b.bb(.7,.84,.02,.026,z,z+1.7,'paint',0xd8b040,N);
 for(let i=0;i<7;i++)b.bb(-3.1+i*1.2,-2.5+i*1.2,.021,.027,4.4,6.4,'paint',0xe4e0d4,N);
 // caminhos de laje até as portas
 b.bb(-19.4,-17.8,0,.05,-8.2,-7,'calcada',0xb8b0a2,N);b.bb(15.4,17,0,.05,6,8.2,'calcada',0xb8b0a2,N);

 const canto=(x0,x1,z0,z1,y0,y1,c)=>{for(const x of[x0,x1])for(const z of[z0,z1])b.box(x,y0,z,.2,y1-y0,.2,'wood',c,N)},
 vaso=(x,z,y=0)=>{b.cyl(x,y,z,.26,.42,'barro',0xb86a48,{seg:12,r2:.32,solid:false});b.moita(x,y+.36,z,.75,3,0xb8d080,3)},
 cercaB=(ax,at,p0,p1)=>{const n=Math.round((p1-p0)/.24),B=(u,v,w,h,y,d)=>ax==='x'?b.viz(u,y,at+v,w,h,d,'siding',BR):b.viz(at+v,y,u,d,h,w,'siding',BR);for(let i=0;i<=n;i++){const u=p0+(p1-p0)*i/n;if(rr()<.08)continue;B(u,0,.11,.82+rr(-.03,.03),.03,.025)}for(const y of[.25,.65])B((p0+p1)/2,.03,p1-p0,.07,y,.03);ax==='x'?b.bb(p0,p1,0,.9,at-.05,at+.05,'wood',0,I):b.bb(at-.05,at+.05,0,.9,p0,p1,'wood',0,I)};

 /* casa verde: dois andares, garagem com laje */
 {const C=0x9fc2a4,x0=-24,x1=-13,z0=-20,z1=-8.2;b.room(x0,x1,z0,z1,0,H,'siding',C,{s:[[-18.6,1.5,0,2.4],[-22,1.7,.95,2.3],[-15.2,1.7,.95,2.3]],e:[[-11,1.4,0,2.35]],n:[[-15,1.4,0,2.35]],w:[[-13,1.8,.95,2.3]],roof:false});
  b.bb(x0+.3,x1-.3,0,.03,z0+.3,z1-.3,'taco',0xb08a60,N);b.wall('x',-14.2,x0+.3,x1-.3,0,H,.2,'plaster',0xd8c8a0,[[-15,1.6,0,2.35],[-22,1.5,0,2.35]]);
  b.stairs(-21.5,-16.2,z0+.3,z0+1.8,0,Y,'+x','wood',0x8a6440);
  b.bb(x0,x1,H,Y,z0+1.9,z1,'concrete',0xb8b0a2);b.bb(x0,-21.5,H,Y,z0,z0+1.9,'concrete',0xb8b0a2);b.bb(-16.2,x1,H,Y,z0,z0+1.9,'concrete',0xb8b0a2);
  b.bb(x0+.3,x1-.3,Y,Y+.02,z0+2,z1-.3,'taco',0xa87c50,N);b.bb(-21.4,-16.4,Y,Y+.95,z0+1.95,z0+2.06,'wood',0xe8e0d0);
  b.room(x0,x1,z0,z1,Y,2.75,'siding',C,{s:[[-21.6,2,.85,2.2],[-15.6,2,.85,2.2]],e:[[-13.4,1.4,0,2.25],[-17.6,1.4,.9,2.15]],n:[],w:[[-13,1.8,.9,2.2]],roofMat:'telhaplana',roofTint:0x7a6a5e});
  b.wall('z',-18.6,z0+5.2,z1-.3,Y,2.75,.2,'plaster',0xe0b8a8,[[-11.2,1.5,0,2.25]]);canto(x0,x1,z0,z1,0,Y+2.7,BR);
  for(const z of[z0,z1])b.viz(-18.5,Y-.28,z,11.3,.2,.36,'siding',BR);for(const x of[x0,x1])b.viz(x,Y-.28,-14.1,.36,.2,12,'siding',BR);
  // garagem a leste: teto vira varanda do quarto
  b.room(-13,-7.4,-18.6,-9.8,0,2.75,'siding',C,{s:[[-10.2,3.6,0,2.35]],e:[[-14.4,1.7,.95,2.1]],w:[],n:[],floor:'laje',floorTint:0xa8a49a,roofTint:0xb0a898});b.bb(-13,-7.25,3.05,3.35,-18.7,-9.7,'laje',0xa8a296);
  for(const[p,q,r,s]of[[-13,-7.3,-9.85,-9.72],[-7.42,-7.28,-18.7,-9.8],[-13,-7.3,-18.72,-18.6]])b.bb(p,q,3.35,4.05,r,s,'siding',BR);canto(-13,-7.4,-18.6,-9.8,0,2.75,BR);
  b.movel('prateleira',-10.4,0,-18.05,2.6,1.9,.5,0,undefined,{mat:'metal'});b.crate(-8.4,-17.4,0,1.1);pneus(b,-12.2,-10.8,4);b.crate(-9,-12.4,3.35,1.1);
  // móveis
  b.movel('sofa',-21.6,.02,-12.9,2.1,.85,.95,2,0xc09060);b.movel('mesa',-15.4,.02,-10.6,1.7,.78,1.1,0);b.movel('livros',-23.35,.02,-10.4,1.3,1.9,.42,1);b.box(-14,0,-17.6,.7,.95,3,'wood',0xe0d8c8);b.viz(-14,.95,-17.6,.74,.05,3.04,'azulejo',0xf0f0e8);
  b.viz(-21,.031,-11,3.4,.012,2.3,'lona',0x3f7a80);b.viz(-21,.032,-11,2.9,.013,1.8,'lona',0xd8b070);
  b.box(-22,Y,-10.2,2,.55,2.6,'wood',0x7a5438);b.viz(-22,Y+.4,-10.2,1.96,.26,2.5,'lona',0xd8684a);b.movel('livros',-14.4,Y+.02,-8.8,1.3,1.8,.42,2);b.crate(-15.6,-17.4,Y,1);
  b.light(-18.5,2.6,-11,0xffd8a0,24,11).light(-18.5,Y+2.3,-12,0xffd8a0,22,11)}

 /* casa coral: varanda de madeira com escada por fora */
 {const C=0xd89a80,x0=12,x1=23.4,z0=8.2,z1=19.6;b.room(x0,x1,z0,z1,0,H,'siding',C,{n:[[16.2,1.5,0,2.4],[20.6,1.8,.95,2.3],[13.4,1.3,.95,2.3]],w:[[13.6,1.5,0,2.4]],s:[[20,1.4,0,2.35]],e:[[11.4,1.7,.95,2.3]],roof:false});
  b.bb(x0+.3,x1-.3,0,.03,z0+.3,z1-.3,'taco',0xa88058,N);b.wall('z',17.9,z0+.3,z1-2.2,0,H,.2,'plaster',0xb8c8c0,[[10.4,1.5,0,2.35],[15.4,1.5,0,2.35]]);
  b.stairs(13.6,18.9,z1-1.8,z1-.3,0,Y,'-x','wood',0x8a6440);
  b.bb(x0,x1,H,Y,z0,z1-1.9,'concrete',0xb8b0a2);b.bb(x0,13.6,H,Y,z1-1.9,z1,'concrete',0xb8b0a2);b.bb(18.9,x1,H,Y,z1-1.9,z1,'concrete',0xb8b0a2);
  b.bb(x0+.3,x1-.3,Y,Y+.02,z0+.3,z1-2,'taco',0x9a7450,N);b.bb(13.8,18.8,Y,Y+.95,z1-2.06,z1-1.95,'wood',0xe8e0d0);
  b.room(x0,x1,z0,z1,Y,2.75,'siding',C,{n:[[14.6,2,.85,2.2],[20.4,2,.85,2.2]],w:[[12.2,1.4,0,2.25],[16.6,1.4,.9,2.15]],s:[],e:[[13,1.8,.9,2.2]],roofMat:'telhaplana',roofTint:0x5e6468});
  b.wall('x',13.6,17.4,x1-.3,Y,2.75,.2,'plaster',0xa8bcc8,[[19.6,1.5,0,2.25]]);canto(x0,x1,z0,z1,0,Y+2.7,BR);for(const z of[z0,z1])b.viz(17.7,Y-.28,z,11.7,.2,.36,'siding',BR);for(const x of[x0,x1])b.viz(x,Y-.28,13.9,.36,.2,11.7,'siding',BR);
  // varanda
  b.bb(8.6,12,Y-.2,Y,9.4,18,'wood',0x9a7852);for(const z of[9.6,13.7,17.8])b.box(8.8,.0,z,.18,Y-.2,.18,'siding',BR);for(const z of[9.6,17.8])b.viz(10.3,Y-.42,z,3.3,.2,.12,'siding',BR);b.bb(8.6,8.72,Y,Y+.9,9.4,14.6,'siding',BR);b.bb(8.6,12,Y,Y+.9,9.4,9.52,'siding',BR);b.stairs(10.4,11.9,18,22.6,0,Y,'-z','wood',0x9a7852);
  b.bb(8.6,12,0,.14,9.4,18,'wood',0x8a6a48);b.movel('banco',9.4,.14,12.2,1.6,.9,.5,1);
  b.movel('sofa',21.4,.02,9.4,2.1,.85,.95,0,0x5a8a90);b.movel('mesa',14.8,.02,11.2,1.7,.78,1.1,1);b.movel('livros',22.75,.02,15,1.3,1.9,.42,3);b.movel('escrivaninha',21.4,Y+.02,18.6,1.7,.78,.8,2);b.crate(13.2,9.4,Y,1.05);b.box(21.6,Y,11.4,2,.55,2.6,'wood',0x7a5438);b.viz(21.6,Y+.4,11.4,1.96,.26,2.5,'lona',0x4a7a9a);
  b.light(17.6,2.6,13,0xffd8a0,24,11).light(17.6,Y+2.3,12,0xffd8a0,22,11)}

 /* lanchonete Cometa: um andar, vitrines largas e laje para subir */
 {const x0=-25,x1=-11,z0=8.4,z1=17.6,h=3.2;b.room(x0,x1,z0,z1,0,h,'azulejo',0xe8e4d8,{n:[[-22.4,3.2,.85,2.5],[-18,1.7,0,2.45],[-13.6,3.2,.85,2.5]],e:[[13,3,.85,2.5]],s:[[-13,1.5,0,2.35]],w:[[11,1.5,0,2.35]],floor:'floor',floorTint:0xc8a898,roofTint:0xb8b0a4});
  b.viz(-18,h-.5,z0-.12,14.4,.5,.24,'paint',0xb8382e);b.viz(x1+.12,h-.5,13,.24,.5,9.4,'paint',0xb8382e);b.viz(-18,.02,z0-.05,14,.75,.12,'paint',0x3a8088);b.viz(-18,h-.62,z0-.15,14.4,.08,.08,'led',0xffc890);
  for(const[p,q,r,s]of[[x0,x1,z0-.1,z0+.12],[x1-.12,x1+.1,z0,z1],[x0-.1,x0+.12,z0,z1-2]])b.bb(p,q,h+.3,h+1.15,r,s,'plaster',0xd8d0c0);b.stairs(-24.6,-19.4,17.7,19.3,0,h+.3,'-x','metal',0x707a80);b.bb(-25,-24.6,0,h+.3,17.6,19.3,'metal',0x707a80);
  b.crate(-14.6,11,h+.3,1.1);b.box(-20.5,h+.3,12.4,2,1.15,1.4,'metal',0x9aa4a6);b.viz(-20.5,h+1.45,12.4,1.4,.08,1,'metal',0x3a4246);
  // foguete de lata no telhado
  {const X=-16.4,Z=9.6,y=h+1.1;b.cyl(X,h+.3,Z,.12,1.1,'metal',0x8a8a88,{solid:false});b.geo(new THREE.LatheGeometry([[.001,0],[.34,.05],[.5,.7],[.52,1.4],[.36,2.2],[.001,3]].map(p=>new THREE.Vector2(...p)),18),X,y,Z,'paint',0xe8e0d0);b.geo(new THREE.ConeGeometry(.2,.75,18),X,y+2.95,Z,'paint',0xb8382e);b.geo(new THREE.TorusGeometry(.52,.05,8,24),X,y+1.2,Z,'paint',0xb8382e,Math.PI/2);for(let i=0;i<3;i++){const a=i*2.09;b.geo(new THREE.BoxGeometry(.05,1,.6),X+Math.cos(a)*.6,y+.25,Z+Math.sin(a)*.6,'paint',0xb8382e,0,Math.PI/2-a)}}
  b.sign('COMETA',-20.6,h+1.55,z0-.2,Math.PI,3.6,.85,'#ff9a4a',{flick:1});
  // balcão, banquetas e mesas
  b.bb(-22.6,-15,0,1.02,14.1,14.8,'azulejo',0x8ab8b8);b.viz(-18.8,1.02,14.45,7.8,.06,.85,'metal',0xb8bcc0);for(let i=0;i<6;i++){b.cyl(-21.9+i*1.25,0,13.5,.05,.62,'metal',0xa8acb0,{seg:8,solid:false});b.cyl(-21.9+i*1.25,.62,13.5,.2,.1,'lona',0xb8382e,{seg:14,solid:false})}
  b.movel('prateleira',-20.6,0,17.05,2.4,1.9,.45,0,undefined,{mat:'metal'});b.box(-16.4,0,17,2,.9,.6,'metal',0xa0a6a8);for(const x of[-22.7,-13.5]){b.movel('mesa',x,.02,10.4,1.3,.76,.85,0);for(const s of[-1,1]){b.box(x+s*1.1,0,10.4,.5,.46,1.3,'lona',0xb8382e);b.viz(x+s*1.32,.46,10.4,.12,.6,1.3,'lona',0xa03028)}}
  b.light(-21,2.7,12,0xffe0b0,26,11).light(-14.5,2.7,12,0xffe0b0,26,11)}

 /* galpão de filmagem: portão largo, sala cenográfica e passarela */
 {const x0=8.5,x1=26,z0=-20.6,z1=-8.6,h=5.6;b.room(x0,x1,z0,z1,0,h,'corr',0x8a9498,{s:[[17,6.4,0,4],[11,1.5,0,2.4]],w:[[-15,2.2,0,2.7]],e:[],n:[],floor:'laje',floorTint:0x98948c,roofMat:'corr',roofTint:0x788286});
  b.bb(x0+.3,x1-.3,2.9,3.1,z0+.3,z0+2.2,'deck',0x70767a);for(let x=x0+.4;x<x1;x+=1.6)b.viz(x,3.1,z0+2.16,.05,.95,.05,'metal',0xc8a030);for(const y of[3.55,4.02])b.viz(17.25,y,z0+2.16,16.9,.05,.05,'metal',0xc8a030);b.stairs(19.6,25.7,z0+2.25,z0+3.7,0,3.1,'+x','metal',0x707a80);b.bb(24.6,25.7,2.9,3.1,z0+2.2,z0+3.7,'deck',0x70767a);
  // cenário de sala, visto pelo avesso
  b.bb(12.6,18.2,0,2.7,-15.7,-15.55,'plaster',0x7a9a9a);b.bb(12.6,12.75,0,2.7,-15.55,-12.6,'plaster',0x7a9a9a);for(let x=13;x<18.2;x+=1.7){b.viz(x,0,-15.8,.09,2.7,.09,'wood',0xc0a070);b.cano([x,2.3,-15.8],[x,.05,-16.8],.04,'wood',0xc0a070,4)}
  b.viz(15.4,.031,-14,4.6,.014,2.6,'lona',0xb04a38);b.movel('sofa',15.4,.03,-14.9,2.1,.85,.95,0,0xd0a050);b.crate(22.6,-11,0,1.3);b.crate(23.9,-11.2,0,1.1);b.crate(22.8,-11,1.3,1);b.movel('bau',10,0,-19.6,1.2,.5,.6,0);
  for(const[x,z]of[[12.6,-10.8],[19.6,-13.2]]){for(let i=0;i<3;i++){const a=i*2.09;b.cano([x,1.2,z],[x+Math.cos(a)*.55,.03,z+Math.sin(a)*.55],.022,'metal',0x2a2c2e)}b.cano([x,1.2,z],[x,2.3,z],.022,'metal',0x3a3c3e);b.box(x,2.2,z,.42,.42,.34,'metal',0x1c1e20,N);b.viz(x,2.26,z-.18,.32,.3,.02,'led',0xffe8c0)}
  b.light(15.4,3.6,-13.6,0xffe2b0,36,14).light(22,4.6,-15,0xd0e0f0,26,14);b.viz(17,4.4,z1+.06,6,.9,.08,'paint',0x2a4a6a);b.sign('ESTÚDIO 9',17,4.85,z1+.16,0,5,.8,'#ffa84a',{frame:false,placa:false,k:1.1})}

 /* céu pintado em volta: lonas em andaimes, com remendos caídos */
 {const P=(ax,at,s0,s1,dir)=>{const n=Math.round((s1-s0)/4.8),w=(s1-s0)/n;for(let i=0;i<n;i++){const u=s0+w*(i+.5),caiu=rr()<.1,h=caiu?4.2:7.4+rr(-.15,.15),B=(du,y,W,Hh,d,D,m,c,o)=>ax==='x'?b.box(u+du,y,at+dir*d,W,Hh,D,m,c,o):b.box(at+dir*d,y,u+du,D,Hh,W,m,c,o);
   B(0,0,w,3.4,.0,.3,'concrete',0xa8a49a);for(let k=0;k<4;k++){const y=3.4+(h-3.4)*k/4,q=[0xd8d4bc,0xb8ccd0,0x98bccc,0x84aec8][k];B(0,y,w-.05,(h-3.4)/4+.004,0,.07,'lona',q,N)}
   for(const s of[-1,1])B(s*(w/2-.1),0,.08,h+.2,dir*0+.35,.08,'metal',0x8a6a3a,N);B(0,h,w,.08,.35,.08,'metal',0x8a6a3a,N);
   // nuvens pintadas à mão
   if(!caiu)for(let k=0;k<2+(rr()*2|0);k++){const cu=rr(-w*.3,w*.3),cy=rr(5,6.7);for(let j=0;j<5;j++){const e=(j-2)*.42,r=.5-Math.abs(j-2)*.12,g=new THREE.CylinderGeometry(r,r,.02,14);g.rotateX(Math.PI/2);if(ax!=='x')g.rotateY(Math.PI/2);const q=-dir*(.045+j*.002);ax==='x'?b.geo(g,u+cu+e,cy+(j&1)*.12,at+q,'lona',0xf2eee2):b.geo(g,at+q,cy+(j&1)*.12,u+cu+e,'lona',0xf2eee2)}}}};
  P('x',-23,-29,29,-1);P('x',23,-29,29,1);P('z',-29,-23,23,-1);P('z',29,-23,23,1)}
 // torres de refletores, caixa-d'água e galpões ao fundo
 for(const[x,z]of[[-31.5,-25.5],[31.5,-25.5],[-31.5,25.5],[31.5,25.5]]){for(const s of[-1,1])for(const t of[-1,1])b.cano([x+s*.6,0,z+t*.6],[x+s*.5,12,z+t*.5],.06,'metal',0x70767a);for(let y=1.5;y<12;y+=1.5){b.cano([x-.55,y,z-.55],[x+.55,y+1.4,z-.55],.03,'metal',0x70767a,4);b.cano([x-.55,y,z+.55],[x+.55,y+1.4,z+.55],.03,'metal',0x70767a,4);b.cano([x-.55,y,z-.55],[x-.55,y+1.4,z+.55],.03,'metal',0x70767a,4)}b.viz(x,12,z,2.4,.1,2.4,'deck',0x70767a);for(const s of[-.7,0,.7])for(const y of[12.3,13.1]){b.viz(x+s,y,z-Math.sign(z)*.6,.6,.6,.35,'metal',0x26282a);b.viz(x+s,y+.06,z-Math.sign(z)*.79,.48,.48,.02,'led',0xfff0d0)}}
 {const X=-39,Z=-34;for(const s of[-1,1])for(const t of[-1,1])b.cano([X+s*2.6,0,Z+t*2.6],[X+s*1.8,13,Z+t*1.8],.16,'metal',0x8a8e90,8);b.cyl(X,13,Z,3.2,4.6,'corr',0xd8d0bc,{seg:22,solid:false});b.geo(new THREE.ConeGeometry(3.5,1.6,22),X,18.4,Z,'corr',0xb8483a);b.sign('9',X,15.4,Z+3.35,0,2.6,2.6,'#c8402e',{frame:false,placa:false,k:1})}
 for(const[x0,x1,z0,z1,h,t]of[[-22,2,-46,-34,11,0xa8a498],[8,36,-48,-34,13,0x98a0a2],[-30,-6,34,46,10,0xb0a898],[0,28,34,46,12,0x9aa29e],[42,54,-26,4,11,0xa89c8c],[42,54,10,32,9,0x98a2a6],[-54,-42,-20,10,10,0xa4a09a]]){b.bb(x0,x1,0,h,z0,z1,'corr',t);b.viz((x0+x1)/2,h,(z0+z1)/2,x1-x0+.5,.35,z1-z0+.5,'metal',0x6a7074)}

 /* rua: equipamento de filmagem, carros de cena e cobertura */
 carroCoberto(b,-8.6,-2.9,1,0,0xc8d0cc);wreck(b,'sedan',9.4,-1.2,.35,0x4f9aa0,{lean:0,pitch:0,hood:false});wreck(b,'picape',1.2,14.4,1.5,0xd0b060,{lean:0,pitch:0});wreck(b,'hatch',-21.6,1.4,3.05,0xb85a44,{lean:0,pitch:0});
 // trilho e carrinho da câmera no cruzamento
 for(const s of[-.35,.35])b.cano([-4.6,.06,1.6+s],[3.6,.06,1.6+s],.03,'metal',0xb0b4b8,6);for(let x=-4.4;x<3.6;x+=.8)b.viz(x,.02,1.6,.12,.03,1,'wood',0xa08058);b.box(-.4,.08,1.6,1.7,.24,1,'metal',0x3a3e42);b.box(-.7,.32,1.6,.7,.75,.6,'metal',0x2a2d30);b.cano([-.7,1.07,1.6],[-.7,1.35,1.6],.07,'metal',0x505458,8);b.viz(-.7,1.3,1.6,.34,.34,.7,'metal',0x1a1c1e);for(const z of[1.42,1.72])b.geo(new THREE.CylinderGeometry(.2,.2,.1,18),-.7,1.8,z,'metal',0x1a1c1e,0,0,Math.PI/2);b.geo(new THREE.CylinderGeometry(.09,.12,.3,14),-.7,1.47,1.12,'metal',0x101214,Math.PI/2);
 b.crate(4.4,-3.6,0,1.25);b.crate(5.6,-3.8,0,1.1);b.crate(4.6,-3.6,1.25,1);b.crate(-13.4,3,0,1.2);b.crate(17.2,2.8,0,1.2);b.crate(18.4,3,0,1.05);b.crate(-2.6,20.4,0,1.2);b.crate(3.8,8.6,0,1.15);b.crate(-27,-2.6,0,1.2);b.crate(26.9,-3.2,0,1.2);
 barreira(b,-15.6,-3.6,0);barreira(b,22.6,-1,1);barreira(b,-1.6,9.4,0);barreira(b,13.6,-4.2,0);sacos(b,25.4,1.8,1,4);sacos(b,-26.4,3,0,4);
 barrel(b,7.4,-9.4);barrel(b,7.5,-10.2);barrel(b,-6.4,7.2);barrel(b,24.6,-7.6);
 // cercas brancas, moitas e árvores nos quintais
 cercaB('x',-7.35,-28.6,-20.2);cercaB('x',-7.35,-17,-13.4);cercaB('x',6.4,18,28.6);cercaB('x',6.4,8.8,14.6);cercaB('z',-10.2,18.4,22.6);b.cerca(-28.4,-27.6,-20,-9,1.5);b.cerca(24.4,28.4,20.4,21.1,1.5);b.cerca(25.6,26.3,8.5,14,1.3);
 for(const[x,z,h]of[[-26.4,-21.2,4.6],[7,21.2,4.4],[-7.6,20.6,4.8],[26.6,17.6,4.6],[4.4,-20.4,4.8],[-4.2,-10.4,4.2]])b.arvore(x,z,0,h,0xb8d090);for(const[x,z,y]of[[-17.3,-8,0],[-19.9,-8,0],[14.9,7.8,0],[17.6,7.8,0],[-19.3,7.9,0],[-16.7,7.9,0],[-12.4,-10.4,3.35],[9.2,17.3,Y]])vaso(x,z,y);
 // balanço de quintal e caixa de correio
 {const X=-2.2,Z=-15.6;for(const s of[-1,1])for(const t of[-1,1])b.cano([X+s*1.7,0,Z+t*.8],[X+s*1.5,2.3,Z],.045,'paint',0xc8483a,7);b.cano([X-1.6,2.3,Z],[X+1.6,2.3,Z],.05,'paint',0xc8483a,8);for(const u of[-.7,.7]){for(const s of[-.2,.2])b.cano([X+u+s,2.3,Z],[X+u+s,.55,Z+.12],.01,'metal',0x909498,3);b.viz(X+u,.5,Z+.12,.5,.05,.24,'wood',0x9a7852)}}
 b.crate(2.6,-14,0,1.2);b.crate(-4.4,-18.6,0,1.15);b.box(5.6,0,-17.4,1.1,1.9,2.6,'corr',0x5a7a8a);for(const[x,z]of[[-16.4,-6],[13.9,5]]){b.box(x,.12,z,.09,1,.09,'wood',BR,N);b.viz(x,1.1,z,.24,.26,.5,'paint',0x4a6a8a)}
 for(const[x,z]of[[-10.4,-6],[6.2,-6.1],[-24,5],[8,5.2],[-4.4,16],[21,-6]])b.lamp(x,z,.12,0xffd090,4.4);
 for(const[x,z,e]of[[-26.6,0,-1],[26.8,-2,1]])b.fio([x,7.2,-22.6],[x+e,7.2,22.6],1.1,14);b.string(-13,5.6,-8,12,5.4,8.4,22,1.2);b.string(-11,4.3,9,8.7,4.2,9.6,18,1);
 b.mato(170,-28,28,-22,22,.16,.38,0xb0c878);b.sujar(46,-28,28,-22,22,['folhas','papel','mancha','folhas'],1);b.ades('bueiro',6.9,.03,-3.4,.9);b.ades('oleo',9.6,.03,-.6,2);b.ades('rachado',-17,.03,-.8,2.6);b.ades('pneu',2.6,.03,18,3,0);
 return{b,bounds:{x0:-28,x1:28,z0:-22,z1:22,maxY:4.2},spawns:[[-26.5,0,-18],[-25.8,0,-11],[-22,0,-21.3],[-27,0,1.4],[-27,0,9],[-26.8,0,20],[-15,0,21],[-6.8,0,15.6],[27.2,0,-17],[27.4,0,-10],[27,0,.8],[27.3,0,11],[24.9,0,16],[18,0,21.4],[14,0,21.4],[3.6,0,21.4],[-6,0,-20.8],[7,0,-14]],cam:[0,8,0,27]}}
