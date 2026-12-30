// Real light for the rooms. It was worked out once in Blender Cycles (sky, sun, lamps and the light that bounces between walls)
// and saved: as a small picture for walls, floors and ceilings, and as a value on every point of the furniture.
import * as THREE from 'three';
export const LIT={day:{value:null},night:{value:null},mix:{value:new THREE.Vector2(1,0)},boxMin:{value:new THREE.Vector3(-1e3,-1e3,-1e3)},boxMax:{value:new THREE.Vector3(1e3,1e3,1e3)},boxAt:{value:new THREE.Vector3()},boxOn:{value:0}};
export const RANGE=5;   // the brightest value that is stored
export const litMats=new Set();
const C=THREE.ShaderChunk;
const begin=C.lights_fragment_begin.replaceAll('defined( RE_Direct )','0')+'\nirradiance=max(bakedLight(),vec3(0.));\n';
const maps=C.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','').replace(/radiance \+= getIBLRadiance\( geometryViewDir, geometryNormal, material\.roughness \);/,'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness )*specGate();');
const envp=C.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',`reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
 if(boxOn>.5){vec3 d=normalize(reflectVec),a=(boxMax-vWP)/d,b=(boxMin-vWP)/d,m=max(a,b);float t=min(min(m.x,m.y),m.z);if(t>0.)reflectVec=normalize(vWP+d*t-boxAt);}`);
export function lit(m,kind='point'){if(litMats.has(m))return m;litMats.add(m);const S=kind==='face';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{lDay:LIT.day,lNight:LIT.night,lMix:LIT.mix,boxMin:LIT.boxMin,boxMax:LIT.boxMax,boxAt:LIT.boxAt,boxOn:LIT.boxOn});
  s.vertexShader=(S?'attribute vec2 luv;varying vec2 vLuv;':'attribute vec3 ld;attribute vec3 ln;varying vec3 vLD;varying vec3 vLN;')+'varying vec3 vWP;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;'+(S?'vLuv=luv;':'vLD=ld;vLN=ln;'));
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec2 lMix;uniform vec3 boxMin;uniform vec3 boxMax;uniform vec3 boxAt;uniform float boxOn;varying vec3 vWP;
${S?'uniform sampler2D lDay;uniform sampler2D lNight;varying vec2 vLuv;':'varying vec3 vLD;varying vec3 vLN;'}
vec3 bakedLight(){${S?'vec3 a=texture2D(lDay,vLuv).rgb,b=texture2D(lNight,vLuv).rgb;':'vec3 a=vLD,b=vLN;'}return (a*a*lMix.x+b*b*lMix.y)*${(RANGE*Math.PI).toFixed(4)};}
float specGate(){vec3 l=bakedLight()/3.1416;return clamp(dot(l,vec3(.33))*2.2+.12,0.,1.);}`)
   .replace('#include <envmap_physical_pars_fragment>',envp).replace('#include <lights_fragment_begin>',begin).replace('#include <lights_fragment_maps>',maps)};
 m.customProgramCacheKey=()=>'lit-'+kind;return m}
// every face of a room gets its own patch in one shared picture
export const ATLAS=1024;
export function pack(faces){const P=[];for(const m of faces){const g=m.geometry,p=g.attributes.position,n=[g.attributes.normal.getX(0),g.attributes.normal.getY(0),g.attributes.normal.getZ(0)];const ax=Math.abs(n[0])>.5?[1,2]:Math.abs(n[1])>.5?[0,2]:[0,1];
  let a=[1e9,1e9],b=[-1e9,-1e9];const at=(i,k)=>[p.getX(i),p.getY(i),p.getZ(i)][k];for(let i=0;i<p.count;i++)for(const k of[0,1]){a[k]=Math.min(a[k],at(i,ax[k]));b[k]=Math.max(b[k],at(i,ax[k]))}P.push({m,ax,a,w:b[0]-a[0],h:b[1]-a[1],at})}
 const tryAt=k=>{let x=2,y=2,row=0;const S=[...P].sort((p,q)=>q.h-p.h);for(const r of S){const w=Math.max(5,Math.ceil(r.w*k)),h=Math.max(5,Math.ceil(r.h*k));if(x+w+4>ATLAS){x=2;y+=row+4;row=0}if(y+h+3>ATLAS)return false;Object.assign(r,{x,y,W:w,H:h});x+=w+4;row=Math.max(row,h)}return true};
 let k=3;while(!tryAt(k))k*=.985;
 for(const r of P){const p=r.m.geometry.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[2*i]=(r.x+.5+(r.at(i,r.ax[0])-r.a[0])/r.w*(r.W-1))/ATLAS;u[2*i+1]=(r.y+.5+(r.at(i,r.ax[1])-r.a[1])/r.h*(r.H-1))/ATLAS}r.m.geometry.setAttribute('luv',new THREE.BufferAttribute(u,2))}
 return P.map(r=>Object.assign([r.x,r.y,r.W,r.H],{ax:r.ax,a:r.a,w:r.w,h:r.h,c:r.at(0,3-r.ax[0]-r.ax[1])}))}
// split long triangles, so that light can change across them, then share equal points
export function finer(g,max){const N=Object.keys(g.attributes),sz=N.map(n=>g.attributes[n].itemSize);let T=[];const idx=g.index,ct=(idx||g.attributes.position).count;const V=i=>N.map((n,k)=>Array.from(g.attributes[n].array.subarray(i*sz[k],(i+1)*sz[k])));for(let i=0;i<ct;i+=3)T.push([0,1,2].map(j=>V(idx?idx.getX(i+j):i+j)));const pi=N.indexOf('position');
 const D=(a,b)=>Math.hypot(a[pi][0]-b[pi][0],a[pi][1]-b[pi][1],a[pi][2]-b[pi][2]),mid=(a,b)=>a.map((v,k)=>v.map((q,j)=>(q+b[k][j])/2));const O=[];while(T.length){const t=T.pop(),l=[D(t[0],t[1]),D(t[1],t[2]),D(t[2],t[0])],m=Math.max(...l);if(m<=max){O.push(t);continue}const e=l.indexOf(m),a=t[e],b=t[(e+1)%3],c=t[(e+2)%3],q=mid(a,b);T.push([a,q,c],[q,b,c])}
 const map=new Map(),out=N.map(()=>[]),ix=[];for(const t of O)for(const v of t){const key=v.map(q=>q.map(z=>Math.round(z*200)).join()).join('|');let i=map.get(key);if(i===undefined){i=map.size;map.set(key,i);v.forEach((q,k)=>out[k].push(...q))}ix.push(i)}
 const r=new THREE.BufferGeometry();N.forEach((n,k)=>r.setAttribute(n,new THREE.Float32BufferAttribute(out[k],sz[k])));r.setIndex(ix);return r}
export function points(list,buf){const n=list.reduce((a,m)=>a+m.geometry.attributes.position.count,0);if(buf&&buf.byteLength!==n*6)console.warn('light data does not match',buf.byteLength,n*6);let o=0;for(const m of list){const c=m.geometry.attributes.position.count;for(const[k,off]of[['ld',0],['ln',n*3]])m.geometry.setAttribute(k,new THREE.BufferAttribute(buf?new Uint8Array(buf,off+o,c*3):new Uint8Array(c*3).fill(110),3,true));o+=c*3}return n}
