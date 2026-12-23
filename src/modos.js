import * as THREE from 'three';
import {G,S,clamp,damp} from './state.js';
/* Regras de cada modo: times, placar, zonas e rodadas */
export const MODOS={
 tdm:{n:'Mata-mata em equipe',d:'4 contra 4. Cada baixa vale um ponto para o time.',time:1},
 dom:{n:'Dominação',d:'4 contra 4. Tome as zonas A, B e C e segure: cada uma rende pontos sem parar.',time:1},
 elim:{n:'Eliminação tática',d:'4 contra 4 em rodadas curtas, sem voltar depois de morrer. Ganha quem vencer 4 rodadas.',time:1},
 solo:{n:'Você contra 5',d:'Sozinho contra cinco bots.'},
 ffa:{n:'Todos contra todos',d:'Cada um por si.'}};
export const times=()=>!!MODOS[S.mode]?.time;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),COR=[0x4ab4ff,0xff5040,0xd8d4c8];
export const alvo=()=>S.mode==='elim'?4:S.mode==='dom'?S.limit*5:S.limit;
// times dos bots: nos modos em equipe, 3 aliados e 4 inimigos
export const escalar=()=>times()?[0,0,0,1,1,1,1]:S.mode==='ffa'?[1,2,3,4,5]:[1,1,1,1,1];
export function montar(){G.sc=[0,0];G.freeze=5;G.seg=0;G.rod={n:1,fase:'luta',t:0};limparZonas();G.zonas=[];if(S.mode==='dom')zonas();if(S.mode==='elim'){G.rod={n:1,fase:'prep',t:5}}}
function limparZonas(){for(const z of G.zonas||[])z.m.parent?.remove(z.m)}
// três zonas em lugares abertos, espalhadas pelo lado mais comprido do mapa
function zonas(){const b=G.mapDef.bounds,N=G.world.good,ax=b.x1-b.x0>=b.z1-b.z0?'x':'z',o=ax==='x'?'z':'x',L=b[ax+'1']-b[ax+'0'];
 const livre=n=>{let k=0;for(const m of n.viz||=N.filter(m=>Math.abs(m.y-n.y)<.5&&Math.hypot(m.x-n.x,m.z-n.z)<3.2))k++;return k};
 for(const[i,f]of[.2,.5,.8].entries()){const t={[ax]:b[ax+'0']+L*f,[o]:(b[o+'0']+b[o+'1'])/2},c=N.filter(n=>Math.abs(n[ax]-t[ax])<L*.11&&Math.abs(n[o]-t[o])<12);let best=N[0],bs=-1e9;for(const n of c){const s=livre(n)*1-Math.hypot(n.x-t.x,n.z-t.z)*.8;if(s>bs){bs=s;best=n}}
  const m=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:COR[2],transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),r=new THREE.Mesh(new THREE.RingGeometry(3.3,3.5,56).rotateX(-Math.PI/2),mat);r.position.y=.06;
  const c2=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,1.1,48,1,true),new THREE.ShaderMaterial({uniforms:{c:{value:mat.color}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float h;void main(){float a=1.-h;gl_FragColor=vec4(c*a*a*.14,1.);}'}));c2.position.y=.6;m.add(r,c2);m.position.set(best.x,best.y,best.z);G.scene.add(m);
  G.zonas.push({k:'ABC'[i],pos:V(best.x,best.y,best.z),own:-1,p:0,by:-1,m,mat,nos:N.filter(n=>Math.abs(n.y-best.y)<1&&Math.hypot(n.x-best.x,n.z-best.z)<3)})}}
const vivos=t=>[G.player,...G.bots].filter(a=>a.team===t&&!a.dead);
export function baixa(t,by){if(by&&by!==t&&S.mode==='tdm'&&by.team!==t.team)G.sc[by.team]++}
export function atualizar(dt){if(G.over)return;G.freeze=Math.max(0,(G.freeze||0)-dt);
 // contagem antes da partida e de cada rodada: um número grande e um bipe por segundo
 const s=Math.ceil(G.freeze);if(s!==G.seg){G.seg=s;G.ui.conta(s,S.mode==='elim'?`A rodada ${G.rod.n} começa em`:'A partida começa em');if(s)G.audio.jingle('conta');else if(S.mode!=='elim'){G.ui.medal('COMEÇOU!');G.audio.jingle('streak')}}
 if(S.mode==='dom'){for(const z of G.zonas){const n=[0,0];for(const a of[G.player,...G.bots])if(!a.dead&&Math.abs(a.pos.y-z.pos.y)<2.2&&Math.hypot(a.pos.x-z.pos.x,a.pos.z-z.pos.z)<3.5)n[a.team]++;z.n=n;const dono=n[0]&&!n[1]?0:n[1]&&!n[0]?1:-1;z.disp=n[0]&&n[1];
   if(dono>=0&&dono!==z.own){if(z.by!==dono){z.p-=dt*.5;if(z.p<=0){z.p=0;z.by=dono}}else{z.p+=dt*.2*Math.min(3,.7+n[dono]*.5);if(z.p>=1){z.p=0;z.own=dono;const meu=dono===0;G.audio.jingle(meu?'zona':'perda');G.ui.medal(meu?`ZONA ${z.k} DOMINADA`:`PERDEMOS A ZONA ${z.k}`);if(meu&&n[0]&&!G.player.dead&&Math.hypot(G.player.pos.x-z.pos.x,G.player.pos.z-z.pos.z)<3.5){G.player.score+=200;G.addXP(200);G.ui.pop('ZONA +200')}}}}else if(dono<0&&!z.disp)z.p=Math.max(0,z.p-dt*.15);
   z.mat.color.lerp(new THREE.Color(COR[z.own<0?2:z.own]),1-Math.exp(-5*dt));z.mat.opacity=z.disp?.25+.2*Math.sin(G.time*9):.4}
  G.dt2=(G.dt2||0)-dt;if(G.dt2<=0){G.dt2=1.6;for(const z of G.zonas)if(z.own>=0)G.sc[z.own]++;G.checkEnd()}}
 if(S.mode==='elim'){const R=G.rod;R.t-=dt;if(R.fase==='prep'){if(R.t<=0){R.fase='luta';R.t=110;G.ui.medal(`RODADA ${R.n}`);G.audio.jingle('streak')}}
  else if(R.fase==='luta'){const a=vivos(0).length,c=vivos(1).length;if(!a||!c||R.t<=0){const w=a===c?-1:a>c?0:1;if(w>=0)G.sc[w]++;R.fase='fim';R.t=4;G.ui.medal(w<0?'RODADA EMPATADA':w===0?'RODADA VENCIDA':'RODADA PERDIDA');G.audio.jingle(w===0?'zona':'perda');G.checkEnd()}}
  else if(R.t<=0){R.n++;R.fase='prep';R.t=4;G.freeze=4;for(const l of['nades','minas','fumos','fogos']){for(const n of G[l]||[])if(n.m)G.scene.remove(n.m);G[l]=[]}for(const b of G.bots)b.pos.set(0,-80,0);G.player.spawn();for(const b of G.bots)b.spawn();G.ui.medal(`RODADA ${R.n}`)}}}
export const relogio=()=>S.mode==='elim'?Math.max(0,G.rod.t):Math.max(0,G.left);
// placar: [meu, deles, rótulo meu, rótulo deles]
export function placar(){const p=G.player;if(times())return[G.sc[0],G.sc[1],'ALIADOS','INIMIGOS'];const o=S.mode==='solo'?G.bots.reduce((s,b)=>s+b.kills,0):Math.max(...G.bots.map(b=>b.kills));return[p.kills,o,'VOCÊ',S.mode==='solo'?'BOTS':'LÍDER']}
// objetivo dos bots em cada modo; null = comportamento padrão
export function objetivo(b){if(S.mode!=='dom'||Math.random()<.12)return null;const c=G.zonas.map(z=>({z,s:Math.hypot(z.pos.x-b.pos.x,z.pos.z-b.pos.z)*(z.own===b.team?2.6:1)+Math.random()*22})).sort((x,y)=>x.s-y.s)[0].z;return c.nos[Math.random()*c.nos.length|0]||null}
