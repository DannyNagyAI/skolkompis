const fs=require('fs'), esbuild=require('esbuild')
const get=f=>fs.readFileSync(f,'utf8')
const font=f=> 'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource'+f).toString('base64')
const js=esbuild.buildSync({entryPoints:['src/game.js'],bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const css=(get('src/style.css')+'\n'+get('src/menu.css')+'\n'+get('src/reader.css')+'\n'+get('src/play.css')).replace('nunitoFont',font('-variable/nunito/files/nunito-latin-wght-normal.woff2')).replace('fredokaFont',font('/fredoka/files/fredoka-latin-600-normal.woff2'))
const lic=['three','@fontsource/fredoka','@fontsource-variable/nunito'].map(s=>get('node_modules/'+s+'/LICENSE')).join('\n')
const recordings=JSON.parse(get('voice/clips.json'))
const available=Object.fromEntries(get('voice/manus.txt').trim().split('\n').map(line=>{
 const name=recordings[line]
 if(!name)throw Error('Missing audio for '+line)
 return [line,fs.readFileSync('voice/mp3/'+name).toString('base64')]
}))
// Lines with their own actor. The key is "Pip|text", so the same words can have several voices.
for(const [key,name] of Object.entries(JSON.parse(get('voice/roles.json'))))available[key]=fs.readFileSync('voice/mp3/'+name).toString('base64')
const template=get('src/base.html').replace('<main id="hud">',()=>get('src/menu.html')+'<main id="hud" hidden>').replace('<head>','<head>\n<meta name="referrer" content="no-referrer">').replace('STYLE',()=>css).replace('LICENSES',()=>lic)
fs.mkdirSync('dist',{recursive:true})
const names=['yard','actors','home','room']
const art=Object.fromEntries(names.map(n=>[n,'data:image/webp;base64,'+fs.readFileSync('lite/'+n+'.webp').toString('base64')]))
const data=(id,map)=>'<script type="application/json" id="'+id+'">'+JSON.stringify(map).replaceAll('<','\\u003c')+'</script>'
const html=(clips,images,code)=>template.replace('<script>SCRIPT</script>',()=>data('pipAudioBank',clips)+data('lightArt',images)+code)
const icon='data:image/png;base64,'+fs.readFileSync('bilder/ikon.png').toString('base64')
fs.writeFileSync('Skolkompis.html',html(available,art,'<script>'+js+'</script>').replace('href="ikon.png"',()=>'href="'+icon+'"').replace('<link rel="apple-touch-icon" href="apple-touch-icon.png">\n',''))
// Keep the first response small. Load the same fixed audio packs for all players.
const index={},packs=[{}]
let bytes=0
for(const [line,clip] of Object.entries(available)){
 if(line.startsWith('Pip|Hej, jag är Pip!')){index[line]=clip;continue}
 if(bytes+clip.length>870000){packs.push({});bytes=0}
 index[line]=packs.length-1
 packs.at(-1)[line]=clip
 bytes+=clip.length
}
const prefix='<script>if(location.pathname.endsWith("/pip")){const base=document.createElement("base");base.href=location.pathname+"/";document.head.appendChild(base)}</script>'
fs.writeFileSync('dist/game.js',js)
packs.forEach((v,i)=>fs.writeFileSync('dist/tal-'+i+'.json',JSON.stringify(v)))
for(const n of names)fs.copyFileSync('lite/'+n+'.webp','dist/'+n+'.webp')
fs.writeFileSync('dist/index.html',html(index,Object.fromEntries(names.map(n=>[n,n+'.webp'])),prefix+'<script src="game.js" onerror="pipRetry()"></script>'))
fs.cpSync('bilder','dist',{recursive:true})
fs.cpSync('school','dist/for-skolor',{recursive:true})
