"""Say Say ve Sayı Treni 3D sahne açmaz; arka planları ve treni oyunun kendi modellerinden resme çevirir: img/d/*.webp
Kullanım: python3 tools/ders_resim.py <site adresi>"""
import sys,os,base64,io
from PIL import Image,ImageFilter,ImageEnhance
from playwright.sync_api import sync_playwright
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=f'{K}/img/d';os.makedirs(D,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_context(viewport={'width':450,'height':900},device_scale_factor=2).new_page();g.add_init_script('window.__dur=1;localStorage.meisterkids||=JSON.stringify({kalite:3,cocuk:[{ad:"D",av:"fox",yas:8,yildiz:9,sev:{},sec:{},acik:{},rekor:{}}],sinir:0,ses:false})');g.goto(sys.argv[1])
    while not g.evaluate('()=>!!window.hazir'):g.wait_for_timeout(300)
    g.add_style_tag(content='#ev,#oyun,#geri,#yukle,.pen{display:none!important}')
    r=g.evaluate("""async()=>{const M=await import(new URL('src/motor.js',location.href).href);await M.getir('bayram','orman');const o={};for(const[a,y]of[['lok','bayram/train_locomotive'],['vagon','bayram/train_tender_empty'],['vagon2','bayram/train_tender_presents_A']])o[a]=M.foto(y,{b:520,don:Math.PI/2-.0,yuk:.1,s:1.02}).toDataURL('image/png');return o}""")
    for k,v in r.items():
        im=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1])));im=im.crop(im.getbbox());im.thumbnail((460,460));im.save(f'{D}/{k}.webp',quality=88);print(k,im.size)
    for ad,hava,tur in(('cayir','gunduz','say'),('aksam','aksam','say'),('kis','kar','tren')):
        g.evaluate("""async([h,t])=>{const M=await import(new URL('src/motor.js',location.href).href),{T,S,cam}=M;M.bosalt();M.sahne({hava:h,golge:14,sis:[40,120],fov:40});const z=new T.Mesh(new T.PlaneGeometry(200,200).rotateX(-1.5708),M.zemin('grass',60,60,h==='kar'?{map:null,color:0xe9f1ff}:{color:0xe6ffba}));z.receiveShadow=true;S.add(z);const l={},K=h==='kar'?['Tree_4_B','Tree_4_A','Tree_4_C']:['Tree_1_B','Tree_2_B','Tree_3_B','Bush_1_C','Tree_1_A','Tree_2_D','Bush_2_C'];let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
          for(let i=0;i<64;i++){const x=(R()-.5)*34,d=-20-R()*18;(l[K[i%K.length]]??=[]).push([x,0,d,(.9+R()*.5)*(h==='kar'?.5:.62),i])}for(const x of[-5.4,5.6,-6.6,6.8])(l[K[1]]??=[]).push([x,0,-15-R()*3,h==='kar'?.5:.62,x]);if(h!=='kar')for(let i=0;i<90;i++)(l[i%2?'Grass_1_C':'Grass_2_A']??=[]).push([(R()-.5)*18,0,-9+R()*14,.35+R()*.4,i]);
          for(const n in l)S.add(M.coklu('orman/'+n+'_Color1',l[n]));cam.fov=46;cam.updateProjectionMatrix();cam.position.set(0,8.4,15);cam.lookAt(0,.2,-1);M.golgeYeri(0,0,-4);M.dongu(()=>{});for(let i=0;i<3;i++)M.tik(.02)}""",[hava,tur]);g.wait_for_timeout(1500);g.evaluate("()=>{for(let i=0;i<3;i++)motor.tik(.02)}")
        im=Image.open(io.BytesIO(g.screenshot())).convert('RGB').filter(ImageFilter.GaussianBlur(3.2));im=ImageEnhance.Brightness(im).enhance(1.0 if hava=='kar' else 1.22);im.save(f'{D}/{ad}.webp',quality=82)  # hafif bulanık: öndeki hayvan ve sayılar seçilsin;print(ad,os.path.getsize(f'{D}/{ad}.webp')//1024,'KB')
    b.close()
