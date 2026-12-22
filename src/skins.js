import * as THREE from 'three';
import {G} from './state.js';
/* Acabamentos por shader em espaço do objeto. Saídas: c cor, e emissão, rm rugosidade/metal, h relevo */
const camo=(a,b,c,d,f)=>`float n1=fb(p*${f}.),n2=fb(p*${f}.+9.3),n3=fb(p*${f}.*1.7+4.1);c=vec3(${a});c=mix(c,vec3(${b}),smoothstep(.5,.53,n1));c=mix(c,vec3(${c}),smoothstep(.55,.58,n2));c=mix(c,vec3(${d}),smoothstep(.61,.64,n3));rm=vec2(.72,.12);h=n3*.3;`;
const hex=h=>{const k=new THREE.Color(h);return`vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`};
// classes de acabamento, da mais simples à mais rara
export const CLASSES={solida:{name:'Cores sólidas',cor:'#aeb6bc'},tatica:{name:'Camufladas',cor:'#8fae6a'},metal:{name:'Metálicas',cor:'#7fb4e6'},epica:{name:'Épicas',cor:'#c07bff'}};
const sol=(name,h,r=.5,m=.08)=>({name,cls:'solida',css:`linear-gradient(135deg,${h},color-mix(in srgb,${h} 70%,#000))`,c:`c=${hex(h)}*(.9+.18*fb(p*16.));rm=vec2(${r.toFixed(2)},${m.toFixed(2)});h=.25*sn(p*300.);`});
const met=(name,h1,h2,r,css)=>({name,cls:'metal',css:css||`linear-gradient(120deg,${h2},${h1} 45%,#fff 52%,${h1} 60%,${h2})`,c:`float n=fb(p*13.),b=sn(vec3(p.x*40.,p.y*40.,p.z*620.));c=mix(${hex(h2)},${hex(h1)},.55+.45*n);rm=vec2(${r.toFixed(2)}+.1*n+.05*b,1.);h=b*.12;`});
// neon: base escura com veios e filetes que pulsam
const neon=(name,h1,h2,css)=>({name,cls:'epica',anim:1,css,c:`vec2 v=vor(p*13.+vec3(0.,0.,t*.05));float k=smoothstep(.085,.0,v.y-v.x),g=smoothstep(.34,.0,v.y-v.x),w=.5+.5*sin((p.z*7.+p.y*5.)-t*2.4+fb(p*4.)*5.);c=mix(vec3(.012,.012,.018),${hex(h2)}*.28,smoothstep(.35,.75,fb(p*7.)));e=mix(${hex(h2)},${hex(h1)},w)*(k*(.9+2.2*w*w)+g*.16);rm=vec2(.22,.75);h=1.-k;`});
export const SKINS={
 preto:sol('Preto Tático','#1b1d20',.5,.25),grafite:sol('Grafite','#4b5157',.5,.3),branco:sol('Branco Gelo','#dfe3e4'),areia:sol('Areia','#b0946a',.68),oliva:sol('Oliva','#59613f',.68),marinho:sol('Azul-Marinho','#1d3358'),azul:sol('Azul Royal','#1f5fd0'),vermelho:sol('Vermelho','#b81f1f'),laranja:sol('Laranja','#e06a12'),amarelo:sol('Amarelo','#e2b412'),verde:sol('Verde','#1f8a3d'),rosa:sol('Rosa','#e0559a'),
 mata:{name:'Mata Fechada',cls:'tatica',css:'linear-gradient(120deg,#2c3a22 30%,#5a4a2c 31% 55%,#161a12 56% 70%,#6f7048 71%)',c:camo('.075,.1,.045','.15,.105,.055','.018,.022,.014','.2,.2,.11',19)},
 neve:{name:'Nevada',cls:'tatica',css:'linear-gradient(120deg,#e8ecec 40%,#a8b0b4 41% 60%,#f4f6f6 61% 80%,#5c666c 81%)',c:camo('.74,.77,.78','.4,.44,.47','.82,.84,.84','.13,.15,.17',17)},
 deserto:{name:'Deserto',cls:'tatica',css:'linear-gradient(120deg,#c2a878 35%,#8a6a42 36% 60%,#d8c49a 61% 80%,#5a452c 81%)',c:camo('.46,.34,.2','.24,.15,.075','.58,.46,.29','.1,.062,.032',18)},
 urbano:{name:'Digital Urbano',cls:'tatica',css:'repeating-linear-gradient(90deg,#8b8f92 0 7px,#4b5054 7px 15px,#1c1f22 15px 21px)',c:`vec3 q=floor(p*150.)/150.;float a=fb(q*18.),b=fb(q*24.+5.);c=mix(vec3(.3,.31,.32),vec3(.11,.12,.13),step(.5,a));c=mix(c,vec3(.022),step(.6,b));rm=vec2(.7,.1);`},
 tigre:{name:'Tigre Rubro',cls:'tatica',css:'repeating-linear-gradient(100deg,#8a1c16 0 12px,#120c0c 12px 19px,#c04a20 19px 26px)',c:`float w=sn(vec3(p.x*9.,p.y*46.+fb(p*14.)*7.,p.z*16.));c=mix(vec3(.3,.022,.014),vec3(.5,.1,.025),fb(p*12.));c=mix(c,vec3(.012,.009,.01),smoothstep(.5,.55,w));rm=vec2(.55,.1);`},
 cromo:met('Cromo','#e8ebee','#8a9198',.05),ouro:met('Ouro','#ffc94a','#a86a10',.12),rose:met('Ouro Rosé','#f0a890','#9a4a3c',.14),cobre:met('Cobre','#e07a3c','#6a2a10',.2),
 titanio:{name:'Titânio Queimado',cls:'metal',css:'linear-gradient(100deg,#c08a3a,#9a3a8a 35%,#3a5ae0 65%,#3ac0d0)',c:`float w=fb(p*4.)*1.2+p.z*2.1+p.y*1.3;vec3 a=.5+.5*cos(6.283*(w*.8+vec3(.02,.36,.66)));c=mix(vec3(.4),a,.72)*.72;float b=sn(vec3(p.x*40.,p.y*40.,p.z*620.));rm=vec2(.2+.08*b,1.);h=b*.12;`},
 damasco:{name:'Aço Damasco',cls:'metal',css:'repeating-radial-gradient(circle at 30% 40%,#c5c8cc 0 4px,#5b6067 4px 8px)',c:`float w=fb(p*11.)*9.+p.z*22.;float s=.5+.5*sin(w*9.);c=mix(vec3(.13,.135,.145),vec3(.52,.53,.55),smoothstep(.25,.75,s));rm=vec2(mix(.42,.2,s),.95);h=s*.2;`},
 rubi:met('Rubi Metálico','#e0203a','#4a0410',.16),safira:met('Safira Metálica','#2a6aff','#06164a',.16),esmeralda:met('Esmeralda Metálica','#18c878','#03301c',.16),
 neonroxo:neon('Neon Roxo','#c060ff','#5a10ff','radial-gradient(circle at 40% 40%,#d08aff,#6a18ff 45%,#120624)'),neonverde:neon('Neon Verde','#8aff3a','#0ad060','radial-gradient(circle at 40% 40%,#c0ff7a,#12d860 45%,#04200e)'),neonazul:neon('Neon Azul','#3ae0ff','#0a50ff','radial-gradient(circle at 40% 40%,#8af0ff,#1470ff 45%,#040e28)'),
 aurea:{name:'Ouro Divino',cls:'epica',anim:1,css:'linear-gradient(120deg,#6a3c04,#ffd24a 40%,#fff6c0 50%,#ffb01a 60%,#5a3000)',c:`float n=fb(p*20.);vec2 q=vec2(p.z*30.,p.y*30.+p.x*14.);float g=smoothstep(.1,.0,abs(sin(q.x+1.6*sin(q.y*1.3))*cos(q.y+1.2*sin(q.x*.7)))),w=pow(.5+.5*sin((p.z+p.y)*6.-t*1.8),14.);c=mix(vec3(1.,.62,.14),vec3(.7,.34,.05),n);e=vec3(1.,.5,.08)*(g*(.35+1.5*w)+w*.12);rm=vec2(.1+.14*n,1.);h=1.-g;`},
 magma:{name:'Magma',cls:'epica',anim:1,css:'linear-gradient(135deg,#120c0a,#ff5a10,#1a0f0c)',c:`vec2 v=vor(p*20.);float k=smoothstep(.15,.0,v.y-v.x),n=fb(p*6.+vec3(0,0,t*.16));c=vec3(.022,.016,.015)*(.6+fb(p*60.));e=mix(vec3(1.,.09,.008),vec3(1.,.5,.09),k)*(k*smoothstep(.3,.6,n)*(2.2+.8*sin(t*1.7+n*20.))+smoothstep(.62,.8,n)*.5);rm=vec2(.7,.15);h=(1.-k)*1.2;`},
 galaxia:{name:'Galáxia',cls:'epica',anim:1,css:'radial-gradient(circle at 60% 40%,#d060ff,#3a20a0 40%,#0a0818 75%)',c:`float n=fb(p*6.+vec3(t*.04,0,t*.05)),m=fb(p*9.+vec3(3.,t*.05,1.));c=vec3(.01,.008,.022);vec3 q=p*85.;float s=sh(floor(q));e=mix(vec3(.08,.1,.95),vec3(.95,.1,.7),smoothstep(.35,.65,m))*pow(smoothstep(.32,.85,n),1.6)*1.5+step(.965,s)*smoothstep(.36,.05,length(fract(q)-.5))*(.5+.5*sin(t*1.5+s*400.))*vec3(1.6,1.6,2.);rm=vec2(.12,.6);`},
 aurora:{name:'Holográfica',cls:'epica',anim:1,css:'linear-gradient(120deg,#ff5ac8,#ffd24a 25%,#3affb0 50%,#3aa0ff 75%,#c05aff)',c:`float w=fb(p*4.+vec3(t*.1,-t*.08,t*.09))*1.6+dot(normalize(vViewPosition),normalize(vNormal))*1.1+t*.05;vec3 a=.5+.5*cos(6.283*(w+vec3(0.,.33,.67)));c=a*.85+.05;e=a*a*.22;rm=vec2(.1,.95);`},
 relampago:{name:'Relâmpago',cls:'epica',anim:1,css:'linear-gradient(135deg,#10141c,#9fd0ff 48%,#fff 50%,#6fa4ff 52%,#10141c)',c:`float k=0.;for(int j=0;j<3;j++){float f=float(j),b=floor(t*(2.2+f)+f*.5);float y=p.y+p.x*.5+(sn(vec3(p.z*14.,b*7.,f))-.5)*.16+(sn(vec3(p.z*60.,b*3.,f))-.5)*.03;y=mod(y+f*.07,.22)-.11;k+=(smoothstep(.006,.0,abs(y))+.18*smoothstep(.04,.0,abs(y)))*step(.35,sh(vec3(b,f,2.)))*(1.-fract(t*(2.2+f)+f*.5));}c=vec3(.03,.04,.065)*(.7+.6*fb(p*24.));e=vec3(.3,.6,1.)*(k*3.4+.03);rm=vec2(.24,.85);`},
 toxica:{name:'Tóxica',cls:'epica',anim:1,css:'radial-gradient(circle at 35% 60%,#e8ff3a,#5ad00a 40%,#10240a 80%)',c:`float n=fb(p*7.+vec3(0,-t*.22,0)),k=smoothstep(.47,.53,n);c=mix(vec3(.018,.03,.014),vec3(.16,.42,.01),k);e=vec3(.42,1.,.03)*(smoothstep(.06,.0,abs(n-.5))*1.7+k*.32*(.6+.4*sin(t*2.+n*30.)));rm=vec2(mix(.6,.12,k),.1);h=k*1.4;`}};
export const FABRICA={name:'De fábrica',css:'linear-gradient(120deg,#23262a 55%,#6a3d1e 56%)'},ORIGINAL={name:'Original',css:'linear-gradient(120deg,#5c6350,#2a2d2a 60%,#a08a60 61%)'};
const LIB=`float sh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float sn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return sn(p)*.55+sn(p*2.1+3.7)*.28+sn(p*4.3+8.1)*.17;}
vec2 vor(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int w=-1;w<=1;w++){vec3 g=vec3(w,y,z);vec3 o=vec3(sh(i+g),sh(i+g+7.3),sh(i+g+13.1));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
varying vec3 vOP;uniform float uT;float sH=0.;`;
const cache={};
/* aux: x oclusão, y quina, z tom secundário (só nas malhas esculpidas) */
function make(key,code,scale,bump,{rim=scale<1,aux=0}={}){if(cache[key])return cache[key];const m=new THREE.MeshStandardMaterial({roughness:.4,metalness:.5});
 m.onBeforeCompile=sh=>{sh.uniforms.uT=G.timeU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;varying vec4 vAux;'+(aux?'attribute vec4 aux;':'')).replace('#include <begin_vertex>',`#include <begin_vertex>\nvOP=position*${scale.toFixed(3)};vAux=${aux?'aux':'vec4(1.,.5,0.,0.)'};`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vAux;\n'+LIB)
   .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 sE=vec3(0.);vec2 sR=vec2(.4,.5);{vec3 p=vOP;float t=uT;vec3 c=vec3(0.),e=vec3(0.);vec2 rm=vec2(.4,.5);float h=0.;${code}${aux?'float ao=vAux.x;c*=mix(.42,1.,smoothstep(0.,.85,ao));e*=mix(.5,1.,ao);':''}diffuseColor.rgb=c;sE=e;sR=rm;sH=h;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(sR.x,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(sR.y,0.,1.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 sp=-vViewPosition,dx=dFdx(sp),dy=dFdy(sp);float k=${bump.toFixed(6)}*smoothstep(.012,.002,length(dx)+length(dy));vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(sH)*r1+dFdy(sH)*r2)*k);}`)
   .replace('#include <aomap_fragment>',aux?'reflectedLight.indirectDiffuse*=mix(.4,1.,smoothstep(0.,.9,vAux.x));reflectedLight.indirectSpecular*=vAux.x*vAux.x;':'')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=sE;'+(rim?'{float rk=1.-max(dot(normal,normalize(vViewPosition)),0.);totalEmissiveRadiance+=vec3(.05,.052,.056)*rk*rk*rk;}':''))};
 m.customProgramCacheKey=()=>'mk'+key+rim+aux;return cache[key]=m}
// desgaste comum: riscos que mostram o metal e sujeira nos vãos
const WEAR=`{float cv=length(fwidth(normalize(vNormal)))/max(length(fwidth(p)),1e-5);float ed=smoothstep(210.,430.,cv)*smoothstep(.3,.62,fb(p*46.+3.))*smoothstep(.0035,.0008,length(fwidth(p)));c=mix(c,vec3(.42,.42,.43),ed*.75);rm=mix(rm,vec2(.28,.95),ed*.8);float w1=sn(vec3(p.x*30.,p.y*340.,p.z*22.)),w2=fb(p*13.+2.),w3=sn(p*170.);float s=smoothstep(.9,.97,w1)*step(.5,w2)+smoothstep(.74,.8,w2)*step(.5,w3)*.12;s=clamp(s,0.,1.);c=mix(c,vec3(.36,.36,.37),s*.7);rm=mix(rm,vec2(.32,.95),s*.8);e*=1.-s;c*=mix(.62,1.,smoothstep(.25,.6,fb(p*8.+7.)));}`;
// só a camuflada e o metal cru riscam; cor sólida ganha desgaste leve e a épica fica intacta
const wearOf=k=>k.cls==='epica'?'':k.cls==='metal'?`c*=mix(.8,1.,smoothstep(.2,.6,fb(p*8.+7.)));`:WEAR.replace('s*.7','s*.35').replace('s*.8','s*.35').replace('ed*.75','ed*.55').replace('mix(.62,1.','mix(.8,1.');
const fab=`c=vec3(.036,.038,.042)*(.8+.5*fb(p*30.));rm=vec2(.46,.72);h=.3*sn(p*300.);`+WEAR;
export const skinMat=id=>SKINS[id]?make('s'+id,SKINS[id].c+wearOf(SKINS[id]),1,.00045):make('sfabrica',fab,1,.00045);
// peças secundárias da arma (coronha, guarda-mão, carregador): mesmo acabamento, um tom abaixo
export const skinMat2=(id,orig)=>SKINS[id]?make('t'+id,SKINS[id].c+wearOf(SKINS[id])+(SKINS[id].cls==='epica'?'c*=.8;e*=.55;':'c*=.5;rm.x=min(1.,rm.x+.12);'),1,.00045):orig;
const v=c=>{const k=new THREE.Color(c);return`${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)}`};
export const leatherMat=c=>make('l'+c,`float n=fb(p*60.),d=fb(p*9.);c=vec3(${v(c)})*(.65+.6*n)*(.7+.5*d);rm=vec2(.62+.25*n,.02);h=n*2.2;`,1,.0008);
/* ---------- materiais do corpo: cada material sabe se vestir com qualquer acabamento ---------- */
const TEC=`float wv=sin(p.x*1500.+p.z*900.)*sin(p.y*1500.)*smoothstep(.0016,.0005,length(fwidth(p))),fo=fb(p*vec3(14.,20.,14.));`,DIRT=`{float d=smoothstep(.55,.0,p.y)*smoothstep(.4,.75,fb(p*9.));c=mix(c,vec3(.105,.085,.062),d*.5);rm.y*=1.-d;e*=1.-d*.7;}`;
const camoC=(q,f)=>`{float a=fb(p*vec3(${f}.)),b=fb(p*vec3(${f}.)+9.3),d=fb(p*vec3(${f}.)*1.7+4.1);c=vec3(${v(q[0])});c=mix(c,vec3(${v(q[1])}),smoothstep(.49,.52,a));c=mix(c,vec3(${v(q[2])}),smoothstep(.55,.58,b));c=mix(c,vec3(${v(q[3])}),smoothstep(.62,.65,d));}`;
const SLOT={ // o: cor original (glsl), t: textura do material, k: quanto do acabamento entra
 cloth:{t:`c*=(.95+.3*fo)*(.95+.08*wv);rm=vec2(.93,0.);h=wv*.22+fo*3.;`,f:`c*=(.86+.2*fo)*(.95+.07*wv);h=wv*.2+fo*2.;`,dirt:1},
 gear:{t:`float ml=smoothstep(.0,.0022,abs(fract(p.y*39.)-.5)/39.-.0085);c*=(1.+.35*fo)*(.92+.12*wv)*mix(.7,1.,ml);rm=vec2(.86,0.);h=wv*.3+ml*1.3+fo*2.;`,f:`float ml=smoothstep(.0,.0022,abs(fract(p.y*39.)-.5)/39.-.0085);c*=.42*mix(.72,1.,ml)*(.92+.1*wv);e*=.35;h=wv*.3+ml*1.3;`,dirt:1},
 armor:{t:`c*=.85+.3*fb(p*22.);rm=vec2(.5,.12);h=.25*sn(p*420.);`,f:`h=h*.4+.2*sn(p*420.);`,edge:1},
 boot:{t:`float n=fb(p*70.);c*=.65+.6*n;rm=vec2(.58+.25*n,.02);h=n*2.;`,f:`float n=fb(p*70.);c*=.3*(.8+.4*n);e*=.3;h=n*2.;`,dirt:1},
 glove:{t:`float n=fb(p*80.);c*=.68+.55*n;rm=vec2(.74,0.);h=n*2.+wv*.2;`,f:`float n=fb(p*80.);c*=.5*(.8+.4*n);e*=.4;h=n*2.;`},
 metal:{t:`float n=fb(p*24.);c*=.7+.5*n;rm=vec2(.36+.2*n,.85);h=.2*sn(p*300.);`,f:`c*=.6;rm=vec2(min(rm.x,.35),max(rm.y,.8));e*=.6;`,edge:1},
 fur:{t:`float n=sn(p*vec3(420.,420.,420.));c*=.55+.75*n;rm=vec2(1.,0.);h=n*5.;`,f:`float n=sn(p*420.);c*=.6+.7*n;rm=vec2(1.,0.);h=n*5.;e*=.5;`},
 folha:{t:`float n=fb(p*60.);c*=.5+1.*n;rm=vec2(.8,0.);h=n*2.;`,f:`float n=fb(p*60.);c*=.6+.7*n;`}};
SLOT.cloth2=SLOT.cloth;
export function bodyMat(op,O,slot,id){const T=SLOT[slot],F=SKINS[id],q=O.cor[slot]||O.cor.gear;
 const edge=T.edge?`{float ed=smoothstep(.62,.9,vAux.y)*smoothstep(.45,.62,fb(p*85.+3.));${F&&F.cls==='epica'?'':`c=mix(c,vec3(.4,.4,.41),ed*.6);rm=mix(rm,vec2(.35,.9),ed*.7);`}}`:'';
 if(F){// o acabamento veste o corpo inteiro; tecido fica mais fosco que placa
  const soft=['cloth','cloth2','gear','boot','glove'].includes(slot),mt=soft?(F.cls==='metal'?'rm=vec2(max(rm.x,.36),rm.y*.82);':F.cls==='epica'?'rm=vec2(max(rm.x,.4),rm.y*.5);':'rm=vec2(.92,0.);'):'';
  return make(`b${slot}${id}`,`{vec3 p0=p;p*=.5;${F.c}p=p0;}`.replace(/float h=0\.;/,'')+`${TEC}c*=mix(1.,${slot==='cloth2'?'.5':'.42'},vAux.z);${T.f}${mt}${edge}${T.dirt&&F.cls!=='epica'?DIRT:''}`,1,.0009,{rim:1,aux:1})}
 const base=q.camo?camoC(q.camo,q.f||8)+(q.b?`c=mix(c,vec3(${v(q.b)}),vAux.z);`:''):`c=mix(vec3(${v(q.a)}),vec3(${v(q.b??q.a)}),vAux.z);`;
 return make(`o${op}${slot}`,base+TEC+T.t+(q.x||'')+edge+(T.dirt?DIRT:''),1,.0009,{rim:1,aux:1})}
export const fleshMat=(op,tone,paint)=>make('pele'+op,`float n=fb(p*90.),m=fb(p*16.);c=vec3(${v(tone)})*(.86+.24*n);c=mix(c,vec3(.42,.12,.08),.22*smoothstep(.5,.8,m));if(p.y>1.5){float ax=abs(p.x);c=mix(c,vec3(.34,.1,.08),smoothstep(.012,.004,abs(p.y-1.617))*step(ax,.024)*step(p.z,-.08)*.75);c=mix(c,vec3(.03,.02,.016),smoothstep(.0055,.002,abs(p.y-1.6985-.1*ax+ax*ax*3.))*smoothstep(.05,.044,ax)*step(.012,ax)*step(p.z,-.05)*(.6+.4*n));c=mix(c,vec3(.05,.035,.03),smoothstep(.45,.75,n)*smoothstep(1.635,1.60,p.y)*step(1.56,p.y)*step(p.z,.0)*.5);}${paint?camoC(paint,17)+`c=mix(vec3(${v(tone)})*(.8+.3*n),c*(.8+.4*n),smoothstep(.38,.5,fb(p*11.+2.))*.92);`:''}rm=vec2(.52+.2*n,0.);h=n*.9;`,1,.0006,{rim:1,aux:1});
export const eyeMat=make('olho',`vec2 q=vec2(abs(p.x)-.0305,p.y-1.6745);float r=length(q);c=mix(vec3(.62,.58,.55),vec3(.09,.05,.025),smoothstep(.0062,.0055,r));c=mix(c,vec3(.004),smoothstep(.0028,.0022,r));c*=.8;rm=vec2(.06,0.);`,1,0,{aux:1});
export const visorMat=(c1,c2)=>make('visor'+c1+c2,`float k=smoothstep(1.66,1.71,p.y);c=mix(vec3(${v(c1)}),vec3(${v(c2)}),k);rm=vec2(.07,.95);`,1,0,{aux:1});
export const PM={
 metal:make('metal',`float n=fb(p*24.),br=sn(vec3(p.x*60.,p.y*60.,p.z*700.));c=vec3(.085,.088,.094)*(.7+.5*n)*(.9+.2*br);rm=vec2(.36+.25*n,.9);h=br*.12;`+WEAR,1,.0004),
 dark:make('dark',`float n=fb(p*20.);c=vec3(.021,.022,.024)*(.7+.7*n);rm=vec2(.66+.15*n,.12);h=sn(p*520.)*.8;`+WEAR.replace('s*.7','s*.22').replace('s*.8','s*.2'),1,.0005),
 rubber:make('rubber',`float n=fb(p*30.);c=vec3(.017,.017,.018)*(.7+.6*n);c=mix(c,vec3(.07,.06,.05),smoothstep(.55,.8,fb(p*7.))*.6);rm=vec2(.5+.25*n,0.);h=n*.6;`,1,.0008),
 glove:leatherMat(0x2b2723),
 glass:new THREE.MeshStandardMaterial({color:0x6a8a90,roughness:.04,metalness:.4,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})};
const leds={};export const ledMat=c=>leds[c]||(leds[c]=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.6)}));
