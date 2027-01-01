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
const hook=`window.labTest={catalog,itemModes,files(){
 for(let id=0;id<cases.length;id++){
   go('files',id,0)
   assertGallery(entry.id===id&&!$('fileBody').hidden&&$('demo').hidden)
   select(entry,1);renderSample(.6)
   assertGallery(sample.actor.ritual)
   renderSample(2.5)
   for(const round of [0,1,2])for(const level of [false,true]){
     assaultView=round
     lethalView=level;select(entry,2)
     const map=caseMap(id)
     for(const r of map.rooms.filter(r=>r.kind!=='boss')){
       const p=inspectPack(id,map,r,level)
       assertGallery(p.waves.every(s=>/^(环围|扇面|夹击)/.test(s)))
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
 for(let id=0;id<50;id++)for(let round=0;round<3;round++){
   go('maps',id,0)
   $('mapRound').value=String(round)
   $('mapRound').onchange()
   const layout=caseMap(id)
   assertGallery(layout.rule.assault===round&&$('mapGoal').textContent.includes(layout.rule.bounty.label))
   assertGallery(!$('maps').hidden&&$('desk').hidden)
   for(let n=0;n<11;n++){
     roomAtlas.selectRoom(n)
     assertGallery(JSON.stringify(roomAtlas.current.doors)===JSON.stringify(layout.rooms[n].doors))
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
},timing(){
 go('item','crossbow',2)
 const from=entry
 assertGallery(action==='fire'&&itemPart({id:'boss40'})===3)
 go('item','boss40',2)
 assertGallery(action==='chain'&&itemPart(from)===1)
 const before=t
 freeze=.05
 for(let j=0;j<5;j++)tick(1/120)
 assertGallery(t===before&&frames===0)
 tick(1/120);tick(1/120)
 assertGallery(t>before)
 go('item','thorn')
 const snapshot=JSON.stringify([player.x,player.y,player.walk,player.swing,player.dash,player.gear])
 for(const [index,button] of portrait.buttons.entries()){
   button.onclick()
   const pose=gearPose(.2)
   assertGallery(inspectMotion===index)
   assertGallery(!!pose.swing===(index===2)&&!!pose.dash===(index===3))
   assertGallery(pose.moving===(index===1||index===3))
   portrait.start=elapsed-.2
   paintOutfit()
 }
 assertGallery(snapshot===JSON.stringify([player.x,player.y,player.walk,player.swing,player.dash,player.gear]))
 portrait.buttons[0].onclick()
},listen(){
 assertGallery(audio.muted)
 $('listen').onclick()
 assertGallery(audio.enabled(1)&&!audio.enabled(2))
 $('listen').onclick()
 assertGallery(audio.muted)
},show(kind,o,i){
 tab=kind;entry=o;part=i;restart();details()
 tick(1/120);paint(1/120)
 if(o.borrow){
   assertGallery(!portrait&&!player.gear.some(Boolean))
   for(const [frame,left] of [[70,2],[210,1],[355,0]]){
     for(let j=0;j<240&&frames<frame;j++)tick(1/120)
     if(frames!==frame||run.loot.borrowQueue.length!==left)throw Error(o.name+' @'+frames+' remaining '+run.loot.borrowQueue.length)
     paint(1/120)
   }
   assertGallery(run.training.moves.get(o.name)?.total>0)
   return
 }
 if(kind==='item'||kind==='combo'){
   assertGallery(!!portrait&&portrait.gear===player.gear)
   assertGallery(player.gear.filter(Boolean).sort().join()===group.slice().sort().join())
   const preset=kind==='item'&&planner.presets.find(p=>p[0]===itemModes(o.id)[i])
   if(preset)assertGallery(player.gear.join()===preset[2].join()&&o.extra.includes(preset[0]))
 }
 if(kind==='buff')assertGallery(!portrait)
 if(kind==='boss'&&i===13&&window.caseTaboos[o.id].room.onCompletion){
   const q=enemy.taboo
   for(let j=0;j<q.duration*120&&!done;j++)tick(1/120)
   if(!done||!q.safe||!q.left||enemy.taboo)throw Error('Room demonstration failed: '+q.name)
   paint(1/120)
 }
 if(kind==='boss'&&i===4){
   const style=window.spiritArt.shiftStyle(enemy.formArt)
   assertGallery(o.extra.includes(style))
   assertGallery(!!style&&!!enemy.dest)
   const {x,y}=enemy.dest
   for(let j=0;j<110;j++){
     tick(1/120)
     if(j%15===0)paint(1/120)
   }
   assertGallery(!enemy.shift&&enemy.x===x&&enemy.y===y)
 }
 if(kind==='boss'&&i<2){
   for(let j=0;j<120&&enemy.wind<.8;j++)tick(1/120)
   assertGallery(enemy.wind>=.8&&!!enemy.weaponMove)
   paint(1/120)
 }
 if(kind==='item'&&o.id.startsWith('boss')&&i===1){
   // Hit stop consumes display time. Check the echo against the combat clock.
   let expected
   for(let frame=1;frame<=180&&run.training.casts<2;frame++){
     const before=t
     tick(1/120)
     if(kit.awaken&&expected==null){
       // The gallery injects a parry before physics, other actions during control.
       expected=(action==='parry'?before:t)+.32
       assertGallery(Math.abs(expected-kit.awaken.at)<1e-6)
       paint(1/120)
     }
   }
   assertGallery(expected!=null&&t>=expected-1e-6&&t<=expected+1/120+1e-6)
   if(kit.armCount!==3||kit.awaken||run.training.casts!==2)throw Error('Missing awakening')
 }
 if(kind==='item'&&(action==='chain'||action==='fire')){
   const observed=new Set(),waves=new Set()
   for(let frame=1;frame<200;frame++){
     tick(1/120)
     if(action==='chain'&&player.swing)observed.add(player.combo)
     if(action==='fire'&&kit.release){observed.add(player.shots);waves.add(kit.release.wave)}
     if(frame%12===0)paint(1/120)
   }
   assertGallery(run.loot.main.kind===o.id&&observed.size===3)
   if(action==='fire'&&o.id==='crossbow')assertGallery(waves.size===3)
 }
 if(kind==='item'&&o.id==='spear'&&i===0){
   for(let j=0;j<130;j++)tick(1/120)
   assertGallery(run.training.moves.has('回马雷刺'))
 }
 if(kind==='item'&&i===0&&o.id.startsWith('boss')){
   for(let frame=1;frame<360&&!run.training.armDamage;frame++)tick(1/120)
   assertGallery(run.training.armDamage>0)
 }
 if(kind==='combo'){
   for(let frame=1;frame<360;frame++)tick(1/120)
   if(!run.training.moves.has(o.name))throw Error('No combo hit: '+o.name)
 }
 if(kind==='buff')assertGallery(Math.abs(player.cooldown-.84*(1-roomStat('dodge')))<1e-8)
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
console.log("1650 room previews and map navigation passed")
env.labTest.overview()
env.labTest.timing()
let voices=0
const param={setTargetAtTime:noop,setValueAtTime:noop,linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop}
env.AudioContext=class {
 state='running'
 currentTime=0
 sampleRate=8000
 createGain(){return {gain:param,connect:n=>n}}
 createDynamicsCompressor(){return {threshold:{},ratio:{},attack:{},release:{},connect:noop}}
 createBuffer(){return {getChannelData:()=>new Float32Array(64)}}
 createOscillator(){return {frequency:param,connect:noop,start(){voices++},stop:noop}}
}
env.labTest.listen()
assert.equal(voices,1)
nodes.bounds.onclick()
const {catalog,show}=env.labTest
for(const [kind,list] of Object.entries(catalog)){
 let count=0
 if(kind==='files'){
   vm.runInContext('labTest.files()',ctx)
console.log('50 case files, attack previews and three rounds at both difficulties passed')
   continue
 }
 for(const o of list){
   const n=kind==='boss'?14:kind==='buff'?([1,3,5,9,11].includes(o.id)?4:3):kind==='item'?env.labTest.itemModes(o.id).length:1
   for(let i=0;i<n;i++){
     try{show(kind,o,i);count++}
     catch(e){throw Error(kind+' '+o.name+' '+i,{cause:e})}
   }
 }
 console.log(kind,count,'previews passed')
}
