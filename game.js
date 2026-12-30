;(()=>{
'use strict'
const scene=document.querySelector('#scene'),hud=document.querySelector('#hud')
const g=scene.getContext('2d'),u=hud.getContext('2d')
g.imageSmoothingEnabled=false
u.scale(4,4)
const {sin,cos,PI,hypot,atan2,round,random,min,max,abs}=Math,TAU=2*PI
const clamp=(n,a,b)=>max(a,min(b,n)),dist=(p,q)=>hypot(p.x-q.x,p.y-q.y)
const angle=(p,q)=>atan2(q.y-p.y,q.x-p.x),diff=(a,b)=>abs(atan2(sin(a-b),cos(a-b)))
const stages=[
 {name:'听雨寺',boss:'敲门僧',aura:'rain',hp:1380,walls:[[115,115],[365,115],[115,207],[365,207]],hint:'鬼火出现青环时挥刀弹反',arts:['散射','冲锋','鬼火轮','横扫']},
 {name:'霜月渡',boss:'摆渡娘',aura:'mist',hp:1580,walls:[[180,116],[300,188]],hint:'冰陨锁定脚下，引到摆渡娘身边再闪开',arts:['冰轮','散射','冲锋','冰轮','横扫']},
 {name:'烬火台',boss:'纸扎匠',aura:'paper',hp:1840,walls:[[240,104],[240,206],[80,153],[400,153]],hint:'避开赤纹火道，诱敌入阵受伤',arts:['冲锋','焰扇','横扫','鬼火轮','焰扇']},
 {name:'竹影涧',boss:'跟脚鬼',aura:'shade',hp:2100,walls:[[116,151],[239,108],[347,195]],hint:'竹刃交叉，移出绿色斩线',arts:['散射','冲锋','横扫','散射','冲锋']},
 {name:'星沙城',boss:'卖寿郎',aura:'paper',hp:2450,walls:[[170,100],[310,100],[170,205],[310,205]],hint:'金沙震环，贴近卖寿郎或远离金环',arts:['鬼火轮','横扫','散射','鬼火轮']},
 {name:'幽冥宫',boss:'夜魇',aura:'eyes',hp:2900,walls:[[212,151],[268,151]],hint:'双瞳锁定，移开或挥刀弹回鬼火',arts:['冲锋','鬼火轮','横扫','焰扇','散射']},
 {name:'镜花洲',boss:'镜中替身',aura:'shade',hp:2210,walls:[[165,115],[315,197],[240,155]],hint:'避开双花印，弹回镜中飞樱',arts:['散射','横扫','鬼火轮','冲锋']},
 {name:'断钟楼',boss:'钟魁',aura:'smoke',hp:2660,walls:[[152,102],[328,102],[240,207]],hint:'金色钟波向外扩散，迎着波纹闪避',arts:['冲锋','横扫','散射','冲锋']},
 {name:'无灯渊',boss:'蚀日',aura:'shade',hp:4400,walls:[[240,106],[240,198]],hint:'躲进血线间隙，狂化后提防追弹',arts:['鬼火轮','冲锋','横扫','焰扇','冰轮']}
]
const arms=[
 {name:'守夜刀',cut:13,finish:26,speed:1,shot:14,rate:.195,reload:.82,color:'#67f6ed'},
 {name:'重锋',cut:22,finish:43,speed:1.35,shot:12,rate:.24,reload:.87,color:'#ffa450'},
 {name:'飞羽',cut:10,finish:20,speed:.95,shot:13,rate:.135,reload:.48,color:'#b1ff86'}
]
function read(key){
 try{const n=Number(window.localStorage.getItem(key));return Number.isFinite(n)&&n>0?n:0}catch{return 0}
}
function save(key,n){try{window.localStorage.setItem(key,String(n));return true}catch{return false}}
const seals=['金莲','冰花','火鸟','青笋','日轮','紫蝶','镜花','铜铃','血莲']
const incidents=[
 ['寻灯','清敌前点亮灵灯'],['斩首','先击败悬灯术士'],['借火','弹反一枚鬼火'],
 ['无伤','清敌时未损失生命'],['追猎','三秒内击败两敌'],['断魂','用第三刀击败一敌']
]
function shuffle(list){
 const result=list.slice()
 for(let i=result.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[result[i],result[j]]=[result[j],result[i]]
 }
 return result
}
function spoils(){
 const {deck,seen}=run.loot,skip=new Set(seen)
 return ['elite','chest'].map(source=>{
   const id=deck.roll(source,skip,run.loot.worn.some(o=>o.slot==='副武器')?undefined:0);skip.add(id)
   return makeDrop(id,240,151)
 })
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
const relics=[
 ['镜心','每刀首次弹反','额外反射一枚镜弹'],
 ['花雨','每射出三发子弹','第三发分裂为三箭'],
 ['震岳','第三刀命中','落点爆开一道震波'],
 ['归钟','每次破势时','得盾，最多三层，绝境刷新闪避']
]
const ledger='nightlamp.lodge.v1'
const profile=window.readLanternProfile(ledger,stages.length+window.realms.length)
let saved=true,story=null,settling=false,checkpoint,checkpointError=''
function persist(){
 // Journey achievements and the next campaign state must commit together.
 if(settling)return saved
 try{window.localStorage.setItem(ledger,JSON.stringify({...profile,campaign:checkpoint??null}));saved=true;checkpointError=''}
 catch{saved=false}
 return saved
}
const owns=i=>!!bonus('seal'+i)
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
   run.path|=1<<(stage-6)
   run.relics.push(id);profile.archive|=1<<id
   const prize=makeDrop('seal'+id,player.x,player.y)
   collectItem(prize)
   if(!run.loot.worn.includes(prize))putOn(prize,run.loot.worn.find(o=>o.slot==='配件'&&!o.kind.startsWith('seal')))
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
 if(page==='more')return {...opts,title:'更多玩法',subtitle:['单挑恶灵，战中夺取灵异道具','带上灵异道具，连破六桩夜案','五十层守关者，携带战利品逐层登顶','每天更换首领与挑战规则','查看挑战进度','查看通关时间和收藏'][focus],rows:[['首领对决','practice'],['六案连战','campaign'],['灵异塔','tower'],['每日异闻','daily'],['成就','medals'],['通关纪录','records']]}
 if(page==='tower'||page==='restartTower'){
   const {next,highest,best}=profile.tower
   const again=page==='restartTower'
   const rows=again?[['保留进度','tower'],['确认从头开始','newTower']]:
     next?[['继续登塔','climb','第 '+(next.id+1)+' 层'],['重新登塔','restartTower']]:[[highest===50?'再登灵异塔':'开始登塔','newTower']]
   return {...opts,rows,title:'灵异塔',highest,best,
     subtitle:again?'重新登塔将清空本轮背包和层数':('第 '+((next?.id||0)+1)+' 层   ·   '+chapters[next?.id||0].boss),
     foot:!saved?'进度仅本页有效':again?'最高纪录保留':'层层满血 · 装备随行 · 失败重试本层'}
 }
 if(page==='campaign'){
   const rows=[['出战','launch'],difficulty]
   if(checkpoint)rows.splice(1,0,['续战','resume',stages[checkpoint.stage].name])
   return {...opts,title:'六案连战',rows,subtitle:'收容恶灵，获取灵异道具 · 两条隐藏支线',foot:checkpointError||(checkpoint&&focus===1?(checkpoint.pending?'继续领取战利品或选择路线':'从本关开头继续，计作一次重试'):'背包保留至本轮结束')}
 }
 if(page==='practice')return {...opts,title:'首领对决',subtitle:chapters[practiceIndex].hint,rows:[['挑战 '+chapters[practiceIndex].boss,'fight'],['关卡','next',chapters[practiceIndex].name],difficulty],foot:journey.canChallenge(practiceIndex)?'左右选关 · 专武三胜保底':'未解锁 · 仅供练习，不掉专武'}
 if(page==='records')return {...opts,title:'通关纪录',subtitle:'连战通关 '+clears+' 次',rows:[['返回','back']]}
 return {...opts,title:'游戏设置',subtitle:'偏好保存在当前浏览器',rows:[['音效','sound',muted?'关闭':'开启'],['震屏','shake',steady?'关闭':'开启'],['登场特写','intro',noIntro?'关闭':'开启'],['操作提示','tips',hints?'首次显示':'关闭'],['操作说明','help']],foot:touch?'点右上角返回':'按 Esc 返回'}
}
function bestLabel(key){const s=read('nightlamp.v4.'+key);return s?s.toFixed(1)+' 秒':'暂无'}
function navigate(to){page=to;focus=0}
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
function nextChapter(){return journey.nextChapter()}
function menuChoose(a){
 if(!a)return
 sound(510,810,.08,.035,'triangle')
 if(a==='newTower'||a==='climb'){startTower(a==='newTower');return}
 if(a==='back'){if(page==='practice')reset(0,run.hard);navigate(({practice:'more',campaign:'more',tower:'more',restartTower:'tower',equipment:'book',book:'more',records:recordParent})[page]||'home');return}
 if(a==='launch'){if(stage)reset(0,run.hard);navigate('home');launch();return}
 if(a==='resume'&&checkpoint){
   const {stage:index,bag,worn,pending,...state}=checkpoint
   run={...state,practice:false,campaign:true,retries:state.retries+(pending?0:1),mods:{},loot:newLoot()}
   for(const id of bag){
     run.loot.seen.add(id);run.loot.bag.push(makeDrop(id,0,0))
   }
   for(const id of worn)putOn(run.loot.bag.find(o=>o.kind===id)||makeDrop(id,0,0))
   navigate('home');enter(index,!!pending)
   if(pending){
     mode=pending.mode;enemy.hp=0;mobs=[];arrival=0
     t=pending.elapsed;player.parries=pending.parries;player.breaks=pending.breaks
     run.prize=pending.prize;run.payout=pending.payout
     if(mode==='won'){
       incident.resolved=pending.resolved
       run.offers=pending.offers.map(id=>makeDrop(id,240,151))
     }
   }
   return
 }
 if(a==='fight'){practiceFight(practiceIndex);return}
 if(a==='next'||a==='prev'){
   practiceIndex=(practiceIndex+(a==='next'?1:chapters.length-1))%chapters.length
   return
 }
 if(a==='hard'){reset(stage,!run.hard);return}
 if(a==='sound'){setMute();return}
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
function writeCheckpoint(raw){
 // Keep the latest state in memory when storage is unavailable. A later
 // successful profile save flushes both it and the matching rewards.
 checkpoint=raw?JSON.parse(raw):null
 if(settling||persist())return true
 checkpointError='续战仅本页有效 · 请检查存储空间'
 return false
}
function saveCheckpoint(pendingMode){
 const pending=pendingMode?{mode:pendingMode,elapsed:t,parries:player.parries,breaks:player.breaks,
   payout:run.payout,prize:run.prize,resolved:!!incident?.resolved,offers:run.offers?.map(o=>o.kind)}:undefined
 const {hard,path,relics,events,time,earned,peak,parries,breaks,retries,eventsWon,loot}=run
 const bag=loot.bag.map(o=>o.kind),worn=loot.worn.map(o=>o.kind)
 const raw=JSON.stringify({stage,pending,weapon:0,hard,path,bag,worn,relics,events,time,earned,peak,parries,breaks,retries,eventsWon})
 writeCheckpoint(raw)
}
const choosing=()=>mode==='won'&&!run.practice&&stage<5
function reset(index=0,hard=false){
 story=null
 run={hard,path:0,relics:[],earned:0,practice:index>0,time:0,parries:0,breaks:0,mods:{},events:shuffle([0,1,2,3,4,5]),retries:0,peak:0,eventsWon:0}
 enter(index)
 run.menuBest=read(scoreKey())||null
}
function advance(option){
 if(!choosing())return
 tally()
 run.campaign=true
 collectItem(run.offers[option])
 run.offers=null
 if(stage===1||stage===3){mode='fork';saveCheckpoint(mode)}
 else enter(stage+1)
}
// Values 0–2 count missed drops. 3 permanently records the weapon.
function bossPrize(index){
 const weapon=window.bossArms[index]
 if(!weapon||profile.trophies[index]===3)return ''
 if(!journey.canChallenge(index))return run.duel?'仅供练习 · 山河图解锁后可掉专武':''
 const n=profile.trophies[index]
 if(n===2||Math.random()<(run.explore ? .60 : .35)){
   profile.trophies[index]=3
   sound(710,1670,.42,.07,'triangle')
   return '收容物入藏 · '+weapon.name+'　背包可装备'
 }
 profile.trophies[index]++
 return '收容物 · '+weapon.name+'　'+(n===1?'下次必得':'再胜两次必得')
}
function complete(){
 if(run.tower)return clearTowerFloor()
 if(run.practice)return settleVictory()
 settling=true
 try{settleVictory()}finally{settling=false}
 if(!persist())checkpointError='进度仅本页有效 · 请检查存储空间'
}
function settleVictory(){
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
   if(stage===6||stage===7){
     mode='relic';saveCheckpoint(mode);return
   }
   if(stage===5&&run.path===3){
     tally();enter(8);showStory('abyss','ready');return
   }
 }
 if(choosing()){run.offers=spoils();saveCheckpoint(mode);return}
 if(!run.practice){
   writeCheckpoint('')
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
const keys=new Set(),pointers=new Map()
let pausedFrom,queued={},player,enemy,bullets,bits,echoes,numbers,t=0,anim=0,mode,freeze,shake,flash,mouse=null,last=0,muted=!!read('nightlamp.mute'),ac,noise,bus,touch=matchMedia('(pointer:coarse)').matches
function setMute(){
 muted=!muted
 save('nightlamp.mute',Number(muted))
 if(bus)bus.gain.setTargetAtTime(muted?0:.82,ac.currentTime,.012)
 if(!muted)sound(720,930,.09,.045)
}
function sound(f,end,len,vol=.08,wave='sine',filter=0){
 if(!ac||muted)return
 const n=ac.currentTime,v=ac.createGain(),s=wave==='noise'?ac.createBufferSource():ac.createOscillator()
 if(wave==='noise')s.buffer=noise
 else{s.type=wave;s.frequency.setValueAtTime(f,n);s.frequency.exponentialRampToValueAtTime(end,n+len)}
 v.gain.setValueAtTime(.0001,n)
 v.gain.linearRampToValueAtTime(vol,n+.003)
 v.gain.exponentialRampToValueAtTime(.0001,n+len)
 if(filter){
   const band=ac.createBiquadFilter()
   band.type='bandpass';band.Q.value=.85
   band.frequency.setValueAtTime(filter,n)
   band.frequency.exponentialRampToValueAtTime(max(80,filter*.28),n+len)
   s.connect(band).connect(v)
 }else s.connect(v)
 v.connect(bus);s.start(n);s.stop(n+len)
}
function unlock(){
 if(!ac&&window.AudioContext){
   ac=new AudioContext()
   bus=ac.createGain();bus.gain.value=muted?0:.82
   const limiter=ac.createDynamicsCompressor()
   limiter.threshold.value=-14;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.14
   bus.connect(limiter).connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*.45,ac.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=random()*2-1
 }
 if(ac?.state==='suspended')ac.resume()
}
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
function beginIntro(){
 if(run.introduced||noIntro)return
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
function expedition(drill){
 const a=run.trail=window.createDungeon(stage,arenaLayout(),run.realm)
 a.shrine=shrine
 a.loot=run.loot
 a.rewards={rooms:0,dust:0,gear:0,streak:false}
 a.stats={attack:0,move:0,haste:0,reload:0,dodge:0,health:0}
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
 resetKit()
 shock=window.createShockwave()
 player.aftercut=null;player.tailwind=0;player.lightning=null;player.great=false
 const a=run.trail
 a.room=index;a.discover()
 const r=currentRoom()
 r.steps=[]
 r.nextFoot=0
 a.camX=r.x;a.camY=r.y
 followTrail(dir?0:1)
 walls=r.layout;bullets=[];echoes=[];numbers=[];bits=[]
 player.swing=0;player.vx=player.vy=0
 incident.last=incident.lastSlay=-10;incident.streak=0;player.frenzy=0
 a.rings=[];a.chains=[];a.lastRoar=null;a.bestStreak??=0
 if(r.kind==='boss'){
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
   if(enemy.venue&&wall(shrine.x,shrine.y,12))Object.assign(shrine,{x:240,y:151})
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
   a.terrain=window.createTerrain(id,index,0,r.floor,r.kind)
   const vents=cache==='fire'||id===0||r.kind==='trap'&&cache!=='wind'
   a.fire=vents?window.createFireVents(r,stage):null
   a.spikes=r.kind==='trap'||cache==='iron'&&r.kind==='guard'?window.createSpikes(stage):null
   player.immune=max(player.immune,.48)
 }
 if(dir)sound(180,440,.16,.055,'triangle')
}
function reinforce(){
 const a=run.trail,team=a.waves[a.wave++]
 spawnPack(team,a.wave)
 if(a.wave>1)sound(95,230,.22,.06,'triangle')
}
function spawnPack(team,wave){
 const spots=window.hordeSpots(player,wave,wall,mobs,inside()?currentRoom().floor:null)
 const pack=Array.from(team,(kind,i)=>{
   const {x,y}=spots[i],captain=kind==='C',elite=captain||kind==='c'
   const role='ihbmw'.includes(kind)?kind:null
   const hp=({w:31+stage*2,i:12+stage,h:23+stage*2,b:17+stage,m:39+stage*3})[kind]??
     (captain?156+stage*13:elite?48+stage*3:kind==='l'?39+stage*2:25+stage*2)
   const wait=.16+(i%4)*.07
   spark(x,y-6,kind==='b'?amber:violet,5,48)
   return {...fighter('minion',x,y,run.lethal&&elite?round(hp*1.2):hp),role,elite,captain,lancer:kind==='l'||kind==='h',guard:kind==='g'?3:0,
     stage,angle:angle({x,y},player),cd:wait+.18,stun:wait,side:i%2?1:-1}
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
function killStreak(b,type,source){
 const a=crowd()
 if(b.role==='b')a.chains.push({x:b.x,y:b.y,at:t+.09})
 if(inside()){
   if(b.elite)bounty('elite')
   if(b.role==='m')bounty('mage')
   if(b.role==='w')bounty('shadow')
   if(type==='trap'&&source==='terrain')bounty('trap')
 }
 if(type==='trap')return
 incident.streak=t-incident.lastSlay<2.4?incident.streak+1:1
 incident.lastSlay=t
 a.bestStreak=max(a.bestStreak,incident.streak)
 bounty('streak',incident.streak)
 if(inside()&&incident.streak===10&&!a.rewards.streak){
   a.rewards.streak=true;bankDust(1,'十连斩')
 }
 if(incident.streak%5===0){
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
   // Stagger nearby light troops, but preserve elite casts and bomb timers.
   for(const m of mobs)if(m.hp&&!m.captain&&!m.elite&&m.role!=='b'&&dist(m,player)<=72){
     const d=angle(player,m)
     m.vx=cos(d)*118;m.vy=sin(d)*118
     m.stun=max(m.stun,.21);m.wind=m.lunge=0
   }
 }
}
function hordeEffects(){
 const a=crowd()
 a.rings=a.rings.filter(o=>t-o.at<.32)
 while(a.chains.length&&a.chains[0].at<=t){
   const o=a.chains.shift()
   a.rings.push({...o,r:76,c:amber})
   spark(o.x,o.y-8,amber,28,135)
   impact(3,.04)
   for(const m of mobs)if(dist(o,m)<=76)damage(38,angle(o,m),'blast',m)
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
 if(!outcome)return
 if(outcome==='lost'&&!run.training)incident.hurt=true
 mode=outcome;keys.clear();pointers.clear()
}
function clearRoom(){
 const a=run.trail,r=currentRoom()
 if(r.cleared)return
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
 kit={bossArt:window.createBossArms(),guns:window.createRanged(),bossAt:0,casts:[],rush:window.createKillRush(),lastImpact:-1,strikes:[],saws:[],bolts:[],bursts:[],pending:[],bell:null,bellAt:0,arrows:0}
}
const relicData={
 sunblade:['七星镇尸剑','第三刀斩出贯穿前方的金色剑气',{sunblade:1}],
 storm:['五雷丧门炮','每三发射击追加一道贯穿雷光',{storm:1}],
 lotus:['纸嫁衣匣','每三发射击在近敌脚下绽开红莲'],
 wisp:['剪影双刀','闪避后双刀交斩，击杀后追斩近敌'],
 drum:['人皮鼓','第三刀向四周震出金色音浪'],
 nova:['焚香灰','每三发射击召来一颗陨火'],
 thorn:['封棺钉','闪避时在起点引爆骨刺'],
 rune:['斩鬼符','弹反时向前方射出三道剑气'],
 tide:['沉江玉','第三刀击出一圈碧浪'],
 rifle:['穿魂铳','射出一线贯穿整排敌人的重弹',{rifle:1}],
 crossbow:['纸鸦连弩','一扣扳机，三拍五箭扇形展开',{crossbow:1}],
 split:['照骨镜','射击命中后折射至另一名敌人'],
 vortex:['阴风眼','弹反时吸聚附近敌人并震击'],
 fuse:['引尸香','击杀后尸爆，连环引爆至多三次'],
 moon:['缺月骨坠','第三刀追加一道回旋飞锯'],
 great:['阴差斩马刀','第三刀挥出 40 米大刀，环斩一周',{'斩月':1}],
 flame:['焚尸刀','第三刀沿刀锋连续喷发三道地火',{flame:1}],
 star:['三更弩','第三发射出三箭，狂斩时每发散射',{'三连矢':1}],
 spear:['赶尸雷枪','闪避刺穿沿途敌人，留下雷迹',{spear:1}],
 fan:['白事纸扇','成功弹反时向四周发射十二枚飞刃',{fan:1}],
 mirror:['镜中刀','第二刀在近敌脚下留下交叉斩'],
 comet:['落棺锤','落地震击，中心重创，闪反扩大范围'],
 blood:['僵尸牙','副武器九次命中回一心，绝境刷新闪避'],
 echo:['回魂鼓','副武器命中后原地追击，可碎冰'],
 wheel:['索命飞锯','第三刀掷锯，往返各命中一次'],
 bow:['锁魂雷弩','射中三次或弹反命中，雷击至多四敌'],
 frost:['含尸玉','副武器挂霜，2.2 秒内再中碎冰'],
 ember:['鬼火珠','副武器引爆，碎冰时威力翻倍'],
 magnet:['招魂铃','副武器聚怪，冷却两秒']
}
// Each recipe has one trigger and one modifier. A stored item cannot activate it.
const recipes=[
 ['wheel','moon','双月回旋','两锯分飞，回程伤害提高'],
 ['bow','split','雷网','连锁上限从四人增至七人'],
 ['comet','vortex','引力坠','落地先聚怪，再砸下重锤'],
 ['mirror','fuse','爆裂镜','交叉斩后追加一次爆炸'],
 ['frost','ember','冰火裂变','碎冰引发双倍爆炸'],
 ['lotus','nova','红莲天劫','三发后再落两轮陨火','volley','rain'],
 ['lotus','magnet','花海葬','三发后先聚怪再炸开花海','volley','garden'],
 ['lotus','ember','业火连华','三发后沿射线连爆三朵红莲','volley','blossom'],
 ['wisp','thorn','千棘影步','闪避路径连续刺爆','dash','trail'],
 ['wisp','moon','蝶舞残月','落地时向四方掠出月刃','dash','cross'],
 ['wisp','frost','霜蝶','落地时冻结近敌并引发冰爆','dash','ice'],
 ['drum','tide','海啸','第三刀向前掀起三重浪','cut','surf'],
 ['drum','rune','万剑归宗','弹反后八剑向外齐发','parry','swords'],
 ['drum','echo','山崩','第三刀延迟震出更大音浪','cut','quake'],
 ['wheel','tide','潮汐轮','第三刀左右分出两道水刃','cut','fork'],
 ['bow','nova','雷火齐鸣','三发后落雷追击三名敌人','volley','hunt'],
 ['mirror','rune','镜花阵','第二刀在目标处绽开剑阵','second','rose'],
 ['comet','thorn','裂地','落地沿闪避方向连续地裂','dash','crack'],
 ['sunblade','tide','日出沧海','第三刀斩出三道金色剑气','cut','sun'],
 ['storm','split','雷霆十字','第三发在近敌处爆开十字雷','volley','thunder'],
 ['spear','thorn','奔雷','闪避结束从背后追出雷枪','dash','spear'],
 ['fan','rune','剑羽风暴','弹反时释放一圈追击剑雨','parry','hunt'],
 ['flame','nova','流星火雨','第三刀在近敌处落下陨火群','cut','rain'],
 ['great','moon','月蚀','第三刀追加一圈月华冲击','cut','eclipse'],
 ['star','lotus','繁星花雨','第三发在三名敌人脚下开花','volley','flowers'],
 ['rifle','split','折光炮','第三发再射出两道斜向激光','volley','fork'],
 ['crossbow','nova','火羽','第三发向前连降三枚陨火','volley','blossom']
]
const regularIds=Object.keys(relicData)
const poolSize=regularIds.length
// Tower saves describe the start of a floor. A defeat cannot multiply drops.
function towerProgress(data){
 const count=n=>Number.isSafeInteger(n)&&n>=0
 const highest=count(data?.highest)?min(50,data.highest):0
 const best=highest===50&&Number.isFinite(data.best)&&data.best>0?data.best:0
 const result={highest,best,next:null}
 const n=data?.next
 if(!n||!count(n.id)||n.id>=50||n.id>highest||!Number.isFinite(n.time)||n.time<0||
    ![n.retries,n.parries,n.breaks,n.peak].every(count))return result
 const valid=list=>Array.isArray(list)&&list.length<=poolSize&&new Set(list).size===list.length
 if(!valid(n.bag)||!valid(n.worn)||!n.bag.every(k=>regularIds.includes(k)))return result
 for(const id of n.worn){
   if(!n.bag.includes(id)&&!profile.trophies.some((v,i)=>v===3&&id==='boss'+i))return result
 }
 for(const id of n.worn){
   const slot=lootSlot(id)
   if(n.worn.filter(k=>lootSlot(k)===slot).length>(slot==='配件'?2:1))return result
 }
 result.next=n
 return result
}
function startTower(fresh){
 const tower=profile.tower
 if(fresh){
   tower.next={id:0,time:0,peak:0,retries:0,parries:0,breaks:0,bag:[],worn:[]}
   persist()
 }
 const {id,time,peak,retries,parries,breaks,bag,worn}=tower.next
 equip(0)
 run={tower:true,duel:true,practice:true,chapterId:id,realm:window.realms[id-9],hard:false,
   time,peak,retries,parries,breaks,earned:0,path:0,relics:[],events:[],mods:{}}
 enter(themeFor(id))
 for(const key of bag){
   run.loot.bag.push(makeDrop(key,0,0));run.loot.seen.add(key)
 }
 for(const key of worn)putOn(run.loot.bag.find(o=>o.kind===key)||makeDrop(key,0,0))
 navigate('home');start()
}
function towerBreak(){
 return run.tower&&mode==='won'&&run.chapterId<49
}
function changeGear(item,old){
 putOn(item,old)
 if(towerBreak()){
   profile.tower.next.worn=run.loot.worn.map(o=>o.kind)
   persist()
 }
}
function clearTowerFloor(){
 const tower=profile.tower,l=run.loot,floor=run.chapterId+1
 tower.highest=max(tower.highest,floor)
 const total=run.time+t
 if(floor===50){
   tower.best=tower.best?min(tower.best,total):total
   tower.next=null;run.best=tower.best
   run.discovery='五十层尽破 · '+(run.retries?'重试 '+run.retries+' 次':'无重试登顶')
   sound(523,1046,.55,.08,'triangle')
 }else{
   // The opener uses the standard duel draft. Then grant a new item every other floor.
   const gear=floor%2===0?drawGear(l,'elite',nextDropSlot(l)):null
   if(gear){
     const item=makeDrop(gear,player.x,player.y)
     collectItem(item);run.towerDrop=item
   }
   tower.next={id:floor,time:total,peak:max(run.peak,player.peak),retries:run.retries,
     parries:run.parries+player.parries,breaks:run.breaks+player.breaks,
     bag:l.bag.map(o=>o.kind),worn:l.worn.map(o=>o.kind)}

 }
 persist()
}
profile.collection=profile.collection.filter(id=>regularIds.includes(id))
function unlockedGear(){
 const ids=new Set(profile.collection.filter(id=>regularIds.includes(id)))
 profile.trophies.forEach((rank,i)=>{if(rank===3)ids.add('boss'+i)})
 return ids
}
function equipLoadout(){
 for(const id of planner.current()){
   const item=makeDrop(id,0,0)
   run.loot.bag.push(item)
   if(regularIds.includes(item.kind))run.loot.seen.add(item.kind)
   putOn(item)
 }
}
window.bossArms.forEach((weapon,i)=>{
 const {name,desc,cue}=weapon
 if(weapon.trigger==='shot')weapon.form=/[弓弩]$/.test(name)?'crossbow':/炮$/.test(name)?'storm':/铳$/.test(name)?'rifle':null
 relicData['boss'+i]=[name,cue+' · '+desc,{bossArt:i+1}]
})
relics.forEach(([name,trigger,effect],i)=>{relicData['seal'+i]=[name,trigger+'，'+effect]})
profile.tower=towerProgress(profile.tower)
// Bind each recovered weapon to a charm. Follow-ups inherit its cast gate and cooldown.
const hauntEffects={
 ash:['fuse','落点连炸三次'],frost:['frost','脚下结冰，冻住近敌'],
 wake:['tide','身后翻起三重阴浪'],cut:['rune','十字封住敌人去路'],
 bell:['echo','余音再震两次'],grave:['thorn','敌人周围升起骨刺'],
 pull:['magnet','聚怪后引爆鬼火'],mirror:['split','从两侧夹击敌人'],
 shade:['moon','月轮回收至身边'],star:['nova','三束冥火追击敌群']
}
const hauntPairs=[
 'ash 鬼门添丁','frost 雪下埋骨','grave 炉中人','cut 纸人开眼','pull 沙下招魂',
 'mirror 阴阳眼','shade 镜里捞月','bell 丧钟回叩','star 日食三更','grave 坟头起土',
 'frost 狐嫁雪','ash 返魂火','cut 风剪人影','pull 百口吞灯','wake 黄泉倒流',
 'mirror 替死双生','bell 木鱼夜哭','shade 无月长街','star 天狗引雷','wake 龙宫送葬',
 'mirror 花轿无人','shade 借寿还魂','cut 灯下无影','ash 纸马还乡','grave 荒坟点兵',
 'bell 散场不散','cut 断桥索命','mirror 画皮成双','star 香尽人归','pull 阴秤收魂',
 'wake 井底回潮','star 驿路鬼灯','frost 灰雪封棺','grave 槐下葬花','shade 水中尸月',
 'cut 红线缝魂','pull 墨池吞名','mirror 梦中替身','ash 泪烛复燃','wake 百鬼借道',
 'frost 哑泉封喉','grave 六印镇尸','bell 城下擂棺','mirror 逆光留影','wake 白骨争渡',
 'ash 空棺走火','cut 风铃裁影','pull 百目同窥','bell 三更叩门','shade 阴卷销名'
]
hauntPairs.forEach((pair,i)=>{
 const [kind,name]=pair.split(' '),[charm,effect]=hauntEffects[kind]
 const cue=window.bossArms[i].cue||'第三刀'
 recipes.push(['boss'+i,charm,name,cue+' · '+effect,'haunt',kind])
})
const forge=window.createForge({profile,persist,regularIds,relicData,lootSlot,unlockedGear,recipes,chapters,journey,u,text,box,panel,sound})
const planner=window.createLoadouts({profile,unlockedGear,recipes,lootSlot,relicData,persist,
 u,box,text,panel,sound,isSaved:()=>saved,close:closeBag,train:()=>trainingAction('setup')})
const training=window.createTraining({chapters,themeFor,planner,relicData,u,text,box,panel,action:trainingAction,touch:()=>touch})
function practiceDeath(){
 const replay={id:run.chapterId,room:!!inside(),origin:run.tabooStart,attempt:run}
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
 pointers.clear();keys.clear();mouse=null;bagUI.reset()
 if(action==='setup'||action==='loadout'){
   if(run.training)reset()
   if(action==='setup')mode='training'
   else openLoadout()
   return
 }
 const s=training.begin(replay)
 // Reuse real enemy AI, hit boxes and gear. No expedition, campaign or duel rewards.
 run={practice:true,training:s,chapterId:s.id,realm:window.realms[s.id-9],hard:false}
 equip(0);enter(themeFor(s.id));equipLoadout()
 if(s.room){
   enemy.arena=false;enemy.venue=null
   s.rule=window.caseTaboos[s.id].room
   expedition(s)
 }else if(!enemy.arena)expandArena()
 if(s.drill){
   if(!s.room){s.name=chapters[s.id].boss;s.rule=window.caseTaboos[s.id]}
   if(replay?.origin)Object.assign(player,replay.origin)
   if(s.room)followTrail(1)
   invokeTaboo(s.room)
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
function lootSlot(id){
 return relicData[id][2]?'主武器':['wheel','mirror','comet','bow','wisp','lotus','drum'].includes(id)?'副武器':'配件'
}
function newLoot(){
 return {deck:window.createLootDeck(),seen:new Set(),drops:[],bag:[],worn:[],dry:0,opened:0}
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
 return l.deck.roll(source,l.seen,slot,choices)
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
 if(!id)return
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
 const o=makeDrop(id,x,y,source!=='mob')
 r.drops.push(o);l.seen.add(id);l.drops.push(id)
 sound(o.rare?830:660,o.rare?1660:990,.19,.045,'triangle')
 return o
}
function rollKillLoot(b){
 const r=currentRoom(),l=run.trail.loot
 // Leave one draw for the room captain.
 if(l.seen.size>=poolSize-Number(!(run.trail.keys&2)&&!b.captain))return
 if(b.elite){
   if(b.captain||Math.random()<.75)spawnLoot('elite',b)
 }else if(!r.mobDrop){
   l.dry++
   if(l.dry>=(l.drops.length?10:5)||Math.random()<(l.drops.length?.065:.25)){
     r.mobDrop=true;l.dry=0;spawnLoot('mob',b)
   }
 }
}
function pairable(o,v){
 return recipes.some(([a,b])=>o.kind===a&&v.kind===b||o.kind===b&&v.kind===a)
}
function swapTarget(o,worn=run.loot.worn){
 const same=worn.filter(v=>v.slot===o.slot)
 if(o.slot!=='配件')return same[0]||null
 if(same.length<2)return null
 if(same.includes(o))return o
 // Score the two legal outfits. On a tie favor a new link, then stable bag order.
 const score=old=>{
   const combos=planner.combos(worn.map(v=>v===old?o.kind:v.kind))
   return combos.length*2+Number(combos.some(([a,b])=>a===o.kind||b===o.kind))
 }
 return score(same[1])>score(same[0])?same[1]:same[0]
}
function putOn(o,old=swapTarget(o)){
 const l=run.loot
 if(old){
   for(const key of Object.keys(old.mods))delete run.mods[key]
   l.worn.splice(l.worn.indexOf(old),1)
   if(old.slot==='副武器')kit.arrows=0
   if(old.kind==='blood')player.souls=0
   if(old.kind==='frost')for(const m of targets())m.frostUntil=0
   if(old.slot==='主武器')player.volley=0
 }
 if(o!==old){
   Object.assign(run.mods,o.mods)
   l.worn.push(o)
 }

}
function collectItem(o){
 const l=run.loot
 if(l.bag.some(v=>v.kind===o.kind))return
 l.seen.add(o.kind);l.bag.push(o)
 if(run.explore&&regularIds.includes(o.kind)&&!profile.collection.includes(o.kind)){
   run.trail.rewards.gear++
   profile.collection.push(o.kind);persist()
 }
 const stored=!!swapTarget(o)
 if(!stored)putOn(o)
 const combo=!stored&&planner.combos(l.worn.map(v=>v.kind)).find(([a,b])=>a===o.kind||b===o.kind)
 pop(player,combo?'激活 · '+combo[2]:(stored?'入袋 · ':'装备 · ')+o.name,o.rare||combo?amber:cyan)
 spark(player.x,player.y-10,o.rare?amber:cyan,12,80)
 sound(440,1120,.18,.05,'triangle')
}
function equipDrop(o){
 const r=currentRoom()
 r.drops.splice(r.drops.indexOf(o),1)
 collectItem(o)
}
function duelDrop(b){
 if(run.tower&&run.chapterId>0)return
 const l=run.loot
 if(!run.duel||!b.hp)return
 b.prizes??=0
 while(b.prizes<4&&b.hp<=b.max*[.88,.63,.39,.21][b.prizes]){
   const id=drawGear(l,'elite',[0,2,1,1][b.prizes++])
   if(id)collectItem(makeDrop(id,b.x,b.y))
 }
}
function castSaw(p){
 const twin=bonus('wheel')&&bonus('moon')
 for(const offset of twin?[-.24,.24]:[0])
   kit.saws.push({x:p.x,y:p.y,a:p.angle+offset,twin,age:0,hit:new Set(),back:false})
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
 kit.pending.push({origin:{x:player.x,y:player.y},group})
}
function relicHit(m,power,heading,repeat=false,source){
 if(m.shift||m.lift>12||mode!=='play')return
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
   source=relicData.sunblade[0]
   if(bonus('sunblade'))beam(p,h,gold,38,.11)
   source=relicData.drum[0]
   if(bonus('drum'))ring(p,90,gold,21,.13,true)
   source=relicData.tide[0]
   if(bonus('tide'))ring(p,78,mint,16,.2)
 }
 if(event==='volley'){
   source=relicData.storm[0]
   if(bonus('storm'))beam(p,h,blue,41,.04,410)
   source=relicData.lotus[0]
   if(bonus('lotus'))bloom(q,26,.2,true)
   source=relicData.nova[0]
   if(bonus('nova'))star(q,fire,20,.28)
 }
 if(event==='dash'){
   source=relicData.wisp[0]
   if(bonus('wisp'))for(const s of [-1,1]){
     const a=h+s*.76
     beam(offset(q,-76,a),a,pink,22,s<0?.06:.16,152,true)
     if(s>0)kit.casts.at(-1).shadow=q
   }
   source=relicData.thorn[0]
   if(bonus('thorn'))ring(kit.takeoff||p,66,'#de92ff',25,.06)
 }
 source=relicData.rune[0]
 if(event==='parry'&&bonus('rune'))for(const a of [-.34,0,.34])beam(p,h+a,gold,24,.06,175)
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
     case 'rain':for(const s of [-1,1])star(offset(q,31,h+s*PI/2),fire,21,s<0?.26:.43);break
     case 'garden':kit.bell={x:q.x,y:q.y,end:t+.43,speed:240};bloom(q,29,.45);break
     case 'blossom':for(let i=1;i<=3;i++)bloom(offset(p,i*56),17,.08*i);break
     case 'trail':for(let i=0;i<3;i++)ring(offset(p,-22*i),38,pink,12,.08*i);break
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
     case 'sun':for(const s of [-1,1])beam(p,h+s*.5,gold,29,.15);break
     case 'thunder':rays(q,4,blue,13,.12);break
     case 'spear':beam(kit.takeoff||p,h,blue,35,.04);break
     case 'eclipse':ring(p,159,'#da98ff',22,.26);break
   }
 }
}
function updateCasts(){
 let loud=false
 for(const o of kit.casts){
   if(o.spent||t<o.at)continue
   o.spent=true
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
     if(o.shape==='ice'&&m!==enemy&&!m.captain){m.stun=max(m.stun,.55);m.wind=m.lunge=0}
     if(o.secondary)relicHit(m,o.n,beam?o.a:angle(o,m),false,o.source)
     else damage(o.n,beam?o.a:angle(o,m),'relic',m,0,o.source)
   }
 }
 if(kit.casts.length)kit.casts=kit.casts.filter(o=>t-o.at<.29)
}
function updateKit(dt){
 const k=kit
 updateCasts()
 const combat={targets,spark,sound,wall,hit:(m,n,h,id)=>damage(n,h,'shot',m,0,relicData[id][0])}
 k.guns.update(dt,combat)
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
     if(s.hit.has(m)||dist(m,s)>26+(m===enemy?10:0))continue
     s.hit.add(m)
     relicHit(m,s.back?(s.twin?34:24):18,s.a,false,s.twin?'双月回旋':bonus('wheel')?'索命飞锯':'缺月骨坠')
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
   spark(o.x,o.y-7,'#ff8036',14,105)
   for(const m of targets())if(dist(o,m)<=o.r&&(o.source!=='焚尸刀'||!blocked(o,m)))damage(o.n,angle(o,m),'relic',m,o.depth,o.source)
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
 k.bursts=k.bursts.filter(o=>t-o.at<.23)
}
function drawCasts(){
 for(const {x,y,a,shape,r,c,at} of kit.casts){
   const age=t-at
   if(age<-.2)continue
   const k=clamp(age/.29,0,1),fade=1-k
   g.save();g.translate(round(x),round(y)-9)
   g.globalAlpha=age<0?.34:fade*.85
   g.globalCompositeOperation=shape==='beam'?'lighter':'source-over'
   if(shape==='beam'){
     g.rotate(a)
     const w=age<0?1:11*fade
     g.fillStyle=c+'55';g.fillRect(0,-w,r,w*2)
     g.fillStyle=c;g.fillRect(0,-w*.4,r,w*.8)
     g.fillStyle=white;g.fillRect(0,-1,r,2)
     for(const s of [-1,1])for(let j=0;j<4;j++){
       const i=(j*.25+k*.5)%1*r
       g.fillStyle=c;g.fillRect(i,s*(5+9*k),min(r-i,18),2)
     }
   }else{
     const radius=r*(age<0?.4:.35+.65*(1-fade**4))
     if(shape==='star'&&age<.08){
       const z=min(0,age*640)
       line(25,z-96,0,z,c,6);line(25,z-96,0,z,white,2)
       glow(0,z,22,c+'bc')
     }
     if(age>=0)glow(0,0,r*.84,c+'65')
     g.rotate(k*.75)
     const petals=shape==='flower',n=petals?8:shape==='ice'?6:10
     for(let i=0;i<n;i++){
       g.rotate(TAU/n)
       if(petals||shape==='ice'){
         const w=radius*(petals?.17:.065)
         for(const s of [-1,1]){
           line(0,0,radius*.57,s*w,c,2)
           line(radius*.57,s*w,radius,0,c,2)
         }
         line(radius*.3,0,radius*.85,0,white,1)
       }else{
         arc(0,0,radius,0,.49,c,3)
         arc(0,0,radius*.9,.08,.54,white,1)
         px(radius,0,3,3,white)
       }
     }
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
     arc(x,y,r*(.46+.54*f),0,TAU,amber,3)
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
const roomStat=key=>(run.trail?.stats?.[key]||0)/100
const offerings={
 bless:[['踏风','移速 +18%',{move:18}],['轻身','闪避冷却 −20%',{dodge:20}]],
 curse:[['重锋','攻击 +25%  移速 −10%',{attack:25,move:-10}],['疾刃','攻速 +30%  攻击 −8%',{haste:30,attack:-8}]],
 elite:[['破军','攻击 +15%',{attack:15}],['连击','攻速 +20%',{haste:20}]],
 resolve:[['决意','攻击 +15%  闪避冷却 −10%',{attack:15,dodge:10}]],
 stash:[['强体','生命上限 +2，回复两心',{health:2}]],
 secret:[['星辉','攻击 +10%  闪避冷却 −10%',{attack:10,dodge:10}]]
}
const arsenal={
 storm:['快装','装填速度 +35%',{reload:35}],
 wind:['风行','移速 +12%  闪避冷却 −10%',{move:12,dodge:10}],
 fire:['燃锋','攻击 +18%',{attack:18}],
 iron:['破阵','攻击 +10%  攻速 +10%',{attack:10,haste:10}],
 moon:['月影','攻速 +15%  装填速度 +15%',{haste:15,reload:15}]
}
function roomRewards(){
 if(!freeRoom()||currentRoom().used)return []
 const kind=currentRoom().kind
 const options=kind==='armory'?[arsenal[run.trail.rule.cache]]:offerings[run.lethal&&kind==='stash'?'resolve':kind]
 return (options||[]).map(([name,desc,stats],i,list)=>{
   const chest=list.length===1
   return {x:chest?240:i?323:157,y:chest?151:154,kind,chest,name,desc,stats}
 })
}
function nearbyTreasure(){return treasures().filter(o=>dist(player,o)<42).sort((a,b)=>dist(player,a)-dist(player,b))[0]}
function claimTreasure(){
 if(enemy.taboo)return
 const o=nearbyTreasure()
 if(!o)return
 const a=run.trail,r=currentRoom()
 if(o.slot){equipDrop(o);return}
 r.used=true;r.claimX=o.x
 if(o.chest){
   r.openedAt=t;a.loot.opened++
   roomTaboo('开箱')
 }
 for(const [key,n] of Object.entries(o.stats))a.stats[key]+=n
 if(o.stats.health){player.max+=o.stats.health;player.hp+=o.stats.health}
 if(o.stats.dodge){
   const factor=(1-roomStat('dodge'))/(1-roomStat('dodge')+o.stats.dodge/100)
   player.cooldown*=factor;player.evade*=factor
 }
 a.effects.push(o.name+' · '+o.desc)
 pop(player,o.desc,r.kind==='curse'?violet:amber)
 spark(o.x,o.y-16,r.color,22,88)
 sound(490,1260,.28,.075,'triangle')
}
function objective(){
 const a=run.trail,r=currentRoom()
 if(r.kind==='armory'&&(mobs.length||!r.used))return r.name+' · '+(mobs.length?'清敌开箱 ':'靠近开箱 ')+a.dirs[a.route[r.id]][3]+' 挑战'+a.rooms[r.id+1].name
 if(mobs.length)return r.kind==='elite'?r.name+' · 清场取将印 或 '+a.dirs[a.route[r.id]][3]+' 去'+a.rooms[r.id+1].name:r.name+'  '+a.wave+'/'+a.waves.length+' 波 · 剩 '+mobs.length
 if(r.drops.some(o=>!o.returned)&&(r.used||!roomRewards().length)&&r.kind!=='lamp')return r.name+' · 靠近拾取灵异道具，可跳过'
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
   const [x,y]=r.floor.exits[d],[dx,dy]=a.dirs[d],next=a.rooms[r.doors[d]]
   if(!a.visible(r,d)){
     px(x-(dx?4:60),y-(dy?4:36),dx?8:120,dy?8:72,'#382836')
     continue
   }
   const open=openDoor(d),c=open?next.color:'#ff5b55'
   for(let i=-(dx?34:57);i<(dx?34:57);i+=4){
     px(x+i*dy,y+i*dx,dx?2:3,dx?3:2,open?c+'80':c)
   }
   if(open)for(const sign of [-1,1]){
     const X=x-dx*(6+sin(anim*4)*2),Y=y-dy*(6+sin(anim*4)*2)
     line(X,Y,X-7*dx+sign*6*dy,Y-7*dy+sign*6*dx,c,2)
   }
 }
 if(chestRoom(r)&&freeRoom())window.drawLootChest(g,240,151,anim,!!r.used,t-(r.openedAt??0))
 for(const o of r.drops)window.drawDrop(g,o.x,o.y,o.kind,anim,t-o.at,o.rare)
 for(const o of roomRewards())if(!o.chest)window.paintAltar(g,anim,o.x,o.y,o.kind,false)
 if(r.used&&['bless','curse'].includes(r.kind))window.paintAltar(g,anim,r.claimX||240,a.altars[r.kind]?154:151,r.kind,true)
}
function dungeonMap(big=false){
 const a=run.trail,rooms=a.rooms.filter(r=>r.seen)
 const xs=rooms.map(r=>r.x/416),ys=rooms.map(r=>r.y/175)
 const scale=big?min(21,66/max(1,max(...ys)-min(...ys)),124/max(1,max(...xs)-min(...xs))):11,x0=(big?152:391)-(max(...xs)+min(...xs))*scale/2,y0=(big?127:35)-(max(...ys)+min(...ys))*scale/2
 const X=r=>x0+r.x/416*scale,Y=r=>y0+r.y/175*scale
 const size=big?min(18,scale-3):7
 if(!big)box(350,3,82,64,'#061222c9')
 for(const r of rooms)for(const d in r.doors){
   const q=a.rooms[r.doors[d]]
   if(!q.seen||!r.visited&&!q.visited)continue
   box(min(X(r),X(q))-1,min(Y(r),Y(q))-1,abs(X(r)-X(q))+2,abs(Y(r)-Y(q))+2,'#8493a7')
 }
 for(const r of rooms){
   const x=X(r),y=Y(r),active=r===currentRoom()
   if(active)box(x-size/2-2,y-size/2-2,size+4,size+4,white)
   box(x-size/2,y-size/2,size,size,active?'#b53625':r.visited?'#274459':'#111d2e')
   if(big)text(r.mark,x,y,10,active?white:r.color)
   else box(x-2,y-2,4,4,active?white:r.used?'#677787':r.color)
 }
}
const sealsHint=()=>((run.trail.keys&1)?'◆':'◇')+' 灯印   '+((run.trail.keys&2)?'◆':'◇')+' 将印'
const corridor=()=>inside()&&currentRoom().kind==='trap'&&mobs.length>0
function trailHud(){
 const a=run.trail,r=currentRoom(),chief=mobs.find(m=>m.captain)
 const warning=mobs.length&&a.terrain?.warningActive?a.terrain.hint:null
 const edict=window.caseTaboos[run.chapterId].room
 const pending=!r.tabooDone&&r.kind===edict.room
 text(pending?r.name+' · '+edict.event+'禁忌 · '+edict.tip:objective(),244,11,pending?8:9,amber)
 if(!chief&&!corridor()){
   const hint=mobs.some(m=>m.role==='w'&&m.wind)?'影袭 · 先红后蓝':mobs.some(m=>m.role==='b')?'先打火罐 · 炸飞周围敌人':mobs.some(m=>m.role==='m')?'优先击杀紫衣咒师':a.terrain?.hint
   const risk=r.kind==='armory'?bossRisk(a.keys):null
   const wind=mobs.length&&r.floor.wind.some(p=>!(p.spentUntil>t)&&dist(p,player)<64)
   const q=a.rule.bounty
   const challenge=r.id===0&&t<3&&mobs.length?a.rule.title+' · '+q.label+' '+q.count+'/'+q.need+'  +'+q.dust+' 灯砂':null
   const shortcut=freeRoom()&&r.shortcut?a.dirs[r.shortcut][3]+' 捷径 · 可绕过主路，留意缺印惩罚':null
   const clue=t<r.clueUntil?r.scene.clues[Number(r.kind==='armory')]:null
   text(warning||clue||shortcut||risk?.hint||challenge||(wind?'闪过风阵 · 引雷连击':mobs.length?hint:sealsHint()),244,24,7,risk?.reward?amber:cyan)
 }
 if(chief){
   box(176,19,136,4,ink);box(177,20,134*chief.hp/chief.max,2,chief.rage?red:amber)
   text(chief.slam&&chief.wind?'震地 · 快离开红圈':chief.rage?['环射 · 迎面有缺口','双扇 · 留在中线','八方 · 弹反正前方'][stage%3]:a.terrain.hint,244,32,7,white)
 }else if(corridor()){
   text(warning||r.scene.trap+' · '+['移速降低','装弹减慢','闪避恢复减慢'][stage%3]+' · 避开红色地刺',244,24,7,amber)
 }
 dungeonMap()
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
 for(const d in r.doors){
   if(!openDoor(d))continue
   const [x,y]=r.floor.exits[d],[dx,dy,_,arrow]=a.dirs[d],q=a.rooms[r.doors[d]]
   const X=x-camera()-dx*30+dy*42,Y=y-cameraY()-dy*19-dx*24
   if(a.crossing)continue
   const far=X<24||X>456||Y<48||Y>246
   const short=d===r.shortcut
   text(arrow+(short?' 捷径·':' ')+q.name,far&&dy?240:clamp(X,36,444),far&&dx?142:clamp(Y,49,245),8,short?amber:q.color)
 }
 if(freeRoom())for(const o of treasures()){
   const x=o.x-camera(),y=o.y-cameraY()
   const dx=x-240,dy=y-145,k=max(abs(dx)/203,abs(dy)/84)
   if(k>1&&!o.returned&&(o.slot||o.chest)&&!a.crossing){
     u.save();u.translate(240+dx/k,145+dy/k);u.rotate(atan2(dy,dx))
     for(let j=0;j<5;j++)box(j, j-4,1,9-2*j,amber)
     for(let j=-3;j<=3;j++)box(-6+j,abs(j)-3,1,7-2*abs(j),j?amber:white)
     u.restore()
   }else if(x>16&&x<464&&y>80&&y<268)
     text(o.name,x,y-(o.slot?35:54),8,o.returned?'#b7b8c6':o.slot?amber:r.color)
 }
 const o=nearbyTreasure()
 if(o){
   const key=touch?'点此':'F  '
   const old=o.slot&&swapTarget(o)
   const action=o.chest?'领取增益':old?'放入背包':o.slot?'装备'+o.slot:'领取'
   if(mobs.length){
     panel(146,227,188,25,amber)
     text(key+action+' · '+o.name,240,240,9,white)
   }else{
     panel(121,213,238,43,r.kind==='curse'?violet:amber)
     text((o.slot?quality(o.kind)+' ':'')+o.name+' · '+o.desc,240,225,8,o.rare?amber:white)
     text(key+action+'   /   离开可跳过',240,243,8,amber)
   }
 }
}
function dungeonPause(){
 const a=run.trail
 box(72,81,336,1,'#76583d')
 box(230,89,1,102,'#76583d')
 dungeonMap(true)
 const q=a.rule.bounty
 text(a.rule.title+' · '+q.label+' '+q.count+'/'+q.need+(q.count>=q.need?' 已达成':'  +'+q.dust+' 灯砂'),157,178,7.5,amber)
 text('清场 '+a.rewards.rooms+' / 10    ·    灯砂 +'+a.rewards.dust,157,189,8,cyan)
 text(sealsHint(),322,95,9,amber)
 const s=a.stats
 const active=[
   ['攻击',s.attack],['攻速',s.haste],['移速',s.move],['闪避冷却',-s.dodge],['装填速度',s.reload],['生命上限',s.health]
 ].filter(([,n])=>n).map(([name,n])=>name+'  '+(n>0?'+':'−')+abs(n)+(name==='生命上限'?' 心':'%'))
 if(active.length)active.unshift('本局属性')
 const lines=active.length?active:['沿箭头穿门，可直接挑战首领',a.rooms.find(r=>r.kind==='lamp').name+'点灯，压制首领血量',a.rooms.find(r=>r.kind==='elite').name+'清场，取消追加连招']
 text(bossRisk(a.keys).hint,322,189,7,amber)
 lines.forEach((s,i)=>text(s,322,107+i*min(14,74/max(1,lines.length-1)),7,s.includes('冷却')?cyan:s.includes('−')?violet:white))
 text(arm.name+'  ·  '+t.toFixed(1)+' 秒   弹反 '+player.parries+'   破势 '+player.breaks+'   最高 '+player.peak+' 连击',240,236,7,cyan)
}
let burst,shock
function enter(index,restoringChoice=false){
 resetKit()
 if(!run.loot||run.explore||run.duel){
   run.loot=newLoot();run.mods={}
 }

 shock=window.createShockwave()
 burst=window.createBurst()
 run.tabooDeath=null;run.deathTip=null;run.introduced=false;run.prize=''
 stage=index;walls=stages[index].walls;hazard=null;nextHazard=1.65;serial=0
 player={...fighter('hero',147,162,run.lethal?1:run.hard?3:6),shots:0,volley:0,wards:0,chain:0,peak:0,lastHit:-10,parries:0,breaks:0,cooldown:.84,energy:6,combo:0,evade:0,shot:0,reload:0}
 if(run.daily?.rule===1)player.cooldown*=.5
 const size=run.realm?.size||([2,4,7].includes(stage)?1.32:1)
 enemy={...fighter('boss',331,146,round(chapter().hp*(run.lethal?1.3:run.daily?.rule===1?1.2:run.daily?.rule===3?1.3:1))),stage,identity:chapter().boss,design:run.realm?.design,size,cycle:0,cd:.78,limit:run.realm?12:stage===8?11:6,poise:0,rage:false}
 if(!run.explore&&(run.realm||run.duel||run.daily))expandArena()
 special=stage>=3?window.createArts(stage):null
 window.hitFX?.reset()
 incident=run.practice||stage>=6?null:{id:run.events[stage],resolved:false,kills:0,last:-10}
 arrival=0;run.discovery='';run.award=''
 const [x,y]=[[238,92],[233,213],[135,92],[225,209],[240,94],[240,212],[239,211],[238,92],[126,99]][stage]
 shrine={x,y,progress:0,lit:false}
 if(enemy.venue&&wall(x,y,12))Object.assign(shrine,{x:240,y:151})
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
   run.mods={};equipLoadout();expedition()
 }
 if(index>0&&!run.practice&&!restoringChoice)saveCheckpoint()
}
checkpoint=window.readLanternCheckpoint(checkpointKey,{ledger,incidents,regularIds,relicData,lootSlot,trophies:profile.trophies})
reset()
// Keep the scenery and collision centres in the same enlarged arena.
function arenaLayout(){return run.realm?.design?.walls||stages[stage].walls}
function expandArena(){
 enemy.arena=true
 if(!run.training||run.training.boss)enemy.venue=window.makeVenue(run.chapterId)
 if(enemy.venue){walls=[];return}
 walls=arenaLayout().map(([x,y])=>[round(240+(x-240)*1.09),round(151+(y-151)*1.16)])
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
 return enemy.arena?x<13+r||x>467-r||y<50+r||y>253-r:x<32+r||x>448-r||y<64+r||y>239-r
}
// Resolve the destination before drawing the tell. A blocked corner needs
// both room for the boss and an unobstructed first step back into the arena.
function bossLanding(x,y){
 const safe=(X,Y)=>!beyondArena(X,Y,10)&&!wall(X,Y,10)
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
 g.beginPath()
 if(enemy.arena)g.rect(13,50,454,203)
 else g.rect(32,64,416,175)
 g.clip()
}
function wall(x,y,r){
 if(inside()&&currentRoom().floor.outside(x,y,0))return true
 if(!inside()&&enemy?.venue)return enemy.venue.outside(x,y,r)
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
function spark(x,y,col,count,speed,dir){
 for(let i=0;i<count;i++){
   const h=dir==null?random()*TAU:dir+(random()-.5)*2.7,v=(.25+random())*speed,life=.09+random()*.25
   bits.push({x,y,vx:v*cos(h),vy:v*sin(h)-20,c:i%4?col:white,life,max:life})
 }
}
function pop(a,label,color){
 const x=a.x+random()*10-5
 if(typeof label==='number'){
   const recent=numbers.find(n=>n.target===a&&n.age<.12)
   if(recent){recent.label+=label;return}
 }
 let y=a.y-(a===enemy?43:31)
 // Offset simultaneous hits without turning a dense pack into a tall text column.
 for(let i=0;i<2&&numbers.some(n=>n.age<.12&&abs(n.x-x)<24&&abs(n.y-y)<12);i++)y-=13
 numbers.push({x,y,label,color,age:0,target:typeof label==='number'?a:null})
}
function impact(power,time){freeze=max(freeze,time);shake=max(shake,power);sound(160,38,.16,.14);sound(0,0,.12,.074,'noise')}
// Queue the counter instead of killing an attacker inside its own update.
function perfectDodge(){
 const p=player
 if(!p.dash||t>p.dodgeUntil||p.aftercut||mode!=='play')return
 bounty('dodge')
 p.aftercut={x:p.x,y:p.y,at:t,h:p.heading,spent:false,shards:0}
 p.energy=min(6,p.energy+2)
 chargeBurst('parry')
 pop(p,'闪反',cyan)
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
   window.hitFX?.add(b.x,b.y-14,heading,type,type==='reflect'?cyan:heavy?amber:arm.color)
   if(heavy&&!(kit.heavyAt>t)&&!(player.great&&type==='finisher'&&player.connected?.size>1)){
     kit.heavyAt=t+.045
     sound(type==='reflect'?1360:420,90,.16,.07,'triangle')
   }
 }
 // Heavy attacks shatter the shield. A flank bypasses it during wind-up.
 if(b.guard&&type!=='trap'&&(heavy||diff(b.angle,heading+PI)<PI*.42)){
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
 if(b.role!=='i'||b.hp)pop(b,heavy?'✦ '+n:n,heavy?amber:white)
 spark(b.x,b.y-15,type==='shot'?cyan:amber,heavy?26:10,heavy?151:85,heading)
 const recoil=b.strike||b.fury||b.dash?0:heavy?166:type==='shot'?25:66
 b.vx=cos(heading)*recoil;b.vy=sin(heading)*recoil
 // Group simultaneous relic impacts into one hit stop and one sound.
 if(type==='relic'){
   if(t-kit.lastImpact>.075){
     kit.lastImpact=t
     impact(b.hp?1.7:3,b.hp?.019:.042)
   }
 }else if(!(player.great&&type==='finisher'&&player.connected?.size>1)){
   // Piercing shots and overlapping swings can hit a whole pack on one tick.
   if(kit.hitAt!==t||heavy&&!kit.hitHeavy){
     kit.hitAt=t;kit.hitHeavy=heavy
     if(heavy)sound(player.great?110:165,42,.13,.06,'sine')
     impact(heavy?3.8:type==='shot'?1:2,heavy?.068:type==='shot'?.014:.034)
   }
 }
 if(b!==enemy){
   if(!b.hp){
     if(type!=='trap'&&bonus('fuse')&&depth<3)
       kit.bursts.push({source:'引尸香',x:b.x,y:b.y,r:65,at:t+.14,n:24,depth:depth+1})
     const multi=t-incident.last<=3
     if(crowd())killStreak(b,type,source)
     const launch=(inside()||run.training)&&!b.elite&&b.role!=='b'&&(type==='finisher'||type==='counter')
     kit.rush.add(b.x,b.y,heading,incident.streak||1,b.elite,launch?mobs.filter(m=>m!==b):null)
     if(type!=='trap'&&(inside()||run.training)&&kit.rush.cleave()){
       freeze=max(freeze,.055);shake=max(shake,3)
       sound(172,48,.19,.09,'triangle')
     }
     if(inside()){
       rollKillLoot(b)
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
     spark(b.x,b.y-12,amber,12,95)
     if(!incident.kills&&b.elite)checkIncident(1)
     if(multi)checkIncident(4)
     if(type==='finisher')checkIncident(5)
     incident.kills++;incident.last=t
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
   mode='won';spark(b.x,b.y-14,amber,58,133);impact(5,.1)
   sound(510,80,.4,.15,'triangle');keys.clear();pointers.clear()
   if(run.training){run.training.kills++;trainingCleared();return}
   complete();return
 }
 duelDrop(b)
 if(floorHP&&b.hp<=floorHP){
   b.tabooDone=true
   // A taboo may cancel a leap between the two legal endpoints.
   if(b.strike)Object.assign(b,bossLanding(b.x,b.y))
   b.strike=b.fury=null;b.lift=b.wind=b.dash=b.swing=b.vx=b.vy=0
   b.cd=.8;hazard=null;special?.reset();nextHazard=t+1.65
   invokeTaboo(false)
 }
 if(b.hp<=b.max/2&&!b.rage&&(!b.strike||run.explore)){
   b.strike=null;b.lift=0
   enrage(b);return
 }
 if(!b.taboo&&!b.stun&&!b.strike){
   b.poise+=(type==='reflect'?2:type==='shot'?.27:heavy?1.45:.7)

   if(b.poise>=b.limit){player.breaks++
     if(owns(3)&&run.lethal){player.evade=0;pop(player,'归钟 · 闪避就绪',cyan)}
     else if(owns(3)&&player.wards+Number(!!player.shield)<3){player.wards++;pop(player,'归钟 +1',amber)}
     window.hitFX?.add(b.x,b.y-18,heading,'break',cyan)
     shake=max(shake,4.5)
     sound(0,0,.12,.065,'noise',2250)
     sound(720,72,.31,.085,'triangle');sound(142,39,.28,.085,'sine')
     if(b.fury){b.fury=null;nextHazard=t+1.65}
     b.opening=0
     b.poise=0;b.stun=.86;b.wind=b.dash=b.swing=0;b.cd=.34;pop(b,'破势',cyan)}
 }
}
function enrage(b){
 b.rage=true;b.poise=b.stun=b.wind=b.swing=b.dash=b.vx=b.vy=b.opening=0
 b.shift=.91;b.cd=.18;b.cycle=2
 hazard=null;special?.reset()
 for(const o of bullets)if(!o.good)o.dead=true
 if(!b.taboo)pop(b,'换位',violet)
 spark(b.x,b.y-12,violet,24,117)
}
function shot(o,dir,v,good){
 const b={x:o.x+cos(dir)*10,y:o.y+sin(dir)*10,a:dir,v,good,age:0}
 bullets.push(b)
 return b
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
 if(event==='shot')sound(340,75,.16,.05,'triangle')
 if(event==='parry')spark(player.x,player.y-10,weapon.color,9,110,player.angle)
 if(run.training){
   const s=run.training
   s.casts++;s.armName=weapon.name;s.cue=weapon.cue||'第三刀'
   s.link=hauntPairs[index].split(' ')[1]
 }
 kit.bossArt.cast(index,player,aimTarget(),event==='dash'?kit.takeoff:null)
 castGear('haunt')
}
// Keep recovery running through stagger. Only the action itself waits for control.
function recover(dt){
 const p=player
 p.evade=max(0,p.evade-dt*(corridor()&&stage%3===2?.6:1))
 p.shot=max(0,p.shot-dt)
 p.reload+=dt*(1+roomStat('reload'))*(run.daily?.rule===3?2:corridor()&&stage%3===1?.5:1)
 if(p.reload>=arm.reload){p.energy=min(6,p.energy+1);p.reload=0}
}
// Props and fighters share the same blade arc, including the long blade's moving tip.
function bladeTouches(p,target,heavy,frenzy){
 const reach=(p.great?148:heavy?63:56)+(target===enemy?(enemy.size-1)*14:0)
 const d=dist(p,target)
 if(d>=reach)return false
 const h=angle(p,target)
 if(!heavy&&diff(p.angle,h)>=(frenzy?2:1.43))return false
 if(p.great&&d>63&&diff(h,p.angle+TAU*(p.swing-.14)/.58)>.39)return false
 // Cover stops the blade before hit, energy, shockwave and kill triggers.
 return !blocked(p,target)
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
     for(const m of targets())if(!p.pierced.has(m)&&dist(p,m)<42){
       p.pierced.add(m)
       kit.bolts.push({path:[[p.x,p.y-10],[m.x,m.y-10]],at:t})
       damage(36,p.heading,'relic',m,0,'赶尸雷枪')
     }
   }
   if(!p.dash){castGear('dash');triggerBossArm('dash')}
   if(!p.dash&&bonus('comet')&&targets().length){
     const perfect=p.aftercut&&!p.aftercut.spent
     const gravity=bonus('vortex')
     if(gravity)kit.bell={x:p.x,y:p.y,end:t+.3,speed:335}
     kit.strikes.push({kind:'comet',source:gravity?'引力坠':'落棺锤',x:p.x,y:p.y,r:perfect?122:87,at:t+(gravity?.31:.08),power:perfect?44:29})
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
   if(p.combo>=2)castGear(p.combo===3?'cut':'second')
   p.great=p.combo===3&&!!bonus('斩月')
   if(p.combo===3&&(bonus('wheel')||bonus('moon')))castSaw(p)
   if(p.combo===3)triggerBossArm('cut')
   if(p.combo===3&&bonus('flame'))for(let i=1;i<=3;i++){
     const x=p.x+cos(p.angle)*i*42,y=p.y+sin(p.angle)*i*42
     if(beyondArena(x,y,0)||wall(x,y,3)||blocked(p,{x,y}))break
     kit.bursts.push({source:'焚尸刀',x,y,at:t+.09*i,r:36,n:21})
   }
   if(p.combo===2&&bonus('mirror')&&dist(p,b)<168&&!blocked(p,b)){
     kit.strikes.push({kind:'mirror',x:b.x,y:b.y,r:54,at:t+.19,power:26})
     if(bonus('fuse'))kit.bursts.push({source:'爆裂镜',x:b.x,y:b.y,r:68,at:t+.35,n:24})
   }
   if(p.great){
     sound(195,44,.26,.11,'triangle')
     sound(0,0,.29,.12,'noise',820)
   }
   const speed=arm.speed*(frenzy?.74:1)/(1+roomStat('haste'))
   p.cd=(p.combo===3?.39:.24)*speed;p.swing=.001;p.connected=new Set();p.reflections=0
   p.swingTime=(p.combo===3?.32:.23)*speed
   const heft=weaponIndex===1,final=p.combo===3
   sound(heft?590:870,final?72:128,heft?.17:.105,.04,'triangle')
   sound(0,0,final?.22:.14,final?.105:.063,'noise',heft?1150:weaponIndex===2?4200:2600)
 }
 if(i.shoot&&!p.swing&&!p.shot&&p.energy){
   queued.shot=0;p.angle=i.aim;p.energy--;p.shot=arm.rate/(1+roomStat('haste'));p.reload=0
   if(bonus('rifle')||bonus('crossbow'))kit.guns.fire(bonus('rifle')?'rifle':'crossbow',p,p.angle)
   else{
     shot(p,p.angle,330,true)
     const trophy=window.bossArms[bonus('bossArt')-1]
     if(trophy?.trigger==='shot')bullets.at(-1).tint=trophy.color
   }
   if(bonus('三连矢')&&(++p.volley%3===0||frenzy))for(const offset of [-.2,.2])shot(p,p.angle+offset,330,true)
   if(++p.shots%3===0){castGear('volley');triggerBossArm('shot')}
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
 const clear=freeRoom()
 p.stride=clear&&(i.x||i.y)?min(.3,(p.stride||0)+dt):0
 const pace=clear?1.35+p.stride:p.tailwind>t?1.55:1
 if(p.tailwind>t&&p.moving&&Math.floor(t*25)!==Math.floor((t-dt)*25))spark(p.x,p.y,cyan,2,34)
 walk(p,i.x,i.y,(p.swing?71:113)*pace*(1+roomStat('move'))*(corridor()&&stage%3===0?.82:1),dt)
 if(p.swing){
   if(p.swing<.33&&dist(p,b)>22)move(p,cos(p.angle)*dt*151,sin(p.angle)*dt*151)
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
 if(!(kit.clangAt>t)){
   kit.clangAt=t+.09
   sound(0,0,.066,.055,'noise',5100)
   sound(2380,2070,.17,.033,'sine')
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
const sequences=['JC','DJ','CJ','DC','JC','DJ','CD','JC','JD']
const finishers=['JCJ','DDJ','CJC','DCD','JCJ','JDD','CDC','JCC','DJCJ']
const moveNames={get S(){return run.realm?.hint||chapter().hint},F:'天罚 · 进入青圈',B:'星雨 · 穿缺口或弹反',J:'震地眩晕 · 离开红圈',D:'疾斩 · 侧闪',C:'回旋斩 · 绕到背后'}
const bossColors=['#ff7444','#82f2ff','#ffad36','#93f991','#ffcd50','#bf8dff','#ff85c1','#ffda80','#ff465d']
// Each danger zone is frozen at wind-up. Its exact geometry also draws the tell.
function signatureZones(a,p){
 if(run.realm.design)return run.realm.design.strike(a,p)
 const disk=(x,y,r,inner=0)=>({x,y,r,inner})
 const lane=(h,w,x=p.x,y=p.y)=>({h,w,x,y})
 const cross=h=>[lane(h,14),lane(h+PI/2,14)]
 switch(run.realm.pattern){
   case 'quake':return [disk(a.x,a.y,109)]
   case 'ice':return [lane(PI/2,29)]
   case 'forge':return [-76,0,76].map(dx=>disk(p.x+dx,p.y,33))
   case 'wind':return cross(PI/4)
   case 'sand':return [disk(a.x,a.y,188,48)]
   case 'river':return [lane(0,34)]
   case 'mirror':return [disk(p.x,p.y,45),disk(480-p.x,303-p.y,45)]
   case 'bell':return cross(0)
   case 'eclipse':return [...cross(0),...cross(PI/4)]
   case 'storm':return [-79,0,79].map(dx=>lane(PI/2,19,p.x+dx))
   case 'dragon':return [disk(a.x,a.y,62),disk(a.x,a.y,228,110)]
 }
}
function marked(z,p){
 const x=p.x-z.x,y=p.y-z.y
 if(z.w)return abs(x*sin(z.h)-y*cos(z.h))<=z.w
 const d=hypot(x,y)
 return d>=z.inner&&d<=z.r
}
function drawMarks(zones,k,c,fill){
 for(const z of zones){
   const {x,y,h,w,r,inner}=z
   if(w){
     g.save();g.translate(x,y);g.rotate(h)
     px(-500,-w,1000,2*w,fill)
     for(const d of [-1,1]){
       px(-500,d*w,1000,2,c)
       px(-500,d*w*(1-k),1000,1,white)
     }
     g.restore()
   }else{
     g.beginPath();g.arc(x,y,r,0,TAU)
     if(inner){g.moveTo(x+inner,y);g.arc(x,y,inner,0,TAU)}
     g.fillStyle=fill;g.fill('evenodd')
     if(inner)arc(x,y,inner,0,TAU,c,2)
     arc(x,y,r,0,TAU,c,2)
     arc(x,y,max(1,r-(r-inner)*k),0,TAU,white)
   }
 }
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
     m.zones=signatureZones(a,player)
     m.wind=a.rage?.8:.97
     // First lightning net sets up the chase. Only the closing net hits hard.
     if(run.realm?.pattern==='storm'&&chain.length>1){
       m.setup=true;m.recovery=.44
     }
   }
 }
 a.angle=h;a.vx=a.vy=a.swing=a.wind=a.dash=a.opening=a.poise=0
 const reach=kind==='J'?dist(a,player):kind==='D'?220:0
 for(let i=2;i<=reach;i+=2){
   const x=m.x+dx*i,y=m.y+dy*i
   if(beyondArena(x,y,10))break
   if(wall(x,y,10)){if(kind==='D')break;continue}
   m.len=i
 }
 m.X=m.x+dx*m.len;m.Y=m.y+dy*m.len
 sound(kind==='J'?130:270,790,m.wind,.055,'triangle')
}
function beginCombo(a,final){
 if(final)a.lastStand=true
 else a.firstCombo=true
 hazard=null;special?.reset()
 for(const o of bullets)if(!o.good)o.dead=true
 const chain=a.venue?.scripted?(final?'SSS':'SS'):(final?finishers:sequences)[stage]
 const extra=chain.endsWith('J')?'D':'J'
 lockStrike(a,run.trail?.risk?.pursuit?chain+extra:chain)
 spark(a.x,a.y-18,bossColors[stage],22,110)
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
function boss(dt){
 const a=enemy,p=player
 const agile=run.realm?!!run.realm.speed:[1,3,6].includes(stage)
 const giant=a.size>1
 a.moving=false
 if(a.shift>0){
   const prev=a.shift
   a.shift=max(0,a.shift-dt)
   const dest=a.dest??=bossLanding(p.x<240?390:90,a.venue?126:p.y<146?180:100)
   if(prev>.48&&a.shift<=.48){
     a.x=dest.x;a.y=dest.y;a.angle=angle(a,p)
     sound(180,480,.16,.09,'triangle')
   }
   if(!a.shift){
     spark(a.x,a.y-10,violet,20,92);a.dest=null
     if(stage===8)a.cycle=1
     if(a.venue?.scripted){a.beats=0;lockStrike(a,'SSS');return}
     a.fury=run.realm?window.createStorm(stage,run.realm.pattern,run.realm.design):window.createFury(stage)
     a.duelReady=true
     sound(170,38,.42,.12,'triangle')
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
   if(a.fury.update(dt,{player,enemy,shot,hurt:()=>hurt(2,0,a.fury.name+' · '+(a.fury.tip||furyTips[stage])),spark,sound,wall})){
     a.fury=null;opening(a,.8);nextHazard=t+1.65
   }
   return
 }
 if(a.opening>0){a.opening=max(0,a.opening-dt);return}
 const name=chapter().boss
 const signature=(a.arena||!run.practice)&&!a.venue?.scripted&&apparitions.styles[name]
 const finale=a.rage&&a.hp<=a.max*finaleThreshold(a)
 // Only replace idle decisions. Never discard a locked tell or a punish window.
 const idle=!a.wind&&!a.dash&&!a.swing
 if(idle&&signature&&!a.lastStand&&!finale&&a.signaturePhase!==(a.rage?2:1)&&
    (a.rage||(run.realm||!run.practice)&&a.cycle===1)){
   castSignature(a,p);return
 }
 if((idle||!a.arena)&&!a.firstCombo&&!a.rage&&a.hp<=a.max*.78){beginCombo(a,false);return}
 if(!a.lastStand&&finale&&!a.arena){beginCombo(a,true);return}
 if(!a.eclipse&&(a.lastStand||a.arena&&finale&&idle)){
   if(!a.lastStand){a.lastStand=true;a.finishChain=true}
   a.eclipse=true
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
   if(a.venue?.scripted){
     a.cycle++
     lockStrike(a,!a.rage?'SSS':a.venue.type==='bridge'?'SSSD':'SSDS')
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
     const key=bullets.find(b=>b.spirit===foe.strike&&!b.dead&&inGuard(b,0,true))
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
function chase(a,dt,d){
 const dog=a.role==='h',imp=a.role==='i'
 const speed=(dog?148:imp?112:a.role==='b'?93:a.role==='m'?72:85)+stage*3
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
function raiderAI(a,dt){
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
 const lone=mage&&mobs.length===1
 if(d>(lone?80:mage?224:bomb?35:23)||(!mage||lone)&&blocked(a,p))chase(a,dt,d)
 else if(!a.cd){
   if(!mage&&!bomb&&inside()&&crowdBusy(a)){a.cd=.12;return}
   a.wind=.001
   if(mage)a.mark={x:p.x,y:p.y}
   if(bomb)sound(280,1200,.68,.035,'triangle')
 }else if(mage&&!lone&&d<110)walk(a,-cos(a.angle),-sin(a.angle),55,dt)
}
function patrol(dt){
 for(const a of mobs){
   if(mode!=='play')return
   if(!a.hp)continue
   a.moving=false
   if(a.stun)continue
   if(inside()&&!a.wind&&!a.lunge){
     for(const b of mobs)if(a!==b&&dist(a,b)<18){
       const h=angle(b,a)
       move(a,cos(h)*dt*48,sin(h)*dt*48)
     }
   }
   if(inside()&&!a.wind&&!a.lunge&&currentRoom().floor.venue){
     const turn=currentRoom().floor.venue.turn(a,player)
     if(turn&&blocked(a,player)){
       a.angle=angle(a,turn)
       walk(a,turn.x-a.x,turn.y-a.y,a.role==='h'?148:92,dt)
       continue
     }
   }
   if(a.role==='w'){window.shadowStep(a,dt,{player,walk,wall,hurt,sound,spark});continue}
   if(a.role&&a.role!=='h'){raiderAI(a,dt);continue}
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
function physics(dt){
 // Freeze attack clocks and delayed effects together during the countdown.
 if(enemy.taboo)return tabooStep(dt)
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
   if(mode!=='play')return
 }
 if(!player.stun)control(dt)
 if(inside()&&'迹土雪'.includes(currentRoom().scene.ground))window.recordCaseStep(currentRoom(),player,t)
 if(mode==='play')updateAftercut()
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
 if(mode!=='play'||arrival)return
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
 if(mode!=='play')return
 if(inside()&&(advanceTrail()||!mobs.length))return
 if(enemy.taboo)return
 if(mobs.length)patrol(dt)
 else boss(dt)
 if(mode!=='play'||freeRoom())return
 if(!mobs.length&&!enemy.venue?.scripted&&!enemy.fury&&!enemy.strike&&!enemy.shift&&!enemy.opening){
   if(special)special.update(dt,{player,enemy,shot,hurt,spark,sound,wall})
   else traps()
 }
 if(mode!=='play')return
 const d=dist(player,enemy)
 if(!mobs.length&&d<20&&!player.dash&&!enemy.dash&&!enemy.strike&&!enemy.shift){
   const a=angle(player,enemy)
   move(player,cos(a)*(d-20)*.6,sin(a)*(d-20)*.6)
   if(!enemy.fury)move(enemy,cos(a)*(20-d)*.4,sin(a)*(20-d)*.4)
 }
 for(const b of bullets){
   if(arrival||mode!=='play'||inside()&&!mobs.length)break
   if(b.dead)continue
   b.age+=dt
   if(b.spirit&&(b.spirit!==enemy.strike||b.age>.65)){
     b.dead=true;spark(b.x,b.y-11,cyan,6,49);continue
   }
   b.x+=cos(b.a)*b.v*dt;b.y+=sin(b.a)*b.v*dt
   if(beyondArena(b.x,b.y,-3)||wall(b.x,b.y,2)||b.age>5){
     b.dead=true;spark(b.x,b.y-11,b.good?cyan:violet,5,48);continue
   }
   if(b.good){
     const foe=nearest(b)
     if(!arrival&&!foe.shift&&!(foe.lift>12)&&dist(b,foe)<(foe===enemy?17*foe.size:13)){b.dead=true;damage(b.reflect?b.power:arm.shot,b.a,b.reflect?'reflect':'shot',foe,0,b.petal?'白事纸扇':undefined)}
   }else if(player.swing>.09&&player.swing<.78&&inGuard(b,player.angle,player.combo===3)){
     b.a=angle(b,nearest(b));b.v=294;b.good=b.reflect=true
     if(mobs.length)checkIncident(2)
     window.hitFX?.add(b.x,b.y-11,b.a,'parry',cyan)
     parry()
     if((b.spirit&&b.spirit===enemy.strike)||(b.omen&&b.omen===enemy.strike&&++b.omen.reflected===2)){
       const broken=enemy.strike
       if(broken.rite){
         broken.reflected=1
         shock.start(b.x,b.y,cyan)
         impact(2.4,.058)
       }
       for(const o of bullets)if(!o.good&&o.omen===broken)o.dead=true
       b.spirit=null;b.tint=cyan
       enemy.strike=null;opening(enemy,1.16)
       window.hitFX?.add(enemy.x,enemy.y-12,b.a,'break',cyan)
       sound(1680,180,.25,.08,'triangle')
       pop(enemy,'反噬',cyan)
     }
     b.power=player.reflections++?5:32
     spark(b.x,b.y-10,cyan,8,108)
     if(player.reflections===1&&owns(0)){
       shot(player,angle(player,nearest(player)),325,true)
       Object.assign(bullets.at(-1),{reflect:true,power:24})
       sound(2130,810,.22,.055,'triangle')
     }
     if(player.reflections===1){pop(player,'弹反',cyan);sound(1600,780,.21,.09)}
   }else if(!b.spirit&&dist(b,player)<10){
     if(player.dash){
       perfectDodge()
       if(player.aftercut&&!player.aftercut.spent&&t<=player.dodgeUntil){
         b.dead=true;player.aftercut.shards++
       }
     }
     else{b.dead=true;hurt(1,0,'鬼火 · 迎着来弹挥刀弹反或侧闪',b)}
   }
 }
 bullets=bullets.filter(b=>!b.dead)
}
function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
function line(x,y,X,Y,col,size=1){
 const n=max(1,Math.ceil(hypot(X-x,Y-y)))
 for(let i=0;i<=n;i++)px(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,col)
}
function oval(x,y,w,h,col){
 for(let i=-h;i<=h;i++){
   const r=round(w*Math.sqrt(1-(i/h)**2))
   px(x-r,y+i,r*2+1,1,col)
 }
}
function arc(x,y,r,start,end,c,w=1){
 const n=Math.ceil(abs(end-start)*r*1.4)
 for(let i=0;i<=n;i++){const d=start+(end-start)*i/n;px(x+r*cos(d),y+r*sin(d),w,w,c)}
}
function glow(x,y,r,color){
 const f=g.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,color);f.addColorStop(1,'#00000000')
 g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
}
function warning(a){
 if(a.strike?.kind==='X')return apparitions.paint(a,anim)
 if(a.strike)return strikeWarning(a)
 if(a.shift>0&&a.dest){
   const {x,y}=a.dest
   arc(x,y,17+19*a.shift,0,TAU,violet)
   arc(x,y,15,0,TAU,white)
   glow(x,y,35,'#a568ff80');return
 }
 if(!a.wind)return
 const x=a.x,y=a.y,d=a.angle,p=a.wind,hot=p>.74,c=hot?amber:red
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
 for(const {h,v} of a.volley||window.bossBehavior.volley(null,a)){
   const L=round(v*.7)
   const dx=cos(h),dy=sin(h)
   for(let m=10;m<=L;m+=2){
     const X=x+dx*m,Y=y+dy*m
     if(beyondArena(X,Y,-3)||wall(X,Y,2))break
     if(m%6===4)px(X,Y-11,2,2,hot&&v>=125&&m>L-6?white:m<=L*p?c:'#ff988888')
   }
 }
}
function crest(a){
 const x=a.x,y=a.y-23
 if(stage===1){
   for(let i=0;i<5;i++){
     const d=PI*(1+i/4)+.08*sin(anim*3),X=x+cos(d)*21,Y=y+sin(d)*24+2*sin(anim*4+i)
     for(let j=-2;j<=2;j++)px(X+j,Y-5+abs(j)*2,1,11-4*abs(j),j<0?white:j?'#318ac2':cyan)
   }
 }else{
   arc(x,y,21,PI*.85,PI*2.15,'#c44427',2)
   arc(x,y,19,PI,TAU,amber)
   for(let i=0;i<7;i++){
     const d=PI*(1+i/6)
     line(x+cos(d)*21,y+sin(d)*21,x+cos(d)*26,y+sin(d)*26,amber,2)
   }
 }
}
function weapon(a){
 if(a===player&&a.great&&a.swing){window.drawGreatBlade(g,a,anim,amber);return}
 const hero=a===player,x=a.x,y=a.y-(hero?9:12),p=hero?a.swing:a.swing?1-a.swing:0
 const trophy=hero&&window.bossArms[bonus('bossArt')-1]
 if(!p&&trophy?.form)return window.drawGun(g,trophy.form,x,y,a.angle,anim,trophy.color)
 if(hero&&!p&&(bonus('rifle')||bonus('crossbow')||bonus('storm')))
   return window.drawGun(g,bonus('storm')?'storm':bonus('rifle')?'rifle':'crossbow',x,y,a.angle,anim)
 const spin=hero&&a.combo===3||!hero&&a.art==='横扫'
 const sign=hero&&a.combo===2?-1:1
 const swing=p?clamp((p-.08)/.66,0,1):0
 const rotation=p?sign*(spin?TAU*(swing-.32):(-1.32+2.7*(1-(1-swing)**3))):0
 const dir=cos(a.angle)<0?-1:1
 const d=a.angle+rotation+(a.strike&&!a.strike.hit?-1.7*min(1,a.strike.age/a.strike.wind):a.wind?-.96*a.wind:!p&&!a.dash&&!a.shot?(hero?.38:.54)*dir:0)
 const dx=cos(d),dy=sin(d),L=hero?[27,31,24][weaponIndex]:34
 const X=x+dx*(hero?8:11),Y=y+dy*(hero?8:11)
 const hot=hero&&a.frenzy>t
 const edge=hero?(hot||bonus('flame')?'#ff8036':bonus('fan')?'#ffa4ce':bonus('斩月')||spin?amber:trophy?.color||arm.color):[violet,'#89eaff','#ff8037','#7effa2','#ffe780','#d997ff','#ffb2d5','#ffda7b','#ff435d'][stage]
 if(p&&p<.79&&p>.1){
   const span=min(swing*5,spin?3.9:1.95),r=hero?(spin?49:39):49
   if(hot){
     arc(x,y,r-9,d-sign*span,d,amber,3)
     arc(x,y,r+6,d-sign*span*.6,d,white,2)
   }
   for(let i=0;i<152;i++){
     const h=d-sign*span*i/152
     line(x+cos(h)*(r-7+i*.044),y+sin(h)*(r-7+i*.044),x+cos(h)*r,y+sin(h)*r,i<45?white:edge,2)
   }
   arc(x,y,r+4,d-sign*span*.72,d,edge)
   if(hero&&(collection&63)===63){
     arc(x,y,r+7,d-sign*span*.93,d-sign*span*.18,violet)
     for(let j=1;j<5;j++){
       const h=d-sign*span*j/5,X=x+(r+8)*cos(h),Y=y+(r+8)*sin(h)
       px(X-1,Y,3,1,white);px(X,Y-1,1,3,white)
     }
   }
 }
 // Join the leading sleeve to the grip and build the blade from pixel cross sections.
 line(x,y,X,Y,ink,4);line(x,y,X,Y,hero?'#8e3636':'#654771',2)
 function point(i,offset){return [X+dx*i-dy*offset,Y+dy*i+dx*offset]}
 function span(i,lo,hi,color,size=1){line(...point(i,lo),...point(i,hi),color,size)}
 for(let i=-5;i<7;i++){
   span(i,-2,2,ink,2);span(i,-1,1,i%3?'#893f29':amber)
 }
 if(hero&&bonus('spear')){
   line(...point(-14,0),...point(31,0),ink,5)
   line(...point(-14,0),...point(31,0),'#b46b3a',2)
   for(let j=0;j<=13;j++){
     const w=min(j,13-j)*.62
     span(26+j,-w-1,w+1,ink,2);span(26+j,-w,w,cyan);span(26+j,0,0,white)
   }
   for(let j=0;j<12;j++)span(27-j,2+sin(j*.6+anim*8),5+sin(j*.6+anim*8),red,2)
   return
 }
 if(hero&&bonus('fan')){
   for(let n=-24;n<=24;n++){
     const a=n*.037,r=22+abs(n%6)*.35
     line(X,Y,X+cos(d+a)*r,Y+sin(d+a)*r,n%6?'#9f284c':amber,2)
     line(X+cos(d+a)*(r-6),Y+sin(d+a)*(r-6),X+cos(d+a)*r,Y+sin(d+a)*r,n%6?'#ff839a':white,2)
   }
   return
 }
 if(hero&&bonus('三连矢')&&!p){
   for(const side of [-1,1]){
     for(let j=0;j<=14;j++)span(13-j*j*.055,side*j,side*j,j>10?amber:violet,3)
     line(...point(2,14*side),...point(-4,0),white)
   }
   span(12,-2,2,amber);line(...point(-4,0),...point(23,0),cyan,2)
   return
 }
 for(let layer=0;layer<4;layer++)for(let i=6;i<=L;i+=.45){
   const v=(i-6)/(L-6)
   const w=hero?min([2.1,4,1.5][weaponIndex],(1-v)*12):stage===1?min(3,(1-v)*12):stage===2?min(3+v*6,(1-v)*45):min(2+v*4,(1-v)*25)
   const curve=dir*(hero?-3*v**4:-6*v**3)
   if(layer===0){span(i,curve-w-1,curve+w+1,ink,2);continue}
   if(layer===1){span(i,curve-w,curve+w,hero?'#276583':['#613688','#275e9b','#922a2e','#186848','#995428','#5330a0','#913466','#976434','#841632'][stage]);continue}
   if(layer===2){span(i,curve-w*.4,curve+w,edge);continue}
   span(i,curve+w,curve+w,white)
   if(!hero&&i%8<1.5)span(i,curve-2,curve+1,white)
 }
 span(5,-5,5,ink,3);span(5,-4,4,amber,2);span(5,-2,2,'#ef8437')
 px(X-2,Y-2,5,5,ink);px(X-1,Y-1,3,3,hero?'#f6b470':'#9c72a8')
}
function unit(a){
 const h=a===player
 if(!a.hp)return
 if(!h&&a.strike?.landing&&a.strike.form!=='sky'&&a.lift)return
 if(a.shift>0)g.globalAlpha=.35+.25*sin(anim*24)
 oval(a.x,a.y,h?11:16*a.size,h?4:6*a.size,'#080b1eb0')
 if(h&&a.frenzy>t){
   glow(a.x,a.y-13,26,'#ff842a99')
   for(let i=0;i<8;i++)px(a.x+sin(i*17+t*5)*13,a.y-((i*11+t*55)%34),2,3,i%2?amber:white)
 }
 if(a.immune>.26&&a.hit===0&&Math.floor(t*13)%2)g.globalAlpha=.48
 if(!h){
   g.save()
   // Keep oversized crowns on screen and avoid scaling jump height twice.
   const flying=a.strike?.form==='sky'&&a.lift
   const size=min(a.size,(a.y-8)/44)*(flying?1-.26*a.lift/71:1)
   const lift=min(a.lift||0,max(0,a.y-44*size-(flying?24:8)))
   g.translate(a.x,a.y-lift)
   // Pivot at the feet without moving the hitbox or a locked attack.
   if(a.reel&&!a.strike&&!a.wind&&!a.fury&&!a.shift){
     const kick=sin(PI*a.reel/.115)/a.size
     g.rotate(cos(a.reelHeading)*kick*.14)
     g.scale(1+.055*kick,1-.08*kick)
   }
   g.scale(size,size);g.translate(-a.x,-a.y)
   if(flying)apparitions.wings(a)
   const {aura,color:c=bossColors[stage]}=chapter()
   if(aura)drawHaunt(a,aura,chapter().color||(aura==='silk'?'#ed3953':c))
   if(run.realm){
     for(let j=0;j<6;j++){
       const d=t*1.8+j*PI/3
       px(a.x+cos(d)*23,a.y-22+sin(d)*23,3,3,c)
     }
   }
   if(!a.design&&(stage===1||stage===2))crest(a)
 }
 if(a.lastStand)glow(a.x,a.y-16,31+3*sin(t*10),'#ff382e66')
 const behind=sin(a.angle)<-.21&&!a.swing
 if(behind)weapon(a)
 drawFighter(g,a,anim)
 if(!behind)weapon(a)
 if(!h)g.restore()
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
 if(a.role==='w')window.shadowDraw(g,a,anim)
 else if(a.role)window.drawRaider(g,a,anim)
 else drawMinion(g,a,anim)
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
 if(!inside()&&!run.training)drawShrine(g,anim,stage,shrine.x,shrine.y,shrine.progress,shrine.lit)
 if(player.shield||player.wards){
   arc(player.x,player.y-12,19,0,TAU,'#ffce7177')
   arc(player.x,player.y-12,19,anim*3,anim*3+1,amber)
 }
 if(arrival){
   arc(enemy.x,enemy.y,21+(arrival-t)*12,0,TAU,violet)
   glow(enemy.x,enemy.y-12,32,'#d573ff85')
 }else if(!mobs.length&&!inside())warning(enemy)
 for(const a of mobs)if(a.wind){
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
function render(dt){
 if(mode==='casefile'){
   journey.render(0,anim)
   u.clearRect(0,0,480,270)
   journey.book.draw(run.casePage)
   return
 }
 if(mode==='training'||mode==='loadout'){
   journey.render(0,anim)
   u.clearRect(0,0,480,270)
   box(0,0,480,270,'#030918bb')
   if(mode==='training')training.draw(anim)
   else planner.draw(anim)
   return
 }
 if(mode==='journey'){u.clearRect(0,0,480,270);journey.render(dt,anim);return}
 if(menuOpen()){
   window.titleScene(g,anim)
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
   if(scene)window.paintStoryRoom(g,scene,anim,arenaLayout(),null,{x:240+(player.x-240)/1.09,y:151+(player.y-151)/1.16})
   g.restore()
 }else if(run.trail){
   const a=run.trail,r=currentRoom()
   window.paintHall(g,anim,stage,r,a.rooms,camera(),cameraY(),player)
 }else paintRoom(g,anim,mode==='won',false,stage,walls)
 if(run.trail?.crossing)paintCrossing(run.trail)
 if(mode==='intro'){
   g.restore();u.clearRect(0,0,480,270)
   window.paintIntro(u,introTime,stage,touch,chapter(),introCase());return
 }
 if(mode==='story'||mode==='fork'||mode==='relic'){
   g.restore();u.clearRect(0,0,480,270)
   if(mode==='story')window.paintStory(u,story.time,story.scene,touch)

   else pathCard()
   return
 }
 drawHazard()
 shock.draw(g)
 drawLightning()
 kit.rush.draw(g)
 drawKit()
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
 for(const e of echoes){
   g.globalAlpha=.36*e.life/.16
   drawFighter(g,e,anim);g.globalAlpha=1
 }
 for(const a of [player,...(arrival?[]:targets())].sort((a,b)=>a.y-b.y))a.kind==='minion'?minion(a):unit(a)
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
     line(x,y,x-10*cos(b.a),y-10*sin(b.a),b.tint||c,3)
     line(x,y,x-6*cos(b.a),y-6*sin(b.a),white,2)
   }else{
     if(ready&&inGuard(b,facing,spin)){
       for(let i=0;i<4;i++){
         const a=i*PI/2
         arc(x,y,8,a-.48,a+.48,cyan)
       }
     }
     if(b.spirit){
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
   line(p.x,p.y,p.x-p.vx*k*.044,p.y-p.vy*k*.044,p.c,k>.8?2:1)
 }
 g.globalAlpha=1
 burst.draw(g)
 window.hitFX?.draw(g,fxTime)
 g.restore()
 u.clearRect(0,0,480,270)
 if(flash>0){u.fillStyle='rgba(244,41,67,'+flash*.6+')';u.fillRect(0,0,480,270)}
 if(!enemy.taboo)for(const n of numbers){
   u.globalAlpha=min(1,(.63-n.age)*5)
   text(n.label,n.x-camera(),n.y-cameraY()-19*Math.sin(n.age*3.5),n.age<.1?11:8,n.color)
 }
 u.globalAlpha=1
 ui()
}
function box(x,y,w,h,c){u.fillStyle=c;u.fillRect(x,y,w,h)}
function text(s,x,y,size=7,c=white,align='center'){
 u.font='bold '+size+'px "Microsoft YaHei",sans-serif';u.textBaseline='middle';u.textAlign=align
 u.lineWidth=1.5;u.strokeStyle='#060f1ccf';u.strokeText(s,x,y+.45)
 u.fillStyle=c;u.fillText(s,x,y)
}
function heart(x,y,on){
 const rows=['0110110','1111111','1111111','0111110','0011100','0001000']
 for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(rows[j][i]==='1')box(x+i*1.42,y+j*1.42,1.5,1.5,on?(j>3?'#ad3143':'#fa5257'):'#4b3849')
 if(on)box(x+1.6,y+1.5,2,1.3,'#ffdbbb')
}
function panel(x,y,w,h,c){
 const large=w>215
 box(x,y,w,h,large?'#091627f7':'#0b192bee')
 if(large){
   box(x,y,w,1,c);box(x,y+h-1,w,1,'#85623b')
   for(const X of [x,x+w-2])box(X,y,2,6,c)
 }else{
   box(x,y,1.4,h,c)
   box(x+1.4,y,w-1.4,h,c+'12')
 }
}
function circle(x,y,r,color){
 u.beginPath();u.arc(x,y,r,0,TAU);u.fillStyle=color;u.fill()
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
   const cd=dash?p.evade:0
   const active=dash?p.dash:held
   circle(cx,cy,r+1,'#07111fc4')
   circle(cx,cy,r-2,active?'#ac4028e6':dash?'#193951bb':shot?'#123e48aa':'#702d21aa')
   ring(cx,cy,r-1,1,'#8398a588',1)
   ring(cx,cy,r-1,cd?clamp(1-cd/p.cooldown,0,1):1,active?white:color,active?2.6:1.6)
   text(cd?cd.toFixed(1):label,cx,cy-(shot?2:0),cd?12:r*.67,cd?'#c3ddea':white)
   if(shot)for(let i=0;i<6;i++)box(cx-11+i*4,cy+10,3,2,i<p.energy?cyan:'#526980')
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
 text(checkpointError||(fork?'同一局集齐镜钥与钟钥，幽冥宫后可入无灯渊':(run.prize||'灵异道具将自动装备，可在背包换下')),240,215,8,amber)
}
function recordCard(){
 box(0,0,480,270,'#060f20bd')
 panel(70,28,340,215,'#bf935a')
 text('通 关 纪 录',240,53,15,amber)
 text('通关 '+clears+' 次    ·    各路线无重试最佳时间',240,77,8,white)
 text('普通',250,101,8,cyan);text('孤灯',338,101,8,cyan)
 ;['六关直行','镜花洲','断钟楼','双钥真结局'].forEach((name,i)=>{
   const y=122+i*20
   text(name,109,y,8,white,'left')
   text(bestLabel('path'+i+'.clear'),250,y,8,white)
   text(bestLabel('hard.path'+i+'.clear'),338,y,8,white)
 })
 for(let i=0;i<9;i++)text('莲冰火竹日蝶镜钟莲'[i],136+i*26,205,9,collection&(1<<i)?amber:'#688091')
 text(touch?'轻触返回':'点击或按 Esc 返回',240,228,8,amber)
}
function helpCard(){
 box(0,0,480,270,'#081426cc')
 text('战斗要诀',240,42,18,amber)
 const rows=touch?[['移动','左侧按住拖动，松手停下'],['连击','按住斩或射，滑动可切换'],['换装','点背包，再点装备栏查看搭配'],['弹反','鬼火出现青环时点斩'],['闪避','点闪或从斩滑到闪，摇杆控制方向'],['射击','按住射自动瞄准，近战命中补弹']]:[['移动','WASD 或方向键'],['连击','按住 J 连斩，第三刀击飞'],['弹反','鬼火出现青环时按 J'],['闪避','方向键与空格'],['射击','K 自动瞄准，鼠标左键定向射击'],['换装','B 背包，回车换装，Tab 查看搭配']]
 rows.push(['灯爆',touch?'命中蓄满后点爆，震敌清弹':'命中蓄满后按 E，震敌清弹'])
 rows.forEach(([l,r],i)=>{text(l,176,72+i*22,9,cyan,'right');text(r,196,72+i*22,9,white,'left')})
 text(touch?'轻触返回':'点击或按 Esc 返回',240,238,9,amber)
}
const furyTips=['迎着两轮错开的鬼火挥刀','向上或向下离开冰印','先横移，再纵移','横移到两排斜纹之间','避开旋转弹道，近身弹反','侧身穿过交错箭流','先留在花心，再离开中心','先出内圈，再回到内圈','离开射线交点，留意追弹']
function openLoadout(){
 keys.clear();pointers.clear()
 mode='loadout'
 planner.open()
}
const bagUI=window.createBattleBag({recipes,planner,relicData,swapTarget,profile,makeDrop,putOn:changeGear,sound,closeBag,clamp,amber,cyan,white,quality,panel,text,box,pairable,u,getLoot:()=>run.loot})
const gearHint=bagUI.gearHint
function openBag(){
 const direct=mode==='play'
 if(direct)toggle()
 bagUI.open(run,direct)
}
function closeBag(){
 bagUI.reset()
 if(mode==='loadout'){mode='journey';journey.showBuild();return}
 if(bagUI.direct)toggle()
}
function bagKey(key){(mode==='loadout'?planner:bagUI).key(key)}
function bagTap(x,y){(mode==='loadout'?planner:bagUI).tap(x,y)}
function towerCard(){
 if(bagUI.active)return bagUI.draw(run,anim,touch,true)
 const floor=run.chapterId+1,top=floor===50
 const item=run.towerDrop,worn=run.loot.worn
 panel(77,26,326,218,amber)
 text(top?'灵异塔 · 登顶':'第 '+floor+' 层  ·  '+chapter().boss+' 已破',240,51,16,amber)
 for(let i=0;i<50;i++)box(107+5.2*i+2*Math.floor(i/10),68,4,i%10===9?6:4,i<floor?amber:'#39485a')
 const time=run.time+t
 text('本层 '+t.toFixed(1)+' 秒     累计 '+Math.floor(time/60)+' 分 '+Math.floor(time%60)+' 秒     重试 '+run.retries,240,87,8.5)
 if(top){
   text(run.discovery,240,116,12,cyan)
   text('最快登顶  '+Math.floor(run.best/60)+' 分 '+(run.best%60).toFixed(1)+' 秒',240,141,9)
 }else if(item){
   const equipped=worn.includes(item),change=!equipped&&bagUI.swapHint(item,worn)
   const link=equipped&&planner.combos(worn.map(o=>o.kind)).find(([a,b])=>a===item.kind||b===item.kind)
   window.drawDrop(u,123,132,item.kind,anim,1.1,item.rare)
   text(item.name+'  ·  '+(equipped?'已装备':'已入袋'),152,110,10,amber,'left')
   text(item.desc,152,126,8,white,'left')
   text(link?'已激活 '+link[2]:change?'换上后   '+change:'下一层 · '+chapters[floor].boss,152,141,7.5,cyan,'left')
 }else{
   text('下一层  ·  '+chapters[floor].boss,240,117,12,cyan)
   text(worn.map(o=>o.name).join('  ·  ')||arm.name,240,138,8.5)
 }
 box(112,160,116,32,'#a43125')
 text(top?'再登一轮':'登上下一层',170,176,11)
 if(!top){
   box(252,160,116,32,'#174659')
   text(touch?'背包换装':'B  背包换装',310,176,10,cyan)
 }
 text('返回灵异塔',top?310:240,top?176:215,9,white)
 if(!saved)text('进度仅本页有效',240,232,8,red)
}
function pauseCard(){
 if(bagUI.active)return bagUI.draw(run,anim,touch)

 panel(62,26,356,219,'#bc9158')
 text(run.trail?chapter().name+' · '+currentRoom().name:chapter().name+'   ·   暂歇',240,50,run.trail?12:15,amber)
 if(!run.daily){
   panel(74,36,71,24,amber)
   text(touch?'背包':'B  背包',109,48,9,amber)
 }
 text(enemy.taboo?'必死禁忌 · '+enemy.taboo.tip:inside()?objective():enemy.strike?strikeTip(enemy.strike):enemy.fury?enemy.fury.name+'  ·  '+(enemy.fury.tip||furyTips[stage]):chapter().hint,240,73,9)
 if(!run.trail)text((run.loot.worn.find(o=>o.slot==='主武器')?.name||arm.name)+'   /   '+(run.time+t).toFixed(1)+' 秒       弹反 '+(player.parries+run.parries)+('       破势 '+(player.breaks+run.breaks))+'       最高 '+max(run.peak,player.peak)+' 连击',240,93,8,cyan)
 if(run.trail){
   dungeonPause()
 }else if(run.loot.bag.length){
   text('本局灵异道具',240,116,9,amber)
   text(run.loot.worn.map(o=>o.name).join('  ·  ')||'守夜刀',240,140,10,cyan)
   text('背包内共 '+run.loot.bag.length+' 件灵异道具',240,162,8,white)
 }else{
   text(touch?'左侧拖动走位    右侧斩击、射击、闪避':'WASD 移动     J 斩击     K 射击     空格 闪避',240,132,8.5)
   text(mobs.some(a=>a.guard)?'青盾挡正面攻击 · 绕背或用第三刀、反弹、灯爆碎盾':'迎着青环挥刀弹反，近战命中补弹',240,153,8.5,amber)
 }
 box(129,200,104,28,'#a43729')
 text('继续战斗',181,214,10);text(run.tower?'返回灵异塔':run.explore||run.fromMap?'返回地图':run.daily?'每日异闻':run.practice?'选择 Boss':'返回首页',297,214,9)
 text(muted?'静音':'声音',388,48,8,cyan)
}
function reward(){
 panel(76,45,328,199,'#c59356')
 text(stages[stage].name+'   ·   已破阵',240,62,12,amber)
 text(t.toFixed(1)+' 秒     弹反 '+player.parries+' 次     破势 '+player.breaks+' 次     灯砂 +'+run.payout+'    '+(incident.resolved?'奇遇达成':'奇遇错过'),240,80,7.6,white)
 text('灵异道具 · 选择一件放入背包',240,96,8,cyan)
 run.offers.forEach((item,i)=>{
   const x=90+i*156,color=item.rare?amber:cyan
   panel(x,108,144,95,color)
   window.drawDrop(u,x+72,141,item.kind,anim,1,item.rare)
   text((touch?'':(i+1)+'  ')+item.name,x+72,153,10,color)
   text(quality(item.kind)+' · '+item.slot,x+72,169,8,white)
   text(item.desc,x+72,187,7,white)
 })
 text(checkpointError||run.prize||'空位自动装备，暂停可换装',240,224,8,amber)
}
function strikeTip(m){
 if(m.pursuit)return '狼扑 · 青光闪避可断追击'
 if(m.finisher)return m.cueText.split(' · ')[0]+' · 青光闪避可破势'
 if(m.intercept)return (m.kind==='D'?'疾斩':'震地')+' · 青光闪避可断追弹'
 if(m.cueText)return m.cueText
 if(m.kind==='C')return (m.fast?'快刀':'蓄力重刀')+' · 青弧时弹反'
 return moveNames[m.kind]
}
function bossLabel(b){
 if(b.taboo)return '必死禁忌 · '+b.taboo.name
 if(b.strike?.kind==='X')return b.strike.cueText
 if(b.strike)return b.lastStand&&b.strike.kind!=='F'&&b.strike.chain.length===1&&b.strike.hit?'迎面弹反鬼火':strikeTip(b.strike)
 if(b.shift>0)return '换位'
 if(b.stun)return '破势 · 快进攻'
 if(b.fury)return b.fury.name+' · '+(b.fury.tip||furyTips[stage])
 if(b.opening>0)return b.opening<.24?'即将收招':'破绽 · 快进攻'
 if(b.dash)return '冲锋 · 可弹反'
 if(b.wind)return b.art+(b.art==='横扫'?' · 闪避':' · 可弹反')
 return chapter().boss+(b.lastStand?' · 死战':b.rage?' · 狂怒':run.trail?.risk?.reward?' · 封印未解':'')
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
 if(run.lethal)text('一击即败',55,13,8,'#ff997e')
 else if(run.hard)text('孤灯',max(69,20+p.max*12.7),13,7,amber)
 if(p.evade)box(12,26,74*(1-p.evade/p.cooldown),1.4,amber)
 if(b.taboo&&mode==='play'){
   const q=b.taboo,c=q.safe?cyan:'#ff9778'
   const top=p.y-cameraY()<88?210:30
   box(119,top,242,23,'#0c0b16f2')
   text((q.safe?'已满足':q.kind==='gaze'&&!q.open?'闭眼':q.lit>=0?'预告':'危险')+'   '+q.tip+'   '+(Math.ceil(q.left*10)/10).toFixed(1)+'秒',240,top+11,10,c)
   box(119,top+22,242*q.left/q.duration,1,c)
   if(q.progress>0&&!q.safe)box(119,top+20,242*q.progress,2,cyan)
 }
 if(run.training?.room)text(run.training.name+' · '+run.training.rule.name,240,12,10,amber)
 else if(inside()&&b.taboo)text('必死禁忌 · '+b.taboo.name,240,12,10,amber)
 else if(inside())trailHud()
 else if(run.training&&!run.training.boss)training.hud(run.training,t)
 else if(mobs.length||arrival){
   text(arrival?'恶灵现身  ·  '+stages[stage].boss:'清除邪祟  ·  剩余 '+mobs.length,240,12,8,amber)
   const challenge=incidents[incident.id]
   const missed=(incident.id===1&&incident.kills>0)||(incident.id===3&&incident.hurt)
   text(arrival?stages[stage].hint:incident.resolved?'奇遇达成 · 获得护盾':missed?'奇遇错过 · 继续清敌':challenge[0]+' · '+challenge[1]+'得盾',240,22,6.6,cyan)
 }else{
 text(bossLabel(b),240,11,b.fury?7:9,b.opening||b.dash||b.stun?cyan:b.strike?amber:b.fury||b.wind?amber:white)
 box(173,18,134,4,'#4e2f48');box(173,18,134*b.hp/b.max,4,b.hit>0?white:'#da4e72')
 box(173,18,134*b.hp/b.max,1,'#ff9281')
 for(const n of [finaleThreshold(b),.5,.78])box(173+134*n,18,1,4,ink)
 if(run.explore&&!b.tabooDone)box(173+1.34*window.caseTaboos[run.chapterId].hp,17,2,6,amber)
 box(173,24,134,1.5,'#354052');box(173,24,134*(b.opening?b.opening/b.openingDuration:b.stun?b.stun/(.86):b.poise/b.limit),1.5,b.opening||b.stun?cyan:amber)
 }
 if(checkpointError&&!run.practice&&stage>0&&((mode==='play'&&t<4)||mode==='ready'))text(checkpointError,240,39,9,red)
 if(mode==='play'&&run.tower)text('灵异塔  '+(run.chapterId+1)+' / 50',382,16,8,amber)
 if(mode==='play'&&(run.daily||(!run.practice&&stage<6)))text(run.daily?(t.toFixed(1)+' 秒'):stages[stage].name+'   '+(stage+1)+'/6',384,16,8,white)
 if(run.training?.boss&&!run.training.drill)training.hud(run.training,t)
 if(mode==='play'&&!run.daily&&!run.training){
   box(436,36,40,24,'#0b162bea');box(436,36,40,1,amber)
   text(touch?'背包':'B 背包',456,48,9,amber)
 }
 circle(455,16,12,'#071321c9')
 box(451,11,2.5,10,white);box(457,11,2.5,10,white)
 if(mode==='play'&&!b.taboo&&crowd()&&(incident.streak>=2&&t-incident.lastSlay<2.4||p.frenzy>t)){
   const hot=p.frenzy>t,remaining=max(0,1-(t-incident.lastSlay)/2.4)
   text(incident.streak+' 连杀'+(hot?' · 狂斩':''),54,56,hot?11:9,hot?amber:cyan)
   if(remaining){
     box(15,64,78,2,'#0b1629')
     box(15,64,78*remaining,2,remaining<.25?'#ff9277':cyan)
   }
   if(hot)box(15,67,78*(p.frenzy-t)/(p.frenzyDuration||3),2,amber)
 }else if(mode==='play'&&!inside()&&p.chain>=3&&t-p.lastHit<1.25)text(p.chain+' 连击',32,42,9,p.chain>=10?amber:white)
 if(p.shield||p.wards)text('盾 × '+(Number(!!p.shield)+p.wards),84,42,7,amber)
 if(mode==='ready'||mode==='play'){
   if(!b.taboo&&(!touch||!freeRoom()))burst.hud(u,touch)
   if(mode==='play'&&!run.training&&!b.taboo&&hints&&!tutorialDone&&!freeRoom()&&!(inside()&&nearbyTreasure())){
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
   const win=mode==='won',pause=mode==='pause'
   box(0,0,480,270,'#060c19af')
   if(run.training)return training.report(run.training,t,player,mode)
   if(win&&run.tower)return towerCard()
   if(choosing())return reward()
   if(pause)return pauseCard()
   const file=win&&run.explore?window.nightCases[run.chapterId]:null
   if(file)panel(74,24,332,203,'#b58855')
   else panel(92,47,296,176,'#b58855')
   const title=run.daily?'今日告捷':run.explore?'关隘已破':run.practice?'试炼完成':stage===8?'长夜已尽':run.hard?'孤灯破夜':'六灯齐明'
   if(file){
     text('镇夜司   /   已处理 '+journey.book.count()+' / '+window.nightCases.length,240,42,9,cyan)
     text(file.title+' · 结案',240,65,16,amber)
     text(file.end,240,89,10,white)
   }else if(run.tabooDeath)text('触犯禁忌 · '+run.tabooDeath.name,240,79,17,'#ff937c')
   else text(win?title:run.lethal?'绝境 · 败北':'败北',240,80,22,win?amber:white)
   text(win?'用时 '+(t+run.time).toFixed(1)+' 秒'+(run.best?'     最佳 '+run.best.toFixed(1)+' 秒':''):run.tabooDeath?'避死方法 · '+run.tabooDeath.tip:run.deathTip?run.deathTip:inside()?objective():b.strike?strikeTip(b.strike):b.fury?(b.fury.tip||furyTips[stage]):chapter().hint,240,108,9,white)
   text(run.trail?'击杀 '+incident.kills+'    ·    最高 '+run.trail.bestStreak+' 连杀    ·    弹反 '+p.parries+'    ·    重试 '+run.retries:'弹反 '+(p.parries+run.parries)+('    ·    破势 '+(p.breaks+run.breaks))+'    ·    最高 '+max(run.peak,p.peak)+' 连击    ·    重试 '+run.retries,240,130,8,cyan)
   const risk=run.trail?.risk
   if(run.trail&&(!risk?.reward||win)){
     const q=run.trail.rule.bounty
     text(q.label+' '+q.count+'/'+q.need+(q.count===q.need?' · 悬赏 +'+q.dust+' 灯砂':'')+(win&&risk?.reward?'    缺印 +'+risk.reward+' 灯砂':''),240,145,8,amber)
   }else if(risk?.reward)text(risk.pursuit?'镇守殿清场可取消追加连招':'灯堂点灯可压制首领血量',240,145,8,amber)
   if(run.tabooDeath){
     box(104,157,87,28,'#aa3928');text('重试本关',147,171,10)
     box(197,157,86,28,'#1c5154');text(touch?'练这条':'T 练这条',240,171,10,cyan)
     text('返回地图',332,171,9)
   }else{
   box(132,157,101,28,'#aa3928')
   text(run.tower?'重试本层':caseFinale()?'阅读终章':win?run.trail&&nextChapter()>=0?'下一关':'再战一局':'重试本关',182,171,10)
   text(run.tower?'返回灵异塔':run.explore||run.fromMap?'返回地图':run.daily?'每日异闻':run.practice?'选择 Boss':'返回首页',297,171,9)
   }
   if(run.trail){
     const r=run.trail.rewards
     const title=[r.crown?'绝境首通':r.first?'首通':'',r.gear?'新道具 '+r.gear+' 件':''].filter(Boolean)
     text(['灯砂 +'+r.dust,...title].join('   ·   '),240,197,9,amber)
     text(!saved?'保存失败，请检查浏览器存储':run.prize||('累计 '+profile.dust+' 灯砂 · 山河图「道具」可查收容记录'),240,212,8,saved?cyan:red)
   }else if(!saved&&win)text(checkpointError||'进度仅本页有效 · 请检查存储空间',240,202,8,red)
   else if(run.tower)text('第 '+(run.chapterId+1)+' 层 · '+chapter().boss+'   入层装备已保留',240,202,8,amber)
   else text(run.prize||run.discovery||run.award||(!run.practice?'奇遇 '+run.eventsWon+' 次     灯砂 +'+run.earned:''),240,202,7.8,amber)
 }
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
 bagUI.reset()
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
 const k=e.code
 if(mode==='casefile'){
   if(['Enter','Space','Escape'].includes(k)){e.preventDefault();unlock();advanceCase(k==='Escape')}
   return
 }
 if(mode==='journey'&&k==='KeyM'){setMute();return}
 if(mode==='journey'){if(e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();unlock();journey.key(k);return}
 if(shortcuts[k]&&menuOpen()&&!e.ctrlKey&&!e.metaKey){e.preventDefault();unlock();travel(shortcuts[k]);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(mode==='lost'&&run.tabooDeath&&k==='KeyT'){e.preventDefault();unlock();practiceDeath();return}
 if(mode==='training'){e.preventDefault();unlock();training.choose(k);return}
 if(run.training&&training.reportKey(k,mode)){e.preventDefault();return}
 if(mode==='loadout'||(mode==='pause'||towerBreak())&&bagUI.active){e.preventDefault();bagKey(k);return}
 if((k==='KeyB'||k==='KeyI')&&!run.daily&&(mode==='play'||mode==='pause'||towerBreak())){
   e.preventDefault();openBag();return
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
   if(page==='records'||page==='help'){if(k==='Escape'||k==='Enter')navigate(page==='help'?'settings':recordParent);return}
   const rows=menuData().rows
   if(k==='Escape'){menuChoose('back');return}
   if(k==='ArrowDown'||k==='ArrowUp'){focus=(focus+(k==='ArrowUp'?-1:1)+rows.length)%rows.length;return}
   if(k==='Enter'||k==='Space'){menuChoose(rows[focus][1]);return}
   if(k==='ArrowLeft'||k==='ArrowRight'){
     const a=rows[focus][1]
     if(a==='next')menuChoose(k==='ArrowLeft'?'prev':'next')
     else if(['weapon','hard','sound','shake','tips','intro'].includes(a))menuChoose(a)
     return
   }
   if(page!=='home'&&option<0&&k!=='KeyQ'&&k!=='KeyH')return
 }
 if(choosing()){if(option===0||option===1)advance(option);return}
 if(k==='Escape'){if(!menuOpen())toggle();return}
 if(mode==='lost'||mode==='won'||mode==='pause'){
   if(k==='Enter')primary()
   if(k==='KeyR')leaveBattle()
   return
 }
 if(option>=0||k==='KeyH'||k==='KeyQ'){
   if(menuOpen()){
     if(option>=0){reset(option,run.hard);if(option)practiceIndex=option;navigate(option?'practice':'campaign')}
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
 if(mode==='loadout'){
   if(gearGesture)return
   touch=e.pointerType!=='mouse'
   const px=window.prepX(x)
   if(touch&&planner.canSwipe(px,y)){
     gearGesture={id:e.pointerId,x:px,y}
     hud.setPointerCapture(e.pointerId)
   }else bagTap(px,y)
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
   if(page==='records'||page==='help'){navigate(page==='help'?'settings':recordParent);return}
   const a=menuAction(x,y)
   if(a)menuChoose(a)
   return
 }
 if(mode==='play'&&!run.training&&!run.daily&&x>=434&&y>=32&&y<=68){openBag();return}
 if(y<32&&x>436||mode==='play'&&!run.training&&inside()&&x>=350&&x<=432&&y<=67){toggle();return}
 if(mode==='play'&&!enemy.taboo&&inside()&&abs(x-240)<=(mobs.length?94:119)&&y>=(mobs.length?227:213)&&y<=256&&nearbyTreasure()){claimTreasure();return}
 if(run.tower&&mode==='won'){
   if(bagUI.active){bagTap(x,y);return}
   if(y>=156&&y<=196){
     if(x>=108&&x<=232)primary()
     if(x>=248&&x<=372){if(towerBreak())openBag();else leaveBattle()}
   }else if(towerBreak()&&y>=199&&y<=234&&x>=172&&x<=308)leaveBattle()
   return
 }
 if(mode==='pause'&&bagUI.active){bagTap(x,y);return}
 if(mode==='pause'&&!run.daily&&y>=30&&y<65&&x>=70&&x<=150){openBag();return}
 if(mode==='pause'&&y>=33&&y<62&&x>=364&&x<413){setMute();return}
 if(mode==='pause'||mode==='won'||mode==='lost'){
   const top=mode==='pause'?197:154
   if(run.tabooDeath&&y>=154&&y<=188){
     if(x>=101&&x<194)primary()
     else if(x>=194&&x<286)practiceDeath()
     else if(x>=286&&x<=380)leaveBattle()
     return
   }
   if(y>=top&&y<=top+34){if(x>=132&&x<=233)primary();else if(x>=247&&x<=348)leaveBattle()}
   return
 }
 touch=e.pointerType!=='mouse'
 let action
 if(touch){
   if(!enemy.taboo&&!freeRoom()&&burst.contains(x,y)){if(mode==='play')queued.burst=t+.13;return}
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
hud.onpointermove=e=>{
 if(menuOpen()&&e.pointerType==='mouse'&&page!=='help'&&page!=='records'){const {x,y}=pos(e),a=menuAction(x,y),i=menuData().rows.findIndex(r=>r[1]===(a==='prev'?'next':a));if(i>=0)focus=i;return}
 if(mode==='journey'){journey.moveMap(pos(e).x,e.pointerId);return}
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
 if(released?.touch&&e.type!=='pointerup'&&!take(released.action))queued[released.action]=0
 if(gearGesture&&gearGesture.id===e.pointerId){
   const start=gearGesture
   gearGesture=null
   if(mode==='loadout'&&planner.canSwipe(start.x,start.y)&&e.type==='pointerup'){
     const {x,y}=pos(e),dx=window.prepX(x)-start.x,dy=y-start.y
     if(abs(dx)>24&&abs(dx)>abs(dy))planner.pageGear(dx<0?1:-1)
     else if(Math.hypot(dx,dy)<10)bagTap(start.x,start.y)
   }
   return
 }
 if(mode==='journey'){
   if(e.type==='pointerup')journey.moveMap(pos(e).x,e.pointerId)
   journey.release(e.pointerId,e.type!=='pointerup')
 }
}
hud.onwheel=e=>{
 if(mode==='journey'){e.preventDefault();journey.scroll((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?12:e.deltaMode===2?96:.5))}
}
function frame(now){
 let dt=min(.05,(now-last)/1000);last=now
 if(mode==='intro'&&(introTime+=dt)>=(introCase()?3.2:1.85)){finishIntro();dt=0}
 if(mode==='story'&&(story.time+=dt)>=3.6){skipStory();dt=0}
 fxTime=mode==='pause'?0:dt
 if(mode!=='pause'){
   anim+=dt
   const wait=min(dt,freeze);freeze-=wait;dt-=wait
   flash=max(0,flash-dt);shake=max(0,shake-dt*28)
   if(mode==='play')for(let left=dt;left>1e-7&&mode==='play';left-=1/120)physics(min(left,1/120))
   for(const b of bits){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=175*dt}
   bits=bits.filter(b=>b.life>0);numbers=numbers.filter(n=>(n.age+=dt)<.63)
   echoes=echoes.filter(e=>(e.life-=dt)>0)
 }
 if(run.trail&&mode==='play')followTrail(dt)
 render(dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
})()

