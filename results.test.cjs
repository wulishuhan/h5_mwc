const assert=require('node:assert/strict'),vm=require('node:vm')
const {createSimulation}=require('./simulation.cjs')
const {env,hud,noop,src}=createSimulation(()=>.37)
const lines=[]
hud.getContext=()=>({
 scale:noop,fillRect:noop,strokeText:noop,
 fillText(value,x,y){lines.push({label:String(value),x,y})}
})
hud.getBoundingClientRect=()=>({left:0,top:0,width:480,height:270})
const store=new Map()
env.window.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const hook=`window.check={
 profile,journey,enterRoom,resultActions,resultCard,startTower,
 outcome(to,touchscreen=false){mode=to;touch=touchscreen;farewell=null},
 failSave(){saved=false},
 get run(){return run},get mode(){return mode}
}`
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/,hook+'})()'),env)
const a=env.window.check
a.profile.travel.readCases=[0]
a.profile.travel.standard=true
function paint(){
 lines.length=0
 a.resultCard()
 assert.ok(!lines.some(l=>/undefined|NaN/.test(l.label)))
 const buttons=lines.filter(o=>o.y===171)
 assert.equal(buttons.length,a.resultActions().length)
 return buttons
}
function key(code){
 env.window.onkeydown({code,preventDefault:noop})
 env.window.onkeyup({code})
}
function tap(x,y=171){
 hud.onpointerdown({pointerType:'touch',pointerId:17,clientX:x,clientY:y,preventDefault:noop})
}
function settle(win,touch){
 a.journey.battle(0)
 a.outcome(win?'won':'lost',touch)
 if(win){
   a.profile.travel.wins=1
   a.run.trail.rewards.gear=1
 }else a.run.tabooDeath={name:'雨巷止声',tip:'站定一秒'}
 return paint()
}
for(const touch of [false,true]){
 const buttons=settle(true,touch)
 assert.equal(buttons.length,3)
 assert.equal(buttons.some(o=>o.label.includes('Enter')),!touch)
 assert.ok(lines.some(o=>o.label.includes('新道具')))
 tap((buttons[0].x+buttons[1].x)/2)
 assert.equal(a.mode,'won','gutter between actions')
 if(touch)tap(buttons[1].x)
 else key('KeyB')
 assert.equal(a.mode,'loadout')
 const death=settle(false,touch)
 assert.equal(death.length,3)
 if(touch)tap(death[1].x)
 else key('KeyT')
 assert.ok(a.run.training.room)
}
a.startTower(true)
a.outcome('lost')
assert.ok(paint()[0].label.includes('重试本层'))
a.journey.open('daily')
a.journey.key('Enter')
a.outcome('won')
a.run.daily.day--
const expired=paint()
assert.equal(expired.length,1)
assert.ok(expired[0].label.includes('今日异闻'))
tap(expired[0].x)
assert.equal(a.mode,'journey')
settle(true,true)
a.failSave()
paint()
assert.ok(lines.some(o=>o.label.includes('保存失败')))
assert.ok(!lines.some(o=>o.label.includes('装备保留')))
console.log('Result actions, practice, gear, tower, day rollover and save warnings passed')
