import {clamp,sin,cos,PI,group,egg,blob,box,paint,art,mesh} from './art.js'
import {child,mascot} from './people.js'
import * as T from 'three'

// Both views use one clock, with the same poses and positions at each instant.
export function makeStory({$,game,camera,player,maja,leo,kids,groundShadow,contact,occluders,ball,ballShadow,cast,swings,guard}){
 const kim=child(cast,4)
 kim.root.scale.set(1.19,1.36,1.19)
 kim.root.position.set(.13,0,-7.95);kim.root.rotation.y=-.22
 kim.shadow=blob(game,.13,-7.95,1.51,.94,.33)
 const vest=group(kim.root,0,.91,0)
 box(vest,0xffe238,0,0,0,.578,.578,.408,.135)
 for(let s of [-1,1])box(vest,0xffffef,s*.171,.09,.198,.066,.358,.018)
 box(vest,0xfffef9,0,-.116,.201,.56,.056,.019)
 art(vest,0,.04,.219,.456,.154,paint(450,154,c=>{c.fillStyle='#153352';c.fillRect(0,0,450,154);c.font='bold 76px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('RASTVÄRD',225,103,432)}))
 const pip=mascot(cast),shade=blob(game,0,0,1.89,1.21,.34)
 pip.root.scale.setScalar(.68)
 const butterflies=[]
 for(let i=0;i<5;i++){
  const insect=group(game),wings=[]
  for(let s of [-1,1]){
    let wing=group(insect)
    egg(wing,i%2?0x00bffe:0xff7844,.067*s,.023,0,.073,.018,.093,8)
    egg(wing,i%2?0x207ac4:0xf94368,.056*s,.001,.076,.056,.017,.056,8)
    wings.push(wing)
  }
  egg(insect,0x522c4a,0,0,0,.019,.02,.128,8)
  butterflies.push({insect,wings})
 }
 function life(t){
  butterflies.forEach(({insect,wings},i)=>{
   insect.position.set((i%2?1:-1)*(2.91+sin(t*.72+i)*1.24),.83+i*.34+cos(t*1.52+i)*.197,6.42-i*2.53+sin(t*.43+i)*.59)
   insect.rotation.y=sin(t*.49+i)*1.6
   wings.forEach((g,j)=>g.rotation.z=(j?1:-1)*(.51+sin(t*16+i)*.716))
  })
 }
 function show(mode){
   const quest=mode==='story'
   kim.root.visible=kim.shadow.visible=pip.root.visible=shade.visible=quest
   for(let kid of kids){kid.root.visible=kid.shadow.visible=true;kid.root.rotation.x=0}
   for(let o of occluders)o.obj.visible=true
   groundShadow.visible=contact.visible=player.root.visible=mode==='home'||mode==='yard'
   player.root.scale.setScalar(1)
   for(let s of swings)s.pivot.rotation.x=0
 }
 function place(k,x,z,ang,mood,t){
   k.root.position.set(x,0,z);k.root.rotation.y=ang;k.pose(t,mood)
   k.shadow.position.set(x,.023,z)
 }
 function extras(t){
  for(let i=2;i<kids.length;i++){
    let k=kids[i],p=k.root.position
    k.pose(t+i,i===2||i===5?'run':'stand')
    if(i===2||i===5){
      p.x=(i===2?-2:3)+1.4*cos(.67*t+i);p.z=-6.3+1.4*sin(.67*t+i)
      k.root.rotation.y=-.67*t-i
    }
    k.shadow.position.set(p.x,.025,p.z)
  }
 }
 function title(t,w,h){
  life(t);extras(t)
  const narrow=w<=560&&h>w,aspect=w/h
  const zz=narrow?(h<680?5.53:5.23):3.74,cy=narrow?1.64:1.55
  const slide=narrow?0:Math.min(2.45,aspect*zz*.213)
  player.root.position.set(0,0,7);player.root.rotation.set(0,-Math.atan2(slide,zz)+.08,0)
  player.root.scale.setScalar(narrow?1:1.16)
  player.cape.visible=false
  player.pose(t,0,0,false,false,t%6<3.42)
  groundShadow.position.set(0,.028,7);contact.position.set(0,.029,7)
  contact.material.opacity=.29;groundShadow.material.opacity=.46
  place(maja,-1.34,-1.21,.4,'stand',t)
  place(leo,3.54,1.52,-.65,'wave',t)
  ball.position.set(1.63,.32,5.08);ballShadow.position.set(1.63,.031,5.08)
  camera.position.set(-slide,cy,7+zz)
  camera.rotation.set(narrow?(h<680?-.225:-.189):-.096,0,0,'YXZ')
  for(let i=0;i<2;i++)swings[i].pivot.rotation.x=sin(t*1.83+i)*.123
 }
 let side=0,clock=0,paused=false,both=false
 const captions=[
 ['Jag vinkade till Maja.','Hon sa inget. Jag trodde att hon ville vara själv.'],
 ['Jag tog ett djupt andetag.','Jag frågade tyst om jag fick följa med. Då sprang Leo.']
 ]
 function sync(){
  $('whose').textContent=side?'Maja':'Leo'
  const line=captions[side][clock<2.22?0:1]
  if($('subtitle').textContent!==line)$('subtitle').textContent=line
  $('scrub').value=clock
  $('freeze').textContent=clock>=5||paused?'▶':'II'
  $('freeze').setAttribute('aria-label',paused||clock>=5?'Spela scenen':'Pausa scenen')
  $('swap').textContent=side?'Se Leos sida':'↶  Se Majas sida'
  $('beMaja').hidden=!both
 }
 const reader=guard.reader
 function narrate(){
  reader.scene(captions[side],{
   restart:true,
   tick:(idx,progress)=>{
    clock=idx===0?2.22*progress:2.22+2.78*progress
    paused=reader.paused;sync()
   },
   end:()=>{clock=5;paused=true;sync()},
   stop:()=>{paused=true;sync()}
  })
 }
 function restart(withVoice){
  guard.silence();clock=0;paused=false;sync()
  if(withVoice)narrate()
 }
 function start(){
  side=0;both=false;restart(reader.automatic)
 }
 $('repeat').onclick=()=>restart(reader.readingScene||reader.automatic)
 $('swap').onclick=()=>{
  const spoken=reader.readingScene||reader.automatic
  side=1-side;both=true;restart(spoken)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('movieCard').animate([{opacity:.7},{opacity:1}],{duration:180})
 }
 function toggleMovie(){
  if(reader.readingScene)paused=reader.togglePause()
  else if(clock>=5)restart(reader.automatic)
  else paused=!paused
  sync()
 }
 $('freeze').onclick=toggleMovie
 $('scrub').oninput=e=>{
  clock=+e.target.value;paused=true
  if(clock<2.22)reader.seekScene(0,clock/2.22)
  else reader.seekScene(1,(clock-2.22)/2.78)
  sync()
 }
 $('listenMovie').onclick=()=>reader.readingScene?toggleMovie():narrate()
 function movie(dt,w,h){
  if(!paused&&!reader.readingScene)clock=Math.min(5,clock+dt)
  sync()
  const t=clock,run=clamp((t-1.95)/2.6,0,1),turn=clamp((t-1.74)/.53,0,1)
  const x=-1.38+run*4.29,z=2.28+.58*run
  place(maja,-4.45,1.52,.96-.42*run,t>3.32?'sad':'stand',t)
  place(leo,x,z,-1.12+turn*2.31,t<1.78?'wave':run<1?'run':'stand',t)
  ball.position.set(3.83,.318,3.8);ballShadow.position.set(3.83,.027,3.8)
  extras(t);life(t)
  const wide=h<=520&&w>h,portrait=w/h<.91
  const v=side?maja.root.position:leo.root.position
  const a=side?.99:-1.02+clamp((t-1.42)/2.86,0,1)*1.79
  const d=portrait?3.05:wide?2.99:3.13
  camera.position.set(v.x+sin(a)*d,1.82,v.z+cos(a)*d)
  camera.lookAt(v.x,portrait?.82:wide?1.04:.75,v.z)
  if(wide)camera.rotateY(-.211)
 }
 function follow(t,dt,pos,angle,speed,ready){
   life(t);extras(t)
   const pp=pip.root.position
   let dx=pos.x-pp.x,dz=pos.z-pp.z,d=Math.hypot(dx,dz)
   if(d>1.45){
     let f=Math.min(d-1.45,dt*5.7)/d
     pp.x+=dx*f;pp.z+=dz*f
   }
   pip.root.rotation.y=Math.atan2(dx,dz)
   shade.position.set(pp.x,.03,pp.z)
   pip.pose(t,d>1.6?1:0,0,false,false,false)
   maja.root.position.copy(pos);maja.root.rotation.set(0,angle,0)
   maja.shadow.position.set(pos.x,.03,pos.z);maja.root.visible=true
   maja.pose(t,speed>.15?'run':'stand')
   place(leo,5.51,-3.69,-.88,ready?'wave':'stand',t)
   kim.pose(t,ready?'stand':'wave')
 }
 function beginWalk(){
  pip.root.position.set(-5.3,0,2.52)
 }
 function coach(t,w,h){
  life(t);extras(t)
  player.root.visible=groundShadow.visible=contact.visible=true
  player.root.position.set(0,0,7);player.root.rotation.set(0,.15*sin(t*.99),0)
  player.pose(t,0,0,false,false,t%7<1.6)
  groundShadow.position.set(0,.028,7);contact.position.set(0,.029,7)
  const narrow=w/h<.91
  camera.position.set(0,1.52,narrow?10.09:10.46)
  camera.lookAt(0,h<600?.39:narrow?.82:.653,7)
 }
 return {show,life,title,movie,start,follow,beginWalk,kim,pip,coach}
}
