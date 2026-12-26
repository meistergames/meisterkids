/* Phosphor ikonlarından (MIT) kullanılanları src/simge.js içine toplar. Yeni ikon: listeye ekle, çalıştır.
   Kullanım: node tools/simge.mjs <@phosphor-icons/core klasörü> */
import fs from 'fs';
const L='play arrow-clockwise house lock-simple lock-key microphone t-shirt trophy caret-left caret-right trash arrow-u-up-left plus heart star clock flag-checkered lightbulb moon user users user-switch hand-tap hand-pointing target shield lightning gauge tire scales x check puzzle-piece cards garage magnet-straight drop speaker-high speaker-slash music-notes megaphone translate sparkle info leaf snowflake sun-horizon planet sneaker-move paw-print bathtub cooking-pot tree bed couch timer backspace question caret-double-up steering-wheel smiley smiley-sad arrow-up crosshair coins dots-three fire eye cake monitor'.split(' ');
/* ince çizgili olması gerekenler kalın çizgi setinden */
const B=new Set('x check plus arrow-clockwise arrow-u-up-left caret-double-up question arrow-up'.split(' '));
const D=process.argv[2]+'/assets/',o={};for(const n of L){const f=D+(B.has(n)?`bold/${n}-bold.svg`:`fill/${n}-fill.svg`);if(!fs.existsSync(f)){console.log('YOK',n);continue}o[n]=fs.readFileSync(f,'utf8').replace(/^.*?<svg[^>]*>|<\/svg>\s*$/gs,'')}
fs.writeFileSync('src/simge.js',`/* tools/simge.mjs üretir. Phosphor Icons, MIT */\nconst I=${JSON.stringify(o)};\nexport const sim=(n,c='')=>\`<svg class="sm \${c}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">\${I[n]||''}</svg>\`;\n`);console.log(Object.keys(o).length,(fs.statSync('src/simge.js').size/1024|0)+' KB');
