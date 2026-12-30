// Finishes: every pattern is drawn on a canvas, so the page needs no image files.
import * as THREE from 'three';
import {lit} from './light.js';
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const S=512;
const fill=(c,k)=>{c.fillStyle=k;c.fillRect(0,0,S,S)};
const shade=(v,a=1)=>`rgba(${v|0},${v|0},${v|0},${a})`;
function grain(c,R,n,a,sz=1.5){for(let i=0;i<n;i++){c.fillStyle=R()<.5?`rgba(0,0,0,${a*R()})`:`rgba(255,255,255,${a*R()})`;c.fillRect(R()*S,R()*S,sz*(.5+R()),sz*(.5+R()))}}
function speck(c,R,n,cols,sz){for(let i=0;i<n;i++){c.fillStyle=cols[R()*cols.length|0];c.beginPath();c.ellipse(R()*S,R()*S,sz*(.3+R()),sz*(.3+R()),R()*3,0,7);c.fill()}}
function veins(c,R,n,col,w){c.strokeStyle=col;c.lineCap='round';for(let i=0;i<n;i++){let x=R()*S,y=R()*S,a=.7+R()*.7;c.globalAlpha=.15+R()*.5;c.lineWidth=w*(.3+R());c.beginPath();c.moveTo(x,y);for(let j=0;j<26;j++){a+=(R()-.5)*.8;a=a*.9+.09;x+=Math.cos(a)*22;y+=Math.sin(a)*22;c.lineTo(x,y)}c.stroke();c.save();c.globalAlpha*=.25;c.lineWidth*=6;c.stroke();c.restore()}c.globalAlpha=1}
function grid(c,nx,ny,col,w,off=0){c.fillStyle=col;const dx=S/nx,dy=S/ny;for(let j=0;j<ny;j++){c.fillRect(0,j*dy-w/2,S,w);if(!j)c.fillRect(0,S-w/2,S,w);for(let i=0;i<=nx;i++)c.fillRect(i*dx-w/2+(j%2?off*dx:0),j*dy,w,dy)}}
function planks(c,R,cols,rows,vert){c.save();if(vert){c.translate(S,0);c.rotate(Math.PI/2)}const h=S/rows;for(let j=0;j<rows;j++){const o=R()*S;for(let i=-1;i<2;i++){const x=o+i*S*.5,k=cols[(j*7+(i&1)*3)%cols.length];for(const q of[0,-S,S]){c.fillStyle=k;c.fillRect(x+q,j*h,S*.5,h);}}
 for(let i=0;i<26;i++){c.strokeStyle=`rgba(40,20,5,${.05+R()*.13})`;c.lineWidth=.5+R()*1.4;const y=j*h+R()*h;c.beginPath();c.moveTo(0,y);const b=(R()-.5)*8;c.bezierCurveTo(S*.3,y+b,S*.6,y-b,S,y);c.stroke()}
 c.fillStyle='rgba(25,12,4,.55)';c.fillRect(0,j*h,S,1.6);for(const q of[0,S*.5,-S*.5,-S,S])c.fillRect(o+q,j*h,1.6,h)}c.restore()}
function herring(c,R,cols){const w=S/8,l=w*4;fill(c,cols[0]);c.save();for(let k=-2;k<12;k++)for(let m=-3;m<4;m++){for(const v of[0,1]){const x=(k*w+m*l*2),y=k*w;c.fillStyle=cols[R()*cols.length|0];const X=v?x+l:x,Y=v?y-l+w:y,W=v?w:l,H=v?l:w;for(const ox of[0,S,-S])for(const oy of[0,S,-S]){c.fillRect(X+ox,Y+oy,W,H);c.strokeStyle='rgba(30,14,4,.5)';c.lineWidth=1.5;c.strokeRect(X+ox,Y+oy,W,H)}}}c.restore()}
function athangudi(c){fill(c,'#efe3c6');const q=S/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.save();c.translate(i*q+q/2,j*q+q/2);for(let a=0;a<4;a++){c.rotate(Math.PI/2);c.fillStyle='#a63a2b';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(q*.26,-q*.12,q*.4,0);c.quadraticCurveTo(q*.26,q*.12,0,0);c.fill();c.fillStyle='#2e6a5b';c.beginPath();c.arc(q*.5,q*.5,q*.3,Math.PI,Math.PI*1.5);c.lineTo(q*.5,q*.5);c.fill();c.fillStyle='#e0a63a';c.beginPath();c.arc(q*.5,q*.5,q*.17,Math.PI,Math.PI*1.5);c.lineTo(q*.5,q*.5);c.fill()}c.fillStyle='#e0a63a';c.beginPath();c.arc(0,0,q*.07,0,7);c.fill();c.strokeStyle='rgba(60,40,20,.5)';c.lineWidth=2;c.strokeRect(-q/2,-q/2,q,q);c.restore()}}
const marble=(bg,v,n,w,j,jc)=>(c,R)=>{fill(c,bg);grain(c,R,4000,.05,3);veins(c,R,n,v,w);if(j)grid(c,j,j,jc,2)};
// [feet per repeat, roughness, bump, draw, label]
export const F={
 // walls (light grey patterns, tinted by the chosen colour)
 paint:[4,.85,.15,(c,R)=>{fill(c,'#fff');grain(c,R,9000,.03,2)},'Plain paint'],
 plaster:[5,.95,3,(c,R)=>{fill(c,'#f6f6f6');for(let i=0;i<500;i++){c.strokeStyle=shade(R()<.5?215:255,.25);c.lineWidth=3+R()*14;const x=R()*S,y=R()*S,a=R()*7;c.beginPath();c.arc(x,y,20+R()*50,a,a+1.4);c.stroke()}},'Textured plaster'],
 panel:[2,.55,4,(c,R)=>{planks(c,R,['#f4f4f4','#e9e9e9','#fbfbfb'],1,true);for(let i=0;i<8;i++){const x=i*S/8;const g=c.createLinearGradient(x,0,x+S/8,0);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.14,'rgba(0,0,0,.6)');g.addColorStop(.2,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.08)');c.fillStyle=g;c.fillRect(x,0,S/8,S)}},'Wood slats'],
 stripe:[2,.8,.1,(c,R)=>{fill(c,'#fff');c.fillStyle='rgba(0,0,0,.13)';for(let i=0;i<4;i++)c.fillRect(i*128,0,64,S);grain(c,R,3000,.03)},'Stripe wallpaper'],
 geo:[2,.8,.4,(c)=>{fill(c,'#fff');c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=5;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128+64,y=j*128+64;c.beginPath();c.moveTo(x,y-60);c.lineTo(x+60,y);c.lineTo(x,y+60);c.lineTo(x-60,y);c.closePath();c.stroke();c.beginPath();c.moveTo(x,y-32);c.lineTo(x+32,y);c.lineTo(x,y+32);c.lineTo(x-32,y);c.closePath();c.stroke()}},'Diamond wallpaper'],
 leaf:[3,.8,.2,(c,R)=>{fill(c,'#fff');for(let i=0;i<46;i++){const x=R()*S,y=R()*S,a=R()*6.3;for(const ox of[0,S,-S])for(const oy of[0,S,-S]){c.save();c.translate(x+ox,y+oy);c.rotate(a);c.fillStyle='rgba(0,0,0,.16)';for(let k=0;k<5;k++)for(const s of[1,-1]){c.beginPath();c.ellipse(k*15,s*11,14,5,s*.8,0,7);c.fill()}c.fillRect(-8,-1,84,2);c.restore()}}},'Leaf wallpaper'],
 brick:[4,.9,2,(c,R)=>{fill(c,'#bdbdbd');for(let j=0;j<16;j++)for(let i=-1;i<6;i++){const v=205+R()*50;c.fillStyle=shade(v);c.fillRect(i*102.4+(j%2?51:0)+2,j*32+2,98,28)}grain(c,R,9000,.12,2)},'Exposed brick'],
 stone:[4,.95,3,(c,R)=>{fill(c,'#6b6b6b');for(let j=0;j<16;j++){let x=-R()*80;while(x<S){const w=50+R()*110;c.fillStyle=shade(170+R()*85);c.fillRect(x+1.5,j*32+1.5,Math.min(w,S-x)-3,29);x+=w}}grain(c,R,14000,.18,3)},'Stone cladding'],
 tile:[2,.18,1.2,(c,R)=>{fill(c,'#fff');grain(c,R,2500,.03,3);grid(c,1,2,'#c9c9c9',4)},'Large tiles'],
 subway:[2,.3,.35,(c,R)=>{for(let j=0;j<8;j++)for(let i=-1;i<4;i++){c.fillStyle=shade(243+R()*12);c.fillRect(i*170.7+(j%2?85:0),j*64,170,64)}grid(c,3,8,'#bdbdbd',4,.5)},'Subway tiles'],
 marblew:[5,.15,0,marble('#fff','#8f8f8f',16,3,0),'Marble'],
 // floors (own colours)
 ivory:[4,.16,.4,marble('#ece3d0','#c9b894',9,2,2,'#cfc3a8'),'Ivory vitrified'],
 white:[8,.1,0,marble('#f6f5f2','#9a9ea3',18,3,2,'#dcdad5'),'White marble'],
 beige:[8,.14,0,marble('#dcc8a6','#a98a5c',16,3,2,'#c5ae88'),'Beige marble'],
 blackg:[4,.12,0,(c,R)=>{fill(c,'#1f2124');speck(c,R,5000,['#3a3d42','#0c0d0e','#5a5e63','#2a2c30'],2);grid(c,1,1,'#111',2)},'Black granite'],
 greyg:[4,.2,0,(c,R)=>{fill(c,'#a5a5a3');speck(c,R,9000,['#77787a','#c9c8c4','#55575a','#b9b6b0'],2);grid(c,2,2,'#858583',2)},'Grey granite'],
 kota:[4,.45,1,(c,R)=>{fill(c,'#8b9480');grain(c,R,9000,.1,4);veins(c,R,7,'#6f7a66',4);grid(c,2,2,'#6a7261',4)},'Kota stone'],
 oak:[4,.5,1,(c,R)=>planks(c,R,['#c89f6c','#bd925d','#d2ab79','#c4985f'],8),'Oak wood'],
 walnut:[4,.45,1,(c,R)=>planks(c,R,['#6d4529','#5f3a21','#7a5032','#68402a'],8),'Walnut wood'],
 greyw:[4,.55,1,(c,R)=>planks(c,R,['#a59c90','#978e82','#b3aa9e','#9f958a'],8),'Ash grey wood'],
 herring:[4,.45,1,(c,R)=>{herring(c,R,['#c0935c','#b28550','#cba06b','#a97a46']);grain(c,R,6000,.07,3)},'Herringbone'],
 terrazzo:[3,.25,0,(c,R)=>{fill(c,'#ebe7df');speck(c,R,900,['#b45f43','#6d7f77','#c9a24e','#8d8a84','#3f4447'],8)},'Terrazzo'],
 checker:[4,.15,.5,(c,R)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#23262a':'#f1efe9';c.fillRect(i*128,j*128,128,128)}grain(c,R,3000,.05,2)},'Black and white'],
 athangudi:[2,.35,.4,athangudi,'Athangudi tile'],
 terra:[4,.8,2,(c,R)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=['#b5603d','#a95536','#c06b47','#b1593a'][R()*4|0];c.fillRect(i*128,j*128,128,128)}grain(c,R,9000,.12,3);grid(c,4,4,'#d8c4ad',6)},'Terracotta'],
 matt:[4,.85,1.5,(c,R)=>{fill(c,'#aab1b4');grain(c,R,16000,.12,3);grid(c,4,4,'#8a9194',4)},'Anti-skid grey'],
 // outside only
 wood:[3,.6,2,(c,R)=>planks(c,R,['#fff','#e6e0da','#f3eee8','#dcd5cd'],6,true),'Timber'],
 grain:[4,.45,.3,(c,R)=>{fill(c,'#f4eee8');for(let i=0;i<150;i++){c.strokeStyle=`rgba(70,35,10,${.03+R()*.1})`;c.lineWidth=.6+R()*2.4;const y=R()*S,b=(R()-.5)*18;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(S*.3,y+b,S*.7,y-b,S,y);c.stroke()}},'Wood'],
 leafy:[1.6,.95,0,(c,R)=>{fill(c,'#c9c9c9');for(let i=0;i<2600;i++){const v=90+R()*165;c.fillStyle=shade(v,.8);c.save();c.translate(R()*S,R()*S);c.rotate(R()*7);c.beginPath();c.ellipse(0,0,13,6,0,0,7);c.fill();c.restore()}},'Leaves'],
 rooft:[2,.8,8,(c,R)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*128,y=j*128;const g=c.createLinearGradient(x,0,x+128,0);const k=.85+R()*.15;g.addColorStop(0,shade(90*k));g.addColorStop(.3,shade(250*k));g.addColorStop(.6,shade(225*k));g.addColorStop(1,shade(90*k));c.fillStyle=g;c.fillRect(x,y,128,128);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x,y,128,12)}},'Clay roof tile'],
 paver:[4,.9,3,(c,R)=>{fill(c,'#8f8b84');for(let j=0;j<8;j++)for(let i=-1;i<5;i++){c.fillStyle=`hsl(35,${6+R()*8}%,${60+R()*12}%)`;c.fillRect(i*128+(j%2?64:0)+2,j*64+2,124,60)}grain(c,R,8000,.1,2)},'Pavers'],
 road:[14,.97,1.2,(c,R)=>{fill(c,'#6a6b6b');for(let i=0;i<46;i++){const v=R()<.5?84:124;c.fillStyle=shade(v,.10);c.beginPath();c.ellipse(R()*S,R()*S,30+R()*90,20+R()*60,R()*3,0,7);c.fill()}grain(c,R,60000,.34,1.6);c.strokeStyle='rgba(35,35,36,.5)';for(let i=0;i<5;i++){let x=R()*S,y=R()*S,a=R()*6;c.lineWidth=.8+R();c.beginPath();c.moveTo(x,y);for(let j=0;j<16;j++){a+=(R()-.5)*1.1;x+=Math.cos(a)*9;y+=Math.sin(a)*9;c.lineTo(x,y)}c.stroke()}},'Road'],
 grass:[13,1,2,(c,R)=>{fill(c,'#6f7148');for(let i=0;i<60;i++){c.fillStyle=R()<.4?'rgba(150,126,88,.28)':'rgba(84,104,52,.25)';c.beginPath();c.ellipse(R()*S,R()*S,16+R()*70,10+R()*40,R()*3,0,7);c.fill()}for(let i=0;i<26000;i++){c.strokeStyle=`hsla(${62+R()*34},${24+R()*24}%,${20+R()*32}%,.6)`;c.lineWidth=.7+R();const x=R()*S,y=R()*S;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*7,y-2-R()*6);c.stroke()}},'Grass'],
 cloth:[1.2,.95,1.5,(c,R)=>{fill(c,'#f4f4f4');for(let i=0;i<S;i+=4){c.fillStyle=`rgba(0,0,0,${.04+R()*.08})`;c.fillRect(i,0,2,S);c.fillRect(0,i,S,2)}},'Cloth'],
 flute:[1,.6,3,(c)=>{for(let i=0;i<4;i++){const x=i*128,g=c.createLinearGradient(x,0,x+128,0);g.addColorStop(0,'#4a4a4a');g.addColorStop(.12,'#a8a8a8');g.addColorStop(.45,'#ffffff');g.addColorStop(.8,'#c4c4c4');g.addColorStop(.97,'#6a6a6a');g.addColorStop(1,'#4a4a4a');c.fillStyle=g;c.fillRect(x,0,128,S)}},'Fluted panel'],
 slab:[8,.22,.3,(c,R)=>{fill(c,'#dcdcdc');for(let i=0;i<60;i++){c.fillStyle=`rgba(255,255,255,${R()*.09})`;c.beginPath();c.ellipse(R()*S,R()*S,40+R()*90,14+R()*30,R()*3,0,7);c.fill()}veins(c,R,13,'#ffffff',2.4);veins(c,R,9,'#a2a2a2',1.6);grid(c,2,1,'#7d7d7d',2)},'Large porcelain slab'],
 trav:[8,.6,1.2,(c,R)=>{fill(c,'#f6f6f6');for(let i=0;i<260;i++){const y=R()*S;c.fillStyle=`rgba(${R()<.5?'120,110,100':'255,255,255'},${.02+R()*.08})`;c.fillRect(0,y,S,1+R()*7)}for(let i=0;i<900;i++){c.fillStyle=`rgba(70,60,50,${.12+R()*.25})`;c.fillRect(R()*S,R()*S,2+R()*12,1+R()*1.6)}grid(c,2,4,'#a59f97',2,.5)},'Travertine slab'],
 board:[4,.92,2.5,(c,R)=>{for(let j=0;j<10;j++){c.fillStyle=shade(205+R()*38);c.fillRect(0,j*51.2,S,51.2);for(let i=0;i<14;i++){c.fillStyle=`rgba(0,0,0,${R()*.07})`;c.fillRect(0,j*51.2+R()*50,S,1+R()*2)}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,j*51.2,S,2)}grain(c,R,9000,.12,3);for(let i=0;i<4;i++){c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(128+(i%2)*256,128+(i>>1)*256,5,0,7);c.fill()}},'Board-marked concrete'],
 corten:[6,.85,1,(c,R)=>{fill(c,'#dddddd');for(let i=0;i<900;i++){const v=R()<.5?90:255;c.fillStyle=`rgba(${v},${v},${v},${R()*.13})`;c.beginPath();c.ellipse(R()*S,R()*S,6+R()*40,8+R()*60,0,0,7);c.fill()}grain(c,R,14000,.22,3);grid(c,2,1,'#555',2)},'Weathering steel'],
 hwood:[8,.5,1,(c,R)=>planks(c,R,['#f8f3ee','#efe8e1','#fcf8f4','#e9e1d9'],16),'Timber boards'],
 conc:[8,.9,1,(c,R)=>{fill(c,'#f0f0f0');grain(c,R,9000,.08,4);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle='#b5b5b5';c.beginPath();c.arc(64+i*128,64+j*128,3,0,7);c.fill()}grid(c,2,2,'#c2c2c2',2)},'Concrete']
};
export const WALLF=['paint','plaster','panel','stripe','geo','leaf','brick','stone','tile','subway','marblew'];
export const FLOORF=['ivory','white','beige','blackg','greyg','kota','oak','walnut','greyw','herring','terrazzo','checker','athangudi','terra','matt'];
// photographed materials (Poly Haven, CC0): feet across one picture, shine, relief
const PH={oak:[5,.62,.7],walnut:[5,.7,.8],greyw:[5,.72,.8],herring:[3.6,.6,.7],paint:[7,1.15,.35],plaster:[4,1.1,1.6],brick:[3.4,1,1.3],stone:[5,1,1],panel:[2,.8,.6],wood:[3.5,.85,.8],grain:[3.5,.62,.5],hwood:[4,.8,.8],board:[4.5,1,1.2],conc:[8,1,.6],cloth:[1.6,1.1,1],velvet:[2,1,.9],wool:[2.2,1.1,1.2]};
const pic={};
export async function loadPhotos(){await Promise.all(Object.keys(PH).flatMap(k=>['c','n','r'].map(async t=>{const i=new Image();i.src=`assets/tex/${k}~${t}.webp`;await i.decode();pic[k+t]=i})))}
const ptx={};function photo(k,t){const q=k+'~'+t;if(ptx[q])return ptx[q];const x=new THREE.CanvasTexture(t==='c'?canvas(k):pic[k+t]);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(1/PH[k][0],1/PH[k][0]);x.anisotropy=aniso;if(t==='c')x.colorSpace=THREE.SRGBColorSpace;return ptx[q]=x}
// give any material the look of a photographed one
export function look(m,k,rough=1){m.map=photo(k,'c');m.normalMap=photo(k,'n');m.normalScale.setScalar(PH[k][2]);m.roughnessMap=photo(k,'r');m.roughness=PH[k][1]*rough;return m}
const cv={},tx={};
export function canvas(f){if(cv[f])return cv[f];const e=document.createElement('canvas');e.width=e.height=S;
 if(PH[f]){const c=e.getContext('2d');c.drawImage(pic[f+'c'],0,0,S,S);if(f==='panel'){for(let i=0;i<8;i++){const x=i*S/8,g=c.createLinearGradient(x,0,x+S/8,0);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.1,'rgba(0,0,0,.8)');g.addColorStop(.16,'rgba(0,0,0,.12)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(.92,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=g;c.fillRect(x,0,S/8,S)}}
  if(f==='hwood'){for(let j=0;j<8;j++){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,j*S/8,S,2.5);c.fillStyle=`rgba(0,0,0,${(j*37%5)*.022})`;c.fillRect(0,j*S/8,S,S/8)}}return cv[f]=e}F[f][3](e.getContext('2d'),rng(f.length*977+f.charCodeAt(0)*31+f.charCodeAt(1)));return cv[f]=e}
let aniso=4;export const setAniso=n=>aniso=n;
export function texture(f,srgb=true){const k=f+srgb;if(tx[k])return tx[k];const t=new THREE.CanvasTexture(canvas(f));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/F[f][0],1/F[f][0]);t.anisotropy=aniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return tx[k]=t}
const mats={};
export function finish(f,color='#ffffff',useAo=true){const k=f+color+useAo;if(mats[k])return mats[k];const[,r,b]=F[f];
 const m=new THREE.MeshStandardMaterial({color,roughness:r,metalness:0});if(PH[f])look(m,f);else{m.map=texture(f);if(b){m.bumpMap=texture(f,false);m.bumpScale=b}if(r<.3){m.roughnessMap=smudge();m.roughness=r*1.7}}
 if(useAo)lit(m,'face');return mats[k]=m}
// polished stone is never evenly shiny
let sm;function smudge(){if(sm)return sm;const e=document.createElement('canvas');e.width=e.height=256;const c=e.getContext('2d'),R=rng(5);c.fillStyle='#999';c.fillRect(0,0,256,256);for(let i=0;i<260;i++){const v=R()<.5?110:215,x=R()*256,y=R()*256,r=12+R()*46;for(const ox of[0,256,-256])for(const oy of[0,256,-256]){const g=c.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);g.addColorStop(0,`rgba(${v},${v},${v},.06)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);c.fillStyle=g;c.fillRect(x+ox-r,y+oy-r,2*r,2*r)}}sm=new THREE.CanvasTexture(e);sm.wrapS=sm.wrapT=THREE.RepeatWrapping;sm.repeat.set(1/9,1/9);return sm}
export function thumb(f,color){const e=document.createElement('canvas');e.width=e.height=96;const c=e.getContext('2d');c.drawImage(canvas(f),0,0,S,S,0,0,96,96);if(color){c.globalCompositeOperation='multiply';c.fillStyle=color;c.fillRect(0,0,96,96)}return e.toDataURL('image/jpeg',.8)}

// laser-cut screen: black parts of the pattern are open
let cutT;export function cutMask(){if(cutT)return cutT;const e=document.createElement('canvas');e.width=e.height=256;const c=e.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,256,256);c.fillStyle='#000';
 c.fillStyle='#000';c.fillRect(0,0,256,256);c.strokeStyle='#fff';c.lineWidth=15;c.lineJoin='round';for(const[x,y]of[[0,0],[256,0],[0,256],[256,256],[128,128]]){for(const r of[100,46]){c.beginPath();for(let i=0;i<9;i++){const a=i*Math.PI/4+Math.PI/8;c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}c.stroke()}for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;c.beginPath();c.moveTo(x+46*Math.cos(a),y+46*Math.sin(a));c.lineTo(x+100*Math.cos(a),y+100*Math.sin(a));c.stroke()}}
 cutT=new THREE.CanvasTexture(e);cutT.wrapS=cutT.wrapT=THREE.RepeatWrapping;cutT.repeat.set(1/1.6,1/1.6);cutT.anisotropy=aniso;return cutT}
let washT;export function washTex(){if(washT)return washT;const e=document.createElement('canvas');e.width=64;e.height=128;const c=e.getContext('2d'),im=c.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const v=255*Math.pow(1-y/127,2.2)*Math.min(1,Math.min(x,63-x)/7);im.data.set([v,v,v,255],(y*64+x)*4)}c.putImageData(im,0,0);washT=new THREE.CanvasTexture(e);return washT}
await loadPhotos();   // other files draw with these as soon as they load
