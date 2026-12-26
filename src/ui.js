/* ---------- ARAYÜZ yardımcıları ---------- */
import {foto,K} from './motor.js';import {kayit,ben,yaz,L,yildizVer} from './kayit.js';import * as Ses from './ses.js';
export const $=s=>document.querySelector(s);export const kat=$('#oyun');
export const el=(h,p=kat)=>{const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstElementChild;p?.append(e);return e};
const ik={};export const ikon=(y,o)=>ik[y+(o?JSON.stringify(o):'')]??=foto(y,o).toDataURL('image/png');
export const IK={yildiz:()=>ikon('parkur/star_yellow',{don:-.25}),altin:()=>ikon('arac/coin',{don:-.4}),kalp:()=>ikon('parkur/heart_red',{don:-.3}),simsek:()=>ikon('parkur/power_yellow',{don:-.3}),elmas:()=>ikon('parkur/diamond_blue')};
export const img=(k,c='ik')=>`<img class="${c}" src="${IK[k]?IK[k]():ikon(k)}" alt="" draggable="false">`;
export const tikla=(e,f)=>{e.addEventListener('click',v=>{v.stopPropagation();Ses.sesAc();Ses.cal('tik',{v:.5});f(v)});return e};
export function yuzen(s,x=innerWidth/2,y=innerHeight*.35,c=''){if(x===innerWidth/2)kat.querySelectorAll('.yuzen.orta').forEach(q=>q.remove());const e=el(`<div class="yuzen ${c} ${x===innerWidth/2?'orta':''}" style="left:${x}px;top:${y}px">${s}</div>`);setTimeout(()=>e.remove(),1300)}
export function konfeti(){const k=el('<div class="konf"></div>');for(let i=0;i<46;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 58%);animation-delay:${Math.random()*.5}s;animation-duration:${1.6+Math.random()*1.4}s;--d:${Math.random()*200-100}px`;k.append(p)}setTimeout(()=>k.remove(),3600)}
/* oyun sonu. satir: [[ikon,yazı,değer]] */
export function sonuc({baslik,alt='',satir=[],yildiz=0,tekrar,tekrarYazi,iyi=true,ek=[]}){if(yildiz)yildizVer(yildiz);iyi&&(Ses.zafer(),konfeti());Ses.soyle(baslik);
 const e=el(`<div class="perde"><div class="kutu son"><div class="buyukY">${img('yildiz')}<b>+${yildiz}</b></div><h2>${baslik}</h2>${alt?`<p>${alt}</p>`:''}<ul>${satir.map(([i,a,d])=>`<li>${img(i)}<span>${a}</span><b>${d}</b></li>`).join('')}</ul><div class="sira"></div></div></div>`),s=e.querySelector('.sira');
 tikla(el(`<button class="dg ikincil">${L('Oyunlar','Spiele')}</button>`,s),()=>document.dispatchEvent(new Event('evegit')));ek.forEach(([y,f])=>tikla(el(`<button class="dg ikincil">${y}</button>`,s),()=>{e.remove();f()}));if(tekrar)tikla(el(`<button class="dg">${tekrarYazi||L('Tekrar oyna','Nochmal')}</button>`,s),()=>{e.remove();tekrar()});return e}
export function rekor(k,v){const b=ben(),e=b.rekor[k]||0;if(v>e){b.rekor[k]=v;yaz();return true}return false}
/* seçim ekranı (karakter, araç): liste [{ad,fiyat}], değişince f(i) */
export function secici({anahtar,liste,degis,basla,ust='',bas=L('Başla','Los')}){const b=ben();let i=Math.max(0,liste.findIndex(q=>q.id===b.sec[anahtar]));const acik=q=>!q.fiyat||b.acik[anahtar+'/'+q.id];
 const e=el(`<div class="secim"><div class="sust">${ust}</div><div class="salt"><div class="sirala"><button class="ok" aria-label="${L('Önceki','Zurück')}">‹</button><div class="sad"><b></b><span></span></div><button class="ok" aria-label="${L('Sonraki','Weiter')}">›</button></div><button class="dg dev"></button></div></div>`),[o1,o2]=e.querySelectorAll('.salt .ok'),ad=e.querySelector('.salt .sad b'),ac=e.querySelector('.salt .sad span'),d=e.querySelector('.dev');
 const g=()=>{const q=liste[i];ad.textContent=q.ad;ac.innerHTML=q.acik||'';d.innerHTML=acik(q)?bas:`${img('yildiz')} ${q.fiyat}`;d.classList.toggle('az',!acik(q)&&b.yildiz<q.fiyat);degis(q,i)};
 tikla(o1,()=>{i=(i+liste.length-1)%liste.length;g()});tikla(o2,()=>{i=(i+1)%liste.length;g()});
 tikla(d,()=>{const q=liste[i];if(acik(q)){b.sec[anahtar]=q.id;yaz();e.remove();basla(q);return}if(b.yildiz>=q.fiyat){yildizVer(-q.fiyat);b.acik[anahtar+'/'+q.id]=1;b.sec[anahtar]=q.id;yaz();Ses.zafer();konfeti();g()}else{Ses.yanlis();const s=L(`${q.fiyat-b.yildiz} yıldız daha topla`,`Noch ${q.fiyat-b.yildiz} Sterne sammeln`);yuzen(s);Ses.soyle(s)}});g();return e}
export function ipucu(k,s){const b=ben();if(b.sev['ip_'+k])return;b.sev['ip_'+k]=1;yaz();const e=el(`<div class="ipucu">${s}</div>`);Ses.soyle(s.replace(/<[^>]+>/g,''));setTimeout(()=>e.remove(),5200)}
