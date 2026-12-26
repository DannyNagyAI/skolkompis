import * as T from 'three'
import {PI,cos,sin,group,egg,box,cyl,rod,line,batch,mesh,paint,rand} from './art.js'
const ink=0x291e34,white=0xfffdf5
const fleece=paint(512,512,c=>{
 c.fillStyle='#f6f6f6';c.fillRect(0,0,512,512)
 for(let i=0;i<60000;i++){
  const x=rand()*512,y=rand()*512
  c.strokeStyle=rand()<.58?'rgba(255,255,255,.82)':'rgba(190,148,128,.2)'
  c.beginPath();c.moveTo(x,y);c.lineTo(x+2*rand()-1,y+rand()*5);c.stroke()
 }
})
function plush(color){
 let m=new T.MeshStandardMaterial({color,map:fleece,bumpMap:fleece,bumpScale:.0036,roughness:1})
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', `
   float edge = pow(1.0-max(0.0,dot(normal,normalize(vViewPosition))),2.1);
   outgoingLight+=vec3(.50,.26,.055)*edge;
   #include <opaque_fragment>`)
 };return m
}
const gold=plush(0xffbb14),cream=plush(0xffe6c6),glint=new T.MeshBasicMaterial({color:0xffffff})
function star(p,x,y,z,r){
 let s=new T.Shape()
 for(let i=0;i<10;i++){let a=PI*i/5,l=i%2?r*.55:r;s[i?'lineTo':'moveTo'](sin(a)*l,cos(a)*l)}
 mesh(p,new T.ExtrudeGeometry(s,{depth:.02,bevelThickness:.012,bevelSize:.014,bevelSegments:3}),0xffbf18,x,y,z)
}
export function mascot(p){
 const root=group(p),body=group(root),head=group(body,0,1.08,.015),feet=[],arms=[],eyes=[]
 egg(body,gold,0,.62,0,.59,.56,.47,36)
 egg(head,gold,0,0,0,.623,.558,.5,40)
 egg(head,cream,0,.022,.253,.509,.332,.302,40)
 let tuft=group(head,0,.48,0)
 egg(tuft,gold,.045,.086,0,.13,.197,.119,24).rotation.z=.62
 egg(tuft,gold,-.111,.048,0,.095,.15,.1,24).rotation.z=1.28
 for(const s of [-1,1]){
  const eye=group(head,s*.238,.055,.524);eye.rotation.y=.27*s;eyes.push(eye)
  egg(eye,0x211c26,0,0,0,.079,.095,.04,24)
  egg(eye,glint,-.021,.04,.034,.022)
  egg(eye,glint,.031,-.032,.035,.009)
  let cheek=egg(head,0xff8679,s*.35,-.054,.459,.07,.065,.018,24)
  cheek.rotation.order='YXZ';cheek.rotation.y=s*.52;cheek.rotation.x=.24
  let arm=group(body,.504*s,.84,0);arm.rotation.z=s*.48
  egg(arm,gold,0,-.17,0,.144,.265,.165,24);arms.push(arm)
  let foot=group(root,s*.274,.205,.01)
  egg(foot,gold,0,-.07,.053,.213,.141,.231,24);feet.push(foot)
 }
 const pts=[[-.077,-.027,.549],[0,-.062,.548],[.077,-.027,.549]]
 line(head,ink,pts,.014)
 for(let i of [0,2])egg(head,ink,...pts[i],.014)
 const cape=group(body,0,.92,-.27)
 egg(cape,0x13bfa8,0,-.34,-.16,.5,.456,.112,32).rotation.x=.26
 star(cape,0,-.36,-.572,.165)
 let collar=mesh(cape,new T.TorusGeometry(.472,.064,10,40),0x079f97,0,-.046,.28)
 collar.rotation.x=PI/2;collar.scale.y=.99
 star(cape,0,-.08,.795,.096);cape.visible=false
 function pose(t,speed,vy,jumping,sitting,wave){
  const cycle=sin(t*12),idle=sin(t*3.1)
  body.position.y=jumping?.02:sitting?0:Math.abs(cycle)*.076*speed+.013*idle
  body.rotation.x=sitting?-.07:speed*.16
  body.rotation.z=sitting?0:cycle*.069*speed
  head.rotation.x=sitting?-.04:jumping?-.12:-.14+idle*.025
  head.rotation.z=cos(t*2)*.054
  tuft.rotation.z=idle*.12+speed*cycle*.18
  eyes.forEach(e=>e.scale.y=t%4.5>4.36?.07:1)
  for(let i=0;i<2;i++){
   let f=feet[i],a=arms[i],s=i?1:-1
   f.position.y=sitting?.176:.205+Math.max(0,cycle*s)*.14*speed
   f.position.z=sitting?.37:jumping?s*.18:.01+cycle*s*.227*speed
   f.rotation.x=sitting?-1:jumping?-.34:cycle*s*.55*speed
   a.rotation.x=sitting?-.8:s*cycle*speed*.89
   a.rotation.z=s*(sitting?1.18:jumping?1.85:wave&&i===0?2.12+sin(t*8)*.29:.46+.09*idle+.18*speed)
  }
 }
 return {root,body,cape,pose}
}
const styles=[
 [0xbd704c,0x482536,0xc378ff,0x465686,0xff88a2],
 [0xffc48b,0x733725,0x28bbb4,0x3d6096,0xffbd19],
 [0x754133,0x281e28,0xff7143,0x485388,0x63dcde],
 [0xffd5aa,0xe67a36,0x57aeff,0x633f67,0xfd536a],
 [0xd98a5b,0x2d2330,0xffb120,0x117d85,0xbce687],
 [0x905643,0x482734,0xff707a,0x3873b9,0xfcde64],
 [0xffc694,0xbc6134,0x24bd93,0x574688,0xffdb53]
]
export function child(parent,id){
 const [skin,hair,shirt,pants,extra]=styles[id]
 const root=group(parent),torso=group(root,0,.64,0),coat=group(torso)
 const head=group(torso,0,.795,.015),face=group(head),arms=[],legs=[],tears=[],eyes=[],brows=[]
 box(coat,shirt,0,.254,0,.543,.594,.39,.148)
 cyl(coat,skin,0,.568,0,.115,.115,.153)
 egg(coat,white,0,.53,.024,.18,.05,.148)
 box(coat,pants,0,.024,0,.477,.18,.32,.068)
 if(id===0||id===5){
  egg(coat,white,0,.301,.194,.102,.099,.016)
  egg(coat,extra,0,.304,.208,.058,.056,.014)
 }else box(coat,extra,0,.284,.19,.52,.083,.012)
 egg(face,skin,0,0,0,.414,.406,.379,24)
 egg(face,skin,0,-.053,.377,.039,.037,.036)
 egg(face,hair,0,.12,-.07,.447,.388,.411,24)
 if(id===0||id===4){
  for(let j=0;j<8;j++){
    const a=PI*2*j/8
    egg(face,hair,.327*sin(a),.228+.056*cos(a),.232*cos(a),.144,.167,.167)
  }
 }else{
   if(id!==1&&id!==3)egg(face,hair,-.135,.268,.24,.286,.123,.153).rotation.z=.31
   if(id!==1&&id!==3)egg(face,hair,.22,.24,.227,.157,.13,.143)
 }
 if(id===1||id===3){
  egg(face,extra,0,.308,-.03,.45,.272,.431)
  egg(face,extra,0,.257,.323,.41,.054,.299)
  egg(face,shirt,0,.554,-.04,.057,.032,.057)
 }
 if(id===6){
   egg(face,hair,0,-.045,-.201,.448,.427,.32)
   for(let s of [-1,1])egg(face,hair,s*.373,-.099,-.057,.115,.294,.237)
   for(let i=0;i<5;i++)egg(face,extra,-.284+.065*cos(i*PI*.4),.183+.061*sin(i*PI*.4),.331,.05)
   egg(face,white,-.284,.183,.36,.044)
 }
 for(let s of [-1,1]){
  egg(face,skin,.405*s,-.037,0,.062,.083,.051)
  if(id===0||id===5){
   egg(face,extra,s*.356,.307,-.06,.124)
   egg(face,hair,s*.448,.385,-.09,.192,.192,.176)
  }
  egg(face,0xf48273,s*.264,-.118,.274,.062,.038,.024).rotation.y=s*.69
  let eye=group(head,s*.146,-.022,.355);eyes.push(eye)
  egg(eye,ink,0,0,0,.041,.056,.026)
  const brow=group(head,s*.146,.071,.351)
  brow.rotation.order='YXZ';brow.rotation.y=s*.37
  egg(brow,hair,0,0,0,.057,.013,.012,12)
  brows.push(brow)
  egg(eye,glint,-.012,.018,.023,.011)
  let tear=egg(head,0x54ddff,s*.152,-.102,.356,.033,.071,.036);tears.push(tear)
  let arm=group(torso,.302*s,.448,0);arms.push(arm)
  egg(arm,shirt,0,-.15,0,.101,.265,.111)
  egg(arm,skin,0,-.406,0,.094,.116,.094)
  let leg=group(root,.133*s,.65,0);legs.push(leg)
  box(leg,pants,0,-.272,0,.207,.582,.237,.076)
  box(leg,white,0,-.559,.051,.23,.166,.343,.066)
  box(leg,extra,0,-.521,.062,.234,.099,.297,.045)
  batch(arm,false);batch(leg,false)
 }
 const happy=line(head,ink,[[-.079,-.131,.353],[0,-.163,.347],[.079,-.131,.353]],.012)
 const sad=line(head,ink,[[-.076,-.163,.341],[0,-.124,.365],[.076,-.163,.341]],.012)
 batch(face,false);batch(coat,false)
 function pose(t,mood='stand'){
   root.userData.mood=mood
   let crying=mood==='sad',sit=mood==='sit',run=mood==='run',wave=mood==='wave',f=sin(t*10)
   happy.visible=!(crying||mood==='upset');sad.visible=!happy.visible
   head.rotation.x=crying?.26+sin(t*6)*.06:-.055+.045*cos(t*3)
   head.rotation.z=sin(t*2.7)*.055
   torso.position.y=.64+(run?.07*Math.abs(f):sin(t*3)*.016)
   for(let i=0;i<2;i++){
     let s=i?1:-1,a=arms[i],l=legs[i]
     eyes[i].scale.y=crying?.52:t%4.3>4.16?.08:1
     brows[i].rotation.z=s*(crying||mood==='upset'?-.39:.08)
     brows[i].position.y=crying?.05:.071
     tears[i].visible=crying
     if(crying)tears[i].position.y=-.105-(t*1.35+.5*i)%1*.135
     l.rotation.x=sit?-1.31:run?s*.62*f:0
     a.rotation.order='ZXY'
     a.rotation.z=crying?s*(.1+.03*sin(t*6)):sit?s*.41:wave&&i?s*(2.34+.31*sin(t*9)):s*(.22+.055*sin(t*3))
     a.rotation.x=crying?-.24:run?-s*.69*f:sit?-1.75:-.13
   }
 }
 pose(0)
 return {root,pose}
}
