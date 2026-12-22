import * as THREE from 'three';
import {S} from './state.js';
/* Hora do dia e clima, combináveis em qualquer mapa. 'noite' + 'padrao' é a versão de assinatura de cada um. */
export const HORAS={
 amanhecer:{name:'Amanhecer',sky:{top:0x22304c,hor:0xb07a58,glow:0x9a4a26,sunDir:[.85,.2,.32],sunColor:0xffb488,stars:.15,clouds:.6},sun:2.5,hemi:[0x8088a0,0x4a4038,1.25],fog:0x6e5c52,fk:.85,env:.95,lamp:.6,exp:.98,grade:[1.05,.99,.95]},
 dia:{name:'Dia',sky:{top:0x3a68a0,hor:0x92a8b8,glow:0x23282c,sunDir:[-.42,.78,.34],sunColor:0xfff0d8,stars:0,clouds:.55},sun:3.3,hemi:[0xa8b8cc,0x6a6256,1.7],fog:0x8a979f,fk:.5,env:1,lamp:.1,exp:.72,grade:[1.02,1,.97]},
 entardecer:{name:'Entardecer',sky:{top:0x232a48,hor:0xb4552e,glow:0xb03a12,sunDir:[-.88,.2,-.3],sunColor:0xff8a4a,stars:.1,clouds:.75},sun:2.7,hemi:[0x84707c,0x4a3830,1.15],fog:0x5c3f34,fk:.85,env:.95,lamp:.8,exp:1,grade:[1.07,.98,.93]},
 noite:{name:'Noite'}};
export const CLIMAS={
 padrao:{name:'Do mapa'},
 limpo:{name:'Limpo',weather:null,f:.5,clouds:.2,wet:.15,mist:.4},
 nublado:{name:'Nublado',weather:null,f:.9,clouds:1.3,sun:.4,gray:.55,wet:.3},
 neblina:{name:'Neblina densa',weather:null,f:2.4,clouds:1.1,sun:.35,gray:.5,wet:.5,mist:2.4},
 chuva:{name:'Chuva',weather:'drizzle',f:1.15,clouds:1.3,sun:.38,gray:.6,wet:1},
 tempestade:{name:'Tempestade',weather:'storm',f:1.35,clouds:1.4,sun:.25,gray:.7,wet:1,dark:.72},
 cinzas:{name:'Chuva de cinzas',weather:'ash',f:1.35,clouds:1.2,sun:.5,gray:.3,wet:.2},
 neve:{name:'Neve',weather:'snow',f:1.25,clouds:1.1,sun:.55,gray:.55,wet:.1,snow:1}};
const c=new THREE.Color(),mixG=(hex,k,d=1)=>{c.set(hex);const l=c.r*.3+c.g*.59+c.b*.11;c.lerp(new THREE.Color(l*.97,l,l*1.05),k).multiplyScalar(d);return c.getHex()};
export function envOf(D,id){const h=S.hora[id]||'noite',w=S.clima[id]||'padrao',H=HORAS[h]||{},W=CLIMAS[w]||{},E={...D,sky:{...D.sky},lamp:1,exp:1,snowK:0,hora:h,clima:w};
 if(H.sky){Object.assign(E,{sky:{...H.sky,aurora:0,clouds:Math.max(H.sky.clouds,Math.min(D.sky.clouds??.5,.95))},sun:H.sun,hemi:H.hemi,fog:H.fog,fogD:D.fogD*H.fk,env:H.env,lamp:H.lamp,exp:H.exp,grade:H.grade})}
 if(w!=='padrao'){const g=W.gray||0,d=W.dark||1;E.weather=W.weather;E.fogD*=W.f;E.sky.clouds=W.clouds;E.sun*=W.sun??1;E.wet=W.wet;E.mist=(D.mist||1)*(W.mist??1);E.snowK=W.snow||0;
  if(g){for(const k of['top','hor','glow'])E.sky[k]=mixG(E.sky[k],g,(k==='glow'?.6:1)*d);E.fog=mixG(E.fog,g,d);E.hemi=[mixG(E.hemi[0],g),E.hemi[1],E.hemi[2]*1.12*d];E.sky.stars=0;E.sky.sunK=.12;if(E.sky.aurora)E.sky.aurora=0}}
 return E}
