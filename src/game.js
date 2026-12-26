import {liteRenderer,liteYard} from './lite.js'
import {createReader} from './narration.js'
import {malinQuest} from './malin.js'
import * as T from 'three'
import {pipPractice} from './pip.js'
import {classroom} from './room.js'
import {makeStory} from './story.js'
import {safety} from './safety.js'
import {PI,cos,sin,group,blob,egg,rand,clamp,paint,mesh} from './art.js'
import {mascot,child} from './people.js'
import {makeYard,obstacles,seats,swingZ,bounds,occluders,startingLine,steps as musicPads} from './yard.js'

const $=s=>document.getElementById(s)
const svg=s=>'<svg class="'+s+'"><use href="#'+s+'"/></svg>'
let world=$('world')
const modal=$('modal'),hud=$('hud')
const game=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.05,160)
game.fog=new T.FogExp2(0xbdeeff,.017)
const requested=new URLSearchParams(location.search).get('mode')
let renderer,focus=null
if(requested!=='lite'){
 try{
  const gl=world.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
  if(gl){
   const info=gl.getExtension('WEBGL_debug_renderer_info')
   const cpu=info&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
   if(requested==='3d'||!cpu)renderer=new T.WebGLRenderer({canvas:world,context:gl,antialias:true})
   else gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }catch(e){console.warn('3D kunde inte starta',e.message)}
}
const light=!renderer
if(light){
 const fresh=world.cloneNode(false)
 world.replaceWith(fresh);world=fresh
 document.body.classList.add('light')
 renderer=liteRenderer(world,()=>({mode,p,t,room,kids,visit,tale,player,ball,riding,stage,goal:goal(),speed,angle,focus}))
}else{
 world.addEventListener('webglcontextlost',()=>location.replace('?mode=lite'))
}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
const sun=new T.DirectionalLight(0xffeed3,2.13)
sun.position.set(-24,46,18)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-33,right:46,bottom:-38,top:37,near:.5,far:98})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.028;sun.shadow.bias=-.00019
game.add(sun,new T.HemisphereLight(0xfffaff,0xffd0c0,1.94))
const fillLight=new T.DirectionalLight(0xb5e1ff,.56);fillLight.position.set(1,1,-1.7);game.add(fillLight)
const swings=light?liteYard(game):makeYard(game)
let w,h,mobile,yaw=0,pitch=.241,camDist=5.8
function resize(){
 w=innerWidth;h=innerHeight;mobile=w/h<.91
 camera.aspect=w/h;camera.fov=mobile?62:52;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2350000/(w*h))))
 renderer.setSize(w,h,false)
 if(modal.open)renderer.render(mode==='room'?room.scene:game,camera)
}
resize();window.addEventListener('resize',resize)
const cast=group(game)
const player=mascot(cast),p=player.root.position
const groundShadow=blob(game,0,0,1.94,1.13,.37),contact=blob(game,0,0,1.27,.68,.39,.027)
const places=[[-4.45,1.517,.38],[11.78,3.045,-.51],[-2.08,-5.51,1.86],[-10.6,4.21,.43],[8.65,7.36,-1.91],[2.07,-6.67,-1.31]]
const kids=places.map(([x,z,a],i)=>{
 const kid=child(cast,i)
 kid.root.position.set(x,0,z);kid.root.rotation.y=a;kid.shadow=blob(game,x,z,1.26,.792,.29)
 return kid
})
const [maja,leo]=kids
function football(){
 const poly=new T.IcosahedronGeometry(.34,0),pos=poly.attributes.position
 const b=group(cast)
 egg(b,0xfffff3,0,0,0,.313,.313,.313,24)
 const verts=new Set()
 for(let i=0;i<pos.count;i++){
   let n=new T.Vector3().fromBufferAttribute(pos,i).normalize()
   let id=n.toArray().join()
   if(verts.has(id))continue
   verts.add(id)
   let patch=mesh(b,new T.CylinderGeometry(.104,.12,.021,5),0x29354b,...n.clone().multiplyScalar(.301).toArray())
   patch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n)
 }
 return b
}
const ball=football(),ballShadow=blob(game,0,0,.853,.67,.31)
let ballVel=new T.Vector3()
cast.traverse(o=>o.castShadow=false)
const xp=[0,30,60,100],titles=['Hjälp Maja','Gunga med Maja','Bjud in Leo','Rasten är klar!']
const info=['Maja gråter vid bänken. Spring fram och fråga hur hon mår.','Gå till den blå gungan och gunga tillsammans i några sekunder.','Leo står vid fotbollsplanen. Fråga om han vill vara med.','Du har fått kompismanteln! Lek vidare eller börja en ny rast.']
let stage=0,mute=false,wear=true,ctx,toastTime
function audio(){
 if(!mute&&window.AudioContext&&!$('safe').open){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}
}
window.addEventListener('pointerdown',audio)
window.addEventListener('keydown',audio)
function chime(notes,vol=.049,dur=.17){
 if(!ctx||mute)return
 if(reader.automatic||reader.playing)vol*=.28
 notes.forEach((f,i)=>{
  let env=ctx.createGain(),osc=ctx.createOscillator(),t=ctx.currentTime+i*.102
  // Low, soft wooden notes. Bright sine tones sounded like alarms.
  const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=1100
  dur=Math.max(dur,.32);while(f>560)f/=2
  osc.type='triangle';osc.frequency.setValueAtTime(f,t)
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(vol,t+.006);env.gain.exponentialRampToValueAtTime(.0001,t+dur)
  osc.connect(soft);soft.connect(env);env.connect(ctx.destination);osc.start(t);osc.stop(t+dur)
 })
}
function toast(text,ms=2450){
 clearTimeout(toastTime);$('toast').hidden=false;$('toast').textContent=text
 toastTime=setTimeout(()=>$('toast').hidden=true,ms)
}
// Keep the action in one place even if the player turns away from the destination.
let interrupted=null
const avatarSource=JSON.parse($('lightArt').textContent).actors
$('avatar').style.backgroundImage='url("'+avatarSource+'")'
function setGoal(step,action,label,total=3){
 interrupted=null
 const role=mode==='story'?'Maja':'Pip'
 const count=step<total?'Steg '+(step+1)+' av '+total:mode==='yard'?'Fri lek':'Klart!'
 $('who').textContent='Du är '+role
 $('avatar').classList.toggle('maja',role==='Maja')
 $('count').textContent=count
 $('steps').setAttribute('aria-label','Du är '+role+'. '+count+'. '+(mode==='yard'?xp[stage]+' XP. ':'')+'Visa stegen')
 $('objective').textContent=action
 $('objective').dataset.goal=action
 $('mark').querySelector('b').textContent=label
 $('mark').setAttribute('aria-label',action)
 near=null
}
function updateHud(){
 $('xp').textContent=xp[stage]
 player.cape.visible=stage===3&&wear
 if(mode==='malin')visit.hud()
 if(mode==='story')storyHeading()
 if(mode==='room')roomHUD()
 if(mode==='yard')setGoal(stage,titles[stage],['Maja','Blå gungan','Leo',''][stage])
}
function earn(){
 if(stage>=3)return
 ++stage;if(stage===3)completed.add(3);updateHud();if(stage<3)reader.objective()
 chime([523,659,784,1047],.07,.35)
 if(stage<3&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  $('progress').animate([{scale:1},{scale:1.16,background:'#ffda46'},{scale:1}],{duration:690})
 }
}
let keys={},t=0,vy=0,speed=0,moveX=0,moveZ=0,angle=0
let riding=-1,rideTime=0,together=0,near=null,auto=false,idle=0,scoreWait=0
let padId=null,drag=null,stickX=0,stickZ=0
function resetInput(){
 keys={};drag=null;padId=null;stickX=stickZ=0
 $('pad').firstElementChild.style.transform='';auto=false
}
const restore=()=>{
 riding=-1;near=null;rideTime=0;together=0
 p.set(0,0,7);vy=moveX=moveZ=0;idle=0;yaw=mobile?-.303:0;pitch=.241;angle=-yaw
 places.forEach(([x,z,a],i)=>{kids[i].root.position.set(x,0,z);kids[i].root.rotation.y=a})
 if(stage===1||stage===2)maja.root.position.set(seats[1],.12,swingZ)
 if(stage===3)maja.root.position.set(11.25,0,-1.18)
 ball.position.set(2.42,.316,4.85);ballVel.set(0,0,0);resetInput();updateHud()
}
let mode='home',plot=0
const reader=createReader($)
const guard=safety($,resetInput,reader)
const tale=makeStory({$,game,camera,player,maja,leo,kids,groundShadow,contact,occluders,ball,ballShadow,cast,swings,guard})
function change(next){
 renderer.shadowMap.needsUpdate=mode!==next&&(mode==='room'||next==='room')||renderer.shadowMap.needsUpdate
 if(mode!==next)path=[]
 guard.silence()
 if(modal.open)modal.close()
 mode=next;focus=null
 $('cover').hidden=next!=='home'
 $('movie').hidden=next!=='movie'
 hud.hidden=!['story','yard','room','malin'].includes(next)
 $('safeBar').classList.toggle('in-game',!hud.hidden)
 if(hud.hidden)$('movie').after($('safeBar'))
 else $('right').prepend($('safeBar'))
 $('voiceToggle').hidden=next==='movie'
 $('toast').hidden=true
 $('progress').hidden=next!=='yard'
 if(next==='movie')tale.start()
 plot=0;interrupted=null;stage=0;wear=true
 restore()
 if(next==='story'){
  p.set(-4.43,0,2.18);yaw=.43;angle=PI-.43;tale.beginWalk()
 }
 visit.resetKim();tale.show(next);visit.show(next==='malin')
 if(next==='malin'||next==='yard'){
  // Keep the bench in view on tall screens, also with the fixed top-down camera.
  if(light){p.x=-2.15;p.z=5.55}
  else if(mobile)yaw=-.46
 }
 updateHud()
 if(!hud.hidden&&next!=='story')queueMicrotask(reader.objective)
}
let room=null,lesson=0,fromYard=false,points=0,solution=''
const roomTags=['Lyssna på Noor','Lyssna på Liv','Hitta en lösning','Se teckningen']
// The overhead illustration places the board closer to the table.
const roomBoard={x:0,y:5.79,z:0}
const roomSpots=[{x:-1.97,z:-.05},{x:1.97,z:-.05},{x:0,z:.24},{x:0,z:.24}]
function roomHUD(){
 setGoal(lesson,roomTags[lesson],['Noor','Liv','Bilden','Bilden'][lesson])
}
function enterRoom(){
 fromYard=mode==='yard'
 points=fromYard?stage:0
 room??=classroom()
 lesson=0;room.setResult(false)
 change('room')
 p.set(0,0,4.35);angle=0;yaw=0;pitch=.241
 roomHUD();chime([392,494,659])
}
function goOut(){
 change('yard')
 if(fromYard){stage=points;restore()}
 p.set(0,0,-9.41);yaw=PI;angle=0
 toast('Ute på skolgården!')
}
function roomMenu(){
 panel('<small>Bildsalen · kompisknepet</small><h1 id="heading">Två om en bild</h1><p>Noor och Liv bråkar om en teckning. Pip hjälper dem att stanna upp och lyssna på varandra.</p>',[
  ['Fortsätt i bildsalen',close],[roomTags[lesson],roomTalk],['Gå ut på skolgården',goOut],['Till spelmenyn',home]])
}
function roomTalk(){
 const focus=lesson<2?lesson:2
 room.view(camera,w,h,yaw,pitch,focus);renderer.render(room.scene,camera)
 const next=()=>{lesson++;roomHUD();close();reader.objective();chime([523,660])}
 const end=()=>{
  panel('<small>Bildsalen · tillsammans</small><h1 id="heading">Båda fick plats</h1><p>'+solution+'</p><p>Pip lyssnade på båda och frågade först. Om någon blir rädd eller gör någon illa ska en vuxen hjälpa till.</p>',[
   ['Pip ber om ursäkt · öva med Pip',()=>learn(1)],['Titta runt i klassrummet',close],['Prova en annan lösning',()=>{lesson=2;room.setResult(false);roomHUD();roomTalk()}],['Gå ut på skolgården',goOut],['Till spelmenyn',home]
  ])
 }
 const finish=text=>{completed.add(2);solution=text;room.setResult(true);lesson=3;p.set(0,0,4.35);angle=PI;yaw=0;pitch=.241;moveX=moveZ=vy=0;roomHUD();close();reader.objective();chime([392,493,587,784])}
 if(lesson===3)return end()
 if(lesson===0){
   const listen=()=>say('Noor','Jag ritade mitt äppelträd. Liv började måla på det utan att fråga. Jag ville att det skulle vara kvar.',[
     ['Pip säger ”Du vill behålla trädet. Jag ska lyssna på Liv också.”',next]])
   return say('Noor','Sluta, Liv! Du förstör ju min teckning!',[
     ['Pip säger ”Paus! Lägg ner pennorna en stund. Vad hände?”',listen],
     ['Pip frågar ”Ska vi ta ett nytt papper?”',()=>say('Pip','En ny sida kanske hjälper. Men vi vet inte vad Noor vill än. Vi frågar först.',[['”Vad hände, Noor?”',listen]])]
   ])
 }
 if(lesson===1)return say('Liv','Det är ju vår bild! Jag ville också få rita. Det finns ingen plats för min regnbåge.',[
  ['”Du vill få plats. Var skulle en regnbåge passa?”',()=>say('Liv','Kanske på den tomma delen? Jag kan ju fråga Noor innan jag ritar.',[['Gå till teckningen',next]])],
  ['”Ska vi dra ett streck mellan era halvor?”',()=>say('Liv','Fast vi ville ju rita ihop. Jag vill fråga vad Noor tycker först.',[['Gå till teckningen',next]])]
 ])
 function result(team){
   const detail=team?'Noor ville ha kvar trädet. Liv frågade om hon fick rita en regnbåge bredvid. Noor sa ja!':'Läraren hjälpte båda att prata till punkt. De kom överens om att låta trädet stå och rita en regnbåge tillsammans.'
   say(team?'Noor och Liv':'Läraren Kim',detail,[[team?'Låt Liv rita regnbågen':'Rita tillsammans',()=>finish(detail)]])
 }
 say('Pip','Noor vill behålla trädet och Liv vill också rita. Hur kan vi hjälpa båda?',[
  ['Fråga om en regnbåge får plats bredvid trädet.',()=>result(true)],
  ['Be en lärare hjälpa dem att prata klart.',()=>result(false)],
  ['Måla över trädet så att Liv får plats.',()=>say('Pip','Vänta! Noor sa ju att trädet var viktigt. Vi kan fråga innan vi ändrar någon annans bild.',[['Prova igen',roomTalk]])]
 ])
}
$('playNow').onclick=()=>change('malin')

const home=()=>change('home')
const missions=[
 ['Malin är ledsen','Lyssna och hämta en vuxen',()=>change('malin')],
 ['Rasten med Pip','Se samma rast från två håll',()=>{change('movie');chime([392,523,659])}],
 ['Bråk i bildsalen','Hjälp Noor och Liv att samsas',enterRoom],
 ['Lek på skolgården','Gunga och bjud med en kompis',()=>change('yard')]
]
const completed=new Set()
function missionList(){
 if(mode!=='home')change('home')
 player.root.visible=true
 tale.title(t,w,h);renderer.render(game,camera)
 panel('<small>Solskolan</small><h1 id="heading">Pips uppdrag</h1>',[
  ...missions.map(([name,detail,go])=>[name,go]),['Pips knep',practice.menu],['Till spelmenyn',home]])
 const cards=$('content').querySelectorAll(':scope > button')
 const tips=cards[missions.length],next=missions.findIndex((_,j)=>!completed.has(j))
 tips.id='pips';tips.dataset.read='Pips knep'
 if(practice.progress)tips.textContent+=' '+practice.progress+'/3'
 missions.forEach(([name,detail],i)=>{
  cards[i].id=['malinStart','storyStart','classroom','playground'][i]
  cards[i].className='mission'
  if(i===next)cards[i].classList.add('next')
  cards[i].dataset.read=name;cards[i].dataset.detail=detail
  cards[i].innerHTML='<span class="num">'+(completed.has(i)?'✓':i+1)+'</span><span>'+name+'<em>'+detail+'</em></span><i>›</i>'
  if(completed.has(i))cards[i].setAttribute('aria-label',name+', klart. Spela igen')
 })
 $('content').querySelector('.mission.next')?.focus({preventScroll:true})
}
$('missions').onclick=missionList
const visit=malinQuest({cast,game,tale,kids,p,player,camera,renderer,setGoal,say:(...args)=>say(...args),panel,guide,close,home,list:missionList,complete:()=>completed.add(0),chime,guard})

const practice=pipPractice({$,say:(...args)=>say(...args),panel,home,showPip:()=>change('coach'),play:i=>{
 if(i===1)enterRoom()
 else change(i===0?'movie':'malin')
}})
const learn=practice.learn
$('teacher').onclick=teacher
$('movie').querySelector('.home-button').onclick=home
$('beMaja').onclick=()=>{
 change('story')
 step(0);view(.8);ui();renderer.render(game,camera)
 say('Pip','Jag trodde först att du ville vara själv. Nu förstår jag. Vill du gå till rastvärden Kim? Jag följer med. Du kan prata eller visa en mening.',[
 ['Gå till Kim med Pip',guide],['Jag vill styra själv',close],['Till spelmenyn',home]
 ])
}
function teacher(){
 const actions=[['Visa rasten för klassen',()=>change('movie')]]
 if(window===window.top){
  if(/^https?:$/.test(location.protocol))actions.push(['Hämta affisch och lärarkort',()=>{location.href=location.pathname.replace(/(index\.html|\/)?$/,'').replace(/\/$/,'')+'/for-skolor/'}])
  else actions.push(['Skriv ut lärarkort',()=>window.print()])
 }
 actions.push(['Öva på bråk i bildsalen',enterRoom],['Tillbaka',home])
 panel('<small>Klassrummet · 10 minuter</small><h1 id="heading">Vad hörde Leo?</h1><p class="guideText">Prata om figurerna. Barn får passa och behöver aldrig berätta något privat inför klassen.</p><p class="guideText"><b>1. Titta · 3 min</b>Se Leos sida och pausa. Vad såg han? Vad gissade han? Byt till Maja. Vad fick ni veta nu?</p><p class="guideText"><b>2. Om orden fastnar · 3 min</b>Spela som Maja och gå till Kim. Visa hur Maja kan be om hjälp utan att prata. Vilka vuxna finns på er skola?</p><p class="guideText"><b>3. Vem får rita? · 4 min</b>Välj Pips uppdrag och sedan Bråk i bildsalen. Lyssna på Noor och Liv. Vad kan Pip fråga innan någon ritar på bilden?</p><p class="guideText"><b>Efter lektionen</b>Erbjud enskilt samtal. Vuxna har ansvar för tryggheten. Följ skolans rutiner om ett barn behöver stöd.</p>',actions)
}
function storyGoal(){return plot===0?tale.kim.root.position:leo.root.position}
function storyHeading(){
 setGoal(plot,plot?'Prata med Leo':'Hitta Kim',plot?'Leo':'Kim',2)
}
function storyGuide(){
 panel('<small>Du är Maja</small><h1 id="heading">'+(plot?'Prata med Leo':'Hitta rastvärden')+'</h1><p>'+(plot?'Leo är vid gungorna. Du kan välja vad du vill säga till honom.':'Kim har en gul väst och står framför skolan. Pip följer med dig.')+'</p>',[['Spring dit',guide],['Gå direkt till samtalet',storyTalk],['Jag styr själv',close],['Se båda sidor igen',()=>change('movie')]])
}
function storyTalk(){
 if(dist(p,storyGoal())>3){
  let dest=storyGoal()
  p.set(dest.x-.75,0,dest.z+1.66)
  moveX=moveZ=vy=0
  step(0)
 }
 for(let o of occluders)o.obj.visible=true
 const adult=!plot,v=storyGoal(),a=adult?-.19:-.85
 const who=adult?tale.kim:leo
 who.root.rotation.y=a
 const d=(adult?1.32:1)*(mobile?2.99:3.26)
 camera.position.set(v.x+sin(a)*d,adult?2.44:1.88,v.z+cos(a)*d)
 camera.lookAt(v.x,(adult?1.22:.94)-(h<615?.23:0),v.z)
 maja.root.visible=false;renderer.render(game,camera)
 const next=()=>{plot=1;storyHeading();guide();reader.objective()}
 const finish=(invited)=>{completed.add(1);return panel('<small>Rasten · två perspektiv</small><h1 id="heading">'+(invited?'En ny inbjudan':'En stund i lugn och ro')+'</h1><p>'+(invited?'Leo väntade på Majas svar. Kim kommer att fråga hur rasten blev.':'Leo lyssnade när Maja ville ha en paus. Kim finns kvar och följer upp.')+'</p><p>Vad kunde Leo ha gjort för att få höra Majas svar från början?</p>',[['Prova ett annat slut',storyTalk],['Öva på att vänta med Pip',()=>learn(0)],['Till spelmenyn',home]])}
 const kimAnswers=how=>{
   say('Kim · rastvärd',how==='ask'?'Ja, självklart. Vi går undan en stund. Vad skulle du vilja ha hjälp med?':'Tack för att du visade mig. Vi kan gå undan en stund. Vad skulle du vilja ha hjälp med?',[
     ['”Jag vill prata med Leo.”',()=>say('Kim · rastvärd','Vi kan börja med att fråga vad Leo hörde. Jag stannar här och kollar hur det går efteråt.',[['Gå till Leo med Pip',next]])],
     ['”Jag vill helst stanna här lite.”',()=>say('Kim · rastvärd','Det går bra. Vi kan sitta här tillsammans. Jag hjälper dig även om du inte vill prata med Leo.',[['Jag stannar hos Kim',()=>{completed.add(1);return panel('<small>Rasten · ett annat slut</small><h1 id="heading">Maja får ta sin tid</h1><p>Kim stannar kvar med Maja. De bestämmer att Kim ska möta henne även på nästa rast.</p><p>Hur märkte Maja att Kim lyssnade?</p>',[['Prova att prata med Leo',next],['Till spelmenyn',home]])}],['Nu vill jag träffa Leo',next]])]
   ])
 }
 if(adult)return say('Kim · rastvärd','Hej Maja. Jag har tid. Vill du prata, eller är det lättare att visa mig något?',[
    ['”Kan jag prata med dig en stund?”',()=>kimAnswers('ask')],
    ['Visa en mening i spelet',()=>panel('<h1 id="heading">Majas mening</h1><p class="cardQuote">”Hej! Jag känner mig ensam i skolan. Kan du hjälpa mig att hitta någon att vara med?”</p><p>Bara Kim i berättelsen får se den. Ingenting skickas.</p>',[['Visa för Kim i spelet',()=>kimAnswers('card')],['Välj igen',storyTalk]],true)]
 ])
 const invite=()=>say('Leo','Jag trodde att du ville vara själv. Nästa gång ska jag vänta på ditt svar. Vill du leka nu?',[
   ['”Ja, om jag också får välja lek.”',()=>say('Leo','Gärna! Vi väljer tillsammans. Jag väntar här.',[['Avsluta rasten',()=>finish(true)]])],
   ['”Inte just nu. Fråga mig gärna igen sen.”',()=>say('Leo','Okej. Tack för att du sa till. Vi ses efter lunchen!', [['Avsluta rasten',()=>finish(false)]])]
 ])
 say('Leo','Hej Maja! Jag såg dig vid bänken. Vad hände?',[
   ['”Hörde du vad jag sa?”',()=>say('Leo','Nej, jag sprang nog för fort. Vad sa du?', [['”Jag frågade om jag fick följa med.”',invite]])],
   ['”Jag blev ledsen när du sprang.”',invite]
 ])
}

function close(){focus=null;if(mode==='coach')return home();guard.silence();player.root.visible=mode==='yard'||mode==='malin'||mode==='home';maja.root.visible=true;modal.close();hud.hidden=mode!=='malin'&&mode!=='yard'&&mode!=='story'&&mode!=='room';resetInput();document.activeElement?.blur()}
// Keep the last question in memory if a child closes a conversation by mistake.
// On return the mission sets up its camera again, then we show that same choice.
function panel(html,buttons,speech=false){
 const inConversation=speech&&(
  mode==='malin'||mode==='room'||
  (mode==='story'&&!maja.root.visible)||(mode==='yard'&&near?.target)
 )
 if(inConversation&&interrupted){
  html=interrupted.html;buttons=interrupted.buttons;interrupted=null
 }
 function dismiss(){
  if(inConversation)interrupted={html,buttons}
  close()
 }
 modal.oncancel=e=>{e.preventDefault();dismiss()}
 guard.silence();resetInput();hud.hidden=true;$('toast').hidden=true
 modal.className=speech?'speech':''
 let a=$('content');a.innerHTML=html
 for(let [i,[text,fn]] of buttons.entries()){
  let b=document.createElement('button');b.textContent=text;b.onclick=fn
  // Quotation marks mean that the player says this aloud.
  const said=/^Pip (?:säger|frågar) (”.*”)$/.exec(text)
  if(said){b.textContent=said[1];b.dataset.read=text}
  if(text.startsWith('”Kan jag prata med dig'))b.dataset.read='Säg '+text
  if(i===0&&(!speech||buttons.length===1))b.className='primary'
  a.append(b)
 }
 guard.controls(a,speech,dismiss)
 const effects=a.querySelector('.effects')
 effects.setAttribute('aria-pressed',String(!mute))
 effects.onclick=()=>{
  mute=!mute;effects.setAttribute('aria-pressed',String(!mute))
  audio();chime([659,880])
 }
 if(!modal.open)modal.showModal()
 a.querySelector(':scope > button').focus({preventScroll:true});a.scrollTop=0
}
function guide(){
 close()
 if(riding!==-1)leave()
 path=[]
 auto=true
}
function quests(){
 if(mode==='malin')return visit.showSteps()
 if(mode==='room')return panel('<small>Pips uppdrag</small><h1 id="heading">'+roomTags[lesson]+'</h1><p>Två klasskompisar har börjat bråka om sin bild. Hjälp dem att lyssna på varandra.</p>',[['Spring dit',guide],['Gå direkt till samtalet',roomTalk],['Tillbaka',close]])
 if(mode==='story')return storyGuide()
 let html=svg('star')+'<small>Solskolan · '+xp[stage]+' av 100 XP</small><h1 id="heading">Rastens uppdrag</h1>'
 for(let i=0;i<3;i++)html+='<div class="row '+(stage===i?'active':'')+'"><span>'+(stage>i?'✓':i+1)+'</span>'+titles[i]+'<b>+'+(xp[i+1]-xp[i])+' XP</b></div>'
 let options=[['Tillbaka till rasten',close]]
 if(stage<3&&riding===-1)options.unshift(['Spring till uppdraget',guide])
 if(stage===3)options.push([wear?'Ta av manteln':'Ta på manteln',()=>{wear=!wear;updateHud();close()}])
 if(riding<0)options.push(['Gå till löparbanan',()=>{
   close();p.set(startingLine.x,0,startingLine.z)
   yaw=angle=PI/2;pitch=.241;moveX=moveZ=vy=0
   chime([392,523])
 }])
 panel(html+'<p>'+info[stage]+'</p>',options)
}
function pause(){
 if(mode==='malin')return visit.pause()
 if(mode==='room')return roomMenu()
 if(mode==='story')return panel('<small>Du är Maja</small><h1 id="heading">Paus</h1>',[['Fortsätt',close],['Visa uppdraget',storyGuide],['Så spelar du',help],['Till spelmenyn',home]])
 panel(svg('heart')+'<small>Rasten är pausad</small><h1 id="heading">Skolkompis</h1><p>Du är Pip, den gula kompisen. Spring till utropstecknet eller tryck på det för att få hjälp att hitta vägen.</p>',[
  ['Fortsätt leka',close],['Gå in i bildsalen',enterRoom],['Rastens uppdrag',quests],['Så spelar du',help],['Till spelmenyn',home],['Börja om',()=>panel('<h1 id="heading">Ny rast?</h1><p>Uppdragen och dina XP börjar om.</p>',[['Behåll min rast',pause],['Ja, börja om',()=>{stage=0;wear=true;restore();close()}]])]
 ])
}
function help(){
 const tip=light?'Tryck på utropstecknet för att springa till uppdraget.':'Dra i bilden för att titta runt. Tryck på ett utropstecken för att springa dit. När du står nära någon kan du trycka på knappen som dyker upp eller på E.'
 panel('<h1 id="heading">Så spelar du</h1><p>Spring med WASD, piltangenterna eller styrspaken. Hoppa med mellanslag eller pilknappen.</p><p>'+tip+'</p><p>Prova att gunga eller spring in i bollen för att sparka den!</p><small>Framsteg sparas bara under spelet</small>',[['Tillbaka',pause]])
}
$('pause').onclick=pause;$('steps').onclick=quests;$('quest').onclick=approach
// The player is Pip everywhere except in Maja's story. Say so in every conversation.
const say=(name,text,choices)=>{
 const me=mode==='story'?'Maja':'Pip',own=name===me||name.startsWith(me+' · ')
 const talks=choices.length>1&&choices.every(([line])=>line.includes('”'))
 panel((own?'<small class="you">Det här är du</small>':'')+'<h1 id="heading" data-who="'+name.split(' · ')[0]+'" data-me="'+me+'">'+name+'</h1><p>'+text+'</p>'+
  (talks?'<div class="pickReply" data-read="Vad vill du säga?">Du är '+me+'. Vad säger du?</div>':''),choices,true)
}
function meetMaja(){
 const decide=()=>say('Maja','Vet du vad? Jag vill gärna gunga. Kan vi göra det ihop?',[
   ['”Ja! Jag tar den blå gungan.”',()=>{close();earn()}],
   ['”Vill du sitta här en stund först?”',()=>say('Maja','Tack för att du frågar. Jag är redo nu. Vi kan ta det lugnt i början.',[['”Vi gungar i din takt.”',()=>{close();earn()}]])]
 ])
 const story=()=>say('Maja','Jag frågade om någon ville gunga med mig, men alla sprang till planen. Jag blev så ledsen.',[
   ['”Det låter ensamt. Vad vill du göra nu?”',decide],
   ['”Ska vi gå till planen och fråga igen?”',()=>say('Maja','Jag vill helst vara här en stund. Kan du stanna hos mig?', [['”Ja, jag stannar. Vad vill du göra?”',decide]])]
 ])
 say('Maja','Hej Pip … jag trodde det skulle bli en rolig rast.',[
  ['”Jag ser att du är ledsen. Vill du berätta?”',story],
  ['”Ska vi försöka tänka på något roligt?”',()=>say('Maja','Kanske sen. Jag skulle vilja att någon lyssnade först.',[['”Jag lyssnar. Vad hände?”',story]])]
 ])
}
function meetLeo(){
 const end=()=>{
  earn()
  const finish=()=>{close();chime([523,784,1047],.04,.37);toast('+40 XP  ·  Kompismanteln är din!')}
  panel(svg('star')+'<small>3 av 3 uppdrag · 100 XP</small><h1 id="heading">Vilken kompis!</h1><p>Du lyssnade på Maja, gungade med henne och bjöd med Leo. Nu har Pip fått kompismanteln!</p><p>Vem skulle du vilja bjuda med på nästa rast?</p>',[['Lek vidare med manteln',finish],['Öva på att hämta hjälp med Pip',()=>learn(2)],['Visa mina uppdrag',()=>{player.root.visible=true;quests()}]])
 }

 const ask=()=>say('Leo','Ja, gärna! Jag skulle vilja spela något där alla får röra bollen. Har du någon idé?',[
   ['”Vi kan stå i en ring och passa till varandra.”',()=>say('Leo','Kul! Jag frågar Maja om hon vill vara med. Tack för att du frågade mig!', [['”Vi ses på planen!”',end]])],
   ['”Vad brukar du själv gilla att leka?”',()=>say('Leo','Bollkull! Vi kan börja med att fråga Maja vad hon tycker.',[['”Jag följer med!”',end]])]
 ])
 say('Leo','Jag har stått här hela rasten. Det är svårt att gå fram när alla redan leker.',[
   ['”Vill du leka med mig och Maja?”',ask],
   ['”Häng med, vi ska spela fotboll!”',()=>say('Leo','Jag vill gärna vara med, men får jag vara med och välja lek också?', [['”Absolut. Vad är du sugen på?”',ask]])]
 ])
}
function talk(i){
 // A close-up keeps the classmate visible above the dialogue on small screens.
 let k=kids[i].root,v=k.position
 focus=v
 let a=i===0&&stage===0?.28:i===1?-.52:k.rotation.y
 k.rotation.y=a
 const range=mobile?2.72:h<540?3.77:2.99
 player.root.visible=false
 camera.position.set(v.x+sin(a)*range,1.81,v.z+cos(a)*range)
 camera.lookAt(v.x,mobile?.99:h<540?.68:1.04,v.z)
 renderer.render(game,camera)

 if(i===0&&stage===0)return meetMaja()
 if(i===1&&stage===2)return meetLeo()
 const hints=[stage===3?'Tack för att du lyssnade, Pip! Ska vi passa bollen?':'Jag sitter på den gröna gungan. Den blå är ledig!',stage===3?'Jag är glad att du frågade!':'Visst är det fint här på Solskolan?', 'Vet du att du kan trycka på utropstecknet för att springa dit?', 'Man kan hoppa från gungan! Prova med hoppknappen.', 'Om någon säger nej får man fråga om de vill göra något annat.', 'Min favoritlek är att hoppa hage. Vad gillar du?']
 say(['Maja','Leo','Noor','Lo','Ali','Liv'][i],hints[i],[['”Vi ses!”',close]])
}
function leave(){
 if(riding<0)return
 let idx=riding;riding=-1
 p.set(seats[idx],1.09,swingZ+2.09);vy=2.7;moveZ=2.8;moveX=0;angle=0;pitch=.241
 chime([490,710])
}
function jump(){
 if(modal.open)return
 if(riding>=0)return leave()
 if(p.y<.001){vy=6.7;chime([350,537],.033,.136)}
}
function ride(i){
 riding=i;rideTime=0;angle=0;vy=moveX=moveZ=0;yaw=0;pitch=.21;chime([440,660])
}
function interact(){
 if(modal.open)return
 if(riding>=0)return leave()
 if(!near)return
 auto=false
 if(near.type==='door')return enterRoom()
 if(near.type==='exit')return goOut()
 if(mode==='malin')return visit.talk()
 if(mode==='room')return roomTalk()
 if(mode==='story')return storyTalk()
 if(near.type==='kid')talk(near.i);else ride(near.i)
}
$('act').onclick=interact;$('leap').onpointerdown=e=>{e.preventDefault();jump()}
$('leap').onclick=e=>{if(e.detail===0)jump()}
function approach(){
 if(near?.target)return interact()
 if(goal()&&!auto)guide()
}
$('mark').onclick=approach
const movement=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft']
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 // Let the browser cancel only the topmost dialog, even when help overlays a conversation.
 if(e.key==='Escape'&&e.repeat){e.preventDefault();return}
 if($('safe').open||modal.open||mode==='home'||mode==='coach')return
 if(e.key==='Escape'){
  e.preventDefault()
  if(mode==='movie')$('freeze').click()
  else pause()
  return
 }
 if(mode==='movie')return
 if(e.code==='KeyP'){if(!e.repeat)pause();return}
 if(e.code==='Space'){
  if(e.target.matches?.('button:focus-visible'))return
  e.preventDefault()
  if(!e.repeat)jump()
 }
 if(e.code==='KeyE'&&!e.repeat){if(near||riding>=0)interact();else approach()}
 if(movement.includes(e.code)){e.preventDefault();keys[e.code]=1;auto=false}
})
addEventListener('keyup',e=>delete keys[e.code])
addEventListener('blur',resetInput)
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()})
// The walking destination can be in front of the visible person or drawing.
function targetPoint(){
 if(mode!=='room')return goal()
 if(lesson<2)return room.actors[lesson+1].root.position
 if(lesson===3&&light)return roomBoard
 return (lesson===3?room.display:room.sheet).position
}
function screenPoint(o,height){
 if(light)return renderer.mark(o,height)
 project.set(o.x,height,o.z).project(camera)
 if(Math.abs(project.z)>1)return null
 return [w*(1+project.x)/2,h*(1-project.y)/2]
}
function targetHeight(){
 if(mode==='room'&&lesson>=2)return targetPoint().y+(lesson===3?1.24:.3)
 if(mode==='malin'&&visit.adult()||mode==='story'&&!plot)return 2.55
 return 2.26
}
function onCharacter(x,y){
 if(hud.hidden||riding>=0)return false
 const o=targetPoint()
 if(!o)return false
 const drawing=mode==='room'&&lesson>=2,swing=mode==='yard'&&stage===1
 const top=screenPoint(o,swing?3.2:targetHeight())
 const bottom=screenPoint(o,drawing?o.y-(lesson===3?1.24:.38):0)
 if(!top||!bottom)return false
 const height=Math.abs(bottom[1]-top[1])
 const half=drawing?Math.max(52,height):Math.max(32,height*.48)
 return Math.abs(x-(top[0]+bottom[0])/2)<half&&Math.abs(y-(top[1]+bottom[1])/2)<Math.max(32,height/2+12)
}
world.onpointerdown=e=>{
 if(drag||e.button!==0||hud.hidden)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,tap:onCharacter(e.clientX,e.clientY)}
 world.setPointerCapture(e.pointerId)
}
world.onpointerup=e=>{
 if(drag?.id===e.pointerId&&drag.tap&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)approach()
}
world.onpointermove=e=>{
 if(!drag){world.style.cursor=onCharacter(e.clientX,e.clientY)?'pointer':'';return}
 if(drag.id!==e.pointerId)return
 if(drag.tap&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return
 drag.tap=false
 if(light)return
 yaw-=(e.clientX-drag.x)*.006
 pitch=clamp(pitch+(e.clientY-drag.y)*.003,.094,.72)
 drag.x=e.clientX;drag.y=e.clientY
}
world.onlostpointercapture=()=>{drag=null;world.style.cursor=''}
function joystick(e){
 if(padId!==e.pointerId)return
 let b=$('pad').getBoundingClientRect(),x=e.clientX-b.x-b.width/2,z=e.clientY-b.y-b.height/2
 let d=Math.max(34,Math.hypot(x,z));stickX=x/d;stickZ=z/d
 $('pad').firstElementChild.style.transform='translate('+stickX*34+'px,'+stickZ*34+'px)'
}
$('pad').onpointerdown=e=>{padId=e.pointerId;$('pad').setPointerCapture(e.pointerId);auto=false;joystick(e)}
$('pad').onpointermove=joystick
$('pad').onlostpointercapture=e=>{if(e.pointerId===padId){padId=null;stickX=stickZ=0;$('pad').firstElementChild.style.transform=''}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const lerp=(a,b,r)=>a+(b-a)*r
function goal(){return mode==='malin'?visit.goal():mode==='room'?roomSpots[lesson]:mode==='story'?storyGoal():stage===0?maja.root.position:stage===1?{x:seats[0],y:0,z:swingZ}:stage===2?leo.root.position:null}
function hit(x,z,y=0){
 if(mode==='room')return room.hit(x,z)
 if(Math.abs(x)>bounds.side-.6||z<bounds.front+.76||z>bounds.back-.55)return true
 for(let b of obstacles)if(b.h>y&&Math.abs(x-b.x)<b.w+.405&&Math.abs(z-b.z)<b.d+.407)return true
 return false
}
// Breadth-first routes for tapping the quest badge, including detours around furniture.
let path=[]
function route(){
 const end=goal()
 path=[]
 if(!end)return
 const queue=[{x:p.x,z:p.z,i:0,j:0}],seen=new Set([0])
 for(let q=0;q<queue.length;q++){
  const a=queue[q]
  if(dist(a,end)<1.17){
   for(let b=a;b.prev;b=b.prev)path.push(b)
   path.reverse()
   return
  }
  for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
   const i=a.i+di,j=a.j+dj,key=i*1000+j
   if(seen.has(key))continue
   const x=a.x+.41*di,z=a.z+.41*dj
   if(hit(x,z)||hit(x,a.z)||hit(a.x,z))continue
   seen.add(key);queue.push({x,z,i,j,prev:a})
  }
 }
}
function walk(dt){
 if(light)yaw=0
 let x=stickX+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 let z=stickZ+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp))
 let n=Math.max(Math.hypot(x,z),1)
 let dx=(x*cos(yaw)-z*sin(yaw))/n,dz=(z*cos(yaw)+x*sin(yaw))/n
 if(auto&&goal()){
  if(!path.length)route()
  while(path.length&&dist(p,path[0])<.194)path.shift()
  const dest=path[0]||goal(),d=dist(p,dest)
  if(dist(p,goal())<(stage===1?1.57:1.98)||d<.01){auto=false;path=[]}
  else{
   dx=(dest.x-p.x)/d;dz=(dest.z-p.z)/d
   if(!light&&!drag)yaw+=delta(yaw,Math.atan2(goal().x-p.x,p.z-goal().z)+(stage===1?-.14:stage===2?-.65:-.49)*clamp((4-dist(goal(),p))/1.7,0,1))*Math.min(1,dt*7)
  }
 }else path=[]
 let a=1-Math.exp(-dt*17)
 moveX=lerp(moveX,dx*5.45,a);moveZ=lerp(moveZ,dz*5.45,a)
 speed=Math.min(1,Math.hypot(moveX,moveZ)/5.45)
 if(speed>.068)angle+=delta(angle,Math.atan2(moveX,moveZ))*Math.min(1,dt*16)
 vy-=dt*17.6;p.y+=vy*dt
 if(p.y<0){if(vy<-5)chime([152],.022,.119);p.y=0;vy=0}
 if(!hit(p.x+moveX*dt,p.z))p.x+=moveX*dt
 if(!hit(p.x,p.z+moveZ*dt))p.z+=moveZ*dt
 for(let kid of mode==='malin'?[...kids,visit.malin,tale.kim]:mode==='room'?[]:mode==='story'?[...kids.slice(1),tale.kim]:kids){
  let k=kid.root.position,d=dist(p,k)
  if(d<.75&&d>0){
    let x=k.x+.75*(p.x-k.x)/d,z=k.z+.75*(p.z-k.z)/d
    if(!hit(x,z)){p.x=x;p.z=z}
  }
 }
 if(speed>.07||p.y>.05)idle=0;else idle+=dt
}
function kick(dt){
 const b=ball.position
 scoreWait-=dt
 if(dist(p,b)<.844&&Math.abs(p.y-b.y)<.69&&speed>.14&&riding===-1){
   const a=Math.atan2(b.x-p.x,b.z-p.z)
   ballVel.set(sin(a)*(5+speed*3),2.37,cos(a)*(5+speed*3))
   chime([141],.042,.118)
 }
 if(scoreWait<=0&&b.z>-4.7&&b.z<-1.7&&((b.x>10.5&&b.x+dt*ballVel.x<=10.5)||(b.x<19&&b.x+dt*ballVel.x>=19))){
    scoreWait=3;toast('Mål! Snygg spark!');chime([392,494,587,784])
 }
 ballVel.y-=14*dt
 if(hit(b.x+ballVel.x*dt,b.z))ballVel.x*=-.61
 if(hit(b.x,b.z+ballVel.z*dt))ballVel.z*=-.61
 b.addScaledVector(ballVel,dt)
 if(b.y<.316){b.y=.316;ballVel.y=ballVel.y<-.85?-ballVel.y*.49:0}
 ballVel.x*=Math.exp(-dt*1.038);ballVel.z*=Math.exp(-dt*1.038)
 ball.rotation.x+=ballVel.z*dt*3;ball.rotation.z-=ballVel.x*dt*3
 ballShadow.position.set(b.x,.035,b.z)
}
function animateFriends(dt){
 let m=maja.root.position,mode='sad'
 if(stage===1||stage===2){
   const seat=swings[1]
   if(dist(m,{x:seats[1],z:swingZ})>1.36&&m.y<.05){
     const x=seats[1]-m.x,z=m.x<3.62?1.98-m.z:swingZ-m.z,d=Math.hypot(x,z)
     m.x+=dt*3.4*x/d;m.z+=dt*3.4*z/d;maja.root.rotation.y=Math.atan2(x,z)
     mode='run'
   }else{
    seat.seat.getWorldPosition(m);m.y-=.50;mode='sit';maja.root.rotation.y=0
    maja.root.rotation.x=seat.pivot.rotation.x*.54
   }
 }else if(stage===3){
   maja.root.rotation.x=0;mode='wave';m.y=0
   if(m.x<11.22){
    let a=Math.atan2(11.25-m.x,-1.18-m.z)
    m.x+=dt*3.19*sin(a);m.z+=dt*3.19*cos(a);mode='run';maja.root.rotation.y=a
   }else {maja.root.rotation.y=-.59;mode='stand'}
 }
 for(let [i,k] of kids.entries()){
  let pos=k.root.position
  if(i===2||i===5){
    pos.x=places[i][0]+sin(t*.72+i)*1.57
    pos.z=places[i][1]+cos(t*.72+i)*.94
    k.root.rotation.y=Math.atan2(1.57*cos(t*.72+i),-.94*sin(t*.72+i))
  }else if(i>0||mode==='sad'||stage===3&&mode!=='run'){
    let a=dist(p,pos)<4?Math.atan2(p.x-pos.x,p.z-pos.z):i===0&&stage===3?-.63:places[i][2]
    k.root.rotation.y+=delta(k.root.rotation.y,a)*dt*6
  }
  k.pose(t+i*1.5,i===0?mode:i===2||i===5?'run':i===1&&stage===2||i===3?'wave':'stand')
  k.shadow.position.set(pos.x,.026,pos.z)
 }
 if(stage===1&&riding===0&&mode==='sit'){
   together+=dt
   if(together>4.5)earn()
 }
}
let lastPad=-1
const notes=[392,440,494,523,587,659,784,659,587,523,494,440,392]
function playPads(){
 const pad=p.x<-15&&p.y<.06?musicPads.findIndex(v=>dist(p,v)<.59):-1
 if(pad>=0&&pad!==lastPad&&!auto)chime([notes[pad]],.045,.39)
 lastPad=pad
}
function step(dt){
 t+=dt
 if(mode==='room'){walk(dt);room.animate(t,p,angle,speed,vy,lesson,dt);return}
 if(riding!==-1)rideTime+=dt
 swings.forEach(({pivot,seat,shadow},i)=>{
   let amplitude=riding===i?Math.min(1,rideTime*.47)*.76:0
   if(i===1&&(stage===1||stage===2))amplitude=.47
   let target=amplitude*sin(2.07*t+i*.71)
   pivot.rotation.x=lerp(pivot.rotation.x,target,1-Math.exp(-dt*10))
   seat.rotation.x=-pivot.rotation.x*.32
   shadow.position.z=swingZ-sin(pivot.rotation.x)*2.58
 })
 if(mode==='yard')animateFriends(dt)
 if(mode==='malin')visit.animate(dt,t)
 if(riding<0)walk(dt)
 else{
   let s=swings[riding]
   s.seat.getWorldPosition(p);p.y-=.058;speed=0
 }
 if(mode==='yard')playPads()
 player.root.rotation.set(riding<0?0:swings[riding].pivot.rotation.x*.81,angle,0,'YXZ')
 player.pose(t,speed,vy,p.y>.028&&riding<0,riding>=0,!near&&idle%7.5>1.25&&idle%7.5<2.87)
 groundShadow.position.set(p.x,.032,p.z);contact.position.set(p.x,.034,p.z)
 groundShadow.material.opacity=.37/(1+p.y*.92);contact.material.opacity=.39*Math.max(0,1-p.y*4)
 if(mode==='story')tale.follow(t,dt,p,angle,speed,plot)
 else tale.life(t)
 kick(dt)
}
const project=new T.Vector3()
function view(dt){
 if(light)yaw=0
 if(mode==='room')return room.view(camera,w,h,yaw,pitch)
 const centerZ=riding>=0?swingZ:p.z, centerY=riding>=0?1.83:1.04+Math.max(0,p.y-.15)*.37
 let distance=riding>=0?(mobile?8.26:6.63):mobile?6.07:5.76
 const height=riding>=0?1.68:mobile?2.54:2.386
 // Avoid aiming through the school wall and tree trunks.
 let lean=0
 for(let b of obstacles){
  if(b.h<3.6)continue
  let dx=b.x-p.x,dz=b.z-centerZ,d=-dx*sin(yaw)+dz*cos(yaw)
  if(d>0&&d<distance+2&&Math.abs(dx*cos(yaw)+dz*sin(yaw))<2.72){
   lean=Math.max(lean,Math.min(1,(distance+2-d)*.61))
  }
 }
 const wall=cos(yaw)<0?Math.max(.62,(centerZ-bounds.front-.21)/-cos(yaw)):20
 distance=Math.min(distance,wall)
 camDist=wall<camDist?distance:lerp(camDist,distance,1-Math.exp(-dt*6))
 const y=height-Math.min(.96,lean*.96)
 camera.position.set((riding>=0?5.3:p.x)-sin(yaw)*camDist,centerY+y,centerZ+cos(yaw)*camDist)
 let down=Math.atan2(y,camDist)-(riding>=0?.074:mobile?.148:.15)+pitch-.241
 camera.rotation.order='YXZ';camera.rotation.set(-down,-yaw,0)
 camera.updateMatrixWorld()
 // Only hide props between the camera and Pip, never a swing being used.
 for(let o of occluders){
   if(o.edge){
     // Hide the fence behind Pip when the chase camera crosses it.
     o.obj.visible=camera.position[o.edge]*Math.sign(o.boundary)<Math.abs(o.boundary)-.18
     continue
   }
   let blocked=false
   for(let i=o.frame?-3:0;i<=(o.frame?3:0);i++){
     let dx=o.x+i*.776-p.x,dz=o.z-p.z
     let d=-dx*sin(yaw)+dz*cos(yaw),side=Math.abs(dx*cos(yaw)+dz*sin(yaw))
     if(d>.14&&d<camDist+.36&&side<o.radius)blocked=true
     if(o.crown&&d>camDist*.54&&d<camDist+1.15&&side<o.crown*.79)blocked=true
   }
   o.obj.visible=!blocked||Boolean(o.frame&&riding>=0)
   if(o.frame)maja.root.visible=o.obj.visible||!(stage===1||stage===2)||maja.root.position.y<.05
 }
}
function ui(){
 near=null
 const consider=(type,i,v,text,target,r=2.28)=>{
  let d=dist(p,v)
  if(d<r&&(!near||target||!near.target&&near.d>d))near={type,i,d,text,target}
 }
 if(mode==='room'){
  consider('room',0,goal(),roomTags[lesson],true,2.13)
  consider('exit',0,{x:1.89,z:10},'Gå ut på skolgården',false,2.12)
 }else if(mode==='story'){
  consider('story',0,goal(),plot?'Prata med Leo':'Prata med Kim',true,2.4)
 }else if(mode==='malin'){
  consider('malin',0,goal(),visit.adult()?'Prata med Kim':'Prata med Malin',true,2.4)
 }else if(riding===-1){
  consider('door',0,{x:0,z:-11.82},'Gå in i bildsalen',false,2.55)
  for(let i=0;i<kids.length;i++){
    if(i===0&&(stage===1||stage===2))continue
    consider('kid',i,kids[i].root.position,'Prata med '+['Maja','Leo','Noor','Lo','Ali','Liv'][i],stage===0&&i===0||stage===2&&i===1)
  }
  for(let i=0;i<2;i++){
    if(i===1&&(stage===1||stage===2))continue
    consider('ride',i,{x:seats[i],z:swingZ},stage===1?'Gunga med Maja':'Gunga',i===0&&stage===1,2.13)
  }
 }
 // A tap on a goal includes the conversation or boarding the swing.
 // Keep unrelated nearby actions separate so they never replace the goal.
 const waiting=riding===0&&stage===1
 $('swingWait').toggleAttribute('hidden',!waiting)
 if(waiting){
  const progress=$('swingWait')
  const label=together>0?'Vi gungar!':'Vänta på Maja'
  if(progress.firstElementChild.textContent!==label)progress.firstElementChild.textContent=label
  progress.style.setProperty('--swung',Math.min(100,together/4.5*100)+'%')
 }
 const name=riding>=0?'Hoppa av':near?.target?null:near?.text
 $('act').toggleAttribute('hidden',!name)
 if(name&&$('act').dataset.action!==name){$('act').innerHTML='<kbd>E</kbd>'+name;$('act').dataset.action=name}
 const o=targetPoint(),marker=$('mark')
 const objective=$('objective')
 const action=interrupted?'Fortsätt prata':near?.target?near.text:objective.dataset.goal
 if(objective.textContent!==action)objective.textContent=action
 $('quest').toggleAttribute('hidden',!o||waiting)
 $('quest').classList.toggle('moving',auto)
 if(marker.toggleAttribute('hidden',!o||riding>=0||!!near?.target))return
 const top=screenPoint(o,targetHeight())
 const dx=o.x-p.x,dz=o.z-p.z
 const r=dx*cos(yaw)+dz*sin(yaw)
 let [x,y]=top||[r>0?w:0,h*.48]
 // Keep the entire label tappable, even for an off-screen goal.
 const edge=marker.offsetWidth/2+6
 const minY=$('steps').getBoundingClientRect().bottom+marker.offsetHeight+6
 const padTop=$('pad').getBoundingClientRect().top||h
 const maxY=Math.max(minY,Math.min(padTop,$('actions').getBoundingClientRect().top)-12)
 let side=x<0?'left':x>w?'right':y<minY-6?'up':y>maxY?'down':''
 if(side==='left'||side==='right')y=h*.44
 if(side==='up'&&y>minY-100){
  // When the label would cover a face, move it next to the target.
  const right=x<w/2
  x+=(right?1:-1)*(edge+(mode==='room'&&lesson===3?75:35))
  side=right?'left':'right'
 }
 if(marker.dataset.side!==side)marker.dataset.side=side
 x=clamp(x,edge+8,w-edge-8)
 y=clamp(y,minY,maxY)
 marker.style.transform='translate3d('+x+'px,'+y+'px,0)'
}
let last=performance.now()
function frame(now){
 requestAnimationFrame(frame)
 let dt=clamp((now-last)/1000,0,.146);last=now
 if($('safe').open)return
 if(mode==='coach'){
  t+=dt;tale.coach(t,w,h);renderer.render(game,camera);return
 }
 if(modal.open)return
 if(mode==='home'||mode==='movie'){
  t+=dt
  if(mode==='home')tale.title(t,w,h)
  else tale.movie(dt,w,h)
  renderer.render(game,camera)
  return
 }
 const guidedVisit=auto
 const steps=Math.max(1,Math.ceil(dt*70))
 for(let i=0;i<steps;i++)step(dt/steps)
 view(dt);ui()
 if(guidedVisit&&near?.target)return interact()
 renderer.render(mode==='room'?room.scene:game,camera)
}
function begin(){
 change('home');tale.title(0,w,h);renderer.render(game,camera)
 $('start').remove()
 requestAnimationFrame(frame)
}
if(light)renderer.loaded.then(begin).catch(()=>window.pipRetry())
else begin()
