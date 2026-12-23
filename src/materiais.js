import * as THREE from 'three';
import {G,S,clamp} from './state.js';
import {comVolume} from './volume.js';
/* Materiais do cenário: fotos reais de superfícies (Poly Haven, CC0), tingidas pela cor de cada peça do mapa */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R0=mulberry(77),LAT=Float32Array.from({length:4096},()=>R0());
const lat=(x,y,p)=>LAT[((((y%p)+p)%p)*61+(((x%p)+p)%p)*17+p*7)&4095];
function vn(u,v,p){const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=lat(i,j,p),b=lat(i+1,j,p),c=lat(i,j+1,p),d=lat(i+1,j+1,p);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
export const fbm=(u,v,p,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(u,v,p);n+=a;a*=.5;p*=2}return s/n};
/* foto · metros por repetição · nat: 1 usa a cor da foto, 0 usa a cor da peça · ganho da foto · alb: claridade da cor da peça
   fer: ferrugem que aparece · met: metal · rm/ra: rugosidade · nor: relevo · solto: 1 mistura duas amostras deslocadas, para o desenho não se repetir · casca: quanto do reboco já caiu e mostra tijolo
   gra: rejunte (m) · chao: 1 mistura duas escalas, 2 só poças · giro: 1 veio segue o lado maior, 2 sempre deitado */
const M={
 asphalt:{f:'asphalt_02',m:3.4,nat:1,g:1,chao:1,nor:1.1},
 cobble:{f:'cobblestone_floor_08',m:2.6,nat:1,g:.62,chao:2,nor:1.3},
 brita:{f:'cobblestone_floor_08',m:.85,nat:1,g:.3,chao:2,nor:1.4,ra:.25},
 paralelo:{f:'brick_pavement_02',m:2.4,nat:1,g:1.5,chao:2,nor:1.2},
 calcada:{f:'concrete_pavement',m:2.6,nat:.75,g:1.35,alb:.6,chao:2,nor:1.2},
 concrete:{f:'concrete_wall_007',m:3,nat:.4,g:1.05,alb:.72,solto:1,nor:1.2},
 laje:{f:'concrete_floor_02',m:2.6,nat:.45,g:1.35,alb:.6,chao:1},
 plaster:{f:'white_plaster_02',m:2.6,nat:.12,g:1.3,alb:.74,nor:1.2,solto:1,casca:.34},
 fachada:{f:'plastered_wall',m:2,nat:.1,g:.8,alb:.76,nor:1.3,solto:1,casca:.22},
 reboco:{f:'white_rough_plaster',m:2.6,nat:.4,g:.62,alb:.66,nor:1.2,solto:1,casca:.62},
 brick:{f:'medieval_red_brick',m:2.2,nat:.72,g:.95,alb:.62,nor:1.3},
 tijolo:{f:'red_brick',m:1.7,nat:.6,g:.72,alb:.55,nor:1.2},
 barro:{f:'white_sandstone_blocks_02',m:2.3,nat:.12,g:.62,alb:.74,nor:1.3},
 areia:{f:'sandy_gravel_02',m:2.8,nat:.45,g:1.15,alb:.62,chao:1,nor:1.3},
 entulho:{f:'dry_ground_rocks',m:2,nat:.4,g:.85,alb:.6,nor:1.4},
 grama:{f:'leafy_grass',m:2.8,nat:.6,g:.55,alb:.4,chao:1,nor:1.4},
 gramado:{f:'leafy_grass',m:1.9,nat:.12,g:.5,alb:.62,chao:1,nor:1.5,ra:.1},
 wood:{f:'wood_planks_grey',m:1.5,nat:.12,g:2,alb:.8,giro:1},
 siding:{f:'white_planks_clean',m:1.5,nat:.06,g:.9,alb:.86,giro:2,nor:1.5},
 taco:{f:'wood_floor_worn',m:2,nat:.7,g:.8,alb:.6,rm:.9},
 metal:{f:'rusty_metal_02',m:2.6,nat:0,alb:.75,fer:.06,met:.5,rm:1.1,ra:.05},
 paint:{f:'rusty_metal_02',m:3.4,nat:0,alb:.8,fer:.05,met:.15,rm:.75},
 rust:{f:'rusty_metal_02',m:1.7,nat:0,alb:.6,fer:1.3,met:.45,rm:1.35,ra:.1},
 corr:{f:'rusty_painted_metal',m:1.7,nat:0,alb:.8,met:.25,nor:1.3,lasca:1},
 deck:{f:'metal_plate',m:1.25,nat:.1,g:2.4,alb:.62,met:.5,chao:2,nor:1.3},
 borracha:{f:'rubber_tiles',m:2.4,nat:.5,g:2.6,alb:.4,chao:2},
 lona:{f:'plastered_wall',m:5,nat:0,alb:.78,nor:.35,rm:1.1},
 tile:{f:'roof_09',m:2.6,nat:.5,g:.95,alb:.62,nor:1.4},
 telhaplana:{f:'grey_roof_01',m:2.4,nat:.45,g:1.3,alb:.62,nor:1.4},
 azulejo:{f:'long_white_tiles',m:1.5,nat:.4,g:.85,alb:.85},
 floor:{f:'large_grey_tiles',m:2.4,nat:.3,g:1.1,alb:.62,chao:2,rm:.8}};
const CASCA='red_brick',CASCA_M=1.7;
const MED={asphalt_02:[.112,.11,.098],brick_pavement_02:[.085,.071,.057],cobblestone_floor_08:[.302,.276,.231],concrete_floor_02:[.19,.159,.106],concrete_pavement:[.214,.176,.134],concrete_wall_007:[.257,.224,.156],dry_ground_rocks:[.302,.175,.078],grey_roof_01:[.1,.097,.089],large_grey_tiles:[.236,.216,.177],leafy_grass:[.32,.236,.106],long_white_tiles:[.626,.58,.486],medieval_red_brick:[.224,.127,.082],metal_plate:[.049,.034,.012],plastered_wall:[.436,.392,.335],red_brick:[.274,.136,.083],roof_09:[.249,.182,.126],rubber_tiles:[.014,.015,.019],rusty_metal_02:[.413,.289,.136],rusty_painted_metal:[.161,.046,.026],sandy_gravel_02:[.322,.172,.085],white_planks_clean:[.459,.384,.339],white_plaster_02:[.27,.245,.197],white_rough_plaster:[.482,.475,.437],white_sandstone_blocks_02:[.454,.375,.284],wood_floor_worn:[.253,.1,.029],wood_planks_grey:[.064,.061,.053]};
export const ESC=n=>1/(M[n]?.m||1),GIRO=n=>M[n]?.giro,REAL=n=>n in M;
/* ---------- carga das fotos ---------- */
const cache={};let quad=null;
export function foto(url,srgb,max=1024){const lado=S.tex<=1?Math.min(512,max):max,k=url+lado;return cache[k]||=(async()=>{const b=await(await fetch(url)).blob(),i=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:lado,resizeHeight:lado,resizeQuality:'medium'}),t=new THREE.Texture(i);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=S.tex;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t})().catch(e=>{delete cache[k];throw e})}
const TX={};
export const carregaFotos=nomes=>Promise.all([...new Set(nomes.filter(n=>M[n]).flatMap(n=>M[n].casca?[M[n].f,CASCA]:[M[n].f]))].map(async f=>{if(TX[f])return;const p='assets/real/tex/'+f,[d,n,a]=await Promise.all([foto(p+'_d.webp',1),foto(p+'_n.webp'),foto(p+'_a.webp')]);TX[f]={d,n,a}}));
export const wetU={value:.5},lampU={value:1},snowU={value:0};
let noiseT=null;
export function noiseTex(){if(noiseT)return noiseT;const n=256,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,u=x/n,v=y/n;d[k]=fbm(u,v,4,6)*255;d[k+1]=fbm(u+.5,v+.3,9,5)*255;d[k+2]=vn(u,v,96)*255;d[k+3]=255}noiseT=new THREE.DataTexture(d,n,n);noiseT.wrapS=noiseT.wrapT=THREE.RepeatWrapping;noiseT.magFilter=THREE.LinearFilter;noiseT.minFilter=THREE.LinearMipmapLinearFilter;noiseT.generateMipmaps=true;noiseT.anisotropy=4;noiseT.needsUpdate=true;return noiseT}
/* um único programa para todos: tinge a foto, suja o rodapé, escorre água, gasta as quinas, molha e neva o chão */
function surface(m,d){const med=MED[d.f],lu=med[0]*.3+med[1]*.59+med[2]*.11,cs=d.casca&&TX[CASCA],U={uN:{value:noiseTex()},uWet:wetU,uSn:snowU,uMed:{value:new THREE.Vector4(...med,lu)},uA:{value:new THREE.Vector4(d.nat||0,d.g||1,d.alb||.7,d.fer||0)},uB:{value:new THREE.Vector4(d.met||0,d.rm||1,d.ra||0,d.gra||0)},uChao:{value:d.chao||0}};
 if(cs)Object.assign(U,{uC1:{value:cs.d},uC2:{value:cs.n},uCs:{value:new THREE.Vector2(d.casca,d.m/CASCA_M)}});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);comVolume(s,1);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 cor;attribute vec4 ed;varying vec3 vVP,vWN,vCr;varying vec4 vEd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvVP=position;vWN=normal;vCr=cor*cor;vEd=ed;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vVP,vWN,vCr;varying vec4 vEd;uniform sampler2D uN;uniform float uWet,uSn,uChao;uniform vec4 uMed,uA,uB;float gPud=0.,gSn=0.,gFe=0.,gQ=0.;vec3 gOrm,gNt;${cs?'uniform sampler2D uC1,uC2;uniform vec2 uCs;':''}`).replace('#include <map_fragment>','').replace('#include <color_fragment>',`
{vec3 an=abs(vWN);bool top=vWN.y>.6;vec2 q=an.y>.6?vVP.xz:an.x>an.z?vVP.zy:vVP.xy;vec3 a=texture2D(uN,q*.037).rgb,b=texture2D(uN,q*.21+a.rg*.05).rgb;
 vec3 t=texture2D(map,vMapUv).rgb;gOrm=texture2D(roughnessMap,vMapUv).rgb;gNt=texture2D(normalMap,vMapUv).xyz*2.-1.;
 if(uChao>.5&&uChao<1.5){vec2 v2=vec2(vMapUv.y,-vMapUv.x)*.41+.37;float w=smoothstep(.4,.6,b.r);t=mix(t,texture2D(map,v2).rgb,w);gNt.xy*=1.-.5*w;}
 ${d.solto?'{vec2 v2=vMapUv*.83+vec2(.37,.61);float w=smoothstep(.42,.58,b.g*.6+a.g*.4);vec2 gx=dFdx(v2),gy=dFdy(v2);if(w>.01){t=mix(t,textureGrad(map,v2,gx,gy).rgb,w);gNt.xy=mix(gNt.xy,textureGrad(normalMap,v2,gx,gy).xy*2.-1.,w);}}':''}
 float lt=dot(t,vec3(.3,.59,.11)),lc=max(dot(vCr,vec3(.3,.59,.11)),.004);
 vec3 ting=(uA.w>0.?vec3(clamp(lt/uMed.w,.55,1.5)):t/uMed.rgb)*mix(vec3(lc),vCr,.64)*uA.z,nat=t*uA.y*mix(vec3(1.),vCr/lc,.22)*clamp(sqrt(lc/.3),.45,1.5);vec3 c=mix(ting,nat,uA.x);
 if(uA.w>0.){float ch=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));gFe=smoothstep(.6-uA.w*.42,.86-uA.w*.42,ch+(b.g-.5)*.9*min(uA.w,1.)+(a.r-.5)*.5);c=mix(c,mix(c*.6,t*vec3(.42,.34,.3)*(.6+.5*b.r),.7),gFe);}
 ${d.lasca?'{float ls=1.-smoothstep(.3,.55,(t.r-t.b)/max(t.r,.02));c=mix(vec3(lc),vCr,.64)*uA.z*clamp(lt/uMed.w,.5,1.4);c=mix(c,vec3(.17,.085,.045)*(.6+.8*b.r),ls*.85);}':''}
 float gCs=0.;${cs?`if(an.y<.5){float q0=texture2D(uN,q*.5).r,md=a.r*.6+b.r*.28+q0*.16+(1.-smoothstep(0.,1.3,vEd.x))*.09+(1.-smoothstep(0.,.35,min(vEd.z,vEd.w)))*.05,th=.82-uCs.x*.38,fw=fwidth(md);gCs=smoothstep(th-fw,th+.012+fw,md);float bo=smoothstep(th-.035,th,md)*(1.-smoothstep(th+.012,th+.075,md));vec2 bv=vMapUv*uCs.y,gx=dFdx(bv),gy=dFdy(bv);if(gCs+bo>.001){vec3 br=textureGrad(uC1,bv,gx,gy).rgb*mix(.62,.9,b.g);c=mix(c*(1.+.16*bo),mix(br,vec3(dot(br,vec3(.33)))*vec3(1.25,1.12,.95),.3),gCs);c*=1.-.5*bo*gCs;gNt=mix(gNt,(textureGrad(uC2,bv,gx,gy).xyz*2.-1.)*vec3(1.4,1.4,1.),gCs);gOrm.g=mix(gOrm.g,.95,gCs);}}`:''}
 float k=mix(.78,1.14,smoothstep(.25,.75,a.r))*mix(.88,1.1,b.g);k*=mix(1.,gOrm.r,.75);
 if(uB.w>0.){vec2 g=fract(vVP.xz/uB.w);vec2 i=floor(vVP.xz/uB.w);float fw=fwidth(vVP.x)+fwidth(vVP.z),e=min(min(g.x,1.-g.x),min(g.y,1.-g.y))*uB.w,w=.006+fw*.5;float r=top?(1.-smoothstep(w*.6,w*1.4,e))*clamp(.012/w,0.,1.):0.;k*=1.-.55*r;k*=top?.9+.2*fract(sin(dot(i,vec2(12.9,78.2)))*437.5):1.;gOrm.g+=r*.35;}
 if(an.y<.5){float su=1.-smoothstep(0.,.35+.9*a.g,vEd.x);k*=1.-.45*su*(.55+.6*b.g);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.1,.95,.76),su*.4);
  float st=texture2D(uN,vec2(q.x*.41,q.y*.021)).g;k*=mix(1.,.6,smoothstep(.52,.7,st)*(1.-smoothstep(.2,3.6,vEd.y)));}
 else if(top&&uChao>.5){gPud=uWet*smoothstep(.55,.62,a.r*.65+b.r*.35);k*=1.-.5*max(gPud,uWet*.35*smoothstep(.44,.56,a.r*.65+b.r*.35));}
 {float e=min(min(vEd.x,vEd.y),min(vEd.z,vEd.w)),w=.008+.035*b.g*b.g,p=fwidth(e);gQ=(1.-smoothstep(w*.4,w+p,e))*clamp(w/(p+.001),0.,1.);c=mix(c,(c*1.35+.02)*(gFe>.5?.6:1.),gQ*.55);}
 if(top){gSn=uSn*smoothstep(.2,.42,a.g*.6+b.r*.45);gPud*=1.-gSn;}
 diffuseColor.rgb=mix(max(c*k,0.),vec3(.68,.72,.77)*(.85+.25*b.g),gSn);}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gOrm.g*uB.y+uB.z+gFe*.35,.12,1.);roughnessFactor*=1.-.3*uWet*step(.6,vWN.y);roughnessFactor=mix(mix(roughnessFactor,.07,gPud),.82,gSn);')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=uB.x*(1.-gFe)*(1.-gPud)*(1.-gSn);')
 .replace('#include <normal_fragment_maps>',`{vec3 aw=abs(vWN),T=aw.y>.6?vec3(1,0,0):aw.x>aw.z?vec3(0,0,1):vec3(1,0,0),B=aw.y>.6?vec3(0,0,1):vec3(0,1,0);
 vec3 mn=gNt;mn.xy*=normalScale*(1.-gSn*.7);normal=normalize(tbn*mn);
 float p=max(.018,length(vec2(fwidth(vEd.z),fwidth(vEd.y)))*.8),amp=clamp(.018/p*1.6,.15,1.);vec4 f=1.-smoothstep(vec4(0.),vec4(p),vEd);vec3 bd=(T*(f.w-f.z)+B*(f.y-f.x))*amp;normal=normalize(normal+(viewMatrix*vec4(bd,0.)).xyz*.8);
 normal=normalize(mix(normal,nonPerturbedNormal,gPud*.97));vec3 nx=dFdx(normal),ny=dFdy(normal);roughnessFactor=clamp(sqrt(roughnessFactor*roughnessFactor+min(.3,.5*(dot(nx,nx)+dot(ny,ny)))),.07,1.);}`)
 .replace('#include <opaque_fragment>','if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=diffuseColor.rgb*.1;if(any(isnan(outgoingLight)))outgoingLight=vec3(.02);{float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),K=1.;if(mx>K)outgoingLight*=(K+(mx-K)/(1.+(mx-K)*1.3))/mx;}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'sup'+(cs?2:0)+(d.solto?1:0)+(d.lasca?'l':'')}
/* ---------- folhagem, adesivos e luzes ---------- */
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=S.tex;return t};
// atlas 2×2: ramo de árvore, folha de palmeira, moita de capim, hera
const folhaTex=()=>tela(1024,1024,k=>{const r=mulberry(5),q=(x,y,f)=>{k.save();k.beginPath();k.rect(x+2,y+2,508,508);k.clip();k.translate(x,y);f();k.restore()},cor=(h,s,l)=>`hsl(${h+r()*18-9},${s+r()*14-7}%,${l+r()*14-7}%)`,fol=(x,y,a,l,w,c)=>{k.save();k.translate(x,y);k.rotate(a);k.fillStyle=c;k.beginPath();k.moveTo(0,0);k.quadraticCurveTo(w,-l*.45,0,-l);k.quadraticCurveTo(-w,-l*.45,0,0);k.fill();k.strokeStyle='rgba(0,0,0,.22)';k.lineWidth=1.2;k.beginPath();k.moveTo(0,0);k.lineTo(0,-l*.92);k.stroke();k.restore()};
 q(0,0,()=>{const Q=[];k.strokeStyle='#4a3a28';for(let i=0;i<9;i++){let a=-1.57+(i-4)*.36,x=256,y=500;const L=20+r()*11;k.lineWidth=5;k.beginPath();k.moveTo(x,y);for(let j=0;j<15;j++){a+=(r()-.5)*.24;x+=Math.cos(a)*L;y+=Math.sin(a)*L;k.lineTo(x,y);if(j>2)Q.push([x,y])}k.stroke()}for(const[x,y]of Q.sort(()=>r()-.5))for(let i=0;i<4;i++)fol(x+(r()-.5)*26,y+(r()-.5)*26,r()*6.28,30+r()*26,12+r()*7,cor(92,34,25+(1-y/512)*13))});
 q(512,0,()=>{k.strokeStyle='#8a8a4a';k.lineWidth=7;k.beginPath();k.moveTo(256,510);k.lineTo(256,20);k.stroke();for(let i=0;i<74;i++){const y=505-i*6.6,l=(60+190*Math.sin(Math.min(1,(i+6)/74)*Math.PI*.93))*(.9+r()*.15);for(const s of[-1,1])fol(256,y,s*(1.12-i*.006),l,9,cor(82,32,28+i*.12))}});
 q(0,512,()=>{for(let i=0;i<64;i++){const x=256+(r()-.5)*250,l=130+r()*340,a=(r()-.5)*.9;k.strokeStyle=cor(72,28,38+r()*16);k.lineWidth=5+r()*5;k.beginPath();k.moveTo(x,512);k.quadraticCurveTo(x+a*60,512-l*.6,x+a*l*.7,512-l);k.stroke()}});
 q(512,512,()=>{for(let i=0;i<620;i++){const x=20+r()*470,y=20+r()*470;if(Math.hypot((x-256)/250,(y-256)/250)>.75+r()*.35)continue;fol(x,y,r()*6.28,26+r()*22,13+r()*8,cor(104,32,20+r()*13))}})});
// atlas 4×4 de sujeira e papéis: cada um é um quadrado colado no chão ou na parede
export const ADES={mancha:0,mancha2:1,oleo:2,rachado:3,papel:4,folhas:5,pneu:6,bueiro:7,cartaz1:8,cartaz2:9,cartaz3:10,pixo1:11,pixo2:12,sangue:13,ralo:14,faixa:15};
const adesTex=()=>tela(2048,2048,k=>{const r=mulberry(9),q=(i,f)=>{k.save();k.beginPath();k.rect((i&3)*512+4,(i>>2)*512+4,504,504);k.clip();k.translate((i&3)*512+256,(i>>2)*512+256);f();k.restore()},borrao=(c,n,R)=>{for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*R,s=20+r()*70*(1-d/260),x=Math.cos(a)*d,y=Math.sin(a)*d,g=k.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(x-s,y-s,s*2,s*2)}},risca=(x,y,a,n,w)=>{k.beginPath();k.moveTo(x,y);for(let i=0;i<n;i++){a+=(r()-.5)*.9;x+=Math.cos(a)*16;y+=Math.sin(a)*16;k.lineTo(x,y);if(r()<.13&&w>1.4){k.stroke();risca(x,y,a+(r()-.5)*2,n-i>>1,w*.6);k.beginPath();k.moveTo(x,y);k.lineWidth=w}}k.lineWidth=w;k.stroke()};
 q(0,()=>borrao('rgba(20,16,12,.13)',60,190));q(1,()=>borrao('rgba(60,48,34,.14)',70,200));q(2,()=>{borrao('rgba(4,4,5,.3)',46,130);for(let i=0;i<16;i++){k.fillStyle='rgba(4,4,5,.7)';k.beginPath();k.arc((r()-.5)*420,(r()-.5)*420,2+r()*9,0,7);k.fill()}});
 q(3,()=>{k.strokeStyle='rgba(8,7,6,.85)';for(let i=0;i<6;i++)risca((r()-.5)*60,(r()-.5)*60,i*1.05+r(),17,4)});
 q(4,()=>{for(let i=0;i<9;i++){k.save();k.translate((r()-.5)*380,(r()-.5)*380);k.rotate(r()*6.28);const w=52+r()*30,h=w*1.4;k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=8;k.fillStyle=`hsl(42,${10+r()*22}%,${58+r()*22}%)`;k.fillRect(-w/2,-h/2,w,h);k.shadowBlur=0;k.fillStyle='rgba(30,28,26,.55)';for(let j=0;j<9;j++)k.fillRect(-w*.38,-h*.38+j*h*.085,w*(.4+r()*.36),2.4);k.restore()}});
 q(5,()=>{for(let i=0;i<110;i++){const a=r()*6.28,d=Math.sqrt(r())*235;k.save();k.translate(Math.cos(a)*d,Math.sin(a)*d);k.rotate(r()*6.28);k.fillStyle=`hsl(${22+r()*34},${38+r()*20}%,${17+r()*18}%)`;k.beginPath();const l=11+r()*12;k.moveTo(0,-l);k.quadraticCurveTo(l*.7,0,0,l);k.quadraticCurveTo(-l*.7,0,0,-l);k.fill();k.restore()}});
 q(6,()=>{for(const s of[-1,1])for(let y=-250;y<250;y+=9){k.fillStyle=`rgba(8,8,8,${.28+.3*Math.sin((y+250)/500*Math.PI)*r()})`;for(let j=0;j<4;j++)k.fillRect(s*150-34+j*18+(r()-.5)*2,y,12,7)}});
 q(7,()=>{k.fillStyle='#15130f';k.beginPath();k.arc(0,0,236,0,7);k.fill();k.fillStyle='#3c3831';k.beginPath();k.arc(0,0,216,0,7);k.fill();k.fillStyle='#24211c';for(let x=-190;x<200;x+=38)for(let y=-190;y<200;y+=38)if(Math.hypot(x,y)<180)k.fillRect(x-12,y-12,24,24);k.strokeStyle='#5a5347';k.lineWidth=6;k.beginPath();k.arc(0,0,200,0,7);k.stroke()});
 const cart=(i,bg,fg,ls)=>q(i,()=>{k.fillStyle=bg;k.fillRect(-170,-240,340,480);k.textAlign='center';k.fillStyle=fg;for(const[t,y,s]of ls){k.font=`900 ${s}px "Trebuchet MS",Ubuntu,sans-serif`;k.fillText(t,0,y,310)}k.globalCompositeOperation='destination-out';for(let j=0;j<26;j++){k.beginPath();const a=r()*6.28;k.arc(Math.cos(a)*230,Math.sin(a)*290,18+r()*46,0,7);k.fill()}k.globalCompositeOperation='source-atop';for(let j=0;j<40;j++){k.fillStyle=`rgba(50,38,24,${r()*.16})`;k.fillRect((r()-.5)*340,(r()-.5)*480,r()*120,r()*160)}});
 cart(8,'#c9b88e','#5a1c16',[['TOQUE DE',-120,66],['RECOLHER',-50,66],['20H ÀS 6H',40,52],['DEFESA CIVIL',170,34]]);cart(9,'#8a2a22','#e8dcc0',[['ÁREA',-90,96],['ISOLADA',0,76],['NÃO ENTRE',90,46]]);cart(10,'#2c3e4a','#d8d2b8',[['BAILE',-110,92],['DO CAIS',-20,72],['SÁBADO',80,52],['ENTRADA FRANCA',150,30]]);
 const pix=(i,t,c)=>q(i,()=>{k.rotate(-.09);k.textAlign='center';k.textBaseline='middle';k.font='italic 900 150px "Trebuchet MS",Ubuntu,sans-serif';k.lineJoin='round';k.shadowColor=c;k.shadowBlur=26;k.strokeStyle='rgba(12,12,14,.85)';k.lineWidth=26;k.strokeText(t,0,0,430);k.shadowBlur=0;k.fillStyle=c;k.fillText(t,0,0,430);k.fillStyle=c;for(let j=0;j<9;j++){const x=(r()-.5)*380;k.fillRect(x,50,4,30+r()*110)}});pix(11,'ASH',`#b8402e`);pix(12,'13 VIVE','#3f8a94');
 q(13,()=>borrao('rgba(56,8,6,.26)',40,120));q(14,()=>{k.fillStyle='#14120f';k.fillRect(-220,-110,440,220);k.fillStyle='#4a443a';for(let x=-200;x<210;x+=40)k.fillRect(x,-96,20,192);k.strokeStyle='#5a5347';k.lineWidth=12;k.strokeRect(-220,-110,440,220)});q(15,()=>{k.fillStyle='rgba(214,206,186,.82)';k.fillRect(-250,-250,500,500);k.globalCompositeOperation='destination-out';for(let j=0;j<1500;j++){k.fillStyle=`rgba(0,0,0,${r()*.7})`;const s=2+r()*r()*26;k.fillRect((r()-.5)*510,(r()-.5)*510,s,s*(.4+r()))}})});
const LEDFX={led:'1.0',ledChase:'.12+1.6*pow(.5+.5*sin((vLU.x+vLU.y)*2.6-uT*5.),6.)',ledPulse:'.35+.75*(.5+.5*sin(uT*2.2+vLU.x*.4))',ledFlick:'(fract(sin(floor(uT*14.)*12.9)*437.5)>.12?1.:.15)',ledBlinkA:'(step(fract(uT*.8),.5)*.96+.04)',ledBlinkB:'(step(fract(uT*.8+.5),.5)*.96+.04)'};
const mats={};
export const LUZ=n=>n in LEDFX||n==='glass',PLANO=n=>LUZ(n)||n==='ades'||n==='folha';
export function getMat(name){
 if(mats[name])return mats[name];let m;
 if(name in LEDFX){m=new THREE.MeshBasicMaterial({vertexColors:true});m.color.setScalar(name==='led'?2.1:2.6);
  m.onBeforeCompile=s=>{s.uniforms.uT=G.timeU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLU=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLU;uniform float uT;').replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb*=${LEDFX[name]};`)};m.customProgramCacheKey=()=>name;
 }else if(name==='glass')m=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.2,roughness:.05,metalness:.5,depthWrite:false,side:THREE.DoubleSide});
 else if(name==='vidro'){m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.07,metalness:.0});m.onBeforeCompile=s=>comVolume(s);m.customProgramCacheKey=()=>'vidro'}
 else if(name==='folha'||name==='ades'){const f=name==='folha';m=new THREE.MeshStandardMaterial({map:f?folhaTex():adesTex(),vertexColors:true,roughness:f?.75:.85,metalness:0,...(f?{alphaTest:.45,side:THREE.DoubleSide}:{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})});m.onBeforeCompile=s=>{comVolume(s);if(f){s.uniforms.uT=G.timeU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float w=color.b>.98?0.:1.;transformed.xz+=w*.035*vec2(sin(uT*1.7+position.x*1.3+position.y),cos(uT*1.3+position.z*1.1+position.y*.7))*smoothstep(.3,3.,position.y);}');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(normal*faceDirection*.22+(viewMatrix*vec4(0.,1.,0.,0.)).xyz);')}};m.customProgramCacheKey=()=>name}
 else{const d=M[name]||M.concrete,t=TX[d.f];m=new THREE.MeshStandardMaterial({map:t.d,normalMap:t.n,roughnessMap:t.a,roughness:1,metalness:1});m.normalScale.setScalar(d.nor||1);surface(m,d)}
 return mats[name]=m}
