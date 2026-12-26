/* ---------- KÜTÜPHANE: yeni oyun buraya tek satırla eklenir ----------
   id: src/<id>.js dosyası, img/i-<id>.webp simgesi (alttaki sıra, geçiş) ve evsahne.js içindeki adası. grup: 'eglence' ya da 'ogren'.
   h: ana ekrandaki hava. r: geçiş renkleri. y: yazı rengi. Kural: eğlence oyunlarına işlem ya da soru konmaz. */
import {L} from './kayit.js';
export const OYUN=[
 {id:'kosu',grup:'eglence',ad:L('Koş Koş','Lauf Lauf'),h:'gunduz',r:['#7fe0ff','#1461e0'],y:['#fff36b','#ff9d1e']},
 {id:'tom',grup:'eglence',ad:L('Tom Kedi','Kater Tom'),h:'aksam',r:['#ffd27a','#f0672a'],y:['#ffd9a0','#ff7a2e']},
 {id:'bebek',grup:'eglence',ad:L('Moda','Mode'),h:'gunduz',r:['#ffc0e8','#d8308a'],y:['#ffe0f4','#ff5ab0']},
 {id:'tepe',grup:'eglence',ad:L('Tepe Yolu','Hügelfahrt'),h:'orman',r:['#c8ff8a','#1f9a3c'],y:['#d8ff6e','#4fd32a']},
 {id:'arena',grup:'eglence',ad:L('Kartopu','Schneeball'),h:'kar',r:['#d8f2ff','#3a78e0'],y:['#ffffff','#7fd0ff']},
 {id:'yapboz',grup:'eglence',ad:L('Bulmaca','Puzzle'),h:'gunduz',r:['#ffb0e0','#c22f96'],y:['#ffc0e8','#ff4fae']},
 {id:'lokanta',grup:'eglence',ad:L('Lokanta','Bistro'),h:'aksam',r:['#ffe07a','#e03a2f'],y:['#fff06b','#ff5a3c']},
 {id:'raf',grup:'eglence',ad:L('Raf Diz','Sortieren'),h:'orman',r:['#a0fff0','#12908a'],y:['#b0fff0','#22c8b0']},
 {id:'hafiza',grup:'eglence',ad:L('Eşini Bul','Memory'),h:'gece',r:['#c9a8ff','#4a1fb0'],y:['#e8c8ff','#a45cff']},
 {id:'turbino',grup:'eglence',ad:'Turbino',h:'aksam',r:['#ffc060','#d1311a'],y:['#fff36b','#ff4a1e']},
 {id:'satranc',grup:'ogren',ad:L('Satranç','Schach'),h:'orman',r:['#ffe07a','#7a3a1a'],y:['#fff06b','#ff9d1e']},
 {id:'say',grup:'ogren',ad:L('Say Say','Zähl mit'),h:'gunduz',r:['#c8ff8a','#2a9adf'],y:['#d8ff6e','#4fd32a']},
 {id:'tren',grup:'ogren',ad:L('Sayı Treni','Zahlenzug'),h:'kar',r:['#ff9a8a','#c0233a'],y:['#ffd0c8','#ff4a4a']},
 {id:'balon',grup:'ogren',ad:L('Balon','Ballons'),h:'gunduz',r:['#ffa8c8','#6a3ae0'],y:['#ffc0dc','#ff5a9a']},
];
