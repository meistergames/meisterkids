/* ---------- TURBINO: araba yarışının çocuk sürümü (turbino/ klasörü, tools/turbino_al.py üretir). İnternetsiz çalışır ---------- */
import {el,yuzen,img} from './ui.js';import * as Ses from './ses.js';import {dongu} from './motor.js';import {yildizVer} from './kayit.js';
let dinle=null;
export async function baslat(){Ses.muzik(null);dongu(null);const c=el('<iframe class="cerceve" src="turbino/index.html" title="Turbino" allow="autoplay;fullscreen"></iframe>');
 dinle=e=>{if(e.origin!==location.origin||e.source!==c.contentWindow||!e.data?.turbino)return;const y=[6,5,4,3,2,2][e.data.turbino-1]||2;yildizVer(y);yuzen(`+${y} `+img('yildiz'))};addEventListener('message',dinle);
 await new Promise(ok=>{c.onload=ok;setTimeout(ok,15000)});c.contentWindow?.focus()}
export function bitir(){removeEventListener('message',dinle)}
