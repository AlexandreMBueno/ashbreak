export const G={time:0,state:'menu',world:null,player:null,bots:[],fx:null,audio:null,ui:null,timeU:{value:0}};
export const PRESETS={
 baixo:{scale:.7,shadows:0,bloom:.5,lights:3,aa:0,weather:.35,particles:.5,mist:false,tex:1},
 medio:{scale:.85,shadows:1,bloom:.7,lights:5,aa:0,weather:.7,particles:.8,mist:true,tex:4},
 alto:{scale:1,shadows:2,bloom:.8,lights:9,aa:2,weather:1,particles:1,mist:true,tex:8},
 ultra:{scale:1.25,shadows:3,bloom:.9,lights:14,aa:4,weather:1,particles:1.4,mist:true,tex:16}};
export const DEFAULT_KEYS={frente:'KeyW',tras:'KeyS',esquerda:'KeyA',direita:'KeyD',correr:'ShiftLeft',pular:'Space',agachar:'KeyC',deitar:'KeyZ',recarregar:'KeyR',granada:'KeyG',tatica:'KeyQ',faca:'KeyV',arma1:'Digit1',arma2:'Digit2',serie1:'Digit3',serie2:'Digit4',serie3:'Digit5',inspecionar:'KeyI',placar:'Tab'};
export const KEY_LABELS={frente:'Andar para frente',tras:'Andar para trás',esquerda:'Esquerda',direita:'Direita',correr:'Correr (2 toques: disparada) / prender o ar',pular:'Pular / escalar / levantar',agachar:'Agachar (correndo: deslizar)',deitar:'Deitar (correndo: mergulhar)',recarregar:'Recarregar',granada:'Granada letal',tatica:'Granada tática',faca:'Golpe corpo a corpo',arma1:'Arma principal',arma2:'Arma secundária',serie1:'Recompensa 3 baixas',serie2:'Recompensa 5 baixas',serie3:'Recompensa 8 baixas',inspecionar:'Inspecionar arma',placar:'Placar'};
const DEF={v:4,hora:{},clima:{},preset:'alto',...PRESETS.alto,dynRes:true,fogAmt:1,bright:1,fov:80,showFps:true,shake:1,
 master:.8,music:.5,sfx:.9,amb:.6,sens:1,adsSens:.8,invert:false,adsToggle:false,keys:{...DEFAULT_KEYS},
 map:'viaduto',mode:'solo',diff:1,limit:30,minutes:10,primary:'brasa',secondary:'sagui',
 weaponSkins:{},op:'lobo',opSkin:'original',cross:'#d8e6e2'};
let s={};try{s=JSON.parse(localStorage.getItem('gridfall')||localStorage.getItem('curto-circuito')||'{}')}catch{}
if(s.v!==4)for(const k of['op','opSkin','weaponSkins'])delete s[k];
export const FIRST=!s.preset;
export const S={...DEF,...s,v:4,hora:{...(s.hora||{})},clima:{...(s.clima||{})},keys:{...DEFAULT_KEYS,...(s.keys||{})},weaponSkins:{brasa:'fabrica',kova:'fabrica',vespa:'fabrica',trovao:'fabrica',garoa:'fabrica',jequi:'fabrica',sagui:'fabrica',...(s.weaponSkins||{})}};
export const save=()=>{try{localStorage.setItem('gridfall',JSON.stringify(S))}catch{}};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
