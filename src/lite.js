// Fixed orthographic view. Same character positions, quests, physics and collisions as in 3D.
import {group} from './art.js'
import {obstacles,seats,swingZ} from './yard.js'
import solids from '../lite/obstacles.json'

export function liteYard(game){
 obstacles.push(...solids)
 return seats.map(x=>{
  const pivot=group(game,x,3.21,swingZ)
  return {pivot,seat:group(pivot,0,-2.58,0),shadow:group(game)}
 })
}

export function liteRenderer(canvas,state){
 const c=canvas.getContext('2d',{alpha:false})
 const sources=JSON.parse(document.getElementById('lightArt').textContent)
 const images={}
 let w,h,ratio,previous,ready=false
 const loaded=Promise.all(Object.entries(sources).map(([key,url])=>new Promise((resolve,reject)=>{
  const im=images[key]=new Image()
  im.onload=resolve;im.onerror=reject;im.src=url
 }))).then(()=>{ready=true})
 function layout({p,mode,riding}){
  // Reserve space above the children for their names on short screens.
  const wide=w>h, k=Math.min(h/(wide?14:11.2),w/9.6)
  const centerZ=riding>=0?swingZ:p.z
  const centerX=mode==='story'&&p.x<0?Math.max(-1,p.x*.4):0
  return {x:w/2-(p.x-centerX)*k,y:h*(wide?.64:.56)-centerZ*.8*k,k}
 }
 function render(){
  if(!ready)return
  const data=state(),{mode,p,t,room,kids,visit,tale,player,ball,riding,stage,goal,speed,angle}=data
  if(mode==='home'&&previous==='home')return
  previous=mode
  c.setTransform(ratio,0,0,ratio,0,0)
  if(mode==='home'){
   const img=images.home,scale=Math.max(w/img.width,h/img.height)
   const left=Math.max(w-img.width*scale,Math.min(0,(w<h?w*.5:w*.73)-img.width*scale*.73))
   c.drawImage(img,left,(h-img.height*scale)*.57,img.width*scale,img.height*scale)
   return
  }
  const inside=mode==='room',movie=mode==='movie',coach=mode==='coach'
  let {x,y,k}=layout(data)
  const close=inside?!room.actors[0].root.visible:mode==='story'?!kids[0].root.visible:!player.root.visible&&!movie||coach
  if(close||movie){
   let target=coach?p:movie?{x:-2.3,z:2}:goal||p
   if(!movie&&!inside&&!coach&&data.focus)target=data.focus
   k=movie?Math.min(h/5.5,w/9.8):Math.min(h/5.4,w/4.2)
   const side=!movie&&data.sideTalk
   const center=side?w/2-Math.min(w*.29,295):w/2
   if(side)k=Math.min(h/3.3,center/1.62)
   if(mode==='malin'&&tale.kim.root.position.z>2){
    target={x:-3.74,z:2.19}
    k=Math.min(k,(side?center:w/2)/1.82)
   }
   x=center-target.x*k;y=h*(movie?.43:side?.78:.405)-target.z*.8*k
  }
  c.fillStyle=inside?'#ffeed9':'#79c996';c.fillRect(0,0,w,h)
  const im=inside?images.room:images.yard
  const size=inside?80:48
  c.drawImage(im,x-im.width*k/size/2,y+((inside?2:5)*.8-im.height/size/2)*k,im.width*k/size,im.height*k/size)
  if(inside){
   const pic=room.sheet.material.map.image
   if(room.display.visible)c.drawImage(pic,x-1.94*k,y-7.02*k,3.87*k,2.46*k)
   c.drawImage(pic,x-.88*k,y-2.06*k,1.76*k,.9*k)
  }
  function shadow(xx,yy,r){
   c.fillStyle='rgba(65,35,35,.23)';c.beginPath();c.ellipse(xx,yy,r,r*.49,0,0,Math.PI*2);c.fill()
  }
  if(!inside){
   const b=ball.position,u=x+b.x*k,v=y+b.z*.8*k
   shadow(u,v,.34*k)
   c.font=(k*.58)+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
   c.fillText('⚽',u,v-k*b.y)
  }
  const draw=[]
  function actor(model,id,scale=1){
   if(!model.root.visible)return
   const pos=model.root.position,xx=x+pos.x*k,yy=y+pos.z*.8*k
   if(xx< -2*k||xx>w+2*k||yy< -k||yy>h+3*k)return
   let i=id,j=6+Math.max(0,['stand','sad','wave','sit','upset'].indexOf(model.root.userData.mood))
   if(id<0){
    i=(Math.round((model.root.rotation.y||0)*4/Math.PI)%8+8)%8
    j=riding>=0?4:pos.y>.05?3:player.cape.visible?5:speed>.08?1+(Math.floor(t*9)%2):0
   }
   const size=k*2.52*scale
   draw.push({z:pos.z,paint(){
    shadow(xx,yy,k*(id<0?.58:.4))
    const bob=id<0&&speed>.08?Math.abs(Math.sin(t*12))*.07:0
    c.drawImage(images.actors,i*192,j*192,192,192,xx-size/2,yy-.876*size-(pos.y+bob)*k,size,size)
   }})
  }
  if(inside){
   actor(room.actors[0],-1);actor(room.actors[1],2);actor(room.actors[2],5)
  }else{
   kids.forEach((a,i)=>actor(a,i))
   actor(tale.kim,7,1.28);actor(visit.malin,6);actor(tale.pip,-1,.7);actor(player,-1)
  }
  draw.sort((a,b)=>a.z-b.z).forEach(item=>item.paint())
 }
 return {loaded,render,shadowMap:{},setPixelRatio(n){ratio=n},setSize(a,b){
  w=a;h=b;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);previous=''
  if(ready&&state().mode==='home')render()
 },mark(o,height=1.97){
  const {x,y,k}=layout(state())
  return [x+o.x*k,y+(.8*o.z-height)*k]
 }}
}
