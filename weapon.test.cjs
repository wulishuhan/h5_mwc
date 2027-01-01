const assert=require('node:assert/strict'),vm=require('node:vm')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.check={g,u,journey,enterRoom,advanceTrail,openDoor,triggerBossArm,weaponHud,weapon,weaponStyle,drawGearFlash,castSaw,queueBolt,profile,regularIds,training,keys,control,castGear,rushRank,perfectDodge,physics,damage,marked,releaseWeapon,beginWeapon,get state(){return {enemy,player,kit,mobs,bullets,run,walls,incident,t}}}})()'),env)
const a=env.window.check
a.profile.collection=a.regularIds.slice()
function start(...ids){
 a.profile.builds[0]=ids
 a.training.choose('Enter')
 assert.equal(a.state.run.loot.worn.length,ids.length)
 return a.state
}
function step(n){for(let i=0;i<n;i++)a.physics(1/120)}
{
 for(let id=0;id<50;id++){
   const realm=env.window.realms[id-9],stage=realm?.theme??(realm?(id-9)%9:id)
   const map=env.window.createDungeon(stage,[],realm)
   const waves=env.window.hordePlan('guard',stage,realm,false,map.rule)
   assert.ok(waves.every(w=>w.length<=12))
   assert.ok(waves.join('').length>40,'reachable peak '+id)
 }
 a.training.choose('Digit5')
 const {kit,player}=start('great')
 for(let i=1;i<=40;i++){
   a.damage(10000,0,'finisher',a.state.mobs[0])
   assert.equal(a.rushRank(),Math.floor(i/10))
 }
 a.castGear('cut');a.castGear('cut')
 assert.equal(kit.casts.filter(o=>o.source==='镇夜').length,1)
 assert.equal(player.energy,6)
 player.immune=10
 step(300)
 assert.equal(a.rushRank(),0)
 const fan=start('fan')
 for(let i=0;i<40;i++)a.damage(10000,0,'finisher',a.state.mobs[0])
 a.castGear('cut')
 assert.equal(fan.kit.casts.filter(o=>o.source==='镇夜').length,12)
 a.castGear('parry')
 assert.equal(fan.kit.casts.filter(o=>o.source==='镇夜').length,12)
 a.training.choose('Digit3')
}

{
 const {player:p,mobs,kit,walls}=start('storm')
 const [x,y]=walls[0],m=mobs[0]
 Object.assign(p,{x:x-53,y,angle:0,energy:1})
 Object.assign(m,{x:x+53,y,hp:500,stun:5})
 mobs.splice(1)
 a.castGear('volley');step(8)
 assert.equal(m.hp,500);assert.equal(p.energy,1)
 assert.ok(kit.casts[0].r<53)
}
function relicRoom(...ids){
 const state=start(...ids)
 state.walls.length=0
 Object.assign(state.player,{x:200,y:151,angle:0,heading:0})
 state.mobs.splice(3)
 state.mobs.forEach((m,i)=>Object.assign(m,{x:235+i*25,y:151,stun:5,hp:500,guard:0,elite:false,captain:false}))
 return state
}
{
 const {player:p,run,kit}=relicRoom('spear')
 a.keys.add('KeyD');a.keys.add('Space')
 step(1);a.keys.clear()
 assert.ok(kit.spearUntil>0)
 a.perfectDodge()
 step(21)
 a.keys.add('KeyK');step(1);a.keys.clear()
 assert.equal(kit.spearUntil,0)
 assert.equal(kit.casts.filter(c=>c.source==='回马雷刺').length,1)
 assert.ok(run.training.moves.get('回马雷刺').hits>=1)
 step(38);a.keys.add('KeyK');step(1);a.keys.clear()
 assert.equal(p.shots,2)
 assert.equal(kit.casts.filter(c=>c.source==='回马雷刺').length,0)
}
{
 const {player:p,kit,run}=relicRoom('spear')
 p.dash=.01;p.dodgeUntil=.1;p.heading=Math.PI
 p.x=150
 a.perfectDodge()
 assert.equal(kit.spearUntil,1.6)
 step(200);a.keys.add('KeyK');step(1);a.keys.clear()
 assert.ok(!run.training.moves.has('回马雷刺'))
}
{
 const {kit,run,walls}=relicRoom('spear','thorn')
 walls.push([221,151])
 kit.spearUntil=1.6
 a.keys.add('KeyK');step(1);a.keys.clear()
 a.castGear('dash');step(9)
 assert.ok(kit.casts.filter(o=>o.lightning).every(o=>o.r<21))
 assert.ok(!run.training.moves.has('回马雷刺')&&!run.training.moves.has('奔雷'))
}
{
 const {player:p,mobs,kit}=relicRoom('spear')
 mobs.splice(1);mobs[0].x=350
 for(let i=1;i<=2;i++){
   a.keys.add('KeyK');step(1);a.keys.clear();step(55)
   assert.equal(kit.longHits,i)
   assert.equal(kit.spearUntil>a.state.t,i===2)
 }
}
console.log('Thunder spear return strike, expiry, ranged charge and blocked lightning passed')
{
 const {mobs:[m],kit}=relicRoom('lotus')
 a.castGear('volley')
 m.x=241;step(4)
 const flower=kit.casts[0]
 assert.equal(flower.x,241)
 a.damage(10000,0,'cut',m);step(2)
 assert.ok(flower.spent&&flower.n===37&&flower.r===79)
}
{
 const {mobs:[m],kit}=relicRoom('thorn')
 a.castGear('dash')
 step(6);assert.equal(m.hp,500)
 step(7);assert.ok(m.hp<500&&kit.casts[0].spent)
 const hp=m.hp;step(55);assert.equal(m.hp,hp)
}
{
 const {mobs:[m,n,z]}=relicRoom('tide')
 z.captain=true
 step(1)
 a.castGear('cut');step(28)
 assert.ok(n.x<245&&z.x===285&&m.hp===500)
 step(13);assert.ok(m.hp<500)
}
{
 const {mobs:[m]}=relicRoom('drum')
 m.wind=.6
 a.castGear('cut');step(17)
 assert.equal(m.wind,0)
}
{
 const {mobs:[m,n,z],kit}=relicRoom('nova')
 z.hp=600
 a.castGear('volley');assert.equal(kit.casts[0].x,z.x)
 step(40);const hp=z.hp
 step(27);assert.ok(z.hp<hp&&n.hp<500&&m.hp<500)
}
{
 const {mobs,kit}=relicRoom('rune')
 a.castGear('parry');assert.equal(new Set(kit.casts.map(c=>c.host)).size,3)
 step(45)
 assert.ok(mobs.every(m=>m.hp===500-Math.round(17*1.25))) // stunned dummies
}
a.training.choose('Tab')
{
 const {enemy,player,kit}=start('rune')
 Object.assign(player,{x:200,y:151,angle:0})
 Object.assign(enemy,{x:240,y:151,cd:2})
 a.castGear('parry')
 assert.equal(kit.casts.filter(o=>o.host===enemy).length,3)
 step(45)
 assert.equal(enemy.max-enemy.hp,51)
}
{
 const {enemy,player,kit}=start()
 Object.assign(player,{dash:1,dodgeUntil:.1})
 a.perfectDodge()
 assert.ok(kit.riposte>0)
 a.damage(1,0,'shot')
 assert.ok(kit.riposte>0)
 a.damage(1,0,'cut')
 a.damage(1,0,'cut')
 assert.equal(enemy.max-enemy.hp,27)
 assert.equal(kit.riposte,0)
}

for(const item of ['echo','frost','ember','magnet','blood']){
 const {player:p,enemy:e,kit}=start('moon',item)
 Object.assign(p,{x:200,y:151,angle:0,combo:2,lastCut:0})
 Object.assign(e,{x:244,y:151,stun:4})
 a.keys.add('KeyJ');step(12)
 assert.ok(kit.saws[0].hit.has(e))
 assert.ok(!e.frostUntil&&!p.souls&&!kit.strikes.length&&!kit.bursts.length&&!kit.bell,item)
}
for(const lift of [30,0]){
 const {player:p,enemy:e}=start('spear')
 Object.assign(p,{x:202,y:151})
 Object.assign(e,{x:234,y:151,lift})
 a.keys.add('KeyD');a.keys.add('Space')
 a.control(1/120)
 assert.equal(e.max-e.hp,lift?0:78)
 assert.equal(p.evade,p.cooldown-(lift?0:.22))
}
{
 const {player:p,enemy:e,kit}=start('spear','thorn')
 Object.assign(p,{x:200,y:151,heading:0})
 Object.assign(e,{x:315,y:151,stun:4})
 a.castGear('dash');step(34)
 assert.equal(kit.casts.filter(o=>o.fork&&o.resolved).length,1)
}
{
 const {player:p,enemy:e,run}=start('fan')
 Object.assign(p,{x:200,y:151,angle:0})
 Object.assign(e,{x:280,y:151,stun:4})
 a.castGear('cut');step(30)
 assert.equal(run.training.moves.get('白事纸扇').hits,2)
 assert.equal(run.training.moves.get('白事纸扇').total,26+56) // Stunned targets take 1.25x, rounded per impact.
 assert.equal(p.parries,0)
}
{
 const {player:p,enemy:e}=start('drum')
 Object.assign(p,{x:200,y:151,angle:0})
 Object.assign(e,{x:253,y:151,cd:2})
 a.castGear('cut');step(18)
 assert.equal(e.poise,1.65)
}
console.log('Accessory isolation, invulnerability, cover, fork targeting and active fan passed')
const names=new Set()
for(let id=0;id<50;id++){
 const {enemy:e,player:p,run}=start()
 assert.equal(run.chapterId,id)
 p.immune=90
 for(let j=0;j<120*20&&!e.weaponMove;j++)step(1)
 assert.ok(e.weaponMove,'weapon rotation '+id)
 names.add(e.weaponMove.name)
 assert.equal(e.weaponMove.name,env.window.caseIndex[id].weapon)
 const frozen=JSON.stringify(e.weaponMove.beats)
 p.x+=12;step(5)
 assert.equal(JSON.stringify(e.weaponMove.beats),frozen)
 e.poise=e.limit
 a.damage(1,0,'cut')
 assert.ok(!e.weaponMove&&!e.wind&&e.stun>0,'interruption '+id)
 for(const rage of [false,true]){
   const {player,enemy,bullets}=start()
   Object.assign(player,{x:190,y:151,hp:12,max:12})
   Object.assign(enemy,{x:270,y:151,angle:Math.PI,rage})
   a.beginWeapon(enemy,player)
   const plan=enemy.weaponMove
   assert.equal(plan.beats.length,rage?3:2)
   for(const beat of plan.beats){
     const before=bullets.length,hp=player.hp
     player.immune=0
     const danger=beat.zones?.some(z=>a.marked(z,player))
     a.releaseWeapon(enemy,player)
     assert.equal(hp-player.hp,danger?2:0,plan.name)
     assert.equal(bullets.length-before,beat.rays?.length||0)
     for(const [i,r] of (beat.rays||[]).entries()){
       const b=bullets[before+i]
       assert.equal(b.a,r.h);assert.equal(b.v,r.v)
     }
   }
   assert.ok(!enemy.wind&&!enemy.weaponMove)
 }
 a.training.choose('ArrowRight')
}
assert.equal(names.size,50)
console.log('50 live weapon rotations, locked tells, interrupts and both phases passed')

// Exercise actual equipped IDs through the live rendering path, without a browser.
{
 const w=env.window,g=a.g
 let depth=0,paint=0,held,trace,kick
 const shapes=new Set()
 const coords=(...xs)=>{if(!xs.every(Number.isFinite))throw Error('Invalid drawing coordinate '+xs)}
 Object.assign(g,{
   globalAlpha:1,save(){depth++},restore(){assert.ok(depth-->0)},
   translate:coords,scale:coords,rotate:coords,moveTo:coords,lineTo:coords,
   fillRect(...xs){coords(...xs);paint++;if(trace)trace.push(xs.join(','))},beginPath(){},fill(){},stroke(){},arc(){},
   createRadialGradient(){return {addColorStop(){}}}
 })
 const carry=w.carryWeapon
 w.carryWeapon=(g,id,...args)=>{held=id;kick=args.at(-1)?.kick;carry(g,id,...args)}
 a.profile.trophies.fill(3)
 const ids=['great','flame','spear','fan','sunblade','storm','crossbow','star','rifle',...w.bossArms.map((_,i)=>'boss'+i)]
 // Every weapon leaves the body artwork intact. Only worn items add glyphs.
 const glyph=w.gearGlyph,carried=[]
 w.gearGlyph=(ctx,id,...args)=>{carried.push(id);glyph(ctx,id,...args)}
 function body(...items){
   const {player:p}=start(...items)
   trace=[];carried.length=0
   w.drawFighter(g,p,.6)
   const pixels=trace.join(';');trace=null
   assert.equal(depth,0)
   return pixels
 }
 const base=body()
 for(const id of ids){
   assert.equal(body(id),base,id)
   assert.equal(carried.length,0)
 }
 for(const id of a.regularIds.filter(k=>!ids.includes(k))){
   assert.notEqual(body(id),base,id)
   assert.deepEqual(carried,[id])
 }
 body('spear','wisp','thorn','frost')
 assert.deepEqual(carried,['wisp','thorn','frost'])
 // Positions are local to the leaning torso. Validate mirrored views and dash
 // echoes without advancing any animation counters on the actor.
 let mount,points
 g.translate=(x,y)=>{coords(x,y);mount=[x,y]}
 w.gearGlyph=(_,id,time,size)=>points.push([id,...mount,size])
 function attachments(angle,frame){
   const p=Object.freeze({kind:'hero',x:100,y:100,gear:['spear','wisp','thorn','frost'],angle,...frame})
   points=[]
   w.drawFighter(g,p,.6,w.cutPose(p,'pole'))
   assert.equal(depth,0)
   assert.deepEqual(points.map(row=>row[0]),['wisp','thorn','frost'])
   for(const [,x,y,k] of points){
     assert.ok(Number.isInteger(x)&&Number.isInteger(y))
     assert.ok(Math.abs(x)<=14&&y>=-16&&y<=-3&&k<=.32)
   }
   return points
 }
 for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2]){
   const dash=attachments(angle,{moving:true,walk:4,dash:.5})
   assert.deepEqual(attachments(angle,{moving:true,walk:27,dash:.5}),dash)
   assert.notDeepEqual(attachments(angle,{moving:true,walk:10}),attachments(angle,{moving:true,walk:25}))
   for(const combo of [1,2,3])for(const swing of [.12,.29,.48,.69,.92])attachments(angle,{swing,combo})
 }
 g.translate=coords
 w.gearGlyph=glyph
 assert.equal(body(),base)
 console.log('Original traveller body, carried items and unequip passed')
 let label
 Object.assign(a.u,{save:g.save,restore:g.restore,translate:coords,fillRect:coords,strokeText(){},fillText(s){label=s}})
 for(const id of ids){
   const {player:p,run,kit}=start(id,'wheel')
   a.weaponHud()
   assert.equal(label,run.loot.worn.find(o=>o.kind===id).name)
   if(id.startsWith('boss')){
     trace=[]
     carry(g,id,0,0,0,0,1)
     shapes.add(trace.join(';'))
     trace=null
   }
   for(const angle of [0,Math.PI])for(const combo of [1,2,3])for(const [frame,swing] of [0,0,.18,.43,.84].entries()){
     Object.assign(p,{angle,combo,swing,great:id==='great'&&combo===3,shot:frame===1?.19:0})
     kit.release=frame===1?{at:a.state.t,angle,wave:0}:null
     const pose=w.cutPose(p,a.weaponStyle())
     w.drawFighter(g,p,.33,pose)
     assert.equal(depth,0,id)
     held=null;paint=0
     a.weapon(p,pose)
     if(id.startsWith('boss')||a.weaponStyle()==='gun')assert.equal(held,id)
     if(a.weaponStyle()==='gun')assert.equal(kick,frame===1?1:0,id)
     assert.ok(paint>0,id)
     assert.equal(depth,0,id)
   }
 }
 assert.equal(shapes.size,50)
 assert.equal(w.bossArms[40].trigger,'parry')
 assert.equal(w.weaponMotion.styleOf('boss40'),'gun')
 const styles=new Set(ids.map(w.weaponMotion.styleOf))
 assert.equal(styles.size,8)
 for(const style of styles)for(const combo of [1,2,3]){
   const sample=angle=>w.cutPose({kind:'hero',swing:.33,combo,x:0,y:0,angle},style)
   assert.ok(Math.abs(sample(0).d+sample(Math.PI).d-Math.PI)<1e-6)
 }
 const state=start('crossbow')
 a.keys.add('KeyK');step(1);a.keys.clear()
 const releases=[]
 for(let i=0;i<21;i++){
   const shot=state.kit.release
   if(shot&&releases.at(-1)!==shot){
     releases.push(shot)
     a.weapon(state.player,null)
     assert.equal(kick,1)
   }
   step(1)
 }
 assert.deepEqual(releases.map(o=>o.wave),[0,1,2])
 assert.equal(state.player.energy,5)

 w.carryWeapon=carry
 for(const id of ['wheel','bow','drum','lotus','wisp','mirror','comet']){
   const {kit,player:p,enemy:e}=start(id)
   assert.equal(kit.subFlash,undefined)
   Object.assign(p,{x:190,y:150})
   Object.assign(e,{x:248,y:150})
   if(id==='wheel')a.castSaw(p)
   else if(id==='bow')a.queueBolt(e,'reflect')
   else if(id==='mirror'){
     p.combo=1;p.lastCut=0
     a.keys.add('KeyJ');a.control(1/120);a.keys.clear()
   }else if(id==='comet'){
     p.dash=.01;p.heading=0;a.control(1/120)
   }else a.castGear({wisp:'dash',drum:'cut',lotus:'volley'}[id])
   assert.equal(kit.subFlash?.id,id)
   paint=0;a.drawGearFlash(kit.subFlash,15)
   assert.ok(paint>0);assert.equal(depth,0)
   step(30)
   paint=0;a.drawGearFlash(kit.subFlash,15);assert.equal(paint,0)
 }
 console.log('Seven secondary weapon triggers and timed fades passed')
 console.log('59 equipped weapons passed idle, firing and three swing poses in both directions')
}

{
 a.profile.builds[0]=['boss0','bow']
 a.profile.travel.readCases=[0]
 a.journey.battle(0)
 const {player:p,incident,run}=a.state
 p.energy=1;p.evade=.8
 for(let i=0;i<2;i++)a.damage(5000,0,'trap',a.state.mobs[0],0,'terrain')
 assert.deepEqual([incident.kills,incident.streak,p.energy,p.evade],[2,0,1,.8])
 a.damage(5000,0,'cut',a.state.mobs[0])
 assert.deepEqual([incident.streak,p.energy,p.evade],[1,1,.8])
 a.damage(5000,0,'cut',a.state.mobs[0])
 assert.deepEqual([incident.streak,p.energy,p.evade],[2,2,0])
 const trail=run.trail
 function cross(to){
   const r=trail.rooms[trail.room],d=Object.keys(r.doors).find(d=>r.doors[d]===to)
   assert.ok(a.openDoor(d))
   ;[p.x,p.y]=r.floor.exits[d]
   if(d==='L'||d==='R')p.x=d==='L'?r.floor.l:r.floor.r
   else p.y=d==='U'?r.floor.t:r.floor.b
   assert.ok(a.advanceTrail())
   assert.equal(trail.room,to)
 }
 trail.rooms[4].cleared=true
 a.enterRoom(5)
 const target=a.state.mobs[0]
 a.queueBolt(target,'shot');a.queueBolt(target,'shot')
 a.triggerBossArm('shot')
 cross(4)
 assert.equal(a.state.kit.armCount,0)
 cross(5)
 assert.equal(a.state.mobs[0],target)
 assert.equal(a.state.kit.armCount,1)
 a.queueBolt(target,'shot')
 assert.equal(a.state.kit.pending.length,1)
 for(const count of [2,3,4]){
   cross(4);cross(5)
   a.triggerBossArm('shot')
   assert.equal(a.state.kit.armCount,count)
   assert.equal(!!a.state.kit.awaken,count===3)
 }
 console.log('Trap rewards, bow continuity and one awakening per room passed')
}
{
 a.profile.travel.readCases=[0]
 a.journey.battle(0)
 const trail=a.state.run.trail
 trail.levels.set('bloom',1);trail.powers.add('bloom')
 function kills(n){
   const {kit,mobs,player}=a.state,b=mobs[0]
   b.hp=b.max=9999
   kit.spirits.slay(b,'葬花');kit.spirits.slay(b,'引魂火')
   for(let i=0;i<n;i++)kit.spirits.slay(b,'cut')
   for(let i=0;i<32;i++)kit.spirits.update(1/120,player)
   return 9999-b.hp
 }
 assert.equal(kills(4),0)
 a.enterRoom(1)
 assert.ok(kills(1)>0)
 assert.equal(trail.spiritProgress.bloomKills,0)
 console.log('Bloom carries only eligible kills across rooms')
}
{
 const cycles=[]
 a.profile.builds[0]=['great']
 for(let i=0;i<4;i++){
   a.journey.battle(0)
   const trail=a.state.run.trail
   cycles.push(trail.rule.assault)
   a.enterRoom(1)
   assert.equal(trail.rule.assault,cycles[i])
 }
 assert.equal(new Set(cycles).size,3)
 assert.equal(cycles[0],cycles[3])
 const {run,incident}=a.state
 while(a.state.mobs.length&&incident.kills<100)a.damage(9999,0,'cut',a.state.mobs[0])
 assert.ok(incident.streak>=40&&run.trail.savedPeak)
 a.enterRoom(2)
 assert.equal(a.rushRank(),0)
 const {player:p,mobs,kit}=a.state
 Object.assign(mobs[0],{x:p.x+12,y:p.y})
 a.castGear('cut');a.castGear('cut')
 assert.equal(kit.casts.filter(o=>o.source==='镇夜').length,1)
 assert.equal(run.trail.savedPeak,false)
 run.trail.savedPeak=true
 a.enterRoom(6)
 assert.equal(run.trail.savedPeak,false)
 console.log('Assault rotation and one unspent peak across regular rooms passed')
}
{
 const labels=[]
 env.window.drawAtlasTerrain=()=>{}
 for(const ctx of [a.g,a.u])Object.setPrototypeOf(ctx,new Proxy({},{get:()=>()=>{}}))
 a.u.fillText=(s,x,y)=>{if(x===240&&y===121)labels.push(s)}
 a.profile.activeBuild=0
 a.journey.open('daily')
 for(const ids of [[],['spear']]){
   a.profile.builds[0]=ids
   a.journey.render(0,0)
 }
 assert.deepEqual(labels.map(s=>s.split('   /   ')[0]),['守夜刀','赶尸雷枪'])
}
