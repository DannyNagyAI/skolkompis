// The support panel is independent of every scene and knows nothing about play history.
export function safety($,reset,reader){
 const dlg=$('safe'),view=$('safeView')
 let screen='start'
 const silence=reader.stop
 const lines=[
  ['Det är svårt att börja','Hej! Jag behöver prata med dig om något, men jag tycker att det är svårt att börja.'],
  ['Jag känner mig ensam','Hej! Jag känner mig ensam i skolan. Kan du hjälpa mig att hitta någon att vara med?'],
  ['Jag är orolig för en kompis','Hej! Jag har sett att någon i skolan blir illa behandlad. Jag vill berätta så att ni kan hjälpa till.']
 ]
 function end(){silence();dlg.close();view.replaceChildren();screen='start'}
 function open(page='start'){
  silence();reset();screen=page
  $('goBack').textContent=page==='start'?'‹ Spelet':'‹ Tillbaka'
  const note='<p class="note">Spelet kontaktar ingen. Krysset eller Esc stänger hjälpen och tar dig tillbaka till spelet.</p>'
  if(page==='start'){
    view.innerHTML='<h2 id="safeTitle">Hjälp på riktigt</h2><p>Du kan visa en mening för en vuxen du litar på. Du väljer själv.</p>'+lines.map(([s],i)=>'<button data-line="'+i+'">'+s+' ›</button>').join('')+
    '<p><a href="https://skolkompis.org/vem-kan-jag-prata-med" target="_blank" rel="noreferrer">Vem kan jag prata med?</a></p><button class="bris" id="brisInfo">Prata med Bris · 116 111 ›</button><p>Vid akut fara, ring <b>112</b>.</p>'+note
    $('brisInfo').onclick=()=>open('bris')
    view.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>open(Number(b.dataset.line)))
  }else if(page==='bris'){
    view.innerHTML='<h2 id="safeTitle">Prata med Bris</h2><p>Du som är under 18 kan ringa eller skicka sms till <b>116 111</b> när som helst. Det är gratis. Du kan vara anonym.</p><p>Du kan börja med ”Hej, jag vet inte hur jag ska börja. Kan du lyssna?”</p><div class="brisLinks"><a href="tel:116111">Ring 116 111</a><a href="sms:116111">Sms:a 116 111</a></div><p class="note">Knapparna öppnar telefonen eller sms-appen på en mobil. Samtal och sms kan synas i mobilen.</p><p><a href="https://www.bris.se/for-barn-och-unga/prata-med-oss/" target="_blank" rel="noreferrer">Läs mer eller chatta hos Bris</a></p><p>Vid akut fara, ring <b>112</b>.</p>'+note
  }else{
    view.innerHTML='<h2 id="safeTitle">Visa för en vuxen</h2><blockquote>”'+lines[page][1]+'”</blockquote><p>Om den första vuxna inte lyssnar, prova med en annan. Det är vuxnas ansvar att hjälpa.</p><button id="speakNote">Läs upp högt</button><button id="finishNote">Tillbaka till spelet</button>'+note
    reader.support($('speakNote'),[{el:view.querySelector('blockquote'),text:lines[page][1]}])
    $('finishNote').onclick=end
  }
  // Real-world help is private, even with automatic narration turned on in the game.
  if(typeof page!=='number'){
   const items=Array.from(view.querySelectorAll('h2, p:not(.note), button'),el=>({el,text:el.innerText||el.textContent}))
   const b=document.createElement('button')
   b.id='readHelp'
   b.textContent='Lyssna på hjälpen'
   view.querySelector('h2').after(b)
   reader.support(b,items)
  }
  if(!dlg.open)dlg.showModal()
  $('goBack').focus({preventScroll:true});view.parentElement.scrollTop=0
 }
 $('goBack').onclick=()=>screen==='start'?end():open()
 $('large').onclick=()=>{$('large').textContent=dlg.classList.toggle('big')?'Vanlig text':'Större text'}
 $('realHelp').onclick=()=>open()
 $('closeHelp').onclick=end
 dlg.oncancel=e=>{e.preventDefault();end()}
 function controls(container,speech,close){
  const row=document.createElement('div');row.className='supportRow'
  row.innerHTML='<button data-help aria-label="Jag behöver hjälp">Hjälp</button><button class="close" aria-label="Stäng">×</button>'
  row.querySelector('.close').onclick=close
  row.querySelector('[data-help]').onclick=()=>open()
  container.prepend(row)
  reader.panel(container,speech)
 }
 return {controls,silence,open,reader}
}
