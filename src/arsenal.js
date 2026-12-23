import {S} from './state.js';
import {WEAPONS} from './weapons.js';
/* Acessórios, equipamentos e classes. Cada acessório multiplica (ou troca) números da ficha da arma. */
export const SLOTS={mira:'Mira',pente:'Carregador',boca:'Ponta do cano',punho:'Empunhadura'};
export const ACESS={
 mira:{padrao:{n:'De fábrica',d:'A mira que vem com a arma.'},reflex:{n:'Ponto vermelho',d:'Janela aberta e limpa. Mira 5% mais rápido.',adsT:.95},holo:{n:'Holográfica',d:'Retículo em anel e um pouco mais de zoom.',zoomA:.15},luneta:{n:'Luneta 2,5x',d:'Zoom para longe. Mira 18% mais devagar.',zoom:2.5,adsT:1.18},longa:{n:'Luneta 8x',d:'O dobro do zoom. Mira 15% mais devagar.',zoom:7.6,adsT:1.15}},
 pente:{padrao:{n:'De fábrica',d:'Capacidade normal.'},estendido:{n:'Estendido',d:'40% mais balas. Recarrega 12% mais devagar.',mag:1.4,reload:1.12},rapido:{n:'Troca rápida',d:'Recarrega 28% mais rápido.',reload:.72}},
 boca:{padrao:{n:'De fábrica',d:'Cano original.'},silenciador:{n:'Silenciador',d:'Tiro abafado, sem clarão e ouvido só de perto. Alcance 15% menor.',rng:.85,sil:1},compensador:{n:'Compensador',d:'Sobe 24% menos.',kx:.76}},
 punho:{padrao:{n:'De fábrica',d:'Sem empunhadura extra.'},saque:{n:'Saque rápido',d:'Mira 32% mais rápido.',adsT:.68},vertical:{n:'Vertical',d:'Balança 45% menos para os lados e sobe 10% menos.',ky:.55,kx:.9},laser:{n:'Laser',d:'Tiro sem mirar 35% mais preciso.',spread:.65}}};
const FORA={garoa:{mira:['padrao','longa'],punho:['padrao','laser']},mako:{mira:['padrao','reflex','luneta'],punho:['padrao','laser']},vespa:{mira:['padrao','holo','luneta']},caiman:{mira:['padrao','reflex','luneta']},sabia:{mira:['padrao','reflex','holo']},trovao:{boca:['padrao','compensador'],mira:['padrao','reflex','holo']},sagui:{mira:['padrao','reflex'],punho:['padrao','saque','laser']},zagaia:{mira:['padrao','reflex'],punho:['padrao','saque','laser']}};
export const opcoes=(id,sl)=>Object.keys(ACESS[sl]).filter(k=>FORA[id]?.[sl]?FORA[id][sl].includes(k):k!=='longa');
export const montagem=id=>{const a=S.att[id]||{},o={};for(const s in SLOTS)o[s]=opcoes(id,s).includes(a[s])?a[s]:'padrao';return o};
// ficha final da arma com os acessórios e a classe do operador
export function ficha(id,att=montagem(id),op=S.op){const w={...WEAPONS[id]},P=CLASSE[op]?.p||{};w.kick=[...w.kick];w.rng=[...w.rng];w.dmg=[...w.dmg];
 for(const s in SLOTS){const a=ACESS[s][att[s]]||{};if(a.adsT)w.adsT*=a.adsT;if(a.zoom)w.zoom=a.zoom;if(a.zoomA)w.zoom+=a.zoomA;if(a.mag)w.mag=Math.round(w.mag*a.mag);if(a.reload)w.reload*=a.reload;if(a.rng)w.rng=w.rng.map(v=>v*a.rng);if(a.kx)w.kick[0]*=a.kx;if(a.ky)w.kick[1]*=a.ky;if(a.spread)w.spread*=a.spread;if(a.sil)w.sil=1}
 if(P.reload)w.reload*=P.reload;if(P.recuo)w.kick=w.kick.map(v=>v*P.recuo);if(P.adsT)w.adsT*=P.adsT;if(P.mun)w.res=Math.round(w.res*P.mun);return w}
/* cada operador é uma classe: habilidade passiva (p), arma e equipamentos sugeridos */
export const CLASSE={
 lobo:{n:'Assalto',d:'Leva 1 granada letal a mais e recarrega 12% mais rápido.',p:{letal:1,reload:.88},arma:'brasa',let:'frag',tat:'pulso'},
 nevasca:{n:'Atirador de precisão',d:'Prende o ar pelo dobro do tempo e tem 20% menos recuo.',p:{ar:2,recuo:.8},arma:'sabia',let:'mina',tat:'fumaca'},
 onca:{n:'Batedor',d:'Anda 8% mais rápido e seus passos quase não fazem barulho.',p:{move:1.08,passo:.35},arma:'vespa',let:'molotov',tat:'sensor'},
 miragem:{n:'Médico',d:'A vida volta em metade do tempo e leva 1 estimulante a mais.',p:{cura:2,estim:1},arma:'caiman',let:'frag',tat:'estim'},
 vetor:{n:'Engenheiro',d:'Radar próprio: mostra os inimigos por 3 s a cada 20 s.',p:{radar:20},arma:'mako',let:'mina',tat:'sensor'},
 vulto:{n:'Infiltrador',d:'Os inimigos demoram mais para te notar e você mira 12% mais rápido.',p:{furtivo:.68,adsT:.88},arma:'mako',let:'molotov',tat:'fumaca'},
 tita:{n:'Sentinela',d:'Blindagem: 35 de vida a mais, mas anda 6% mais devagar.',p:{vida:35,move:.94},arma:'jequi',let:'mina',tat:'pulso'},
 enxofre:{n:'Suporte',d:'Carrega 60% mais munição e o fogo não te fere.',p:{mun:1.6,fogo:1},arma:'jequi',let:'molotov',tat:'fumaca'},
 carcara:{n:'Caçador',d:'Cada baixa devolve 35 de vida e a mira levanta 6% mais rápido.',p:{sede:35,adsT:.94},arma:'kova',let:'frag',tat:'sensor'},
 mare:{n:'Fuzileiro naval',d:'Explosões tiram metade da vida e leva 1 granada letal a mais.',p:{blast:.5,letal:1},arma:'caiman',let:'frag',tat:'pulso'}};
export const LETAL={frag:{n:'Fragmentação',q:2,d:'Segure para preparar, solte para jogar. Explode em 2 segundos.'},molotov:{n:'Incendiária',q:2,d:'Cobre o chão de fogo por 7 segundos.'},mina:{n:'Mina de proximidade',q:2,d:'Cole no chão. Explode quando um inimigo chega perto.'}};
export const TATICO={pulso:{n:'Pulso',q:2,d:'Atordoa e cega quem estiver por perto.'},fumaca:{n:'Fumaça',q:2,d:'Cortina por 11 segundos. Ninguém enxerga através dela.'},sensor:{n:'Sensor',q:2,d:'Marca por 7 segundos os inimigos num raio de 16 m.'},estim:{n:'Estimulante',q:2,d:'Enche a vida na hora.'}};
export const passiva=k=>CLASSE[S.op]?.p?.[k];
