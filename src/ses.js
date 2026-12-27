/* ---------- SES: efektler, müzik, sesli anlatım ---------- */
import {kayit,yaz} from './kayit.js';
/* iPhone: yandaki sessiz anahtarı web seslerini susturur; 'playback' türü oyun sesini müzik gibi çaldırır */
const oturum=()=>{try{if(navigator.audioSession&&navigator.audioSession.type!=='play-and-record')navigator.audioSession.type='playback'}catch{}};
let ac,ana,muz,buf={};const AD=['coin','jump','land','break','fall','tik','koy','al','cevir','engine','impact','skid'];
export const baglam=()=>ac;
export function sesAc(){oturum();if(ac){if(ac.state!=='running')ac.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();ac.resume?.();ana=ac.createGain();ana.connect(ac.destination);muz=ac.createGain();muz.gain.value=.0;muz.connect(ana);seviye();AD.forEach(n=>fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{}))}
export function seviye(){if(ana)ana.gain.value=kayit.ses?1:0;if(!kayit.ses)window.speechSynthesis?.cancel()}
export function cal(n,{v=.6,hiz=1,don=false}={}){if(!ac||!buf[n])return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.playbackRate.value=hiz;s.loop=don;g.gain.value=v;s.connect(g).connect(ana);s.start();return{s,g,dur(){try{s.stop()}catch{}}}}
export function nota(f,t=0,s=.18,v=.18,tip='triangle',hed=ana){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),z=ac.currentTime+t;o.type=tip;o.frequency.value=f;g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(v,z+.012);g.gain.exponentialRampToValueAtTime(.0008,z+s);o.connect(g).connect(hed);o.start(z);o.stop(z+s+.03)}
const hz=n=>440*2**((n-69)/12);
export const dogru=()=>[72,76,79,84].forEach((n,i)=>{nota(hz(n),i*.075,.35,.16);nota(hz(n+12),i*.075,.25,.05,'sine')});
export const yanlis=()=>{nota(hz(58),0,.2,.13);nota(hz(55),.13,.3,.13)};
export const zafer=()=>[60,64,67,72,67,72,76,79].forEach((n,i)=>{nota(hz(n+12),i*.1,.45,.15);nota(hz(n),i*.1,.5,.08,'sine')});
/* müzik: akor yürüyüşü üzerinde marimba benzeri neşeli bir döngü. tarz: tempo ve gam değişir */
const TARZ={menu:[104,[[60,64,67],[57,60,64],[65,69,72],[67,71,74]]],kosu:[138,[[60,64,67],[67,71,74],[69,72,76],[65,69,72]]],tepe:[122,[[62,66,69],[67,71,74],[64,67,71],[69,73,76]]],sakin:[84,[[65,69,72],[60,64,67],[62,65,69],[67,71,74]]]};
let mt=0,ms=0,mz=0,mk=null;
export function muzik(k){if(k===mk)return;mk=k;clearInterval(mt);if(!ac){return}muz.gain.cancelScheduledValues(ac.currentTime);muz.gain.setTargetAtTime(k&&kayit.muzik?.5:0,ac.currentTime,.3);if(!k)return;ms=0;mz=ac.currentTime+.1;mt=setInterval(()=>{if(ac.state!=='running'||!kayit.muzik||document.hidden){mz=ac.currentTime+.1;return}const[bpm,ch]=TARZ[k],d=30/bpm;while(mz<ac.currentTime+.35){const b=ms%8,a=ch[(ms>>3)%4],t=mz-ac.currentTime,var2=(ms>>5)%2;
 if(b%4===0)nota(hz(a[0]-24),t,.42,.3,'triangle',muz);if(b%4===2)a.forEach(n=>nota(hz(n-12),t,.16,.07,'triangle',muz));
 const m=[0,2,1,2,0,1,2,1][(b+var2*3)%8];if(b!==3||var2)nota(hz(a[m]+12),t,.3,.13,'sine',muz);if((b===0||b===5)&&var2)nota(hz(a[(m+1)%3]+24),t,.22,.05,'sine',muz);
 if(k==='kosu'||k==='tepe'){const n=ac.createBufferSource(),g=ac.createGain();n.buffer=hisir();g.gain.setValueAtTime(b%4===2?.09:.03,mz);g.gain.exponentialRampToValueAtTime(.001,mz+(b%4===2?.12:.04));n.connect(g).connect(muz);n.start(mz,0,.13)}
 mz+=d;ms++}},90)}
export const muzikAyar=()=>{const k=mk;mk=null;muzik(null);mk=null;muzik(k)};
let hb;function hisir(){if(!hb){hb=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=hb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return hb}
/* telefonun kendi okuma sesiyle anlatım, internet gerekmez */
export function soyle(s,{hizli=false,kes=true,dil:d0}={}){if(!kayit.ses||!kayit.anlat||!window.speechSynthesis)return;try{const y=speechSynthesis;const kesti=kes&&(y.speaking||y.pending);if(kesti)y.cancel();const u=new SpeechSynthesisUtterance(String(s)),dil=(d0||kayit.dil)==='de'?'de':'tr';u.lang=dil==='de'?'de-DE':'tr-TR';const v=y.getVoices().find(q=>q.lang.toLowerCase().startsWith(dil));if(!v&&y.getVoices().length)return;if(v)u.voice=v;u.rate=hizli?1.15:.98;u.pitch=1.12;son_=u;clearTimeout(zm);if(kesti)zm=setTimeout(()=>y.speak(u),70);else y.speak(u)}catch{}}
export const acikMi=()=>kayit.ses;
/* tarayıcı sesi ancak parmak kalkınca açar: çalışana kadar her dokunuşta dene, konuşmayı da ilk dokunuşta uyandır */
let son_=null,zm=0,uyandi=false;for(const o of['pointerup','touchend','click'])addEventListener(o,()=>{if(!ac||ac.state!=='running')sesAc();if(!uyandi&&window.speechSynthesis){uyandi=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch{}}},{capture:true,passive:true});
