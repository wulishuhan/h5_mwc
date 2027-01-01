const assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
const {env:{window:w},noop}=createSimulation(()=>.5)
const catalog=w.createGearCatalog(w.bossArms)
const owned=[...catalog.regularIds,...w.bossArms.map((_,i)=>'boss'+i)]
const gear=['great','wheel','moon','tide']
const profile={activeBuild:0,builds:[gear,gear.slice(0,3),[],[]]}
let writes=0,touch=true,bag=true,model,labels
const u=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})
w.prepFrame=(_,t,hero,draw)=>{model=hero;draw()}
w.drawDrop=noop
const planner=w.createLoadouts({...catalog,profile,u,unlockedGear:()=>new Set(owned),persist(){writes++},
  text:s=>labels.push(s),box:noop,panel:noop,sound:noop,isSaved:()=>true,isTouch:()=>touch,fromBag:()=>bag})
function show(){
  labels=[]
  planner.draw(0)
  return Array.from(model.gear)
}
const name=id=>catalog.relicData[id][0]
for(const id of owned){
  planner.open(id)
  const preview=show()
  assert.ok(preview.includes(id),id)
  assert.ok(labels.includes(catalog.relicData[id][1]),id)
  if(gear.includes(id))assert.ok(labels.includes('卸下 '+name(id)))
  planner.key('Escape')
  assert.deepEqual(show(),gear)
  assert.ok(labels.includes('返回背包'))
}
assert.equal(writes,0)
planner.open('nova')
assert.deepEqual(show(),['great','wheel','nova','tide'])
planner.tap(286,38)
assert.deepEqual(show(),['great','wheel','moon','nova'])
planner.tap(330,225)
assert.deepEqual(show(),['great','wheel','moon','nova'])
planner.key('KeyZ')
assert.deepEqual(show(),gear)
planner.key('Digit2')
planner.open('nova')
assert.deepEqual(show(),['great','wheel','moon','nova'])
planner.key('Enter')
assert.deepEqual(show(),['great','wheel','moon','nova'])
touch=bag=false
planner.open('missing')
show()
assert.ok(labels.some(s=>s.includes('选关')))
planner.open('great')
const before=show()
planner.turnPage(-1)
assert.deepEqual(show(),before)
planner.turnPage(1)
assert.notEqual(show()[0],before[0])
planner.key('Escape')
planner.key('Tab')
planner.key('KeyP')
const pending=show()
planner.turnPage(1)
assert.deepEqual(show(),pending)
console.log('Bag to loadout previews, accessory targeting, undo and page boundaries passed')
