/* ---------- SAY SAY: hayvanlarla miktar, karşılaştırma ve dört işlem ---------- */
import {oyun,r,sec,kar,L,AD,hay,res,secenek} from './ders.js';
const kac=a=>L(`Kaç ${AD[a][0]} var?`,`Wie viele ${AD[a][1]} sind da?`),say=(n,tip='sec')=>{const ad=hay();return{tip,k:'say'+n,g:{t:'oba',ad,n},l:secenek(n,{en:1}),d:n,soz:kac(ad)}};
const resim=(d,en,mx,on)=>{const ad=hay(),l=new Set([d]);while(l.size<4){const v=on?sec([d+10,d-10,(d%10)*10+(d/10|0),d+1,d-1,r(11,mx)]):r(en,mx);if(v>=en&&v<=mx)l.add(v)}return{tip:'resim',k:'res'+d,ad,d,onluk:on,l:kar([...l]),soz:on?L(`${d} nerede?`,`Wo ist ${d}?`):L(`${d} ${AD[ad][0]} nerede?`,`Wo sind ${d} ${AD[ad][1]}?`)}};
const topla=d=>{const ad=hay();return{tip:'topla',k:'top'+d,ad,d,soz:L(`${d} ${AD[ad][0]} çağır.`,`Hole ${d} ${AD[ad][1]}.`)}};
const farkli=(n,a,b)=>{const s=new Set();while(s.size<n)s.add(r(a,b));return[...s]};
const esle=(a,b,n=4)=>{const h=kar(Object.keys(AD));return{tip:'esle',k:'es'+Math.random(),c:farkli(Math.min(n,b-a+1),a,b).map((v,i)=>[v,{ad:h[i],n:v}]),soz:L('Eşleri bul.','Finde die Paare.')}};
const kars=(a,b,res_=true)=>{const[x,y]=kar(Object.keys(AD));return{tip:'sec',k:`ka${a},${b}`,g:{t:'iki',l:res_?[{ad:x,n:a},{ad:y,n:b}]:[a,b]},l:['<','=','>'],d:a<b?'<':a>b?'>':'=',soz:L('Küçük mü, eşit mi, büyük mü?','Kleiner, gleich oder größer?')}};
const OP={'+':['artı','plus'],'−':['eksi','minus'],'×':['çarpı','mal'],':':['bölü','geteilt durch']};
/* l: ["7","+","?","=","10"] */
const islem=(l,d,tip,r_)=>({tip,k:l.join(''),g:{t:'islem',l,r:r_},l:secenek(d),d,soz:l.at(-1)==='?'?l.slice(0,-2).map(q=>OP[q]?L(...OP[q]):q).join(' '):l.map(q=>q==='?'?L('kaç','wie viel'):q==='='?L('eşittir','gleich'):OP[q]?L(...OP[q]):q).join(' ')});
const topl=(a,b,tip,re)=>islem([a,'+',b,'=','?'],a+b,tip,re&&{a,b,ad:hay(),ad2:hay()}),cik=(a,b,tip,re)=>islem([a,'−',b,'=','?'],a-b,tip,re&&{a,eksi:b,ad:hay()});
/* işlem ile sonucu eşle: sonuçlar birbirinden farklı */
const isEs=f=>{const c=[],s=new Set();let g=0;while(c.length<4&&g++<200){const[a,op,b,v]=f();if(s.has(v))continue;s.add(v);c.push([`${a} ${op} ${b}`,v])}return{tip:'esle',k:'ie'+Math.random(),c,soz:L('Eşleri bul.','Finde die Paare.')}};
const onl=(n,tip)=>({tip,k:'on'+n,g:{t:'onluk',n},l:secenek(n,{ad:n>20&&r(0,1)?10:1,en:1}),d:n,soz:L('Kaç tane var?','Wie viele sind es?')});
const sr=(j,...f)=>f[j%f.length]();
const im=(a,s)=>res(a)+`<b>${s}</b>`;
const K=[
 {ad:'1–5',yas:5,zem:'cayir',im:im('chick','1–5'),u:(z,j)=>{const m=z?5:4;return sr(j,()=>say(r(1,m)),()=>topla(r(1,m)),()=>resim(r(1,m),1,6),()=>esle(1,m,3+(z>1)))}},
 {ad:'1–10',yas:6,zem:'cayir',im:im('bunny','1–10'),u:(z,j)=>{const m=[7,8,10,10][z];return sr(j,()=>say(r(4,m),z>1?'tus':'sec'),()=>topla(r(4,m)),()=>resim(r(3,m),2,10),()=>esle(z>1?4:2,m))}},
 {ad:'< = >',yas:6,zem:'aksam',im:im('lion','&lt; = &gt;'),u:(z,j)=>{const m=[5,8,10,20][z],a=r(1,m),b=r(0,4)?Math.max(1,Math.min(m,a+sec([-3,-2,-1,1,2,3]))):a;return j%4===3?topla(r(3,8)):kars(a,b,m<11&&(z<2||j%2===0))}},
 {ad:'11–20',yas:6,zem:'cayir',im:im('penguin','11–20'),u:(z,j)=>sr(j,()=>onl(r(11,z>1?20:15),z>1?'tus':'sec'),()=>say(r(9,z>1?18:14)),()=>resim(r(11,19),11,20,true),()=>topla(r(9,z>1?15:12)))},
 {ad:'+ 10',yas:7,zem:'cayir',im:im('fox','+'),u:(z,j)=>{const t=r(z?5:3,z?10:7),a=r(1,t-1);return sr(j,()=>topl(a,t-a,'sec',1),()=>topl(a,t-a,z>1?'tus':'sec',z<3),()=>islem([a,'+','?','=',t],t-a,z>1?'tus':'sec',z<2&&{a,b:0,ad:hay()}),()=>isEs(()=>{const t=r(3,10),a=r(1,t-1);return[a,'+',t-a,t]}))}},
 {ad:'− 10',yas:7,zem:'aksam',im:im('monkey','−'),u:(z,j)=>{const a=r(z?5:3,z?10:7),b=r(1,a-1);return sr(j,()=>cik(a,b,'sec',1),()=>cik(a,b,z>1?'tus':'sec',z<3),()=>islem([a,'−','?','=',a-b],b,z>1?'tus':'sec'),()=>isEs(()=>{const a=r(3,10),b=r(1,a-1);return[a,'−',b,a-b]}))}},
 {ad:'10 + 10',yas:7,zem:'cayir',im:im('panda','+ − 20'),u:(z,j)=>{const a=r(6,z>1?14:10),b=r(2,Math.min(9,20-a)),c=r(11,z>1?20:16),d=r(2,9);return sr(j,()=>topl(a,b,z>1?'tus':'sec'),()=>cik(c,d,z>1?'tus':'sec'),()=>islem([a,'+','?','=',a+b],b,'tus'),()=>isEs(()=>{if(r(0,1)){const a=r(5,11),b=r(3,9);return[a,'+',b,a+b]}const a=r(12,20),b=r(3,9);return[a,'−',b,a-b]}))}},
 {ad:'10–100',yas:8,zem:'cayir',im:im('elephant','100'),u:(z,j)=>{const n=r(z?21:12,z>1?99:60);return sr(j,()=>onl(n,z>1?'tus':'sec'),()=>resim(n,11,99,true),()=>kars(n,sec([n,(n%10)*10+(n/10|0),n+10,n-1]),false),()=>islem([(n/10|0)*10,'+',n%10||4,'=','?'],(n/10|0)*10+(n%10||4),'tus'))}},
 {ad:'100',yas:8,zem:'aksam',im:im('giraffe','+ − 100'),u:(z,j)=>{const a=r(11,z>1?69:49),b=z?r(5,z>1?30:9):r(1,3)*10,c=r(40,99);return sr(j,()=>topl(a,b,z?'tus':'sec'),()=>cik(c,b,z?'tus':'sec'),()=>islem([a,'+','?','=',a+b],b,'tus'),()=>isEs(()=>{const a=r(12,60),b=r(2,z>1?30:9);return r(0,1)?[a,'+',b,a+b]:[a+30,'−',b,a+30-b]}))}},
 {ad:'×',yas:9,zem:'cayir',im:im('bee','×'),u:(z,j)=>{const m=[[2,5],[2,3,4,5],[3,4,6,7],[6,7,8,9]][z],b=sec(m),a=r(2,z?9:6);return sr(j,()=>{const p=r(2,4),q=r(2,5);return islem([p,'×',q,'=','?'],p*q,'sec',{a:p,b:q,sira:1,ad:hay()})},()=>islem([a,'×',b,'=','?'],a*b,z?'tus':'sec'),()=>islem([a,'×','?','=',a*b],b,'tus'),()=>isEs(()=>{const a=r(2,9),b=sec(m);return[a,'×',b,a*b]}))}},
 {ad:':',yas:10,zem:'aksam',im:im('tiger',':'),u:(z,j)=>{const b=sec([[2,5],[2,3,4,5],[3,4,6,7],[6,7,8,9]][z]),q=r(2,9);return sr(j,()=>{const p=r(2,4),q=r(2,5);return islem([p*q,':',p,'=','?'],q,'sec',{a:p,b:q,sira:1,ad:hay()})},()=>islem([b*q,':',b,'=','?'],q,z?'tus':'sec'),()=>islem(['?',':',b,'=',q],b*q,'tus'),()=>isEs(()=>{const q=r(2,10),d=sec([2,3,4,5,6,7,8,9]);return[q*d,':',d,q]}))}},
];
export const O=oyun('say',K),baslat=()=>O.baslat(),bitir=()=>O.bitir();
