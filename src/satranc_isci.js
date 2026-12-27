/* satranç hesabı arka planda: rakip düşünürken ekran donmaz */
import {enIyi} from './satranc_kural.js';
onmessage=e=>{const{n,s,o}=e.data;postMessage({n,m:enIyi(s,o)})};
