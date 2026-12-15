import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const PI=Math.PI, {sin,cos}=Math, clamp=T.MathUtils.clamp
let seed=73
export const rand=()=>((seed=seed*16807%2147483647)/2147483647)
export function group(p,x=0,y=0,z=0){
  let g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
const mats=new Map(),geos=new Map()
function geo(key,f){if(!geos.has(key))geos.set(key,f());return geos.get(key)}
export function mat(c){
  if(c.isMaterial)return c
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
  return mats.get(c)
}
export function mesh(p,g,c,x=0,y=0,z=0){
  let m=new T.Mesh(g,mat(c))
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m
}
export function egg(p,c,x,y,z,w,h=w,d=w,n=16){
  const m=mesh(p,geo('s'+n,()=>new T.SphereGeometry(1,n,Math.round(n*.72))),c,x,y,z)
  m.scale.set(w,h,d);return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
  let g=r?geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,2,r)):geo('cube',()=>new T.BoxGeometry())
  let m=mesh(p,g,c,x,y,z)
  if(!r)m.scale.set(w,h,d)
  return m
}
export function cyl(p,c,x,y,z,t,b,h,n=12){
  let m=mesh(p,geo('cy'+[t,b,n],()=>new T.CylinderGeometry(t,b,1,n)),c,x,y,z);m.scale.y=h;return m
}
export function rod(p,c,a,b,r,r2=r,n=10){
  const A=new T.Vector3(...a),B=new T.Vector3(...b), v=B.clone().sub(A)
  let m=cyl(p,c,...A.lerp(B,.5).toArray(),r2,r,v.length(),n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  return m
}
export function line(p,c,points,r,n=10){
  let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt))),n,r,7,false)
  return mesh(p,g,c)
}
export function paint(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d',{willReadFrequently:true}),w,h)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function art(p,x,y,z,w,h,map,flat=false){
  const m=mesh(p,geo('plane',()=>new T.PlaneGeometry()),new (flat?T.MeshBasicMaterial:T.MeshLambertMaterial)({map,transparent:true,depthWrite:false}),x,y,z)
  m.scale.set(w,h,1);m.castShadow=false;return m
}
const shade=paint(96,96,c=>{
 let g=c.createRadialGradient(48,48,1,48,48,48)
 g.addColorStop(0,'#541f0a');g.addColorStop(.55,'rgba(70,24,16,.47)');g.addColorStop(1,'rgba(72,20,7,0)');c.fillStyle=g;c.fillRect(0,0,96,96)
})
export function blob(p,x,z,w,d,a=.28,y=.024){
 let m=art(p,x,y,z,w,d,shade,true)
 m.rotation.x=-PI/2;m.material.opacity=a;m.renderOrder=1;return m
}
// Pack static shapes into a few indexed draws and keep the interactive parts separate.
export function batch(root,shadows=true,cell=0){
 root.updateWorldMatrix(true,true)
 // Spatial buckets allow the camera to skip props behind the player.
 if(cell){
   const parts=new Map(),tmp=new T.Vector3(),meshes=[]
   root.traverse(m=>{if(m.isMesh&&m.material.isMeshLambertMaterial&&!m.material.map&&!m.material.transparent)meshes.push(m)})
   for(let m of meshes){
     tmp.setFromMatrixPosition(m.matrixWorld)
     const key=Math.floor(tmp.x/cell)+','+Math.floor(tmp.z/cell)
     if(!parts.has(key))parts.set(key,group(root))
     parts.get(key).attach(m)
   }
   for(let g of parts.values())batch(g,shadows)
   return
 }
 const inv=root.matrixWorld.clone().invert(),items=[]
 let nv=0,ni=0
 root.traverse(m=>{
  if(!m.isMesh||!m.material.isMeshLambertMaterial||m.material.map||m.material.transparent)return
  let g=m.geometry
  nv+=g.attributes.position.count;ni+=g.index?.count||g.attributes.position.count;items.push(m)
 })
 if(!nv)return
 let pos=new T.BufferAttribute(new Float32Array(nv*3),3),norm=new T.BufferAttribute(new Float32Array(nv*3),3),col=new T.BufferAttribute(new Float32Array(nv*3),3)
 let idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
 let i=0,k=0,v=new T.Vector3()
 for(const m of items){
   const mx=inv.clone().multiply(m.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mx),{position,normal}=m.geometry.attributes,ix=m.geometry.index,c=m.material.color
   for(let j=0;j<(ix?.count||position.count);j++)idx[k++]=i+(ix?ix.getX(j):j)
   for(let j=0;j<position.count;j++,i++){
     v.fromBufferAttribute(position,j).applyMatrix4(mx);pos.setXYZ(i,v.x,v.y,v.z)
     v.fromBufferAttribute(normal,j).applyNormalMatrix(nm);norm.setXYZ(i,v.x,v.y,v.z)
     col.setXYZ(i,c.r,c.g,c.b)
   }
   m.removeFromParent()
 }
 const g=new T.BufferGeometry()
 g.setIndex(new T.BufferAttribute(idx,1));g.setAttribute('position',pos);g.setAttribute('normal',norm);g.setAttribute('color',col)
 const m=mesh(root,g,new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=shadows
}
