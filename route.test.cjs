const assert=require('node:assert/strict'),vm=require('node:vm')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
const w=env.window
for(let id=0;id<50;id++){
 const realm=w.realms[id-9],stage=realm?.theme??(realm?(id-9)%9:id)
 const openings=new Set(),orders=new Set(),events=new Set()
 for(let turn=0;turn<3;turn++){
   const {rule,rooms,route,dirs}=w.createDungeon(stage,[],realm,turn)
   assert.equal(rule.id,id)
   assert.equal(rooms.length,11)
   assert.equal(new Set(rooms.map(r=>r.x+','+r.y)).size,11)
   assert.equal(new Set(rooms.map(r=>r.kind)).size,11)
   openings.add(route[0])
   orders.add(rooms.slice(1,5).map(r=>r.kind).join())
   events.add(rule.bounty.event)
   if(turn===1)assert.ok(rule.path)
   if(turn===2)assert.equal(rule.path,null)
   const seen=new Set([0])
   for(const i of seen)for(const [d,j] of Object.entries(rooms[i].doors)){
     const [dx,dy,back]=dirs[d]
     assert.equal(rooms[j].doors[back],i)
     assert.equal(rooms[j].x-rooms[i].x,dx*416)
     assert.equal(rooms[j].y-rooms[i].y,dy*175)
     seen.add(j)
   }
   assert.equal(seen.size,11)
   for(const [i,d] of [...route].entries())assert.equal(rooms[i].doors[d],i+1)
   assert.equal(rooms[route.length].kind,'boss')
   if(!turn)continue
   for(const lethal of [false,true]){
     let targets=0
     for(const r of rooms.slice(0,6))for(const team of w.hordePlan(r.kind,stage,realm,lethal,rule)){
       const local=w.caseFoes.slot(team)
       targets+=turn===1?Number(local>=0):[...team].filter((k,i)=>k==='b'&&i!==local).length
     }
     assert.ok(targets>=rule.bounty.need,'Not enough bounty targets in case '+id)
   }
 }
 for(const set of [openings,orders,events])assert.equal(set.size,3)
}
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={profile,journey,damage,advanceTrail,hordeEffects,tabooStep,wall,enterRoom,get state(){return {run,player,mobs,enemy}}}})()'),env)
const sim=w.test
function cross(d){
 const {run:{trail:a},player:p}=sim.state
 const r=a.rooms[a.room],f=r.floor
 ;[p.x,p.y]=f.exits[d]
 if(d==='L'||d==='R')p.x=d==='L'?f.l:f.r
 else p.y=d==='U'?f.t:f.b
 assert.ok(sim.advanceTrail())
 assert.equal(a.room,r.doors[d])
 assert.equal(a.crossing.previous,r)
 assert.ok(!sim.wall(p.x,p.y,7))
}
sim.profile.travel.readCases=[0]
for(const turn of [0,1,2,0]){
 sim.journey.battle(0)
 const a=sim.state.run.trail,q=a.rule.bounty
 assert.equal(a.rule.assault,turn)
 if(!turn)assert.equal(a.route,'LLUURD')
 if(turn===1){
   const foe=sim.state.mobs.find(m=>m.localFoe),light=sim.state.mobs.find(m=>m.role==='i')
   Object.assign(foe,{x:240,y:151})
   Object.assign(light,{x:270,y:151,wind:1,stun:0})
   sim.damage(5000,0,'cut',foe)
   assert.equal(q.count,1)
   assert.ok(light.stun>0&&light.vx>0&&!light.wind)
 }
 const imp=sim.state.mobs.find(m=>m.role==='i')
 Object.assign(imp,{x:310,y:151})
 a.chains.push({x:220,y:151,at:0})
 sim.hordeEffects()
 assert.equal(imp.hp<=0,turn===2)
 for(const [i,d] of [...a.route].entries()){
   for(let n=0;n<100&&sim.state.mobs.length;n++)sim.damage(5000,0,'cut',sim.state.mobs[0])
   assert.equal(sim.state.mobs.length,0)
   if(i===1){
     for(let tick=0;tick<200&&sim.state.enemy.taboo;tick++)sim.tabooStep(1/60)
     assert.ok(!sim.state.enemy.taboo)
     cross(a.dirs[a.route[0]][2])
     assert.equal(a.room,0)
     cross(a.route[0])
   }
   cross(d)
 }
 assert.equal(q.count,q.need)
 assert.equal(a.room,6)
}
// Once the seals are collected, exercise every landing in both directions
// except leaving the final arena, which ends traversal.
const all=Array.from({length:50},(_,id)=>id)
Object.assign(sim.profile.travel,{wins:511,readCases:all,cleared:all.slice(9)})
let doors=0
for(const id of all)for(let i=0;i<3;i++){
 sim.journey.battle(id)
 const a=sim.state.run.trail
 assert.equal(a.rule.id,id)
 a.keys=3
 for(const room of a.rooms)room.cleared=true
 for(const room of a.rooms)if(room.kind!=='boss')for(const d in room.doors){
   sim.enterRoom(room.id)
   cross(d)
   doors++
 }
}
console.log('50 cases × 3 routes, '+doors+' door landings, bounty budgets and live replay combat passed')
