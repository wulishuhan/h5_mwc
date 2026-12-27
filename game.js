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
 {name:'听雨寺',boss:'赤鬼',hp:520,walls:[[115,115],[365,115],[115,207],[365,207]],hint:'鬼火出现青环时挥刀弹反',arts:['散射','冲锋','鬼火轮','横扫']},
 {name:'霜月渡',boss:'雪魄',hp:610,walls:[[180,116],[300,188]],hint:'冰陨锁定脚下，引到雪魄身边再闪开',arts:['冰轮','散射','冲锋','冰轮','横扫']},
 {name:'烬火台',boss:'焚心',hp:720,walls:[[240,104],[240,206],[80,153],[400,153]],hint:'避开赤纹火道，诱敌入阵受伤',arts:['冲锋','焰扇','横扫','鬼火轮','焰扇']},
 {name:'竹影涧',boss:'青篁',hp:820,walls:[[116,151],[239,108],[347,195]],hint:'竹刃交叉，移出绿色斩线',arts:['散射','冲锋','横扫','散射','冲锋']},
 {name:'星沙城',boss:'砂王',hp:950,walls:[[170,100],[310,100],[170,205],[310,205]],hint:'金沙震环，贴近砂王或远离金环',arts:['鬼火轮','横扫','散射','鬼火轮']},
 {name:'幽冥宫',boss:'夜魇',hp:1120,walls:[[212,151],[268,151]],hint:'双瞳锁定，移开或挥刀弹回鬼火',arts:['冲锋','鬼火轮','横扫','焰扇','散射']},
 {name:'镜花洲',boss:'绯镜',hp:760,walls:[[165,115],[315,197],[240,155]],hint:'避开双花印，弹回镜中飞樱',arts:['散射','横扫','鬼火轮','冲锋']},
 {name:'断钟楼',boss:'钟魁',hp:990,walls:[[152,102],[328,102],[240,207]],hint:'金色钟波向外扩散，迎着波纹闪避',arts:['冲锋','横扫','散射','冲锋']},
 {name:'无灯渊',boss:'蚀日',hp:1840,walls:[[240,106],[240,198]],hint:'躲进血线间隙，狂化后提防追弹',arts:['鬼火轮','冲锋','横扫','焰扇','冰轮']}
]
const gifts=[
 [['回响','首枚弹反伤害 +24'],['疾影','闪避冷却缩短 30%']],
 [['断岳','第三刀伤害 +18'],['心灯','破势时回复 1 命']],
 [['惊雷','破势增伤提高到 60%'],['行云','闪避后补充 2 弹']],
 [['金刚','开场抵挡一次伤害'],['追魂','射击提升 5 点伤害']],
 [['逆鳞','半血以下伤害 +30%'],['长明','弹反 4 次回复 1 命']]
]
const arms=[
 {name:'鸣月',cut:13,finish:26,speed:1,shot:14,rate:.195,reload:.82,color:'#67f6ed'},
 {name:'重锋',cut:22,finish:43,speed:1.35,shot:12,rate:.24,reload:.87,color:'#ffa450'},
 {name:'飞羽',cut:10,finish:20,speed:.95,shot:13,rate:.135,reload:.48,color:'#b1ff86'}
]
function read(key){
 try{const n=Number(window.localStorage.getItem(key));return Number.isFinite(n)&&n>0?n:0}catch{return 0}
}
function save(key,n){try{window.localStorage.setItem(key,String(n))}catch{}}
const seals=['金莲','冰花','火鸟','青笋','日轮','紫蝶','镜花','铜铃','血莲']
const gearSlots=['刀镡','护腕','腰佩','战靴','符坠']
const mods=[
 ['锋锐','斩击伤害',3,5],['碎甲','破势积累%',15,25],
 ['迅装','装弹加速%',20,35],['流星','射击伤害',3,5],
 ['轻身','跑速%',9,16],['回风','弹反伤害',8,15],
 ['踏影','闪避无敌毫秒',50,90],['绝刃','第三刀伤害',8,13],
 ['疾射','射速%',12,24],['凝神','破势时长毫秒',160,280]
]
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
function reforge(){
 if(!choosing()||!incident.resolved||incident.used)return
 run.offers=rollGear(run.offers)
 incident.used=true
 sound(780,1570,.21,.05,'triangle')
}
function rollGear(exclude=[]){
 return shuffle(mods.filter(([name])=>!run.gear.concat(exclude).some(a=>a.name===name))).slice(0,2).map(([name,label,lo,hi])=>{
   const value=lo+Math.floor(random()*(hi-lo+1))
   return {name,value,desc:label.replace('%','').replace('毫秒','')+' +'+value+(label.endsWith('%')?'%':label.endsWith('毫秒')?'毫秒':'')}
 })
}
const bonus=name=>run.mods[name]||0
const has=name=>run.gifts.includes(name)
let special,incident,fxTime=0
function checkIncident(trigger){
 if(run.explore||!incident||incident.resolved||incident.id!==trigger)return
 incident.resolved=true
 player.wards++
 pop(player,'奇遇 · 护盾 +1',amber)
 spark(player.x,player.y-12,amber,22,78)
 sound(530,1100,.28,.08,'triangle')
}
const relics=[
 ['镜心','每刀首次弹反','额外反射一枚镜弹'],
 ['花雨','每射出三发子弹','第三发分裂为三箭'],
 ['震岳','第三刀命中','额外积累两格破势'],
 ['归钟','每次破势时','获得一层护盾，最多三层']
]
const talents=[['砺刃','每级斩击伤害 +1'],['照影','每级弹反伤害 +3'],['御风','每级闪避冷却 −4%']]
const ledger='nightlamp.lodge.v1'
function loadLedger(){
 let data
 try{data=JSON.parse(window.localStorage.getItem(ledger))}catch{}
 const safe=(n,cap)=>Number.isSafeInteger(n)?clamp(n,0,cap):0
 const raw=data?.travel||{},travel={}
 for(const [k,cap] of Object.entries({herbs:63,wins:511,visits:511,talk:7,accepted:7,done:7,ore:999999,medals:511,day:999999,parries:999999,clean:1,dailyCount:999999}))travel[k]=safe(raw[k],cap)
 travel.ranks=arms.map((_,i)=>safe(raw.ranks?.[i],3))
 travel.forge=travel.ranks.reduce((a,b)=>a+b,0)
 travel.best=Number.isFinite(raw.best)&&raw.best>0?raw.best:0
 travel.x=safe(raw.x,1439)||645;travel.y=safe(raw.y,809)||516

 return {travel,dust:safe(data?.dust,999999),levels:talents.map((_,i)=>safe(data?.levels?.[i],3)),found:safe(data?.found,7),archive:safe(data?.archive,15)}
}
const profile=loadLedger()
let saved=true,story=null,lodgeNote=''
function persist(){
 try{window.localStorage.setItem(ledger,JSON.stringify(profile))}
 catch{saved=false}
}
function upgrade(i){
 const rank=profile.levels[i],cost=4+4*rank
 if(rank===3||profile.dust<cost){
   lodgeNote=rank===3?'此项已圆满':'灯砂不足 · 连战击败守灯人可得灯砂'
   sound(180,100,.13,.05);return
 }
 profile.dust-=cost;profile.levels[i]++;persist()
 lodgeNote=talents[i][0]+' 已升至 '+(rank+1)+' 级'
 sound(580,1380,.24,.07,'triangle')
}
const level=i=>run.practice&&!run.explore?0:profile.levels[i]
const rank=i=>(!run.practice||run.explore)&&weaponIndex===i?profile.travel.ranks[i]:0
const owns=i=>run.relics.includes(i)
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
const menuOpen=()=>!run.explore&&!run.daily&&stage<6&&mode==='ready'&&!run.gifts.length&&!run.retries
let recordParent='trials',page='home',focus=0,practiceIndex=0,returnPage='home',fromVillage=false
let tutorialDone=!!read('nightlamp.taught')
let hints=!read('nightlamp.hideHints'),steady=!!read('nightlamp.steady'),noIntro=!!read('nightlamp.noIntro')
let visited=!!read('nightlamp.started')||!!(profile.travel.talk||profile.travel.visits||profile.travel.herbs||profile.travel.x!==645||profile.travel.y!==516)
const routeHelp=['鸣月 · 均衡连斩','重锋 · 慢斩高伤','飞羽 · 速射快装']
function menuData(){
 const opts={page,focus,touch},difficulty=['难度','hard',run.hard?'孤灯':'普通'],weapon=['武器','weapon',arms[weaponIndex].name]
 if(page==='home')return {...opts,rows:[[visited?'继续旅程':'开始冒险','world'],['六关联战','campaign'],['试炼挑战','trials'],['游戏设置','settings']]}
 if(page==='campaign')return {...opts,title:'六关联战',subtitle:'听雨寺启程   ·   两条支线可选',rows:[['出战','launch'],weapon,difficulty,['角色手册','book']],foot:run.hard?'三命 · 弹反重置闪避':routeHelp[weaponIndex]}
 if(page==='trials')return {...opts,title:'试炼挑战',subtitle:'固定基础属性   ·   不计修炼与锻造',rows:[['每日试炼','daily'],['守关练习','practice'],['试炼纪录','records']],foot:'每日首胜可得星铁与灯砂'}
 if(page==='practice')return {...opts,title:'守关练习',subtitle:stages[practiceIndex].hint,rows:[['迎战 '+stages[practiceIndex].boss,'fight'],['关卡','next',stages[practiceIndex].name],weapon,difficulty],foot:'点击关卡切换   ·   支线通关后解锁'}
 if(page==='book')return {...opts,title:'角色手册',subtitle:'灯砂 '+profile.dust+'   ·   星铁 '+profile.travel.ore,rows:[['装备','equipment'],['灯阁修炼','lodge'],['夜行成就','medals'],['收藏与纪录','records']],foot:'修炼与锻造在探索、连战中生效'}
 if(page==='equipment')return {...opts,title:'随身装备',subtitle:routeHelp[weaponIndex],rows:[...arms.map((a,i)=>[a.name,'arm'+i,(i===weaponIndex?'已装备  ':'')+'+'+profile.travel.ranks[i]]),['星铁坊','forge']],foot:'选择武器后自动保存'}
 if(page==='records')return {...opts,title:'试炼纪录',subtitle:'连战通关 '+clears+' 次',rows:[['返回','back']]}
 return {...opts,title:'游戏设置',subtitle:'偏好保存在当前浏览器',rows:[['音效','sound',muted?'关闭':'开启'],['震屏','shake',steady?'关闭':'开启'],['登场特写','intro',noIntro?'关闭':'开启'],['操作提示','tips',hints?'首次显示':'关闭'],['操作说明','help']],foot:touch?'点右上角返回':'按 Esc 返回'}
}
function bestLabel(key){const s=read('nightlamp.v4.'+key);return s?s.toFixed(1)+' 秒':'暂无'}
function navigate(to){page=to;focus=0}
function showLodge(village=false){
 fromVillage=village;returnPage=page;mode='lodge';lodgeNote=''
}
function menuChoose(a){
 if(!a)return
 sound(510,810,.08,.035,'triangle')
 if(a==='back'){if(page==='practice')reset(0,run.hard);navigate(({practice:'trials',equipment:'book',book:'campaign',records:'trials'})[page]||'home');return}
 if(a==='launch'){if(stage)reset(0,run.hard);navigate('home');launch();return}
 if(a==='fight'){if(stage!==practiceIndex)reset(practiceIndex,run.hard);if(!practiceIndex){run.practice=true;enter(0)}navigate('home');start();return}
 if(a==='next'||a==='prev'){
   do{practiceIndex=(practiceIndex+(a==='next'?1:8))%9}while(practiceIndex>=6&&!(profile.found&(1<<(practiceIndex-6))))
   return
 }
 if(a==='hard'){reset(stage,!run.hard);return}
 if(a==='weapon'){equip((weaponIndex+1)%3);save('nightlamp.weapon',weaponIndex);return}
 if(a.startsWith('arm')){equip(+a.at(-1));save('nightlamp.weapon',weaponIndex);return}
 if(a==='sound'){setMute();return}
 if(a==='shake'){steady=!steady;save('nightlamp.steady',+steady);return}
 if(a==='intro'){noIntro=!noIntro;save('nightlamp.noIntro',+noIntro);return}
 if(a==='tips'){hints=!hints;save('nightlamp.hideHints',+!hints);tutorialDone=false;save('nightlamp.taught',0);return}
 if(a==='lodge'){showLodge();return}
 if(['world','daily','forge','medals'].includes(a)){travel(a);return}
 if(a==='records')recordParent=page
 navigate(a)
}
function scoreKey(){
 return 'nightlamp.v4.'+(run.hard?'hard.':'')+(run.practice?'practice'+stage:'path'+run.path+'.'+(run.retries?'continue':'clear'))
}
let stage,walls,run,hazard,nextHazard,serial
const choosing=()=>mode==='won'&&!run.practice&&stage<5
function reset(index=0,hard=false){
 story=null
 run={hard,path:0,relics:[],earned:0,practice:index>0,time:0,parries:0,breaks:0,gifts:[],gear:[],mods:{},events:shuffle([0,1,2,3,4,5]),retries:0,peak:0,eventsWon:0}
 enter(index)
 run.menuBest=read(scoreKey())||null
}
function advance(option){
 if(!choosing())return
 tally()
 run.gifts.push(gifts[stage][option][0])
 const item=run.offers[option]
 run.gear.push(item);run.mods[item.name]=item.value
 run.offers=null
 if(stage===1||stage===3)mode='fork'
 else enter(stage+1)
}
function complete(){
 if(stage===8&&!run.practice)profile.found|=4
 const result=journey.result(stage,player,t,run.daily,run.explore)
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
 if(choosing()){run.offers=rollGear();return}
 if(!run.practice)save('nightlamp.clears',++clears)
 const key=scoreKey(),total=run.time+t,best=read(key)
 run.best=best?min(best,total):total
 if(!best||total<best)save(key,total)
 if(!run.practice)showStory(stage===8?'true':'ending','won')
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
equip(clamp(Math.floor(read('nightlamp.weapon')),0,2))
const journey=window.createJourney({g,u,profile,persist,stages,arms,keys,panel,box,text,circle,sound,isTouch:()=>touch,getArm:()=>weaponIndex,setArm:i=>{equip(i);save('nightlamp.weapon',i)},onLodge:()=>showLodge(true),
 onBattle(index,daily,hunt=false){
   preferred=weaponIndex
   if(daily)equip(daily.weapon)
   reset(index,daily?.rule===0)
   run.hunt=hunt;run.practice=true;run.explore=!daily;run.daily=daily
   enter(index);start()
 },
 onExit(){reset(0,run.hard);navigate(returnPage)}
})
function travel(dest){
 returnPage=page
 if(dest==='world'){visited=true;save('nightlamp.started',1);returnPage='home'}
 mode='journey';pointers.clear();keys.clear();journey.open(dest)
}
function leaveBattle(){
 if(run.explore||run.daily){
   const page=run.explore?'world':'daily'
   equip(preferred);reset();navigate(page==='daily'?'trials':returnPage);travel(page)
 }else {const practice=run.practice;reset();navigate(practice?'trials':'home')}
}
function beginIntro(){
 if(run.introduced||noIntro)return
 run.introduced=true
 mode='intro';introTime=0
 window.introSound?.(stage,sound)
}
function finishIntro(){
 if(mode!=='intro')return
 mode='play'
}
// Pick a free flank for each reinforcement, never spawn on the player.
function huntWave(){
 const lineups={0:['ss','slc','lssc'],1:['lc','slc','llsc'],3:['ssc','lls','lsccs']}
 const ranks=lineups[stage][run.wave++]
 const spots=[[280,153],[382,91],[195,212],[344,218],[67,91],[82,210],[229,83],[413,156],[135,173],[307,112],[192,153]]
   .filter(([x,y])=>!wall(x,y,8)&&hypot(x-player.x,y-player.y)>85)
 // Replays rotate the entry points without changing the enemy mix.
 const offset=run.retries%spots.length
 spots.push(...spots.splice(0,offset))
 mobs=Array.from(ranks,(kind,i)=>{
   const [x,y]=spots[i],elite=kind==='c',lancer=kind==='l'
   const a={...fighter('minion',x,y,(elite?52:lancer?43:27)+stage*3),elite,lancer,stage,cd:.48+i*.23,stun:.32}
   a.angle=angle(a,player)
   spark(x,y-8,elite?violet:lancer?cyan:red,10,63)
   return a
 })
}
// A single hero walks from the courtyard through the shrine and arsenal.
const outerNames=['雨廊','雪栈','炭道','竹径','沙市','幽街','花径','钟庭','暗桥']
// Keep the boss arena at its original coordinates so all nine attack
// patterns stay aligned. The approach extends left in world space.
const stride=416,origin=i=>(i-3)*stride
const inside=()=>run.trail&&run.trail.room<3
const camera=()=>inside()?clamp(round(player.x)-184,origin(0),0):0
const leftEdge=()=>inside()?origin(0)+32:32
const prizes=[null,{x:origin(1)+377,y:160},{x:origin(2)+325,y:155}]
function rightEdge(){
 if(!inside())return 448
 const a=run.trail
 return mobs.length||a.room&&!a.items[a.room]?origin(a.room)+448:448
}
function expedition(){
 const layouts=[
   [[171,201],[309,201],[240,107]],
   [[168,109],[168,202],[313,109],[313,202]],
   [[106,119],[374,119],[175,199],[305,199]],
   stages[stage].walls
 ]
 const a=run.trail={room:0,layouts,items:[],shrine}
 player.x=origin(0)+98
 walls=layouts.flatMap((list,i)=>list.map(([x,y])=>[x+origin(i),y]))
 shrine={x:origin(1)+240,y:160,progress:0,lit:false}
 incident={kills:0,last:-10}
 a.groups=[0,1,2].map(makePatrol)
 mobs=a.groups[0]
}
function makePatrol(room){
 const teams=[
   ['ss','scs','sls','slc','clss','lslc','lsc','lcls','lscs'],
   ['scs','slc','lss','ssc','lcs','lslc','ssc','llc','clss'],
   ['Css','Cls','Clss','Cls','Clcs','Clls','Clsc','Clls','Cllcs']
 ]
 const spots=room?[[402,157],[252,91],[249,219],[357,160],[292,145]]:[[221,153],[358,94],[294,140],[377,201]]
 return Array.from(teams[room][stage],(kind,i)=>{
   const [x,y]=spots[i],captain=kind==='C',elite=captain||kind==='c'
   const hp=captain?94+stage*6:elite?48+stage*3:kind==='l'?39+stage*2:25+stage*2
   const m={...fighter('minion',x+origin(room),y,hp),elite,captain,lancer:kind==='l',stage,cd:.55+i*.19,stun:.25}
   m.angle=PI
   return m
 })
}
function objective(){
 const a=run.trail,i=a.room
 const label=['A  '+outerNames[stage],'B  灯堂','C  武库'][i]
 if(mobs.length)return label+'  ·  '+(i===2&&mobs.some(m=>m.captain)?'击败统领':i===1&&!shrine.lit?'点灯清敌':'清敌')+'  '+mobs.length
 if(i===1&&!shrine.lit)return 'B  靠近灵灯，停留片刻'+direction(shrine)
 if(i&&!a.items[i])return '靠近宝箱领取'+(i===1?'护心玉':'赤焰刃')+direction(prizes[i])
 return ['前往灯堂','前往武库','迎战 '+stages[stage].boss][i]+'   →'
}
function direction(o){return o.x<player.x-20?'   ←':o.x>player.x+20?'   →':o.y>player.y?'   ↓':'   ↑'}
function advanceTrail(){
 const a=run.trail,i=a.room
 if(i&&!a.items[i]){
   if(i===1&&!shrine.lit||dist(player,prizes[i])>26)return
   a.items[i]=true
   if(i===1){player.hp=min(player.max,player.hp+2);player.wards++}
   else{run.mods['锋锐']=4;run.mods['回风']=12}
   pop(player,i===1?'护心玉 · 回血护盾':'赤焰刃 · 斩击弹反增强',i===1?cyan:amber)
   spark(player.x,player.y-16,amber,18,82)
   sound(490,1260,.28,.075,'triangle')
 }
 if(player.x<(i===2?184:origin(i+1)+32))return
 a.room++
 if(a.room<3){
   mobs=a.groups[a.room]
   sound(170,350,.16,.04,'triangle')
 }else{
   shrine=a.shrine
   walls=stages[stage].walls
   enemy.angle=angle(enemy,player)
   nextHazard=t+1.65
   pop(enemy,stages[stage].boss,amber)
   sound(210,55,.48,.12,'triangle')
   spark(enemy.x,enemy.y-12,violet,21,95)
 }
}
function trailScene(){
 const a=run.trail,i=a.room
 for(let j=i+1;j<3;j++)for(const m of a.groups[j]){
   if(m.x<camera()+509)minion(m)
 }
 if(camera()>-200)unit(enemy)
 if(i===1&&!shrine.lit)drawShrine(g,anim,stage,shrine.x,shrine.y,shrine.progress,false)
 if(i&&!mobs.length&&!a.items[i]&&(i===2||shrine.lit)){
   const o=prizes[i]
   window.paintPrize(g,anim,o.x,o.y,i)
 }
 const x=origin(i)+448
 if(rightEdge()<448){
   for(let y=66;y<239;y+=6)px(x-1,y,2,4,'#ff8662aa')
   for(let k=0;k<6;k++)px(x-2,232-(anim*33+k*28)%162,4,3,amber)
 }else{
   for(let k=0;k<3;k++){
     const X=clamp(player.x+62,origin(0)+68,168)+k*11
     for(const d of [-1,1])line(X,157+d*6,X+6,157,cyan,2)
   }
 }
}
function trailHud(){
 text(objective(),232,15,9,amber)
 const a=run.trail
 for(let j=1;j<=3;j++){
   const x=origin(j)+32-camera()
   if(x>14&&x<466)text('ABCD'[j],x,43,10,white)
 }
 for(let j=0;j<4;j++){
   const x=353+23*j
   if(j)box(x-16,15,9,1,j<=a.room?cyan:'#637080')
   text('ABCD'[j],x,15,9,a.room===j?amber:j<a.room?cyan:'#9ba9b8')
 }
 const pos=clamp((player.x-origin(0)-32)/(184-origin(0)-32),0,1)
 box(350+pos*69,23,6,2,amber)
}
function enter(index){
 run.introduced=false
 stage=index;walls=stages[index].walls;hazard=null;nextHazard=1.65;serial=0
 player={...fighter('hero',147,162,run.hard?3:6),shots:0,wards:has('金刚')?1:0,chain:0,peak:0,lastHit:-10,parries:0,breaks:0,cooldown:(has('疾影')?.588:.84)*(1-level(2)*.04),energy:6,combo:0,evade:0,shot:0,reload:0}
 if(run.daily?.rule===1)player.cooldown*=.5
 enemy={...fighter('boss',331,146,round(stages[index].hp*(run.daily?.rule===1?1.2:run.daily?.rule===3?1.3:1))),stage,cycle:0,cd:.78,limit:stage===8?11:6,poise:0,rage:false}
 special=stage>=3?window.createArts(stage):null
 window.hitFX?.reset()
 incident=(run.practice&&!run.hunt)||stage>=6?null:{id:run.events[stage],resolved:false,kills:0,last:-10}
 arrival=0;run.discovery='';run.award=''
 const [x,y]=[[238,92],[233,213],[135,92],[225,209],[240,94],[240,212],[239,211],[238,92],[126,99]][stage]
 shrine={x,y,progress:0,lit:false}
 const spawns=stage<3?[[265,144],[342,162],[202,210],[305,92]]:[[258,97],[344,148],[201,212],[358,87],[287,215]]
 mobs=run.practice||stage>=6?[]:spawns.slice(0,stage+2).map(([x,y],i)=>{
   const elite=i===1
   return {...fighter('minion',x,y,elite?54+8*stage:28+4*stage),elite,lancer:i===2||(i===4&&stage===5),stage,cd:.58+i*.27}
 })
 queued={};bullets=[];bits=[];echoes=[];numbers=[];mode='ready';freeze=shake=flash=t=0
 pointers.clear();keys.clear();mouse=null
 if(run.hunt){run.wave=0;huntWave()}
 else if(run.explore){
   run.mods={};expedition()
 }
}
reset()
function wall(x,y,r){return walls.some(([i,j])=>abs(i-x)<12+r&&abs(j-y)<8+r)}
function move(a,dx,dy){
 const r=a===enemy?10:7,x=clamp(a.x+dx,leftEdge()+r,rightEdge()-r),y=clamp(a.y+dy,64+r,239-r)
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
function pop(a,label,color){numbers.push({x:a.x+random()*10-5,y:a.y-(a===enemy?43:31),label,color,age:0})}
function impact(power,time){freeze=max(freeze,time);shake=max(shake,power);sound(160,38,.16,.14);sound(0,0,.12,.074,'noise')}
function hurt(){
 const p=player
 if(p.immune>0||mode!=='play')return
 if(p.shield||p.wards){if(p.shield)p.shield=false;else p.wards--;p.immune=.93;pop(p,'护灯',amber);spark(p.x,p.y-10,amber,24,90);impact(1,.03);return}
 window.hitFX?.add(p.x,p.y-11,angle(enemy,p),'hurt',red)
 if(incident)incident.hurt=true
 p.chain=0
 p.harmed=true;p.hp--;p.hit=1;p.immune=.93;flash=.34
 spark(p.x,p.y-10,red,16,97)
 impact(3,.062)
 if(!p.hp){mode='lost';keys.clear();pointers.clear()}
}
function damage(amount,heading,type,b=enemy){
 if(b===enemy&&(inside()||mobs.length||arrival))return
 const heavy=type==='finisher'||type==='reflect'
 if(mode!=='play'||b.hp<=0||b.shift>0)return
 if(type!=='trap'){
   if(type==='cut'||type==='finisher'){
     amount+=bonus('锋锐')+level(0)+rank(0)*2
     if(run.daily?.rule===2)amount*=1.4
   }
   if(type==='finisher')amount+=rank(1)*6
   if(type==='shot'){amount+=rank(2)*2;if(run.daily?.rule===2)amount*=.5}
   if(type==='finisher')amount+=bonus('绝刃')
   if(type==='shot')amount+=bonus('流星')+(has('追魂')?5:0)
   if(type==='reflect')amount+=bonus('回风')+level(1)*3
   if(has('逆鳞')&&player.hp<=player.max/2)amount*=1.3
   player.chain=t-player.lastHit<1.25?player.chain+1:1
   player.lastHit=t;player.peak=max(player.peak,player.chain)
   window.hitFX?.add(b.x,b.y-14,heading,type,type==='reflect'?cyan:heavy?amber:arm.color)
   if(heavy)sound(type==='reflect'?1360:420,90,.16,.07,'triangle')
 }
 const n=round(amount*(b.stun>0?(has('惊雷')?1.6:1.25):b.opening>0?1.25:1))
 b.hp=max(0,b.hp-n);b.hit=1
 pop(b,(heavy?'✦ ':'')+n,heavy?amber:white)
 spark(b.x,b.y-15,type==='shot'?cyan:amber,heavy?26:10,heavy?151:85,heading)
 const recoil=b.fury||b.dash?0:heavy?166:type==='shot'?25:66
 b.vx=cos(heading)*recoil;b.vy=sin(heading)*recoil
 impact(heavy?3.8:type==='shot'?1:2,heavy?.068:type==='shot'?.014:.034)
 if(b!==enemy){
   if(!b.hp){
     const multi=t-incident.last<=3
     window.hitFX?.add(b.x,b.y-12,heading,multi?'multi':'slay',multi?cyan:amber)
     sound(multi?960:520,multi?1560:175,.12,.055,'triangle')
     if(multi){player.evade=0;player.energy=min(6,player.energy+1)}
     spark(b.x,b.y-12,amber,12,95)
     if(!incident.kills&&b.elite)checkIncident(1)
     if(multi)checkIncident(4)
     if(type==='finisher')checkIncident(5)
     incident.kills++;incident.last=t
     mobs=mobs.filter(a=>a!==b)
     if(!mobs.length){
       if(!incident.hurt)checkIncident(3)
       bullets=[]
       if(inside()){
         incident.last=-10
         player.evade=0;player.energy=6
         sound(320,850,.28,.06,'triangle')
         return
       }
       if(run.hunt){
         if(run.wave<3){
           player.energy=6;player.evade=0
           huntWave()
         }else{
           mode='won';keys.clear();pointers.clear()
           run.discovery=journey.huntReward()
           impact(4,.09);sound(440,1220,.32,.09,'triangle')
         }
         return
       }
       arrival=t+1.45
       enemy.x=player.x<240?331:147
       enemy.angle=angle(enemy,player)
       player.energy=6
     }
   }else if(heavy){b.wind=b.lunge=0;b.cd=.55;b.stun=.25}
   return
 }
 if(!b.hp){
   b.fury=null;b.opening=0
   mode='won';spark(b.x,b.y-14,amber,58,133);impact(5,.1)
   sound(510,80,.4,.15,'triangle');keys.clear();pointers.clear();complete();return
 }
 if(b.hp<=b.max/2&&!b.rage){
   b.rage=true;b.poise=b.stun=b.wind=b.swing=b.dash=b.vx=b.vy=b.opening=0
   b.shift=.91;b.cd=.18;b.cycle=2
   hazard=null;special?.reset()
   for(const o of bullets)if(!o.good)o.dead=true
   pop(b,'换位',violet);spark(b.x,b.y-12,violet,24,117);return
 }
 if(!b.stun){
   b.poise+=(type==='reflect'?2:type==='shot'?.27:heavy?1.45:.7)*(1+bonus('碎甲')/100)
   if(type==='finisher'&&owns(2))b.poise+=2
   if(b.poise>=b.limit){player.breaks++
     if(owns(3)&&player.wards+Number(!!player.shield)<3){player.wards++;pop(player,'归钟 +1',amber)}
     if(run.gifts.includes('心灯')&&player.hp<player.max){player.hp++;pop(player,'心灯 +1',red)}
     window.hitFX?.add(b.x,b.y-18,heading,'break',cyan)
     sound(720,72,.31,.12,'triangle')
     if(b.fury){b.fury=null;nextHazard=t+1.65}
     b.opening=0
     b.poise=0;b.stun=.86+bonus('凝神')/1000;b.wind=b.dash=b.swing=0;b.cd=.34;pop(b,'破势',cyan)}
 }
}
function shot(o,dir,v,good){
 bullets.push({x:o.x+cos(dir)*10,y:o.y+sin(dir)*10,a:dir,v,good,age:0})
}
function take(a){return [...pointers.values()].find(p=>p.action===a)}
function pressed(code){return keys.has(code)}
function input(){
 const stick=take('stick')
 let x=Number(pressed('KeyD')||pressed('ArrowRight'))-Number(pressed('KeyA')||pressed('ArrowLeft'))
 let y=Number(pressed('KeyS')||pressed('ArrowDown'))-Number(pressed('KeyW')||pressed('ArrowUp'))
 if(stick){x=stick.x-stick.sx;y=stick.y-stick.sy;if(hypot(x,y)<4)x=y=0}
 const p=player
 const target=angle(p,nearest(p))
 const aim=mouse&&(take('aim')||queued.mouse>t)?atan2(mouse.y-(p.y-12),mouse.x+camera()-p.x):target
 return {x,y,aim,cut:queued.cut>t||pressed('KeyJ')||take('cut'),shoot:queued.shot>t||pressed('KeyK')||take('shot')||take('aim'),evade:queued.evade>t||pressed('Space')||take('evade')}
}
function control(dt){
 const p=player,b=nearest(player),i=input()
 if(inside()&&!mobs.length){i.shoot=i.cut=false;if(!i.x&&!i.y)i.aim=p.angle}
 p.evade=max(0,p.evade-dt);p.shot=max(0,p.shot-dt)
 p.reload+=dt*(run.daily?.rule===3?2:1)
 if(p.reload>=arm.reload/(1+bonus('迅装')/100)){p.energy=min(6,p.energy+1);p.reload=0}
 if(i.evade&&!p.evade){
   queued.evade=0;p.heading=i.x||i.y?atan2(i.y,i.x):i.aim+PI
   p.angle=p.heading;p.dash=1;p.evade=p.cooldown;p.immune=max(.28+bonus('踏影')/1000,p.immune);p.swing=0
   if(has('行云'))p.energy=min(6,p.energy+2)
   sound(420,50,.18,.11,'triangle')
   keys.delete('Space')
 }
 if(p.dash){
   if(!echoes.length||echoes.at(-1).life<.13){
     echoes.push({...p,life:.16})
     if((collection&7)===7)spark(p.x,p.y-10,[amber,cyan,red][echoes.length%3],4,52,p.heading+PI)
   }
   walk(p,cos(p.heading),sin(p.heading),405,dt);p.dash=max(0,p.dash-dt/.165)
   return
 }
 if(!p.swing)p.angle=i.shoot||i.cut||!(i.x||i.y)?i.aim:atan2(i.y,i.x)
 if(i.cut&&!p.cd&&!p.swing){
   queued.cut=0;p.combo=t-p.lastCut<.72?p.combo%3+1:1;p.lastCut=t
   p.angle=dist(p,b)<82?angle(p,b):i.aim
   p.cd=(p.combo===3?.39:.24)*arm.speed;p.swing=.001;p.connected=new Set();p.reflections=0
   p.swingTime=(p.combo===3?.32:.23)*arm.speed
   const heft=weaponIndex===1,final=p.combo===3
   sound(heft?590:870,final?72:128,heft?.17:.105,.04,'triangle')
   sound(0,0,final?.22:.14,final?.105:.063,'noise',heft?1150:weaponIndex===2?4200:2600)
 }
 if(i.shoot&&!p.swing&&!p.shot&&p.energy){
   queued.shot=0;p.angle=i.aim;p.energy--;p.shot=arm.rate/(1+bonus('疾射')/100);p.reload=0
   shot(p,p.angle,330,true)
   if(++p.shots%3===0&&owns(1)){
     for(const d of [-.15,.15])shot(p,p.angle+d,330,true)
     sound(1540,530,.12,.05,'triangle')
   }
   spark(p.x+cos(p.angle)*18,p.y-12+sin(p.angle)*18,cyan,4,40,p.angle)
   sound([1150,720,1680][weaponIndex],230,.16,.068,'triangle')
 }
 const active=p.swing>.14&&p.swing<.72,heavy=p.combo===3
 walk(p,i.x,i.y,(p.swing?71:113)*(1+bonus('轻身')/100),dt)
 if(p.swing){
   if(p.swing<.33&&dist(p,b)>22)move(p,cos(p.angle)*dt*151,sin(p.angle)*dt*151)
   if(active&&!arrival)for(const foe of targets()){
     if(foe.shift||p.connected.has(foe)||dist(p,foe)>=(heavy?63:56)||(!heavy&&diff(p.angle,angle(p,foe))>=1.43))continue
     p.connected.add(foe)
     damage(heavy?arm.finish+(run.gifts.includes('断岳')?18:0):arm.cut,p.angle,heavy?'finisher':'cut',foe)
     p.energy=min(6,p.energy+1)
   }
   p.swing+=dt/p.swingTime
   if(p.swing>=1)p.swing=0
 }
}
function isRing(a){return a.art==='鬼火轮'||a.art==='冰轮'}
function count(a){return isRing(a)?(a.rage?16:12):(a.rage?7:5)}
function parry(){
 player.parries++
 if(has('长明')&&player.parries%4===0&&player.hp<player.max){player.hp++;pop(player,'长明 +1',red)}
 if(run.hard)player.evade=0
 player.energy=min(6,player.energy+1);freeze=max(freeze,.045)
}
function opening(a,duration){
 a.opening=duration;a.cd=duration+.18;a.dash=a.swing=0
 spark(a.x,a.y-13,cyan,12,75)
}
function rush(a,p,dt){
 let left=min(a.dash,dt*340)
 while(left>0){
   const n=min(2,left),x=a.x+n*cos(a.angle),y=a.y+n*sin(a.angle)
   if(x<42||x>438||y<74||y>229||wall(x,y,10)){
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
   if(d<=23&&!p.dash&&!blocked(a,p)){hurt();if(mode!=='play')return}
 }
}
function boss(dt){
 const a=enemy,p=player
 const agile=stage===1||stage===3||stage===6
 const giant=stage===2||stage===4||stage===7
 a.moving=false
 if(a.shift>0){
   const prev=a.shift
   a.shift=max(0,a.shift-dt)
   const dest=a.dest??(a.dest={x:p.x<240?390:90,y:p.y<146?180:100})
   if(prev>.48&&a.shift<=.48){
     a.x=dest.x;a.y=dest.y;a.angle=angle(a,p)
     sound(180,480,.16,.09,'triangle')
   }
   if(!a.shift){
     spark(a.x,a.y-10,violet,20,92);a.dest=null
     if(stage===8)a.cycle=1
     a.fury=window.createFury(stage)
     sound(170,38,.42,.12,'triangle')
   }
   return
 }
 if(a.stun>0)return
 if(a.fury){
   if(a.fury.update(dt,{player,enemy,shot,hurt,spark,sound,wall})){
     a.fury=null;opening(a,.8);nextHazard=t+1.65
   }
   return
 }
 if(a.opening>0){a.opening=max(0,a.opening-dt);return}
 if(a.swing>0)a.swing=max(0,a.swing-dt/.32)
 if(a.dash)return rush(a,p,dt)
 if(a.wind){
   a.wind+=dt/a.delay
   if(a.wind<1)return
   a.wind=0;a.cd=a.rage?.52:.77;a.swing=1
   if(a.art==='冲锋'){a.dash=136;a.vx=a.vy=0}
   else if(a.art==='横扫'){
     const reach=giant?78:60
     if(dist(a,p)<reach)hurt()
     if(giant){
       for(let i=0;i<24;i++){
         const h=i*TAU/24
         spark(a.x+reach*cos(h),a.y+reach*sin(h),amber,2,52,h)
       }
       a.cd=1.05
     }
     impact(giant?3.5:2,giant?.052:.025)
   }else{
     const ring=isRing(a),n=count(a)
     for(let k=0;k<n;k++){
       const dir=a.angle+(ring?TAU*k/n:(k-(n-1)/2)*.295)
       shot(a,dir,ring?77:102,false)
       if(a.art==='冰轮'&&k%2===0)shot(a,dir+PI/n,49,false)
       if(a.art==='焰扇'&&k%2===1)shot(a,dir,158,false)
     }
     sound(220,66,.26,.12,'triangle')
   }
   return
 }
 if(a.swing)return
 const d=dist(a,p)
 a.angle=angle(a,p)
 if(!a.cd){
   const arts=stages[stage].arts
   a.art=arts[a.cycle%arts.length]
   if(a.art==='横扫'&&d>(giant?95:78))a.art='散射'
   a.cycle++;a.wind=.001;a.delay=(a.art==='冲锋'?.72:.59)*(a.rage?.81:1)
   if(giant)a.delay+=a.art==='横扫'?.25:.12
   sound(giant?120:170,giant?220:440,.18,.045,'triangle')
 }else{
   // Footwork ends before the tell so that attacks never track a dodge.
   const x=a.x,y=a.y,dx=cos(a.angle),dy=sin(a.angle)
   const side=(a.cycle+stage)%2?1:-1
   if(blocked(a,p)){
     const flank=(a.y>150?1:-1)*(dx>0?1:-1)
     walk(a,dx*.8-dy*flank,dy*.8+dx*flank,86,dt)
     if(hypot(x-a.x,y-a.y)<dt*8)walk(a,dy*flank,-dx*flank,64,dt)
     return
   }
   if(agile&&a.cd<.31){
     // The fox circles at range, the hermit closes in, the mirror reverses.
     const turn=stage===6&&a.cd<.15?-side:side
     const inward=stage===3?.88:stage===1&&d<66?-.35:.24
     walk(a,dx*inward-dy*turn,dy*inward+dx*turn,a.rage?138:112,dt)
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
   if(inside(player))hurt()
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
   g.beginPath();g.rect(32,64,416,175);g.clip()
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
function targets(){return mobs.length||inside()||run.hunt?mobs:[enemy]}
function nearest(o){
 return mobs.length?mobs.reduce((a,b)=>dist(o,a)<=dist(o,b)?a:b):enemy
}
function light(dt){
 if(shrine.lit||inside()&&run.trail.room!==1)return
 shrine.progress=clamp(shrine.progress+dt*(dist(player,shrine)<=22?2:-1),0,1)
 if(shrine.progress===1){
   shrine.lit=true
   if(!inside())player.shield=true
   if(mobs.length)checkIncident(0)
   pop(player,inside()?'点灯成功':'护灯 +1',amber);spark(shrine.x,shrine.y-12,amber,22,76)
   sound(540,1320,.42,.09,'triangle')
 }
}
function blocked(a,b){
 const d=dist(a,b)
 for(let i=8;i<d;i+=4)if(wall(a.x+(b.x-a.x)*i/d,a.y+(b.y-a.y)*i/d,3))return true
 return false
}
function patrol(dt){
 for(const a of mobs){
   a.moving=false
   if(a.stun)continue
   const spear=a.lancer&&!a.elite
   if(spear&&a.lunge>0){
     const dx=cos(a.angle),dy=sin(a.angle)
     let remaining=min(a.lunge,dt*322)
     while(remaining>0){
       const n=min(remaining,2),x=a.x+n*dx,y=a.y+n*dy
       if(x<leftEdge()+7||x>rightEdge()-7||y<71||y>232||wall(x,y,7)){a.lunge=0;break}
       a.x=x;a.y=y;a.walk+=n;a.moving=true
       a.lunge-=n;remaining-=n
       if(dist(a,player)<=15&&!player.dash&&!player.immune&&!blocked(a,player)){
         hurt();a.lunge=0;break
       }
     }
     if(a.lunge<=0){
       a.stun=.48;a.cd=1.16
       spark(a.x,a.y,amber,5,44,a.angle+PI)
     }
     continue
   }
   if(a.wind){
     a.wind+=dt/(spear?.78:a.elite?.72:.54)
     if(a.wind<1)continue
     a.wind=0;a.cd=a.elite?1.38:1.06
     if(spear){
       a.lunge=108;a.vx=a.vy=0
       sound(610,110,.17,.07,'triangle')
     }else if(a.elite){
       for(let j=a.captain?-2:-1;j<=(a.captain?2:1);j++)shot(a,a.angle+j*.32,100,false)
       sound(340,110,.16,.06)
     }else{
       spark(a.x,a.y-8,red,8,72,a.angle)
       if(dist(a,player)<32)hurt()
     }
     continue
   }
   a.angle=angle(a,player)
   const d=dist(a,player)
   if((a.elite&&d<=164||spear&&d<=99)&&blocked(a,player)){
     // Move out from behind cover before committing to a volley.
     if(!a.flank)a.flank=a.y>150?1:-1
     const x=a.x,y=a.y
     walk(a,-sin(a.angle)*a.flank,cos(a.angle)*a.flank,58,dt)
     if(hypot(x-a.x,y-a.y)<dt*10)a.flank*=-1
   }else if(d>(a.elite?164:spear?99:25)){
     const x=a.x,y=a.y
     walk(a,cos(a.angle),sin(a.angle),a.elite?39:54+stage*6,dt)
     if(hypot(x-a.x,y-a.y)<dt*9)walk(a,-sin(a.angle),cos(a.angle),45,dt)
   }else if(!a.cd)a.wind=.001
   for(const b of [player,...mobs])if(a!==b&&dist(a,b)<20){
     const h=angle(b,a)
     move(a,cos(h)*dt*68,sin(h)*dt*68)
   }
 }
}
function physics(dt){
 t+=dt
 for(const a of [player,...targets()]){
   for(const k of ['hit','cd','stun','immune'])a[k]=max(0,a[k]-dt*(k==='hit'?7:1))
   move(a,a.vx*dt,a.vy*dt);a.vx*=Math.exp(-10*dt);a.vy*=Math.exp(-10*dt)
 }
 light(dt)
 if(arrival&&t>=arrival){
   arrival=0;nextHazard=t+1.65
   beginIntro()
   spark(enemy.x,enemy.y-12,violet,26,103)
   sound(130,330,.35,.09,'triangle')
 }
 if(mode!=='play')return
 control(dt)
 if(mode!=='play'||arrival)return
 if(inside()&&!mobs.length){advanceTrail();return}
 if(mobs.length)patrol(dt)
 else boss(dt)
 if(mode!=='play')return
 if(!mobs.length&&!enemy.fury&&!enemy.shift&&!enemy.opening){
   if(special)special.update(dt,{player,enemy,shot,hurt,spark,sound,wall})
   else traps()
 }
 if(mode!=='play')return
 const d=dist(player,enemy)
 if(!mobs.length&&d<20&&!player.dash&&!enemy.dash&&!enemy.shift){
   const a=angle(player,enemy)
   move(player,cos(a)*(d-20)*.6,sin(a)*(d-20)*.6)
   if(!enemy.fury)move(enemy,cos(a)*(20-d)*.4,sin(a)*(20-d)*.4)
 }
 for(const b of bullets){
   if(arrival||mode!=='play'||inside()&&!mobs.length)break
   if(b.dead)continue
   b.age+=dt
   b.x+=cos(b.a)*b.v*dt;b.y+=sin(b.a)*b.v*dt
   if(b.x<leftEdge()-1||b.x>rightEdge()+1||b.y<60||b.y>242||wall(b.x,b.y,2)||b.age>5){
     b.dead=true;spark(b.x,b.y-11,b.good?cyan:violet,5,48);continue
   }
   if(b.good){
     const foe=nearest(b)
     if(!arrival&&!foe.shift&&dist(b,foe)<(foe===enemy?17:13)){b.dead=true;damage(b.reflect?b.power:arm.shot,b.a,b.reflect?'reflect':'shot',foe)}
   }else if(player.swing>.09&&player.swing<.78&&inGuard(b,player.angle,player.combo===3)){
     b.a=angle(b,nearest(b));b.v=294;b.good=b.reflect=true
     if(mobs.length)checkIncident(2)
     window.hitFX?.add(b.x,b.y-11,b.a,'parry',cyan)
     parry()
     b.power=player.reflections++?5:run.gifts.includes('回响')?56:32
     spark(b.x,b.y-10,cyan,8,108)
     if(player.reflections===1&&owns(0)){
       shot(player,angle(player,nearest(player)),325,true)
       Object.assign(bullets.at(-1),{reflect:true,power:24})
       sound(2130,810,.22,.055,'triangle')
     }
     if(player.reflections===1){pop(player,'弹反',cyan);sound(1600,780,.21,.09)}
   }else if(dist(b,player)<10&&!player.dash){b.dead=true;hurt()}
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
   for(let i=2;i<=136;i+=2){
     const X=x+dx*i,Y=y+dy*i
     if(X<42||X>438||Y<74||Y>229||wall(X,Y,10))break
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
   oval(x,y,60,60,hot?'#ff7b2a2d':'#da283e20')
   arc(x,y,60,0,TAU,c)
   arc(x,y,57,-PI/2,-PI/2+TAU*p,hot?white:c)
   for(let i=0;i<8;i++){
     const h=i*PI/4
     line(x+cos(h)*52,y+sin(h)*52,x+cos(h)*60,y+sin(h)*60,c)
   }
   return
 }
 const ring=isRing(a),n=count(a)
 function ray(h,L){
   const dx=cos(h),dy=sin(h)
   for(let m=10;m<=L;m+=2){
     const X=x+dx*m,Y=y+dy*m
     if(X<31||X>449||Y<60||Y>242||wall(X,Y,2))break
     if(m%6===4)px(X,Y-11,2,2,m<=L*p?c:'#ff988888')
   }
 }
 for(let k=0;k<n;k++){
   const h=d+(ring?TAU*k/n:(k-(n-1)/2)*.295)
   ray(h,ring?46:a.art==='焰扇'&&k%2?112:86)
   if(a.art==='冰轮'&&k%2===0)ray(h+PI/n,28)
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
 const hero=a===player,x=a.x,y=a.y-(hero?9:12),p=hero?a.swing:a.swing?1-a.swing:0
 const spin=hero&&a.combo===3||!hero&&a.art==='横扫'
 const sign=hero&&a.combo===2?-1:1
 const swing=p?clamp((p-.08)/.66,0,1):0
 const rotation=p?sign*(spin?TAU*(swing-.32):(-1.32+2.7*(1-(1-swing)**3))):0
 const dir=cos(a.angle)<0?-1:1
 const d=a.angle+rotation+(a.wind?-.96*a.wind:!p&&!a.dash&&!a.shot?(hero?.38:.54)*dir:0)
 const dx=cos(d),dy=sin(d),L=hero?[27,31,24][weaponIndex]:34
 const X=x+dx*(hero?8:11),Y=y+dy*(hero?8:11)
 const edge=hero?(spin?amber:arm.color):[violet,'#89eaff','#ff8037','#7effa2','#ffe780','#d997ff','#ffb2d5','#ffda7b','#ff435d'][stage]
 if(p&&p<.79&&p>.1){
   const span=min(swing*5,spin?3.9:1.95),r=hero?(spin?49:39):49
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
 if(a.shift>0)g.globalAlpha=.35+.25*sin(anim*24)
 oval(a.x,a.y,h?11:16,h?4:6,'#080b1eb0')
 if(a.immune>.26&&a.hit===0&&Math.floor(t*13)%2)g.globalAlpha=.48
 if(!h&&(stage===1||stage===2))crest(a)
 const behind=sin(a.angle)<-.21&&!a.swing
 if(behind)weapon(a)
 drawFighter(g,a,anim)
 if(!behind)weapon(a)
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
 drawMinion(g,a,anim)
 px(x-w/2-1,Y-1,w+2,4,ink)
 px(x-w/2,Y,round(w*a.hp/a.max),2,a.elite?amber:red)
}
function encounter(){
 if(inside())trailScene()
 if(!inside())drawShrine(g,anim,stage,shrine.x,shrine.y,shrine.progress,shrine.lit)
 if(player.shield||player.wards){
   arc(player.x,player.y-12,19,0,TAU,'#ffce7177')
   arc(player.x,player.y-12,19,anim*3,anim*3+1,amber)
 }
 if(arrival){
   arc(enemy.x,enemy.y,21+(arrival-t)*12,0,TAU,violet)
   glow(enemy.x,enemy.y-12,32,'#d573ff85')
 }else if(!mobs.length&&!inside()&&!run.hunt)warning(enemy)
 for(const a of mobs)if(a.wind){
   if(a.lancer&&!a.elite){
     const dx=cos(a.angle),dy=sin(a.angle)
     let len=0
     for(let i=1;i<=108;i++){
       const x=a.x+i*dx,y=a.y+i*dy
       if(x<leftEdge()+7||x>rightEdge()-7||y<71||y>232||wall(x,y,7))break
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
   }else if(!a.elite){
     oval(a.x,a.y,32,32,'#ff47452a')
     arc(a.x,a.y,32,0,TAU,red);arc(a.x,a.y,32*a.wind,0,TAU,amber)
   }else for(let j=a.captain?-2:-1;j<=(a.captain?2:1);j++){
     const h=a.angle+j*.32
     for(let i=12;i<104;i+=5)px(a.x+i*cos(h),a.y-10+i*sin(h),2,2,a.wind>.7?amber:red)
   }
 }
}
function render(dt){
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
 if(run.trail){
   g.translate(-camera(),0)
   window.paintRoad(g,anim,stage,run.trail.layouts,camera())
 }else paintRoom(g,anim,mode==='won',false,stage,walls)
 if(mode==='intro'){
   g.restore();u.clearRect(0,0,480,270)
   window.paintIntro(u,introTime,stage,touch);return
 }
 if(mode==='story'||mode==='lodge'||mode==='fork'||mode==='relic'){
   g.restore();u.clearRect(0,0,480,270)
   if(mode==='story')window.paintStory(u,story.time,story.scene,touch)
   else if(mode==='lodge')lodgeCard()
   else pathCard()
   return
 }
 drawHazard()
 if(!inside()&&!mobs.length&&!arrival&&enemy.hp){special?.draw(g,anim);enemy.fury?.draw(g,anim)}
 encounter()
 for(const e of echoes){
   g.globalAlpha=.36*e.life/.16
   drawFighter(g,e,anim);g.globalAlpha=1
 }
 for(const a of [player,...(arrival?[]:targets())].sort((a,b)=>a.y-b.y))a.kind==='minion'?minion(a):unit(a)
 const ready=!player.dash&&!player.swing&&!player.cd
 const spin=player.combo===2&&t-player.lastCut<.72
 const facing=ready?angle(player,nearest(player)):0
 for(const b of bullets){
   const x=b.x,y=b.y-11,c=b.good?b.reflect?amber:cyan:'#ff5fa0'
   glow(x,y,b.good?13:10,c+'88')
   if(b.good){
     line(x,y,x-10*cos(b.a),y-10*sin(b.a),c,3)
     line(x,y,x-6*cos(b.a),y-6*sin(b.a),white,2)
   }else{
     if(ready&&inGuard(b,facing,spin)){
       for(let i=0;i<4;i++){
         const a=i*PI/2
         arc(x,y,8,a-.48,a+.48,cyan)
       }
     }
     oval(x,y,5,5,ink);oval(x,y,4,4,c);oval(x,y,2,2,white)
   }
 }
 for(const p of bits){
   const k=p.life/p.max
   g.globalAlpha=min(1,k*2)
   line(p.x,p.y,p.x-p.vx*k*.044,p.y-p.vy*k*.044,p.c,k>.8?2:1)
 }
 g.globalAlpha=1
 window.hitFX?.draw(g,fxTime)
 g.restore()
 u.clearRect(0,0,480,270)
 if(flash>0){u.fillStyle='rgba(244,41,67,'+flash*.6+')';u.fillRect(0,0,480,270)}
 for(const n of numbers){
   u.globalAlpha=min(1,(.63-n.age)*5)
   text(n.label,n.x-camera(),n.y-19*Math.sin(n.age*3.5),n.age<.1?11:8,n.color)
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
const controls=[[438,211,21,'斩','cut'],[395,224,15,'射','shot'],[416,172,14,'闪','evade']]
function lodgeInput(i){
 if(i===-1){if(fromVillage){fromVillage=false;navigate('home');travel('world')}else{reset(0,run.hard);navigate(returnPage)}return}
 if(i<3){upgrade(i);return}
 if(profile.found&(1<<(i-3))){reset(i+3,run.hard);start()}
 else lodgeNote=i===5?'同一局取齐两把钥匙，再击败夜魇':'连战第 '+(i===3?2:4)+' 关后选支线并战胜守关者'
}
function lodgeCard(){
 box(0,0,480,270,'#060914b5')
 panel(26,14,428,242,'#b1915f')
 text('灯 阁',65,35,14,amber)
 text('灯砂  '+profile.dust+'   ·   修炼用于连战与探索',229,35,8,white)
 panel(373,22,68,25,'#6c8996');text(touch?'返回':'Esc  返回',407,35,8)
 for(let i=0;i<3;i++){
   const x=38+136*i,c=[amber,cyan,'#b7e986'][i],n=profile.levels[i]
   panel(x,56,130,78,c)
   text((i+1)+'    '+talents[i][0],x+65,71,10,c)
   for(let j=0;j<3;j++)box(x+34+j*22,82,18,3,n>j?c:'#445367')
   text(talents[i][1],x+65,96,7.5)
   box(x+9,106,112,21,n<3&&profile.dust>=4+4*n?'#913c30':'#253747')
   text(n===3?'已圆满':'修炼  ·  '+(4+n*4)+' 灯砂',x+65,117,8)
   const unlocked=profile.found&(1<<i)
   panel(x,146,130,31,unlocked?c:'#546379')
   text((i+4)+'  '+(unlocked?stages[6+i].name+' · 练习':i===2?'隐藏战 · 未解锁':stages[6+i].name+' · 未解锁'),x+65,162,7.4,unlocked?c:'#afbacd')
 }
 text('珍藏',64,196,8.5,amber)
 for(let i=0;i<4;i++)text(profile.archive&(1<<i)?relics[i][0]:'未收录',121+49*i,196,8,profile.archive&(1<<i)?cyan:'#7e94a4')
 text('支线灵印',328,196,7.5,amber)
 for(let i=0;i<3;i++)text('镜钟莲'[i],367+25*i,196,8,collection&(64<<i)?amber:'#62778d')
 text(saved?(lodgeNote||'击败守灯人获得灯砂，点击修炼可永久提升能力'):'本地存储不可用，本次成长仅在当前页面有效',240,219,8,cyan)
 text('灯印和装备随连战重置，珍藏记录与修炼等级保留',240,239,7,'#b8bece')
}
function pathCard(){
 const fork=mode==='fork',side=fork?(stage===1?6:7):stage
 const tint=side===6?'#ffabca':'#efc77c'
 box(0,0,480,270,'#060c19b5')
 panel(53,34,374,202,'#bd9251')
 text(fork?'岔 路   ·   '+stages[stage].name:'秘 宝   ·   '+stages[stage].name,240,56,13,amber)
 text(fork?'支线胜利后回到主路，战败可重试':('取得'+(side===6?'镜钥':'钟钥')+'   ·   灯砂 +'+run.payout+'   ·   任选一件稀有装备'),240,77,8,white)
 for(let i=0;i<2;i++){
   const x=68+i*178,c=i?tint:cyan
   const card=fork?(i?[stages[side].name,'支线 · 挑战'+stages[side].boss,'获得钥匙和稀有装备']:[stages[stage+1].name,'主路 · 直行','跳过本次支线']):relics[2*(side-6)+i]
   panel(x,95,166,99,c)
   box(x+2,97,162,95,i?'#33252c':'#142e37')
   text(touch?(i?'贰':'壹'):String(i+1),x+83,111,7,c)
   text(card[0],x+83,132,13,c)
   text(card[1],x+83,156,8.5)
   text(card[2],x+83,176,8.5,white)
 }
 text(fork?'同一局集齐镜钥与钟钥，幽冥宫后可入无灯渊':'稀有装备本局生效，图鉴永久收录',240,215,8,amber)
}
function recordCard(){
 box(0,0,480,270,'#060f20bd')
 panel(70,28,340,215,'#bf935a')
 text('试 炼 纪 录',240,53,15,amber)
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
 text('行走江湖',240,42,18,amber)
 const rows=touch?[['移动','拖动左侧区域'],['交谈与采集','点委托交谈，胜利得灵草'],['弹反','鬼火出现青环时点斩'],['闪避','拖动方向并点闪'],['射击','点射，近战命中补弹']]:[['移动','WASD 或方向键'],['交谈与采集','G 委托，1–9 迎战，J/K/L 夜巡'],['弹反','鬼火出现青环时按 J'],['闪避','方向键与空格'],['射击','K 自动瞄准，鼠标左键定向射击'],['暂停','Esc 暂停或返回，M 静音']]
 rows.forEach(([l,r],i)=>{text(l,176,79+i*24,9,cyan,'right');text(r,196,79+i*24,9,white,'left')})
 text(touch?'轻触返回':'点击或按 Esc 返回',240,238,9,amber)
}
const furyTips=['迎着两轮错开的鬼火挥刀','向上或向下离开冰印','先横移，再纵移','横移到两排斜纹之间','避开旋转弹道，近身弹反','侧身穿过交错箭流','先留在花心，再离开中心','先出内圈，再回到内圈','离开射线交点，留意追弹']
function pauseCard(){
 panel(62,26,356,219,'#bc9158')
 text(stages[stage].name+'   ·   暂歇',240,50,15,amber)
 text(inside()?objective():run.hunt?'三秒内连续击杀可刷新闪避，补充一格弹药':enemy.fury?enemy.fury.name+'  ·  '+furyTips[stage]:stages[stage].hint,240,73,9)
 text(arm.name+'   /   '+(run.time+t).toFixed(1)+' 秒       弹反 '+(player.parries+run.parries)+(run.hunt?'       击杀 '+incident.kills:'       破势 '+(player.breaks+run.breaks))+'       最高 '+max(run.peak,player.peak)+' 连击',240,93,8,cyan)
 if(run.gear.length){
   run.gear.forEach((item,i)=>{
     const gift=gifts[i].find(a=>a[0]===run.gifts[i]),y=112+i*14
     text(item.name+' · '+item.desc,90,y,7.7,white,'left')
     text(gift.join(' · '),245,y,7.7,white,'left')
   })
   if(run.relics.length)text(run.relics.map(i=>relics[i][0]).join('   /   '),240,185,8,amber)
 }else{
   text(touch?'左侧拖动走位    右侧斩击、射击、闪避':'WASD 移动     J 斩击     K 射击     空格 闪避',240,132,8.5)
   text(run.trail?run.trail.items[2]?'护心玉 · 回复两心与护盾    赤焰刃 · 斩击 +4，弹反 +12':'沿路向右，点亮灵灯、靠近宝箱领取道具':'迎着青环挥刀弹反，近战命中补弹',240,153,8.5,amber)
 }
 box(129,200,104,28,'#a43729')
 text('继续战斗',181,214,10);text(run.explore?'返回地图':run.daily?'返回试炼':run.practice?'返回试炼':'返回首页',297,214,9)
 text(muted?'静音':'声音',388,48,8,cyan)
}
function reward(){
 panel(76,45,328,199,'#c59356')
 text(stages[stage].name+'   ·   已破阵',240,62,12,amber)
 text(t.toFixed(1)+' 秒     弹反 '+player.parries+' 次     破势 '+player.breaks+' 次     灯砂 +'+run.payout+'    '+(incident.resolved?'奇遇达成':'奇遇错过'),240,80,7.6,white)
 text('选择灯印与'+gearSlots[stage]+(stage===1||stage===3?'  ·  下一步选路':'  ·  下一站 '+stages[stage+1].name),240,96,8,cyan)
 for(let i=0;i<2;i++){
   const x=90+156*i,[name,desc]=gifts[stage][i],item=run.offers[i],color=i?cyan:amber
   panel(x,108,144,95,color)
   box(x+2,110,140,91,i?'#142e37':'#33252c')
   text((touch?'':(i+1)+'   ')+name,x+72,124,11,color)
   text(desc,x+72,142,8)
   box(x+13,155,118,1,'#9fa49f77')
   text(item.name+' · '+gearSlots[stage],x+72,170,9,color)
   text(item.desc,x+72,187,8)
 }
 text(run.discovery||run.award||'装备与灯印保留至连战结束',incident.resolved?175:240,224,7,amber)
 if(incident.resolved){
   panel(267,211,123,25,incident.used?'#566175':cyan)
   text(incident.used?'已重铸':(touch?'':'Q  ')+'免费重铸词条  × 1',328,224,8,incident.used?'#98adbb':cyan)
 }
}
function ui(){
 const p=player,b=enemy
 const shade=u.createLinearGradient(0,0,0,43)
 shade.addColorStop(0,'#050915f2');shade.addColorStop(1,'#05091500')
 box(0,0,480,43,shade)
 for(let i=0;i<6;i++){
   if(i<p.max)heart(12+i*12.7,9,p.hp>i)
   box(12+i*12.7,21,10,2.5,p.energy>i?cyan:'#344757')
 }
 if(run.hard)text('孤灯',69,13,7,amber)
 if(p.evade)box(12,26,74*(1-p.evade/p.cooldown),1.4,amber)
 if(inside())trailHud()
 else if(run.hunt){
   text('夜巡  '+run.wave+'/3    ·    剩余 '+mobs.length,240,14,9,amber)
 }else if(mobs.length||arrival){
   text(arrival?'守灯人现身  ·  '+stages[stage].boss:'清剿夜巡  ·  剩余 '+mobs.length,240,12,8,amber)
   const challenge=incidents[incident.id]
   const missed=(incident.id===1&&incident.kills>0)||(incident.id===3&&incident.hurt)
   text(arrival?stages[stage].hint:incident.resolved?'奇遇达成 · 获得护盾':missed?'奇遇错过 · 继续清敌':challenge[0]+' · '+challenge[1]+'得盾',240,22,6.6,cyan)
 }else{
 text(b.shift>0?'鬼 影 换 位':b.stun?'破 势':b.fury?b.fury.name:b.opening>0?'破绽  ·  伤害 +25%':b.dash?'冲锋  ·  可弹反':b.wind?b.art+'  ·  '+(b.wind>.74?(b.art==='冲锋'||b.art==='散射'||b.art==='焰扇'||isRing(b)?'可弹反':'闪避'):'蓄势'):b.rage?stages[stage].boss+'  ·  狂 怒':(run.trail?'D  ·  ':'守 灯 人  ·  ')+stages[stage].boss,240,12,7.3,b.opening||b.dash?cyan:b.fury||b.wind?amber:white)
 box(173,18,134,4,'#4e2f48');box(173,18,134*b.hp/b.max,4,b.hit>0?white:'#da4e72')
 box(173,18,134*b.hp/b.max,1,'#ff9281')
 box(173,24,134,1.5,'#354052');box(173,24,134*(b.stun?b.stun/(.86+bonus('凝神')/1000):b.poise/b.limit),1.5,b.stun?cyan:amber)
 }
 if(mode==='play'&&(run.daily||(!run.practice&&stage<6)))text(run.daily?(t.toFixed(1)+' 秒'):stages[stage].name+'   '+(stage+1)+'/6',384,16,8,white)
 circle(455,16,12,'#071321c9')
 box(451,11,2.5,10,white);box(457,11,2.5,10,white)
 if(mode==='play'&&p.chain>=3&&t-p.lastHit<1.25)text(p.chain+' 连击',32,42,9,p.chain>=10?amber:white)
 if(p.shield||p.wards)text('盾 × '+(Number(!!p.shield)+p.wards),84,42,7,amber)
 if(mode==='ready'||mode==='play'){
   if(mode==='play'&&hints&&!tutorialDone){
     if(t<5.5){
       box(90,246,300,19,'#060f1adc')
       text(touch?'左侧拖动走位，鬼火出现青环时点「斩」':'WASD 移动    J 斩击 / 弹反    K 射击    空格 闪避',240,256,8,white)
     }else{tutorialDone=true;save('nightlamp.taught',1)}
   }
   if(touch){
     const stick=take('stick'),x=stick?.sx??56,y=stick?.sy??205
     circle(x,y,25,'#0a182aac');circle(x,y,24,'#76819255')
     const h=stick?atan2(stick.y-y,stick.x-x):0,d=stick?min(17,hypot(stick.y-y,stick.x-x)):0
     circle(x+cos(h)*d,y+sin(h)*d,10,'#e7f5f2ae')
     for(const [x,y,r,s,k] of controls){
       circle(x,y,r,k==='evade'&&p.evade?'#68768588':'#ffe1a6ac')
       circle(x,y,r-1,take(k)?'#a43925dd':'#0a1728bb')
       text(s,x,y,r*.78,white)
     }
   }
   if(mode==='ready'){
     text((stage>=6?stage===8?'隐藏战':'支线':'第 '+(stage+1)+' 关')+'   ·   '+stages[stage].name,240,191,11,amber)
     text(stages[stage].hint,240,215,8.5,white)
     text(touch?'拖动摇杆或出招开始':'移动或出招开始',240,231,7,amber)
   }
 }else{
   const win=mode==='won',pause=mode==='pause'
   box(0,0,480,270,'#060c19af')
   if(choosing())return reward()
   if(pause)return pauseCard()
   panel(92,47,296,176,'#b58855')
   const title=run.hunt?'夜巡已清':run.daily?'今日告捷':run.explore?'关隘已破':run.practice?'试炼完成':stage===8?'长夜已尽':run.hard?'孤灯破夜':'六灯齐明'
   text(win?title:'败北',240,80,22,win?amber:white)
   text(win?'用时 '+(t+run.time).toFixed(1)+' 秒'+(run.best?'     最佳 '+run.best.toFixed(1)+' 秒':''):inside()?objective():run.hunt?'侧闪避开枪锋，第三刀能打断突刺':b.fury?furyTips[stage]:stages[stage].hint,240,108,9,white)
   text('弹反 '+(p.parries+run.parries)+(run.hunt?'    ·    击杀 '+incident.kills:'    ·    破势 '+(p.breaks+run.breaks))+'    ·    最高 '+max(run.peak,p.peak)+' 连击    ·    重试 '+run.retries,240,130,8,cyan)
   box(132,157,101,28,'#aa3928')
   text(win?'再战一局':'重试本关',182,171,10)
   text(run.explore?'返回地图':run.daily||run.practice?'返回试炼':'返回首页',297,171,9)
   text(run.discovery||run.award||(!run.practice?'奇遇 '+run.eventsWon+' 次     灯砂 +'+run.earned:''),240,202,7.8,amber)
 }
}
function primary(){
 if(mode==='pause')toggle()
 else if(run.daily&&journey.today().day!==run.daily.day)leaveBattle()
 else if(mode==='lost'||(mode==='won'&&(run.daily||run.explore))){run.retries++;enter(stage);if(run.daily||run.explore)start()}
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
const shortcuts={KeyF:'world',KeyB:'forge',KeyC:'medals',KeyT:'daily'}
window.addEventListener?.('pagehide',()=>{if(mode==='journey')journey.save()})
window.onkeydown=e=>{
 if(e.repeat)return
 const k=e.code
 if(mode==='journey'&&k==='KeyM'){setMute();return}
 if(mode==='journey'){if(e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();unlock();journey.key(k);return}
 if(shortcuts[k]&&menuOpen()&&!e.ctrlKey&&!e.metaKey){e.preventDefault();unlock();travel(shortcuts[k]);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(!['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','KeyL','KeyH','KeyQ','KeyR','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','Space','Escape','Enter','KeyM','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return
 e.preventDefault();unlock()
 if(k==='KeyM'){setMute();return}
 const option=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'].indexOf(k)
 if(mode==='intro'){if(k==='Enter'||k==='Space'||k==='Escape')finishIntro();else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))keys.add(k);return}
 if(mode==='story'){if(k==='Enter'||k==='Escape'||k==='Space')skipStory();return}
 if(mode==='lodge'){if(k==='Escape'||k==='KeyL')lodgeInput(-1);else if(option>=0)lodgeInput(option);return}
 if(mode==='fork'||mode==='relic'){if(option===0||option===1)pickPath(option);return}
 if(k==='KeyL'){if(menuOpen())showLodge();return}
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
 if(choosing()){if(k==='KeyQ')reforge();else if(option===0||option===1)advance(option);return}
 if(k==='Escape'){if(!menuOpen())toggle();return}
 if(mode==='lost'||mode==='won'||mode==='pause'){
   if(k==='Enter')primary()
   if(k==='KeyR')leaveBattle()
   return
 }
 if(option>=0||k==='KeyH'||k==='KeyQ'){
   if(menuOpen()){
     if(option>=0){reset(option,run.hard);if(option)practiceIndex=option;navigate(option?'practice':'campaign')}
     else menuChoose(k==='KeyH'?'hard':'weapon')
   }
   return
 }
 if(k==='KeyR')return
 if(menuOpen()&&page==='home'&&stage)reset(0,run.hard)
 start();keys.add(k)
 const action={KeyJ:'cut',KeyK:'shot',Space:'evade'}[k]
 if(action)queued[action]=t+.13
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{if(mode==='journey')journey.blur();if(mode==='intro')finishIntro();if(mode==='play')toggle()}
function pos(e){
 const r=hud.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 return r.height>r.width?{x:y*480,y:(1-x)*270}:{x:x*480,y:y*270}
}
hud.oncontextmenu=e=>e.preventDefault()
hud.onpointerdown=e=>{
 e.preventDefault();unlock()
 const {x,y}=pos(e)
 if(mode==='journey'){touch=e.pointerType!=='mouse';hud.setPointerCapture(e.pointerId);journey.pointer(x,y,e.pointerId);return}
 if(mode==='intro'){finishIntro();return}
 if(mode==='story'){skipStory();return}
 if(mode==='lodge'){
   if(x>367&&y<52)lodgeInput(-1)
   else if(x>=38&&x<440){
     const i=Math.floor((x-38)/136)
     if(y>=56&&y<=134)lodgeInput(i)
     if(y>=146&&y<=177)lodgeInput(i+3)
   }
   return
 }
 if(mode==='fork'||mode==='relic'){
   if(y>=95&&y<=194){
     if(x>=68&&x<=234)pickPath(0)
     if(x>=246&&x<=412)pickPath(1)
   }
   return
 }
 if(choosing()){
   if(y>=211&&y<=236&&x>=267&&x<=390)reforge()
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
 if(y<32&&x>436){toggle();return}
 if(mode==='pause'&&y>=33&&y<62&&x>=364&&x<413){setMute();return}
 if(mode==='pause'||mode==='won'||mode==='lost'){
   const top=mode==='pause'?197:154
   if(y>=top&&y<=top+34){if(x>=132&&x<=233)primary();else if(x>=247&&x<=348)leaveBattle()}
   return
 }
 touch=e.pointerType!=='mouse'
 let action
 if(touch){
   const btn=controls.find(([a,b,r])=>hypot(a-x,b-y)<=r+6)
   if(!btn&&x>240)return
   action=btn?btn[4]:'stick'
 }else{
   mouse={x,y};queued.mouse=t+.13
   action=e.button===2?'evade':e.button===1?'cut':'aim'
 }
 if(action!=='stick')queued[action==='aim'?'shot':action]=t+.13
 hud.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x,y,sx:x,sy:y,action});start()
}
hud.onpointermove=e=>{
 if(menuOpen()&&e.pointerType==='mouse'&&page!=='help'&&page!=='records'){const {x,y}=pos(e),a=menuAction(x,y),i=menuData().rows.findIndex(r=>r[1]===a);if(i>=0)focus=i;return}
 if(mode==='journey')return
 const p=pointers.get(e.pointerId)
 if(!p)return
 Object.assign(p,pos(e))
 if(p.action==='aim')mouse=p
}
hud.onpointercancel=hud.onlostpointercapture=hud.onpointerup=e=>{pointers.delete(e.pointerId)}
function frame(now){
 let dt=min(.05,(now-last)/1000);last=now
 if(mode==='intro'&&(introTime+=dt)>=1.85){finishIntro();dt=0}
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
 render(dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
})()

