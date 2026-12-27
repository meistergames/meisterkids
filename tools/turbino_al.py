"""Turbino'nun çocuk sürümünü üretir: turbino deposunun index.html'ine kolaylık ve çevrimdışı yamaları uygular.
Kullanım: python3 tools/turbino_al.py <turbino klasörü>. Turbino gelişince yeniden çalıştır."""
import sys,shutil,os,re,json
K=sys.argv[1];H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','turbino');os.makedirs(H,exist_ok=True)
for d in('ico','tex','mdl'):shutil.copytree(f'{K}/{d}',f'{H}/{d}',dirs_exist_ok=True)
s=open(f'{K}/index.html',encoding='utf8').read()
def y(a,b,n=1):
    global s
    assert s.count(a)>=1,'yama yeri yok: '+a[:70]
    s=s.replace(a,b,n)
CD='https://cdn.jsdelivr.net/npm/three@0.180.0/'
y('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@600;800&display=swap">','<style>'+''.join(f"@font-face{{font-family:'Saira Condensed';font-weight:{w};src:url(../font/saira-condensed-{a}-{w}-normal.woff2) format('woff2');unicode-range:{r}}}" for w in(600,800) for a,r in(('latin','U+0000-00FF,U+0131,U+2000-206F,U+25A0-25FF'),('latin-ext','U+0100-0130,U+0132-02BA')))+'#net,#oda,#gb,#gb2{display:none!important}#quit{top:70px!important}#snd{top:120px!important}#menu h1{padding-left:70px!important}#pos,#lap{margin-left:62px}</style>')
i=s.index('<script type="importmap">');j=s.index('</script>',i)
import re;ad=sorted(set(re.findall(r"three/addons/([\w/]+/)",s)))
s=s[:i]+'<script type="importmap">{"imports":{"three":"../lib/three.module.min.js",'+','.join(f'"three/addons/{a}":"../lib/"' for a in ad)+'}}'+s[j:]
# kayıtlar asıl Turbino ile karışmasın
i=s.index('<script type="module">')+len('<script type="module">')
s=s[:i]+"\nconst localStorage=new Proxy({},{get:(o,k)=>window.localStorage.getItem('mkt_'+String(k))??undefined,set:(o,k,v)=>{window.localStorage.setItem('mkt_'+String(k),v);return true}});\nlocalStorage.turbinoSahne=JSON.stringify({saat:[0,1,1,2][Math.random()*4|0],hava:0,tek:1,dir:1});"+s[i:]
# 16. sürümde silinen yardımcı: ev ve park pistleri bunsuz açılmıyor
PROF='function prof(pts,w,b=.05){const s=new THREE.Shape();pts.forEach((p,i)=>i?(p.length>2?s.quadraticCurveTo(p[2],p[3],p[0],p[1]):s.lineTo(p[0],p[1])):s.moveTo(p[0],p[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:3,curveSegments:8});g.translate(0,0,-(w-b*2)/2);return g}'
if 'function prof(' not in s:y('const LVL=[',PROF+'\nconst LVL=[')
# rakip hızı ve öndeyken bekleme
y("const LVL=[{v:.8,a:.72,rub:.1,use:2.4},{v:.915,a:.89,rub:.08,use:1.3},{v:1,a:1.05,rub:.06,use:1}]","const LVL=[{v:.64,a:.545,rub:.16,use:4,yar:.4,yar2:.34},{v:.685,a:.59,rub:.14,use:3,yar:.42,yar2:.24},{v:.75,a:.655,rub:.11,use:2.2,yar:.2,yar2:.14}]")
y("+(localStorage.kgpLvl??1)","+(localStorage.kgpLvl??0)");y("state='load',shake=0,laps=3","state='load',shake=0,laps=2")
# rakip kolayda yalnız kendine turbo kullanır
y("if(ok)useItem(c)","if(ok){if(c===player||level>1||hi==='turbo')useItem(c);else{c.item=null;c.hold=3}}")
# direksiyon yardımı: el çekilince yola döner, virajda kendi yavaşlar
y("thr=inp.brake?0:1;brk=inp.brake;dr=inp.drift}","thr=inp.brake?0:1;brk=inp.brake;dr=inp.drift;const L=LVL[level],[t1,s1]=ai(c,dt);ste=clamp(Math.abs(ste)<.12?s1*L.yar:ste*.9+s1*L.yar2,-1,1);if(t1<0&&level<2&&!c.boost)thr=Math.min(thr,0)}")
y("const b=o.def.st[2];o.spin=t*(1.45-b*.07)","const b=o.def.st[2];o.spin=t*(1.45-b*.07)*(o===player?.5:1)")
y("sfx.pick();$('msg').textContent=r+'. oldun!'","sfx.pick();try{parent.postMessage({turbino:r},location.origin)}catch{}$('msg').textContent=r+'. oldun!'")
y("cup:()=>cup,","cup:()=>cup,inp,rank:()=>rankOf(player)+1,")
y('<div class="seg" id="diff"><button>Kolay</button><button>Normal</button><button>Zor</button></div>','<div class="seg" id="diff"><button>Çok kolay</button><button>Kolay</button><button>Orta</button></div>')
# arayüz: açıklama cümlesi ve kutu yok, düğmeler simge
SV=json.loads(re.search(r'const I=(\{.*?\});\n',open(os.path.join(H,'..','src','simge.js'),encoding='utf8').read()).group(1))
sm=lambda n:'<svg class="sm" viewBox="0 0 256 256" fill="currentColor">'+SV[n]+'</svg>'
i=s.index('<script type="module">')+len('<script type="module">');s=s[:i]+'\nconst SM='+json.dumps({n:sm(n) for n in('play','trophy','house','trash','garage','flag-checkered','arrow-u-up-left','caret-double-up','arrow-clockwise','caret-right','timer','star')})+';'+s[i:]
y('◀</button><b id="tn">',sm('caret-left')+'</button><b id="tn">');y('id="tx" aria-label="Sonraki pist">▶','id="tx" aria-label="Sonraki pist">'+sm('caret-right'))
y('aria-label="Önceki araba">◀',' aria-label="Önceki araba">'+sm('caret-left'));y('aria-label="Sonraki araba">▶','aria-label="Sonraki araba">'+sm('caret-right'))
for a,n in(('Hız','lightning'),('Yol tutuşu','tire'),('Denge','scales')):y(f'<div>{a}<div class="bar">',f'<div aria-label="{a}">{sm(n)}<div class="bar">')
y('<button>Çok kolay</button><button>Kolay</button><button>Orta</button>',''.join(f'<button aria-label="{a}">{sm("fire")*k}</button>' for k,a in((1,'Çok kolay'),(2,'Kolay'),(3,'Orta'))))
y('id="go">Yarış</button>','id="go" aria-label="Yarış"><span>'+sm('play')+'</span></button>');y('aria-label="Menüye dön">✕','aria-label="Menüye dön">'+sm('garage'))
y('<b>Ağır çekim</b>','<b></b>');y('id="rg">Geç','id="rg" aria-label="Geç">'+sm('caret-right'));y('id="pg">Devam','id="pg" aria-label="Devam"><span>'+sm('caret-right')+'</span>');y('Kupayı bırak, baştan başla',sm('trash'))
y('id="back">Araba değiştir','id="back" aria-label="Araba değiştir">'+sm('garage'));y('id="again">Tekrar yarış','id="again" aria-label="Tekrar yarış">'+sm('arrow-clockwise'))
y("$('lt').textContent=`Mahalle yükleniyor… %${Math.round(a/b*100)}`","$('lt').textContent=`%${Math.round(a/b*100)}`");y('Mahalle kuruluyor…','');y("$('lt').textContent=TRACKS[i].ad+' hazırlanıyor…'","$('lt').textContent=TRACKS[i].ad",9)
y("function note(t){$('note').textContent=t;noteT=2.2}","function note(){}");y("$('note').textContent='Ters yön!'","$('note').innerHTML=SM['arrow-u-up-left']")
y("$('lap').textContent=`Tur ${l}/${laps}`","$('lap').innerHTML=SM['flag-checkered']+`${l}/${laps}`");y("$('msg').textContent=r+'. oldun!'","$('msg').textContent=r+'.'");y("$('msg').textContent='Bas!'","$('msg').innerHTML=SM['caret-double-up']")
y("$('again').textContent=inCup?'Puan durumu':'Tekrar yarış'","$('again').innerHTML=SM[inCup?'trophy':'arrow-clockwise']")
s=re.sub(r"\$\('et'\)\.textContent=\['Birinci! .*?\]\[r-1\]","$('et').innerHTML=[1,2,3].map(k=>`<i class=\"${r<=4-k?'on':''}\">${SM.star}</i>`).join('')",s,count=1)
s=re.sub(r"\$\('back'\)\.textContent=(inCup\?[^;]*|'Araba değiştir');","$('back').innerHTML=SM.garage;",s)
y("$('eb').textContent=`En iyi turun ${fmt(player.best)}${nb?', yeni rekor!':` · rekor ${fmt(b)}`}`","$('eb').innerHTML=SM[nb?'trophy':'timer']+fmt(player.best)");y("${c===player?' (sen)':''}","",9);y("${k===cup.me?' (sen)':''}","",9);y("'yolda…'","'…'")
y("$('kupa').textContent=cup&&cup.i?`Kupaya devam et (${cup.i+1}/6)`:'Kupa: 6 pist'","$('kupa').innerHTML=SM.trophy+(cup&&cup.i?`${cup.i+1}/6`:'')")
y("$('ct').textContent=fin?'Kupa bitti':done?`${cup.i}. yarış tamam`:'Kupa'","$('ct').innerHTML=SM.trophy");y("${TRACKS[t].ad}</i>`).join('')","${i+1}</i>`).join('')")
s=re.sub(r"\$\('cn2'\)\.textContent=fin\?''.*?;\$\('cg'\)\.textContent=fin\?'Kürsüye':'Yarış';\$\('cq'\)\.textContent=[^;]*;","$('cn2').textContent='';$('cg').innerHTML='<span>'+SM[fin?'trophy':'play']+'</span>';$('cq').innerHTML=SM.garage;",s,count=1)
s=re.sub(r"\$\('pt'\)\.textContent=me===1.*?;\$\('pp'\)\.textContent=[^;]*;","$('pt').innerHTML=SM.trophy+me+'.';$('pp').textContent='';",s,count=1)
CS=open(os.path.join(H,'..','tools','turbino_stil.css'),encoding='utf8').read()
s=s.replace("const c=S.ctx=new A()","try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{};const c=S.ctx=new A()",1) # iPhone sessiz anahtarı
i=s.rindex('</head>');s=s[:i]+'<style>'+CS+'</style>'+s[i:]
for t in('oldun','Bas!','Araba değiştir<','Puan durumu','Gaz otomatik. Kaydır tuşunu virajda'):print('kalan' if t in s else 'temiz',t)
assert 'https://cdn' not in s and 'googleapis' not in s
open(f'{H}/index.html','w',encoding='utf8').write(s);print('tamam',len(s)//1024,'KB, eklentiler',ad)
