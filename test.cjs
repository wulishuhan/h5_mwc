const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/game.js','utf8')
const noop=()=>{},hud={getContext:()=>({scale:noop})}
const env={document:{querySelector:()=>hud},window:{},matchMedia:()=>({matches:false}),requestAnimationFrame:noop}
let seed=43
env.Math=Object.create(Math)
env.Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const file of ['arts','combat','terrain','dungeon','horde','world','quests','journey'])vm.runInNewContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),env)
function boot(){vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={reset,enterRoom,spawnLoot,followTrail,camera,cameraY,treasures,claimTreasure,lockStrike,practiceFight,start(){start();finishIntro()},physics(dt){physics(dt);finishIntro()},journey,keys,toggle,shot,inGuard,damage,advance,choosing,hurt,wall,get data(){return {kit,player,enemy,mode,bullets,t,stage,run,hazard,mobs,arrival,shrine,arm,incident,profile,story,target:nearest(player)}}}})()'),env)}
boot()
const scores=new Map()
env.window.localStorage={getItem:k=>scores.get(k),setItem:(k,v)=>scores.set(k,v)}
let sim=env.window.test
function mainRoute(choice){sim.advance(choice);if(sim.data.mode==='fork')tap('Digit1')}
function tap(code){env.window.onkeydown({code,preventDefault:noop});env.window.onkeyup({code});if(sim.data.mode==='intro'&&code!=='KeyT')env.window.onkeydown({code:'Enter',preventDefault:noop})}
function fight(){
 const {player:p,target:b,arrival}=sim.data
 sim.keys.clear()
 if(arrival)return
 const dx=b.x-p.x,dy=b.y-p.y
 if(b.kind==='boss'){
   if(Math.hypot(dx,dy)<85&&Math.floor(sim.data.t*8)%2===0)tap('KeyE')
   const m=b.strike
   if(m&&!m.hit&&m.age>m.wind-.135&&!p.evade){
     sim.keys.add('Space')
     sim.keys.add(m.kind==='D'?(p.y>151?'KeyW':'KeyS'):(p.x>240?'KeyA':'KeyD'))
     return
   }
 }
 let x=Math.abs(dx)>24?Math.sign(dx):0,y=Math.abs(dy)>16?Math.sign(dy):0
 // Walk around a lantern when the target lies directly behind it.
 if(x&&!y&&sim.wall(p.x+x*4,p.y,7))y=sim.wall(p.x+x*4,p.y-15,7)?1:-1
 if(y&&!x&&sim.wall(p.x,p.y+y*4,7))x=sim.wall(p.x-19,p.y+y*4,7)?1:-1
 if(x)sim.keys.add(x>0?'KeyD':'KeyA')
 if(y)sim.keys.add(y>0?'KeyS':'KeyW')
 sim.keys.add(Math.hypot(dx,dy)>60?'KeyK':'KeyJ')
 if(b.wind>.86&&(b.art==='横扫'||b.art==='冲锋'))sim.keys.add('Space')
}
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
   fight()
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
function step(n){for(let i=0;i<n&&sim.data.mode==='play';i++){
 sim.physics(1/120)
 if(sim.data.run.trail)sim.followTrail(1/120)
}}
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
sim.reset();clearWave();sim.damage(10000,0,'cut')
tap('Digit2')
assert.equal(sim.data.player.cooldown,.84)
sim.start();step(12000)
assert.equal(sim.data.mode,'lost')
tap('Enter')
assert.equal(sim.data.run.retries,1)
assert.equal(sim.data.stage,1)
assert.equal(sim.data.player.hp,6)
assert.equal(sim.data.player.cooldown,.84)
clearWave();sim.damage(10000,0,'cut');tap('Digit2');tap('Digit1')
clearWave()
sim.data.player.hp=4
sim.data.enemy.poise=5.8
sim.damage(14,0,'shot')
assert.equal(sim.data.player.hp,4)
step(30);sim.damage(10000,0,'cut')
for(let i=3;i<6;i++){mainRoute(0);clearWave();sim.damage(3000,0,'cut')}
tap('Enter')
assert.ok(scores.get('nightlamp.v4.path0.continue')>0)
tap('KeyR')
assert.equal(sim.data.run.loot.bag.length,0)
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
sim.damage(10000,0,'cut')
assert.ok(scores.get('nightlamp.v4.hard.practice1')>0)
tap('Enter')
assert.equal(sim.data.player.hp,3)
console.log('Challenge and separate records passed')

sim.reset()
tap('KeyQ');assert.equal(sim.data.arm.name,'鸣月')
for(let i=0;i<6;i++){
 if(i)mainRoute(0)
 assert.equal(sim.data.mobs.length,[8,9,10,12,12,13][i])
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
 assert.equal(run.offers,original)
 assert.notEqual(original[0].kind,original[1].kind)
 tap('Digit1')
 assert.equal(run.loot.bag[0],original[0])
 assert.equal(run.loot.worn[0],original[0])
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
 const archive=JSON.parse(scores.get('nightlamp.campaign.v1'))
 assert.equal(archive.stage,8)
 if(choice==='Digit2'){
   const original=sim.data.run
   boot();sim=env.window.test
   tap('Digit1');tap('ArrowDown');tap('Enter')
   assert.equal(sim.data.mode,'ready')
   assert.equal(sim.data.stage,8)
   assert.equal(sim.data.run.retries,original.retries+1)
   for(const key of ['mods','relics','events','time','peak','parries','breaks','earned','path','hard']){
     assert.deepEqual(sim.data.run[key],original[key])
   }
 }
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
   assert.ok(sim.data.kit.bursts.some(v=>v.r===84))
 }else{
   p.shots=2;tap('KeyK');step(1)
   assert.ok(sim.data.bullets.length>=3)
   b.poise=b.limit-.01;const shields=p.wards
   sim.damage(10,0,'shot')
   assert.equal(p.wards,shields+1)
 }
 sim.damage(10000,0,'cut')
 assert.equal(sim.data.story.scene,'true')
 assert.equal(scores.get('nightlamp.campaign.v1'),'')
 tap('Enter');assert.equal(sim.data.mode,'won')
}
winCampaign('Digit1');winCampaign('Digit2')
const before=sim.data.profile.dust
tap('KeyR');tap('KeyL')
const stored=JSON.parse(scores.get('nightlamp.lodge.v1'))
assert.equal(stored.archive,15)
assert.equal(stored.found,7)
assert.equal(stored.dust,before)
assert.notEqual(sim.data.mode,'lodge')
console.log('Branch keys, relics, secret fight, retry and true ending passed')
// Play both optional routes from the entry point with simulated controls.
for(const option of [0,1]){
 sim.reset()
 for(const map of [0,1,6,2,3,7,4,5,8]){
   assert.equal(sim.data.stage,map)
   sim.start()
   for(let i=0;i<5400&&sim.data.mode==='play';i++){
     fight()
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
function walkTo(x=240,y=151){
 const {player:p}=sim.data
 for(let i=0;i<600;i++){
   const dx=x-p.x,dy=y-p.y
   if(Math.abs(dx)<2&&Math.abs(dy)<2)return
   // Follow the unblocked central paths, starting from a doorway.
   const horizontal=Math.abs(dy)<2||Math.abs(dx)>2&&Math.abs(p.x-240)>60
   const key=horizontal?(dx>0?'KeyD':'KeyA'):(dy>0?'KeyS':'KeyW')
   sim.keys.add(key);step(1);sim.keys.clear()
 }
 assert.fail('Blocked at '+p.x+','+p.y+' in room '+sim.data.run.trail.room)
}
function cross(d){
 const a=sim.data.run.trail,from=a.room,to=a.rooms[from].doors[d]
 assert.ok(a.allowed(a.rooms[from],d))
 walkTo()
 sim.keys.add({L:'KeyA',R:'KeyD',U:'KeyW',D:'KeyS'}[d])
 for(let i=0;i<540&&from===a.room;i++){
   const p=sim.data.player,x=p.x-sim.camera(),y=p.y-sim.cameraY()
   step(1)
   if(a.room!==from){
     assert.ok(a.crossing)
     assert.ok(Math.hypot(x-p.x+sim.camera(),y-p.y+sim.cameraY())<6,'Crossed without a screen jump')
   }
 }
 sim.keys.clear()
 assert.equal(a.room,to,'Crossing '+d+' from '+from)
}
function exploreClear(){
 const {player:p,enemy:b,run:r}=sim.data,a=r.trail
 assert.equal(a.room,0)
 assert.equal(a.rooms.length,11)
 assert.equal(a.rooms.filter(r=>r.seen&&r.kind==='secret').length,0)
 assert.equal(a.allowed(a.rooms[5],a.route[5]),true)
 tap('Digit2');tap('Enter')
 assert.equal(a.room,0)
 sim.damage(10000,0,'cut')
 assert.equal(b.hp,b.max)
 for(const [i,d] of [...a.route].entries()){
   assert.equal(a.room,i)
   assert.ok(sim.data.mobs.length)
   if(i===4){
     const chief=sim.data.mobs.find(m=>m.captain)
     assert.ok(chief)
     if(sim.data.stage===0){
       Object.assign(chief,{x:p.x,y:p.y-32,cd:0,stun:0})
       step(1)
       assert.ok(chief.slam&&chief.wind)
       sim.damage(1,0,'finisher',chief)
       assert.equal(chief.wind,0)
       assert.ok(chief.stun>0)
       chief.hp=chief.max/2;chief.stun=0
       step(1)
       assert.ok(chief.rage)
     }
   }
   for(let n=0;n<4&&sim.data.mobs.length;n++){
     for(const m of sim.data.mobs){
       assert.ok(!sim.wall(m.x,m.y,7))
       sim.damage(5000,0,'cut',m)
     }
   }
   assert.equal(sim.data.mobs.length,0)
   if(i===1){
     cross(a.dirs[a.route[0]][2])
     assert.equal(a.room,0);assert.equal(sim.data.mobs.length,0)
     cross(a.route[0])
   }
   if(a.rooms[i].kind==='lamp'){
     p.hp=3
     walkTo();step(64)
     assert.ok(sim.data.shrine.lit)
     assert.equal(p.hp,5);assert.equal(p.wards,1)
   }
   if(i===4){
     assert.equal(a.keys,3)
     walkTo();walkTo(157);tap('KeyF')
     assert.equal(a.rooms[i].used,true)
     walkTo(323);tap('KeyF')
     assert.equal(r.mods['踏影'],undefined)
   }
   if(i===5){
     const before=a.loot.opened
     walkTo();tap('KeyF')
     assert.equal(a.loot.opened,before+1)
     assert.ok(a.rooms[i].drops.some(o=>o.slot))
   }
   cross(d)
 }
 assert.equal(a.room,6)
 assert.equal(sim.data.incident.kills,[103,108,108,108,120,120,125,125,125][sim.data.stage])
 assert.equal(sim.data.mode,'play')
 assert.equal(b.hp,b.max)
 sim.damage(10000,0,'cut')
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
const untouched=worldData.ore
tap('KeyB');tap('Digit1');tap('Escape')
assert.equal(worldData.ore,untouched)
commission('KeyX');commission('KeyC')
for(const i of [3,6]){
 if(i===6)sim.journey.scroll(480)
 tap('Digit'+((i-1)%5+1))
 assert.ok(sim.data.run.explore)
 exploreClear()
}
commission('KeyX');commission('KeyC')
assert.equal(worldData.done,7)
assert.ok(worldData.visits&2)
tap('Escape');tap('KeyT');tap('Enter')
assert.ok(sim.data.run.daily)
sim.damage(10000,0,'cut')
const ore=worldData.ore
tap('Enter');sim.damage(10000,0,'cut')
assert.equal(worldData.ore,ore)
assert.equal(worldData.dailyCount,1)
assert.ok(JSON.parse(scores.get('nightlamp.lodge.v1')).travel.medals)
console.log('Chapter selection, quests, forging, medals and daily replay passed')
// Navigate the same entry points as the title screen without relying on layout coordinates.
sim.reset()
tap('Escape');tap('Escape');tap('Escape')
tap('Enter')
assert.equal(sim.data.mode,'play')
assert.equal(sim.data.stage,0)
tap('Escape');tap('KeyR')
assert.equal(sim.data.mode,'journey')
tap('KeyB');tap('Escape')
assert.equal(sim.data.arm.name,'鸣月')
tap('Escape')
assert.equal(sim.data.mode,'ready')
tap('ArrowDown');tap('ArrowDown');tap('Enter')
tap('Enter')
tap('ArrowDown');tap('ArrowRight');tap('ArrowUp');tap('Enter')
assert.ok(sim.data.run.practice)
assert.equal(sim.data.mobs.length,0)
tap('Escape');tap('KeyR');tap('Escape');tap('Escape')
tap('ArrowUp');tap('Enter');tap('ArrowDown');tap('Enter')
assert.equal(scores.get('nightlamp.steady'),'1')
console.log('Title, inventory, practice and settings navigation passed')
tap('Escape');tap('KeyF')
const J=sim.journey
const points=Array.from({length:9},(_,i)=>env.window.atlasPoint(i))
worldData.wins=0
sim.data.profile.found=0
J.scroll(480);tap('Digit4');J.scroll(-480)
assert.equal(sim.data.mode,'journey')
for(const [i,[x,y]] of points.entries()){
 const worldX=x+Math.floor(i/5)*480
 if(worldX-J.offset>445){J.press(460,154,2);J.moveMap(180,2);J.release(2,false)}
 J.pointer(worldX-Math.round(J.offset),y+14)
 for(let tick=0;tick<360&&sim.data.mode==='journey';tick++)J.travelStep(1/60)
 if(sim.data.mode==='intro')tap('Enter')
 assert.equal(sim.data.stage,i)
 assert.ok(sim.data.run.explore)
 exploreClear()
 assert.ok(worldData.visits&(1<<i))
}
assert.equal(worldData.herbs,63)
assert.equal(worldData.wins,511)
console.log('Nine map buttons and unlock passed')
// Fight through the first chapter, take the side loop and test one-shot rewards.
{
 J.scroll(-J.offset);tap('Digit1')
 const {run:r,player:p}=sim.data,a=r.trail
 assert.equal(a.route,'LLUURD')
 function fightRoom(){
   for(let j=0;j<3600&&sim.data.mobs.length&&sim.data.mode==='play';j++){
     fight()
     if(j%45===0)tap('KeyE')
     step(1)
   }
   sim.keys.clear()
   assert.equal(sim.data.mobs.length,0)
   step(50)
 }
 function claim(){
   assert.ok(sim.data.mobs.length)
   fightRoom()
   walkTo()
   if(a.altars[a.rooms[a.room].kind])walkTo(157)
   const n=a.effects.length
   tap('KeyF');tap('KeyF')
   assert.equal(a.effects.length,n+1)
 }
 fightRoom();cross('L');fightRoom()
 cross('D');claim();assert.equal(r.mods['轻身'],undefined)
 cross('L');claim();assert.equal(p.wards,1)
 cross('U');fightRoom();walkTo();step(65)
 assert.ok(a.keys&1)
 cross('U');fightRoom();cross('L')
 assert.equal(r.mods['锋锐'],undefined)
 claim();assert.equal(r.mods['轻身'],undefined)
 cross('R');cross('U');fightRoom()
 assert.ok(a.keys&2)
 cross('L');claim();cross('R')
 walkTo();walkTo(323);tap('KeyF')
 assert.ok(a.rooms[a.room].used)
 cross('R');fightRoom()
 walkTo();tap('KeyF')
 assert.equal(a.loot.opened,3)
 cross('D')
 assert.equal(a.room,6)
 assert.ok(a.rooms.every(q=>q.visited))
 step(24000)
 assert.equal(sim.data.mode,'lost')
 tap('Enter')
 assert.equal(r.trail.room,0)
 assert.ok(!r.trail.keys&&!r.trail.effects.length&&!r.mods['锋锐']&&!sim.data.player.wards)
 tap('Escape');tap('KeyR')
}
console.log('Courtyard, shrine lighting, captain combat and retry reset passed')
J.scroll(-J.offset)
for(const [j,key] of ['KeyJ','KeyK','KeyL','KeyU','KeyI'].entries()){
 if(j===0)J.pointer(100,250)
 else tap(key)
 if(sim.data.mode==='intro')tap('Enter')
 assert.ok(sim.data.run.duel)
 assert.equal(sim.data.stage,j)
 assert.equal(sim.data.mobs.length,0)
 const {enemy:b,run:r}=sim.data
 for(let n=0;n<4;n++){
   b.shift=0
   sim.damage(Math.ceil(.21*b.max),0,'cut')
   assert.equal(r.loot.bag.length,n+1)
 }
 sim.damage(9999,0,'shot')
 tap('KeyR')
 assert.equal(sim.data.mode,'journey')
}
openCourtyard(0)
sim.enterRoom(sim.data.run.trail.rooms.find(q=>q.kind==='armory').id)
const guard=sim.data.mobs.find(a=>a.guard)
guard.stun=0 // Isolate directional defense from the spawn stagger bonus.
const front=guard.angle+Math.PI
const guardHp=guard.hp
sim.damage(10,front,'shot',guard)
assert.equal(guard.guard,2)
assert.equal(guardHp-guard.hp,4)
sim.damage(10,guard.angle,'shot',guard)
assert.equal(guard.guard,2)
assert.equal(guardHp-guard.hp,14)
sim.damage(10,front,'finisher',guard)
assert.equal(guard.guard,0)
assert.ok(guard.stun>=.6)
tap('Escape');tap('KeyR')
openCourtyard(0)
sim.enterRoom(sim.data.run.trail.rooms.find(q=>q.kind==='armory').id)
const pack=sim.data.mobs
sim.damage(500,0,'cut',pack[0])
sim.data.player.evade=.5;sim.data.player.energy=2
sim.damage(500,0,'cut',pack[2])
assert.equal(sim.data.player.evade,0)
assert.equal(sim.data.player.energy,3)
const lancer=sim.data.mobs.find(a=>a.lancer&&!a.role)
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
 if(action==='hit'){assert.equal(p.hp,4);continue}
 assert.equal(p.hp,6)
 assert.ok(b.opening>0&&!b.dash)
 assert.equal(p.parries,Number(action==='parry'))
 if(action==='wall')assert.ok(b.x>=202)
}
console.log('Nine fury attacks, stagger cancellation, punish damage and rush counters passed')

// The opening combo locks its target. Check standing, walking and dodging
// against the actual hit time rather than bypassing collision with test damage.
for(const [stage,kind] of [[4,'J'],[1,'D'],[2,'C']]){
 for(const choice of ['stand','walk','dash']){
   sim.reset(stage);sim.start()
   const {enemy:b,player:p}=sim.data
   Object.assign(b,{x:240,y:151,hp:b.max*.76})
   Object.assign(p,{x:202,y:151})
   step(1)
   assert.equal(b.strike.kind,kind)
   const ticks=Math.ceil(b.strike.wind*120)
   if(choice==='walk')sim.keys.add(kind==='D'?'KeyS':'KeyA')
   step(ticks-10)
   assert.equal(p.hp,p.max)
   if(choice==='dash')tap('Space')
   step(12)
   assert.equal(p.hp,p.max-(choice==='stand'?2:0))
 }
}
for(let stage=0;stage<9;stage++){
 sim.reset(stage);if(stage)sim.start();else clearWave()
 const {enemy:b,player:p}=sim.data
 b.hp=b.max*.24;b.rage=true;p.immune=10
 step(1)
 assert.ok(b.lastStand)
 const chain=b.strike.chain
 assert.equal(chain.length,stage===8?4:3)
 let n=0
 for(let i=0;i<600&&b.strike;i++){
   const move=b.strike
   step(1)
   if(move!==b.strike){
     assert.ok(!sim.wall(b.x,b.y,10))
     n++
   }
 }
 assert.equal(n,chain.length)
 assert.ok(b.opening>0)
}
console.log('Boss combo timing, heavy hits, evasion and nine final phases passed')

sim.reset(0,true);clearWave();sim.damage(3000,0,'cut');sim.advance(1)
const slot='nightlamp.campaign.v1',snapshot=scores.get(slot)
assert.equal(JSON.parse(snapshot).stage,1)
sim.reset(2);sim.start();sim.damage(3000,0,'cut')
assert.equal(scores.get(slot),snapshot)
boot();sim=env.window.test
tap('Digit1');tap('ArrowDown');tap('Enter')
assert.equal(sim.data.player.max,3)
assert.equal(sim.data.player.cooldown,.84)
assert.equal(sim.data.arm.name,['鸣月','重锋','飞羽'][JSON.parse(snapshot).weapon])
assert.equal(sim.data.stage,1)
for(const bad of ['{',JSON.stringify({...JSON.parse(snapshot),bag:['?']}),JSON.stringify({...JSON.parse(snapshot),worn:['unknown']})]){
 scores.set(slot,bad)
 boot();sim=env.window.test
 tap('Digit1');tap('ArrowDown');tap('Enter')
 assert.equal(sim.data.mode,'ready')
 assert.equal(sim.data.stage,0)
}
console.log('Campaign reload, hidden stage, practice isolation and invalid saves passed')

// Exercise the same layout and camera arguments as the live expedition renderer.
const gradient=()=>({addColorStop:noop})
const canvasContext=()=>new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
const renderer={window:{},document:{createElement:()=>({getContext:canvasContext})}}
vm.runInNewContext(fs.readFileSync(__dirname+'/room.js','utf8'),renderer)
const ctx=canvasContext(),tiles=[]
ctx.drawImage=(...args)=>{if(args.length===9)tiles.push(args.slice(5))}
const layouts=[[[171,201]],[[168,109]],[[106,119]],[[115,115]]]
for(let stage=0;stage<9;stage++){
 for(const camera of [-1248,-1040,-832,-624,-416,-208,0]){
   tiles.length=0
   renderer.window.paintRoad(ctx,0,stage,layouts,camera)
   for(let x=camera+32;x<camera+448;x++){
     assert.ok(tiles.some(([left,top,w,h])=>left<=x&&left+w>x&&top<=71&&top+h>232),'Missing floor at '+x)
   }
 }
}
console.log('All nine expedition backgrounds and connecting passages passed')
for(let i=0;i<9;i++){
 const a=env.window.createDungeon(i,[])
 const cells=new Set(a.rooms.map(r=>r.x+','+r.y))
 assert.equal(cells.size,11)
 assert.equal(new Set(a.rooms.map(r=>r.kind)).size,11)
 let edges=0
 for(const r of a.rooms){
   if(r.kind!=='boss'){
     const waves=env.window.hordePlan(r.kind,i)
     assert.ok(waves.length,'Missing guards in '+r.kind+' at stage '+i)
     for(const wave of waves)assert.match(wave,/^[ihbmwClgcs]{1,12}$/)
   }
   for(const [d,j] of Object.entries(r.doors)){
     const [dx,dy,opposite]=a.dirs[d],q=a.rooms[j]
     assert.equal(q.doors[opposite],r.id)
     assert.equal(q.x-r.x,dx*416)
     assert.equal(q.y-r.y,dy*175)
     if(q.kind==='secret')assert.ok(!a.visible(r,d))
     if(j<r.id)continue
     edges++
     const x=(r.x+q.x)/2,y=(r.y+q.y)/2
     tiles.length=0
     renderer.window.paintRoad(ctx,0,i,a.rooms,x,y)
     for(const cell of [r,q])assert.ok(tiles.some(([X,Y])=>X===cell.x+32&&Y===cell.y+64))
   }
 }
 assert.equal(edges,11)
}
console.log('Nine two-axis routes, reciprocal doors, hidden vaults and loops passed')

for(const [stage,x,y] of [[0,181,151],[1,240,108],[2,240,151]]){
 const spikes=env.window.createSpikes(stage),player={x,y}
 const mob={x,y}
 let hits=0,hurt=0
 function advance(n){
   for(let i=0;i<n;i++)spikes.update(1/120,{player,mobs:[mob],hurt:()=>hurt++,hit:(target,n)=>{
     assert.equal(target,mob);assert.equal(n,42);hits++
   }})
   spikes.draw(ctx)
 }
 advance(80);assert.equal(hurt+hits,0)
 player.x=40;advance(20)
 assert.equal(hits,1);assert.equal(hurt,0)
 player.x=x;advance(320)
 assert.equal(hits,1);assert.equal(hurt,0)
 advance(210)
 assert.equal(hits,2);assert.equal(hurt,1)
}
console.log('Spike warning, baiting, cooldown and rearming passed')

for(let stage=0;stage<9;stage++){
 for(let room=0;room<3;room++){
   const origin=(room-3)*416,terrain=env.window.createTerrain(stage,room,origin)
   const player={x:origin+220,y:151}
   const mobs=[{...player},{x:origin+250,y:151},{x:origin+100,y:151},{x:origin+264,y:151}]
   const hits=new Set()
   let hurt=0
   const hooks={player,mobs,hurt(){hurt++},hit(a,n){
     assert.equal(n,32);assert.ok(!hits.has(a));hits.add(a)
   }}
   for(let i=0;i<270;i++)terrain.update(1/120,hooks)
   assert.equal(hits.size+hurt,0)
   terrain.draw(ctx)
   if(room===2)player.x=origin+98
   for(let i=0;i<45;i++)terrain.update(1/120,hooks)
   assert.ok(hits.has(mobs[stage===4?3:stage===7?1:0]))
   assert.ok(!hits.has(mobs[2]))
   assert.equal(hurt,Number(room!==2&&stage!==4&&stage!==7))
 }
}
const skill=env.window.createBurst(),casterPos={x:100,y:150}
const shots=[{x:110,y:150,good:true},{x:190,y:150},{x:188,y:150}]
for(let i=0;i<9;i++)skill.gain('cut')
assert.ok(!skill.activate(casterPos,[],shots,noop))
skill.gain('parry')
assert.ok(!skill.activate(casterPos,[],[],noop)&&skill.ready)
const victims=[]
assert.ok(skill.activate(casterPos,[{x:130,y:150,hp:1},{x:130,y:150,hp:1,shift:1}],shots,(a,n)=>victims.push(n)))
assert.deepEqual(victims,[52])
assert.ok(!skill.ready)
assert.deepEqual(shots.map(b=>b.x),[110,190])
skill.draw(ctx);skill.hud(ctx,false);skill.hud(ctx,true)
// Both input paths should spend the charge once, leaving distant targets intact.
hud.getBoundingClientRect=()=>({left:0,top:0,width:480,height:270})
for(const touch of [false,true]){
 sim.reset(1);sim.start()
 const {player,enemy}=sim.data
 for(let i=0;i<10;i++)sim.damage(1,0,'cut')
 const hp=enemy.hp
 sim.shot({x:player.x+50,y:player.y},Math.PI,100,false)
 function trigger(){
   if(touch)hud.onpointerdown({preventDefault:noop,pointerType:'touch',clientX:375,clientY:180})
   else tap('KeyE')
   step(1)
 }
 trigger()
 assert.equal(sim.data.bullets.length,0)
 assert.equal(enemy.hp,hp)
 sim.shot({x:player.x+50,y:player.y},Math.PI,100,false)
 trigger()
 assert.equal(sim.data.bullets.length,1)
}
console.log('All courtyard hazards, shield guards and lantern burst passed')
// An existing exploration save should skip cleared chapters, even with gaps.
const previousSave=scores.get('nightlamp.lodge.v1')
for(const [wins,index] of [[0,0],[1,1],[5,1],[255,8],[511,0]]){
 scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins}}))
 boot();sim=env.window.test
 tap('Enter')
 assert.equal(sim.data.mode,'play')
 assert.equal(sim.data.stage,index)
 assert.ok(sim.data.run.trail)
}
scores.set('nightlamp.lodge.v1',previousSave)
console.log('One-click start and existing exploration saves passed')

const previousWeapon=scores.get('nightlamp.weapon')
scores.set('nightlamp.weapon','0')
function openCourtyard(stage){
 scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511}}))
 boot();sim=env.window.test;tap('KeyF');if(stage>=5)sim.journey.scroll(480);tap('Digit'+(stage%5+1))
}
// A live blast can kill a reinforcement in the same tick it appears.
// Inspect every spawn before any collision is resolved.
const pickSpots=env.window.hordeSpots
env.window.hordeSpots=(p,wave,wall,alive,floor)=>{
 const spots=pickSpots(p,wave,wall,alive,floor)
 for(const o of spots){
   assert.ok(Math.hypot(o.x-p.x,o.y-p.y)>=90)
   assert.ok(!wall(o.x,o.y,7))
   assert.ok(alive.every(m=>Math.hypot(m.x-o.x,m.y-o.y)>=30))
 }
 return spots
}
for(let i=0;i<9;i++){
 openCourtyard(i)
 const {run,player,incident}=sim.data,a=run.trail
 const seen=new Set()
 for(let tick=0;tick<120*28&&sim.data.mobs.length&&sim.data.mode==='play';tick++){
   for(const m of sim.data.mobs)if(!seen.has(m)){
     seen.add(m)
     assert.ok(Math.hypot(m.x-player.x,m.y-player.y)>86)
     assert.ok(!sim.wall(m.x,m.y,7))
   }
   fight()
   if(tick%44===0)tap('KeyE')
   step(1)
 }
 assert.equal(sim.data.mode,'play')
 assert.equal(a.wave,3)
 assert.equal(sim.data.mobs.length,0)
 assert.equal(incident.kills,a.waves.join('').length)
 assert.ok(seen.size>=a.waves[0].length)
 assert.ok(a.bestStreak>=5)
 console.log('Courtyard',i,incident.kills,'kills, best streak',a.bestStreak,'HP',player.hp)
}
env.window.hordeSpots=pickSpots
openCourtyard(0)
step(250)
assert.ok(sim.data.player.hp<6,'Idle players should be attacked in the opening seconds')
openCourtyard(0)
{
 const {player:p,run:r,mobs:pack}=sim.data
 for(const m of pack.slice(0,5))sim.damage(100,0,'cut',m)
 assert.equal(p.frenzy,3)
 assert.equal(r.trail.wave,1)
 sim.damage(100,0,'cut',pack[5])
 assert.equal(r.trail.wave,2)
 assert.equal(sim.data.mobs.length,9)
 tap('KeyK');step(1)
 assert.equal(sim.data.bullets.filter(b=>b.good).length,1)
 const bomb=sim.data.mobs.find(m=>m.role==='b')
 const nearby=sim.data.mobs.find(m=>m.role==='i')
 Object.assign(bomb,{x:70,y:125})
 Object.assign(nearby,{x:76,y:128,stun:1})
 sim.damage(100,0,'cut',bomb)
 step(5);assert.ok(nearby.hp>0)
 step(8);assert.equal(nearby.hp,0)
 assert.equal(p.hp,6)
 assert.ok(r.trail.rings.some(o=>o.r===76))
}
scores.set('nightlamp.lodge.v1',previousSave)
scores.set('nightlamp.weapon',previousWeapon)
console.log('Opening pressure, overlapping waves, frenzy and fire-pot explosion passed')

for(const delay of [0,14]){
 sim.reset(1);sim.start()
 const {player:p,enemy:b}=sim.data
 b.x=p.x+48;b.y=p.y;b.cd=4
 p.energy=1
 sim.keys.add('KeyA');tap('Space');step(delay)
 for(let i=0;i<3;i++)sim.shot({x:p.x+10,y:p.y},Math.PI,90,false)
 step(1)
 assert.equal(p.hp,6)
 assert.equal(p.energy,delay?1:3)
 assert.equal(!!p.aftercut,!delay)
 assert.equal(b.hp,b.max)
 step(30)
 assert.equal(b.hp,b.max-(delay?0:32))
 assert.equal(p.parries,0)
}
console.log('Perfect dodge timing, single counter and ordinary dodge passed')
for(const mask of [0,1,2,3]){
 openCourtyard(0)
 const {run:r,player:p,enemy:b,profile}=sim.data,a=r.trail
 const base=b.max,dust=profile.dust
 profile.travel.medals=511 // Isolate the challenge payout from one-time achievements.
 p.immune=120
 for(const [i,d] of [...a.route].entries()){
   if(i===4){
     const chief=sim.data.mobs.find(m=>m.captain)
     sim.damage(5,0,'cut',chief)
     const hp=chief.hp
     cross(d)
     assert.ok(sim.data.mobs.some(m=>m.guard))
     assert.ok(sim.data.mobs.some(m=>m.lancer))
     assert.equal(a.keys,mask&1)
     if(!(mask&2))continue
     cross(a.dirs[d][2])
     assert.equal(sim.data.mobs.find(m=>m.captain).hp,hp)
   }
   if(i===5&&mask===0){
     walkTo();walkTo(157);tap('KeyF')
     assert.ok(sim.data.mobs.length)
     assert.equal(r.mods['锋锐'],undefined)
     cross(d);continue
   }
   for(let n=0;n<5&&sim.data.mobs.length;n++)
     for(const m of sim.data.mobs)sim.damage(5000,0,'cut',m)
   if(a.rooms[i].kind==='lamp'&&(mask&1)){walkTo();step(64)}
   cross(d)
 }
 assert.equal(a.keys,mask)
 assert.equal(a.room,6)
 assert.equal(sim.data.mobs.length,0)
 assert.equal(b.max,mask&1?base:Math.round(base*1.25))
 assert.equal(b.hp,b.max)
 b.hp=b.max*.76
 step(2)
 assert.equal(b.strike.chain,mask&2?'JC':'JCJ')
 step(450)
 b.hp=b.max*.24;b.rage=true
 for(let n=0;n<520&&!b.lastStand;n++)step(1)
 assert.equal(b.strike.chain,mask&2?'JCJ':'JCJD')
 step(450)
 assert.equal(profile.dust,dust)
 sim.damage(10000,0,'cut')
 assert.equal(sim.data.mode,'won')
 assert.equal(profile.dust,dust+[2,1,1,0][mask])
}
console.log('Optional seals, general bypass and return, boss scaling and rewards passed')

// Scroll without activating the gate under the finger, then traverse the scroll.
scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511}}))
boot();sim=env.window.test;tap('KeyF')
const scrollMap=sim.journey
scrollMap.press(438,171,4);scrollMap.moveMap(165,4);scrollMap.release(4,false)
assert.equal(sim.data.mode,'journey')
assert.equal(scrollMap.offset,273)
tap('ArrowRight')
assert.equal(scrollMap.offset,369)
tap('ArrowLeft')
scrollMap.scroll(17)
assert.equal(scrollMap.offset,290)
scrollMap.press(238,105,5);scrollMap.release(5,false)
assert.equal(sim.data.mode,'journey')
scrollMap.travelStep(.05)
assert.ok(scrollMap.offset<290)
for(let j=0;j<360&&sim.data.mode==='journey';j++)scrollMap.travelStep(1/60)
assert.equal(sim.data.run.chapterId,5)
const arrivalOffset=scrollMap.offset
tap('Escape');tap('KeyR')
assert.equal(scrollMap.offset,arrivalOffset)
scrollMap.scroll(480-arrivalOffset)
tap('Digit5')
assert.equal(sim.data.run.chapterId,9)
tap('Escape');tap('KeyR')
for(let i=9;i<20;i++){
 if(i%5===0)scrollMap.scroll(480)
 tap('Digit'+(i%5+1))
 const {run:r,enemy:b,player:p,incident}=sim.data,a=r.trail
 assert.equal(r.chapterId,i)
 assert.equal(a.rooms.length,11)
 assert.equal(new Set(a.rooms.map(o=>o.x+','+o.y)).size,11)
 assert.equal(a.route,r.realm.route)
 p.immune=240
 for(const d of a.route){
   assert.ok(sim.data.mobs.length)
   for(let n=0;n<7&&sim.data.mobs.length;n++)
     for(const m of sim.data.mobs)sim.damage(5000,0,'cut',m)
   assert.equal(sim.data.mobs.length,0)
   cross(d)
 }
 assert.ok(incident.kills>=190)
 assert.equal(a.room,6)
 assert.equal(b.size,r.realm.size||1)
 step(110)
 assert.equal(b.strike.kind,'S')
 assert.ok(b.strike.zones.length)
 const zones=JSON.stringify(b.strike.zones)
 step(15)
 assert.equal(JSON.stringify(b.strike.zones),zones)
 step(760)
 sim.damage(50000,0,'cut')
 assert.equal(sim.data.mode,'won')
 assert.ok(sim.journey.won(i))
 tap('KeyR')
}
boot();sim=env.window.test
for(let i=0;i<20;i++)assert.ok(sim.journey.won(i))
console.log('Twenty gates, drag navigation, realm hordes, boss signatures and save reload passed')
tap('ArrowDown');tap('ArrowDown');tap('Enter');tap('Enter')
tap('ArrowDown');tap('ArrowLeft');tap('ArrowUp');tap('Enter')
assert.equal(sim.data.run.chapterId,19)
assert.ok(sim.data.run.practice&&!sim.data.run.explore)
assert.equal(sim.data.enemy.max,7600)
sim.damage(50000,0,'cut')
tap('Enter')
assert.equal(sim.data.enemy.max,7600)
assert.equal(sim.data.mode,'play')
// A partial ninth screen and a gate beyond 32 must not alias an earlier save bit.
const realms=env.window.realms
while(realms.length<32)realms.push({...realms[0],theme:0})
boot();sim=env.window.test;tap('KeyF')
sim.journey.scroll(50000)
tap('Digit7')
assert.equal(sim.data.mode,'journey')
tap('Digit5')
assert.equal(sim.data.run.chapterId,40)
sim.journey.result(40,sim.data.player,1,null,true)
boot();sim=env.window.test
assert.ok(sim.journey.won(40)&&sim.journey.won(8)&&!sim.journey.won(32))
realms.length=11
console.log('Practice rematch and automatic nine-screen layout beyond 32 chapters passed')

// Record the live layer separately from the cached backgrounds.
const paint={createLinearGradient:gradient,createRadialGradient:gradient,save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,fillRect:noop}
env.document.createElement=()=>({getContext:()=>({...paint})})
function mapFrame(left,seconds){
 const shapes=[],cities=[]
 let depth=0
 const ctx={...paint,drawImage:noop,
   save(){if(++depth===2)cities.push([])},restore(){depth--},
   rotate(angle){cities.at(-1).push(['rotate',angle])},
   fillRect(...args){
     assert.ok(args.every(Number.isFinite))
     const pixel=[...args,this.fillStyle]
     if(depth>=2)cities.at(-1).push(pixel)
     else shapes.push(pixel)
   }}
 env.window.drawAtlasTerrain(ctx,left,20,seconds)
 assert.equal(depth,0)
 return {cities,shapes}
}
for(const left of [0,480,960,1440]){
 const a=mapFrame(left,1),b=mapFrame(left,1.42)
 assert.equal(a.cities.length,5)
 for(let j=0;j<5;j++)assert.notDeepEqual(a.cities[j],b.cities[j])
 assert.notDeepEqual(a.shapes,b.shapes)
}
const mid=mapFrame(713,52)
mapFrame(0,53);mapFrame(1440,54)
assert.deepEqual(mapFrame(713,52),mid)
console.log('Living atlas: all 20 landmarks animate and panning preserves animation phase')

for(const protect of [false,true]){
 boot();sim=env.window.test
 sim.practiceFight(9);sim.start()
 const {player:p,enemy:b}=sim.data
 assert.ok(b.arena)
 p.wards=Number(protect)
 sim.lockStrike(b,'J')
 step(94)
 assert.equal(p.hp,protect?6:4)
 assert.equal(!!p.stun,!protect)
 const x=p.x
 sim.keys.add('KeyD');step(14)
 if(!protect)assert.equal(p.x,x)
 step(65)
 assert.equal(p.stun,0);assert.ok(p.immune>0)
 sim.keys.clear()
}
for(const safe of [false,true]){
 boot();sim=env.window.test
 sim.practiceFight(19);sim.start()
 const {player:p,enemy:b}=sim.data
 sim.lockStrike(b,'F')
 const pad=b.strike.safe
 assert.ok(!sim.wall(pad.x,pad.y,7))
 assert.ok(Math.hypot(b.x-pad.x,b.y-pad.y)>72)
 if(safe)Object.assign(p,{x:pad.x,y:pad.y})
 step(202)
 assert.equal(p.hp,safe?6:3)
}
boot();sim=env.window.test
sim.practiceFight(9);sim.start()
{
 const {player:p,enemy:b}=sim.data
 p.immune=8
 sim.lockStrike(b,'B')
 step(90);assert.equal(sim.data.bullets.length,0)
 step(15);assert.equal(b.strike.wave,1)
 assert.ok(sim.data.bullets.length>=10)
 step(119);assert.equal(b.strike.wave,4)
 step(40);assert.equal(b.strike,null)
 sim.keys.add('KeyA');step(200)
 assert.ok(p.x<32)
}
console.log('Enlarged boss room, stun, wards, four volleys and safe zone passed')

for(const realm of [null,...env.window.realms]){
 for(let stage=0;stage<9;stage++){
   const a=env.window.createDungeon(stage,[],realm)
   for(const r of a.rooms){
     if(!r.floor)continue
     const f=r.floor
     assert.ok(f.w>416&&f.h>175)
     for(const v of env.window.createFireVents(r,stage).vents){
       for(const w of f.wind)assert.ok(Math.hypot(v.x-w.x,v.y-w.y)>=80)
     }
     for(const [x,y] of r.layout)assert.ok(!f.outside(x,y,19))
     for(const d in r.doors){
       const [x,y]=f.exits[d]
       for(let j=0;j<=40;j++){
         const u=240+(x-240)*j/40,v=151+(y-151)*j/40
         assert.ok(!f.outside(u,v))
         assert.ok(!r.layout.some(([X,Y])=>Math.abs(X-u)<19&&Math.abs(Y-v)<15))
       }
     }
   }
 }
}
{
 const a=env.window.createDungeon(0,[])
 const r=a.rooms[0],trap=env.window.createFireVents(r,0)
 const {x,y}=trap.vents[0],p={x,y,hp:6},foe={x,y,hp:80}
 const hooks={player:p,mobs:[foe],hurt:()=>p.hp--,hit:(m,n)=>m.hp-=n}
 for(let j=0;j<240;j++)trap.update(1/120,hooks)
 assert.equal(p.hp,6)
 for(let j=0;j<120;j++)trap.update(1/120,hooks)
 assert.equal(p.hp,5);assert.equal(foe.hp,34)
 renderer.window.paintHall(ctx,1,0,r,a.rooms,0,0)
 trap.draw(ctx)
}
console.log('Large halls, unobstructed routes, fire warning and single-hit burns passed')

for(const kind of ['bless','curse','elite']){
 openCourtyard(0)
 const {run,player:p}=sim.data,r=run.trail.rooms.find(q=>q.kind===kind)
 r.cleared=true;sim.enterRoom(r.id);p.hp=2
 pickDrop(sim.treasures()[1])
 assert.equal(p.hp,4)
 assert.equal(Object.keys(run.mods).length,0)
 sim.enterRoom(0);sim.enterRoom(r.id)
 assert.equal(sim.treasures().length,0)
}
console.log('Single-use supplies without permanent modifiers passed')
function pickDrop(o){
 Object.assign(sim.data.player,{x:o.x,y:o.y})
 tap('KeyF')
}
function forceDrop(id){
 const loot=sim.data.run.trail.loot,deck=loot.deck
 loot.deck={roll:()=>id}
 const o=sim.spawnLoot('mob',{x:240,y:151})
 loot.deck=deck
 pickDrop(o)
}
{
 openCourtyard(0)
 const {player:p,run:r}=sim.data
 const vault=r.trail.rooms.find(q=>q.kind==='armory')
 vault.cleared=true;sim.enterRoom(vault.id)
 assert.equal(sim.treasures().length,1)
 r.trail.loot.deck={roll:()=> 'great'}
 pickDrop(sim.treasures()[0])
 assert.equal(r.mods['斩月'],undefined)
 pickDrop(vault.drops[0])
 assert.equal(r.mods['斩月'],1)
 assert.equal(sim.treasures().length,0)
 sim.enterRoom(0)
 const room=r.trail.rooms.find(q=>q.kind==='guard')
 sim.enterRoom(room.id)
 const pad=room.floor.wind[0]
 p.x=pad.x;p.y=pad.y
 for(const [i,m] of sim.data.mobs.entries())Object.assign(m,{x:pad.x+18+i*9,y:pad.y,stun:2,hp:200,guard:0})
 tap('Space');step(2)
 assert.equal(p.lightning.path.length,5)
 assert.equal(sim.data.mobs.filter(m=>m.hp<200).length,4)
 const until=pad.spentUntil
 step(10);assert.equal(pad.spentUntil,until)
}
for(const great of [false,true]){
 openCourtyard(0)
 const {player:p}=sim.data
 if(great)forceDrop('great')
 const {mobs}=sim.data
 Object.assign(p,{lastCut:0,combo:2,frenzy:great?0:3})
 for(const [i,m] of mobs.entries()){
   const d=i*Math.PI/4
   Object.assign(m,{hp:500,stun:2,guard:0,x:p.x+Math.cos(d)*118,y:p.y+Math.sin(d)*118})
 }
 tap('KeyJ');step(48)
 assert.equal(p.great,great)
 assert.equal(p.connected.size,great?8:0)
 assert.equal(mobs.filter(m=>m.hp<500).length,great?8:0)
}
console.log('Pickup-only great blade, all eight sweep directions and wind lightning passed')
for(const id of [1,2]){
 sim.practiceFight(id);sim.start()
 const {player:p,enemy:b}=sim.data
 Object.assign(b,{x:p.x+61,y:p.y})
 sim.lockStrike(b,'CC')
 const first=b.strike.wind
 p.immune=2
 while(b.strike.chain.length===2)step(1)
 assert.ok(id===1?first<b.strike.wind:first>b.strike.wind)
 step(Math.floor((b.strike.wind-.08)*120))
 p.immune=0;tap('KeyJ');step(14)
 assert.equal(b.strike,null)
 assert.ok(b.opening>0)
 assert.equal(p.parries,1)
 assert.equal(p.hp,6)
}
const storms=new Set()
for(let id=9;id<20;id++){
 sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 sim.damage(Math.ceil(b.max/2),0,'cut')
 step(115)
 assert.ok(b.fury?.tip)
 storms.add(b.fury.name)
 p.immune=5
 let maxCount=0
 for(let j=0;j<360&&b.fury;j++){
   step(1)
   maxCount=Math.max(maxCount,sim.data.bullets.length)
 }
 assert.ok(maxCount>0&&maxCount<=36)
 assert.ok(!b.fury&&b.opening>0)
}
assert.equal(storms.size,11)
console.log('Quick and delayed combo parries plus eleven second-phase storms passed')
function equipRelics(...items){
 openCourtyard(0)
 const {player:p,run:r}=sim.data
 for(const [i,k] of items.entries()){
   const room=r.trail.rooms.find(v=>v.kind===['start','guard','trap'][i])
   room.cleared=true;sim.enterRoom(room.id)
   forceDrop(k)
   assert.equal(r.mods[k],1)
   assert.equal(sim.treasures().length,0)
 }
 sim.enterRoom(r.trail.rooms.find(v=>v.kind==='armory').id)
 Object.assign(p,{x:210,y:151,angle:0,immune:5})
 const {mobs,kit}=sim.data
 for(const [i,m] of mobs.entries())Object.assign(m,{x:340+i*19,y:151,hp:500,guard:0,stun:4})
 return {p,mobs,kit}
}
{
 const {p,mobs,kit}=equipRelics('wheel','frost','ember')
 const m=mobs[0]
 Object.assign(p,{combo:2,lastCut:sim.data.t})
 tap('KeyJ');step(54)
 assert.ok(m.frostUntil>sim.data.t)
 step(155)
 assert.equal(m.frostUntil,0)
 assert.ok(m.hp<400)
 assert.equal(kit.saws.length,0)
}
{
 const {mobs,kit}=equipRelics('bow','magnet','ember')
 for(let i=0;i<3;i++)sim.damage(1,0,'shot',mobs[0])
 assert.equal(kit.pending.length,1)
 assert.equal(kit.pending[0].group.length,Math.min(4,mobs.length))
 step(9)
 assert.ok(kit.bell)
 assert.ok(mobs.every((m,i)=>i>=4||m.hp<500))
 step(120)
 assert.equal(kit.pending.length+kit.bursts.length+kit.bolts.length,0)
 assert.equal(kit.arrows,3)
 sim.damage(1,0,'reflect',mobs[0])
 assert.equal(kit.pending.length,1)
 sim.enterRoom(0)
 assert.equal(sim.data.kit.pending.length,0)
}
const eclipseNames=new Set()
for(let id=0;id<20;id++){
 sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 b.rage=b.lastStand=true;p.immune=6;step(3)
 assert.ok(b.fury?.tip)
 eclipseNames.add(b.fury.name)
 step(440)
 assert.ok(!b.fury&&b.eclipse)
}
assert.equal(eclipseNames.size,20)
console.log('Relic drafts, returning saw, frost shatter, chain limits and twenty distinct final attacks passed')
{
 const {mobs,kit}=equipRelics('bow','frost','ember')
 const [first,second]=mobs
 first.hp=1;second.wind=.4
 sim.damage(1,0,'reflect',first)
 step(14)
 assert.equal(first.hp,0)
 assert.equal(second.wind,0)
 assert.ok(second.frostUntil>sim.data.t)
 assert.equal(kit.arrows,0)
 assert.equal(kit.pending.length,0)
}
{
 const a={x:200,y:151,side:1},p={x:240,y:151}
 const hits=[]
 const tick=()=>env.window.shadowStep(a,1/120,{player:p,wall:()=>false,hurt:()=>hits.push(a.wind),sound(){},spark(){}})
 tick()
 assert.equal(a.shadows.length,2)
 for(let j=0;j<95;j++)tick()
 assert.equal(hits.length,1)
 Object.assign(p,a.shadows[1])
 for(let j=0;j<40;j++)tick()
 assert.equal(hits.length,2)
 assert.ok(hits[1]-hits[0]>.27)
 assert.ok(a.stun>0)
}
console.log('Lethal chain trigger, cold interruption and two locked shadow strikes passed')
for(let stage=0;stage<9;stage++){
 openCourtyard(stage)
 for(const r of sim.data.run.trail.rooms.filter(q=>['start','guard','trap'].includes(q.kind))){
   r.cleared=true;sim.enterRoom(r.id)
   sim.spawnLoot('mob',{x:r.floor.l,y:r.floor.t})
   for(const o of sim.treasures())assert.ok(!sim.wall(o.x,o.y,7),stage+' '+r.kind+' '+o.kind)
 }
}
{
 const {p,mobs,kit}=equipRelics('mirror','echo','frost')
 Object.assign(p,{lastCut:sim.data.t,combo:1})
 tap('KeyJ');step(32)
 assert.ok(mobs[0].frostUntil>sim.data.t)
 assert.ok(kit.strikes.some(s=>s.kind==='echo'))
 step(100)
 assert.equal(mobs[0].frostUntil,0)
 assert.equal(kit.strikes.length,0)
 assert.ok(mobs[0].hp<430)
}
{
 const {p,mobs,kit}=equipRelics('comet','blood','echo')
 Object.assign(p,{hp:3,souls:8})
 Object.assign(mobs[0],{x:265,y:151})
 sim.keys.add('KeyD');tap('Space');step(36);sim.keys.clear()
 assert.ok(kit.strikes.some(s=>s.kind==='comet'&&s.spent))
 assert.equal(p.hp,4)
 const n=p.souls
 step(100)
 assert.equal(kit.strikes.length,0)
 assert.equal(p.souls,n*2-8)
}
console.log('All relic displays accessible, mirror ice echo and comet lifesteal passed')
{
 openCourtyard(0)
 const {run:r,player:p}=sim.data
 forceDrop('star')
 assert.equal(r.mods['三连矢'],1)
 sim.enterRoom(0)
 Object.assign(p,{x:240,y:151,volley:2})
 tap('KeyK');step(1)
 assert.equal(sim.data.bullets.filter(b=>b.good).length,3)
 openCourtyard(0)
 assert.equal(sim.data.run.mods['三连矢'],undefined)
 assert.equal(sim.data.run.mods['斩月'],undefined)
}
const phaseNames=new Set()
for(let id=0;id<20;id++){
 sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 sim.damage(Math.ceil(b.max/2),0,'cut')
 step(115)
 assert.ok(b.fury?.name)
 phaseNames.add(b.fury.name)
 b.fury=null;b.opening=0;b.lastStand=true
 step(2)
 assert.ok(b.fury?.tip)
 b.poise=b.limit
 sim.damage(1,0,'cut')
 assert.equal(b.fury,null)
 assert.ok(b.stun>0)
}
assert.equal(phaseNames.size,20)
console.log('Weapon unlocks, twenty half-health signatures and interruptible finishers passed')
// Exercise the actual kill path without a scripted deck or predetermined loadout.
const firstDrops=new Set()
for(let i=0;i<18;i++){
 openCourtyard(i%9)
 const {run:r,player:p}=sim.data,a=r.trail,l=a.loot
 const first=a.rooms[0]
 for(const m of sim.data.mobs.slice(0,5))sim.damage(999,0,'cut',m)
 assert.equal(first.drops.length,1)
 const starter=first.drops[0]
 assert.equal(starter.slot,'副武器')
 firstDrops.add(starter.kind)
 assert.ok(sim.data.mobs.length)
 pickDrop(starter)
 assert.equal(r.mods[starter.kind],1)
 for(const room of a.rooms.filter(q=>q.kind!=='boss')){
   if(room!==first)sim.enterRoom(room.id)
   for(let wave=0;wave<8&&sim.data.mobs.length;wave++){
     for(const m of sim.data.mobs){
       const before=l.seen.size
       sim.damage(9999,0,'cut',m)
       if(m.captain)assert.equal(l.seen.size,before+1)
     }
   }
   assert.equal(sim.data.mobs.length,0)
   const chest=sim.treasures().find(o=>o.chest)
   if(chest){
     const before=l.seen.size
     pickDrop(chest)
     assert.equal(l.seen.size,before+1)
     assert.ok(room.used)
     pickDrop(chest)
     assert.equal(l.seen.size,before+1)
   }
   for(const item of room.drops)assert.ok(!sim.wall(item.x,item.y,7))
 }
 assert.equal(l.opened,3)
 const all=a.rooms.flatMap(q=>q.drops).concat(l.worn)
 assert.equal(all.length,l.seen.size)
 assert.equal(new Set(all.map(o=>o.kind)).size,all.length)
 sim.enterRoom(first.id)
 assert.equal(first.drops.length,0)
 assert.equal(r.mods[starter.kind],1)
}
assert.equal(firstDrops.size,4)
{
 openCourtyard(0)
 const {run:r}=sim.data,a=r.trail
 forceDrop('great');forceDrop('star')
 assert.ok(r.mods['斩月']&&!r.mods['三连矢'])
 assert.equal(a.loot.bag.length,2)
 sim.enterRoom(1);sim.enterRoom(0)
 tap('KeyB');tap('Enter');tap('KeyB')
 assert.ok(!r.mods['斩月']&&r.mods['三连矢'])
 tap('KeyB');tap('ArrowLeft');tap('Enter');tap('KeyB')
 assert.ok(r.mods['斩月']&&!r.mods['三连矢']&&!r.mods['流星'])
 forceDrop('echo');forceDrop('blood');forceDrop('ember')
 assert.ok(r.mods.echo&&r.mods.blood&&!r.mods.ember)
 tap('KeyB');tap('Enter');tap('KeyB')
 assert.ok(!r.mods.echo&&r.mods.blood&&r.mods.ember)
 assert.equal(a.loot.worn.length,3)
}
console.log('Random mob drops, elite and chest guarantees, backtracking and clean swaps passed')
// The same controls exercise each main weapon with its slot filled and empty.
for(const equipped of [false,true]){
 for(const id of ['spear','fan','flame']){
   openCourtyard(0);forceDrop(id)
   const {player:p,run:r,mobs,kit}=sim.data
   if(!equipped){
     tap('KeyB');assert.equal(sim.data.mode,'pause')
     tap('Enter');tap('KeyB')
     assert.equal(sim.data.mode,'play')
     assert.equal(r.loot.bag[0].kind,id)
     assert.equal(r.loot.worn.length,0)
   }
   for(const [i,m] of mobs.entries())Object.assign(m,{hp:500,guard:0,stun:5,x:380+i*6,y:151})
   Object.assign(p,{x:185,y:151,angle:0})
   if(id==='spear'){
     mobs[0].x=211;mobs[1].x=265
     sim.keys.add('KeyD');tap('Space');step(24);sim.keys.clear()
     assert.deepEqual(Array.from(mobs.slice(0,2),m=>m.hp),equipped?[455,455]:[500,500])
   }else if(id==='fan'){
     for(let i=0;i<2;i++)sim.shot({x:p.x+37,y:p.y},Math.PI,100,false)
     tap('KeyJ');step(10)
     assert.equal(p.parries,2)
     const petals=sim.data.bullets.filter(b=>b.petal&&b.good)
     assert.equal(new Set(petals.map(b=>b.a)).size,equipped?12:0)
   }else{
     mobs[0].x=p.x+126
     Object.assign(p,{combo:2,lastCut:sim.data.t})
     tap('KeyJ');step(1)
     assert.equal(kit.bursts.length,equipped?3:0)
     step(70)
     assert.equal(kit.bursts.length,0)
     assert.equal(mobs[0].hp<500,equipped)
   }
 }
}
// Old forge ranks and lodge training must not change an expedition's base stats.
{
 const stats=rank=>{
   scores.set('nightlamp.lodge.v1',JSON.stringify({levels:[rank,rank,rank],travel:{ranks:[rank,rank,rank],wins:511}}))
   boot();sim=env.window.test;tap('KeyF');tap('Digit1')
   const {player:p,mobs,arm,run:r}=sim.data
   assert.equal(r.loot.bag.length,0)
   const hits=['cut','shot','finisher','reflect'].map((type,i)=>{
     const m=mobs[i]
     Object.assign(m,{hp:500,stun:0,guard:0})
     sim.damage(10,0,type,m)
     return 500-m.hp
   })
   return [p.max,p.cooldown,arm.name,...hits]
 }
 assert.deepEqual(stats(3),stats(0))
}
console.log('Spear dash, fan parry, flame eruption, backpack removal and legacy stat isolation passed')
{
 const old=JSON.parse(snapshot)
 delete old.bag;delete old.worn
 Object.assign(old,{stage:2,path:1,relics:[0],weapon:2,gear:[{name:'锋锐',value:5}]})
 scores.set('nightlamp.campaign.v1',JSON.stringify(old))
 boot();sim=env.window.test
 tap('Digit1');tap('ArrowDown');tap('Enter')
 assert.equal(sim.data.run.loot.worn[0].kind,'seal0')
 assert.equal(sim.data.run.mods['锋锐'],undefined)
 assert.equal(sim.data.arm.name,'鸣月')
}
{
 scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{medals:8,forge:3}}))
 boot();sim=env.window.test;tap('KeyF')
 const data=sim.data.profile.travel
 assert.equal(data.medals&8,0)
 for(let j=0;j<3;j++){
   tap('KeyJ');tap('Enter')
   const {enemy:b,run:r}=sim.data
   sim.damage(Math.ceil(b.max*.81),0,'cut')
   assert.equal(r.loot.bag.map(o=>o.slot).join(','),'副武器,主武器,配件,配件')
   b.shift=0;sim.damage(9999,0,'cut')
   tap('KeyR')
 }
 assert.ok(data.medals&8)
 assert.equal(data.duels,3)
}
console.log('Legacy relic migration and direct Boss battle loadouts passed')
