/* Satranç taşları: klasik (Staunton) siluetler. Her taşın boyu ve tepesi belirgin farklı, çevresinde kontur var; amaç uzaktan ve üstten de tanınması.
   At "A Beautiful Game" setinden (CC BY 4.0), ötekiler burada tornalanır */
import {T,tek,isle} from './motor.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const gm={},mt={},RENK={1:{g:0xfff1d2,a:0xd9b27a,t:0xffb21a,k:0x4a2408,i:0x6a3a14},[-1]:{g:0x2a2f45,a:0x141726,t:0xffc23a,k:0xffe9b8,i:0x07080f}};
const TABAN=[[0,0],[.4,0],[.43,.05],[.42,.11],[.35,.16],[.36,.2],[.29,.26]],GOV={
 P:[[.19,.36],[.13,.52],[.22,.6],[.22,.64],[.1,.68],[0,.7]],
 R:[[.27,.36],[.24,.66],[.27,.72],[.37,.8],[.37,.98],[.25,.98],[.25,.9],[0,.9]],
 B:[[.19,.42],[.12,.78],[.25,.86],[.25,.91],[.12,.95],[.22,1.06],[.24,1.16],[.18,1.32],[.07,1.45],[0,1.47]],
 Q:[[.21,.42],[.14,.92],[.28,1.02],[.28,1.07],[.15,1.11],[.19,1.25],[.36,1.45],[.31,1.45],[.2,1.38],[0,1.42]],
 K:[[.23,.42],[.17,1],[.31,1.1],[.31,1.16],[.18,1.2],[.21,1.32],[.35,1.52],[.32,1.57],[.16,1.66],[0,1.68]]};
function geo(h,w){const k=h+w;if(gm[k])return gm[k];const R=RENK[w],l=[],boya=(g,f,o=1)=>{g=g.index?g.toNonIndexed():g;for(const a in g.attributes)if(a!=='position'&&a!=='normal')g.deleteAttribute(a);const n=g.attributes.position.count,a=new Float32Array(n*3),c=new T.Color();for(let i=0;i<n;i++){f(c,g.attributes.position.getY(i));c.toArray(a,i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('aO',new T.BufferAttribute(new Float32Array(n).fill(o),1));l.push(g)},G=new T.Color(R.g),A=new T.Color(R.a),ana=(c,y)=>c.copy(G).lerp(A,Math.max(0,.85-y*2.6)),duz=r=>c=>c.set(r),kure=(r,x,y,z,q)=>boya(new T.SphereGeometry(r,18,14).translate(x,y,z),q||duz(R.t));
 if(h==='N'){const g=tek('satranc/N').geo.clone();g.rotateY(Math.PI);g.scale(1.14,1.16,1.14);boya(g,ana);for(const s of[-1,1])kure(.055,s*.155,1.18,.1,duz(R.i))}
 else{boya(new T.LatheGeometry([...TABAN,...GOV[h]].map(q=>new T.Vector2(...q)),40),ana);boya(new T.TorusGeometry(.355,.035,8,40).rotateX(1.5708).translate(0,.18,0),duz(R.t))}
 if(h==='P')kure(.225,0,.84,0,ana);
 if(h==='R'){for(let i=0;i<6;i++)boya(dilim(.34).rotateY(i*Math.PI/3+.52),ana,.35);boya(new T.CylinderGeometry(.25,.25,.02,30).translate(0,.915,0),duz(R.i))}
 if(h==='B'){kure(.085,0,1.52,0);boya(new T.BoxGeometry(.075,.36,.3).translate(0,0,.13).rotateZ(-.6).translate(.06,1.24,.03),duz(R.i))}
 if(h==='Q'){for(let i=0;i<8;i++)kure(.082,Math.sin(i*.7854)*.335,1.5,Math.cos(i*.7854)*.335);kure(.13,0,1.52,0)}
 if(h==='K'){boya(new T.BoxGeometry(.13,.52,.13).translate(0,1.92,0),duz(R.t));boya(new T.BoxGeometry(.4,.13,.13).translate(0,1.96,0),duz(R.t))}
 return gm[k]=mergeGeometries(l)}
function dilim(a){const s=new T.Shape();s.absarc(0,0,.385,-a,a,false);s.absarc(0,0,.25,a,-a,true);return new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:6}).rotateX(-1.5708).translate(0,.97,0)}
const kontur=w=>mt['k'+w]??=new T.ShaderMaterial({side:T.BackSide,uniforms:{c:{value:new T.Color(RENK[w].k)}},vertexShader:'attribute float aO;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.03*aO,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
export function tas(h,w=1,s=1){mt[w]??=isle(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.38,clearcoat:.6,clearcoatRoughness:.25,envMapIntensity:w>0?.35:.8}),{rim:w>0?.3:1.2});const g=new T.Group(),m=new T.Mesh(geo(h,w),mt[w]);m.castShadow=m.receiveShadow=true;const k=new T.Mesh(m.geometry,kontur(w));k.raycast=()=>{};m.add(k);if(h==='N')m.rotation.y=-.95;g.add(m);g.scale.setScalar(s);g.userData={h,w};return g}
