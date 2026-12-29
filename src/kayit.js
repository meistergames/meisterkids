/* ---------- KAYIT: yalnız bu cihazda durur, hiçbir yere gönderilmez ---------- */
const bos=()=>({ad:'',av:'fox',yas:7,yildiz:0,acik:{},sec:{},rekor:{},sev:{},gun:'',sn:0,oyun:{},yapboz:{},bul:{},yeniBul:0,satranc:{},bebek:null,foto:[],tom:{ac:80,uyku:90,temiz:85,mutlu:80,cis:60,t:Date.now()}});
let d;try{d=JSON.parse(localStorage.meisterkids||'null')}catch{}
export const kayit=Object.assign({cocuk:[],su:0,ses:true,muzik:true,anlat:true,dil:'tr',kalite:0,pin:'',sinir:30},d||{});
kayit.cocuk=kayit.cocuk.map(c=>({...bos(),...c}));
export const yaz=()=>{try{localStorage.meisterkids=JSON.stringify(kayit)}catch{}};
export const yeni=bos;
export const ben=()=>kayit.cocuk[kayit.su]||(kayit.cocuk[0]=bos());
export const bugun=()=>{const t=new Date();return`${t.getFullYear()}-${t.getMonth()+1}-${t.getDate()}`};
export function yildizVer(n){ben().yildiz+=n;yaz();document.dispatchEvent(new Event('yildiz'))}
/* L('Türkçe','Almanca') */
export const L=(tr,de)=>kayit.dil==='de'?de:tr;
