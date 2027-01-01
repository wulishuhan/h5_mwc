// Exercise the public HUD handlers so navigation and coordinate conversion
// are covered across the bag, planner, training room and chapter map.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {createSimulation}=require('./simulation.cjs')
const {env,hud,noop,src}=createSimulation(()=>.37)
const w=env.window
hud.setPointerCapture=noop
const store=new Map()
w.localStorage={getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)}
vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, `window.flow={
 profile,regularIds,planner,journey,get mode(){return mode}
}})()`),env)
const a=w.flow
Object.assign(a.profile,{collection:a.regularIds.slice(),activeBuild:0})
a.profile.trophies.fill(3)
a.profile.builds[0]=['great','wheel','moon','tide']
const key=code=>w.onkeydown({code,preventDefault:noop})
const wheel=(deltaY,timeStamp)=>hud.onwheel({deltaY,timeStamp,deltaMode:0,deltaX:0,preventDefault:noop})
const current=()=>a.planner.current().join()
key('KeyF')
for(const portrait of [false,true]){
 hud.getBoundingClientRect=()=>({left:0,top:0,width:portrait?270:480,height:portrait?480:270})
 const point=(type,x,y)=>hud['on'+type]({type,pointerType:'touch',pointerId:5,preventDefault:noop,
   clientX:portrait?270-y:x,clientY:portrait?x:y})
 const tap=(x,y)=>{point('pointerdown',x,y);point('pointerup',x,y)}
 const mapX=a.journey.offset
 key('KeyY');tap(385,63)
 assert.ok(a.journey.inBag)
 point('pointerdown',210,100);point('pointercancel',75,100)
 point('pointerdown',210,100);point('pointerup',75,100)
 const time=portrait?2000:1000
 wheel(96,time);wheel(96,time+30)
 key('KeyA');key('Escape')
 assert.ok(a.journey.inBag)
 const before=current()
 tap(405,222)
 assert.equal(a.mode,'loadout')
 assert.equal(current(),before)
 key('Enter')
 assert.ok(a.planner.current().includes('boss24'))
 key('Escape')
 assert.equal(a.mode,'journey')
 assert.ok(a.journey.inBag)
 assert.equal(a.journey.offset,mapX)
 key('KeyB');key('Escape');key('KeyZ')
 assert.equal(current(),before)
 key('KeyT');assert.equal(a.mode,'training')
 key('Escape');key('Escape')
 assert.equal(a.mode,'journey')
 assert.ok(a.journey.inBag)
 key('Escape')
 assert.ok(!a.journey.inBag)
}
console.log('Bag swipes, wheel paging, preview, undo, training and return navigation passed')
