/* ---------- ARAYÜZ yardımcıları ----------
   Kural: çocuk ekranında açıklama cümlesi yok. Anlatım = el hareketi (ipucu) + ses. Düğmeler simge (simge.js). */
import {foto,K,T,S} from './motor.js';import {kayit,ben,yaz,L,yildizVer} from './kayit.js';import * as Ses from './ses.js';import {sim} from './simge.js';
export {sim};
export const $=s=>document.querySelector(s);export const kat=$('#oyun');
export const el=(h,p=kat)=>{const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstElementChild;p?.append(e);return e};
const ik={};export const ikon=(y,o)=>ik[y+(o?JSON.stringify(o):'')]??=foto(y,o).toDataURL('image/png');
export const IK={yildiz:()=>ikon('parkur/star_yellow',{don:-.25}),altin:()=>ikon('arac/coin',{don:-.4}),kalp:()=>ikon('parkur/heart_red',{don:-.3}),simsek:()=>ikon('parkur/power_yellow',{don:-.3}),elmas:()=>ikon('parkur/diamond_blue')};
export const img=(k,c='ik')=>`<img class="${c}" src="${IK[k]?IK[k]():ikon(k)}" alt="" draggable="false">`;
export const tikla=(e,f)=>{e.addEventListener('click',v=>{v.stopPropagation();Ses.sesAc();Ses.cal('tik',{v:.5});f(v)});return e};
/* simgeli düğme. tür: '' mavi, sari, yesil, kirmizi, mor · boy: '' ya da dev */
export const dugme=(s,ad,f,{tur='',boy='',p=kat,ic=''}={})=>tikla(el(`<button class="yb ${tur} ${boy}" aria-label="${ad}">${sim(s)}${ic}</button>`,p),f);
export function yuzen(s,x=innerWidth/2,y=innerHeight*.33,c=''){if(x===innerWidth/2)kat.querySelectorAll('.yuzen.orta').forEach(q=>q.remove());const e=el(`<div class="yuzen ${c} ${x===innerWidth/2?'orta':''}" style="left:${x}px;top:${y}px">${s}</div>`);setTimeout(()=>e.remove(),1300)}
/* olay: ortada patlayan büyük simge. sesli: söylenecek kısa söz */
export function olay(s,renk='#ffd23c',ek='',soz=''){yuzen(`<span class="olay" style="--r:${renk}">${sim(s)}</span>${ek?`<b>${ek}</b>`:''}`);if(soz)Ses.soyle(soz)}
export function yetmez(n){Ses.yanlis();yuzen(`${sim('lock-simple')}<b>${n}</b>${img('yildiz')}`);Ses.soyle(L(`${n} yıldız daha topla`,`Noch ${n} Sterne`))}
export function konfeti(){const k=el('<div class="konf"></div>');for(let i=0;i<46;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 58%);animation-delay:${Math.random()*.5}s;animation-duration:${1.6+Math.random()*1.4}s;--d:${Math.random()*200-100}px`;k.append(p)}setTimeout(()=>k.remove(),3600)}
/* harf harf zıplayan oyun adı */
export const logo=(s,a='#fff36b',b='#ff9d1e')=>`<div class="logo" style="--a:${a};--b:${b}" aria-label="${s}">${[...s].map((h,i)=>h===' '?'<i class="bs"></i>':`<i style="--i:${i};--d:${[-5,3,-2,5,-4,2][i%6]}deg;--y:${[0,-5,3,-3,4,-1][i%6]}px">${h}</i>`).join('')}</div>`;
/* seçim ekranında karakterin arkasında dönen ışınlar */
export function isinlar(renk=0xffffff,{x=0,y=1.2,z=-5,r=11,o=.34}={}){const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.translate(256,256);for(let i=0;i<14;i++){q.rotate(Math.PI/7);const g=q.createRadialGradient(0,0,10,0,0,256);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.beginPath();q.moveTo(0,0);q.arc(0,0,256,-.12,.12);q.fill()}const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:o,color:renk,depthWrite:false,fog:false}));m.position.set(x,y,z);S.add(m);return dt=>m.rotation.z+=dt*.25}
/* oyun sonu: sahne arkada kalır, ışın, 3 yıldız, sayaçlar, simge düğmeler. satir: [[ikon,ad,değer]] ek: [[simge,ad,işlev]] */
export function sonuc({soz='',satir=[],yildiz=0,puan=2,rek=false,tekrar,tekrarS='arrow-clockwise',iyi=true,ek=[]}){if(yildiz)yildizVer(yildiz);iyi&&(Ses.zafer(),konfeti());if(soz)Ses.soyle(soz);
 const e=el(`<div class="sonuc"><div class="gunes"></div><div class="uc">${[1,2,3].map(i=>`<span class="${i<=puan?'on':''}" style="--i:${i}">${img('yildiz')}</span>`).join('')}</div>${rek?`<div class="rek">${sim('trophy')}</div>`:''}<div class="kaz"><b>+0</b>${img('yildiz')}</div><div class="say">${satir.map(([i,a,d],k)=>`<div style="--i:${k}" aria-label="${a}">${i.startsWith?.('sim:')?sim(i.slice(4)):img(i)}<b>${d}</b></div>`).join('')}</div><div class="alt"></div></div>`),a=e.querySelector('.alt'),kz=e.querySelector('.kaz b');let n=0;const z=setInterval(()=>{n=Math.min(yildiz,n+Math.max(1,yildiz/14|0));kz.textContent='+'+n;if(n>=yildiz)clearInterval(z);else Ses.nota(700+n*18,0,.06,.05,'sine')},60);
 for(let i=1;i<=puan;i++)setTimeout(()=>e.isConnected&&Ses.nota(440+i*160,0,.25,.16),200+i*260);
 dugme('house',L('Oyunlar','Spiele'),()=>document.dispatchEvent(new Event('evegit')),{p:a});ek.forEach(([s,ad,f])=>dugme(s,ad,()=>{e.remove();f()},{p:a,tur:'mor'}));if(tekrar)dugme(tekrarS,L('Tekrar','Nochmal'),()=>{e.remove();tekrar()},{p:a,tur:'sari',boy:'dev'});return e}
export function rekor(k,v){const b=ben(),e=b.rekor[k]||0;if(v>e){b.rekor[k]=v;yaz();return true}return false}
/* 5'lik güç göstergesi: [[simge,0-1]] */
export const guc=l=>`<div class="guc">${l.map(([s,v])=>`<div>${sim(s)}<u>${[0,1,2,3,4].map(i=>`<i class="${v*5>i+.3?'on':''}"></i>`).join('')}</u></div>`).join('')}</div>`;
/* seçim ekranı: ortada 3D karakter, yanlarda oklar, altta oynat */
export function secici({anahtar,liste,degis,basla,ust=''}){const b=ben();let i=Math.max(0,liste.findIndex(q=>q.id===b.sec[anahtar]));const acik=q=>!q.fiyat||b.acik[anahtar+'/'+q.id];
 const e=el(`<div class="secim"><div class="sust">${ust}</div><button class="okk sol" aria-label="${L('Önceki','Zurück')}">${sim('caret-left')}</button><button class="okk sag" aria-label="${L('Sonraki','Weiter')}">${sim('caret-right')}</button><div class="salt"><div class="sad"></div><div class="sacik"></div><button class="oynat" aria-label="${L('Başla','Los')}"></button></div></div>`),[o1,o2]=e.querySelectorAll('.okk'),ad=e.querySelector('.sad'),ac=e.querySelector('.sacik'),d=e.querySelector('.oynat');
 const g=()=>{const q=liste[i];ad.textContent=q.ad;ac.innerHTML=q.acik||'';const a=acik(q);d.innerHTML=`<span>${a?sim('play'):`${sim('lock-simple')}${img('yildiz')}<b>${q.fiyat}</b>`}</span>`;d.classList.toggle('kilit',!a);d.classList.toggle('az',!a&&b.yildiz<q.fiyat);e.classList.remove('gel');void e.offsetWidth;e.classList.add('gel');degis(q,i)};
 const yan=k=>{i=(i+k+liste.length)%liste.length;g()};tikla(o1,()=>yan(-1));tikla(o2,()=>yan(1));let x0=null;const cv=$('#c'),p1=v=>x0=v.clientX,p2=v=>{if(x0!==null&&e.isConnected&&Math.abs(v.clientX-x0)>45){Ses.cal('tik',{v:.4});yan(v.clientX<x0?1:-1)}x0=null;if(!e.isConnected){cv.removeEventListener('pointerdown',p1);removeEventListener('pointerup',p2)}};cv.addEventListener('pointerdown',p1);addEventListener('pointerup',p2);
 tikla(d,()=>{const q=liste[i];if(acik(q)){b.sec[anahtar]=q.id;yaz();e.remove();basla(q);return}if(b.yildiz>=q.fiyat){yildizVer(-q.fiyat);b.acik[anahtar+'/'+q.id]=1;b.sec[anahtar]=q.id;yaz();Ses.zafer();konfeti();g()}else yetmez(q.fiyat-b.yildiz)});g();return e}
export const rekorH=v=>v?`<div class="rkr">${sim('trophy')}<b>${v}</b></div>`:'';
/* sözsüz öğretme: hareket eden el + ses. tur: kaydir | dokun | surukle | bas · x,y: ekran yüzdesi */
export function ipucu(k,tur,soz,{x=50,y=55,sure=4.200}={}){const b=ben();if(b.sev['ip_'+k])return;b.sev['ip_'+k]=1;yaz();if(soz)Ses.soyle(soz);const e=el(`<div class="el ${tur}" style="left:${x}%;top:${y}%"><s></s>${sim('hand-pointing')}</div>`);setTimeout(()=>{e.classList.add('git');setTimeout(()=>e.remove(),400)},sure*1000);return e}
