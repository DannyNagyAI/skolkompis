const fs=require('fs'),esbuild=require('esbuild'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
 const page=await b.newPage({viewport:{width:1200,height:750}})
 page.on('pageerror',e=>console.log(e.message.slice(0,200)))
 const js=esbuild.buildSync({stdin:{contents:fs.readFileSync('src/game.js','utf8').replace("antialias:true,powerPreference","alpha:true,antialias:true,powerPreference")+`
 globalThis.boundsData=obstacles
 globalThis.capture=(type)=>{
   let url=()=>world.toDataURL('image/webp',.89)
   renderer.setPixelRatio(1)
   if(type==='home'){
     renderer.setSize(1380,870,false);camera.aspect=1380/870;camera.updateProjectionMatrix()
     tale.title(.8,1380,870);renderer.render(game,camera);return url()
   }
   if(type==='yard'){
     change('yard');cast.visible=false;ball.visible=ballShadow.visible=groundShadow.visible=contact.visible=false
     game.fog=null
     const ortho=new T.OrthographicCamera(-39,39,26,-26,.1,180)
     ortho.position.set(0,80,65);ortho.lookAt(0,0,5)
     renderer.setSize(3744,2496,false);renderer.render(game,ortho);return url()
   }
   if(type==='room'){
     const room1=classroom(true)
     const ortho=new T.OrthographicCamera(-11,11,9,-9,.1,180)
     ortho.position.set(0,80,62);ortho.lookAt(0,0,2)
     renderer.setSize(1760,1440,false)
     room1.view(ortho,1200,750,0,.24);room1.scene.children.find(g=>g.position.z===11).visible=false
     ortho.position.set(0,80,62);ortho.lookAt(0,0,2)
     for(const a of room1.actors)a.root.visible=false
     room1.scene.traverse(m=>{if(m.material?.transparent&&m.position.y<.1)m.visible=false})
     renderer.render(room1.scene,ortho);return url()
   }
   const scene=new T.Scene(),c=new T.OrthographicCamera(-1.26,1.26,1.26,-1.26,.1,50)
   const light=new T.DirectionalLight(0xffeed3,2.13)
   light.position.set(-12,23,9)
   scene.add(light,new T.HemisphereLight(0xfffaff,0xffd0c0,1.94))
   const atlas=document.createElement('canvas'),s=192,ctx2=atlas.getContext('2d')
   atlas.width=s*8;atlas.height=s*11
   renderer.setSize(s,s,false);renderer.setClearColor(0,0)
   c.position.set(0,4.4,10);c.lookAt(0,1,0)
   const add=(a,x,y)=>{scene.add(a.root);a.root.visible=true;renderer.render(scene,c);ctx2.drawImage(world,x*s,y*s);scene.remove(a.root)}
   player.root.scale.setScalar(1)
   for(let j=0;j<6;j++)for(let i=0;i<8;i++){
     player.cape.visible=j===5
     player.root.position.set(0,0,0);player.root.rotation.set(0,i*PI/4,0)
     player.pose(j===1?.13:j===2?.39:.44,j===1||j===2?1:0,0,j===3,j===4,j===0&&i===0)
     add(player,i,j)
   }
   for(let i=0;i<8;i++)for(let j=0;j<5;j++){
     let a=[...kids,visit.malin,tale.kim][i]
     a.root.position.set(0,0,0);a.root.rotation.set(0,0,0);a.root.scale.setScalar(1)
     a.pose(.25,['stand','sad','wave','sit','upset'][j]);add(a,i,6+j)
   }
   return atlas.toDataURL('image/webp',.93)
 }
 `,resolveDir:process.cwd()+'/src'},bundle:true,minify:true,write:false}).outputFiles[0].text
 let str=fs.readFileSync('Skolkompis.html','utf8').replace(/<script>\(\(\)=>[\s\S]+<\/script>/,()=>'<script>window.requestAnimationFrame=()=>{};'+js+'</script>')
 await page.route('http://127.0.0.1:3000/**',r=>r.fulfill({contentType:'text/html',body:str}))
 await page.goto('http://127.0.0.1:3000/?mode=3d',{timeout:90000})
 fs.writeFileSync('lite/obstacles.json',JSON.stringify(await page.evaluate(()=>boundsData)))
 for(let type of process.env.ROOM?['room']:['home','yard','room','actors']){
  const data=await page.evaluate(t=>capture(t),type)
  fs.writeFileSync('lite/'+type+'.webp',Buffer.from(data.split(',')[1],'base64'));console.log(type,data.length)
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,800));process.exit(1)})
