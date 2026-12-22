// node tools/esculpir.mjs [operador...]  → assets/corpo/<operador>.bin
import {Worker,isMainThread,workerData} from 'node:worker_threads';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
import {MeshoptSimplifier as MS} from 'meshoptimizer';
import {skeleton,BI,P,D,FINGERS,SCALE} from '../src/corpo.js';import {mesh,grad,ss,clamp} from './sdf.mjs';import * as E from './esculturas.mjs';import {OPER} from './operadores.mjs';
const out=fileURLToPath(new URL('../assets/corpo/',import.meta.url));
if(isMainThread){const t=Date.now(),L=process.argv.slice(2).length?process.argv.slice(2):Object.keys(OPER);let i=0;const next=()=>new Promise((ok,no)=>{const op=L[i++];if(!op)return ok();new Worker(new URL(import.meta.url),{workerData:op}).on('error',no).on('exit',c=>c?no(Error(op+' falhou')):next().then(ok,no))});await Promise.all(Array.from({length:8},next));console.log('total',((Date.now()-t)/1000).toFixed(1)+'s')}
else await run(workerData);
async function run(op){await MS.ready;const t0=Date.now(),{W}=skeleton(),dot=(a,b)=>a[0]*b.x+a[1]*b.y+a[2]*b.z,sub=(x,y,z,p)=>[x-p.x,y-p.y,z-p.z],bis=(a,b)=>a.clone().add(b).normalize(),EB=bis(D.u,D.f),KB=bis(D.t,D.s);
 const FS=[0,1,2,3,4].map(i=>[0,1,2].map(j=>{const w=W['f'+i+j+'R'],d=P.sho.clone().set(0,-1,0).applyQuaternion(w.q);return{p:w.pos,d,l:FINGERS[i][3][j],r:FINGERS[i][4][j]}}));
 const weights=(X,y,z,L)=>{const x=Math.abs(X),s=X<0?'L':'R',w={},add=(n,v)=>{if(v>.002)w[n]=(w[n]||0)+v};
  if(L.bone){add(L.bone==='head'||/[LR]$/.test(L.bone)?L.bone:L.bone+s,1);return w}
  if(L.cape){const a=ss(1.5,1.38,y),b=ss(1.18,1.04,y),c=ss(.84,.70,y);add('chest',1-a);add('capa0',a*(1-b));add('capa1',a*b*(1-c));add('capa2',a*b*c);return w}
  let left=1;const au=dot(sub(x,y,z,P.sho),D.u),af=dot(sub(x,y,z,P.elb),D.f);
  if(!L.noArm){const dT=E.torS(x,y,z),dA=x>.4?-1:E.armS(x,y,z);const arm=(x>.36&&y>.94?1:ss(-.03,.03,dT-dA)*ss(-.055,.045,au)*(y>1.2||x>.265&&dA<dT-.01?1:0));if(arm>.002){left=1-arm;const e=ss(-.045,.045,dot(sub(x,y,z,P.elb),EB)),h=ss(-.022,.014,af-.255),tw=ss(.06,.2,af);add('uarm'+s,arm*(1-e));let fa=arm*e*(1-h);add('farm'+s,fa*(1-tw));add('ftw'+s,fa*tw);let H=arm*e*h;
    if(af>.255+.012){let bi=0,bd=1e9;for(let i=0;i<5;i++)for(const g of FS[i]){const q=sub(x,y,z,g.p),t=clamp(dot(q,g.d),0,g.l),d=Math.hypot(q[0]-g.d.x*t,q[1]-g.d.y*t,q[2]-g.d.z*t)-g.r;if(d<bd){bd=d;bi=i}}const g=FS[bi],c0=dot(sub(x,y,z,g[0].p),g[0].d),k0=bi?ss(-.009,.009,c0):ss(.0,.03,c0)*ss(.012,.002,bd),b1=g[0].d.clone().add(g[1].d).normalize(),b2=g[1].d.clone().add(g[2].d).normalize(),k1=ss(-.0055,.0055,dot(sub(x,y,z,g[1].p),b1)),k2=ss(-.005,.005,dot(sub(x,y,z,g[2].p),b2));add('f'+bi+'0'+s,H*k0*(1-k1));add('f'+bi+'1'+s,H*k0*k1*(1-k2));add('f'+bi+'2'+s,H*k0*k1*k2);H*=1-k0}add('hand'+s,H)}}
  if(left>.002){const lg=ss(-.05,.11,dot(sub(x,y,z,P.hip),D.t)+Math.max(0,.05-x)*.4);if(lg>.002&&y<1.0){const k=ss(-.052,.052,dot(sub(x,y,z,P.knee),KB)),ft=ss(.135,.065,y),to=ss(-.105,-.145,z),R=y<.7?(X>0?1:0):ss(-.03,.03,X);for(const[q,m]of[['R',R],['L',1-R]]){const v=left*lg*m;add('thigh'+q,v*(1-k));add('shin'+q,v*k*(1-ft));add('foot'+q,v*k*ft*(1-to));add('toe'+q,v*k*ft*to)}left*=1-lg}
   if(left>.002){const a=ss(.985,1.115,y),b=ss(1.13,1.30,y),c=ss(1.465,1.535,y),d=ss(1.555,1.625,y),cl=L.noHead?0:ss(.045,.16,x)*ss(1.33,1.44,y)*.8*(1-c);add('hips',left*(1-a));add('torso',left*a*(1-b));const ch=left*a*b*(1-c);add('clav'+s,ch*cl);add('chest',ch*(1-cl));add('neck',left*a*b*c*(1-d));add('head',left*a*b*c*d)}}
  return w};
 const layers=OPER[op]().filter(l=>l.n>0).map(l=>({...l,f:l.one?l.f:E.symm((x,y,z)=>l.f(x,y,z))}));
 const solid=layers.filter(l=>!['lens','visor','folha','fur','olho'].includes(l.s)),inB=(b,x,y,z,m)=>x>b[0]-m&&x<b[3]+m&&y>b[1]-m&&y<b[4]+m&&z>b[2]-m&&z<b[5]+m;
 const others=(x,y,z,me,cull)=>{let d=1;for(const l of solid)if(l!==me&&!(cull&&(l.bone==='shin'||l.bone==='farm'))&&inB(l.b,x,y,z,.02))d=Math.min(d,l.f(x,y,z));return d};
 const flip=M=>{for(let i=0;i<M.T.length;i+=3){const t=M.T[i+1];M.T[i+1]=M.T[i+2];M.T[i+2]=t}return M};
 const build=(l,cell,n,vm)=>{let fn=l.f,b=l.b;if(vm){const g=l.f;fn=(x,y,z)=>Math.max(g(x,y,z),.085-((x-P.sho.x)*D.u.x+(y-P.sho.y)*D.u.y+(z-P.sho.z)*D.u.z));b=[Math.max(b[0],.17),Math.max(b[1],.92),b[2],b[3],Math.min(b[4],1.5),Math.min(b[5],.14)]}
  let{P:V,T}=mesh(fn,b,cell);if(!T.length)return null;
  // descarta o que fica escondido embaixo de outras camadas
  const nv=V.length/3,hid=new Uint8Array(nv);for(let i=0;i<nv;i++)hid[i]=others(V[i*3],V[i*3+1],V[i*3+2],l,1)<-.0065?1:0;const K=[];for(let i=0;i<T.length;i+=3)if(!(hid[T[i]]&&hid[T[i+1]]&&hid[T[i+2]]))K.push(T[i],T[i+1],T[i+2]);if(!K.length)return null;T=new Uint32Array(K);
  const Nn=new Float32Array(nv*3),used=new Uint8Array(nv);for(const i of T)used[i]=1;const e=cell*.42;for(let i=0;i<nv;i++)if(used[i]){const g=grad(fn,V[i*3],V[i*3+1],V[i*3+2],e);Nn.set(g,i*3)}
  const simp=n=>{const goal=Math.min(T.length,n*3);const[I]=MS.simplifyWithAttributes(T,V,3,Nn,3,[.35,.35,.35],null,goal,.03,[]);return I};
  const lod=n=>{const I=simp(n),mp=new Map(),idx=new Uint16Array(I.length);let k=0;for(let i=0;i<I.length;i++){let q=mp.get(I[i]);if(q===undefined){q=k++;mp.set(I[i],q)}idx[i]=q}if(k>65535)throw Error('vértices demais em '+op+' '+l.s);const p=new Int16Array(k*3),nn=new Int8Array(k*4),jj=new Uint8Array(k*4),ww=new Uint8Array(k*4),c=new Uint8Array(k*4);
   for(const[o,q]of mp){const x=V[o*3],y=V[o*3+1],z=V[o*3+2],a=Nn[o*3],bb=Nn[o*3+1],d=Nn[o*3+2];p.set([x/SCALE,y/SCALE,z/SCALE].map(v=>clamp(Math.round(v),-32767,32767)),q*3);nn.set([a*127,bb*127,d*127].map(Math.round),q*4);
    let oc=0,wt=0;for(const[h,m]of[[.007,1],[.016,1],[.035,.85],[.07,.6],[.13,.4]]){const X=x+a*h,Y=y+bb*h,Z=z+d*h;oc+=clamp((h-Math.min(others(X,Y,Z,l),fn(X,Y,Z)))/h,0,1)*m;wt+=m}
    const cv=fn(x-a*.005,y-bb*.005,z-d*.005)+.005,h=.006,lap=(fn(x+h,y,z)+fn(x-h,y,z)+fn(x,y+h,z)+fn(x,y-h,z)+fn(x,y,z+h)+fn(x,y,z-h)-6*fn(x,y,z))/(h*h);const tn=l.tone?l.tone(Math.abs(x),y,z):0;c.set([clamp(255*(1-oc/wt*1.05),0,255),clamp(127+lap*.55,0,255),clamp(tn*255,0,255),0].map(Math.round),q*4);
    const W4=Object.entries(weights(x,y,z,l)).sort((a,b)=>b[1]-a[1]).slice(0,4),s=W4.reduce((s,v)=>s+v[1],0)||1;let r=255;W4.forEach(([n,v],i)=>{const u=i===W4.length-1?r:Math.min(r,Math.round(v/s*255));r-=u;jj[q*4+i]=BI[n];ww[q*4+i]=u})}
   return{p,n:nn,j:jj,w:ww,c,i:idx}};
  return{slot:l.s,a:lod(n),b:vm?null:lod(Math.max(60,n*.28|0))}};
 const R={corpo:[],longe:[],bracoR:[],bracoL:[]};
 for(const l of layers){const m=build(l,l.c,l.n);if(m){R.corpo.push({slot:m.slot,...m.a});R.longe.push({slot:m.slot,...m.b})}
  if(l.arm){const v=build(l,Math.min(l.c*.72,.0036),l.s==='glove'?9000:l.s==='cloth'?7000:4200,1);if(v){R.bracoR.push({slot:v.slot,...v.a});const a=v.a,p=a.p.slice(),n=a.n.slice(),j=a.j.slice(),i=a.i.slice(),d=BI.clavL-BI.clavR;for(let k=0;k<p.length;k+=3)p[k]*=-1;for(let k=0;k<n.length;k+=4)n[k]*=-1;for(let k=0;k<j.length;k++)if(a.w[k]&&j[k]>=BI.clavR&&j[k]<=BI.toeR)j[k]+=d;for(let k=0;k<i.length;k+=3){const t=i[k+1];i[k+1]=i[k+2];i[k+2]=t}R.bracoL.push({slot:v.slot,p,n,j,w:a.w,c:a.c,i})}}}
 // junta camadas do mesmo material para poupar chamadas de desenho
 const merge=A=>{const by={};for(const l of A)(by[l.slot]??=[]).push(l);return Object.entries(by).map(([slot,q])=>{const o={slot};for(const k of['p','n','j','w','c']){const C=q[0][k].constructor;let n=0;for(const l of q)n+=l[k].length;o[k]=new C(n);let at=0;for(const l of q){o[k].set(l[k],at);at+=l[k].length}}let n=0;for(const l of q)n+=l.i.length;const nv=o.p.length/3;if(nv>65535)throw Error('camada grande demais: '+slot);o.i=new Uint16Array(n);let at=0,bv=0;for(const l of q){for(let k=0;k<l.i.length;k++)o.i[at+k]=l.i[k]+bv;at+=l.i.length;bv+=l.p.length/3}return o})};
 const J={},bufs=[];let o=0;for(const g in R){R[g]=merge(R[g]);J[g]=R[g].map(l=>{const e={slot:l.slot};for(const k of['p','n','j','w','c','i']){const u=new Uint8Array(l[k].buffer,l[k].byteOffset,l[k].byteLength);o+=(4-o%4)%4;e[k]=[o,l[k].length];bufs.push([o,u]);o+=u.length}return e})}
 const h=Buffer.from(JSON.stringify(J));let st=4+h.length;st+=(4-st%4)%4;const F=Buffer.alloc(st+o);F.writeUInt32LE(h.length,0);h.copy(F,4);for(const[a,b]of bufs)F.set(b,st+a);fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+op+'.bin',F);
 const tri=g=>R[g].reduce((s,l)=>s+l.i.length/3,0)|0;console.log(op.padEnd(9),((Date.now()-t0)/1000).toFixed(1)+'s','perto',tri('corpo'),'longe',tri('longe'),'braço',tri('bracoR'),(F.length/1e6).toFixed(2)+'MB',R.corpo.map(l=>l.slot+':'+(l.i.length/3|0)).join(' '))}
