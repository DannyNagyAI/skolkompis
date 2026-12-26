import * as T from 'three'
import {timber} from './sunlight.js'
import {PI,cos,sin,rand,group,mesh,egg,box,cyl,rod,line,batch,art,paint,blob} from './art.js'
const white=0xfff8dc,wood=0xb36a40,roof=0x336786,red=0xef6143,navy=0x25516a
export const seats=[4.15,6.45],swingZ=-.85
export const bounds={side:32,front:-12.3,back:29.5}
export const obstacles=[],occluders=[]
const turf=80,track={x:18,z:20,r:5.4,finish:-4.25}
export const startingLine={x:track.finish-5.5,z:track.z-track.r}
export const steps=Array.from({length:13},(_,i)=>({x:-15.8-i*.8,z:1+i*1.07+.45*sin(i)}))
function solid(x,z,w,d,h=3){obstacles.push({x,z,w:w*.5,d:d*.5,h})}
function yardMap(){
 return paint(turf*32,turf*32,(c,w,h)=>{
 c.translate(w/2,h/2);c.scale(32,32)
 const circle=(x,z,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,z,r,0,PI*2);c.fill()}
 c.fillStyle='#8cd955';c.fillRect(-turf/2,-turf/2,turf,turf)
 for(let i=0;i<2750;i++)circle(rand()*68-34,rand()*48-15,rand()*.84+.04,rand()<.5?'#c5ed5522':'#23ad5719')
 function road(color,width,pts){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath()
  pts.forEach(a=>a.length===2?c.lineTo(...a):c.bezierCurveTo(...a));c.stroke()
 }
 for(let [color,a] of [['#71c950',.75],['#ffdc94',.22],['#f5cb91',0]]){
   road(color,6.45+a,[[1,-21],[-2,-10,1,1,0,7],[-.6,11,-6,9,-9,16]])
   road(color,3.15+a,[[-25,15],[-21,9,-29,6,-25,-2],[-24,-4,-23,-4,-22,-4]])
   road(color,3.15+a,[[24,7],[30,6,26,-9,19,-10],[16,-10]])
   road(color,3.15+a,[[20,7],[22,10,19,10,18,14]])
   road(color,2.4+a,[[0,7],[0,11,1,13,1,16]])
   road(color,4+a,[[-22,-4],[-14,-3,-9,2,-6.8,3],[-1,5,4,0,12,4],[17,7,18,8,24,7]])
   road(color,3.8+a,[[-17,-10],[16,-10]])
   road(color,4+a,[[6,-10],[9,-4,14,-4,16,-3]])
 }
 // Two running lanes, each with a stripe, and a shared finish line.
 const {x,z,r}=track
 for(const [color,width] of [['#70bc51',4.2],['#ffe9b7',3.65],['#ed7356',3.45],['#ffdcae',.085]]){
   c.beginPath()
   c.arc(x,z,r,-PI/2,PI/2)
   c.arc(-x,z,r,PI/2,PI*1.5)
   c.closePath()
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 for(let i=0;i<12;i++)for(let j=0;j<3;j++){
   c.fillStyle=(i+j)%2?'#fff9de':'#3e5b72';c.fillRect(track.finish-.44+.29*j,z-r-1.74+i*.29,.295,.295)
 }
 for(let side of [-1,1])for(let i=-16;i<=16;i+=4){
   if(side===1&&i===-4)continue
   c.save();c.translate(i,z-r*side);c.scale(side,side)
   for(let v of [-.85,.85])road('#fff6de',.12,[[-.18,v-.25],[.13,v],[-.18,v+.25]])
   c.restore()
 }
 // Painted stepping stones lead from the slide to the western bend.
 for(let [i,{x,z}] of steps.entries()){
   circle(x,z,.56,'#fff5cf')
   circle(x,z,.48,['#37b6be','#ffbd27','#f77a83','#a58ae5'][i%4])
 }
 for(let i=0;i<46000;i++){
  const x=rand()*64-32,z=rand()*43-13,r=rand()**3*.056+.012
  circle(x,z,r,rand()<.55?'#834a251b':'#fffee738')
 }
 // Chalk flowers, a hopscotch trail and the small football pitch
 c.save();c.translate(-1.85,7.23);c.rotate(-.27)
 for(let [i,j,n] of [[0,0,1],[-.5,1,2],[.5,1,3],[0,2,4],[-.5,3,5],[.5,3,6],[0,4,7],[-.5,5,8],[.5,5,9]]){
   let x=i*.77,z=-j*.77
   c.fillStyle=['#71cfdf','#ff8a7f','#ffde45','#a3da72','#bb9aed'][n%5];c.fillRect(x-.358,z-.358,.716,.716)
   c.strokeStyle='#fff9de';c.lineWidth=.066;c.strokeRect(x-.385,z-.385,.77,.77)
   c.fillStyle='#fffde5';c.font='bold .52px sans-serif';c.textAlign='center';c.fillText(n,x,z+.165)
 }
 c.restore()
 for(let [x,z,r,color] of [[1.87,6.7,.32,'#fff7dd'],[2.26,5.83,.21,'#fd8c70'],[1.44,6.04,.17,'#79c9ee'],[-2.15,2,.26,'#fff6ee']]){
  c.beginPath()
  for(let i=0;i<=10;i++){let a=PI*i/5;let l=i%2?r*.46:r;c.lineTo(x+l*sin(a),z-l*cos(a))}
  c.lineWidth=.062;c.strokeStyle=color;c.stroke()
 }
 for(let i=0;i<6;i++){c.fillStyle=i%2?'#60c87e':'#64ce83';c.fillRect(10+i*1.6,-7.2,1.61,8)}
 c.strokeStyle='#fffadb';c.lineWidth=.088;c.strokeRect(10.5,-6.7,8.5,7)
 c.beginPath();c.arc(14.75,-3.2,1.47,0,2*PI);c.stroke()
 road('#fffadb',.086,[[14.75,-6.7],[14.75,.3]])
 // Dappled light along the edge of the playground, baked into the ground map.
 for(const [x,z,size] of [[-6.1,1.3,3.7],[10.7,.1,3.2],[-8.5,-8.7,3.8],[10.5,-8.8,3.1],[-12.6,5.6,3.7],[16.4,8.5,3.6],[-8.8,9.3,3.1],[7.2,10.5,3]]){
  const shade=c.createRadialGradient(x,z,0,x,z,size)
  shade.addColorStop(0,'#2d486e55');shade.addColorStop(.63,'#3b53792d');shade.addColorStop(1,'#47649b00')
  circle(x,z,size,shade)
  for(let i=0;i<88;i++){
   const angle=i*2.4,r=size*Math.sqrt((i+.5)/88)
   const u=x+r*cos(angle),v=z+r*sin(angle),a=.08+.21*sin(i*48)**2
   const spot=c.createRadialGradient(u,v,0,u,v,a)
   spot.addColorStop(0,'#fffada77');spot.addColorStop(.6,'#ffecaf49');spot.addColorStop(1,'#ffe8a100')
   circle(u,v,a,spot)
  }
 }
 })
}
function school(city){
 const g=group(city,0,0,-13.6)
 box(g,red,0,2.77,-2.5,23,5.54,5,.06)
 box(g,0xd64637,0,.32,-2.44,23.12,.64,5)
 for(let y of [.65,2.92,5.46])box(g,white,0,y,.031,23.19,.146,.21)
 for(let x of [-11.4,-7.01,7.01,11.4])box(g,white,x,2.93,.028,.22,5.21,.17)
 for(let s of [-1,1]){
  const m=box(g,roof,0,6.06,-2.5+s*1.47,23.96,.28,3.38,.086);m.rotation.x=s*.384
  box(g,navy,0,5.409,-2.5+s*3.03,23.91,.182,.152)
  for(let i=0;i<56;i++)box(g,0x437894,-11.81+i*.43,6.202,-2.5+s*1.47,.049,.043,3.38).rotation.x=s*.384
 }
 function win(x,y,z,w=1.48,h=1.62){
  box(g,0xc8483f,x,y-.048,z+.033,w+.22,h+.23,.09)
  box(g,white,x,y,z+.092,w+.15,h+.15,.126)
  box(g,0x427598,x,y,z+.157,w,h,.032)
  box(g,0x72bcdd,x,y-.228,z+.181,w-.073,h-.56,.026)
  box(g,0x96d5ed,x,y-.39,z+.198,w-.069,.212,.013)
  box(g,0x92d0ed,x,y+.51,z+.182,w-.073,.298,.029)
  box(g,white,x,y,z+.2,.081,h,.08);box(g,white,x,y+.344,z+.2,w,.082,.08)
  box(g,white,x,y-h/2-.038,z+.17,w+.324,.119,.377)
 }
 for(let j=0;j<2;j++)for(let s of [-1,1])for(let x of [3.78,5.87,8.18,10.26])win(x*s,1.68+j*2.489,0)
 box(g,0xffbd54,0,2.951,-.59,5.22,5.902,3.3,.063)
 for(let x of [-2.49,2.49])box(g,white,x,2.94,1.123,.266,5.88,.18)
 box(g,white,0,5.79,1.118,5.36,.2,.26)
 const tri=new T.Shape()
 tri.moveTo(-2.75,5.816);tri.lineTo(0,7.64);tri.lineTo(2.75,5.816)
 mesh(g,new T.ExtrudeGeometry(tri,{depth:4,bevelEnabled:false}),0xffbd54,0,0,-2.81)
 for(let s of [-1,1]){
  box(g,roof,s*1.48,6.8,-1.055,3.76,.305,5.129,.07).rotation.z=-s*.575
  box(g,white,s*1.48,6.726,1.533,3.657,.216,.127,.039).rotation.z=-s*.575
  box(g,white,s*.73,1.436,1.18,1.52,2.89,.145)
  box(g,0x077780,s*.717,1.402,1.272,1.36,2.73,.168)
  box(g,0x82d2e7,s*.717,1.892,1.368,1.028,1.365,.04)
  box(g,0xffca49,s*.212,1.175,1.44,.095,.43,.115,.035)
  win(s*1.694,4.59,1.069,.9,1.45)
 }
 box(g,navy,0,2.99,1.62,3.8,.199,1.37,.086)
 box(g,0x2d687b,0,3.482,1.207,3.64,.82,.22,.11)
 art(g,0,3.467,1.33,3.53,.81,paint(686,162,c=>{
   c.fillStyle='#fff8e4';c.font='900 79px sans-serif';c.textAlign='center';c.fillText('SOLSKOLAN',343,110)
 }))
 let clock=group(g,0,5.83,1.34)
 for(let [z,r,color] of [[0,.89,navy],[.11,.772,white]])cyl(clock,color,0,0,z,r,r,.162,48).rotation.x=PI/2
 for(let j=0;j<12;j++){let a=PI*j/6;box(clock,navy,sin(a)*.631,cos(a)*.631,.202,.048,.118,.043).rotation.z=-a}
 rod(clock,navy,[0,0,.23],[-.349,.192,.23],.047)
 rod(clock,navy,[0,0,.23],[.424,.32,.23],.044)
 egg(clock,red,0,0,.277,.098)
 box(g,0xd8b18a,0,.084,1.792,4.18,.168,1.56,.052)
 for(let x of [-9,9]){box(g,0xc04b35,x,6.49,-2.732,.852,1.9,.699);box(g,white,x,7.43,-2.732,.99,.202,.829)}
}
function flag(p,x,z){
 let g=group(p,x,0,z)
 cyl(g,white,0,4,0,.04,.074,8);egg(g,0xffb512,0,8,0,.109)
 box(g,0x207fc6,1.226,7.037,0,2.42,1.456,.047)
 box(g,0xffcd28,.939,7.037,0,.305,1.456,.055)
 box(g,0xffcd28,1.223,7.037,0,2.42,.282,.058)
 solid(x,z,.19,.19,7)
}
function bunting(p,x,y,z,to,ty,tz){
 const path=[]
 for(let i=0;i<=18;i++){
  let t=i/18,v=[x+(to-x)*t,y+(ty-y)*t-sin(PI*t)*1.39,z+(tz-z)*t]
  path.push(v)
  if(i===0||i===18)continue
  let flag=cyl(p,[0xfe5161,0xffb816,0x22b4bd,0xff8461,0xf8f4d2][i%5],v[0],v[1]-.247,v[2],.331,.01,.514,4)
  flag.rotation.y=.17
 }
 line(p,white,path,.021,25)
}
function tree(p,x,z,k=1,type=0,distant=false){
 let g=group(p,x,0,z);g.scale.setScalar(k)
 cyl(g,wood,0,1.55,0,.213,.362,3.1)
 for(let s of [-1,1])rod(g,wood,[0,1.45,0],[.96*s,3.05,s*.14],.172,.092)
 const palettes=[[0x51b946,0x69c945,0x99db40,0x80ce38],[0x279c61,0x3ab351,0x66ce57,0x57c357],[0x489c44,0x76c635,0xbbdf42,0x92cc31]]
 let cols=palettes[type]
 for(let [u,y,v,r,c] of [[0,3.16,0,1.51,0],[-1.016,3.56,.09,1.275,1],[1.08,3.355,0,1.16,3],[.322,4.294,-.4,1.48,1],[.099,3.664,.838,1.288,3],[-.279,4.911,.195,1.22,2],[1,4.44,.249,.923,2]]){
  egg(g,cols[c],u,y,v,r,r*1.035,r,distant?7:16)
  if(!distant&&Math.abs(x)<17){
   for(let j=0;j<12;j++){
    const a=2.4*j+c,dy=.86-j*.145,dx=Math.sqrt(1-dy*dy)*cos(a)
    const dz=Math.sqrt(1-dy*dy)*sin(a)
    const leaf=egg(g,cols[dy>.35?2:dy<-.25?0:3],u+r*dx,y+r*dy,v+r*dz,.124,.053,.077,6)
    leaf.rotation.set(-dy,a,.4*cos(a))
   }
  }
 }
 if(!distant){blob(p,x,z,k*4,k*3,.3);solid(x,z,.62*k,.62*k,4*k)}
}
function bushes(g,x,z,count,dx=1,dz=0){
 for(let i=0;i<count;i++){
  let r=.47+rand()*.469
  egg(g,[0x40b954,0x65c73e,0x37ad62,0x8dd736][i%4],x+dx*i,.32,z+dz*i,r,r*.876,r*.87,10)
 }
}
function garden(g,x,z,r=1,n=10){
 for(let i=0;i<n;i++){
  let a=rand()*6.28,h=.113+rand()*.16,l=rand()*r,u=x+l*cos(a),v=z+l*sin(a)
  let m=egg(g,rand()>.45?0x46aa50:0x61bb35,u,h*.48,v,.064,h*.81,.067,6);m.rotation.z=rand()*1.7-.85
  m.position.y=h*.23
  egg(g,0x68bf38,u+.039,.035,v,.098,h*.73,.07,6).rotation.z=m.rotation.z+.87
  if(i%3!==0)continue
  blob(g,u,v,.57,.4,.19)
  rod(g,0x45933e,[u,0,v],[u,h,v],.025,.018,5)
  let c=[0xfff7dc,0xff6575,0xffac20,0xfffef3,0xff8fc0][i%5]
  for(let j=0;j<5;j++)egg(g,c,u+.07*cos(j*1.257),h+.03+.07*sin(j*1.257),v,.057,.058,.048,6)
  egg(g,0xffb50f,u,h+.024,v+.037,.056,.055,.05,6)
 }
}
let oak
function bench(g,x,z,ang){
 oak??=timber()
 let b=group(g,x,0,z);b.rotation.y=ang
 for(let s of [-1,1]){
   for(let v of [-1,1])box(b,navy,s*1.164,.314,.273*v,.115,.624,.148,.033)
   box(b,navy,s*1.164,.716,-.336,.125,1.21,.127,.024).rotation.x=-.14
   box(b,navy,s*1.164,.5,0,.128,.116,.944)
 }
 for(let j=0;j<3;j++){
   box(b,oak,0,.606,.284*(j-1),3.037,.116,.254,.039)
   if(j<2)box(b,oak,0,.919+.293*j,-.352-j*.042,3.05,.252,.132,.034).rotation.x=-.134
 }
 for(const dx of [-1.17,1.17])for(let i=0;i<2;i++){
  egg(b,0x684d42,dx,.919+.293*i,-.285-i*.042,.03,.03,.012,10)
 }
 solid(x,z,3,.99,1.32);blob(g,x,z,4,1.75,.31).rotation.z=ang
}
export function makeYard(scene){
 let stat=group(scene)
 const sky=mesh(scene,new T.SphereGeometry(110,40,28),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;void main(){
    vec3 dir=normalize(v);
    float h=max(dir.y,0.0);
    vec3 sky=mix(vec3(.87,.94,.88),vec3(.045,.425,.98),smoothstep(-.06,.38,h));
    float glow=pow(max(0.,dot(dir,normalize(vec3(-.72,.52,-1.)))),9.);
    gl_FragColor=vec4(sky+vec3(.62,.35,.08)*glow,1.);
    #include <colorspace_fragment>
  }`}))
 sky.castShadow=false
 let plane=mesh(scene,new T.PlaneGeometry(turf,turf),new T.MeshLambertMaterial({map:yardMap()}))
 plane.rotation.x=-PI/2;plane.castShadow=false
 school(stat)
 flag(stat,-13,-10);bunting(stat,-15,6,-5,-2.59,5.68,-12.1);bunting(stat,2.59,5.68,-12.1,14,6,-5)
 const horizon=group(scene)
 for(let i=0;i<34;i++){
  let skyChunk=group(horizon),a=i*PI/17,r=51+rand()*5
  egg(skyChunk,i%2?0x6dcda0:0x61c392,cos(a)*r,-2,sin(a)*r,10,6+rand()*8,10,10)
  let cloud=group(skyChunk,cos(a+.12)*62,8+rand()*12,sin(a+.12)*62)
  cloud.rotation.y=-a-PI/2
  for(let j=0;j<4;j++)egg(cloud,0xfffdfa,j*2.1,0,0,2.9,j===1?2.459:1+rand(),1.77,10)
  batch(skyChunk,false)
 }
 const {side,back,front}=bounds
 function fence(x,z,length,rot){
   const f=group(scene,x,0,z)
   f.rotation.y=rot
   const count=Math.ceil(length/.55)
   for(let j=0;j<count;j++)box(f,0xffd692,length*((j+.5)/count-.5),.65,0,.46,1.36,.129)
   for(let i=0;i<2;i++)box(f,wood,0,.46+i*.54,0,length,.115,.17)
   const outside=rot?Math.sign(x):Math.sign(z)
   bushes(f,-length/2+.5,.89*outside,Math.floor(length))
   batch(f)
   occluders.push({obj:f,edge:rot?'x':'z',boundary:rot?x:z})
 }
 fence(0,back,side*2,0)
 for(let s of [-1,1]){
   fence(side*s,(front+back)/2,back-front,PI/2)
   fence((side+11.5)*s/2,front,side-11.5,0)
 }
 const grove=[[-28,8,1.2,0],[-29,-7,1.38,1],[-19,-9,1,2],[-18,9,1.16,1],
  [28,11,1.17,0],[22,-7,1.05,2],[28,-7,1.28,1],[24,-1.7,1.3,0],
  [-28,22,1.26,1],[28,20,1.32,2],[-14,20,1,2],[14,20,1,0]]
 for(let [x,z,k,t] of grove)garden(stat,x+1,z-.55,1.14,12)
 for(let s of [-1,1]){
   bench(stat,14*s,21.5,s*.16)
   bench(stat,28*s,15.2,-s*.2)
   bushes(stat,12*s,19.1,5,s)
   bushes(stat,27*s,14,4,s)
   for(let j=0;j<6;j++)garden(stat,s*(12+j*.89),18.6,.68,9)
   for(let j=0;j<4;j++)garden(stat,s*(27+j*.9),16.6,.72,9)
 }
 bench(stat,24,-.1,-.28)
 bench(stat,-23,-7.2,.22)
 // Low round sandbox with a timber rim and sandcastles.
 const pit=group(stat,-19.8,-.143,.4)
 cyl(pit,0xd18a48,0,.072,0,3.17,3.17,.144,36)
 cyl(pit,0xffdf8f,0,.146,0,2.92,2.92,.025,36)
 for(let j=0;j<36;j++){
   let a=j*PI/18
   box(pit,j%2?0xf9aa49:0xffbd63,3.04*sin(a),.16,3.04*cos(a),.507,.13,.31).rotation.y=a
 }
 for(let s of [-1,1]){
   let x=s*1.58,z=-.84
   cyl(pit,0xecac52,x,.52,z,.44,.56,.77)
   for(let j=0;j<6;j++)box(pit,0xffc35e,x+.36*sin(j*PI/3),.953,z+.36*cos(j*PI/3),.18,.19,.177)
   cyl(pit,wood,x,1.18,z,.022,.028,.76)
   box(pit,s>0?0x219ec7:0xff5956,x+.22,1.42,z,.44,.25,.04)
   solid(x-19.8,z+.4,.91,.91,1)
 }
 // Flags frame the finish without narrowing the lanes.
 for(let z of [track.z-track.r-2.28,track.z-track.r+2.28]){
   const x=track.finish,post=group(scene,x,0,z)
   cyl(post,white,0,1.82,0,.062,.086,3.64)
   egg(post,0xffb11d,0,3.71,0,.14)
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(post,(i+j)%2?white:navy,0,3.45-j*.26,(z>startingLine.z?-1:1)*(.131+i*.262),.052,.261,.263)
   solid(x,z,.14,.14,3.6)
   batch(post)
   occluders.push({obj:post,x,z,radius:.45,crown:1.75})
 }
 for(let [x,z,k,t] of [...grove,[-8.28,.6,1.36,0],[9.36,1.14,1.25,1],[-10,-8,1.115,1],[9,-8,1.19,0],[-14,6,1.22,2],[15,9,1.21,0],[-10,10,.99,1],[6,11.1,1,2],[-16,-8,1.21,0]]){
  const foliage=group(scene)
  tree(foliage,x,z,k,t);batch(foliage)
  occluders.push({obj:foliage,x,z,radius:.8,crown:2.1*k})
  garden(stat,x,z+.72,1.235,18)
 }
 // Keep the backdrop outside the playable space and behind the chase camera.
 for(let i=-8;i<=8;i++){
  for(let s of [-1,1]){
   let far=group(horizon)
   tree(far,i*4.4,s===1?38:-21,1.25+rand()*.65,(i+9)%3,true)
   if(Math.abs(i)<7)tree(far,s*40,8+i*4.5,1.3+rand()*.69,(i+10)%3,true)
   batch(far,false)
  }
 }
 for(let s of [-1,1]){
  bushes(stat,s*3.12,-12.464,10,s*.939)
  bushes(stat,s*7.58,-1.7,2,s*.994)
  for(let j=0;j<5;j++)garden(stat,s*(4.35+j*1.8),-11.79,.81)
  for(let j=0;j<7;j++)garden(stat,s*(4.17+j*.914),5.96+rand()*2.632,.824,15)
  garden(stat,s*3.55,7.9,.832,18)
 }
 for(let [x,z] of [[-5,-.35],[-6.6,1.16],[-6.99,1.64],[-3.4,.15],[7.95,1.93],[8.46,2.37],[3.04,-.48],[-4.5,5.49]])garden(stat,x,z,.88,18)
 bushes(stat,-6.59,-.34,4,.86,-.227)
 bench(stat,-5.24,.624,.241);bench(stat,10.9,8.38,-2.53)
 bench(stat,-12,-6,.714)
 // Climbing frame and slide
 let slide=group(scene,-13,0,1.34)
 for(let x of [-1,1])for(let z of [-1,1]){
   cyl(slide,0xf9584d,x,1.99,z,.095,.095,3.98)
   egg(slide,0xffcd38,x,3.97,z,.153)
 }
 cyl(slide,0x209dba,0,4.355,0,.086,1.95,1.171,4).rotation.y=PI/4
 box(slide,0xffce42,0,1.98,0,2.1,.24,2.09,.09)
 for(let x of [-1,1]){
  for(let i=0;i<6;i++)box(slide,0xffc333,x,2.51,-.89+i*.35,.105,1,.129,.03)
  rod(slide,0x1dbeb4,[x,3.024,-1],[x,3.024,1],.106)
 }
 for(let i=0;i<7;i++)rod(slide,0x097eac,[-1,i*.296,-1],[1,i*.296,-1],.07)
 box(slide,0xff9b21,0,1.05,2.62,1.499,.166,3.956,.081).rotation.x=.535
 for(let s of [-1,1])box(slide,0xff5843,s*.748,1.155,2.63,.151,.407,4.062,.087).rotation.x=.535
 solid(-13,2.97,2.4,5.4,4)
 batch(slide);occluders.push({obj:slide,x:-13,z:1.55,radius:1.65})
 // Football goals
 for(let x of [10.5,19]){
  for(let z of [-4.7,-1.7])cyl(stat,white,x,.834,z,.055,.055,1.668)
  rod(stat,white,[x,1.677,-4.7],[x,1.677,-1.7],.061)
 }
 let pivotY=3.21
 const frame=group(scene)
 occluders.push({obj:frame,x:5.3,z:swingZ,radius:.79,frame:true})
 for(let x of [3,7.6])for(let s of [-1,1]){
  let tip=[x,pivotY,swingZ],base=[x,.076,swingZ+1.23*s]
  rod(frame,0xf55648,base,tip,.11)
  rod(frame,0x216d98,base,[x,.574,swingZ+1.031*s],.132)
  egg(frame,0xffad29,...tip,.236)
  solid(x,base[2],.21,.21)
 }
 rod(frame,0xfeb321,[2.628,pivotY,swingZ],[7.972,pivotY,swingZ],.145)
 for(let x of [2.615,7.992])egg(frame,0xe95644,x,pivotY,swingZ,.166)
 let swings=seats.map((x,i)=>{
  let pivot=group(frame,x,pivotY,swingZ),seat=group(pivot,0,-2.58,0)
  for(let s of [-1,1]){
    let u=s*.617
    rod(pivot,0x465269,[u,-.069,0],[u,-2.58,0],.028)
    cyl(frame,navy,x+u,pivotY-.092,swingZ,.081,.081,.252)
    cyl(pivot,0xffb727,u,-2.493,0,.052,.066,.192)
  }
  box(seat,i?0x14bca3:0x288bcc,0,0,0,1.407,.156,.619,.07)
  return {pivot,seat,shadow:blob(scene,x,swingZ,1.75,.92)}
 })
 batch(stat,true,8)
 return swings
}
