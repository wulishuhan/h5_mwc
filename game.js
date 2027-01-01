;(()=>{
'use strict'
const scene=document.querySelector('#scene'),hud=document.querySelector('#hud')
const g=scene.getContext('2d'),u=hud.getContext('2d')
g.imageSmoothingEnabled=false
u.scale(4,4)
const {sin,cos,PI,hypot,atan2,round,random,min,max,abs}=Math,TAU=2*PI
const clamp=(n,a,b)=>max(a,min(b,n)),dist=(p,q)=>hypot(p.x-q.x,p.y-q.y)
const angle=(p,q)=>atan2(q.y-p.y,q.x-p.x),diff=(a,b)=>abs(atan2(sin(a-b),cos(a-b)))
const {stages,arms,seals,incidents,offerings,arsenal,sequences,finishers,bossColors}=window.createStageData()
function read(key){
 try{const n=Number(window.localStorage.getItem(key));return Number.isFinite(n)&&n>0?n:0}catch{return 0}
}
function save(key,n){try{window.localStorage.setItem(key,String(n));return true}catch{return false}}
function shuffle(list){
 const result=list.slice()
 for(let i=result.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[result[i],result[j]]=[result[j],result[i]]
 }
 return result
}
const buffs=window.spiritBuffs
function spoils(){
 return shuffle(buffs.spirits.slice(0,10).filter(o=>!run.buffs.includes(o.kind))).slice(0,2)
}
const bonus=name=>run.mods[name]||0
let special,incident,fxTime=0
function checkIncident(trigger){
 if(run.training||run.explore||!incident||incident.resolved||incident.id!==trigger)return
 incident.resolved=true
 player.wards++
 pop(player,'奇遇 · 护盾 +1',amber)
 spark(player.x,player.y-12,amber,22,78)
 sound(530,1100,.28,.08,'triangle')
}
const ledger='nightlamp.lodge.v1'
let lastSave=null,saveConflict=false
try{lastSave=window.localStorage.getItem(ledger)??null}catch{}
const profile=window.readLanternProfile(ledger,stages.length+window.realms.length,lastSave)
const saveWarning=()=>saveConflict?'其他页面已更新存档 · 本页未保存，请刷新':'保存失败 · 请检查浏览器存储'
let saved=true,story=null
function persist(){
 try{
   const current=window.localStorage.getItem(ledger)??null
   const next=JSON.stringify(profile)
   saveConflict=current!==lastSave&&current!==next
   if(saveConflict){saved=false;return false}
   if(current!==next)window.localStorage.setItem(ledger,next)
   lastSave=next;saved=true
 }
 catch{saved=false}
 return saved
}
const owns=i=>!!run.relics?.includes(i)
function showStory(scene,after){
 story={scene,after,time:0};mode='story'
 queued={};keys.clear();pointers.clear();mouse=null
 window.storySound?.(scene,sound)
}
function skipStory(){
 if(!story)return
 mode=story.after;story=null
}
function launch(){
 if(menuOpen()&&!run.practice)showStory('opening','play')
 else start()
}
function tally(){
 run.time+=t;run.parries+=player.parries;run.breaks+=player.breaks
}
function pickPath(i){
 if(mode==='fork'){
   const next=stage===1?6:7
   if(i===0)enter(stage+1)
   else{enter(next);showStory(next===6?'mirror':'bell','ready')}
 }else if(mode==='relic'){
   const id=(stage-6)*2+i
   run.relics.push(id);profile.archive|=1<<id;persist()
   tally();enter(stage===6?2:4)
 }
 sound(350,940,.21,.06,'triangle')
}
let collection=read('nightlamp.seals')&511
let weaponIndex=0,arm=arms[0],clears=read('nightlamp.clears'),mobs,shrine,arrival
const menuOpen=()=>!run.explore&&!run.daily&&stage<6&&mode==='ready'&&!run.campaign&&!run.retries
let recordParent='more',page='home',focus=0,practiceIndex=0,returnPage='home',fromVillage=false
let tutorialDone=!!read('nightlamp.taught')
let hints=!read('nightlamp.hideHints'),steady=!!read('nightlamp.steady'),noIntro=!!read('nightlamp.noIntro')
function menuData(){
 const opts={page,focus,touch},difficulty=['难度','hard',run.hard?'孤灯':'普通']
 if(page==='home'){
   return {...opts,rows:[['选择关卡','world'],['更多玩法','more'],['设置','settings']],subtitle:'百 鬼 夜 行'}
 }
 if(page==='tower'||page==='restartTower')return towerMenu(opts)
 if(page==='more')return {...opts,title:'更多玩法',subtitle:['携带当前配卡，击败首领可掉专武','每天更换首领与挑战规则','查看挑战进度','查看结案与收藏进度','使用当前配卡挑战五十层守关者'][focus],rows:[['首领对决','practice'],['每日异闻','daily'],['巡夜成就','medals'],['巡夜纪录','records'],['灵异塔','tower']]}
 if(page==='practice')return {...opts,title:'首领对决',subtitle:chapters[practiceIndex].hint,rows:[['挑战 '+chapters[practiceIndex].boss,'fight'],['关卡','next',chapters[practiceIndex].name],difficulty],foot:journey.canChallenge(practiceIndex)?'左右选关 · 专武三胜保底':'未解锁 · 仅供练习，不掉专武'}
 if(page==='records')return {...opts,title:'巡夜纪录',rows:[['返回','back']]}
 return {...opts,title:'游戏设置',subtitle:'偏好保存在当前浏览器',rows:[['音效','sound',audio.enabled(1)?'开启':'关闭'],['震屏','shake',steady?'关闭':'开启'],['背景音乐','music',audio.enabled(2)?'开启':'关闭'],['登场特写','intro',noIntro?'关闭':'开启'],['操作提示','tips',hints?'首次显示':'关闭'],['操作说明','help']],foot:touch?'点右上角返回':'按 Esc 返回'}
}
function navigate(to){page=to;focus=0}
function closeInfo(){
 const from=page
 navigate(from==='help'?'settings':recordParent)
 focus=Math.max(0,menuData().rows.findIndex(row=>row[1]===from))
}
const chapters=stages.concat(window.realms)
const chapter=()=>run.realm||stages[stage]
const themeFor=i=>i<9?i:window.realms[i-9].theme??(i-9)%stages.length
function practiceFight(id,fromMap=false){
 const index=themeFor(id)
 reset(index,fromMap?false:run.hard)
 run.lethal=fromMap&&!profile.travel.standard
 run.duel=true;run.fromMap=fromMap;run.practice=true;run.realm=window.realms[id-9];run.chapterId=id
 enter(index);navigate('home');start()
}
// The checkpoint describes the next fight. Records and rewards survive restarts.
const towerNames=['引魂','照骨','锁魄','渡厄','镇夜']
function towerFloor(id){
 const tier=Math.floor(id/10)
 return {floor:id+1,tier,name:towerNames[tier],hearts:6-tier,firstDust:(id+1)%10?1:6}
}
function towerProgress(data){
 const count=n=>Number.isSafeInteger(n)&&n>=0
 const highest=count(data?.highest)?min(50,data.highest):0
 const best=highest===50&&Number.isFinite(data.best)&&data.best>0?data.best:0
 const flawless=Array.isArray(data?.flawless)?[...new Set(data.flawless.filter(i=>count(i)&&i<highest))]:[]
 const result={highest,best,flawless,next:null}
 const n=data?.next
 if(!n||!count(n.id)||n.id>=50||n.id>highest||!Number.isFinite(n.time)||n.time<0||
    ![n.retries,n.parries,n.breaks,n.peak].every(count))return result
 result.next=n
 return result
}
function towerMenu(opts){
 const {next,highest,best,flawless}=profile.tower
 const id=next?.id??0,again=page==='restartTower',build=planner.info()
 const rows=again?[['保留进度','tower'],['确认重登','newTower']]:
   next?[['继续登塔','climb'],['重新登塔','restartTower']]:[[highest===50?'再次登塔':'开始登塔','newTower']]
 return {...opts,...towerFloor(id),title:'灵异塔',rows,highest,best,flawless,
   again,boss:chapters[id].boss,time:next?.time||0,retries:next?.retries||0,
   build:'方案 '+(build.index+1)+' · '+(planner.current().length?build.name:'未装备'),
   warning:!saved?saveWarning():''}
}
function startTower(fresh){
 const tower=profile.tower
 if(fresh){
   tower.next={id:0,time:0,peak:0,retries:0,parries:0,breaks:0}
   persist()
 }
 const {id,time,peak,retries,parries,breaks}=tower.next
 equip(0)
 run={tower:towerFloor(id),duel:true,practice:true,chapterId:id,realm:window.realms[id-9],hard:false,
   time,peak,retries,parries,breaks,earned:0,path:0,relics:[],events:[],mods:{}}
 enter(themeFor(id))
 navigate('home');start()
}
function towerLights(cx,y,scale=1){
 const count=Math.floor(profile.tower.highest/10)
 for(let i=0;i<5;i++){
   const x=cx+(i-2)*12*scale,lit=i<count
   const flawless=lit&&profile.tower.flawless.filter(id=>Math.floor(id/10)===i).length===10
   const col=flawless?cyan:amber
   const bar=(dx,dy,w,h,c)=>box(x+dx*scale,y+dy*scale,w*scale,h*scale,c)
   if(lit){
     circle(x,y,5*scale,flawless?'#47e8d222':'#ff99451f')
     bar(-3,-2,6,4,flawless?'#186d78':'#a53526')
     bar(-1.5,-2,3,4,col)
     bar(-.5,-1,1,2,white)
   }else bar(-3,-2,6,4,'#303c54')
   bar(-2,-3,4,1,lit?col:'#5b6471');bar(-2,2,4,1,lit?col:'#5b6471')
   bar(-.5,3,1,2,lit?col:'#5b6471')
 }
}
function clearTowerFloor(){
 const tower=profile.tower,stage=run.tower,id=run.chapterId,total=run.time+t
 const first=stage.floor>tower.highest
 const perfect=!player.harmed&&!tower.flawless.includes(id)
 if(perfect)tower.flawless.push(id)
 const dust=(first?stage.firstDust:0)+Number(perfect)
 profile.dust=min(999999,profile.dust+dust)
 tower.highest=max(tower.highest,stage.floor)
 const top=stage.floor===50
 const record=top&&(!tower.best||total<tower.best)
 if(top){
   if(record)tower.best=total
   tower.next=null;run.best=tower.best
 }else{
   tower.next={id:stage.floor,time:total,peak:max(run.peak,player.peak),retries:run.retries,
     parries:run.parries+player.parries,breaks:run.breaks+player.breaks}
 }
 const lit=first&&stage.floor%10===0
 const jade=perfect&&tower.flawless.filter(i=>Math.floor(i/10)===stage.tier).length===10
 const notes=[jade?stage.name+'青灯已点亮':lit?stage.name+'塔灯已点亮':first?'首通':'',perfect&&!jade?'首次无伤':'',dust?'灯砂 +'+dust:'',record?'新纪录':'']
 run.award=notes.filter(Boolean).join('  ·  ')||(!player.harmed?'无伤通过':'已通过')
 if(lit||jade)sound(660,990,.82,.065,'sine',0,.24)
 persist()
}
profile.tower=towerProgress(profile.tower)
function nextChapter(){
 // On replay, the adjacent case and the first unfinished case can differ.
 if(run.explore&&!run.trail?.rewards.first&&journey.canChallenge(run.chapterId+1))return run.chapterId+1
 return journey.nextChapter()
}
function menuChoose(a){
 if(!a)return
 sound(510,810,.08,.035,'triangle')
 if(page==='tower'&&(a==='planPrev'||a==='planNext')){
   planner.change(a==='planPrev'?-1:1);return
 }
 if(a==='newTower'||a==='climb'){startTower(a==='newTower');return}
 if(a==='back'){if(page==='practice')reset(0,run.hard);navigate(({practice:'more',tower:'more',restartTower:'tower',equipment:'book',book:'more',records:recordParent})[page]||'home');return}
 if(a==='fight'){practiceFight(practiceIndex);return}
 if(a==='next'||a==='prev'){
   practiceIndex=(practiceIndex+(a==='next'?1:chapters.length-1))%chapters.length
   return
 }
 if(a==='hard'){reset(stage,!run.hard);return}
 if(a==='sound'||a==='music'){audio.toggle(a==='sound'?1:2);return}
 if(a==='shake'){steady=!steady;save('nightlamp.steady',+steady);return}
 if(a==='intro'){noIntro=!noIntro;save('nightlamp.noIntro',+noIntro);return}
 if(a==='tips'){hints=!hints;save('nightlamp.hideHints',+!hints);tutorialDone=false;save('nightlamp.taught',0);return}
 if(['world','daily','medals'].includes(a)){travel(a);return}
 if(a==='records')recordParent=page
 navigate(a)
}
function scoreKey(){
 return 'nightlamp.v4.'+(run.lethal?'lethal.':run.hard?'hard.':'')+(run.practice?'practice'+(run.chapterId??stage):'path'+run.path+'.'+(run.retries?'continue':'clear'))
}
let stage,walls,run,hazard,nextHazard,serial
const checkpointKey='nightlamp.campaign.v1'
let checkpoint
function saveCheckpoint(){
 const {hard,path,relics,events,time,earned,peak,parries,breaks,retries,eventsWon,buffs}=run
 const bag=relics.map(i=>'seal'+i),worn=[]
 const raw=JSON.stringify({stage,weapon:0,hard,path,bag,worn,buffs,relics,events,time,earned,peak,parries,breaks,retries,eventsWon})
 checkpoint=JSON.parse(raw)
 save(checkpointKey,raw)
}
const choosing=()=>mode==='won'&&!run.practice&&stage<5
function reset(index=0,hard=false){
 story=null
 run={hard,buffs:[],path:0,relics:[],earned:0,practice:index>0,time:0,parries:0,breaks:0,mods:{},events:shuffle([0,1,2,3,4,5]),retries:0,peak:0,eventsWon:0}
 enter(index)
 run.menuBest=read(scoreKey())||null
}
function advance(option){
 if(!choosing())return
 tally()
 run.campaign=true
 run.buffs.push(run.offers[option].kind)
 run.offers=null
 if(stage===1||stage===3)mode='fork'
 else enter(stage+1)
}
// Values 0–2 count missed drops. 3 permanently records the weapon.
function bossPrize(index){
 const weapon=window.bossArms[index]
 if(!weapon||profile.trophies[index]===3)return ''
 if(!journey.canChallenge(index))return run.duel?'仅供练习 · 山河图解锁后可掉专武':''
 const n=profile.trophies[index]
 if(n===2||Math.random()<(run.explore ? .60 : .35)){
   profile.trophies[index]=3;run.newTrophy=true
   sound(710,1670,.42,.07,'triangle')
   return '收容物入藏 · '+weapon.name+'　可在山河图配卡'
 }
 profile.trophies[index]++
 return '收容物 · '+weapon.name+'　'+(n===1?'下次必得':'再胜两次必得')
}
function complete(){
 if(run.tower)return clearTowerFloor()
 run.prize=bossPrize(run.chapterId??stage)

 if(stage===8&&!run.practice)profile.found|=4
 if(run.duel&&!journey.canChallenge(run.chapterId))return recordTime()
 if(run.duel)profile.travel.duels++
 const before=profile.dust,id=run.chapterId??stage
 if(run.explore){
   const rewards=run.trail.rewards
   rewards.first=!journey.won(id)
   rewards.crown=run.lethal&&!profile.travel.perfect.includes(id)
   if(rewards.crown)profile.travel.perfect.push(id)
   profile.dust+=3+(rewards.first?5:0)+(run.lethal?3:0)+(rewards.crown?4:0)
 }
 const result=journey.result(id,player,t,run.daily,run.explore,run.trail?.risk?.reward)
 if(run.explore){
   const rewards=run.trail.rewards
   rewards.dust+=profile.dust-before
 }
 run.award=result

 if(run.daily||run.explore){
   run.discovery=result||'挑战完成'
   run.best=run.daily?profile.travel.best:null
   return
 }
 if(shrine.lit&&!(collection&(1<<stage))){
   collection|=1<<stage
   save('nightlamp.seals',collection)
   run.discovery=(collection&63)===63&&stage<6?'六印齐聚 · 解锁星辉刀光':(collection&7)===7&&stage<3?'三印齐聚 · 解锁流光闪避':'收录灵印 · '+seals[stage]
 }
 run.peak=max(run.peak,player.peak)
 if(incident?.resolved)run.eventsWon++
 if(!run.practice){
   run.payout=(stage===8?8:stage>=6?4:2)+(incident?.resolved?1:0)+(run.hard?1:0)
   profile.dust+=run.payout;run.earned+=run.payout
   if(stage>=6)profile.found|=1<<(stage-6)
   persist()
   if(stage===6||stage===7){
     run.path|=1<<(stage-6)
     mode='relic';return
   }
   if(stage===5&&run.path===3){
     tally();enter(8);showStory('abyss','ready');return
   }
 }
 if(choosing()){run.offers=spoils();return}
 if(!run.practice){
   checkpoint=null;save(checkpointKey,'')
   save('nightlamp.clears',++clears)
 }
 recordTime()
 if(!run.practice)showStory(stage===8?'true':'ending','won')
}
function recordTime(){
 const key=scoreKey(),total=run.time+t,best=read(key)
 run.best=best?min(best,total):total
 if(!best||total<best)save(key,total)
}
const cyan='#67f6ed',amber='#ffcc68',red='#ff685b',violet='#e297ff',white='#fffbe4',ink='#09121e'
const {px,line,oval,arc,glow,box,text,heart,panel,circle}=window.createDrawing({g,u,white})
const keys=new Set(),pointers=new Map()
let pausedFrom,queued={},player,enemy,bullets,bits,echoes,numbers,t=0,anim=0,mode,freeze,shake,flash,mouse=null,last=0,touch=matchMedia('(pointer:coarse)').matches
const audio=window.createSound({read,save})
const {sound,unlock,setMute}=audio
function fighter(kind,x,y,hp){
 return {kind,x,y,hp,max:hp,angle:kind==='hero'?0:PI,hit:0,dash:0,walk:0,moving:false,swing:0,wind:0,cd:0,immune:0,vx:0,vy:0,stun:0}
}
let introTime=0,preferred=0
function equip(i){arm=arms[i];weaponIndex=i}
const journey=window.createJourney({g,u,forge:()=>forge,profile,persist,stages,arms,keys,panel,box,text,circle,sound,isTouch:()=>touch,onLoadout:openLoadout,buildInfo:()=>planner.info(),changeBuild:d=>planner.change(d),onDuel:id=>{practiceIndex=id;practiceFight(id,true)},
 onBattle(index,daily){
   const realm=window.realms[index-9]
   const chapterId=index
   index=themeFor(index)
   preferred=weaponIndex
   equip(0)
   reset(index,daily?.rule===0)
   run.lethal=!daily&&!profile.travel.standard
   run.practice=true;run.explore=!daily;run.daily=daily;run.realm=realm;run.chapterId=chapterId
   enter(index)
   const seen=profile.travel.readCases
   if(run.explore&&window.nightCases[chapterId]&&!journey.won(chapterId)&&!seen.includes(chapterId)){
     run.casePage=seen.length||journey.book.count()?chapterId:-1
     mode='casefile'
   }else start()
 },
 onExit(){reset(0,run.hard);navigate(returnPage)}
})
function travel(dest){
 returnPage=page
 if(dest==='world'){returnPage='home'}
 mode='journey';pointers.clear();keys.clear();journey.open(dest)
}
function leaveBattle(){
 if(run.tower){reset();navigate('tower');return}
 if(run.fromMap){reset();navigate('home');travel('world');return}
 if(run.explore||run.daily){
   const page=run.explore?'world':'daily'
   equip(preferred);reset();navigate(page==='daily'?'more':returnPage);travel(page)
 }else {const practice=run.practice;reset();navigate(practice?'practice':'home')}
}
function advanceCase(skip=false){
 if(run.casePage===window.nightCases.length&&journey.book.complete()){run.casePage++;return}
 if(run.casePage>=window.nightCases.length){leaveBattle();return}
 if(run.casePage===-1&&!skip){run.casePage=run.chapterId;return}
 profile.travel.readCases.push(run.chapterId)
 persist()
 mode='ready';start()
}
function caseFinale(){
 return mode==='won'&&run.trail?.rewards.first&&window.nightCases[run.chapterId]&&(journey.book.complete()||run.chapterId<20&&journey.book.mainComplete())
}
// A practice run must not consume a story encounter or its first clear.
const duelIntros=new Set(),shownEndings=new Set()
function beginIntro(){
 if(run.introduced||noIntro||run.training)return
 if(run.duel){
   if(duelIntros.has(run.chapterId))return
   duelIntros.add(run.chapterId)
 }
 run.introduced=true
 mode='intro';introTime=0
 window.introSound?.(stage,sound)
}
function introCase(){
 return run.explore||run.duel?window.nightCases[run.chapterId]:null
}
function finishIntro(){
 if(mode!=='intro')return
 mode='play'
}
// Combat always uses local arena coordinates. Only the camera lives on the grid.
const currentRoom=()=>run.trail.rooms[run.trail.room]
const inside=()=>run.trail&&currentRoom().kind!=='boss'
const camera=()=>run.trail?round(run.trail.camX)-currentRoom().x:0
const cameraY=()=>run.trail?round(run.trail.camY)-currentRoom().y:0
const freeRoom=()=>inside()&&!mobs.length
function openDoor(d){
 if(!inside())return false
 const a=run.trail,r=currentRoom()
 return a.allowed(r,d)&&(!mobs.length||r.kind==='armory'||r.kind==='elite'&&r.doors[d]===r.id+1)
}
function bossRisk(keys){
 const vitality=!(keys&1),pursuit=!(keys&2),reward=Number(vitality)+Number(pursuit)
 const label=[vitality&&'血量 +25%',pursuit&&'连招 +1'].filter(Boolean).join(' · ')
 return {vitality,pursuit,reward,hint:reward?label+'　胜得灯砂 +'+reward:'双印齐全 · 常规挑战'}
}
function followTrail(dt){
 const a=run.trail,r=currentRoom()
 const f=r.floor
 const dx=f?clamp(player.x-240,f.l-30,f.r-450):0
 const dy=f?clamp(player.y-151,f.t-54,f.b-243):0
 const path=a.crossing
 if(path){
   path.age+=dt
   const phase=min(1,path.age/path.duration)
   const blend=phase*phase*(3-2*phase)
   a.camX=r.x+path.cx+(dx-path.cx)*blend
   a.camY=r.y+path.cy+(dy-path.cy)*blend
   if(phase===1)a.crossing=null
   return
 }
 const k=1-Math.exp(-dt*12)
 a.camX+=(r.x+dx-a.camX)*k;a.camY+=(r.y+dy-a.camY)*k
}
// A retry changes the assault, but backtracking keeps the same wave script.
const assaults=new Map()
function expedition(drill){
 run.lesson=null
 const assault=run.explore&&!drill?(assaults.get(run.chapterId)||0):0
 const a=run.trail=window.createDungeon(stage,arenaLayout(),run.realm,assault)
 if(run.explore&&!drill)assaults.set(run.chapterId,(assault+1)%3)
 a.shrine=shrine
 a.loot=run.loot
 a.rewards={rooms:0,dust:0,gear:0,streak:false}
 a.stats=buffs.stats()
 a.spirits=buffs.route(shuffle,a.rule)
 a.levels=new Map()
 a.powers=new Set()
 for(const r of a.rooms)r.drops=[]
 player.x=240;player.y=151
 incident={kills:0,last:-10}
 if(drill){
   const r=a.rooms.find(room=>room.kind===drill.rule.room)
   r.cleared=r.used=r.tabooDone=true
   enterRoom(r.id)
   if(r.kind==='lamp')shrine.lit=true
   drill.name=r.name
 }else enterRoom(0)
}
function enterRoom(index,dir){
 // Shot counts travel with the wielder. Awakening belongs to the room.
 const {arrows,longHits}=kit
 resetKit()
 kit.arrows=arrows
 kit.longHits=longHits||0
 kit.armCount=run.trail.rooms[index].armCount||0
 if(run.explore)kit.spirits=window.createSpiritFX({
   progress:run.trail.spiritProgress??={},
   powers:run.trail.powers,levels:run.trail.levels,targets,wall,blocked,move,
   hit(b,n,h,name){damage(b===enemy?n*.55:n,h,'relic',b,0,name)}
 })
 shock=window.createShockwave()
 player.aftercut=null;player.tailwind=0;player.stride=0;player.lightning=null;player.great=false
 const a=run.trail
 a.room=index;a.discover()
 const r=currentRoom()
 // Retries and drill entry can inherit a position outside the new outline.
 // Door crossings already place the player at the matching landing.
 if(!dir&&r.floor&&(r.floor.outside(player.x,player.y,7)||
    r.layout.some(([x,y])=>abs(x-player.x)<19&&abs(y-player.y)<15))){
   player.x=240;player.y=151
 }
 r.steps=[]
 r.nextFoot=0
 a.camX=r.x;a.camY=r.y
 followTrail(dir?0:1)
 walls=r.layout;bullets=[];echoes=[];numbers=[];bits=[]
 player.swing=0;player.vx=player.vy=0
 incident.last=incident.lastSlay=-10;incident.streak=0;player.frenzy=0
 a.rings=[];a.chains=[];a.lastRoar=null;a.bestStreak??=0
 if(r.kind==='boss'){
   a.savedPeak=false
   mobs=[]
   expandArena()
   // End a doorway dash before its remaining momentum pushes into a pillar.
   player.stun=player.dash=player.dodgeUntil=0
   player.pierced=null
   if(!dir||wall(player.x,player.y,7)){
     const spot=arenaEntrance(a.dirs[dir||a.route[5]])
     if(a.crossing){
       const x=spot.x-player.x,y=spot.y-player.y
       a.crossing.sx+=x;a.crossing.cx+=x
       a.crossing.sy+=y;a.crossing.cy+=y
     }
     Object.assign(player,spot)
   }
   a.risk=bossRisk(a.keys)
   if(a.risk.vitality)enemy.hp=enemy.max=Math.round(enemy.max*1.25)
   shrine=a.shrine
   placeShrine()
   enemy.x=player.x>300?147:331
   enemy.angle=angle(enemy,player)
   nextHazard=t+1.65
   pop(enemy,chapter().boss,amber)
   sound(210,55,.48,.12,'triangle')
   return
 }
 if(r.kind==='lamp')shrine=r.shrine??={x:240,y:151,progress:0,lit:false}
 a.waves=r.cleared?[]:window.hordePlan(r.kind,stage,run.realm,run.lethal,a.rule)
 a.wave=0;mobs=[]
 if(r.suspended){
   mobs=r.suspended.mobs;a.wave=r.suspended.wave
   r.suspended=null
   player.immune=max(player.immune,.85)
 }else if(a.waves.length)reinforce()
 r.cleared=!mobs.length
 if(mobs.length){
   const {id,cache}=a.rule
   if(a.savedPeak)pop(player,'镇夜待发',amber)
   Object.assign(a,window.roomHazards(r,stage,cache))
   player.immune=max(player.immune,.48)
 }
 if(dir)sound(180,440,.16,.055,'triangle')
}
function reinforce(){
 const a=run.trail,team=a.waves[a.wave++]
 spawnPack(team,a.wave)
 if(a.wave>1)sound(95,230,.22,.06,'triangle')
}
// The atlas counts exactly the same slots the live wave will spawn.
function formationSlots(team,local){
 const index=local?window.caseFoes.slot(team):-1
 return Array.from(team,(kind,i)=>i===index?'case':kind)
}
function spawnPack(team,wave){
 const room=inside()?currentRoom():null
 const pattern=room?window.assaultPattern(room.kind,run.trail.rule,wave):0
 const spots=window.hordeSpots(player,wave,wall,mobs,room?.floor,pattern)
 // Give a local spirit one slot without increasing the size of the wave.
 const pack=formationSlots(team,inside()&&run.explore).map((kind,i)=>{
   const local=kind==='case'
   const {x,y}=spots[i],captain=kind==='C',elite=captain||kind==='c'
   const role=local||'ihbmws'.includes(kind)?kind:null
   const hp=local?42+stage*3:({w:31+stage*2,i:12+stage,h:23+stage*2,b:17+stage,m:39+stage*3})[kind]??
     (captain?156+stage*13:elite?48+stage*3:kind==='l'?39+stage*2:25+stage*2)
   const wait=.16+(i%4)*.07
   spark(x,y-6,kind==='b'?amber:violet,5,48)
   return {...fighter('minion',x,y,run.lethal&&elite?round(hp*1.2):hp),role,elite,captain,lancer:kind==='l'||kind==='h',guard:kind==='g'?3:0,
     caseId:run.chapterId,localFoe:local,stage,angle:angle({x,y},player),cd:wait+.18,stun:wait,side:i%2?1:-1}
 })
 mobs=mobs.concat(pack)
}
const crowd=()=>inside()?run.trail:incident?.rings?incident:null
function bankDust(n,label){
 const rewards=run.trail.rewards
 rewards.dust+=n;profile.dust+=n;persist()
 pop(player,label+' · 灯砂 +'+n,amber)
}
function bounty(event,n=1){
 if(!inside())return
 const q=run.trail.rule.bounty
 if(q.event!==event||q.count>=q.need)return
 q.count=min(q.need,event==='streak'?max(q.count,n):q.count+n)
 if(q.count===q.need)bankDust(q.dust,'悬赏达成')
}
// The fifth-kill refill is unchanged. Higher ranks require an unbroken chain.
function rushRank(){
 return player.frenzy>t&&crowd()&&t-incident.lastSlay<2.4?min(4,Math.floor(incident.streak/10)):0
}
// Stagger nearby light troops, but preserve elite casts and bomb timers.
function scatterPack(origin,radius,push){
 for(const m of mobs)if(m.hp&&!m.captain&&!m.elite&&m.role!=='b'&&dist(m,origin)<=radius&&!blocked(origin,m)){
   const d=angle(origin,m)
   m.vx=cos(d)*push;m.vy=sin(d)*push
   m.stun=max(m.stun,.21);m.wind=m.lunge=0
 }
}
function killStreak(b,type,source){
 const a=crowd()
 if(b.role==='b')a.chains.push({x:b.x,y:b.y,at:t+.09})
 if(inside()){
   if(b.role==='b')bounty('pot')
   if(b.localFoe&&a.rule.bounty.event==='hunt'){
     bounty('hunt')
     a.rings.push({x:b.x,y:b.y,at:t,r:108,c:cyan})
     scatterPack(b,108,150)
   }
   if(b.elite)bounty('elite')
   if(b.role==='m')bounty('mage')
   if(b.role==='w')bounty('shadow')
   if(type==='trap'&&source==='terrain')bounty('trap')
 }
 if(type==='trap')return
 incident.streak=t-incident.lastSlay<2.4?incident.streak+1:1
 incident.lastSlay=t
 if(inside()&&incident.streak===40)kit.earnedPeak=true
 a.bestStreak=max(a.bestStreak,incident.streak)
 bounty('streak',incident.streak)
 if(inside()&&incident.streak===10&&!a.rewards.streak){
   a.rewards.streak=true;bankDust(1,'十连斩')
 }
 if(incident.streak%5===0){
   const rank=min(4,Math.floor(incident.streak/10))
   if(rank&&incident.streak<=40&&incident.streak%10===0){
     resonance('rush',player,amber)
     sound(310+rank*110,690+rank*145,.18,.05,'triangle')
   }
   if(t!==a.lastRoar){
     a.lastRoar=t
     sound(135,38,.21,.09,'triangle')
     window.hitFX?.add(player.x,player.y-12,player.angle,'frenzy',amber)
   }
   player.frenzyDuration=3+Math.min(4,incident.streak/5-1)*.4
   player.frenzy=t+player.frenzyDuration
   player.energy=6;player.evade=0
   sound(510,1260,.23,.07,'triangle')
   shock.start(player.x,player.y,amber)
   scatterPack(player,rank>=3?108:72,rank>=3?200:118)
 }
}
function hordeEffects(){
 const a=crowd()
 a.rings=a.rings.filter(o=>t-o.at<.32)
 while(a.chains.length&&a.chains[0].at<=t){
   const o=a.chains.shift()
   const radius=inside()&&a.rule.bounty.event==='pot'?104:76
   a.rings.push({...o,r:radius,c:amber})
   spark(o.x,o.y-8,amber,28,135)
   impact(3,.04)
   for(const m of mobs)if(dist(o,m)<=radius)damage(38,angle(o,m),'blast',m)
 }
}
const tabooPlay=window.createTabooPlay({g,px,arc,oval,wall,walk,spark,pop,sound,cyan,amber,red,white})
function roomTaboo(event){
 if(run.explore&&inside()&&tabooPlay.trigger(run.chapterId,currentRoom(),event))invokeTaboo(true)
}
function invokeTaboo(room){
 tabooPlay.begin(run,player,enemy,room?currentRoom():null)
 queued={};bullets=[]
}
function tabooStep(dt){
 if(mode!=='play')return
 const outcome=tabooPlay.tick(dt,run,enemy,player,input(),inside())
 queued={}
 if(!outcome){
   if(!enemy.taboo&&(enemy.pendingShift||enemy.reprise))opening(enemy,enemy.pendingShift?1.25:.7)
   return
 }
 if(outcome==='lost'&&!run.training)incident.hurt=true
 mode=outcome;keys.clear();pointers.clear()
}
function clearRoom(){
 const a=run.trail,r=currentRoom()
 if(r.cleared)return
 if(kit.earnedPeak)a.savedPeak=true
 r.cleared=true
 roomTaboo('清场')
 if(r.kind==='start'||r.kind==='armory')r.clueUntil=t+3.6
 if(r.kind==='secret')bounty('vault')
 if([1,3,5,7,10].includes(++a.rewards.rooms))bankDust(1,'清场')
 player.evade=0;player.energy=6
 if(r.kind==='elite'){
   a.keys|=2;a.discover()
   player.hp=min(player.max,player.hp+2)
   pop(player,'将印 · 隐宝阁开启',amber)
 }
 sound(320,850,.28,.06,'triangle')
}
// The relic loadout lasts for the expedition. Projectile lists stay local to one room.
let kit
function resetKit(){
 kit={weaponTrace:null,pulses:[],bossArt:window.createBossArms(),guns:window.createRanged(),bossAt:0,casts:[],rush:window.createKillRush(),lastImpact:-1,strikes:[],saws:[],bolts:[],bursts:[],pending:[],bell:null,bellAt:0,arrows:0}
}
const {relics,relicData,recipes,regularIds,hauntPairs,lootSlot}=window.createGearCatalog(window.bossArms)
profile.collection=profile.collection.filter(id=>regularIds.includes(id))
function unlockedGear(){
 const ids=new Set(profile.collection.filter(id=>regularIds.includes(id)))
 profile.trophies.forEach((rank,i)=>{if(rank===3)ids.add('boss'+i)})
 return ids
}
function equipLoadout(){
 const owned=unlockedGear()
 for(const id of planner.current()){
   if(!owned.has(id))continue
   const item=makeDrop(id,0,0)
   if(regularIds.includes(item.kind))run.loot.seen.add(item.kind)
   if(item.slot==='主武器')run.loot.main=item
   run.loot.worn.push(item);Object.assign(run.mods,item.mods)
 }
}
const forge=window.createForge({profile,persist,regularIds,relicData,lootSlot,unlockedGear,recipes,chapters,journey,u,text,box,panel,sound,isTouch:()=>touch})
const planner=window.createLoadouts({profile,unlockedGear,recipes,lootSlot,relicData,persist,
 u,box,text,panel,sound,isTouch:()=>touch,fromBag:()=>journey.inBag,isSaved:()=>saved,close:closeBag,train:()=>trainingAction('setup')})
const training=window.createTraining({chapters,themeFor,planner,relicData,u,text,box,panel,action:trainingAction,touch:()=>touch})
function practiceDeath(){
 const replay={id:run.chapterId,room:!!inside(),origin:run.tabooStart,domain:run.tabooDeath.domain,attempt:run}
 trainingAction('start',replay)
}
function trainingAction(action,replay=run.training?.replay){
 if(replay&&action!=='resume'&&action!=='start'){
   run=replay.attempt
   if(action==='map')leaveBattle()
   else if(action==='retry'){mode='lost';primary()}
   return
 }
 if(action==='resume'){toggle();return}
 pointers.clear();keys.clear();mouse=null
 if(action==='setup'||action==='loadout'){
   if(run.training)reset()
   if(action==='setup')mode='training'
   else openLoadout()
   return
 }
 const s=training.begin(replay)
 // Reuse real enemy AI, hit boxes and gear. No expedition, campaign or duel rewards.
 run={practice:true,training:s,chapterId:s.id,realm:window.realms[s.id-9],hard:false}
 equip(0);enter(themeFor(s.id))
 if(s.room){
   enemy.arena=false;enemy.venue=null;enemy.court=null
   s.rule=window.caseTaboos[s.id].room
   expedition(s)
 }else if(!enemy.arena)expandArena()
 if(s.drill){
   if(!s.room){s.name=chapters[s.id].boss;s.rule=window.caseTaboos[s.id]}
   if(replay?.origin)Object.assign(player,replay.origin)
   if(s.room)followTrail(1)
   if(replay?.domain){
     Object.assign(player,replay.domain.player)
     Object.assign(enemy,replay.domain.boss,{rage:true,hp:Math.floor(enemy.max/2)})
     enemy.domain=window.createGhostDomain(enemy.formArt)
     enemy.fury=enemy.domain.unleash(enemy,player,beyondArena,wall,false,{practice:true})
     const q=enemy.fury.trial
     s.rule={name:q.law.name,tip:q.tip}
   }else invokeTaboo(s.room)
 }else if(!s.boss){
   incident={rings:[],chains:[],kills:0,last:-10,lastSlay:-10,streak:0,bestStreak:0}
   player.x=240;player.y=151
   spawnTrainingWave()
 }
 mode='play'
}
function spawnTrainingWave(){
 const s=run.training,n=min(12,s.remaining)
 const team=Array.from({length:n},(_,i)=>s.pattern[(s.count-s.remaining+i)%s.pattern.length])
 s.remaining-=n
 spawnPack(team,++s.wave)
}
function trainingCleared(){
 mode='won';keys.clear();pointers.clear();bullets=[]
 training.finish(run.training,t)
}
const chestRoom=r=>['stash','secret','armory'].includes(r.kind)
function newLoot(){
 return {deck:window.createLootDeck(),seen:new Set(),drops:[],worn:[],dry:0,opened:0,borrowQueue:[],drawnBorrow:[]}
}
const borrowArts=[
 {kind:'storm',name:'引魂雷',desc:'直线贯穿 · 共三发'},
 {kind:'nova',name:'坠星火',desc:'天火砸向敌群 · 共三发'},
 {kind:'frost',name:'阴霜阵',desc:'冰封周围小怪 · 共三发'},
 {kind:'tide',name:'沉江潮',desc:'吸拢小怪再引爆 · 共三发'},
 {kind:'lotus',name:'冥婚花',desc:'追身开花，毙敌扩爆 · 共三发'},
 {kind:'rune',name:'索命印',desc:'三印追击近敌 · 共三轮'}
]
function releaseBorrow(art){
 if(arrival||enemy.fury?.trial)return false
 const group=targets().filter(m=>canStrike(m)&&dist(player,m)<=220&&!blocked(player,m))
   .sort((a,b)=>dist(player,a)-dist(player,b))
 const q=group[0]
 if(!q)return false
 function add(shape,o,c,r,n,delay,extra){
   kit.casts.push({borrow:true,source:art.name,shape,x:o.x,y:o.y,c,r,n,at:t+delay,a:0,...extra})
 }
 switch(art.kind){
   case 'storm':{
     const a=angle(player,q)
     add('beam',player,'#68baff',clearRay(player,a,280),32,0,{a,lightning:true})
     break
   }
   case 'nova':add('star',q,'#ff5930',58,35,.17);break
   case 'frost':add('ice',q,'#68deff',72,22,.06);break
   case 'tide':add('undertow',q,'#38f6df',93,24,.36);break
   case 'lotus':add('wedding',q,'#ff78b6',61,29,.35,{host:q});break
   case 'rune':
     for(let i=0;i<3;i++){
       const host=group[i%group.length]
       add('seal',host,'#ffbc38',24,14,.06+i*.11,{host})
     }
 }
 flashGear(art.kind)
 kit.borrowAt=t+.3
 return true
}
function claimBorrow({kind}){
 const art=borrowArts.find(o=>o.kind===kind),queue=run.loot.borrowQueue
 // Keep charges on the expedition, never spend them on an empty room.
 if(!releaseBorrow(art))queue.push(art)
 queue.push(art,art)
 resonance('loot',player,violet)
 sound(660,1320,.19,.045,'triangle')
 run.receipt={label:art.name+' · 末击/闪避/弹反续放',color:violet,until:t+2,room:run.trail?.room}
}
function quality(id){
 return id.startsWith('boss')||['great','spear','fan'].includes(id)?'传说':id.startsWith('seal')||relicData[id][2]||['mirror','echo','blood'].includes(id)?'稀有':'精良'
}
function makeDrop(id,x,y,rare){
 const [name,desc,mods]=relicData[id]
 return {x,y,kind:id,name,desc,mods:mods||{[id]:1},slot:lootSlot(id),rare:quality(id)==='传说',at:t}
}
function drawGear(l,source,slot){
 // A weapon left on the floor can still guide the next draw.
 const bases=l.drops.length<2?[...l.worn.map(o=>o.kind),...l.drops]:[]
 const choices=recipes.filter(([a,b])=>bases.includes(a)&&!l.seen.has(b)).map(([,b])=>b)
 return l.deck.roll(source,new Set([...profile.collection,...l.seen]),slot,choices)
}
function nextDropSlot(l){
 const items=new Set([...l.worn.map(o=>o.kind),...l.drops])
 const slots=[...items].map(lootSlot)
 const main=slots.includes('主武器'),sub=slots.includes('副武器')
 const accessories=slots.filter(s=>s==='配件').length
 if(!main&&!sub)return Math.random()<.5?0:2
 if(!l.drops.length&&main!==sub)return main?0:2
 if(l.drops.length===1&&accessories<2){
   return items.has('star')&&!sub?0:1
 }
 if(!main||!sub)return main?0:2
 if(accessories<2)return 1
}
// Leave the central rewards and doorways clear, even for kills against a wall.
function spawnLoot(source,origin){
 const r=currentRoom(),l=run.trail.loot
 const slot=nextDropSlot(l)
 const id=drawGear(l,source,slot)
 if(!id){
   if(!run.explore||!regularIds.every(k=>profile.collection.includes(k)))return
   const pool=borrowArts.filter(o=>!l.drawnBorrow.includes(o.kind))
   if(!pool.length)return
   const art=pool[Math.floor(Math.random()*pool.length)]
   l.drawnBorrow.push(art.kind)
   sound(660,990,.19,.045,'triangle')
   return placeDrop(r,{...art,borrow:true},origin)
 }
 const o=makeDrop(id,0,0,source!=='mob')
 const drop=placeDrop(r,o,origin)
 l.seen.add(id);l.drops.push(id)
 sound(o.rare?830:660,o.rare?1660:990,.19,.045,'triangle')
 return drop
}
function placeDrop(r,o,origin){
 const fixed=r.kind==='elite'||run.trail.altars[r.kind]?[157,323]:chestRoom(r)||r.kind==='lamp'?[240]:[]
 const f=r.floor
 let spot
 for(let radius=0;radius<=480&&!spot;radius+=22){
   for(let i=0;i<16;i++){
     const h=i*TAU/16,x=clamp(origin.x+radius*cos(h),f.l+26,f.r-26),y=clamp(origin.y+radius*sin(h),f.t+40,f.b-22)
     if(wall(x,y,12)||f.outside(x,y,16)||r.drops.some(o=>hypot(x-o.x,y-o.y)<58))continue
     if(fixed.some(X=>hypot(X-x,151-y)<61))continue
     spot={x,y};break
   }
 }
 const {x,y}=spot||{x:240,y:151}
 r.drops.push({...o,x,y,at:t})
 return r.drops.at(-1)
}
function rollKillLoot(b){
 if(!run.explore)return
 const a=run.trail,r=currentRoom(),l=a.loot
 r.slain=(r.slain||0)+1
 if(!r.spiritDropped&&(r.slain>=3||b.elite||mobs.length===1)&&a.spirits.length){
   r.spiritDropped=true
   placeDrop(r,a.spirits.pop(),b)
 }
 // Two finds along the route, plus a separate drop from the captain.
 if(b.captain){spawnLoot('elite',b);return}
 const alongRoute=l.routeDrops||0
 if(r.mobDrop||alongRoute>=2||alongRoute&&a.rewards.rooms<2)return
 if(++l.dry>=5||b.elite||Math.random()<.25){
   r.mobDrop=true;l.dry=0
   if(spawnLoot(b.elite?'elite':'mob',b))l.routeDrops=alongRoute+1
 }
}
function storeGear(o){
 if(!run.explore||!regularIds.includes(o.kind)||profile.collection.includes(o.kind))return
 profile.collection.push(o.kind)
 run.trail.rewards.gear++
 persist()
 if(teaching()&&saved)run.lesson={until:t+5,room:currentRoom().id,text:o.name+'已入藏 · 回山河图配卡'}
 pop(player,saved?'永久入藏 · '+o.name:saveWarning(),saved?amber:red)
 if(saved)resonance('loot',player,o.rare?amber:cyan)
 spark(player.x,player.y-10,amber,18,80)
 sound(440,1120,.18,.05,'triangle')
}
// One short echo per slot, even when a chain strikes a crowd.
function flashGear(id,main=false){
 const key=main?'mainFlash':'subFlash'
 if(kit[key]?.until>t+.09)return
 kit[key]={id,until:t+.21,side:cos(player.angle)<0?1:-1}
}
function drawGearFlash(o,height){
 if(!o||o.until<=t||enemy.taboo||enemy.fury?.trial)return
 const f=(o.until-t)/.21
 g.save()
 g.translate(round(player.x+o.side*(24-6*f)),round(player.y-height-10*(1-f)))
 g.globalAlpha*=min(1,f*2)
 g.rotate(o.side*(1-f)*.45)
 window.gearGlyph(g,o.id,anim,.46+.23*f)
 g.restore()
}
function castSaw(p){
 if(bonus('wheel'))flashGear('wheel')
 const twin=bonus('wheel')&&bonus('moon')
 for(const offset of twin?[-.24,.24]:[0])
   kit.saws.push({x:p.x,y:p.y,a:p.angle+offset,twin,secondary:!!bonus('wheel'),age:0,hit:new Set(),back:false})
 sound(960,180,.26,.045,'triangle')
}
function queueBolt(b,type){
 if(type==='shot'&&bonus('split')){
   const next=targets().filter(m=>m!==b&&m.hp>0&&dist(m,b)<=130).sort((a,c)=>dist(a,b)-dist(c,b))[0]
   if(next)kit.pending.push({origin:{x:b.x,y:b.y},group:[next],split:true})
 }
 if(!bonus('bow')||!(type==='reflect'||type==='shot'&&++kit.arrows%3===0))return
 const group=[b],pool=targets().filter(m=>m!==b&&m.hp>0)
 while(group.length<(bonus('split')?7:4)&&pool.length){
   const o=group.at(-1)
   pool.sort((a,b)=>dist(o,a)-dist(o,b))
   if(dist(o,pool[0])>145)break
   group.push(pool.shift())
 }
 flashGear('bow')
 kit.pending.push({origin:{x:player.x,y:player.y},group})
}
function canStrike(m){
 return m.hp>0&&!m.shift&&!(m.lift>12)&&!enemy.taboo&&mode==='play'
}
function relicHit(m,power,heading,repeat=false,source){
 if(!canStrike(m))return
 if(m.hp>0&&!repeat&&bonus('echo'))
   kit.strikes.push({kind:'echo',x:m.x,y:m.y,r:44,at:t+.32,power:10,target:m})
 if(m.hp>0&&bonus('blood')&&(player.souls=(player.souls||0)+1)%9===0&&(run.lethal||player.hp<player.max)){
   if(run.lethal){player.evade=0;pop(player,'噬魂 · 闪避就绪',cyan)}
   else{player.hp++;pop(player,'噬魂 +1','#ff8899')}
   sound(550,1320,.18,.04,'triangle')
 }
 const icy=bonus('frost')&&m.frostUntil>t
 if(bonus('frost')){
   m.frostUntil=icy?0:t+2.2
   if(icy){power+=26;spark(m.x,m.y-9,cyan,16,120)}
   else if(m.hp>0&&m!==enemy&&!m.captain){m.stun=max(m.stun,.32);m.wind=m.lunge=0}
 }
 if(bonus('magnet')&&t>=kit.bellAt){
   kit.bellAt=t+2
   kit.bell={x:m.x,y:m.y,end:t+.68}
   sound(1350,820,.38,.045)
 }
 if(bonus('ember')&&(!(m.igniteUntil>t)||icy)){
   m.igniteUntil=t+.22
   kit.bursts.push({source:icy?'冰火裂变':'鬼火珠',x:m.x,y:m.y,at:t+.15,r:icy?76:54,n:icy?24:12})
 }
 damage(power,heading,'relic',m,0,source)
}
// Only direct player actions trigger casts. Delayed hits never cast another pattern.
function castGear(event){
 const p=player,q=aimTarget()
 if(arrival||!q?.hp||!targets().length)return
 const queue=run.loot?.borrowQueue
 if(queue?.length&&!(kit.borrowAt>t)&&['cut','volley','parry','dash'].includes(event)&&releaseBorrow(queue[0]))queue.shift()
 const h=event==='dash'?p.heading:p.angle
 const gold='#ffbc38',mint='#38f6df',fire='#ff5930',pink='#ff78b6',blue='#68baff'
 const offset=(o,n,a=h)=>({x:o.x+n*cos(a),y:o.y+n*sin(a)})
 let source
 function add(shape,o,c,r,n,delay,a=0,secondary=false){
   kit.casts.push({source,shape,x:o.x,y:o.y,c,r,n,at:t+delay,a,secondary})
 }
 const beam=(o,a,c,n,d=0,l=240,sub=false)=>add('beam',o,c,l,n,d,a,sub)
 const ring=(o,r,c,n,d=0,sub=false)=>add('ring',o,c,r,n,d,0,sub)
 const star=(o,c,n,d)=>add('star',o,c,52,n,d)
 const bloom=(o,n,d,sub=false)=>add('flower',o,pink,61,n,d,0,sub)
 const rays=(o,n,c,w,d)=>{for(let i=0;i<n;i++)beam(o,h+i*TAU/n,c,w,d,133)}
 if(event==='cut'){
   // Converging paper blades give the fan a deliberate attack between counters.
   if(bonus('fan')&&!blocked(p,q)){
     source=relicData.fan[0]
     const paperHits=new Set()
     for(const side of [-1,1]){
       const origin=offset(p,19,h+side*PI/2)
       if(wall(origin.x,origin.y,3)||blocked(p,origin))continue
       const dir=angle(origin,q)
       beam(origin,dir,pink,21,side<0?.12:.21,clearRay(origin,dir,148))
       kit.casts.at(-1).paperHits=paperHits
     }
   }
   source=relicData.sunblade[0]
   if(bonus('sunblade')){beam(p,h,gold,38,.11);kit.casts.at(-1).blade=.11}
   source=relicData.drum[0]
   if(bonus('drum')){flashGear('drum');add('drum',p,gold,90,21,.13,0,true)}
   source=relicData.tide[0]
   if(bonus('tide'))add('undertow',p,mint,93,16,.32)
 }
 if(event==='volley'){
   source=relicData.storm[0]
   if(bonus('storm')){
     beam(p,h,blue,41,.04,clearRay(p,h,410))
     kit.casts.at(-1).storm=true
   }
   source=relicData.lotus[0]
   if(bonus('lotus')){flashGear('lotus');add('wedding',q,pink,61,26,.35,0,true);kit.casts.at(-1).host=q}
   source=relicData.nova[0]
   if(bonus('nova')){
     const strongest=targets().filter(m=>canStrike(m)&&!blocked(p,m)).sort((a,b)=>b.hp-a.hp)[0]
     if(strongest){
       star(strongest,fire,20,.28)
       add('ash',strongest,fire,39,11,.51)
     }
   }
 }
 if(event==='dash'){
   source=relicData.wisp[0]
   if(bonus('wisp'))for(const s of [-1,1]){
     if(s<0)flashGear('wisp')
     const a=h+s*.76
     beam(offset(q,-76,a),a,pink,22,s<0?.06:.16,152,true)
     if(s>0)kit.casts.at(-1).shadow=q
   }
   source=relicData.thorn[0]
   if(bonus('thorn'))add('nail',kit.takeoff||p,'#de92ff',54,25,.48)
 }
 source=relicData.rune[0]
 if(event==='parry'&&bonus('rune')){
   const marked=targets().filter(m=>canStrike(m)&&dist(p,m)<=205&&!blocked(p,m)).sort((a,b)=>dist(p,a)-dist(p,b))
   for(let i=0;i<3&&marked.length;i++){
     const m=marked[i%marked.length]
     add('seal',m,gold,24,17,.12+i*.1)
     kit.casts.at(-1).host=m
   }
 }
 // A banked charge cannot stack. Avoid spending it on a dash into empty space.
 const saved=inside()&&run.trail.savedPeak
 if((saved||rushRank()===4)&&!(kit.peakAt>t)){
   const main=run.loot.worn.find(o=>o.slot==='主武器')
   const id=main?.kind
   const trigger=bonus('bossArt')?'haunt':id==='fan'?'parry':id==='spear'?'dash':
     ['rifle','storm','star','crossbow'].includes(id)?'volley':'cut'
   const close=id==='spear'?98:id==='great'?145:0
   if((event===trigger||id==='fan'&&event==='cut')&&(!saved||!close||targets().some(m=>dist(m,p)<=close&&!blocked(p,m)))){
     if(saved){
       run.trail.savedPeak=false
       resonance('rush',p,amber)
       sound(750,1270,.18,.05,'triangle')
     }
     kit.earnedPeak=false
     kit.peakAt=t+1
     source='镇夜'
     if(id==='fan')rays(p,12,pink,14,.09)
     else if(id==='spear')ring(p,98,mint,27,.09)
     else if(id==='great')ring(p,145,gold,23,.13)
     else if(id==='flame'||id==='sunblade'&&bonus('nova'))bloom(q,31,.12)
     else if(trigger==='volley'||trigger==='haunt'){
       for(const m of targets().slice(0,3))star(m,blue,23,.16)
     }else for(const side of [-1,0,1]){beam(p,h+side*.33,gold,25,.12);kit.casts.at(-1).blade=.12}
   }
 }
 const equipped=id=>run.loot.worn.some(o=>o.kind===id)
 for(const [a,b,name,,trigger,pattern] of recipes){
   if(event!==trigger||!equipped(a)||!equipped(b))continue
   source=name
   if(event==='haunt'){
     const dash=window.bossArms[bonus('bossArt')-1]?.trigger==='dash'&&kit.takeoff
     const trail=i=>({x:dash.x+(p.x-dash.x)*i/2,y:dash.y+(p.y-dash.y)*i/2})
     switch(pattern){
       case 'ash':for(let i=0;i<3;i++)ring(q,38+i*12,fire,12,.2+i*.15);break
       case 'frost':add('ice',q,mint,75,28,.18);break
       case 'wake':for(let i=0;i<3;i++)ring(dash?trail(i):offset(p,-55+i*55),70,mint,13,.1+i*.13);break
       case 'cut':for(const side of [-1,1]){
         const a=h+side*.78
         beam(offset(dash?trail(side+1):q,-90,a),a,pink,17,dash ? .16+side*.08 : .18,180)
       }break
       case 'bell':ring(dash||p,83,gold,16,.25);ring(p,128,gold,18,.48);break
       case 'grave':for(let i=0;i<5;i++)ring(offset(q,32,TAU*i/5),38,violet,8,.1+i*.07);break
       case 'pull':kit.bell={x:q.x,y:q.y,end:t+.46,speed:245};bloom(q,30,.48);break
       case 'mirror':for(const side of [-1,1])beam(offset(q,95,h+side*PI/2),h-side*PI/2,cyan,17,side<0?.12:.32,150);break
       case 'shade':for(let i=0;i<3;i++)ring(dash?trail(i):p,128-i*40,violet,12,.12+i*.15);break
       case 'star':{
         const group=targets().filter(m=>m.hp>0).sort((a,b)=>dist(p,a)-dist(p,b))
         for(let i=0;i<3;i++)star(group[i%group.length]||q,fire,13,.17+i*.14)
         break
       }
     }
     continue
   }
   switch(pattern){
     case 'kindle':
       star(q,fire,8,.18)
       kit.kindleUntil=t+1.4
       break
     case 'rain':for(const s of [-1,1])star(offset(q,31,h+s*PI/2),fire,21,s<0?.26:.43);break
     case 'garden':kit.bell={x:q.x,y:q.y,end:t+.43,speed:240};bloom(q,29,.45);break
     case 'blossom':for(let i=1;i<=3;i++)bloom(offset(p,i*56),17,.08*i);break
     case 'trail':{
       const start=kit.takeoff||p
       for(const side of [-1,1]){
         const point=offset(p,68,h+side*1.06)
         ring(point,76,pink,23,.16)
       }
       ring({x:(start.x+p.x)/2,y:(start.y+p.y)/2},88,pink,21,.26)
       break
     }
     case 'cross':rays(p,4,pink,20,.07);break
     case 'ice':add('ice',q,mint,69,24,.17);break
     case 'surf':for(let i=1;i<=3;i++)ring(offset(p,i*52),58,mint,16,.12*i);break
     case 'swords':rays(p,8,gold,21,.14);break
     case 'quake':ring(p,137,gold,28,.42);break
     case 'fork':for(const s of [-1,1])beam(p,h+s*.38,mint,24,.1);break
     case 'hunt':case 'flowers':{
       const near=targets().filter(m=>m.hp>0).sort((u,v)=>dist(p,u)-dist(p,v)).slice(0,3)
       near.forEach((m,i)=>pattern==='hunt'?star(m,blue,26,.17+i*.09):bloom(m,18,.21+i*.08))
       break
     }
     case 'rose':rays(q,6,pink,9,.2);break
     case 'crack':for(let i=1;i<=3;i++)ring(offset(p,i*47),48,fire,18,.1*i);break
     case 'sun':
       for(const s of [-1,1]){
         beam(p,h+s*.5,gold,29,.15)
         kit.casts.at(-1).blade=.15
       }
       break
     case 'thunder':rays(q,4,blue,13,.12);break
     case 'spear':{
       const claimed=new Set()
       const origin=kit.takeoff||p
       beam(origin,h,blue,32,.04,clearRay(origin,h,240))
       kit.casts.at(-1).lightning=true
       for(let i=0;i<3;i++){
         beam(p,h,blue,24,.14+i*.065,192)
         kit.casts.at(-1).fork=claimed
       }
       break
     }
     case 'eclipse':ring(p,120,'#da98ff',15,.26);break
   }
 }
}
function clearRay(o,h,length){
 const dx=cos(h),dy=sin(h)
 for(let i=4;i<=length;i+=4)if(wall(o.x+dx*i,o.y+dy*i,3))return i-4
 return length
}
// A seal follows a living target. A shroud opens at the last position on death.
function prepareRelic(o,dt){
 if(o.host){
   if(o.host.hp>0){o.x=o.host.x;o.y=o.host.y}
   else if(o.shape==='wedding'){o.at=t;o.r=79;o.n=37}
 }
 if(o.shape==='nail'&&o.at-t<=.4){
   if(targets().some(m=>canStrike(m)&&dist(o,m)<=38&&!blocked(o,m)))o.at=t
 }
 if(o.shape==='undertow'){
   for(const m of mobs){
     if(m.elite||m.captain||!canStrike(m)||dist(m,o)>o.r||blocked(m,o))continue
     const h=angle(m,o),d=min(116*dt,max(0,dist(m,o)-26))
     move(m,d*cos(h),d*sin(h))
   }
 }
}
function updateCasts(dt){
 let loud=false
 for(const o of kit.casts){
   if(o.spent)continue
   if(o.host||o.shape==='nail'||o.shape==='undertow')prepareRelic(o,dt)
   if(t<o.at)continue
   o.spent=true
   if(o.fork){
     // Resolve after the takeoff spikes, so forks can reach surviving enemies.
     const target=targets().filter(m=>canStrike(m)&&!o.fork.has(m)&&dist(o,m)<=o.r&&!blocked(o,m))
       .sort((a,b)=>dist(o,a)-dist(o,b))[0]
     if(!target)continue
     o.fork.add(target)
     o.resolved=true
     o.a=angle(o,target)
     o.r=clearRay(o,o.a,o.r)
   }
   const beam=o.shape==='beam',u=cos(o.a),v=sin(o.a)
   if(o.shadow&&o.shadow.hp<=0&&mobs.length){
     const next=nearest(o.shadow)
     if(dist(next,o.shadow)<=108){
       o.x=next.x-u*o.r/2
       o.y=next.y-v*o.r/2
     }
   }
   if(!loud){
     loud=true
     sound(beam?1260:315,beam?180:44,.16,.05,'triangle')
     if(o.shape==='star')shake=max(shake,2)
   }
   spark(o.x,o.y-8,o.c,beam?5:12,120,beam?o.a:undefined)
   for(const m of targets()){
     const x=m.x-o.x,y=m.y-o.y,d=x*u+y*v
     if(beam?d<0||d>o.r||abs(x*v-y*u)>16:dist(o,m)>o.r)continue
     if((o.borrow||o.storm||o.fork||o.paperHits||o.lightning)&&(!canStrike(m)||blocked(o,m)))continue
     if(o.paperHits){
       const crossing=o.paperHits.has(m)
       o.paperHits.add(m)
       if(crossing)spark(m.x,m.y-10,o.c,9,95)
       damage(o.n+(crossing?24:0),o.a,'relic',m,0,o.source)
       continue
     }
     if(o.storm&&d>=70){
       if(!o.refunded){
         o.refunded=true
         player.energy=min(6,player.energy+2)
         spark(player.x,player.y-10,cyan,6,65)
       }
       damage(o.n+25,o.a,'relic',m,0,o.source)
       continue
     }
     if(o.shape==='seal'&&m!==o.host)continue
     if(['drum','wedding','undertow','nail','ash','seal'].includes(o.shape)){
       if(!canStrike(m)||blocked(o,m))continue
       if(m!==enemy&&!m.elite&&!m.captain){
         if(o.shape==='nail'||(o.shape==='drum'&&(m.wind||m.lunge))){
           m.stun=max(m.stun||0,o.shape==='nail'?.64:.4)
           m.wind=m.lunge=0
         }
       }
     }
     if(o.shape==='ice'&&m!==enemy&&!m.captain){m.stun=max(m.stun,.55);m.wind=m.lunge=0}
     if(o.secondary)relicHit(m,o.n,beam?o.a:angle(o,m),false,o.source)
     else damage(o.n,beam?o.a:angle(o,m),'relic',m,0,o.source)
   }
 }
 if(kit.casts.length)kit.casts=kit.casts.filter(o=>t-o.at<.29)
}
function updateKit(dt){
 const k=kit
 updateCasts(dt)
 const combat={targets,spark,sound,wall,hit:(m,n,h,id)=>damage(n,h,'shot',m,0,relicData[id][0])}
 k.guns.update(dt,{...combat,release:(angle,wave)=>{
   k.release={at:t,angle,wave}
 }})
 if(k.awaken&&t>=k.awaken.at){
   const {index,origin}=k.awaken
   k.awaken=null
   const target=aimTarget()
   if(target&&canStrike(target)&&targets().includes(target)){
     k.bossArt.cast(index,{x:player.x,y:player.y,angle:angle(player,target)},target,origin)
     if(run.training)run.training.casts++
   }
 }
 k.bossArt.update(dt,{...combat,hit:(m,n,h,source)=>damage(n,h,'relic',m,0,source)})
 for(const {origin,group,split} of k.pending.splice(0)){
   const path=[origin,...group].map(o=>[o.x,o.y-10])
   k.bolts.push({path,at:t})
   if(split)damage(12,angle(origin,group[0]),'relic',group[0],0,'照骨镜')
   else group.forEach((m,j)=>relicHit(m,20,angle(j?group[j-1]:origin,m),false,bonus('split')?'雷网':'锁魂雷弩'))
   sound(1480,180,.16,.05,'triangle')
 }
 k.bolts=k.bolts.filter(b=>t-b.at<.19)
 for(const s of k.saws){
   s.age+=dt
   if(!s.back&&(s.age>.52||beyondArena(s.x,s.y,12))){
     s.back=true;s.hit.clear()
   }
   if(s.back)s.a=angle(s,player)
   const d=dt*(s.back?505:390)
   s.x+=cos(s.a)*d;s.y+=sin(s.a)*d
   for(const m of targets()){
     if(!canStrike(m)||s.hit.has(m)||dist(m,s)>26+(m===enemy?10:0))continue
     s.hit.add(m)
     const power=s.back?(s.twin?34:24):18
     if(s.secondary)relicHit(m,power,s.a,false,s.twin?'双月回旋':'索命飞锯')
     else damage(power,s.a,'relic',m,0,'缺月骨坠')
   }
   if(s.back&&dist(s,player)<12)s.caught=true
 }
 k.saws=k.saws.filter(s=>!s.caught&&s.age<1.8)
 if(k.bell&&t>=k.bell.end)k.bell=null
 if(k.bell)for(const m of mobs){
   const d=dist(k.bell,m)
   if(m.captain||d>137||d<12)continue
   const h=angle(m,k.bell)
   const step=dt*(k.bell.speed||178)
   move(m,cos(h)*step,sin(h)*step)
 }
 for(const o of k.bursts)if(t>=o.at&&!o.spent){
   o.spent=true
   spark(o.x,o.y-7,'#ff8036',14,105,undefined,o.source==='焚尸刀'?2:14)
   for(const m of targets())if(dist(o,m)<=o.r&&(o.source!=='焚尸刀'&&o.source!=='借火还阳'||!blocked(o,m)))damage(o.n,angle(o,m),'relic',m,o.depth,o.source)
 }
 for(const s of k.strikes){
   if(s.spent||t<s.at)continue
   s.spent=true
   const echo=s.kind==='echo',hammer=s.kind==='comet'
   if(!echo){
     spark(s.x,s.y-7,hammer?amber:violet,18,134)
     sound(hammer?170:940,hammer?36:128,.21,.075,'triangle')
     if(hammer)shake=max(shake,2)
   }
   for(const m of targets()){
     if((!echo||s.target===m)&&dist(s,m)<=s.r&&(s.kind!=='mirror'||!blocked(s,m)))
       relicHit(m,s.power+(hammer&&dist(s,m)<=38?16:0),angle(s,m),echo,s.source||relicData[s.kind]?.[0])
   }
 }
 k.strikes=k.strikes.filter(s=>t-s.at<.2)
 k.bursts=k.bursts.filter(o=>t-o.at<(o.source==='焚尸刀'?.30:.23))
}
function drawCasts(){
 for(const cast of kit.casts){
   if(cast.fork&&!cast.resolved)continue
   const {x,y,a,shape,r,c,at}=cast
   const age=t-at
   if(age<-.2&&!['nail','undertow','wedding'].includes(shape))continue
   const k=clamp(age/.29,0,1),fade=1-k
   g.save();g.translate(round(x),round(y)-9)
   g.globalAlpha=age<0?.34:fade*.85
   const fx=window.combatInk
   if(window.attackArt.relic(g,cast,age)){g.restore();continue}
   if(shape==='beam'){
     g.rotate(a)
     if(cast.source==='万剑归宗')window.attackArt.blade(g,r,age,c,.14)
     else if(cast.blade)window.attackArt.blade(g,r,age,c,cast.blade)
     else if(cast.storm||cast.fork||cast.lightning||cast.source==='雷霆十字')window.attackArt.thunder(g,r,age,c)
     else fx.lance(g,r,k,c,false,age<0)
   }else if(shape==='star'&&c==='#ff5930'){
     window.attackArt.meteor(g,age)
   }else if(shape==='star'){
     if(age<.08){
       const z=min(0,age*640)
       g.save();g.translate(25,z-96);g.rotate(atan2(96,-25))
       fx.lance(g,99,k,c,false,false);g.restore()
     }
     fx.blast(g,r,k,c,age<0)
   }else{
     const radius=r*(age<0?.4:.35+.65*(1-fade**4))
     g.rotate(k*.75)
     if(shape==='flower'||shape==='ice')fx.bloom(g,radius,k,c,shape==='ice')
     else fx.ripple(g,radius,k,c)
   }
   g.restore()
 }
}
function drawKit(){
 drawCasts()
 kit.guns.draw(g);kit.bossArt.draw(g)
 for(const s of kit.strikes){
   const {x,y,r,kind}=s,d=t-s.at,f=clamp(d/.2,0,1)
   g.save()
   g.globalAlpha=(1-f)*(d<0?.55:1)
   if(kind==='mirror'){
     for(const side of [-1,1]){
       const l=r*(d<0?.35:1),v=side*l*.65
       line(x-l*.75,y-v-9,x+l*.75,y+v-9,violet,d<0?2:7)
       line(x-l*.75,y-v-9,x+l*.75,y+v-9,white,d<0?1:2)
     }
   }else if(kind==='comet'){
     g.save();g.translate(x,y);window.combatInk.ripple(g,r*(.46+.54*f),f,amber);g.restore()
     const h=y-16+min(0,d*680)
     line(x-16,h-19,x+12,h+10,amber,4)
     for(const off of [-8,8]){
       px(x+off-7,h-7,14,15,ink);px(x+off-6,h-6,12,13,amber)
       px(x+off-4,h-3,8,9,'#ad4828');px(x+off-4,h-5,9,2,white)
     }
   }else{
     const radius=d<0?6-d*42:r*(.15+.85*f)
     arc(x,y-9,radius,0,TAU,cyan,d<0?1:3)
   }
   g.restore()
 }
 const b=kit.bell
 if(b){
   for(let j=0;j<3;j++){
     const a=t*6+j*TAU/3
     for(let n=0;n<25;n++){
       const h=a+n*.065,r=100-n*3
       px(b.x+r*cos(h),b.y+r*sin(h)*.7,2,2,n>18?white:violet)
     }
   }
   glow(b.x,b.y,30,'#b645ff86')
 }
 for(const o of kit.bursts){
   if(o.source==='焚尸刀'){
     window.attackArt.fire(g,o,t-o.at)
     continue
   }
   const f=clamp((t-o.at)/.23,0,1)
   arc(o.x,o.y,max(1,o.r*(.15+.85*f)),0,TAU,f<.5?amber:'#ff774b99',2)
   if(o.spent)glow(o.x,o.y,max(1,o.r*(1-f)),'#ff773269')
 }
 for(const m of targets())if(m.frostUntil>t){
   for(let j=0;j<3;j++){
     const h=anim*3+TAU*j/3,x=m.x+16*cos(h),y=m.y-10+6*sin(h)
     px(x-1,y-3,3,7,cyan);px(x,y-2,1,4,white)
   }
 }
 for(const bolt of kit.bolts)drawLightning(bolt)
 for(const s of kit.saws)window.drawSaw(g,s.x,s.y-10,anim,s.back)
}
function treasures(){
 if(!inside())return []
 return currentRoom().drops.concat(roomRewards())
}
// Percentages are additive within one expedition. Only equipment writes run.mods.
const roomStat=key=>((run.trail?.stats??run.stats)?.[key]||0)/100
function fixedRewards(kind,cache,lethal){
 return kind==='armory'?[arsenal[cache]]:offerings[lethal&&kind==='stash'?'resolve':kind]||[]
}
function roomRewards(){
 if(!freeRoom()||currentRoom().used)return []
 const kind=currentRoom().kind
 return fixedRewards(kind,run.trail.rule.cache,run.lethal).map(([name,desc,stats],i,list)=>{
   const chest=list.length===1
   return {x:chest?240:i?323:157,y:chest?151:154,kind,chest,name,desc,stats}
 })
}
function nearbyTreasure(){
 // After combat, let the same pickup key reach loose loot on the way out.
 // Chests and mutually exclusive offerings still require walking up to them.
 let nearest,range=100
 for(const o of treasures()){
   const d=dist(player,o)
   if(d>=range)continue
   // A double tap on the chest shouldn't grab a second, distant reward.
   if(d>=42&&(!freeRoom()||t-(currentRoom().openedAt??-1)<.22||!(o.slot||o.spirit||o.borrow)||blocked(player,o)))continue
   nearest=o;range=d
 }
 return nearest
}
// Derived player values must change with the stat sheet, also in the gallery.
function applyRoomBonus(o){
 const trail=run.trail
 const previous=1-roomStat('dodge')
 buffs.add(trail.stats,o.stats)
 if(o.effect)trail.powers.add(o.effect)
 if(o.stats.health){player.max+=o.stats.health;player.hp+=o.stats.health}
 if(o.stats.dodge){
   const factor=(1-roomStat('dodge'))/previous
   player.cooldown*=factor;player.evade*=factor
 }
}
function claimTreasure(){
 if(enemy.taboo)return
 let o=nearbyTreasure()
 if(!o)return
 const a=run.trail,r=currentRoom()
 if(o.slot||o.spirit||o.borrow)r.drops.splice(r.drops.indexOf(o),1)
 if(o.borrow){claimBorrow(o);return}
 if(o.slot){storeGear(o);return}
 if(!o.spirit){r.used=true;r.claimX=o.x}
 else{
   const key=buffs.key(o)
   if(a.levels.get(key)>=3)return
   o=buffs.upgrade(o,a.levels)
   a.levels.set(key,o.rank)
   if(o.rank===3){
     shock.start(player.x,player.y,amber)
     sound(450,1380,.38,.09,'triangle')
   }

 }
 if(o.chest){
   r.openedAt=t;a.loot.opened++
   roomTaboo('开箱')
 }
 applyRoomBonus(o)
 a.effects.push(o.name+' · '+o.desc)
 pop(player,o.desc,r.kind==='curse'?violet:amber,!!o.spirit)
 if(o.spirit){
   const label=(o.rank===3?'进化 · ':'')+o.name+'   '+o.desc
   run.receipt={label,color:o.rank===3?amber:cyan,until:t+(o.rank===3?2:1.5),room:r.id}
 }
 spark(o.x,o.y-16,r.color,22,88)
 sound(490,1260,.28,.075,'triangle')
}
function teaching(){
 return hints&&run.explore&&run.chapterId===0&&!journey.won(0)
}
function objective(){
 const a=run.trail,r=currentRoom()
 const near=nearbyTreasure()
 if(!mobs.length&&near){
   if(near.borrow)return r.name+' · 本局借招'
   if(near.slot)return r.name+' · 永久装备'
   if(near.spirit)return r.name+' · 本关灵符'
   return r.name+(near.chest?' · 开箱领取增益':' · 选择一项增益')
 }
 if(teaching()&&r.id===0){
   if(mobs.length)return '山门外 · 清除恶灵　剩 '+mobs.length
   if(r.drops.length)return '靠近掉落物 · '+(touch?'点下方提示拾取':'按 F 拾取')
 }
 if(r.kind==='armory'&&(mobs.length||!r.used))return r.name+' · '+(mobs.length?'清敌开箱 ':'靠近开箱 ')+a.dirs[a.route[r.id]][3]+' 挑战'+a.rooms[r.id+1].name
 if(mobs.length&&r.kind==='guard')return '尸潮 · '+a.wave+'/'+a.waves.length+' 波 · 剩 '+mobs.length
 if(mobs.length)return r.kind==='elite'?r.name+' · 清场取将印 或 '+a.dirs[a.route[r.id]][3]+' 去'+a.rooms[r.id+1].name:r.name+'  '+a.wave+'/'+a.waves.length+' 波 · 剩 '+mobs.length
 if(r.drops.length&&(r.used||!roomRewards().length)&&r.kind!=='lamp')return r.name+' · 沿箭头拾取掉落物'
 if(r.kind==='lamp'&&!shrine.lit)return '中央停半秒取灯印 · 压制首领血量'
 if(!r.used&&treasures().length)return r.name+' · '+(r.kind==='elite'?'增益择一':a.altars[r.kind]?'两座祭坛择一':'靠近查看效果')
 if(r.id<6)return r.name+' · '+a.dirs[a.route[r.id]][3]+' '+a.rooms[r.id+1].name
 return r.name+' · 返回主路'
}
function advanceTrail(){
 const a=run.trail,r=currentRoom()
 const f=r.floor
 const d=player.x<=f.l?'L':player.x>=f.r?'R':player.y<=f.t?'U':player.y>=f.b?'D':null
 if(!d||!openDoor(d))return
 if(mobs.length&&a.rooms[r.doors[d]].kind!=='boss')r.suspended={mobs,wave:a.wave}
 const [dx,dy,opposite]=a.dirs[d],next=a.rooms[r.doors[d]]
 const [x,y]=next.floor?.exits[opposite]||[240-dx*196,151-dy*76]
 // Align both room coordinate systems on the moving hero. This also
 // handles an immediate turn back before the camera has settled.
 const oldX=player.x,oldY=player.y,cx=camera(),cy=cameraY()
 if(dx)player.x=x+dx*10
 if(dy)player.y=y+dy*10
 const sx=player.x-oldX,sy=player.y-oldY
 a.crossing={previous:r,dx,dy,sx,sy,cx:cx+sx,cy:cy+sy,x,y,age:0,duration:dx?.42:.32}
 enterRoom(r.doors[d],d)
 if(next.kind==='boss'&&!noIntro&&window.nightCases[run.chapterId]&&!journey.won(run.chapterId)&&!profile.travel.metBoss.includes(run.chapterId)){
   profile.travel.metBoss.push(run.chapterId);persist()
   beginIntro()
 }
 player.immune=max(player.immune,.48)
 return true
}
function trailScene(){
 const a=run.trail,r=currentRoom()
 if(mobs.length)for(const pad of r.floor.wind){
   const {x,y}=pad
   oval(x,y,32,19,'#062f42a6')
   if(!(pad.spentUntil>t)){
     for(const d of [-1,1]){
       const X=x+24*d
       line(X+2,y-6,X-2,y,amber,2);line(X-2,y,X+2,y,white)
       line(X+2,y,X-2,y+6,amber,2)
     }
   }
   for(let j=0;j<2;j++){
     const h=anim*2.6+j*PI
     for(let n=0;n<45;n++){
       const d=h+n*.047
       px(x+32*cos(d),y+19*sin(d),2,2,n>20?cyan:'#4cabae')
     }
   }
   for(let j=0;j<3;j++){
     const Y=y+10-j*6-(anim*12)%6
     line(x-7,Y+3,x,Y-1,cyan);line(x+7,Y+3,x,Y-1,cyan)
   }
 }
 if(r.kind==='lamp')drawShrine(g,anim,stage,shrine.x,shrine.y,shrine.progress,shrine.lit)
 for(const d in r.doors){
   const [x,y]=r.floor.exits[d],[dx,dy]=a.dirs[d]
   if(!a.visible(r,d)){
     px(x-(dx?4:60),y-(dy?4:36),dx?8:120,dy?8:72,'#382836')
     continue
   }
   const open=openDoor(d),c=open?routeColor(r.guides[d]):'#ff5b55'
   for(let i=-(dx?34:57);i<(dx?34:57);i+=4){
     px(x+i*dy,y+i*dx,dx?2:3,dx?3:2,open?c+'80':c)
   }
   if(open)for(const sign of [-1,1]){
     const X=x-dx*(6+sin(anim*4)*2),Y=y-dy*(6+sin(anim*4)*2)
     line(X,Y,X-7*dx+sign*6*dy,Y-7*dy+sign*6*dx,c,2)
   }
 }
 if(chestRoom(r)&&freeRoom())window.drawLootChest(g,240,151,anim,!!r.used,t-(r.openedAt??0))
 for(const o of r.drops){
   if(o.spirit)buffs.draw(g,o,anim)
   else{
     glow(o.x,o.y-13,23,o.borrow?'#cd83ff80':'#ffbc465c')
     window.drawDrop(g,o.x,o.y,o.kind,anim,t-o.at,o.rare)
   }
 }
 for(const o of roomRewards())if(!o.chest)window.paintAltar(g,anim,o.x,o.y,o.kind,false)
 if(r.used&&['bless','curse'].includes(r.kind))window.paintAltar(g,anim,r.claimX||240,a.altars[r.kind]?154:151,r.kind,true)
}
function dungeonMap(big=false){
 const a=run.trail,rooms=a.rooms.filter(r=>r.seen)
 const xs=rooms.map(r=>r.x/416),ys=rooms.map(r=>r.y/175)
 const scale=big?min(21,66/max(1,max(...ys)-min(...ys)),124/max(1,max(...xs)-min(...xs))):11,x0=(big?152:391)-(max(...xs)+min(...xs))*scale/2,y0=(big?127:35)-(max(...ys)+min(...ys))*scale/2
 const X=r=>x0+r.x/416*scale,Y=r=>y0+r.y/175*scale
 const size=big?min(18,scale-3):7
 const here=currentRoom()
 const forward=Object.keys(here.doors).find(d=>['主路','回主路','首领'].includes(here.guides[d]))
 const goal=forward&&a.visible(here,forward)?a.rooms[here.doors[forward]]:null
 const routeInk=goal&&routeColor(here.guides[forward])
 if(!big){box(350,3,82,64,'#061222c9');text('地图',391,59,7,'#dcc298')}
 for(const r of rooms)for(const d in r.doors){
   const q=a.rooms[r.doors[d]]
   if(!q.seen||!r.visited&&!q.visited)continue
   box(min(X(r),X(q))-1,min(Y(r),Y(q))-1,abs(X(r)-X(q))+2,abs(Y(r)-Y(q))+2,'#8493a7')
 }
 if(goal){
   const x=X(here),y=Y(here),dx=X(goal)-x,dy=Y(goal)-y
   box(x+min(dx,0)-1,y+min(dy,0)-1,abs(dx)+2,abs(dy)+2,routeInk)
 }
 for(const r of rooms){
   const x=X(r),y=Y(r),active=r===here
   if(r===goal)box(x-size/2-1,y-size/2-1,size+2,size+2,routeInk)
   if(active)box(x-size/2-2,y-size/2-2,size+4,size+4,white)
   box(x-size/2,y-size/2,size,size,active?'#b53625':r.visited?'#274459':'#111d2e')
   if(big)text(r.mark,x,y,10,active?white:r.color)
   else box(x-2,y-2,4,4,active?white:r===goal?routeInk:r.used?'#677787':r.color)
 }
}
const corridor=()=>inside()&&currentRoom().kind==='trap'&&mobs.length>0
function combatHeading(label,color){
 const w=min(160,label.length*9+22)
 box(240-w/2,3,w,15,'#0a0e19b8')
 for(const d of [-1,1]){
   const x=240+d*(w/2-3)
   box(x-1,9,3,3,color)
   box(x+(d<0?2:-8),10,6,1,'#9a7856')
 }
 text(label,240,11,min(9,(w-19)/label.length),color)
}
function routeColor(tag){
 return tag==='首领'?'#ff9170':tag==='主路'||tag==='回主路'?'#ffce71':
   tag==='捷径'?'#dbafff':tag==='支路'?'#7ae5d4':'#b4becd'
}
function doorGuides(a,r,nearby){
 if(a.crossing)return
 for(const d in r.doors){
   if(!openDoor(d))continue
   const [dx,dy]=a.dirs[d],q=a.rooms[r.doors[d]],tag=r.guides[d]
   const c=routeColor(tag),back=tag==='返回'
   const [ex,ey]=r.floor.exits[d],X=ex-camera(),Y=ey-cameraY()
   const far=X<0||X>480||Y<0||Y>270
   const label=back?tag:tag+'  '+q.name
   const w=round(label.length*8.5)+21
   // Reserve the corners for the minimap, virtual stick and combat controls.
   const x=dx?dx<0?w/2+7:473-w/2:clamp(X,134,320-w/2)
   const busy=nearby||run.receipt?.until>t
   const y=dy?dy<0?(lowPlayer()&&busy?101:51):(busy&&!lowPlayer()?194:242):
     clamp(Y,dx>0&&freeRoom()?87:76,touch?(dx>0?112:151):182)
   const lead=tag==='主路'||tag==='回主路'||tag==='首领'
   const pulse=sin(anim*5)
   u.save()
   if(back)u.globalAlpha=.82
   box(x-w/2,y-10,w,20,'#090e1df0')
   box(x-w/2,y+9,w,1,c)
   if(lead)box(x-w/2,y-10,w,1,c)
   const side=dx===1?1:-1
   text(label,x-side*7,y,8.5,c)
   // Aim at the exit, not the wall, when the doorway is outside the camera.
   const heading=far?atan2(ey-player.y,ex-player.x):atan2(dy,dx)
   u.translate(x+side*(w/2-10),y);u.rotate(heading)
   for(let i=0;i<(lead||far?2:1);i++){
     const off=(lead?pulse*1.6:0)-i*4+2
     for(let j=-4;j<=4;j++)box(off-abs(j),j,2,1,i?c:white)
   }
   u.restore()
   // A small moving pointer marks the real doorway even if the sign is offset.
   if(!far){
     u.save();u.translate(X-dx*14,Y-dy*14);u.rotate(atan2(dy,dx))
     for(let j=-6;j<=6;j++)box(pulse*2-abs(j),j,3,1,c)
     u.restore()
   }
 }
}
function trailHud(){
 const a=run.trail,r=currentRoom(),chief=mobs.find(m=>m.captain)
 const warning=mobs.length&&a.terrain?.warningActive?a.terrain.hint:null
 const edict=window.caseTaboos[run.chapterId].room
 const pending=!r.tabooDone&&r.kind===edict.room
 const title=pending?edict.event+'后 · '+edict.tip:mobs.length?(r.kind==='guard'?'尸潮 · ':'')+r.name+'    '+(a.waves.length>1?a.wave+'/'+a.waves.length+' 波   ':'')+'余 '+mobs.length:nearbyTreasure()?r.name:objective()
 combatHeading(title,pending?'#ff9279':'#ffe0ac')
 if(!chief&&!corridor()){
   const shadow=mobs.some(m=>m.role==='w'&&m.wind)
   const local=mobs.some(m=>m.localFoe&&m.wind)&&window.caseFoes.roster[run.chapterId]
   const risk=r.kind==='armory'?bossRisk(a.keys):null
   const wind=mobs.length&&r.floor.wind.some(p=>!(p.spentUntil>t)&&dist(p,player)<64)
   const shortcut=freeRoom()&&r.shortcut?a.dirs[r.shortcut][3]+' 捷径 · 缺印会强化首领':null
   const clue=t<r.clueUntil?r.scene.clues[Number(r.kind==='armory')]:null
   const lesson=teaching()&&!mobs.length&&!nearbyTreasure()&&firstCaseHint(r)
   const tip=warning||(shadow&&'影袭 · 先红后蓝')||(local&&!pending&&local.name+' · '+local.tip)||(wind&&'闪过风阵 · 引雷连击')||
     (mobs.length&&!pending&&r.kind==='start'&&a.wave===1&&a.rule.bounty.tip)||
     (!pending&&!mobs.length&&!nearbyTreasure()&&(risk?.hint||lesson||clue||shortcut))
   if(tip)text(tip,244,24,7.5,warning||risk?.reward?amber:cyan)
 }
 if(chief){
   box(176,19,136,4,ink);box(177,20,134*chief.hp/chief.max,2,chief.rage?red:amber)
   text(chief.slam&&chief.wind?'震地 · 快离开红圈':chief.rage?['环射 · 迎面有缺口','双扇 · 留在中线','八方 · 弹反正前方'][stage%3]:a.terrain.hint,244,32,7,white)
 }else if(corridor()){
   text(warning||r.scene.trap+' · '+['移速降低','装弹减慢','闪避恢复减慢'][stage%3]+' · 避开红色地刺',244,24,7,amber)
 }
 if(freeRoom())dungeonMap()
 if(mobs.length){
   const foe=nearest(player),dx=foe.x-camera()-240,dy=foe.y-cameraY()-140
   const edge=max(abs(dx)/220,abs(dy)/100)
   if(edge>1){
     const x=240+dx/edge,y=140+dy/edge
     u.save();u.translate(x,y);u.rotate(atan2(dy,dx))
     for(let j=0;j<6;j++)box(j-3,j-5,1,11-2*j,red)
     u.restore()
   }
 }
 const nearby=nearbyTreasure()
 doorGuides(a,r,nearby)
 if(freeRoom())for(const o of treasures()){
   const x=o.x-camera(),y=o.y-cameraY()
   const dx=x-240,dy=y-145,k=max(abs(dx)/203,abs(dy)/84)
   if(k>1&&!o.returned&&(o.slot||o.spirit||o.borrow||o.chest)&&!a.crossing){
     u.save();u.translate(240+dx/k,145+dy/k);u.rotate(atan2(dy,dx))
     for(let j=0;j<5;j++)box(j, j-4,1,9-2*j,o.spirit?cyan:amber)
     for(let j=-3;j<=3;j++)box(-6+j,abs(j)-3,1,7-2*abs(j),j?(o.spirit?cyan:amber):white)
     u.restore()
   }else if(o!==nearby&&dist(o,player)>=42&&x>16&&x<464&&y>80&&y<268)
     text(o.name,x,y-(o.slot||o.borrow?35:54),8,o.spirit?cyan:o.borrow?violet:o.slot?amber:r.color)
 }
 if(nearby)lootPrompt(nearby.spirit?buffs.upgrade(nearby,a.levels):nearby,r)
}
function lowPlayer(){
 return player.y-cameraY()>203&&abs(player.x-camera()-240)<128
}
// Share the placement with pointer input, including the raised position above low rooms.
function lootBounds(){
 const combat=mobs.length>0,raised=lowPlayer()
 const x=combat?146:raised?132:121,h=combat?29:43
 return {x,y:raised?43:256-h,w:480-2*x,h}
}
function lootPrompt(o,r){
 const combat=mobs.length>0
 const gold='#ffcb7b',accent=o.rank===3||o.slot?gold:o.spirit?'#85e7d5':o.borrow||r.kind==='curse'?violet:gold
 const {x,y,w,h}=lootBounds(),mid=y+h/2
 const action=o.borrow?'借招':o.slot?'入藏':o.rank===3?'进化':o.rank===2?'强化':o.spirit?'拾取':o.chest?'开箱':'领取'
 const name=o.spirit?buffs.spirits[o.kind].name:o.name
 box(x,y,w,h,'#0b101df5');box(x,y,2,h,accent)
 box(x+2,y,w-2,1,accent+'60')
 const edge=x+w-51
 box(edge,y+4,47,h-8,o.rank===3?'#a53728':'#243847')
 text((touch?'':'F  ')+action,edge+23,mid,9,accent)
 if(o.spirit){
   const stamp=x+15
   box(stamp-8,mid-9,17,18,accent);box(stamp-7,mid-8,15,16,'#172531')
   text(o.glyph,stamp,mid,11,accent)
   for(let i=0;i<3;i++)box(x+29+i*10,y+h-6,8,2,i<o.rank?accent:'#435362')
 }
 const X=x+(o.spirit?29:10),title=o.rank===3?name+' › '+o.name:name
 text(title,X,combat?mid-(o.spirit?3:0):y+11,min(10,(edge-X-4)/title.length),white,'left')
 if(!combat){
   const detail=o.slot?quality(o.kind)+' · '+o.desc:o.desc
   text(detail,X,y+26,min(8.5,(edge-X-4)/detail.length),accent,'left')
 }
}
function showReceipt(){
 const note=run.receipt
 if(!note||note.until<=t||note.room!==run.trail?.room||enemy.taboo||inside()&&nearbyTreasure())return
 const w=min(188,note.label.length*9+22),y=lowPlayer()?44:231
 u.save();u.globalAlpha=min(1,(note.until-t)*4)
 box(240-w/2,y,w,19,'#0b101dea')
 box(240-w/2,y,2,19,note.color)
 text(note.label,240,y+10,min(9,(w-12)/note.label.length),note.color)
 u.restore()
}
function firstCaseHint(r){
 if(run.lesson?.room===r.id&&t<run.lesson.until)return run.lesson.text
 if(r.id===0){
   if(mobs.length)return '击败敲门僧，解锁下一关'
   if(r.drops.some(o=>o.borrow))return '紫色借招共三次 · 清场后可带入下一战'
   return r.drops.length?'金色装备永久入藏 · 青色灵符仅本关生效':'跟随箭头走到出口'
 }
 if(r.kind==='elite')return '清场取得将印，首领少一段连招'
 if(r.kind==='lamp'&&shrine.lit)return '灯印已取得 · 首领血量不再增加'
}
function dungeonPause(){
 const a=run.trail
 box(74,84,155,110,'#0a1421')
 box(232,84,174,110,'#172435')
 dungeonMap(true)
 const q=a.rule.bounty
 const bounty=q.label+' '+q.count+'/'+q.need+(q.count>=q.need?'  已达成':'  +'+q.dust+' 灯砂')
 text(bounty,152,172,min(8.5,144/bounty.length),q.count>=q.need?cyan:amber)
 text('清场 '+a.rewards.rooms+' / 10    ·    灯砂 +'+a.rewards.dust,152,186,8,'#c1cfdb')
 for(const [i,name] of ['灯印','将印'].entries()){
   const got=a.keys&(1<<i),x=279+i*80
   box(x-36,89,72,17,got?'#195054':'#263449')
   text(name+(got?'  已获':'  未取'),x,97.5,8,got?cyan:'#cfdaea')
 }
 const s=a.stats
 const active=[
   ['近战范围',s.reach],['攻击',s.attack],['攻速',s.haste],['移速',s.move],['闪避冷却',-s.dodge],['装填速度',s.reload],['生命上限',s.health]
 ].filter(([,n])=>n).map(([name,n])=>name+'  '+(n>0?'+':'−')+abs(n)+(name==='生命上限'?' 心':'%'))
 if(a.levels.size){
   const names=buffs.spirits.filter(o=>a.levels.has(buffs.key(o))).map(o=>buffs.label(o,a.levels.get(buffs.key(o))))
   const rows=[]
   for(let i=0;i<names.length;i+=4)rows.push(names.slice(i,i+4).join('  '))
   const stats=[]
   for(let i=0;i<active.length;i+=2)stats.push(active.slice(i,i+2).join('   '))
   active.splice(0,active.length,...rows,...stats)
 }
 const lines=active.length?active:['沿箭头走，可直接挑战首领',a.rooms.find(r=>r.kind==='lamp').name+'点灯，压制首领血量',a.rooms.find(r=>r.kind==='elite').name+'清场，取消追加连招']
 const risk=bossRisk(a.keys).hint
 text(risk,319,183,min(8,162/risk.length),amber)
 const step=min(17,66/lines.length)
 lines.forEach((s,i)=>text(s,319,141+(i-(lines.length-1)/2)*step,min(8.6,step-1,162/s.length),s.includes('−')&&!s.includes('冷却')?violet:white))
 const gear='配卡  ·  '+(run.loot.worn.map(o=>o.name).join('  /  ')||arm.name)
 text(gear,240,236,min(8.5,322/gear.length),cyan)
}
let burst,shock
let farewell=null
function enter(index){
 farewell=null
 resetKit()
 run.trail=null;run.loot=newLoot();run.mods={};run.newTrophy=false
 run.stats=buffs.stats(run.buffs)
 equipLoadout()
 shock=window.createShockwave()
 burst=window.createBurst()
 run.receipt=null;run.tabooDeath=null;run.domainStart=null;run.deathTip=null;run.introduced=false;run.prize=''
 stage=index;walls=stages[index].walls;hazard=null;nextHazard=1.65;serial=0
 player={...fighter('hero',147,162,run.tower?.hearts??(run.lethal?1:run.hard?3:6)),shots:0,volley:0,wards:0,chain:0,peak:0,lastHit:-10,parries:0,breaks:0,cooldown:.84,energy:6,combo:0,evade:0,shot:0,reload:0}
 player.gear=planner.ordered(run.loot.worn.map(o=>o.kind))
 player.cooldown*=1-roomStat('dodge')
 if(run.daily?.rule===1)player.cooldown*=.5
 const size=run.realm?.size||([2,4,7].includes(stage)?1.32:1)
 enemy={...fighter('boss',331,146,round(chapter().hp*(run.lethal?1.3:run.daily?.rule===1?1.2:run.daily?.rule===3?1.3:1))),stage,design:run.realm?.design,size,cycle:0,cd:.78,limit:run.realm?12:stage===8?11:6,poise:0,rage:false}
 if(!run.explore&&(run.realm||run.duel||run.daily))expandArena()
 enemy.formArt=window.spiritArt.forms[run.realm?run.chapterId:stage]
 special=stage>=3?window.createArts(stage):null
 window.hitFX?.reset()
 incident=run.practice||stage>=6?null:{id:run.events[stage],resolved:false,kills:0,last:-10}
 arrival=0;run.discovery='';run.award=''
 const [x,y]=[[238,92],[233,213],[135,92],[225,209],[240,94],[240,212],[239,211],[238,92],[126,99]][stage]
 shrine={x,y,progress:0,lit:false}
 placeShrine()
 const spawns=stage<3?[[265,144],[342,162],[202,210],[305,92]]:[[258,97],[344,148],[201,212],[358,87],[287,215]]
 mobs=run.practice||stage>=6?[]:spawns.slice(0,stage+2).map(([x,y],i)=>{
   const elite=i===1
   return {...fighter('minion',x,y,elite?54+8*stage:28+4*stage),elite,lancer:i===2||(i===4&&stage===5),stage,cd:.58+i*.27}
 })
 queued={};bullets=[];bits=[];echoes=[];numbers=[];mode='ready';freeze=shake=flash=t=0
 if(mobs.length){
   Object.assign(incident,{rings:[],chains:[],bestStreak:0,streak:0})
   spawnPack(['iiiihi','iihiii','iibihi','hiihiii','igiiihi','iimhiiih'][stage],1)
 }
 pointers.clear();keys.clear();mouse=null
 if(run.explore){
   expedition()
 }
 if(index>0&&!run.practice)saveCheckpoint()
}
reset()
// Keep the scenery and collision centres in the same enlarged arena.
function arenaLayout(){return run.realm?.design?.walls||stages[stage].walls}
function expandArena(){
 enemy.arena=true
 if(!run.training||run.training.boss)enemy.venue=window.makeVenue(run.chapterId)
 if(enemy.venue){walls=[];return}
 if(!run.training||run.training.boss)enemy.court=window.bossCourt(run.chapterId)
 walls=arenaLayout().map(([x,y])=>[round(240+(x-240)*1.09),round(151+(y-151)*1.16)])
}
function placeShrine(){
 if(!enemy.arena||!wall(shrine.x,shrine.y,12))return
 Object.assign(shrine,enemy.venue?{x:240,y:151}:bossLanding(shrine.x,shrine.y,12))
}
function arenaEntrance([dx,dy]){
 // Check a short walk into the room too, including the player's radius.
 for(let lateral=0;lateral<=72;lateral+=6)for(const sign of [1,-1]){
   const x=240-204*dx+dy*lateral*sign,y=151-84*dy+dx*lateral*sign
   if([0,12,24,36].every(d=>!wall(x+dx*d,y+dy*d,10)))return {x,y}
 }
 return {x:147,y:151}
}
function beyondArena(x,y,r){
 if(inside())return currentRoom().floor.outside(x,y,r)
 if(enemy.venue)return enemy.venue.outside(x,y,r)
 if(enemy.court)return enemy.court.outside(x,y,r)
 return enemy.arena?x<13+r||x>467-r||y<50+r||y>253-r:x<32+r||x>448-r||y<64+r||y>239-r
}
// Resolve the destination before drawing the tell. A blocked corner needs
// both room for the boss and an unobstructed first step back into the arena.
function bossLanding(x,y,radius=10){
 const safe=(X,Y)=>!beyondArena(X,Y,radius)&&!wall(X,Y,radius)
 if(safe(x,y))return {x,y}
 const h=atan2(151-y,240-x)
 let fallback
 for(let r=4;r<=480;r+=4){
   for(let i=0;i<16;i++){
     const d=h+PI/8*(i%2?(i+1)/2:-i/2)
     const X=round(x+r*cos(d)),Y=round(y+r*sin(d))
     if(!safe(X,Y))continue
     fallback??={x:X,y:Y}
     if(safe(X+cos(h)*6,Y+sin(h)*6)&&safe(X+cos(h)*12,Y+sin(h)*12))return {x:X,y:Y}
   }
   if(fallback&&r>=64)return fallback
 }
 return fallback||{x:enemy.x,y:enemy.y}
}
function clipArena(){
 if(enemy.venue)return enemy.venue.clip(g)
 if(enemy.court)return enemy.court.clip(g)
 g.beginPath()
 if(enemy.arena)g.rect(13,50,454,203)
 else g.rect(32,64,416,175)
 g.clip()
}
function wall(x,y,r){
 if(inside()&&currentRoom().floor.outside(x,y,0))return true
 if(!inside()&&enemy?.venue)return enemy.venue.outside(x,y,r)
 if(!inside()&&enemy?.court?.outside(x,y,r))return true
 return walls.some(([i,j])=>abs(i-x)<12+r&&abs(j-y)<8+r)
}
function move(a,dx,dy){
 const r=a===enemy?10:7
 const cross=a===player&&inside()
 const h=cross&&abs(a.y-151)<=30,v=cross&&abs(a.x-240)<=54
 if(inside()){
   const f=currentRoom().floor
   const x=clamp(a.x+dx,f.l+(h&&openDoor('L')?0:r),f.r-(h&&openDoor('R')?0:r))
   const y=clamp(a.y+dy,f.t+(v&&openDoor('U')?0:r),f.b-(v&&openDoor('D')?0:r))
   if(!wall(x,a.y,r)&&(h||!f.outside(x,a.y,r)))a.x=x
   if(!wall(a.x,y,r)&&(v||!f.outside(a.x,y,r)))a.y=y
   return
 }
 const x=enemy.arena?clamp(a.x+dx,13+r,467-r):clamp(a.x+dx,h&&openDoor('L')?32:32+r,h&&openDoor('R')?448:448-r)
 const y=enemy.arena?clamp(a.y+dy,50+r,253-r):clamp(a.y+dy,v&&openDoor('U')?64:64+r,v&&openDoor('D')?239:239-r)
 if(!wall(x,a.y,r))a.x=x
 if(!wall(a.x,y,r))a.y=y
}
function walk(a,x,y,v,dt){
 const n=hypot(x,y)||1,X=a.x,Y=a.y
 move(a,x*v*dt/n,y*v*dt/n)
 const d=hypot(X-a.x,Y-a.y)
 a.moving=d>.001;a.walk+=d
}
function spark(x,y,col,count,speed,dir,visible=count,artId){
 for(let i=0;i<count;i++){
   const h=dir==null?random()*TAU:dir+(random()-.5)*2.7,v=(.25+random())*speed,life=.09+random()*.25
   // Keep the gameplay random sequence stable when thinning crowd sparks.
   if(i>=visible||bits.length>=320)continue
   bits.push({artId,x,y,vx:v*cos(h),vy:v*sin(h)-20,c:i%4?col:white,life,max:life})
 }
}
function pop(a,label,color,hidden=false,heavy=false){
 let x=a.x+random()*10-5
 // Even a suppressed message consumes its original roll, preserving the loot sequence.
 if(hidden)return
 const numeric=typeof label==='number'
 const priority=heavy||a===enemy||a.elite||a.captain
 if(numeric){
   if(label<=0)return
   const recent=numbers.find(n=>n.target===a&&n.age<.16)
   if(recent){
     recent.label+=label
     if(heavy){recent.heavy=true;recent.color=amber;recent.priority=true}
     return
   }
   const active=numbers.filter(n=>n.target&&n.age<.5)
   const cap=run.training?8:5
   if(active.length>=cap){
     if(!priority)return
     const oldest=active.find(n=>!n.priority)||active[0]
     numbers.splice(numbers.indexOf(oldest),1)
   }
 }else if(a===player&&label.length>5){
   // Put non-urgent receipts in one slot away from the character.
   run.receipt={label,color,until:t+1.5,room:run.trail?.room}
   return
 }
 let y=a.y-(a===enemy?Math.max(48,44*bossBuild(a).h):34)
 const width=heavy?34:24
 for(let i=0;i<2&&numbers.some(n=>n.age<.33&&abs(n.x-x)<max(width,n.heavy?34:24)&&abs(n.y-y)<15);i++)y-=16
 if(a===enemy&&y-cameraY()<52){
   // A tall head can extend under the health bar. Float damage beside it.
   const side=a.x-camera()<240?1:-1
   x+=side*(bossBuild(a).radius+12)
   y=cameraY()+54
 }
 numbers.push({x,y,label,color,age:0,target:numeric?a:null,heavy,priority})
}
function combatText(){
 const ox=camera(),oy=cameraY()
 u.save()
 u.textBaseline='middle';u.textAlign='center';u.lineJoin='round'
 for(const n of numbers){
   const f=n.age/(n.target ? .5 : .63)
   if(f>=1)continue
   const x=n.x-ox,y=n.y-oy-(1-(1-f)**3)*(n.heavy?18:13)
   if(y<31||y>263||x<7||x>473)continue
   u.globalAlpha=min(1,(1-f)*3)
   if(!n.target){text(n.label,x,y,9,n.color);continue}
   const size=(n.heavy?12:n.priority?9:8)+max(0,1-f*5)*(n.heavy?4:2)
   u.font='italic 900 '+size+'px Georgia, serif'
   u.lineWidth=2.1;u.strokeStyle='#0c101d'
   u.strokeText(n.label,x,y)
   u.fillStyle=n.heavy?'#ffbd63':'#fff1d6';u.fillText(n.label,x,y)
   if(n.heavy){
     const X=x-String(n.label).length*size*.3-5
     for(let j=-3;j<=3;j++)box(X+j,y-3+abs(j),1,7-abs(j)*2,j?'#e74e30':'#ffe4a1')
   }
 }
 u.restore()
}
function recoilFX(power,time){freeze=max(freeze,time);shake=max(shake,power)}
// One cluster of mob hits spends one stop. A stronger hit can top it up;
// boss hits, hero damage, counters and perfect dodges keep their own timing.
function strikeStop(b,power,time){
 if(b===enemy||!crowd())return recoilFX(power,time)
 if(!(kit.stopUntil>t)){
   kit.stopUntil=t+.12
   kit.stopSpent=0
 }
 const extra=max(0,time-kit.stopSpent)
 kit.stopSpent=max(time,kit.stopSpent)
 recoilFX(power,min(time,freeze+extra))
}
function impact(power,time){recoilFX(power,time);sound(160,38,.16,.14);sound(0,0,.12,.074,'noise')}
// Queue the counter instead of killing an attacker inside its own update.
function perfectDodge(){
 const p=player
 if(!p.dash||t>p.dodgeUntil||p.aftercut||mode!=='play')return
 bounty('dodge')
 p.aftercut={x:p.x,y:p.y,at:t,h:p.heading,spent:false,shards:0}
 p.energy=min(6,p.energy+2)
 chargeBurst('parry')
 pop(p,'闪反',cyan)
 resonance('dodge',p,cyan)
 kit.riposte=t+1.15
 if(bonus('spear'))primeSpear()
 freeze=max(freeze,.065)
 sound(880,1760,.13,.055,'triangle')
}
function updateAftercut(){
 const a=player.aftercut
 if(!a)return
 if(!a.spent&&!player.dash){
   a.spent=true;a.at=t
   spark(a.x,a.y-9,cyan,23,110)
   sound(680,90,.19,.065,'triangle')
   if(a.shards)sound(1780,440,.105,.045,'sine')
   if(!arrival)for(const m of targets()){
     if(dist(m,a)<=82)damage(32,angle(a,m),'counter',m)
   }
 }
 if(a.spent&&t-a.at>.24)player.aftercut=null
}
// Short, room-local accents. The gameplay clock freezes with a taboo or verdict.
function resonance(kind,o,c,h=o.angle||0,id=enemy.formArt?.id){
 if(kit.pulses.length>=7)kit.pulses.shift()
 kit.pulses.push({kind,x:o.x,y:o.y-12,c,h,id,at:t,life:kind==='awakening'?.68:kind==='seal'||kind==='loot'?.52:.29})
}
function drawResonance(){
 if(!kit.pulses.length||enemy.taboo||enemy.fury?.trial)return
 kit.pulses=kit.pulses.filter(o=>t-o.at<o.life)
 for(const {kind,x,y,c,h,id,at,life} of kit.pulses){
   const k=(t-at)/life,f=1-k,r=9+36*(1-f*f)
   g.save()
   g.translate(round(x),round(y))
   g.globalAlpha=f
   if(kind==='awakening'){
     const dir=cos(h)<0?-1:1
     g.translate(-dir*(22+f*9),-3-15*k)
     g.globalAlpha=(steady?.38:.66)*min(1,7*k,3*f)
     window.bossAspects.draw(g,{x:0,y:0,angle:h,rage:true,formArt:window.spiritArt.forms[id],swing:f},anim)
   }else if(kind==='seal'||kind==='loot'){
     g.translate(0,kind==='loot'?-22-12*k:0)
     if(kind==='seal'){
       g.save()
       g.scale(1+1.1*k,1+1.1*k)
       window.bossAspects.token(g,id,c,f,anim)
       g.restore()
     }
     for(let i=0;i<12;i++){
       const d=i*TAU/12+k*.35,R=kind==='loot'?r*.64:r
       arc(0,0,R,d,d+.34,c,2)
       line(R*cos(d),R*sin(d),(R+7*f)*cos(d),(R+7*f)*sin(d),white)
     }
   }else if(kind==='cut'||kind==='parry'||kind==='break'){
     g.rotate(h)
     const n=kind==='cut'?5:10
     for(let i=0;i<n;i++){
       const d=kind==='cut'?(i-2)*.21:i*TAU/n
       const len=r*(i%2?.62:1)
       line(cos(d)*len*k,sin(d)*len*k,cos(d)*len,sin(d)*len,i%2?white:c,i%2?1:2)
     }
   }else{
     for(let j=0;j<3;j++){
       const d=h+TAU*j/3-k*1.6
       arc(0,0,r,d,d+1.5,c,2)
       arc(0,0,r-4,d+.4,d+1.6,white)
     }
   }
   g.restore()
 }
}
function drawAftercut(){
 const a=player.aftercut
 if(!a)return
 const k=a.spent?min(1,(t-a.at)/.24):0
 g.save()
 g.globalAlpha=1-k
 if(a.shards){
   // Keep the cut on the actual dodge line, even after a turn.
   const q=a.spent?1:min(1,(t-a.at)/.1)
   g.save();g.translate(a.x,a.y-10);g.rotate(a.h)
   const length=14+q*36
   line(-14,0,length,0,'#43cdff',4)
   line(-10,0,length+6,0,white,2)
   for(let i=0;i<min(10,4+2*a.shards);i++){
     const h=i*2.4,r=6+q*12+25*k
     line(r*cos(h),r*sin(h),(r+5)*cos(h),(r+5)*sin(h),i%2?white:cyan,2)
   }
   g.restore()
 }
 glow(a.x,a.y,72,'#56fbe74d')
 arc(a.x,a.y,82,0,TAU,cyan)
 if(a.spent){
   const r=82*(1-(1-k)**4)
   for(const d of [0,PI]){
     const h=d+k*5
     arc(a.x,a.y,r,h-2.5,h,cyan,3)
     arc(a.x,a.y,r+3,h-1.5,h,white,2)
   }
 }
 g.restore()
}
function defeat(){
 if(run.tower){profile.tower.next.retries=++run.retries;persist()}
 mode='lost';keys.clear();pointers.clear();queued={}
}
function hurt(amount=1,stagger=0,tip,source=enemy){
 if(enemy.taboo)return
 const p=player
 if(p.dash)perfectDodge()
 if(p.immune>0||mode!=='play')return
 if(run.lethal)amount=1
 else if(p.shield||p.wards){if(p.shield)p.shield=false;else p.wards--;p.immune=.93;pop(p,'护灯',amber);spark(p.x,p.y-10,amber,24,90);impact(1,.03);return}
 window.hitFX?.add(p.x,p.y-11,source.a??angle(source,p),'hurt',red)
 if(incident)incident.hurt=true
 p.chain=0
 if(run.training)run.training.taken+=amount
 p.harmed=true;p.hp=max(run.training?.safe?1:0,p.hp-amount);if(amount>1)pop(p,"−"+amount,red);p.hit=1;p.immune=.93;flash=.34
 if(stagger&&p.hp){
   p.stun=stagger;p.moving=false;p.swing=p.dash=0;p.aftercut=null;queued={}
   pop(p,'眩晕',amber)
 }
 spark(p.x,p.y-10,red,16,97)
 impact(3,.062)
 if(!p.hp){
   run.deathTip=tip
   defeat()
 }
}
function damage(amount,heading,type,b=enemy,depth=0,source){
 if(b===enemy&&(inside()||mobs.length||arrival))return
 const heavy=type==='finisher'||type==='reflect'||type==='burst'||type==='blast'||type==='counter'
 if(mode!=='play'||enemy.taboo||b.hp<=0||b.shift>0||b.lift>12)return
 if(type!=='trap'){
   if(type!=='burst'&&type!=='blast'&&type!=='relic')chargeBurst(type)
   if((type==='cut'||type==='finisher')&&kit.riposte>t){
     kit.riposte=0
     amount+=24
     resonance('cut',b,cyan,heading)
     sound(980,120,.14,.05,'triangle')
   }
   if(b===enemy&&kit.verdict>t&&['cut','finisher','shot','reflect'].includes(type)){
     kit.verdict=0
     amount+=kit.verdictPower
     resonance('seal',b,b.formArt.color,heading)
     impact(4,.065)
   }
   amount*=1+roomStat('attack')
   queueBolt(b,type)
   if(run.daily?.rule===2){
     if(type==='cut'||type==='finisher')amount*=1.4
     if(type==='shot')amount*=.5
   }
   if(type==='finisher'&&owns(2)&&!(player.quakeAt>t)){
     player.quakeAt=t+.28
     kit.bursts.push({x:b.x,y:b.y,at:t+.13,r:84,n:26})
     shock.start(b.x,b.y,amber)
   }
   player.chain=t-player.lastHit<1.25?player.chain+1:1
   player.lastHit=t;player.peak=max(player.peak,player.chain)
   const direct=type==='cut'||type==='finisher'||type==='shot'
   window.hitFX?.add(b.x,b.y-14,heading,type,type==='reflect'?cyan:direct?weaponColor():heavy?amber:arm.color)
   if(heavy&&!(kit.heavyAt>t)&&!(player.great&&type==='finisher'&&player.connected?.size>1)){
     kit.heavyAt=t+.045
     sound(type==='reflect'?1360:420,90,.16,.07,'triangle')
   }
 }
 // Heavy attacks shatter the shield. A flank bypasses it during wind-up.
 const guarding=b.guard&&type!=='trap'&&(heavy||diff(b.angle,heading+PI)<PI*.42)
 if(guarding){
   b.guard=heavy?0:b.guard-1
   if(b.guard){
     amount*=.35
     pop(b,'格挡',cyan)
   }else{
     b.wind=0;b.stun=.6
     pop(b,'碎盾',amber);sound(980,140,.16,.06,'triangle')
   }
 }
 // Keep a killing blow from skipping the case rule, even mid-combo.
 const floorHP=b===enemy&&run.explore?tabooPlay.threshold(run.chapterId,b):0
 const raw=round(amount*(b.stun>0?1.25:b.opening>0?1.25:1))
 const n=floorHP?min(max(0,b.hp-floorHP),raw):raw
 if(run.training){
   const stats=run.training,actual=min(n,b.hp)
   training.hit(stats,type,actual,source)
   if(stats.casts&&source&&(source===stats.armName||source===stats.link))stats.armDamage+=actual
 }
 b.hp=max(0,b.hp-n);b.hit=1
 if(b===enemy&&heavy&&!b.strike&&!b.shift&&!b.fury){b.reel=.115;b.reelHeading=heading}
 if(b!==enemy)b.reaction={heading,heavy:heavy||!!(guarding&&!b.guard),blocked:!!(guarding&&b.guard),shot:type==='shot'}
 if(b.role!=='i'||b.hp)pop(b,n,heavy?amber:white,false,heavy)
 spark(b.x,b.y-15,guarding||type==='shot'?cyan:amber,heavy?26:10,heavy?151:85,heading,b===enemy?(heavy?10:5):heavy?13:6,b===enemy?b.formArt?.id:undefined)
 const recoil=b.strike||b.fury||b.dash||b.weaponMove&&b.wind?0:heavy?166:type==='shot'?25:66
 b.vx=cos(heading)*recoil;b.vy=sin(heading)*recoil
 // Group simultaneous relic impacts into one hit stop and one sound.
 if(type==='relic'){
   if(t-kit.lastImpact>.075){
     kit.lastImpact=t
     audio.hit(type,!b.hp,guarding&&b.guard)
     strikeStop(b,b.hp?1.7:3,b===enemy||b.elite?(b.hp?.019:.042):(b.hp?.009:.023))
   }
 }else if(!(player.great&&type==='finisher'&&player.connected?.size>1)){
   // Piercing shots and overlapping swings can hit a whole pack on one tick.
   if(kit.hitAt!==t||heavy&&!kit.hitHeavy){
     kit.hitAt=t;kit.hitHeavy=heavy
     const style=type==='cut'||type==='finisher'?weaponStyle():null
     const weight=style==='blunt'?1.16:style==='twin'?.82:1
     audio.hit(type,heavy,guarding&&b.guard,style)
     const stop=type==='counter'||type==='reflect'
     const power=(heavy?3.8:type==='shot'?1:2)*weight
     const lightMob=b!==enemy&&!b.elite&&crowd()
     const duration=(heavy?.068:type==='shot'?(lightMob?.008:.014):(lightMob?.023:.034))*weight
     if(stop)recoilFX(power,duration)
     else strikeStop(b,power,duration)
   }
 }
 if(b!==enemy){
   if(!b.hp){
     if(type!=='trap'&&bonus('fuse')&&depth<3)
       kit.bursts.push({source:'引尸香',x:b.x,y:b.y,r:65,at:t+.14,n:24,depth:depth+1})
     const multi=type!=='trap'&&t-incident.last<=3
     if(crowd())killStreak(b,type,source)
     const launch=(inside()||run.training)&&!b.elite&&b.role!=='b'&&(type==='finisher'||type==='counter')
     if(launch&&!(kit.launchAt>t)){
       kit.launchAt=t+.095
       resonance('cut',b,amber,heading)
       sound(180,54,.1,.055,'triangle')
     }
     kit.rush.add(b.x,b.y,heading,incident.streak||1,b.elite,launch?mobs.filter(m=>m!==b):null,b,anim)
     if(type!=='trap'&&(inside()||run.training)&&kit.rush.cleave()){
       strikeStop(b,3,.055)
       sound(172,48,.19,.09,'triangle')
     }
     if(inside()){
       rollKillLoot(b)
       if(type!=='trap')kit.spirits?.slay(b,source)
       if(b.elite&&kit.cleaveAt!==t){
         kit.cleaveAt=t
         shake=max(shake,4)
         sound(138,33,.29,.105,'triangle')
         spark(b.x,b.y-10,amber,17,165,heading)
       }
     }
     window.hitFX?.add(b.x,b.y-12,heading,b.elite?'elite':multi?'multi':'slay',multi&&!b.elite?cyan:amber)
     if(incident.last<t)sound(multi?710+min(10,incident.streak||0)*50:520,multi?1560:175,.12,.055,'triangle')
     if(multi){player.evade=0;player.energy=min(6,player.energy+1)}
     spark(b.x,b.y-12,amber,12,95,heading,5)
     if(!incident.kills&&b.elite)checkIncident(1)
     if(multi)checkIncident(4)
     if(type==='finisher')checkIncident(5)
     incident.kills++
     if(type!=='trap')incident.last=t
     mobs=mobs.filter(a=>a!==b)
     if(run.training){
       run.training.kills++
       if(mobs.length<=2&&run.training.remaining)spawnTrainingWave()
       if(!mobs.length)trainingCleared()
       return
     }
     if(inside()&&mobs.length<=2&&run.trail.wave<run.trail.waves.length)reinforce()
     if(!mobs.length){
       if(!incident.hurt)checkIncident(3)
       bullets=[]
       if(inside()){
         clearRoom()
         return
       }
       arrival=t+1.45;player.frenzy=0
       enemy.x=player.x<240?331:147
       enemy.angle=angle(enemy,player)
       player.energy=6
     }
   }else if(heavy){b.wind=b.lunge=0;b.cd=.55;b.stun=max(b.stun,.25)}
   return
 }
 if(!b.hp){
   b.strike=null;b.lift=0;b.fury=null;b.opening=0
   mode='won';spark(b.x,b.y-14,amber,58,133,undefined,32,b.formArt?.id);impact(5,.1)
   sound(510,80,.4,.15,'triangle');keys.clear();pointers.clear()
   const fallen={...b,x:0,y:20,hit:0,wind:0,swing:0,dash:0,moving:false,artTime:anim}
   if(run.training){run.training.kills++;trainingCleared()}
   else complete()
   // Commit the win immediately. Only the display of the report waits.
   const key=(run.explore?'case:':'fight:')+fallen.formArt.id
   if(!run.training&&!shownEndings.has(key)){
     shownEndings.add(key)
     farewell={fallen,age:0,shown:false}
   }
   return
 }
 if(floorHP&&b.hp<=floorHP){
   b.tabooDone=true
   // A taboo may cancel a leap between the two legal endpoints.
   if(b.strike)Object.assign(b,bossLanding(b.x,b.y))
   // The HP edict owns input. Resume with a fresh tell, never a stale hit box.
   if(b.fury?.domain)b.reprise=true
   b.weaponMove=null;b.strike=b.fury=null;b.lift=b.wind=b.dash=b.swing=b.vx=b.vy=0
   b.cd=.8;hazard=null;special?.reset();nextHazard=t+1.65
   invokeTaboo(false)
   if(!b.rage&&window.caseTaboos[run.chapterId].hp===50){
     b.pendingShift=true
     return
   }
 }
 if(b.pendingShift)return
 if(b.hp<=b.max/2&&!b.rage&&(!b.strike||run.explore)){
   b.strike=null;b.lift=0
   enrage(b);return
 }
 if(!b.taboo&&!b.stun&&!b.strike){
   // Keep the reward for solving a law. Relic volleys deal full damage, but
   // a single returning saw or cluster of procs cannot stagger per pellet.
   if(b.domain&&b.opening>0)return
   if(b.domain&&type==='relic'){
     if(t<b.nextRelicPoise)return
     b.nextRelicPoise=t+.14
   }
   // The close-range drum pulse shares the normal relic stagger gate.
   const drum=type==='relic'&&source===relicData.drum[0]
   const force=drum?1.65:type==='finisher'&&bonus('sunblade')?2.3:
     type==='reflect'?2:type==='shot'?.27:heavy?1.45:type==='relic'&&b.domain ? .32 : .7
   if(b.fury?.reprise){
     // One stamp lasts about a second. A complete three-cut chain plus a
     // relic hit can fill the purple bar even on high-poise late bosses.
     b.poise=min(b.limit,b.poise+force*b.limit/3)
     return
   }
   b.poise+=force

   if(b.poise>=b.limit){player.breaks++
     if(owns(3)&&run.lethal){player.evade=0;pop(player,'归钟 · 闪避就绪',cyan)}
     else if(owns(3)&&player.wards+Number(!!player.shield)<3){player.wards++;pop(player,'归钟 +1',amber)}
     resonance('break',b,cyan,heading)
     window.hitFX?.add(b.x,b.y-18,heading,'break',cyan)
     shake=max(shake,4.5)
     sound(0,0,.12,.065,'noise',2250)
     sound(720,72,.31,.085,'triangle');sound(142,39,.28,.085,'sine')
     if(b.fury?.domain)b.reprise=true
     if(b.fury){b.fury=null;nextHazard=t+1.65}
     b.opening=0
     b.weaponMove=null;b.poise=0;b.stun=.86;b.wind=b.dash=b.swing=0;b.cd=.34;pop(b,b.reprise?'断蜮':'破势',cyan)}
 }
}
function enrage(b){
 b.pendingShift=false
 b.weaponMove=null;b.weaponAt=t
 b.fury=null
 b.depart={x:b.x,y:b.y}
 if(run.explore||run.duel||run.daily||run.training?.boss){
   b.domain=window.createGhostDomain(b.formArt)
   b.domainAt=Infinity
   b.phaseArt=true
 }
 b.rage=true;b.poise=b.stun=b.wind=b.swing=b.dash=b.vx=b.vy=b.opening=0
 b.shift=.91;b.cd=.18;b.cycle=2
 hazard=null;special?.reset()
 for(const o of bullets)if(!o.good)o.dead=true
 if(!b.taboo)pop(b,b.formArt.title,b.formArt.color,true)
 spark(b.x,b.y-12,violet,24,117,undefined,16,b.formArt?.id)
}
function shot(o,dir,v,good){
 const b={x:o.x+cos(dir)*10,y:o.y+sin(dir)*10,a:dir,v,good,age:0}
 bullets.push(b)
 return b
}
function spiritVolley(p,count,spread,name,tint){
 for(let i=0;i<count;i++){
   const dir=p.angle+(i-(count-1)/2)*spread
   Object.assign(shot(p,dir,315,true),{spirit:name,tint})
 }
}
function take(a){return [...pointers.values()].find(p=>p.action===a)}
function pressed(code){return keys.has(code)}
function movementInput(){
 const stick=take('stick')
 let x=Number(pressed('KeyD')||pressed('ArrowRight'))-Number(pressed('KeyA')||pressed('ArrowLeft'))
 let y=Number(pressed('KeyS')||pressed('ArrowDown'))-Number(pressed('KeyW')||pressed('ArrowUp'))
 if(stick){x=stick.x-stick.sx;y=stick.y-stick.sy;if(hypot(x,y)<3)x=y=0}
 return {x,y}
}
function input(foe=aimTarget()){
 const {x,y}=movementInput()
 const p=player
 const target=angle(p,foe)
 const aim=mouse&&(take('aim')||queued.mouse>t)?atan2(mouse.y+cameraY()-(p.y-12),mouse.x+camera()-p.x):target
 return {x,y,aim,cut:queued.cut>t||pressed('KeyJ')||take('cut'),shoot:queued.shot>t||pressed('KeyK')||take('shot')||take('aim'),evade:queued.evade>t||pressed('Space')}
}
// A dash through a charged wind pad chains through the enemies already
// present. Don't let a reinforcement wave become part of the same cast.
function windStrike(p){
 const pad=currentRoom().floor.wind.find(o=>!(o.spentUntil>t)&&hypot((o.x-p.x)/32,(o.y-p.y)/19)<=1)
 if(!pad)return
 const pool=mobs.slice(),path=[pad]
 while(pool.length&&path.length<5){
   const last=path.at(-1)
   let pick=-1,best=path.length===1?160:123
   for(const [i,m] of pool.entries()){
     const d=dist(last,m)
     if(d<best){pick=i;best=d}
   }
   if(pick<0)break
   path.push(...pool.splice(pick,1))
 }
 if(path.length===1)return
 bounty('wind')
 pad.spentUntil=t+5
 p.lightning={path:path.map(o=>[o.x,o.y-9]),at:t}
 p.tailwind=t+1.45
 for(let j=1;j<path.length;j++)damage(26,angle(path[j-1],path[j]),'blast',path[j])
 shock.start(pad.x,pad.y,cyan)
 sound(0,0,.17,.08,'noise',3200);sound(1460,90,.21,.07,'triangle')
}
function drawLightning(bolt=player.lightning){
 if(!bolt||t-bolt.at>.24)return
 g.save();g.globalAlpha=1-(t-bolt.at)/.24
 for(let i=1;i<bolt.path.length;i++){
   const [x,y]=bolt.path[i-1],[X,Y]=bolt.path[i]
   let u=x,v=y
   for(let j=1;j<=9;j++){
     const jitter=j===9?0:sin(j*23+i*4+Math.floor(t*23))*6
     const U=x+(X-x)*j/9+jitter,V=y+(Y-y)*j/9-jitter
     line(u-1,v-1,U-1,V-1,'#39cfff99',3);line(u,v,U,V,white)
     u=U;v=V
   }
 }
 g.restore()
}
function triggerBossArm(event){
 const index=bonus('bossArt')-1,weapon=window.bossArms[index]
 if(!weapon||weapon.trigger!==event||t<kit.bossAt||enemy.taboo||arrival||freeRoom())return
 kit.bossAt=t+weapon.cooldown
 flashGear('boss'+index,true)
 if(event==='shot')sound(340,75,.16,.05,'triangle')
 if(event==='parry')spark(player.x,player.y-10,weapon.color,9,110,player.angle)
 if(run.training){
   const s=run.training
   s.casts++;s.armName=weapon.name;s.cue=weapon.cue||'第三刀'
   s.link=hauntPairs[index].split(' ')[1]
 }
 // The third activation echoes the actual recovered weapon, once per room.
 const target=aimTarget()
 kit.bossArt.cast(index,player,target,event==='dash'?kit.takeoff:null)
 kit.armCount=(kit.armCount||0)+1
 if(run.trail)currentRoom().armCount=kit.armCount
 if(kit.armCount===3&&target?.hp){
   resonance('awakening',player,weapon.color,player.angle,index)
   kit.awaken={index,at:t+.32,origin:event==='dash'&&kit.takeoff?{...kit.takeoff}:null}
   sound(126,516,.32,.06,'triangle')
 }
 castGear('haunt')
}
// Keep recovery running through stagger. Only the action itself waits for control.
function recover(dt){
 const p=player
 p.evade=max(0,p.evade-dt*(rushRank()>=2?1.25:1)*(corridor()&&stage%3===2?.6:1))
 p.shot=max(0,p.shot-dt)
 p.reload+=dt*(1+roomStat('reload'))*(run.daily?.rule===3?2:corridor()&&stage%3===1?.5:1)
 if(p.reload>=arm.reload){p.energy=min(6,p.energy+1);p.reload=0}
}
// Props and fighters share the same blade arc, including the long blade's moving tip.
function bladeTouches(p,target,heavy,frenzy){
 const reach=(p.great?148:heavy?63:56)*(1+roomStat('reach'))+(target===enemy?bossBuild(enemy).radius-16:0)
 const d=dist(p,target)
 if(d>=reach)return false
 const h=angle(p,target)
 if(!heavy&&diff(p.angle,h)>=(frenzy?2:1.43))return false
 if(p.great&&d>63&&diff(h,p.angle+TAU*(p.swing-.14)/.58)>.39)return false
 // Cover stops the blade before hit, energy, shockwave and kill triggers.
 return !enemy.arena&&!inside()||!blocked(p,target)
}
// Charges refresh but never stack. Only a paid shot releases the lance.
function primeSpear(){
 const lit=kit.spearUntil>t
 kit.spearUntil=t+1.6
 if(!lit)sound(580,1160,.1,.034,'triangle')
}
function returnSpear(p){
 if(!(kit.spearUntil>t))return
 kit.spearUntil=0
 const r=clearRay(p,p.angle,208)
 if(!r)return
 kit.casts.push({source:'回马雷刺',shape:'beam',lightning:true,x:p.x,y:p.y,
   c:'#70ebff',r,n:36,at:t,a:p.angle})
}
function control(dt){
 const p=player,b=aimTarget(),i=input(b)
 if(!p.moving||p.dash||i.evade)p.stride=0
 const frenzy=p.frenzy>t&&(mobs.length||enemy.arena)
 if(inside()&&!mobs.length){i.shoot=i.cut=false;if(!i.x&&!i.y)i.aim=p.angle}
 if(i.evade&&!p.evade){
   kit.takeoff={x:p.x,y:p.y}
   p.dodgeUntil=t+.105
   p.pierced=bonus('spear')?new Set():null
   p.heading=i.x||i.y?atan2(i.y,i.x):queued.evade>t&&queued.direction!=null?queued.direction:i.aim+PI
   queued.evade=0;queued.direction=null
   p.angle=p.heading;p.dash=1;p.evade=p.cooldown;p.immune=max(.28,p.immune);p.swing=0

   sound(420,50,.18,.11,'triangle')
   keys.delete('Space')
 }
 if(p.dash){
   if(!echoes.length||echoes.at(-1).life<.13){
     echoes.push({...p,life:.16})
     if((collection&7)===7)spark(p.x,p.y-10,[amber,cyan,red][echoes.length%3],4,52,p.heading+PI)
   }
   walk(p,cos(p.heading),sin(p.heading),405,dt);p.dash=max(0,p.dash-dt/.165)
   if(inside()&&mobs.length)windStrike(p)
   if(p.pierced&&!arrival){
     spark(p.x,p.y-10,cyan,2,68,p.heading+PI)
     for(const m of targets())if(!p.pierced.has(m)&&canStrike(m)&&dist(p,m)<42&&!blocked(p,m)){
       p.pierced.add(m)
       kit.bolts.push({path:[[p.x,p.y-10],[m.x,m.y-10]],at:t})
       if(p.pierced.size===1){
         p.evade=max(0,p.evade-.22)
         primeSpear()
       }
       damage(m===enemy||m.captain?78:36,p.heading,'relic',m,0,'赶尸雷枪')
     }
   }
   if(enemy.taboo||mode!=='play')return
   if(!p.dash){castGear('dash');triggerBossArm('dash');if(kit.takeoff)kit.spirits?.land(p,kit.takeoff)}
   if(!p.dash&&bonus('comet')&&targets().length){
     flashGear('comet')
     const perfect=p.aftercut&&!p.aftercut.spent
     const gravity=bonus('vortex')
     if(gravity)kit.bell={x:p.x,y:p.y,end:t+.3,speed:335}
     kit.strikes.push({kind:'comet',source:gravity?'引力坠':'落棺锤',x:p.x,y:p.y,r:perfect?126:96,at:t+(gravity?.31:.055),power:perfect?48:32})
   }
   return
 }
 if(!p.swing)p.angle=i.shoot||i.cut||!(i.x||i.y)?i.aim:atan2(i.y,i.x)
 // A deliberate shot during a held combo takes the first free recovery frame.
 const tapShot=queued.shot>t&&!(queued.cut>t)&&!p.shot&&p.energy
 if(i.cut&&!p.cd&&!p.swing&&!tapShot){
   const manual=queued.cut>t
   queued.cut=0;p.combo=t-p.lastCut<.72?p.combo%3+1:1;p.lastCut=t
   p.angle=guardFacing(p,b,i.aim,manual)
   kit.spirits?.slash(p,1+roomStat('reach'))
   if(p.combo>=2)castGear(p.combo===3?'cut':'second')
   p.great=p.combo===3&&!!bonus('斩月')
   if(p.combo===3&&(bonus('wheel')||bonus('moon')))castSaw(p)
   if(p.combo===3)triggerBossArm('cut')
   if(p.combo===3&&bonus('flame'))for(let i=1;i<=3;i++){
     const x=p.x+cos(p.angle)*i*42,y=p.y+sin(p.angle)*i*42
     if(beyondArena(x,y,0)||wall(x,y,3)||blocked(p,{x,y}))break
     kit.bursts.push({source:'焚尸刀',x,y,h:p.angle,at:t+.09*i,r:36,n:21})
   }
   if(p.combo===2&&bonus('mirror')&&dist(p,b)<168&&!blocked(p,b)){
     flashGear('mirror')
     kit.strikes.push({kind:'mirror',x:b.x,y:b.y,r:54,at:t+.19,power:26})
     if(bonus('fuse'))kit.bursts.push({source:'爆裂镜',x:b.x,y:b.y,r:68,at:t+.35,n:24})
   }
   if(p.great){
     sound(195,44,.26,.11,'triangle')
     sound(0,0,.29,.12,'noise',820)
   }
   const speed=arm.speed*(rushRank()>=1?.68:frenzy?.74:1)/(1+roomStat('haste'))
   p.cd=(p.great?.49:p.combo===3?.39:.24)*speed;p.swing=.001;p.connected=new Set();p.reflections=0
   p.swingTime=(p.combo===3?.32:.23)*speed
   const style=weaponStyle(),heft=weaponIndex===1||style==='blunt',final=p.combo===3
   sound(heft?590:style==='twin'?1240:style==='pole'?1040:870,final?72:128,heft?.17:.105,.04,'triangle')
   if(style==='hook'||style==='charm')sound(370,style==='charm'?910:640,.14,.028,'sine',0,.04)
   sound(0,0,final?.22:.14,final?.105:.063,'noise',heft?1150:weaponIndex===2?4200:2600)
 }
 if(i.shoot&&!p.swing&&!p.shot&&p.energy){
   queued.shot=0;p.angle=i.aim;p.energy--;p.shot=arm.rate/(1+roomStat('haste'));p.reload=0
   if(bonus('spear'))returnSpear(p)
   if(bonus('rifle')||bonus('crossbow'))kit.guns.fire(bonus('rifle')?'rifle':'crossbow',p,p.angle)
   else{
     kit.release={at:t,angle:p.angle,wave:0}
     shot(p,p.angle,330,true)
     if(bonus('spear'))bullets.at(-1).lance=true
     if(kit.kindleUntil>t){
       kit.kindleUntil=0
       Object.assign(bullets.at(-1),{kindled:true,tint:'#ff732d'})
     }
     const trophy=window.bossArms[bonus('bossArt')-1]
     if(trophy?.trigger==='shot')bullets.at(-1).tint=trophy.color
   }
   if(bonus('三连矢')&&(++p.volley%3===0||frenzy))for(const offset of [-.2,.2])shot(p,p.angle+offset,330,true)
   const fork=run.trail?.levels.get('fork')
   if(fork)spiritVolley(p,2*fork,[0,.54,.29,.21][fork],'弹雨符',cyan)
   if(++p.shots%3===0){castGear('volley');triggerBossArm('shot')}
   if(p.shots%(run.trail?.levels.get('arc')===3?2:3)===0)kit.spirits?.volley(p)
   if(p.shots%3===0&&owns(1)){
     for(const d of [-.15,.15])shot(p,p.angle+d,330,true)
     sound(1540,530,.12,.05,'triangle')
   }
   spark(p.x+cos(p.angle)*18,p.y-12+sin(p.angle)*18,cyan,4,40,p.angle)
   sound([1150,720,1680][weaponIndex],230,.16,.068,'triangle')
 }
 const active=p.swing>.14&&p.swing<.72,heavy=p.combo===3
 if(inside()&&mobs.length&&currentRoom().floor.wind.some(o=>hypot((o.x-p.x)/32,(o.y-p.y)/19)<=1)){
   if(!(p.tailwind>t)){pop(p,'疾风',cyan);spark(p.x,p.y,cyan,10,76)}
   p.tailwind=t+1.45
 }
 // Keep short taps precise. Build speed only while walking through safe rooms.
 const clear=freeRoom()&&currentRoom().cleared
 p.stride=clear&&(i.x||i.y)?min(.3,(p.stride||0)+dt):0
 const pace=clear?1.35+.65*p.stride/.3:p.tailwind>t?1.55:1
 if(p.tailwind>t&&p.moving&&Math.floor(t*25)!==Math.floor((t-dt)*25))spark(p.x,p.y,cyan,2,34)
 walk(p,i.x,i.y,(p.swing&&!clear?71:113)*pace*(1+roomStat('move'))*(corridor()&&stage%3===0?.82:1),dt)
 if(rushRank()>=2&&p.moving&&!steady&&!(kit.trailAt>t)){
   kit.trailAt=t+.085;echoes.push({...p,life:.115})
 }
 if(p.swing){
   if(!clear&&p.swing<.33&&dist(p,b)>22)move(p,cos(p.angle)*dt*151,sin(p.angle)*dt*151)
   const mark=enemy.strike?.focus
   if(active&&mark&&!enemy.strike.hit&&!arrival&&bladeTouches(p,mark,heavy,frenzy)){
     enemy.strike=null;opening(enemy,1.18)
     spark(mark.x,mark.y-15,cyan,23,113,p.angle);shock.start(mark.x,mark.y,cyan)
     window.hitFX?.add(mark.x,mark.y-12,p.angle,'break',cyan)
     sound(1520,235,.24,.09,'triangle');impact(2.7,.055)
     pop(enemy,'破咒',cyan);p.energy=min(6,p.energy+1)
   }
   if(active&&!arrival)for(const foe of targets()){
     if(foe.shift||foe.lift>12||p.connected.has(foe)||!bladeTouches(p,foe,heavy,frenzy))continue
     if(p.great&&p.connected.size===0)shock.start(p.x,p.y,amber)
     p.connected.add(foe)
     damage(heavy?arm.finish:arm.cut,inside()||heavy&&foe!==enemy&&diff(p.angle,angle(p,foe))>PI/2?angle(p,foe):p.angle,heavy?'finisher':'cut',foe)
     p.energy=min(6,p.energy+1)
     // A threshold hit may have handed control to a taboo during damage().
     if(enemy.taboo||mode!=='play')return
   }
   p.swing+=dt/p.swingTime
   if(p.swing>=1)p.swing=0
 }
}
function chargeBurst(type){
 if(burst.ready)return
 burst.gain(type)
 if(burst.ready){
   sound(680,1320,.19,.045,'triangle')
   pop(player,touch?'灯爆就绪 · 点爆':'灯爆就绪 · E',amber)
 }
}
function parry(){
 if(bonus('spear'))primeSpear()
 if(run.trail?.powers.has('mirror')&&!(kit.mirrorAt>t)){
   kit.mirrorAt=t+.35
   const rank=run.trail.levels.get('mirror')
   spiritVolley(player,rank===3?12:rank===2?7:5,rank===3?TAU/12:.22,'返魂镜','#dfabff')
 }
 if(!(kit.clangAt>t)){
   kit.parryPitch=kit.clangAt>t-1?min(5,kit.parryPitch+1):0
   kit.clangAt=t+.09
   resonance('parry',player,cyan,player.angle)
   sound(0,0,.066,.055,'noise',5100)
   sound(2380+kit.parryPitch*160,2070+kit.parryPitch*110,.17,.033,'sine')
 }
 triggerBossArm('parry')
 chargeBurst('parry')
 player.parries++
 bounty('parry')
 if(!(kit.parryAt>t)){kit.parryAt=t+.35;castGear('parry')}
 if(bonus('vortex')&&!(kit.windAt>t)){
   kit.windAt=t+.6
   kit.bell={x:player.x,y:player.y,end:t+.36,speed:290}
   kit.bursts.push({source:'阴风眼',x:player.x,y:player.y,r:84,at:t+.36,n:26})
 }
 if(bonus('fan')&&!(player.fanAt>t)){
   player.fanAt=t+.35
   for(let i=0;i<12;i++){shot(player,player.angle+i*TAU/12,245,true);bullets.at(-1).petal=true}
   sound(1480,320,.24,.065,'triangle')
 }
 if(run.hard)player.evade=0
 player.energy=min(6,player.energy+1);freeze=max(freeze,.045)
}
function opening(a,duration){
 a.opening=a.openingDuration=duration;a.cd=duration+.18;a.dash=a.swing=0
 spark(a.x,a.y-13,cyan,12,75)
}
function rush(a,p,dt){
 let left=min(a.dash,dt*(run.realm?.speed?590:340))
 while(left>0){
   const n=min(2,left),x=a.x+n*cos(a.angle),y=a.y+n*sin(a.angle)
   if(beyondArena(x,y,10)||wall(x,y,10)){
     opening(a,.52);impact(2,.035);return
   }
   if(a.formArt?.id===39&&Math.floor(a.dash/39)!==Math.floor((a.dash-n)/39))audio.cue(39,true,Math.floor(a.dash/39))
   a.x=x;a.y=y;a.dash-=n;left-=n
   const d=dist(a,p)
   if(d<39&&p.swing>.09&&p.swing<.65&&(p.combo===3||diff(p.angle,angle(p,a))<1.5)&&!blocked(a,p)){
     parry();opening(a,.68)
     window.hitFX?.add(p.x,p.y-12,p.angle,'parry',cyan)
     pop(p,'弹反',cyan);sound(1450,510,.22,.1)
     damage(24,p.angle,'reflect')
     return
   }
   if(d<=23&&!blocked(a,p)){hurt(2,0,'冲锋 · 迎面挥刀或横向闪避');if(mode!=='play')return}
 }
}
// Attacks are locked before they move. The same points drive both telegraphs and hits.
const moveNames={get S(){return run.realm?.hint||chapter().hint},F:'天罚 · 进入青圈',B:'星雨 · 穿缺口或弹反',J:'震地眩晕 · 离开红圈',D:'疾斩 · 侧闪',C:'回旋斩 · 绕到背后'}
const {signatureZones,marked,drawMarks,dangerEdge}=window.createStrikeZones({g,px,arc,white})
// Test the entry faces between the two-pixel samples. A diagonal dash
// can skim a corner for a fraction of a pixel and still overlap a wall.
function dashReach(a,dx,dy){
 if(a.venue)return a.venue.dashLimit(a.x,a.y,dx,dy,220,10)
 if(!dx||!dy)return 220
 let reach=220
 for(const [x,y] of walls){
   const tx=(x-a.x-Math.sign(dx)*22)/dx
   const ty=(y-a.y-Math.sign(dy)*18)/dy
   if(tx>=0&&tx<reach&&abs(a.y+dy*tx-y)<18)reach=tx
   if(ty>=0&&ty<reach&&abs(a.x+dx*ty-x)<22)reach=ty
 }
 return reach
}
function lockStrike(a,chain,beat=0){
 const kind=chain[0]==='C'&&dist(a,player)>98?'D':chain[0],h=angle(a,player),dx=cos(h),dy=sin(h)
 const m=a.strike={kind,chain,h,x:a.x,y:a.y,age:0,wind:(kind==='D'?.61:kind==='J'?.76:.7)*(a.lastStand?.9:1),len:0}
 const swift=run.realm?!!run.realm.speed:[1,3,6].includes(stage)
 // Preserve authored arena timings. Dash chains accelerate, heavy landings linger.
 const adaptive=run.explore||run.duel||run.daily||run.training
 m.intercept=!!adaptive&&a.lastStand&&chain.length===1&&(kind==='D'||kind==='J')
 if(adaptive&&(kind==='D'||kind==='J')){
   m.wind+=swift?(kind==='D'?-.07:0):.1
   if(a.rage&&kind==='D')m.wind=max(.48,m.wind-.05)
 }
 m.recovery=.29;m.punish=.78
 if(adaptive&&'CDJ'.includes(kind)){
   if(swift){
     m.recovery=a.rage?.16:.21
     if(kind==='D')m.punish=.68
   }else{
     m.recovery=kind==='J'?.39:.32
     if(kind==='J')m.punish=1.14
     if(kind==='C')m.punish=.98
   }
 }
 if(run.realm?.pattern==='storm'&&kind==='D'&&chain[1]!=='D'){
   m.pursuit=true
   // The wolf commits to its last lunge. A precise dodge breaks its pursuit.
   m.intercept=true;m.punish=1.03
 }
 if(kind==='C'){
   // Giants delay the first blow. Agile duelists reverse the rhythm.
   m.fast=swift!==(beat%2===1)
   m.counterWindow=adaptive?(m.fast?.84:1.08):.72
   m.wind=m.fast?.43:1.07
   m.beat=beat
 }
 if(kind==='F'){
   m.wind=1.65
   const choices=[]
   for(let y=93;y<=213;y+=30)for(let x=60;x<=420;x+=30){
     const o={x,y},d=dist(o,player)
     if(d>135||wall(x,y,24)||blocked(player,o))continue
     const clear=dist(o,a)>72
     choices.push({...o,score:d+(clear?170:0)})
   }
   m.safe=choices.sort((u,v)=>v.score-u.score)[0]||{x:player.x,y:player.y}
   m.radius=41
 }
 if(kind==='B'){m.wind=.8;m.wave=0}
 if(kind==='V')window.venueCrossfire(a,player,m)
 if(kind==='S'){
   if(a.venue?.scripted)window.venueBeat(a,player,m)
   else{
     m.zones=signatureZones(run.realm,a,player)
     m.wind=a.rage?.8:.97
     // First lightning net sets up the chase. Only the closing net hits hard.
     if(run.realm?.pattern==='storm'&&chain.length>1){
       m.setup=true;m.recovery=.44
     }
   }
 }
 a.angle=h;a.vx=a.vy=a.swing=a.wind=a.dash=a.opening=a.poise=0
 const reach=kind==='J'?dist(a,player):kind==='D'?dashReach(a,dx,dy):0
 for(let i=2;i<=reach;i+=2){
   const x=m.x+dx*i,y=m.y+dy*i
   if(beyondArena(x,y,10))break
   if(wall(x,y,10)){if(kind==='D')break;continue}
   m.len=i
 }
 m.X=m.x+dx*m.len;m.Y=m.y+dy*m.len
 sound(kind==='J'?130:270,790,m.wind,.055,'triangle')
}
function venueChain(a){
 return !a.rage?'SSS':a.venue.type==='bridge'?'SSSD':'SSDS'
}
function beginCombo(a,final){
 if(final)a.lastStand=true
 else a.firstCombo=true
 hazard=null;special?.reset()
 for(const o of bullets)if(!o.good)o.dead=true
 const chain=a.venue?.scripted?(final?'SSS':'SS'):(final?finishers:sequences)[stage]
 const extra=chain.endsWith('J')?'D':'J'
 lockStrike(a,run.trail?.risk?.pursuit?chain+extra:chain)
 spark(a.x,a.y-18,bossColors[stage],22,110,undefined,15,a.formArt?.id)
}
function counterBlade(a,duration){
 const p=player
 if(!(p.swing>.09&&p.swing<.65&&(p.combo===3||diff(p.angle,angle(p,a))<1.5)))return false
 a.strike=null;parry();opening(a,duration)
 window.hitFX?.add(p.x,p.y-12,p.angle,'parry',cyan)
 pop(p,'截刀',cyan);sound(1620,540,.21,.085,'triangle')
 damage(30,p.angle,'reflect')
 return true
}
function performStrike(a,dt){
 const m=a.strike,{kind,h,x,y,X,Y,wind}=m,c=bossColors[stage]
 m.age+=dt
 const k=m.age/wind
 if(m.intercept&&!m.cue&&wind-m.age<=.105){
   m.cue=true
   sound(980,1720,.09,.045,'triangle')
 }
 if(kind==='C'&&!m.cue&&wind-m.age<=.16){
   m.cue=true
   sound(m.fast?1210:670,1550,.1,.055,'triangle')
 }
 if(kind==='B'){
   if(m.wave<4&&m.age>=wind+.33*m.wave){
     const axis=h+m.wave*.32
     for(let j=2;j<17;j++)shot(a,axis+j*TAU/18,100+m.wave*9,false)
     sound(500,120,.14,.04,'triangle');m.wave++
   }
   if(m.age>wind+1.28){a.strike=null;opening(a,.92)}
   return
 }
 if(kind==='J'){
   const q=clamp((k-.16)/.84,0,1)
   a.x=x+(X-x)*q;a.y=y+(Y-y)*q
   a.lift=sin(PI*q)*46
 }else if(kind==='D'){
   const q=clamp((k-.78)/.22,0,1)
   a.x=x+(X-x)*q;a.y=y+(Y-y)*q
   if(q>0&&q<1&&(!m.ghost||m.age-m.ghost>.027)){
     m.ghost=m.age
     echoes.push({...a,life:.16})
   }
 }
 if(k<1)return
 if(!m.hit){
   m.hit=true;a.lift=0;a.swing=1
   const u=player.x-x,v=player.y-y
   const along=clamp(u*cos(h)+v*sin(h),0,m.len)
   const hit=kind==='F'?dist(m.safe,player)>m.radius:m.zones?m.zones.some(z=>marked(z,player)):kind==='J'?dist(a,player)<=52:kind==='D'?hypot(u-along*cos(h),v-along*sin(h))<=19:
     dist(a,player)<=85&&diff(h,angle(a,player))<1.95&&!blocked(a,player)
   if(hit&&kind==='C'&&counterBlade(a,m.counterWindow))return
   const heavy=kind==='F'||kind==='S'&&!m.setup&&m.finisher!==false||a.lastStand&&kind==='J'
   if(hit)hurt(heavy?3:2,kind==='J'?.52:0,strikeTip(m))
   if(hit&&m.intercept&&player.aftercut?.at===t&&!player.aftercut.spent){
     // The dodge must overlap this strike, not just its invulnerability tail.
     a.strike=null;a.poise=0
     opening(a,m.punish+.42);nextHazard=t+a.opening+.42
     shock.start(a.x,a.y,cyan)
     window.hitFX?.add(a.x,a.y-12,h,'break',cyan)
     sound(1420,220,.26,.085,'triangle')
     return
   }
   if(a.lastStand&&m.chain.length===1&&kind!=='F'){
     const count=stage===8?16:10
     for(let i=0;i<count;i++)shot(a,h+TAU*(i+.5)/count,96,false)
   }
   impact(kind==='J'?5:3,.045)
   sound(kind==='D'?980:360,45,.24,.1,'triangle')
   for(let i=0;i<20;i++){
     const d=kind==='C'?h-1.95+i*3.9/19:i*TAU/20,r=kind==='C'?83:kind==='J'?50:14
     spark(a.x+r*cos(d),a.y+r*sin(d),c,2,78,d)
   }
 }
 a.swing=max(0,1-(m.age-wind)/.28)
 if(m.age<wind+m.recovery)return
 if(m.chain.length>1)lockStrike(a,m.chain.slice(1),kind==='C'?m.beat+1:0)
 else{
   a.strike=null;opening(a,m.punish);nextHazard=t+max(1.2,m.punish+.42)
 }
}
function strikeWarning(a){
 const {kind,h,x,y,X,Y,age,wind,hit}=a.strike
 const k=min(1,age/wind),c=hit?white:a.strike.intercept&&a.strike.cue?cyan:k>.78?amber:red,fill=hit?bossColors[stage]+'77':'#ff393942'
 g.save()
 clipArena()
 if(kind==='F'){
   const {safe:o,radius:r}=a.strike
   g.beginPath();g.rect(0,0,480,270);g.moveTo(o.x+r,o.y);g.arc(o.x,o.y,r,0,TAU)
   g.fillStyle=hit?'#ff663bb0':'#e72b495e';g.fill('evenodd')
   oval(o.x,o.y,r,r,'#15f5ce45')
   arc(o.x,o.y,r,0,TAU,cyan,2)
   arc(o.x,o.y,r-4,-PI/2,-PI/2+TAU*k,white,2)
   for(let j=0;j<12;j++){
     const d=j*PI/6
     line(o.x+cos(d)*r,o.y+sin(d)*r,o.x+cos(d)*520,o.y+sin(d)*520,hit?white:'#ff735c80')
   }
   g.restore();return
 }
 if(kind==='B'){
   const axis=h+a.strike.wave*.32
   arc(x,y,36,axis-.45,axis+.45,cyan,3)
   for(let j=2;j<17;j++){
     const d=axis+j*TAU/18
     line(x+cos(d)*21,y+sin(d)*21,x+cos(d)*41,y+sin(d)*41,amber)
   }
   g.restore();return
 }
 if(a.lastStand&&a.strike.chain.length===1&&!hit){
   const count=stage===8?16:10
   for(let i=0;i<count;i++){
     const d=h+TAU*(i+.5)/count
     for(let j=16;j<=64;j+=8)px(X+cos(d)*j,Y+sin(d)*j-11,2,2,'#ff80c9')
   }
 }
 if(hit)g.globalAlpha=max(0,1-(age-wind)/a.strike.recovery)
 if(a.strike.zones){
   drawMarks(a.strike.zones,k,c,fill)
   if(kind==='S'&&a.strike.cueText)window.drawVenueBeat(g,a.strike,k)
 }else if(kind==='J'){
   oval(X,Y,52,52,fill)
   arc(X,Y,52,0,TAU,c,2)
   arc(X,Y,52*(1-k)+1,0,TAU,white)
   for(let i=0;i<8;i++){
     const d=PI*i/4
     line(X+cos(d)*39,Y+sin(d)*39,X+cos(d)*52,Y+sin(d)*52,c,2)
   }
   if(hit)arc(X,Y,52+(age-wind)*135,0,TAU,bossColors[stage],3)
 }else if(kind==='D'){
   const dx=cos(h),dy=sin(h)
   g.translate(x,y);g.rotate(h)
   px(0,-19,a.strike.len,38,fill)
   for(const s of [-1,1]){
     px(0,19*s,a.strike.len,2,c)
     px(0,19*s*(1-k),a.strike.len,1,white)
   }
   arc(0,0,19,PI/2,1.5*PI,c)
   arc(a.strike.len,0,19,-PI/2,PI/2,c)
   if(k>.78)for(let i=-2;i<=2;i++)px(0,i*5-10,(a.x-x)*dx+(a.y-y)*dy,2,i?bossColors[stage]:white)
 }else{
   g.fillStyle=fill;g.beginPath();g.moveTo(x,y);g.arc(x,y,85,h-1.95,h+1.95);g.closePath();g.fill()
   for(const d of [h-1.95,h+1.95])line(x,y,x+85*cos(d),y+85*sin(d),c,2)
   arc(x,y,85,h-1.95,h+1.95,c,2)
   const timing=a.strike.fast?k:k*k*k
   arc(x,y,85*timing,h-1.95,h+1.95,white)
   if(!hit&&wind-age<.16)arc(x,y,86,h-1.95,h+1.95,cyan,3)
   if(hit)for(let i=0;i<5;i++)arc(x,y,80-i*5,h-1.95+i*.18,h+1.95, bossColors[stage],2)
 }
 g.restore()
}
const bossBuild=window.bossAspects.stature
const sweepRadius=a=>round(60*a.size)
const apparitions=window.createApparitions({g,px,line,arc,oval,glow,clipArena,wall,beyondArena,shot,spark,sound,hurt,impact,opening,blocked,counter:counterBlade})
// Arena finishers have a long tell. Start the unique art before the shared
// pursuit chain so burst builds can still punish it without a health gate.
const finaleThreshold=a=>a.arena ? .34 : .26
function castSignature(a,p){
 a.signaturePhase=a.rage?2:1
 a.cycle++;hazard=null;special?.reset()
 apparitions.begin(a,p,chapter().boss)
}
// One attack owns the room until it resolves. On interruption only the
// opening stamp is repeated. The clock for the next domain starts on exit.
function unfoldDomain(a,p){
   const reprise=!!a.reprise
   a.reprise=false
   hazard=null;special?.reset()
   for(const b of bullets)if(!b.good)b.dead=true
   a.fury=a.domain.unleash(a,p,beyondArena,wall,!!a.echoDomain,{reprise})
   if(!reprise)a.echoDomain=!a.echoDomain
   a.vx=a.vy=a.poise=0
   a.domainAt=Infinity
   audio.unfold(a.formArt)
}
function storm(a){
   a.fury=run.realm?window.createStorm(stage,run.realm.pattern,run.realm.design):window.createFury(stage)
   a.duelReady=true
   sound(170,38,.42,.12,'triangle')
}
// A weapon replaces one idle decision, without advancing the venue or realm score.
// A broken wind-up cancels the whole sequence. No damage runs on a detached timer.
function beginWeapon(a,p){
 const arm=window.bossArms[a.formArt.id]
 a.weaponMove=window.weaponScore(a,p,arm)
 a.weaponAt=t+(a.rage?7.5:9)
 a.art='法器';a.wind=.001;a.delay=a.rage?.69:.8
 a.vx=a.vy=0
 hazard=null;special?.reset();nextHazard=t+3
 audio.cue(a.formArt.id,!!a.rage,0)
}
function releaseWeapon(a,p){
 const move=a.weaponMove,{rays,zones}=move.beat
 kit.weaponTrace={zones,color:move.color,id:a.formArt.id,at:t,pose:move.pose,beat:move.index}
 if(rays){
   for(const {h,v} of rays){
     const b=shot(move.origin,h,v,false)
     b.tint=move.color;b.weapon=move.name;b.weaponId=a.formArt.id
   }
   sound(470,110,.18,.06,'triangle')
 }else{
   if(zones.some(z=>marked(z,p)))hurt(2,move.name==='不醒枕'?.38:0,move.name+' · '+move.hint)
   for(const z of zones){
     if(z.w){
       for(let j=-12;j<=12;j++){
         const x=z.x+j*18*cos(z.h),y=z.y+j*18*sin(z.h)
         if(!beyondArena(x,y,0)&&!wall(x,y,2))spark(x,y,move.color,3,78,z.h,0)
       }
     }else for(let j=0;j<20;j++){
       const h=j*TAU/20
       spark(z.x+z.r*cos(h),z.y+z.r*sin(h),move.color,3,85,h,0)
     }
   }
   sound(160,46,.2,.08,'triangle');impact(1.6,.025)
 }
 a.swing=1
 if(++move.index<move.beats.length){
   a.wind=.001;a.delay=a.rage?.57:.65
 }else{
   a.wind=0;a.weaponMove=null;a.cd=run.lethal?.87:.66
 }
}
function beginManeuver(a,p){
 a.vx=a.vy=0
 hazard=null;special?.reset()
 for(const b of bullets)if(!b.good)b.dead=true
 a.fury=window.caseManeuver(a,p,beyondArena,wall)
}
// A pillar between the landing and the player can waste the whole domain
// counter window. Keep the authored side and choose once, before the tell.
function shiftLanding(x,y,p){
 const goal=bossLanding(x,y)
 if(!blocked(goal,p))return goal
 const h=angle(goal,p)
 let fallback
 for(let r=8;r<=144;r+=8){
   for(let i=0;i<16;i++){
     const d=h+PI/8*(i%2?(i+1)/2:-i/2)
     const X=round(goal.x+r*cos(d)),Y=round(goal.y+r*sin(d))
     if((X<240)!==(goal.x<240)||beyondArena(X,Y,10)||wall(X,Y,10))continue
     const spot={x:X,y:Y}
     const len=dist(spot,p)
     // Keep cover when the only alternative sends the boss more than half
     // an arena away. A long oblique lane closes on the first chase step.
     if(len<84||len>240||blocked(spot,p))continue
     fallback??=spot
     // Prefer space for a melee approach over a narrow projectile lane.
     let clear=true
     for(let j=4;j<len-4;j+=4){
       if(wall(X+(p.x-X)*j/len,Y+(p.y-Y)*j/len,10)){clear=false;break}
     }
     if(clear)return spot
   }
 }
 return fallback||goal
}
function boss(dt){
 const a=enemy,p=player
 if(a.weaponAt==null)a.weaponAt=t+.45
 const agile=run.realm?!!run.realm.speed:[1,3,6].includes(stage)
 const giant=a.size>1
 a.moving=false
 if(a.shift>0){
   const prev=a.shift
   a.shift=max(0,a.shift-dt)
   const art=window.spiritArt
   if(!a.dest){
     const [x,y]=run.practice?art.shiftPoint(a.formArt,p):[p.x<240?390:90,a.venue?126:p.y<146?180:100]
     a.dest=a.arena?shiftLanding(x,y,p):bossLanding(x,y)
   }
   const dest=a.dest
   if(prev>.48&&a.shift<=.48){
     a.x=dest.x;a.y=dest.y;a.angle=angle(a,p)
     const [from,to,duration,wave]=art.shifts[art.shiftStyle(a.formArt)].tone
     sound(from,to,duration,.065,wave)
   }
   if(!a.shift){
     spark(a.x,a.y-10,violet,20,92,undefined,12,a.formArt?.id);a.dest=null
     if(stage===8)a.cycle=1
     if(a.domain)unfoldDomain(a,p)
     else storm(a)
   }
   return
 }
 if(a.stun>0)return
 if(a.strike){
   if(a.strike.kind==='X')apparitions.update(a,p,dt)
   else performStrike(a,dt)
   if(!a.strike&&!a.rage&&a.hp<=a.max/2&&a.hp>0)enrage(a)
   return
 }
 if(a.fury){
   const casting=a.fury
   if(casting.update(dt,{player,enemy,shot,hurt:()=>hurt(2,0,casting.name+' · '+(casting.tip||furyTips[stage])),spark,sound,cue:audio.cue,wall})){
     a.fury=null;opening(a,.8);nextHazard=t+1.65
   }else if(casting.trial){
     const pose=({x,y,angle})=>({x,y,angle})
     run.domainStart={player:pose(p),boss:pose(a)}
     p.vx=p.vy=p.dash=p.swing=p.stun=0
     p.aftercut=null;p.pierced=null;kit.takeoff=null
     queued={};bullets=[];echoes=[]
   }
   return
 }
 if(a.opening>0){a.opening=max(0,a.opening-dt);return}
 // A volley can be interrupted outside the normal strike completion path.
 if(!a.rage&&a.hp<=a.max/2&&a.hp>0){enrage(a);return}
 const name=chapter().boss
 const signature=a.arena&&!a.venue?.scripted&&apparitions.styles[name]
 if(a.reprise){unfoldDomain(a,p);return}
 if(a.phaseArt&&!a.lastStand){
   a.phaseArt=false
   a.stormDue=!a.venue?.scripted
   hazard=null;special?.reset()
   for(const o of bullets)if(!o.good)o.dead=true
   if(signature)castSignature(a,p)
   else{
     // Cases without an X strike use their own prop and locked floor score.
     a.signaturePhase=2
     a.fury=a.domain.cast(p,beyondArena)
     a.vx=a.vy=a.poise=0
   }
   return
 }
 const finale=a.rage&&a.hp<=a.max*finaleThreshold(a)
 // Only replace idle decisions. Never discard a locked tell or a punish window.
 const idle=!a.wind&&!a.dash&&!a.swing
 const battle=run.explore||run.duel||run.daily||run.training?.boss
 const specialCase=[35,39].includes(a.formArt.id)
 // Bring the first gesture forward under pressure. Keep accumulated poise,
 // locked attacks, scripted entrances and the realm chain intact.
 if(battle&&idle&&!a.rage&&!a.earlyManeuver&&!specialCase&&!a.venue?.scripted&&
    a.cycle===0&&a.hp<a.max&&a.poise>0&&(!a.domain||a.domainAt-t>4.5)){
   a.earlyManeuver=true
   beginManeuver(a,p);return
 }
 if(idle&&!a.domain&&signature&&!a.lastStand&&!finale&&a.signaturePhase!==(a.rage?2:1)&&
    (a.rage||(run.realm||!run.practice)&&a.cycle===1)){
   castSignature(a,p);return
 }
 if((idle||!a.arena)&&!a.firstCombo&&!a.rage&&a.hp<=a.max*.78){beginCombo(a,false);return}
 if(!a.lastStand&&finale&&!a.arena){beginCombo(a,true);return}
 if(!a.eclipse&&(a.lastStand||a.arena&&finale&&idle)){
   if(!a.lastStand){a.lastStand=true;a.finishChain=true}
   a.eclipse=true;a.stormDue=false
   special?.reset();hazard=null
   for(const b of bullets)if(!b.good)b.dead=true
   if(a.venue?.scripted){a.beats=0;lockStrike(a,'SSSDS');return}
   a.fury=run.realm?window.createRealmFinal(stage,run.realm.pattern,run.realm.design):window.createEclipseArt(stage)
   a.vx=a.vy=a.poise=0
   return
 }
 if(a.finishChain){
   a.finishChain=false;beginCombo(a,true);return
 }
 if(a.swing>0)a.swing=max(0,a.swing-dt/.32)
 if(a.dash)return rush(a,p,dt)
 const tactics=(run.explore||run.duel||run.daily||run.training?.boss)&&!a.venue?.scripted
   ?window.bossBehavior.scores[chapter().boss]:null
 if(a.wind){
   a.wind+=dt/a.delay
   if(a.wind<1)return
   if(a.art==='法器'&&a.weaponMove)return releaseWeapon(a,p)
   a.wind=0;a.cd=a.lastStand?.33:a.rage?.46:.66;a.swing=1
   // Leave space to reposition after the .32s recovery, even at lethal speed.
   if(tactics)a.cd=max(a.cd,(a.lastStand?.43:.5)*(run.lethal?1.4:1))
   if(a.art==='冲锋'){a.dash=run.realm?.speed?218:136;a.vx=a.vy=0}
   else if(a.art==='横扫'){
     const reach=sweepRadius(a)
     if(dist(a,p)<reach&&!blocked(a,p))hurt(2,0,'横扫 · 闪出攻击范围')
     if(giant){
       for(let i=0;i<24;i++){
         const h=i*TAU/24
         spark(a.x+reach*cos(h),a.y+reach*sin(h),amber,2,52,h)
       }
       a.cd=1.05
     }
     impact(giant?3.5:2,giant?.052:.025)
   }else{
     for(const {h,v} of a.volley||window.bossBehavior.volley(null,a))shot(a,h,v,false)
     sound(220,66,.26,.12,'triangle')
   }
   return
 }
 if(a.swing)return
 const d=dist(a,p)
 a.angle=angle(a,p)
 if(!a.cd){
   // Let the first domain finish before inserting another gesture.
   const due=specialCase?a.cycle%4===0:a.cycle%5===2&&(a.rage||a.cycle!==2||!a.earlyManeuver)
   if(battle&&!a.stormDue&&due&&(!a.domain||a.domainAt-t>4.5)){
     a.cycle++;a.poise=0
     beginManeuver(a,p);return
   }
   // Domains take a normal attack turn. Never stack a second tell over a combo.
   if(a.domain&&t>=a.domainAt){unfoldDomain(a,p);return}
   if(a.stormDue&&!a.lastStand){
     a.stormDue=false
     hazard=null;special?.reset()
     storm(a);return
   }
   if(battle&&(!run.realm||a.cycle>0)&&t>=a.weaponAt&&!a.lastStand&&(!a.domain||a.domainAt-t>2.5)){
     beginWeapon(a,p);return
   }
   if(a.venue?.scripted){
     a.cycle++
     lockStrike(a,venueChain(a))
     return
   }
   if(a.duelReady&&d<82&&!blocked(a,p)){
     a.duelReady=false;hazard=null;special?.reset()
     lockStrike(a,'CC')
     return
   }
   if(a.arena&&a.firstCombo&&!a.barrage){
     a.barrage=true;special?.reset();hazard=null;lockStrike(a,a.venue?'VV':'B');return
   }
   if(a.arena&&a.rage&&!a.judgement){
     a.judgement=true;special?.reset();hazard=null
     for(const b of bullets)if(!b.good)b.dead=true
     lockStrike(a,'F');return
   }
   if(run.realm&&a.cycle%3===0){
     a.cycle++;hazard=null;special?.reset()
     lockStrike(a,run.realm.chain)
     return
   }
   // Keep the opening realm chain and the two venue scripts intact.
   if(tactics&&signature&&(run.realm?a.cycle%6===1:a.cycle%4===0)){
     castSignature(a,p);return
   }
   const arts=stages[stage].arts
   a.art=tactics?window.bossBehavior.next(tactics,a,d,sweepRadius(a)):arts[a.cycle%arts.length]
   if(a.art==='横扫'&&d>sweepRadius(a)+18)a.art='散射'
   a.volley=window.bossBehavior.volley(tactics?name:null,a)
   a.cycle++;a.wind=.001;a.delay=(a.art==='冲锋'?.72:.59)*(a.rage?.81:1)
   if(giant)a.delay+=a.art==='横扫'?.25:.12
   sound(giant?120:170,giant?220:440,.18,.045,'triangle')
 }else{
   // Footwork ends before the tell so that attacks never track a dodge.
   const x=a.x,y=a.y,dx=cos(a.angle),dy=sin(a.angle)
   const side=(a.cycle+stage)%2?1:-1
   if(blocked(a,p)){
     const turn=a.venue?.turn(a,p)
     if(turn){walk(a,turn.x-a.x,turn.y-a.y,105,dt);return}
     // Do not change shoulders every frame when fighting across a pillar.
     const sideOfCover=(a.y>150?1:-1)*(dx>0?1:-1)
     const flank=a.arena?(a.coverSide??=sideOfCover):sideOfCover
     walk(a,dx*.8-dy*flank,dy*.8+dx*flank,86,dt)
     if(hypot(x-a.x,y-a.y)<dt*8){
       if(a.arena)a.coverSide=-flank
       walk(a,dy*flank,-dx*flank,64,dt)
     }
     return
   }
   a.coverSide=null
   if(tactics){
     const step=window.bossBehavior.step(tactics,a,p,d,side,run.realm?.speed||(agile?145:0))
     if(!step)return
     const [inward,turn,pace]=step
     walk(a,dx*inward-dy*turn,dy*inward+dx*turn,pace,dt)
     if(pace>140&&t>(a.echoAt||0)){echoes.push({...a,life:.16});a.echoAt=t+.05}
   }else if(agile&&(run.realm||a.cd<.31)){
     // The fox circles at range, the hermit closes in, the mirror reverses.
     const turn=stage===6&&a.cd<.15?-side:side
     const inward=stage===3?.88:stage===1&&d<66?-.35:.24
     const pace=run.realm?.speed||150
     walk(a,dx*inward-dy*turn,dy*inward+dx*turn,pace*(a.rage?1.22:1),dt)
     if(run.realm&&t>(a.echoAt||0)){echoes.push({...a,life:.16});a.echoAt=t+.05}
   }else if(giant){
     if(d<=41)return
     walk(a,dx,dy,a.rage?41:31,dt)
   }else if(!agile&&stage!==0&&d<96){
     walk(a,-dx*.52-dy*side,-dy*.52+dx*side,stage===8?40:33,dt)
   }else{
     if(d<=(agile?44:68))return
     walk(a,dx,dy,a.rage?55:39,dt)
   }
   if(hypot(x-a.x,y-a.y)<dt*8)walk(a,-dy*side,dx*side,40,dt)
 }
}
function traps(){
 if(!stage||stage>2)return
 const ice=stage===1
 if(!hazard&&t>=nextHazard){
   hazard={x:player.x,y:player.y,vertical:serial++%2===0,at:t+(ice?1.12:.96),hit:false}
   sound(ice?770:260,ice?1250:100,.33,.045,'triangle')
 }
 const h=hazard
 if(!h||t<h.at)return
 if(!h.hit){
   h.hit=true
   const inside=a=>ice?dist(a,h)<=33:abs(h.vertical?a.x-h.x:a.y-h.y)<=19
   if(ice)spark(h.x,h.y,cyan,30,136)
   else for(let j=0;j<18;j++)spark(h.vertical?h.x:35+23*j,h.vertical?68+10*j:h.y,amber,4,90,-PI/2)
   sound(0,0,.23,.12,'noise')
   if(inside(player))hurt(1,0,ice?'冰印 · 离开冰圈':'火道 · 走出发亮的直线')
   if(inside(enemy))damage(ice?42:50,angle(h,enemy),'trap')
 }
 if(t>h.at+.28){hazard=null;nextHazard=t+(enemy.rage?1.48:2.05)}
}
function drawHazard(){
 const h=hazard
 if(!h||mode==='won')return
 const ice=stage===1,c=ice?cyan:'#ff8053',k=clamp(1-(h.at-t)/(ice?1.12:.96),0,1)
 const x=h.x,y=h.y
 g.save()
 if(h.hit)g.globalAlpha=clamp(1-(t-h.at)/.28,0,1)
 if(ice){
   oval(x,y,33,33,h.hit?'#afffff99':'#62dfff22')
   arc(x,y,33,0,TAU,c)
   arc(x,y,32,-PI/2,-PI/2+TAU*k,white,2)
   for(let i=0;i<6;i++){
     const d=PI*i/3
     line(x+cos(d)*6,y+sin(d)*6,x+cos(d)*24,y+sin(d)*24,c)
     for(const side of [-1,1])line(x+cos(d)*14,y+sin(d)*14,x+cos(d+side*.32)*20,y+sin(d+side*.32)*20,c)
   }
   if(h.hit)for(let i=-2;i<=2;i++){
     const a=x+i*9,b=y+abs(i)*4
     for(let j=-5;j<=5;j++)line(a+j,b,a+j,b-(6-abs(j))*(6-abs(i)),j<0?white:'#62dffa')
   }
 }else{
   clipArena()
   if(h.vertical){g.translate(round(x),64);g.rotate(PI/2)}
   else g.translate(32,round(y))
   const len=h.vertical?175:416
   px(0,-19,len,39,h.hit?'#ffb546bd':'#ff372737')
   for(const s of [-1,1]){
     px(0,s*19,len,1,c);px(0,s*round(18*(1-k)),len,1,amber)
     for(let i=4;i<len;i+=18){
       line(i-4,s*17,i,s*12,c);line(i+4,s*17,i,s*12,c)
       if(h.hit)line(i,0,i+7,s*16,white,3)
     }
   }
 }
 g.restore()
}
function inGuard(b,facing,spin){
 return !b.good&&dist(b,player)<42&&diff(angle(b,player),b.a)<1.67&&
   (spin||diff(angle(player,b),facing)<1.68)
}
function guardFacing(p,foe,aim,manual=true){
 // Preserve a close melee counter. Otherwise face the first incoming hit,
 // including a volley that has crossed behind the boss.
 if(!mobs.length){
   const mark=foe.strike?.focus
   if(mark&&!foe.strike.hit&&dist(p,mark)<62&&!blocked(p,mark))return angle(p,mark)
   if(foe.strike?.rite){
     const key=bullets.find(b=>b.riteOrb===foe.strike&&!b.dead&&inGuard(b,0,true))
     if(key)return angle(p,key)
   }
   if(dist(p,foe)<82&&(!manual||foe.dash||foe.strike?.swing||foe.strike?.kind==='C'))return angle(p,foe)
   if(!manual)return aim
 }
 let first,soonest=Infinity
 for(const b of bullets){
   if(b.dead||!inGuard(b,0,true))continue
   const d=dist(p,b),delta=diff(angle(b,p),b.a),side=d*sin(delta)
   if(delta>=PI/2||side>(manual?10:12))continue
   const hit=manual?(d*cos(delta)-Math.sqrt(100-side*side))/b.v:d/b.v
   if(hit<soonest){soonest=hit;first=b}
 }
 if(first)return angle(p,first)
 return dist(p,foe)<82?angle(p,foe):aim
}
function targets(){return mobs.length||inside()||run.training&&!run.training.boss?mobs:[enemy]}
function nearest(o){
 return mobs.length?mobs.reduce((a,b)=>dist(o,a)<=dist(o,b)?a:b):enemy
}
// Aim past a blocked enemy without changing projectile collision or loot targets.
function aimTarget(){
 const near=nearest(player)
 if(mobs.length<2||!inside()||!blocked(player,near))return near
 let best=near,d=Infinity
 for(const m of mobs){
   const range=dist(player,m)
   if(m!==near&&m.hp>0&&range<d&&!blocked(player,m)){best=m;d=range}
 }
 return best
}
function light(dt){
 if(run.training||shrine.lit||inside()&&currentRoom().kind!=='lamp')return
 shrine.progress=clamp(shrine.progress+dt*(dist(player,shrine)<=22?2:-1),0,1)
 if(shrine.progress===1){
   shrine.lit=true
   roomTaboo('点灯')
   if(run.lethal){
     if(inside())run.trail.keys|=1
     player.evade=0;player.energy=6
   }else if(!inside())player.shield=true
   else{
     run.trail.keys|=1;player.hp=min(player.max,player.hp+2)
   }
   if(mobs.length)checkIncident(0)
   pop(player,run.lethal?(inside()?'灯印 · 闪避与弹药回满':'闪避与弹药回满'):inside()?'灯印 · 回复两心':'护灯 +1',amber);spark(shrine.x,shrine.y-12,amber,22,76)
   sound(540,1320,.42,.09,'triangle')
 }
}
function blocked(a,b){
 const d=dist(a,b)
 for(let i=8;i<d;i+=4)if(wall(a.x+(b.x-a.x)*i/d,a.y+(b.y-a.y)*i/d,3))return true
 return false
}
function generalVolley(a){
 // Preview and release use the same locked angles.
 if(!a.rage)return [-2,-1,0,1,2].map(i=>a.angle+i*.32)
 if(stage%3===1)return [-4,-3,-2,-1,1,2,3,4].map(i=>a.angle+i*.24)
 if(stage%3===2)return Array.from({length:8},(_,i)=>a.angle+i*TAU/8)
 return Array.from({length:10},(_,i)=>a.angle+(i+1)*TAU/11)
}
// Approach from either shoulder, then commit at close range. A blocked
// pursuer keeps its chosen corner until it has cleared the lantern.
function chase(a,dt,d,press=false){
 const dog=a.role==='h',imp=a.role==='i'
 const speed=press?148:(dog?148:imp?112:a.role==='b'?93:a.role==='m'?72:85)+stage*3
 const flank=(dog||imp)&&d>68?a.side*.32:0
 let h=a.angle+flank
 if(a.corner&&(dist(a,a.corner)<6||t>a.corner.until))a.corner=null
 if(!a.corner){
   let post
   for(let j=4;j<=min(d,36);j+=4){
     const x=a.x+cos(h)*j,y=a.y+sin(h)*j
     if(!wall(x,y,7))continue
     post=walls.find(([u,v])=>abs(x-u)<19&&abs(y-v)<15)
     break
   }
   if(post){
     const [x,y]=post
     let best=Infinity
     for(const dx of [-24,24])for(const dy of [-20,20]){
       const o={x:x+dx,y:y+dy,until:t+.62}
       if(beyondArena(o.x,o.y,7)||dist(a,o)<6||blocked(a,o))continue
       const score=dist(a,o)+dist(o,player)+(blocked(o,player)?44:0)
       if(score<best){best=score;a.corner=o}
     }
   }
 }
 if(a.corner)h=angle(a,a.corner)
 walk(a,cos(h),sin(h),speed,dt)
}
// Clear out of a shield bearer's way and avoid synchronized melee tells.
function crowdBusy(a){
 let close=0
 for(const m of mobs)if(m!==a&&m.hp>0&&!m.elite&&m.role!=='m'&&(m.wind||m.lunge)&&dist(m,player)<96){
   if(++close===2)return true
 }
 return false
}
function screenCaster(a,d,dt){
 if(!a.guard||d<50)return false
 const mage=mobs.find(m=>m.hp>0&&m.role==='m'&&dist(m,player)>64&&dist(m,a)<110)
 if(!mage||blocked(a,mage))return false
 const h=angle(mage,player),x=mage.x+cos(h)*42,y=mage.y+sin(h)*42
 if(beyondArena(x,y,8)||wall(x,y,8)||blocked(a,{x,y}))return false
 if(hypot(x-a.x,y-a.y)>8)walk(a,x-a.x,y-a.y,76,dt)
 return true
}
const impReach=31,impArc=1.2
function raiderAI(a,dt,press){
 const p=player,d=dist(a,p),bomb=a.role==='b',mage=a.role==='m'
 if(a.wind){
   a.wind+=dt/(bomb?.95:mage?.91:.4)
   if(a.wind<1)return
   a.wind=0
   if(bomb){
     if(d<46)hurt(1,0,'自爆 · 离开爆炸圈再回身攻击',a)
     if(mode==='play')damage(a.hp,0,'trap',a)
   }else if(mage){
     const o=a.mark
     if(dist(p,o)<33)hurt(1,0,'落咒 · 红圈锁定后走出圈外',a)
     spark(o.x,o.y,violet,23,103);impact(2,.026)
     a.cd=.95
   }else{
     if(d<impReach&&diff(a.angle,angle(a,p))<=impArc&&!blocked(a,p))hurt(1,0,'近身斩 · 敌人抬手时侧闪',a)
     spark(a.x,a.y-8,red,6,68,a.angle)
     a.cd=.58
   }
   return
 }
 a.angle=angle(a,p)
 const lone=mage&&(press||mobs.length===1)
 if(d>(lone?80:mage?224:bomb?35:23)||(!mage||lone)&&blocked(a,p))chase(a,dt,d)
 else if(!a.cd){
   if(!mage&&!bomb&&inside()&&crowdBusy(a)){a.cd=.12;return}
   a.wind=.001
   if(mage)a.mark={x:p.x,y:p.y}
   if(bomb)sound(280,1200,.68,.035,'triangle')
 }else if(mage&&!lone&&d<110)walk(a,-cos(a.angle),-sin(a.angle),55,dt)
}
// Keep the release direction fixed from the first frame of the draw.
const arrowReach=220
function archerStep(a,dt,press){
 if(a.wind){
   a.wind+=dt/.82
   if(a.wind<1)return
   a.wind=0;a.cd=1.55
   shot(a,a.angle,164,false).archer=true
   sound(720,210,.12,.04,'triangle')
   return
 }
 const d=dist(a,player)
 a.angle=angle(a,player)
 if(d>196||blocked(a,player)){chase(a,dt,d);return}
 if(!a.cd&&!crowdBusy(a)){a.wind=.001;return}
 if(!press&&d<84)walk(a,-cos(a.angle),-sin(a.angle),54,dt)
}
function patrol(dt){
 for(const a of mobs){
   if(mode!=='play')return
   if(!a.hp)continue
   a.moving=false
   if(a.impact&&(a.impact.life-=dt)<=0)a.impact=null
   if(a.dream>0)a.dream=max(0,a.dream-dt)
   if(a.stun)continue
   if(inside()&&!a.wind&&!a.lunge){
     for(const b of mobs)if(a!==b&&dist(a,b)<18){
       const h=angle(b,a)
       move(a,cos(h)*dt*48,sin(h)*dt*48)
     }
   }
   if(inside()&&!a.wind&&!a.lunge&&currentRoom().floor.venue){
     const venue=currentRoom().floor.venue,turn=venue.turn(a,player)
     if(turn&&(venue.plan||blocked(a,player))){
       a.angle=angle(a,turn)
       walk(a,turn.x-a.x,turn.y-a.y,a.role==='h'?148:92,dt)
       continue
     }
   }
   if(a.localFoe){
     window.caseFoes.step(a,dt,{player,chase,blocked,hurt,spark,sound,busy:mobs.some(m=>m!==a&&m.localFoe&&m.wind)})
     continue
   }
   // Collapse the last ranged screen without moving a locked attack.
   const press=(a.role==='s'||a.role==='m'||a.elite&&!a.captain)&&
     mobs.length<=3&&inside()&&run.trail.wave===run.trail.waves.length
   if(press&&!a.wind){
     const d=dist(a,player)
     if(d>44||blocked(a,player)){
       a.angle=angle(a,player)
       chase(a,dt,d,true)
       continue
     }
   }
   if(a.role==='s'){archerStep(a,dt,press);continue}
   if(a.role==='w'){window.shadowStep(a,dt,{player,walk,wall,hurt,sound,spark});continue}
   if(a.role&&a.role!=='h'){raiderAI(a,dt,press);continue}
   if(a.captain&&!a.rage&&a.hp<=a.max/2){
     a.rage=true;a.wind=0;a.cd=.15
     spark(a.x,a.y-10,red,28,95);pop(a,'狂化',red)
   }
   const spear=a.lancer&&!a.elite
   if(spear&&a.lunge>0){
     const dx=cos(a.angle),dy=sin(a.angle)
     let remaining=min(a.lunge,dt*(a.role==='h'?418:322))
     while(remaining>0){
       const n=min(remaining,2),x=a.x+n*dx,y=a.y+n*dy
       if(beyondArena(x,y,7)||wall(x,y,7)){a.lunge=0;break}
       a.x=x;a.y=y;a.walk+=n;a.moving=true
       a.lunge-=n;remaining-=n
       if(dist(a,player)<=15&&!blocked(a,player)){
         if(player.dash)perfectDodge()
         if(player.immune)continue
         hurt(1,0,'突刺 · 向枪尖两侧闪避',a);a.lunge=0;break
       }
     }
     if(a.lunge<=0){
       a.stun=a.role==='h'?.26:.48;a.cd=a.role==='h'?.66:1.16
       spark(a.x,a.y,amber,5,44,a.angle+PI)
     }
     continue
   }
   if(a.wind){
     a.wind+=dt/(a.role==='h'?.43:spear?.78:a.captain?.92:a.elite?.72:.54)
     if(a.wind<1)continue
     a.wind=0;a.cd=a.elite?1.38:1.06
     if(spear){
       a.lunge=108;a.vx=a.vy=0
       sound(610,110,.17,.07,'triangle')
     }else if(a.elite){
       if(a.captain&&a.slam){
         if(dist(a,player)<=60&&!blocked(a,player))hurt(1,0,'镇将震地 · 离开红圈或用第三刀打断',a)
         spark(a.x,a.y,amber,35,130)
         impact(2,.04);a.cd=1.15;a.stun=.44
       }else if(a.captain){
         for(const h of generalVolley(a))shot(a,h,a.rage?129:112,false)
         a.cd=a.rage?.75:1.04
       }else for(let j=-1;j<=1;j++)shot(a,a.angle+j*.32,100,false)
       sound(340,110,.16,.06)
     }else{
       spark(a.x,a.y-8,red,8,72,a.angle)
       if(dist(a,player)<32&&!blocked(a,player))hurt(1,0,'近身斩 · 后撤出圈或闪避',a)
     }
     continue
   }
   a.angle=angle(a,player)
   const d=dist(a,player)
   if(inside()&&screenCaster(a,d,dt))continue
   if(inside()&&!a.elite&&(d>(spear?99:25)||blocked(a,player))){
     chase(a,dt,d)
   }else if((a.elite&&d<=164||spear&&d<=99)&&blocked(a,player)){
     // Move out from behind cover before committing to a volley.
     if(!a.flank)a.flank=a.y>150?1:-1
     const x=a.x,y=a.y
     walk(a,-sin(a.angle)*a.flank,cos(a.angle)*a.flank,58,dt)
     if(hypot(x-a.x,y-a.y)<dt*10)a.flank*=-1
   }else if(d>(a.elite?164:spear?99:25)){
     const x=a.x,y=a.y
     walk(a,cos(a.angle),sin(a.angle),a.elite?39:54+stage*6,dt)
     if(hypot(x-a.x,y-a.y)<dt*9)walk(a,-sin(a.angle),cos(a.angle),45,dt)
   }else if(!a.cd){
     if(inside()&&!a.elite&&crowdBusy(a)){a.cd=.12;continue}
     if(a.captain)a.slam=d<52&&!a.slam
     a.wind=.001
   }
   for(const b of inside()?[player]:[player,...mobs])if(a!==b&&dist(a,b)<20){
     const h=angle(b,a)
     move(a,cos(h)*dt*68,sin(h)*dt*68)
   }
 }
}
// The verdict owns input until it resolves. Freeze cooldowns, projectiles,
// gear procs and the encounter clock just as for the room taboos.
function domainStep(dt,cmd=input()){
 const a=enemy,p=player,q=a.fury.trial
 queued={}
 const moving=cmd.x||cmd.y
 if(moving)p.angle=atan2(cmd.y,cmd.x)
 if(!q.done&&cmd.evade&&!q.evading){
   q.dashTime=.155;q.heading=moving?p.angle:angle(p,a)+PI
   keys.delete('Space')
 }
 q.evading=cmd.evade
 if(q.dashTime>0){
   walk(p,cos(q.heading),sin(q.heading),360,dt)
   q.dashTime-=dt;p.dash=max(0,q.dashTime/.155)
 }else walk(p,cmd.x,cmd.y,122,dt)
 if(q.effect&&(q.effect.age+=dt)>.22)q.effect=null
 if(!q.done&&(cmd.cut&&!q.cutting||cmd.shoot&&!q.shooting)){
   q.effect={from:{x:p.x,y:p.y-9},to:{x:a.x,y:a.y-19},shot:!!cmd.shoot,age:0}
   const h=moving?p.angle:angle(p,a)
   const r=cmd.cut?22:36
   spark(p.x+cos(h)*r,p.y-9+sin(h)*r,cmd.cut?amber:cyan,10,57,h)
 }
 q.cutting=cmd.cut;q.shooting=cmd.shoot
 q.tick(dt,cmd,{sound,spark,signal:audio.signal})
 if(!q.done&&!q.failed)return
 if(q.done&&(q.effect||q.dashTime>0)){
   if(!q.resolving)q.resolving=.22
   q.resolving-=dt
   if(q.resolving>0)return
 }
 const charged=a.fury.reprise&&a.poise>=a.limit
 a.domainAt=t+16
 a.poise=0
 a.fury=null;p.dash=0;p.moving=false
 if(run.training?.replay?.domain){
   run.training.reason=q.failed?q.reason:'已破解鬼蜮'
   mode=q.failed?'lost':'won';keys.clear();pointers.clear()
   sound(q.failed?165:640,q.failed?32:1280,.32,.08)
   return
 }
 if(q.failed){
   const reason=q.law.name+' · '+q.reason
   if(run.training){run.training.reason=reason;if(!run.training.safe)run.training.taken+=p.hp}
   p.harmed=true;flash=.46;spark(p.x,p.y-12,red,28,105)
   sound(165,32,.46,.12,'triangle')
   if(!run.training?.safe){
     if((run.explore||run.tower)&&run.domainStart)run.tabooDeath={name:q.law.name,tip:q.reason,domain:run.domainStart}
     run.deathTip='鬼蜮必死 · '+reason
     p.hp=0;defeat();return
   }
   pop(p,'触禁 · '+q.reason,red)
 }else{
   kit.verdict=t+(charged?2.16:1.56)
   kit.verdictPower=charged?108:72
   resonance('seal',a,a.formArt.color)
   pop(a,charged?'破蜮 · 破势':'破蜮',amber)
   if(charged)p.breaks++
   sound(0,0,.31,.09,'noise',3450)
   sound(640,1280,.42,.062);sound(961,969,.75,.045,'sine',0,.09)
 }
 p.immune=max(p.immune,.6)
 opening(a,q.done?(charged?2.16:1.56):.35)
 nextHazard=t+1.65
}
function physics(dt){
 // Freeze attack clocks and delayed effects together during the countdown.
 if(enemy.taboo)return tabooStep(dt)
 if(enemy.fury?.trial)return domainStep(dt)
 t+=dt
 burst.update(dt);shock.update(dt)
 for(const a of [player,...targets()]){
   for(const k of ['hit','cd','stun','immune'])a[k]=max(0,a[k]-dt*(k==='hit'?7:k==='cd'&&run.lethal&&a!==player?1.4:1))
   if(a.reel)a.reel=max(0,a.reel-dt)
   move(a,a.vx*dt,a.vy*dt);a.vx*=Math.exp(-10*dt);a.vy*=Math.exp(-10*dt)
 }
 light(dt)
 if(enemy.taboo)return
 if(arrival&&t>=arrival){
   arrival=0;nextHazard=t+1.65
   beginIntro()
   spark(enemy.x,enemy.y-12,violet,26,103)
   sound(130,330,.35,.09,'triangle')
 }
 if(mode!=='play')return
 recover(dt)
 if(!player.stun&&queued.burst>t){
   queued.burst=0
   if(burst.ready){
     if(burst.activate(player,arrival?[]:targets(),bullets,(a,n)=>damage(n,angle(player,a),'burst',a))){
       impact(4,.065);sound(260,1420,.32,.08,'triangle')
     }else pop(player,'靠近敌人或鬼火',amber)
   }
   if(mode!=='play'||enemy.taboo)return
 }
 if(!player.stun)control(dt)
 if(mode!=='play'||enemy.taboo)return
 if(mode==='play'&&!enemy.taboo&&run.trail?.levels.size)kit.spirits?.update(dt,player)
 if(inside()&&'迹土雪'.includes(currentRoom().scene.ground))window.recordCaseStep(currentRoom(),player,t)
 if(mode==='play'&&!enemy.taboo)updateAftercut()
 if(mode==='play'&&!enemy.taboo)kit.rush.update(dt,wall,(m,h)=>{
   if(!mobs.includes(m)||enemy.taboo)return
   damage(20,h,'relic',m,0,'撞阵')
   if(m.hp&&!m.elite&&m.role!=='b'){
     m.wind=m.lunge=0;m.stun=max(m.stun,.23)
     m.vx=cos(h)*158;m.vy=sin(h)*158
   }
   window.hitFX?.add(m.x,m.y-12,h,'finisher',amber)
 })
 if(mode==='play'&&!arrival&&!enemy.taboo)updateKit(dt)
 if(mode!=='play'||arrival||enemy.taboo)return
 const pack=crowd()
 if(pack&&(pack.chains.length||pack.rings.length))hordeEffects()
 if(inside()&&mobs.length){
   const hooks={player,mobs,hurt,hit:(a,n)=>damage(n,0,'trap',a,0,'terrain')}
   run.trail.terrain.update(dt,{...hooks,hurt(...args){
     const before=player.aftercut
     hurt(...args)
     return !before&&!!player.aftercut
   }})
   if(mode==='play'&&mobs.length)run.trail.fire?.update(dt,{...hooks,mobs})
   if(mode==='play'&&mobs.length&&run.trail.spikes)run.trail.spikes.update(dt,{...hooks,mobs})
 }
 if(mode!=='play'||enemy.taboo)return
 if(inside()&&(advanceTrail()||!mobs.length))return
 if(mobs.length)patrol(dt)
 else boss(dt)
 if(enemy.fury?.trial)return
 if(mode!=='play'||freeRoom())return
 if(!mobs.length&&!(enemy.wind&&enemy.weaponMove)&&!enemy.venue?.scripted&&!enemy.fury&&!enemy.strike&&!enemy.shift&&!enemy.opening){
   if(special)special.update(dt,{player,enemy,shot,hurt,spark,sound,wall})
   else traps()
 }
 if(mode!=='play')return
 const d=dist(player,enemy)
 if(!mobs.length&&d<20&&!player.dash&&!enemy.dash&&!enemy.strike&&!enemy.shift){
   const a=angle(player,enemy)
   move(player,cos(a)*(d-20)*.6,sin(a)*(d-20)*.6)
   if(!enemy.fury&&!enemy.weaponMove)move(enemy,cos(a)*(20-d)*.4,sin(a)*(20-d)*.4)
 }
 for(const b of bullets){
   if(arrival||mode!=='play'||enemy.taboo||inside()&&!mobs.length)break
   if(b.dead)continue
   b.age+=dt
   if(b.riteOrb&&(b.riteOrb!==enemy.strike||b.age>.65)){
     b.dead=true;spark(b.x,b.y-11,cyan,6,49);continue
   }
   b.x+=cos(b.a)*b.v*dt;b.y+=sin(b.a)*b.v*dt
   if(beyondArena(b.x,b.y,-3)||wall(b.x,b.y,2)||b.age>5||(b.archer&&!b.good&&10+b.age*b.v>arrowReach)){
     b.dead=true;spark(b.x,b.y-11,b.good?cyan:violet,5,48);continue
   }
   if(b.good){
     const foe=nearest(b)
     if(!arrival&&!foe.shift&&!(foe.lift>12)&&dist(b,foe)<(foe===enemy?bossBuild(foe).radius:13)){
       b.dead=true
       // Only the primary projectile builds charge. Splinters and the return
       // strike itself must not feed it or create chains in a packed room.
       if(b.lance&&b.age*b.v>=72){
         kit.longHits=(kit.longHits||0)+1
         if(kit.longHits%2===0)primeSpear()
       }
       if(b.kindled)kit.bursts.push({source:'借火还阳',x:foe.x,y:foe.y,at:t+.08,r:72,n:24})
       if(b.spirit==='弹雨符')kit.spirits?.jump(foe)
       if(b.spirit)damage(foe===enemy?4:8,b.a,'relic',foe,0,b.spirit)
       else damage(b.reflect?b.power:arm.shot,b.a,b.reflect?'reflect':'shot',foe,0,b.petal?'白事纸扇':undefined)
     }
   }else if(player.swing>.09&&player.swing<.78&&inGuard(b,player.angle,player.combo===3)){
     b.a=angle(b,nearest(b));b.v=294;b.good=b.reflect=true
     if(mobs.length)checkIncident(2)
     window.hitFX?.add(b.x,b.y-11,b.a,'parry',cyan)
     parry()
     if((b.riteOrb&&b.riteOrb===enemy.strike)||(b.omen&&b.omen===enemy.strike&&++b.omen.reflected===2)){
       const broken=enemy.strike
       if(broken.rite){
         broken.reflected=1
         shock.start(b.x,b.y,cyan)
         impact(2.4,.058)
       }
       for(const o of bullets)if(!o.good&&o.omen===broken)o.dead=true
       b.riteOrb=null;b.tint=cyan
       enemy.strike=null;opening(enemy,1.16)
       window.hitFX?.add(enemy.x,enemy.y-12,b.a,'break',cyan)
       sound(1680,180,.25,.08,'triangle')
       pop(enemy,'反噬',cyan)
     }
     b.power=player.reflections++?5:bonus('fan')?86:32
     spark(b.x,b.y-10,cyan,8,108)
     if(player.reflections===1&&owns(0)){
       shot(player,angle(player,nearest(player)),325,true)
       Object.assign(bullets.at(-1),{reflect:true,power:24})
       sound(2130,810,.22,.055,'triangle')
     }
     if(player.reflections===1){pop(player,'弹反',cyan);sound(1600,780,.21,.09)}
   }else if(!b.riteOrb&&dist(b,player)<10){
     if(player.dash){
       perfectDodge()
       if(player.aftercut&&!player.aftercut.spent&&t<=player.dodgeUntil){
         b.dead=true;player.aftercut.shards++
       }
     }
     else{b.dead=true;hurt(1,0,(b.weapon||'鬼火')+' · 迎着来弹挥刀弹反或侧闪',b)}
   }
 }
 bullets=bullets.filter(b=>!b.dead)
}
function warning(a){
 if(a.strike?.kind==='X')return apparitions.paint(a,anim)
 if(a.strike)return strikeWarning(a)
 if(a.shift>0&&a.dest){
   if(a.depart){window.spiritArt.shift(g,a);return}
   const {x,y}=a.dest
   arc(x,y,17+19*a.shift,0,TAU,violet)
   arc(x,y,15,0,TAU,white)
   glow(x,y,35,'#a568ff80');return
 }
 if(!a.wind)return
 const x=a.weaponMove?.origin.x??a.x,y=a.weaponMove?.origin.y??a.y,d=a.angle,p=a.wind,hot=p>.74,c=hot?amber:red
 if(a.art==='法器'&&a.weaponMove){
   const pose=a.weaponMove.pose
   g.save();clipArena()
   // Fade in the next prop only after the previous strike clears.
   if(a.weaponMove.index)g.globalAlpha*=clamp((p-.32)*4,0,1)
   window.caseAct(g,a.formArt.id,pose.x,pose.y,pose.h,p-1,a.weaponMove.index)
   g.restore()
 }
 if(a.art==='法器'&&a.weaponMove?.beat.zones){
   g.save();clipArena()
   drawMarks(a.weaponMove.beat.zones,p,c,hot?'#ff932342':'#f5404933')
   g.restore();return
 }
 if(a.art==='冲锋'){
   const dx=cos(d),dy=sin(d),r=23
   let length=0
   for(let i=2;i<=(run.realm?.speed?218:136);i+=2){
     const X=x+dx*i,Y=y+dy*i
     if(beyondArena(X,Y,10)||wall(X,Y,10))break
     length=i
   }
   const X=x+dx*length,Y=y+dy*length
   // Swept collision disc, including both round ends.
   for(let j=-r;j<=r;j++){
     const cap=Math.sqrt(r*r-j*j),u=x-dy*j,v=y+dx*j
     line(u-dx*cap,v-dy*cap,u+dx*(length+cap),v+dy*(length+cap),hot?'#ff93232a':'#f5404920')
   }
   arc(x,y,r,d+PI/2,d+PI*1.5,c)
   arc(X,Y,r,d-PI/2,d+PI/2,c)
   for(const side of [-1,1]){
     const u=-dy*side,v=dx*side
     line(x+u*r,y+v*r,X+u*r,Y+v*r,c)
     for(let i=15;i<=length;i+=19){
       const U=x+i*dx,V=y+i*dy
       line(U-6*dx+u*7,V-6*dy+v*7,U,V,i<=p*length?(hot?white:c):'#ff948374')
     }
   }
   return
 }
 if(a.art==='横扫'){
   const reach=sweepRadius(a)
   oval(x,y,reach,reach,hot?'#ff7b2a2d':'#da283e20')
   arc(x,y,reach,0,TAU,c)
   arc(x,y,reach-3,-PI/2,-PI/2+TAU*p,hot?white:c)
   for(let i=0;i<8;i++){
     const h=i*PI/4
     line(x+cos(h)*(reach-8),y+sin(h)*(reach-8),x+cos(h)*reach,y+sin(h)*reach,c)
   }
   return
 }
 for(const {h,v} of a.weaponMove?.beat.rays||a.volley||window.bossBehavior.volley(null,a)){
   const L=round(v*.7)
   const dx=cos(h),dy=sin(h)
   for(let m=10;m<=L;m+=2){
     const X=x+dx*m,Y=y+dy*m
     if(beyondArena(X,Y,-3)||wall(X,Y,2))break
     if(m%6===4)px(X,Y-11,2,2,hot&&v>=125&&m>L-6?white:m<=L*p?c:'#ff988888')
   }
 }
}
function weaponStyle(){return window.weaponMotion.styleOf(run.loot.main?.kind)}
function weaponColor(){
 const id=run.loot.main?.kind
 return window.bossArms[bonus('bossArt')-1]?.color||(id?window.gearColor(id):arm.color)
}
const weapon=window.createWeaponPainter({g,px,line,arc,ink,amber,white,cyan,red,violet,roomStat,bonus,weaponColor,
 state:()=>({anim,t,kit,run,weaponIndex,arm,collection})})
function unit(a){
 const h=a===player
 if(!a.hp)return
 if(!h&&a.strike?.landing&&a.strike.form!=='sky'&&a.lift)return
 if(a.shift>0)g.globalAlpha=.35+.25*sin(anim*24)
 const build=h?null:bossBuild(a)
 oval(a.x,a.y,h?11:build.radius,h?4:5*build.w,'#080b1eb0')
 if(h&&a.frenzy>t){
   glow(a.x,a.y-13,26,'#ff842a99')
   for(let i=0;i<8;i++)px(a.x+sin(i*17+t*5)*13,a.y-((i*11+t*55)%34),2,3,i%2?amber:white)
 }
 if(a.immune>.26&&a.hit===0&&Math.floor(t*13)%2)g.globalAlpha=.48
 if(!h){
   g.save()
   const flying=a.strike?.form==='sky'&&a.lift
   window.bossAspects.transform(g,a,build)
   // Leave the hero and floor warnings visible behind broad silhouettes.
   const dy=a.y-player.y
   if(dy>0&&dy<50*build.h&&abs(a.x-player.x)<29*build.w)g.globalAlpha*=.46
   if(flying)apparitions.wings(a)
   window.spiritArt.regalia(g,a,anim)
   const {aura,color:c=bossColors[stage]}=chapter()
   if(aura)drawHaunt(a,aura,chapter().color||(aura==='silk'?'#ed3953':c))
 }
 if(a.lastStand)glow(a.x,a.y-16,31+3*sin(t*10),'#ff382e66')
 const behind=sin(a.angle)<-.21&&!a.swing
 const pose=window.cutPose(a,h?weaponStyle():undefined)
 if(h&&behind)weapon(a,pose)
 drawFighter(g,a,anim,pose)
 if(h&&!behind)weapon(a,pose)
 if(!h){
   g.restore()
   window.bossAspects.armament(g,a,build,window.bossArms[a.formArt.id],anim)
 }
 g.globalAlpha=1
 if(!h&&(a.dash||a.opening>0))arc(a.x,a.y-12,24,0,TAU,cyan)
 if(a.stun){
   for(let i=0;i<3;i++)px(a.x+cos(anim*8+i*TAU/3)*12,a.y-43+sin(anim*8+i*TAU/3)*3,3,2,amber)
 }
 if(mode==='ready'&&h){
   const x=a.x,y=a.y-42+sin(anim*3)*1.5
   for(let i=0;i<5;i++)px(x-5+i,y+i,11-2*i,1,cyan)
 }
}
function minion(a){
 const x=a.x,y=a.y,w=a.elite?24:17,Y=y-(a.captain?39:a.elite?36:28)
 oval(x,y,10,4,'#07101daa')
 if(a.captain){
   const c=a.rage?red:amber
   glow(x,y-16,26,c+'48')
   for(let i=0;i<8;i++){
     const h=i*PI/4+anim*(a.rage?2:.7)
     line(x+16*cos(h),y+7*sin(h),x+21*cos(h),y+10*sin(h),c,2)
   }
 }
 window.drawRecoil(g,a,anim)
 if(a.guard){
   const h=a.angle
   arc(x,y-7,15,h-1.32,h+1.32,'#152c3f',4)
   arc(x,y-7,15,h-1.32,h+1.32,cyan,2)
   for(let i=0;i<a.guard;i++)px(x-6+5*i,Y-5,4,2,cyan)
 }
 if(a.role==='i'||a.role&&a.hp===a.max)return
 px(x-w/2-1,Y-1,w+2,4,ink)
 px(x-w/2,Y,round(w*a.hp/a.max),2,a.elite?amber:red)
}
function encounter(){
 if(inside())trailScene()
 if(crowd())for(const o of crowd().rings){
   const k=clamp((t-o.at)/.32,0,1),r=o.r*(1-(1-k)**3)
   g.save();g.globalAlpha=1-k
   glow(o.x,o.y,o.r,o.c+'99')
   arc(o.x,o.y,r,0,TAU,o.c,3)
   arc(o.x,o.y,r*.84,0,TAU,white,1)
   g.restore()
 }
 if(!inside()&&!run.training&&!enemy.fury?.domain)drawShrine(g,anim,stage,shrine.x,shrine.y,shrine.progress,shrine.lit)
 if(player.shield||player.wards){
   arc(player.x,player.y-12,19,0,TAU,'#ffce7177')
   arc(player.x,player.y-12,19,anim*3,anim*3+1,amber)
 }
 if(arrival){
   arc(enemy.x,enemy.y,21+(arrival-t)*12,0,TAU,violet)
   glow(enemy.x,enemy.y-12,32,'#d573ff85')
 }else if(!mobs.length&&!inside())warning(enemy)
 for(const a of mobs)if(a.localFoe&&(a.wind||a.impact))window.caseFoes.warn(g,a)
 for(const a of mobs)if(a.wind&&!a.localFoe){
   if(a.role==='s'){
     const dx=cos(a.angle),dy=sin(a.angle)
     for(let i=10;i<=arrowReach;i+=5){
       const x=a.x+i*dx,y=a.y+i*dy
       if(wall(x,y,2))break
       if(i%10===0)line(x,y,x+dx*4,y+dy*4,i<=arrowReach*a.wind?amber:'#ff674e99',1)
     }
     arc(a.x,a.y-12,16,-PI/2,TAU*a.wind-PI/2,amber,2)
     continue
   }
   if(a.role==='w'){window.shadowWarn(g,a,anim);continue}
   if(a.lancer&&!a.elite){
     const dx=cos(a.angle),dy=sin(a.angle)
     let len=0
     for(let i=1;i<=108;i++){
       const x=a.x+i*dx,y=a.y+i*dy
       if(beyondArena(x,y,7)||wall(x,y,7))break
       len=i
     }
     const c=a.wind>.72?amber:red
     g.save();g.translate(round(a.x),round(a.y));g.rotate(a.angle)
     px(0,-15,len,30,'#ff68432b')
     for(const side of [-1,1]){
       px(0,15*side,len,1,c)
       px(0,15*side,round(len*a.wind),1,white)
       for(let i=15;i<=len;i+=18)line(i-6,side*5,i,0,i<=len*a.wind?white:c,2)
     }
     arc(len,0,15,-PI/2,PI/2,c)
     g.restore()
   }else if(a.role==='m'||a.role==='b'){
     const mage=a.role==='m',o=mage?a.mark:a,r=mage?33:46,c=mage?violet:amber
     oval(o.x,o.y,r,r,mage?'#b25bff39':'#ff5e2544')
     arc(o.x,o.y,r,0,TAU,c,2)
     arc(o.x,o.y,r*(1-a.wind),0,TAU,white)
     if(mage){
       const k=a.wind
       const x=a.x+(o.x-a.x)*k,y=a.y-23+(o.y-a.y+23)*k-48*sin(k*PI)
       glow(x,y,13,'#e794ffaf');oval(x,y,4,4,violet);oval(x,y,2,2,white)
     }
   }else if(a.role==='i'){
     const c=a.wind>.65?white:red
     arc(a.x,a.y,impReach,a.angle-impArc,a.angle+impArc,c,2)
     for(const h of [a.angle-impArc,a.angle+impArc])line(a.x,a.y,a.x+impReach*cos(h),a.y+impReach*sin(h),c)
   }else if(!a.elite){
     oval(a.x,a.y,32,32,'#ff47452a')
     arc(a.x,a.y,32,0,TAU,red);arc(a.x,a.y,32*a.wind,0,TAU,amber)
   }else if(a.captain&&a.slam){
     oval(a.x,a.y,60,60,'#ff50373d')
     arc(a.x,a.y,60,0,TAU,red,2)
     arc(a.x,a.y,60*a.wind,0,TAU,amber,2)
   }else for(const h of a.captain?generalVolley(a):[a.angle-.32,a.angle,a.angle+.32]){
     for(let i=12;i<104;i+=5)px(a.x+i*cos(h),a.y-10+i*sin(h),2,2,a.wind>.7?amber:red)
   }
 }
}
// Decorative particles stay behind the silhouette, clear of warning zones.
function drawHaunt(a,kind,color){
 const x=a.x,y=a.y
 if(kind==='rain'){
   // Rain falls only around the temple visitor.
   for(let j=0;j<18;j++){
     const f=(t*1.6+j*.381)%1
     px(x+(j*17%47)-21-f*5,y-43+f*39,1,4,'#abd9f79c')
   }
 }else if(kind==='paper'){
   for(let j=0;j<7;j++){
     const f=(t*.45+j/7)%1,d=j*2.4+f*3
     const X=x+cos(d)*26,Y=y-5-38*f,w=2+round(abs(sin(d*3))*3)
     px(X,Y,w,6,'#f5e3bad9')
     px(X+Math.floor(w/2),Y+1,1,3,'#982a30')
   }
 }else if(kind==='eyes'){
   for(let j=0;j<5;j++){
     const d=PI*(j/4-1),X=x+cos(d)*20,Y=y-17+sin(d)*22+sin(t*2+j)*2
     const open=sin(t*3+j*5)>.87?0:2
     oval(X,Y,6,4,'#100c21cc')
     px(X-5,Y,11,1,'#dc465b')
     if(open){
       px(X-3,Y-1,7,3,'#ffdfbe')
       px(X-1,Y-2,3,5,'#be1839')
       px(X,Y-1,1,3,'#160d20')
       px(X-1,Y-1,1,1,'#fff7cb')
     }
   }
 }else if(kind==='shade'){
   for(const d of [-1,1]){
     const off=d*(12+sin(t*4)*5)
     oval(x+off,y-14,8,12,'#140e29a8')
     oval(x+off,y-27,6,6,'#140e29b8')
     px(x+off-3,y-27,6,1,color)
   }
 }else if(kind==='silk'){
   for(const d of [-1,1])for(let i=0;i<23;i++){
     const f=i/22
     px(x+d*(9+i)+4*sin(t*6-f*6),y-27+18*f+4*sin(t*6+f*5),2,3,i%7?color+'bf':'#ffdec4aa')
   }
 }else{
   const mist=kind==='mist'
   for(let j=0;j<16;j++){
     const f=(t*(mist?.37:.58)+j*.381)%1
     const X=x+cos(j*7+f*2)*(14+f*9),Y=y-2-f*(mist?25:43)
     oval(X,Y,3+f*3,2+f*3,mist?'#80ede835':'#07041385')
     if(j%3===0)px(X,Y,2,2,color)
   }
 }
}
function paintCrossing(a){
 const {previous,dx,dy,sx,sy,x,y,age,duration}=a.crossing
 // Draw the half of the previous hall behind the threshold. Its camera
 // follows the same scroll as the new hall until it leaves the viewport.
 const X=x+dx*5,Y=y+dy*5
 g.save()
 g.beginPath()
 g.rect(dx?X:camera()-16,dy?Y:cameraY()-16,dx?-dx*560:512,dy?-dy*340:302)
 g.clip()
 g.globalAlpha=clamp((duration-age)/.09,0,1)
 g.translate(sx,sy)
 window.paintHall(g,anim,stage,previous,a.rooms,camera()-sx,cameraY()-sy)
 if(previous.suspended)for(const m of previous.suspended.mobs)minion(m)
 g.restore()
}
// Pool of reflected light anchored to the floor, beneath hazards and actors.
function castLight(x,y,r,c,strength){
 if(strength<=0)return
 g.save();g.translate(x,y);g.scale(1,.51)
 g.globalCompositeOperation='lighter';g.globalAlpha=strength
 window.combatInk.halo(g,0,0,r,c)
 g.restore()
}
function stageLight(){
 const p=player,m=enemy.strike
 if(p.swing||p.dash){
   const d=window.cutPose(p,weaponStyle())?.d??p.angle
   const c=p.dash?cyan:p.frenzy>t?'#ff8036':weaponColor()
   castLight(p.x+cos(d)*18,p.y+sin(d)*12,p.combo===3?92:68,c,p.dash?.52:.74*sin(PI*p.swing))
 }
 if(m?.beat){
   const o=m.beat,f=clamp((m.age-o.start)/(o.at-o.start),0,1)
   const c=o.ready?cyan:m.color
   castLight(enemy.x,enemy.y,102,c,o.hit?.72:f*.61)
   if(o.type==='light')castLight(o.x,o.y,84,cyan,.58)
   if(o.hit)return
   const dir=cos(enemy.angle)<0?-1:1
   const build=bossBuild(enemy)
   const x=enemy.x+dir*build.w*(15+3*f*(2-f)),y=enemy.y-build.h*(16+19*f*(2-f))
   glow(x,y,18+22*f,c+'97')
   for(let j=0;j<10;j++){
     const k=(j*.1+m.age*1.25)%1,h=j*2.4+m.age*3,r=(1-k)*42
     line(x+r*cos(h),y+r*sin(h),x+(r+4)*cos(h-.08),y+(r+4)*sin(h-.08),j%3?c:white,1)
   }
 }
}
function soundscape(){
 const b=enemy,law=b?.fury?.trial
 const key=mode==='play'?law||b.taboo?'law':b.fury?.domain?'domain':
   inside()||arrival||mobs.length||run.training&&!run.training.boss?'fight':'boss':
   mode==='ready'?'home':['journey','casefile','training','loadout','story'].includes(mode)?'map':''
 audio.tick(key,b?.formArt?.id,law,b?.rage)
}
function render(dt){
 soundscape()
 if(mode==='casefile'){
   journey.render(0,anim,true)
   u.clearRect(0,0,480,270)
   journey.book.draw(run.casePage)
   return
 }
 if(mode==='training'||mode==='loadout'){
   journey.render(0,anim,true)
   u.clearRect(0,0,480,270)
   box(0,0,480,270,'#030918bb')
   if(mode==='training')training.draw(anim)
   else planner.draw(anim)
   return
 }
 if(mode==='journey'){u.clearRect(0,0,480,270);journey.render(dt,anim);if(!saved){box(121,32,238,19,'#271627f7');text(saveWarning(),240,42,9,red)}return}
 if(menuOpen()){
   window.titleScene(g,anim,page==='tower'||page==='restartTower'?profile.tower:null,planner.current().find(id=>lootSlot(id)==='主武器'))
   u.clearRect(0,0,480,270)
   if(page==='records')recordCard()
   else if(page==='help')helpCard()
   else window.paintMenu(u,anim,menuData())
   return
 }
 g.save()
 g.fillStyle=ink;g.fillRect(0,0,480,270)
 if(!steady)g.translate(round(shake*sin(anim*156)),round(shake*cos(anim*119)*.63))
 if(run.trail)g.translate(-camera(),-cameraY())
 if(enemy.venue){
   window.paintVenue(g,enemy.venue,anim)
 }else if(enemy.arena){
   g.save();g.translate(240,151);g.scale(1.09,1.16);g.translate(-240,-151)
   const scene=run.training&&!run.training.boss?null:window.caseRooms[run.chapterId]
   paintRoom(g,anim,mode==='won',false,stage,scene?[]:arenaLayout())
   if(scene)window.paintStoryRoom(g,scene,anim,arenaLayout(),null,{x:240+(player.x-240)/1.09,y:151+(player.y-151)/1.16},enemy.court)
   g.restore()
 }else if(run.trail){
   const a=run.trail,r=currentRoom()
   window.paintHall(g,anim,stage,r,a.rooms,camera(),cameraY(),player)
 }else paintRoom(g,anim,mode==='won',false,stage,walls)
 if(run.trail?.crossing)paintCrossing(run.trail)
 if(mode==='intro'){
   g.restore();u.clearRect(0,0,480,270)
   window.paintIntro(u,introTime,stage,touch,chapter(),introCase(),enemy.formArt);return
 }
 if(mode==='story'||mode==='fork'||mode==='relic'){
   g.restore();u.clearRect(0,0,480,270)
   if(mode==='story')window.paintStory(u,story.time,story.scene,touch)

   else pathCard()
   return
 }
 stageLight()
 if(enemy.domain&&!enemy.taboo&&!enemy.shift&&enemy.hp&&!inside()){
   if(enemy.fury?.domain)enemy.fury.room(g,anim)
   else{g.save();clipArena();enemy.domain.ground(g,anim);g.restore()}
 }
 const trace=kit.weaponTrace
 if(trace&&t-trace.at<.35&&!enemy.taboo&&!enemy.shift&&!enemy.fury){
   g.save();clipArena()
   const k=(t-trace.at)/.35
   if(trace.zones)window.attackArt.impact(g,trace,k)
   const {x,y,h}=trace.pose
   window.caseAct(g,trace.id,x,y,h,k,trace.beat)
   g.restore()
 }
 drawHazard()
 shock.draw(g)
 drawLightning()
 kit.rush.draw(g)
 drawKit()
 if(!enemy.taboo&&run.trail?.levels.size)kit.spirits?.draw(g,player)
 if(inside()&&mobs.length&&!enemy.taboo){
   run.trail.fire?.draw(g)
   run.trail.spikes?.draw(g)
   run.trail.terrain.draw(g)
 }

 if(!inside()&&!mobs.length&&!arrival&&enemy.hp){
   special?.draw(g,anim)
   if(enemy.fury){
     g.save();clipArena()
     enemy.fury.draw(g,anim)
     g.restore()
   }
 }
 if(enemy.taboo){if(inside())trailScene();tabooPlay.draw(enemy.taboo,player,anim)}
 else encounter()
 drawAftercut()
 drawResonance()
 drawGearFlash(kit.mainFlash,35)
 drawGearFlash(kit.subFlash,15)
 for(const e of echoes){
   g.globalAlpha=.36*e.life/.16
   g.save()
   if(e.kind==='boss'&&e.formArt)window.bossAspects.transform(g,e,bossBuild(e))
   drawFighter(g,e,anim);g.restore();g.globalAlpha=1
 }
 for(const a of [player,...(arrival?[]:targets())].sort((a,b)=>a.y-b.y))a.kind==='minion'?minion(a):unit(a)
 if(!enemy.taboo&&!inside()&&!arrival&&enemy.hp)enemy.fury?.signs?.(g,anim)
 if(enemy.taboo?.stream)tabooPlay.flame(enemy.taboo,anim)
 const ready=!player.stun&&!player.dash&&!player.swing&&!player.cd
 const spin=player.combo===2&&t-player.lastCut<.72
 const target=aimTarget()
 const facing=ready?guardFacing(player,target,angle(player,target)):0
 for(const b of bullets){
   const x=b.x,y=b.y-11,c=b.good?b.reflect?amber:cyan:'#ff5fa0'
   glow(x,y,b.good?13:10,(b.tint||c)+'88')
   if(b.petal){
     const a=anim*23+b.a
     line(x-5*cos(a),y-5*sin(a),x+5*cos(a),y+5*sin(a),'#ff819f',4)
     line(x,y,x+5*cos(a),y+5*sin(a),white,2)
   }else if(b.good){
     g.save();g.translate(x,y);g.rotate(b.a);g.scale(.76,.76)
     window.combatInk.dart(g,0,b.tint||c)
     g.restore()
   }else{
     if(b.weaponId!=null)window.attackArt.missile(g,b,x,y)
     else if(enemy.rage&&!mobs.length&&!inside())window.spiritArt.trail(g,enemy.formArt,x,y,b.a,anim)
     if(ready&&inGuard(b,facing,spin)){
       for(let i=0;i<4;i++){
         const a=i*PI/2
         arc(x,y,8,a-.48,a+.48,cyan)
       }
     }
     if(b.archer){
       g.save();g.translate(x,y);g.rotate(b.a)
       px(-15,-1,18,3,ink);px(-14,0,17,1,amber)
       for(const side of [-1,1]){
         line(-11,0,-15,side*3,c,2)
         line(4,0,-2,side*3,white,2)
       }
       g.restore()
       continue
     }
     if(b.riteOrb){
       for(let i=0;i<3;i++){
         const h=b.a+PI+(i-1)*.34
         line(x,y,x+cos(h)*(i===1?17:11),y+sin(h)*(i===1?17:11),cyan,2)
       }
       arc(x,y,6,0,TAU,white)
     }
     oval(x,y,5,5,ink);oval(x,y,4,4,b.tint||c);oval(x,y,2,2,white)
   }
 }
 for(const p of bits){
   const k=p.life/p.max
   g.globalAlpha=min(1,k*2)
   if(p.artId!=null)window.attackArt.debris(g,p,k,window.bossArms[p.artId].color)
   else line(p.x,p.y,p.x-p.vx*k*.044,p.y-p.vy*k*.044,p.c,k>.8?2:1)
 }
 g.globalAlpha=1
 if(!enemy.fury?.trial)burst.draw(g)
 window.hitFX?.draw(g,fxTime)
 if(!inside()&&!mobs.length&&!arrival&&(enemy.strike||enemy.wind&&enemy.weaponMove)){
   g.save();clipArena();dangerEdge(enemy);g.restore()
 }
 g.restore()
 u.clearRect(0,0,480,270)
 if(flash>0){u.fillStyle='rgba(244,41,67,'+flash*.6+')';u.fillRect(0,0,480,270)}
 if(!enemy.taboo&&!enemy.fury?.trial&&mode==='play')combatText()
 ui()
}
const controls=[[433,211,27,'斩','cut',amber],[373,222,21,'射','shot',cyan],[432,147,22,'闪','evade','#9ce8ff']]
const stickTravel=21
function usableControl(key){
 if(enemy.taboo)return enemy.taboo.action&&key!=='evade'
 return !freeRoom()||key==='evade'
}
function combatButton(x,y,pad){
 return controls.find(([a,b,r])=>hypot(a-x,b-y)<=r+pad)?.[4]
}
function queueCombat(action){
 if(action==='evade'){
   const {x,y}=movementInput()
   queued.direction=x||y?atan2(y,x):null
 }else if(action==='cut'||action==='shot'){
   queued[action==='cut'?'shot':'cut']=0
 }
 queued[action]=t+(action==='evade'?.16:.19)
}
function moveTouch(p,x,y){
 if(p.action==='stick'){
   // Limit thumb travel so reversing never requires crossing the initial touch point.
   const dx=x-p.sx,dy=y-p.sy,d=hypot(dx,dy)
   if(d>stickTravel){p.sx=x-dx*stickTravel/d;p.sy=y-dy*stickTravel/d}
 }else{
   const next=combatButton(x,y,0)
   if(next&&next!==p.action&&usableControl(next)){
     if(p.action!=='evade')queued[p.action]=0
     p.action=next;queueCombat(next)
   }
 }
 p.x=x;p.y=y
}
function touchPad(p){
 const s=take('stick'),x=s?.sx??64,y=s?.sy??203
 const dx=s?s.x-x:0,dy=s?s.y-y:0
 const X=clamp(x,31,219),Y=clamp(y,35,238)
 function ring(x,y,r,n,c,w){
   u.beginPath();u.arc(x,y,r,-PI/2,TAU*n-PI/2);u.strokeStyle=c;u.lineWidth=w;u.stroke()
 }
 u.save()
 circle(X,Y,30,'#08182ab0');ring(X,Y,29,1,'#a1c2ce99',1)
 for(let i=0;i<4;i++){
   u.save();u.translate(X,Y);u.rotate(i*PI/2)
   box(-1,-26,2,4,'#cde6eea0');u.restore()
 }
 circle(X+dx,Y+dy,12,s?'#a5f4f5d9':'#ddeef399')
 circle(X+dx,Y+dy,9,'#243d56aa')
 for(const [cx,cy,r,label,key,color] of controls){
   if(!usableControl(key))continue
   const held=take(key),dash=key==='evade',shot=key==='shot'
   const cd=dash&&!enemy.fury?.trial?p.evade:0
   const active=dash?p.dash:held
   circle(cx,cy,r+1,'#07111fc4')
   circle(cx,cy,r-2,active?'#ac4028e6':dash?'#193951bb':shot?'#123e48aa':'#702d21aa')
   ring(cx,cy,r-1,1,'#8398a588',1)
   ring(cx,cy,r-1,cd?clamp(1-cd/p.cooldown,0,1):1,active?white:color,active?2.6:1.6)
   text(cd?cd.toFixed(1):label,cx,cy-(shot?2:0),cd?12:r*.67,cd?'#c3ddea':white)
   if(shot&&!enemy.fury?.trial)for(let i=0;i<6;i++)box(cx-11+i*4,cy+10,3,2,i<p.energy?cyan:'#526980')
 }
 u.restore()
}
function pathCard(){
 const fork=mode==='fork',side=fork?(stage===1?6:7):stage
 const tint=side===6?'#ffabca':'#efc77c'
 box(0,0,480,270,'#060c19b5')
 panel(53,34,374,202,'#bd9251')
 text(fork?'岔 路   ·   '+stages[stage].name:'秘 宝   ·   '+stages[stage].name,240,56,13,amber)
 text(fork?'支线胜利后回到主路，战败可重试':('取得'+(side===6?'镜钥':'钟钥')+'   ·   灯砂 +'+run.payout+'   ·   任选一件稀有灵异道具'),240,77,8,white)
 for(let i=0;i<2;i++){
   const x=68+i*178,c=i?tint:cyan
   const card=fork?(i?[stages[side].name,'支线 · 挑战'+stages[side].boss,'获得钥匙和稀有灵异道具']:[stages[stage+1].name,'主路 · 直行','跳过本次支线']):relics[2*(side-6)+i]
   panel(x,95,166,99,c)
   box(x+2,97,162,95,i?'#33252c':'#142e37')
   text(touch?(i?'贰':'壹'):String(i+1),x+83,111,7,c)
   text(card[0],x+83,132,13,c)
   text(card[1],x+83,156,8.5)
   text(card[2],x+83,176,8.5,white)
 }
 text(fork?'同一局集齐镜钥与钟钥，长眠客栈后可入无灯渊':(run.prize||'支线灵印本轮生效，不占装备位'),240,215,8,amber)
}
function recordCard(){
 box(0,0,480,270,'#060f20bd')
 panel(70,28,340,215,'#bf935a')
 text('巡 夜 纪 录',240,53,15,amber)
 const rows=[['已结案',journey.book.count(),chapters.length],['绝境通关',profile.travel.perfect.length,chapters.length],
   ['灵异道具',profile.collection.length,regularIds.length],['首领收容物',profile.trophies.filter(n=>n===3).length,chapters.length]]
 rows.forEach(([label,n,total],i)=>{
   const y=91+i*32
   text(label,102,y,9,white,'left')
   box(170,y-2,144,4,'#304055')
   box(170,y-2,144*n/total,4,i%2?amber:cyan)
   text(n+' / '+total,352,y,9,white)
 })
 text(touch?'轻触返回':'点击或按 Esc 返回',240,228,8,amber)
}
function helpCard(){
 box(0,0,480,270,'#081426cc')
 text('战斗要诀',240,42,18,amber)
 const rows=touch?[['移动','左侧按住拖动，松手停下'],['连击','按住斩或射，滑动可切换'],['拾取','点下方提示，装备回山河图配卡'],['弹反','鬼火出现青环时点斩'],['闪避','点闪或从斩滑到闪，摇杆控制方向'],['射击','按住射自动瞄准，近战命中补弹']]:[['移动','WASD 或方向键'],['连击','按住 J 连斩，第三刀击飞'],['弹反','鬼火出现青环时按 J'],['闪避','方向键与空格'],['射击','K 自动瞄准，鼠标左键定向射击'],['拾取','F 拾取，回山河图按 B 配卡']]
 rows.push(['灯爆',touch?'命中蓄满后点爆，震敌清弹':'命中蓄满后按 E，震敌清弹'])
 rows.forEach(([l,r],i)=>{text(l,176,72+i*22,9,cyan,'right');text(r,196,72+i*22,9,white,'left')})
 text(touch?'轻触返回':'点击或按 Esc 返回',240,238,9,amber)
}
const furyTips=['迎着两轮错开的鬼火挥刀','向上或向下离开冰印','先横移，再纵移','横移到两排斜纹之间','避开旋转弹道，近身弹反','侧身穿过交错箭流','先留在花心，再离开中心','先出内圈，再回到内圈','离开射线交点，留意追弹']
function openLoadout(id){
 keys.clear();pointers.clear()
 mode='loadout'
 planner.open(id)
}
function offerBuild(){
 return mode==='won'&&run.explore&&(run.trail.rewards.gear||run.newTrophy)&&!caseFinale()&&nextChapter()>=0
}
function reviewBuild(){
 leaveBattle()
 openLoadout()
}
function closeBag(){
 mode='journey'
 if(journey.inBag)forge.refresh()
 else journey.showBuild()
}
function bagTap(x,y){planner.tap(x,y)}
// Shared casebook framing for pause and results. Button centres match tap regions.
function sheetFrame(x,y,w,h,accent){
 panel(x,y,w,h,accent)
 box(x+3,y+3,w-6,h-6,'#111724')
 for(const X of [x+7,x+w-8])for(const Y of [y+7,y+h-8]){
   box(X===x+7?X:X-11,Y,12,1,accent)
   box(X,Y===y+7?Y:Y-7,1,8,accent)
 }
}
function sheetAction(x,y,w,label,kind=0){
 const bg=['#222d40','#a83629','#195054'][kind],edge=['#445167','#ef935c','#498780'][kind]
 box(x-w/2,y-14,w,28,edge);box(x-w/2+1,y-13,w-2,26,bg)
 text(label,x,y,kind===1?10.5:9.5,kind===1?'#fff3d7':kind===2?cyan:'#d6ddeb')
}
function leaveLabel(){
 if(run.tower)return '返回灵异塔'
 return run.explore||run.fromMap?'返回地图':run.daily?'每日异闻':run.practice?'选择首领':'返回首页'
}
function lossSummary(b){
 const taboo=run.tabooDeath
 const location=inside()?currentRoom().name:chapter().boss
 const hint=run.deathTip||(!inside()&&(b.strike?strikeTip(b.strike):b.fury?.tip))||''
 const [move,...rest]=hint.split(' · ')
 const cause=taboo?(taboo.domain?'鬼蜮必死 · ':'触犯禁忌 · ')+taboo.name:rest.length?move:run.lethal?'绝境失守':'灯灭'
 const tip=taboo?.tip||rest.join(' · ')||hint||(inside()?'先绕开包围，再回身逐个击破':chapter().hint)
 const heading=run.tower?'灵异塔 · 第 '+run.tower.floor+' 层':run.daily?'每日异闻':run.duel?'首领对决':'巡夜失败'
 text(heading+'   /   '+chapter().name+' · '+location,240,43,9,'#dfbc92')
 text(cause,240,67,Math.min(17,291/cause.length),'#ff997f')
 text(tip,240,92,Math.min(10,296/tip.length),'#b4f0e4')
}
function pauseCard(){
 sheetFrame(62,26,356,219,'#bc9158')
 const heading=run.tower?'灵异塔 · 第 '+run.tower.floor+' 层 · '+chapter().boss:run.trail?chapter().name+' · '+currentRoom().name:chapter().name
 text(heading,240,48,min(14,218/heading.length),amber)
 let goal=enemy.taboo?'必死禁忌 · '+enemy.taboo.tip:inside()?objective():enemy.strike?strikeTip(enemy.strike):enemy.fury?enemy.fury.name+'  ·  '+(enemy.fury.tip||furyTips[stage]):chapter().hint
 if(inside()&&goal.startsWith(currentRoom().name))goal=goal.slice(currentRoom().name.length).replace(/^[ ·]+/,'')
 if(goal)text(goal,240,70,min(9.5,326/goal.length),white)
 if(!run.trail)text((run.loot.worn.find(o=>o.slot==='主武器')?.name||arm.name)+'   /   '+(run.time+t).toFixed(1)+' 秒       弹反 '+(player.parries+run.parries)+('       破势 '+(player.breaks+run.breaks))+'       最高 '+max(run.peak,player.peak)+' 连击',240,93,8,cyan)
 if(run.trail){
   dungeonPause()
 }else if(run.loot.worn.length||run.buffs?.length){
   text('出战配卡',240,116,9,amber)
   text(run.loot.worn.map(o=>o.name).join('  ·  ')||arm.name,240,140,10,cyan)
   text(run.buffs?.length?run.buffs.map(i=>buffs.spirits[i].name).join(' · '):run.tower?'返回灵异塔可切换方案':'回山河图可更换配卡',240,162,8,white)
 }else{
   text(touch?'左侧拖动走位    右侧斩击、射击、闪避':'WASD 移动     J 斩击     K 射击     空格 闪避',240,132,8.5)
   text(mobs.some(a=>a.guard)?'青盾挡正面攻击 · 绕背或用第三刀、反弹、灯爆碎盾':'迎着青环挥刀弹反，近战命中补弹',240,153,8.5,amber)
 }
 sheetAction(182,214,101,touch?'继续战斗':'继续战斗   Esc',1)
 sheetAction(297,214,101,leaveLabel()+(touch?'':'   R'))
 box(360,38,46,20,audio.muted?'#303949':'#195054')
 text(audio.muted?'声音  关':'声音  开',383,48,8.5,audio.muted?'#c1cfdb':cyan)
}
function reward(){
 panel(76,45,328,199,'#c59356')
 text(stages[stage].name+'   ·   已破阵',240,62,12,amber)
 text(t.toFixed(1)+' 秒     弹反 '+player.parries+' 次     破势 '+player.breaks+' 次     灯砂 +'+run.payout+'    '+(incident.resolved?'奇遇达成':'奇遇错过'),240,80,7.6,white)
 text('灵异增益 · 选择一项带入后续战斗',240,96,8,cyan)
 run.offers.forEach((item,i)=>{
   const x=90+i*156,color=item.rare?amber:cyan
   panel(x,108,144,95,color)
   buffs.draw(u,{...item,x:x+72,y:143},anim)
   text((touch?'':(i+1)+'  ')+item.name,x+72,153,10,color)
   text('本轮连战有效',x+72,169,8,white)
   text(item.desc,x+72,187,7,white)
 })
 text(run.prize||'增益不占装备位',240,224,8,amber)
}
function strikeTip(m){
 if(m.pursuit)return '狼扑 · 青光闪避可断追击'
 if(m.finisher)return m.cueText.split(' · ')[0]+' · 青光闪避可破势'
 if(m.intercept)return (m.kind==='D'?'疾斩':'震地')+' · 青光闪避可断追弹'
 if(m.cueText)return m.cueText
 if(m.kind==='C')return (m.fast?'快刀':'蓄力重刀')+' · 青弧时弹反'
 return moveNames[m.kind]
}
// The cue has its own narrow strip. Never replace the first dodge hint.
function domainNotice(b){
 const age=b.fury.age
 if(age>=1.48||b.fury.trial)return
 const y=player.y-cameraY()<92?213:42
 const k=min(1,age/.16),w=round(91*(1-(1-k)**3))
 u.save()
 u.globalAlpha=clamp(min(age/.07,(1.48-age)/.32),0,1)
 box(240-w,y-12,w*2,24,'#0b0813ef')
 for(const s of [-1,1]){
   box(240-w,y+s*11,w*2,1,'#863239')
   box(240+s*w-1,y-6,2,12,'#ecb568')
   box(240+s*(w-5)-1,y-2,3,4,'#c62c38')
 }
 if(k>.55){
   box(166,y-8,65,16,'#8c1928')
   text(b.fury.reprise?'再 展 · 霸 体':'鬼 蜮 展 开',199,y,11,'#fff2cc')
   text(b.formArt.title,273,y,12,'#ffdc92')
 }
 u.restore()
}
function bossLabel(b){
 if(b.taboo)return '必死禁忌 · '+b.taboo.name
 if(b.strike?.kind==='X')return b.strike.cueText
 if(b.strike)return b.lastStand&&b.strike.kind!=='F'&&b.strike.chain.length===1&&b.strike.hit?'迎面弹反鬼火':strikeTip(b.strike)
 if(b.shift>0)return (b.domain?.name||b.formArt.title)+' · 换位'
 if(b.stun)return b.reprise?'断蜮 · 快进攻':'破势 · 快进攻'
 if(b.fury?.trial)return b.fury.name
 if(b.fury)return (b.fury.reprise?(b.poise>=b.limit?'破解后加时':'霸体'):b.fury.name)+' · '+(b.fury.tip||furyTips[stage])
 if(b.opening>0)return b.opening<.24?'即将收招':'破绽 · 快进攻'
 if(b.dash)return '冲锋 · 可弹反'
 if(b.wind&&b.weaponMove)return b.weaponMove.name+' · '+b.weaponMove.hint
 if(b.wind)return b.art+(b.art==='横扫'?' · 闪避':' · 可弹反')
 return chapter().boss+(b.lastStand?' · 死战':b.rage?' · 狂怒':run.trail?.risk?.reward?' · 封印未解':'')
}
function weaponHud(){
 const worn=run.loot.worn
 const main=run.loot.main,sub=worn.find(o=>o.slot==='副武器')
 const label=main?.name||arm.name
 const width=22+label.length*8+(sub?19:0)
 box(10,29,width,15,'#07111bd9')
 u.save();u.translate(19,36)
 window.gearGlyph(u,main?.kind,anim,.45)
 if(sub){
   u.translate(width-19,0)
   window.gearGlyph(u,sub.kind,anim,.45)
 }
 u.restore()
 text(label,28+label.length*4,36.5,8,main?amber:cyan)
}
function ui(){
 const p=player,b=enemy
 const shade=u.createLinearGradient(0,0,0,43)
 shade.addColorStop(0,'#050915f2');shade.addColorStop(1,'#05091500')
 box(0,0,480,43,shade)
 for(let i=0;i<p.max;i++)heart(12+i*12.7,9,p.hp>i)
 for(let i=0;i<6;i++){
   box(12+i*12.7,21,10,2.5,p.energy>i?cyan:'#344757')
 }
 if(run.tower){
   text(run.tower.name+' · '+run.tower.floor+' 层',125,10,8,amber)
   towerLights(125,21,.9)
 }
 else if(run.lethal)text('一击即败',55,13,8,'#ff997e')
 else if(run.hard)text('孤灯',max(69,20+p.max*12.7),13,7,amber)
 if(mode==='play'&&!b.taboo&&!b.fury?.trial)weaponHud()
 if(p.evade)box(12,26,74*(1-p.evade/p.cooldown),1.4,amber)
 if(b.fury?.trial&&mode==='play'){
   const q=b.fury.trial,c=q.cue?white:q.left<1?red:amber
   box(136,29,208,21,'#0d0a17ef')
   text((q.index+1)+'/'+q.steps.length,154,39,9,c)
   text(q.done?'已破解':q.tip,240,39,min(10,130/q.tip.length),q.cue?amber:white)
   text(q.left.toFixed(1)+'秒',325,39,9,c)
   box(136,49,208*q.fraction,2,c)
   if(q.progress)box(136,29,208*q.progress,2,white)
 }
 if(b.taboo&&mode==='play'){
   const q=b.taboo,c=q.safe?cyan:'#ff9778'
   const top=p.y-cameraY()<94?222:31
   const status=q.safe?'已满足':q.kind==='gaze'&&!q.open?'闭眼':q.lit>=0?'预告':'危险'
   box(135,top,210,23,'#0c101df2')
   box(135,top,2,23,c)
   text(status,155,top+11,8.5,c)
   text(q.tip,240,top+11,min(10,130/q.tip.length),white)
   text((Math.ceil(q.left*10)/10).toFixed(1)+'秒',325,top+11,9,c)
   box(135,top+22,210*q.left/q.duration,1,c)
   if(q.progress>0&&!q.safe)box(135,top+20,210*q.progress,2,cyan)
 }
 if(run.training?.room)text(run.training.name+' · '+run.training.rule.name,240,12,10,amber)
 else if(inside()&&b.taboo)combatHeading('必死禁忌 · '+b.taboo.name,amber)
 else if(inside())trailHud()
 else if(run.training&&!run.training.boss)training.hud(run.training,t)
 else if(mobs.length||arrival){
   text(arrival?'恶灵现身  ·  '+stages[stage].boss:'清除邪祟  ·  剩余 '+mobs.length,240,12,8,amber)
   const challenge=incidents[incident.id]
   const missed=(incident.id===1&&incident.kills>0)||(incident.id===3&&incident.hurt)
   text(arrival?stages[stage].hint:incident.resolved?'奇遇达成 · 获得护盾':missed?'奇遇错过 · 继续清敌':challenge[0]+' · '+challenge[1]+'得盾',240,22,6.6,cyan)
 }else{
 if(b.fury?.domain&&mode==='play')domainNotice(b)
 combatHeading(bossLabel(b),b.opening||b.dash||b.stun?'#92edd8':b.strike||b.fury||b.wind?'#ffc082':'#ffedc9')
 const health=134*clamp(b.hp/b.max,0,1)
 box(171,18,138,9,'#090d19')
 box(173,19,134,4,'#462633');box(173,19,health,4,b.hit>0?'#fff2ca':b.rage?'#ed4635':'#c53e3c')
 box(173,19,health,1,'#ffa37a')
 for(const n of [.25,.5,.75])box(173+134*n,19,1,4,ink)
 for(const x of [169,310])box(x,20,2,4,amber)
 if(run.explore&&!b.tabooDone)box(173+1.34*window.caseTaboos[run.chapterId].hp,18,2,6,amber)
 box(173,24,134,1.5,'#354052');box(173,24,134*(b.opening?b.opening/b.openingDuration:b.stun?b.stun/(.86):b.poise/b.limit),1.5,b.opening||b.stun?cyan:b.fury?.reprise?'#d193ff':amber)
 }
 if(mode==='play'&&(run.daily||(!run.practice&&!run.explore&&!run.duel&&stage<6)))text(run.daily?(t.toFixed(1)+' 秒'):stages[stage].name+'   '+(stage+1)+'/6',384,16,8,white)
 if(run.training?.boss&&!run.training.drill)training.hud(run.training,t)
 circle(455,16,12,'#071321c9')
 box(451,11,2.5,10,white);box(457,11,2.5,10,white)
 if(mode==='play'&&!b.taboo&&crowd()&&(incident.streak>=2&&t-incident.lastSlay<2.4||p.frenzy>t)){
   const rank=rushRank()
   const hot=p.frenzy>t,remaining=max(0,1-(t-incident.lastSlay)/2.4)
   const label=remaining?incident.streak+' 连杀':''
   text(label+(hot?(label?' · ':'')+['狂斩','燃灯','夜行','退鬼','镇夜'][rank]:''),54,56,hot?11:9,hot?amber:cyan)
   if(remaining){
     box(15,64,78,2,'#0b1629')
     box(15,64,78*remaining,2,remaining<.25?'#ff9277':cyan)
   }
   if(hot)box(15,67,78*(p.frenzy-t)/(p.frenzyDuration||3),2,amber)
 }else if(mode==='play'&&!b.taboo&&!inside()&&p.chain>=3&&t-p.lastHit<1.25)text(p.chain+' 连击',32,51,9,p.chain>=10?amber:white)
 if(p.shield||p.wards)text('盾 × '+(Number(!!p.shield)+p.wards),110,50,7,amber)
 if(mode==='ready'||mode==='play'){
   if(!b.taboo&&!b.fury?.trial&&(!touch||!freeRoom()))burst.hud(u,touch)
   if(mode==='play')showReceipt()
   if(mode==='play'&&!run.training&&!b.taboo&&!b.fury?.domain&&hints&&!tutorialDone&&!(run.receipt?.until>t)&&!freeRoom()&&!(inside()&&nearbyTreasure())){
     if(t<5.5){
       box(90,246,300,19,'#060f1adc')
       text(touch?'左手移动，按住斩或射，滑到闪避开攻击':'方向键移动　按住 J 攻击　空格闪避',240,256,8,white)
     }else{tutorialDone=true;save('nightlamp.taught',1)}
   }
   if(touch){
     touchPad(p)
   }
   if(mode==='ready'){
     text((stage>=6?stage===8?'隐藏战':'支线':'第 '+(stage+1)+' 关')+'   ·   '+stages[stage].name,240,191,11,amber)
     text(stages[stage].hint,240,215,8.5,white)
     text(touch?'拖动摇杆或出招开始':'移动或出招开始',240,231,7,amber)
   }
 }else{
   box(0,0,480,270,'#060c19af')
   if(run.training)return training.report(run.training,t,player,mode)
   if(choosing())return reward()
   if(mode==='pause')return pauseCard()
   resultCard()
 }
}
// Draw, hit-test and dispatch from one list so the visible action always wins.
function resultActions(){
 const win=mode==='won'
 const leave={label:leaveLabel(),key:'KeyR',action:leaveBattle,kind:0}
 if(run.daily&&journey.today().day!==run.daily.day){
   return [{label:'查看今日异闻',key:'Enter',action:leaveBattle,kind:1}]
 }
 const next=run.tower?(profile.tower.next?'下一层':'重新登塔'):caseFinale()?journey.book.complete()?'阅读终章':'查看旧案':run.trail&&nextChapter()>=0?'下一关':'再战一局'
 const go={label:win?next:run.tower?'重试本层':'重试本关',key:'Enter',action:primary,kind:1}
 if(!win&&run.tabooDeath)return [go,{label:run.tabooDeath.domain?'练习鬼蜮':'练习禁忌',key:'KeyT',action:practiceDeath,kind:2},leave]
 if(offerBuild())return [go,{label:'配卡',key:'KeyB',action:reviewBuild,kind:2},leave]
 return [go,leave]
}
function resultButton(count,i){
 const step=count===3?98:121
 return {x:240+(i-(count-1)/2)*step,w:step-6}
}
function resultTap(x,y){
 if(y<154||y>188)return
 const actions=resultActions()
 for(const [i,row] of actions.entries()){
   const button=resultButton(actions.length,i)
   if(abs(x-button.x)<=button.w/2+1){row.action();return}
 }
}
function resultKey(code){
 const row=resultActions().find(o=>o.key===code)
 if(row)row.action()
 else if(code==='KeyR')leaveBattle()
 else return false
 return true
}
function resultStats(items,top=99){
 const w=292/items.length
 box(94,top,292,34,'#192a3b')
 items.forEach(([name,n],i)=>{
   const x=94+w*i
   if(i)box(x,top+6,1,22,'#375064')
   text(name,x+w/2,top+9,8,'#b3c4d6')
   text(n,x+w/2,top+24,min(11,(w-6)/String(n).length),cyan)
 })
}
function resultCard(){
 const win=mode==='won',trail=run.trail,p=player
 const actions=resultActions()
 const total=(run.time+t).toFixed(1)+' 秒'
 sheetFrame(72,24,336,207,win?'#d5a669':'#c3745a')
 if(!win){
   lossSummary(enemy)
   const stats=[['坚持',t.toFixed(1)+' 秒']]
   if(trail)stats.push(['击杀',incident.kills],['最高连杀',trail.bestStreak])
   else stats.push(['破势',p.breaks])
   stats.push(['弹反',p.parries])
   if(run.retries)stats.push(['重试',run.retries])
   resultStats(stats,111)
 }else if(run.tower){
   const floor=run.tower.floor,next=profile.tower.next
   towerLights(240,45,1.7)
   text(next?'第 '+floor+' 层已破 · '+chapter().boss:'五十层尽破 · 镇夜登顶',240,73,16,amber)
   resultStats(next?[['本层',t.toFixed(1)+' 秒'],['累计',total],['累计重试',run.retries]]:
     [['登顶',total],['最快',run.best.toFixed(1)+' 秒'],['累计重试',run.retries]])
   text(next?'下一层 · '+chapters[next.id].boss+'    '+towerFloor(next.id).hearts+' 颗心':'累计无伤 '+profile.tower.flawless.length+' / 50',240,144,9,white)
 }else{
   const file=run.explore&&window.nightCases[run.chapterId]
   const title=file?file.title+' · 结案':run.daily?'今日异闻已平':run.duel?'首领对决 · 胜':run.practice?'试炼完成':'巡夜完成'
   text(file?chapter().name+'   /   已结案 '+journey.book.count()+' / '+window.nightCases.length:chapter().name+' · '+chapter().boss,240,42,9,cyan)
   text(title,240,64,min(16,294/title.length),amber)
   if(file)text(file.end,240,87,min(10,298/file.end.length),white)
   else text(run.best?'最佳用时 '+run.best.toFixed(1)+' 秒':'本局战绩',240,86,9,white)
   resultStats(trail?[['用时',total],['击杀',incident.kills],['最高连杀',trail.bestStreak],['弹反',p.parries]]:
     [['用时',total],['弹反',p.parries+run.parries],['破势',p.breaks+run.breaks],['最高连击',max(run.peak,p.peak)]])
   if(trail){
     const q=trail.rule.bounty
     const details=[q.label+' '+q.count+'/'+q.need+(q.count>=q.need?'  灯砂 +'+q.dust:'')]
     if(trail.risk?.reward)details.push('缺印灯砂 +'+trail.risk.reward)
     if(run.retries)details.push('重试 '+run.retries)
     const note=details.join('   ·   ')
     text(note,240,144,min(8.5,300/note.length),white)
   }else if(run.retries)text('重试 '+run.retries+' 次',240,144,8.5,white)
 }
 for(const [i,row] of actions.entries()){
   const {x,w}=resultButton(actions.length,i)
   const key=row.key==='Enter'?'Enter':row.key.slice(3)
   sheetAction(x,171,w,(touch?'':key+'  ')+row.label,row.kind)
 }
 const rewards=[]
 if(trail){
   const r=trail.rewards
   const items=[r.crown?'绝境首通':r.first?'首通':'',r.dust?'灯砂 +'+r.dust:'',r.gear?'新道具 '+r.gear+' 件':''].filter(Boolean)
   if(items.length)rewards.push(items.join('   ·   '))
   rewards.push(run.prize||(r.gear?'已拾取的装备保留，回山河图配卡':win?'累计 '+profile.dust+' 灯砂':'本关灵符随重试重置'))
 }else if(run.tower)rewards.push(win?run.award:'保留本层进度 · 可返回塔内切换方案')
 else if(win){
   if(run.prize)rewards.push(run.prize)
   const detail=run.discovery||run.award||(!run.practice?'奇遇 '+run.eventsWon+' 次     灯砂 +'+run.earned:'')
   if(detail)rewards.push(detail)
 }
 if(!saved){
   rewards.length=0
   if(run.prize)rewards.push(run.prize.replace('收容物入藏','本次获得').replace('可在山河图配卡',''))
   rewards.push(saveWarning())
 }
 rewards.forEach((s,i)=>text(s,240,rewards.length===1?206:198+i*15,min(9,302/s.length),!saved&&s===saveWarning()?red:i?cyan:amber))
}
function primary(){
 if(mode==='pause')toggle()
 else if(run.tower){
   startTower(!profile.tower.next)
 }
 else if(run.daily&&journey.today().day!==run.daily.day)leaveBattle()
 else if(caseFinale()){run.casePage=window.nightCases.length+Number(journey.book.complete()&&run.chapterId>=20);mode='casefile'}
 else if(mode==='won'&&run.trail&&nextChapter()>=0)journey.battle(nextChapter())
 else if(mode==='lost'||(mode==='won'&&(run.daily||run.explore))){run.retries++;enter(stage);if(run.daily||run.explore||run.duel)start()}
 else if(mode==='won'&&(run.duel||run.realm))practiceFight(run.chapterId,run.fromMap)
 else if(mode==='won'&&!choosing()){const practice=run.practice;reset(practice?stage:0,run.hard);if(practice){if(!stage){run.practice=true;enter(0)}start()}else launch()}
}
function toggle(){
 if(mode==='pause')mode=pausedFrom
 else if(mode==='play'||mode==='ready'){pausedFrom=mode;mode='pause'}
 queued={};mouse=null
 keys.clear();pointers.clear()
}
function start(){
 if(mode!=='ready')return
 mode='play'
 if(!mobs.length)beginIntro()
}
const shortcuts={KeyF:'world',KeyC:'medals',KeyT:'daily'}
window.addEventListener?.('pagehide',()=>{if(mode==='journey')journey.save()})
window.onkeydown=e=>{
 if(e.repeat&&!(mode==='journey'&&['ArrowLeft','ArrowRight'].includes(e.code)))return
 if(gearGesture)gearGesture=null
 const k=e.code
 if(farewell?.shown){
   if(!e.repeat&&['Enter','Space','Escape','KeyJ'].includes(k)){
     e.preventDefault();farewell=null
   }
   return
 }
 if(mode==='casefile'){
   if(['Enter','Space','Escape'].includes(k)){e.preventDefault();unlock();advanceCase(k==='Escape')}
   return
 }
 if(mode==='journey'&&k==='KeyM'){setMute();return}
 if(mode==='journey'){if(e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();unlock();journey.key(k);return}
 if(shortcuts[k]&&menuOpen()&&!e.ctrlKey&&!e.metaKey){e.preventDefault();unlock();travel(shortcuts[k]);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(mode==='training'){e.preventDefault();unlock();training.choose(k);return}
 if(run.training&&training.reportKey(k,mode)){e.preventDefault();return}
 if(mode==='loadout'){e.preventDefault();planner.key(k);return}
 if((mode==='lost'||mode==='won')&&!choosing()&&resultKey(k)){e.preventDefault();unlock();return}
 if((k==='KeyB'||k==='KeyI')&&!run.daily&&(mode==='play'||mode==='pause')){
   e.preventDefault();toggle();return
 }
 if(k==='KeyF'&&mode==='play'&&inside()){e.preventDefault();claimTreasure();return}
 if(k==='KeyE'){
   if(mode==='play'){e.preventDefault();queued.burst=t+.13}
   return
 }
 if(!['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','KeyL','KeyH','KeyQ','KeyR','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','Space','Escape','Enter','KeyM','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return
 e.preventDefault();unlock()
 if(k==='KeyM'){setMute();return}
 const option=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'].indexOf(k)
 if(mode==='intro'){if(k==='Enter'||k==='Space'||k==='Escape')finishIntro();else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))keys.add(k);return}
 if(mode==='story'){if(k==='Enter'||k==='Escape'||k==='Space')skipStory();return}
 if(mode==='fork'||mode==='relic'){if(option===0||option===1)pickPath(option);return}

 if(menuOpen()){
   if(page==='records'||page==='help'){if(k==='Escape'||k==='Enter')closeInfo();return}
   const rows=menuData().rows
   if(k==='Escape'){menuChoose('back');return}
   if(page==='tower'&&(k==='ArrowLeft'||k==='ArrowRight')){
     menuChoose(k==='ArrowLeft'?'planPrev':'planNext');return
   }
   if(k==='ArrowDown'||k==='ArrowUp'){focus=(focus+(k==='ArrowUp'?-1:1)+rows.length)%rows.length;return}
   if(k==='Enter'||k==='Space'){menuChoose(rows[focus][1]);return}
   if(k==='ArrowLeft'||k==='ArrowRight'){
     const a=rows[focus][1]
     if(a==='next')menuChoose(k==='ArrowLeft'?'prev':'next')
     else if(['weapon','hard','sound','music','shake','tips','intro'].includes(a))menuChoose(a)
     return
   }
   if(page==='tower'||page==='restartTower'||option<=0&&k!=='KeyH')return
 }
 if(choosing()){if(option===0||option===1)advance(option);return}
 if(k==='Escape'){if(!menuOpen())toggle();return}
 if(mode==='lost'||mode==='won')return
 if(mode==='pause'){
   if(k==='Enter')primary()
   if(k==='KeyR')leaveBattle()
   return
 }
 if(option>=0||k==='KeyH'||k==='KeyQ'){
   if(menuOpen()){
     if(option>0){reset(option,run.hard);practiceIndex=option;navigate('practice')}
     else if(k==='KeyH')menuChoose('hard')
   }
   return
 }
 if(k==='KeyR')return
 if(menuOpen()&&page==='home'&&k!=='KeyJ'&&k!=='KeyK')return
 if(menuOpen()&&page==='home'&&stage)reset(0,run.hard)
 start();keys.add(k)
 const action={KeyJ:'cut',KeyK:'shot',Space:'evade'}[k]
 if(action){
   // Space is a press, never a standing order to dodge once cooldown expires.
   if(action==='evade')keys.delete(k)
   queueCombat(action)
 }
}
window.onkeyup=e=>keys.delete(e.code)
let gearGesture=null
window.onblur=()=>{gearGesture=null;keys.clear();pointers.clear();queued={};mouse=null;if(mode==='journey')journey.blur();if(mode==='intro')finishIntro();if(mode==='play')toggle()}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)window.onblur()})
window.addEventListener?.('orientationchange',()=>{if(touch)window.onblur()})
function pos(e){
 const r=hud.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 return r.height>r.width?{x:y*480,y:(1-x)*270}:{x:x*480,y:y*270}
}
hud.oncontextmenu=e=>e.preventDefault()
hud.onpointerdown=e=>{
 e.preventDefault();unlock()
 if(farewell?.shown){farewell=null;return}
 const {x,y}=pos(e)
 if(mode==='casefile'){
   if(y>=208&&y<=251){
     if(x>=155&&x<=325)advanceCase()
     else if(run.casePage===-1&&x>=335&&x<=420)advanceCase(true)
   }
   return
 }
 if(mode==='training'){touch=e.pointerType!=='mouse';training.tap(window.prepX(x),y);return}
 if(run.training){
   if(mode!=='play'){training.reportTap(x,y,mode==='pause');return}
   if(x>=434&&y<=68){toggle();return}
 }
 if(mode==='loadout'||mode==='journey'&&journey.inBag){
   if(gearGesture)return
   touch=e.pointerType!=='mouse'
   const bag=mode==='journey',px=bag?x:window.prepX(x)
   if(touch&&(bag?forge:planner).canSwipe(px,y)){
     gearGesture={id:e.pointerId,x:px,y,bag}
     hud.setPointerCapture(e.pointerId)
   }else if(bag)journey.pointer(px,y)
   else bagTap(px,y)
   return
 }
 if(mode==='journey'){touch=e.pointerType!=='mouse';hud.setPointerCapture(e.pointerId);journey.press(x,y,e.pointerId);return}
 if(mode==='intro'){
   finishIntro()
   if(e.pointerType!=='touch'||(x>240&&!combatButton(x,y,5))||y<70)return
 }
 if(mode==='story'){skipStory();return}
 if(mode==='fork'||mode==='relic'){
   if(y>=95&&y<=194){
     if(x>=68&&x<=234)pickPath(0)
     if(x>=246&&x<=412)pickPath(1)
   }
   return
 }
 if(choosing()){

   if(y>=108&&y<=203){
     if(x>=90&&x<=234)advance(0)
     if(x>=246&&x<=390)advance(1)
   }
   return
 }
 if(menuOpen()){
   touch=e.pointerType!=='mouse'
   if(page==='records'||page==='help'){closeInfo();return}
   const a=menuAction(x,y,page)
   if(a)menuChoose(a)
   return
 }
 if(y<32&&x>436||mode==='play'&&!run.training&&!enemy.taboo&&freeRoom()&&x>=350&&x<=432&&y<=67){toggle();return}
 if(mode==='play'&&!enemy.taboo&&inside()){
   const area=lootBounds()
   if(x>=area.x&&x<=area.x+area.w&&y>=area.y&&y<=area.y+area.h&&nearbyTreasure()){claimTreasure();return}
 }
 if(mode==='pause'&&y>=33&&y<62&&x>=356&&x<413){setMute();return}
 if(mode==='won'||mode==='lost'){resultTap(x,y);return}
 if(mode==='pause'){
   if(y>=197&&y<=231){if(x>=132&&x<=233)primary();else if(x>=247&&x<=348)leaveBattle()}
   return
 }
 touch=e.pointerType!=='mouse'
 let action
 if(touch){
   if(!enemy.taboo&&!enemy.fury?.trial&&!freeRoom()&&burst.contains(x,y)){if(mode==='play')queued.burst=t+.13;return}
   action=combatButton(x,y,5)
   if(!usableControl(action))action=null
   if(!action){if(x>240||take('stick'))return;action='stick'}
   else queueCombat(action)
 }else{
   mouse={x,y};queued.mouse=t+.19
   action=e.button===2?'evade':e.button===1?'cut':'aim'
 }
 if(!touch)queueCombat(action==='aim'?'shot':action)
 hud.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x,y,sx:x,sy:y,action,touch});start()
}
hud.onpointerleave=()=>{if(mode==='journey')journey.clearHover()}
hud.onpointermove=e=>{
 if(menuOpen()&&e.pointerType==='mouse'&&page!=='help'&&page!=='records'){const {x,y}=pos(e),a=menuAction(x,y,page),i=menuData().rows.findIndex(r=>r[1]===(a==='prev'?'next':a));if(i>=0)focus=i;return}
 if(mode==='journey'){const {x,y}=pos(e);journey.moveMap(x,e.pointerId,y);return}
 const p=pointers.get(e.pointerId)
 if(!p)return
 if(p.touch){
   const {x,y}=pos(e)
   moveTouch(p,x,y);return
 }
 Object.assign(p,pos(e))
 if(p.action==='aim')mouse=p
}
hud.onpointercancel=hud.onlostpointercapture=hud.onpointerup=e=>{
 const released=pointers.get(e.pointerId)
 pointers.delete(e.pointerId)
 if(released&&e.type!=='pointerup'){
   const action=released.action==='aim'?'shot':released.action
   if(!take(action)&&!(action==='shot'&&take('aim')))queued[action]=0
   if(action==='evade'&&!take('evade'))queued.direction=null
   if(!released.touch&&!take('aim')){mouse=null;queued.mouse=0}
 }
 if(gearGesture&&gearGesture.id===e.pointerId){
   const start=gearGesture
   gearGesture=null
   const {bag}=start
   if((bag?mode==='journey'&&journey.inBag:mode==='loadout')&&e.type==='pointerup'){
     const {x,y}=pos(e),dx=(bag?x:window.prepX(x))-start.x,dy=y-start.y
     if(abs(dx)>24&&abs(dx)>abs(dy)){
       const step=dx<0?1:-1
       if(bag)forge.turn(step)
       else planner.pageGear(step)
     }else if(hypot(dx,dy)<10){
       if(bag)journey.pointer(start.x,start.y)
       else bagTap(start.x,start.y)
     }
   }
   return
 }
 if(mode==='journey'){
   if(e.type==='pointerup'){const {x,y}=pos(e);journey.moveMap(x,e.pointerId,y)}
   journey.release(e.pointerId,e.type!=='pointerup')
 }
}
let pageWheelAt=-Infinity
hud.onwheel=e=>{
 if(mode!=='journey'&&mode!=='loadout'||e.ctrlKey)return
 e.preventDefault()
 const delta=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY
 if(mode==='journey'&&!journey.inBag){
   journey.scroll(delta*(e.deltaMode===1?12:e.deltaMode===2?96:.5))
   return
 }
 if(gearGesture||!delta||e.timeStamp-pageWheelAt<160)return
 pageWheelAt=e.timeStamp
 if(mode==='journey')forge.turn(Math.sign(delta))
 else planner.turnPage(Math.sign(delta))
}
function drawFarewell(scene,dt){
 audio.tick('')
 const a=scene.fallen,f=a.formArt
 scene.shown=true
 const prev=scene.age
 scene.age+=dt
 if(prev<.38&&scene.age>=.38)sound(0,0,.28,.09,'noise',820+f.n*120)
 if(prev<1.23&&scene.age>=1.23)sound(630+f.n*40,225,.48,.05,'sine')
 window.spiritArt.release(g,a,scene.age)
 u.clearRect(0,0,480,270)
 text(chapters[f.id].boss,240,22,14,f.color)
 text(scene.age<.63?f.title:f.end,240,226,10,white)
 if(!scene.preview)text(touch?'轻触跳过':'空格跳过',446,256,7,'#b9ad9d')
}
// Hit stop freezes physics and world effects while the animation clock runs.
function advanceClock(dt){
 anim+=dt
 const wait=min(dt,freeze)
 freeze-=wait
 return dt-wait
}
function frame(now){
 let dt=min(.05,(now-last)/1000);last=now
 if(farewell){
   drawFarewell(farewell,dt)
   if(farewell.age>=window.spiritArt.duration)farewell=null
   requestAnimationFrame(frame);return
 }
 if(mode==='intro'&&(introTime+=dt)>=(introCase()?3.2:1.85)){finishIntro();dt=0}
 if(mode==='story'&&(story.time+=dt)>=3.6){skipStory();dt=0}
 fxTime=mode==='pause'?0:dt
 if(mode!=='pause'){
   dt=advanceClock(dt)
   flash=max(0,flash-dt);shake=max(0,shake-dt*28)
   if(mode==='play')for(let left=dt;left>1e-7&&mode==='play';left-=1/120)physics(min(left,1/120))
   for(const b of bits){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=175*dt}
   bits=bits.filter(b=>b.life>0);numbers=numbers.filter(n=>(n.age+=dt)<.63)
   echoes=echoes.filter(e=>(e.life-=dt)>0)
 }
 if(run.trail&&mode==='play')followTrail(dt)
 if(farewell){
   drawFarewell(farewell,0)
   requestAnimationFrame(frame);return
 }
 render(dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
})()

