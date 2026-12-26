const {chromium}=require('playwright')
const assert=require('node:assert/strict')
// Everyone who speaks in Malin's mission has their own recording. Quoted answers belong to Pip.
{
 const fs=require('node:fs'),plain=v=>v.replace(/[”"]/g,'').trim()
 const roles=new Set(Object.keys(JSON.parse(fs.readFileSync('voice/roles.json','utf8'))).map(plain))
 const source=fs.readFileSync('src/malin.js','utf8')
 for(const [,name,text] of source.matchAll(/say\('([^']+)','([^']+)'/g))assert(roles.has(plain(name.split(' · ')[0]+'|'+text)),name+': '+text)
 for(const [,text] of source.matchAll(/\['(”[^']+)',/g))assert(roles.has(plain('Pip|'+text)),text)
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 const errors=[]
 try{
 for(const mode of ['lite','3d']){
  const page=await b.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',m=>{if(/Ljudklipp saknas/.test(m.text()))errors.push(m.text())})
  await page.addInitScript(()=>{
   window.requestAnimationFrame=cb=>{window.frameStep=cb;return 1}
   const AudioEl=window.Audio
   window.Audio=function(){
    const a=window.player=new AudioEl()
    // On a software GPU, a screenshot can take longer than the entire clip.
    a.addEventListener('timeupdate',()=>{if(a.currentTime>0)window.heardIntro=true})
    return a
   }
  })
  await page.goto((process.env.PIP_URL||'http://127.0.0.1:3000/')+'?mode='+mode,{timeout:90000})
  await page.waitForFunction(()=>!document.getElementById('cover').hidden,null,{polling:100})
  await page.evaluate(()=>document.fonts.ready)
  const tick=(n=1)=>page.evaluate(n=>{
   window.clock=Math.max(window.clock||0,performance.now())
   while(n-->0&&!document.querySelector('dialog[open]'))frameStep(clock+=145)
  },n)
  const shot=async label=>{if(process.env.PIP_SHOTS)await page.screenshot({path:process.env.PIP_SHOTS+'/'+mode+label+'.jpg',quality:92})}
  const tap=async sel=>{
   const box=await page.locator(sel).first().boundingBox()
   assert(box,sel)
   await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
  }
  const choose=async i=>{
   await page.waitForTimeout(290)
   await tap('#content > button:nth-of-type('+i+')')
  }
  const heading=async text=>assert.equal(await page.locator('#heading').innerText({timeout:2500}),text)
  await shot('home')
  await tap('#playNow');await tick()
  await page.waitForFunction(()=>window.heardIntro,null,{polling:70,timeout:10000})
  await shot('yard')
  const m=await page.locator('#mark').boundingBox()
  assert(m)
  // Tap the character beneath the floating icon, outside the marker hit box.
  await page.touchscreen.tap(m.x+m.width/2,m.y+m.height+46)
  await tick(12);await shot('talk');await heading('Malin')
  assert.equal(await page.locator('#content>button').count(),2)
  await page.keyboard.press('Enter')
  assert.match(await page.locator('#content .line').innerText(),/Jag vill inte gå tillbaka/)
  assert.equal(await page.locator('.pickReply').getAttribute('data-me'),'Pip')
  assert.equal(await page.locator('.voiceAuto').isVisible(),false)
  await tap('.hearAnswer[data-number="2"]');await heading('Malin')
  // Two consecutive taps in one spot should only pick one reply.
  await page.evaluate(()=>{
   const tap=()=>document.querySelector('#content>button:last-of-type').dispatchEvent(
    new MouseEvent('click',{bubbles:true,detail:1,clientX:108,clientY:590}))
   tap();tap()
  })
  assert.match(await page.locator('#content .line').innerText(),/Jag vill helst vara kvar/)
  await choose(1);await choose(1);await choose(1)
  await tick(26);await heading('Kim · rastvärd')
  await choose(mode==='lite'?2:1);await heading('Kim · rastvärd')
  assert.equal(await page.locator('#content>button').first().innerText(),'Följ med Kim till bänken')
  await choose(1);await tick(28);await heading('Kim · rastvärd')
  await choose(1);await choose(1);await heading('En vuxen tar över')
  await choose(3);await tick()
  for(const [width,height] of [[320,568],[667,375],[1100,735]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>dispatchEvent(new Event('resize')))
   await page.waitForTimeout(100);await tick();await shot('home'+width)
  }
  await page.locator('#voiceToggle').evaluate(el=>el.click())
  await page.locator('#playNow').evaluate(el=>el.click());await tick()
  await shot('desktop')
  await page.locator('#quest').evaluate(el=>el.click());await tick(12)
  await heading('Malin')
  assert(await page.evaluate(()=>player.paused))
  await page.close()
  console.log('PASS',mode,'Malin, Kim, completion and manual narration')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
