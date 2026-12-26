// Short, fictional role reversals. Nothing about the child's choices leaves the round.
const practices=[
 {
 title:'Vänta på svaret',
 start:'Jag sprang iväg innan Lo hann svara! Vad kan jag säga nu?',
 choices:['”Vill du vara med, Lo?”','”Kom igen, alla andra är redan där!”'],
 right:0,
 again:'Nu fick Lo bråttom igen. Hur kan jag ge Lo tid?',
 result:'Jag väntade. Lo ville titta på. Nu står vi här ihop!',
 take:'Fråga en kompis om hen vill vara med. Stanna kvar och lyssna på svaret.'
 },
 {
 title:'Gör om och gör rätt',
 start:'Jag ritade på Alis robot utan att fråga. Nu är han ledsen.',
 choices:['”Men roboten blev ju roligare!”','”Förlåt. Vill du ha hjälp att sudda?”'],
 right:1,
 again:'Ali tyckte inte det var kul. Hur kan jag göra det bra igen?',
 result:'Ali ville rita själv. Jag hämtade ett nytt papper åt honom.',
 take:'Fråga innan du ändrar någon annans bygge, bild eller lek. Ett nej är okej.'
 },
 {
 title:'Ta hjälp av en vuxen',
 start:'Några retar Noor varje rast. Vad kan jag göra?',
 choices:['Jag måste lösa allt själv.','Jag berättar för en vuxen jag litar på.'],
 right:1,
 again:'Du behöver inte lösa det själv. En vuxen ska hjälpa till.',
 result:'Jag berättade för Kim. Nu hjälper Kim Noor.',
 take:'Tänk på en vuxen du kan gå till. Om den första inte lyssnar, berätta för en annan.'
 }
]
export function pipPractice({$,say,panel,showPip,home,play}){
 const done=new Set()
 function learn(i){
  showPip()
  const item=practices[i]
  function finish(){
    done.add(i)
    say('Prova utanför spelet',item.take,[
     [i===0?'Till rasten':i===1?'Till bildsalen':'Hjälp Malin',()=>play(i)],
     ['Välj ett annat knep',menu],
     ['Till spelmenyn',home]
    ])
  }
  function test(){
   say('Pip · '+item.title,item.start,item.choices.map((s,k)=>[s,()=>{
    if(k===item.right)say('Pip',item.result,[['Vad kan jag prova på min skola?',finish],['Till spelmenyn',home]])
    else say('Pip',item.again,[['Försök igen',test],['Välj ett annat knep',menu]])
   }]))
  }
  test()
 }
 function menu(){
  panel('<small>Öva med Pip</small><h1 id="heading">Pips kompisknep</h1><p>Ibland blir det tokigt även för mig. Vill du hjälpa mig att göra om och göra rätt?</p>',[
   ...practices.map((v,i)=>[(done.has(i)?'✓  ':'')+v.title,()=>learn(i)]),
   ['Till spelmenyn',home]
  ])
 }
 return {learn,menu,get progress(){return done.size}}
}
