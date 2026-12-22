// Anatomia, roupas e equipamento de cada operador. Coordenadas da pose de repouso; lado direito = +x, frente = -z
import {skeleton,P,D as DIR,FINGERS} from '../src/corpo.js';
import {el,bx,cy,tor,lp,U,S,I,off,sym,smin,smax,noise,ridge,fbm,ss,clamp,mix} from './sdf.mjs';
const {W}=skeleton(),A=v=>[v.x,v.y,v.z],pt=(a,d,k)=>[a.x+d.x*k,a.y+d.y*k,a.z+d.z*k];
const SH=A(P.sho),EL=A(P.elb),WR=A(P.wri),HP=A(P.hip),KN=A(P.knee),AN=A(P.ank),u=DIR.u,f=DIR.f;
export let TX=0;export const symm=g=>(x,y,z)=>{TX=x;return g(x<0?-x:x,y,z)};
/* mão no eixo próprio */
const hq=W.handR.q.clone().invert(),hm=(()=>{const e=new (hq.constructor)().copy(hq),v=(x,y,z)=>{const V=P.sho.clone().set(x,y,z).applyQuaternion(e);return[V.x,V.y,V.z]};return[v(1,0,0),v(0,1,0),v(0,0,1)]})();
export const inHand=g=>{const h=(x,y,z)=>{x-=WR[0];y-=WR[1];z-=WR[2];return g(hm[0][0]*x+hm[1][0]*y+hm[2][0]*z,hm[0][1]*x+hm[1][1]*y+hm[2][1]*z,hm[0][2]*x+hm[1][2]*y+hm[2][2]*z)};h.b=[...pt(P.wri,f,.08),.14];return h};
const fpos=(i,j)=>A(W['f'+i+j+'R'].pos),tip=i=>{const w=W['f'+i+'2R'],l=FINGERS[i][3][2];return A(P.sho.clone().set(0,-l+FINGERS[i][4][3],0).applyQuaternion(w.q).add(w.pos))};
export function hand(g=0,o={}){
 const palm=inHand(U(.016,lp([0,.03,0],[0,-.02,0],[.027+g,.028+g],[1,0,0],.74),bx([.0005,-.052,-.001],[.0125+g,.041,.037+g],.0125),bx([.0015,-.082,-.0005],[.0115+g,.016,.040+g],.0115),el([-.010,-.043,-.021],[.0155+g,.034,.0175+g],[.35,0,0]),el([-.008,-.05,.024],[.013+g,.036,.0145+g]),...[1,2,3,4].map(i=>{const b=FINGERS[i][0];return el([b.x+.0045,b.y+.003,b.z],[.0095+g,.013,.0098+g*.6])})));
 const fs=[0,1,2,3,4].map(i=>{const r=FINGERS[i][4],q=[fpos(i,0),fpos(i,1),fpos(i,2),tip(i)];return U(.0045,lp(q[0],q[1],[r[0]+g,r[0]*.93+g,r[1]+g*1.1]),lp(q[1],q[2],[r[1]+g*1.1,r[1]*.95+g,r[2]+g]),lp(q[2],q[3],[r[2]+g,r[2]*.99+g,r[3]+g]))});
 const kn=o.knuckle?inHand(U(.006,bx([.0155+g,-.083,-.001],[.0045,.013,.036],.004),...[1,2,3,4].map(i=>{const b=FINGERS[i][0];return el([b.x+.0145+g,b.y+.005,b.z],[.006,.012,.0085])}))):null;
 const B=[...pt(P.wri,f,.09),.17],h=(x,y,z)=>{let d=palm(x,y,z),m=1e3;if(d>.2)return d;for(let i=1;i<5;i++)m=Math.min(m,fs[i](x,y,z));d=smin(d,m,.009);return smin(d,fs[0](x,y,z),.013)};h.b=B;h.kn=kn;return h}
/* corpo nu */
export const armS=U(.02,lp(SH,EL,[.054,.056,.053,.047,.041,.039]),el(pt(P.sho,u,.0),[.062,.058,.06]),el([SH[0]+.02,SH[1]+.0,SH[2]],[.058,.062,.06]),el(pt(P.sho,u,.15).map((v,i)=>v+[-.005,.004,-.016][i]),[.04,.055,.036],[0,0,.85]),lp(EL,WR,[.04,.0455,.045,.038,.031,.0275]),el(pt(P.elb,f,.075),[.044,.05,.042],[0,0,.8]));
export const torS=U(.05,el([0,.955,.004],[.158,.108,.108]),el([.072,.915,.062],[.086,.09,.078]),el([0,1.10,-.004],[.142,.16,.098]),el([0,1.285,.004],[.158,.2,.114]),el([.074,1.345,-.078],[.086,.06,.042]),el([.108,1.27,.05],[.066,.14,.058]),el([.085,1.415,.008],[.105,.072,.08]),lp([.03,1.535,.028],[.15,1.462,.012],[.044,.043,.04]));
export const legS=U(.035,lp(HP,KN,[.086,.091,.087,.075,.063,.056]),el([.115,.80,-.03],[.07,.14,.062]),lp(KN,AN,[.055,.057,.055,.048,.040,.038]),el([KN[0]+.007,.40,.026],[.049,.1,.045]),el([KN[0],KN[1]-.005,-.035],[.036,.045,.03]));
/* cabeça */
export const neckS=lp([0,1.455,.022],[0,1.6,.0],[.066,.058,.057]);
const cran=U(.03,el([0,1.700,.010],[.0765,.088,.097]),el([0,1.645,-.026],[.0625,.082,.066]));
export const headS=(()=>{const a=U(.016,cran,lp([.052,1.622,-.008],[.014,1.587,-.072],[.021,.017]),el([0,1.583,-.08],[.02,.0155,.016]),lp([0,1.697,-.0935],[.042,1.696,-.077],[.0115,.0095]),el([.044,1.652,-.066],[.0205,.0165,.021]),lp([0,1.688,-.0985],[0,1.65,-.1165],[.0075,.0085,.0115]),el([.0105,1.6465,-.1045],[.0075,.0068,.0095]),lp([0,1.6225,-.1015],[.02,1.6195,-.0905],[.0058,.0035]),lp([0,1.6115,-.1005],[.017,1.6135,-.0915],[.0068,.004]),neckS);
 const eye=el([.031,1.675,-.1005],[.0185,.0115,.0155]),lid=U(.003,S(.002,el([.031,1.675,-.0815],[.0152,.0148,.0148]),el([.031,1.6735,-.098],[.0135,.0043,.02]))),mouth=lp([0,1.6168,-.111],[.0215,1.616,-.094],[.0016]);
 const ear=S(.004,el([.0785,1.664,.012],[.0085,.031,.019],[.25,.35,-.1]),el([.0865,1.666,.008],[.005,.02,.011],[.25,.35,-.1]));return(x,y,z)=>{let d=smax(a(x,y,z),-eye(x,y,z),.012);d=smin(d,lid(x,y,z),.004);d=smax(d,-mouth(x,y,z),.004);return smin(d,ear(x,y,z),.006)}})();
export const eyes=el([.031,1.675,-.0815],[.0132,.0132,.0132]);
const form=U(.03,el([0,1.700,.008],[.079,.091,.1]),el([0,1.648,-.03],[.068,.085,.07])); // cabeça sem traços, base para máscaras e capacetes
/* dobras de tecido: franzem em volta do membro, mais fortes nas juntas */
const wr=(a,b,amp,fr=30)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);return(x,y,z)=>{const s=((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/L,t=s/L;if(t<-.25||t>1.25)return 0;const m=amp(t);if(m<1e-5)return 0;const wx=TX,n=noise(wx*8+3,y*8,z*8)*1.3;return m*(ridge(s*fr+n,wx*9+z*5,z*9)*1.1-.38+.35*(noise(s*13,wx*16,z*16)-.5))}};
const bump=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const fArmU=wr(SH,EL,t=>.0035+.0065*bump(t,1,.3)+.005*bump(t,-.05,.25)),fArmF=wr(EL,WR,t=>.003+.006*bump(t,0,.25)+.004*bump(t,.9,.22)),fLegU=wr(HP,KN,t=>.0022+.0095*bump(t,1,.2)+.009*bump(t,0,.17),24),fLegS=wr(KN,AN,t=>.0026+.0085*bump(t,0,.2)+.0115*bump(t,.72,.2),27);
const fTor=(x,y,z)=>{const m=.0028+.0085*bump(y,1.06,.075)+.004*bump(y,1.2,.06),d=.006*bump(y,1.36,.08)*ss(.09,.17,x);return m*(ridge(TX*7+noise(TX*9,y*9,z*9)*1.6,y*30,z*8)-.4)+d*(ridge((x-y)*26,z*12,y*4)-.4)};
export function sleeve(o=.012,cut=1,loose=0){const c=U(.03,off(armS,o),lp(SH,EL,[.058+o,.060+o,.056+o,.052+o+loose,.050+o+loose]),lp(EL,WR,[.050+o+loose,.050+o,.046+o,.040+o,.036+o]));return(x,y,z)=>{const d=c(x,y,z);return d>.05?d:d-fArmU(x,y,z)-fArmF(x,y,z)}}
const alongF=(x,y,z)=>(x-EL[0])*f.x+(y-EL[1])*f.y+(z-EL[2])*f.z,alongU=(x,y,z)=>(x-SH[0])*u.x+(y-SH[1])*u.y+(z-SH[2])*u.z;
export const cutF=(g,k)=>(x,y,z)=>smax(g(x,y,z),alongF(x,y,z)-k,.006);
export function jacket(o={}){const t=o.t??.014,sl=cutF(sleeve(t*.85,1,o.loose||0),o.sleeve??.238),b=U(.05,off(torS,t),lp([0,1.0,0],[0,1.2,0],[.128,.132],[0,0,1],.8),el([0,1.335,-.07],[.075,.1,.045+t]),el([0,1.35,.06],[.09,.12,.05+t])),col=o.collar!==0?tor([0,1.515,.008],.069,.0125,[.18,0,0],1,.98):null,hem=o.hem??.965;
 const cuff=o.sleeve!==undefined&&o.sleeve<.1?lp(pt(P.elb,f,o.sleeve-.028),pt(P.elb,f,o.sleeve),[.058,.059]):null;
 return(x,y,z)=>{let d=b(x,y,z);if(d<.05)d-=fTor(x,y,z);d=smax(d,hem-y+.004*noise(TX*20,3,z*20),.012);d=smax(d,y-1.525,.01);let q=sl(x,y,z);d=smin(d,q,.045);if(col)d=smin(d,col(x,y,z),.012);if(cuff)d=smin(d,cuff(x,y,z),.006);if(o.skirt)d=smin(d,o.skirt(x,y,z),.03);return d}}
export function trousers(o={}){const t=o.t??.011,L=o.loose??.007,b=U(.045,off(torS,t),off(legS,t),lp(HP,KN,[.088+t,.092+t,.086+t,.074+t+L*.6,.063+t+L*.7]),lp(KN,AN,[.063+t+L*.7,.059+t+L*.8,.056+t+L*.8,.055+t+L*.9,.058+t+L*1.2,.030+t])),pk=o.pocket!==0?bx([.205,.70,.0],[.017,.085,.068],.014,[0,0,.12]):null,fl=pk?bx([.2175,.767,.0],[.0125,.019,.071],.006,[0,0,.12]):null,by=o.cut??.185;
 return(x,y,z)=>{let d=b(x,y,z);if(d>.05)return Math.max(d,y-1.04);d-=fLegU(x,y,z)+fLegS(x,y,z);d=smax(d,-(x+.004*0)-.2,.01);if(pk){d=smin(d,pk(x,y,z)-.004*(ridge(y*22,z*18,3)-.4),.014);d=smin(d,fl(x,y,z),.004)}d=smax(d,y-1.045,.012);return smax(d,by-y,.014)}}
export function boots(o={}){const ax=AN[0],fz=z=>z,g=o.t||0,sole=U(.012,bx([ax+.002,.013,-.075],[.047+g,.013,.098],.012),bx([ax-.001,.014,.04],[.037+g,.014,.045],.012),bx([ax,.020,-.02],[.035+g,.010,.07],.008)),up=U(.03,lp([ax-.006,o.h??.25,.003],[ax,.07,.006],[.058+g,.054+g,.048+g]),el([ax,.05,.035],[.0385+g,.05,.047+g]),lp([ax,.065,-.02],[ax+.002,.042,-.12],[.043+g,.043+g,.040+g]),el([ax+.002,.045,-.128],[.0465+g,.032,.05]));
 const top=o.h??.25;return(x,y,z)=>{let d=up(x,y,z);const front=ss(.015,-.03,z);if(o.lace!==0&&d<.03){const k=y*.8-z*.6;d-=.0028*front*ss(.05,.01,Math.abs(x-ax)-.0)*(Math.sin(k*330)>.2?1:-.3)*ss(.06,.09,y)-.0012}d=smax(d,y-top,.008);d=smin(d,tor([ax-.006,top-.006,.003],.052+g,.0075)(x,y,z),.006);const s=sole(x,y,z)+(y<.012?.004*(Math.sin(z*190)>.3?1:0):0);return smin(Math.max(d,.012-y),s,.006)}}
/* equipamento */
export function carrier(o={}){const base=off(torS,o.t??.036),fr=bx([0,1.285,-.16],[.132,.148,.075],.03),bk=bx([0,1.285,.16],[.135,.16,.085],.03),cum=bx([0,1.195,0],[.3,.062,.3],.01),st=(x,y,z)=>{const q=Math.abs(x-(.098-.25*Math.max(0,y-1.46)))-.027;return Math.max(q,1.38-y)},pl=bx([0,1.287,-.128],[.118,.137,.022],.02,[.07,0,0]),pb=bx([0,1.29,.137],[.12,.148,.02],.02,[-.03,0,0]);
 return(x,y,z)=>{const b=base(x,y,z);let r=Math.min(fr(x,y,z),bk(x,y,z),cum(x,y,z)+(Math.abs(y-1.195)<.004?.004:0));r=Math.min(r,st(x,y,z));let d=smax(b,r,.012);d=smin(d,pl(x,y,z),.03);d=smin(d,pb(x,y,z),.03);return smax(d,Math.hypot(x*.9,(z-.008))<.2&&y>1.4?.079-Math.hypot(x,(z-.008)*1.02):-1,.012)}}
export const magPouch=(x,y,z,w=.036,h=.062,d=.017)=>{const a=bx([x,y,z],[w,h,d],.009),b=bx([x,y+h*.62,z-.003],[w+.001,h*.42,d+.001],.007),c=bx([x,y+h*.2,z-d-.004],[.011,h*.62,.0035],.003);return U(.003,a,b,c)};
export const belt=(y=.995,o=.034,h=.024)=>{const b=off(torS,o);return(x,yy,z)=>smax(b(x,yy,z),Math.abs(yy-y)-h,.008)};
export const box=(c,h,r=.008,rot)=>bx(c,h,r,rot);
export const pack=(o={})=>U(.02,bx([0,1.29,.245],[.135,.175,.062],.045),bx([0,1.2,.315],[.1,.085,.028],.024),bx([0,1.44,.24],[.12,.035,.065],.03),bx([.142,1.22,.24],[.018,.09,.045],.016));
export const straps=U(.004,lp([.085,1.5,.04],[.098,1.45,-.085],[.012],[0,1,.5],.6));
export const kneePad=U(.012,bx([KN[0]+.001,KN[1]-.0,-.088],[.054,.075,.018],.015,[-.06,0,0]),bx([KN[0]+.001,KN[1]+.005,-.102],[.036,.045,.014],.013,[-.06,0,0]));
export const kneeStrap=(()=>{const t=off(legS,.031);return(x,y,z)=>smax(t(x,y,z),Math.min(Math.abs(y-KN[1]-.055),Math.abs(y-KN[1]+.055))-.011,.004)})();
export const holster=U(.01,bx([.202,.86,.0],[.02,.075,.038],.014,[0,0,.1]),bx([.222,.905,-.004],[.013,.045,.022],.01,[0.1,0,.1]),bx([.205,.945,-.0],[.014,.03,.03],.01));
export const pouchSide=U(.006,bx([.185,1.03,.03],[.03,.05,.045],.014,[0,.1,0]),bx([.19,1.06,.03],[.031,.022,.047],.012,[0,.1,0]));
export const radio=U(.004,bx([.118,1.36,-.155],[.022,.05,.017],.007),cy([.128,1.47,-.15],.0042,.075));
export const headF=form;
/* capacete balístico de corte alto */
const ycut=z=>mix(mix(1.727,1.716,ss(-.09,-.03,z)),1.655,ss(.035,.1,z));
export const helmet=(o={})=>{const out=el([0,1.700,.012],[.1035,.118,.128]),inn=el([0,1.698,.012],[.093,.106,.117]),lip=el([0,1.70,-.012],[.106,.116,.124]);return(x,y,z)=>{let d=Math.max(out(x,y,z),-inn(x,y,z));d=smin(d,smax(lip(x,y,z),Math.abs(y-ycut(z)-.006)-.007+ss(-.06,.0,z)*.03,.004),.01);if(o.cut!==0)d=smax(d,ycut(z)-y,.005);return d}};
export const helmetGear=U(.004,bx([.1055,1.728,.012],[.005,.013,.052],.004,[.05,0,-.05]),bx([.109,1.728,.012],[.0045,.006,.044],.002,[.05,0,-.05]),bx([0,1.765,-.112],[.019,.021,.008],.004,[-.35,0,0]),bx([0,1.79,-.108],[.012,.01,.012],.004,[-.35,0,0]),bx([0,1.755,.137],[.034,.02,.007],.005,[.3,0,0]));
export const headset=U(.008,el([.092,1.664,.008],[.021,.042,.034],[.1,0,0]),el([.103,1.664,.008],[.012,.03,.024]),lp([.098,1.69,.008],[.104,1.735,.012],[.006]));
export const chin=U(.003,...[[[.0885,1.715,-.03],[.062,1.605,-.045]],[[.0885,1.70,.045],[.068,1.615,-.03]],[[.064,1.612,-.042],[0,1.568,-.072]]].map(([a,b])=>lp(a,b,[.0052],[1,0,0],.55)));
export const balaclava=(o={})=>{const b=U(.012,off(form,.006),off(headS,.0048),off(neckS,.008),el([0,1.652,-.098],[.02,.028,.017]),lp([.05,1.62,-.01],[.012,1.587,-.07],[.024,.021])),e=el([0,1.678,-.11],[.054,.0165,.06]);return(x,y,z)=>{let d=b(x,y,z)-.0028*(ridge(TX*15,y*40,z*15)-.4)*ss(1.64,1.55,y);if(o.open!==0)d=smax(d,-e(x,y,z),.006);return smax(d,1.462-y,.01)}};
export const goggles=()=>{const b=el([0,1.678,-.02],[.0845,.09,.0955]),R=bx([0,1.683,-.1],[.074,.0335,.07],.026),r=bx([0,1.684,-.1],[.063,.0235,.09],.02),ns=el([0,1.648,-.12],[.02,.022,.04]);return{frame:(x,y,z)=>{let d=smax(b(x,y,z)-.009,smax(R(x,y,z),-ns(x,y,z),.01),.007);d=smax(d,-r(x,y,z),.003);return d},lens:(x,y,z)=>smax(b(x,y,z)-.0062,smax(r(x,y,z)-.0015,-ns(x,y,z),.006),.002),strap:(x,y,z)=>smax(form(x,y,z)-(o=>o)(.0165),Math.max(Math.abs(y-1.69)-.0135,-z-.07),.003)}};
export const shell=(g,o,R,k=.01)=>(x,y,z)=>smax(g(x,y,z)-o,R(x,y,z),k);
export {SH,EL,WR,HP,KN,AN,u,f,pt,alongF,alongU,form,bump,wr,cran};
