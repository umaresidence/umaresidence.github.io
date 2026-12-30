import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {N8AOPass} from './lib/n8ao.js';
import {LIT,litMats,pack,points} from './light.js';
import {loadModels} from './props.js';
import {lampGlow,homeGlow,stepAside} from './street.js';
import {F,WALLF,FLOORF,finish,thumb,setAniso} from './finishes.js';
import * as H from './house.js';
import {STYLES,OLD,elevation} from './elevation.js';
import {wash} from './modern.js';
import {inPoly} from './house.js';
import {relight} from './arrange.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const prog=async(p,t)=>{$('lb').style.width=p+'%';if(t)$('lt').textContent=t;await new Promise(r=>setTimeout(r,20))};
// ---------- what the person has chosen
const fresh=()=>({v:1,surf:{},furn:{},style:'portal',scheme:0,own:null,by:'',note:'',pal:{},e:2,fc:true,items:true,cur:true,light:'day',move:{}});
let S=fresh();
const HEX=/^#[0-9a-f]{6}$/i;
function tidy(o){const s=fresh();if(!o||typeof o!=='object')return s;for(const k in o.surf||{}){const q=o.surf[k];if(H.surf.has(k)&&q&&F[q.f]&&HEX.test(q.c))s.surf[k]={f:q.f,c:q.c}}for(const k in o.furn||{})if(H.GROUPS[k]&&HEX.test(o.furn[k]))s.furn[k]=o.furn[k];
 if(STYLES[o.style])s.style=o.style;if(o.scheme>=0&&o.scheme<6)s.scheme=o.scheme|0;if(Array.isArray(o.own)&&o.own.length===4&&o.own.every(c=>HEX.test(c)))s.own=[...o.own];for(const k of['fc','items','cur'])if(typeof o[k]==='boolean')s[k]=o[k];if(['day','eve','night'].includes(o.light))s.light=o.light;for(const k in o.pal||{}){const p=o.pal[k];if(STYLES[k]&&p&&p.s>=0&&p.s<6)s.pal[k]={s:p.s|0,o:Array.isArray(p.o)&&p.o.length===4&&p.o.every(c=>HEX.test(c))?[...p.o]:null}}for(const k in o.move||{}){const p=o.move[k];if(H.items.has(k)&&Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&p[0]>0&&p[0]<324&&p[1]>0&&p[1]<630)s.move[k]=[...p]}for(const k of['by','note'])if(typeof o[k]==='string')s[k]=o[k].slice(0,k==='by'?60:900);return s}
const store={get:k=>{try{return JSON.parse(localStorage.getItem('uma-'+k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem('uma-'+k,JSON.stringify(v));return true}catch{return false}}};
let undo=[],redo=[];
const keep=()=>{undo.push(JSON.stringify(S));if(undo.length>60)undo.shift();redo=[]};
const saveNow=()=>store.set('now',S);
// ---------- scene
await prog(12);
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio,touch?1.6:2));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;$('v').append(ren.domElement);setAniso(Math.min(8,ren.capabilities.getMaxAnisotropy()));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.05,420);
const pm=new THREE.PMREMGenerator(ren);
const U=.0254,root=new THREE.Group();root.rotation.x=-Math.PI/2;root.scale.setScalar(U);scene.add(root);
const w3=(x,y,z)=>new THREE.Vector3(x*U,z*U,-y*U);
// photos, furniture, skies and the saved light
const FINE=!touch,tl=new THREE.TextureLoader(),bin=n=>fetch('assets/'+n).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
const skyTex={};const[saved]=await Promise.all([bin('points.bin'),loadModels(FINE?'hi':'lo',p=>{$('lb').style.width=12+p*30+'%'}),...['day','eve','night'].map(async k=>{const t=await tl.loadAsync(`assets/sky-${k}.jpg`);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;skyTex[k]=t})]);
const lightTex={};await Promise.all(['day','night','day-empty','night-empty'].map(async k=>{const t=await tl.loadAsync(`assets/light-${k}.webp`).catch(()=>null);if(t){t.flipY=false;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}lightTex[k]=t}));
await prog(48,'Raising walls and laying floors');
const G=H.build(root);const rects=pack([...H.surf.values()].flat());points(H.baked,saved);H.split(G.furniture);
const el=new THREE.Group();G.roof.add(el);
const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.setScalar(touch?2048:4096);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:60});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);sun.target.position.copy(w3(160,310,0));
const hemi=new THREE.HemisphereLight('#e6eef5','#e6dccb',.6);scene.add(hemi);
const LAMPS=[[285,95,125],[210,45,125],[132,42,225]];
const pool=LAMPS.map(p=>{const l=new THREE.PointLight('#ffd9a8',0,7,1.7);l.position.copy(w3(...p));scene.add(l);return l});
// light: sun strength, colour and direction, sky light, haze, haze colour, sky brightness, saved light [day, night], exposure inside and outside
const SKY={day:[3.4,'#ffedd6',[260,-420,520],.95,[60,300],'#b9cfe0',1.25,[1,.3],1.08,.92],eve:[1.25,'#ffc9a2',[520,-520,150],.62,[45,240],'#c7a596',.95,[.2,.95],1.25,1.1],night:[.22,'#9db4e8',[-200,-400,500],.5,[30,190],'#171c2c',1,[.006,1],1.2,1.35]};
const dome=new THREE.Mesh((()=>{const P=[],U=[],I=[],n=48,m=20,r=9200;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const e=(j/m)**1.3*Math.PI/2,a=i/n*2*Math.PI;P.push(160+r*Math.cos(e)*Math.cos(a),310+r*Math.cos(e)*Math.sin(a),r*Math.sin(e)-60);U.push(i/n,Math.max(.002,e/(Math.PI/2)))}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+1,q+n+2,q,q+n+2,q+n+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})(),new THREE.MeshBasicMaterial({map:skyTex.day,side:THREE.DoubleSide,fog:false,depthWrite:false}));dome.renderOrder=-9;dome.frustumCulled=false;dome.name='dome';root.add(dome);
// what shiny things outside reflect: the same sky over a plain ground
const skyEnv={};{const s=new THREE.Scene(),d=dome.clone();d.material=dome.material.clone();const r=new THREE.Group();r.rotation.x=-Math.PI/2;r.scale.setScalar(U);r.add(d);const gd=new THREE.Mesh(new THREE.CircleGeometry(9000,40),new THREE.MeshBasicMaterial({color:'#6f6a60'}));gd.position.set(160,310,-60);r.add(gd);s.add(r);for(const k in skyTex){d.material.map=skyTex[k];d.material.color.setScalar({day:1.5,eve:1.15,night:1}[k]);gd.material.color.set({day:'#8c877c',eve:'#5a4a40',night:'#0b0d13'}[k]);skyEnv[k]=pm.fromScene(s,0,1,400).texture}}
const back=k=>el.traverse(o=>{if(o.material?.userData.back)o.material.emissiveIntensity=k==='day'?.25:1.3});
const shades=new Set();root.traverse(o=>{if(o.material?.userData.shade)shades.add(o.material)});
const probes=new Map();let L0=SKY.day;
function light(k){const s=L0=SKY[k];sun.intensity=s[0];sun.color.set(s[1]);sun.position.copy(sun.target.position).add(w3(...s[2]));scene.environment=skyEnv[k];scene.environmentIntensity=s[3];scene.fog=new THREE.Fog(s[5],...s[4]);scene.background=new THREE.Color(s[5]);dome.material.map=skyTex[k];dome.material.color.setScalar(s[6]);hemi.intensity=k==='day'?.35:k==='eve'?.22:.1;LIT.mix.value.set(...s[7]);H.fanMat.emissiveIntensity=k==='day'?0:k==='eve'?.22:.3;for(const l of pool)l.intensity=k==='day'?0:k==='eve'?4:6;
 H.glow.emissiveIntensity=k==='day'?1:1.5;H.glow.emissive.set('#ffdfae');H.led.emissiveIntensity=k==='day'?1:2.6;lampGlow.emissiveIntensity=k==='day'?0:3;homeGlow.emissiveIntensity=k==='day'?0:k==='eve'?.55:.8;for(const m of shades)m.emissiveIntensity=k==='day'?.45:1.25;wash.opacity=k==='day'?0:k==='eve'?.45:.6;back(k);for(const t of document.querySelectorAll('#tod button'))t.setAttribute('aria-pressed',t.dataset.t===k);probes.clear();shadow()}
// eyes get used to a dim room, and to a bright view through the window
const DIM={puja:1.15,dress:1.1,utility:1.1,bath1:.95};const expo=(inside,k)=>{scene.environmentIntensity=L0[3]*(inside&&L0===SKY.day?1.9:1);return L0[inside?8:9]*(inside&&DIM[k]||1)};
// each room reflects itself in polished floors, glass and metal
const cubeRT=new THREE.WebGLCubeRenderTarget(FINE?256:128,{type:THREE.HalfFloatType,generateMipmaps:false}),cube=new THREE.CubeCamera(.03,40,cubeRT);scene.add(cube);
function reflect(k){const R=H.ROOMS[k];if(!R){LIT.boxOn.value=0;return}const c=R.ce[0],z=(R.z??18),p=w3((c[0]+c[2])/2,(c[1]+c[3])/2,z+58);if(!probes.has(k)){const t=ren.toneMapping;ren.toneMapping=THREE.NoToneMapping;cube.position.copy(p);cube.update(ren,scene);ren.toneMapping=t;probes.set(k,pm.fromCubemap(cubeRT.texture).texture)}
 const e=probes.get(k);for(const m of litMats)if(m.envMap!==e){const first=!m.envMap;m.envMap=e;m.envMapIntensity=1;if(first)m.needsUpdate=true}const a=w3(c[0],c[1],z),b=w3(c[2],c[3],138);LIT.boxMin.value.set(Math.min(a.x,b.x),a.y,Math.min(a.z,b.z));LIT.boxMax.value.set(Math.max(a.x,b.x),b.y,Math.max(a.z,b.z));LIT.boxAt.value.copy(p);LIT.boxOn.value=1}
const shadow=()=>ren.shadowMap.needsUpdate=true;
// ---------- finishes
const defaults=k=>{const[r,s]=k.split('.'),R=H.ROOMS[r];if(s==='floor')return{f:R.f,c:'#ffffff'};if(s==='ceiling')return{f:'paint',c:'#fcfbf7'};if(s==='splash')return{f:'subway',c:'#f4efe4'};if(k==='living.tv')return{f:'paint',c:'#c9a98a'};if(k==='bed1.west')return{f:'paint',c:'#9fb0b3'};if(k==='bed2.south')return{f:'leaf',c:'#dcc6b4'};return{f:R.wf||'paint',c:R.w||'#f3ede0'}};
const of=k=>S.surf[k]||defaults(k);
function paintAll(){for(const[k,ms]of H.surf){const q=of(k);for(const m of ms)m.material=finish(q.f,q.c)}}
const cols=()=>S.own||STYLES[S.style].sch[S.scheme].slice(1);
// the colours last chosen for any elevation, not only the one on screen
const palette=k=>{const p=k===S.style?{s:S.scheme,o:S.own}:S.pal[k]||{s:0,o:null};return{cols:p.o||STYLES[k].sch[p.s].slice(1),name:p.o?'Your own colours':STYLES[k].sch[p.s][0]}};
let lastE='';
// a chosen colour replaces the cloth's own colour but keeps its weave and folds
const avg=new Map();function tint(m){const c=S.furn[m.userData.group];if(!c){m.color.set('#fff');return}if(!avg.has(m)){const e=document.createElement('canvas');e.width=e.height=16;const x=e.getContext('2d',{willReadFrequently:true});x.drawImage(m.map.image,0,0,16,16);const d=x.getImageData(0,0,16,16).data,t=[0,0,0];let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>9){n++;for(let k=0;k<3;k++)t[k]+=d[i+k]/255}avg.set(m,new THREE.Color().setRGB(...t.map(v=>v/n),THREE.SRGBColorSpace))}const q=new THREE.Color(c),b=avg.get(m);m.color.setRGB(Math.min(2.6,q.r/Math.max(.04,b.r)),Math.min(2.6,q.g/Math.max(.04,b.g)),Math.min(2.6,q.b/Math.max(.04,b.b)))}
const gcol=k=>S.furn[k]||(k==='window'&&STYLES[S.style].modern?'#2b2e31':H.GROUPS[k][1]);
function apply(){S.pal[S.style]={s:S.scheme,o:S.own};paintAll();for(const k in H.GROUPS)H.group[k].color.set(gcol(k));
 const e=S.style+cols();if(e!==lastE){elevation(el,S.style,cols());lastE=e}
 H.group.curtain.visible=S.cur;G.furniture.visible=S.items;for(const n of H.items.keys())H.setItem(n,S.move[n]);relit();if(held&&!S.items)hold1(null);for(const m of H.tinted)tint(m);H.setFurn(S.items);G.ceilingExtra.getObjectByName('fc').visible=S.fc;for(const f of H.fans)f.position.z=S.fc?118:122;light(S.light);show();saveNow();draw()}
let lastM=null;function relit(){const k=S.items+JSON.stringify(S.move);if(k===lastM)return;lastM=k;setLight(S)}
const setLight=relight(lightTex,rects);
const change=f=>{keep();f(S);apply()};
// ---------- views
let mode='out',room=null,sel=null;
const orb=new OrbitControls(cam,ren.domElement);orb.enableDamping=true;orb.maxPolarAngle=1.52;orb.minDistance=2;orb.maxDistance=38;
const me={x:293,y:120,z:0,h:0,yaw:Math.PI/2,pit:0};const EYE=63;
let fly=null,walk=null,tour=null;
const VIEWS={East:[[190,-640,175],[165,60,115]],'Corner':[[680,-470,240],[175,120,100]],North:[[960,330,250],[180,310,90]],Rear:[[-150,1080,420],[150,400,80]],Terrace:[[620,-260,620],[165,260,140]]};
function show(){const p=mode==='plan';G.roof.visible=!p;G.ceilings.visible=!p;G.ceilingExtra.visible=!p;G.fansG.visible=!p&&true;G.caps.visible=p;shadow()}
function flyTo(p,t){const P=w3(...p),T=w3(...t);const asp=innerWidth/innerHeight;if(asp<1){P.sub(T).multiplyScalar(Math.min(1.75,1+(1-asp)*1.15)).add(T)}if(calm){cam.position.copy(P);orb.target.copy(T);fly=null;return}fly={a:cam.position.clone(),b:P,c:orb.target.clone(),d:T,t:0}}
function setMode(m,quiet){if(m==='out')hold1(null);tour=walk=null;if(m!==mode&&!quiet)hint(m==='walk'?(touch?'Use the round pad to walk, drag to look. Tap a wall, floor or piece of furniture to change it.':'Arrow keys or W A S D to walk, drag to look. Click a wall, floor or piece of furniture to change it.'):m==='plan'?'Tap a wall or floor to change it, or a piece of furniture to move it.':'Drag to turn the house.');
 mode=m;orb.enabled=m!=='walk';$('joy').hidden=!(m==='walk'&&touch);for(const b of document.querySelectorAll('#mode button'))b.setAttribute('aria-pressed',b.dataset.m===m);show();bar();fly=null;
 if(m==='walk'){cam.fov=innerWidth<innerHeight?78:68;cam.near=.04}else{cam.fov=innerWidth<innerHeight?55:45;cam.near=.2;orb.maxPolarAngle=m==='plan'?1.2:1.52}cam.updateProjectionMatrix();
 if(m==='plan')flyTo([150,60,1060],[150,285,0]);if(m==='out')flyTo(...VIEWS.Corner)}
function goRoom(k,instant){const s=H.SPOTS[k];if(!s)return;if(mode!=='walk')setMode('walk'),instant=true;tour=null;const p=instant||calm?null:H.path([me.x,me.y,me.z],spot(s));if(!p){[me.x,me.y,me.z]=spot(s);me.h=me.z;const a=Math.atan2(s.look[1]-me.y,s.look[0]-me.x);me.yaw=a;me.pit=s.pit??-.06;walk=null}else follow(p,s.look,false,s.pit)}
function follow(p,look,slow,pit=-.06){let L=0;const d=[0];for(let i=1;i<p.length;i++)d.push(L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));walk={p,d,L,s:0,v:slow?58:Math.max(70,L/4.5),look,pit}}
const ORDER=['living','dining','kitchen','utility','puja','bed2','bath2','bed1','dress','bath1','terrace'];
function startTour(){hold1(null);if(mode!=='walk')setMode('walk',true);const s=H.SPOTS.porch;[me.x,me.y,me.z]=s.at;me.h=0;me.yaw=Math.PI/2;me.pit=0;tour={i:-1,wait:1.2};walk=null;hint('Tour started. Touch the view or press a key to stop.');bar()}
const stopTour=()=>{if(tour||walk){const t=tour;tour=walk=null;if(t)bar()}};
// ---------- input
const keys={};addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo();return}if(e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(/^(arrow|[wasdqe]$)/.test(k)&&mode==='walk'){keys[k]=1;stopTour();if(k.startsWith('arrow'))e.preventDefault()}});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
let dn=null;const cv=ren.domElement;
cv.addEventListener('pointerdown',e=>{if(dn&&mode==='walk')return;dn={x:e.clientX,y:e.clientY,X:e.clientX,Y:e.clientY,id:e.pointerId,m:0};fly=null;document.activeElement?.blur?.();try{if(mode==='walk')cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!dn||dn.id!==e.pointerId)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;dn.m+=Math.abs(dx)+Math.abs(dy);dn.x=e.clientX;dn.y=e.clientY;if(mode==='walk'&&dn.m>6){if(tour||walk)stopTour();const k=touch?.0055:.0042;me.yaw+=dx*k;me.pit=Math.max(-1.35,Math.min(1.35,me.pit+dy*k))}});
const up=e=>{if(!dn||dn.id!==e.pointerId)return;const tap=dn.m<7&&e.type==='pointerup';dn=null;if(tap){stopTour();pick(e.clientX,e.clientY)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const jv={x:0,y:0};{const j=$('joy'),k=j.firstElementChild;const mv=e=>{const r=j.getBoundingClientRect();let x=(e.clientX-r.left-58)/42,y=(e.clientY-r.top-58)/42;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}jv.x=x;jv.y=y;k.style.transform=`translate(${x*36}px,${y*36}px)`};j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);stopTour();mv(e)};j.onpointermove=e=>{if(e.buttons)mv(e)};j.onpointerup=j.onpointercancel=()=>{jv.x=jv.y=0;k.style.transform=''}}
const ray=new THREE.Raycaster();
const seen=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
function pick(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1),cam);const h=ray.intersectObject(root,true).find(q=>seen(q.object)&&q.object.material?.visible!==false&&q.object.material!==H.glass&&!q.object.isLine);if(!h)return;const d=h.object.userData;
 const it=itemOf(h.object);if(it&&mode!=='out'){hold1(it);if(innerWidth>900&&d.group){tab='furn';draw();document.querySelector(`[data-g="${d.group}"]`)?.scrollIntoView({block:'center'})}return}hold1(null);
 if(d.key){sel=d.key;room=sel.split('.')[0];tab='room';mark(h.object);openSide()}else if(d.group){tab='furn';mark(h.object);openSide();draw();document.querySelector(`[data-g="${d.group}"]`)?.scrollIntoView({block:'center'});return}else if(d.role||inEl(h.object)){tab='elev';openSide()}else return;draw()}
const inEl=o=>{while(o){if(o===el)return true;o=o.parent}return false};
// ---------- moving furniture: tap a piece, then drag it
let held=null,grab=null;const itemOf=o=>{while(o){if(o.userData.item)return o.userData.item;o=o.parent}return null};
const pose=n=>{const it=H.items.get(n);return S.move[n]||[it.x,it.y,0]};
const frameM=new THREE.LineBasicMaterial({color:'#d11a8f',transparent:true,opacity:.95,depthTest:false}),padM=new THREE.MeshBasicMaterial({color:'#d11a8f',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});let ringG=null;
function hold1(n){if(ringG){ringG.parent.remove(ringG);ringG.traverse(o=>o.geometry?.dispose());ringG=null}held=n;if($('isel'))$('isel').value=n||'';const b=$('arr');b.hidden=!n;document.body.classList.toggle('arr',!!n);if(!n)return;
 const it=H.items.get(n),[x0,y0,x1,y1]=it.foot.map((v,i)=>v+(i<2?-1.5:1.5)),z=Math.max(it.z0,18)+.9;ringG=new THREE.Group();const g=new THREE.BufferGeometry().setFromPoints([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>new THREE.Vector3(...p,z)));const l=new THREE.LineLoop(g,frameM);l.isLine=true;l.renderOrder=9;const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0).translate((x0+x1)/2,(y0+y1)/2,z),padM);p.raycast=()=>{};ringG.add(l,p);it.g.add(ringG);
 $('an').textContent=n;$('aback').disabled=!S.move[n];hint(touch?'Drag it with your finger to move it.':'Drag it with the mouse to move it. Press R to turn it.')}
const inMe=(n,x,y,deg)=>{if(mode!=='walk'||n==='Rug')return false;const it=H.items.get(n),t=deg*Math.PI/180,X=me.x-x,Y=me.y-y,u=X*Math.cos(t)+Y*Math.sin(t),v=-X*Math.sin(t)+Y*Math.cos(t);return u>it.foot[0]-8&&u<it.foot[2]+8&&v>it.foot[1]-8&&v<it.foot[3]+8};
const fits=(n,x,y,deg)=>H.outside(H.items.get(n),x,y,deg)<=H.items.get(n).out&&!inMe(n,x,y,deg);
// slide towards a point, along walls if one is in the way
function slide(n,tx,ty){let[x,y,a]=pose(n);if(!fits(n,tx,ty,a)){const k=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)/2)),dx=(tx-x)/k,dy=(ty-y)/k;for(let i=0;i<Math.min(k,160);i++){if(fits(n,x+dx,y+dy,a)){x+=dx;y+=dy}else if(Math.abs(dx)>.01&&fits(n,x+dx,y,a))x+=dx;else if(Math.abs(dy)>.01&&fits(n,x,y+dy,a))y+=dy;else break}}else{x=tx;y=ty}setPose(n,x,y,a)}
function setPose(n,x,y,a){S.move[n]=[Math.round(x*10)/10,Math.round(y*10)/10,((a%360)+360)%360];H.setItem(n,S.move[n])}
function settle(){const it=H.items.get(held),p=S.move[held];if(p&&Math.hypot(p[0]-it.x,p[1]-it.y)<.6&&!p[2])delete S.move[held],H.setItem(held);$('aback').disabled=!S.move[held];relit();probes.clear();lastP='?';shadow();saveNow();if(tab==='furn')draw()}
function turnIt(d){if(!held)return;const[x,y,a]=pose(held),b=a+d;let f=null;for(let r=0;r<=48&&!f;r+=3)for(let i=0;i<(r?16:1);i++){const u=x+r*Math.cos(i*Math.PI/8),v=y+r*Math.sin(i*Math.PI/8);if(fits(held,u,v,b)){f=[u,v];break}}if(!f){hint('There is not enough room to turn it here.');return}keep();setPose(held,...f,b);settle()}
const aim=(e,z)=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1),cam);const o=ray.ray.origin,d=ray.ray.direction,t=(z*U-o.y)/d.y;if(!(t>0)||t>(mode==='walk'?16:90))return null;return[(o.x+d.x*t)/U,-(o.z+d.z*t)/U]};
$('v').addEventListener('pointerdown',e=>{if(!held||grab||mode==='out')return;ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1),cam);const h=ray.intersectObject(root,true).find(q=>seen(q.object)&&q.object.material?.visible!==false&&q.object.material!==H.glass&&!q.object.isLine);if(!h||itemOf(h.object)!==held)return;
 e.stopPropagation();e.preventDefault();stopTour();const z=Math.max(18,Math.min(48,h.point.y/U)),p=aim(e,z);if(!p)return;const[x,y]=pose(held);grab={id:e.pointerId,z,dx:x-p[0],dy:y-p[1],was:JSON.stringify(S),m:0,t:0,X:e.clientX,Y:e.clientY};orb.enabled=false;cv.setPointerCapture(e.pointerId);document.body.style.cursor='grabbing'},true);
$('v').addEventListener('pointermove',e=>{if(!grab||grab.id!==e.pointerId)return;e.stopPropagation();grab.m=Math.max(grab.m,Math.hypot(e.clientX-grab.X,e.clientY-grab.Y));if(grab.m<4)return;const p=aim(e,grab.z);if(!p)return;slide(held,p[0]+grab.dx,p[1]+grab.dy);const now=performance.now();if(!touch&&now-grab.t>110){grab.t=now;setLight(S,false)}},true);
const drop=e=>{if(!grab||grab.id!==e.pointerId)return;e.stopPropagation();const g=grab;grab=null;orb.enabled=mode!=='walk';document.body.style.cursor='';if(g.m>=4&&JSON.stringify(S)!==g.was){undo.push(g.was);if(undo.length>60)undo.shift();redo=[];lastM=null;settle()}};
$('v').addEventListener('pointerup',drop,true);$('v').addEventListener('pointercancel',drop,true);
$('arr').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.turn)turnIt(+d.turn);else if(d.back){if(S.move[held]){keep();delete S.move[held];H.setItem(held);settle()}}else if(d.done)hold1(null)};
addEventListener('keydown',e=>{if(!held||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey)return;if(e.key.toLowerCase()==='r')turnIt(e.shiftKey?-15:15);else if(e.key==='Escape')hold1(null)});
// a standing spot that no moved piece covers
function spot(s){const[x,y,z]=s.at;if(H.stand(x,y,z)!==null)return s.at;const k=H.roomAt(x,y,z);for(let r=6;r<130;r+=6)for(let i=0;i<20;i++){const u=x+r*Math.cos(i*Math.PI/10),v=y+r*Math.sin(i*Math.PI/10);if(H.roomAt(u,v,z)===k&&H.stand(u,v,z)!==null)return[u,v,z]}return s.at}
let halo=null;function mark(o){if(halo){halo.parent.remove(halo);halo.geometry.dispose()}halo=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,30),new THREE.LineBasicMaterial({color:'#d11a8f',transparent:true,depthTest:false}));halo.position.copy(o.position);halo.renderOrder=9;o.parent.add(halo);halo.userData.t=2.2}
// ---------- panel
let tab='elev',scope='one',part='main';
const PAINT=['#ffffff','#f3ede0','#ebdcc0','#e3d3bf','#d8c3a0','#c9a98a','#f6e3a1','#eec56d','#e2a24a','#f3c9b2','#e39a7b','#c0643f','#f0d3d6','#d99aa5','#a34a55','#dfe8e0','#a9bfa0','#6f8a66','#d3e4ec','#9cc0d3','#4d7f9e','#d9d6e6','#8f86ad','#4f4766','#dcdedd','#a7acae','#6b7175','#3a3e42','#9fb0b3','#1f4e56'];
const TONES=['#7b5233','#a8713f','#c79a62','#4a2f1f','#8b5a3a','#d9c3a0','#efe6d6','#f5f5f3','#9aa0a3','#33363a','#1f2a30','#6e3b1c','#c8543f','#8a2f2a','#e2a24a','#6f8a66','#2f5d50','#7f97a6','#2f4f73','#b9a58a','#cdb98a','#a77d86','#6c5a7d','#d9cbb5'];
const sw=(list,cur,a)=>`<div class="sw">${list.map(c=>`<button ${a}="${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${c===cur}"></button>`).join('')}</div>`;
function draw(){for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-selected',b.dataset.t===tab);const B=$('body'),y=B.scrollTop,was=B.dataset.t;B.innerHTML=({elev:pElev,room:pRoom,furn:pFurn,save:pSave})[tab]();B.dataset.t=tab;B.scrollTop=was===tab?y:0;$('map').innerHTML&&mapSel()}
const card=k=>`<button data-style="${k}" aria-pressed="${k===S.style}"><img src="thumbs/${k}.jpg" width="150" height="96" alt="" loading="lazy"><b>${STYLES[k].n}</b></button>`;
function pElev(){const st=STYLES[S.style],c=cols(),keys=Object.keys(STYLES);return `<h2>Front elevation</h2><p>${keys.filter(k=>STYLES[k].modern).length} modern designs, 6 colour sets each. The room layout stays the same.</p><div class="pics">${keys.filter(k=>STYLES[k].modern).map(card).join('')}</div>
<h3>Colours for ${esc(st.n)}</h3><div class="sch">${st.sch.map((q,i)=>`<button data-sch="${i}" aria-pressed="${!S.own&&i===S.scheme}"><i>${q.slice(1).map(k=>`<u style="background:${k}"></u>`).join('')}</i>${q[0]}</button>`).join('')}</div>
<h3>Your own colours</h3>${ROLES.map((n,i)=>`<label class="c"><span>${n}<small>${c[i]}</small></span><input type="color" id="own${i}" data-own="${i}" value="${c[i]}"></label>`).join('')}
<h3>Take it with you</h3><p>The outside look only, in the colours chosen here.</p><button class="go wide" data-book="one">PDF of ${esc(st.n)}</button><button class="chip wide" data-book="all" style="margin-top:8px">PDF of all modern elevations</button><details ${st.modern?'':'open'}><summary>Traditional and earlier designs</summary><div class="pics">${keys.filter(k=>!STYLES[k].modern).map(card).join('')}</div></details>`}
const ROLES=['Main walls','Second finish','Feature','Bands and trim'];
const sidesOf=r=>[...H.surf.keys()].filter(k=>k.startsWith(r+'.'));
function targets(){const s=sel.split('.')[1],isW=!['floor','ceiling','splash'].includes(s);if(scope==='one'||s==='splash')return[sel];const same=k=>{const q=k.split('.')[1];return isW?!['floor','ceiling','splash'].includes(q):q===s};if(scope==='room')return sidesOf(room).filter(same);return[...H.surf.keys()].filter(k=>same(k)&&(!isW||!/^bath/.test(k)||/^bath/.test(sel)))}
function pRoom(){if(!room)room='living';if(!sel||!sel.startsWith(room+'.'))sel=room==='living'?'living.tv':room+'.west';if(!H.surf.has(sel))sel=sidesOf(room)[0];const s=sel.split('.')[1],R=H.ROOMS[room],q=of(sel),isF=s==='floor',isC=s==='ceiling';if(scope==='room'&&(isF||isC||s==='splash'))scope='one';
 return `<label for="rsel"><h2>${esc(R.n)}</h2></label><p>${esc(R.s)}. Tap a surface in the 3D view, or choose here.</p><select id="rsel">${Object.entries(H.ROOMS).map(([k,r])=>`<option value="${k}" ${k===room?'selected':''}>${r.n}</option>`).join('')}</select>
<div class="row" style="margin-top:10px">${sidesOf(room).map(k=>`<button class="chip" data-sel="${k}" aria-pressed="${k===sel}">${H.SIDES[k.split('.')[1]]}</button>`).join('')}</div>
${s==='splash'?'':`<h3>Apply to</h3><div class="row">${[['one',isF||isC?'This room':'This wall'],...(isF||isC?[]:[['room','All walls here']]),['all','Whole house']].map(([k,n])=>`<button class="chip" data-scope="${k}" aria-pressed="${k===scope}">${n}</button>`).join('')}</div>`}
${isC?`<h3>False ceiling</h3><div class="row"><button class="chip" data-tog="fc" aria-pressed="${S.fc}">${S.fc?'On, with cove light':'Off'}</button></div>`:`<h3>${isF?'Flooring':'Wall finish'}</h3><div class="fi">${(isF?FLOORF:WALLF).map(f=>`<button data-fin="${f}" aria-pressed="${f===q.f}"><i style="background-image:url(${thumb(f,isF?null:q.c==='#ffffff'?null:q.c)})"></i>${F[f][4]}</button>`).join('')}</div>`}
<h3>${isF?'Floor tint':'Colour'}</h3>${sw(isF?['#ffffff','#f3e6d2','#e2cdb0','#cfcfcf','#b5a893','#9aa6a8']:PAINT,q.c,'data-col')}<label class="c">Any other colour<input type="color" id="anyc" value="${q.c}"></label>`}
function pFurn(){return `<h2>Furniture and fittings</h2><div class="row" style="margin:8px 0 4px"><button class="chip" data-tog="items" aria-pressed="${S.items}">Furniture ${S.items?'shown':'hidden'}</button><button class="chip" data-tog="cur" aria-pressed="${S.cur}">Curtains ${S.cur?'shown':'hidden'}</button></div><h3>Move the furniture</h3><p>Go to Walk inside or Open plan, ${touch?'tap':'click'} a piece, then drag it. Or choose one here.</p><select id="isel" aria-label="Piece to move"><option value="">Choose a piece</option>${[...H.items.keys()].map(n=>`<option ${n===held?'selected':''}>${n}</option>`).join('')}</select>${Object.keys(S.move).length?`<button class="chip wide" id="allback" style="margin-top:8px">Put all ${Object.keys(S.move).length} moved pieces back</button>`:''}${Object.entries(H.GROUPS).map(([k,[n,d]])=>{const c=gcol(k);return `<div data-g="${k}"><h3>${n}</h3>${sw([d,...TONES.filter(t=>t!==d)].slice(0,11),c,`data-gc="${k}" data-v`).replace(/<\/div>$/,`<input type="color" id="g-${k}" data-gi="${k}" value="${c}" aria-label="${n}, any colour" style="width:100%;height:44px"></div>`)}</div>`}).join('')}`}
const names=c=>{const s=STYLES[S.style];return s.sch.find(q=>q.slice(1).includes(c))};
function summary(){const out=[['Elevation',STYLES[S.style].n+', '+(S.own?'own colours '+S.own.join(', '):STYLES[S.style].sch[S.scheme][0])]];for(const k in H.ROOMS){const ks=sidesOf(k),t=q=>F[q.f][4]+(q.c==='#ffffff'&&FLOORF.includes(q.f)?'':' '+q.c);const w=ks.filter(q=>!/floor|ceiling|splash/.test(q)),m=new Map();for(const q of w){const v=t(of(q));m.set(v,[...(m.get(v)||[]),H.SIDES[q.split('.')[1]].replace(' wall','').toLowerCase()])}
 let l='Floor: '+t(of(k+'.floor'))+'. Walls: '+(m.size===1?[...m.keys()][0]:[...m].map(([v,a])=>a.join(', ')+' '+v).join('; '))+'. Ceiling: '+of(k+'.ceiling').c;if(k==='kitchen')l+='. Backsplash: '+t(of('kitchen.splash'));out.push([H.ROOMS[k].n,l])}
 out.push(['Furniture and fittings',Object.entries(H.GROUPS).filter(([k])=>k!=='car').map(([k,[n,d]])=>n+' '+gcol(k)).join(', ')]);return out}
const code=()=>{const s=JSON.stringify(S).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));return 'UMA1-'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
let older=false;
function pSave(){const L=store.get('list')||[];return `<h2>PDFs for the client</h2><p>Outside look only. Every elevation keeps the colours you last chose for it.</p><button class="go wide" data-book="all">All ${Object.values(STYLES).filter(s=>s.modern).length} modern elevations</button><label class="c" style="border:0"><span>Add the ${Object.keys(OLD).length} earlier designs too</span><input type="checkbox" id="older" ${older?'checked':''} style="width:24px;height:24px;accent-color:var(--key)"></label><button class="chip wide" data-book="one">Only ${esc(STYLES[S.style].n)}, in detail</button><h2 style="margin-top:28px">PDF for the builder</h2><p>Everything in one file: elevations with sizes, floor plan, every room, colour codes, finishes, doors, windows and quantities.</p><label for="by">Approved by</label><input type="text" id="by" maxlength="60" value="${esc(S.by)}" placeholder="Client name"><label for="note" style="display:block;margin-top:8px">Notes for the builder</label><textarea id="note" maxlength="900" placeholder="Anything the builder must know">${esc(S.note)}</textarea><button class="go wide" id="pdf" style="margin-top:8px">Download PDF</button>
<h3 style="font-size:20px;margin-top:26px">Save and send</h3><p>Your changes stay in this browser by themselves. Save versions here to compare them.</p><label for="dn" hidden>Name</label><input type="text" id="dn" maxlength="40" placeholder="Name, such as Option 1"><button class="go wide" id="dsave" style="margin-top:8px">Save this version</button>
${L.length?`<h3>Saved versions</h3>${L.map((d,i)=>`<label class="c"><span>${esc(d.n)}</span><span class="row" style="flex-wrap:nowrap"><button class="chip" data-open="${i}">Open</button><button class="chip" data-del="${i}">Delete</button></span></label>`).join('')}`:''}
<h3>Send your choices</h3><p>Copy the design code and send it on WhatsApp or email. Whoever opens this page can paste it to see your exact design.</p><div class="row"><button class="go" id="ccode">Copy design code</button><button class="chip" id="clist">Copy finishes list</button></div>
<h3>Open a design code</h3><label for="pc" hidden>Design code</label><textarea id="pc" placeholder="Paste a code that starts with UMA1"></textarea><button class="chip" id="pcgo" style="margin-top:8px">Open this design</button>
<h3>Undo</h3><div class="row"><button class="chip" id="un" ${undo.length?'':'disabled style="opacity:.45"'}>Undo</button><button class="chip" id="re" ${redo.length?'':'disabled style="opacity:.45"'}>Redo</button><button class="chip" id="rs">Start again</button></div>
<h3>Finishes list</h3><div class="sum">${summary().map(([a,b])=>`<div><b>${esc(a)}</b>${esc(b)}</div>`).join('')}</div>
<p style="margin-top:14px">Room sizes follow the ground floor plan. The plan gives no heights, so ceilings are shown at 10 ft. This is a visual guide, not a structural drawing.</p>`}
const doUndo=()=>{if(!undo.length)return;redo.push(JSON.stringify(S));S=tidy(JSON.parse(undo.pop()));apply()},doRedo=()=>{if(!redo.length)return;undo.push(JSON.stringify(S));S=tidy(JSON.parse(redo.pop()));apply()};
async function copy(t,ok){try{await navigator.clipboard.writeText(t);hint(ok)}catch{const p=$('pc');p.value=t;p.focus();p.select();hint('Copy the selected text from the box.')}}
const setSurf=o=>change(s=>{for(const k of targets()){const q=of(k);s.surf[k]={f:o.f||q.f,c:o.c||q.c}}});
$('body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.style){if(mode!=='out')setMode('out',true);change(s=>{s.pal[s.style]={s:s.scheme,o:s.own};s.style=d.style;const p=s.pal[d.style];s.scheme=p?p.s:0;s.own=p&&p.o?[...p.o]:null})}else if(d.sch)change(s=>{s.scheme=+d.sch;s.own=null});
 else if(d.sel){sel=d.sel;for(const m of H.surf.get(sel).slice(0,1))mark(m);if(mode==='walk')face(sel);draw()}else if(d.scope){scope=d.scope;draw()}else if(d.fin)setSurf({f:d.fin,c:FLOORF.includes(d.fin)&&sel.endsWith('floor')?'#ffffff':0});else if(d.col)setSurf({c:d.col});else if(d.gc)change(s=>s.furn[d.gc]=d.v);else if(d.tog)change(s=>s[d.tog]=!s[d.tog]);
 else if(d.open){const L=store.get('list')||[];if(L[d.open])keep(),S=tidy(L[d.open].s),apply(),hint('Opened '+L[d.open].n)}else if(d.del){const L=store.get('list')||[];L.splice(d.del,1);store.set('list',L);draw()}
 else if(b.id==='dsave'){const L=store.get('list')||[];const n=$('dn').value.trim()||'Option '+(L.length+1);L.push({n,s:S});hint(store.set('list',L)?'Saved '+n:'This browser does not allow saving. Copy the design code instead.');draw()}
 else if(b.id==='ccode')copy(code(),'Design code copied');else if(b.id==='clist')copy('Uma Residence finishes\n'+summary().map(q=>q.join(': ')).join('\n'),'Finishes list copied');
 else if(b.id==='pcgo'){try{const t=$('pc').value.trim().replace(/^UMA1-/,'').replace(/-/g,'+').replace(/_/g,'/');const o=JSON.parse(atob(t));if(o.v!==1)throw 0;keep();S=tidy(o);apply();hint('Design opened')}catch{hint('That code is incomplete. Copy it again and paste all of it.')}}
 else if(d.book)book(d.book);else if(b.id==='pdf')pdf();else if(b.id==='allback')change(s=>{s.move={}});else if(b.id==='un')doUndo();else if(b.id==='re')doRedo();else if(b.id==='rs')change(()=>{S=fresh()})});
let dragC=false,dragT=0;
$('body').addEventListener('input',e=>{if(e.target.id==='by'||e.target.id==='note'){S[e.target.id]=e.target.value;saveNow();return}const d=e.target.dataset,v=e.target.value;if(e.target.type!=='color')return;if(!dragC){keep();dragC=true}
 if(d.own){S.own=[...cols()];S.own[d.own]=v;clearTimeout(dragT);dragT=setTimeout(()=>{elevation(el,S.style,cols());lastE=S.style+cols();shadow()},60)}else if(d.gi){S.furn[d.gi]=v;H.group[d.gi].color.set(v)}else if(e.target.id==='anyc'){for(const k of targets()){S.surf[k]={f:of(k).f,c:v}}paintAll()}});
$('body').addEventListener('change',e=>{if(e.target.id==='older'){older=e.target.checked;return}if(e.target.id==='isel'){const n=e.target.value;if(!n){hold1(null);return}if(!S.items)change(s=>s.items=true);if(mode!=='plan')setMode('plan',true);const p=pose(n);flyTo([p[0]+20,p[1]-130,330],[p[0],p[1],30]);if(innerWidth<=900)shut(true);hold1(n);return}if(e.target.id==='rsel'){room=e.target.value;sel=null;if(mode==='walk')goRoom(room);else if(mode==='plan')zoomRoom(room);draw()}else if(e.target.type==='color'){dragC=false;apply()}});
function face(k){const m=H.surf.get(k)[0];m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new THREE.Vector3());const a=Math.atan2(c.y-me.y,c.x-me.x);const r=k.split('.')[0];if(H.roomAt(me.x,me.y,me.z)!==r)return;turn={yaw:a,pit:k.endsWith('floor')?-.7:k.endsWith('ceiling')?.7:0}}
let turn=null;
function zoomRoom(k){const q=H.ROOMS[k].ce[0],x=(q[0]+q[2])/2,y=(q[1]+q[3])/2,s=Math.max(q[2]-q[0],q[3]-q[1]);flyTo([x+20,y-s*.9,160+s*1.5],[x,y,30])}
$('tabs').onclick=e=>{if(e.target.dataset.t){tab=e.target.dataset.t;draw()}};$('mode').onclick=e=>{const m=e.target.dataset.m;if(!m)return;if(m==='walk'&&mode!=='walk'){goRoom('porch',true);tab='room';room='living';sel=null;draw()}else setMode(m);if(m==='out'){tab='elev';draw()}if(m==='plan'){tab='room';draw()}};
$('tod').onclick=e=>{const t=e.target.dataset.t;if(t){S.light=t;light(t);saveNow()}};
const side=$('side');const shut=v=>{side.classList.toggle('shut',v);document.body.classList.toggle('up',!v);$('grab').setAttribute('aria-expanded',!v)};$('grab').onclick=()=>shut(!side.classList.contains('shut'));function openSide(){if(innerWidth<=900)shut(false)}
function bar(){const b=$('bar');if(mode==='walk')b.innerHTML=`<button class="go" data-tour="1">${tour?'Stop tour':'Guided tour'}</button>`+Object.entries(H.SPOTS).map(([k,s])=>`<button class="chip" data-go="${k}">${s.n}</button>`).join('');else if(mode==='out')b.innerHTML=Object.keys(VIEWS).map(k=>`<button class="chip" data-view="${k}">${{East:'East road front',Corner:'Corner',North:'North road side',Rear:'Rear',Terrace:'From above'}[k]}</button>`).join('');else b.innerHTML=`<button class="chip" data-all="1">Whole plan</button>`+Object.entries(H.ROOMS).map(([k,r])=>`<button class="chip" data-zoom="${k}">${r.n}</button>`).join('')}
$('bar').onclick=e=>{const d=e.target.dataset;if(d.tour){if(tour)stopTour();else startTour()}else if(d.go){goRoom(d.go);if(H.ROOMS[d.go]){room=d.go;sel=null;if(tab==='room')draw()}}else if(d.view)flyTo(...VIEWS[d.view]);else if(d.zoom){zoomRoom(d.zoom);room=d.zoom;sel=null;tab='room';draw()}else if(d.all)flyTo([150,60,1060],[150,285,0])};
{const m=$('map'),Y=v=>660-v;m.innerHTML=`<svg viewBox="-20 0 450 662" role="img" aria-label="Small plan. Tap a room to go there."><path d="${H.PLOT.map((p,i)=>(i?'L':'M')+p[0]+' '+Y(p[1])).join('')}z" fill="#e4dfd6" stroke="#8b857b" stroke-width="5"/><path d="${H.LSHAPE.map((p,i)=>(i?'L':'M')+p[0]+' '+Y(p[1])).join('')}z" fill="#4a4644"/><rect x="58" y="${Y(186)}" width="266" height="180" fill="#cfc8bc" data-r="porch"/><path d="M58 ${Y(186)}h188v78H58z" fill="#4a4644"/>${Object.entries(H.ROOMS).map(([k,r])=>r.ce.map(q=>`<rect data-r="${k}" x="${q[0]}" y="${Y(q[3])}" width="${q[2]-q[0]}" height="${q[3]-q[1]}" fill="#fff"/>`).join('')).join('')}<g id="dot"><path d="M0 0L-26 -56A62 62 0 0 1 26 -56z" fill="#a3126f55"/><circle r="15" fill="#a3126f" stroke="#fff" stroke-width="4"/></g></svg>`;m.onclick=e=>{const r=e.target.dataset.r;if(r){goRoom(r);if(H.ROOMS[r]){room=r;sel=null;tab='room';draw()}}}}
function mapSel(){for(const r of document.querySelectorAll('#map [data-r]'))if(r.dataset.r!=='porch')r.setAttribute('fill',tab==='room'&&r.dataset.r===room?'#f0c9e2':'#fff')}
let ht;function hint(t){const h=$('hint');h.textContent=t;h.style.opacity=1;clearTimeout(ht);ht=setTimeout(()=>h.style.opacity=0,4200)}
// ---------- loop
const angle=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
function size(){ren.setSize(innerWidth,innerHeight,false);comp.setPixelRatio(ren.getPixelRatio());comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();view()}
function view(){const w=innerWidth,h=innerHeight;if(w>900)cam.setViewOffset(w,h,mode==='walk'?0:174,0,w,h);else if(!side.classList.contains('shut'))cam.setViewOffset(w,h,0,h*.2,w,h);else cam.clearViewOffset()}
addEventListener('resize',size);
const comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,samples:4})),rp=new RenderPass(scene,cam),ao=new N8AOPass(scene,cam,8,8),bloom=new UnrealBloomPass(new THREE.Vector2(8,8),.22,.55,1.02);ao.configuration.aoRadius=.9;ao.configuration.distanceFalloff=.6;ao.configuration.intensity=2.6;ao.configuration.gammaCorrection=false;ao.configuration.halfRes=true;ao.setQualityMode('Medium');if(ao.beautyRenderTarget)ao.beautyRenderTarget.samples=4;comp.addPass(rp);comp.addPass(ao);comp.addPass(bloom);comp.addPass(new OutputPass());
let rich=FINE;function paint(c,full){if(!full){ren.render(scene,c);return}const o=!!c.isOrthographicCamera;rp.camera=ao.camera=c;rp.enabled=o;ao.enabled=!o;comp.render()}
let last=performance.now(),place='',lastP='';
let hold=false;function step(now){requestAnimationFrame(step);if(hold){last=now;return}const dt=Math.min(.06,(now-last)/1000);last=now;tick(dt);view();paint(cam,rich);pace(dt)}
// slower devices drop the extra passes first, then some sharpness
let slow=0,frames=0;function pace(dt){if(++frames<40)return;slow=slow*.96+dt*.04;if(frames%50===0&&slow>.045){if(rich)rich=false;else if(ren.getPixelRatio()>1){ren.setPixelRatio(Math.max(.9,ren.getPixelRatio()*.8));size()}slow=.02}}
function tick(dt){
 if(mode==='walk'){let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-jv.y,s=(keys.d?1:0)-(keys.a?1:0)+jv.x*(touch?.35:1);const r=(keys.arrowleft||keys.q?1:0)-(keys.arrowright||keys.e?1:0)-(touch?jv.x*.75:0);if(r)me.yaw+=r*1.7*dt;if(f||s||r)turn=null;
  const stuck=(f||s)&&S.items&&H.stand(me.x,me.y,me.z)===null;if(stuck)H.setFurn(false);
  if(f||s){const v=92*dt,c=Math.cos(me.yaw),n=Math.sin(me.yaw);let dx=(c*f+n*s)*v,dy=(n*f-c*s)*v;const N=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));for(let i=0;i<N;i++){let z=H.stand(me.x+dx/N,me.y+dy/N,me.z);if(z!==null){me.x+=dx/N;me.y+=dy/N}else if((z=H.stand(me.x+dx/N,me.y,me.z))!==null)me.x+=dx/N;else if((z=H.stand(me.x,me.y+dy/N,me.z))!==null)me.y+=dy/N;if(z!==null)me.z=z}}
  if(stuck)H.setFurn(S.items);
  if(walk){walk.s=Math.min(walk.L,walk.s+walk.v*dt);const at=q=>{let i=1;while(i<walk.d.length-1&&walk.d[i]<q)i++;const a=walk.p[i-1],b=walk.p[i],t=(q-walk.d[i-1])/((walk.d[i]-walk.d[i-1])||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};const p=at(walk.s),q=at(Math.min(walk.L,walk.s+34));me.x=p[0];me.y=p[1];const z=H.stand(me.x,me.y,me.z);if(z!==null)me.z=z;const end=walk.L-walk.s<30;const a=end?Math.atan2(walk.look[1]-me.y,walk.look[0]-me.x):Math.atan2(q[1]-p[1],q[0]-p[0]);const d=angle(me.yaw,a);me.yaw+=d*Math.min(1,dt*(tour?2.4:4));me.pit+=((end?walk.pit:-.05)-me.pit)*Math.min(1,dt*2.5);if(walk.s>=walk.L&&Math.abs(d)<.03){me.z=walk.p.at(-1)[2];walk=null}}
  else if(turn){const d=angle(me.yaw,turn.yaw),e=turn.pit-me.pit;me.yaw+=d*Math.min(1,dt*5);me.pit+=e*Math.min(1,dt*5);if(Math.abs(d)+Math.abs(e)<.01)turn=null}
  if(tour&&!walk){tour.wait-=dt;if(tour.i>=0)me.yaw+=dt*.22;if(tour.wait<0){tour.i++;if(tour.i>=ORDER.length){tour=null;bar();hint('End of the tour. Walk anywhere you like.')}else{const s=H.SPOTS[ORDER[tour.i]],p=H.path([me.x,me.y,me.z],spot(s));if(p)follow(p,s.look,true,s.pit);tour.wait=3.2}}}
  me.h+=(me.z-me.h)*Math.min(1,dt*11);const e=w3(me.x,me.y,me.h+EYE);cam.position.copy(e);cam.lookAt(e.x+Math.cos(me.yaw)*Math.cos(me.pit),e.y+Math.sin(me.pit),e.z-Math.sin(me.yaw)*Math.cos(me.pit));
  const k=H.roomAt(me.x,me.y,me.z);if(k&&k!==place){place=k;if(H.ROOMS[k]&&!tour&&!walk&&!dn&&room!==k){room=k;sel=null;if(tab==='room')draw()}$('where').textContent=k==='stair'?'Staircase':k==='porch'?'Entrance and parking':k==='terrace'?'Terrace':H.ROOMS[k].n+', '+H.ROOMS[k].s}
 }else{if(place!=='-'){place='-';$('where').textContent=`37'-0" × 55'-0" corner plot, Bengaluru`}if(fly){fly.t=Math.min(1,fly.t+dt/1.3);const t=fly.t<.5?4*fly.t**3:1-(-2*fly.t+2)**3/2;cam.position.lerpVectors(fly.a,fly.b,t);orb.target.lerpVectors(fly.c,fly.d,t);if(fly.t===1)fly=null}orb.update()}
 const dot=$('dot');dot.style.display=mode==='walk'?'':'none';dot.setAttribute('transform',`translate(${me.x} ${660-me.y}) rotate(${90-me.yaw*180/Math.PI})`);
 // doors and gates open as you come near
 for(const o of H.doors){const u=o.userData,n=mode==='plan'||(mode==='walk'&&Math.hypot(u.c[0]-me.x,u.c[1]-me.y)<62&&Math.abs(u.c[2]-me.z)<60)?1:0;if(u.t!==n){const q=u.t+Math.sign(n-u.t)*dt*1.8;u.t=n?Math.min(1,q):Math.max(0,q);const t=u.t*u.t*(3-2*u.t);o.rotation.z=u.a+u.sw*t;shadow()}}
 for(const o of H.gates){const u=o.userData,n=mode==='walk'&&Math.hypot(u.cx-me.x,u.cy-me.y)<95&&me.z<60?1:0;if(u.t!==n){u.t=Math.max(0,Math.min(1,u.t+Math.sign(n-u.t)*dt*.9));o.position.set(u.x+u.dx*u.t,u.y+u.dy*u.t,0);shadow()}}
 if(!calm)for(const f of H.fans)f.rotation.z+=dt*(mode==='walk'?5:0);
 G.furniture.visible=S.items&&!(touch&&mode==='out');stepAside(cam.position.x/U,-cam.position.z/U,cam.position.y/U,mode!=='walk');
 const inn=mode==='walk'&&!!H.ROOMS[place];if(mode==='plan')LIT.boxOn.value=0;{const t=expo(inn||mode==='plan',mode==='walk'?place:'');ren.toneMappingExposure+=(t-ren.toneMappingExposure)*Math.min(1,dt*2.6)}
 if((inn&&!probes.has(place))||lastP!==place){lastP=place;reflect(place)}
 if(halo){halo.userData.t-=dt;halo.material.opacity=Math.max(0,Math.min(1,halo.userData.t));if(halo.userData.t<=0){halo.parent.remove(halo);halo=null}}}
// ---------- pictures and the builder's PDF
function capture(w,h,o){const pr=ren.getPixelRatio(),K={roof:G.roof.visible,ceilings:G.ceilings.visible,ex:G.ceilingExtra.visible,fan:G.fansG.visible,caps:G.caps.visible,e:ren.toneMappingExposure};
 light(o.light||'day');const p=!!o.cut;G.roof.visible=G.ceilings.visible=G.ceilingExtra.visible=G.fansG.visible=!p;G.caps.visible=p;if(halo)halo.visible=false;if(ringG)ringG.visible=false;const cx=G.site.getObjectByName('context'),ar=G.site.getObjectByName('around');ar.visible=!o.clear;cx.visible=dome.visible=!o.white&&!p;if(o.white||p){scene.background=new THREE.Color('#ffffff');scene.fog=null}
 for(const d of H.doors)d.rotation.z=d.userData.a+(p||o.puja&&d.userData.c[1]>180&&d.userData.c[1]<187&&d.userData.c[0]<232&&d.userData.c[0]>188?d.userData.sw:0);
 let c;if(o.ortho){const[u0,u1,v0,v1]=o.ortho;c=new THREE.OrthographicCamera(u0*U,u1*U,v1*U,v0*U,.1,200)}else c=new THREE.PerspectiveCamera(o.fov||40,w/h,.05,420);
 G.furniture.visible=S.items;stepAside(...o.at,!o.inside);c.position.copy(w3(...o.at));if(o.up)c.up.set(...o.up);c.lookAt(w3(...o.to));c.updateMatrixWorld();
 const rm=o.inside?H.roomAt(o.at[0],o.at[1],18):null;ren.setPixelRatio(1);ren.setSize(w,h,false);shadow();if(rm)reflect(rm);else LIT.boxOn.value=0;shadow();ren.toneMappingExposure=expo(o.inside||p,rm);comp.setPixelRatio(1);comp.setSize(w,h);paint(c,true);const d=ren.domElement.toDataURL('image/jpeg',.88);
 ren.setPixelRatio(pr);cx.visible=ar.visible=dome.visible=true;if(halo)halo.visible=true;if(ringG)ringG.visible=true;G.roof.visible=K.roof;G.ceilings.visible=K.ceilings;G.ceilingExtra.visible=K.ex;G.fansG.visible=K.fan;G.caps.visible=K.caps;ren.toneMappingExposure=K.e;for(const q of H.doors){const u=q.userData;q.rotation.z=u.a+u.sw*u.t*u.t*(3-2*u.t)}light(S.light);lastP='?';size();shadow();return d}
// hand a finished file to the browser's own download
function saveFile(name,blob){const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const lib=()=>window.jspdf?0:new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/jspdf.umd.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
async function buildPDF(say){await lib();const{makePDF}=await import('./pdf.js');return makePDF({S:JSON.parse(JSON.stringify(S)),H,STYLES,ROLES,F,FLOORF,of,cols:cols(),gcol,sidesOf,thumb,capture,code:code(),el,say})}
// put any elevation on the house for a picture, then the chosen one back
function wear(k){elevation(el,k,palette(k).cols);H.group.window.color.set(S.furn.window||(STYLES[k].modern?'#2b2e31':H.GROUPS.window[1]))}
async function buildBook(kind,say){await lib();const{allElevations,oneElevation}=await import('./lookbook.js');const o={STYLES,ROLES,F,palette,capture,wear,say};
 try{return kind==='one'?await oneElevation({...o,k:S.style}):await allElevations({...o,keys:Object.keys(STYLES).filter(k=>STYLES[k].modern||older)})}finally{wear(S.style);light(S.light)}}
let busy=false;
async function make(name,build){if(busy)return;busy=true;stopTour();const box=$('make');box.hidden=false;$('mt').textContent='Getting ready';$('mb').style.width='3%';
 const say=(t,p)=>{$('mt').textContent=t;if(p)$('mb').style.width=Math.max(3,p*100)+'%';return new Promise(r=>setTimeout(r,16))};
 try{hold=true;const doc=await build(say);await say('Saving',1);saveFile(name,doc.output('blob'));hint('PDF saved to your downloads')}
 catch(e){hint('The PDF could not be made. Please try again.');console.warn(e)}finally{busy=hold=false;box.hidden=true}}
const pdf=()=>make('Uma Residence builder file.pdf',buildPDF);
const book=k=>make(k==='one'?`Uma Residence ${STYLES[S.style].n}.pdf`:'Uma Residence all elevations.pdf',say=>buildBook(k,say));
// ---------- start
await prog(70,'Painting and furnishing');
const begin=d=>{const o=d&&d.v?d:store.get('now');S=tidy(o);if(o&&!o.e&&OLD[S.style]){S.style='portal';S.scheme=0;S.own=null}if(innerWidth<=900)shut(true);apply();cam.fov=innerWidth<innerHeight?55:45;const v=VIEWS.Corner;cam.position.copy(w3(1000,-700,420));orb.target.copy(w3(...v[1]));size();bar();flyTo(...v);ren.compile(scene,cam);window.ready=true;$('load').remove();hint(touch?'Drag to turn the house. Tap Walk inside to enter.':'Drag to turn the house. Click Walk inside to enter.');requestAnimationFrame(step)};
await prog(95);begin();
