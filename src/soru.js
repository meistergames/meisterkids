/* ---------- SORULAR: yaşa ve başarıya göre ayarlanan işlemler ---------- */
import {ben,yaz} from './kayit.js';import {ras,kar} from './motor.js';
const r=(a,b)=>Math.floor(ras(a,b+1));
/* 1-3: 10'a kadar, 4-5: 20'ye kadar, 6-7: 100'e kadar, 8-10: çarpma ve bölme */
export const seviye=()=>{const b=ben();return b.sev.mat||=b.yas<=6?1:b.yas===7?3:b.yas===8?5:b.yas===9?7:8};
let seri=0,hata=0;export function sonucYaz(ok){const b=ben();seviye();if(ok){hata=0;if(++seri>=5&&b.sev.mat<10){b.sev.mat++;seri=0}}else{seri=0;if(++hata>=3&&b.sev.mat>1){b.sev.mat--;hata=0}}yaz()}
export function soru(s=seviye(),adet=3){let a,b,c,o='+';const k=Math.random();
 if(s<=1){a=r(1,4);b=r(1,3);c=a+b}else if(s===2){if(k<.6){a=r(1,6);b=r(1,4);c=a+b}else{a=r(3,8);b=r(1,a-1);o='−';c=a-b}}else if(s===3){if(k<.55){a=r(2,7);b=r(1,10-a);c=a+b}else{a=r(4,10);b=r(1,a-1);o='−';c=a-b}}
 else if(s<=5){if(k<.55){a=r(4,s*2);b=r(2,9);c=a+b}else{a=r(9,20);b=r(2,9);o='−';c=a-b}}else if(s<=7){if(k<.4){a=r(1,s)*10+r(0,9);b=r(2,s===6?9:39);c=a+b}else if(k<.75){a=r(20,90);b=r(3,s===6?9:a-5);o='−';c=a-b}else{a=r(2,5);b=r(2,5);o='×';c=a*b}}
 else if(s<=9||k<.7){a=r(2,s);b=r(2,10);o='×';c=a*b}else{b=r(2,9);c=r(2,10);a=b*c;o='÷'}
 const y=new Set([c]),f=c>20?[1,2,10,-1,-2,-10,3]:[1,2,-1,-2,3];let g=0;while(y.size<adet&&g++<60){const v=c+f[Math.random()*f.length|0];if(v>=0)y.add(v)}let z=c+4;while(y.size<adet)y.add(z++);
 return{s:`${a} ${o} ${b}`,c,y:kar([...y]),oku:`${a} ${{'+':'artı','−':'eksi','×':'çarpı','÷':'bölü'}[o]} ${b}`,okuDe:`${a} ${{'+':'plus','−':'minus','×':'mal','÷':'geteilt durch'}[o]} ${b}`}}
