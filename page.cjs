const fs=require('node:fs')
const path=require('node:path')

// The HTML page is the only module manifest for both releases and simulations.
function readPage(){
 const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
 const page=read('index.html'),scripts=new Map()
 const tags=/<script\s+src=["']([\w.-]+\.js)["']\s*>\s*<\/script>/gi
 if((page.match(/<script\b/gi)||[]).length!==Array.from(page.matchAll(tags)).length)
   throw Error('Expected plain local script tags in index.html')
 const html=page.replace(tags,(_,name)=>{
   if(scripts.has(name))throw Error('Duplicate script: '+name)
   const source=read(name)
   scripts.set(name,source)
   return '<script>\n'+source+'\n</script>'
 })
 if([...scripts.keys()].at(-1)!=='game.js')throw Error('Load game.js last in index.html')
 return {html,scripts}
}

module.exports={readPage}
