// Escultura por campos de distância: formas orgânicas que se fundem, viradas em malha por surface nets
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export const smin=(a,b,k)=>{if(k<=0)return a<b?a:b;const h=Math.max(k-Math.abs(a-b),0)/k;return(a<b?a:b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const B=(f,x,y,z,r)=>{f.b=[x,y,z,r];return f};
export const rotM=(rx=0,ry=0,rz=0)=>{const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);return[c*e,-c*f,d,a*f+b*e*d,a*e-b*f*d,-b*c,b*f-a*e*d,b*e+a*f*d,a*c]};
// inverso aplicado: ponto do mundo para o eixo da peça
const loc=(c,rot)=>{if(!rot)return null;const m=rotM(...rot);return m};
export const el=(c,r,rot)=>{const m=loc(c,rot),[X,Y,Z]=c,[a,b,e]=r,M=Math.max(a,b,e),mi=Math.min(a,b,e);return B((x,y,z)=>{x-=X;y-=Y;z-=Z;if(m){const u=m[0]*x+m[3]*y+m[6]*z,v=m[1]*x+m[4]*y+m[7]*z,w=m[2]*x+m[5]*y+m[8]*z;x=u;y=v;z=w}const p=x/a,q=y/b,s=z/e,k0=Math.sqrt(p*p+q*q+s*s),k1=Math.sqrt(p*p/a/a+q*q/b/b+s*s/e/e);return k1<1e-6?-mi:k0*(k0-1)/k1},X,Y,Z,M)};
export const bx=(c,h,r=.005,rot)=>{const m=loc(c,rot),[X,Y,Z]=c,[a,b,e]=h;return B((x,y,z)=>{x-=X;y-=Y;z-=Z;if(m){const u=m[0]*x+m[3]*y+m[6]*z,v=m[1]*x+m[4]*y+m[7]*z,w=m[2]*x+m[5]*y+m[8]*z;x=u;y=v;z=w}const p=Math.abs(x)-a+r,q=Math.abs(y)-b+r,s=Math.abs(z)-e+r;return Math.sqrt(Math.max(p,0)**2+Math.max(q,0)**2+Math.max(s,0)**2)+Math.min(Math.max(p,q,s),0)-r},X,Y,Z,hyp(a,b,e))};
export const cy=(c,R,h,r=.003,rot)=>{const m=loc(c,rot),[X,Y,Z]=c;return B((x,y,z)=>{x-=X;y-=Y;z-=Z;if(m){const u=m[0]*x+m[3]*y+m[6]*z,v=m[1]*x+m[4]*y+m[7]*z,w=m[2]*x+m[5]*y+m[8]*z;x=u;y=v;z=w}const p=Math.sqrt(x*x+z*z)-R+r,q=Math.abs(y)-h+r;return Math.sqrt(Math.max(p,0)**2+Math.max(q,0)**2)+Math.min(Math.max(p,q),0)-r},X,Y,Z,hyp(R,h))};
export const tor=(c,R,r,rot,sx=1,sz=1)=>{const m=loc(c,rot),[X,Y,Z]=c;return B((x,y,z)=>{x-=X;y-=Y;z-=Z;if(m){const u=m[0]*x+m[3]*y+m[6]*z,v=m[1]*x+m[4]*y+m[7]*z,w=m[2]*x+m[5]*y+m[8]*z;x=u;y=v;z=w}const p=(Math.sqrt(x*x/sx/sx+z*z/sz/sz)-R)*Math.min(sx,sz);return Math.sqrt(p*p+y*y)-r},X,Y,Z,R*Math.max(sx,sz)+r)};
// cápsula com raio variável ao longo do comprimento; n,s achatam numa direção
export const lp=(a,b,R,n,s=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L2=dx*dx+dy*dy+dz*dz,N=R.length-1,M=Math.max(...R);return B((x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],t=clamp((px*dx+py*dy+pz*dz)/L2,0,1);let u=px-dx*t,v=py-dy*t,w=pz-dz*t;if(n){const k=(u*n[0]+v*n[1]+w*n[2])*(1/s-1);u+=n[0]*k;v+=n[1]*k;w+=n[2]*k}const f=t*N,i=Math.min(N-1,f|0),e=f-i;return(Math.sqrt(u*u+v*v+w*w)-(N?mix(R[i],R[i+1],e*e*(3-2*e)):R[0]))*(s<1?s**.5:1)},a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,Math.sqrt(L2)/2+M*Math.max(1,s))};
export const U=(k,...fs)=>{fs=fs.flat().filter(Boolean);return(x,y,z)=>{let d=1e3;for(let i=0;i<fs.length;i++){const f=fs[i],b=f.b;if(b){const q=x-b[0],e=y-b[1],h=z-b[2],m=Math.sqrt(q*q+e*e+h*h)-b[3];if(m>d+k)continue}d=smin(d,f(x,y,z),k)}return d}};
export const S=(k,a,b)=>(x,y,z)=>smax(a(x,y,z),-b(x,y,z),k),I=(k,a,b)=>(x,y,z)=>smax(a(x,y,z),b(x,y,z),k),off=(f,o)=>(x,y,z)=>f(x,y,z)-o,sym=f=>(x,y,z)=>f(x<0?-x:x,y,z);
/* ruído */
const H=new Float32Array(4096);{let a=1234567;for(let i=0;i<4096;i++){a=Math.imul(a^a>>>15,2246822519)+0x9e3779b9|0;H[i]=((a^a>>>13)>>>0)/4294967296}}
const hh=(i,j,k)=>H[(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791))>>>7&4095];
export const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const L=(p,q,t)=>p+(q-p)*t;return L(L(L(hh(i,j,k),hh(i+1,j,k),a),L(hh(i,j+1,k),hh(i+1,j+1,k),a),b),L(L(hh(i,j,k+1),hh(i+1,j,k+1),a),L(hh(i,j+1,k+1),hh(i+1,j+1,k+1),a),b),c)};
export const ridge=(x,y,z)=>{const n=1-Math.abs(noise(x,y,z)*2-1);return n*n};
export const fbm=(x,y,z)=>noise(x,y,z)*.6+noise(x*2.1+5,y*2.1,z*2.1)*.4;
/* malha */
export function mesh(f,[x0,y0,z0,x1,y1,z1],c){
 const nx=Math.ceil((x1-x0)/c)+2,ny=Math.ceil((y1-y0)/c)+2,nz=Math.ceil((z1-z0)/c)+2,G=new Float32Array(nx*ny*nz),K=8,act=[],hd=c*K*.866*1.95+.012,id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k+=K)for(let j=0;j<ny;j+=K)for(let i=0;i<nx;i+=K){const d=f(x0+(i+K/2)*c,y0+(j+K/2)*c,z0+(k+K/2)*c),on=Math.abs(d)<hd;if(on)act.push([i,j,k]);for(let r=k;r<Math.min(nz,k+K);r++)for(let q=j;q<Math.min(ny,j+K);q++){let o=id(i,q,r);for(let p=i;p<Math.min(nx,i+K);p++,o++)G[o]=on?f(x0+p*c,y0+q*c,z0+r*c):d}}
 const VI=new Int32Array(nx*ny*nz).fill(-1),P=[],T=[];
 const cell=(i,j,k)=>{if(i<0||j<0||k<0||i>=nx-1||j>=ny-1||k>=nz-1)return;const o=id(i,j,k);if(VI[o]>=0)return;const v=[G[o],G[o+1],G[o+nx],G[o+nx+1],G[o+nx*ny],G[o+nx*ny+1],G[o+nx*ny+nx],G[o+nx*ny+nx+1]];let m=0;for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)return;let sx=0,sy=0,sz=0,n=0;for(const[a,b]of EDG){const p=v[a],q=v[b];if(p<0===q<0)continue;const t=p/(p-q);sx+=(a&1)+((b&1)-(a&1))*t;sy+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;sz+=(a>>2)+((b>>2)-(a>>2))*t;n++}VI[o]=P.length/3;P.push(x0+(i+sx/n)*c,y0+(j+sy/n)*c,z0+(k+sz/n)*c)};
 for(const[i,j,k]of act)for(let r=k-1;r<k+K;r++)for(let q=j-1;q<j+K;q++)for(let p=i-1;p<i+K;p++)cell(p,q,r);
 const quad=(a,b,d,e,fl)=>{if(a<0||b<0||d<0||e<0)return;fl?T.push(a,d,b,a,e,d):T.push(a,b,d,a,d,e)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k);if(VI[o]<0)continue;const g=G[o]<0;
  if(g!==G[o+1]<0)quad(VI[o],VI[o-nx],VI[o-nx-nx*ny],VI[o-nx*ny],!g);
  if(g!==G[o+nx]<0)quad(VI[o],VI[o-nx*ny],VI[o-1-nx*ny],VI[o-1],!g);
  if(g!==G[o+nx*ny]<0)quad(VI[o],VI[o-1],VI[o-1-nx],VI[o-nx],!g)}
 // puxa os vértices para a superfície exata
 const e=c*.3;for(let r=0;r<2;r++)for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],d=f(x,y,z),gx=f(x+e,y,z)-d,gy=f(x,y+e,z)-d,gz=f(x,y,z+e)-d,l=gx*gx+gy*gy+gz*gz;if(l<1e-12)continue;const m=clamp(d*e/l*.8,-c*4,c*4),s=clamp(d*e/l,-1e9,1e9);const L=Math.sqrt(l),w=clamp(d/(L/e),-c*.6,c*.6);P[i]-=gx/L*w;P[i+1]-=gy/L*w;P[i+2]-=gz/L*w}
 return{P:new Float32Array(P),T:new Uint32Array(T)}}
const EDG=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
export const grad=(f,x,y,z,e=.0016)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.sqrt(a*a+b*b+c*c)||1;return[a/l,b/l,c/l]};
