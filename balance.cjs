const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/game.js','utf8')
const noop=()=>{},hud={getContext:()=>({scale:noop})}
const env={document:{querySelector:()=>hud},window:{},matchMedia:()=>({matches:false}),requestAnimationFrame:noop}
let seed=43
env.Math=Object.create(Math)
env.Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// Load the same modules in the same order as the shipped page.
const html=fs.readFileSync(__dirname+'/index.html','utf8')
const scripts=Array.from(html.matchAll(/<script src="([\w.-]+)"><\/script>/g),m=>m[1])
assert.equal(new Set(scripts).size,scripts.length,'Duplicate script in index.html')
assert.equal(scripts.pop(),'game.js')
for(const filename of scripts)vm.runInNewContext(fs.readFileSync(__dirname+'/'+filename,'utf8'),env,{filename})
// Only the VM exposes combat state. Use the real training room and held inputs.
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.arena={wall,regularIds,recipes,chapters,lootSlot,relicData,profile,planner,training,keys,shot,nearest,physics,get state(){return {player,enemy,mode,run}}}})()'),env)
const a=env.window.arena
a.profile.collection=a.regularIds.slice()
a.profile.trophies.fill(3)
a.profile.travel.standard=true
if(process.argv.includes('--encounters')){
 encounters()
 return
}
a.training.choose('Digit5')
const styles=['贴身','游射','闪反']
function fight(ids,style,phase=0){
 // Use the same RNG across different inputs. A new seed alone was not changing combat.
 seed=43
 a.profile.builds[0]=ids.slice()
 a.training.choose('Enter')
 const {player:p,enemy:e,run}=a.state,s=run.training
 assert.equal(run.loot.worn.length,ids.length,ids.join())
 if(phase===2)e.hp=Math.ceil(e.max*.45)
 for(let i=0;i<(phase?1440:960)&&a.state.mode==='play';i++){
   if(i%12===0){
     a.keys.clear()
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
   a.physics(1/120)
 }
 for(const n of [p.x,p.y,e.x,e.y,s.total,s.taken])assert.ok(Number.isFinite(n),s.name)
 if(phase===2)assert.ok(e.rage||a.state.mode==='won',s.name)
 return [s.total,s.kills,s.taken,s.casts]
}
const rows=[]
function record(name,ids,phase){
 const runs=styles.map((_,style)=>fight(ids,style,phase))
 const median=runs[0].map((_,i)=>runs.map(r=>r[i]).sort((a,b)=>a-b)[1])
 rows.push([name,...median,...runs.map(r=>phase?r[2]:r[1])])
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
assert.ok(rows.filter(r=>new Set(r.slice(-3)).size>1).length>rows.length/2,'Input profiles did not separate')
console.log('前三项战斗数据与触发数为三种打法的中位数。末三列为各打法清怪击杀数或首领战承伤。')
console.log(['配置或首领阶段','伤害','击杀','承伤','专武触发',...styles].join('\t'))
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
     first:count('art'),second:count('rageArt'),finale:count('finale'),finaleOneSecond:count('second'),
     clears:count('win'),deaths:count('lost'),
     timeouts:results.flatMap((r,i)=>r.win||r.lost?[]:[a.chapters[i].boss]),
     walls:results.flatMap((r,i)=>r.wallTicks?[[a.chapters[i].boss,r.wallTicks]]:[])
   })
 }
}
