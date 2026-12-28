/* ---------- SAYI TRENİ: sayıların sırası, komşuları, adımlar, sayı doğrusu ---------- */
import {oyun,r,sec,kar,L,hay,secenek} from './ders.js';
const dizi=(a,k,n)=>Array.from({length:n},(_,i)=>a+k*i),soz=L('Hangi sayı eksik?','Welche Zahl fehlt?');
/* e: boş vagonlar. Seçeneklerde boşlukların sayısı kadar doğru, iki de yakın yanlış */
const bos=(l,e)=>{const d=e.map(i=>l[i]),k=Math.abs(l[1]-l[0]),s=new Set(d);let g=0;while(s.size<d.length+2){const v=sec(d)+sec([k,-k,1,-1,2*k,10])*(++g>40?g:1);if(v>=0&&!l.includes(v))s.add(v)}return{tip:'bosluk',k:'b'+l+e,l,e,s:kar([...s]),soz}};
const yazb=(l,e)=>({tip:'tus',k:'t'+l+e,g:{t:'tren',l,e:[e]},d:l[e],soz});
const dizb=(l,ters)=>{l=l.slice().sort((a,b)=>ters?b-a:a-b);return{tip:'sirala',k:'s'+l,l,ters,soz:ters?L('Büyükten küçüğe diz.','Ordne von groß nach klein.'):L('Küçükten büyüğe diz.','Ordne von klein nach groß.')}};
const cizgi=(a,b,k,hep)=>{const d=a+k*r(1,(b-a)/k-1);return{tip:'cizgi',k:'c'+d+a,a,b,k,d,hep,ad:hay(),soz:L(`${d} nerede?`,`Wo ist die ${d}?`)}};
const kars=(a,b)=>({tip:'sec',k:`k${a},${b}`,g:{t:'iki',l:[a,b]},l:['<','=','>'],d:a<b?'<':a>b?'>':'=',soz:L('Küçük mü, eşit mi, büyük mü?','Kleiner, gleich oder größer?')});
const farkli=(n,a,b)=>{const s=new Set();while(s.size<n)s.add(r(a,b));return[...s]};
const sr=(j,...f)=>f[j%f.length](),im=s=>`<span class="d-kv"><img src="img/d/lok.webp" alt=""></span><b>${s}</b>`;
const K=[
 {ad:'1–10',yas:6,zem:'kis',im:im('1–10'),u:(z,j)=>{const a=r(1,z>1?6:5),l=dizi(a,1,4+(z>1));return sr(j,()=>bos(l,[r(1,l.length-1)]),()=>dizb(z>1?farkli(4,1,10):l),()=>cizgi(0,10,1,!z),()=>bos(l,z?[1,2+r(0,1)]:[r(0,3)]))}},
 {ad:'Nachbarn',yas:6,zem:'kis',im:im('? 5 ?'),u:(z,j)=>{const m=[9,19,49,98][z],a=r(1,m-1),l=dizi(a,1,3);return sr(j,()=>bos(l,[2]),()=>bos(l,[0]),()=>bos(l,[0,2]),()=>z?yazb(l,sec([0,2])):dizb(farkli(4,1,10)))}},
 {ad:'11–20',yas:6,zem:'cayir',im:im('11–20'),u:(z,j)=>{const a=r(8,16),l=dizi(a,1,5);return sr(j,()=>bos(l,[r(1,4)]),()=>dizb(farkli(4+(z>1),z?5:9,20)),()=>cizgi(z>1?0:10,20,1,!z),()=>z>1?yazb(l,r(0,4)):bos(l,[1,3]))}},
 {ad:'10 9 8',yas:7,zem:'cayir',im:im('10 9 8'),u:(z,j)=>{const a=r(z?9:5,[10,20,20,60][z]),l=dizi(a,-1,5);return sr(j,()=>bos(l,[r(1,4)]),()=>dizb(farkli(4,1,[10,20,30,99][z]),1),()=>bos(l,[2,4]),()=>z?yazb(l,r(2,4)):kars(r(1,10),r(1,10)))}},
 {ad:'10 20 30',yas:7,zem:'kis',im:im('10 20 30'),u:(z,j)=>{const g=z>1&&r(0,1)?-10:10,a=g>0?r(1,5)*10+(z===3?r(1,9):0):r(6,10)*10,l=dizi(a,g,5);return sr(j,()=>bos(l,[r(1,4)]),()=>dizb(farkli(4,1,10).map(q=>q*10),z>1&&r(0,1)),()=>cizgi(0,100,10,!z),()=>z?yazb(l,r(1,4)):bos(l,[1,3]))}},
 {ad:'1–100',yas:7,zem:'cayir',im:im('1–100'),u:(z,j)=>{const a=z?r(2,9)*10-r(1,3):r(21,90),l=dizi(a,1,5);return sr(j,()=>bos(l,[r(1,4)]),()=>dizb(farkli(4+(z>1),11,99)),()=>{const b=r(2,8)*10;return cizgi(b,b+(z>1?20:10),1)},()=>{const n=r(12,98);return z>1&&j>3?yazb(l,r(0,4)):kars(n,sec([n,(n%10)*10+(n/10|0),n+10,n-1]))})}},
 {ad:'2 4 6',yas:8,zem:'kis',im:im('2 4 6'),u:(z,j)=>{const k=[2,5,sec([2,5]),sec([2,5,3])][z],a=k*r(1,z>1?9:5)+(z===3&&k===2?1:0),l=dizi(a,k,5);return sr(j,()=>bos(l,[r(1,4)]),()=>bos(l,[2,3]),()=>cizgi(0,k*10,k),()=>yazb(l,r(2,4)))}},
 {ad:'3 6 9',yas:9,zem:'cayir',im:im('3 6 9'),u:(z,j)=>{const k=sec([[3,4],[3,4,6],[6,7,8],[7,8,9]][z]),g=z>1&&r(0,2)===0,a=k*(g?r(6,10):r(1,5)),l=dizi(a,g?-k:k,5);return sr(j,()=>bos(l,[r(1,4)]),()=>yazb(l,r(1,4)),()=>bos(l,[1,3]),()=>dizb(farkli(4,1,10).map(q=>q*k)))}},
 {ad:'1–1000',yas:9,zem:'kis',im:im('1000'),u:(z,j)=>{const k=[100,10,1,sec([5,20,25,50])][z],a=z===0?r(1,5)*100:z===1?r(12,90)*10:z===2?r(1,8)*100+r(95,98):k*r(2,20),l=dizi(a,k,5);return sr(j,()=>bos(l,[r(1,4)]),()=>dizb(z?farkli(4,101,989):farkli(4,1,10).map(q=>q*100)),()=>cizgi(...(z?[r(1,8)*100].flatMap(b=>[b,b+100,10]):[0,1000,100])),()=>{const n=r(101,989);return j>3?yazb(l,r(1,4)):kars(n,sec([n+100,n-10,n+1,n]))})}},
 {ad:'?',yas:10,zem:'cayir',im:im('1 2 4 ?'),u:(z,j)=>{const t=r(0,z>1?3:1),a=r(1,5);let l=t===0?[0,1,2,3,4].map(i=>a*2**i):t===1?[0,1,2,3,4].map(i=>a+i*(i+1)/2):t===2?[1,2,3,4,5].map(i=>(i+a-1)**2):[a,a+r(1,4)];if(t===3)while(l.length<5)l.push(l.at(-1)+l.at(-2));const e=r(z?2:3,4);return j%3===1?yazb(l,e):bos(l,j%3===2?[2,4]:[e])}},
];
export const O=oyun('tren',K),baslat=()=>O.baslat(),bitir=()=>O.bitir();
