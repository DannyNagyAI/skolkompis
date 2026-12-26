// Fixed Swedish clips, stored inside the game. No reader input or text leaves the page.
const normalize=s=>s.replace(/[”"↶✓›]/g,'').replace(/\s+/g,' ').replace(/\s+([.!?])/g,'$1').trim()
const symbol=(name)=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const speaker=symbol('voiceIcon'),pause=symbol('pauseIcon'),replay=symbol('againIcon')
const play='<span aria-hidden="true" class="listenTriangle"></span>'
const fromButton=b=>b.dataset.read || normalize(b.textContent)
// who picks that person's recording. Without one, the narrator reads the line.
const cue=(el,text=el.textContent,who='')=>({el,text:normalize(text),who})
const isSaid=b=>b.textContent.trim().startsWith('”')

export function createReader($){
 const bank=$('pipAudioBank')
 const clips=new Map(Object.entries(JSON.parse(bank.textContent)).map(([k,v])=>[normalize(k),v]))
 bank.remove()
 const keyFor=({who,text})=>who&&clips.has(who+'|'+normalize(text))?who+'|'+normalize(text):normalize(text)
 const pending=new Map()
 let waitId=0
 function fetchPack(id){
  if(!pending.has(id)){
   const task=fetch('tal-'+id+'.json',{credentials:'same-origin'}).then(response=>{
    if(!response.ok)throw Error('Ljud')
    return response.json()
   }).then(pack=>{
    for(const [key,data] of Object.entries(pack))clips.set(normalize(key),data)
   }).catch(err=>{pending.delete(id);throw err})
   pending.set(id,task)
  }
  return pending.get(id)
 }
 const packs=[...new Set([...clips.values()].filter(Number.isInteger))]
 // No game decisions or support actions are reported to the host.
 setTimeout(async()=>{
  for(const id of packs)await fetchPack(id).catch(()=>{})
 },150)
 const audio=new Audio()
 audio.preload='auto'
 audio.preservesPitch=true
 const toggle=$('voiceToggle'),notice=$('voiceNotice')
 let run=null,automatic=true,rate=1,timeout
 const words=b=>b?.querySelector('.readLabel')
 function showToggle(){
  toggle.setAttribute('aria-pressed',String(automatic))
  toggle.setAttribute('aria-label',automatic?'Stäng av automatisk uppläsning':'Spela med uppläsning')
  toggle.querySelector('span').textContent=automatic?'Tal på':'Tal av'
 }
 function paint(r,state){
  const b=r.button
  if(!b)return
  b.dataset.voice=state
  if(b===toggle)return
  const txt=state==='playing'?'Pausa':state==='paused'?'Fortsätt':state==='error'?'Prova igen':b.dataset.label||'Lyssna'
  const icon=state==='playing'?pause:state==='paused'?play:speaker
  if(words(b))b.setAttribute('aria-label',txt==='Lyssna'?'Lyssna på allt':txt)
  if(b.classList.contains('hearAnswer')){
   b.innerHTML=icon
   b.setAttribute('aria-label',(state==='playing'?'Pausa':'Lyssna på')+' svar '+b.dataset.number)
   b.setAttribute('aria-pressed',String(state==='playing'))
  }else if(words(b)){
   b.querySelector('.readIcon').innerHTML=icon
   words(b).textContent=txt
  }else b.textContent=txt
 }
 function highlight(r,el){
  if(r.el===el)return
  r.el?.classList.remove('voiced')
  r.el=el
  if(el){
   el.classList.add('voiced')
   const area=el.closest('article')
   if(area&&area.scrollHeight>area.clientHeight+1){
    const bounds=area.getBoundingClientRect(),line=el.getBoundingClientRect()
    if(line.bottom>bounds.bottom-10||line.top<bounds.top+12){
      area.scrollTop+=line.top-bounds.top-area.clientHeight*.36
    }
   }
  }
 }
 function update(){
  const r=run
  if(!r)return
  const time=audio.currentTime
  let idx=r.cues.length-1
  while(idx>0&&time<r.cues[idx].start)idx--
  const item=r.cues[idx]
  highlight(r,item.el)
  if(r.track)r.track.style.setProperty('--played',(100*Math.min(1,time/r.duration))+'%')
  r.options.tick?.(idx,Math.min(1,Math.max(0,(time-item.start)/item.seconds)))
 }
 function stop(reason='idle'){
  waitId++
  const r=run
  if(!r)return
  run=null
  audio.onended=audio.onerror=audio.ontimeupdate=audio.onplaying=null
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
  URL.revokeObjectURL(r.url)
  clearInterval(r.timer)
  highlight(r,null)
  paint(r,reason)
  r.track?.style.removeProperty('--played')
  if(reason==='ended')r.options.end?.()
  else r.options.stop?.()
 }
 function fail(r){
  if(run!==r)return
  const here=r.button?.closest('article')||notice
  stop('error')
  const n=here===notice?notice:document.createElement('p')
  n.className='audioError'
  n.setAttribute('role','status')
  n.textContent='Ljudet kunde inte starta. Tryck på Lyssna för att försöka igen.'
  n.hidden=false
  if(here!==notice){here.querySelector('.audioError')?.remove();here.prepend(n)}
  clearTimeout(timeout)
  timeout=setTimeout(()=>{if(n===notice)n.hidden=true;else n.remove()},5500)
 }
 function resume(){
  const r=run
  if(!r)return
  audio.playbackRate=rate
  paint(r,'playing')
  const p=audio.play()
  p?.catch(()=>{if(run===r&&!r.paused)fail(r)})
 }
 function togglePause(){
  if(!run)return
  run.paused=!run.paused
  if(run.paused){audio.pause();paint(run,'paused')}
  else resume()
  return run.paused
 }
 function start(items,button,options={}){
  if(run&&run.button===button&&!options.restart){togglePause();return}
  stop()
  notice.hidden=true
  button?.closest('article')?.querySelector('.audioError')?.remove()
  const missing=items.map(i=>clips.get(keyFor(i))).filter(Number.isInteger)
  if(missing.length){
   const id=waitId
   Promise.all(missing.map(fetchPack)).then(()=>{
    if(id===waitId)start(items,button,options)
   }).catch(()=>{
    if(id!==waitId)return
    notice.hidden=false;notice.textContent='Ljudet kunde inte hämtas. Tryck igen.'
    setTimeout(()=>notice.hidden=true,3200)
   })
   return
  }
  const buffers=[],cues=[]
  let duration=0
  // The encoder writes independent 56 kbps MP3 frames without headers or a bit reservoir.
  // Joining the frames yields one seekable media item per turn, including on mobile.
  for(const item of items){
   const key=keyFor(item),data=clips.get(key)
   if(!data){console.warn('Ljudklipp saknas:',key);continue}
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   const seconds=bytes.length/7000
   cues.push({...item,start:duration,seconds})
   duration+=seconds
   buffers.push(bytes)
  }
  if(!cues.length)return
  const url=URL.createObjectURL(new Blob(buffers,{type:'audio/mpeg'}))
  const r=run={button,cues,url,duration,options,track:button?.closest('.supportRow'),paused:false}
  audio.src=url
  audio.onended=()=>{if(run===r)stop('ended')}
  audio.onerror=()=>fail(r)
  audio.ontimeupdate=audio.onplaying=update
  r.timer=setInterval(update,80)
  resume();update()
 }
 function panel(article,speech){
  const top=article.querySelector('.supportRow')
  const heading=article.querySelector('h1')
  const {who='',me=''}=heading.dataset
  const choiceCue=b=>cue(b,fromButton(b),isSaid(b)?me:'')
  const bar=document.createElement('div')
  bar.className='readerBar'
  bar.setAttribute('role','group');bar.setAttribute('aria-label','Uppläsning')
  bar.id='readerOptions';bar.hidden=true
  bar.innerHTML='<button class="rewindVoice" aria-label="Läs från början">'+replay+'</button>'+
   '<button class="voiceRate"></button><button class="voiceAuto" aria-label="Läs upp automatiskt"><i aria-hidden="true"></i>Tal</button>'+
   '<button class="effects"><i aria-hidden="true"></i>Effekter</button>'
  const read=document.createElement('button'),options=document.createElement('button')
  read.className='readStory'
  read.innerHTML='<span class="readIcon">'+speaker+'</span><span class="readLabel">Lyssna</span>'
  options.className='options'
  options.setAttribute('aria-label','Ljudinställningar')
  options.setAttribute('aria-controls',bar.id)
  options.setAttribute('aria-expanded','false')
  options.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>'
  options.onclick=()=>{
   bar.hidden=!bar.hidden
   options.setAttribute('aria-expanded',String(!bar.hidden))
  }
  read.setAttribute('aria-label','Lyssna på allt')
  top.prepend(read,options)
  if(speech&&['Pip','Maja','Leo','Noor','Lo','Ali','Liv','Malin','Kim'].includes(who)&&(heading.textContent===who||who==='Kim')){
   top.prepend(heading)
   top.classList.add('speaking')
  }
  top.after(bar)
  const speed=bar.querySelector('.voiceRate'),auto=bar.querySelector('.voiceAuto')
  const all=()=>{
   const entries=[]
   const name=heading.textContent
   if(!speech||!['Pip','Maja','Leo','Noor','Liv','Malin','Kim · rastvärd','Lo','Ali','Noor och Liv','Läraren Kim'].includes(name))entries.push(cue(heading))
   for(const p of article.querySelectorAll(':scope > p:not(.audioError),:scope > .row,:scope > .pickReply')){
    if(p.classList.contains('row')){
      const clone=p.cloneNode(true)
      clone.querySelectorAll('span,b').forEach(el=>el.remove())
      entries.push(cue(p,clone.textContent))
    }else entries.push(cue(p,p.dataset.read||p.innerText,p.dataset.read?'':who))
   }
   for(const choice of article.querySelectorAll(':scope > button')){
    entries.push(choiceCue(choice))
    if(choice.dataset.detail)entries.push(cue(choice,choice.dataset.detail))
   }
   return entries
  }
  function speedLabel(){
   speed.textContent=rate===1?'1×':rate===.8?'0,8×':'1,2×'
   speed.setAttribute('aria-label','Läshastighet '+speed.textContent+'. Tryck för att ändra.')
  }
  function autoLabel(){
   auto.setAttribute('aria-pressed',String(automatic));showToggle()
  }
  speedLabel();autoLabel()
  read.onclick=()=>start(all(),read)
  bar.querySelector('.rewindVoice').onclick=()=>start(all(),read,{restart:true})
  speed.onclick=()=>{
    rate=rate===1?.8:rate===.8?1.2:1
    speedLabel()
    if(run)audio.playbackRate=rate
  }
  auto.onclick=()=>{
    automatic=!automatic;autoLabel()
    if(!automatic)stop()
    else if(run?.button!==read||run.paused)read.click()
  }
  if(speech){
   article.querySelectorAll(':scope > button').forEach((choice,i)=>{
    const preview=document.createElement('div')
    preview.className='previewAnswer'
    const b=document.createElement('button')
    b.className='hearAnswer';b.dataset.number=i+1
    paint({button:b},'idle')
    b.onclick=()=>start([choiceCue(choice)],b)
    preview.append(b);choice.after(preview)
   })
  }
  // The mission list fills in its titles and descriptions during the same click.
  if(automatic)queueMicrotask(()=>{
   if(read.isConnected&&$('modal').open&&!$('safe').open&&!document.hidden)start(all(),read,{restart:true})
  })
 }
 function welcome(){
  start([cue($('brand'),'Hej, jag är Pip! Vi övar på att vara kompisar.','Pip')],toggle,{restart:true})
 }
 function objective(){
  if(!automatic||$('hud').hidden||$('safe').open||document.hidden)return
  const title=$('objective').dataset.goal
  const hint={'Gå till Malin':'Hej, jag är Pip! Malin ser ledsen ut. Tryck på Malin så går vi dit.',
    'Hämta Kim':'Hämta rastvärden Kim i gul väst. Berätta vad du hörde.',
    'Följ med Kim':'Kim går till Malin. Följ med till bänken om du vill.',
    'Hjälp Maja':'Maja gråter vid bänken. Spring fram och fråga hur hon mår.',
    'Gunga med Maja':'Gå till den blå gungan och gunga tillsammans i några sekunder.',
    'Bjud in Leo':'Leo står vid fotbollsplanen. Fråga om han vill vara med.',
    'Hitta Kim':'Kim har en gul väst och står framför skolan. Pip följer med dig.',
    'Prata med Leo':'Leo är vid gungorna. Du kan välja vad du vill säga till honom.',
    'Lyssna på Noor':'Två klasskompisar har börjat bråka om sin bild. Hjälp dem att lyssna på varandra.',
    'Se teckningen':'Titta! Bilden hänger på tavlan.'
  }[title]
  const items=[cue($('quest'),hint||title,hint?.startsWith('Hej, jag är Pip!')?'Pip':'')]
  if(title==='Hjälp Maja'||title==='Lyssna på Noor')items.push(cue($('mark'),'Tryck på utropstecknet så springer jag dit.'))
  start(items,toggle,{restart:true})
 }
 toggle.onclick=()=>{
  automatic=!automatic
  showToggle();stop()
  if(automatic){if(!$('cover').hidden)welcome();else objective()}
 }
 showToggle()
 function support(button,items){
  button.dataset.label=button.textContent
  button.onclick=()=>start(items,button)
 }
 function scene(lines,options){
  start(lines.map(text=>cue($('subtitle'),text)),$('listenMovie'),options)
 }
 function seekScene(section,fraction){
  if(run?.button!==$('listenMovie'))return
  const part=run.cues[section]
  if(!run.paused)togglePause()
  audio.currentTime=part.start+part.seconds*Math.min(.999,fraction);update()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',()=>stop())
 return {stop:()=>stop(),panel,support,scene,seekScene,togglePause,objective,
   get automatic(){return automatic},get playing(){return !!run&&!run.paused},
   get readingScene(){return run?.button===$('listenMovie')},get paused(){return !!run?.paused}}
}
