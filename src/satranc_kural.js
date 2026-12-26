/* ---------- SATRANÇ KURALLARI: hamleler, arama, hamle türü çözümleme. Çizimle işi yok, Node'da da çalışır ----------
   Tahta Int8Array(64), kare = sıra*8+sütun, sıra 0 beyazın arka sırası. 1..6 = P N B R Q K, siyah eksi, 99 = duvar (küçük tahtalar) */
export const HARF=' PNBRQK',DEG=[0,1,3,3.1,5,9,100];const DUV=99;
const AT=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],CAP=[[1,1],[1,-1],[-1,1],[-1,-1]],DUZ=[[1,0],[-1,0],[0,1],[0,-1]],HEP=[...DUZ,...CAP];
export const YON={3:CAP,4:DUZ,5:HEP};
const ic=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
/* 8 satır, üstten alta. '.' boş, '#' duvar */
export function oku(m,beyaz=true,ro=0){const b=new Int8Array(64);[...m].forEach((h,i)=>{const k=(7-(i>>3))*8+i%8;if(h==='#')b[k]=DUV;else{const t=HARF.indexOf(h.toUpperCase());if(t>0)b[k]=h===h.toUpperCase()?t:-t}});return{b,w:beyaz,ro,ep:-1}}
export const yazB=s=>{let o='';for(let r=7;r>=0;r--)for(let c=0;c<8;c++){const p=s.b[r*8+c];o+=p===DUV?'#':p?p>0?HARF[p]:HARF[-p].toLowerCase():'.'}return o};
export const BAS='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR',PIYON='....k...pppppppp................................PPPPPPPP....K...';
export const ad=k=>'abcdefgh'[k%8]+((k>>3)+1);
/* k karesine w tarafının saldırdığı taşların kareleri */
export function saldiran(b,k,w,ilk=false){const o=[],r=k>>3,c=k&7,s=w?1:-1;
 for(const d of[-1,1]){const y=r-s,x=c+d;if(ic(y,x)&&b[y*8+x]===s){o.push(y*8+x);if(ilk)return o}}
 for(const[y,x]of AT)if(ic(r+y,c+x)&&b[(r+y)*8+c+x]===2*s){o.push((r+y)*8+c+x);if(ilk)return o}
 for(let i=0;i<8;i++){const[y,x]=HEP[i];let a=r+y,z=c+x,n=1;while(ic(a,z)){const p=b[a*8+z];if(p){const t=p*s;if(t>0&&t<7&&(t===5||t===(i<4?4:3)||t===6&&n===1)){o.push(a*8+z);if(ilk)return o}break}a+=y;z+=x;n++}}return o}
export const kral=(b,w)=>b.indexOf(w?6:-6);
export const sah=(s,w=s.w)=>{const k=kral(s.b,w);return k>=0&&saldiran(s.b,k,!w,true).length>0};
function ham(s,yalnizAl){const b=s.b,o=[],n=s.w?1:-1;const ek=(f,t,x)=>o.push({f,t,p:b[f],c:b[t],...x});
 for(let f=0;f<64;f++){const p=b[f]*n;if(p<1||p>6)continue;const r=f>>3,c=f&7;
  if(p===1){const y=r+n,son=y===(s.w?7:0)||(ic(y+n,c)?b[(y+n)*8+c]===DUV&&s.kucuk:0);const pr=(t,x)=>{if(son)for(const q of s.tekpr?[5]:[5,4,3,2])ek(f,t,{pr:q*n,...x});else ek(f,t,x)};
   if(ic(y,c)&&!b[y*8+c]&&(!yalnizAl||son)){pr(y*8+c);if(r===(s.w?1:6)&&!s.kucuk&&!b[(y+n)*8+c]&&!yalnizAl)ek(f,(y+n)*8+c,{cift:1})}
   for(const d of[-1,1])if(ic(y,c+d)){const t=y*8+c+d,q=b[t];if(q&&q!==DUV&&q*n<0)pr(t);else if(t===s.ep&&!q)ek(f,t,{en:1,c:-n})}continue}
  const L=p===2?AT:p===6?HEP:YON[p];for(const[y,x]of L){let a=r+y,z=c+x;while(ic(a,z)){const t=a*8+z,q=b[t];if(q){if(q!==DUV&&q*n<0)ek(f,t);break}if(!yalnizAl)ek(f,t);if(p===2||p===6)break;a+=y;z+=x}}
  if(p===6&&!yalnizAl&&f===(s.w?4:60)&&s.ro&(s.w?3:12)&&!saldiran(b,f,!s.w,true).length){if(s.ro&(s.w?1:4)&&b[f+3]===4*n&&!b[f+1]&&!b[f+2]&&!saldiran(b,f+1,!s.w,true).length)ek(f,f+2,{ro:1});if(s.ro&(s.w?2:8)&&b[f-4]===4*n&&!b[f-1]&&!b[f-2]&&!b[f-3]&&!saldiran(b,f-1,!s.w,true).length)ek(f,f-2,{ro:-1})}}return o}
export function yap(s,m){const b=s.b.slice();b[m.t]=m.pr||m.p;b[m.f]=0;if(m.en)b[m.t+(s.w?-8:8)]=0;if(m.ro===1){b[m.f+1]=b[m.f+3];b[m.f+3]=0}if(m.ro===-1){b[m.f-1]=b[m.f-4];b[m.f-4]=0}let ro=s.ro;if(ro)for(const k of[m.f,m.t])ro&=k===4?~3:k===7?~1:k===0?~2:k===60?~12:k===63?~4:k===56?~8:15;return{...s,b,w:!s.w,ro,ep:m.cift?(m.f+m.t)/2:-1}}
export const hamleler=(s,al)=>{const k=kral(s.b,s.w)>=0;return ham(s,al).filter(m=>!k||!sah(yap(s,m),s.w))};
export const durum=s=>{if(hamleler(s).length)return sah(s)?'schach':'';return sah(s)?'matt':'patt'};
export const yetersiz=s=>{let n=0;for(const p of s.b)if(p&&p!==DUV&&Math.abs(p)!==6){if([1,4,5].includes(Math.abs(p)))return false;n++}return n<2};
/* ---- değerlendirme ve arama ---- */
const mer=k=>3.5-Math.max(Math.abs((k>>3)-3.5),Math.abs((k&7)-3.5));
export function deger(s,sade=false){let v=0,agir=0;for(let k=0;k<64;k++){const p=s.b[k];if(!p||p===DUV)continue;const a=Math.abs(p),n=p>0?1:-1;if(a===6)continue;if(a>1)agir+=DEG[a];v+=n*DEG[a];if(!sade){const r=n>0?k>>3:7-(k>>3);v+=n*(a===1?(r-1)*.05+mer(k)*.05*(r<5?1:.3)+(r===6?.6:0):a===2?mer(k)*.13:a===3?mer(k)*.07:a===4?(r===6?.2:0):mer(k)*.02)}}
 if(!sade)for(const n of[1,-1]){const k=s.b.indexOf(6*n);if(k<0)continue;const r=n>0?k>>3:7-(k>>3),c=k&7;v+=n*(agir>24?-(r*.35)+(c>5||c<3?.3:0):mer(k)*.1)}return s.w?v:-v}
let dug=0,bit=0;const sira=(l,ilk)=>l.sort((a,b)=>pu(b,ilk)-pu(a,ilk)),pu=(m,i)=>(i&&m.f===i.f&&m.t===i.t?1e3:0)+(m.c?DEG[Math.abs(m.c)]*10-DEG[Math.abs(m.p)]*.1:0)+(m.pr?DEG[Math.abs(m.pr)]*8:0);
function sakin(s,a,b,sade,d){dug++;const v=deger(s,sade);if(v>=b||d<=0)return v;if(v>a)a=v;for(const m of sira(ham(s,true))){if(Math.abs(m.c)===6)return 900;const y=yap(s,m);if(sah(y,s.w))continue;const q=-sakin(y,-b,-a,sade,d-1);if(q>=b)return q;if(q>a)a=q}return a}
export function ara(s,d,a=-1e4,b=1e4,sade=false,p=0){if(bit&&(++dug&255)===0&&Date.now()>bit)throw 0;const sk=sah(s);if(d<=0&&!sk)return sakin(s,a,b,sade,6);let n=0;for(const m of sira(ham(s))){const y=yap(s,m);if(sah(y,s.w))continue;n++;const v=-ara(y,d-1,-b,-a,sade,p+1);if(v>a)a=v;if(a>=b)return a}if(!n)return sk?-1000+p:0;return a}
/* bütün hamleler puanlarıyla, en iyisi başta */
export const puanla=(s,d,sade=false)=>{const o=hamleler(s).map(m=>({m,v:-ara(yap(s,m),d-1,-1e4,1e4,sade,1)}));return o.sort((a,b)=>b.v-a.v)};
/* süreyle sınırlı en iyi hamle. sapma: bu kadar puan içinde kalan hamlelerden rastgele seçer */
export function enIyi(s,{d=3,ms=700,sapma=0}={}){let l=hamleler(s).map(m=>({m,v:0}));if(!l.length)return null;l=l.sort(()=>Math.random()-.5);try{bit=Date.now()+ms;for(let k=1;k<=d;k++){const y=[];let a=-1e4;for(const q of l){const v=-ara(yap(s,q.m),k-1,-1e4,sapma?1e4:-a,false,1);y.push({m:q.m,v});if(v>a)a=v}l=y.sort((p,q)=>q.v-p.v)}}catch(e){if(e!==0)throw e}bit=0;const u=l.filter(q=>q.v>=l[0].v-sapma);return u[Math.random()*u.length|0].m}
/* ---- hamlenin türleri: ders ve açıklama için ---- */
const mutlak=Math.abs;
export const korunan=(b,k)=>{const w=b[k]>0,c=b.slice();c[k]=w?-1:1;return saldiran(c,k,w,true).length>0};
/* k karesindeki taş gerçekten tehlikede mi: korunmasız ya da daha ucuz taş saldırıyor */
export function tehlike(b,k){const p=b[k],l=saldiran(b,k,p<0);if(!l.length)return false;return!korunan(b,k)||l.some(q=>DEG[mutlak(b[q])]<DEG[mutlak(p)]-.5)}
export function turler(s,m){const y=yap(s,m),b=y.b,n=s.w?1:-1,o=[],p=mutlak(b[m.t]),du=durum(y),guvenli=!tehlike(b,m.t);
 const hed=k=>{const q=b[k];return q&&q!==DUV&&q*n<0?mutlak(q):0},onemli=k=>{const q=hed(k);return q&&(q===6||q>1&&(DEG[q]>DEG[p]+.5||!korunan(b,k)))};
 if(du==='matt')o.push('matt');
 if(guvenli){const v=[];for(let k=0;k<64;k++)if(hed(k)&&saldiran(b,k,s.w).includes(m.t)&&onemli(k))v.push(k);if(v.length>1)o.push('gabel')}
 if(YON[p]&&guvenli)for(const[dy,dx]of YON[p]){let r=(m.t>>3)+dy,c=(m.t&7)+dx,x=-1;while(ic(r,c)){const k=r*8+c,q=b[k];if(q){if(!hed(k))break;if(x<0)x=k;else{const A=mutlak(b[x]),B=mutlak(q);if(B===6&&A>1)o.push('fesselung');else if(B>1&&(A===6||DEG[A]>DEG[B]+.5)&&(A===6||DEG[A]>DEG[p]+.5)&&(!korunan(b,k)||DEG[B]>DEG[p]+.5))o.push('spiess');break}}r+=dy;c+=dx}}
 for(let k=0;k<64;k++){const q=hed(k);if(!q||q===1)continue;const y0=saldiran(s.b,k,s.w),y1=saldiran(b,k,s.w).filter(a=>a!==m.t&&!y0.includes(a)&&!(m.ro));for(const a of y1)if(q===6||DEG[q]>DEG[mutlak(b[a])]+.5||!korunan(b,k)){o.push('abzug');break}}
 if(m.ro)o.push('rochade');if(m.pr)o.push('umwandlung');if(m.en)o.push('enpassant');if(du==='schach')o.push('schach');if(m.c&&!m.en)o.push('schlag');return[...new Set(o)]}

/* ders çözücü: yıldızları (yoksa bütün rakipleri) tehlikeli kareye basmadan toplamanın en kısa yolu -> {n, m: ilk hamle} */
export function coz(b0,y0){const k0=(b,y)=>b.join()+'|'+y.join();let q=[{s:b0,y:y0}],g=new Set([k0(b0.b,y0)]),d=0;while(q.length&&d<11){const z=[];for(const{s,y,ilk}of q)for(const m of hamleler(s)){const t={...yap(s,m),w:true,ep:-1};if(saldiran(t.b,m.t,false,true).length)continue;const v=y.filter(k=>k!==m.t),i=ilk||m;if(!v.length&&(y0.length||!t.b.some(p=>p<0)))return{n:d+1,m:i};const k=k0(t.b,v);if(!g.has(k)){g.add(k);z.push({s:t,y:v,ilk:i})}}q=z;d++;if(g.size>9000)return{n:0}}return{n:0}}
