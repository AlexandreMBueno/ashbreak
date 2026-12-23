/* Síntese de efeitos amostra por amostra. Sem arquivos de áudio e sem dependência do navegador. */
export const SR=44100;
let sd=1;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+rnd()*(b-a),nz=()=>rnd()*2-1;
// filtro biquad
function bq(type,f,q=.707){const w=2*Math.PI*Math.min(f,SR*.45)/SR,c=Math.cos(w),a=Math.sin(w)/(2*q),n=1/(1+a);let b0,b1,b2;if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0}else if(type==='hp'){b0=(1+c)/2;b1=-1-c;b2=b0}else{b0=a;b1=0;b2=-a}b0*=n;b1*=n;b2*=n;const a1=-2*c*n,a2=(1-a)*n;let x1=0,x2=0,y1=0,y2=0;return x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}}
const norm=(chs,pk=.95)=>{let m=0;for(const c of chs)for(const v of c)m=Math.max(m,Math.abs(v));const k=pk/(m||1);for(const c of chs)for(let i=0;i<c.length;i++)c[i]*=k;return chs};
const fade=c=>{const n=Math.min(c.length,SR*.08|0);for(let i=0;i<n;i++)c[c.length-1-i]*=i/n;return c};
/* Disparo: onda de choque, gases em três bandas, soco grave, saturação, ferrolho, ecos e cauda difusa */
export const GUNS={
 ar:{T:1.5,hi:.016,mid:.05,lo:.12,hf:4200,sub:[105,46],subV:.9,drive:4.2,tail:.62,tv:.34,mech:.062,len:1.7,body:900},
 ak:{T:1.75,hi:.018,mid:.06,lo:.145,hf:3700,sub:[96,42],subV:1.05,drive:4.9,tail:.68,tv:.37,mech:.07,len:1.8,body:720},
 dmr:{T:1.85,hi:.02,mid:.066,lo:.17,hf:4000,sub:[94,38],subV:1.12,drive:5,tail:.95,tv:.44,mech:.068,len:2.3,body:760},
 smg45:{T:1.3,hi:.012,mid:.044,lo:.105,hf:3500,sub:[118,52],subV:.85,drive:3.6,tail:.44,tv:.26,mech:.06,len:1.3,body:820},
 smg:{T:1.05,hi:.011,mid:.034,lo:.08,hf:4600,sub:[140,62],subV:.62,drive:3.4,tail:.42,tv:.24,mech:.048,len:1.2,body:1150},
 shotgun:{T:2.7,hi:.024,mid:.095,lo:.22,hf:3000,sub:[78,33],subV:1.25,drive:5.4,tail:.85,tv:.42,mech:0,len:2.2,body:560},
 sniper:{T:2.2,hi:.026,mid:.085,lo:.24,hf:3900,sub:[84,32],subV:1.2,drive:5.6,tail:1.25,tv:.52,mech:0,len:3,body:680},
 lmg:{T:1.9,hi:.018,mid:.062,lo:.16,hf:3600,sub:[92,40],subV:1.05,drive:4.8,tail:.7,tv:.36,mech:.075,len:1.9,body:740},
 pistol:{T:1.2,hi:.013,mid:.042,lo:.09,hf:4300,sub:[128,58],subV:.7,drive:3.7,tail:.5,tv:.28,mech:.055,len:1.4,body:1050}};
export function gun(k,seed,far){
 const p=GUNS[k];sd=seed*7919+k.length*131+1;const n=p.len*SR|0,dn=.45*SR|0,dry=new Float32Array(dn),h=bq('hp',p.hf*rr(.94,1.06)),h2=bq('lp',11500),m=bq('bp',p.body*rr(.92,1.08),.55),m2=bq('bp',p.body*2.4,.7),l=bq('lp',240),T=p.T/1000;let ph=0;
 for(let i=0;i<dn;i++){const t=i/SR,a=nz(),b=nz();let s=0;
  if(t<T*6)s+=2.6*(1-t/T)*Math.exp(-1.6*t/T);const g=t-.0034;if(g>0&&g<T*8)s-=1.05*(1-g/(T*1.4))*Math.exp(-1.3*g/T);
  const at=Math.min(1,t/.0004);s+=at*(h2(h(a))*1.25*Math.exp(-t/p.hi)+m(b)*4.4*Math.exp(-t/p.mid)+m2(a)*2.9*Math.exp(-t/(p.mid*.7))+l(b)*2.7*Math.exp(-t/(p.lo*.7)));
  const f=p.sub[1]+(p.sub[0]-p.sub[1])*Math.exp(-t/.03);ph+=2*Math.PI*f/SR;s+=Math.sin(ph)*p.subV*.5*Math.min(1,t/.002)*Math.exp(-t/(p.lo*.42));
  dry[i]=Math.tanh(s*p.drive*.55)*Math.exp(-t/(p.lo*.95))}
 // ferrolho batendo
 if(p.mech&&!far)for(const[o,v]of[[p.mech*.55,.1],[p.mech,.15]]){const st=o*SR|0,F=[1750,2900,4300,6100].map(f=>f*rr(.95,1.05));for(let i=0;i<.05*SR&&st+i<dn;i++){const t=i/SR;let s=nz()*Math.exp(-t/.0022);F.forEach((f,j)=>s+=.5*Math.sin(6.283*f*t)*Math.exp(-t/(.009/(j*.5+1))));dry[st+i]+=s*v}}
 const ch=[0,1].map(()=>new Float32Array(n)),ec=[];for(let i=0;i<9;i++)ec.push([rr(.045,.42)*(p.tail+.5),rnd()]);ec.sort((a,b)=>a[0]-b[0]);
 ch.forEach((c,s)=>{const dl=far?bq('lp',1500):x=>x;if(far){for(let i=0;i<dn;i++)c[i]+=dl(dry[i])*.75}else c.set(dry);
  for(const[d,pan]of ec){const st=d*SR|0,lp=bq('lp',3600*Math.exp(-d*2.6)+320),g=.3*Math.exp(-d*3.1)*(s?pan:1-pan)*(far?1.7:1)*(p.tv/.34);for(let i=0;i<dn&&st+i<n;i++)c[st+i]+=lp(dry[i]*.6+dry[Math.max(0,i-(37+s*11))]*.4)*g}
  const a=bq('lp',2600),b=bq('lp',620),q=bq('bp',190,.6);for(let i=0;i<n;i++){const t=i/SR,x=nz(),r=1-Math.exp(-t/.028);c[i]+=r*p.tv*(far?1.5:1)*(a(x)*.42*Math.exp(-t/(p.tail*.2))+b(x)*1.05*Math.exp(-t/(p.tail*.42))+q(x)*1.5*Math.exp(-t/(p.tail*.62)))}fade(c)});
 return norm(ch)}
export function boom(seed){sd=seed*977;const n=3.4*SR|0;return norm([0,1].map(()=>{const c=new Float32Array(n),a=bq('lp',1900),b=bq('lp',280),h=bq('hp',2300),r=bq('lp',130);let ph=0;const deb=Array.from({length:46},()=>[rr(.15,1.9),rr(1400,5200),rr(.02,.09)]);for(let i=0;i<n;i++){const t=i/SR,x=nz();ph+=6.283*(26+70*Math.exp(-t/.09))/SR;let s=3.4*(1-t/.006)*Math.exp(-t/.0045)*(t<.05)+h(x)*1.4*Math.exp(-t/.05)+a(x)*3.2*Math.exp(-t/.19)+b(x)*6*Math.exp(-t/.5)+Math.sin(ph)*2*Math.exp(-t/.4);c[i]=Math.tanh(s*1.7)*Math.exp(-t/.9)+r(x)*2.4*Math.exp(-t/1.1)*(1-Math.exp(-t/.1))}
  for(const[d,f,v]of deb){const s=d*SR|0,q=bq('bp',f,3);for(let i=0;i<.03*SR&&s+i<n;i++)c[s+i]+=q(nz())*v*Math.exp(-i/SR/.007)*2}return fade(c)}))}
// batida metálica por modos ressonantes
function modal(len,F,dec,noise,nd,lpf=9000){const n=len*SR|0,c=new Float32Array(n),l=bq('lp',lpf),A=F.map((f,i)=>[f*rr(.97,1.03),rr(.5,1)/(1+i*.35),dec*rr(.6,1.2)/(1+i*.4)]);for(let i=0;i<n;i++){const t=i/SR;let s=nz()*noise*Math.exp(-t/nd);for(const[f,a,d]of A)s+=a*Math.sin(6.283*f*t)*Math.exp(-t/d);c[i]=l(s)}return c}
const mix=(len,parts)=>{const c=new Float32Array(len*SR|0);for(const[t,v,b]of parts){const s=t*SR|0;for(let i=0;i<b.length&&s+i<c.length;i++)c[s+i]+=b[i]*v}return norm([fade(c)],.8)};
const grains=(len,k,f0,f1,dec)=>{const c=new Float32Array(len*SR|0);for(let g=0;g<k;g++){const s=Math.pow(rnd(),1.7)*len*.75*SR|0,q=bq('bp',rr(f0,f1),1.6),v=rr(.25,1);for(let i=0;i<.018*SR&&s+i<c.length;i++)c[s+i]+=q(nz())*v*Math.exp(-i/SR/dec)}return c};
const thud=(f,d,v=1)=>{const n=d*5*SR|0,c=new Float32Array(n),l=bq('lp',f*4);for(let i=0;i<n;i++){const t=i/SR;c[i]=(Math.sin(6.283*f*t*(1+.5*Math.exp(-t/.01)))+l(nz())*1.6)*Math.exp(-t/d)*v}return c};
const brush=(len,f,v=1)=>{const n=len*SR|0,c=new Float32Array(n),b=bq('bp',f,.7);for(let i=0;i<n;i++)c[i]=b(nz())*Math.sin(Math.PI*i/n)**2*v*3;return c};
export const FOLEY={
 magout:()=>mix(.34,[[0,.7,modal(.06,[1300,2350,3900],.008,.9,.003)],[.03,.6,brush(.17,1900)],[.2,.35,modal(.07,[620,1100],.015,.5,.005,3500)]]),
 magin:()=>mix(.34,[[0,.45,brush(.09,1500)],[.09,1,modal(.09,[740,1480,2600,4100],.012,1.2,.004)],[.095,.9,thud(150,.02)],[.13,.45,modal(.05,[2300,3700],.007,.8,.002)]]),
 boltback:()=>mix(.26,[[0,.5,brush(.1,2600)],[.09,.95,modal(.08,[1900,3150,4700],.01,1.1,.003)]]),
 boltfwd:()=>mix(.24,[[0,1,modal(.1,[1200,2100,3600,5200],.014,1.4,.004)],[.005,.7,thud(190,.014)],[.035,.35,modal(.05,[2800,4400],.008,.4,.002)]]),
 pump:()=>mix(.5,[[0,.7,brush(.09,1300)],[.08,1,modal(.09,[820,1700,2900],.013,1.3,.004)],[.24,.6,brush(.08,1700)],[.31,1,modal(.1,[1050,2200,3700],.013,1.4,.004)],[.31,.7,thud(160,.02)]]),
 shell:()=>mix(.2,[[0,.6,modal(.06,[900,1700],.008,.8,.003,4500)],[.05,.8,modal(.07,[1400,2500],.009,1,.003)]]),
 dry:()=>mix(.09,[[0,1,modal(.06,[2500,4100,5600],.005,.8,.0015)]]),
 casing:()=>mix(.4,[[0,.8,modal(.12,[4300,6900,9100],.028,.2,.001,14000)],[.13,.45,modal(.1,[4500,7100],.02,.2,.001,14000)],[.22,.25,modal(.08,[4400,7000],.016,.1,.001,14000)]]),
 concreto:()=>mix(.2,[[0,1,thud(82,.02)],[0,.75,grains(.15,12,1400,5200,.004)],[.04,.35,brush(.09,2600)]]),
 metal:()=>mix(.38,[[0,.9,thud(98,.02)],[0,.75,modal(.34,[212,388,561,934,1490],.075,.5,.006,4200)],[.02,.2,grains(.1,5,2000,5000,.003)]]),
 madeira:()=>mix(.2,[[0,1,thud(118,.024)],[0,.45,modal(.12,[270,460,810],.02,.4,.005,2600)]]),
 neve:()=>mix(.26,[[0,.35,thud(72,.02)],[0,1,grains(.23,60,1500,4200,.005)]]),
 hit_concreto:()=>mix(.4,[[0,1,modal(.05,[1900,3300],.005,2,.007,7000)],[.02,.55,grains(.34,18,1800,6000,.005)]]),
 hit_metal:()=>mix(.55,[[0,1,modal(.5,[1130,2470,3910,5630],.085,1.6,.004,11000)]]),
 hit_madeira:()=>mix(.22,[[0,1,modal(.12,[430,890,1500],.012,1.9,.008,3800)],[.02,.3,grains(.12,8,1200,3600,.004)]]),
 hit_neve:()=>mix(.2,[[0,.8,thud(120,.018)],[0,.8,grains(.16,22,1200,3800,.005)]]),
 corpo:()=>mix(.2,[[0,1,thud(105,.022)],[0,.6,brush(.07,900)]]),
 queda:()=>mix(.75,[[0,1,thud(66,.045)],[.02,.5,brush(.2,700)],[.24,.7,thud(80,.03)],[.26,.35,modal(.12,[900,1700,2600],.012,.8,.004)],[.4,.25,brush(.2,1100)]]),
 roupa:()=>mix(.2,[[0,1,brush(.16,1500)],[.03,.5,brush(.12,3200)]]),
 seringa:()=>mix(.6,[[0,.7,modal(.05,[2600,4100],.006,.6,.002)],[.12,.9,brush(.3,5200)],[.44,.8,modal(.06,[900,1700],.01,.8,.003)]]),
 vidro:()=>mix(.7,[[0,1,modal(.3,[3100,4700,6300,8200],.03,1.6,.006,14000)],[.02,.8,grains(.5,34,3200,9000,.004)],[.1,.4,modal(.2,[4200,5900,7400],.03,.3,.003,14000)]]),
 gota:()=>mix(.12,[[0,1,modal(.1,[1450,2300],.012,.05,.002,5000)]]),
 estalo:()=>mix(.12,[[0,1,grains(.09,5,900,4800,.004)]])};
export function makeAll(){const o={g:{},gf:{},f:{}};for(const k in GUNS){o.g[k]=[1,2,3].map(s=>gun(k,s,false));o.gf[k]=[gun(k,5,true)]}o.boom=[boom(3),boom(8)];sd=4242;for(const k in FOLEY)o.f[k]=(/^(concreto|metal|madeira|neve|hit|estalo)/.test(k)?[1,2,3,4]:[1,2]).map(()=>FOLEY[k]());return o}
