import * as THREE from 'three';
import {G} from './state.js';
/* Acabamentos por shader em espaço do objeto. Saídas: c cor, e emissão, rm rugosidade/metal, h relevo */
const camo=(a,b,c,d,f)=>`float n1=fb(p*${f}.),n2=fb(p*${f}.+9.3),n3=fb(p*${f}.*1.7+4.1);c=vec3(${a});c=mix(c,vec3(${b}),smoothstep(.5,.53,n1));c=mix(c,vec3(${c}),smoothstep(.55,.58,n2));c=mix(c,vec3(${d}),smoothstep(.61,.64,n3));rm=vec2(.72,.12);h=n3*.3;`;
export const SKINS={
 fosco:{name:'Anodizado Preto',css:'linear-gradient(135deg,#15171a,#3b3f45)',c:`c=vec3(.028,.03,.034)*(.8+.5*fb(p*30.));rm=vec2(.46,.75);h=.3*sn(p*300.);`},
 areia:{name:'Deserto Gasto',css:'linear-gradient(135deg,#7d6a4a,#b09a70)',c:`c=vec3(.31,.235,.145)*(.8+.4*fb(p*14.));rm=vec2(.75,.08);h=.3*sn(p*260.);`},
 grafite:{name:'Grafite Tático',css:'linear-gradient(135deg,#3a3d40,#5c6064)',c:`c=vec3(.09,.094,.1)*(.85+.35*fb(p*18.));rm=vec2(.58,.45);h=.35*sn(p*320.);`},
 oliva:{name:'Verde-Oliva',css:'linear-gradient(135deg,#3a4030,#5a6248)',c:`c=vec3(.085,.098,.058)*(.8+.4*fb(p*14.));rm=vec2(.7,.12);h=.35*sn(p*280.);`},
 gelo:{name:'Neve Gasta',css:'linear-gradient(120deg,#d8dcdc 40%,#a8b0b2 41% 60%,#e4e6e4 61%)',c:`float n=fb(p*15.),m=fb(p*30.+4.);c=mix(vec3(.55,.57,.57),vec3(.36,.39,.4),smoothstep(.5,.54,n));c=mix(c,vec3(.2,.2,.19),smoothstep(.62,.8,m)*.5);rm=vec2(.78,.04);h=.3*sn(p*260.);`},
 mata:{name:'Mata Fechada',css:'linear-gradient(120deg,#2c3a22 30%,#5a4a2c 31% 55%,#161a12 56% 70%,#6f7048 71%)',c:camo('.075,.1,.045','.15,.105,.055','.018,.022,.014','.2,.2,.11',19)},
 urbano:{name:'Digital Cinza',css:'repeating-linear-gradient(90deg,#8b8f92 0 7px,#4b5054 7px 15px,#1c1f22 15px 21px)',c:`vec3 q=floor(p*150.)/150.;float a=fb(q*18.),b=fb(q*24.+5.);c=mix(vec3(.3,.31,.32),vec3(.11,.12,.13),step(.5,a));c=mix(c,vec3(.022),step(.6,b));rm=vec2(.7,.1);`},
 carbono:{name:'Fibra de Carbono',css:'repeating-linear-gradient(45deg,#16181b 0 5px,#33373c 5px 10px)',c:`vec2 q=vec2(p.z,p.y+p.x)*190.;float k=mod(floor(q.x)+floor(q.y),2.);vec2 f=fract(q);float s=k>.5?sin(f.x*3.14):sin(f.y*3.14);c=mix(vec3(.012),vec3(.06,.063,.068),s*(k>.5?1.:.6));rm=vec2(.2,.35);h=s*.25;`},
 damasco:{name:'Aço Damasco',css:'repeating-radial-gradient(circle at 30% 40%,#c5c8cc 0 4px,#5b6067 4px 8px)',c:`float w=fb(p*11.)*9.+p.z*22.;float s=.5+.5*sin(w*9.);c=mix(vec3(.13,.135,.145),vec3(.52,.53,.55),smoothstep(.25,.75,s));rm=vec2(mix(.42,.2,s),.95);h=s*.2;`},
 ferrugem:{name:'Corroído',css:'linear-gradient(135deg,#6a3a1c,#a8602c 50%,#4a4642)',c:`float n=fb(p*16.),m=fb(p*50.);float k=smoothstep(.42,.58,n);c=mix(vec3(.16,.16,.155),mix(vec3(.26,.085,.025),vec3(.1,.035,.015),m),k);rm=vec2(mix(.4,.95,k),mix(.8,.05,k));h=k*m*1.3;`},
 ouro:{name:'Ouro Velho',css:'linear-gradient(135deg,#6a4a14,#e0b250 50%,#7a5a20)',c:`float n=fb(p*22.);vec2 q=vec2(p.z*46.,p.y*46.+p.x*20.);float g=smoothstep(.07,.0,abs(sin(q.x+1.6*sin(q.y*1.3))*cos(q.y+1.2*sin(q.x*.7))));c=mix(vec3(.78,.5,.17),vec3(.16,.09,.03),max(g*.85,smoothstep(.5,.75,n)*.7));rm=vec2(.24+.35*n,1.);h=1.-g;`},
 magma:{name:'Brasa Viva',anim:1,css:'linear-gradient(135deg,#120c0a,#c8400e,#1a0f0c)',c:`vec2 v=vor(p*36.);float k=smoothstep(.13,.0,v.y-v.x),n=fb(p*7.+vec3(0,0,t*.16));c=vec3(.022,.018,.017)*(.6+fb(p*60.));e=mix(vec3(.9,.09,.008),vec3(1.,.42,.07),k)*k*smoothstep(.36,.66,n)*(1.3+.5*sin(t*1.7+n*20.));rm=vec2(.85,.1);h=(1.-k)*1.2;`},
 circuito:{name:'Ultravioleta',anim:1,css:'linear-gradient(135deg,#0c0a14,#7a2bff,#0c0a14)',c:`vec3 q=p*34.;vec3 i=floor(q),f=fract(q)-.5;float r=sh(i);float l=r<.5?abs(f.y):abs(f.z);float k=smoothstep(.07,.03,l)*step(.5,r);c=vec3(.02,.019,.026)*(.8+.4*fb(p*40.));e=vec3(.32,.06,1.)*k*(.12+1.7*pow(.5+.5*sin((p.z+p.y)*24.-t*3.2+r*2.),10.));rm=vec2(.4,.6);h=1.-k;`},
 aurora:{name:'Óleo Vivo',anim:1,css:'linear-gradient(135deg,#1a1420,#4a6a7a,#7a4a6a,#1a1a14)',c:`float w=fb(p*6.+vec3(t*.12,-t*.09,t*.1))*2.2+dot(normalize(vViewPosition),vNormal)*.9;vec3 a=.5+.5*cos(6.283*w+vec3(0.,1.7,3.6));c=mix(vec3(.03),a*a*.5,.75);rm=vec2(.13,.95);`},
 tempestade:{name:'Relâmpago',anim:1,css:'linear-gradient(135deg,#10141c,#8fc4ff,#10141c)',c:`float k=0.;for(int j=0;j<2;j++){float f=float(j),b=floor(t*(3.+f)+f*.5);float y=p.y+p.x*.5+(sn(vec3(p.z*24.,b*7.,f))-.5)*.07+(sn(vec3(p.z*90.,b*3.,f))-.5)*.016;k+=smoothstep(.0035,.0,abs(y-.01+f*.02))*step(.55,sh(vec3(b,f,2.)))*(1.-fract(t*(3.+f)+f*.5));}c=vec3(.03,.036,.046)*(.7+.6*fb(p*24.));e=vec3(.35,.6,1.)*k*3.;rm=vec2(.36,.85);`},
 galaxia:{name:'Vazio',anim:1,css:'radial-gradient(circle at 60% 40%,#4a2a7a,#0a0812 60%)',c:`float n=fb(p*8.+vec3(t*.04,0,t*.05));c=mix(vec3(.008,.007,.014),vec3(.07,.02,.12),smoothstep(.45,.8,n));vec3 q=p*95.;float s=sh(floor(q));e=vec3(.2,.04,.45)*pow(n,5.)*1.3+step(.975,s)*smoothstep(.36,.05,length(fract(q)-.5))*(.5+.5*sin(t*1.5+s*400.))*vec3(.8,.8,1.1);rm=vec2(.16,.5);`},
 cipo:{name:'Contágio',anim:1,css:'linear-gradient(135deg,#14160f,#6a9a2a,#14160f)',c:`vec2 v=vor(p*15.+fb(p*20.));float k=smoothstep(.16,.02,v.y-v.x),n=fb(p*9.);c=mix(vec3(.06,.055,.04),vec3(.03,.05,.02),n)*(.6+.8*fb(p*50.));e=vec3(.2,.55,.05)*k*(.12+.75*pow(.5+.5*sin(t*1.4-n*16.),4.));rm=vec2(.55,.15);h=k*1.4;`},
 mercurio:{name:'Mercúrio',anim:1,css:'linear-gradient(135deg,#d5d8dc,#5a5e66,#eef0f2,#3a3d44)',c:`float n=fb(p*8.+vec3(0,t*.1,t*.08));c=vec3(.62,.64,.67)*(.75+.35*n);rm=vec2(.05+.14*n,1.);h=n*4.;`}};
const LIB=`float sh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float sn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return sn(p)*.55+sn(p*2.1+3.7)*.28+sn(p*4.3+8.1)*.17;}
vec2 vor(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int w=-1;w<=1;w++){vec3 g=vec3(w,y,z);vec3 o=vec3(sh(i+g),sh(i+g+7.3),sh(i+g+13.1));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
varying vec3 vOP;uniform float uT;float sH=0.;`;
const cache={};
function make(key,code,scale,bump,rim=scale<1||key[0]==='c'){if(cache[key])return cache[key];const m=new THREE.MeshStandardMaterial({roughness:.4,metalness:.5});
 m.onBeforeCompile=sh=>{sh.uniforms.uT=G.timeU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvOP=position*${scale.toFixed(3)};`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+LIB)
   .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 sE=vec3(0.);vec2 sR=vec2(.4,.5);{vec3 p=vOP;float t=uT;vec3 c=vec3(0.),e=vec3(0.);vec2 rm=vec2(.4,.5);float h=0.;${code}diffuseColor.rgb=c;sE=e;sR=rm;sH=h;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(sR.x,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(sR.y,0.,1.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 sp=-vViewPosition,dx=dFdx(sp),dy=dFdy(sp);float k=${bump.toFixed(6)}*smoothstep(.012,.002,length(dx)+length(dy));vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(sH)*r1+dFdy(sH)*r2)*k);}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=sE;'+(rim?'{float rk=1.-max(dot(normal,normalize(vViewPosition)),0.);totalEmissiveRadiance+=vec3(.05,.052,.056)*rk*rk*rk;}':''))};
 m.customProgramCacheKey=()=>'mk'+key+rim;return cache[key]=m}
// desgaste comum: riscos que mostram o metal e sujeira nos vãos
const WEAR=`{float cv=length(fwidth(normalize(vNormal)))/max(length(fwidth(p)),1e-5);float ed=smoothstep(210.,430.,cv)*smoothstep(.3,.62,fb(p*46.+3.))*smoothstep(.0035,.0008,length(fwidth(p)));c=mix(c,vec3(.42,.42,.43),ed*.75);rm=mix(rm,vec2(.28,.95),ed*.8);float w1=sn(vec3(p.x*30.,p.y*340.,p.z*22.)),w2=fb(p*13.+2.),w3=sn(p*170.);float s=smoothstep(.9,.97,w1)*step(.5,w2)+smoothstep(.71,.76,w2)*step(.45,w3)*.8;s=clamp(s,0.,1.);c=mix(c,vec3(.36,.36,.37),s*.7);rm=mix(rm,vec2(.32,.95),s*.8);e*=1.-s;c*=mix(.62,1.,smoothstep(.25,.6,fb(p*8.+7.)));}`;
export const skinMat=(id,scale=1)=>make('s'+id+scale,(SKINS[id]||SKINS.fosco).c+WEAR,scale,.00045/scale);
const v=c=>{const k=new THREE.Color(c);return`${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)}`};
export const clothMat=c=>make('c'+c,`float wv=sin(p.x*900.+p.z*500.)*sin(p.y*900.);float fo=fb(vec3(p.x*13.,p.y*21.,p.z*13.));float d=fb(p*5.+3.),g=fb(p*28.);c=vec3(${v(c)})*(.72+.5*fo)*(.88+.1*wv);c=mix(c,vec3(.07,.055,.04),smoothstep(.5,.78,d)*.65);c*=.78+.4*g;rm=vec2(.96,0.);h=fo*10.+wv*.13;`,1,.0011);
export const leatherMat=c=>make('l'+c,`float n=fb(p*60.),d=fb(p*9.);c=vec3(${v(c)})*(.65+.6*n)*(.7+.5*d);rm=vec2(.62+.25*n,.02);h=n*2.2;`,1,.0008);
export const PM={
 metal:make('metal',`float n=fb(p*24.),br=sn(vec3(p.x*60.,p.y*60.,p.z*700.));c=vec3(.085,.088,.094)*(.7+.5*n)*(.9+.2*br);rm=vec2(.36+.25*n,.9);h=br*.12;`+WEAR,1,.0004),
 dark:make('dark',`float n=fb(p*20.);c=vec3(.021,.022,.024)*(.7+.7*n);rm=vec2(.66+.15*n,.12);h=sn(p*520.)*.8;`+WEAR.replace('s*.7','s*.22').replace('s*.8','s*.2'),1,.0005),
 rubber:make('rubber',`float n=fb(p*30.);c=vec3(.017,.017,.018)*(.7+.6*n);c=mix(c,vec3(.07,.06,.05),smoothstep(.55,.8,fb(p*7.))*.6);rm=vec2(.5+.25*n,0.);h=n*.6;`,1,.0008),
 glove:leatherMat(0x2b2723),
 glass:new THREE.MeshStandardMaterial({color:0x6a8a90,roughness:.04,metalness:.4,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})};
const leds={};export const ledMat=c=>leds[c]||(leds[c]=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.6)}));
