// The house itself, from the plan. All numbers are inches; see geo.js for the axes.
import * as THREE from 'three';
import {Batch,box,soft,cyl,ball,prism,face,boxUV} from './geo.js';
import {finish,texture,look} from './finishes.js';
import {lit,finer} from './light.js';
import {street,shrubs,car as carBody} from './street.js';
import {MODELS,bed,bedLamp,wc,basin,porchBasin,table,fridge,washer,tv,bowl,sofa,frame,print,china,cup,diya,kalash} from './props.js';
import {ITEMS,PLACES} from './furniture.js';
export const FL=18,CE=138,RT=147;
const D=(a,b)=>[a,18,b,102],Wn=(a,b)=>[a,66,b,102],V=(a,b)=>[a,78,b,102];
// name, size on the plan, floor areas (doorways included), standing spot, look-at, default finishes
export const ROOMS={
 living:{n:'Living',s:`14'-6" × 24'-6"`,fl:[[144,192,318,486],[104,426,144,486],[272,186,314,192],[318,240,324,276]],ce:[[144,192,318,486],[104,426,144,486]],at:[285,214],look:[195,400],f:'ivory'},
 dining:{n:'Dining',s:`11'-0" × 7'-0"`,fl:[[6,192,144,276]],ce:[[6,192,144,276]],at:[166,262],look:[50,226],f:'ivory'},
 kitchen:{n:'Kitchen',s:`10'-8" × 8'-6"`,fl:[[48,84,176,170],[48,170,112,186],[44,147,48,183],[72,186,108,192]],ce:[[48,84,176,170],[48,170,112,186]],at:[84,176],look:[128,92],f:'greyg'},
 utility:{n:'Utility',s:`4'-0" × 7'-6"`,fl:[[4,84,44,186]],ce:[[4,84,44,186]],at:[24,172],look:[20,95],f:'matt'},
 puja:{n:'Puja',s:`5'-0" × 6'-0"`,fl:[[180,114,240,186],[189,186,231,192]],ce:[[180,114,240,186]],at:[210,208],look:[210,120],f:'white',w:'#fbf0d8'},
 bed1:{n:'Bedroom 1',s:`16'-0" × 11'-0"`,fl:[[4,492,196,624],[105,486,141,492],[196,510,200,560]],ce:[[4,492,196,624]],at:[184,538],look:[60,588],f:'oak'},
 dress:{n:'Dressing',s:`7'-0" × 5'-8"`,fl:[[200,492,284,560]],ce:[[200,492,284,560]],at:[210,544],look:[280,510],f:'oak'},
 bath1:{n:'Bath 1',s:`7'-0" × 5'-0"`,fl:[[200,564,284,624],[202,560,232,564]],ce:[[200,564,284,624]],at:[215,576],look:[258,612],f:'matt',w:'#dfe8ea',wf:'tile'},
 bed2:{n:'Bedroom 2',s:`11'-0" × 11'-0"`,fl:[[6,285,138,417],[102,417,138,426]],ce:[[6,285,138,417]],at:[122,404],look:[40,322],f:'oak'},
 bath2:{n:'Bath 2',s:`7'-8" × 5'-0"`,fl:[[6,426,98,486],[68,417,98,426]],ce:[[6,426,98,486]],at:[84,438],look:[36,470],f:'matt',w:'#dfe8ea',wf:'tile'},
 bath3:{n:'Outside toilet',s:`4'-0" × 6'-0"`,fl:[[6,6,54,77.5],[54,42,58,72]],ce:[[6,6,54,77.5]],at:[45,55],look:[18,16],z:1,f:'matt',w:'#dfe8ea',wf:'tile'}};
// room, side, axis, position, facing, from, to, holes, bottom, label
export const WALLS=[];
const W=(...a)=>WALLS.push(a);
function four(k,x0,y0,x1,y1,f=[],b=[],l=[],r=[],z=18){W(k,'east','y',y0,1,x0,x1,f,z);W(k,'west','y',y1,-1,x0,x1,b,z);W(k,'south','x',x0,1,y0,y1,l,z);W(k,'north','x',x1,-1,y0,y1,r,z)}
four('bed1',4,492,196,624,[D(105,141)],[Wn(50,134)],[Wn(497,533)],[D(510,560)]);
four('dress',200,492,284,560,[],[D(202,232)],[D(510,560)]);
four('bath1',200,564,284,624,[D(202,232)],[],[],[V(580,610)]);
four('bath2',6,426,98,486,[D(68,98)],[],[V(441,471)]);
four('bed2',6,285,138,417,[],[D(68,98),D(102,138)],[Wn(360,396)]);
four('puja',180,114,240,186,[],[D(189,231)]);
four('utility',4,84,44,186,[],[],[[90,60,180,114]],[D(147,183)]);
four('bath3',6,6,54,77.5,[],[],[V(30,60)],[[42,1,72,85]],1);
W('living','east','y',192,1,144,318,[D(189,231),D(272,314),Wn(248,270),[143,18,172,102]],18);
W('living','north','x',318,-1,192,486,[D(240,276),Wn(432,468)],18);
W('living','west','y',486,-1,104,318,[D(105,141),V(288,318)],18);
W('living','tv','x',144,1,276,426,[],18);
W('living','passage','x',104,1,426,486,[],18);
W('living','passage2','y',426,1,104,144,[D(103,138)],18);
W('dining','east','y',192,1,6,144,[D(72,108),[116,18,145,102]],18);
W('dining','south','x',6,1,192,276,[Wn(222,258)],18);
W('dining','west','y',276,-1,6,144,[],18);
W('kitchen','east','y',84,1,48,176,[Wn(126,162)],18);
W('kitchen','south','x',48,1,84,186,[D(147,183)],18);
W('kitchen','north','x',176,-1,84,170,[],18);
W('kitchen','west','y',186,-1,48,112,[D(72,108)],18);
W('kitchen','west','y',170,-1,112,176,[],18);
W('kitchen','west','x',112,-1,170,186,[],18);
export const SIDES={east:'East wall',west:'West wall',south:'South wall',north:'North wall',tv:'TV wall',passage:'Passage, south wall',passage2:'Passage, east wall',splash:'Kitchen backsplash',floor:'Floor',ceiling:'Ceiling'};
// outside faces: role, axis, position, facing, rects, holes
const OUT=[
 ['main','y',0,-1,[[0,0,246,147]],[[102,72,162,132]]],
 ['main','x',0,-1,[[0,0,78,147],[78,0,630,147]],[V(30,60),[90,60,180,114],Wn(222,258),Wn(360,396),V(441,471),Wn(497,533)]],
 ['main','y',630,1,[[0,0,288,147]],[Wn(50,134)]],['main','y',492,1,[[288,0,324,147]],[V(288,318)]],
 ['main','x',324,1,[[186,0,492,147]],[[240,18,276,102],Wn(432,468)]],['main','x',288,1,[[492,0,630,147]],[V(580,610)]],
 ['second','x',180,1,[[78,0,108,138]],[]],['second','y',108,-1,[[180,0,246,138]],[]],['second','x',246,1,[[108,0,186,138]],[]],
 ['second','y',186,-1,[[246,0,324,138]],[D(272,314),Wn(248,270)]],
 ['main','y',6,1,[[58,0,246,138]],[[102,72,162,132]]],['main','x',246,1,[[0,0,6,138]],[]],
 ['main','x',58,1,[[6,0,78,138]],[[42,0,72,85]]],['main','y',78,-1,[[58,0,180,138]],[Wn(126,162)]]];
// linings of the openings: axis, from, to, u0, z0, u1, z1, sill?
const LIN=[['y',186,192,272,18,314,102,0],['y',186,192,189,18,231,102,0],['y',186,192,72,18,108,102,0],['x',318,324,240,18,276,102,0],['y',486,492,105,18,141,102,0],['y',417,426,102,18,138,102,0],['y',417,426,68,18,98,102,0],['y',560,564,202,18,232,102,0],['x',196,200,510,18,560,102,0],['x',44,48,147,18,183,102,0],['x',54,58,42,1,72,85,0],
 ['y',186,192,248,66,270,102,1],['y',624,630,50,66,134,102,1],['x',0,4,497,66,533,102,1],['x',0,6,360,66,396,102,1],['x',0,6,222,66,258,102,1],['x',318,324,432,66,468,102,1],['y',78,84,126,66,162,102,1],['x',284,288,580,78,610,102,1],['x',0,6,441,78,471,102,1],['y',486,492,288,78,318,102,1],['x',0,6,30,78,60,102,1],['x',0,4,90,60,180,114,1],['y',0,6,102,72,162,132,1]];
const WIN=[['y',627,50,134,66,102,4,1],['x',2,497,533,66,102,2,1],['x',2,360,396,66,102,2,1],['x',2,222,258,66,102,2,1],['x',321.5,432,468,66,102,2,1],['y',80.5,126,162,66,102,2,0],['y',188.5,248,270,66,102,2,0],['x',285.7,580,610,78,102,1,0],['x',2.5,441,471,78,102,1,0],['x',2.5,30,60,78,102,1,0],['y',489.5,288,318,78,102,1,0]];
const SHADES=[['y',630,1,44,140],['x',0,-1,491,539],['x',0,-1,354,402],['x',0,-1,216,264],['x',324,1,426,474]];
// doors: key, x, y, z, closed direction (degrees), width, height, swing (degrees), kind
const DOORS=[['main',311.9,192,18,180,37.75,81.5,-88,'maindoor'],['side',318,273.9,18,270,31.75,81.5,-88,'doors'],['bed1',138.9,492,18,180,31.75,81.5,-88,'doors'],['bed2',135.9,417,18,180,31.75,81.5,86,'doors'],['bath2',95.9,426,18,180,25.75,81.5,-88,'bathdoor'],['bath1',204.1,564,18,0,25.75,81.5,85,'bathdoor'],['utility',44,180.9,18,270,31.75,81.5,-85,'doors'],['bath3',54,69.9,1,270,25.75,81.5,-85,'bathdoor'],['roof',195.9,84,147,180,25.75,81.5,-88,'doors'],['pujaL',191.1,186,18,0,18.75,81.5,-85,'maindoor'],['pujaR',228.9,186,18,180,18.75,81.5,85,'maindoor']];
const SEG=[['y',186,192,272,314,18,102],['y',186,192,189,231,18,102],['x',318,324,240,276,18,102],['y',486,492,105,141,18,102],['y',417,426,102,138,18,102],['y',417,426,68,98,18,102],['y',560,564,202,232,18,102],['x',44,48,147,183,18,102],['x',54,58,42,72,1,85],['y',78,84,168,198,147,231]];
// changeable furnishing colours: name, default
export const GROUPS={sofa:['Sofa','#cfc6b6'],bed:['Bed covers','#7f97a6'],curtain:['Curtains','#b9a58a'],rug:['Rug','#7f9c93'],wood:['Wood furniture','#7b5233'],wardrobe:['Wardrobe shutters','#efe6d6'],kitchen:['Kitchen shutters','#6f7f78'],counter:['Kitchen counter','#33363a'],maindoor:['Main and puja doors','#54351f'],doors:['Room doors','#7f5838'],bathdoor:['Bath doors','#e9e6df'],window:['Window frames','#f5f5f3'],car:['Car','#4a5157']};
const M=(color,roughness=.6,metalness=0,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...o});
export const group={};
for(const k in GROUPS){const wood=['wood','maindoor','doors'].includes(k),cloth=['sofa','bed','curtain','rug'].includes(k);
 const m=group[k]=k==='car'?new THREE.MeshPhysicalMaterial({color:GROUPS[k][1],roughness:.42,metalness:.55,clearcoat:1,clearcoatRoughness:.04}):M(GROUPS[k][1],k==='counter'?.16:cloth?.95:.42);if(wood)look(m,'grain',k==='wood'?1:.85);else if(cloth)look(m,k==='rug'?'wool':'cloth');if(k==='curtain')m.side=THREE.DoubleSide;if(k!=='car')lit(m);m.userData={group:k}}
export const glass=M('#cfe3ea',.05,0,{transparent:true,opacity:.12,depthWrite:false,envMapIntensity:1.1});
export const glow=M('#fff',1,0,{emissive:'#ffe2b0',emissiveIntensity:1});
export const led=M('#fff',1,0,{emissive:'#ffd9a0',emissiveIntensity:1.6});led.userData={role:'led'};
const trimW=lit(M('#f7f4ee',.6)),steel=lit(M('#c4c8cc',.28,.9)),dark=lit(M('#2d2f33',.5,.3)),white=lit(M('#fdfdfb',.2)),skirt=lit(M('#efeae0',.45)),gold=lit(M('#c79a45',.3,.85)),leaf=M('#4a6e3d',.95,0,{map:texture('leafy')}),leaf2=M('#5e8249',.95,0,{map:texture('leafy')}),bark=M('#6b4a30',.95);
const fixed={};const fx=(c,r=.55,m=0)=>fixed[c+r+m]??=lit(M(c,r,m));
const out_={};const fo=(c,r=.55,m=0)=>out_[c+r+m]??=M(c,r,m);
// ready-made materials for the pieces in props.js
let PM;const props=()=>PM??={wood:group.wood,quilt:group.bed,sofa:group.sofa,wardrobe:group.wardrobe,accent:lit(look(M('#b5714f'),'velvet')),mount:lit(M('#f7f4ec',.9)),quilt2:lit(look(M('#c9bba6'),'velvet')),head:lit(look(M('#b7a48c'),'velvet')),linen:lit(look(M('#f5f2ea'),'cloth')),pillow:lit(look(M('#d9cdb9'),'cloth')),metal:lit(M('#8d6f43',.32,.9)),brass:lit(M('#c9963f',.24,.9)),chrome:lit(M('#e3e6e8',.1,1)),steel:lit(M('#aeb3b7',.34,.75)),black:lit(M('#17181a',.35,.2)),dglass:lit(M('#20262a',.05,.2)),cer:lit(M('#fbfbf8',.09)),stone:lit(M('#2f3236',.16)),screen:lit(M('#07080a',.07,.1)),flute:lit(finishCopy('panel','#8a6244')),shade:lampShade};
const lampShade=M('#f3e3c4',.95,0,{emissive:'#ffcf8e',emissiveIntensity:.5});lampShade.userData={shade:1};
const finishCopy=(k,c)=>look(M(c),k);
export const baked=[];   // everything that carries saved light, in a fixed order
const keepLight=(parent,B,max=20)=>{const n=parent.children.length;for(const[mat,gs]of B.m)if(mat!==glass&&mat!==glow&&!mat.userData.shade){B.m.set(mat,gs)}B.flush(parent);for(const o of parent.children.slice(n))if(o.material.customProgramCacheKey?.()==='lit-point'){o.geometry=finer(o.geometry,max);baked.push(o)}};
const place=(g,x,y,z,a=0,s=1)=>g.clone().rotateZ(a).scale(s,s,s).translate(x,y,z);
const own={};export const tinted=[];
// one copy of a Poly Haven model; indoors it carries saved light
function model(parent,name,x,y,z,a=0,s=1,o={}){for(const{g,m}of MODELS[name]){const key=name+m.name+(o.out?'o':'')+(o.group||'');let mt=own[key];if(!mt){mt=own[key]=m.clone();mt.side=m.side;if(name==='chair.dining')mt.color.setRGB(4.2,3.7,3.2);if(name==='table.side-tall')mt.color.setRGB(2,1.8,1.6);if(/glass/.test(m.name)){mt.transparent=true;mt.opacity=.12;mt.depthWrite=false;mt.roughness=.05}if(/globe/.test(m.name)){mt.emissive=new THREE.Color('#ffe0ad');mt.emissiveIntensity=1.2;mt.userData={shade:1}}if(o.group){mt.userData={group:o.group};tinted.push(mt)}if(!o.out)lit(mt)}
  const q=new THREE.Mesh(place(g,x,y,z,a,s),mt);q.castShadow=!mt.transparent;q.receiveShadow=true;Object.assign(q.userData,mt.userData);q.userData.it=IT;parent.add(q);if(!o.out&&!mt.transparent)baked.push(q)}}
export const seg=(b,mat,ax,c0,c1,u0,z0,u1,z1)=>b.add(mat,ax==='x'?box(c0,u0,z0,c1,u1,z1):box(u0,c0,z0,u1,c1,z1));
export const doors=[],fans=[],gates=[];
export const shadeMat=M('#ffffff',.8);
export const surf=new Map();   // 'bed1.east' -> meshes
export const outer={main:[],second:[],tower:[]};
export const poly=(pts,z0,z1,holes=[])=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));for(const h of holes)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));return new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false}).translate(0,0,z0)};
const R4=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
export const LSHAPE=[[0,0],[324,0],[324,492],[288,492],[288,630],[0,630]];
// the porch roof corner can be square or rounded
const CR=66,corner=[];export const arc=(x,y,r,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[x+r*Math.cos(t),y+r*Math.sin(t)]});
export const roundL=(o,f=Math.min(o,5))=>[[-Math.min(o,4),-f],...arc(324-CR,CR,CR+o,-90,0).map(([x,y])=>[x,Math.max(y,-f)]),[324+o,492+o],[288+o,492+o],[288+o,630+o],[-Math.min(o,4),630+o]];
export const setCorner=r=>corner.forEach((g,i)=>g.visible=(i%2===1)===!!r);
export function build(root){
 const g={};for(const k of['shell','roof','ceilings','furniture','caps','site','ceilingExtra','fansG']){g[k]=new THREE.Group();g[k].name=k;root.add(g[k])}
 // room faces
 const reg=(key,mesh,parent)=>{mesh.userData.key=key;mesh.receiveShadow=true;mesh.castShadow=true;if(!surf.has(key))surf.set(key,[]);surf.get(key).push(mesh);parent.add(mesh)};
 const sk=new Batch();
 for(const[k,s,ax,c,dir,u0,u1,h,z]of WALLS){reg(k+'.'+s,new THREE.Mesh(face(ax,c,dir,[[u0,z,u1,CE]],h)),g.shell);
  let u=u0;for(const q of[...h.filter(q=>q[1]<=z+.1).sort((a,b)=>a[0]-b[0]),[u1,0,u1]]){if(q[0]-u>1)seg(sk,skirt,ax,Math.min(c,c+dir*.5),Math.max(c,c+dir*.5),u,z,q[0],z+4);u=Math.max(u,q[2])}}
 for(const k in ROOMS){const r=ROOMS[k],z=r.z??FL;reg(k+'.floor',new THREE.Mesh(face('z',z,1,r.fl)),g.shell);reg(k+'.ceiling',new THREE.Mesh(face('z',CE,-1,r.ce)),g.ceilings)}
 reg('kitchen.splash',new THREE.Mesh(face('y',84.4,1,[[48,51.5,176,75]],[Wn(126,162)])),g.shell);
 for(const[role,ax,c,dir,rects,holes]of OUT){const m=new THREE.Mesh(face(ax,c,dir,rects,holes));m.userData.role=role;m.castShadow=m.receiveShadow=true;outer[role].push(m);g.shell.add(m)}
 // openings, windows
 const b=new Batch();
 for(const[ax,c0,c1,u0,z0,u1,z1,sill]of LIN){const t=.4,q=(...a)=>seg(b,trimW,ax,c0-.05,c1+.05,...a);q(u0,z0,u0+t,z1);q(u1-t,z0,u1,z1);q(u0,z1-t,u1,z1);if(sill)seg(b,trimW,ax,c0-1,c1+1,u0-1,z0-.6,u1+1,z0+.4)}
 const gl=new Batch(),fr=group.window;
 for(const[ax,c,u0,u1,z0,z1,n,cur]of WIN){const q=(...a)=>seg(b,fr,ax,c-1.2,c+1.2,...a);q(u0,z0,u0+1.8,z1);q(u1-1.8,z0,u1,z1);q(u0,z0,u1,z0+1.8);q(u0,z1-1.8,u1,z1);for(let i=1;i<n;i++){const u=u0+(u1-u0)*i/n;q(u-1,z0,u+1,z1)}
  seg(gl,glass,ax,c-.15,c+.15,u0+1,z0+1,u1-1,z1-1);
  if(z1-z0>30)for(let i=1;i<7;i++)seg(b,dark,ax,c+(c>300&&ax==='x'||c===627||c===188.5?-1.8:1.5),c+(c>300&&ax==='x'||c===627||c===188.5?-1.4:1.9),u0+1,z0+i*5,u1-1,z0+i*5+.4);
  if(cur){const inn=c>300&&ax==='x'?315:c===627?620.5:ax==='x'&&u0===497?7:9;for(const[a,e]of[[u0-9,u0+(u1-u0)*.2],[u1-(u1-u0)*.2,u1+9]]){const N=48,cg=new THREE.PlaneGeometry(e-a,48,N,1),p=cg.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+(a+e)/2,z=p.getY(i)+84,d=Math.sin(u*1.5)*1.2;ax==='x'?p.setXYZ(i,inn+d,u,z):p.setXYZ(i,u,inn+d,z)}cg.computeVertexNormals();b.add(group.curtain,cg)}
   b.add(gold,ax==='x'?new THREE.CylinderGeometry(.6,.6,u1-u0+22,10).translate(inn,(u0+u1)/2,108.5):new THREE.CylinderGeometry(.6,.6,u1-u0+22,10).rotateZ(Math.PI/2).translate((u0+u1)/2,inn,108.5))}}
 for(let i=0;i<19;i++)b.add(fr,box(1.5,90+i*4.9,60,2.5,90.8+i*4.9,114));b.add(fr,box(1,90,60,3,180,62),box(1,90,112,3,180,114));
 for(const[ax,c0,c1,u0,u1,z0,z1]of SEG){const q=(...a)=>seg(b,group.maindoor,ax,c0-.4,c1+.4,...a);q(u0,z0,u0+2,z1);q(u1-2,z0,u1,z1);q(u0,z1-2,u1,z1)}
 // crockery recess
 b.add(trimW,box(115,172,18,173,174,102),box(115,174,18,116.1,191.85,102),box(171.9,174,18,173,191.85,102),box(115,174,101.9,173,191.85,103));
 keepLight(g.shell,b);keepLight(g.shell,sk);gl.flush(g.shell);
 // doors
 for(const[k,x,y,z,a,w,h,sw,kind]of DOORS){const o=new THREE.Group();o.position.set(x,y,z);const s=sw<0?1:-1,B=new Batch(),m=group[kind];
  const y0=s>0?0:-1.5,y1=y0+1.5;B.add(m,box(0,y0,0,w,y1,h));
  const pan=(a,b)=>{for(const f of[y0-.35,y1-.05])B.add(m,box(4,f,a,w-4,f+.4,a+1.3),box(4,f,b-1.3,w-4,f+.4,b),box(4,f,a,5.3,f+.4,b),box(w-5.3,f,a,w-4,f+.4,b))};
  if(kind!=='bathdoor'){pan(5,33);pan(43,77);if(kind==='maindoor')pan(35,41)}
  B.add(gold,box(w-4,y0-2,36,w-2.6,y0,37.4),box(w-7.5,y0-2.4,36,w-2.6,y0-1.5,37.4),box(w-4,y1,36,w-2.6,y1+2,37.4),box(w-7.5,y1+1.5,36,w-2.6,y1+2.4,37.4));
  o.rotation.z=a*Math.PI/180;keepLight(o,B);o.userData={a:a*Math.PI/180,sw:sw*Math.PI/180,t:0,c:[x+Math.cos(a*Math.PI/180)*w/2,y+Math.sin(a*Math.PI/180)*w/2,z]};o.rotation.z=o.userData.a;doors.push(o);(k==='roof'?g.roof:g.shell).add(o)}
 // roof slab, porch ceiling, stair
 const rf=new Batch(),conc=finish('conc','#d9d4ca',false);
 for(const o of[LSHAPE,roundL(0)]){const q=new Batch().add(conc,poly(o,CE+.3,RT,[R4(58,6,164,78)])),G=new THREE.Group();q.flush(G);g.roof.add(G);corner.push(G)}
 for(const r of[0,1]){const B=new Batch().add(finish('paint','#fbfaf6',false),box(164,6,CE-.3,246,78,CE),box(180,78,CE-.3,246,108,CE),r?poly([[246,0],...arc(324-CR,CR,CR,-90,0),[324,186],[246,186]],CE-.3,CE):box(246,0,CE-.3,324,186,CE)),G=new THREE.Group();B.flush(G);g.ceilings.add(G);corner.push(G)}setCorner(false);
 const st=new Batch(),stone=lit(finish('greyg','#e8dfd3',false));
 const lo=[[214,0]];for(let i=0;i<13;i++){lo.push([214-10*i,7*(i+1)]);if(i<12)lo.push([204-10*i,7*(i+1)])}lo.push([60,91],[60,86],[81,86],[203.7,0]);st.add(stone,prism('y',6,42,lo),box(58,6,86,94,78,91));
 const up=[[80,91],[94,91]];for(let i=0;i<7;i++)up.push([94+10*i,98+7*i],[104+10*i,98+7*i]);up.push([164,133],[97,86],[80,86]);st.add(stone,prism('y',42,78,up));
 for(let i=0;i<13;i++){const x=209-10*i,z=7*(i+1);st.add(steel,cyl(x,40,z,z+34,.8,.8,8))}for(let i=0;i<7;i++){const x=99+10*i,z=98+7*i;st.add(steel,cyl(x,44,z,z+34,.8,.8,8))}
 st.add(steel,prism('y',39.2,40.8,[[212,41],[92,125],[92,127],[212,43]]),prism('y',43.2,44.8,[[92,128],[164,178],[164,180],[92,130]]));for(let i=0;i<8;i++)st.add(steel,cyl(165,7+i*5,147,184,.8,.8,8));st.add(steel,box(164,6,183,166,44,185));
 keepLight(g.shell,st);
 // headroom over the stair (its paint comes from the elevation)
 const hr=new THREE.Group();hr.name='headroom';g.roof.add(hr);
 for(const a of[['y',0,-1,[[54,147,210,243]],[[90,174,150,216]]],['x',54,-1,[[0,147,84,243]],[]],['x',210,1,[[0,147,84,243]],[]],['y',84,1,[[54,147,210,243]],[[168,147,198,231]]],['y',6,1,[[60,138,204,243]],[[90,174,150,216]]],['x',60,1,[[6,138,78,243]],[]],['x',204,-1,[[6,147,78,243]],[]],['y',78,-1,[[60,138,204,243]],[[168,147,198,231]]],['z',243,-1,[[60,6,204,78]],[]]]){const m=new THREE.Mesh(face(...a));m.userData.role='main';m.castShadow=m.receiveShadow=true;const out=(a[0]==='y'&&(a[1]===0||a[1]===84))||(a[0]==='x'&&(a[1]===54||a[1]===210));outer[out?'tower':'main'].push(m);hr.add(m)}
 const hb=new Batch();for(const q of[[90,174,91.8,216],[148.2,174,150,216],[90,174,150,175.8],[90,214.2,150,216],[109,174,111,216],[129,174,131,216]])seg(hb,fr,'y',1.5,4,...q);seg(hb,glass,'y',2.6,2.9,91,175,149,215);seg(hb,trimW,'y',0,6,90,173.6,150,174.2);
 seg(hb,trimW,'y',0,6,89.6,174,90,216);seg(hb,trimW,'y',0,6,150,174,150.4,216);seg(hb,trimW,'y',0,6,90,216,150,216.4);keepLight(hr,hb);
 // cut wall tops for the open plan
 const L=[[6,192],[318,192],[318,486],[104,486],[104,426],[144,426],[144,276],[6,276]],K=[[48,84],[176,84],[176,170],[112,170],[112,186],[48,186]];
 const cap=new THREE.Mesh(poly([[0,0],[246,0],[246,6],[58,6],[58,78],[180,78],[180,108],[246,108],[246,186],[324,186],[324,492],[288,492],[288,630],[0,630]],CE-.2,CE,[R4(4,492,196,624),R4(200,492,284,560),R4(200,564,284,624),R4(6,426,98,486),R4(6,285,138,417),R4(180,114,240,186),R4(4,84,44,186),R4(6,6,54,77.5),K,L]),M('#4a4644',.9));g.caps.add(cap);
 // furniture, one mesh for each material
 const F=new Batch(),plain=F.add.bind(F);F.add=(m,...gs)=>{plain(m,...gs);for(const q of F.m.get(m).slice(-gs.length))q.setAttribute('it',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count).fill(IT),1));return F};IT=0;NAMES.length=1;
 const woods=['#7b5233','#8a5f3c','#9a5f2c','#5d3d25','#a87a50','#8a5226'],Q=props();
 const matFor=(it,f,c)=>{if(it==='sofa'&&f!=='feet')return group.sofa;if(f==='cover')return group.bed;if(it==='rug'&&f==='field')return group.rug;if(it.startsWith('wardrobe')&&f==='doors'||(it==='desk'&&/^fronts/.test(f))||(it==='dresser'&&f==='drawer')||(it==='crockery'&&f==='doors'))return group.wardrobe;
  if(it==='kitchen_counter'&&/^cabinets/.test(f)||it==='kitchen_uppers')return group.kitchen;if(it==='kitchen_counter'&&f==='stone')return group.counter;if(woods.includes(c))return group.wood;
  if(f==='mirror'||f==='glass')return fx('#cddbe0',.06,.3);if(/^#c0c4c8|#6d7278|#b9bec3|#cdd2d6/.test(c))return fx(c,it==='fridge'?.4:.28,it==='fridge'?.3:.7);if(c==='#c9a45c'||c==='#e2b04a'||c==='#d9b56a')return gold;if(c==='#ffffff'&&/basin|wc/.test(it))return white;if(f==='shade')return glow;if(f==='tv')return fx('#0c0d0f',.08,.2);if(/^lamps/.test(f))return gold;if(it==='hob')return fx(f==='plate'?'#0d0e10':f==='burners'?'#2a2c2e':'#1d1e20',f==='plate'?.08:.4,.4);return fx(c,.6)};
 blocks.length=0;
 const MADE={bed_king:()=>bed(72,80,Q),bed_queen:()=>bed(62,78,Q),wc:()=>wc(Q),basin:()=>basin(Q),porch_basin:()=>porchBasin(Q),dining_table:()=>table(Q),fridge:()=>fridge(Q),washing_machine:()=>washer(Q),tv_unit:()=>tv(Q),sofa:()=>sofa(Q)};
 const SKIP=/^(side_table|coffee_table|nightstand|dining_chair|plant_pot)$/;
 const block=(x0,y0,x1,y1,z0,z1)=>{const q=[x0,y0,x1,y1,z0,z1];q.it=IT;blocks.push(q)};
 for(const[nm,it,[x,y,z],[dx,dy]]of PLACES){if(SKIP.test(it))continue;as(MOVE[nm]);const m4=new THREE.Matrix4().set(dx,-dy,0,x,dy,dx,0,y,0,0,1,z,0,0,0,1);
  if(MADE[it])for(const[mat,g]of MADE[it]())F.add(mat,g.index?g.toNonIndexed().applyMatrix4(m4):g.applyMatrix4(m4));
  for(const[f,c,z0,z1,shapes]of ITEMS[it]){const mat=matFor(it,f,c);
   for(const sh of shapes){const p=sh[0];
    if(!MADE[it]&&!/^china/.test(f)&&!(it==='altar'&&/^lamps|finial/.test(f))){let g;if(p[0]==='c')g=cyl(p[1],p[2],z0,z1,p[3],p[3]);
     else if(sh.length===1)g=/doors|drawer|fronts|pulls|handles|stone|cabinets|case|china|folded/.test(f)||p[5]>=1?soft(p[1],p[2],z0,p[3],p[4],z1,f==='stone'?.35:/china|folded/.test(f)?1:.22):box(p[1],p[2],z0,p[3],p[4],z1);
     else g=poly(R4(p[1],p[2],p[3],p[4]),z0,z1,sh.slice(1).filter(q=>q[0]==='r').map(q=>R4(q[1],q[2],q[3],q[4])));F.add(mat,g.applyMatrix4(m4))}
    if(!/rug|mirror|shower|uppers|hob/.test(it)&&z0<60&&p[0]==='r'){const q=[[p[1],p[2]],[p[3],p[4]]].map(([a,b])=>[a*dx-b*dy+x,a*dy+b*dx+y]);block(Math.min(q[0][0],q[1][0]),Math.min(q[0][1],q[1][1]),Math.max(q[0][0],q[1][0]),Math.max(q[0][1],q[1][1]),z+z0,z+z1)}}}}
 as();const pc=(L,x,y,z,a=0)=>{const m4=new THREE.Matrix4().makeRotationZ(a).setPosition(x,y,z);for(const[m,q]of L){const n=q.index?q.toNonIndexed():q;n.userData.uv=q.userData.uv;F.add(m,n.applyMatrix4(m4))}};pc(china(Q),116.25,174.5,18);
 const art=[0,1,2,3].map(k=>lit(new THREE.MeshStandardMaterial({map:print(k),roughness:.8})));
 for(const k of[6,53])pc(diya(Q,glow),180.25+k,127.25,43.5);pc(kalash(Q),209.75,122.75,94);
 // pieces from Poly Haven
 const P=Math.PI,g_=g.furniture,put=(n,x,y,z,a,s,o)=>model(g_,n,x,y,z,a,s,o);
 as('Coffee table');put('table.coffee-rect',243,356,18.5,0,1);block(232,333,254,380,18,34);put('decor.vase-ceramic',240,345,33.8,0,.75);put('decor.vase-brass',246,350,33.8,0,.55);
 as('Side table');put('table.side-tall',302,419,18);put('decor.vase-tall',302,419,48,0,1);block(294,411,310,427,18,48);as('Side table 2');put('table.side-tall',303,319,18);put('plant.table',303,319,48,.6,1.35);block(295,311,311,327,18,48);
 as(MOVE.living_tv_unit);put('decor.vase-ceramic',155,330,39.6,0,1);put('plant.table',155,416,39.6,1.2,1.3);put('decor.vase-tall',157,340,39.6,0,.7);
 as('Plant');put('plant.floor-tall',164,470,18,.5,1.25);block(155,461,173,479,18,60);
 as();pc(frame(22,29,Q,art[0]),214,485.8,72);pc(frame(22,29,Q,art[1]),240,485.8,72);pc(frame(20,27,Q,art[2]),104.2,440,66,P/2);
 for(const[cx,cy,a]of[[62.5,248,P],[93.5,248,P]])0;
 let nc=0;for(const[x,y,a]of[[62,256,0],[94,256,0],[62,207,P],[94,207,P],[42,231.5,P/2],[114,231.5,-P/2]]){as('Dining chair '+(++nc));put('chair.dining',x,y,18,a,.97);block(x-8,y-8,x+8,y+8,18,55)}
 as(MOVE.dining_table);put('decor.vase-tall',78,231,48,0,1);as();put('light.pendant-modern',78,231.5,94,0,1.15);
 let nb=0;for(const[x,y,a,s]of[[52,613,0,.88],[153,613,0,.88],[16,321,P/2,.86],[16,405,P/2,.8]]){as('Bedside table '+(++nb));put('table.side-low',x,y,18,a,s);block(x-9,y-9,x+9,y+9,18,36);for(const[m,q]of bedLamp(x,y,18+21.6*s,Q))F.add(m,q.toNonIndexed())}
 as();pc(frame(17,23,Q,art[2]),6.2,331,66,P/2);pc(frame(17,23,Q,art[0]),6.2,309,66,P/2);pc(frame(24,32,Q,art[1]),60,285.2,70,P);pc([cup(Q,0,0,0),cup(Q,5,1,0)],96,100,51.6);
 for(const[x,y,z,s,n]of[[259,140,0,1.15,'plant.floor-tall'],[338,212,0,1.2,'plant.floor-tall'],[372,300,0,1.3,'plant.floor-02'],[232,18,0,1,'plant.floor-tall']]){put(n,x,y,z,x,s,{out:1});block(x-8,y-8,x+8,y+8,z,z+40)}
 keepLight(g.furniture,F,15);
 // ceiling fans
 for(const[x,y]of[[231,300],[231,420],[75,234],[110,558],[72,351]]){const f=new THREE.Group();f.position.set(x,y,122);const B=new Batch();B.add(fx('#efe9dd',.35),cyl(0,0,-3,2,9,7),cyl(0,0,2,16,1.2));for(let i=0;i<3;i++)B.add(fx('#efe9dd',.35),box(4,-3,-.4,25,3,.1).rotateZ(i*2.094));B.flush(f);f.traverse(o=>{o.castShadow=false;if(o.isMesh)o.material=fanMat});fans.push(f);g.fansG.add(f)}
 // false ceiling with cove light, and flush lights without it
 const ceilPaint=lit(look(M('#fdfcf9'),'paint'));const fc=new THREE.Group();fc.name='fc';const fb=new Batch();for(const[x0,y0,x1,y1]of[[144,192,318,486],[6,192,144,276],[4,492,196,624],[6,285,138,417]]){const w=20;fb.add(ceilPaint,poly(R4(x0+.1,y0+.1,x1-.1,y1-.1),131,133.5,[R4(x0+w,y0+w,x1-w,y1-w)]));fb.add(glow,poly(R4(x0+w-3,y0+w-3,x1-w+3,y1-w+3),134,135,[R4(x0+w-1,y0+w-1,x1-w+1,y1-w+1)]));const nx=Math.round((x1-x0)/50),ny=Math.round((y1-y0)/50);for(let i=0;i<nx;i++)for(const y of[y0+10,y1-10])fb.add(glow,cyl(x0+(i+.5)*(x1-x0)/nx,y,130.7,131,4.5));for(let i=1;i<ny-1;i++)for(const x of[x0+10,x1-10])fb.add(glow,cyl(x,y0+(i+.5)*(y1-y0)/ny,130.7,131,4.5))}keepLight(fc,fb,24);
 const lt=new Batch();for(const[x,y]of[[112,130],[24,135],[210,150],[242,526],[242,594],[52,456],[124,456],[30,42],[285,95],[210,45]])lt.add(glow,cyl(x,y,CE-1.2,CE,9));lt.flush(g.ceilingExtra);g.ceilingExtra.add(fc);
 site(g.site);return g}
export const fanMat=M('#f7ead2',.5,0,{emissive:'#ffe2b8',emissiveIntensity:0});
export const blocks=[];
// ---------- pieces that can be moved. Each point remembers its piece while the furniture is merged; split() then makes one group for each piece.
let IT=0;const NAMES=[''];const as=n=>{if(!n){IT=0;return}IT=NAMES.indexOf(n);if(IT<0)IT=NAMES.push(n)-1};
const MOVE={living_rug:'Rug',living_sofa_back:'Sofa',living_sofa_side:'Sofa 2',living_tv_unit:'TV unit',dining_table:'Dining table',bed1_bed:'Bed 1',bed2_bed:'Bed 2',bed1_wardrobe:'Wardrobe 1',bed2_wardrobe:'Wardrobe 2',dress_wardrobe:'Dressing wardrobe',dress_shelves:'Shelves',bed1_desk:'Desk',bed2_dresser:'Dresser',kitchen_fridge:'Fridge',utility_washing_machine:'Washing machine'};
export const items=new Map();   // name -> {g, x, y, foot, box, blocks, meshes}
export function split(G){const by=new Map(),put=(k,m)=>(by.get(k)||by.set(k,[]).get(k)).push(m);
 for(const m of[...G.children]){const a=m.geometry?.attributes.it;if(!a){if(m.userData.it)put(m.userData.it,m);continue}
  const g=m.geometry,n=g.index?g.index.count:a.count,at=i=>g.index?g.index.getX(i):i,L=new Map();for(let i=0;i<n;i+=3){const k=a.getX(at(i));(L.get(k)||L.set(k,[]).get(k)).push(at(i),at(i+1),at(i+2))}
  G.remove(m);for(const[k,ix]of L){const map=new Map(),old=[],I=ix.map(v=>{let j=map.get(v);if(j===undefined){j=old.length;map.set(v,j);old.push(v)}return j}),q=new THREE.BufferGeometry();for(const nm in g.attributes)if(nm!=='it'){const s=g.attributes[nm],z=s.itemSize,A=new s.array.constructor(old.length*z);old.forEach((v,j)=>{for(let c=0;c<z;c++)A[j*z+c]=s.array[v*z+c]});q.setAttribute(nm,new THREE.BufferAttribute(A,z,s.normalized))}q.setIndex(I);const o=new THREE.Mesh(q,m.material);o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;Object.assign(o.userData,m.userData);G.add(o);if(k)put(k,o)}}
 for(const[k,ms]of by){const g=new THREE.Group(),B=new THREE.Box3();for(const m of ms){m.geometry.computeBoundingBox();B.union(m.geometry.boundingBox)}const bl=blocks.filter(q=>q.it===k).map(q=>({q,o:[...q]}));
  const f=bl.length?[Math.min(...bl.map(b=>b.o[0])),Math.min(...bl.map(b=>b.o[1])),Math.max(...bl.map(b=>b.o[2])),Math.max(...bl.map(b=>b.o[3]))]:[B.min.x,B.min.y,B.max.x,B.max.y],x=(f[0]+f[2])/2,y=(f[1]+f[3])/2;
  for(const m of ms){m.geometry.translate(-x,-y,0);g.add(m)}g.position.set(x,y,0);G.add(g);const n=NAMES[k];g.userData.item=n;g.name=n;items.set(n,{n,g,x,y,foot:f.map((v,i)=>v-(i%2?y:x)),z0:B.min.z,z1:B.max.z,blocks:bl,meshes:ms,out:0});const it=items.get(n);it.out=outside(it,x,y,0)}}
const FREE=()=>Object.values(ROOMS).filter(r=>!r.z).flatMap(r=>r.ce);
// how much of a piece would stand in a wall
export function outside(it,x,y,deg){const[a,b,c,d]=it.foot,R=FREE(),t=deg*Math.PI/180,C=Math.cos(t),N=Math.sin(t),e=1.2,nx=Math.max(2,Math.ceil((c-a)/7)),ny=Math.max(2,Math.ceil((d-b)/7));let o=0;for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const u=a+e+(c-a-2*e)*i/nx,v=b+e+(d-b-2*e)*j/ny,X=x+u*C-v*N,Y=y+u*N+v*C;if(!R.some(r=>X>=r[0]-.1&&X<=r[2]+.1&&Y>=r[1]-.1&&Y<=r[3]+.1))o++}return o}
// put a piece somewhere, and let people walk around it there
export function setItem(n,p){const it=items.get(n),[x,y,deg]=p||[it.x,it.y,0],t=deg*Math.PI/180,C=Math.cos(t),N=Math.sin(t);it.g.position.set(x,y,0);it.g.rotation.z=t;for(const{q,o}of it.blocks){const X=[],Y=[];for(const[a,b]of[[o[0],o[1]],[o[2],o[1]],[o[2],o[3]],[o[0],o[3]]]){const u=a-it.x,v=b-it.y;X.push(x+u*C-v*N);Y.push(y+u*N+v*C)}q[0]=Math.min(...X);q[1]=Math.min(...Y);q[2]=Math.max(...X);q[3]=Math.max(...Y)}}
export const PLOT=[[-18,0],[426,0],[426,216],[306,660],[-18,660]],INN=[[-14,6],[420,6],[420,215.2],[301.4,654],[-14,654]];
function site(g){const ctx=new THREE.Group(),arn=new THREE.Group();ctx.name='context';arn.name='around';ctx.add(arn);g.add(ctx);const b=new Batch(),far=new Batch(),near=new Batch(),dk=fo('#33383c',.4,.6);
 b.add(finish('paver','#ffffff',false),poly(PLOT,-6,0));
 b.add(compoundMat,box(-18,0,0,-14,660,60),box(-14,0,0,0,6,60),box(-14,654,0,302,660,60),box(420,0,0,426,114,60),box(420,174,0,426,216,60),poly([[426,216],[306,660],[301.4,654],[420,215]],0,60));
 b.add(finish('greyg','#5b5956',false),box(246,162,0,324,186,18),box(246,152,0,324,162,12),box(246,142,0,324,152,6),box(324,234,0,336,282,12),box(336,234,0,348,282,6));
 street(ctx,arn,far,near);far.flush(ctx);near.flush(arn);
 shrubs(g);carBody(b,group.car);blocks.push([347,11,407,180,0,58]);b.flush(g);
 for(const[x,y,w,ang,dx,dy,cx,cy]of[[246,-1.5,174,0,-168,0,333,0],[423,114.5,59,90,0,58,423,144]]){const G=new THREE.Group();G.position.set(x,y,0);G.rotation.z=ang*Math.PI/180;const B=new Batch();B.add(dk,box(0,-.8,2,w,.8,5),box(0,-.8,55,w,.8,58),box(0,-.8,2,2.5,.8,58),box(w-2.5,-.8,2,w,.8,58));for(let i=1;i<w/5;i++)B.add(dk,box(i*5,-.4,4,i*5+1,.4,56));B.flush(G);G.userData={w,x,y,dx,dy,cx,cy,t:0};gates.push(G);g.add(G)}}
export function fluff(x,y,z,r,q){const g=new THREE.IcosahedronGeometry(r,3),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*.55+q)*Math.sin(v.y*.6+q*2)*Math.sin(v.z*.5);v.multiplyScalar(1+n*.16);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g.translate(x,y,z)}
export const compoundMat=look(M('#e6dfd2',.9),'plaster');
// ---------- walking: where a person can stand
const inR=(x,y,r)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
const HOUSE=[[0,492,288,630],[0,186,324,492],[0,78,180,187],[180,108,246,187],[0,0,246,6],[0,0,6,78],[54,6,58,78]];
const OPEN=[...Object.values(ROOMS).flatMap(r=>r.fl),[202,559,232,565],[105,485,141,493],[102,416,138,427],[68,416,98,427],[195,510,201,560],[43,147,49,183],[72,185,108,193],[189,185,231,193],[272,185,314,193],[317,240,325,276],[53,42,59,72]];
const INSIDE=OPEN.filter(r=>!(r[2]<60&&r[3]<79));
export function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
let edge=10;export const setEdge=v=>edge=v;
function open(x,y,z){
 if(z>139){if(inR(x,y,[54,-1,210,84]))return inR(x,y,[60,6,204,79])||inR(x,y,[170,77,196,85]);return inR(x,y,[edge,edge,324-edge,492-edge])||inR(x,y,[edge,400,288-edge,630-edge])}
 if(HOUSE.some(r=>inR(x,y,r)))return OPEN.some(r=>inR(x,y,r));
 if(y<6)return y>-150&&y<-9&&x>-300&&x<440||(x>252&&x<415&&y>-10);
 return inPoly(x,y,INN)}
function surfaces(x,y){const s=[];const site=!INSIDE.some(r=>inR(x,y,r));if(site)s.push(0);else s.push(18);
 if(inR(x,y,[246,162,324,187]))s.push(18);else if(inR(x,y,[246,152,324,162]))s.push(12);else if(inR(x,y,[246,142,324,152]))s.push(6);else if(inR(x,y,[324,234,336,282]))s.push(12);else if(inR(x,y,[336,234,348,282]))s.push(6);
 const hole=inR(x,y,[58,6,164,78]);if(inR(x,y,[94,6,214,42]))s.push(7+(214-x)*.7);if(inR(x,y,[58,6,94.01,78]))s.push(91);if(inR(x,y,[94,42,164,78]))s.push(91+(x-94)*.8);
 if(!hole&&(inR(x,y,[0,0,324,492])||inR(x,y,[0,491,288,630])))s.push(147);return s}
const ring=[[0,0],[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5],[-5,-5]];
let furn=true;export const setFurn=v=>furn=v;
// the height to stand at, or null if something is in the way
export function stand(x,y,z){let best=-1e9;for(const s of surfaces(x,y)){if(s<=z+10.5){if(s>best)best=s}else if(s<z+68)return null}
 if(best<z-20)return null;
 for(const[a,b]of ring)if(!open(x+a,y+b,best))return null;
 for(const q of blocks){if(!furn&&!(q[0]>340&&q[1]<20)&&q[4]>=1)continue;if(q[5]<best+6||q[4]>best+62)continue;const dx=Math.max(q[0]-x,0,x-q[2]),dy=Math.max(q[1]-y,0,y-q[3]);if(dx*dx+dy*dy<36)return null}
 return best}
export function path(from,to){const G=6,k=(i,j,z)=>i+','+j+','+(z>60?1:0);const s=[Math.round(from[0]/G),Math.round(from[1]/G)],e=[Math.round(to[0]/G),Math.round(to[1]/G)];
 const Q=[[s[0],s[1],from[2],null]],seen=new Set([k(...s,from[2])]);
 for(let h=0;h<Q.length&&h<30000;h++){const c=Q[h];if(Math.abs(c[0]-e[0])<=1&&Math.abs(c[1]-e[1])<=1&&Math.abs(c[2]-to[2])<12){const o=[[...to]];let n=c;while(n){o.unshift([n[0]*G,n[1]*G,n[2]]);n=n[3]}o[0]=[...from];return smooth(o)}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=c[0]+a,j=c[1]+b;const z=stand(i*G,j*G,c[2]);if(z===null)continue;const q=k(i,j,z);if(seen.has(q))continue;seen.add(q);Q.push([i,j,z,c])}}
 return null}
function clear(a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/4);let z=a[2];for(let i=1;i<=n;i++){z=stand(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,z);if(z===null)return false}return Math.abs(z-b[2])<11}
function smooth(p){const o=[p[0]];let i=0;while(i<p.length-1){let j=p.length-1;while(j>i+1&&!clear(p[i],p[j]))j--;o.push(p[j]);i=j}return o}
export const SPOTS={porch:{n:'Entrance',at:[293,92,0],look:[293,190]},...Object.fromEntries(Object.entries(ROOMS).map(([k,r])=>[k,{n:r.n,at:[...r.at,r.z?0:18],look:r.look,pit:/bath|utility|dress|kitchen/.test(k)?-.3:-.08}])),terrace:{n:'Terrace',at:[250,170,147],look:[100,420]}};
export const roomAt=(x,y,z)=>{if(z>100)return z>139?'terrace':'stair';for(const k in ROOMS)if(ROOMS[k].ce.some(r=>inR(x,y,r)))return k;if(INSIDE.some(r=>inR(x,y,r)))return null;return x>58&&x<246&&y>6&&y<108?'stair':'porch'};
