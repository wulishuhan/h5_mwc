const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readPage}=require('./page.cjs')
const {createSimulation}=require('./simulation.cjs')

const {env:{window:w}}=createSimulation(()=>.5)
const first=w.createStageData(),second=w.createStageData()
first.arms[0].cut=0
assert.ok(second.arms[0].cut>0)
assert.equal(first.stages.length,first.finishers.length)
assert.equal(first.stages.length,first.sequences.length)

const gear=w.createGearCatalog(w.bossArms)
assert.equal(gear.hauntPairs.length,w.bossArms.length)
assert.ok(!gear.regularIds.some(id=>/^(boss|seal)/.test(id)))
for(const [a,b] of gear.recipes){
 assert.ok(gear.relicData[a],a)
 assert.ok(gear.relicData[b],b)
}

const {signatureZones,marked}=w.createStrikeZones({})
const origin={x:0,y:0}
const [ring]=signatureZones({pattern:'sand'},origin,origin)
for(const [x,hit] of [[47,false],[48,true],[188,true],[189,false]])
 assert.equal(marked(ring,{x,y:0}),hit)
const [lane]=signatureZones({pattern:'river'},origin,origin)
assert.ok(marked(lane,{x:90,y:34}))
assert.ok(!marked(lane,{x:90,y:-35}))

const writes=[]
const audio=w.createSound({read:()=>1,save:(key,value)=>writes.push([key,value])})
assert.equal(audio.muted,true)
audio.unlock()
audio.setMute()
assert.equal(audio.muted,false)
audio.setMute()
assert.deepEqual(writes,[['nightlamp.mute',0],['nightlamp.mute',1]])

// Exercise the actual scheduler without relying on speakers or wall time.
{
 const {env:{window:audioWindow}}=createSimulation(()=>.5)
 const starts=[],stops=[],prefs=new Map()
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}}
 const node=()=>({gain:{...param},frequency:{...param},Q:{},connect(dest){return dest},
   start(t){starts.push(t)},stop(t){stops.push(t)}})
 let ctx
 audioWindow.AudioContext=class {
   constructor(){ctx=this;this.currentTime=0;this.sampleRate=8000;this.state='running'}
   createGain(){return node()}
   createDynamicsCompressor(){return {connect(){},threshold:{},ratio:{},attack:{},release:{}}}
   createOscillator(){return node()}
   createBufferSource(){return node()}
   createBiquadFilter(){return node()}
   createBuffer(){return {getChannelData:()=>new Float32Array(64)}}
 }
 const opts={read:k=>prefs.get(k)||0,save:(k,v)=>prefs.set(k,v)}
 const mix=audioWindow.createSound(opts)
 mix.tick('home')
 assert.equal(starts.length,0)
 mix.unlock()
 mix.tick('home')
 const notes=starts.length
 assert.ok(notes>0)
 mix.tick('home')
 assert.equal(starts.length,notes,'a rendered frame cannot repeat a scheduled beat')
 mix.toggle(2)
 ctx.currentTime=2
 mix.tick('boss')
 assert.equal(starts.length,notes)
 mix.signal(0,true)
 assert.ok(starts.length>notes)
 mix.toggle(2);mix.toggle(1)
 assert.ok(!mix.enabled(1)&&mix.enabled(2))
 assert.equal(audioWindow.createSound(opts).enabled(1),false)
 const count=starts.length
 mix.cue(39,true);mix.hit('cut',true,false)
 mix.unfold({kind:'gate',n:3})
 assert.equal(starts.length,count)
 mix.tick('map')
 assert.ok(starts.length>count)
 mix.toggle(1)
 mix.hit('cut',false,false)
 const light=starts.length
 mix.hit('cut',false,false)
 assert.equal(starts.length,light,'limit crowd hits')
 mix.hit('finisher',true,false)
 assert.ok(starts.length>light,'heavy hit may override light')
 for(const f of audioWindow.spiritArt.forms){
   for(const live of [false,true]){
     const before=starts.length
     mix.cue(f.id,live)
     assert.ok(starts.length>before,'missing cue '+f.id)
   }
   ctx.currentTime+=3
   mix.tick('domain',f.id);mix.unfold(f)
   mix.tick('law',f.id,{left:2,cue:true,verb:()=>'鸣斩'})
 }
 assert.ok(starts.length===stops.length&&starts.every((s,i)=>Number.isFinite(s)&&stops[i]>s))
 console.log('Audio unlock, independent preferences, scene scheduling and 50 domain cues passed')
}

// Boot the actual inline scripts without injecting simulation hooks.
const {html,scripts}=readPage()
const inline=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])
assert.equal(inline.length,scripts.size)
const hud={getContext:()=>({scale(){}})}
let frames=0
const page={window:{},document:{querySelector:()=>hud},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>frames++}
for(const source of inline)vm.runInNewContext(source,page)
assert.equal(frames,1)
assert.equal(page.window.test,undefined)
assert.equal(page.window.arena,undefined)
console.log('Module boundaries and offline page startup passed')
{
 const {spirits,deck}=w.spiritBuffs
 for(const shuffle of [a=>a,a=>a.reverse()]){
   const draw=deck(shuffle)
   assert.equal(new Set(draw).size,spirits.length)
   const first=[draw.pop(),draw.pop()]
   assert.ok(first.some(o=>['echo','edge','orbit'].includes(o.effect)))
   assert.ok(first.some(o=>o.stats.move===24||o.stats.reach===45))
 }
 const powers=new Set(spirits.map(o=>o.effect).filter(Boolean))
 const hits=[],p={x:0,y:0,angle:0,combo:3}
 const enemies=[-35,43,83,125].map(x=>({x,y:0,hp:300,kind:'minion'}))
 const fx=w.createSpiritFX({powers,targets:()=>enemies,blocked:()=>false,wall:()=>false,
   move:(b,x,y)=>{b.x+=x;b.y+=y},hit:(b,n,h,name)=>hits.push({b,n,h,name})})
 fx.slash(p,1.45);fx.land(p,{x:-64,y:0});fx.volley(p)
 for(let i=0;i<5;i++)fx.slay({x:0,y:0})
 for(let i=0;i<155;i++)fx.update(1/120,p)
 for(const name of ['斩邪','踏雾','鬼手','引魂火','借影','葬花','斩灯','灵息'])
   assert.ok(hits.some(hit=>hit.name===name),name)
 assert.ok(enemies[0].x>-35&&enemies[3].x===125)
 assert.ok(hits.every(({n,h})=>n>0&&Number.isFinite(h)))
 for(const name of ['斩邪','借影','斩灯','灵息']){
   const victims=hits.filter(h=>h.name===name).map(h=>h.b)
   assert.equal(victims.length,new Set(victims).size,name)
 }
 const blocked=w.createSpiritFX({powers,targets:()=>enemies,blocked:()=>true,wall:()=>true,
   move:assert.fail,hit:assert.fail})
 blocked.slash(p,1);blocked.land(p,{x:30,y:0});blocked.volley(p)
 for(let i=0;i<75;i++)blocked.update(1/60,p)
 console.log('Stacked spirit damage, pull distance, wall blocking and one-hit limits passed')
}
{
 const {spirits,route,stats,add,upgrade,key}=w.spiritBuffs
 for(const shuffle of [a=>a,a=>a.reverse()]){
   const bag=route(shuffle),counts=new Map()
   while(bag.length){
     const id=bag.pop().kind
     counts.set(id,(counts.get(id)||0)+1)
     if(bag.length===4)assert.equal(Math.max(...counts.values()),3)
   }
   assert.deepEqual([...counts.values()].sort(),[1,3,3,3])
 }
 for(const o of spirits){
   const levels=new Map(),values=stats()
   for(let rank=1;rank<=3;rank++){
     const next=upgrade(o,levels)
     assert.equal(next.rank,rank)
     if(rank===3)assert.notEqual(next.name,o.name)
     levels.set(key(o),rank)
     add(values,next.stats)
     if(o.kind===1)assert.equal(values.reach,[0,45,75,100][rank])
   }
 }
 const domains=new Set(),patterns=new Set(),sizes=new Set()
 for(const formArt of w.spiritArt.forms){
   const a={formArt,y:150},base=w.bossAspects.stature(a)
   const awake=w.bossAspects.stature({...a,rage:true})
   const north=w.bossAspects.stature({...a,rage:true,y:60})
   assert.ok(awake.w>base.w&&awake.h>base.h)
   assert.ok(north.w===awake.w&&north.h>=awake.h*.79)
   assert.ok(awake.radius>=16&&awake.radius<=39&&awake.radius===north.radius)
   sizes.add([base.w,base.h].join('/'))
 }
 assert.equal(sizes.size,50)
 // Record geometry without colors so a palette swap cannot count as a new body.
 const silhouettes=new Set()
 function record(a){
   let depth=0
   const shapes=[]
   function emit(...args){
     assert.ok(args.every(Number.isFinite),'invalid joint in case '+a.formArt.id)
     shapes.push(args)
   }
   const ctx={save(){depth++},restore(){depth--},fillRect:emit,translate:emit,rotate:emit,scale:emit}
   w.bossAspects.draw(ctx,a,1.3)
   assert.equal(depth,0)
   assert.ok(shapes.length>30)
   return JSON.stringify(shapes)
 }
 for(const formArt of w.spiritArt.forms){
   const a={formArt,x:100,y:100,angle:0}
   const base=record(a)
   silhouettes.add(base)
   assert.ok(base!==record({...a,rage:true}),'phase geometry '+formArt.id)
   const wind=record({...a,wind:.9}),hit=record({...a,swing:1})
   assert.ok(wind!==hit)
   record({...a,angle:Math.PI,moving:true,walk:21,rage:true,strike:{age:.5,wind:.7}})
 }
 assert.equal(silhouettes.size,50)
 assert.equal(w.bossAspects.rows.length,50)
 for(const f of w.spiritArt.forms){
   const domain=w.createGhostDomain(f),player={x:240,y:151}
   domains.add(domain.kind)
   const style=w.bossAspects.rows[f.id],geometry=[]
   for(const [beat,key] of [...style.score].entries()){
     const marks=[]
     w.bossAspects.shape(key,{x:221,y:144},{x:110,y:99},{x:150,y:120},beat,(x,y,r)=>{
       assert.ok([x,y,r].every(Number.isFinite)&&r>0)
       marks.push([x,y,r])
     })
     geometry.push(marks)
   }
   patterns.add(JSON.stringify(geometry))
   const attack=domain.cast(player,()=>false)
   let hits=0,ended=false
   const api={player,hurt(){hits++},sound(){}}
   attack.update(.6,api)
   assert.ok(attack.pose.wind>0&&attack.pose.strike===0)
   assert.equal(hits,0)
   player.x=15;player.y=55
   attack.update(.4,api)
   assert.ok(attack.pose.wind===0&&attack.pose.strike>0)
   assert.equal(hits,0,'locked target moved during warning')
   for(let i=0;i<500&&!ended;i++)ended=attack.update(1/120,api)
   assert.ok(ended)
   assert.equal(hits,['gate','hand'].includes(domain.kind)?2:1,'one hit per pulse')
 }
 assert.equal(domains.size,12)
 assert.equal(patterns.size,50)
 console.log('All spirit evolutions, guaranteed third drop, 50 domains and locked impacts passed')
}

{
 // Exercise the same drop consumer as an expedition, not a separate test deck.
 const ledger='nightlamp.lodge.v1',db=new Map()
 let fail=false
 function session(){
   let seed=44
   const {src,env}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
   env.window.localStorage={
     getItem:k=>db.get(k),setItem(k,v){if(fail)throw Error('storage full');db.set(k,v)}
   }
   const hooks='window.audit={journey,travel,advanceCase,rollKillLoot,enterRoom,claimTreasure,storeGear,regularIds,persist,profile,nextChapter,get data(){return {player,run,mobs,saved,saveConflict}}}})()'
   vm.runInNewContext(src.replace(/\}\)\(\)\s*$/,hooks),env)
   return {game:env.window.audit,blur:env.window.onblur}
 }
 const stale=session(),{game}=session()
 stale.game.travel('world')
 game.journey.battle(0);game.advanceCase(true)
 game.storeGear({kind:game.regularIds[0],name:'七星镇尸剑'})
 const updated=db.get(ledger)
 assert.ok(JSON.parse(updated).collection.includes(game.regularIds[0]))
 stale.blur()
 assert.ok(stale.game.data.saveConflict)
 stale.game.profile.dust++
 assert.equal(stale.game.persist(),false)
 assert.equal(db.get(ledger),updated)
 fail=true;game.profile.dust++
 assert.equal(game.persist(),false)
 fail=false;assert.equal(game.persist(),true)
 const a=game.data.run.trail
 let total=0
 for(const room of a.rooms){
   if(room.kind==='boss')continue
   game.enterRoom(room.id)
   game.rollKillLoot({...game.data.mobs[0],elite:true})
   const spirit=room.drops.find(o=>o.spirit)
   Object.assign(game.data.player,{x:spirit.x,y:spirit.y})
   game.claimTreasure()
   if(++total===6)assert.equal(Math.max(...a.levels.values()),3)
 }
 assert.equal(total,10)
 assert.equal([...a.levels.values()].filter(n=>n===3).length,3)
 game.profile.travel.wins=31
 assert.equal(game.nextChapter(),1)
 for(let i=0;i<50;i++){
   const realm=w.realms[i-9],stage=i<9?i:realm.theme??(i-9)%9
   const map=w.createDungeon(stage,[],realm)
   for(const r of map.rooms){
     if(r.kind==='boss')continue
     if(r.id<6)assert.equal(r.guides[map.route[r.id]],r.id===5?'首领':'主路')
     if(r.shortcut)assert.equal(r.guides[r.shortcut],'捷径')
     if(r.id>6)assert.ok(r.shortcut||Object.values(r.guides).includes('回主路'))
     for(const d in r.doors)assert.ok(r.guides[d])
   }
 }
 console.log('Cross-tab conflict, retry, live evolution timing, replay and 50 dungeon guides passed')
}

{
 const art=w.createBossArms()
 const make=()=>({kind:'minion',x:120,y:120,hp:300,wind:1,lunge:1,stun:0})
 const mob=make(),boss={...make(),kind:'boss'},captain={...make(),captain:true}
 art.cast(5,{x:60,y:120},mob)
 const noop=()=>{}
 for(let i=0;i<60;i++)art.update(1/60,{targets:()=>[mob,captain,boss],hit:noop,spark:noop,sound:noop})
 assert.equal(mob.dream,.65)
 assert.equal(mob.wind+mob.lunge,0)
 assert.equal(boss.stun+captain.stun,0)
 console.log('Dream relic sleeps ordinary enemies only')
}

// Lock the entire score at commitment. Pulls, deaths and interrupts must not
// turn a previous telegraph into damage at a new position.
{
 const F=w.caseFoes,noop=()=>{}
 assert.equal(F.roster.length,50)
 for(const key of ['name','score'])assert.equal(new Set(F.roster.map(s=>s[key])).size,50)
 let halls=0,beats=0
 for(const s of F.roster){
   const id=s.id,realm=w.realms[id-9],stage=realm?.theme??(realm?(id-9)%9:id)
   const map=w.createDungeon(stage,[],realm)
   for(const r of map.rooms)if(r.kind!=='boss')for(const lethal of [false,true]){
     const waves=w.hordePlan(r.kind,stage,realm,lethal,map.rule)
     assert.ok(waves.some(team=>F.slot(team)>=0),s.name+' '+r.kind)
     halls++
   }
   const a={x:0,y:0,caseId:id},p={x:56,y:0}
   let hits=0
   const ctx={player:p,blocked:()=>false,chase:noop,spark:noop,sound:noop,hurt(){hits++}}
   F.step(a,.01,ctx)
   for(let i=0;i<s.score.length;i++){
     const c=a.ritual
     assert.equal(c.beat,s.score[i])
     const z=c.zones[0],locked=c.zones
     p.x=z[0]+(z[5]?(z[4]+z[5])/2:0);p.y=z[1]
     assert.ok(F.inside(z,p))
     assert.ok(!F.inside(z,{x:400,y:400}))
     F.step(a,c.time-.001,ctx)
     assert.equal(c.zones,locked)
     assert.equal(hits,i)
     F.step(a,.002,ctx)
     assert.equal(hits,i+1)
     beats++
   }
   assert.ok(!a.wind&&a.cd>0)
   p.x=55;p.y=0;a.cd=0
   F.step(a,.01,ctx);a.wind=0;a.cd=1
   F.step(a,.9,ctx)
   assert.equal(a.ritual,null)
   assert.equal(hits,s.score.length)
   a.cd=0;F.step(a,.01,ctx);ctx.blocked=()=>true
   F.step(a,.9,ctx)
   assert.equal(hits,s.score.length)
 }
 console.log('Case foes: '+halls+' room/difficulty pairs, '+beats+' locked beats and interruption checks passed')
}

{
 const outside=(x,y,r)=>x<13+r||x>467-r||y<50+r||y>253-r
 function cast(id,rage=false,wall=()=>false){
   const a={x:100,y:150,rage,formArt:w.spiritArt.forms[id]},p={x:230,y:150}
   const skill=w.caseManeuver(a,p,outside,wall),cues=[]
   let hits=0,done=false
   function step(frames){
     for(let j=0;j<frames&&!done;j++)done=skill.update(1/120,{cue(key,live){assert.equal(key,id);cues.push(live)},hurt(){hits++},sound(){},spark(){}})
   }
   return {a,p,skill,step,cues,get hits(){return hits},get done(){return done}}
 }
 for(let id=0;id<50;id++)for(const rage of [false,true]){
   const m=cast(id,rage)
   m.step(75)
   assert.equal(m.hits,0,'hit before tell '+id)
   assert.ok(m.cues.length&&!m.cues.includes(true),'anticipation before contact '+id)
   m.step(600)
   const rounds=rage?2:1
   assert.equal(m.cues.filter(x=>!x).length,(id===35?4:1)*rounds)
   if(id===39)assert.ok(m.cues.filter(Boolean).length>rounds)
   else assert.equal(m.cues.filter(Boolean).length,rounds)
   assert.ok(m.done&&m.hits>0,'missing attack '+id)
 }
 for(const id of [5,40,47]){
   const still=cast(id,true),loud=cast(id,true)
   still.p.angle=0
   loud.p.angle=Math.PI;loud.p.swing=1
   still.step(570);loud.step(570)
   assert.equal(still.hits,1,'counter should evade follow-up '+id)
   assert.equal(loud.hits,2,'second attack should punish exposure '+id)
 }
 const web=cast(35)
 web.p.y+=50;web.step(130)
 assert.equal(web.hits,0,'walk through unstitched gap')
 web.p.y-=50;web.step(150)
 assert.equal(web.hits,1,'persistent web hits once')
 const charge=cast(39,true)
 charge.p.y+=55;charge.step(213)
 assert.equal(charge.hits,0,'first charge must not track dodges')
 charge.step(400)
 assert.equal(charge.hits,1,'return charge re-aims')
 const blocked=cast(39,false,(x,y,r)=>x+r>=200)
 blocked.step(360)
 assert.equal(blocked.hits,0)
 assert.equal(blocked.a.x,189)
 console.log('50 phase silhouettes and 100 casts, web gap, return charge and wall stop passed')
}

{
 const outside=(x,y,r)=>x<13+r||x>467-r||y<50+r||y>253-r

 const wall=(x,y,r)=>Math.abs(x-240)<25+r&&Math.abs(y-151)<48+r
 const second=new Set(),names=new Set(),sequences=new Set()
 for(const formArt of w.spiritArt.forms){
   const domain=w.createGhostDomain(formArt)
   for(const echo of [false,true]){
     const a={x:335,y:157,formArt,rage:true},p={x:165,y:151,angle:0}
     const api={hurt(){},spark(){},sound(){},player:p}
     const cast=domain.unleash(a,p,outside,wall,echo)
     const initial=cast.name
     for(let j=0;j<600&&!cast.trial;j++){
       cast.update(1/120,api)
       if(!echo&&!cast.trial&&cast.name!==initial)second.add(cast.name)
     }
     const q=cast.trial
     assert.ok(q&&q.end)
     names.add(q.law.name);sequences.add(q.steps.join('/'))
     for(let j=0;j<=120;j++){
       const x=p.x+(q.end.x-p.x)*j/120,y=p.y+(q.end.y-p.y)*j/120
       assert.ok(!outside(x,y,7)&&!wall(x,y,7))
     }
     for(let i=0;i<700;i++)q.tick(1/120,{},api)
     assert.ok(q.failed&&!q.done&&q.reason,'idle failure '+formArt.id)
   }
 }
 assert.equal(second.size,48)
 assert.equal(names.size,50)
 assert.equal(sequences.size,50)
 console.log('50 domain verdicts, reachable scenery, 100 idle failures and 48 distinct follow-ups passed')
}
