const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const esbuild=require('esbuild')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try {
 const page=await b.newPage({viewport:{width:1080,height:675}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const js=esbuild.buildSync({stdin:{contents:fs.readFileSync('src/game.js','utf8')+`
 globalThis.testYard={
   draw(x,z,a,overhead=false){
    p.set(x,0,z);yaw=a;angle=Math.PI-a;step(0);view(2);ui()
    if(overhead){
      game.fog.density=.004;camera.position.set(0,55,43)
      camera.lookAt(0,0,6)
      for(let o of occluders)o.obj.visible=true
    }
    renderer.render(game,camera)
    game.fog.density=.017
    return world.toDataURL('image/jpeg',.94)
   },
   edges(){
    let results=[]
    for(let [x,z,key] of [[-26,3,'KeyA'],[28,2,'KeyD'],[5,18,'KeyS']]){
      p.set(x,0,z);yaw=0;moveX=moveZ=0
      keys[key]=true
      for(let i=0;i<220;i++)step(1/70)
      keys={};results.push([p.x,p.z])
    }
    return results
   },
   routes(){
    let misses=[]
    for(let [level,n] of [['yard',0],['yard',1],['yard',2],['malin',0]]){
     change(level)
     stage=n
     if(n)restore()
     for(let [x,z] of [[31,28],[-31,28],[31,-11],[-31,-11],[0,26],[28,4],[-22,6],[0,7]]){
      p.set(x,0,z);moveX=moveZ=0;guide()
      for(let i=0;i<1100&&auto;i++)step(1/70)
      ui()
      if(!near?.target)misses.push({level,n,x,z,stop:p.toArray(),near})
     }
    }
    return misses
   }
 }`,resolveDir:process.cwd()+'/src'},bundle:true,minify:true,write:false}).outputFiles[0].text
 const str=fs.readFileSync('Skolkompis.html','utf8').replace(/<script>\(\(\)=>[\s\S]+<\/script>/,()=>'<script>window.requestAnimationFrame=()=>{};'+js+'</script>')
 await page.route('http://127.0.0.1:3000/**',r=>r.fulfill({contentType:'text/html',body:str}))
 await page.goto('http://127.0.0.1:3000/?mode=3d')
 await page.evaluate(()=>document.getElementById('missions').click())
 await page.evaluate(()=>document.getElementById('playground').click())
 if(process.env.PIP_SHOTS){
  for(const [name,...args] of [['overview',0,7,0,true],['track',-9.75,14.6,Math.PI/2],['sand',-17,3.8,-.81],['corner',30,28,-.35],['start',0,7,0]]){
   const img=await page.evaluate(a=>testYard.draw(...a),args)
   fs.writeFileSync('/tmp/yard-'+name+'.jpg',Buffer.from(img.split(',')[1],'base64'))
  }
 }
 await page.evaluate(()=>document.getElementById('quest').click())
 await page.getByText('Gå till löparbanan',{exact:true}).evaluate(el=>el.click())
 assert(await page.evaluate(()=>!document.getElementById('modal').open))
 const edges=await page.evaluate(()=>testYard.edges())
 console.log('edges',edges)
 assert(edges[0][0]<-31.3&&edges[1][0]>31.3&&edges[2][1]>28.85)
 const misses=await page.evaluate(()=>testYard.routes())
 console.log('missed goals',JSON.stringify(misses))
 assert.deepEqual(misses,[]);assert.deepEqual(errors,[])
 console.log('PASS 32 routes and three expanded boundaries')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
