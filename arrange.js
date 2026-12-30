// Moving the furniture: the saved light is lifted from the old place and laid down again at the new one.
import * as H from './house.js';
import {LIT} from './light.js';
import * as THREE from 'three';
const N=1024,smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const read=t=>{const e=document.createElement('canvas');e.width=e.height=N;const c=e.getContext('2d',{willReadFrequently:true});c.drawImage(t.image,0,0);return c.getImageData(0,0,N,N)};
export function relight(lightTex,rects,ren){const src={},out={};
 const get=k=>src[k]??=[read(lightTex[k]),read(lightTex[k+'-empty'])];
 const world=(r,i,j)=>{const p=[0,0,0];p[r.ax[0]]=r.a[0]+i/(r[2]-1)*r.w;p[r.ax[1]]=r.a[1]+j/(r[3]-1)*r.h;p[3-r.ax[0]-r.ax[1]]=r.c;return p};
 const floors=rects.filter(r=>r.ax[0]===0&&r.ax[1]===1&&r.c<30);
 // every point of the picture close to a box
 const near=(list,b,m,f)=>{for(const r of list){const lo=[0,0,0],hi=[0,0,0],k=3-r.ax[0]-r.ax[1];lo[k]=hi[k]=r.c;for(const e of[0,1]){lo[r.ax[e]]=r.a[e];hi[r.ax[e]]=r.a[e]+(e?r.h:r.w)}if([0,1,2].some(q=>hi[q]<b[q]-m||lo[q]>b[q+3]+m))continue;
  const s=(e,v,up)=>{const n=r[2+e]-1,t=(v-r.a[e])/(e?r.h:r.w)*n;return Math.max(0,Math.min(n,up?Math.ceil(t):Math.floor(t)))};const u=r.ax[0],v=r.ax[1];for(let j=s(1,b[v]-m);j<=s(1,b[v+3]+m,1);j++)for(let i=s(0,b[u]-m);i<=s(0,b[u+3]+m,1);i++)f(r,i,j,world(r,i,j),((r[1]+j)*N+r[0]+i)*4)}};
 const sample=(d,x,y)=>{let best=null,bd=1e9;for(const r of floors){const X=Math.max(r.a[0],Math.min(r.a[0]+r.w,x)),Y=Math.max(r.a[1],Math.min(r.a[1]+r.h,y)),q=Math.hypot(X-x,Y-y);if(q<bd){bd=q;best=[r,X,Y]}}const[r,X,Y]=best,i=Math.round((X-r.a[0])/r.w*(r[2]-1)),j=Math.round((Y-r.a[1])/r.h*(r[3]-1));return((r[1]+j)*N+r[0]+i)*4};
 const mean=(D,x,y)=>{let s=0;for(const[a,b]of[[0,0],[9,0],[-9,0],[0,9],[0,-9]]){const o=sample(D,x+a,y+b);s+=D.data[o]+D.data[o+1]+D.data[o+2]}return s/15};
 function build(k,S){const[F,E]=get(k),O=new ImageData(new Uint8ClampedArray(F.data),N,N),d=O.data,L=[];
  for(const n in S.move){const it=H.items.get(n),b=[it.x+it.foot[0],it.y+it.foot[1],it.z0,it.x+it.foot[2],it.y+it.foot[3],it.z1];let f=0,e=0;near(floors,b,34,(r,i,j,p,o)=>{const q=Math.hypot(Math.max(b[0]-p[0],0,p[0]-b[3]),Math.max(b[1]-p[1],0,p[1]-b[4]));if(q>20){f+=F.data[o+1];e+=E.data[o+1]}});L.push({n,it,b,c:e?Math.max(.75,Math.min(1.25,f/e)):1})}
  const M=20;for(const{b,c}of L)near(rects,b,M,(r,i,j,p,o)=>{const q=Math.hypot(...[0,1,2].map(a=>Math.max(b[a]-p[a],0,p[a]-b[a+3]))),w=smooth((M-q)/(M-4));for(let a=0;a<3;a++)d[o+a]=d[o+a]*(1-w)+E.data[o+a]*c*w});
  for(const{n,it}of L){if(n==='Rug')continue;const k=/chair|table/i.test(n)?.55:1,[x,y,deg]=S.move[n],t=deg*Math.PI/180,C=Math.cos(t),Z=Math.sin(t),R=Math.hypot(it.foot[2],it.foot[3]);near(floors,[x-R,y-R,0,x+R,y+R,30],M,(r,i,j,p,o)=>{const X=p[0]-x,Y=p[1]-y,u=X*C+Y*Z,v=-X*Z+Y*C,q=Math.hypot(Math.max(it.foot[0]-u,0,u-it.foot[2]),Math.max(it.foot[1]-v,0,v-it.foot[3]));if(q>=M)return;const n1=Math.min(u-it.foot[0],it.foot[2]-u,v-it.foot[1],it.foot[3]-v),h=1-k*(q>0?.40*(1-q/M)**2.4:.40+.2*smooth(n1/9));for(let a=0;a<3;a++)d[o+a]*=h})}
  if(!out[k]){const e=document.createElement('canvas');e.width=e.height=N;const T=new THREE.CanvasTexture(e);T.flipY=false;T.generateMipmaps=false;T.minFilter=THREE.LinearFilter;out[k]={e,T}}
  out[k].e.getContext('2d').putImageData(O,0,0);out[k].T.needsUpdate=true;return out[k].T}
 // the piece itself takes on the light of its new place
 const base=new Map();function own(n,S){const it=H.items.get(n),p=S.move[n];for(const[at,k]of[['ld','day'],['ln','night']]){const E=get(k)[1],a=mean(E,it.x,it.y),q=p?Math.max(.65,Math.min(1.5,mean(E,p[0],p[1])/a)):1;for(const m of it.meshes){const g=m.geometry.attributes[at];if(!g)continue;if(!base.has(g))base.set(g,g.array.slice());const s=base.get(g);for(let i=0;i<s.length;i++)g.array[i]=Math.min(255,s[i]*q);g.needsUpdate=true}}}
 let lit=new Set();
 return(S,full=true)=>{const any=Object.keys(S.move).length>0;for(const k of['day','night']){const u=LIT[k];if(!S.items)u.value=lightTex[k+'-empty']||lightTex[k];else u.value=any?build(k,S):lightTex[k]}if(full){for(const n of new Set([...lit,...Object.keys(S.move)]))own(n,S);lit=new Set(Object.keys(S.move))}}}
