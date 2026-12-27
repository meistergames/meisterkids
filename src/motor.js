/* ---------- MOTOR: çizim, ışık, efektler, model yükleme ----------
   Her oyun `sahne({...})` ile temiz bir sahne alır, `dongu(fn)` ile kare başına çalışır. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
import {hazirYukle,geometri,dugum,grupAl} from './paket3b.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {T,skClone};

export const cv=document.getElementById('c');
export const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputColorSpace=T.SRGBColorSpace;R.info.autoReset=true;
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;

/* kalite: 1 düşük, 2 orta, 3 yüksek. Yavaşlarsa çözünürlük kendiliğinden düşer. */
export const K={q:2,olcek:1};
export function kalite(q){K.q=q;K.olcek=1;globalThis.__ucuz=q<3;try{const[a,b]=(localStorage.mk_olcek||'').split(':');if(+a===q&&b>0)K.olcek=sinir(+b,.6,1)}catch{}boyut()}
/* ortak ayarlar: eğik dünya, kenar parlaması, ıslaklık, zaman */
export const U={uBend:{value:new T.Vector2()},uRim:{value:new T.Color(1,1,1)},uRimG:{value:.35},uZ:{value:0},uIslak:{value:0},uGece:{value:0}};

const yama=new WeakSet();
/* fresnel kenar ışığı + dünya eğimi, bütün model malzemelerine */
export function isle(m,{bend=true,rim=1,gece=0}={}){
 if(yama.has(m))return m;yama.add(m);/* telefonda cila, kadife ve yanardöner katmanları kapalı: her biri pikseli bir kez daha hesaplatır */if(globalThis.__ucuz&&m.isMeshPhysicalMaterial){if(m.clearcoat>.4)m.roughness*=.72;m.clearcoat=m.sheen=m.iridescence=0}const eski=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{eski.call(m,s,r);Object.assign(s.uniforms,U);
  if(bend)s.vertexShader='uniform vec2 uBend;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{float bz=max(0.,-mvPosition.z-6.);mvPosition.y-=uBend.y*bz*bz;mvPosition.x+=uBend.x*bz*bz;gl_Position=projectionMatrix*mvPosition;}');
  s.fragmentShader='uniform vec3 uRim;uniform float uRimG,uGece,uIslak;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float f=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=uRim*f*uRimG*${rim.toFixed(2)}*(.25+diffuseColor.rgb);
   ${gece?'float w=smoothstep(.52,.75,diffuseColor.b)*step(diffuseColor.r,diffuseColor.b);outgoingLight+=vec3(1.,.72,.34)*w*uGece*1.6;':''}}
   #include <opaque_fragment>`)};
 const k='mk'+bend+rim+gece+(m.userData.ek||'');m.customProgramCacheKey=()=>k;return m}

/* ---------- model paketleri ---------- */
/* pişmiş paketteki malzeme adı -> malzeme */
const UR={},sarO=(m,o)=>isle(m,o||{}),malzemeler=l=>{const m=l.map(k=>{const i=k.indexOf('/');return UR[k.slice(0,i)].malzeme(k.slice(i+1),sarO)});return m.length>1?m:m[0]},urYukle=async()=>{if(UR.esya)return;[UR.araba,UR.doga,UR.esya]=await Promise.all([import('./araba_motor.js'),import('./doga_motor.js'),import('./esya_motor.js')])};
/* arabalar, ağaçlar, bulut ve altın hazır kutu model değil: araba_motor.js ve doga_motor.js üretir, pakete aynı adla konur */
const URET={araba:['firetruck','tractor','tractor-shovel','race','police','ambulance','garbage-truck','suv-luxury','vehicle-monster-truck','vehicle-drag-racer'],arac:['vehicle-truck-red','vehicle-truck-green','vehicle-truck-yellow','vehicle-truck-purple','vehicle-motorcycle','cloud','coin'],sehir:['car_taxi','car_police','car_sedan','car_hatchback','car_stationwagon'],orman:null};
const EM=()=>import('./esya_motor.js'),EP=['sehir','parkur','bayram','yemek','ev','banyo','kazi'];
async function esyaUret(n,g){const E=await EM();for(const y of E.ADLAR)if(y.startsWith(n+'/'))Object.defineProperty(g.ad,y.slice(n.length+1),{configurable:true,enumerable:true,get(){const k=E.yap(y,(m,o)=>isle(m,o||{}));k.updateMatrixWorld(true);return k}})}
async function uret(n,g){if(!(n in URET))return;const[A,D]=await Promise.all([import('./araba_motor.js'),import('./doga_motor.js')]),d=new Set(D.ADLAR);for(const a of URET[n]||D.ADLAR.filter(a=>/_/.test(a)).map(a=>a+'_Color1')){const y=a.replace('_Color1','');Object.defineProperty(g.ad,a,{configurable:true,enumerable:true,get(){const k=d.has(y)?D.doga(y,m=>isle(m,{})):A.arac(a,m=>isle(m,{}));k.updateMatrixWorld(true);return k}})}}
const yuk=new GLTFLoader(),paket={},parca={};
export const P=n=>paket[n];/* tools/pisir.js için */export const uretilen=async n=>{await getir(n);const g=paket[n].ad;return Object.keys(g).filter(k=>Object.getOwnPropertyDescriptor(g,k).get)},ham=y=>bul(y);
let ISK;const kahraman=async n=>(await import('./kahraman_model.js')).kahramanPaket(n,await(ISK??=yuk.loadAsync('mdl/kr_iskelet.glb')));
export async function getir(...ad){if(ad.includes('hayvan')){ad=ad.filter(a=>a!=='hayvan');HM??=await import('./hayvan_model.js');await HM.hayvanYukle()}await Promise.all(ad.map(n=>paket[n]||(paket[n]=0,(/^kr_(sovalye|buyucu|dagci|gezgin)$/.test(n)?kahraman(n.slice(3)):['orman','araba','arac','sehir','parkur','yemek','ev'].includes(n)?Promise.resolve({scene:new T.Group(),animations:[]}):yuk.loadAsync('mdl/'+n+'.glb')).then(async g=>{
 g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(g.hazir)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.envMapIntensity=.55;if(m.map)m.map.anisotropy=4;m.metalness=Math.min(m.metalness,.1);m.roughness=Math.max(m.roughness,.45);isle(m,{gece:n==='sehir'?1:0})})}});
 g.scene.updateMatrixWorld(true);g.ad={};g.scene.children.forEach(c=>g.ad[c.name.replace(/[\s.]/g,'_')]=c);if(n in URET||EP.includes(n)){await Promise.all([hazirYukle(n),urYukle()]);await uret(n,g);if(EP.includes(n))await esyaUret(n,g)}paket[n]=g}).catch(e=>{delete paket[n];throw e}))));
 while(ad.some(n=>!paket[n]))await new Promise(r=>setTimeout(r,30))}
const bul=y=>{const[p,n]=y.split('/'),g=paket[p]?.ad[n];if(!g)throw Error('model yok: '+y);return g};
/* hareketli parçaları olan kopya (araba, hayvan) */
export const model=(y,s=1)=>{if(y.startsWith('hayvan/animal-'))return HM.duran(y.slice(14),s);const o=new T.Group(),d=dugum(y);let g;if(d){g=new T.Group();const me=(k,p)=>{const q=parca[k]??=(()=>{const q=geometri(k);return{geo:q.geo,mat:malzemeler(q.ad)}})(),m=new T.Mesh(q.geo,q.mat);m.castShadow=m.receiveShadow=true;p.add(m)};const yn=new T.Group();yn.rotation.y=-Math.PI/2;g.add(yn);me(y+'#g',yn);d.t.forEach(([ad,k,ps,ry])=>{const p=new T.Group();p.name=ad;p.position.set(...ps);ry.forEach(r=>{const f=new T.Group();f.name='ic';f.rotation.y=r;me(y+'#t'+k,f);p.add(f)});g.add(p)})}else if(paket[y.split('/')[0]]&&hazirVar(y)){g=esya(y)}else{g=bul(y).clone(true);g.position.set(0,0,0)}o.add(g);o.scale.setScalar(s);return o};
/* tek parça geometri: çok sayıda çizilen eşyalar için */
const hazirVar=y=>parca[y]?.hz||!!tekHazir(y),tekHazir=y=>{const q=geometri(y);return q&&(parca[y]={geo:q.geo,mat:malzemeler(q.ad),hz:1})};
/* kalabalık için hafif sürüm; köşeleri kendine ayrılır */
const uzP={};export const tekUzak=y=>uzP[y]??=(()=>{const q=geometri(y,true);return q?{geo:sikGeo(q.geo),mat:malzemeler(q.ad)}:tek(y)})();const sikGeo=g=>{const h=grupAl(g,0,g.index.count);g.groups.forEach(q=>h.addGroup(q.start,q.count,q.materialIndex));h.computeBoundingBox();h.computeBoundingSphere();return h};
export function tek(y){if(parca[y])return parca[y];{const q=tekHazir(y);if(q)return q}const g=bul(y),inv=g.matrixWorld.clone().invert(),by=new Map();
 g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),n=new T.BufferGeometry();
  for(const k of['position','normal','uv',...(o.material.vertexColors?['color']:[]),...(q.attributes.w?['w']:[])]){const a=q.attributes[k];if(!a)continue;const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent(i,c);n.setAttribute(k,new T.BufferAttribute(f,a.itemSize))}
  n.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));by.has(o.material)?by.get(o.material).push(n):by.set(o.material,[n])});
 /* parçaların nitelikleri aynı olsun (araba boyası 'w', renkler) */{const hp=[...by.values()].flat();for(const[k,z,d]of[['uv',2,0],['color',3,1],['w',1,-1]])if(hp.some(g=>g.attributes[k]))hp.forEach(g=>{if(!g.attributes[k])g.setAttribute(k,new T.BufferAttribute(new Float32Array(g.attributes.position.count*z).fill(d),z))})}
 const ge=[],ma=[];for(const[m,l]of by){ge.push(l.length>1?mergeGeometries(l):l[0]);ma.push(m)}
 const geo=ge.length>1?mergeGeometries(ge,true):ge[0];geo.computeBoundingSphere();geo.computeBoundingBox();return parca[y]={geo,mat:ma.length>1?ma:ma[0]}}
export const esya=(y,s=1)=>{const p=tek(y),m=new T.Mesh(p.geo,p.mat);m.castShadow=m.receiveShadow=true;Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);return m};
export function coklu(y,l,golge=true){const p=l.length>2?tekUzak(y):tek(y),m=new T.InstancedMesh(p.geo,p.mat,l.length),d=new T.Object3D();l.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.rotation.set(0,q[4]||0,0);const s=q[3]||1;Array.isArray(s)?d.scale.set(...s):d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=golge;m.receiveShadow=true;m.frustumCulled=l.length<40;if(m.frustumCulled)m.computeBoundingSphere();return m}
/* iskeletli karakter */
export function karakter(n,s=1){const g=paket[n],o=new T.Group(),k=skClone(g.scene);o.add(k);k.scale.multiplyScalar(s);k.traverse(q=>{if(q.isMesh)q.frustumCulled=false});const mx=new T.AnimationMixer(k),an={};g.animations.forEach(a=>an[a.name]=mx.clipAction(a));let su=null;const kp=[];k.traverse(q=>{if(q.name==='kapak')kp.push(q)});if(kp.length){const u=mx.update.bind(mx);let z=1+Math.random()*3;mx.update=dt=>{u(dt);z-=dt;if(z<-.16)z=2+Math.random()*3;const a=z<0?Math.sin(-z/.16*Math.PI):0;kp.forEach(q=>q.rotation.x=-.95+a*1.95);return mx}}
 return{o,k,mx,an,oyna(a,{gec=.16,hiz=1,bir=false}={}){const y=an[a];if(!y)return;y.timeScale=hiz;if(su===y&&!bir)return;y.reset();y.setLoop(bir?T.LoopOnce:T.LoopRepeat);y.clampWhenFinished=bir;y.fadeIn(gec).play();if(su&&su!==y)su.fadeOut(gec);su=y}}}
let HM=null;export const hayvan=(n,s=1)=>HM.canli(n,s);

const tx=new T.TextureLoader(),txs={},bekD=[];
/* istenen dokular inene kadar bekler (en çok 5 sn), yoksa ilk karede zemin siyah görünür */
export const dokuBekle=()=>Promise.race([Promise.all(bekD.splice(0)),new Promise(r=>setTimeout(r,5000))]);
export function doku(n,rx=1,ry=rx,renk=true){const k=n+rx+ry;if(txs[k])return txs[k];let t;bekD.push(new Promise(ok=>t=tx.load('tex/'+n+'.webp',ok,undefined,ok)));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(renk)t.colorSpace=T.SRGBColorSpace;return txs[k]=t}
export const zemin=(n,rx,ry,o={})=>isle(new T.MeshStandardMaterial({map:doku(n,rx,ry),normalMap:doku(n+'_n',rx,ry,false),roughness:.85,envMapIntensity:.4,...o}),{rim:.3});

/* ---------- gökyüzü: renk geçişi, güneş, gürültüden bulut ---------- */
const gokM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},g:{value:new T.Color()},s:{value:new T.Vector3(0,1,0)},t:{value:0},bu:{value:.6},yi:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,g,s;uniform float t,bu,yi;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float r=0.,w=.5;for(int i=0;i<4;i++){r+=w*n(p);p=p*2.03+7.;w*=.5;}return r+.03;}float fk(vec2 p){float r=0.,w=.5;for(int i=0;i<2;i++){r+=w*n(p);p=p*2.03+7.;w*=.5;}return r+.12;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b,a,pow(y,.55));float k=max(dot(v,s),0.);c+=g*(pow(k,350.)*6.+pow(k,14.)*.35);
 if(v.y>.02){vec2 q=v.xz/(v.y+.18)*1.5+t*.012;float f=fb(q),l=smoothstep(.48,.78,f)*smoothstep(.02,.22,v.y);float e=fk(q+s.xz*.18);c=mix(c,mix(b*.86,vec3(1.)*(.5+1.05*length(g)/1.7),clamp((f-e)*3.+.65,0.,1.)),l*bu);}
 if(yi>0.){vec2 q=v.xz/(abs(v.y)+.3)*60.;vec2 i=floor(q);float r=h(i);c+=step(.985,r)*smoothstep(.45,.05,length(fract(q)-.5))*yi*(.6+.4*sin(t*2.+r*90.));}
 gl_FragColor=vec4(c,1.);}`});
const gok=new T.Mesh(new T.SphereGeometry(1,32,20),gokM);gok.frustumCulled=false;gok.renderOrder=900;/* en son: yalnız boş kalan pikseller hesaplanır */

/* ---------- sahne ---------- */
export const S=new T.Scene();export const cam=new T.PerspectiveCamera(50,1,.1,400);S.environment=env;S.fog=new T.Fog(0xffffff,40,140);
export const gun=new T.DirectionalLight(0xffffff,3),yari=new T.HemisphereLight(0xffffff,0x888888,1);
gun.castShadow=true;gun.shadow.bias=-.0006;gun.shadow.normalBias=.035;gun.shadow.radius=3;
export const HAVA={
 gunduz:{a:0x1478ee,b:0xa9dcff,g:0xfff2d0,isik:0xfff1d8,guc:3.3,yb:0x9ccfff,yy:0x8fae6a,yg:1.15,yon:[-6,11,7],bu:.85,yi:0,gece:0,rim:0xcfe8ff,poz:1},
 orman:{a:0x2288e8,b:0xc4efd8,g:0xfff0c0,isik:0xffedc0,guc:3.4,yb:0xaadfff,yy:0x6f9a4c,yg:1.1,yon:[7,10,5],bu:.7,yi:0,gece:0,rim:0xe6ffd0,poz:1},
 kar:{a:0x4a94dc,b:0xc3dcf6,g:0xfff6e8,isik:0xfff3e4,guc:2.7,yb:0xcfe4ff,yy:0xc4d2e6,yg:1.3,yon:[-7,8,5],bu:.9,yi:0,gece:0,rim:0xffffff,poz:.8},
 aksam:{a:0x4a4fa8,b:0xffb27a,g:0xffa860,isik:0xffb070,guc:3.2,yb:0xa9a0ff,yy:0xa8705a,yg:.9,yon:[9,5.5,4],bu:.8,yi:.15,gece:.55,rim:0xffb890,poz:1.05},
 gece:{a:0x0b1440,b:0x35508f,g:0xb9ccff,isik:0xa9c0ff,guc:1.6,yb:0x5f7bd8,yy:0x2c3560,yg:1.05,yon:[-7,10,5],bu:.35,yi:1,gece:1,rim:0x7fa0ff,poz:1.25},
 ay:{a:0x05060f,b:0x141b3a,g:0xffffff,isik:0xffffff,guc:3.4,yb:0x44507a,yy:0x8a8fa0,yg:.7,yon:[-7,9,6],bu:0,yi:1.3,gece:.4,rim:0x9fb4ff,poz:1}};
const C=x=>new T.Color(x);let hv=null;
export function hava(ad,k=1){const h=HAVA[ad],l=(c,x)=>c.lerp(C(x),k),f=(o,p,x)=>o[p]+=(x-o[p])*k;hv=ad;
 l(gokM.uniforms.a.value,h.a);l(gokM.uniforms.b.value,h.b);l(gokM.uniforms.g.value,h.g);f(gokM.uniforms.bu,'value',h.bu);f(gokM.uniforms.yi,'value',h.yi);
 l(gun.color,h.isik);f(gun,'intensity',h.guc);l(yari.color,h.yb);l(yari.groundColor,h.yy);f(yari,'intensity',h.yg);l(S.fog.color,h.b);l(U.uRim.value,h.rim);f(U.uGece,'value',h.gece);f(R,'toneMappingExposure',h.poz);f(S,'environmentIntensity',ad==='gece'||ad==='ay'?.35:.75);
 gunY.lerp(new T.Vector3(...h.yon),k);gokM.uniforms.s.value.copy(gunY).normalize()}
const gunY=new T.Vector3(-6,11,7);
/* golge: gölge alanının yarıçapı, od: gölgenin takip ettiği nokta */
let od=new T.Vector3(),yar=20;
export function sahne({hava:h='gunduz',golge=20,sis=[40,140],fov=50,egim=[0,0]}={}){bosalt();yar=golge;const c=gun.shadow.camera;c.left=c.bottom=-golge;c.right=c.top=golge;c.near=1;c.far=golge*5;c.updateProjectionMatrix();const z=K.q>2?2048:K.q>1?1536:1024;gun.shadow.mapSize.set(z,z);gun.shadow.map?.dispose();gun.shadow.map=null;
 S.add(gok,gun,gun.target,yari,cam);S.fog.near=sis[0];S.fog.far=sis[1];cam.fov=fov;cam.near=.1;cam.far=400;cam.clearViewOffset();cam.up.set(0,1,0);cam.rotation.set(0,0,0);cam.updateProjectionMatrix();U.uBend.value.set(...egim);U.uRimG.value=.35;fx.hiz=0;fx.flu=0;od.set(0,0,0);hava(h,1);return S}
export const golgeYeri=(x,y,z)=>od.set(x,y,z);
export function bosalt(){dongu(null);S.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData?.at)o.geometry.dispose()});S.clear()}

/* ---------- görüntü hattı: HDR → parlama → ACES → renk ayarı, hızda kenar bulanıklığı ---------- */
const RT=(s=0,d=false)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:s,depthBuffer:d}),A=RT(4,true),B1=RT(),B2=RT(),C1=RT(),C2=RT();
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const gec=(u,f)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;'+f});
const parM=gec({t:{value:A.texture}},'void main(){vec3 c=min(texture2D(t,u).rgb,vec3(10.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.2,l),1.);}'),
 bulM=gec({t:{value:null},d:{value:new T.Vector2()}},'uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=.131*exp(-f*f*.09);c+=(texture2D(t,u+d*f*1.6).rgb+texture2D(t,u-d*f*1.6).rgb)*w;}gl_FragColor=vec4(c,1.);}'),
 sonM=gec({t:{value:A.texture},b1:{value:B1.texture},b2:{value:C1.texture},e:{value:1},h:{value:0},fl:{value:0},bg:{value:.5}},`uniform sampler2D b1,b2;uniform float e,h,fl,bg;
 vec3 aces(vec3 c){c*=e*.98;const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(o*c,0.,1.);}
 void main(){vec2 q=u-.5;float r=dot(q,q);vec3 c=texture2D(t,u).rgb;
 if(h>.01){float k=smoothstep(.05,.42,r)*h*.05;for(int i=1;i<6;i++)c+=texture2D(t,u-q*k*float(i)).rgb;c/=6.;}
 if(bg>0.){vec3 y=texture2D(b1,u).rgb+texture2D(b2,u).rgb;c+=y*bg;if(fl>0.)c=mix(c,texture2D(b2,u).rgb,0.);}
 c*=1.-r*.34;c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.24);c=mix(c,c*c*(3.-2.*c),.16);
 gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)),1.);}`);
export const fx={hiz:0,flu:0,bloom:.55};
const cek=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
export function ciz(){gun.target.position.copy(od);gun.position.copy(od).addScaledVector(gunY,yar*2.4/gunY.length());gokM.uniforms.t.value=saat;
 if(K.q<2){R.toneMapping=T.ACESFilmicToneMapping;const e=R.toneMappingExposure;R.toneMappingExposure=e*.62;R.setRenderTarget(null);R.render(S,cam);R.toneMappingExposure=e;return}
 R.toneMapping=T.NoToneMapping;R.setRenderTarget(A);R.render(S,cam);
 cek(parM,B1);const w=B1.width,h=B1.height;bulM.uniforms.t.value=B1.texture;bulM.uniforms.d.value.set(1/w,0);cek(bulM,B2);bulM.uniforms.t.value=B2.texture;bulM.uniforms.d.value.set(0,1/h);cek(bulM,B1);
 bulM.uniforms.t.value=B1.texture;bulM.uniforms.d.value.set(2/w,0);cek(bulM,C2);bulM.uniforms.t.value=C2.texture;bulM.uniforms.d.value.set(0,2/h);cek(bulM,C1);
 const u=sonM.uniforms;u.e.value=R.toneMappingExposure;u.h.value=fx.hiz;u.bg.value=fx.bloom;cek(sonM,null)}
export let W=1,H=1;const boyD=new Set();export const boyutta=f=>{boyD.add(f);f();return()=>boyD.delete(f)};
export function boyut(){W=innerWidth;H=innerHeight;const p=Math.min(devicePixelRatio||1,K.q>2?2.5:K.q>1?2:1.5)*K.olcek;R.setPixelRatio(p);R.setSize(W,H,false);const w=Math.round(W*p),h=Math.round(H*p);A.setSize(w,h);B1.setSize(w>>2,h>>2);B2.setSize(w>>2,h>>2);C1.setSize(w>>3,h>>3);C2.setSize(w>>3,h>>3);cam.aspect=W/H;cam.updateProjectionMatrix();boyD.forEach(f=>f())}
addEventListener('resize',boyut);

/* ---------- döngü ---------- */
let adim=null,son=0,kare=0,top_=0,onceki=null,kilitli=false;export let saat=0;export const dur={v:false};
export const dongu=f=>{adim=f;son=0;top_=kare=0;onceki=null};
/* iPhone'da sayfanın yetişemediği alt şerit yalnız kök zemin rengini gösterir: onu sahnenin alt kenarına uydur */
let zs=0;const px4=new Uint8Array(4),uz=document.documentElement;function zemRenk(){if(!uz.classList.contains('uzun')||(zs=(zs+1)%60)!==1)return;const g=R.getContext();let r=[0,0,0];for(const x of[.2,.5,.8]){g.readPixels(Math.floor(g.drawingBufferWidth*x),3,1,1,g.RGBA,g.UNSIGNED_BYTE,px4);for(let i=0;i<3;i++)r[i]+=px4[i]/3}uz.style.setProperty('--zem0',`rgb(${r.map(Math.round)})`)}
export function tik(dt){saat+=dt;adim?.(dt,saat);if(adim){ciz();zemRenk()}}
export const sim=dt=>{saat+=dt;adim?.(dt,saat)};
/* ölçüm: oyun başına kare hızı ve takılma sayısı; ebeveyn panelinde görünür, cihazdan çıkmaz */
export const olcum={n:0,t:0,tak:0,sifirla(){this.n=this.t=this.tak=0}};
function dn(t){requestAnimationFrame(dn);if(!adim||dur.v||document.hidden||window.__dur){son=0;kare=0;top_=0;return}const g=son?(t-son)/1000:.016;son=t;tik(Math.min(g,.05));
 if(++kare<30)return;if(g<1){olcum.n++;olcum.t+=g;if(g>.06)olcum.tak++}
 /* cihaz yetişemiyorsa çözünürlük küçük adımlarla iner ve sonraki açılışlar için hatırlanır */
 top_+=Math.min(g,.05);if(kare>=90){const o=top_/61;kare=30;top_=0;if(onceki){/* küçültmek işe yaramadıysa (düşük güç modu gibi) geri al, bir daha deneme */if(o>onceki.o*.94){K.olcek=onceki.k;kilitli=true;boyut()}else try{localStorage.mk_olcek=K.q+':'+K.olcek.toFixed(3)}catch{}onceki=null}
  if(!kilitli&&o>.0205&&K.olcek>.6){onceki={o,k:K.olcek};K.olcek=Math.max(.6,K.olcek*(o>.03?.8:.9));boyut()}}}
requestAnimationFrame(dn);

/* ---------- model fotoğrafı: ikonlar ve hafıza kartları ---------- */
/* küçük resimler yayından önce çekilir (tools/pisir.py -> img/h). Listede yoksa anında çekilir */
import HR from './hazir_resim.js';
const rk=(y,o)=>o?.ad||y+(o?JSON.stringify(o):''),rYol=k=>!globalThis.__pisir&&HR.includes(k)?'img/h/'+HR.indexOf(k)+'.webp':null,cekR=(y,o,k)=>{const c=foto(typeof y==='function'?y():y,o);if(globalThis.__pisir)(globalThis.__ik??={})[k]=c.toDataURL('image/webp',.93);return c};
export const fotoHazir=k=>rYol(k);
export const fotoUrl=(y,o)=>{const k=rk(y,o);return rYol(k)||cekR(y,o,k).toDataURL()};
export const fotoCiz=(y,o,f)=>{const k=rk(y,o),u=rYol(k);if(!u)return f(cekR(y,o,k));const i=new Image();bekD.push(new Promise(ok=>{i.onload=()=>{f(i);ok()};i.onerror=()=>{f(cekR(y,o,k));ok()}}));i.src=u};
/* yükleme perdesi arkasında bir kez çizdirir: gölgelendirici derleme ve karta yükleme oyuna kalmaz */
export async function isit(l,ayri=true){if(window.__dur&&!window.__isit)return;const g=l.filter(Boolean),es=g.map(o=>[o,o.parent,o.visible]),ek=[];const bek=()=>new Promise(k=>requestAnimationFrame(k));
 g.forEach(o=>{if(!o.parent)S.add(o);o.visible=true;o.traverse(q=>{if(q.isMesh&&q.frustumCulled){q.frustumCulled=false;ek.push(q)}})});const e=R.getRenderTarget();if(K.q>1){R.toneMapping=T.NoToneMapping;R.setRenderTarget(A)}let d;try{d=R.compileAsync(S,cam)}catch{}R.setRenderTarget(e);try{await d}catch{}
 if(ayri)for(const o of g){g.forEach(q=>q.visible=q===o);ciz();await bek()}else{ciz();await bek()}
 es.forEach(([o,p,v])=>{if(!p)S.remove(o);o.visible=v});ek.forEach(q=>q.frustumCulled=true)}
/* tek tek çizilen (t) ve çoğaltılan (c) eşyaları hazırlar */
export const isitAd=(t,c=[])=>{const a=new T.Group();for(const n of new Set(t))try{a.add(esya(n,.01))}catch(e){console.error(e)}for(const n of new Set(c))try{a.add(coklu(n,[[0,0,0,.01]]))}catch(e){console.error(e)}return isit([a])};
/* oyun açılınca ilk iki kare perde arkasında çizilir */
export const ilkKare=()=>window.__dur?0:new Promise(k=>{let n=0;const f=()=>++n>3||!adim?k():requestAnimationFrame(f);requestAnimationFrame(f)});
export const foto=(y,{b=192,don=-.5,yuk=.28,s=1.1,kutu=null}={})=>{const o=y.isObject3D?y:model(y),sc=new T.Scene();sc.environment=env;sc.environmentIntensity=.35;const l=new T.DirectionalLight(0xfff4e0,2.1);l.position.set(-3,5,5);const l2=new T.DirectionalLight(0x9fc8ff,.9);l2.position.set(4,1,-3);o.rotation.y=don;sc.add(o,l,l2,new T.HemisphereLight(0xffffff,0xc8b8e8,.45));o.updateMatrixWorld(true);
 const bx=kutu||new T.Box3().setFromObject(o),c=bx.getCenter(new T.Vector3()),z=bx.getSize(new T.Vector3()),h=Math.max(z.x,z.y,z.z*.6)*.5*s,k=new T.OrthographicCamera(-h,h,h,-h,.1,100);k.position.set(c.x,c.y+20*yuk,c.z+20);k.lookAt(c);
 const n=b*2,rt=new T.WebGLRenderTarget(n,n,{samples:4,colorSpace:T.SRGBColorSpace}),bend=U.uBend.value.clone(),tm=R.toneMapping,ex=R.toneMappingExposure,ge=U.uGece.value,rm=U.uRim.value.clone();U.uGece.value=0;U.uBend.value.set(0,0);U.uRim.value.set(1,1,1);R.toneMapping=T.NoToneMapping;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,k);const d=new Uint8Array(n*n*4);R.readRenderTargetPixels(rt,0,0,n,n,d);R.setRenderTarget(null);R.toneMapping=tm;R.toneMappingExposure=ex;U.uBend.value.copy(bend);U.uGece.value=ge;U.uRim.value.copy(rm);rt.dispose();
 const e=document.createElement('canvas');e.width=e.height=n;const x=e.getContext('2d'),im=x.createImageData(n,n),gm=v=>255*Math.min(1,Math.pow(v/255,1/2.2));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=((n-1-j)*n+i)*4,q=(j*n+i)*4,a=d[p+3];if(a){const l=(d[p]*.3+d[p+1]*.59+d[p+2]*.11);for(let c=0;c<3;c++){let v=Math.max(0,l+(d[p+c]-l)*1.42)*.66;v=gm(v)/255;v=v*.2+v*v*(3-2*v)*.8;im.data[q+c]=v*255}}im.data[q+3]=a}x.putImageData(im,0,0);
 const f=document.createElement('canvas');f.width=f.height=b;const y2=f.getContext('2d');y2.imageSmoothingQuality='high';y2.drawImage(e,0,0,b,b);return f};

/* parçacık patlaması: yıldız, toz, konfeti */
export class Parca{constructor(n=160,add=false){this.n=n;this.i=0;this.p=Array.from({length:n},()=>({l:0}));const g=new T.InstancedMesh(new T.OctahedronGeometry(.5,1),new T.MeshStandardMaterial({roughness:.5,emissive:0xffffff,emissiveIntensity:add?.9:.06}),n);g.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);if(add)g.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=diffuseColor.rgb*1.6;')};g.frustumCulled=false;g.castShadow=false;this.m=g;this.d=new T.Object3D()}
 at(x,y,z,{n=12,renk=[0xffd23c],hiz=4,om=.7,boy=.2,yer=9,yay=.2,vx=0,vy=0,vz=0}={}){for(let k=0;k<n;k++){const q=this.p[this.i=(this.i+1)%this.n],a=Math.random()*6.28,b=Math.random()*2-1,r=Math.sqrt(1-b*b),h=hiz*(.4+Math.random()*.6);Object.assign(q,{x:x+(Math.random()-.5)*yay,y:y+(Math.random()-.5)*yay,z:z+(Math.random()-.5)*yay,vx:Math.cos(a)*r*h+vx,vy:Math.abs(b)*h+vy,vz:Math.sin(a)*r*h+vz,l:om*(.6+Math.random()*.4),t:om,s:boy*(.6+Math.random()*.8),g:yer});this.m.setColorAt(this.i,C(renk[k%renk.length]))}this.m.instanceColor.needsUpdate=true}
 git(dt){this.p.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const s=q.s*Math.min(1,q.l/q.t*2);this.d.position.set(q.x,q.y,q.z);this.d.scale.setScalar(Math.max(s,.0001));this.d.rotation.set(q.l*7,q.l*5,0)}else this.d.scale.setScalar(.0001);this.d.updateMatrix();this.m.setMatrixAt(i,this.d.matrix)});this.m.instanceMatrix.needsUpdate=true}}
/* yağmur ya da kar: ekran kartında hareket eden parçacıklar */
export function yagis(kar){const n=kar?700:900,g=new T.BufferGeometry(),p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random()*36-18,y=Math.random()*20,z=Math.random()*36-30;for(let k=0;k<2;k++){p.set([x,y,z],i*6+k*3);e[i*2+k]=k}}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,1));
 const u={t:{value:0},o:{value:0},h:{value:0}};if(kar){const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'uniform float t,h;attribute float e;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*2.4,20.);p.x+=sin(t+p.y+position.z)*.6;p.z=mod(p.z+h+30.,36.)-30.;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(130./-q.z,16.)*(.6+.6*fract(position.x*7.));a=smoothstep(0.,3.,-q.z);}',fragmentShader:'uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.),smoothstep(.5,.1,d)*o*a*.9);}'}));m.frustumCulled=false;m.u=u;return m}
 const m=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'uniform float t,h;attribute float e;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*17.,20.)+e*.55;p.z=mod(p.z+h+30.,36.)-30.-e*.25;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);a=e;}',fragmentShader:'uniform float o;varying float a;void main(){gl_FragColor=vec4(.8,.88,1.,a*o*.42);}'}));m.frustumCulled=false;m.u=u;return m}
/* yumuşak temas gölgesi */
let tgT;export function temas(r=1,o=.4){if(!tgT){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);tgT=new T.CanvasTexture(c)}const m=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tgT,transparent:true,opacity:o,depthWrite:false,color:0}));m.scale.setScalar(r);m.renderOrder=1;return m}
/* sayı ve yazı levhası */
export function yazi(s,{renk='#fff',zem=null,kon='#1c2a4a',b=256,k=.62,yar=.5}={}){const c=document.createElement('canvas');c.width=c.height=b;const x=c.getContext('2d');if(zem){x.fillStyle=zem;x.beginPath();x.roundRect(b*.03,b*.03,b*.94,b*.94,b*yar);x.fill()}s=String(s);let f=b*k;const F=()=>x.font=`800 ${f}px Baloo`;F();while(x.measureText(s).width>b*.84){f*=.93;F()}x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(kon){x.lineWidth=f*.17;x.strokeStyle=kon;x.strokeText(s,b/2,b*.54)}x.fillStyle=renk;x.fillText(s,b/2,b*.54);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export const isin=new T.Raycaster();const mo=new T.Vector2();
/* iskeletli modele dokunma: üçgen üçgen aramak yerine her kemiğin elipsine bakar (190 ms yerine 0,1 ms) */
export function vurKur(kok,m){const g=m.geometry,u=g.userData.elips??=(()=>{const P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,b={};for(let i=0;i<P.count;i++){let k=0;for(let j=1;j<4;j++)if(W.getComponent(i,j)>W.getComponent(i,k))k=j;(b[I.getComponent(i,k)]??=new T.Box3()).expandByPoint(new T.Vector3().fromBufferAttribute(P,i))}return Object.entries(b).map(([k,q])=>({k:+k,c:q.getCenter(new T.Vector3()),r:q.getSize(new T.Vector3()).multiplyScalar(.49).max(new T.Vector3(.02,.02,.02))}))})(),mt=new T.Matrix4(),iv=new T.Matrix4(),ry=new T.Ray(),kr=new T.Sphere(new T.Vector3(),1),p=new T.Vector3();
 kok.traverse(o=>{if(o!==m)o.raycast=()=>{}});m.raycast=(rc,out)=>{for(const e of u){const bo=m.skeleton.bones[e.k];mt.copy(bo.matrixWorld).multiply(m.skeleton.boneInverses[e.k]).multiply(m.bindMatrix).multiply(new T.Matrix4().makeTranslation(e.c)).scale(e.r);iv.copy(mt).invert();ry.copy(rc.ray).applyMatrix4(iv);if(!ry.intersectSphere(kr,p))continue;const w=p.clone().applyMatrix4(mt);out.push({distance:rc.ray.origin.distanceTo(w),point:w,object:m})}}}
export function dokunulan(e,l){mo.set(e.clientX/W*2-1,1-e.clientY/H*2);isin.setFromCamera(mo,cam);const h=isin.intersectObjects(l,true)[0];if(!h)return null;let o=h.object;while(o&&!l.includes(o))o=o.parent;return{o,h}}
export const lerp=(a,b,k)=>a+(b-a)*k,sinir=(v,a,b)=>Math.min(b,Math.max(a,v)),ras=(a,b)=>a+Math.random()*(b-a),sec=l=>l[Math.random()*l.length|0],kar=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
