const vm=require('node:vm'),assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={regularIds,chapters,profile,patrol,keys,physics,journey,enterRoom,advanceClock,aimTarget,get state(){return {player,enemy,mode,run,mobs}}}})()'),env)
const a=env.window.test
a.profile.collection=a.regularIds.slice()
a.profile.travel.standard=true
a.profile.travel.wins=511
a.profile.travel.cleared=a.chapters.map((_,i)=>i).slice(9)
if(process.argv.includes('--rooms')){
 bench()
 return
}
a.journey.battle(0)
const {run:{trail},player,mobs}=a.state
const dt=1/120
function step(kind,count,d,final,wind=0){
 const enemy={...mobs[0],role:kind==='m'||kind==='s'?kind:null,elite:kind==='c'||kind==='C',captain:kind==='C',
   x:player.x+d,y:player.y,stun:0,wind,cd:.5,angle:1.2,mark:{x:120,y:150},localFoe:false}
 const others=Array.from({length:count-1},(_,i)=>({...mobs[0],x:100+i*30,y:130,stun:1}))
 mobs.splice(0,mobs.length,enemy,...others)
 trail.wave=final?trail.waves.length:1
 a.patrol(dt)
 return enemy
}
for(const kind of ['s','m','c']){
 // The ranged line holds its position until the final screen breaks.
 assert.equal(step(kind,4,118,true).x,player.x+118)
 assert.equal(step(kind,3,118,false).x,player.x+118)
 for(const count of [1,2,3]){
   const m=step(kind,count,118,true)
   assert.ok(m.x<player.x+118&&m.x>player.x+116)
   assert.equal(m.wind,0)
   assert.equal(step(kind,count,41,true).x,player.x+41)
   const locked=step(kind,count,118,true,.1)
   assert.equal(locked.x,player.x+118)
   assert.equal(locked.angle,1.2)
   assert.ok(locked.wind>.1)
   assert.equal(locked.mark.x,120)
 }
}
assert.equal(step('C',1,118,true).x,player.x+118)
console.log('Ranged pursuit, last-wave limits, captain and locked attacks passed')

// Near-melee cleanup across three consecutive attempts of each case. Hold
// melee and pursue without ranged fire, pickups or training protection.
function bench(){
 const stats={rooms:0,cleared:0,lostHearts:0,frames:0,alone:0,far:0}
 for(const kind of ['start','guard','trap','lamp'])for(let id=0;id<50;id+=6)for(let round=0;round<3;round++){
   seed=43+id+round*101
   a.keys.clear()
   a.profile.builds[0]=[]
   a.journey.battle(id)
   const {player:p,run,enemy}=a.state,trail=run.trail
   if(kind!=='start')a.enterRoom(trail.rooms.find(r=>r.kind===kind).id)
   assert.equal(run.chapterId,id)
   assert.equal(trail.rule.assault,round)
   const hp=p.hp
   for(let frame=0;frame<60*20&&a.state.mode==='play'&&a.state.mobs.length&&!enemy.taboo;frame++){
     const b=a.aimTarget(),dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)
     if(frame%6===0){
       a.keys.clear();a.keys.add('KeyJ')
       if(Math.abs(dx)>23)a.keys.add(dx>0?'KeyD':'KeyA')
       if(Math.abs(dy)>23)a.keys.add(dy>0?'KeyS':'KeyW')
       if(!p.evade&&d>90)a.keys.add('Space')
     }
     if(a.state.mobs.length===1&&trail.wave===trail.waves.length){
       stats.alone++
       if(d>64)stats.far++
     }
     stats.frames++
     for(let left=a.advanceClock(1/60);left>1e-7&&a.state.mode==='play'&&!enemy.taboo;left-=1/120)a.physics(Math.min(left,1/120))
   }
   stats.rooms++
   stats.lostHearts+=hp-p.hp
   if(!a.state.mobs.length)stats.cleared++
 }
 console.log('Melee rooms, frames at 60 Hz, far = last enemy beyond 64 px',stats)
}
