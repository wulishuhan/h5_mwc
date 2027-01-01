const vm=require('node:vm'),assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={training,keys,physics,advanceClock,profile,regularIds,wall,blocked,chapters,shiftLanding,bossLanding,practiceFight,finishIntro,get state(){return {player,enemy,mode,run}}}})()'),env)
const a=env.window.test
if(process.argv.includes('--runs'))play()
else check()

function check(){
 let changed=0
 for(let id=0;id<a.chapters.length;id++){
   a.practiceFight(id);a.finishIntro()
   const p=a.state.player,e=a.state.enemy
   for(const x of [89,147,222,285,333,395])for(const y of [93,110,161,202]){
     if(a.wall(x,y,7))continue
     Object.assign(p,{x,y})
     const args=env.window.spiritArt.shiftPoint(e.formArt,p)
     const goal=a.bossLanding(...args),spot=a.shiftLanding(...args,p)
     assert.equal(spot.x<240,goal.x<240)
     assert.ok(!a.wall(spot.x,spot.y,10))
     if(spot.x===goal.x&&spot.y===goal.y)continue
     changed++
     assert.ok(a.blocked(goal,p)&&!a.blocked(spot,p))
     const d=Math.hypot(spot.x-p.x,spot.y-p.y)
     assert.ok(d>=84&&d<=240)
   }
 }
 assert.ok(changed>0)
 a.practiceFight(42);a.finishIntro()
 const edge=a.shiftLanding(90,180,{x:453,y:72})
 assert.deepEqual({...edge},{x:90,y:180},'keep the authored corner rather than forcing a long chase past a pillar')
 console.log('Boss shift lanes and authored sides passed, adjusted '+changed+' obstructed placements')
}

// Optional slower replay. Use the same held keys across fights and consume
// actual hit stop, including fractional frames at the end of a freeze.
function play(){
 a.profile.collection=a.regularIds.slice()
 a.profile.trophies.fill(3)
 a.profile.travel.standard=true
 a.training.choose('Tab')
 for(const ids of [['great','wheel','moon','tide'],[]]){
   a.profile.builds[0]=ids.slice()
   const blocked=[],gaps=[]
   let won=0,shifts=0
   for(let id=0;id<a.chapters.length;id++){
     a.training.choose('Enter')
     const {player:p,enemy:e,run}=a.state
     assert.equal(run.chapterId,id)
     assert.ok(run.training.safe)
     let locked,last,gap=0,peak=0
     for(let i=0;i<120*90&&a.state.mode==='play';i++){
       if(i%12===0){
         a.keys.clear()
         a.keys.add('KeyJ');a.keys.add('KeyK')
         if(Math.abs(p.x-e.x)>23)a.keys.add(p.x<e.x?'KeyD':'KeyA')
         if(Math.abs(p.y-e.y)>23)a.keys.add(p.y<e.y?'KeyS':'KeyW')
         if(i%168===0)a.keys.add('Space')
       }
       const dt=a.advanceClock(1/120)
       if(!dt)continue
       a.physics(dt)
       if(e.dest&&!locked){
         locked={...e.dest}
         shifts++
         if(a.blocked(locked,p))blocked.push(a.chapters[id].boss)
       }
       if(e.dest)assert.deepEqual({...e.dest},locked)
       if(!e.fury?.trial&&!e.shift&&e.hp===last)peak=Math.max(peak,gap+=dt)
       else gap=0
       last=e.hp
     }
     if(a.state.mode==='won')won++
     if(peak>=2)gaps.push([a.chapters[id].boss,peak.toFixed(1)])
     a.training.choose('ArrowRight')
   }
   console.log(ids.join('+')||'空装',{won,shifts,blocked,gaps})
 }
}
