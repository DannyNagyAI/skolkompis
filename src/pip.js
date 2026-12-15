// Short, fictional role reversals. Nothing about the child's choices leaves the round.
const practices=[
 {
 title:'Vänta på svaret',
 start:'Jag ropade ”Häng med!” till Lo och sprang iväg. Oj! Jag glömde att vänta. Nu går jag tillbaka. Vad kan jag säga?',
 choices:['”Vill du vara med, Lo?” Sedan väntar jag.','”Kom igen, alla andra är redan där!”'],
 right:0,
 again:'Nu skyndade jag på Lo igen. Jag vill ju ge plats för både ja och nej. Vi testar en gång till!',
 result:'Lo svarade ”Jag tittar gärna på.” Då sa jag ”Okej, du får stå här med mig.”',
 take:'Fråga en kompis om hen vill vara med. Stanna kvar och lyssna på svaret.'
 },
 {
 title:'Gör om och gör rätt',
 start:'Jag ritade en mustasch på Alis robot utan att fråga. Han blev ledsen. Jag önskar att jag kunde sudda ut det. Vad kan jag göra?',
 choices:['”Men roboten blev ju roligare!”','”Förlåt. Jag skulle ha frågat. Kan jag hjälpa dig att fixa bilden?”'],
 right:1,
 again:'Jag tyckte det var kul. Det gjorde inte Ali. Jag kan ta ansvar för det jag gjorde.',
 result:'Ali ville rita om roboten själv. Jag hämtade ett nytt papper åt honom och lät hans teckning vara.',
 take:'Fråga innan du ändrar någon annans bygge, bild eller lek. Ett nej är okej.'
 },
 {
 title:'Ta hjälp av en vuxen',
 start:'Noor blir retad om och om igen. Jag vill hjälpa utan att någon blir rädd. Vad kan jag göra?',
 choices:['Jag måste lösa allt själv.','Jag berättar för en vuxen jag litar på.'],
 right:1,
 again:'Det är för mycket för ett barn att bära själv. Vuxna har ansvar för att det blir tryggt.',
 result:'Jag sa till Kim ”Noor blir retad. Kan du hjälpa till?” Kim tackade mig och tog hand om det.',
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
    $('pips').textContent='Pips knep '+done.size+'/3'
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
 $('pips').onclick=menu
 return learn
}
