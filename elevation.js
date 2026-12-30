// Seven front elevations. Each has six colour schemes: [name, main, second, accent, trim].
import * as THREE from 'three';
import {Batch,box,cyl,prism,boxUV} from './geo.js';
import {finish} from './finishes.js';
import {MODERN,modern} from './modern.js';
import {outer,glass,compoundMat,shadeMat,LSHAPE,setEdge,seg,poly,setCorner,gates} from './house.js';
export const OLD={
 frame:{n:'Modern frame',d:'White box frame with timber cladding',main:'paint',second:'paint',accent:'panel',sch:[['Snow and teak','#f4f1ea','#8f9194','#a86a3a','#4a4d50'],['Sand and walnut','#e6d6bb','#b9a27c','#6f452a','#4b3a2d'],['Grey and oak','#c9ccce','#6f757a','#c08a50','#2f3235'],['Terracotta','#f2e5d5','#bf6a45','#8d4a2f','#5b3324'],['Sage','#eef0e6','#8b9a7c','#a0713f','#4b5545'],['Midnight blue','#eef0f2','#3e536b','#b5773f','#27313d']]},
 fins:{n:'Timber fins',d:'Tall vertical fins and a slatted terrace rail',main:'plaster',second:'paint',accent:'wood',sch:[['Cream and teak','#efe6d3','#d8c7a5','#9a5c30','#6b4a30'],['White and walnut','#f6f4ef','#cfcac0','#5e3a24','#3a2c22'],['Clay','#d9a886','#c08561','#7a4427','#5d3a28'],['Stone grey','#bfc0bc','#8d908e','#a87445','#45484a'],['Olive','#d9d8bd','#969a6d','#8a5a33','#53563c'],['Charcoal','#5a5d60','#46494c','#c08048','#d8d4cc']]},
 stone:{n:'Stone cladding',d:'Stacked stone bays under a floating roof',main:'paint',second:'paint',accent:'stone',sch:[['Honey stone','#f1eadc','#d9c9a9','#c7a676','#6d5a42'],['Slate','#eceeee','#a9b0b4','#6c767d','#3b4146'],['Sandstone pink','#f5ebe3','#dcbba5','#c9937a','#7a5547'],['Ivory quartz','#d7c8ae','#bda988','#efe7d6','#6a5a45'],['Rust','#efe6da','#c9a98a','#a5694a','#4e3a30'],['Basalt','#d3d4d2','#8a8d8d','#4e5255','#c28b4c']]},
 brick:{n:'Brick and jaali',d:'Exposed brick with an open brick screen',main:'brick',second:'plaster',accent:'brick',sch:[['Red brick','#b5583c','#efe7da','#b5583c','#e9e3d8'],['Wire-cut orange','#cf7a4d','#f4eee3','#c06a3e','#8a8d8d'],['White brick','#efece5','#d7d2c7','#c9704a','#8b8f92'],['Brown brick','#8a5a42','#e8dcc9','#7a4c36','#cfc4b2'],['Buff brick','#d7b583','#f1ebdf','#bf9560','#7b5a3b'],['Grey brick','#8f9293','#ebebe8','#7b7f81','#c4633e']]},
 tiled:{n:'South Indian tiled',d:'Sloping clay tiles, gable and timber posts',main:'plaster',second:'plaster',accent:'rooft',sch:[['Lime white','#f7f2e6','#f3e3c3','#c2603a','#6b3d22'],['Haldi yellow','#eec56d','#f5e3b5','#b9553a','#6b3d22'],['Chettinad pink','#e9b9a4','#f4ddcf','#a94c35','#5a3422'],['Leaf green','#b9c89d','#e6ead4','#b9583a','#4e3b26'],['Sky blue','#b5cfd9','#e4eef0','#b45a3e','#4e3b2a'],['Laterite','#c88663','#f0ddc8','#9c4a32','#4a2c1c']]},
 classic:{n:'Classical',d:'Pilasters, cornices and a balustrade',main:'paint',second:'paint',accent:'paint',sch:[['Ivory and white','#eadfc6','#f6f0e2','#fbf8f1','#ffffff'],['Butter','#f0d795','#f8eccb','#fdf8ea','#ffffff'],['Dove grey','#c4c7c8','#e4e5e4','#f7f7f5','#ffffff'],['Rose','#e6bfb0','#f4e0d8','#fbf5f0','#fffdfa'],['Sage','#bccab0','#e2e8d9','#f6f7f1','#ffffff'],['White and gold','#f8f5ee','#fbfaf6','#d9b565','#cda24a']]},
 louvre:{n:'Glass and louvre',d:'Dark metal louvres with glass rails',main:'conc',second:'conc',accent:'paint',sch:[['Concrete and black','#d6d5d1','#a9aaa8','#b0613a','#26282b'],['White and graphite','#f3f3f1','#c6c9ca','#5b6166','#36393d'],['Warm concrete','#d6c8b4','#b6a58c','#8a4f31','#3a302a'],['Bronze','#e6e0d5','#b9aa95','#7a5a3a','#5a4532'],['Deep teal','#e5e8e6','#9fb1b0','#1f5a5e','#22363a'],['Corten','#c9c6bf','#8e8d89','#a5502c','#4b2f22']]}};
export const STYLES={...MODERN,...OLD};
const metal=c=>new THREE.MeshStandardMaterial({color:c,roughness:.4,metalness:.5});
// terrace edge, as runs along the outside
const RUNS=[['y',0,1,0,54],['y',0,1,210,324],['x',324,-1,0,492],['y',492,-1,288,324],['x',288,-1,492,630],['y',630,-1,0,288],['x',0,1,0,630]];
const run=(b,m,r,o0,o1,u0,z0,u1,z1)=>{const[ax,c,s]=r;const a=c+s*o0,d=c+s*o1;seg(b,m,ax,Math.min(a,d),Math.max(a,d),u0,z0,u1,z1)};
export function parapet(b,type,c,runs=RUNS){for(const r of runs){const[,,,u0,u1]=r,L=u1-u0;
 if(type==='solid'){run(b,c.main,r,0,4.5,u0,147,u1,189);run(b,c.trim,r,-1.5,6,u0,189,u1,192)}
 else if(type==='glass'){run(b,c.main,r,0,4.5,u0,147,u1,156);run(b,glass,r,2,2.5,u0,156,u1,187);run(b,c.metal,r,1.3,3.3,u0,187,u1,189);const n=Math.max(1,Math.round(L/48));for(let i=0;i<=n;i++){const u=u0+1+(L-2)*i/n;run(b,c.metal,r,1.3,3.3,u-1,156,u+1,188)}}
 else if(type==='fless'){run(b,c.main,r,0,4.5,u0,147,u1,153);run(b,c.metal,r,1.2,3.2,u0,153,u1,155);run(b,glass,r,1.9,2.5,u0,155,u1,189)}
 else if(type==='low'){run(b,c.main,r,0,4.5,u0,147,u1,186);run(b,c.trim,r,-.4,4.9,u0,186,u1,187.4)}
 else if(type==='rods'){run(b,c.main,r,0,4.5,u0,147,u1,153);run(b,c.metal,r,1.2,2.8,u0,187,u1,189);for(let u=u0+1;u<u1;u+=4)run(b,c.metal,r,1.7,2.3,u-.3,153,u+.3,188)}
 else if(type==='slat'){run(b,c.main,r,0,4.5,u0,147,u1,155);for(let i=0;i<7;i++)run(b,c.accent,r,.5,2,u0,157+i*4.6,u1,160.4+i*4.6);const n=Math.max(1,Math.round(L/50));for(let i=0;i<=n;i++){const u=u0+1.2+(L-2.4)*i/n;run(b,c.metal,r,2,4.4,u-1.2,155,u+1.2,189)}}
 else if(type==='jaali'){run(b,c.main,r,0,4.5,u0,147,u1,155);for(let j=0;j<8;j++)for(let u=u0+(j%2?6:0);u<u1;u+=12)run(b,c.accent,r,.3,4.2,u,155+j*4,Math.min(u1,u+8),159+j*4);run(b,c.trim,r,-1,5.5,u0,187,u1,191)}
 else if(type==='baluster'){run(b,c.trim,r,-1,5.5,u0,147,u1,153);run(b,c.trim,r,-1.5,6,u0,184,u1,190);const n=Math.max(2,Math.round(L/60));for(let i=0;i<=n;i++){const u=u0+4+(L-8)*i/n;run(b,c.main,r,-1,6,u-4,147,u+4,192);run(b,c.trim,r,-2,7,u-5,192,u+5,194)}
  const p=[[2.2,0],[2.2,3],[1.2,5],[2.9,12],[1.3,21],[1.2,25],[2.2,28],[2.2,31]].map(q=>new THREE.Vector2(...q));for(let u=u0+13;u<u1-9;u+=9){const g=new THREE.LatheGeometry(p,8).rotateX(Math.PI/2);const w=r[1]+r[2]*2.3;b.add(c.trim,r[0]==='x'?g.translate(w,u,153):g.translate(u,w,153))}}}}
function quad(P){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([P[0],P[1],P[2],P[0],P[2],P[3]].flat(),3));g.computeVertexNormals();return g}
// roof slope texture runs along the slope, so its uv is set by hand
function slope(b,m,a,e,f,d,flip){let P=[a,e,f,d];const l=Math.hypot(e[0]-a[0],e[1]-a[1]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(flip)P=[e,a,d,f];const g=quad(P);const back=quad([P[1],P[0],P[3],P[2]]);b.add(m,g,back);const list=b.m.get(m);for(const q of list.slice(-2)){const p=q.attributes.position,u=q.attributes.uv,dx=(e[0]-a[0])/l,dy=(e[1]-a[1])/l;for(let i=0;i<p.count;i++)u.setXY(i,((p.getX(i)-a[0])*dx+(p.getY(i)-a[1])*dy)/12,(p.getZ(i)-a[2])/(d[2]-a[2])*h/12)}}
export function elevation(root,key,col){
 root.traverse(o=>o.geometry?.dispose());root.clear();
 const s=STYLES[key],b=new Batch();setCorner(false);root.userData={};dressGates(s.gate||'bars',finish(s.accent,col[2],false),metal(s.gate?'#2b2d30':'#33383c'));
 const c={main:finish(s.main,col[0],false),second:finish(s.second,col[1],false),accent:finish(s.accent,col[2],false),trim:finish('paint',col[3],false),metal:metal(col[3]),wood:finish('wood',col[3],false)};
 root.userData.mats=c;for(const m of[...outer.main,...outer.tower])m.material=c.main;for(const m of outer.second)m.material=c.second;
 if(MODERN[key]){modern(root,key,b,c,parapet,RUNS,col);return b.flush(root)}
 compoundMat.color.set(col[0]).lerp(new THREE.Color(col[1]),.35);shadeMat.color.set(col[3]);setEdge(key==='tiled'?38:12);
 // edge of the porch roof and all slab edges
 const band=(m,z0,z1,o,o2=0)=>b.add(m,poly([[-Math.min(o,4),-Math.min(o,4)],[324+o,-Math.min(o,4)],[324+o,492+o],[288+o,492+o],[288+o,630+o],[-Math.min(o,4),630+o]],z0,z1,[[[o2+1,o2+1],[322,1],[322,490],[286,490],[286,628],[1,628]]]));
 if(key!=='tiled'&&key!=='classic')for(const[ax,q,d,u0,u1]of[['y',630,1,44,140],['x',0,-1,491,539],['x',0,-1,354,402],['x',0,-1,216,264],['x',324,1,426,474]])seg(b,c.trim,ax,Math.min(q,q+d*12),Math.max(q,q+d*12),u0,103,u1,106);
 const screen=(m,vert)=>{if(vert)for(let u=104;u<162;u+=5.8)b.add(m,box(u,1,72,u+1.6,4,132));else for(let z=75;z<131;z+=5)b.add(m,box(102,1,z,162,4,z+1.4))};
 const cap=(m,o,z=243,t=6)=>b.add(m,box(54-o,-Math.min(o,6),z,210+o,84+o,z+t));
 if(key==='frame'){parapet(b,'solid',c);band(c.trim,138,147.5,1);
  b.add(c.main,box(-4,-4,0,8,4,204),box(-4,-4,192,54,10,204),box(210,-4,192,336,10,204),box(324,-4,132,336,10,204),box(210,-4,132,336,2,147));
  b.add(c.accent,box(8,-1.5,150,54,0,188),box(210,-1.5,150,324,0,188),box(54,-1.5,147,210,0,243));
  b.add(c.second,box(62,-1.2,12,102,0,136),box(162,-1.2,12,202,0,136),box(102,-1.2,12,162,0,72),box(102,-1.2,132,162,0,136));
  b.add(c.main,box(84,-3.5,168,90,0,222),box(150,-3.5,168,156,0,222),box(90,-3.5,216,150,0,222),box(90,-3.5,168,150,0,174));cutWin(b,c);cap(c.main,12);screen(c.wood,true)}
 if(key==='fins'){parapet(b,'slat',c);band(c.trim,140,149,3);
  for(let x=168;x<246;x+=8)b.add(c.accent,box(x,-4,0,x+2.4,0,x>206?196:240));for(let x=0;x<54;x+=8)b.add(c.accent,box(x,-4,147,x+2.4,0,200));b.add(c.accent,box(-1,-4,198,56,2,202));
  for(let y=196;y<236;y+=8)b.add(c.accent,box(324,y,18,328,y+2.4,196));for(let x=326;x>248;x-=8)b.add(c.accent,box(x-2.4,0,130,x,2.4,147));
  b.add(c.second,box(-.5,-1,0,102,0,30),box(102,-1,0,166,0,30));cap(c.trim,14);screen(c.accent,true)}
 if(key==='stone'){parapet(b,'glass',c);band(c.trim,137,148,5);
  b.add(c.accent,box(-3,-3,0,96,0,196),box(-3,-3,147,54,6,196),box(-3,0,0,0,78,196),box(168,-3,0,249,0,137),box(246,-3,0,249,6,137),box(324,378,18,327,426,137),box(324,186,18,327,234,137));
  b.add(c.accent,box(206,-3,147,213,84,243),box(163,-3,147,206,0,243));
  b.add(c.trim,box(30,-6,243,250,100,250));b.add(c.second,box(34,-5,239,246,96,243));screen(c.wood,false)}
 if(key==='brick'){parapet(b,'jaali',c);band(c.trim,136,149,3);
  b.add(c.trim,box(-2,-2,0,246,0,14),box(98,-3,68,166,1,72),box(98,-3,132,166,1,136),box(98,-3,72,102,1,132),box(162,-3,72,166,1,132),box(86,-3,170,154,1,174),box(86,-3,216,154,1,220));
  for(let j=0;j<15;j++)for(let x=102+(j%2?6:0);x<162;x+=12)b.add(c.accent,box(x,1,72+j*4,Math.min(162,x+8),4.5,76+j*4));cap(c.trim,10);b.add(c.trim,box(50,-3,200,54,88,204))}
 if(key==='classic'){parapet(b,'baluster',c);
  for(const[z0,z1,o]of[[134,139,1.5],[139,144,3],[144,149,5]])band(c.trim,z0,z1,o);
  const pil=(x,w,y=0,z0=0,z1=134)=>b.add(c.accent,box(x,y-2.5,z0,x+w,y,z1),box(x-1.5,y-4,z0,x+w+1.5,y,z0+12),box(x-1.5,y-4,z1-10,x+w+1.5,y,z1),box(x+w*.25,y-3.3,z0+16,x+w*.75,y,z1-14));
  for(const x of[2,82,170,230])pil(x,13);for(const x of[57,194])pil(x,13,0,149,234);
  const su=(ax,q,d,u0,u1,z0,z1)=>{const h=(...a)=>seg(b,c.trim,ax,Math.min(q,q+d*2.5),Math.max(q,q+d*2.5),...a);h(u0-5,z0-5,u0,z1+5);h(u1,z0-5,u1+5,z1+5);h(u0-7,z1,u1+7,z1+6);h(u0-7,z0-6,u1+7,z0)};
  su('y',0,-1,102,162,72,132);su('y',0,-1,90,150,174,216);su('y',630,1,50,134,66,102);su('x',324,1,432,468,66,102);su('x',324,1,240,276,18,102);for(const[u,v]of[[497,533],[360,396],[222,258]])su('x',0,-1,u,v,66,102);su('y',186,-1,272,314,18,102);
  b.add(c.trim,box(48,-5,234,216,90,240),box(45,-6,240,219,93,246));b.add(c.main,prism('y',-3,84,[[50,246],[214,246],[132,284]]));b.add(c.trim,prism('y',-6,90,[[44,246],[56,246],[132,281],[132,287]]),prism('y',-6,90,[[220,246],[132,287],[132,281],[208,246]]),new THREE.CylinderGeometry(9,9,2,28).translate(132,-4,261));
  for(let i=0;i<9;i++)b.add(c.trim,cyl(105+i*6.7,2.5,72,132,1.2,1.2,8))}
 if(key==='tiled'){const i=30,o=6,Z=150,T=190,A=c.accent;band(c.trim,140,150,4);
  // sloping skirt with a guard wall behind it
  const E=[[[-4,-4],[54,-4],[54,i],[i,i]],[[210,-4],[324+o,-4],[324-i,i],[210,i]],[[324+o,-4],[324+o,492+o],[324-i,492-i],[324-i,i]],[[324+o,492+o],[288+o,492+o],[288-i,492-i],[324-i,492-i]],[[288+o,492+o],[288+o,630+o],[288-i,630-i],[288-i,492-i]],[[288+o,630+o],[-4,630+o],[i,630-i],[288-i,630-i]],[[-4,630+o],[-4,-4],[i,i],[i,630-i]]];
  for(const[a,e,f,d]of E)slope(b,A,[...a,Z],[...e,Z],[...f,T],[...d,T]);
  slope(b,A,[54,-6,Z],[210,-6,Z],[210,0,Z+9],[54,0,Z+9]);
  for(const[ax,q,u0,u1]of[['y',i,i,54],['y',i,210,324-i],['x',324-i-4,i,492-i],['x',288-i-4,492-i,630-i],['y',630-i-4,i,288-i],['x',i,i,630-i],['y',492-i-4,288-i-4,324-i]])seg(b,c.main,ax,q,q+4,u0,147,u1,T+1);
  b.add(c.main,prism('y',0,84,[[54,243],[210,243],[132,286]]));for(const[a,d,f]of[[[36,-8],[36,94],1],[[228,94],[228,-8],1]]){const x=a[0];slope(b,A,[x,a[1],236],[x,d[1],236],[132,d[1],294],[132,a[1],294])}
  b.add(c.wood,prism('y',-8,-5,[[36,231],[36,236],[132,293],[132,287]]),prism('y',-8,-5,[[228,231],[132,287],[132,293],[228,236]]),box(130,-7,262,134,-4,290),box(100,-7,262,164,-4,265));
  for(const x of[2,86,168,236])b.add(c.wood,box(x,-3,14,x+8,0,140),box(x-2,-4,130,x+10,0,140));for(let x=6;x<326;x+=16)b.add(c.wood,box(x,-4,143,x+4,0,150));for(let y=200;y<490;y+=16)b.add(c.wood,box(324,y,143,330,y+4,150));
  b.add(finish('paint','#8e3b2a',false),box(-1,-1,0,246,0,14));
  for(const[q,d,u0,u1]of[[324,1,424,476],[0,-1,214,266],[0,-1,352,404],[0,-1,489,541]])slope(b,A,...(d>0?[[q+16,u0,102],[q+16,u1,102],[q,u1,116],[q,u0,116]]:[[q-13,u1,102],[q-13,u0,102],[q,u0,116],[q,u1,116]]));slope(b,A,[142,646,102],[42,646,102],[42,630,116],[142,630,116]);
  for(let u=104;u<162;u+=6)b.add(c.wood,cyl(u,2.5,72,132,2,2,8));b.add(c.wood,box(102,1,100,162,4,103))}
 if(key==='louvre'){parapet(b,'glass',c);band(c.metal,136,148,3);
  for(let z=8;z<136;z+=6)b.add(c.metal,box(166,-4,z,244,-1,z+2));for(const x of[166,204,242])b.add(c.metal,box(x,-3,4,x+2,0,136));
  for(let z=150;z<242;z+=6)b.add(c.metal,box(156,-4,z,212,-1,z+2));for(const x of[156,210])b.add(c.metal,box(x,-3,147,x+2,0,243));
  b.add(c.accent,box(0,-2,0,96,0,136),box(54,-2,147,84,0,243));for(const x of[32,64])b.add(c.metal,box(x-.4,-2.3,0,x+.4,-1.9,136));for(const z of[45,90])b.add(c.metal,box(0,-2.3,z-.4,96,-1.9,z+.4));
  for(let y=380;y<426;y+=6)b.add(c.metal,box(324,y,18,328,y+2,136));cap(c.metal,8,243,5);screen(c.metal,false)}
 b.flush(root)}
// cladding on the stair room is one sheet, so the window gets its panes put in front of it
function cutWin(b,c){const g=new THREE.MeshStandardMaterial({color:'#33424a',roughness:.05,metalness:.6});b.add(g,box(90,-2,174,150,-1.6,216));b.add(c.trim,box(109,-2.4,174,111,-1.6,216),box(129,-2.4,174,131,-1.6,216))}

// the car gate and side gate follow the elevation
function dressGates(type,acc,met){for(const G of gates){G.traverse(o=>o.geometry?.dispose());G.clear();const w=G.userData.w,B=new Batch();B.add(met,box(0,-.8,2,w,.8,5),box(0,-.8,55,w,.8,58),box(0,-.8,2,2.5,.8,58),box(w-2.5,-.8,2,w,.8,58));
 if(type==='bars')for(let i=1;i<w/5;i++)B.add(met,box(i*5,-.4,4,i*5+1,.4,56));
 if(type==='slat')for(let z=6;z<54;z+=5.2)B.add(acc,box(2,-1,z,w-2,.6,z+4.2));
 if(type==='mixed'){for(let z=6;z<54;z+=3)B.add(met,box(2,-.5,z,w-2,.5,z+1.6));B.add(acc,box(w*.1,-1.3,5,w*.1+Math.min(40,w*.4),-.4,55))}
 if(type==='fine')for(let x=3.5;x<w-3;x+=2.6)B.add(met,box(x,-.5,4,x+1.1,.5,56));
 if(type==='panel')B.add(acc,box(2,-.6,5,w-2,.6,55));
 B.flush(G)}}
