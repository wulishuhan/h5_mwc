const assert=require('node:assert/strict'),vm=require('node:vm')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.check={journey,profile,regularIds,borrowArts,claimBorrow,spawnLoot,claimTreasure,castGear,damage,enterRoom,trainingAction,physics,get state(){return {run,mobs,player,kit,walls}}}})()'),env)
const a=env.window.check
function step(n){for(let i=0;i<n;i++)a.physics(1/120)}
function lineUp(){
 const {player:p,mobs,walls}=a.state
 walls.length=0
 Object.assign(p,{x:190,y:151})
 mobs.splice(2)
 mobs.forEach((m,i)=>Object.assign(m,{x:240+i*26,y:151,guard:0,hp:10000,stun:10}))
}
function take(o){
 Object.assign(a.state.player,{x:o.x,y:o.y})
 a.claimTreasure()
}
a.profile.travel.readCases=[0]
a.profile.travel.standard=true
a.profile.builds[0]=[]
a.profile.collection=a.regularIds.slice(1)
a.journey.battle(0)
{
 const {run,player:p}=a.state
 const last=a.spawnLoot('mob',p)
 assert.equal(last.kind,a.regularIds[0])
 assert.equal(a.spawnLoot('elite',p),undefined,'An unclaimed permanent find still takes priority')
 take(last)
 assert.ok(a.profile.collection.includes(last.kind))
 while(a.state.mobs.length)a.damage(9999,0,'cut',a.state.mobs[0])
 const room=run.trail.rooms[0],used=room.used
 const drop=a.spawnLoot('elite',p)
 assert.ok(drop.borrow)
 room.drops=[drop]
 Object.assign(p,{x:200,y:151})
 Object.assign(drop,{x:301,y:151})
 const {walls}=a.state
 walls.length=0
 a.claimTreasure()
 assert.ok(room.drops.includes(drop))
 drop.x=284
 walls.push([240,151])
 a.claimTreasure()
 assert.ok(room.drops.includes(drop))
 walls.pop()
 a.claimTreasure()
 assert.ok(!room.drops.includes(drop))
 assert.equal(room.used,used)
 assert.equal(run.trail.rewards.gear,1)
 assert.equal(run.loot.drops.length,1)
 assert.equal(run.loot.borrowQueue.length,3)
 assert.equal(new Set(run.loot.drawnBorrow).size,run.loot.drawnBorrow.length)
 a.enterRoom(1)
 lineUp()
 a.castGear('dash')
 assert.equal(run.loot.borrowQueue.length,2)
}
a.journey.battle(0)
{
 const {run}=a.state
 assert.equal(run.loot.borrowQueue.length,0)
 run.loot.dry=4
 a.damage(9999,0,'cut',a.state.mobs[0])
 assert.equal(run.trail.rooms[0].drops.filter(o=>o.borrow).length,1)
 assert.equal(run.loot.routeDrops,1)
 assert.equal(run.trail.rewards.gear,0)
 run.trail.rewards.rooms=2
 a.enterRoom(run.trail.rooms.find(r=>r.kind==='guard').id)
 run.loot.dry=4
 a.damage(9999,0,'cut',a.state.mobs[0])
 assert.equal(run.loot.routeDrops,2)
 a.enterRoom(run.trail.rooms.find(r=>r.kind==='elite').id)
 const captain=a.state.mobs.find(m=>m.captain)
 assert.ok(captain)
 a.damage(9999,0,'cut',captain)
 assert.equal(new Set(run.loot.drawnBorrow).size,3)
 assert.equal(run.trail.rewards.gear,0)
}
for(const [i,art] of a.borrowArts.entries()){
 a.trainingAction('start',null)
 lineUp()
 const {run,walls}=a.state,q=run.loot.borrowQueue
 assert.equal(run.loot.worn.length,0)
 a.claimBorrow(art)
 assert.equal(q.length,2)
 a.castGear('cut')
 assert.equal(q.length,2)
 step(80)
 const hits=run.training.moves.get(art.name)
 assert.ok(hits?.total>0,art.name)
 const before=hits.total
 a.castGear('second')
 walls.push([216,151])
 a.castGear('cut')
 assert.equal(q.length,2)
 walls.pop()
 a.castGear(i%2?'volley':'cut')
 assert.equal(q.length,1)
 step(80)
 assert.ok(run.training.moves.get(art.name).total>before)
 a.castGear(i%2?'parry':'dash')
 assert.equal(q.length,0)
}
console.log('Replay loot and all six borrowed attacks passed')
