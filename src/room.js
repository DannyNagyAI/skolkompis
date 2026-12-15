import * as T from 'three'
import {PI,group,box,rod,egg,cyl,mesh,art,blob,paint,batch,cos,sin,clamp} from './art.js'
import {child,mascot} from './people.js'

const birch=0xf2bc73,warm=0xffdb94,oak=0xb36a43,ink=0x284c62,white=0xfff9ec
const colors=[0xf65a47,0xffbb27,0x32bc8b,0x489de2,0xa681eb,0xe8528e]
function print(w,h,fn){
 return paint(w,h,(c,w,h)=>{c.lineJoin=c.lineCap='round';c.textAlign='center';fn(c,w,h)})
}
function picture(n){
 return print(720,460,(c,w,h)=>{
 c.fillStyle='#fffcf5';c.fillRect(0,0,w,h)
 function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
 function stroke(color,width,...pts){c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()}
 disc(581,99,53,'#ffb61b')
 for(let j=0;j<10;j++){let a=j*.628;stroke('#ffb61b',10,581+cos(a)*76,99+sin(a)*76,581+cos(a)*92,99+sin(a)*92)}
 stroke('#4fc175',14,22,386,212,358,468,386,681,359)
 if(n!==2){
  stroke('#985b2d',31,176,348,164,185)
  for(let [x,y] of [[121,175],[224,186],[170,116],[169,207]])disc(x,y,61,'#5bc268')
  for(let [x,y] of [[106,170],[187,113],[215,204]])disc(x,y,14,'#ff6463')
 }
 if(n){
   for(let j=0;j<5;j++)stroke(['#f66b7d','#ffa02e','#ffdc4b','#49c185','#539cfd'][j],17,262+j*13,280,280+j*11,167,331+j*3,103+j*15,398,80+j*17,474-j*4,111+j*13,509-j*11,178+j*4,530-j*13,284)
   for(let x of [324,447]){
     disc(x,259,34,'#ffd44a');disc(x-10,258,4,'#132b4d');disc(x+10,258,4,'#132b4d')
     stroke('#233753',5,x-7,270,x,274,x+7,270)
     stroke('#8163df',11,x,294,x,334,x-19,368)
     stroke('#8163df',11,x,334,x+22,366)
     stroke('#8163df',11,x-60,295,x,311,x+60,295)
   }
 }
 })
}
function poster(n){
 return print(410,512,(c,w,h)=>{
  c.fillStyle=['#ffe99c','#c9edff','#fed3ce','#daffcd'][n%4];c.fillRect(0,0,w,h)
  c.translate(w/2,h/2)
  for(let i=0;i<7;i++){
    c.rotate(PI*2/7);c.beginPath();c.ellipse(0,-95,54,93,0,0,7);c.fillStyle=['#f2806d','#9873f4','#ff9e26','#60b6ce'][n%4];c.fill()
  }
  c.fillStyle='#ffec80';c.beginPath();c.arc(0,0,82,0,PI*2);c.fill()
  for(let x of [-27,27]){c.beginPath();c.arc(x,-5,9,0,7);c.fillStyle='#183f62';c.fill()}
  c.lineWidth=10;c.strokeStyle='#183f62';c.beginPath();c.arc(0,15,28,.32,PI-.32);c.stroke()
 })
}
function label(text,size=81){
 return print(768,158,c=>{c.font='900 '+size+'px sans-serif';c.fillStyle='#fff9db';c.fillText(text,384,109,724)})
}
function pot(s,x,y,z,k=1){
 const g=group(s,x,y,z);g.scale.setScalar(k)
 cyl(g,0xe97957,0,.2,0,.261,.195,.42)
 cyl(g,0x9a573b,0,.41,0,.235,.237,.02)
 for(let i=0;i<7;i++){
   let f=group(g,0,.39,0);f.rotation.y=i*2.39
   egg(f,i%2?0x36a575:0x79c842,.135,.28,0,.123,.31+.044*(i%3),.059,10).rotation.z=-.49-i%3*.14
 }
}
function cup(g,x,y,z,col){
 cyl(g,col,x,y+.127,z,.116,.094,.254)
 for(let i=0;i<6;i++){
   let u=x+sin(i)*.089,v=z+cos(i)*.083,l=y+.326+i*.028
   rod(g,colors[i],[x,y+.131,z],[u,l,v],.02)
   cyl(g,warm,u,l+.04,v,.006,.02,.08)
 }
}
function desk(g,x,z,l=2.49,d=1.38){
 box(g,birch,x,.853,z,l,.139,d,.063)
 box(g,warm,x,.909,z,l-.016,.033,d-.016,.016)
 for(let i of [-1,1])for(let j of [-1,1]){
  rod(g,oak,[x+i*(l*.5-.1),.012,z+j*(d*.5-.095)],[x+i*(l*.5-.172),.82,z+j*(d*.5-.156)],.066,.093)
 }
 blob(g,x,z,l*1.52,d*1.74,.22)
}
function chair(g,x,z,c){
 box(g,c,x,.497,z,.73,.11,.73,.055)
 box(g,c,x,.923,z+.32,.735,.58,.094,.047)
 for(let i of [-1,1])for(let j of [-1,1])rod(g,oak,[x+i*.29,0,z+j*.31],[x+i*.258,.571,z+j*.267],.042)
}
function cubby(g,x,z){
 box(g,oak,x,.767,z-.485,3.8,1.51,.05)
 for(let j=0;j<=2;j++)box(g,birch,x,.118+j*.684,z,3.87,.111,.993,.023)
 for(let j=0;j<=4;j++)box(g,birch,x+(j-2)*.928,.791,z,.092,1.4,.94)
 for(let i=0;i<4;i++){
   let u=x+(i-1.5)*.928
   box(g,colors[(i+2)%6],u,.427,z+.087,.766,.45,.794,.038)
   box(g,white,u,.491,z+.488,.288,.139,.01)
   for(let j=0;j<5;j++){
    const h=.357+.14*cos(i+j)*sin(j+.53)
    box(g,colors[(i+j)%6],u+(j-2)*.139,.881+h/2,z+.161,.117,h,.51,.01)
    box(g,white,u+(j-2)*.139,.947,z+.421,.094,.026,.008)
   }
 }
 pot(g,x+.81,1.55,z,1.19)
}
function windowView(){
 return print(640,640,(c,w,h)=>{
  c.fillStyle='#92dcff';c.fillRect(0,0,w,h)
  for(let j=0;j<26;j++){
   c.beginPath();c.arc(320+sin(j*3.1)*720,420+sin(j*1.51)*82,125+j%3*29,0,7)
   c.fillStyle=j%2?'#7ec957':'#afd85c';c.fill()
  }
 })
}
function walls(g,dir){
 box(g,0xffe6bb,0,2.95,0,18,6,.22)
 box(g,0x80cec0,0,.81,.132,18,1.62,.075)
 box(g,white,0,1.671,.16,18,.112,.128)
 box(g,oak,0,.115,.17,18,.23,.123)
 box(g,white,0,5.61,.274,18,.225,.48)
 if(dir===0){
  box(g,birch,0,2.85,.238,6.4,3.026,.226,.083)
  box(g,0x206862,0,2.85,.355,6.15,2.786,.056)
  art(g,0,3.21,.389,5.22,1.09,label('Vår skolgård',91)).name='chalkTitle'
  art(g,0,2.34,.392,4.7,.916,label('Vi ritar tillsammans',56)).name='chalkNote'
  box(g,oak,0,1.4,.471,6.44,.114,.356)
  for(let i=0;i<4;i++)box(g,colors[i],-2+i*.328,1.49,.501,.27,.059,.074,.026)
  for(let s of [-1,1]){
    cubby(g,5.644*s,.747)
    for(let i=0;i<2;i++){
      const u=s*(4.624+i*1.86)
      art(g,u,3.37,.209,1.27,1.6,poster(i+(s+1))).rotation.z=sin(i*3+s)*.093
      egg(g,colors[i],u,4.1,.24,.062)
    }
  }
  cyl(g,ink,0,4.921,.346,.473,.473,.15,36).rotation.x=PI/2
  cyl(g,white,0,4.921,.43,.407,.407,.028,36).rotation.x=PI/2
  rod(g,ink,[0,4.921,.46],[-.222,5.06,.46],.025);rod(g,ink,[0,4.921,.46],[.288,4.951,.46],.021)
  return
 }
 const sky=windowView()
 for(let x of [-5.62,-1.89,1.89,5.62]){
  if(dir===2&&x===-1.89){
   box(g,0x19867e,x,1.74,.175,2.48,3.47,.278,.047)
   box(g,0xa3eaff,x,2.212,.326,1.925,1.857,.064,.03)
   box(g,ink,x,3.878,.19,2.351,.503,.171,.053)
   art(g,x,3.88,.295,2.02,.424,label('Skolgård'))
   egg(g,0xffc530,x-.776,1.358,.441,.125);continue
  }
  box(g,white,x,3.112,.167,3.1,3.449,.15)
  art(g,x,3.12,.257,2.88,3.22,sky,true)
  box(g,white,x,3.135,.3,.089,3.28,.074)
  box(g,white,x,3.44,.299,3.03,.095,.073)
  box(g,white,x,1.45,.41,3.34,.154,.685)
  pot(g,x+.77,1.54,.48,.88)
 }
}
export function classroom(overhead=false){
 const scene=new T.Scene()
 scene.background=new T.Color(0xffeed9)
 scene.add(new T.HemisphereLight(0xfffbf4,0xffdfd1,2.07))
 const light=new T.DirectionalLight(0xfff4db,1.94)
 light.position.set(-5,9,6);light.castShadow=true;light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-14,right:14,top:15,bottom:-14,near:.1,far:41})
 light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.018;light.shadow.bias=-.00023;scene.add(light)
 const floor=group(scene),furniture=group(scene),sides=[]
 for(let i=0;i<24;i++){
   box(floor,[0xe7b27c,0xebb77b,0xf1bd83][i%3],0,-.074,-6.625+i*.75,18,.143,.74)
   for(let j=-1;j<2;j++)box(floor,0xd3986c,j*5+i%3*1.63-1.631,-.002,-6.625+i*.75,.013,.008,.74)
 }
 for(let i=0;i<4;i++){
   let wall=group(scene,[0,9,0,-9][i],0,[-7,2,11,2][i]);wall.rotation.y=-i*PI/2
   walls(wall,i);batch(wall,false);sides.push(wall)
 }
 if(!overhead)box(floor,0xfff2d8,0,5.96,2,18,.08,18)
 if(!overhead)for(let i of [-1,0,1])for(let j of [-1,1]){
   const x=i*5,z=1+j*4
   cyl(furniture,ink,x,5.586,z,.024,.024,.822)
   cyl(furniture,colors[i+1],x,5.012,z,.134,.496,.405,22)
   egg(furniture,white,x,4.83,z,.368,.094,.368)
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*5.31,z=-2.7+j*3.66
   desk(furniture,x,z,2.84,1.371)
   for(let k of [-1,1]){
    chair(furniture,x+k*.7,z+.913,colors[(j+(s+1))%6])
    box(furniture,white,x+k*.7,.94,z,.824,.022,.738).rotation.y=.221*k
    box(furniture,colors[j],x+k*.74,.97,z,.488,.037,.048).rotation.y=-.63
   }
   cup(furniture,x,.934,z-.185,colors[(j+3)%6])
  }
 }
 for(let [r,c,y] of [[3.31,0x3f97b4,.009],[3.16,0xa4e5e5,.015],[2.99,0x72c9d2,.022]]){
  cyl(floor,c,0,y,-.825,r,r,.008,64)
 }
 desk(furniture,0,-1.335,2.724,1.465)
 cup(furniture,-1.123,.932,-1.65,0xee646d)
 cup(furniture,1.118,.932,-1.55,0x567bdb)
 for(let i=0;i<3;i++)box(furniture,colors[i],1.085,.955,-1.19+i*.12,.39,.044,.046,.017).rotation.y=.12
 const sheet=art(scene,0,.946,-1.308,1.762,1.113,picture(0),true)
 sheet.rotation.x=-PI/2
 const finished=picture(1)
 const display=art(scene,0,2.86,-6.59,3.87,2.471,finished,true)
 display.visible=false
 batch(floor,false);batch(furniture)
 const pip=mascot(scene),shadow=blob(scene,0,5,1.9,1.05,.41,.035)
 const duo=[child(scene,2),child(scene,5)]
 for(let [i,k] of duo.entries()){
   const x=i?1.97:-1.97;k.root.position.set(x,0,-.916)
   k.root.rotation.y=i?-.62:.62
   blob(scene,x,-.916,1.49,.773,.32,.034)
 }
 for(let k of [pip,...duo])k.root.traverse(m=>m.castShadow=false)
 const paper=sheet.material.map
 let time=0
 function setResult(ok){
   display.visible=ok;sheet.material.map=ok?finished:paper
   scene.getObjectByName('chalkTitle').visible=!ok
   scene.getObjectByName('chalkNote').visible=!ok
   time=0
 }
 function view(camera,w,h,yaw,tilt,focus=-1){
  const pos=pip.root.position, portrait=w/h<.91
  pip.root.visible=shadow.visible=focus<0
  if(focus===2){
    camera.position.set(0,4,.5);camera.lookAt(0,.92,portrait?-.39:-.27)
  }else if(focus>=0){
    const k=duo[focus].root.position
    camera.position.set(k.x+(focus?-.54:.54),1.87,k.z+(portrait?2.99:3.15))
    camera.lookAt(k.x,h<580?.69:.918,k.z)
  }else{
    let distance=portrait?6.31:5.72
    camera.position.set(pos.x-sin(yaw)*distance,3.56+pos.y*.34,pos.z+cos(yaw)*distance)
    camera.rotation.set(-tilt,-yaw,0,'YXZ')
  }
  camera.updateMatrixWorld()
  sides[0].visible=camera.position.z>-6.34
  sides[1].visible=camera.position.x<8.08
  sides[2].visible=camera.position.z<10.26
  sides[3].visible=camera.position.x>-8.08
 }
 function animate(t,pos,angle,speed,vy,phase,dt){
   if(display.visible){
    time=clamp(time+dt*1.14,0,1)
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)time=1
    let q=time*time*(3-2*time)
    display.position.set(0,1+1.86*q+.86*sin(PI*q),-1.33-5.26*q)
    display.rotation.x=-(1-q)*PI/2
    display.scale.set(1.76+2.11*q,1.11+1.36*q,1)
   }
   pip.root.position.copy(pos);pip.root.rotation.y=angle
   pip.pose(t,speed,vy,pos.y>.03,false,speed<.01&&phase===3)
   shadow.position.set(pos.x,.041,pos.z);shadow.material.opacity=.4/(1+pos.y)
   for(let [i,k] of duo.entries()){
    k.pose(t+i*.6,phase===3?'wave':phase===i?'upset':'stand')
    k.root.rotation.y=phase===3?(i?-.34:.34):clamp(Math.atan2(pos.x-k.root.position.x,pos.z+.916),-.94,.94)
   }
 }
 function hit(x,z){
   if(Math.abs(x)>8.06||z<-5.03||z>9.87)return true
   if(Math.abs(x)<1.76&&Math.abs(z+1.335)<1.15)return true
   if(Math.abs(Math.abs(x)-1.97)<.714&&Math.abs(z+.916)<.705)return true
   for(let k=0;k<3;k++)if(Math.abs(Math.abs(x)-5.31)<1.86&&Math.abs(z-(-2.39+k*3.66))<1.53)return true
   return false
 }
 return {scene,view,animate,hit,setResult,actors:[pip,...duo],sheet,display}
}
