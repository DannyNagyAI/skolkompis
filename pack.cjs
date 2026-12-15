const fs=require('node:fs')
const root='vercel/public/pip'
fs.mkdirSync(root,{recursive:true})
fs.cpSync('dist',root,{recursive:true})
const guide=root+'/for-skolor/index.html'
// Vercel projects vary in their trailing-slash handling. Resolve these even after a redirect.
let html=fs.readFileSync(guide,'utf8').replace('href="../"','href="/pip/"')
 .replace(/(src|href)="(?!https:|\/)/g,'$1="/pip/for-skolor/')
 .replace('url(nunito.woff2)','url(/pip/for-skolor/nunito.woff2)')
fs.writeFileSync(guide,html)

fs.writeFileSync('vercel/vercel.example.json',JSON.stringify({rewrites:[
 {source:'/pip',destination:'/pip/index.html'},
 {source:'/pip/for-skolor',destination:'/pip/for-skolor/index.html'}
]},null,2)+'\n')
