const vm=require('node:vm'),assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
// Only the VM exposes combat state. Use the real training room and held inputs.
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.arena={wall,regularIds,recipes,chapters,lootSlot,relicData,profile,planner,training,keys,shot,nearest,physics,assaults,journey,enterRoom,advanceClock,aimTarget,get state(){return {player,enemy,mode,run,mobs,kit,incident}}}})()'),env)
const a=env.window.arena
a.profile.collection=a.regularIds.slice()
a.profile.trophies.fill(3)
a.profile.travel.standard=true
if(process.argv.includes('--rooms')){
 rooms()
 return
}
if(process.argv.includes('--encounters')){
 encounters()
 return
}
a.training.choose('Digit5')
const roster=process.argv.includes('--roster')
const builds=process.argv.includes('--builds'),compare=roster||builds||process.argv.includes('--styles')
const styles=['贴身','游射','闪反']
// Sample real rooms at 60 Hz, including hit stop. No training protection, extra
// bullets or pickups. Stop at taboo transitions to isolate pack combat.
function rooms(){
 const ids=a.chapters.map((_,i)=>i)
 a.profile.travel.wins=511
 a.profile.travel.cleared=ids.slice(9)
 for(const kind of ['start','guard'])for(const [name,,gear] of [['空装','',[]],a.planner.presets[5]]){
   let banked=0,frames=0,wait=0,kills=0,clears=0,peak=0,paid=0,hits=0
   const first=[],packs=new Set(),endings=new Set()
   for(const id of ids){
     seed=43+id
     a.keys.clear()
     a.profile.builds[0]=gear.slice()
     a.assaults.set(id,0)
     a.journey.battle(id)
     const {player:p,run,enemy}=a.state,trail=run.trail
     if(kind!=='start')a.enterRoom(trail.rooms.find(r=>r.kind===kind).id)
     assert.equal(run.chapterId,id)
     packs.add(trail.waves[0]);endings.add(trail.waves.at(-1))
     const start=p.hp,{incident,kit}=a.state
     let used=false
     for(let frame=0;frame<60*20&&a.state.mode==='play'&&a.state.mobs.length&&!enemy.taboo;frame++){
       if(frame%6===0){
         const b=a.aimTarget(),dx=b.x-p.x,dy=b.y-p.y
         a.keys.clear();a.keys.add('KeyJ');a.keys.add('KeyK')
         if(Math.abs(dx)>23)a.keys.add(dx>0?'KeyD':'KeyA')
         if(Math.abs(dy)>23)a.keys.add(dy>0?'KeyS':'KeyW')
         if(!p.evade&&Math.hypot(dx,dy)>90)a.keys.add('Space')
       }
       const dt=a.advanceClock(1/60)
       frames++;wait+=1-60*dt
       const before=incident.kills
       for(let left=dt;left>1e-7&&a.state.mode==='play'&&!enemy.taboo;left-=1/120)a.physics(Math.min(left,1/120))
       if(!before&&incident.kills)first.push((frame+1)/60)
       if(kit.peakAt)used=true
     }
     kills+=incident.kills;hits+=start-p.hp
     if(!a.state.mobs.length)clears++
     if(trail.bestStreak>=40)peak++
     if(used)paid++
     if(trail.savedPeak)banked++
   }
   console.log(kind,name,{开场编队:packs.size,收尾编队:endings.size,清场:clears,总击杀:kills,失心:hits,首杀中位秒:first.sort((a,b)=>a-b)[Math.floor(first.length/2)]?.toFixed(2),停顿占比:(wait/frames*100).toFixed(1)+'%',四十连:peak,镇夜出招:paid,转存:banked})
 }
}
function fight(ids,style,phase=0){
 // Use the same RNG across different inputs. A new seed alone was not changing combat.
 seed=compare?43:style
 a.profile.builds[0]=ids.slice()
 a.training.choose('Enter')
 const {player:p,enemy:e,run}=a.state,s=run.training
 assert.equal(run.loot.worn.length,ids.length,ids.join())
 if(phase===2)e.hp=Math.ceil(e.max*.45)
 if(phase===3)e.max=e.hp=50000
 let i=0
 for(;i<(phase?1440:960)&&a.state.mode==='play';i++){
   if(i%12===0){
     a.keys.clear()
     if(!compare){
     a.keys.add('KeyJ');a.keys.add('KeyK')
     if(i%168===0){
       a.keys.add('Space')
       if(!phase){
         const m=a.nearest(p)
         a.keys.add(Math.abs(m.x-p.x)>Math.abs(m.y-p.y)?(m.x<p.x?'KeyA':'KeyD'):(m.y<p.y?'KeyW':'KeyS'))
       }
     }
     // Feed the same telegraphed projectile to every build for counter skills.
     if(!phase&&i%168===24)a.shot({x:p.x+37,y:p.y},Math.PI,100,false)
     if(phase){
       if(Math.abs(p.x-e.x)>23)a.keys.add(p.x<e.x?'KeyD':'KeyA')
       if(Math.abs(p.y-e.y)>23)a.keys.add(p.y<e.y?'KeyS':'KeyW')
     }
     }else{
     const target=phase?e:a.nearest(p)
     const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy)
     a.keys.add('KeyK')
     if(style===0){
       a.keys.add('KeyJ')
       if(i%168===0){
         a.keys.add('Space')
         if(!phase)a.keys.add(Math.abs(dx)>Math.abs(dy)?(dx<0?'KeyA':'KeyD'):(dy<0?'KeyW':'KeyS'))
       }
       if(phase){
         if(Math.abs(dx)>23)a.keys.add(dx>0?'KeyD':'KeyA')
         if(Math.abs(dy)>23)a.keys.add(dy>0?'KeyS':'KeyW')
       }
     }else if(style===1){
       if(d<48||!p.energy)a.keys.add('KeyJ')
       if(d>146||d<70)a.keys.add((dx>0)===(d>146)?'KeyD':'KeyA')
       a.keys.add(i%288<144?'KeyW':'KeyS')
       if(d<55&&!p.evade)a.keys.add('Space')
     }else{
       if(d<73||i%168===24)a.keys.add('KeyJ')
       if(Math.abs(dx)>32)a.keys.add(dx>0?'KeyD':'KeyA')
       if(Math.abs(dy)>32)a.keys.add(dy>0?'KeyS':'KeyW')
       if(e.strike&&!e.strike.hit&&e.strike.wind-e.strike.age<.1||!phase&&i%132===0)a.keys.add('Space')
     }
     if(!phase&&i%168===24)a.shot({x:p.x+37,y:p.y},Math.PI,100,false)
     }
   }
   a.physics(1/120)
 }
 for(const n of [p.x,p.y,e.x,e.y,s.total,s.taken])assert.ok(Number.isFinite(n),s.name)
 if(phase===2)assert.ok(e.rage||a.state.mode==='won',s.name)
 const link=a.planner.combos(ids)[0]?.[2],move=s.moves.get(link)
 return [s.total,s.kills,s.taken,s.casts,p.breaks,s.armDamage,i,move?.hits||0,move?.total||0]
}
if(roster){
 // Real HP, no supplied pellets, same input policy within each column.
 a.training.choose('Tab')
 const summary=process.argv.includes('--summary')
 const totals=new Map(a.planner.presets.map(([name])=>[name,styles.map(()=>({damage:0,taken:0,breaks:0,clears:0}))]))
 if(!summary)console.log('关卡 流派 贴身/游射/闪反（12 秒伤害，承伤，破势，通关帧数或 -）')
 for(let id=0;id<a.chapters.length;id++){
   for(const [name,,ids] of a.planner.presets){
     const samples=styles.map((_,i)=>{
       const [total,,taken,,breaks,,ticks]=fight(ids,i,1)
       assert.equal(a.state.run.chapterId,id)
       const row=totals.get(name)[i]
       row.damage+=total;row.taken+=taken;row.breaks+=breaks
       if(a.state.mode==='won')row.clears++
       return [total,taken,breaks,a.state.mode==='won'?ticks:'-'].join(',')
     })
     if(!summary)console.log(id+1,name,samples.join('/'))
   }
   a.training.choose('ArrowRight')
 }
 if(summary){
   console.log('流派\t打法\t总伤害\t总承伤\t总破势\t限时击败数（每场最多 1440 步，开启试炼保命）')
   for(const [name,rows] of totals)rows.forEach(({damage,taken,breaks,clears},i)=>{
     console.log([name,styles[i],damage,taken,breaks,clears+'/'+a.chapters.length].join('\t'))
   })
 }
 return
}
const rows=[]
function record(name,ids,phase){
 const runs=(compare?styles:[43,127,947]).map((_,style)=>fight(ids,compare?style:_,phase))
 const median=runs[0].map((_,i)=>runs.map(r=>r[i]).sort((a,b)=>a-b)[1])
 rows.push([name,...(process.argv[2]==='--focus'?median:median.slice(0,7)),...(compare?runs.map(r=>phase?r[2]:r[1]):[])])
}
if(builds){
 console.log('场景 流派 贴身/游射/闪反（群怪击杀数，单体伤害） 破势次数')
 for(const scene of ['混编','轻兵','精英','单体']){
   const solo=scene==='单体'
   if(scene!=='混编')a.training.choose(solo?'Tab':'KeyG')
   for(const [name,,ids] of a.planner.presets){
     const runs=styles.map((_,style)=>fight(ids,style,solo?3:0))
     console.log(scene,name,runs.map(r=>r[solo?0:1]).join('/'),runs.map(r=>r[4]).join('/'))
   }
 }
 return
}
if(process.argv[2]==='--focus'){
 console.log('场景\t配置\t伤害\t击杀\t承伤\t专武触发\t破势\t专武伤害\t帧数\t组合命中\t组合伤害')
 for(const scene of ['混编','轻兵','精英','单体']){
   if(scene!=='混编')a.training.choose(scene==='单体'?'Tab':'KeyG')
   for(const [main,other,link] of a.recipes){
     if(!['奔雷','月蚀','千棘影步','纸马还乡'].includes(link))continue
     for(const ids of [[main],[main,other]]){
       record(ids.length===1?main:link,ids,scene==='单体'?3:0)
       console.log([scene,...rows.pop()].join('\t'))
     }
   }
 }
 return
}
if(process.argv[2]==='--weapons'){
 const ids=process.argv.slice(3)
 if(!ids.length)ids.push(...a.chapters.map((_,i)=>'boss'+i))
 console.log('场景\t装备\t伤害\t击杀\t承伤\t专武触发\t破势\t专武伤害\t帧数')
 for(const phase of [0,3]){
   if(phase)a.training.choose('Tab')
   for(const id of ['',...ids]){
     record(id?a.relicData[id][0]:'空装',id?[id]:[],phase)
     console.log([phase?'单体':'群怪',...rows.pop().slice(0,8)].join('\t'))
   }
 }
 return
}
record('空装',[])
for(const id of [...a.regularIds.filter(id=>a.lootSlot(id)!=='配件'),...a.chapters.map((_,i)=>'boss'+i)]){
 const name=a.relicData[id][0]
 record(name,[id])
}
for(const [main,other,link] of a.recipes){
 const ids=[main,other]
 if(ids.every(id=>a.lootSlot(id)==='配件'))ids.unshift('drum')
 assert.ok(a.planner.combos(ids).some(r=>r[2]===link),link)
 record(a.relicData[ids[0]][0]+'+'+link,ids)
}
const split=rows.length
a.training.choose('Tab')
for(const chapter of a.chapters){
 for(const phase of [1,2])record(chapter.boss+' '+phase,[],phase)
 a.training.choose('ArrowRight')
}
if(compare)console.log('三种打法的中位数，末三列为各打法击杀或承伤')
console.log('配置或首领阶段\t伤害\t击杀\t承伤\t专武触发\t破势\t专武伤害\t帧数'+(compare?'\t'+styles.join('\t'):''))
for(const row of rows)console.log(row.join('\t'))
console.log(split+' builds, '+(rows.length-split)+' boss starts, '+rows.length*3+' trials')

// Full-health runs complement the short fixed phase probes. No countdown
// skips, injected damage or changes to the boss's attack sequence.
function encounters(){
 a.training.choose('Tab')
 const safe=!process.argv.includes('--no-safety')
 if(!safe)a.training.choose('KeyH')
 console.log(safe?'保命开启 · 检查出招和场地':'保命关闭 · 固定操作压力测试，不代表玩家胜率')
 for(const ids of [[],['great','wheel','moon','tide'],['rifle','bow','split','nova']]){
   const results=[]
   a.profile.builds[0]=ids.slice()
   for(let id=0;id<a.chapters.length;id++){
     seed=43
     a.training.choose('Enter')
     const {player:p,enemy:e,run}=a.state
     assert.equal(run.chapterId,id)
     assert.equal(run.training.safe,safe)
     const flags={}
     let finalTicks=0,wallTicks=0
     for(let i=0;i<120*90&&a.state.mode==='play';i++){
       if(i%12===0){
         a.keys.clear()
         if(ids[0]!=='rifle')a.keys.add('KeyJ')
         a.keys.add('KeyK')
         if(Math.abs(p.x-e.x)>23)a.keys.add(p.x<e.x?'KeyD':'KeyA')
         if(Math.abs(p.y-e.y)>23)a.keys.add(p.y<e.y?'KeyS':'KeyW')
         if(i%168===0)a.keys.add('Space')
       }
       a.physics(1/120)
       if(!e.shift&&!e.lift&&a.wall(e.x,e.y,10))wallTicks++
       if(e.rage)flags.shift=true
       if(e.fury?.domain)flags.domain=true
       if(e.fury?.reprise)flags.reprise=true
       if(e.fury?.trial)flags.verdict=true
       if(!e.rage&&e.fury?.pose){
         flags.tell=true
         if(e.fury.pose.strike>0)flags.release=true
       }
       if(e.signaturePhase===2)flags.followUp=true
       if(e.strike?.form)flags[e.rage?'rageArt':'art']=true
       if(e.eclipse){
         flags.finale=true
         if(e.fury||e.venue?.scripted&&e.strike)finalTicks++
       }
     }
     results.push({...flags,second:finalTicks>=120,win:a.state.mode==='won',lost:a.state.mode==='lost',wallTicks})
     a.training.choose('ArrowRight')
   }
   const count=field=>results.filter(r=>r[field]).length
   console.log(ids.join('+')||'空装',{
     phaseOneTell:count('tell'),phaseOneRelease:count('release'),
     first:count('art'),shift:count('shift'),domain:count('domain'),reprise:count('reprise'),
     verdict:count('verdict'),followUp:count('followUp'),second:count('rageArt'),finale:count('finale'),finaleOneSecond:count('second'),
     clears:count('win'),deaths:count('lost'),
     timeouts:results.flatMap((r,i)=>r.win||r.lost?[]:[a.chapters[i].boss]),
     walls:results.flatMap((r,i)=>r.wallTicks?[[a.chapters[i].boss,r.wallTicks]]:[])
   })
 }
}
