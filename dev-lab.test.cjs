// Run after build. Check every demo in isolation, without touching a browser profile.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('dist/DevLab.html','utf8')
assert.ok(!src.includes('localStorage'))
const noop=()=>{}
const context=new Proxy({
 measureText:()=>({width:10}),createLinearGradient:()=>context,createRadialGradient:()=>context
},{get:(o,k)=>o[k]??noop})
function element(){
 return {append:noop,add:noop,querySelector:()=>null,replaceChildren:noop,setAttribute:noop,
   dataset:{},getContext:()=>context,value:'',style:{},getBoundingClientRect:()=>({})}
}
const nodes={}
const document={getElementById:id=>nodes[id]??=element(),querySelector:element,createElement:element,addEventListener:noop}
const env={document,requestAnimationFrame:noop,Option:function(){},matchMedia:()=>({matches:false}),history:{replaceState:noop},location:{hash:''}}
env.window=env
const ctx=vm.createContext(env)
const hook=`window.labTest={catalog,show(kind,o,i){
 tab=kind;entry=o;part=i;restart();details()
 tick(1/120);paint(1/120)
 if(player.hp<=0||mode!=='play')throw Error('Inactive preview')
}}`
for(const match of src.matchAll(/<script>([\s\S]*?)<\/script>/g)){
 vm.runInContext(match[1].replace('requestAnimationFrame(loop)\n})()',hook+'\n})()'),ctx)
}
const {catalog,show}=env.labTest
for(const [kind,list] of Object.entries(catalog)){
 let count=0
 for(const o of list){
   const n=kind==='boss'?14:kind==='buff'?3:o.id==='fan'?2:1
   for(let i=0;i<n;i++){
     try{show(kind,o,i);count++}
     catch(e){throw Error(kind+' '+o.name+' '+i,{cause:e})}
   }
 }
 console.log(kind,count,'previews passed')
}
