// Exercise the actual touch targets. Advance the game clock between taps.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 try{
  const page=await b.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/Ljudklipp saknas/.test(m.text()))errors.push(m.text())})
  await page.addInitScript(()=>{window.requestAnimationFrame=cb=>{window.frameStep=cb;return 1}})
  await page.goto((process.env.PIP_URL||'http://127.0.0.1:3000/')+'?mode=lite')
  await page.waitForFunction(()=>!document.getElementById('cover').hidden,null,{polling:100})
  await page.evaluate(()=>document.fonts.ready)
  const tick=(n=1)=>page.evaluate(n=>{
   window.clock=Math.max(window.clock||0,performance.now())
   while(n-->0&&!document.querySelector('dialog[open]'))frameStep(clock+=145)
  },n)
  const tap=async(sel,below=0)=>{
   const [x,y]=await page.evaluate(([sel,below])=>{
    const el=document.querySelector(sel)
    if(!el?.offsetWidth)throw Error('Missing '+sel+' on '+document.body.innerText)
    const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=below?r.bottom+below:r.y+r.height/2
    const hit=document.elementFromPoint(x,y)
    if(below?hit?.id!=='world':!el.contains(hit))throw Error('Blocked '+sel+' by '+hit?.id)
    return [x,y]
   },[sel,below])
   await page.touchscreen.tap(x,y)
  }
  const choose=async(i=1)=>{
   await page.waitForTimeout(290)
   await tap('#content > button:nth-of-type('+i+')')
  }
  const heading=async text=>assert.equal(await page.locator('#heading').innerText({timeout:2000}),text)
  const go=async(sel='#quest',below=0)=>{await tap(sel,below);await tick(25)}
  const size=async(width,height)=>{
   await page.setViewportSize({width,height})
   await page.evaluate(()=>dispatchEvent(new Event('resize')))
   await tick()
  }
  await tap('#missions');await tap('#playground');await tick()
  for(const [w,h] of [[320,568],[667,375],[844,390],[768,1024],[375,667]]){
   await size(w,h)
   assert.deepEqual(await page.evaluate(()=>{
    const ids=['mark','quest','steps','voiceToggle','realHelp','pause','leap','pad']
    const rects=ids.map(id=>document.getElementById(id).getBoundingClientRect())
    return ids.filter((id,i)=>{
     const a=rects[i]
     return a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight||a.height<44||
      rects.some((b,j)=>j!==i&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)
    })
   }),[],w+'x'+h)
  }
  await go('#mark',50);await heading('Maja')
  await choose();await tap('#content .close');await tick()
  await go()
  assert.match(await page.locator('#content p').innerText(),/Jag frågade/)
  await choose();await choose();await tick()
  await tap('#mark');await tick(28)
  const fraction=()=>page.evaluate(()=>parseFloat(document.querySelector('#swingWait').style.getPropertyValue('--swung')))
  const before=await fraction()
  assert(before>0&&before<100)
  await tap('#act');await tick(7);await tap('#quest');await tick(6)
  assert(await fraction()>=before)
  await tick(40)
  assert.equal(await page.locator('#objective').innerText(),'Bjud in Leo')
  await go();await heading('Leo')
  await choose();await choose();await choose();await heading('Vilken kompis!')
  await choose();await tick()
  assert.equal(await page.locator('#xp').innerText(),'100')
  assert(await page.locator('#quest').isHidden())
  await tap('#pause');await choose(2);await tick()
  await go('#mark',47);await heading('Noor')
  await choose();await choose();await tick()
  await go();await heading('Liv')
  await choose();await choose();await tick()
  await go();await heading('Pip')
  await choose();await choose();await tick(9)
  await go();await heading('Båda fick plats')
  await choose(5);await tap('#missions');await tap('#storyStart');await tick()
  await tap('#swap');await tap('#beMaja');await choose();await tick(24)
  await heading('Kim · rastvärd')
  await choose(2);await heading('Majas mening')
  await choose();await choose();await choose();await tick(20);await heading('Leo')
  await choose(2);await choose();await choose();await heading('En ny inbjudan')
  assert.deepEqual(errors,[])
  console.log('PASS touch layout, resume, swings, 100 XP, classroom, Maja and Kim')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
