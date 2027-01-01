const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readPage}=require('./page.cjs')
const {createSimulation}=require('./simulation.cjs')

const {env:{window:w}}=createSimulation(()=>.5)
{
  let depth=0,rects=0,lines=0
  const ctx=new Proxy({
    globalAlpha:1,save(){depth++},restore(){assert.ok(depth-->0)},
    createRadialGradient(){return {addColorStop(){}}}
  },{get:(o,key)=>o[key]??((...args)=>{
    if(key==='fillRect')rects++
    if(key==='lineTo')lines++
    for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),key)
  })})
  const fx=w.attackArt
  fx.fire(ctx,{x:120,y:120,h:0},.09)
  assert.ok(rects>60,'fire must draw layered flame pixels')
  rects=0
  fx.blade(ctx,260,-.045,'#ffbc38',.11)
  assert.ok(rects>40,'blade must have a filled cutting edge')
  lines=0
  fx.thunder(ctx,260,.06,'#68baff')
  assert.ok(lines>45,'electric arcs need multiple segments')
  for(const age of [-.15,0,.21])fx.meteor(ctx,age)
  for(const [id,arm] of w.bossArms.entries()){
    const move=w.weaponScore({x:320,y:150,angle:3,rage:true},{x:190,y:150},arm)
    for(const beat of move.beats){
      if(beat.zones)fx.impact(ctx,{zones:beat.zones,color:move.color,id},.4)
    }
    fx.missile(ctx,{weaponId:id,tint:arm.color,a:.1,age:.12},120,120)
    fx.debris(ctx,{artId:id,x:110,y:120,vx:30,vy:15,max:.3},.7,arm.color)
    assert.equal(depth,0)
  }
}
// Compare drawn geometry only. Color changes alone cannot pass this check.
{
 const geometry=new Set(),shots=new Set()
 let depth=0,ops=[]
 const g=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--;assert.ok(depth>=0)}},{
   get:(obj,key)=>obj[key]??((...args)=>{
     assert.ok(args.every(Number.isFinite),key)
     ops.push([key,...args])
   })
 })
 for(const [id,arm] of w.bossArms.entries()){
   const move=w.weaponScore({x:320,y:144,angle:3,rage:true},{x:135,y:152},arm)
   const frames=new Set()
   for(const phase of [-.72,-.14,.12,.49]){
     ops=[];g.globalAlpha=1
     w.caseAct(g,id,120,110,0,phase)
     assert.ok(ops.length>5,arm.name)
     assert.equal(depth,0)
     frames.add(JSON.stringify(ops))
   }
   assert.ok(frames.size>1,arm.name+' needs motion')
   geometry.add(JSON.stringify([...frames]))
   for(let i=0;i<move.beats.length;i++){
     move.index=i
     const {x,y,h}=move.pose
     assert.ok([x,y,h].every(Number.isFinite))
   }
   if(move.beats.some(o=>o.rays)){
     ops=[]
     w.attackArt.missile(g,{weaponId:id,a:0,age:.12,tint:arm.color},0,0)
     const key=JSON.stringify(ops)
     assert.ok(!shots.has(key),arm.name+' repeats projectile geometry')
     shots.add(key)
     assert.equal(depth,0)
   }
 }
 assert.equal(geometry.size,50)
}
{
 const plans=new Set(),devices=new Set(),arenas=new Set()
 let count=0
 for(let id=0;id<50;id++){
   const realm=w.realms[id-9],stage=realm?.theme??(realm?(id-9)%9:id)
   const map=w.createDungeon(stage,[],realm)
   const venue=w.makeVenue(id),court=w.bossCourt(id)
   assert.ok(!!venue!==!!court,'one arena per case '+id)
   const area=venue||court
   arenas.add(JSON.stringify(area.points||area.spans))
   for(const [x,y] of [[240,151],[147,151],[331,151],[240,67],[240,235],[36,151],[444,151]]){
     if(id===26&&x===240&&y!==151)continue
     assert.ok(!area.outside(x,y,10),'arena landing '+[id,x,y])
   }
   if(court)for(const [x,y] of court.points)assert.ok(!court.outside(x,y))
   const forms=new Set()
   for(const room of map.rooms){
     const f=room.floor,v=f?.venue
     if(!f)continue
     devices.add(f.design.name)
     const tag=id+' '+room.kind
     const hazard=w.roomHazards(room,stage,map.rule.cache).terrain
     const hooks={player:{x:240,y:151},mobs:[{x:262,y:151}],hurt(){},hit(){}}
     for(let beat=0;beat<2;beat++){
       hazard.update(beat?3.6:1.11,hooks)
       assert.ok(hazard.warningActive,tag)
       assert.equal(hazard.building,beat===Number(!['trap','elite'].includes(room.kind)),tag)
       assert.ok(hazard.areas.length,tag)
       for(const z of hazard.areas)assert.ok(Object.values(z).every(Number.isFinite),tag)
       const locked=JSON.stringify(hazard.areas)
       hooks.player.x+=44
       hazard.update(.4,hooks)
       assert.equal(JSON.stringify(hazard.areas),locked,tag)
       hazard.update(.91,hooks)
       assert.ok(!hazard.warningActive,tag)
       hazard.update(.31,hooks)
     }
     for(const pad of f.wind)assert.ok(!f.outside(pad.x,pad.y,18),tag)
     for(const d in room.doors){
       const [x,y]=f.exits[d]
       assert.ok(w.hordeSpots({x,y},1,()=>false,[],f).length>=10,tag)
       for(let i=0;i<32;i++)assert.ok(!f.outside(240+(x-240)*i/32,151+(y-151)*i/32),tag)
     }
     if(!v?.plan)continue
     count++;plans.add(v.plan)
     forms.add(JSON.stringify(v.points))
     const cells=[]
     for(const [chain,dir] of [[v.top,1],[v.bottom,-1]])for(const [x,y] of chain){
       assert.ok(f.outside(x,y-dir*2),tag)
       assert.ok(!f.outside(x,y+dir*2),tag)
       if(x>f.l&&x<f.r){
         const m={x,y:y+dir*14}
         while(f.outside(m.x,m.y,7))m.y+=dir*4
         cells.push(m)
       }
     }
     // Follow the same waypoints as a pursuing ghost from inlet to inlet.
     for(const [j,a] of cells.entries()){
       const b=cells[(j+7)%cells.length],m={...a}
       for(let i=0;i<420;i++){
         const dest=v.turn(m,b)||b
         const dx=dest.x-m.x,dy=dest.y-m.y,d=Math.hypot(dx,dy)
         if(d<.01)break
         const k=Math.min(1,4/d)
         if(!f.outside(m.x+dx*k,m.y,7))m.x+=dx*k
         if(!f.outside(m.x,m.y+dy*k,7))m.y+=dy*k
       }
       assert.ok(Math.hypot(m.x-b.x,m.y-b.y)<5,tag+' '+JSON.stringify([a,b,m]))
     }
   }
   assert.ok(forms.size>=6)
 }
 assert.equal(plans.size,50)
 assert.equal(arenas.size,50)
 assert.equal(devices.size,50)
 assert.equal(count,492)
 console.log('50 case outlines, chase routes, landing widths and room devices passed')
}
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
 fx.jump(enemies[0]);fx.jump(enemies[0])
 assert.equal(hits.filter(h=>h.name==='引雷弹').length,1)
 assert.ok(hits.some(h=>h.name==='焰月'&&h.n===12))
 const single=[]
 const plain=w.createSpiritFX({powers:new Set(['orbit']),targets:()=>[{x:43,y:0,hp:300,kind:'minion'}],
   blocked:()=>false,wall:()=>false,move:assert.fail,hit:(b,n,h,name)=>single.push([name,n])})
 plain.update(1/120,p)
 assert.deepEqual(single,[['鬼手',8]])
 for(const name of ['斩邪','踏雾','焰月','冥火旋涡','引魂火','借影','葬花','斩灯','灵息'])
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
 for(let id=0;id<50;id++)for(let assault=0;assault<3;assault++){
   const rule={id,assault},opening=w.spiritBuffs.opening(rule)
   const draw=route(xs=>xs.slice().reverse(),rule).reverse()
   assert.equal(new Set(draw).size,4)
   assert.ok(draw.slice(0,6).some(o=>draw.slice(0,6).filter(p=>p===o).length===3))
   if(opening){
     const x=draw[0].kind,y=draw[opening===1?1:3].kind,links=w.spiritBuffs.links
     assert.ok(links[x]?.[0]===y||links[y]?.[0]===x)
   }
 }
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
     for(const assault of [1,2]){
       const alternate=w.hordePlan(r.kind,stage,realm,lethal,{...map.rule,assault})
       assert.deepEqual(alternate.map(team=>team.length),waves.map(team=>team.length))
       assert.ok(alternate.some(team=>F.slot(team)>=0))
       assert.equal(alternate.join('').split('C').length,waves.join('').split('C').length)
     }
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
