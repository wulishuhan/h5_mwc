const assert=require('node:assert/strict'),vm=require('node:vm')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.check={profile,regularIds,training,keys,control,castGear,physics,damage,marked,releaseWeapon,beginWeapon,get state(){return {enemy,player,kit,mobs,bullets,run,walls}}}})()'),env)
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
 const {player:p,mobs,kit,walls}=start('storm')
 const [x,y]=walls[0],m=mobs[0]
 Object.assign(p,{x:x-53,y,angle:0,energy:1})
 Object.assign(m,{x:x+53,y,hp:500,stun:5})
 mobs.splice(1)
 a.castGear('volley');step(8)
 assert.equal(m.hp,500);assert.equal(p.energy,1)
 assert.ok(kit.casts[0].r<53)
}
a.training.choose('Tab')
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
