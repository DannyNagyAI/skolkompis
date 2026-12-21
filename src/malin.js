// The adult goes to Malin without waiting for Pip to settle the conflict.
import {child} from './people.js'
import {blob} from './art.js'

export function malinQuest({cast,game,tale,kids,p,player,camera,renderer,$,say,panel,guide,close,home,list,complete,chime,guard}){
 const malin=child(cast,6),kim=tale.kim
 malin.shadow=blob(game,-4.43,0,1.28,.8,.29)
 const bench=malin.root.position,adult=kim.root.position
 const labels=['Hitta Malin','Hämta Kim','Följ med Kim']
 const steps=['Spring till Malin vid bänken. Fråga hur hon har det.','Hämta rastvärden Kim i gul väst. Berätta vad du hörde.','Kim går till Malin. Följ med till bänken om du vill.']
 let phase=0,arrived=false
 const goal=()=>phase===1?adult:bench
 function hud(){
  $('count').textContent=['Malin är ledsen','En vuxen kan hjälpa','Tillbaka till bänken'][phase]
  const action=['Gå till Malin','Hämta Kim','Följ med Kim'][phase]
  $('quest').setAttribute('aria-label',action)
  $('mark').setAttribute('aria-label',action)
  $('objective').textContent=action
 }
 function show(active){
  malin.root.visible=malin.shadow.visible=active
  if(!active){$('mark').setAttribute('aria-label','Spring till uppdraget');return}
  phase=0;arrived=false
  bench.set(-4.43,0,2.03)
  kids[0].root.position.set(-9.45,0,-4.01)
  kids[2].root.position.set(12.3,0,-1.23);kids[5].root.position.set(7.7,0,-5.7)
  kids[0].shadow.position.set(-9.45,.026,-4.01)
  kim.root.visible=kim.shadow.visible=true
  adult.set(.13,0,-7.95)
  player.root.visible=true
  hud()
 }
 function resetKim(){
  adult.set(.13,0,-7.95);kim.root.rotation.y=-.22
  kim.shadow.position.set(.13,.026,-7.95)
 }
 function byBench(){
  adult.set(-3.04,0,2.25);arrived=true
  kim.root.rotation.y=-1.52
  kim.shadow.position.set(adult.x,.026,adult.z)
 }
 function animate(dt,t){
  if(phase===2&&!arrived){
   // Walk down the clear lane and approach from in front of the bench.
   const turning=adult.z<2.22
   const x=(turning?-.47:-3.04)-adult.x,z=2.25-adult.z,d=Math.hypot(x,z)
   const f=Math.min(1,dt*4.25/Math.max(.0001,d))
   adult.x+=f*x;adult.z+=f*z
   kim.root.rotation.y=Math.atan2(x,z)
   if(!turning&&d<.1)byBench()
  }
  kim.shadow.position.set(adult.x,.026,adult.z)
  if(phase!==2)kim.root.rotation.y=Math.atan2(p.x-adult.x,p.z-adult.z)
  kim.pose(t,phase===1?'wave':phase===2&&!arrived?'run':'stand')
  malin.root.rotation.y=arrived?1.13:Math.atan2(p.x-bench.x,p.z-bench.z)
  malin.pose(t,phase===0?'sad':'upset')
  malin.shadow.position.set(bench.x,.026,bench.z)
  for(const [i,k] of kids.entries()){
   k.shadow.position.set(k.root.position.x,.026,k.root.position.z)
   k.pose(t+i,i===1?'wave':'stand')
  }
 }
 function update(n){
  phase=n;hud();guide();guard.reader.objective();chime([392,494,587])
 }
 function showSteps(){
  panel('<small>Pips uppdrag</small><h1 id="heading">Malin är ledsen</h1>'+labels.map((v,i)=>'<div class="row '+(i===phase?'active':'')+'"><span>'+(i<phase?'✓':i+1)+'</span>'+v+'</div>').join('')+'<p>'+steps[phase]+'</p>',[
   ['Spring dit',guide],['Gå direkt till samtalet',talk],['Till uppdragslistan',list],['Tillbaka',close]])
 }
 function pause(){
  panel('<small>Pips uppdrag</small><h1 id="heading">Malin är ledsen</h1><p>'+steps[phase]+'</p>',[['Fortsätt',close],['Visa stegen',showSteps],['Till uppdragslistan',list],['Till spelmenyn',home]])
 }
 function talk(){
  const portrait=camera.aspect<.91,short=camera.aspect>1.92
  player.root.visible=false
  if(phase===2){
   byBench();kim.pose(1,'stand');malin.pose(1,'upset');malin.root.rotation.y=.77
   camera.position.set(-3.74,2.06,portrait?5.74:6.42)
   camera.lookAt(-3.74,short?.62:portrait?.95:.97,2.19)
  }else{
   const v=goal(),a=phase===0?.31:-.21
   const k=phase===0?malin:kim
   k.root.rotation.y=a;k.pose(1,phase===0?'sad':'stand')
   const d=(portrait?2.85:3.3)*(phase===0?1:1.26)
   camera.position.set(v.x+Math.sin(a)*d,phase===0?1.76:2.33,v.z+Math.cos(a)*d)
   camera.lookAt(v.x,(phase===0?.79:1.04)-(short?.3:0),v.z)
  }
  renderer.render(game,camera)
  const call=()=>say('Pip','Jag hämtar Kim. Det är en vuxens jobb att få det att sluta. Jag behöver inte gå fram till dem som retas.',[['Spring till Kim',()=>update(1)],['Jag vill styra själv',()=>{phase=1;hud();close();guard.reader.objective()}]])
  const hear=()=>say('Malin','Några ropar elaka saker efter mig varje rast. Nu är jag rädd. Kan du hämta Kim?',[
    ['”Ja. Jag går till Kim nu.”',call],
    ['”Jag ska säga åt dem själv!”',()=>say('Pip','Jag vill hjälpa till direkt. Men det kan bli otryggt. Jag går till en vuxen som kan hjälpa Malin.',[['Hämta Kim',()=>update(1)]])]
  ])
  if(phase===0)return say('Malin','Jag vill inte gå tillbaka till planen …',[
   ['Vill du berätta? Jag lyssnar.',hear],
   ['Vill du gå en sväng med mig?',()=>say('Malin','Jag vill helst vara kvar här. Kan du lyssna en stund?', [['”Ja, jag stannar här.”',hear]])]
  ],'Vad vill du säga?')
  const tell=()=>say('Kim · rastvärd','Tack för att du berättar. Jag går till Malin nu. Jag tar hand om det här. Du får gärna följa med.',[
    ['Följ med Kim till bänken',()=>update(2)],['Gå direkt till bänken',()=>{phase=2;hud();talk()}]
  ])
  if(phase===1)return say('Pip','Här är Kim. Vad kan jag säga så att Kim förstår vad som händer?',[
    ['”Malin är rädd. Några retar henne varje rast. Hon är vid bänken.”',tell],
    ['”Något har hänt. Kan du följa med?”',()=>say('Kim · rastvärd','Ja, jag följer med. Du behöver inte ha alla ord. Var behövs jag?', [['”Vid bänken. Malin blir retad.”',tell]])]
  ])
  const done=()=>{
    complete();chime([392,523,659,784])
    panel('<small>Uppdrag klart</small><h1 id="heading">En vuxen tar över</h1><p>Pip lyssnade och hämtade Kim. Malin fick välja om Pip skulle stanna.</p><p>Vem kan du hämta på din skola? Om den första vuxna inte lyssnar, gå till en annan.</p>',[
      ['Till uppdragslistan',list],['Jag vill veta mer om Bris',()=>guard.open('bris')],['Till spelmenyn',home]])
  }
  const goodbye=()=>say('Pip','Självklart. Jag går en bit bort. Vi ses senare, Malin.', [['Avsluta uppdraget',done]])
  const space=()=>say('Malin','Tack, Pip. Jag vill gärna prata själv med Kim nu.',[
   ['”Okej, jag ger er lite plats.”',goodbye],
   ['”Vill du att jag väntar en bit bort?”',()=>say('Malin','Ja tack. Jag kan komma till dig när jag är klar.',[['Jag väntar vid gungorna',done]])]
  ])
  say('Kim · rastvärd','Malin, det är inte ditt fel. Vi går undan och pratar. Jag ska se till att det slutar och kolla hur du har det nästa rast.',[['Vill du att jag stannar?',space]])
 }
 return {show,resetKim,hud,goal,animate,showSteps,talk,pause,malin,adult:()=>phase===1}
}
