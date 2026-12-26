/* Kaynak model paketlerinden (CC0) oyunda kullanılanları seçip tek dosyalarda toplar.
   Kullanım: node paketle.mjs <indirilen paketlerin klasörü> <çıktı klasörü> */
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,textureCompress,quantize,mergeDocuments,unpartition,getBounds,weld,resample,flatten,join} from '@gltf-transform/functions';
import sharp from 'sharp';import {execSync} from 'child_process';import fs from 'fs';
const [,,DL,OUT]=process.argv,io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const all=execSync(`find ${DL} -name '*.glb' -o -name '*.gltf'`,{maxBuffer:1e8}).toString().trim().split('\n');
const find=(dir,n)=>all.find(f=>f.includes(dir)&&new RegExp('/'+n+'\\.gl').test(f)&&!/samples/i.test(f));
const c4=(s)=>['blue','green','red','yellow'].map(c=>s+'_'+c);
const PK={
 sehir:['KayKit-City',['building_A_withoutBase','building_B_withoutBase','building_C_withoutBase','building_D_withoutBase','building_E_withoutBase','building_F_withoutBase','building_G_withoutBase','building_H_withoutBase','bush','bench','box_A','box_B','car_hatchback','car_police','car_sedan','car_stationwagon','car_taxi','dumpster','firehydrant','streetlight','trafficlight_A','trash_A','trash_B','watertower','road_straight','road_straight_crossing']],
 parkur:['kaykit-platformer',['cone','diamond_blue','diamond_green','diamond_red','diamond_yellow','heart_red','power_yellow','power_blue','star_yellow','spring_pad_red','signage_finish_wide','signage_arrow_stand_red',...c4('flag_A'),...c4('ball'),'barrier_2x1x1_red','barrier_2x1x1_yellow','barrier_2x1x2_blue','barrier_4x1x1_red','arch_wide_blue','arch_wide_red','arch_wide_yellow','hoop_yellow','pillar_2x2x4','platform_4x4x4_blue','platform_4x4x4_red','platform_4x4x4_green','platform_4x4x4_yellow','platform_slope_4x6x4_blue','platform_slope_4x6x4_red','platform_slope_4x6x4_yellow','platform_slope_4x6x4_green',...c4('platform_decorative_2x2x2'),...c4('platform_4x4x1'),'railing_straight_padded_red','bomb_A_red']],
 orman:['kaykit-forest',['Bush_1_A_Color1','Bush_1_C_Color1','Bush_2_A_Color1','Bush_2_C_Color1','Bush_3_A_Color1','Bush_4_A_Color1','Grass_1_A_Color1','Grass_1_C_Color1','Grass_2_A_Color1','Grass_2_C_Color1','Rock_1_A_Color1','Rock_1_D_Color1','Rock_1_J_Color1','Rock_2_A_Color1','Rock_2_C_Color1','Rock_3_A_Color1','Rock_3_E_Color1','Rock_3_J_Color1','Tree_1_A_Color1','Tree_1_B_Color1','Tree_1_C_Color1','Tree_2_A_Color1','Tree_2_B_Color1','Tree_2_C_Color1','Tree_2_D_Color1','Tree_3_A_Color1','Tree_3_B_Color1','Tree_3_C_Color1','Tree_4_A_Color1','Tree_4_B_Color1','Tree_4_C_Color1','Tree_Bare_1_A_Color1','Tree_Bare_2_A_Color1']],
 bayram:['kaykit-holiday',['train_locomotive','train_tender_empty','train_tender_presents_A','train_wagon','tracks_straight','snowman_A','snowman_B','christmas_tree_decorated','lantern_decorated','present_A_red','present_B_blue','present_C_green','present_D_yellow','present_sphere_A_red','present_sphere_B_blue','candycane_small','cookie','gingerbread_man','gingerbread_house_decorated','milk','football','basketball','hot_chocolate_decorated','snowball','bell_decorated']],
 yemek:['KayKit-Restaurant',['food_burger','food_dinner','food_stew','food_ingredient_bun_bottom','food_ingredient_bun_top','food_ingredient_burger_cooked','food_ingredient_cheese_slice','food_ingredient_lettuce_slice','food_ingredient_tomato_slice','food_ingredient_onion_rings','food_ingredient_potato_mashed','food_ingredient_carrot_pieces','food_ingredient_carrot','food_ingredient_cheese','food_ingredient_tomato','food_ingredient_ham','food_ingredient_ham_cooked','food_ingredient_lettuce','food_ingredient_bun','food_ingredient_potato','food_ingredient_onion','food_ingredient_steak','bowl','plate','plate_small','crate','crate_carrots','crate_tomatoes','crate_lettuce','crate_cheese','table_round_A','kitchentable_A_large','kitchentable_B_large','fridge_A_decorated','kitchencounter_sink_backsplash','kitchencounter_straight_A_decorated','kitchencounter_straight_B','stove_multi_decorated','cuttingboard','jar_A_medium','jar_B_medium','jar_C_medium']],
 ev:['KayKit-Furniture',['armchair_pillows','bed_double_A','bed_single_A','book_set','cabinet_medium_decorated','cactus_medium_A','cactus_small_B','couch_pillows','lamp_standing','lamp_table','pictureframe_large_A','pictureframe_large_B','pictureframe_medium','pictureframe_small_A','pictureframe_standing_A','pillow_A','pillow_B','rug_oval_A','rug_oval_B','rug_rectangle_stripes_A','rug_rectangle_A','shelf_B_large_decorated','shelf_A_big','table_low','table_small','chair_stool','cabinet_small_decorated']],
 /* Kenney Furniture Kit (obj2gltf ile çevrildi) ve Poly Haven ördeği: <indirilenler>/banyo/ */
 banyo:['/banyo/',['bathtub','bathroomSink','bathroomMirror','toilet','washer','bear','ordek']],
 hayvan:['cube-pets',null],
 arac:['Starter-Kit',['vehicle-truck-red','vehicle-truck-green','vehicle-truck-yellow','vehicle-truck-purple','vehicle-motorcycle','cloud','coin','platform-grass-large-round']],
};
const sizes={};
async function out(doc,n,tex=1024){await doc.transform(unpartition(),dedup(),prune({keepLeaves:true}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[tex,tex],quality:88}),quantize({quantizePosition:14}));await io.write(`${OUT}/${n}.glb`,doc);console.log(n,(fs.statSync(`${OUT}/${n}.glb`).size/1024|0)+' KB')}
const only=process.argv[4];
for(const[k,[dir,list]]of Object.entries(PK)){if(only&&only!==k)continue;
 const L=list||[...new Set(all.filter(f=>f.includes(dir)).map(f=>f.split('/').pop().replace(/\.gl.*/,'')))].sort(),D=new Document(),sc=D.createScene(k);D.getRoot().setDefaultScene(sc);
 for(const n of L){const f=find(dir,n);if(!f){console.log('YOK',k,n);continue}const d=await io.read(f);
  if(k!=='hayvan')d.getRoot().listAnimations().forEach(a=>a.dispose());
  else if(n!=='animal-cat')0;
  const b=getBounds(d.getRoot().listScenes()[0]);sizes[k+'/'+n]=b.min.map((v,i)=>[+v.toFixed(2),+b.max[i].toFixed(2)]);
  const an=d.getRoot().listAnimations();an.forEach(a=>['static','gesture-negative'].includes(a.getName())?(a.listSamplers().forEach(s=>s.dispose()),a.dispose()):a.setName(n+'|'+a.getName()));
  const map=mergeDocuments(D,d),s=map.get(d.getRoot().listScenes()[0]),g=D.createNode(n);s.listChildren().forEach(c=>{s.removeChild(c);g.addChild(c)});s.dispose();sc.addChild(g)}
 await out(D,k)}
/* karakterler: silahlar ve kullanılmayan hareketler çıkarılır */
const KEEP=['Running_A','Running_B','Jump_Full_Short','Jump_Idle','Jump_Start','Jump_Land','Dodge_Forward','Idle','Cheer','Death_A','Hit_A','Walking_A','Sit_Floor_Idle','Lie_Idle','Throw'];
if(!only||only==='kr')for(const[n,o,drop]of[['Knight','sovalye',/Sword|Shield/],['Barbarian','dagci',/Axe|Shield|Mug/],['Mage','buyucu',/book|Wand|Staff/],['Rogue','gezgin',/Knife|Crossbow|Throwable/],['sophia','sofia',null],['gobot','robo',null]]){const f=all.find(q=>q.endsWith('/'+n+'.glb')),d=await io.read(f),r=d.getRoot();
 if(drop){r.listNodes().filter(q=>q.getMesh()&&drop.test(q.getName())).forEach(q=>q.dispose());r.listAnimations().forEach(a=>{if(!KEEP.includes(a.getName())){a.listSamplers().forEach(s=>s.dispose());a.dispose()}})}
 await d.transform(resample());const b=getBounds(r.listScenes()[0]);sizes['kr/'+o]=b.min.map((v,i)=>[+v.toFixed(2),+b.max[i].toFixed(2)]);await out(d,'kr_'+o)}
fs.writeFileSync('/tmp/sizes.json',JSON.stringify({...(only&&fs.existsSync('/tmp/sizes.json')?JSON.parse(fs.readFileSync('/tmp/sizes.json')):{}),...sizes}));
