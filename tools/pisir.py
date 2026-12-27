"""Üretilen modelleri önceden hesaplayıp mdl/h_*.bin yapar. araba_motor, doga_motor ya da esya_motor değişince çalıştır; yayın, özet eski kaldıysa durur.
Kullanım: python3 tools/pisir.py <site adresi> <meshoptimizer kurulu klasör>"""
import sys,os,json,base64,hashlib,subprocess,tempfile,shutil
from playwright.sync_api import sync_playwright
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
oz=hashlib.sha256(b''.join(open(f'{K}/src/{f}_motor.js','rb').read() for f in('araba','doga','esya'))).hexdigest()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_context().new_page();g.add_init_script('window.__dur=1;window.__pisir=1;localStorage.meisterkids||=JSON.stringify({kalite:2,cocuk:[{ad:"D",av:"fox",yas:8,yildiz:9999,sev:{},sec:{},acik:{},rekor:{}}],sinir:0,ses:false})');g.goto(sys.argv[1])
    while not g.evaluate('()=>!!window.hazir'):g.wait_for_timeout(300)
    d=tempfile.mkdtemp()
    for P in('araba','arac','orman','sehir','parkur','bayram','yemek','ev','banyo','kazi'):
        r=g.evaluate("""async P=>{const c=(await(await import(new URL('tools/pisir.js',location.href).href)).default([P]))[P]||{},B=[];let y=0;const ek=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);B.push(u);const q=[y,u.length];y+=u.length;return q};for(const k in c)if(c[k].V){c[k].V=ek(c[k].V);c[k].I=ek(c[k].I)}return{j:JSON.stringify(c),b:await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]||'');f.readAsDataURL(new Blob(B))})}}""",P)
        if len(r['j'])>2:open(f'{d}/{P}.json','w').write(r['j']);open(f'{d}/{P}.ham','wb').write(base64.b64decode(r['b']))
    # küçük resimler: oyunlar gezilir, çekilen her resim kaydedilir
    g.evaluate("async()=>{const u=await import(new URL('src/ui.js',location.href).href);for(const n of ['fox','cat','panda','bunny','lion','penguin','monkey','koala','dog','tiger','elephant','bee'])u.ikon('hayvan/animal-'+n,{don:-.35,b:160,s:1.04});const m=await import(new URL('src/motor.js',location.href).href);await m.getir('hayvan','parkur');for(const n of ['bee','bunny','cat','chick','cow','crab','deer','dog','elephant','fish','fox','giraffe','koala','lion','monkey','panda','parrot','penguin','pig','tiger'])m.fotoUrl('hayvan/animal-'+n,{b:290,don:-.4});for(const n of['yildiz','altin','kalp','simsek','elmas'])u.IK[n]?.()}")
    for o in('hafiza','tom','bebek','lokanta','kosu','arena','tepe','say','balon','tren','raf','satranc','yapboz'):
        g.evaluate("o=>ac(o)",o);g.wait_for_timeout(400)
        g.evaluate("(document.querySelector('#oyun .oynat')||document.querySelector('.kartlar button,.boylar button'))?.click()");g.wait_for_timeout(400)
        if o=='tom':
            for q in('salon','mutfak','banyo','bahce','yatak'):
                g.evaluate("q=>document.querySelector('.oda[data-o='+q+']')?.click()",q);g.wait_for_timeout(250);g.evaluate("document.querySelector('.yb.mor')?.click()");g.wait_for_timeout(250)
        if o=='bebek':
            for i in range(14):g.evaluate("i=>{const q=[...document.querySelectorAll('#oyun button')].filter(b=>!b.closest('.secim')&&b.getBoundingClientRect().top>innerHeight-110);q[i]?.click()}",i);g.wait_for_timeout(600)
        g.evaluate("()=>motor.sim(.03)");g.evaluate("document.querySelector('#geri').click()");g.wait_for_timeout(500)
    ik=g.evaluate("()=>window.__ik");ks=sorted(ik);shutil.rmtree(f'{K}/img/h',ignore_errors=True);os.makedirs(f'{K}/img/h')
    for i,k in enumerate(ks):open(f'{K}/img/h/{i}.webp','wb').write(base64.b64decode(ik[k].split(',')[1]))
    open(f'{K}/src/hazir_resim.js','w').write('/* tools/pisir.py yazar: img/h/<sıra>.webp */\nexport default '+json.dumps(ks,ensure_ascii=False,separators=(',',':'))+'\n');print('resim',len(ks))
    b.close()
shutil.copy(f'{K}/tools/pisir.mjs',f'{sys.argv[2]}/pisir.mjs');subprocess.run(['node','pisir.mjs',d,f'{K}/mdl',oz],cwd=sys.argv[2],check=True)
