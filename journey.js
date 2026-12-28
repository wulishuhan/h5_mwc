// Chapter map, commissions and local trials.
;(()=>{
const span=window.atlasSpan,duelKeys='JKLUIO'
const count=n=>n.toString(2).split('1').length-1
const {min,max,floor}=Math
const trialRules=['孤灯 · 三命，弹反刷新闪避','疾影 · 闪避冷却减半，敌人血量 +20%','逆风 · 射击伤害减半，斩击伤害 +40%','逐火 · 自动装弹加速一倍，敌人血量 +30%']
function today(date=new Date()){
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
 return {day,stamp:[date.getFullYear(),date.getMonth()+1,date.getDate()].join('.'),stage:(day*5+3)%8,weapon:(day+floor(day/8))%3,rule:(day+floor(day/5))%4}
}
window.createJourney=function({g,u,profile,persist,stages,arms,keys,panel,box,text,circle,sound,onBattle,onExit,isTouch,onDuel}){
 const gold='#ffcb72',aqua='#84f6e2',pale='#fff2cf',dim='#adbed1',ink='#0b1524',pink='#ffa3b4'
 const data=profile.travel
 const chapters=stages.concat(window.realms)
 const total=chapters.length
 const locations=chapters.map((_,i)=>{
   const [x,y]=window.atlasPoint(i)
   return [x+floor(i/span)*480,y]
 })
 const end=max(0,locations[total-1][0]+52-480)
 const won=i=>i<9?!!(data.wins&(1<<i)):data.cleared.includes(i)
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
 let drag=null,trip=null,walk=0,dir=1
 const limit=x=>max(0,min(end,x))
 let marker=stops[data.city]??0,offset=limit(route[marker].x-240)
 function depart(i){
   if(i===8&&sealed()){notice('先攻克镜花洲和断钟楼');return}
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
 function press(x,y,id){
   if(view!=='world'||y<31||y>=231)return pointer(x,y)
   if(!drag)drag={x,y,id,last:x,moved:false}
 }
 function moveMap(x,id){
   if(!drag||id!==drag.id)return
   if(Math.abs(x-drag.x)>4)drag.moved=true
   if(drag.moved){
     trip=null
     offset=limit(offset+drag.last-x)
     drag.last=x
   }
 }
 function release(id,cancel){
   if(!drag||id!==drag.id)return
   const {x,y,moved}=drag
   drag=null
   if(!cancel&&!moved)pointer(x,y)
 }
 function scroll(delta){
   if(view==='world'&&!drag&&Number.isFinite(delta)){trip=null;offset=limit(offset+delta)}
 }
 let view='world',home='world',dialog,toast='',expires=0,time=0,trial
 const sealed=()=> (data.wins&192)!==192&&!(profile.found&4)
 const status=i=>data.done&(1<<i)?3:!(data.accepted&(1<<i))?0:window.quests[i].progress(data)[0]>=window.quests[i].progress(data)[1]?2:1
 const achievements=()=>[
   ['采药人','采齐六株灵草',count(data.herbs),6],
   ['行万里','走访九处关卡',min(9,count(data.visits)+data.visited.length),9],
   ['守诺','交付三件委托',count(data.done),3],
   ['破阵','首领对决取胜三次',data.duels||0,3],
   ['镇夜','探索中攻克九关',min(9,count(data.wins)+data.cleared.length),9],
   ['照影','单场弹反十枚',data.parries,10],
   ['无瑕','无伤击败守关者',data.clean,1],
   ['日课','完成一次每日挑战',data.dailyCount,1],
   ['破晓','击败蚀日',Number(won(8)||!!(profile.found&4)),1]
 ]
 function notice(s){toast=s;expires=time+2.6}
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
 function open(page,from='menu'){
   keys.clear();drag=null;view=page;home=from;toast=''
   if(view==='daily')trial=today()
   if(view==='medals')commit()
 }
 function back(){
   trip=null
   if(view==='dialog'){open('tasks','world');return}
   if(home==='world'){open('world');return}
   save();onExit()
 }
 function battle(i){
   if(i===8&&sealed()){notice('先攻克镜花洲和断钟楼');return}
   if(!chapters[i])return
   trip=null;drag=null
   data.city=i;marker=stops[i]
   const x=locations[i][0]
   if(x<offset||x>=offset+480)offset=limit(x-240)
   record(i,'visits','visited');commit()
   keys.clear();onBattle(i,null)
 }
 function duel(i){
   if(!chapters[i])return
   trip=null;drag=null;keys.clear();onDuel(i)
 }
 function talk(i){
   open('dialog','world');dialog=i
   data.talk|=1<<i;commit()
 }
 function gather(){
   const herb=(data.herbs+1)&~data.herbs&63
   if(herb)data.herbs|=herb
   return herb?'灵草 +1':''
 }
 function accept(){
   const i=dialog,s=status(i),q=window.quests[i]
   if(s===1){open('world');return}
   back()
   if(s===0){data.accepted|=1<<i;commit('接取 · '+q.title)}
   if(s===2){data.done|=1<<i;profile.dust+=q.reward;commit('交付 · 灯砂 +'+q.reward)}
   sound(690,1340,.18,.055,'triangle')
 }
 function result(stage,p,t,daily,explore,riskReward=0){
   data.parries=max(data.parries,p.parries)
   if(!p.harmed)data.clean=1
   let msg=''
   if(explore){
     const first=!won(stage)
     record(stage,'wins','cleared')
     msg=(first?'首胜 · ':'')+(gather()||'关隘已破')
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
 function world(){
   const left=Math.round(offset)
   window.drawAtlasTerrain(g,left,total,time)
   const hero=route[marker],running=!!trip&&marker!==trip.goal
   const rest=!trip&&marker%40===0?-20*dir:0
   window.drawTraveller(g,hero.x-left+rest,hero.y,time,walk,dir,running)
   box(0,0,480,29,'#071421eb')
   box(0,28,480,.65,'#987556')
   box(8,6,17,17,'#b43b29');text('卷',16.5,15,10,pale)
   text('山河',31,15,11,gold,'left')
   text('‹',79,14,18,offset>0?gold:dim)
   const shown=visible()
   text(trip?'前往 '+chapters[trip.id].name:(shown[0]+1)+' – '+(shown.at(-1)+1)+' 关',132,15,9,trip?gold:pale)
   text('›',185,14,18,offset<end?gold:dim)
   text('通关 '+chapters.filter((_,i)=>won(i)).length+'/'+total,243,15,9,pale)
   text('委托'+(window.quests.some((_,i)=>status(i)===2)?' ◆':''),318,15,9,gold)
   text('成就',380,15,9,pale)
   text('‹ 首页',441,15,9,pale)
   for(const x of [287,349,411])box(x,10,1,10,'#647989')
   const next=chapters.findIndex((_,i)=>!won(i))
   const start=floor(left/480)*span
   for(let i=start;i<min(start+span*2,total);i++){
     const [X,y]=locations[i],x=X-left
     if(x< -40||x>520)continue
     const locked=i===8&&sealed(),clear=won(i)
     const c=locked?dim:clear?aqua:i>=9?pink:gold
     const active=i===(trip?.id??next)&&!locked
     const tint=active?gold:c
     if(active){
       const Y=y-44+Math.sin(time*3)*1.5
       for(let n=0;n<5;n++)box(x-5+n,Y+n,10-2*n,1.2,gold)
     }
     box(x-28,y+7,56,15,active?'#8b2d22':'#08111ce8')
     box(x-28,y+7,15,15,active?'#c74c2c':'#223747')
     box(x-28,y+7,56,.65,active?gold:'#84725b')
     text(clear?'✓':String(i+1),x-20.5,y+14.5,8,tint)
     text(locked?'未解锁':chapters[i].name,x+7,y+14.5,9,active?gold:pale)
   }
   box(0,228,480,3,ink)
   box(left*480/(end+480),228,480*480/(end+480),2,gold)
   box(0,231,480,39,'#071421f5')
   text('首领战',34,250,10,gold)
   const w=408/shown.length
   shown.forEach((i,j)=>{
     const x=65+w*j,c=i>=9?pink:aqua
     box(x,239,1,23,'#536575')
     text((!isTouch()?'['+duelKeys[j]+'] ':'')+chapters[i].boss,x+w/2,250,8,c)
   })
 }
 function tasks(){
   heading('委 托','探索中击败守关者可得灵草    ·    已收集 '+count(data.herbs)+' / 6')
   window.quests.forEach((q,i)=>{
     const y=68+i*58,s=status(i)
     panel(36,y,408,52,s===2?aqua:'#476076')
     window.drawPortrait(u,i,41,y+3,46,time)
     text((isTouch()?'':['Z   ','X   ','C   '][i])+q.name+'   ·   '+q.title,99,y+16,9,gold,'left')
     text(q.desc+'    '+q.progress(data).join('/'),99,y+35,8,pale,'left')
     text(['接委托','进行中','可交付','已完成'][s]+'   ›',400,y+26,9,s===2?aqua:dim)
   })
 }
 function heading(label,desc){
   box(0,0,480,270,'#050b18b9');panel(19,12,442,242,'#b88d55')
   text(label,39,34,13,gold,'left');text(desc,38,55,7.6,pale,'left')
   button(385,23,62,'返回',dim)
 }
 function conversation(){
   const i=dialog,q=window.quests[i],s=status(i)
   box(0,0,480,270,'#06091676')
   panel(43,92,394,155,'#e5af68')
   window.drawPortrait(u,i,59,116,68,time)
     text(q.name,144,112,11,gold,'left')
     text(q.lines[s],144,138,10,pale,'left')
     text(q.title+'   ·   '+q.desc+'   '+q.progress(data).join('/'),144,160,8.1,aqua,'left')
     text(s===3?'已交付':'报酬   灯砂 +'+q.reward,144,179,8,dim,'left')
   const action=['接下委托','返回地图','交付委托','告辞'][s]
   box(80,200,146,30,'#a43628')
   text((isTouch()?'':'E   ')+action,153,215,10,pale)
   text('离开',327,215,9,pale)
 }
 function medals(){
   heading('夜 行 录','已达成 '+count(data.medals)+' / 9    ·    每项首次达成自动获得 2 灯砂')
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
   heading('今 日 试 炼',trial.stamp+'    ·    本地零点更换，统一使用鸣月')
   panel(69,71,342,160,'#706090')
   text(stages[trial.stage].name+'   ·   '+stages[trial.stage].boss,240,94,15,gold)
   text(arms[0].name+'   /   '+trialRules[trial.rule],240,121,9,aqua)
   text(stages[trial.stage].hint,240,143,8)
   text(done?'首胜已领取   ·   今日最佳 '+data.best.toFixed(1)+' 秒':'首胜奖励   灯砂 +5',240,166,8,dim)
   button(158,186,164,done?'再次挑战':isTouch()?'挑战':'Enter   挑战',gold,30)
 }
 function dailyStart(){
   trial=today();onBattle(trial.stage,trial)
 }
 function render(dt,t){
   time=t
   travelStep(dt)
   world()
   if(view==='dialog')conversation()
   if(view==='tasks')tasks()
   if(view==='medals')medals()
   if(view==='daily'){trial=today();dailyCard()}
   if(toast&&time<expires){
     panel(92,34,296,21,'#966943');text(toast,240,45,8,gold)
   }
 }
 function key(k){
   if(view==='world'&&trip&&k==='Escape'){trip=null;return}
   if(view==='world'&&trip&&k==='Enter'){battle(trip.id);return}
   if(k==='Escape'){back();return}
   const i=k.startsWith('Digit')?Number(k.slice(5))-1:NaN,ok=k==='KeyE'||k==='Enter'||k==='Space'
   if(view==='dialog'){if(ok)accept();return}
   if(view==='daily'){if(ok)dailyStart();return}
   if(view==='world'||view==='tasks'){
     const npc=['KeyZ','KeyX','KeyC'].indexOf(k)
     if(npc>=0){talk(npc);return}
     if(k==='KeyG'||k==='KeyE'){if(view==='tasks')back();else open('tasks','world');return}
     if(view==='tasks'){if(i>=0&&i<3)talk(i);return}
   }
   if(view!=='world')return
   const bossKey=k.length===4&&k.startsWith('Key')?duelKeys.indexOf(k[3]):-1
   if(k==='ArrowLeft'||k==='ArrowRight')scroll(k==='ArrowLeft'?-96:96)
   else if(bossKey>=0)duel(visible()[bossKey])
   else if(i>=0&&i<visible().length)battle(visible()[i])
   else if(k==='KeyB')open('medals','world')
 }
 function pointer(x,y){
   if(view==='dialog'){
     if(y>=198&&y<=233){if(x>=80&&x<=226)accept();if(x>=254&&x<=400)back()}
     return
   }
   if(view!=='world'&&x>=380&&y<=50){back();return}
   if(view==='tasks'){
     const i=floor((y-68)/58)
     if(x>=36&&x<=444&&i>=0&&i<3&&y-68-i*58<=52)talk(i)
   }else if(view==='world'){
     if(y<=30){
       if(x>=411)back()
       else if(x>=349)open('medals','world')
       else if(x>=287)open('tasks','world')
       else if(x>=202)return
       else if(x>=160)scroll(96)
       else if(x>102&&trip)battle(trip.id)
       else if(x>=54&&x<=102)scroll(-96)
       return
     }
     if(y>=231){
       if(x>=65)duel(visible()[floor((x-65)*visible().length/408)])
       return
     }
     const pos=x+Math.round(offset)
     const index=locations.findIndex(([X,Y])=>Math.abs(pos-X)<=35&&y>=Y-39&&y<=Y+26)
     if(index>=0)depart(index)
   }else if(view==='daily'&&x>=158&&x<=322&&y>=186&&y<=216)dailyStart()
 }
 return {open,key,pointer,get offset(){return offset},press,moveMap,release,scroll,won,battle,travelStep,render,result,save,today,duel,blur(){drag=null;save()}}
}
})()
