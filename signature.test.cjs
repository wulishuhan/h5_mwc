const vm=require('node:vm'),assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
const {env,src}=createSimulation(()=>.42)
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={practiceFight,physics,damage,lockStrike,wall,get state(){return {enemy,player,mode}}}})()'),env)
const api=env.window.test
function fight(id){
 api.practiceFight(id)
 if(api.state.mode==='intro')env.window.onkeydown({code:'Enter',preventDefault(){}})
 api.state.player.immune=10
 return api.state.enemy
}
for(let id=0;id<50;id++){
 const e=fight(id)
 api.damage(4,0,'cut')
 const poise=e.poise
 api.physics(1/120)
 if(e.venue?.scripted||[35,39].includes(id)){
   assert.ok(!e.earlyManeuver,'authored opener '+id)
   continue
 }
 assert.ok(e.earlyManeuver&&e.fury?.pose,'opening tell '+id)
 assert.equal(e.poise,poise)
 assert.equal(e.cycle,0)
 e.poise=e.limit-.1
 api.damage(1,0,'cut')
 assert.ok(!e.fury&&e.stun>0,'interrupt '+id)
}
{
 const e=fight(0)
 api.damage(1,0,'cut');api.physics(1/120)
 assert.ok(e.fury?.pose)
 api.damage(e.max*2,0,'cut')
 assert.equal(api.state.mode,'won')
}
{
 // A one-frame wall overlap on Night Terror's final dash.
 const e=fight(5)
 Object.assign(e,{x:79.51192391829007,y:241.64045165419418})
 Object.assign(api.state.player,{x:235.00462342908656,y:86.00619964376705})
 api.lockStrike(e,'D')
 const {x,y,X,Y,len}=e.strike
 assert.ok(len>0&&len<220)
 for(let i=0;i<=1000;i++)assert.ok(!api.wall(x+(X-x)*i/1000,y+(Y-y)*i/1000,10))
}
console.log('Boss opening tells, interruption, lethal damage and dash corners passed')
