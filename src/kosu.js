/* ---------- KOŞU: üç şeritli sonsuz koşu ---------- */
import {T,S,cam,sahne,getir,esya,model,karakter,tek,hava,HAVA,dongu,fx,U,golgeYeri,Parca,yagis,zemin,yazi,temas,lerp,sinir,ras,sec,boyutta,isle,K,R,saat,kar,foto,isit,isitAd,tekUzak} from './motor.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {el,kat,img,sonuc,rekor,secici,ipucu,yuzen,tikla,olay,logo,isinlar,rekorH,sim} from './ui.js';import * as Ses from './ses.js';import {ben,L} from './kayit.js';
const SW=2.5,UZ=30;/* şerit genişliği, parça uzunluğu */
export const KAR=[{id:'sofia',ad:'Sofia',s:1.28,run:'Run',jump:'Jump',idle:'Idle'},{id:'robo',ad:'Robo',s:1.55,run:'Run',jump:'Jump',idle:'Idle',roll:'Flip',win:'VictorySign',fiyat:40},{id:'gezgin',ad:L('Gezgin','Wanderer'),s:1,fiyat:80},{id:'dagci',ad:L('Dağcı','Bergsteiger'),s:.98,fiyat:120},{id:'sovalye',ad:L('Şövalye','Ritter'),s:.95,fiyat:180},{id:'buyucu',ad:L('Büyücü','Zauberer'),s:.9,fiyat:260}].map(k=>({run:'Running_A',jump:'Jump_Idle',idle:'Idle',roll:k.id==='sofia'?null:'Dodge_Forward',win:'Cheer',...k}));
/* bölge: gün, zemin, kenar dizilişi */
const BOL=[{ad:'sehir',h:'gunduz'},{ad:'orman',h:'orman'},{ad:'aksam',h:'aksam'},{ad:'kar',h:'kar',yag:'kar'},{ad:'gece',h:'gece'},{ad:'yagmur',h:'gece',yag:'yagmur'}];
const g0=new Map(),ort={};
import {grupAl} from './paket3b.js';
function birles(l){const by=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(const[n,x,y,z,s=1,r=0]of l){const p=tekUzak(n);p.gr??=(()=>{const mm=[].concat(p.mat),g=p.geo;return(g.groups.length?g.groups:[{start:0,count:(g.index||g.attributes.position).count,materialIndex:0}]).map(q=>[mm[q.materialIndex],grupAl(g,q.start,q.count)])})();m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(0,r,0)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));p.gr.forEach(([k,q])=>{const h=q.clone().applyMatrix4(m);by.has(k)?by.get(k).push(h):by.set(k,[h])})}
 const o=new T.Group();for(const[k,v]of by){const h=new T.Mesh(mergeGeometries(v),k);h.castShadow=h.receiveShadow=true;o.add(h)}return o}
const duz=(w,l,mt,y,x=0)=>{const h=new T.Mesh(new T.PlaneGeometry(w,l).rotateX(-Math.PI/2),mt);h.position.set(x,y,-l/2);h.receiveShadow=true;return h};
const karM=()=>isle(new T.MeshStandardMaterial({color:0xd3def0,roughness:.7}),{rim:.5});
function parcaYap(b,v){const k=b.ad+v;if(g0.has(k))return g0.get(k).clone();const l=[],R=s=>(((Math.sin((v*71+l.length*13+s*7.7)*12.9898)*43758.5)%1)+1)%1,o=new T.Group(),sh=b.ad==='sehir'||b.ad==='aksam'||b.ad==='gece'||b.ad==='yagmur',islak=b.ad==='yagmur';
 const yol=sh?zemin('paver',2.6,UZ/3.2,{color:islak?0x5a6478:0xc9c4c4,roughness:islak?.16:.8,envMapIntensity:islak?1.4:.4}):b.ad==='orman'?zemin('path',2.4,UZ/4,{color:0xffe6c0}):karM();o.add(duz(8.6,UZ,yol,0));
 if(sh){const kal=zemin('wall',6,UZ/3,{color:islak?0x8a94aa:0xd9d4cc});for(const s of[-1,1]){const k=new T.Mesh(new T.BoxGeometry(5,.35,UZ),kal);k.position.set(s*6.8,.17,-UZ/2);k.receiveShadow=true;o.add(k)}o.add(duz(60,UZ,zemin('grass',14,UZ/4.3,{color:0xb8d890}),-.05));
  for(const s of[-1,1]){let z=-1;while(z>-UZ+5){const n='ABCDEFGH'[R(1)*8|0],bg=tek('sehir/building_'+n+'_withoutBase').geo.boundingBox,q=5.6+R(2)*1.2,w=(bg.max.x-bg.min.x)*q;l.push(['sehir/building_'+n+'_withoutBase',s*(9.6+.65*q-1),-.25,z-w/2,q,s>0?-Math.PI/2:Math.PI/2]);z-=w+.25}
   for(let i=0;i<2;i++)l.push(['sehir/streetlight',s*4.75,.35,-5-i*15,5.2,s>0?0:Math.PI]);l.push(['sehir/bench',s*5.7,.35,-12+R(3)*3,5.5,s*Math.PI/2],['sehir/firehydrant',s*5,.35,-20,4.4],['orman/Tree_3_A_Color1',s*6.4,.35,-9-R(4)*2,1.05,R(5)*6],['parkur/cit',s*6.2,.35,-24,.46],[R(6)>.5?'sehir/dumpster':'sehir/watertower',s*6.6,.35,-27,R(6)>.5?4:3.2])}}
 else{o.add(duz(90,UZ,b.ad==='orman'?zemin('grass',22,UZ/4,{color:0xc6ea96}):karM(),-.06));const ag=b.ad==='orman'?['Tree_1_A','Tree_2_B','Tree_3_B','Tree_1_B','Tree_4_A','Tree_2_A']:['Tree_4_A','Tree_4_B','Tree_4_C'];
  for(const s of[-1,1]){for(let i=0;i<9;i++)l.push(['orman/'+ag[R(1)*ag.length|0]+'_Color1',s*(7+R(2)*3+(i%3)*5.5),0,-1.5-i*3.2,.95+R(3)*.5,R(4)*6]);
   if(b.ad==='orman'){for(let i=0;i<6;i++)l.push(['orman/'+['Bush_1_C','Bush_2_C','Rock_1_D','Rock_3_J','Grass_1_C','Grass_2_C'][i]+'_Color1',s*(5+R(5)*1.2),0,-3-i*4.6,1+R(6)*.4,R(7)*6])}
   else{l.push(['bayram/snowman_'+(R(5)>.5?'A':'B'),s*5.8,0,-6-R(6)*4,.95,-s*.8],['bayram/lantern_decorated',s*4.9,0,-15,.85],['bayram/christmas_tree_decorated',s*6.6,0,-22,1.05],['bayram/present_D_yellow',s*5.1,0,-20.5,1],['bayram/present_A_red',s*5.5,0,-24.3,1.3],['orman/Rock_1_D_Color1',s*5.4,0,-28,1])}}}
 const ry=[];if(b.ad!=='orman')for(const x of[-1,0,1])for(let i=0;i<UZ/5;i++)ry.push(['bayram/tracks_straight',x*SW,.0,-2.5-i*5,[3.9,2.2,5]]);const r=birles(ry.length?ry:[['orman/Rock_2_A_Color1',4.5,0,-3]]),d=(ort[sh?'sh'+v:k]??=birles(l)).clone();r.traverse(q=>q.castShadow=false);o.add(r,d);g0.set(k,o);return o.clone()}
const ODUL=['altin','miknatis','ucus','can'],odT={};
const odulT=n=>{if(odT[n])return odT[n];const t=new T.CanvasTexture(foto({altin:'arac/coin',miknatis:'parkur/power_blue',ucus:'parkur/spring_pad_red',can:'parkur/heart_red'}[n],{b:256,don:-.3}));t.colorSpace=T.SRGBColorSpace;return odT[n]=t};
let bitirF=[];
let hazirlandi=0;
export async function baslat(){await getir('sehir','parkur','orman','bayram','arac',...KAR.map(k=>'kr_'+k.id));Ses.muzik('kosu');for(const b of BOL)for(let i=0;i<3;i++)parcaYap(b,i);vitrin();ODUL.forEach(odulT);
 const P=['barrier_2x1x1_red','barrier_2x1x1_yellow','barrier_2x1x2_blue','pillar_2x2x4','spring_pad_red','heart_red','power_blue','diamond_blue','arch_wide_blue','arch_wide_yellow','arch_wide_red','platform_slope_4x6x4_blue','platform_slope_4x6x4_red','platform_slope_4x6x4_yellow'].map(n=>'parkur/'+n);if(!hazirlandi){hazirlandi=1;await isit([...g0.values()],false);await isitAd([...P,'arac/coin','bayram/train_locomotive','bayram/train_wagon',...['taxi','police','sedan','hatchback','stationwagon'].map(n=>'sehir/car_'+n)])}}
export function bitir(){bitirF.forEach(f=>f());bitirF=[];fx.hiz=0;g0.forEach(o=>o.traverse(q=>q.geometry?.dispose()));g0.clear()}
const kamF=()=>{const d=innerWidth<innerHeight;cam.fov=d?66:52;cam.updateProjectionMatrix();return d};
function vitrin(){bitirF.forEach(f=>f());bitirF=[];sahne({hava:'gunduz',golge:15,sis:[55,150],egim:[0,.0011]});const dik=kamF();for(let i=0;i<4;i++){const p=parcaYap(BOL[0],i%3);p.position.z=6-i*UZ;S.add(p)}
 const is=isinlar(0xfff2a8,{y:1.4,z:-3.5,r:9});let k=null;secici({anahtar:'kosu',liste:KAR,ust:logo(L('Koş Koş','Lauf Lauf'))+rekorH(ben().rekor.kosu),degis(q){if(k)S.remove(k.o);k=karakter('kr_'+q.id,q.s);k.oyna(q.idle);S.add(k.o)},basla:q=>kos(q)});
 dongu((dt,t)=>{is(dt);k.mx.update(dt);k.o.rotation.y=Math.sin(t*.5)*.6;cam.position.set(1.1,2.1,dik?6.6:5.6);cam.lookAt(0,dik?.7:1.15,0)})}
function kos(KR){sahne({hava:'gunduz',golge:19,sis:[60,125],egim:[0,.0016]});let dik=true;bitirF.push(boyutta(()=>dik=kamF()));
 const yas=ben().yas,V0=yas<=7?10:12,V1=yas<=7?19:25;
 const h=karakter('kr_'+KR.id,KR.s);h.o.rotation.y=Math.PI;S.add(h.o);h.oyna(KR.run);const gl=temas(.75,.45);S.add(gl);const pr=new Parca(200),pi=new Parca(120,true);S.add(pr.m,pi.m);const ya={kar:yagis(true),yagmur:yagis(false)};S.add(ya.kar,ya.yagmur);
 const hud=el(`<div class="hud"><div class="hp">${img('altin')}<b id="ka">0</b></div><div class="hp">${sim('sneaker-move')}<b id="km">0</b></div><div class="hp can">${[0,1,2].map(()=>img('kalp')).join('')}</div></div>`),kE=hud.querySelector('#ka'),mE=hud.querySelector('#km'),cE=hud.querySelectorAll('.can img');
 let d=window.__d0||0,v=V0,se=0,x=0,y=0,vy=0,yuv=0,can=3,al=0,dok=0,say=3.2,uc=0,mik=0,bit=0,kasil=0,egik=0,onc=0,adimT=0,sars=0;const nes=[],alt=[],par=[];let son=d+40,sonP=(Math.floor(d/UZ)-1)*UZ,kapiS=d+260,kapi=null,hz=0,frenle=1;
 const bolge=m=>BOL[Math.floor(Math.max(0,m)/420)%BOL.length];
 const parcaEkle=()=>{const p=parcaYap(bolge(sonP),(sonP/UZ+3|0)%3);p.d=sonP;sonP+=UZ;S.add(p);par.push(p)};for(let i=0;i<6;i++)parcaEkle();
 const koy=(o,q)=>{o.position.x=q.s*SW;o.position.z=-(q.d-d);S.add(o);nes.push(Object.assign(q,{o}));return q};
 const altin=(s,m,yy=.55,k='arac/coin')=>{const o=esya(k,k==='arac/coin'?1.75:k.includes('heart')?.9:.75);o.castShadow=k!=='arac/coin';const q={s,d:m,y:yy,o,k};o.position.set(s*SW,yy,-(m-d));S.add(o);alt.push(q)};
 function alcak(s,m){const o=esya(sec(['parkur/barrier_2x1x1_red','parkur/barrier_2x1x1_yellow']),[1.05,.95,.9]);koy(o,{s,d:m,u:.9,h:.9,tip:'al'})}
 function yuksek(s,m){const o=new T.Group();for(const a of[-1,1]){const p=esya('parkur/pillar_2x2x4',[.16,.68,.16]);p.position.x=a*1.05;o.add(p)}const c=esya('parkur/barrier_2x1x2_blue',[1.15,.62,.6]);c.position.y=1.42;o.add(c);koy(o,{s,d:m,u:.6,h:2.7,b:1.4,tip:'yu'})}
 function araba(s,m,git=0){const o=esya('sehir/car_'+sec(['taxi','police','sedan','hatchback','stationwagon']),2.1);const w=new T.Group();o.position.y=.29;o.rotation.y=git?0:Math.PI;w.add(o);koy(w,{s,d:m,u:4.6,h:1.55,tip:'ar',git})}
 function tren(s,m,n,git=0,rampa=false){const o=new T.Group();let z=0;if(rampa){const r=esya('parkur/platform_slope_4x6x4_'+sec(['blue','red','yellow']),[.56,.71,.95]);r.position.z=-2.85;o.add(r);z=5.7}
  for(let i=0;i<n;i++){const l=i===0&&!rampa,q=esya('bayram/'+(l?'train_locomotive':'train_wagon'),l?[5,4.9,5]:[5,5.2,5]);q.position.z=-z-2.45;q.rotation.y=l?0:Math.PI;o.add(q);z+=5.05}koy(o,{s,d:m,u:z,h:2.84,tip:'tr',git,rampa:rampa?5.7:0})}
 function diz(){const z=sinir(son/1800,0,1),ara=ras(15,20)+v*.35,m=son;son+=ara;if(m>kapiS){const od=kar(ODUL).slice(0,3);kapi={od,d:m+34,ok:false};const o=new T.Group();od.forEach((n,i)=>{const a=esya('parkur/arch_wide_'+['blue','yellow','red'][i],[.42,.92,.6]),p=new T.Mesh(new T.PlaneGeometry(1.7,1.7),new T.MeshBasicMaterial({map:odulT(n),transparent:true,toneMapped:false,fog:false}));a.position.x=p.position.x=(i-1)*SW;p.position.y=2.1;p.position.z=.2;o.add(a,p)});o.position.z=-(kapi.d-d);S.add(o);kapi.o=o;son=m+34+30;kapiS+=yas<=7?330:300;return}
  const L3=[-1,0,1].sort(()=>Math.random()-.5),r=Math.random();
  if(r<.2+(.5-z)*.3){const[a,b,c]=L3;Math.random()<.5?alcak(a,m):yuksek(a,m);if(Math.random()<.3+z*.4)araba(b,m);for(let i=0;i<6;i++)altin(c,m-5+i*2)}
  else if(r<.45){const[a,b,c]=L3;alcak(a,m);for(let i=0;i<5;i++){const t=i/4*2-1;altin(a,m+t*4,.6+2*(1-t*t))}if(z>.15)araba(b,m);if(z>.4&&Math.random()<.5)yuksek(c,m)}
  else if(r<.62){const[a,b,c]=L3;tren(a,m,2+(z>.4),0,true);const n=2+(z>.4);for(let i=0;i<n*2+1;i++)altin(a,m+7+i*2.3,2.84+.6);if(Math.random()<.6)alcak(b,m+4);if(z>.3)alcak(c,m+9);son+=n*5+5}
  else if(r<.78){const[a,b,c]=L3;tren(a,m,2);if(z>.25)tren(b,m+3,1);for(let i=0;i<6;i++)altin(c,m+i*2.2);son+=8}
  else if(r<.9){const[a,b]=L3;tren(a,m+22,2,z>.2?7:4);for(let i=0;i<6;i++)altin(b,m-4+i*2);son+=6}
  else{const[a,b,c]=L3;[a,b,c].forEach((s,i)=>i<2||z>.5?(i%2?yuksek(s,m):alcak(s,m)):0);const k=Math.random();k<.25&&m>150?yayKoy(c,m+10):altin(c,m+7,1,can<3&&k<.6?'parkur/heart_red':k<.8?'parkur/power_blue':'parkur/diamond_blue')}}
 const yayKoy=(s,m)=>{const o=esya('parkur/spring_pad_red',1.15);koy(o,{s,d:m,u:1.2,h:.2,tip:'yay'})};
 const ucur=()=>{uc=5.2;vy=0;Ses.cal('jump',{v:.8,hiz:.7});Ses.soyle(L('Uçuyoruz!','Wir fliegen!'));for(let i=0;i<34;i++)altin(Math.round(Math.sin(i*.35)*1.3),d+16+i*2.6,8.2);h.oyna(KR.jump);};
 const zipla=()=>{if(bit||say>0)return;if(uc>0)return;if(yuv>0)yuv=0;if(y<=onc+.12){vy=12.2;h.oyna(KR.jump,{gec:.08});Ses.cal('jump',{v:.5});pr.at(x,y+.1,0,{n:6,renk:[0xe8e0d0],hiz:2,boy:.22,om:.4,yer:2})}else kasil=.18},
  yuvar=()=>{if(bit||say>0||uc>0)return;if(y>onc+.2)vy=-20;yuv=.72;KR.roll?h.oyna(KR.roll,{gec:.05,hiz:KR.id==='robo'?1.6:1.15}):0;Ses.cal('cevir',{v:.6,hiz:.7})},yan=a=>{if(bit||say>0)return;const n=sinir(se+a,-1,1);if(n!==se){se=n;egik=a;Ses.nota(a>0?520:470,0,.07,.05,'sine')}};
 let p0=null;const bas=e=>{p0=[e.clientX,e.clientY]},git=e=>{if(!p0)return;const a=e.clientX-p0[0],b=e.clientY-p0[1];if(Math.max(Math.abs(a),Math.abs(b))<26)return;Math.abs(a)>Math.abs(b)?yan(Math.sign(a)):b<0?zipla():yuvar();p0=null},kal=()=>p0=null,tus=e=>({ArrowLeft:()=>yan(-1),ArrowRight:()=>yan(1),ArrowUp:zipla,ArrowDown:yuvar})[e.key]?.();
 const C=document.getElementById('c');C.addEventListener('pointerdown',bas);C.addEventListener('pointermove',git);addEventListener('pointerup',kal);addEventListener('keydown',tus);bitirF.push(()=>{C.removeEventListener('pointerdown',bas);C.removeEventListener('pointermove',git);removeEventListener('pointerup',kal);removeEventListener('keydown',tus)});
 const sy=el('<div class="gerisay"></div>');ipucu('kosu2','kaydir',L('Kaydır! Yukarı zıpla, aşağı yuvarlan!','Wische! Hoch springen, runter rollen!'),{y:66});let sonS=0;
 function vur(q){if(dok>0||uc>0||window.__d0)return;window.__vur?.(q.tip,d|0,y);can--;cE[can]?.classList.add('yok');dok=2;frenle=.35;sars=.5;Ses.cal('impact',{v:.7});pr.at(x,y+1,-.5,{n:22,renk:[0xffffff,0xffd23c,0xff7a4a],hiz:6});if(q.tip!=='tr'){q.firla=8}else{q.o.visible=false;q.yok=1}
  if(can<=0){bit=.01;h.oyna(KR.id==='sofia'?'Fall':KR.id==='robo'?'Fall':'Hit_A',{bir:true})}}
 const son_=()=>{hud.remove();const m=d|0,yn=rekor('kosu',m),y=Math.max(1,Math.round(al/12));sonuc({soz:yn?L('Yeni rekor!','Neuer Rekord!'):L('Harika koştun!','Toll gelaufen!'),rek:yn,puan:m>=700?3:m>=250?2:1,satir:[['sim:sneaker-move',L('Mesafe','Strecke'),m],['altin',L('Altın','Münzen'),al]],yildiz:y,tekrar:()=>{bitirF.forEach(f=>f());bitirF=[];kos(KR)},ek:[['users',L('Karakter','Figur'),vitrin]]})};
 let bb=0;
 dongu((dt,t)=>{if(say>0){say-=dt*1.35;const n=Math.ceil(say);if(n!==sonS&&n<4){sonS=n;sy.innerHTML=n>0?n:sim('caret-double-up');sy.classList.remove('pop');void sy.offsetWidth;sy.classList.add('pop');Ses.nota(n>0?440:880,0,.2,.15);if(n<=0)setTimeout(()=>sy.remove(),600)}}
  frenle=lerp(frenle,1,1-Math.exp(-dt*1.6));v=lerp(V0,V1,1-Math.exp(-d/1500));hz=say>0?0:bit?hz*Math.exp(-dt*4):v*frenle*(uc>0?1.35:1);if(say>0)h.oyna(KR.idle);d+=hz*dt;if(!bit&&say<=0)while(son<d+115)diz();
  if(bit){bit+=dt;if(bit>1.3&&bit<9){bit=10;son_()}}
  /* yolun parçaları ve bölge havası */
  for(const p of par)p.position.z=-(p.d-d)+2;if(par[0].d+UZ<d-12){S.remove(par.shift());parcaEkle()}
  const b=bolge(d+25);hava(b.h,1-Math.exp(-dt*1.1));for(const k of['kar','yagmur']){const u=ya[k].u;u.t.value=t;u.h.value+=hz*dt;u.o.value=lerp(u.o.value,b.yag===k?1:0,dt*1.2);ya[k].visible=u.o.value>.02}
  /* oyuncu */
  dok-=dt;mik-=dt;kasil-=dt;yuv-=dt;x=lerp(x,se*SW,1-Math.exp(-dt*13));egik=lerp(egik,0,1-Math.exp(-dt*7));let zem=0;
  for(const q of nes){const z=q.d-d;if(z>4||z+q.u<-1.2||q.yok||q.firla)continue;const ya2=Math.abs(x-q.s*SW)<1.25;if(!ya2)continue;if(q.tip==='yay'){if(z<.4&&z+q.u>-.4&&y<1&&uc<=0){ucur();q.yok=1}continue}
   if(z<.45&&z+q.u>-.35){if(q.b!=null){if(yuv<=0&&y<q.h-.5&&uc<=0)vur(q)}else{const ic=-z,tp=q.rampa&&ic<q.rampa?q.h*sinir((ic+.3)/q.rampa,0,1):q.h;if(y>=tp-.62)zem=Math.max(zem,tp);else if(uc<=0){if(q.tip==='tr'&&ic>1.2){se=Math.abs(x-(q.s-1)*SW)<Math.abs(x-(q.s+1)*SW)&&q.s>-1?q.s-1:q.s<1?q.s+1:q.s-1;egik*=-1;frenle=.75;sars=.2;Ses.cal('land',{v:.7})}else vur(q)}}}}
  onc=zem;if(uc>0){uc-=dt;y=lerp(y,8,1-Math.exp(-dt*4));vy=0;pi.at(x,y-.2,.4,{n:2,renk:[0xffb03c,0xff6a3c,0xfff0a0],hiz:2,boy:.3,om:.5,yer:3});if(uc<=0){vy=0;dok=1.2}}
  else{vy-=33*dt;y+=vy*dt;if(y<=zem){if(vy<-6){Ses.cal('land',{v:.35});pr.at(x,zem+.05,0,{n:5,renk:[0xe8e0d0],hiz:2,boy:.18,om:.35,yer:2})}y=zem;vy=0;if(kasil>0)zipla();else if(yuv<=0&&!bit&&say<=0)h.oyna(KR.run,{hiz:sinir(hz/12,.8,1.7)})}}
  h.o.position.set(x,y,0);h.o.rotation.y=Math.PI-egik*.5;const yk=!KR.roll&&yuv>0;h.k.rotation.x=yk?lerp(h.k.rotation.x,(.72-yuv)*8.7,1):0;h.k.scale.y=lerp(h.k.scale.y,yk?KR.s*.62:KR.s*(h.k.userData.sy||(h.k.userData.sy=1)),.4);h.k.position.y=yk?.55:0;h.o.visible=!(dok>0&&!bit&&(t*14|0)%2);h.mx.update(dt);gl.position.set(x,zem+.04,0);gl.material.opacity=.5*sinir(1-(y-zem)*.2,.1,1);
  adimT+=hz*dt;if(adimT>2.6&&y<=zem+.05&&say<=0){adimT=0;if(b.ad!=='sehir'&&b.ad!=='aksam')pr.at(x,y+.05,.2,{n:2,renk:[b.yag==='kar'?0xffffff:b.yag?0xbcd4f0:0xc9a878],hiz:1.6,boy:.16,om:.35,yer:3,vz:2})}
  /* engeller */
  for(let i=nes.length-1;i>=0;i--){const q=nes[i];if(q.git&&q.d-d<75&&!bit)q.d-=q.git*dt;if(q.firla){q.fy=(q.fy??5)-25*dt;q.o.position.y+=q.fy*dt+.05;q.o.rotation.x-=dt*6;q.o.rotation.z+=dt*4;q.d+=dt*(hz+9)}q.o.position.z=-(q.d-d);if(q.d+q.u<d-9){S.remove(q.o);nes.splice(i,1)}}
  /* toplananlar */
  for(let i=alt.length-1;i>=0;i--){const q=alt[i];let z=-(q.d-d);if(mik>0&&z>-13&&z<2&&q.k==='arac/coin'){q.s=lerp(q.s,x/SW,dt*9);q.y=lerp(q.y,y+.8,dt*9);q.d-=dt*4}q.o.position.set(q.s*SW,q.y+(q.k==='arac/coin'?0:Math.sin(t*3)*.15),z);q.o.rotation.y=t*3.2+q.d*.25;
   if(Math.abs(z)<.9&&Math.abs(q.s*SW-x)<1&&Math.abs(q.y-y-.7)<1.35){S.remove(q.o);alt.splice(i,1);if(q.k==='arac/coin'){al++;bb=(bb+1)%8;Ses.cal('coin',{v:.35,hiz:1+bb*.06});pi.at(x,q.y+.3,0,{n:5,renk:[0xffd23c,0xfff2a8],hiz:3,boy:.12,om:.4})}
    else if(q.k.includes('heart')){can=Math.min(3,can+1);cE[can-1].classList.remove('yok');Ses.dogru();pi.at(x,1,0,{n:16,renk:[0xff5a6a],hiz:4})}else if(q.k.includes('power')){mik=9;Ses.dogru();olay('magnet-straight','#ff5a6a');pi.at(x,1,0,{n:16,renk:[0x4aa8ff],hiz:4})}else{al+=10;Ses.dogru();yuzen('+10');pi.at(x,1,0,{n:16,renk:[0x7ad0ff],hiz:4})}}
   else if(z>7){S.remove(q.o);alt.splice(i,1)}}
  if(window.__bot)window.__bot({nes,d,se,y,hz,yan,zipla,yuvar,can,bit,uc,al,yuv,onc,kapi});
  /* sürpriz kapısı: hangi şeritten geçersen o ödül */
  if(kapi){const z=kapi.d-d;kapi.o.position.z=-z;if(z<.2&&!kapi.ok){kapi.ok=true;const n=kapi.od[se+1];Ses.dogru();pi.at(x,1.5+y,0,{n:40,renk:[0xffd23c,0x4ae07a,0x4aa8ff,0xff6a8a],hiz:8,om:1.1});if(n==='altin'){al+=15;yuzen('+15 '+img('altin'))}else if(n==='miknatis'){mik=12;olay('magnet-straight','#ff5a6a')}else if(n==='can'){if(can<3){can++;cE[can-1].classList.remove('yok');olay('heart','#ff5a7a')}else{al+=20;yuzen('+20 '+img('altin'))}}else if(uc<=0)ucur()}if(z<-10){S.remove(kapi.o);kapi=null}}
  pr.git(dt);pi.git(dt);kE.textContent=al;mE.textContent=d|0;
  sars=Math.max(0,sars-dt);fx.hiz=K.q>1?sinir((hz-15)/22,0,.35)+(uc>0?.35:0):0;const cy=(dik?5.6:4.5)+y*.62,cz=dik?8.6:7.2;cam.position.set(x*.62+(Math.random()-.5)*sars*.5,cy+(Math.random()-.5)*sars*.4,cz);cam.lookAt(x*.55,1.2+y*.72,-6.5);cam.rotation.z+=-egik*.012;golgeYeri(0,0,-9);U.uBend.value.x=Math.sin(d*.004)*.0009});}
