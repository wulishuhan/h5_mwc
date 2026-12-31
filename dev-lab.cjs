const fs=require('node:fs')
const {demonstrateLaw}=require('./boss-show.cjs')
module.exports=function buildLab(html){
 const read=f=>fs.readFileSync(f,'utf8')
 const marker='requestAnimationFrame(frame)',i=html.lastIndexOf(marker)
 const start=html.indexOf('<main>'),end=html.indexOf('</main>')+7
 if(i<end||start<0||end<start)throw Error('Missing game preview hooks')
 const template=read('dev-lab.html').replace('GAME_CANVAS',()=>html.slice(start,end))
 // All game modules, including startup migration, use a volatile profile.
 const code=html.slice(end,i).replaceAll('window.localStorage','window.labStorage')
 const result=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>夜灯录 · 开发图鉴</title><style>${read('dev-lab.css')}</style></head>
 <body>${template}<script>window.labStorage={getItem:()=>null,setItem(){}}</script>
 ${code}
 ${demonstrateLaw.toString()}
 ${read('dev-lab.js')}
 ${html.slice(i+marker.length)}`
 fs.writeFileSync('dist/DevLab.html',result)
}
