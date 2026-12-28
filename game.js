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
 {name:'听雨寺',boss:'赤鬼',hp:1380,walls:[[115,115],[365,115],[115,207],[365,207]],hint:'鬼火出现青环时挥刀弹反',arts:['散射','冲锋','鬼火轮','横扫']},
 {name:'霜月渡',boss:'雪魄',hp:1580,walls:[[180,116],[300,188]],hint:'冰陨锁定脚下，引到雪魄身边再闪开',arts:['冰轮','散射','冲锋','冰轮','横扫']},
 {name:'烬火台',boss:'焚心',hp:1840,walls:[[240,104],[240,206],[80,153],[400,153]],hint:'避开赤纹火道，诱敌入阵受伤',arts:['冲锋','焰扇','横扫','鬼火轮','焰扇']},
 {name:'竹影涧',boss:'青篁',hp:2100,walls:[[116,151],[239,108],[347,195]],hint:'竹刃交叉，移出绿色斩线',arts:['散射','冲锋','横扫','散射','冲锋']},
 {name:'星沙城',boss:'砂王',hp:2450,walls:[[170,100],[310,100],[170,205],[310,205]],hint:'金沙震环，贴近砂王或远离金环',arts:['鬼火轮','横扫','散射','鬼火轮']},
 {name:'幽冥宫',boss:'夜魇',hp:2900,walls:[[212,151],[268,151]],hint:'双瞳锁定，移开或挥刀弹回鬼火',arts:['冲锋','鬼火轮','横扫','焰扇','散射']},
 {name:'镜花洲',boss:'绯镜',hp:2210,walls:[[165,115],[315,197],[240,155]],hint:'避开双花印，弹回镜中飞樱',arts:['散射','横扫','鬼火轮','冲锋']},
 {name:'断钟楼',boss:'钟魁',hp:2660,walls:[[152,102],[328,102],[240,207]],hint:'金色钟波向外扩散，迎着波纹闪避',arts:['冲锋','横扫','散射','冲锋']},
 {name:'无灯渊',boss:'蚀日',hp:4400,walls:[[240,106],[240,198]],hint:'躲进血线间隙，狂化后提防追弹',arts:['鬼火轮','冲锋','横扫','焰扇','冰轮']}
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
function save(key,n){try{window.localStorage.setItem(key,String(n));return true}catch{return false}}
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
   return gearItem(name,label,lo+Math.floor(random()*(hi-lo+1)))
 })
}
function gearItem(name,label,value){
 return {name,value,desc:label.replace('%','').replace('毫秒','')+' +'+value+(label.endsWith('%')?'%':label.endsWith('毫秒')?'毫秒':'')}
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
 for(const k of ['cleared','visited'])travel[k]=Array.isArray(raw[k])?[...new Set(raw[k].filter(i=>Number.isSafeInteger(i)&&i>=9))]:[]
 travel.ranks=arms.map((_,i)=>safe(raw.ranks?.[i],3))
 travel.city=safe(raw.city,stages.length+window.realms.length-1)
 travel.patrolBest=stages.map((_,i)=>{
   const t=raw.patrolBest?.[i]
   return Number.isFinite(t)&&t>0?t:0
 })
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
let recordParent='more',page='home',focus=0,practiceIndex=0,returnPage='home',fromVillage=false
let tutorialDone=!!read('nightlamp.taught')
let hints=!read('nightlamp.hideHints'),steady=!!read('nightlamp.steady'),noIntro=!!read('nightlamp.noIntro')
const routeHelp=['鸣月 · 均衡连斩','重锋 · 慢斩高伤','飞羽 · 速射快装']
function menuData(){
 const opts={page,focus,touch},difficulty=['难度','hard',run.hard?'孤灯':'普通'],weapon=['武器','weapon',arms[weaponIndex].name]
 if(page==='home'){
   const next=nextChapter()
   return {...opts,rows:[[next<0?'再玩一次':next?'继续游戏':'开始游戏','playNow'],['选择关卡','world'],['更多玩法','more'],['设置','settings']],subtitle:'第 '+(max(0,next)+1)+' 关   ·   '+chapters[max(0,next)].name}
 }
 if(page==='more')return {...opts,title:'更多玩法',subtitle:['跳过小怪，直接挑战守关者','每关选一次强化，带着装备继续闯关','每天更换武器、关卡与挑战规则','更换武器，用材料强化角色','查看通关时间和收藏'][focus],rows:[['只打 Boss','practice'],['连续闯六关','campaign'],['每日挑战','daily'],['装备与升级','book'],['最佳成绩','records']]}
 if(page==='campaign'){
   const rows=[['出战','launch'],weapon,difficulty,['角色手册','book']]
   if(checkpoint)rows.splice(1,0,['续战','resume',stages[checkpoint.stage].name])
   const resume=rows[focus][1]==='resume'
   return {...opts,title:'六关联战',rows,subtitle:resume?(checkpoint.hard?'孤灯':'普通')+'   ·   '+arms[checkpoint.weapon].name+'   ·   '+checkpoint.time.toFixed(1)+' 秒':'听雨寺启程   ·   两条支线可选',
     foot:resume?'从本关开头继续，计作一次重试':checkpoint&&focus===0?'新一轮进入第二关后覆盖存档':run.hard?'三命 · 弹反重置闪避':routeHelp[weaponIndex]}
 }
 if(page==='practice')return {...opts,title:'只打 Boss',subtitle:chapters[practiceIndex].hint,rows:[['挑战 '+chapters[practiceIndex].boss,'fight'],['关卡','next',chapters[practiceIndex].name],weapon,difficulty],foot:'左右选关 · 第 10 关起为高难首领'}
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
const chapters=stages.concat(window.realms)
const chapter=()=>run.realm||stages[stage]
const themeFor=i=>i<9?i:window.realms[i-9].theme??(i-9)%stages.length
function practiceFight(id){
 const index=themeFor(id)
 reset(index,run.hard)
 run.practice=true;run.realm=window.realms[id-9];run.chapterId=id
 enter(index);navigate('home');start()
}
function nextChapter(){
 const next=chapters.findIndex((_,i)=>i>(run.chapterId??-1)&&!journey.won(i))
 return next<0?chapters.findIndex((_,i)=>!journey.won(i)):next
}
function menuChoose(a){
 if(!a)return
 sound(510,810,.08,.035,'triangle')
 if(a==='back'){if(page==='practice')reset(0,run.hard);navigate(({practice:'more',campaign:'more',equipment:'book',book:'more',records:recordParent})[page]||'home');return}
 if(a==='playNow'){
   travel('world');journey.battle(max(0,nextChapter()));return
 }
 if(a==='launch'){if(stage)reset(0,run.hard);navigate('home');launch();return}
 if(a==='resume'&&checkpoint){
   const {stage:index,weapon,...state}=checkpoint
   equip(weapon)
   run={...state,practice:false,retries:state.retries+1,mods:Object.fromEntries(state.gear.map(item=>[item.name,item.value]))}
   navigate('home');enter(index);return
 }
 if(a==='fight'){practiceFight(practiceIndex);return}
 if(a==='next'||a==='prev'){
   do{practiceIndex=(practiceIndex+(a==='next'?1:chapters.length-1))%chapters.length}while(practiceIndex>=6&&practiceIndex<9&&!(profile.found&(1<<(practiceIndex-6))))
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
 return 'nightlamp.v4.'+(run.hard?'hard.':'')+(run.practice?'practice'+(run.chapterId??stage):'path'+run.path+'.'+(run.retries?'continue':'clear'))
}
let stage,walls,run,hazard,nextHazard,serial
const checkpointKey='nightlamp.campaign.v1'
function loadCheckpoint(){
 try{
   const {stage,weapon,hard,path,gifts:chosen,gear,relics,events,time,earned,peak,parries,breaks,retries,eventsWon}=JSON.parse(window.localStorage.getItem(checkpointKey))
   const n=[0,1,2,3,4,5,2,4,5][stage]
   if(!n||!Number.isInteger(stage)||![0,1,2].includes(weapon)||typeof hard!=='boolean')return
   if(!Number.isFinite(time)||time<0||![path,earned,peak,parries,breaks,retries,eventsWon].every(v=>Number.isSafeInteger(v)&&v>=0))return
   if(!Array.isArray(events)||events.length!==6||!incidents.every((_,i)=>events.includes(i)))return
   if(!Array.isArray(chosen)||chosen.length!==n||chosen.some((name,i)=>!gifts[i].some(g=>g[0]===name)))return
   if(!Array.isArray(relics)||!relics.every(i=>[0,1,2,3].includes(i))||path!==relics.reduce((p,i)=>p|(i<2?1:2),0)||relics.length!==(path&1)+(path>>1))return
   if(path>(n<2||stage===6?0:n<4||stage===7?1:3)||stage===8&&path!==3)return
   if(!Array.isArray(gear)||gear.length!==n||new Set(gear.map(a=>a.name)).size!==n)return
   const items=gear.map(({name,value})=>{
     const [,label,lo,hi]=mods.find(m=>m[0]===name)
     if(!Number.isInteger(value)||value<lo||value>hi)throw Error('Invalid gear')
     return gearItem(name,label,value)
   })
   return {stage,weapon,hard,path,gifts:chosen,gear:items,relics,events,time,earned,peak,parries,breaks,retries,eventsWon}
 }catch{return null}
}
let checkpoint=loadCheckpoint(),checkpointStored=!!checkpoint
function saveCheckpoint(){
 const {hard,path,gifts,gear,relics,events,time,earned,peak,parries,breaks,retries,eventsWon}=run
 // Keep a detached snapshot. The next reward mutates the live equipment arrays.
 const raw=JSON.stringify({stage,weapon:weaponIndex,hard,path,gifts,gear,relics,events,time,earned,peak,parries,breaks,retries,eventsWon})
 checkpoint=JSON.parse(raw)
 checkpointStored=save(checkpointKey,raw)
}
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
 if(!run.practice&&stage>0){checkpoint=null;save(checkpointKey,'')}
 if(stage===8&&!run.practice)profile.found|=4
 const result=journey.result(run.chapterId??stage,player,t,run.daily,run.explore,run.trail?.risk?.reward)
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
   const realm=window.realms[index-9]
   const chapterId=index
   index=themeFor(index)
   preferred=weaponIndex
   if(daily)equip(daily.weapon)
   reset(index,daily?.rule===0)
   run.hunt=hunt;run.practice=true;run.explore=!daily;run.daily=daily;run.realm=realm;run.chapterId=chapterId
   enter(index);start()
 },
 onExit(){reset(0,run.hard);navigate(returnPage)}
})
function travel(dest){
 returnPage=page
 if(dest==='world'){returnPage='home'}
 mode='journey';pointers.clear();keys.clear();journey.open(dest)
}
function leaveBattle(){
 if(run.explore||run.daily){
   const page=run.explore?'world':'daily'
   equip(preferred);reset();navigate(page==='daily'?'more':returnPage);travel(page)
 }else {const practice=run.practice;reset();navigate(practice?'practice':'home')}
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
 const plan=window.patrolPlans[stage]
 const ranks=(plan?.waves||lineups[stage])[run.wave++]
 run.pattern=plan?.create(run.wave)
 const spots=[[280,153],[382,91],[195,212],[344,218],[67,91],[82,210],[229,83],[413,156],[135,173],[307,112],[192,153]]
   .filter(([x,y])=>!wall(x,y,8)&&hypot(x-player.x,y-player.y)>85)
 // Replays rotate the entry points without changing the enemy mix.
 const offset=run.retries%spots.length
 spots.push(...spots.splice(0,offset))
 mobs=Array.from(ranks,(kind,i)=>{
   const [x,y]=spots[i],elite=kind==='c',lancer=kind==='l'
   const a={...fighter('minion',x,y,(elite?52:lancer?43:27)+stage*3),elite,lancer,guard:kind==='g'?3:0,stage,cd:.48+i*.23,stun:.32}
   a.angle=angle(a,player)
   spark(x,y-8,elite?violet:lancer?cyan:red,10,63)
   return a
 })
}
// Combat always uses local arena coordinates. Only the camera lives on the grid.
const outerNames=['雨廊','雪栈','炭道','竹径','沙市','幽街','花径','钟庭','暗桥']
const currentRoom=()=>run.trail.rooms[run.trail.room]
const inside=()=>run.trail&&currentRoom().kind!=='boss'
const camera=()=>run.trail?round(run.trail.camX)-currentRoom().x:0
const cameraY=()=>run.trail?round(run.trail.camY)-currentRoom().y:0
const freeRoom=()=>inside()&&!mobs.length
function openDoor(d){
 if(!inside())return false
 const a=run.trail,r=currentRoom()
 return a.allowed(r,d)&&(!mobs.length||r.kind==='armory'||r.kind==='elite'&&a.rooms[r.doors[d]].kind==='armory')
}
function bossRisk(keys){
 const vitality=!(keys&1),pursuit=!(keys&2),reward=Number(vitality)+Number(pursuit)
 const label=[vitality&&'血量 +25%',pursuit&&'连招 +1'].filter(Boolean).join(' · ')
 return {vitality,pursuit,reward,hint:reward?label+'　胜得灯砂 +'+reward:'双印齐全 · 常规挑战'}
}
function followTrail(dt){
 const a=run.trail,r=currentRoom()
 if(!r.floor)return
 const f=r.floor
 const dx=clamp(player.x-240,f.l-30,f.r-450)
 const dy=clamp(player.y-151,f.t-54,f.b-243)
 const k=1-Math.exp(-dt*12)
 a.camX+=(r.x+dx-a.camX)*k;a.camY+=(r.y+dy-a.camY)*k
}
function expedition(){
 const a=run.trail=window.createDungeon(stage,stages[stage].walls,run.realm)
 a.rooms[0].name=run.realm?.name||outerNames[stage]
 a.rooms[6].name=chapter().boss
 a.shrine=shrine
 player.x=240;player.y=151
 incident={kills:0,last:-10}
 enterRoom(0)
}
function enterRoom(index,dir){
 player.aftercut=null;player.tailwind=0
 const a=run.trail
 a.room=index;a.discover()
 const r=currentRoom()
 a.camX=r.x;a.camY=r.y
 followTrail(1)
 walls=r.layout;bullets=[];echoes=[];numbers=[];bits=[]
 player.swing=0;player.vx=player.vy=0
 incident.last=incident.lastSlay=-10;incident.streak=0;player.frenzy=0
 a.rings=[];a.chains=[];a.bestStreak??=0
 if(r.kind==='boss'){
   mobs=[]
   expandArena()
   a.risk=bossRisk(a.keys)
   if(a.risk.vitality)enemy.hp=enemy.max=Math.round(enemy.max*1.25)
   shrine=a.shrine
   enemy.x=player.x>300?147:331
   enemy.angle=angle(enemy,player)
   nextHazard=t+1.65
   pop(enemy,chapter().boss,amber)
   sound(210,55,.48,.12,'triangle')
   return
 }
 if(r.kind==='lamp')shrine=r.shrine??={x:240,y:151,progress:0,lit:false}
 a.waves=r.cleared?[]:window.hordePlan(r.kind,stage,run.realm)
 a.wave=0;mobs=[]
 if(r.suspended){
   mobs=r.suspended.mobs;a.wave=r.suspended.wave
   r.suspended=null
   player.immune=max(player.immune,.85)
 }else if(a.waves.length)reinforce()
 r.cleared=!mobs.length
 if(mobs.length){
   a.terrain=window.createTerrain(stage,index,0,r.floor)
   a.fire=window.createFireVents(r,stage)
   a.spikes=r.kind==='trap'?window.createSpikes(stage):null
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
   const role='ihbm'.includes(kind)?kind:null
   const hp=({i:12+stage,h:23+stage*2,b:17+stage,m:39+stage*3})[kind]??
     (captain?156+stage*13:elite?48+stage*3:kind==='l'?39+stage*2:25+stage*2)
   const wait=.16+(i%4)*.07
   spark(x,y-6,kind==='b'?amber:violet,5,48)
   return {...fighter('minion',x,y,hp),role,elite,captain,lancer:kind==='l'||kind==='h',guard:kind==='g'?3:0,
     stage,angle:angle({x,y},player),cd:wait+.18,stun:wait,side:i%2?1:-1}
 })
 mobs=mobs.concat(pack)
}
const crowd=()=>inside()?run.trail:incident?.rings?incident:null
function killStreak(b,type){
 const a=crowd()
 if(b.role==='b')a.chains.push({x:b.x,y:b.y,at:t+.09})
 if(type==='trap')return
 incident.streak=t-incident.lastSlay<2.4?incident.streak+1:1
 incident.lastSlay=t
 a.bestStreak=max(a.bestStreak,incident.streak)
 if(incident.streak%5===0){
   player.frenzy=t+3
   player.energy=6;player.evade=0
   sound(510,1260,.23,.07,'triangle')
   a.rings.push({x:player.x,y:player.y,r:68,at:t,c:cyan})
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
function clearRoom(){
 const a=run.trail,r=currentRoom()
 r.cleared=true
 player.evade=0;player.energy=6
 if(r.kind==='elite'){
   a.keys|=2;a.discover()
   player.hp=min(player.max,player.hp+2)
   pop(player,'将印 · 隐宝阁开启',amber)
 }
 sound(320,850,.28,.06,'triangle')
}
function treasures(){
 if(!freeRoom()||currentRoom().used)return []
 const a=run.trail,k=currentRoom().kind
 if(k==='elite')return [
   {x:157,y:154,kind:'bless',name:'战意',desc:'破势时长 +0.4 秒',mods:{'凝神':400}},
   {x:323,y:154,kind:'bless',name:'踏雪',desc:'闪避无敌 +0.1 秒',mods:{'踏影':100}}
 ]
 if(k==='armory')return [
   {x:157,y:154,kind:2,name:'赤焰刃',desc:'斩击 +4，弹反 +12',mods:{'锋锐':4,'回风':12}},
   {x:323,y:154,kind:1,name:'流星弩',desc:'射击 +4，装弹 +30%',mods:{'流星':4,'迅装':30}}
 ]
 const item=({bless:a.bless,curse:a.curse,stash:['药藏','回复 3 心，护盾 +1'],secret:['星辉匣','护盾 +2，灯爆蓄满']})[k]
 if(!item)return []
 const [name,desc,mods]=item
 return [{x:240,y:151,kind:k,name,desc,mods}]
}
function nearbyTreasure(){return treasures().find(o=>dist(player,o)<42)}
function claimTreasure(){
 const o=nearbyTreasure()
 if(!o)return
 const a=run.trail,r=currentRoom()
 r.used=true
 for(const [name,n] of Object.entries(o.mods||{}))run.mods[name]=bonus(name)+n
 if(r.kind==='curse'&&o.name==='血月')player.cooldown*=1.25
 if(r.kind==='stash'){player.hp=min(player.max,player.hp+3);player.wards++}
 if(r.kind==='secret'){player.wards+=2;for(let i=0;i<10;i++)burst.gain('cut')}
 a.effects.push(o.name+' · '+o.desc)
 pop(player,o.name,r.kind==='curse'?violet:amber)
 spark(o.x,o.y-16,r.color,22,88)
 sound(490,1260,.28,.075,'triangle')
}
function objective(){
 const a=run.trail,r=currentRoom()
 if(r.kind==='armory')return (mobs.length?'清敌取武器　':r.used?'':'两箱择一　')+a.dirs[a.route[r.id]][3]+' 挑战'+a.rooms[r.id+1].name
 if(mobs.length)return r.kind==='elite'?a.general+' · 清场取将印 或 '+a.dirs[a.route[r.id]][3]+' 去武库':r.name+'  '+a.wave+'/'+a.waves.length+' 波 · 剩 '+mobs.length
 if(r.kind==='lamp'&&!shrine.lit)return '中央停半秒取灯印 · 压制首领血量'
 if(!r.used&&treasures().length)return r.name+' · '+(r.kind==='elite'?'战技择一':'靠近查看效果')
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
 if(dx)player.x=x+dx*10
 if(dy)player.y=y+dy*10
 enterRoom(r.doors[d],d)
 return true
}
function trailScene(){
 const a=run.trail,r=currentRoom()
 if(mobs.length)for(const pad of r.floor.wind){
   const {x,y}=pad
   oval(x,y,32,19,'#062f42a6')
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
 for(const o of treasures()){
   if(typeof o.kind==='number')window.paintPrize(g,anim,o.x,o.y,o.kind)
   else window.paintAltar(g,anim,o.x,o.y,o.kind,false)
 }
 if(r.used&&r.kind!=='armory'&&r.kind!=='elite')window.paintAltar(g,anim,240,151,r.kind,true)
}
function dungeonMap(big=false){
 const a=run.trail,rooms=a.rooms.filter(r=>r.seen)
 const xs=rooms.map(r=>r.x/416),ys=rooms.map(r=>r.y/175)
 const scale=big?21:11,x0=(big?152:391)-(max(...xs)+min(...xs))*scale/2,y0=(big?132:35)-(max(...ys)+min(...ys))*scale/2
 const X=r=>x0+r.x/416*scale,Y=r=>y0+r.y/175*scale
 const size=big?18:7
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
 text(objective(),244,11,9,amber)
 if(!chief&&!corridor()){
   const hint=mobs.some(m=>m.role==='b')?'先打火罐 · 炸飞周围敌人':mobs.some(m=>m.role==='m')?'优先击杀紫衣咒师':a.terrain?.hint
   const risk=r.kind==='armory'?bossRisk(a.keys):null
   text(risk?.hint||(mobs.length?hint:sealsHint()),244,24,7,risk?.reward?amber:cyan)
 }
 if(chief){
   box(176,19,136,4,ink);box(177,20,134*chief.hp/chief.max,2,chief.rage?red:amber)
   text(chief.slam&&chief.wind?'震地 · 快离开红圈':chief.rage?['环射 · 迎面有缺口','双扇 · 留在中线','八方 · 弹反正前方'][stage%3]:a.terrain.hint,244,32,7,white)
 }else if(corridor()){
   text(['移速降低','装弹减慢','闪避恢复减慢'][stage%3]+' · 避开红色地刺',244,24,7,amber)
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
   const far=X<24||X>456||Y<48||Y>246
   text(arrow+' '+q.name,far&&dy?240:clamp(X,28,452),far&&dx?142:clamp(Y,49,245),8,q.color)
 }
 if(!freeRoom())return
 for(const o of treasures()){
   const x=o.x-camera(),y=o.y-57-cameraY()
   if(x>16&&x<464&&y>41)text(o.name,x,y,8,r.color)
 }
 const o=nearbyTreasure()
 if(o){
   panel(121,213,238,43,r.kind==='curse'?violet:amber)
   text(o.name+' · '+o.desc,240,225,8,white)
   text((touch?'点此':'F  ')+(r.kind==='curse'?'签订血契':'领取')+'   /   离开可跳过',240,243,8,amber)
 }
}
function dungeonPause(){
 const a=run.trail
 box(72,81,336,1,'#76583d')
 box(230,89,1,102,'#76583d')
 dungeonMap(true)
 text('已探 '+a.rooms.filter(r=>r.visited).length+' / '+a.rooms.length,157,189,7,cyan)
 text(sealsHint(),322,95,9,amber)
 const lines=a.effects.length?a.effects:['沿箭头穿门，可直接挑战首领','灯堂点灯，取消血量强化','镇守殿清场，取消追加连招']
 text(bossRisk(a.keys).hint,322,189,7,amber)
 lines.forEach((s,i)=>text(s,322,110+i*14,7,s.includes('−')||s.includes('冷却')?violet:white))
 text(arm.name+'  ·  '+t.toFixed(1)+' 秒   弹反 '+player.parries+'   破势 '+player.breaks+'   最高 '+player.peak+' 连击',240,236,7,cyan)
}
let burst
function enter(index){
 burst=window.createBurst()
 run.introduced=false
 stage=index;walls=stages[index].walls;hazard=null;nextHazard=1.65;serial=0
 player={...fighter('hero',147,162,run.hard?3:6),shots:0,wards:has('金刚')?1:0,chain:0,peak:0,lastHit:-10,parries:0,breaks:0,cooldown:(has('疾影')?.588:.84)*(1-level(2)*.04),energy:6,combo:0,evade:0,shot:0,reload:0}
 if(run.daily?.rule===1)player.cooldown*=.5
 const size=run.realm?.size||([2,4,7].includes(stage)?1.32:1)
 enemy={...fighter('boss',331,146,round(chapter().hp*(run.daily?.rule===1?1.2:run.daily?.rule===3?1.3:1))),stage,size,cycle:0,cd:.78,limit:run.realm?12:stage===8?11:6,poise:0,rage:false}
 if(run.realm&&!run.explore)expandArena()
 special=stage>=3?window.createArts(stage):null
 window.hitFX?.reset()
 incident=run.hunt?{kills:0,last:-10}:run.practice||stage>=6?null:{id:run.events[stage],resolved:false,kills:0,last:-10}
 arrival=0;run.discovery='';run.award=''
 const [x,y]=[[238,92],[233,213],[135,92],[225,209],[240,94],[240,212],[239,211],[238,92],[126,99]][stage]
 shrine={x,y,progress:0,lit:false}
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
 if(run.hunt){run.wave=0;huntWave()}
 else if(run.explore){
   run.mods={};expedition()
 }
 if(index>0&&!run.practice)saveCheckpoint()
}
reset()
// Keep the scenery and collision centres in the same enlarged arena.
function expandArena(){
 enemy.arena=true
 walls=stages[stage].walls.map(([x,y])=>[round(240+(x-240)*1.09),round(151+(y-151)*1.16)])
}
function beyondArena(x,y,r){
 if(inside())return currentRoom().floor.outside(x,y,r)
 return enemy.arena?x<13+r||x>467-r||y<50+r||y>253-r:x<32+r||x>448-r||y<64+r||y>239-r
}
function clipArena(){
 g.beginPath()
 if(enemy.arena)g.rect(13,50,454,203)
 else g.rect(32,64,416,175)
 g.clip()
}
function wall(x,y,r){return !!(inside()&&currentRoom().floor.outside(x,y,0))||walls.some(([i,j])=>abs(i-x)<12+r&&abs(j-y)<8+r)}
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
function pop(a,label,color){numbers.push({x:a.x+random()*10-5,y:a.y-(a===enemy?43:31),label,color,age:0})}
function impact(power,time){freeze=max(freeze,time);shake=max(shake,power);sound(160,38,.16,.14);sound(0,0,.12,.074,'noise')}
// Queue the counter instead of killing an attacker inside its own update.
function perfectDodge(){
 const p=player
 if(!p.dash||t>p.dodgeUntil||p.aftercut||mode!=='play')return
 p.aftercut={x:p.x,y:p.y,at:t,spent:false}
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
function hurt(amount=1,stagger=0){
 const p=player
 if(p.dash)perfectDodge()
 if(p.immune>0||mode!=='play')return
 if(p.shield||p.wards){if(p.shield)p.shield=false;else p.wards--;p.immune=.93;pop(p,'护灯',amber);spark(p.x,p.y-10,amber,24,90);impact(1,.03);return}
 window.hitFX?.add(p.x,p.y-11,angle(enemy,p),'hurt',red)
 if(incident)incident.hurt=true
 p.chain=0
 p.harmed=true;p.hp=max(0,p.hp-amount);if(amount>1)pop(p,"−"+amount,red);p.hit=1;p.immune=.93;flash=.34
 if(stagger&&p.hp){
   p.stun=stagger;p.moving=false;p.swing=p.dash=0;p.aftercut=null;queued={}
   pop(p,'眩晕',amber)
 }
 spark(p.x,p.y-10,red,16,97)
 impact(3,.062)
 if(!p.hp){mode='lost';keys.clear();pointers.clear()}
}
function damage(amount,heading,type,b=enemy){
 if(b===enemy&&(inside()||mobs.length||arrival))return
 const heavy=type==='finisher'||type==='reflect'||type==='burst'||type==='blast'||type==='counter'
 if(mode!=='play'||b.hp<=0||b.shift>0||b.lift>12)return
 if(type!=='trap'){
   if(type!=='burst'&&type!=='blast')chargeBurst(type)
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
 const n=round(amount*(b.stun>0?(has('惊雷')?1.6:1.25):b.opening>0?1.25:1))
 b.hp=max(0,b.hp-n);b.hit=1
 if(b.role!=='i'||b.hp)pop(b,(heavy?'✦ ':'')+n,heavy?amber:white)
 spark(b.x,b.y-15,type==='shot'?cyan:amber,heavy?26:10,heavy?151:85,heading)
 const recoil=b.strike||b.fury||b.dash?0:heavy?166:type==='shot'?25:66
 b.vx=cos(heading)*recoil;b.vy=sin(heading)*recoil
 impact(heavy?3.8:type==='shot'?1:2,heavy?.068:type==='shot'?.014:.034)
 if(b!==enemy){
   if(!b.hp){
     const multi=t-incident.last<=3
     if(crowd())killStreak(b,type)
     window.hitFX?.add(b.x,b.y-12,heading,multi?'multi':'slay',multi?cyan:amber)
     if(!inside()||incident.last<t)sound(multi?710+min(10,incident.streak||0)*50:520,multi?1560:175,.12,.055,'triangle')
     if(multi){player.evade=0;player.energy=min(6,player.energy+1)}
     spark(b.x,b.y-12,amber,12,95)
     if(!incident.kills&&b.elite)checkIncident(1)
     if(multi)checkIncident(4)
     if(type==='finisher')checkIncident(5)
     incident.kills++;incident.last=t
     mobs=mobs.filter(a=>a!==b)
     if(inside()&&mobs.length<=2&&run.trail.wave<run.trail.waves.length)reinforce()
     if(!mobs.length){
       if(!incident.hurt)checkIncident(3)
       bullets=[]
       if(inside()){
         clearRoom()
         return
       }
       if(run.hunt){
         if(run.wave<3){
           player.energy=6;player.evade=0
           huntWave()
         }else{
           mode='won';keys.clear();pointers.clear()
           run.discovery=journey.huntReward(stage,t)
           run.best=profile.travel.patrolBest[stage]
           impact(4,.09);sound(440,1220,.32,.09,'triangle')
         }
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
   sound(510,80,.4,.15,'triangle');keys.clear();pointers.clear();complete();return
 }
 if(b.hp<=b.max/2&&!b.rage&&!b.strike){
   enrage(b);return
 }
 if(!b.stun&&!b.strike){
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
function enrage(b){
 b.rage=true;b.poise=b.stun=b.wind=b.swing=b.dash=b.vx=b.vy=b.opening=0
 b.shift=.91;b.cd=.18;b.cycle=2
 hazard=null;special?.reset()
 for(const o of bullets)if(!o.good)o.dead=true
 pop(b,'换位',violet);spark(b.x,b.y-12,violet,24,117)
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
 const aim=mouse&&(take('aim')||queued.mouse>t)?atan2(mouse.y+cameraY()-(p.y-12),mouse.x+camera()-p.x):target
 return {x,y,aim,cut:queued.cut>t||pressed('KeyJ')||take('cut'),shoot:queued.shot>t||pressed('KeyK')||take('shot')||take('aim'),evade:queued.evade>t||pressed('Space')||take('evade')}
}
function control(dt){
 const p=player,b=nearest(player),i=input()
 const frenzy=p.frenzy>t&&mobs.length
 if(inside()&&!mobs.length){i.shoot=i.cut=false;if(!i.x&&!i.y)i.aim=p.angle}
 p.evade=max(0,p.evade-dt*(corridor()&&stage%3===2?.6:1));p.shot=max(0,p.shot-dt)
 p.reload+=dt*(run.daily?.rule===3?2:corridor()&&stage%3===1?.5:1)
 if(p.reload>=arm.reload/(1+bonus('迅装')/100)){p.energy=min(6,p.energy+1);p.reload=0}
 if(i.evade&&!p.evade){
   p.dodgeUntil=t+.105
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
   p.angle=guardFacing(p,b,i.aim)
   const speed=arm.speed*(frenzy?.74:1)
   p.cd=(p.combo===3?.39:.24)*speed;p.swing=.001;p.connected=new Set();p.reflections=0
   p.swingTime=(p.combo===3?.32:.23)*speed
   const heft=weaponIndex===1,final=p.combo===3
   sound(heft?590:870,final?72:128,heft?.17:.105,.04,'triangle')
   sound(0,0,final?.22:.14,final?.105:.063,'noise',heft?1150:weaponIndex===2?4200:2600)
 }
 if(i.shoot&&!p.swing&&!p.shot&&p.energy){
   queued.shot=0;p.angle=i.aim;p.energy--;p.shot=arm.rate/(1+bonus('疾射')/100);p.reload=0
   shot(p,p.angle,330,true)
   if(frenzy)for(const offset of [-.2,.2])shot(p,p.angle+offset,330,true)
   if(++p.shots%3===0&&owns(1)){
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
 const pace=freeRoom()?1.35:p.tailwind>t?1.55:1
 if(p.tailwind>t&&p.moving&&Math.floor(t*25)!==Math.floor((t-dt)*25))spark(p.x,p.y,cyan,2,34)
 walk(p,i.x,i.y,(p.swing?71:113)*pace*(1+bonus('轻身')/100)*(corridor()&&stage%3===0?.82:1),dt)
 if(p.swing){
   if(p.swing<.33&&dist(p,b)>22)move(p,cos(p.angle)*dt*151,sin(p.angle)*dt*151)
   if(active&&!arrival)for(const foe of targets()){
     const reach=(frenzy?(heavy?98:76):(heavy?63:56))+(foe===enemy?(enemy.size-1)*14:0)
     if(foe.shift||foe.lift>12||p.connected.has(foe)||dist(p,foe)>=reach||(!heavy&&diff(p.angle,angle(p,foe))>=(frenzy?2:1.43)))continue
     p.connected.add(foe)
     damage(heavy?arm.finish+(run.gifts.includes('断岳')?18:0):arm.cut,inside()?angle(p,foe):p.angle,heavy?'finisher':'cut',foe)
     p.energy=min(6,p.energy+1)
   }
   p.swing+=dt/p.swingTime
   if(p.swing>=1)p.swing=0
 }
}
function isRing(a){return a.art==='鬼火轮'||a.art==='冰轮'}
function count(a){return isRing(a)?(a.rage?16:12):(a.rage?7:5)}
function chargeBurst(type){
 if(burst.ready)return
 burst.gain(type)
 if(burst.ready){
   sound(680,1320,.19,.045,'triangle')
   pop(player,touch?'灯爆就绪 · 点爆':'灯爆就绪 · E',amber)
 }
}
function parry(){
 chargeBurst('parry')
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
   if(d<=23&&!blocked(a,p)){hurt(2);if(mode!=='play')return}
 }
}
// Attacks are locked before they move. The same points drive both telegraphs and hits.
const sequences=['JC','DJ','CJ','DC','JC','DJ','CD','JC','JD']
const finishers=['JCJ','DDJ','CJC','DCD','JCJ','JDD','CDC','JCC','DJCJ']
const moveNames={get S(){return run.realm.hint},F:'天罚 · 进入青圈',B:'星雨 · 穿缺口或弹反',J:'震地眩晕 · 离开红圈',D:'疾斩 · 侧闪',C:'回旋斩 · 绕到背后'}
const bossColors=['#ff7444','#82f2ff','#ffad36','#93f991','#ffcd50','#bf8dff','#ff85c1','#ffda80','#ff465d']
// Each danger zone is frozen at wind-up. Its exact geometry also draws the tell.
function signatureZones(a,p){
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
function lockStrike(a,chain){
 const kind=chain[0]==='C'&&dist(a,player)>98?'D':chain[0],h=angle(a,player),dx=cos(h),dy=sin(h)
 const m=a.strike={kind,chain,h,x:a.x,y:a.y,age:0,wind:(kind==='D'?.61:kind==='J'?.76:.7)*(a.lastStand?.9:1),len:0}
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
 if(kind==='S'){
   m.zones=signatureZones(a,player)
   m.wind=a.rage?.8:.97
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
 const chain=(final?finishers:sequences)[stage]
 const extra=chain.endsWith('J')?'D':'J'
 lockStrike(a,run.trail?.risk?.pursuit?chain+extra:chain)
 spark(a.x,a.y-18,bossColors[stage],22,110)
}
function performStrike(a,dt){
 const m=a.strike,{kind,h,x,y,X,Y,wind}=m,c=bossColors[stage]
 m.age+=dt
 const k=m.age/wind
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
   const hit=kind==='F'?dist(m.safe,player)>m.radius:kind==='S'?m.zones.some(z=>marked(z,player)):kind==='J'?dist(a,player)<=52:kind==='D'?hypot(u-along*cos(h),v-along*sin(h))<=19:
     dist(a,player)<=85&&diff(h,angle(a,player))<1.95&&!blocked(a,player)
   if(hit)hurt(kind==='F'||kind==='S'||a.lastStand&&kind==='J'?3:2,kind==='J'?.52:0)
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
 if(m.age<wind+.29)return
 if(m.chain.length>1)lockStrike(a,m.chain.slice(1))
 else{
   a.strike=null;opening(a,.78);nextHazard=t+1.2
 }
}
function strikeWarning(a){
 const {kind,h,x,y,X,Y,age,wind,hit}=a.strike
 const k=min(1,age/wind),c=hit?white:k>.78?amber:red,fill=hit?bossColors[stage]+'77':'#ff393942'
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
 if(hit)g.globalAlpha=max(0,1-(age-wind)/.29)
 if(kind==='S'){
   drawMarks(a.strike.zones,k,c,fill)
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
   arc(x,y,85*k,h-1.95,h+1.95,white)
   if(hit)for(let i=0;i<5;i++)arc(x,y,80-i*5,h-1.95+i*.18,h+1.95, bossColors[stage],2)
 }
 g.restore()
}
const sweepRadius=a=>round(60*a.size)
function boss(dt){
 const a=enemy,p=player
 const agile=run.realm?!!run.realm.speed:[1,3,6].includes(stage)
 const giant=a.size>1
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
 if(a.strike){
   performStrike(a,dt)
   if(!a.strike&&!a.rage&&a.hp<=a.max/2&&a.hp>0)enrage(a)
   return
 }
 if(a.fury){
   if(a.fury.update(dt,{player,enemy,shot,hurt:()=>hurt(2),spark,sound,wall})){
     a.fury=null;opening(a,.8);nextHazard=t+1.65
   }
   return
 }
 if(a.opening>0){a.opening=max(0,a.opening-dt);return}
 if(!a.firstCombo&&!a.rage&&a.hp<=a.max*.78){beginCombo(a,false);return}
 if(!a.lastStand&&a.rage&&a.hp<=a.max*.26){beginCombo(a,true);return}
 if(a.swing>0)a.swing=max(0,a.swing-dt/.32)
 if(a.dash)return rush(a,p,dt)
 if(a.wind){
   a.wind+=dt/a.delay
   if(a.wind<1)return
   a.wind=0;a.cd=a.lastStand?.33:a.rage?.46:.66;a.swing=1
   if(a.art==='冲锋'){a.dash=run.realm?.speed?218:136;a.vx=a.vy=0}
   else if(a.art==='横扫'){
     const reach=sweepRadius(a)
     if(dist(a,p)<reach)hurt(2)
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
   if(a.arena&&a.firstCombo&&!a.barrage){
     a.barrage=true;special?.reset();hazard=null;lockStrike(a,'B');return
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
   const arts=stages[stage].arts
   a.art=arts[a.cycle%arts.length]
   if(a.art==='横扫'&&d>sweepRadius(a)+18)a.art='散射'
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
   if(agile&&(run.realm||a.cd<.31)){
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
function guardFacing(p,foe,aim){
 // In a crowd the next projectile to arrive takes priority over auto-aim.
 if(mobs.length){
   let first,soonest=Infinity
   for(const b of bullets){
     if(b.dead||!inGuard(b,0,true))continue
     const d=dist(p,b),delta=diff(angle(b,p),b.a)
     if(delta>=PI/2||d*sin(delta)>12||d/b.v>=soonest)continue
     soonest=d/b.v;first=b
   }
   if(first)return angle(p,first)
 }
 return dist(p,foe)<82?angle(p,foe):aim
}
function targets(){return mobs.length||inside()||run.hunt?mobs:[enemy]}
function nearest(o){
 return mobs.length?mobs.reduce((a,b)=>dist(o,a)<=dist(o,b)?a:b):enemy
}
function light(dt){
 if(shrine.lit||inside()&&currentRoom().kind!=='lamp')return
 shrine.progress=clamp(shrine.progress+dt*(dist(player,shrine)<=22?2:-1),0,1)
 if(shrine.progress===1){
   shrine.lit=true
   if(!inside())player.shield=true
   else{
     run.trail.keys|=1;player.hp=min(player.max,player.hp+2);player.wards++
   }
   if(mobs.length)checkIncident(0)
   pop(player,inside()?'灯印 · 回复两心，护盾 +1':'护灯 +1',amber);spark(shrine.x,shrine.y-12,amber,22,76)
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
function raiderAI(a,dt){
 const p=player,d=dist(a,p),bomb=a.role==='b',mage=a.role==='m'
 if(a.wind){
   a.wind+=dt/(bomb?.95:mage?.91:.4)
   if(a.wind<1)return
   a.wind=0
   if(bomb){
     if(d<46)hurt()
     if(mode==='play')damage(a.hp,0,'trap',a)
   }else if(mage){
     const o=a.mark
     if(dist(p,o)<33)hurt()
     spark(o.x,o.y,violet,23,103);impact(2,.026)
     a.cd=.95
   }else{
     if(d<31&&!blocked(a,p))hurt()
     spark(a.x,a.y-8,red,6,68,a.angle)
     a.cd=.58
   }
   return
 }
 a.angle=angle(a,p)
 const lone=mage&&mobs.length===1
 if(d>(lone?80:mage?224:bomb?35:23)||(!mage||lone)&&blocked(a,p))chase(a,dt,d)
 else if(!a.cd){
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
         hurt();a.lunge=0;break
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
         if(dist(a,player)<=60&&!blocked(a,player))hurt()
         spark(a.x,a.y,amber,35,130)
         impact(2,.04);a.cd=1.15;a.stun=.44
       }else if(a.captain){
         for(const h of generalVolley(a))shot(a,h,a.rage?129:112,false)
         a.cd=a.rage?.75:1.04
       }else for(let j=-1;j<=1;j++)shot(a,a.angle+j*.32,100,false)
       sound(340,110,.16,.06)
     }else{
       spark(a.x,a.y-8,red,8,72,a.angle)
       if(dist(a,player)<32)hurt()
     }
     continue
   }
   a.angle=angle(a,player)
   const d=dist(a,player)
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
 t+=dt
 burst.update(dt)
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
 if(mode==='play')updateAftercut()
 if(mode!=='play'||arrival)return
 const pack=crowd()
 if(pack&&(pack.chains.length||pack.rings.length))hordeEffects()
 if(inside()&&mobs.length){
   const hooks={player,mobs,hurt,hit:(a,n)=>damage(n,0,'trap',a)}
   run.trail.terrain.update(dt,hooks)
   if(mode==='play'&&mobs.length)run.trail.fire.update(dt,{...hooks,mobs})
   if(mode==='play'&&mobs.length&&run.trail.spikes)run.trail.spikes.update(dt,{...hooks,mobs})
 }
 if(run.hunt)run.pattern?.update(dt,{player,hurt,shot})
 if(mode!=='play')return
 if(inside()&&(advanceTrail()||!mobs.length))return
 if(mobs.length)patrol(dt)
 else boss(dt)
 if(mode!=='play'||freeRoom())return
 if(!mobs.length&&!enemy.fury&&!enemy.strike&&!enemy.shift&&!enemy.opening){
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
   b.x+=cos(b.a)*b.v*dt;b.y+=sin(b.a)*b.v*dt
   if(beyondArena(b.x,b.y,-3)||wall(b.x,b.y,2)||b.age>5){
     b.dead=true;spark(b.x,b.y-11,b.good?cyan:violet,5,48);continue
   }
   if(b.good){
     const foe=nearest(b)
     if(!arrival&&!foe.shift&&!(foe.lift>12)&&dist(b,foe)<(foe===enemy?17*foe.size:13)){b.dead=true;damage(b.reflect?b.power:arm.shot,b.a,b.reflect?'reflect':'shot',foe)}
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
   }else if(dist(b,player)<10){
     if(player.dash)perfectDodge()
     else{b.dead=true;hurt()}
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
 const ring=isRing(a),n=count(a)
 function ray(h,L){
   const dx=cos(h),dy=sin(h)
   for(let m=10;m<=L;m+=2){
     const X=x+dx*m,Y=y+dy*m
     if(beyondArena(X,Y,-3)||wall(X,Y,2))break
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
 const d=a.angle+rotation+(a.strike&&!a.strike.hit?-1.7*min(1,a.strike.age/a.strike.wind):a.wind?-.96*a.wind:!p&&!a.dash&&!a.shot?(hero?.38:.54)*dir:0)
 const dx=cos(d),dy=sin(d),L=hero?[27,31,24][weaponIndex]:34
 const X=x+dx*(hero?8:11),Y=y+dy*(hero?8:11)
 const hot=hero&&a.frenzy>t
 const edge=hero?(hot?'#ff8036':spin?amber:arm.color):[violet,'#89eaff','#ff8037','#7effa2','#ffe780','#d997ff','#ffb2d5','#ffda7b','#ff435d'][stage]
 if(p&&p<.79&&p>.1){
   const span=min(swing*5,spin?3.9:1.95),r=hot?(spin?91:69):hero?(spin?49:39):49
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
 oval(a.x,a.y,h?11:16*a.size,h?4:6*a.size,'#080b1eb0')
 if(h&&a.frenzy>t){
   glow(a.x,a.y-13,26,'#ff842a99')
   for(let i=0;i<8;i++)px(a.x+sin(i*17+t*5)*13,a.y-((i*11+t*55)%34),2,3,i%2?amber:white)
 }
 if(a.immune>.26&&a.hit===0&&Math.floor(t*13)%2)g.globalAlpha=.48
 if(!h){
   g.save()
   // Keep oversized crowns on screen and avoid scaling jump height twice.
   const size=min(a.size,(a.y-8)/44)
   const lift=min(a.lift||0,max(0,a.y-44*size-8))
   g.translate(a.x,a.y-lift);g.scale(size,size);g.translate(-a.x,-a.y)
   if(run.realm){
     const c=bossColors[stage]
     for(let j=0;j<6;j++){
       const d=t*1.8+j*PI/3
       px(a.x+cos(d)*23,a.y-22+sin(d)*23,3,3,c)
     }
   }
   if(stage===1||stage===2)crest(a)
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
 if(a.role)window.drawRaider(g,a,anim)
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
     arc(a.x,a.y,25,a.angle-1.2,a.angle+1.2,a.wind>.65?white:red,2)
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
 if(enemy.arena){
   g.save();g.translate(240,151);g.scale(1.09,1.16);g.translate(-240,-151)
   paintRoom(g,anim,mode==='won',false,stage,stages[stage].walls)
   g.restore()
 }else if(run.trail){
   const a=run.trail,r=currentRoom()
   g.translate(-camera(),-cameraY())
   window.paintHall(g,anim,stage,r,a.rooms,camera(),cameraY())
 }else paintRoom(g,anim,mode==='won',false,stage,walls)
 if(mode==='intro'){
   g.restore();u.clearRect(0,0,480,270)
   window.paintIntro(u,introTime,stage,touch,run.realm);return
 }
 if(mode==='story'||mode==='lodge'||mode==='fork'||mode==='relic'){
   g.restore();u.clearRect(0,0,480,270)
   if(mode==='story')window.paintStory(u,story.time,story.scene,touch)
   else if(mode==='lodge')lodgeCard()
   else pathCard()
   return
 }
 drawHazard()
 if(inside()&&mobs.length){
   run.trail.fire.draw(g)
   run.trail.spikes?.draw(g)
   run.trail.terrain.draw(g)
 }
 if(run.hunt&&mobs.length)run.pattern?.draw(g)
 if(!inside()&&!mobs.length&&!arrival&&enemy.hp){special?.draw(g,anim);enemy.fury?.draw(g,anim)}
 encounter()
 drawAftercut()
 for(const e of echoes){
   g.globalAlpha=.36*e.life/.16
   drawFighter(g,e,anim);g.globalAlpha=1
 }
 for(const a of [player,...(arrival?[]:targets())].sort((a,b)=>a.y-b.y))a.kind==='minion'?minion(a):unit(a)
 const ready=!player.dash&&!player.swing&&!player.cd
 const spin=player.combo===2&&t-player.lastCut<.72
 const target=nearest(player)
 const facing=ready?guardFacing(player,target,angle(player,target)):0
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
 burst.draw(g)
 window.hitFX?.draw(g,fxTime)
 g.restore()
 u.clearRect(0,0,480,270)
 if(flash>0){u.fillStyle='rgba(244,41,67,'+flash*.6+')';u.fillRect(0,0,480,270)}
 for(const n of numbers){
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
 rows.push(['灯爆',touch?'命中蓄满后点爆，震敌清弹':'命中蓄满后按 E，震敌清弹'])
 rows.forEach(([l,r],i)=>{text(l,176,72+i*22,9,cyan,'right');text(r,196,72+i*22,9,white,'left')})
 text(touch?'轻触返回':'点击或按 Esc 返回',240,238,9,amber)
}
const furyTips=['迎着两轮错开的鬼火挥刀','向上或向下离开冰印','先横移，再纵移','横移到两排斜纹之间','避开旋转弹道，近身弹反','侧身穿过交错箭流','先留在花心，再离开中心','先出内圈，再回到内圈','离开射线交点，留意追弹']
function pauseCard(){
 panel(62,26,356,219,'#bc9158')
 text(chapter().name+'   ·   暂歇',240,50,15,amber)
 if(!run.practice&&stage>0)text(checkpointStored?'已存至本关起点':'仅本页可续战',115,49,8,checkpointStored?cyan:amber)
 text(inside()?objective():run.hunt?window.patrolPlans[stage]?.hint||'三秒内连续击杀可刷新闪避，补充一格弹药':enemy.strike?moveNames[enemy.strike.kind]:enemy.fury?enemy.fury.name+'  ·  '+furyTips[stage]:chapter().hint,240,73,9)
 if(!run.trail)text(arm.name+'   /   '+(run.time+t).toFixed(1)+' 秒       弹反 '+(player.parries+run.parries)+(run.hunt?'       击杀 '+incident.kills:'       破势 '+(player.breaks+run.breaks))+'       最高 '+max(run.peak,player.peak)+' 连击',240,93,8,cyan)
 if(run.trail){
   dungeonPause()
 }else if(run.gear.length){
   run.gear.forEach((item,i)=>{
     const gift=gifts[i].find(a=>a[0]===run.gifts[i]),y=112+i*14
     text(item.name+' · '+item.desc,90,y,7.7,white,'left')
     text(gift.join(' · '),245,y,7.7,white,'left')
   })
   if(run.relics.length)text(run.relics.map(i=>relics[i][0]).join('   /   '),240,185,8,amber)
 }else{
   text(touch?'左侧拖动走位    右侧斩击、射击、闪避':'WASD 移动     J 斩击     K 射击     空格 闪避',240,132,8.5)
   text(mobs.some(a=>a.guard)?'青盾挡正面攻击 · 绕背或用第三刀、反弹、灯爆碎盾':'迎着青环挥刀弹反，近战命中补弹',240,153,8.5,amber)
 }
 box(129,200,104,28,'#a43729')
 text('继续战斗',181,214,10);text(run.explore?'返回地图':run.daily?'每日挑战':run.practice?'选择 Boss':'返回首页',297,214,9)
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
function bossLabel(b){
 if(b.strike)return b.lastStand&&b.strike.kind!=='F'&&b.strike.chain.length===1&&b.strike.hit?'迎面弹反鬼火':moveNames[b.strike.kind]
 if(b.shift>0)return '换位'
 if(b.stun)return '破势 · 快进攻'
 if(b.fury)return b.fury.name+' · '+furyTips[stage]
 if(b.opening>0)return '破绽 · 快进攻'
 if(b.dash)return '冲锋 · 可弹反'
 if(b.wind)return b.art+(b.art==='横扫'?' · 闪避':' · 可弹反')
 return chapter().boss+(b.lastStand?' · 死战':b.rage?' · 狂怒':run.trail?.risk?.reward?' · 强化':'')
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
   text(stages[stage].name+'  ·  夜巡 '+run.wave+'/3    ·    剩余 '+mobs.length,245,11,8,amber)
   text(window.patrolPlans[stage]?.hint||'三秒内连杀可刷新闪避',245,23,7,cyan)
   text(t.toFixed(1)+' 秒',386,16,8,white)
 }else if(mobs.length||arrival){
   text(arrival?'守灯人现身  ·  '+stages[stage].boss:'清剿夜巡  ·  剩余 '+mobs.length,240,12,8,amber)
   const challenge=incidents[incident.id]
   const missed=(incident.id===1&&incident.kills>0)||(incident.id===3&&incident.hurt)
   text(arrival?stages[stage].hint:incident.resolved?'奇遇达成 · 获得护盾':missed?'奇遇错过 · 继续清敌':challenge[0]+' · '+challenge[1]+'得盾',240,22,6.6,cyan)
 }else{
 text(bossLabel(b),240,11,b.fury?7:9,b.opening||b.dash||b.stun?cyan:b.strike?amber:b.fury||b.wind?amber:white)
 box(173,18,134,4,'#4e2f48');box(173,18,134*b.hp/b.max,4,b.hit>0?white:'#da4e72')
 box(173,18,134*b.hp/b.max,1,'#ff9281')
 for(const n of [.26,.5,.78])box(173+134*n,18,1,4,ink)
 box(173,24,134,1.5,'#354052');box(173,24,134*(b.stun?b.stun/(.86+bonus('凝神')/1000):b.poise/b.limit),1.5,b.stun?cyan:amber)
 }
 if(mode==='play'&&(run.daily||(!run.practice&&stage<6)))text(run.daily?(t.toFixed(1)+' 秒'):stages[stage].name+'   '+(stage+1)+'/6',384,16,8,white)
 circle(455,16,12,'#071321c9')
 box(451,11,2.5,10,white);box(457,11,2.5,10,white)
 if(mode==='play'&&crowd()&&(incident.streak>=2&&t-incident.lastSlay<2.4||p.frenzy>t)){
   const hot=p.frenzy>t
   text(incident.streak+' 连杀'+(hot?' · 狂斩':''),54,56,hot?11:9,hot?amber:cyan)
   if(hot)box(15,64,78*(p.frenzy-t)/3,2,amber)
 }else if(mode==='play'&&!inside()&&p.chain>=3&&t-p.lastHit<1.25)text(p.chain+' 连击',32,42,9,p.chain>=10?amber:white)
 if(p.shield||p.wards)text('盾 × '+(Number(!!p.shield)+p.wards),84,42,7,amber)
 if(mode==='ready'||mode==='play'){
   burst.hud(u,touch)
   if(mode==='play'&&hints&&!tutorialDone&&!freeRoom()){
     if(t<5.5){
       box(90,246,300,19,'#060f1adc')
       text(touch?'左侧拖动移动，按住「斩」攻击':'方向键移动　按住 J 攻击　空格闪避',240,256,8,white)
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
   text(win?'用时 '+(t+run.time).toFixed(1)+' 秒'+(run.best?'     最佳 '+run.best.toFixed(1)+' 秒':''):inside()?objective():run.hunt?window.patrolPlans[stage]?.hint||'侧闪避开枪锋，第三刀能打断突刺':b.strike?moveNames[b.strike.kind]:b.fury?furyTips[stage]:chapter().hint,240,108,9,white)
   text(run.trail?'击杀 '+incident.kills+'    ·    最高 '+run.trail.bestStreak+' 连杀    ·    弹反 '+p.parries+'    ·    重试 '+run.retries:'弹反 '+(p.parries+run.parries)+(run.hunt?'    ·    击杀 '+incident.kills:'    ·    破势 '+(p.breaks+run.breaks))+'    ·    最高 '+max(run.peak,p.peak)+' 连击    ·    重试 '+run.retries,240,130,8,cyan)
   const risk=run.trail?.risk
   if(risk?.reward)text(win?'击败强化首领 · 额外灯砂 +'+risk.reward:
     risk.pursuit?'镇守殿清场可取消追加连招':'灯堂点灯可取消血量强化',240,145,8,amber)
   box(132,157,101,28,'#aa3928')
   text(win?run.trail&&nextChapter()>=0?'下一关':'再战一局':'重试本关',182,171,10)
   text(run.explore?'返回地图':run.daily?'每日挑战':run.practice?'选择 Boss':'返回首页',297,171,9)
   text(run.discovery||run.award||(!run.practice?'奇遇 '+run.eventsWon+' 次     灯砂 +'+run.earned:''),240,202,7.8,amber)
 }
}
function primary(){
 if(mode==='pause')toggle()
 else if(run.daily&&journey.today().day!==run.daily.day)leaveBattle()
 else if(mode==='won'&&run.trail&&nextChapter()>=0)journey.battle(nextChapter())
 else if(mode==='lost'||(mode==='won'&&(run.daily||run.explore))){run.retries++;enter(stage);if(run.daily||run.explore)start()}
 else if(mode==='won'&&run.realm)practiceFight(run.chapterId)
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
 if(e.repeat&&!(mode==='journey'&&['ArrowLeft','ArrowRight'].includes(e.code)))return
 const k=e.code
 if(mode==='journey'&&k==='KeyM'){setMute();return}
 if(mode==='journey'){if(e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();unlock();journey.key(k);return}
 if(shortcuts[k]&&menuOpen()&&!e.ctrlKey&&!e.metaKey){e.preventDefault();unlock();travel(shortcuts[k]);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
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
 if(menuOpen()&&page==='home'&&k!=='KeyJ'&&k!=='KeyK')return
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
 if(mode==='journey'){touch=e.pointerType!=='mouse';hud.setPointerCapture(e.pointerId);journey.press(x,y,e.pointerId);return}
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
 if(y<32&&x>436||mode==='play'&&inside()&&x>=350&&x<=432&&y<=67){toggle();return}
 if(mode==='play'&&inside()&&x>=121&&x<=359&&y>=213&&y<=256&&nearbyTreasure()){claimTreasure();return}
 if(mode==='pause'&&y>=33&&y<62&&x>=364&&x<413){setMute();return}
 if(mode==='pause'||mode==='won'||mode==='lost'){
   const top=mode==='pause'?197:154
   if(y>=top&&y<=top+34){if(x>=132&&x<=233)primary();else if(x>=247&&x<=348)leaveBattle()}
   return
 }
 touch=e.pointerType!=='mouse'
 let action
 if(touch){
   if(burst.contains(x,y)){if(mode==='play')queued.burst=t+.13;return}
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
 if(menuOpen()&&e.pointerType==='mouse'&&page!=='help'&&page!=='records'){const {x,y}=pos(e),a=menuAction(x,y),i=menuData().rows.findIndex(r=>r[1]===(a==='prev'?'next':a));if(i>=0)focus=i;return}
 if(mode==='journey'){journey.moveMap(pos(e).x,e.pointerId);return}
 const p=pointers.get(e.pointerId)
 if(!p)return
 Object.assign(p,pos(e))
 if(p.action==='aim')mouse=p
}
hud.onpointercancel=hud.onlostpointercapture=hud.onpointerup=e=>{
 pointers.delete(e.pointerId)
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
 if(run.trail&&mode==='play')followTrail(dt)
 render(dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
})()

