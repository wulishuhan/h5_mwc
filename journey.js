// Chapter map and local trials.
;(()=>{
const span=window.atlasSpan,duelKeys='JKLUIO'
const count=n=>n.toString(2).split('1').length-1
const {min,max,floor}=Math
const trialRules=['孤灯 · 三命，弹反刷新闪避','疾影 · 闪避冷却减半，敌人血量 +20%','逆风 · 射击伤害减半，斩击伤害 +40%','逐火 · 自动装弹加速一倍，敌人血量 +30%']
window.createJourney=function({g,u,forge,profile,persist,stages,arms,keys,panel,box,text,circle,sound,onBattle,onExit,isTouch,onDuel,onLoadout,buildInfo,changeBuild}){
 const gold='#ffcb72',aqua='#84f6e2',pale='#fff2cf',dim='#adbed1',ink='#0b1524',pink='#ffa3b4'
 const data=profile.travel
 const chapters=stages.concat(window.realms)
 const total=chapters.length
 // Step by 17 to alternate early and late cases without repeats over 50 days.
 function today(date=new Date()){
   const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
   return {day,stamp:[date.getFullYear(),date.getMonth()+1,date.getDate()].join('.'),stage:((day*17+3)%total+total)%total,rule:(day+floor(day/5)+floor(day/total))%4}
 }
 const locations=chapters.map((_,i)=>{
   const [x,y]=window.atlasPoint(i)
   return [x+floor(i/span)*480,y]
 })
 const end=max(0,locations[total-1][0]+52-480)
 const won=i=>i<9?!!(data.wins&(1<<i)):data.cleared.includes(i)
 // Legacy records may contain gaps. Only the contiguous prefix opens the road.
 const nextChapter=()=>chapters.findIndex((_,i)=>!won(i))
 const frontier=()=>{const next=nextChapter();return next<0?total-1:next}
 data.city=min(data.city,frontier())
 function lockedHint(i=frontier()){return '请先通关第 '+(i+1)+' 关 · '+chapters[i].name}
 function available(i){
   if(!chapters[i])return false
   const next=frontier()
   if(i<=next)return true
   trip=drag=null
   notice(lockedHint(next),true)
   return false
 }
 function findGate(i=frontier()){
   trip=drag=null;hover=-1
   offset=limit(locations[i][0]-240)
   toast=''
 }
 function needsLocation(i){
   return !visible().includes(i)||!!(toast&&lockedNotice&&time<expires)
 }
 function continueCase(){
   const next=nextChapter(),target=next<0?data.city:next
   if(needsLocation(target))findGate(target)
   else depart(target)
 }
 const book=window.createCasebook({chapters,won,text,box,panel})
 function readCases(){
   trip=drag=null
   open('archive','world')
   book.open(book.complete()?window.nightCases.length+1:book.mainComplete()&&data.city<20?window.nightCases.length:data.city)
 }
 function record(i,mask,list){
   if(i<9)data[mask]|=1<<i
   else if(!data[list].includes(i))data[list].push(i)
 }
 const route=[],stops=[]
 for(let i=0;i<total;i++){
   stops.push(route.length)
   for(let j=0;j<(i===total-1?1:40);j++){
     const [x,y]=window.atlasRoute(i,j/40),prev=route.at(-1)
     route.push({x,y,s:prev?prev.s+Math.hypot(x-prev.x,y-prev.y):0})
   }
 }
 let drag=null,trip=null,walk=0,dir=1,hover=-1
 const limit=x=>max(0,min(end,x))
 let marker=stops[data.city]??0,offset=limit(route[marker].x-240)
 function depart(i){
   hover=-1
   if(!available(i))return
   if(trip?.id===i||marker===stops[i])return battle(i)
   const goal=stops[i],distance=Math.abs(route[goal].s-route[marker].s)
   dir=Math.sign(goal-marker)
   trip={id:i,goal,s:route[marker].s,speed:max(127,distance/4),wait:0}
   toast=''
 }
 function travelStep(dt){
   if(!trip||drag||view!=='world')return
   const {goal,id,speed}=trip
   const hero=route[marker]
   if(hero.x<offset-20||hero.x>offset+500){
     offset+=(limit(hero.x-240)-offset)*(1-Math.exp(-10*dt))
     return
   }
   trip.s+=dir*speed*dt
   while(marker!==goal&&(trip.s-route[marker+dir].s)*dir>=0){
     const prev=route[marker]
     marker+=dir
     walk+=Math.abs(route[marker].s-prev.s)
   }
   offset+=(limit(route[marker].x-240)-offset)*(1-Math.exp(-9*dt))
   if(marker===goal&&(trip.wait+=dt)>=.24)battle(id)
 }
 const visible=()=>locations.flatMap(([x],i)=>x>=offset&&x<offset+480?[i]:[])
 function cityAt(x,y){
   const pos=x+Math.round(offset)
   return locations.findIndex(([X,Y])=>Math.abs(pos-X)<=35&&y>=Y-39&&y<=Y+26)
 }
 function press(x,y,id){
   if(view!=='world'||y<31||y>=231)return pointer(x,y)
   if(!drag)drag={x,y,id,last:x,moved:false}
 }
 function moveMap(x,id,y){
   hover=view==='world'&&!isTouch()&&!drag&&y>=31&&y<231?cityAt(x,y):-1
   if(!drag||id!==drag.id)return
   const threshold=isTouch()?7:4
   if(y!=null&&Math.abs(y-drag.y)>threshold)drag.cancelTap=true
   if(Math.abs(x-drag.x)>threshold)drag.moved=true
   if(drag.moved){
     trip=null
     offset=limit(offset+drag.last-x)
     drag.last=x
   }
 }
 function release(id,cancel){
   if(!drag||id!==drag.id)return
   const {x,y,moved,cancelTap}=drag
   drag=null
   if(!cancel&&!moved&&!cancelTap)pointer(x,y)
 }
 function scroll(delta){
   if(view==='world'&&!drag&&Number.isFinite(delta)){trip=null;hover=-1;offset=limit(offset+delta)}
 }
 let view='world',home='world',toast='',lockedNotice=false,expires=0,time=0,trial
 // Keep the regular map one tap away, including for players who want to duel first.
 let guide=!data.wins&&!data.cleared.length&&!data.visits&&!data.visited.length&&
   !data.readCases.length&&!profile.collection.length&&!profile.trophies.some(Boolean)&&!data.duels
 const achievements=()=>[
   ['采药人','采齐六株灵草',count(data.herbs),6],
   ['行万里','走访九处关卡',min(9,count(data.visits)+data.visited.length),9],
   ['收容师','收容三件首领专武',profile.trophies.filter(n=>n===3).length,3],
   ['破阵','首领对决取胜三次',data.duels||0,3],
   ['镇夜','探索中攻克九关',min(9,count(data.wins)+data.cleared.length),9],
   ['照影','单场弹反十枚',data.parries,10],
   ['无瑕','无伤击败恶灵',data.clean,1],
   ['日课','完成一次每日异闻',data.dailyCount,1],
   ['破晓','攻克'+chapters[8].name,Number(won(8)||!!(profile.found&4)),1]
 ]
 function notice(s,locked=false){toast=s;lockedNotice=locked;expires=time+2.6}
 const save=persist
 function commit(msg){
   const unlocked=[]
   achievements().forEach(([name,,n,m],i)=>{
     if(n>=m&&!(data.medals&(1<<i))){
       data.medals|=1<<i;profile.dust+=2;unlocked.push(name)
     }
   })
   save()
   if(unlocked.length)msg=(msg?msg+'   ·   ':'')+'成就 '+unlocked.join('、')+'  +'+unlocked.length*2+' 灯砂'
   if(msg)notice(msg)
   return msg
 }
 function open(page,from='menu',resume=false){
   keys.clear();drag=null;hover=-1;view=page;home=from;toast=''
   if(view==='daily')trial=today()
   if(view==='medals')commit()
   if(view==='forge'){trip=null;if(!resume)forge().open()}
 }
 function back(){
   trip=null
   if(home==='forge'){open('forge','world',true);return}
   if(home==='world'){open('world');return}
   save();onExit()
 }
 function battle(i){
   if(!available(i))return
   guide=false
   trip=null;drag=null
   data.city=i;marker=stops[i]
   const x=locations[i][0]
   if(x<offset||x>=offset+480)offset=limit(x-240)
   record(i,'visits','visited');commit()
   keys.clear();onBattle(i,null)
 }
 function duel(i){
   if(!available(i))return
   trip=null;drag=null;keys.clear();onDuel(i)
 }
 function gather(){
   const herb=(data.herbs+1)&~data.herbs&63
   if(herb)data.herbs|=herb
   return herb?'灵草 +1':''
 }
 function result(stage,p,t,daily,explore,riskReward=0){
   data.parries=max(data.parries,p.parries)
   if(!p.harmed)data.clean=1
   let msg=''
   if(explore){
     const first=!won(stage)
     record(stage,'wins','cleared')
     msg=(first?'首胜 · ':'')+(gather()||'已结案')
     profile.dust+=riskReward
   }
   if(daily){
     if(data.day<daily.day){
       data.day=daily.day;data.best=t;data.dailyCount++;profile.dust+=5
       msg='每日首胜 · 灯砂 +5'
     }else if(data.day===daily.day)data.best=min(data.best||t,t)
   }
   return commit(msg)
 }
 function button(x,y,w,label,c=gold,h=23){
   panel(x,y,w,h,c);text(label,x+w/2,y+h/2,8,c)
 }
 function showBuild(){
   const {name,skills,weaponName}=buildInfo()
   notice([name,weaponName!==name?weaponName:'',skills.join(' / ')].filter(Boolean).join(' · '))
 }
 function cycleBuild(delta){
   trip=null;drag=null
   changeBuild(delta);showBuild()
   sound(510,880,.1,.04,'triangle')
 }
 function toggleDifficulty(){
   data.standard=!data.standard
   save()
   notice(data.standard?'普通 · 六颗心，护盾可抵挡伤害':'绝境 · 一击即败，敌人出招更频繁')
 }
 // Locked cities form a suffix, so the visible duel shortcuts keep their keys.
 function duelBar(){
   const gate=frontier(),shown=visible()
   return {ids:shown.filter(i=>i<=gate),left:65,width:min(105,408/shown.length)}
 }
 function world(){
   const left=Math.round(offset)
   const next=nextChapter(),gate=next<0?total-1:next
   window.drawAtlasTerrain(g,left,total,time,gate,next)
   const hero=route[marker],running=!!trip&&marker!==trip.goal
   const rest=!trip&&marker%40===0?-20*dir:0
   const build=buildInfo()
   window.drawTraveller(g,hero.x-left+rest,hero.y,time,walk,dir,running,build.weapon,build.gear)
   box(0,0,480,29,'#071421eb')
   box(0,28,480,.65,'#987556')
   box(4,4,34,21,data.standard?'#25434a':'#942e23')
   text(data.standard?'普通 ⇄':'绝境 ⇄',21,15,8.3,data.standard?aqua:gold)
   const shown=visible()
   text('‹',51,14,17,offset>0?gold:dim)
   const away=next>=0&&!shown.includes(next)
   if(away||trip)box(64,4,58,21,'#392630')
   text(trip?'进入'+chapters[trip.id].name:away?'定位第 '+(next+1)+' 关':(shown[0]+1)+' – '+(shown.at(-1)+1)+' 关',93,15,8.5,trip||away?gold:pale)
   text('›',135,14,17,offset<end?gold:dim)
   if(guide){
     text('第一案  ·  听雨寺',234,15,11,gold)
     box(345,4,64,21,'#203448')
     text('更多功能 ›',377,15,9,pale)
     text('‹ 首页',441,15,9,pale)
   }else{
     const {index,name}=build
     box(150,4,136,21,'#1c3042')
     box(174,4,88,21,'#273f4d')
     text('‹',162,14,17,gold);text('›',274,14,17,gold)
     text((index+1)+' · '+name,204,15,min(9,55/(name.length+2)),pale)
     box(234,8,1,13,'#56787d');text('配卡',248,15,9,aqua)
     text('道具',316,15,9,gold);text('灯砂 '+profile.dust,377,15,8,pale)
     text('‹ 首页',441,15,9,pale)
     for(const x of [287,411])box(x,10,1,10,'#647989')
   }
   const start=floor(left/480)*span
   for(let i=start;i<min(start+span*2,total);i++){
     const [X,y]=locations[i],x=X-left
     if(x< -40||x>520)continue
     const locked=i>gate,clear=won(i)
     const c=locked?'#aba3bb':clear?aqua:i>=9?pink:gold
     const active=i===(trip?.id??next)&&!locked
     const tint=active?gold:c
     if(active){
       const Y=y-44+Math.sin(time*3)*1.5
       for(let n=0;n<5;n++)box(x-5+n,Y+n,10-2*n,1.2,gold)
     }
     box(x-28,y+7,56,15,active?'#8b2d22':'#08111ce8')
     box(x-28,y+7,15,15,active?'#c74c2c':locked?'#2e2439':'#16383f')
     box(x-28,y+7,56,.65,active?gold:'#84725b')
     const crown=data.perfect.includes(i)
     text(String(i+1),x-20.5,y+14.5,8,tint)
     if(!isTouch()&&hover===i&&!locked&&shown.includes(i)){
       box(x-28,y-5,56,12,'#11343f')
       text('按 '+(shown.indexOf(i)+1)+' 闯关',x,y+1,8,aqua)
     }
     text(chapters[i].name,x+(clear?5:7),y+14.5,min(9,(clear?34:40)/chapters[i].name.length),active?gold:locked?'#b6abba':pale)
     if(clear&&!locked){
       box(x+23,y+4,11,11,'#112933')
       text(crown?'★':'✓',x+28.5,y+9.5,8,crown?gold:aqua)
     }
   }
   box(0,228,480,3,ink)
   box(left*480/(end+480),228,480*480/(end+480),2,gold)
   box(0,231,480,39,'#071421f5')
   if(guide){
     text('查清雨夜里的敲门声，收容敲门僧',153,250,10,pale)
     box(304,235,152,30,'#a13626')
     box(304,235,152,1,gold)
     text((isTouch()?'':'Enter   ')+(needsLocation(0)?'定位听雨寺':'进入听雨寺'),380,250,11,pale)
     return
   }
   box(5,235,55,30,'#24394a')
   text('案卷',32,244,10,gold)
   text(book.count()+' / '+window.nightCases.length,32,257,8,pale)
   const {ids,left:startX,width:w}=duelBar()
   if(!ids.length){
     text('返回第 '+(gate+1)+' 关 · '+chapters[gate].name,269,250,10,gold)
     return
   }
   ids.forEach((i,j)=>{
     const x=startX+w*j
     box(x+1,235,w-3,30,'#152b37')
     text('单挑'+(isTouch()?'':'  '+duelKeys[j]),x+w/2,244,7,dim)
     text(chapters[i].boss,x+w/2,256,9,i>=9?pink:aqua)
   })
   if(ids.length<=2)text(isTouch()||next<0?'点城池闯关':needsLocation(next)?'Enter 定位':'Enter 闯关',416,250,9,dim)
 }
 function heading(label,desc){
   box(0,0,480,270,'#050b18b9');panel(19,12,442,242,'#b88d55')
   text(label,39,34,13,gold,'left');text(desc,38,55,7.6,pale,'left')
   button(385,23,62,'返回',dim)
 }
 function medals(){
   heading('成 就','通关 '+chapters.filter((_,i)=>won(i)).length+'/'+total+'    ·    绝境 '+data.perfect.length+'    ·    已达成 '+count(data.medals)+' / 9    ·    每项首次达成自动获得 2 灯砂')
   achievements().forEach(([name,desc,n,m],i)=>{
     const x=32+i%3*140,y=70+floor(i/3)*57,on=data.medals&(1<<i),c=on?gold:dim
     panel(x,y,134,51,on?gold:'#40526a')
     text((on?'◆  ':'◇  ')+name,x+67,y+12,9,c)
     text(desc,x+67,y+26,7.5,pale)
     box(x+11,y+39,79,2,'#314553');box(x+11,y+39,79*min(1,n/m),2,c)
     text(min(n,m)+' / '+m,x+111,y+40,7,c)
   })
 }
 function dailyCard(){
   const done=data.day===trial.day
   heading('每 日 异 闻',trial.stamp+'    ·    本地零点更换 · 携带当前配卡')
   panel(69,71,342,160,'#706090')
   text(chapters[trial.stage].name+'   ·   '+chapters[trial.stage].boss,240,94,15,gold)
   text(buildInfo().weaponName+'   /   '+trialRules[trial.rule],240,121,9,aqua)
   text(chapters[trial.stage].hint,240,143,8)
   text(done?'首胜已领取   ·   今日最佳 '+data.best.toFixed(1)+' 秒':'首胜奖励   灯砂 +5',240,166,8,dim)
   button(158,186,164,done?'再次挑战':isTouch()?'挑战':'Enter   挑战',gold,30)
 }
 function dailyStart(){
   trial=today();onBattle(trial.stage,trial)
 }
 function render(dt,t,backgroundOnly=false){
   time=t
   if(backgroundOnly){world();return}
   travelStep(dt)
   world()
   if(view==='archive')book.review()
   if(view==='medals')medals()
   if(view==='forge')forge().draw(t)
   if(view==='daily'){trial=today();dailyCard()}
   if(toast&&time<expires){
     panel(92,34,296,21,'#966943');text(toast,240,45,8,gold)
   }
 }
 function locate(i){
   open('world')
   offset=limit(locations[i][0]-240)
   const locked=i>frontier()
   notice(locked?lockedHint():chapters[i].name+' · 点城池闯关，击败'+chapters[i].boss+'可掉专武',locked)
 }
 function medalsFromForge(){open('medals','forge')}
 function key(k){
   if(view==='world'&&guide&&k==='KeyF'){depart(0);return}
   if(view==='archive'){
     if(k==='ArrowLeft'||k==='ArrowRight')book.turn(k==='ArrowLeft'?-1:1)
     if(['Escape','KeyN','Enter'].includes(k))back()
     return
   }
   if(view==='world'&&k==='KeyN'){readCases();return}
   if(view==='forge'){forge().key(k,back,medalsFromForge);return}
   if(view==='world'&&k==='KeyY'){open('forge','world');return}
   if(view==='world'&&trip&&k==='Escape'){trip=null;return}
   if(view==='world'&&trip&&k==='Enter'){battle(trip.id);return}
   if(view==='world'&&k==='Enter'){continueCase();return}
   if(k==='Escape'){back();return}
   const i=k.startsWith('Digit')?Number(k.slice(5))-1:NaN,ok=k==='KeyE'||k==='Enter'||k==='Space'
   if(view==='daily'){if(ok)dailyStart();return}
   if(view!=='world')return
   if(k==='Home'){findGate();return}
   if(k==='KeyH'){toggleDifficulty();return}
   const bossKey=k.length===4&&k.startsWith('Key')?duelKeys.indexOf(k[3]):-1
   if(k==='ArrowLeft'||k==='ArrowRight')scroll(k==='ArrowLeft'?-96:96)
   else if(bossKey>=0)duel(visible()[bossKey])
   else if(i>=0&&i<visible().length)battle(visible()[i])
   else if(k==='BracketLeft'||k==='BracketRight')cycleBuild(k==='BracketLeft'?-1:1)
   else if(k==='KeyB'){trip=null;drag=null;onLoadout()}
 }
 function pointer(x,y){
   if(view==='archive'){
     if(y>=211&&y<=250&&x>=60&&x<=420){
       if(x<=166)book.turn(-1)
       else if(x>=314)book.turn(1)
       else back()
     }
     return
   }
   if(view==='forge'){forge().tap(x,y,back,medalsFromForge);return}
   if(view!=='world'&&x>=380&&y<=50){back();return}
   if(view==='world'){
     if(y<=30){
       if(x>=411)back()
       else if(guide&&x>=150){if(x>=343)guide=false}
       else if(x>=287)open('forge','world')
       else if(x>=262)cycleBuild(1)
       else if(x>=174){trip=null;drag=null;onLoadout()}
       else if(x>=150)cycleBuild(-1)
       else if(x>=122)scroll(96)
       else if(x>=64){if(trip)battle(trip.id);else findGate()}
       else if(x>=38&&x<64)scroll(-96)
       else if(x<38)toggleDifficulty()
       return
     }
     if(y>=231){
       if(guide){
         if(x>=304&&x<=456&&y>=235&&y<=265)continueCase()
         return
       }
       if(x<65)readCases()
       else{
         const {ids,left,width}=duelBar()
         if(!ids.length)findGate()
         else if(x>=left&&x<left+width*ids.length)duel(ids[floor((x-left)/width)])
       }
       return
     }
     const index=cityAt(x,y)
     if(index>=0)depart(index)
   }else if(view==='daily'&&x>=158&&x<=322&&y>=186&&y<=216)dailyStart()
 }
 function equipFromBag(id){
   if(view!=='forge'||!id)return
   toast=''
   onLoadout(id)
 }
 return {canChallenge:i=>!!chapters[i]&&i<=frontier(),book,open,key,pointer,locate,showBuild,get offset(){return offset},get inBag(){return view==='forge'},equipFromBag,press,moveMap,release,scroll,won,nextChapter,battle,travelStep,render,result,save,today,duel,clearHover(){hover=-1},blur(){drag=null;hover=-1;save()}}
}
})()
