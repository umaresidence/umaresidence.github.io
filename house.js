// The house itself, from the plan. All numbers are inches; see geo.js for the axes.
import * as THREE from 'three';
import {Batch,box,soft,cyl,ball,prism,face,boxUV} from './geo.js';
import {finish,texture} from './finishes.js';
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
export const GROUPS={sofa:['Sofa','#cdb98a'],bed:['Bed covers','#7f97a6'],curtain:['Curtains','#b9a58a'],rug:['Rug','#7f9c93'],wood:['Wood furniture','#7b5233'],wardrobe:['Wardrobe shutters','#efe6d6'],kitchen:['Kitchen shutters','#6f7f78'],counter:['Kitchen counter','#33363a'],maindoor:['Main and puja doors','#54351f'],doors:['Room doors','#7f5838'],bathdoor:['Bath doors','#e9e6df'],window:['Window frames','#f5f5f3'],car:['Car','#4a5157']};
const M=(color,roughness=.6,metalness=0,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...o});
export const group={};
for(const k in GROUPS){const wood=['wood','maindoor','doors'].includes(k),cloth=['sofa','bed','curtain','rug'].includes(k);
 group[k]=M(GROUPS[k][1],k==='counter'?.15:k==='car'?.25:wood?.45:cloth?.95:.5,k==='car'?.4:0,wood?{map:texture('grain')}:cloth?{map:texture('cloth')}:{});if(k==='curtain')group[k].side=THREE.DoubleSide;group[k].userData={group:k}}
export const glass=M('#cfe3ea',.05,0,{transparent:true,opacity:.22,depthWrite:false});
export const glow=M('#fff',1,0,{emissive:'#ffe2b0',emissiveIntensity:1});
export const led=M('#fff',1,0,{emissive:'#ffd9a0',emissiveIntensity:1.6});led.userData={role:'led'};
const trimW=M('#f7f4ee',.6),steel=M('#c4c8cc',.25,.9),dark=M('#2d2f33',.5,.3),white=M('#fdfdfb',.2),skirt=M('#efeae0',.45),gold=M('#d2a349',.3,.8),leaf=M('#4a6e3d',.95,0,{map:texture('leafy')}),leaf2=M('#5e8249',.95,0,{map:texture('leafy')}),bark=M('#6b4a30',.95);
const fixed={};const fx=(c,r=.55,m=0)=>fixed[c+r+m]??=M(c,r,m);
export const seg=(b,mat,ax,c0,c1,u0,z0,u1,z1)=>b.add(mat,ax==='x'?box(c0,u0,z0,c1,u1,z1):box(u0,c0,z0,u1,c1,z1));
export const doors=[],fans=[],gates=[];
export const shadeMat=M('#ffffff',.8);
export const surf=new Map();   // 'bed1.east' -> meshes
export const outer={main:[],second:[],tower:[]};
export const plants=()=>[leaf,leaf2];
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
 b.add(trimW,box(115,172,18,173,174,102),box(115,174,18,116,192,102),box(172,174,18,173,192,102),box(115,174,102,173,192,103));
 b.flush(g.shell);sk.flush(g.shell);gl.flush(g.shell);
 // doors
 for(const[k,x,y,z,a,w,h,sw,kind]of DOORS){const o=new THREE.Group();o.position.set(x,y,z);const s=sw<0?1:-1,B=new Batch(),m=group[kind];
  const y0=s>0?0:-1.5,y1=y0+1.5;B.add(m,box(0,y0,0,w,y1,h));
  const pan=(a,b)=>{for(const f of[y0-.35,y1-.05])B.add(m,box(4,f,a,w-4,f+.4,a+1.3),box(4,f,b-1.3,w-4,f+.4,b),box(4,f,a,5.3,f+.4,b),box(w-5.3,f,a,w-4,f+.4,b))};
  if(kind!=='bathdoor'){pan(5,33);pan(43,77);if(kind==='maindoor')pan(35,41)}
  B.add(gold,box(w-4,y0-2,36,w-2.6,y0,37.4),box(w-7.5,y0-2.4,36,w-2.6,y0-1.5,37.4),box(w-4,y1,36,w-2.6,y1+2,37.4),box(w-7.5,y1+1.5,36,w-2.6,y1+2.4,37.4));
  B.flush(o);o.userData={a:a*Math.PI/180,sw:sw*Math.PI/180,t:0,c:[x+Math.cos(a*Math.PI/180)*w/2,y+Math.sin(a*Math.PI/180)*w/2,z]};o.rotation.z=o.userData.a;doors.push(o);(k==='roof'?g.roof:g.shell).add(o)}
 // roof slab, porch ceiling, stair
 const rf=new Batch(),conc=finish('conc','#d9d4ca',false);
 for(const o of[LSHAPE,roundL(0)]){const q=new Batch().add(conc,poly(o,CE+.3,RT,[R4(58,6,164,78)])),G=new THREE.Group();q.flush(G);g.roof.add(G);corner.push(G)}
 for(const r of[0,1]){const B=new Batch().add(finish('paint','#fbfaf6',false),box(164,6,CE-.3,246,78,CE),box(180,78,CE-.3,246,108,CE),r?poly([[246,0],...arc(324-CR,CR,CR,-90,0),[324,186],[246,186]],CE-.3,CE):box(246,0,CE-.3,324,186,CE)),G=new THREE.Group();B.flush(G);g.ceilings.add(G);corner.push(G)}setCorner(false);
 const st=new Batch(),stone=finish('greyg','#e8dfd2',false);
 const lo=[[214,0]];for(let i=0;i<13;i++){lo.push([214-10*i,7*(i+1)]);if(i<12)lo.push([204-10*i,7*(i+1)])}lo.push([60,91],[60,86],[81,86],[203.7,0]);st.add(stone,prism('y',6,42,lo),box(58,6,86,94,78,91));
 const up=[[80,91],[94,91]];for(let i=0;i<7;i++)up.push([94+10*i,98+7*i],[104+10*i,98+7*i]);up.push([164,133],[97,86],[80,86]);st.add(stone,prism('y',42,78,up));
 for(let i=0;i<13;i++){const x=209-10*i,z=7*(i+1);st.add(steel,cyl(x,40,z,z+34,.8,.8,8))}for(let i=0;i<7;i++){const x=99+10*i,z=98+7*i;st.add(steel,cyl(x,44,z,z+34,.8,.8,8))}
 st.add(steel,prism('y',39.2,40.8,[[212,41],[92,125],[92,127],[212,43]]),prism('y',43.2,44.8,[[92,128],[164,178],[164,180],[92,130]]));for(let i=0;i<8;i++)st.add(steel,cyl(165,7+i*5,147,184,.8,.8,8));st.add(steel,box(164,6,183,166,44,185));
 st.flush(g.shell);
 // headroom over the stair (its paint comes from the elevation)
 const hr=new THREE.Group();hr.name='headroom';g.roof.add(hr);
 for(const a of[['y',0,-1,[[54,147,210,243]],[[90,174,150,216]]],['x',54,-1,[[0,147,84,243]],[]],['x',210,1,[[0,147,84,243]],[]],['y',84,1,[[54,147,210,243]],[[168,147,198,231]]],['y',6,1,[[60,138,204,243]],[[90,174,150,216]]],['x',60,1,[[6,138,78,243]],[]],['x',204,-1,[[6,147,78,243]],[]],['y',78,-1,[[60,138,204,243]],[[168,147,198,231]]],['z',243,-1,[[60,6,204,78]],[]]]){const m=new THREE.Mesh(face(...a));m.userData.role='main';m.castShadow=m.receiveShadow=true;const out=(a[0]==='y'&&(a[1]===0||a[1]===84))||(a[0]==='x'&&(a[1]===54||a[1]===210));outer[out?'tower':'main'].push(m);hr.add(m)}
 const hb=new Batch();for(const q of[[90,174,91.8,216],[148.2,174,150,216],[90,174,150,175.8],[90,214.2,150,216],[109,174,111,216],[129,174,131,216]])seg(hb,fr,'y',1.5,4,...q);seg(hb,glass,'y',2.6,2.9,91,175,149,215);seg(hb,trimW,'y',0,6,90,173.6,150,174.2);
 seg(hb,trimW,'y',0,6,89.6,174,90,216);seg(hb,trimW,'y',0,6,150,174,150.4,216);seg(hb,trimW,'y',0,6,90,216,150,216.4);hb.flush(hr);
 // cut wall tops for the open plan
 const L=[[6,192],[318,192],[318,486],[104,486],[104,426],[144,426],[144,276],[6,276]],K=[[48,84],[176,84],[176,170],[112,170],[112,186],[48,186]];
 const cap=new THREE.Mesh(poly([[0,0],[246,0],[246,6],[58,6],[58,78],[180,78],[180,108],[246,108],[246,186],[324,186],[324,492],[288,492],[288,630],[0,630]],CE-.2,CE,[R4(4,492,196,624),R4(200,492,284,560),R4(200,564,284,624),R4(6,426,98,486),R4(6,285,138,417),R4(180,114,240,186),R4(4,84,44,186),R4(6,6,54,77.5),K,L]),M('#4a4644',.9));g.caps.add(cap);
 // furniture, one mesh for each material
 const F=new Batch(),woods=['#7b5233','#8a5f3c','#9a5f2c','#5d3d25','#a87a50','#8a5226'];
 const matFor=(it,f,c)=>{if(it==='sofa'&&f!=='feet')return group.sofa;if(f==='cover')return group.bed;if(it==='rug'&&f==='field')return group.rug;if(it.startsWith('wardrobe')&&f==='doors'||(it==='desk'&&/^fronts/.test(f))||(it==='dresser'&&f==='drawer')||(it==='crockery'&&f==='doors'))return group.wardrobe;
  if(it==='kitchen_counter'&&/^cabinets/.test(f)||it==='kitchen_uppers')return group.kitchen;if(it==='kitchen_counter'&&f==='stone')return group.counter;if(woods.includes(c))return group.wood;
  if(f==='mirror'||f==='glass')return fx('#cddbe0',.06,.3);if(/^#c0c4c8|#6d7278|#b9bec3|#cdd2d6/.test(c))return fx(c,it==='fridge'?.4:.28,it==='fridge'?.3:.7);if(c==='#c9a45c'||c==='#e2b04a'||c==='#d9b56a')return gold;if(c==='#ffffff'&&/basin|wc/.test(it))return white;if(f==='shade'||/^lamps/.test(f))return glow;if(f==='tv')return fx('#0c0d0f',.08,.2);if(it==='hob')return fx(c,.25,.3);return fx(c,.6)};
 blocks.length=0;
 for(const[nm,it,[x,y,z],[dx,dy]]of PLACES){const m4=new THREE.Matrix4().set(dx,-dy,0,x,dy,dx,0,y,0,0,1,z,0,0,0,1);
  if(it==='plant_pot'){F.add(fx('#b9603c',.9),cyl(x,y,z,z+14,11,15));F.add(bark,cyl(x,y,z+14,z+24,1.6));for(let i=0;i<16;i++){const a=i*2.4,r=5+i%4*2;const g=new THREE.SphereGeometry(1,6,4).scale(8,2.6,.8).rotateY(-.7-.3*(i%3)).rotateZ(a).translate(x+Math.cos(a)*r,y+Math.sin(a)*r,z+22+i*1.1);F.add(i%2?leaf:leaf2,g)}blocks.push([x-7,y-7,x+7,y+7,z,z+40]);continue}
  for(const[f,c,z0,z1,shapes]of ITEMS[it]){const mat=matFor(it,f,c);
   for(const sh of shapes){const p=sh[0];let g;
    if(p[0]==='c'){g=/^(leaves|plants)/.test(f)?ball(p[1],p[2],(z0+z1)/2,p[3]/2,1):cyl(p[1],p[2],z0,z1,p[3],f==='shade'?p[3]*.65:p[3])}
    else if(sh.length===1)g=p[5]>=1&&z1-z0>1.2?soft(p[1],p[2],z0,p[3],p[4],z1,Math.min(p[5]+.5,(z1-z0)/2.2)):box(p[1],p[2],z0,p[3],p[4],z1);
    else g=poly(R4(p[1],p[2],p[3],p[4]),z0,z1,sh.slice(1).filter(q=>q[0]==='r').map(q=>R4(q[1],q[2],q[3],q[4])));
    const mm=/^(leaves|plants)/.test(f)?leaf2:mat;F.add(mm,g.applyMatrix4(m4));
    if(!/rug|mirror|shower|uppers|hob/.test(it)&&z0<60&&p[0]==='r'){const q=[[p[1],p[2]],[p[3],p[4]]].map(([a,b])=>[a*dx-b*dy+x,a*dy+b*dx+y]);blocks.push([Math.min(q[0][0],q[1][0]),Math.min(q[0][1],q[1][1]),Math.max(q[0][0],q[1][0]),Math.max(q[0][1],q[1][1]),z+z0,z+z1])}}}}
 F.flush(g.furniture);
 // ceiling fans
 for(const[x,y]of[[231,300],[231,420],[75,234],[110,558],[72,351]]){const f=new THREE.Group();f.position.set(x,y,122);const B=new Batch();B.add(fx('#efe9dd',.35),cyl(0,0,-3,2,9,7),cyl(0,0,2,16,1.2));for(let i=0;i<3;i++)B.add(fx('#efe9dd',.35),box(4,-3,-.4,25,3,.1).rotateZ(i*2.094));B.flush(f);f.traverse(o=>o.castShadow=false);fans.push(f);g.fansG.add(f)}
 // false ceiling with cove light, and flush lights without it
 const fc=new THREE.Group();fc.name='fc';const fb=new Batch();for(const[x0,y0,x1,y1]of[[144,192,318,486],[6,192,144,276],[4,492,196,624],[6,285,138,417]]){const w=20;fb.add(finish('paint','#fdfcf9',false),poly(R4(x0+.1,y0+.1,x1-.1,y1-.1),131,133.5,[R4(x0+w,y0+w,x1-w,y1-w)]));fb.add(glow,poly(R4(x0+w-3,y0+w-3,x1-w+3,y1-w+3),134,135,[R4(x0+w-1,y0+w-1,x1-w+1,y1-w+1)]));const nx=Math.round((x1-x0)/50),ny=Math.round((y1-y0)/50);for(let i=0;i<nx;i++)for(const y of[y0+10,y1-10])fb.add(glow,cyl(x0+(i+.5)*(x1-x0)/nx,y,130.7,131,4.5));for(let i=1;i<ny-1;i++)for(const x of[x0+10,x1-10])fb.add(glow,cyl(x,y0+(i+.5)*(y1-y0)/ny,130.7,131,4.5))}fb.flush(fc);
 const lt=new Batch();for(const[x,y]of[[112,130],[24,135],[210,150],[242,526],[242,594],[52,456],[124,456],[30,42],[285,95],[210,45]])lt.add(glow,cyl(x,y,CE-1.2,CE,9));lt.flush(g.ceilingExtra);g.ceilingExtra.add(fc);
 site(g.site);return g}
export const blocks=[];
export const PLOT=[[-18,0],[426,0],[426,216],[306,660],[-18,660]],INN=[[-14,6],[420,6],[420,215.2],[301.4,654],[-14,654]];
function site(g){const ctx=new THREE.Group(),arn=new THREE.Group();ctx.name='context';arn.name='around';ctx.add(arn);g.add(ctx);const own=new Batch(),far=new Batch(),near=new Batch();let b=own;const pv=finish('paver','#ffffff',false),dk=fx('#33383c',.4,.6);
 b.add(pv,poly(PLOT,-6,0));
 b.add(compoundMat,box(-18,0,0,-14,660,60),box(-14,0,0,0,6,60),box(-14,654,0,302,660,60),box(420,0,0,426,114,60),box(420,174,0,426,216,60),poly([[426,216],[306,660],[301.4,654],[420,215]],0,60));
 b.add(finish('greyg','#5b5956',false),box(246,162,0,324,186,18),box(246,152,0,324,162,12),box(246,142,0,324,152,6),box(324,234,0,336,282,12),box(336,234,0,348,282,6));
 b=far;
 b.add(finish('grass','#ffffff',false),box(-1500,-1400,-7.5,1900,2200,-7));
 const road=finish('road','#ffffff',false);b.add(road,box(-1500,-290,-7,1900,-50,-6.4),box(470,-290,-7,700,2200,-6.3));
 b.add(finish('conc','#b9b4aa',false),box(-1500,-50,-7,460,-22,-3),box(436,-22,-7,470,2200,-3));
 for(let i=-14;i<19;i++)b.add(fx('#e9e6da',.8),box(i*100,-172,-6.4,i*100+50,-167,-6.2));for(let i=1;i<21;i++)b.add(fx('#e9e6da',.8),box(583,i*100,-6.3,588,i*100+50,-6.1));
 // neighbours, kept plain
 b=near;
 let q=7;const R=()=>(q=q*16807%2147483647)/2147483647;
 for(const[x,y,w,d]of[[-420,40,340,520],[-900,20,400,560],[-300,760,380,460],[180,860,210,420],[-820,760,400,440],[1250,-20,420,460],[1250,560,420,500],[-1000,-1650,520,440],[-330,-1650,460,460],[330,-1650,440,480],[1250,-1350,420,520]]){const h=140+(R()*3|0)*120,c=['#d9d3c8','#cfd3d2','#dccfbd','#d3cdc6'][R()*4|0];b.add(fx(c,.95),box(x,y,-6,x+w,y+d,h),box(x-6,y-6,h,x+w+6,y+d+6,h+8));for(let z=60;z<h-40;z+=120)for(let i=0;i<4;i++){const a=x+w*(i+.3)/4;b.add(fx('#7f8f96',.2,.3),box(a,y-1,z,a+w*.11,y+1,z+44),box(a,y+d-1,z,a+w*.11,y+d+1,z+44))}}
 for(const[x,y,s]of[[452,700,1],[330,760,1.1],[-350,690,1.2],[760,900,1.2],[1000,1050,1.3],[1130,420,1.3],[1120,120,1.1],[60,900,1.1],[-560,-36,1.1],[-900,-1100,1.3],[-120,-1300,1.2],[420,-1300,1.3],[950,-1150,1.2]]){b.add(bark,cyl(x,y,-6,120*s,11*s,6*s,8));for(let i=0;i<22;i++){const a=i*2.4,r=(i?18+i*1.9:0)*s;b.add(i%3?leaf:leaf2,fluff(x+Math.cos(a)*r,y+Math.sin(a)*r,(188-i*2.6+(i%4)*9)*s,(25+(i%5)*4)*s,i))}}
 far.flush(ctx);near.flush(arn);b=own;
 // planting strip along the slanted wall
 for(let i=0;i<13;i++){const t=i/12,x=404-t*110,y=235+t*400;b.add(i%3?leaf:leaf2,fluff(x,y,9,10+i%3*2,i));if(i%4===0)b.add(fx('#d88aa5',.8),ball(x-3,y-4,17,3,0),ball(x+5,y+2,18,3,0))}
 car(b);b.flush(g);
 for(const[x,y,w,ang,dx,dy,cx,cy]of[[246,-1.5,174,0,-168,0,333,0],[423,114.5,59,90,0,58,423,144]]){const G=new THREE.Group();G.position.set(x,y,0);G.rotation.z=ang*Math.PI/180;const B=new Batch();B.add(dk,box(0,-.8,2,w,.8,5),box(0,-.8,55,w,.8,58),box(0,-.8,2,2.5,.8,58),box(w-2.5,-.8,2,w,.8,58));for(let i=1;i<w/5;i++)B.add(dk,box(i*5,-.4,4,i*5+1,.4,56));B.flush(G);G.userData={w,x,y,dx,dy,cx,cy,t:0};gates.push(G);g.add(G)}}
export function fluff(x,y,z,r,q){const g=new THREE.IcosahedronGeometry(r,3),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*.55+q)*Math.sin(v.y*.6+q*2)*Math.sin(v.z*.5);v.multiplyScalar(1+n*.16);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g.translate(x,y,z)}
export const compoundMat=M('#e6dfd2',.9);
function car(b){const X=344,Y=11;const body=group.car,blk=fx('#17191b',.85),gls=fx('#1c252b',.05,.4),rim=fx('#c9ced2',.25,.9);
 const side=[[2,12],[6,9],[164,9],[168,14],[168,25],[162,31],[122,37],[112,38],[14,39],[3,34],[0,26]],cab=[[12,38],[30,54],[44,58],[78,58],[92,54],[122,37]];
 b.add(body,prism('x',4,62,side).translate(X,Y,0),prism('x',10,56,[[26,53],[44,58.5],[78,58.5],[92,53.5]]).translate(X,Y,0));
 b.add(gls,prism('x',9,57,cab).translate(X,Y,0));
 for(const y of[32,136])for(const x of[3.5,55]){b.add(blk,new THREE.CylinderGeometry(12,12,8,24).rotateZ(Math.PI/2).translate(X+x+4,Y+y,12));b.add(rim,new THREE.CylinderGeometry(7.5,7.5,8.6,14).rotateZ(Math.PI/2).translate(X+x+4,Y+y,12))}
 b.add(fx('#f6f3e6',.1),box(X+7,Y+164,22,X+19,Y+168.6,27),box(X+47,Y+164,22,X+59,Y+168.6,27));b.add(fx('#a01b17',.2),box(X+5,Y-.4,28,X+15,Y+4,33),box(X+51,Y-.4,28,X+61,Y+4,33));b.add(blk,box(X+20,Y+165,14,X+46,Y+168.8,22),box(X+3,Y+64,34,X+63,Y+65,38));
 for(const x of[1,62])b.add(body,soft(X+x-1,Y+106,38,X+x+4,Y+111,43,1.5));blocks.push([X+3,Y,X+63,Y+169,0,58])}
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
