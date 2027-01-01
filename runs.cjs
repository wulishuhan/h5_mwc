// Run the same case repeatedly in one page. No teleports, forced damage,
// invulnerability, room skips or mid-run inventory changes.
// node runs.cjs [case number] [runs] [--rush] [--brief]
// First three cases have explicit taboo responses. Later cases are diagnostic:
// the bot may fail a puzzle or lose its way. A timeout is not proof of a softlock.
const vm=require('node:vm'),assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
const {demonstrateLaw}=require('./boss-show.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.sim={regularIds,chapters,profile,planner,keys,physics,advanceClock,followTrail,journey,aimTarget,nearbyTreasure,claimTreasure,treasures,get state(){return {player,enemy,run,mobs,kit,incident,mode,shrine}}}})()'),env)
const sim=env.window.sim
const args=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
const id=Number(args[0]||1)-1,count=Number(args[1]||4)
assert.ok(sim.chapters[id]&&Number.isInteger(count)&&count>0)
const ids=sim.chapters.map((_,i)=>i)
Object.assign(sim.profile.travel,{standard:true,wins:511,cleared:ids.slice(9),readCases:ids})
sim.profile.collection=sim.regularIds.slice()
sim.profile.builds[0]=sim.planner.presets[5][2].slice()
const {hypot,abs}=Math
const dist=(p,q)=>hypot(p.x-q.x,p.y-q.y)
const sec=frames=>+(frames/60).toFixed(2)
const totals={fight:0,loot:0,walk:0,puzzle:0}
let wins=0
function steer(p,q,radius){
 const dx=q.x-p.x,dy=q.y-p.y
 if(abs(dx)>radius)sim.keys.add(dx>0?'KeyD':'KeyA')
 if(abs(dy)>radius)sim.keys.add(dy>0?'KeyS':'KeyW')
}
// Only pathfind for non-combat movement. The obstacle corners are waypoints.
function walk(p,q,r){
 const clear=(a,b)=>{
   const n=Math.ceil(dist(a,b)/4)
   for(let k=1;k<n;k++){
     const x=a.x+(b.x-a.x)*k/n,y=a.y+(b.y-a.y)*k/n
     if(r.layout.some(([i,j])=>abs(x-i)<20&&abs(y-j)<16))return false
   }
   return true
 }
 if(clear(p,q))return steer(p,q,5)
 const nodes=[p,...r.layout.flatMap(([x,y])=>[-26,26].flatMap(i=>[-22,22].map(j=>({x:x+i,y:y+j}))))].filter(a=>a===p||!r.floor.outside(a.x,a.y,8))
 const choices=new Map([[q,0]]),next=new Map()
 while(choices.size){
   const [b,c]=[...choices].sort((a,b)=>a[1]-b[1])[0]
   if(b===p)break
   choices.delete(b)
   for(const a of nodes){
     const d=c+dist(a,b)
     if(next.has(a)&&(!choices.has(a)||choices.get(a)<=d))continue
     if(clear(a,b)){choices.set(a,d);next.set(a,b)}
   }
 }
 steer(p,next.get(p)||q,5)
}
function play(round){
 sim.keys.clear()
 sim.journey.battle(id)
 const {run,player:p,enemy,incident}=sim.state,a=run.trail
 assert.equal(run.chapterId,id)
 assert.equal(a.rule.assault,round%3)
 let freeze=0,frame=0,room,stat,reason='',law
 const stats=[],picked=[]
 for(;frame<180*60&&sim.state.mode==='play';frame++){
   const {mobs,shrine}=sim.state,r=a.rooms[a.room],boss=r.kind==='boss'
   if(r!==room){
     room=r
     stats.push(stat={kind:r.kind,frames:0,fight:0,puzzle:0,loot:0,walk:0,kills:0,gap:0,last:0})
     sim.keys.clear()
   }
   if(!boss&&stat.frames>30*60){reason='timeout '+r.kind+' '+Math.round(p.x)+','+Math.round(p.y);break}
   const trial=enemy.taboo||enemy.fury?.trial
   if(!trial&&!boss&&sim.nearbyTreasure()){
     picked.push(sim.nearbyTreasure().name)
     sim.claimTreasure()
   }
   const target=!boss&&!mobs.length&&(sim.treasures().sort((a,b)=>dist(p,a)-dist(p,b))[0]||(r.kind==='lamp'&&!shrine.lit&&shrine))
   const action=trial?'puzzle':boss||mobs.length?'fight':target?'loot':'walk'
   if(!stat.frames||action!==stat.action||frame%4===0){
     sim.keys.clear()
     if(enemy.taboo&&!process.argv.includes('--rush')){
       const q=enemy.taboo
       if(q.target){
         steer(p,q.target,4)
         if(q.kind==='seal'&&dist(p,q.target)<q.radius&&frame%8===0)sim.keys.add('KeyJ')
       }else if(['flee','lane','trail'].includes(q.kind))steer(p,{x:q.x+120*q.ux,y:q.y+120*q.uy},5)
     }else if(enemy.fury?.trial&&!process.argv.includes('--rush')){
       // Translate the gallery demonstration to real keys. Store any bot-only
       // state such as the direction of its return trip outside the game.
       const trial=enemy.fury.trial
       if(!law||Object.getPrototypeOf(law)!==trial)law=Object.create(trial)
       const cmd=demonstrateLaw(law,p,enemy)
       steer({x:0,y:0},cmd,2)
       if(cmd.cut)sim.keys.add('KeyJ')
       if(cmd.shoot)sim.keys.add('KeyK')
       if(cmd.evade)sim.keys.add('Space')
     }else if(action==='fight'||action==='puzzle'){
       const b=sim.aimTarget()
       sim.keys.add('KeyJ');sim.keys.add('KeyK')
       steer(p,b,23)
       if(!p.evade&&dist(p,b)>90)sim.keys.add('Space')
     }else{
       // If steering diagonally into a sloped boundary fails, back out first.
       if(!stat.check||frame-stat.check.at>=30){
         if(stat.check&&dist(p,stat.check)<4)stat.backOut=frame+18
         stat.check={x:p.x,y:p.y,at:frame}
       }
       const d=a.route[r.id],[x,y]=r.floor.exits[d],[dx,dy]=a.dirs[d]
       if(frame<stat.backOut)steer(p,{x:240,y:151},5)
       else walk(p,target||{x:x+dx*12,y:y+dy*12},r)
     }
     stat.action=action
   }
   stat[action]++;stat.frames++
   const dt=sim.advanceClock(1/60),before=incident.kills
   freeze+=1-dt*60
   for(let left=dt;left>1e-7&&sim.state.mode==='play';left-=1/120)sim.physics(Math.min(left,1/120))
   if(sim.state.mode==='play')sim.followTrail(dt)
   if(incident.kills>before){
     stat.kills+=incident.kills-before
     stat.gap=Math.max(stat.gap,stat.fight-stat.last)
     stat.last=stat.fight
   }
 }
 const timing={}
 for(const k of Object.keys(totals)){
   const n=stats.reduce((total,r)=>total+r[k],0)
   totals[k]+=n;timing[k]=sec(n)
 }
 if(sim.state.mode==='won')wins++
 const status=reason||(sim.state.mode==='play'?'timeout':sim.state.mode)
 const result={round:round+1,route:a.route,status,kills:incident.kills,hp:p.hp,bossHP:enemy.hp,seconds:sec(frame),...timing,freeze:sec(freeze),bounty:a.rule.bounty.count}
 if(process.argv.includes('--brief'))return console.log(JSON.stringify(result))
 console.log({...result,picked})
 console.table(stats.map(s=>({room:s.kind,kills:s.kills,fight:sec(s.fight),gap:sec(s.gap),loot:sec(s.loot),walk:sec(s.walk),puzzle:sec(s.puzzle)})))
}
for(let i=0;i<count;i++)play(i)
const total=Object.values(totals).reduce((a,b)=>a+b)
console.log(JSON.stringify({case:id+1,runs:count,wins,total:sec(total),combat:sec(totals.fight),combatPercent:+(100*totals.fight/total).toFixed(1),walkAndLoot:sec(totals.loot+totals.walk),puzzles:sec(totals.puzzle)}))
