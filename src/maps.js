import * as THREE from 'three';
import {Builder} from './world.js';
const NEON=[0xff2e7e,0x23e5ff,0xffb52e,0x7dff4a,0xb44bff,0xff5a2e];
/* fachada colonial sem interior, com janelas acesas */
function facade(b,x0,x1,z0,z1,h,tint,face,seed){
 b.bb(x0,x1,0,h,z0,z1,'plaster',tint);b.bb(x0-.25,x1+.25,h,h+.35,z0-.25,z1+.25,'tile',0xb5603f);b.bb(x0+.4,x1-.4,h+.35,h+.8,z0+.4,z1-.4,'tile',0x9c4f35);
 const ax=face[1]==='z',out=face[0]==='+'?1:-1,at=ax?(out>0?z1:z0):(out>0?x1:x0),a0=ax?x0:z0,a1=ax?x1:z1,n=Math.max(1,Math.floor((a1-a0)/2.6)),s=(a1-a0)/n;
 const put=(a,y,w,hh,d,m,t)=>ax?b.box(a,y,at+out*d/2,w,hh,d,m,t,{solid:false}):b.box(at+out*d/2,y,a,d,hh,w,m,t,{solid:false});
 put((a0+a1)/2,0,a1-a0,.7,.06,'plaster',0x3d4a66);put((a0+a1)/2,3.5,a1-a0,.18,.14,'plaster',0xf2e6cf);
 for(let i=0;i<n;i++){const a=a0+s*(i+.5),r=(Math.sin(seed*91.7+i*37.3)*43758)%1,q=Math.abs(r);
  if(i%3===1){put(a,0,1.3,2.5,.08,'wood',[0x3f7fae,0x3e9a6b,0xb8443b][i%3]);put(a,2.5,1.5,.14,.12,'plaster',0xf2e6cf)}else{put(a,1.1,1.25,1.4,.08,'plaster',0xf2e6cf);put(a,1.2,1.05,1.2,.1,q>.45?'led':'glass',q>.75?0x7a5b2c:0x6b3f18);put(a,1.2,.06,1.2,.13,'wood',0x5d3b22)}
  if(h>6){put(a,4.3,1.25,1.6,.08,'plaster',0xf2e6cf);put(a,4.4,1.05,1.4,.1,q<.5?'led':'glass',q<.2?0x2c5a7a:0x7a4a1c);put(a,4.1,1.5,.1,.5,'concrete',0xcfc6b8);put(a,4.2,1.5,.7,.52,'glass',0x333333)}}}
function stall(b,x,z,y,c1,c2,ry){const w=ry?2:3.2,d=ry?3.2:2;b.box(x,y,z,w,.95,d,'wood',0xb98a55);b.box(x,y+.95,z,w+.1,.06,d+.1,'wood',0x7d5733,{solid:false});for(const a of[-1,1])for(const c of[-1,1])b.box(x+a*(w/2-.05),y,z+c*(d/2-.05),.08,2.5,.08,'wood',0x5d3b22,{solid:false});
 const n=6;for(let i=0;i<n;i++)ry?b.box(x,y+2.5,z-d/2-.2+(d+.4)*(i+.5)/n,w+.7,.09,(d+.4)/n,'plaster',i&1?c1:c2,{solid:false}):b.box(x-w/2-.2+(w+.4)*(i+.5)/n,y+2.5,z,(w+.4)/n,.09,d+.7,'plaster',i&1?c1:c2,{solid:false});
 for(let i=0;i<7;i++)b.geo(new THREE.SphereGeometry(.13,7,5),x+(i%4-1.5)*w*.2,y+1.12,z+(i>3?.35:-.3),'plaster',[0xff8b1f,0xd62f3a,0x7ac043,0xffd23f][i%4]);b.box(x,y+2.38,z,.7,.06,.12,'led',0xffc878,{solid:false})}
function palm(b,x,z,y,h=6){for(let i=0;i<7;i++)b.geo(new THREE.CylinderGeometry(.13,.17,h/7+.05,8),x+Math.sin(i*.35)*.25,y+h*(i+.5)/7,z,'wood',0x8d7455);b.box(x,y,z,.36,h*.6,.36,'wood',0,{vis:false});for(let i=0;i<9;i++){const a=i/9*6.283;b.geo(new THREE.ConeGeometry(.34,2.7,4,1),x+.22+Math.cos(a)*1.15,y+h-.25,z+Math.sin(a)*1.15,'leaf',0x6fc26a,0,-a,-1.95,new THREE.Vector3(1,1,.35))}}
function speaker(b,x,y,z,s,face){b.box(x,y,z,s,s,.8,'metal',0x1b1e26);b.geo(new THREE.CylinderGeometry(s*.36,s*.36,.06,20),x,y+s/2,z+face*.42,'metal',0x565c6b,Math.PI/2);b.geo(new THREE.TorusGeometry(s*.38,.035,6,24),x,y+s/2,z+face*.45,'ledRainbow',0xffffff)}

function candeia(){const b=new Builder();
 b.bb(-39,39,-1,0,-31,31,'cobble',0x8d93a8);
 // perímetro: casario colorido
 const cs=[0xe8a04c,0x4fa3a5,0xd9626b,0xe9d27a,0x7d8fd1,0x8cc084,0xd48bb8];let k=0;
 for(let x=-39;x<39;x+=9.75){facade(b,x,x+9.6,29,33,k%2?7.6:5.2,cs[k%7],'-z',k);k++}for(let x=-39;x<2;x+=10.3){facade(b,x,x+10.1,-34,-30,k%2?7.8:5.6,cs[k%7],'+z',k);k++}
 for(let z=-30;z<29;z+=9.85){facade(b,-42,-38,z,z+9.6,k%2?7.2:5.4,cs[k%7],'+x',k);k++}for(let z=-4;z<29;z+=11){facade(b,38,42,z,z+10.9,k%2?7.4:5.6,cs[k%7],'-x',k);k++}
 b.bb(2,42,0,8,-34,-30,'brick',0x9a6a58);b.bb(38,42,0,8,-34,-4,'brick',0x9a6a58);
 // terraço alto com galeria em L por baixo
 const T=3.3;b.bb(20,38,0,T,-30,-4,'brick',0xa57460);b.bb(4,14,0,T,-13,-4,'brick',0xa57460);b.bb(4,20,0,T,-30,-18,'brick',0xa57460);b.bb(14,20,2.9,T,-18,-4,'concrete',0x9a958c);b.bb(4,14,2.9,T,-18,-13,'concrete',0x9a958c);
 b.bb(4,38,T-.01,T+.02,-30,-4,'floor',0xb9a58c,{solid:false});
 b.stairs(27,32,-4,4,0,T,'-z','concrete',0xc2b9a8);b.stairs(-4,4,-27,-23,0,T,'+x','concrete',0xc2b9a8);
 for(const[a,c]of[[4,13],[15,27],[32,38]])b.bb(a,c,T,T+.95,-4.3,-4,'plaster',0xe9dcc4);for(const[a,c]of[[-23,-13],[-11.5,-4]])b.bb(4,4.3,T,T+.95,a,c,'plaster',0xe9dcc4);b.bb(4,4.3,T,T+.95,-30,-27,'plaster',0xe9dcc4);
 b.crate(14,-3,0,1.1);b.crate(12.9,-3.1,0,1.05);
 for(let i=0;i<4;i++)b.box(17,2.78,-6-i*3.4,2.2,.08,.1,'ledPulse',NEON[i],{solid:false});b.box(9,2.78,-15.5,8,.08,.08,'ledChase',0x23e5ff,{solid:false});b.light(17,2.4,-10,0xff2e7e,26,12).light(9,2.4,-15.5,0x23e5ff,26,12);b.crate(19.3,-17.2,0,1.2);b.box(15,0,-12,.9,1.05,1.8,'wood',0x8a5f3a);
 b.sign('GALERIA',17,3.75,-3.95,0,4.4,.85,'#23e5ff');b.box(17,2.92,-3.96,6,.08,.08,'ledChase',0x23e5ff,{solid:false});
 // torre do relógio
 b.bb(27,33,T,16,-29,-23,'plaster',0xe5d6b8);for(const y of[7,11,16])b.bb(26.7,33.3,y,y+.35,-29.3,-22.7,'plaster',0xb5533f);b.geo(new THREE.ConeGeometry(4.6,4,4),30,18.3,-26,'tile',0xb5603f,0,Math.PI/4);b.geo(new THREE.CylinderGeometry(1.7,1.7,.12,28),30,13.6,-22.95,'led',0x8a7a50,Math.PI/2);b.geo(new THREE.TorusGeometry(1.75,.09,8,36),30,13.6,-22.9,'ledRainbow');b.box(30,13.5,-22.85,.1,1.3,.05,'metal',0x111111,{solid:false});b.box(30.4,13.55,-22.85,.9,.1,.05,'metal',0x111111,{solid:false});b.light(30,9,-20,0xffd9a0,50,16);
 // padaria no terraço
 b.room(28,37,-17,-8,T,3.1,'plaster',0xe9d27a,{w:[[-12.5,2,0,2.4]],s:[[35.5,1.8,0,2.4],[31,2.6,1,2.3]],n:[[32,2.2,1,2.3]],floor:'floor',roofMat:'tile',roofTint:0xb5603f});b.bb(31,31.8,T,T+1.05,-15.5,-11,'wood',0xa06a3c);b.bb(35.6,36.6,T,T+2,-16.4,-13,'wood',0x7d5233);b.light(32.5,T+2.6,-12.5,0xffc37a,34,11);b.sign('PÃO & BRASA',28-.12,T+3.9,-12.5,-Math.PI/2,5,.95,'#ffb52e',{flick:1});
 stall(b,11,-9,T,0xd9343f,0xf4ead2);stall(b,20,-21.5,T,0x2f8fb8,0xf4ead2);stall(b,22.5,-10,T,0x3e9a5b,0xf4ead2,1);stall(b,9,-20.5,T,0xe8a53a,0xf4ead2);b.crate(25,-25,T,1.2);b.crate(16,-27.5,T,1.1);
 b.lamp(25.5,-19,T);b.lamp(6,-7,T);b.lamp(13.5,-25.5,T);
 // coreto
 b.cyl(-10,0,5,4.4,.3,'concrete',0xd8cdb8,{seg:8,solid:false});b.cyl(-10,.3,5,4,.3,'concrete',0xd8cdb8,{seg:8,solid:false});b.cyl(-10,.6,5,3.6,.3,'floor',0xd8a36a,{seg:8,solid:false});for(const[r,h]of[[3.75,.3],[3.4,.6],[3.05,.9]])b.box(-10,0,5,r*2,h,r*2,'concrete',0,{vis:false});
 for(let i=0;i<8;i++){const a=(i+.5)/8*6.283,x=-10+Math.cos(a)*3.2,z=5+Math.sin(a)*3.2;b.cyl(x,.9,z,.11,2.9,'metal',0xf0ead8,{seg:8});b.box(x,3.6,z,.2,.2,.2,'led',NEON[i%6],{solid:false})}b.geo(new THREE.ConeGeometry(4.7,1.7,8),-10,4.65,5,'tile',0x4fa3a5,0,Math.PI/8);b.geo(new THREE.TorusGeometry(4.3,.07,6,8),-10,3.85,5,'ledChase',0xff2e7e,Math.PI/2,0,Math.PI/8);b.cyl(-10,.9,5,.5,1,'wood',0x8a5f3a,{seg:10});b.light(-10,3.3,5,0xff9ad0,44,14);
 // boteco com laje
 b.room(-36,-24,-14,-1,0,3.3,'plaster',0x4fa3a5,{e:[[-9.5,2,0,2.5],[-4.5,3,1.05,2.4]],s:[[-32,2,0,2.5],[-27.5,2.6,1.05,2.4]],n:[[-34,1.8,0,2.5]],floor:'floor',floorTint:0xd6c9b0});b.bb(-34.2,-33.4,0,1.1,-10,-4,'wood',0x9a5f35);b.box(-35.5,1.4,-7,.3,1.4,5,'wood',0x5d3b22,{solid:false});for(let i=0;i<9;i++)b.cyl(-35.35,1.6+(i%2)*.65,-9+i*.5,.07,.36,'led',NEON[i%6],{seg:6,solid:false});for(const[x,z]of[[-30,-9.5],[-27.5,-4],[-30.5,-3.5]]){b.cyl(x,0,z,.55,.8,'plaster',0xe9d9b0,{seg:14})}b.light(-30,2.8,-7,0xffa95e,38,12);
 b.sign('BOTECO DO CURIÓ',-23.82,4.35,-7.5,Math.PI/2,6.6,1.15,'#ff2e7e',{flick:1});b.box(-23.95,3.2,-7.5,.1,.08,12.6,'ledRainbow',0xffffff,{solid:false});
 b.stairs(-33,-23.5,-16.4,-14.3,0,3.6,'-x','concrete',0xc2b9a8);b.bb(-36,-33,3.3,3.6,-16.4,-14,'concrete',0xc2b9a8);for(const[x0,x1,z0,z1]of[[-24.3,-24,-14,-1],[-36,-24.3,-1.3,-1],[-36,-35.7,-14,-1.3]])b.bb(x0,x1,3.6,4.45,z0,z1,'plaster',0xe9dcc4);b.cyl(-27,3.6,-11.5,1,1.6,'plaster',0x3f7fae);b.crate(-31,-4,3.6,1.1);
 // fliperama
 b.room(11,27,13,26,0,3.6,'plaster',0x4b3b78,{n:[[15,2.2,0,2.6],[21.5,3.6,1,2.7]],w:[[21,2.2,0,2.6]],e:[[17.5,2.2,0,2.6],[23,2.4,1,2.6]],floor:'floor',floorTint:0x8a7bd6});
 for(let i=0;i<4;i++){const x=14.5+i*2.9;b.box(x,0,20,1,1.95,1,'metal',[0xd9343f,0x2f6fd8,0x36b06a,0xe8a53a][i]);b.box(x,1.1,19.47,.8,.6,.06,'ledFlick',NEON[i],{solid:false});b.box(x,1.1,20.53,.8,.6,.06,'ledPulse',NEON[i+1],{solid:false});b.box(x,1.75,19.47,.9,.16,.06,'ledRainbow',0xffffff,{solid:false})}for(let i=0;i<4;i++)b.box(12+i*1.3,0,25.2,.95,1.9,.9,'metal',0x343a55).box(12+i*1.3,1.05,24.72,.75,.55,.05,'ledPulse',NEON[i+2],{solid:false});b.box(23.5,0,23.8,3,1,1.6,'wood',0x7a4a8a);
 b.box(19,3.4,19.5,13,.07,.07,'ledChase',0xb44bff,{solid:false});b.light(15,3,16.5,0xb44bff,34,12).light(23,3,22,0x23e5ff,34,12);b.sign('FLIPERAMA',18.5,4.6,12.8,Math.PI,7.4,1.45,'#b44bff');b.box(19,3.66,12.9,16,.08,.1,'ledRainbow',0xffffff,{solid:false});
 // oficina
 b.room(-35,-20,16,27,0,3.8,'brick',0x9f6f5c,{n:[[-30,4.2,0,3],[-23,1.8,0,2.5]],e:[[22,2.4,0,2.6]],w:[],floor:'concrete',floorTint:0x777f8c});b.box(-30,.5,22.5,2,1,4.2,'metal',0xd9a441);b.box(-30,1.5,23,1.8,.7,2.2,'glass',0x99ccee,{solid:false});for(const a of[-1,1])for(const c of[-1.3,1.3])b.geo(new THREE.CylinderGeometry(.42,.42,.3,14),-30+a,.42,22.5+c,'plaster',0x1b1b20,0,0,Math.PI/2);b.box(-30,0,22.5,1.8,1.9,4,'metal',0,{vis:false});b.box(-24,0,25.8,5,1.05,.9,'wood',0x8a5f3a);b.box(-21,0,18,1.2,1.8,1.2,'metal',0xb8443b);b.light(-27,3.2,20,0xcfe6ff,38,13);b.sign('OFICINA FAÍSCA',-26.5,4.7,15.8,Math.PI,6.6,1.15,'#ffb52e');b.box(-30,3.05,15.95,4.2,.09,.1,'ledChase',0xffb52e,{solid:false});
 // trio elétrico: o palco sobre rodas da festa
 b.box(-3,.6,20.5,11,1.6,3.2,'metal',0x7a2f8f);b.box(-3,0,20.5,10.6,.6,2.8,'metal',0x15171d);b.box(-3,2.2,20.5,11.3,.12,3.5,'metal',0xd8c14a);b.box(4,.4,20.5,2.6,2.5,3,'metal',0xd9343f);b.box(5.32,1.6,20.5,.06,.9,2.5,'glass',0x88ccee,{solid:false});for(const x of[-7,-5.4,0,3.8])for(const z of[19,22])b.geo(new THREE.CylinderGeometry(.55,.55,.35,16),x,.55,z,'plaster',0x15151a,Math.PI/2);
 for(let i=0;i<5;i++){speaker(b,-7.3+i*1.9,.75,19.1,1.35,-1);speaker(b,-7.3+i*1.9,.75,21.9,1.35,1)}for(const z of[18.8,22.2]){b.box(-3,2.35,z,11.3,.1,.08,'ledRainbow',0xffffff,{solid:false});b.box(-3,3.1,z,11,.06,.06,'metal',0xd8d8e0,{solid:false})}b.stairs(-13.5,-8.6,19.6,21.4,0,2.32,'+x','metal',0x9aa0b0);b.box(-1,2.32,20.5,1.4,1.1,1.4,'metal',0x2a2d3a);b.sign('ZABUMBA 3000',-3,3.6,20.5,Math.PI,6,1.1,'#23e5ff');b.light(-3,3.6,18,0xff2e7e,50,15).light(-3,3.6,24,0x23e5ff,40,13);
 // coberturas da praça e rua
 b.box(8,.45,5,2.2,1.5,4.6,'metal',0x3e9a6b);b.box(8,0,5,2,.45,4.2,'metal',0x15171d);b.box(8,1.95,3.6,2,.7,1.6,'metal',0xf0ead8);for(const a of[-1,1])for(const c of[-1.5,1.5])b.geo(new THREE.CylinderGeometry(.42,.42,.28,14),8+a,.42,5+c,'plaster',0x15151a,0,0,Math.PI/2);
 b.crate(-1,-6);b.crate(-2.2,-6.1);b.crate(-1.5,-6,1.1,.95);b.crate(19,8);b.crate(20.2,8.2);stall(b,-17,-9,0,0xd9343f,0xf4ead2,1);stall(b,-9,-14,0,0xe8a53a,0xf4ead2);stall(b,-20,9,0,0x2f8fb8,0xf4ead2,1);stall(b,31,13,0,0x3e9a5b,0xf4ead2,1);b.box(-14,0,-23,4.5,1,.8,'concrete',0xc2b9a8);b.box(-27,0,-23,.8,1,4.5,'concrete',0xc2b9a8);b.box(33,0,22,1.4,1.2,3.4,'wood',0x8a5f3a);b.box(-26,0,9.5,3,1.1,.7,'concrete',0xc2b9a8);b.box(2,0,12.5,3.2,1,.7,'concrete',0xc2b9a8);
 palm(b,-19,2,0);palm(b,-3.5,-1.5,0,5.4);palm(b,34,5,0,6.4);palm(b,-34,6,0,5.8);palm(b,-6,-26,0,6);palm(b,24.5,-6.5,T,4.6);
 b.lamp(-17,-20);b.lamp(-3,-12);b.lamp(-22,12);b.lamp(1,1);b.lamp(23,2);b.lamp(34,10);b.lamp(6,26);b.lamp(-16,26);b.lamp(-36,-26,0,0xff7ec0);
 b.string(-24,5,-2,-10,5.6,5,18).string(-10,5.6,5,4,5,-4,18).string(-10,5.6,5,-20,4.6,16,16).string(-10,5.6,5,11,4.8,14,24,1.4).string(-3,5,-12,-24,4.8,-13,20).string(4,7.5,-14,28,6.8,-9,24).string(4,7.5,-14,-4,6.6,-30,14).string(25,7,-20,4,7.6,-27,20).string(11,4.4,24,-20,4.6,25,30,1.7).string(27,4.4,14,38,5.4,12,12).string(27,5,2,38,5.2,1,12);
 return{b,bounds:{x0:-38,x1:38,z0:-30,z1:29,maxY:6},spawns:[[-35,0,-27],[-12,0,-27],[-33,0,3],[-33,0,13],[-24,0,24],[-17,0,28],[3,0,27],[34,0,26],[33,0,0],[21,0,11],[16,3.4,-24],[36,3.4,-20],[6,3.4,-6],[-20,0,-6],[9,0,-15.5]],cam:[-6,8,2,30]}}

function albatroz(){const b=new Builder(),D=4,H=0xa33a32;
 // casco e porão
 b.bb(-46,34,-3.5,-.4,-11.5,11.5,'metal',0x7a2a26);b.bb(-46,34,-.4,0,-11.5,11.5,'deck',0x59606c);
 for(const s of[-1,1]){b.bb(-46,34,0,D+.02,s>0?7:-11.5,s>0?11.5:-7,'metal',H);b.bb(-46,34,D+.02,D+1.05,s>0?11.2:-11.5,s>0?11.5:-11.2,'metal',0xd8dbe0);b.bb(-46,34,.6,.8,s>0?11.45:-11.56,s>0?11.56:-11.45,'ledPulse',0x1f7fd8,{solid:false})}
 b.bb(-47,-46,-3.5,D+1.05,-11.5,11.5,'metal',H);
 for(let i=0;i<7;i++){const w=11.5-i*1.5;b.bb(34+i*1.7,35.7+i*1.7,-3.5,D+(i>1?1.4:.02),-w,w,'metal',H);if(i>1){b.bb(34+i*1.7,35.7+i*1.7,D+1.4,D+2.4,w-.3,w,'metal',0xd8dbe0);b.bb(34+i*1.7,35.7+i*1.7,D+1.4,D+2.4,-w,-w+.3,'metal',0xd8dbe0)}else for(const s of[-1,1])b.bb(34+i*1.7,35.7+i*1.7,D,D+1.05,s*w-.15,s*w+.15,'metal',0xd8dbe0)}b.bb(45.7,46.2,D+1.4,D+2.6,-2.4,2.4,'metal',0xd8dbe0);
 for(const z of[-5,5])b.stairs(35.4,37.4,z-1.4,z+1.4,D,D+1.4,'+x','metal',0xd8c14a);
 // conveses (deixando o porão e as escotilhas abertos)
 const dk=(x0,x1,z0,z1)=>b.bb(x0,x1,D-.4,D,z0,z1,'deck',0x6f8a80);dk(-46,-35,-7,7);dk(-35,-28,-7,1);dk(-35,-28,4,7);dk(-28,-14,-7,7);dk(14,22,-7,7);dk(22,29,-4,7);dk(22,29,-7,-6.8);dk(29,34,-7,7);dk(-2,2,-7,7);
 b.stairs(-35,-28,1,4,0,D,'-x','metal',0xd8c14a);b.stairs(22,29,-6.8,-4,0,D,'+x','metal',0xd8c14a);b.stairs(-13.8,-6.5,-6.9,-4.6,0,D,'-x','metal',0xd8c14a);b.stairs(6.5,13.8,4.6,6.9,0,D,'+x','metal',0xd8c14a);
 // grades com vãos nas escadas
 const rail=(x0,x1,z0,z1)=>{b.bb(x0,x1,D+.95,D+1.03,z0,z1,'metal',0xe8b93a,{solid:false});b.bb(x0,x1,D,D+1.03,z0,z1,'glass',0x556677)};
 rail(-14,-2,-7.1,-7);rail(-14,-2,7,7.1);rail(2,14,-7.1,-7);rail(2,14,7,7.1);rail(-14.1,-14,-4.5,7);rail(14,14.1,-7,4.5);rail(-28,-27.9,1,4);rail(21.9,22,-6.8,-4);rail(-35,-28,.9,1);rail(-35,-28,4,4.1);rail(22,29,-4,-3.9);
 // corredores do porão
 b.bb(-46,-36,0,D-.4,-7,7,'metal',0x4b525e);for(const s of[-1,1])b.wall('x',s*4.3,-28,-14,0,D-.4,.3,'metal',0x77808e,[[-21,2.2,0,2.6]]);b.wall('z',-14,-7,7,0,D-.4,.3,'metal',0x77808e,[[2,3,0,2.8],[-3,1.8,0,2.6]]);b.wall('z',14,-7,7,0,D-.4,.3,'metal',0x77808e,[[-2,3,0,2.8],[3.2,1.8,0,2.6]]);
 for(const x of[-25,-18]){b.cyl(x,0,-1.6,.9,2.3,'metal',0x3f7f78);b.geo(new THREE.TorusGeometry(.93,.05,6,24),x,1.5,-1.6,'ledPulse',0xff5a2e,Math.PI/2)}b.box(18,0,2,2.2,1.5,1.4,'metal',0xb8443b);b.crate(26,3,0,1.3);b.crate(27.5,3.2,0,1.3);b.crate(26.6,3,1.3,1.1);b.bb(33,34,0,D-.4,-7,7,'metal',0x4b525e);
 for(const x of[-31,-24,-17,17,24,31]){b.box(x,3.5,0,.12,.07,5,'led',x<0?0xff7a3a:0x3ad8ff,{solid:false});}b.light(-22,3,0,0xff7a3a,32,13).light(22,3,1,0x3ad8ff,32,13).light(-33,3,-3,0xff3a3a,22,10,1);
 // contêineres
 const ct=(x,z,y,c,L=6,rot=0)=>{const w=rot?2.45:L,d=rot?L:2.45;b.box(x,y,z,w,2.55,d,'corr',c);for(const a of[-1,1])for(const e of[-1,1])b.box(x+a*(w/2-.07),y,z+e*(d/2-.07),.17,2.58,.17,'metal',c,{solid:false})};
 ct(-7,2.5,0,0x2f8fb8,6);ct(8,-2.6,0,0xd98f2f,6);ct(8,-2.6,2.55,0x8a3fb0,6);b.crate(-1,-3.5,0,1.2);b.crate(1,4.4,0,1.2);b.crate(-10.5,5.2,0,1.2);b.box(4,0,1.5,2.4,1,1.1,'wood',0xa9814f);
 ct(-20,-9.2+.4,D,0xd9343f);ct(-20,-8.8,D+2.55,0xe8b93a);ct(-8,8.95,D,0x2f8fb8);ct(8,-8.95,D,0x3e9a5b);ct(18.5,8.8,D,0xd98f2f);ct(18.5,8.8,D+2.55,0x4fa3a5);ct(25,8.8,D,0x8a3fb0);ct(-19,3.5,D,0x4f6fd0,5);ct(18,-1.5,D,0xd9343f,5);ct(30,-8.6,D,0xe8b93a,5);b.crate(-13,-9.4,D,1.2);b.crate(-24,8.8,D,1.2);b.crate(-25.3,9,D,1.2);b.crate(12.6,9.2,D,1.1);b.crate(31.5,3,D,1.25);b.crate(31.5,4.3,D,1.1);b.box(0,D,0,1.1,1,2.4,'metal',0xe8b93a);
 // guindaste
 for(const s of[-1,1])b.box(0,D,s*10.6,1.1,10,1,'metal',0xe8b93a);b.box(0,D+10,0,1.5,1.3,24,'metal',0xe8b93a,{solid:false});b.box(0,D+9.9,0,.12,.1,22,'ledChase',0xffb52e,{solid:false});b.box(0,D+6.5,2,.08,3.5,.08,'metal',0x222222,{solid:false});b.box(0,D+5.9,2,.7,.6,.7,'metal',0xb8443b,{solid:false});b.sign('ALBATROZ',.8,D+10.65,0,Math.PI/2,7,1.2,'#ffb52e',{frame:false});
 // casario e ponte de comando
 b.room(-45,-36,-7,7,D,3.2,'metal',0xe4e8ea,{e:[[-4.5,2,0,2.5],[4.5,2,0,2.5],[0,3.4,1.1,2.4]],n:[[-41,1.8,0,2.5]],s:[[-41,1.8,0,2.5]],floor:'floor',floorTint:0x9ab6bb,roofMat:'deck',roofTint:0x6f8a80});b.box(-41,D,0,1.2,1,4.4,'wood',0x8a5f3a);b.box(-44.2,D,-4,.9,2,3,'metal',0x3f7f78);b.light(-40.5,D+2.7,0,0xffe0b0,36,12);
 const Y=D+3.5;b.room(-44,-37.5,-5,5,Y,2.9,'metal',0xe4e8ea,{e:[[0,8,1,2.4]],n:[[-39,1.8,0,2.4]],s:[[-39,1.8,0,2.4]],w:[[0,6,1.1,2.3]],floor:'floor',floorTint:0x7f98a0,roofMat:'metal'});b.box(-38.3,Y,0,.8,1,5,'metal',0x2a3140);b.box(-38.3,Y+1.01,0,.6,.03,4.6,'ledFlick',0x3bffb0,{solid:false});b.light(-41,Y+2.4,0,0x3bffb0,24,10);
 b.stairs(-36,-29.5,-11,-9.2,D,Y,'-x','metal',0xd8c14a);b.bb(-45,-36,Y-.3,Y,-11,-7,'deck',0x6f8a80);b.bb(-45,-36,Y-.3,Y,7,11,'deck',0x6f8a80);b.stairs(-36,-29.5,9.2,11,D,Y,'-x','metal',0xd8c14a);for(const s of[-1,1]){b.bb(-45,-36,Y,Y+1,s*11-.06,s*11+.06,'glass',0x556677);b.bb(-45,-36,Y+.95,Y+1.03,s*11-.06,s*11+.06,'metal',0xe8b93a,{solid:false});b.bb(-36.1,-36,Y,Y+1,s>0?6.9:-9.1,s>0?9.1:-6.9,'glass',0x556677)}
 b.cyl(-42.5,Y+3.2,0,1.1,4.5,'metal',0xb8443b,{solid:false});b.geo(new THREE.TorusGeometry(1.12,.08,6,24),-42.5,Y+6.4,0,'ledRainbow',0xffffff,Math.PI/2);b.box(-39,Y+3.2,3,.12,5,.12,'metal',0xdddddd,{solid:false});b.box(-39,Y+8.2,3,.25,.25,.25,'ledPulse',0xff2020,{solid:false});
 // proa
 b.cyl(41,D+1.4,-2.2,.55,.9,'metal',0x3f7f78);b.cyl(41,D+1.4,2.2,.55,.9,'metal',0x3f7f78);b.box(38.6,D+1.4,0,1.6,1.1,2.4,'metal',0xb8443b);b.light(39,D+4,0,0x3b9bff,36,14).box(43.5,D+1.4,0,.12,3.2,.12,'metal',0xdddddd).box(43.5,D+4.6,0,.24,.24,.24,'ledPulse',0x3bff6a,{solid:false});
 for(const[x,z]of[[-27,-10.8],[-13,10.8],[13,-10.8],[27,10.8],[-4.5,-10.8],[4.5,10.8]]){b.box(x,D,z,.14,4,.14,'metal',0x2b2f38,{solid:false});b.box(x,D+4,z*.97,.5,.14,.9,'led',0xffd9a0,{solid:false});b.light(x,D+3.7,z*.93,0xffcf90,42,15)}b.light(-7,3,-1,0x23e5ff,30,12).light(8,3,2,0xff5a2e,30,12);
 b.string(-36,Y+2.5,-5,0,D+9,-9,34,2,[0xffd9a0]).string(-36,Y+2.5,5,0,D+9,9,34,2,[0xffd9a0]).string(0,D+9,9,43,D+4.2,0,34,2,[0xffd9a0]).string(0,D+9,-9,43,D+4.2,0,34,2,[0xffd9a0]);
 return{b,bounds:{x0:-46,x1:46,z0:-11.5,z1:11.5,maxY:9},spawns:[[-42,4,-9],[-42,4,9],[-43,4,2],[-41,7.5,0],[40,5.4,0],[33,4,-3],[32,4,9.5],[-33,0,-3],[31,0,4],[-11,0,0],[11,0,2],[-26,4,-4],[25,4,2],[-9,4,-9],[12,4,-9]],cam:[0,13,0,34],killY:-2}}

function boreal(){const b=new Builder();
 b.bb(-36,36,-1,0,-34,34,'snow',0xdfeaf8);
 // paredões de gelo irregulares
 for(let i=0;i<30;i++){const s=Math.abs(Math.sin(i*12.99)*43758.5)%1,h=5+s*6,t=-36+(i%15)*5;for(const g of[-1,1])if(i<15)b.box(t+1,-.5,g*(35+s),6,h,4+s*3,'ice',0xb9d8ee);else b.box(g*(37+s),-.5,t*.95,4+s*3,h,6,'ice',0xb9d8ee)}
 // estufa central
 const F=0xe8eef2;b.bb(-13,13,0,.3,-9,9,'floor',0xa7b7b0);for(const[x,z,w,d]of[[-13,-6,.3,6],[-13,6,.3,6],[13,-6,.3,6],[13,6,.3,6]])b.box(x,0,z,w,1.05,d,'concrete',F);for(const s of[-1,1])for(const[x,w]of[[-8.5,9],[8.5,9],[0,4]])b.box(x,0,s*9,w,1.05,.3,'concrete',F);
 for(let x=-13;x<=13;x+=4.33)for(const s of[-1,1]){b.box(x,.3,s*9,.2,5,.2,'metal',F);b.geo(new THREE.BoxGeometry(.16,.16,10.1),x,7,s*4.5,'metal',F,s*.36);b.box(x,5.2,s*8.86,.06,.06,.06,'led',0xffffff,{solid:false})}for(const s of[-1,1]){b.box(0,5.3,s*9,26.2,.2,.2,'metal',F,{solid:false});b.geo(new THREE.BoxGeometry(26,.03,9.6),0,7,s*4.5,'glass',0xbfeaff,s*.36);for(const z of[-6,6])b.box(s*13,.3,z*1.45,.2,5,.2,'metal',F)}b.box(0,8.75,0,26.4,.2,.2,'metal',F,{solid:false});
 // canteiros sob luz de cultivo
 const plant=(x,z,y,k)=>{for(let i=0;i<5;i++){const a=i*1.26+k;b.geo(new THREE.ConeGeometry(.17,1.1,4),x+Math.cos(a)*.28,y+.4,z+Math.sin(a)*.28,'leaf',[0x5fd07a,0x9be04f,0x38c7a0][k%3],Math.sin(a)*.7,0,-Math.cos(a)*.7)}b.geo(new THREE.SphereGeometry(.12,7,5),x,y+.95,z,'ledPulse',NEON[k%6])};
 for(const[x,z]of[[-8.5,-5.5],[-8.5,0],[-8.5,5.5],[8.5,-5.5],[8.5,0],[8.5,5.5]]){b.box(x,.3,z,5,.8,1.4,'wood',0x9c7a55);for(let i=0;i<4;i++)plant(x-1.8+i*1.2,z,1.1,i+Math.abs(x+z|0));b.box(x,3.3,z,4.6,.1,.3,'led',0xff3bd0,{solid:false});b.box(x,3.4,z,4.8,.08,.5,'metal',0x333944,{solid:false})}
 b.light(-8.5,3,-3,0xff3bd0,46,14).light(8.5,3,3,0xff3bd0,46,14).light(0,4.6,0,0x9fffd0,40,14);
 // passarela suspensa
 b.bb(-12.6,12.6,3.6,3.8,-8.6,-6.8,'deck',0x8f9aa6);b.bb(-1,1,3.6,3.8,-6.8,8.6,'deck',0x8f9aa6);b.stairs(1,7.6,7,8.6,.3,3.8,'-x','metal',0xd8c14a);b.stairs(-12.6,-10.9,-6.8,.2,.3,3.8,'-z','metal',0xd8c14a);b.bb(-12.6,12.6,4.6,4.68,-6.85,-6.78,'metal',0xe8b93a,{solid:false});
 b.cyl(0,.3,-3.8,.9,3.1,'wood',0x7c5b3d);for(let i=0;i<14;i++){const a=i*2.4;b.geo(new THREE.SphereGeometry(.9,7,6),Math.cos(a)*(1+i*.1),5.8+(i%4)*.5,-3+Math.sin(a)*(1+i*.08),'leaf',[0x57c785,0x2fa58c,0x8bdc5a][i%3])}
 // laboratório ao norte
 b.room(-26,-6,-30,-19,0,3.4,'metal',0xe9eef2,{s:[[-22,2.2,0,2.5],[-14,4,1,2.5],[-8.5,1.8,0,2.5]],e:[[-24.5,2.2,0,2.5]],w:[[-25,2,0,2.5]],floor:'floor',floorTint:0xc6d6dc});b.wall('z',-16,-29.7,-19.3,0,3.4,.25,'metal',0xb9c6cf,[[-22,2,0,2.5],[-27.5,1.8,0,2.5]]);b.box(-21,0,-24.5,3.4,1,1.3,'metal',0x9fb0ba);b.box(-11.5,0,-25,1.3,1,3.4,'metal',0x9fb0ba);for(let i=0;i<5;i++){b.cyl(-24.5+i*1.6,0,-29,.42,2.2,'glass',0x99ffee,{seg:12});b.cyl(-24.5+i*1.6,.2,-29,.2,1.7,'ledPulse',NEON[i],{seg:8,solid:false})}b.box(-16,3.3,-24.5,19,.06,.12,'led',0x9fe8ff,{solid:false});b.light(-21,3,-24.5,0x9fe8ff,36,13).light(-11,3,-24.5,0x9fe8ff,34,12);b.sign('LABORATÓRIO',-14,4.4,-18.8,0,6,1,'#23e5ff');b.box(-16,3.45,-18.9,20,.08,.1,'ledChase',0x23e5ff,{solid:false});
 b.stairs(-34.5,-26.2,-32,-30.2,0,3.7,'+x','metal',0xd8c14a);b.bb(-26.2,-22,3.4,3.7,-32,-30.1,'deck',0x8f9aa6);b.box(-16,3.7,-24,3,1.3,2,'metal',0x77808e);b.box(-9,3.7,-21,1.2,1,2.6,'metal',0x77808e);
 // hangar ao sul
 b.room(6,25,18,31,0,4.6,'corr',0xd98f4a,{n:[[12,4.5,0,3.4],[21,2,0,2.5]],w:[[25,2.4,0,2.6]],e:[[22,2.4,0,2.6]],floor:'concrete',floorTint:0x8b95a0,roofMat:'metal'});b.box(17,.7,24.5,5,1.1,2.4,'metal',0xe05a2a);b.box(16,1.8,24.5,2.4,1.1,2.2,'glass',0x99ccee,{solid:false});b.box(17,0,24.5,4.6,2.3,2.2,'metal',0,{vis:false});for(const s of[-1,1])b.box(17,0,24.5+s*1.35,5.4,.8,.6,'metal',0x1c1f26);b.crate(9,29,0,1.3);b.crate(10.4,29.2,0,1.3);b.crate(9.6,29,1.3,1.1);b.box(23.8,0,28,1,2.1,4,'metal',0x3f7f78);b.light(12,4,24,0xffb060,44,14).light(21,4,25,0xffb060,38,13);b.sign('HANGAR 3',12,5.5,17.8,Math.PI,5,1,'#ff5a2e');b.box(15.5,4.75,17.95,19,.09,.1,'ledChase',0xff5a2e,{solid:false});
 // tanques e antena a leste
 for(const[x,z]of[[25,-22],[30,-17],[25,-13]]){b.cyl(x,0,z,2.1,4.2,'metal',0xf0f2f4);b.geo(new THREE.TorusGeometry(2.13,.07,6,32),x,3.2,z,'ledPulse',0x3b9bff,Math.PI/2)}b.box(26,0,-6,4,1.4,3,'concrete',0xb7c2cc);b.cyl(26,1.4,-6,.5,3.2,'metal',F);b.geo(new THREE.SphereGeometry(3,20,10,0,6.283,0,1.05),26.6,3.7,-6,'metal',0xf5f7fa,0,0,2.35);b.box(24.4,6.4,-6,.2,.2,.2,'ledPulse',0xff2020,{solid:false});b.stairs(21.5,24,-6.8,-5.2,0,1.4,'+x','metal',0xd8c14a);b.box(6,0,-20,4,1.2,1.2,'concrete',0xb7c2cc);b.crate(14,-24,0,1.3);b.crate(15.4,-24,0,1.3);b.box(12,0,-15,1,1.2,3.4,'concrete',0xb7c2cc);b.light(28,4.8,-12,0x3b9bff,40,15);
 // túnel de gelo a oeste
 for(const[x0,x1,z0,z1,h]of[[-29,-26.5,-8,14,3.6],[-22.5,-19.5,-8,1,3.6],[-22.5,-19.5,4,14,3.6]])b.bb(x0,x1,0,h,z0,z1,'ice',0xb9e0f5);b.bb(-29,-19.5,3.1,3.8,-8,14,'ice',0xc6e8fa);b.stairs(-29,-26.5,14,22,0,3.8,'-z','ice',0xb9e0f5);b.light(-24.5,2.6,-3,0x3bffe0,30,12).light(-24.5,2.6,9,0x8a5bff,30,12);for(let i=0;i<8;i++)b.geo(new THREE.ConeGeometry(.12,.8,5),-23.5-(i%3)*.8,2.75,-6+i*2.6,'ledPulse',i&1?0x3bffe0:0x8a5bff,Math.PI);b.box(-24,3.8,3,1.2,1.1,3,'ice',0xa8d4ee);
 for(const[x,z,s]of[[-14,14,1.4],[-3,16,1.7],[3,-15,1.3],[19,2,1.6],[18,11,1.3],[-16,-12,1.5],[-33,3,1.6],[31,8,1.8],[-10,26,1.7],[-22,26,1.4],[30,-28,1.6],[0,27,1.2]])b.box(x,-.1,z,s*1.8,s,s*1.3,'ice',0xb4d6ec).box(x+s*.4,-.1,z+s*.4,s,s*.7,s,'snow',0xffffff);
 for(const[x,z]of[[-15,-15.5],[16,-2],[-16,18],[2,20],[30,16],[8,-29],[-31,-16],[-32,28],[20,-29]])b.lamp(x,z,0,0x9fd8ff,4);
 b.string(-13,5.3,9,-26,4.6,14,18,1.2,[0x3bffe0,0x8a5bff]).string(13,5.3,-9,25,4.6,-13,18,1.2,[0x3bffe0,0x8a5bff]).string(6,5,18,-3,5.3,9,14,1,[0xff5a2e,0xffb52e]).string(-6,4,-19,0,5.3,-9,14,1,[0x23e5ff,0xff3bd0]);
 return{b,bounds:{x0:-34,x1:34,z0:-32,z1:32,maxY:6},spawns:[[-31,0,-24],[-20,0,-21.5],[0,0,-28],[14,0,-28],[31,0,-23],[32,0,0],[31,0,24],[15,0,20.5],[-3,0,30],[-26,0,29],[-32,0,10],[-24,0,3],[21,0,6],[-15,0,2],[0,.4,3]],cam:[0,9,0,32]}}

export const MAPS={
 candeia:{name:'Vila Candeia',sub:'Noite de festa',desc:'Vila de ladeira iluminada por varais e neon. Praça com coreto, galeria sob o terraço e um trio elétrico no meio da rua.',make:candeia,css:'linear-gradient(135deg,#ff2e7e,#5a2a8a 55%,#14204a)',
  sky:{top:0x05081c,hor:0x27204a,glow:0x5a2348,sunDir:[-.45,.62,.35],sunColor:0xaac4ff,stars:1,clouds:.55},sun:1.15,hemi:[0x5a6cc0,0x4a2a38,.95],fog:0x1d1a38,fogD:.017,env:.55,weather:'drizzle',amb:'festa',grade:[1.04,.98,1.06]},
 albatroz:{name:'Cargueiro Albatroz',sub:'Tempestade em alto-mar',desc:'Navio cargueiro no meio do temporal. Convés de contêineres, porão profundo com corredores e ponte de comando no alto.',make:albatroz,css:'linear-gradient(135deg,#ffb52e,#1f6b80 50%,#0a1a26)',
  sky:{top:0x0a141c,hor:0x2c424c,glow:0x23343a,sunDir:[.5,.5,-.4],sunColor:0xb8d8e8,stars:0,clouds:1.3},sun:1.5,hemi:[0x7fa6b8,0x2c3436,1.15],fog:0x22343c,fogD:.016,env:.7,weather:'storm',amb:'mar',sea:0x0b2a33,grade:[.97,1.02,1.04]},
 boreal:{name:'Estufa Boreal',sub:'Aurora no Ártico',desc:'Estação botânica no gelo. Estufa de cultivo com passarela, laboratório, hangar e um túnel de cristal sob a aurora.',make:boreal,css:'linear-gradient(135deg,#3bffb0,#5a3bd8 60%,#0a1030)',
  sky:{top:0x030a1c,hor:0x14304a,glow:0x103a44,sunDir:[.4,.6,.5],sunColor:0xbfe0ff,stars:1.2,clouds:.25,aurora:.85},sun:1.3,hemi:[0x7fb8e0,0x506a86,1],fog:0x15293f,fogD:.013,env:.7,weather:'snow',amb:'gelo',grade:[.98,1.02,1.07]}};
