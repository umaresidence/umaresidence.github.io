// Geometry helpers. Plan coordinates in inches: x north, y west (east road is y = 0), z up.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// texture coordinates in feet, from the side each triangle faces
export function boxUV(g){if(g.userData.uv)return g;if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
 const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i)),x=p.getX(i)/12,y=p.getY(i)/12,z=p.getZ(i)/12;
  if(c>=a&&c>=b){u[2*i]=x;u[2*i+1]=y}else if(a>=b){u[2*i]=y;u[2*i+1]=z}else{u[2*i]=x;u[2*i+1]=z}}
 g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.clearGroups();return g}
export const box=(x0,y0,z0,x1,y1,z1)=>new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
export const soft=(x0,y0,z0,x1,y1,z1,r=2)=>{const w=x1-x0,d=y1-y0,h=z1-z0;return new RoundedBoxGeometry(w,d,h,2,Math.min(r,w/2.1,d/2.1,h/2.1)).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)};
export const cyl=(x,y,z0,z1,d,d2=d,s=20)=>new THREE.CylinderGeometry(d2/2,d/2,z1-z0,s).rotateX(Math.PI/2).translate(x,y,(z0+z1)/2);
export const ball=(x,y,z,r,q=1)=>new THREE.IcosahedronGeometry(r,q).translate(x,y,z);
// a polygon in the y-z or x-z plane, pushed along the other axis
export function prism(ax,c0,c1,pts){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:c1-c0,bevelEnabled:false});
 const m=new THREE.Matrix4();ax==='x'?m.set(0,0,1,c0, 1,0,0,0, 0,1,0,0, 0,0,0,1):m.set(1,0,0,0, 0,0,-1,c1, 0,1,0,0, 0,0,0,1);return g.applyMatrix4(m)}
export class Batch{constructor(){this.m=new Map()}
 add(mat,...gs){if(!this.m.has(mat))this.m.set(mat,[]);for(const g of gs)this.m.get(mat).push(boxUV(g));return this}
 flush(parent,data={}){for(const[mat,gs]of this.m){const o=new THREE.Mesh(mergeGeometries(gs),mat);o.castShadow=!mat.transparent;o.receiveShadow=true;Object.assign(o.userData,data,mat.userData);parent.add(o)}return parent}}
// flat face with holes. ax 'x': plane x=c, u is y. ax 'y': plane y=c, u is x. dir is the way it faces.
export function face(ax,c,dir,rects,holes=[]){
 const gs=[];let U0=1e9,U1=-1e9,V0=1e9,V1=-1e9;for(const r of rects){U0=Math.min(U0,r[0]);V0=Math.min(V0,r[1]);U1=Math.max(U1,r[2]);V1=Math.max(V1,r[3])}
 for(const[a,b,e,d]of rects){const s=new THREE.Shape([[a,b],[e,b],[e,d],[a,d]].map(q=>new THREE.Vector2(...q)));
  // holes that reach an edge are taken from the outline instead
  const hs=holes.map(h=>[Math.max(a,h[0]),Math.max(b,h[1]),Math.min(e,h[2]),Math.min(d,h[3])]).filter(h=>h[2]-h[0]>.01&&h[3]-h[1]>.01).sort((p,q)=>p[0]-q[0]);
  const cells=[];const xs=[...new Set([a,e,...hs.flatMap(h=>[h[0],h[2]])])].sort((p,q)=>p-q);
  for(let i=0;i+1<xs.length;i++){const m=(xs[i]+xs[i+1])/2;let z=b;for(const h of hs.filter(h=>h[0]<m&&h[2]>m).sort((p,q)=>p[1]-q[1])){if(h[1]>z)cells.push([xs[i],z,xs[i+1],h[1]]);z=h[3]}if(z<d)cells.push([xs[i],z,xs[i+1],d])}
  gs.push(...cells)}
 const P=[],N=[],T=[],T1=[];const nn=ax==='x'?[dir,0,0]:ax==='y'?[0,dir,0]:[0,0,dir];
 const at=(u,v)=>ax==='x'?[c,u,v]:ax==='y'?[u,c,v]:[u,v,c];const flip=(ax==='y')!==(dir<0);
 for(const[a,b,e,d]of gs){let q=[[a,b],[e,b],[e,d],[a,b],[e,d],[a,d]];if(flip)q=[q[0],q[2],q[1],q[3],q[5],q[4]];for(const[u,v]of q){P.push(...at(u,v));N.push(...nn);T.push(u/12,v/12);T1.push((u-U0)/(U1-U0),(v-V0)/(V1-V0))}}
 const g=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['uv',T,2],['uv1',T1,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));return g}
