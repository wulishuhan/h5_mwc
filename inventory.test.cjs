const assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
const {env:{window:w},noop}=createSimulation(()=>.5)
const catalog=w.createGearCatalog(w.bossArms)
const profile={activeBuild:0,builds:[['great','moon']],dust:42,trophies:Array(50).fill(0)}
const available=new Set(['great','moon','boss14','boss48'])
const calls=[],labels=[]
let touch=false
w.drawDrop=noop
const ui=w.createForge({
 ...catalog,profile,chapters:w.caseIndex,unlockedGear:()=>available,isTouch:()=>touch,
 journey:{locate:id=>calls.push(id),equipFromBag:id=>calls.push(id)},
 text:(s,x,y)=>{assert.equal(typeof s,'string');labels.push({s,x,y})},
 u:{save:noop,restore:noop},panel:noop,box:noop
})
const key=k=>ui.key(k,()=>calls.push('back'),()=>calls.push('medals'))
const tap=(x,y)=>ui.tap(x,y,()=>calls.push('back'),()=>calls.push('medals'))
function draw(){
 labels.length=0
 ui.draw(0)
 return labels.map(l=>l.s)
}
function selected(id){
 draw()
 assert.equal(labels.find(l=>l.x===280&&l.y===95)?.s,catalog.relicData[id][0])
}
ui.open()
selected('great')
assert.ok(draw().includes('已装备'))
ui.turn(1)
selected('great')
assert.equal(ui.canSwipe(90,90),false)
tap(390,62)
assert.equal(ui.canSwipe(90,90),true)
assert.equal(ui.canSwipe(350,90),false)
key('PageUp')
selected('boss48')
key('ArrowRight')
key('KeyB')
assert.equal(calls.length,0,'locked gear cannot be equipped')
tap(340,223)
assert.equal(calls.pop(),49)
key('Tab')
selected('great')
tap(390,62)
selected('boss49')
tap(266,32)
selected('boss14')
key('ArrowRight')
selected('boss48')
key('Enter')
assert.equal(calls.pop(),48,'filtered boss still locates the right case')
tap(405,223)
assert.equal(calls.pop(),'boss48')
profile.builds[0]=['boss48']
ui.refresh()
selected('boss48')
assert.ok(draw().includes('已装备'))
assert.equal(ui.canSwipe(90,90),false)
key('KeyF')
selected('boss48')
tap(165,62)
assert.ok(!draw().includes('去配卡'))
tap(390,62)
tap(265,62)
tap(390,62)
selected('boss48')
available.clear()
profile.builds[0]=[]
ui.open()
key('KeyF')
touch=true
assert.ok(draw().includes('查看全部'))
for(const k of ['Enter','PageUp','ArrowRight','KeyB','KeyQ'])key(k)
assert.equal(calls.length,0)
tap(364,223)
selected('sunblade')
for(const id of catalog.regularIds)available.add(id)
for(let i=0;i<w.bossArms.length;i++)available.add('boss'+i)
ui.open()
for(const group of ['主武器','副武器','配件','收容物']){
 const ids=group==='收容物'?w.bossArms.map((_,i)=>'boss'+i):catalog.regularIds.filter(k=>catalog.lootSlot(k)===group)
 for(const id of ids){
   selected(id)
   const lines=labels.filter(l=>l.x===280&&(l.y===112||l.y===123)).map(l=>l.s)
   const desc=catalog.relicData[id][1]
   assert.equal(lines.join(''),lines.length>1?desc.replace(' · ',''):desc)
   assert.ok(lines.every(s=>s.length>1&&s.length<=18),id)
   key('KeyB')
   assert.equal(calls.pop(),id)
   const pairNames=catalog.recipes.filter(([a,b])=>a===id||b===id).map(r=>r[2])
   for(const name of pairNames){
     assert.ok(draw().some(s=>s.split(' ')[0]===name),id+' '+name)
     key('KeyE')
   }
   key('ArrowRight')
 }
 key('Tab')
}
tap(352,30);key('Escape')
assert.deepEqual(calls,['medals','back'])
console.log('All inventory slots, combos, filtered boss links, page memory and loadout refresh passed')
