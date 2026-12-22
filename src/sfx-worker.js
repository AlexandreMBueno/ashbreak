import {makeAll} from './sfx.js';
const a=makeAll(),t=[];for(const g of[a.g,a.gf,a.f])for(const k in g)for(const v of g[k])for(const c of v)t.push(c.buffer);for(const v of a.boom)for(const c of v)t.push(c.buffer);postMessage(a,[...new Set(t)]);
