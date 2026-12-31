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
env.assertGallery=condition=>assert.ok(condition)
const ctx=vm.createContext(env)
const hook=`window.labTest={catalog,files(){
 for(let id=0;id<cases.length;id++){
   go('files',id,0)
   assertGallery(entry.id===id&&!$('fileBody').hidden&&$('demo').hidden)
   select(entry,1);renderSample(.6)
   assertGallery(sample.actor.ritual)
   renderSample(2.5)
   for(const level of [false,true]){
     lethalView=level;select(entry,2)
     const map=caseMap(id)
     for(const r of map.rooms.filter(r=>r.kind!=='boss')){
       const p=inspectPack(id,map,r,level)
       assertGallery(p.total>0&&p.waves.every(w=>w&&!/[a-zA-Z]/.test(w))&&!p.loot.includes('undefined'))
     }
   }
 }
 for(const id of [25,26]){
   go('boss',id,11)
   assertGallery(bossModes(id)[11]==='二阶场地连击'&&enemy.strike.chain===(id===25?'SSDS':'SSSD')&&!enemy.fury)
 }
 go('boss',0)
 assertGallery(bossModes(0)[11]==='半血弹幕')
 assertGallery($('fileBody').hidden&&!$('demo').hidden)
},rooms(){
 for(let id=0;id<50;id++){
   go('maps',id,0)
   assertGallery(!$('maps').hidden&&$('desk').hidden)
   for(let n=0;n<11;n++){
     roomAtlas.selectRoom(n)
     assertGallery(roomAtlas.current.id===n&&roomAtlas.current.scene.id===id)
     roomAtlas.render(1.13)
     roomAtlas.render(.64)
     if(n===0){
       $('mapCue').onclick()
       assertGallery(paused&&$('mapAlert').textContent.includes(roomAtlas.current.floor.design.name))
     }
   }
 }
 $('mapPause').onclick()
 assertGallery(paused)
 $('mapLayers').onclick()
 $('mapNext').onclick()
 assertGallery(roomAtlas.current.scene.id===0)
 $('mapBoss').onclick()
 assertGallery(tab==='boss'&&entry.id===0)
},overview(){
 go('acts')
 assertGallery(actCards.length===50&&$('desk').hidden)
 $('actQuery').value='穿针刃'
 $('actQuery').oninput()
 assertGallery(actCards.length===1&&actCards[0].id===35)
 $('actPause').onclick()
 assertGallery(paused)
 $('actReset').onclick()
 actCards[0].el.onclick()
 assertGallery(tab==='boss'&&entry.id===35&&!$('desk').hidden&&!paused)
 go('acts')
 assertGallery(actCards.length===1)
 go('boss',0)
},show(kind,o,i){
 tab=kind;entry=o;part=i;restart();details()
 tick(1/120);paint(1/120)
 if(kind==='item'&&o.id.startsWith('boss')&&i===1){
   for(let frame=1;frame<=100;frame++){
     tick(1/120)
     if(frame===54)paint(1/120)
   }
   if(kit.armCount!==3||kit.awaken||run.training.casts!==2)throw Error('Missing awakening')
 }
 if(kind==='buff'&&i===3){
   for(let frame=1;frame<160;frame++)tick(1/120)
   paint(1/120)
 }
 if(player.hp<=0||mode!=='play')throw Error('Inactive preview')
}}`
for(const match of src.matchAll(/<script>([\s\S]*?)<\/script>/g)){
 vm.runInContext(match[1].replace('requestAnimationFrame(loop)\n})()',hook+'\n})()'),ctx)
}
env.labTest.rooms()
console.log("550 room previews and map navigation passed")
env.labTest.overview()
const {catalog,show}=env.labTest
for(const [kind,list] of Object.entries(catalog)){
 let count=0
 if(kind==='files'){
   vm.runInContext('labTest.files()',ctx)
   console.log('50 case files, attack previews and both wave plans passed')
   continue
 }
 for(const o of list){
   const n=kind==='boss'?14:kind==='buff'?([1,3,5,9,11].includes(o.id)?4:3):o.id==='fan'||String(o.id).startsWith('boss')?2:1
   for(let i=0;i<n;i++){
     try{show(kind,o,i);count++}
     catch(e){throw Error(kind+' '+o.name+' '+i,{cause:e})}
   }
 }
 console.log(kind,count,'previews passed')
}
