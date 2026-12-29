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
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.arena={regularIds,recipes,chapters,lootSlot,relicData,profile,planner,training,keys,shot,nearest,physics,get state(){return {player,enemy,mode,run}}}})()'),env)
const a=env.window.arena
a.profile.collection=a.regularIds.slice()
a.profile.trophies.fill(3)
a.profile.travel.standard=true
a.training.choose('Digit5')
function fight(ids,initial,phase=0){
 seed=initial
 a.profile.builds[0]=ids.slice()
 a.training.choose('Enter')
 const {player:p,enemy:e,run}=a.state,s=run.training
 assert.equal(run.loot.worn.length,ids.length,ids.join())
 if(phase===2)e.hp=Math.ceil(e.max*.45)
 for(let i=0;i<(phase?1440:960)&&a.state.mode==='play';i++){
   if(i%12===0){
     a.keys.clear()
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
   }
   a.physics(1/120)
 }
 for(const n of [p.x,p.y,e.x,e.y,s.total,s.taken])assert.ok(Number.isFinite(n),s.name)
 if(phase===2)assert.ok(e.rage||a.state.mode==='won',s.name)
 return [s.total,s.kills,s.taken,s.casts]
}
const rows=[]
function record(name,ids,phase){
 const runs=[43,127,947].map(seed=>fight(ids,seed,phase))
 const median=runs[0].map((_,i)=>runs.map(r=>r[i]).sort((a,b)=>a-b)[1])
 rows.push([name,...median])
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
console.log('配置或首领阶段\t伤害\t击杀\t承伤\t专武触发')
for(const row of rows)console.log(row.join('\t'))
console.log(split+' builds, '+(rows.length-split)+' boss starts, '+rows.length*3+' trials')
