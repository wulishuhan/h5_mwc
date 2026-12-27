const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/game.js','utf8')
const noop=()=>{},hud={getContext:()=>({scale:noop})}
const env={document:{querySelector:()=>hud},window:{},matchMedia:()=>({matches:false}),requestAnimationFrame:noop}
let seed=43
env.Math=Object.create(Math)
env.Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const file of ['arts','world','quests','journey'])vm.runInNewContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),env)
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={reset,start(){start();finishIntro()},physics(dt){physics(dt);finishIntro()},journey,keys,toggle,shot,inGuard,damage,advance,choosing,hurt,wall,get data(){return {player,enemy,mode,bullets,t,stage,run,hazard,mobs,arrival,shrine,arm,incident,profile,story,target:nearest(player)}}}})()'),env)
const scores=new Map()
env.window.localStorage={getItem:k=>scores.get(k),setItem:(k,v)=>scores.set(k,v)}
const sim=env.window.test
function mainRoute(choice){sim.advance(choice);if(sim.data.mode==='fork')tap('Digit1')}
function tap(code){env.window.onkeydown({code,preventDefault:noop});env.window.onkeyup({code});if(sim.data.mode==='intro'&&code!=='KeyT')env.window.onkeydown({code:'Enter',preventDefault:noop})}
sim.reset()
sim.toggle();sim.toggle()
assert.equal(sim.data.mode,'ready')
env.window.onkeydown({code:'KeyJ',preventDefault:noop})
sim.toggle();sim.toggle()
sim.physics(1/120)
assert.equal(sim.data.player.swing,0)
const hero=sim.data.player
for(const [dx,a,spin,expected] of [[30,Math.PI,false,true],[43,Math.PI,false,false],[30,0,false,false],[-30,0,false,false],[-30,0,true,true]]){
 assert.equal(sim.inGuard({x:hero.x+dx,y:hero.y,a},0,spin),expected)
}
for(const fps of [30,60,120]){
 function run(seconds){for(let i=0;i<fps*seconds&&sim.data.mode==='play';i++)for(let j=0;j<120/fps&&sim.data.mode==='play';j++)sim.physics(1/120)}
 sim.reset();sim.start()
 run(70)
 assert.equal(sim.data.mode,'lost')
 env.window.onkeydown({code:'Enter',preventDefault:noop})
 assert.equal(sim.data.mode,'ready')
 sim.reset(1);sim.start()
 const p=sim.data.player
 sim.shot({x:p.x+37,y:p.y},Math.PI,100,false)
 env.window.onkeydown({code:'KeyJ',preventDefault:noop});env.window.onkeyup({code:'KeyJ'})
 run(.075)
 assert.ok(sim.data.bullets.some(b=>b.reflect))
 assert.equal(p.parries,1)
 sim.data.enemy.poise=4
 run(.55)
 assert.equal(p.breaks,1)
 assert.ok(sim.data.enemy.stun>0)
 sim.toggle();assert.equal(sim.data.mode,'pause');sim.toggle()
 for(const option of [0,1]){
 sim.reset()
 for(let stage=0;stage<6;stage++){
 if(stage)mainRoute(option)
 assert.equal(sim.data.stage,stage)
 sim.start()
 assert.equal(sim.data.player.parries+sim.data.player.breaks,0)
 for(let i=0;i<fps*60&&sim.data.mode==='play';i++){
   const {player:p,target:b,arrival}=sim.data,dx=b.x-p.x,dy=b.y-p.y
   sim.keys.clear()
   if(arrival){run(1/fps);continue}
   if(Math.abs(dx)>24)sim.keys.add(dx>0?'KeyD':'KeyA')
   if(Math.abs(dy)>16)sim.keys.add(dy>0?'KeyS':'KeyW')
   sim.keys.add(Math.hypot(dx,dy)>60?'KeyK':'KeyJ')
   if(b.wind>.86&&b.art==='横扫')sim.keys.add('Space')
   run(1/fps)
 }
 if(sim.data.mode==='story')tap('Enter')
 console.log(fps,stage,option,sim.data.mode,sim.data.t.toFixed(1),sim.data.player.hp)
 if(sim.data.mode!=='won')console.log(sim.data.player,sim.data.target,sim.data.mobs.length)
 assert.equal(sim.data.mode,'won')
 assert.equal(sim.choosing(),stage<5)
 }
 }
}
assert.ok(scores.get('nightlamp.v4.path0.clear')>0)
function step(n){for(let i=0;i<n&&sim.data.mode==='play';i++)sim.physics(1/120)}
for(const index of [1,2]){
 sim.reset();tap('Digit'+(index+1));tap('Enter')
 const {player:p,enemy:b}=sim.data
 b.cd=99;b.stun=99
 step(205)
 const h=sim.data.hazard
 assert.equal(h.x,p.x)
 assert.equal(h.y,p.y)
 assert.equal(p.hp,6)
 // Lure the boss onto the locked target and step out.
 b.x=h.x;b.y=h.y;p.x+=56
 step(150)
 assert.equal(b.hp,b.max-(index===1?53:63))
 assert.equal(p.hp,6)
 step(400)
 assert.equal(p.hp,5)
 sim.damage(2000,0,'cut')
 assert.equal(sim.choosing(),false)
 assert.ok(scores.get('nightlamp.v4.practice'+index)>0)
 tap('Enter');assert.equal(sim.data.stage,index)
}
function clearWave(){
 sim.start()
 for(const a of sim.data.mobs)sim.damage(1000,0,'cut',a)
 assert.ok(sim.data.arrival)
 step(180)
 assert.equal(sim.data.arrival,0)
}
sim.reset();clearWave();sim.damage(1000,0,'cut')
tap('Digit2')
assert.equal(sim.data.player.cooldown,.588)
sim.start();step(12000)
assert.equal(sim.data.mode,'lost')
tap('Enter')
assert.equal(sim.data.run.retries,1)
assert.equal(sim.data.stage,1)
assert.equal(sim.data.player.hp,6)
assert.equal(sim.data.player.cooldown,.588)
clearWave();sim.damage(1000,0,'cut');tap('Digit2');tap('Digit1')
clearWave()
sim.data.player.hp=4
sim.data.enemy.poise=5.8
sim.damage(14,0,'shot')
assert.equal(sim.data.player.hp,5)
step(30);sim.damage(1000,0,'cut')
for(let i=3;i<6;i++){mainRoute(0);clearWave();sim.damage(3000,0,'cut')}
tap('Enter')
assert.ok(scores.get('nightlamp.v4.path0.continue')>0)
tap('KeyR')
assert.equal(sim.data.run.gifts.length,0)
assert.equal(sim.data.stage,0)
console.log('Hazards, practice, gifts, retries and scores passed')
tap('KeyH');tap('Digit2')
assert.equal(sim.data.player.hp,3)
assert.equal(sim.data.player.max,3)
sim.start()
const challenger=sim.data.player
challenger.evade=.7
sim.shot({x:challenger.x+37,y:challenger.y},Math.PI,100,false)
tap('KeyJ');step(10)
assert.equal(challenger.parries,1)
assert.equal(challenger.evade,0)
sim.damage(1000,0,'cut')
assert.ok(scores.get('nightlamp.v4.hard.practice1')>0)
tap('Enter')
assert.equal(sim.data.player.hp,3)
console.log('Challenge and separate records passed')

sim.reset()
for(const name of ['重锋','飞羽','鸣月']){
 tap('KeyQ')
 assert.equal(sim.data.arm.name,name)
}
for(let i=0;i<6;i++){
 if(i)mainRoute(0)
 assert.equal(sim.data.mobs.length,Math.min(5,i+2))
 for(const a of sim.data.mobs)assert.ok(!sim.wall(a.x,a.y,7))
 sim.start()
 const {player:p,shrine:s}=sim.data
 p.x=s.x;p.y=s.y
 step(62)
 assert.ok(s.lit&&p.shield)
 sim.hurt()
 assert.equal(p.shield,false)
 assert.equal(p.hp,p.max)
 clearWave()
 sim.damage(3000,0,'cut')
 const mask=(1<<(i+1))-1
 assert.equal(Number(scores.get('nightlamp.seals'))&mask,mask)
}
assert.ok(scores.get('nightlamp.clears')>0)
console.log('Loadouts, shrine shields, collection and unlock passed')

// Verify encounters through player actions, including one-use reforging.
for(let id=0;id<6;id++){
 sim.reset()
 const {run,incident,player:p,mobs,shrine:s}=sim.data
 assert.equal(new Set(run.events).size,6)
 incident.id=id
 sim.start()
 if(id===0){p.x=s.x;p.y=s.y;step(61)}
 if(id===1)sim.damage(500,0,'shot',mobs[1])
 if(id===2){sim.shot({x:p.x+37,y:p.y},Math.PI,100,false);tap('KeyJ');step(10)}
 if(id===5)sim.damage(500,0,'finisher',mobs[0])
 clearWave()
 assert.ok(incident.resolved)
 assert.equal(p.wards,1)
 sim.damage(2000,0,'shot')
 const original=run.offers
 tap('KeyQ')
 const replacements=run.offers
 assert.equal(new Set([...original,...replacements].map(x=>x.name)).size,4)
 tap('KeyQ')
 assert.equal(run.offers,replacements)
 tap('Digit1')
 assert.equal(run.gear[0],replacements[0])
 assert.equal(run.mods[run.gear[0].name],run.gear[0].value)
}
for(const stage of [3,4,5]){
 const skill=env.window.createArts(stage)
 let hits=0,shots=0
 const api={player:{x:240,y:158,hp:6},enemy:{x:300,y:158,hp:600},hurt:()=>hits++,shot:()=>shots++,wall:()=>false,sound:noop,spark:noop}
 function pass(n){while(n--)skill.update(1/120,api)}
 pass(390)
 assert.equal(hits,stage===5?0:1)
 assert.equal(shots,stage===5?6:0)
 skill.reset();hits=shots=0;pass(200);api.enemy.stun=1;pass(180)
 assert.equal(hits+shots,0)
}
console.log('All six incidents, reforging, boss casts and interruptions passed')
for(const [stage,rage,want] of [[6,false,3],[7,false,0],[8,false,0],[8,true,8]]){
 const skill=env.window.createArts(stage)
 let hits=0,shots=0
 const api={player:{x:180,y:150,hp:6},enemy:{x:300,y:150,hp:800,rage},hurt:()=>hits++,shot:()=>shots++,wall:()=>false,sound:noop,spark:noop}
 for(let i=0;i<400;i++)skill.update(1/120,api)
 assert.equal(hits,1)
 assert.equal(shots,want)
}
function winCampaign(choice){
 sim.reset()
 tap('Digit1');tap('Enter');assert.equal(sim.data.story.scene,'opening');tap('Enter')
 for(let i=0;i<6;i++){
   assert.equal(sim.data.stage,i)
   clearWave();sim.damage(3000,0,'cut')
   if(i===5)break
   sim.advance(0)
   if(i!==1&&i!==3)continue
   assert.equal(sim.data.mode,'fork')
   tap('Digit2')
   assert.equal(sim.data.story.scene,i===1?'mirror':'bell')
   tap('Enter');sim.start()
   assert.equal(sim.data.mobs.length,0)
   assert.equal(sim.data.stage,i===1?6:7)
   sim.damage(3000,0,'cut')
   assert.equal(sim.data.mode,'relic')
   tap(choice)
 }
 assert.equal(sim.data.stage,8)
 assert.equal(sim.data.story.scene,'abyss')
 assert.equal(sim.data.run.relics.length,2)
 tap('Enter');sim.start()
 step(18000)
 assert.equal(sim.data.mode,'lost')
 tap('Enter');sim.start()
 assert.equal(sim.data.stage,8)
 assert.equal(sim.data.run.relics.length,2)
 const {player:p,enemy:b}=sim.data
 if(choice==='Digit1'){
   sim.shot({x:p.x+37,y:p.y},Math.PI,100,false)
   tap('KeyJ');step(9)
   assert.equal(sim.data.bullets.filter(o=>o.reflect).length,2)
   sim.damage(20,0,'finisher')
   assert.ok(b.poise>=3.45)
 }else{
   p.shots=2;tap('KeyK');step(1)
   assert.equal(sim.data.bullets.length,3)
   b.poise=b.limit-.01;const shields=p.wards
   sim.damage(10,0,'shot')
   assert.equal(p.wards,shields+1)
 }
 sim.damage(3000,0,'cut')
 assert.equal(sim.data.story.scene,'true')
 tap('Enter');assert.equal(sim.data.mode,'won')
}
winCampaign('Digit1');winCampaign('Digit2')
const before=sim.data.profile.dust
tap('KeyR');tap('KeyL')
for(let i=0;i<4;i++)tap('Digit1')
const stored=JSON.parse(scores.get('nightlamp.lodge.v1'))
assert.equal(stored.archive,15)
assert.equal(stored.found,7)
assert.equal(stored.levels[0],3)
assert.equal(stored.dust,before-24)
tap('Digit6');assert.equal(sim.data.stage,8)
assert.ok(sim.data.run.practice)
sim.damage(3000,0,'cut')
assert.equal(sim.data.profile.dust,before-24)
console.log('Branch keys, relics, secret fight, retry, true ending and lodge passed')
// Play both optional routes from the entry point with simulated controls.
for(const option of [0,1]){
 sim.reset()
 for(const map of [0,1,6,2,3,7,4,5,8]){
   assert.equal(sim.data.stage,map)
   sim.start()
   for(let i=0;i<5400&&sim.data.mode==='play';i++){
     const {player:p,target:b,arrival}=sim.data,dx=b.x-p.x,dy=b.y-p.y
     sim.keys.clear()
     if(!arrival){
       if(Math.abs(dx)>24)sim.keys.add(dx>0?'KeyD':'KeyA')
       if(Math.abs(dy)>16)sim.keys.add(dy>0?'KeyS':'KeyW')
       sim.keys.add(Math.hypot(dx,dy)>60?'KeyK':'KeyJ')
       if(b.wind>.86&&b.art==='横扫')sim.keys.add('Space')
     }
     step(2)
   }
   console.log('Path',option,map,sim.data.mode,sim.data.t.toFixed(1),sim.data.player.hp)
   if(map<5)sim.advance(option)
   if(sim.data.mode==='fork')tap('Digit2')
   if(sim.data.mode==='relic')tap(option?'Digit1':'Digit2')
   if(map===8)assert.equal(sim.data.story?.scene,'true')
   if(sim.data.mode==='story')tap('Enter')
 }
}
// Select battles directly from the chapter map.
sim.reset()
tap('KeyF')
const worldData=sim.data.profile.travel
function walkEastTo(x){
 const p=sim.data.player
 sim.keys.add('KeyD')
 for(let j=0;j<700&&p.x<x;j++){
   const prev=p.x
   step(1)
   assert.ok(Math.abs(p.x-prev)<1.1,'Unexpected displacement')
 }
 sim.keys.clear()
 assert.ok(p.x>=x,'Stopped at '+p.x+' on the way to '+x)
}
function exploreClear(){
 const {player:p,enemy:b,run:r}=sim.data
 function kills(){
   assert.ok(sim.data.mobs.length)
   for(const a of sim.data.mobs){
     assert.ok(!sim.wall(a.x,a.y,7))
     sim.damage(500,0,'cut',a)
   }
   step(55)
 }
 assert.equal(r.trail.room,0)
 kills()
 tap('Digit2');tap('Enter')
 assert.equal(r.trail.room,0)
 sim.damage(5000,0,'cut')
 assert.equal(b.hp,b.max)
 walkEastTo(-800)
 assert.equal(r.trail.room,1)
 kills()
 sim.keys.add('KeyA');step(100);sim.keys.clear()
 assert.ok(p.x<-850)
 walkEastTo(-592)
 step(64)
 assert.ok(sim.data.shrine.lit)
 p.hp=3
 walkEastTo(-450)
 assert.equal(p.hp,5);assert.equal(p.wards,1)
 walkEastTo(-382)
 assert.equal(r.trail.room,2)
 assert.ok(sim.data.mobs.some(a=>a.captain))
 kills()
 walkEastTo(-90)
 assert.equal(r.mods['锋锐'],4)
 sim.keys.add('KeyS');step(16);sim.keys.clear()
 walkEastTo(184)
 assert.equal(r.trail.room,3)
 assert.equal(sim.data.mode,'play')
 assert.equal(b.hp,b.max)
 sim.damage(5000,0,'cut')
 assert.equal(sim.data.mode,'won')
 tap('KeyR')
}
function commission(code){tap(code);tap('KeyE');tap('Escape')}
commission('KeyZ')
assert.equal(worldData.accepted,1)
worldData.herbs=32 // compatible with herbs collected out of order in older saves
for(const i of [5,2]){
 tap('Digit'+i)
 assert.ok(sim.data.run.explore)
 exploreClear()
}
assert.equal(worldData.herbs,35)
commission('KeyZ')
assert.equal(worldData.done,1)
assert.equal(worldData.ore,15)
tap('KeyB');tap('Digit1');tap('Escape')
assert.equal(worldData.forge,1)
commission('KeyX');commission('KeyC')
for(const i of [3,6]){
 tap('Digit'+i)
 assert.ok(sim.data.run.explore)
 exploreClear()
}
commission('KeyX');commission('KeyC')
assert.equal(worldData.done,7)
assert.ok(worldData.visits&2)
tap('Escape');tap('KeyT');tap('Enter')
assert.ok(sim.data.run.daily)
sim.damage(5000,0,'cut')
const ore=worldData.ore
tap('Enter');sim.damage(5000,0,'cut')
assert.equal(worldData.ore,ore)
assert.equal(worldData.dailyCount,1)
assert.ok(JSON.parse(scores.get('nightlamp.lodge.v1')).travel.medals)
console.log('Chapter selection, quests, forging, medals and daily replay passed')
// Navigate the same entry points as the title screen without relying on layout coordinates.
sim.reset()
tap('Escape');tap('Escape');tap('Escape')
tap('Enter')
assert.equal(sim.data.mode,'journey')
tap('KeyI');tap('Digit1');tap('Digit2')
assert.equal(sim.data.arm.name,'重锋')
tap('Escape')
assert.equal(sim.data.mode,'ready')
tap('ArrowDown');tap('ArrowDown');tap('Enter')
tap('ArrowDown');tap('Enter')
tap('ArrowDown');tap('ArrowRight');tap('ArrowUp');tap('Enter')
assert.ok(sim.data.run.practice)
assert.equal(sim.data.mobs.length,0)
tap('Escape');tap('KeyR');tap('Escape')
tap('ArrowUp');tap('Enter');tap('ArrowDown');tap('Enter')
assert.equal(scores.get('nightlamp.steady'),'1')
console.log('Title, inventory, practice and settings navigation passed')
tap('Escape');tap('KeyF')
const J=sim.journey
const points=env.window.mapGates
worldData.wins=0
sim.data.profile.found=0
tap('Digit9')
assert.equal(sim.data.mode,'journey')
for(const [i,[x,y]] of points.entries()){
 J.pointer(x,y+14)
 if(sim.data.mode==='intro')tap('Enter')
 assert.equal(sim.data.stage,i)
 assert.ok(sim.data.run.explore)
 exploreClear()
 assert.ok(worldData.visits&(1<<i))
}
assert.equal(worldData.herbs,63)
assert.equal(worldData.wins,511)
console.log('Nine map buttons and unlock passed')
// Fight and walk the entire first chapter with normal controls.
{
 tap('Digit1')
 const {run:r,player:p}=sim.data
 function fightRoom(){
   for(let j=0;j<3600&&sim.data.mobs.length&&sim.data.mode==='play';j++){
     const b=sim.data.target,dx=b.x-p.x,dy=b.y-p.y
     sim.keys.clear()
     if(Math.abs(dx)>24)sim.keys.add(dx>0?'KeyD':'KeyA')
     if(Math.abs(dy)>16)sim.keys.add(dy>0?'KeyS':'KeyW')
     sim.keys.add(Math.hypot(dx,dy)>60?'KeyK':'KeyJ')
     step(1)
   }
   sim.keys.clear()
   assert.equal(sim.data.mobs.length,0)
 }
 function follow(x){
   for(let j=0;j<900;j++){
     sim.keys.clear()
     if(Math.abs(p.y-160)>2)sim.keys.add(p.y<160?'KeyS':'KeyW')
     else if(Math.abs(p.x-x)>2)sim.keys.add(p.x<x?'KeyD':'KeyA')
     else break
     step(1)
   }
   sim.keys.clear()
 }
 fightRoom();follow(-798)
 fightRoom();follow(-592);step(70);follow(-450)
 assert.ok(r.trail.items[1])
 follow(-382);fightRoom();follow(-91)
 assert.ok(r.trail.items[2])
 follow(190)
 assert.equal(r.trail.room,3)
 step(24000)
 assert.equal(sim.data.mode,'lost')
 tap('Enter')
 assert.equal(r.trail.room,0)
 assert.ok(!r.trail.items.length&&!r.mods['锋锐']&&!sim.data.player.wards)
 tap('Escape');tap('KeyR')
}
console.log('Courtyard, shrine lighting, captain combat and retry reset passed')
for(const [j,index,total] of [[0,0,9],[1,1,9],[2,3,11]]){
 const {wins,ore}=worldData,dust=sim.data.profile.dust
 J.pointer(124+j*136,250)
 assert.ok(sim.data.run.hunt)
 assert.equal(sim.data.stage,index)
 let wave=0
 for(let i=0;i<120*55&&sim.data.mode==='play';i++){
   const {player:p,target:b,run,mobs}=sim.data
   if(wave!==run.wave){
     wave=run.wave
     for(const a of mobs){
       assert.ok(!sim.wall(a.x,a.y,7))
       assert.ok(Math.hypot(p.x-a.x,p.y-a.y)>84)
     }
   }
   const dx=b.x-p.x,dy=b.y-p.y
   sim.keys.clear()
   if(Math.abs(dx)>24)sim.keys.add(dx>0?'KeyD':'KeyA')
   if(Math.abs(dy)>16)sim.keys.add(dy>0?'KeyS':'KeyW')
   sim.keys.add(Math.hypot(dx,dy)>60?'KeyK':'KeyJ')
   sim.physics(1/120)
 }
 console.log('Patrol',index,sim.data.mode,sim.data.t.toFixed(1),sim.data.player.hp)
 assert.equal(sim.data.mode,'won')
 assert.equal(sim.data.incident.kills,total)
 assert.equal(worldData.wins,wins)
 assert.equal(worldData.ore,ore+2)
 assert.equal(sim.data.profile.dust,dust+1)
 tap('Enter')
 assert.equal(sim.data.run.wave,1)
 tap('Escape');tap('KeyR')
 assert.equal(sim.data.mode,'journey')
}
tap('KeyJ')
assert.ok(sim.data.run.hunt)
for(const a of sim.data.mobs)sim.damage(500,0,'cut',a)
const pack=sim.data.mobs
sim.damage(500,0,'cut',pack[0])
sim.data.player.evade=.5;sim.data.player.energy=2
sim.damage(500,0,'cut',pack[2])
assert.equal(sim.data.player.evade,0)
assert.equal(sim.data.player.energy,3)
const lancer=sim.data.mobs.find(a=>a.lancer)
lancer.lunge=85
sim.damage(1,0,'finisher',lancer)
assert.equal(lancer.lunge,0)
assert.ok(lancer.stun>0)
console.log('Patrol replay, multi-kill and spear interruption passed')
const furyNames=new Set()
for(let i=0;i<9;i++){
 sim.reset(i);if(i)sim.start();else clearWave()
 const {enemy:b,player:p}=sim.data
 sim.damage(b.max/2,0,'cut')
 assert.ok(b.shift>0)
 step(115)
 assert.ok(b.fury)
 furyNames.add(b.fury.name)
 assert.ok(!sim.wall(b.x,b.y,10))
 assert.equal(sim.data.hazard,null)
 step(60)
 assert.equal(b.wind,0)
 for(let k=0;k<245&&b.fury;k++)step(1)
 assert.ok(b.opening>.75)
 const hp=b.hp
 sim.damage(20,0,'trap')
 assert.equal(hp-b.hp,25)
 step(102)
 assert.equal(b.opening,0)
 assert.ok(p.hp>0)
}
assert.equal(furyNames.size,9)
sim.reset(2);sim.start()
const caster=sim.data.enemy
sim.damage(caster.max/2,0,'cut');step(121)
caster.poise=caster.limit-.01
sim.damage(1,0,'shot')
assert.ok(!caster.fury&&caster.stun>0)
step(110)
assert.equal(sim.data.player.hp,6)
for(const action of ['parry','wall','hit']){
 sim.reset(1);sim.start()
 const {player:p,enemy:b}=sim.data
 Object.assign(b,{dash:136,x:205,y:action==='wall'?116:162,angle:Math.PI})
 if(action==='parry')tap('KeyJ')
 step(22)
 if(action==='hit'){assert.equal(p.hp,5);continue}
 assert.equal(p.hp,6)
 assert.ok(b.opening>0&&!b.dash)
 assert.equal(p.parries,Number(action==='parry'))
 if(action==='wall')assert.ok(b.x>=202)
}
console.log('Nine fury attacks, stagger cancellation, punish damage and rush counters passed')
