/* ---------- KÜTÜPHANE: yeni oyun buraya tek satırla eklenir ----------
   id: src/<id>.js dosyası ve img/k-<id>.webp kapağı. grup: 'eglence' ya da 'ogren'. genis: büyük kapak.
   Kural: eğlence oyunlarına işlem ya da soru konmaz, öğretme işi 'ogren' grubunda kalır. */
import {L} from './kayit.js';
export const GRUP=[['eglence',L('Eğlence','Spaß')],['ogren',L('Öğren','Lernen')]];
export const OYUN=[
 {id:'kosu',grup:'eglence',ad:L('Koş Koş','Lauf Lauf'),genis:true},
 {id:'tom',grup:'eglence',ad:L('Tom Kedi','Kater Tom')},
 {id:'tepe',grup:'eglence',ad:L('Tepe Tırmanışı','Hügelfahrt')},
 {id:'arena',grup:'eglence',ad:L('Kartopu Arenası','Schneeball-Arena')},
 {id:'yapboz',grup:'eglence',ad:L('Resimli Bulmaca','Puzzle')},
 {id:'lokanta',grup:'eglence',ad:L('Minik Lokanta','Kleines Restaurant')},
 {id:'raf',grup:'eglence',ad:L('Rafları Diz','Regal sortieren')},
 {id:'hafiza',grup:'eglence',ad:L('Eşini Bul','Memory')},
 {id:'turbino',grup:'eglence',ad:'Turbino',genis:true},
 {id:'say',grup:'ogren',ad:L('Say Bakalım','Zähl mit')},
 {id:'tren',grup:'ogren',ad:L('Sayı Treni','Zahlenzug')},
 {id:'balon',grup:'ogren',ad:L('Balon Patlat','Ballons'),genis:true},
];
