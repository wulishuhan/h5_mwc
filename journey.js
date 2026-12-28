// Chapter map, commissions and local trials.
;(()=>{
const patrols=[[0,1,3],[2,4,5],[6,7,8]],span=window.atlasSpan
const count=n=>n.toString(2).split('1').length-1
const {min,max,floor}=Math
const trialRules=['孤灯 · 三命，弹反刷新闪避','疾影 · 闪避冷却减半，敌人血量 +20%','逆风 · 射击伤害减半，斩击伤害 +40%','逐火 · 自动装弹加速一倍，敌人血量 +30%']
function today(date=new Date()){
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
 return {day,stamp:[date.getFullYear(),date.getMonth()+1,date.getDate()].join('.'),stage:(day*5+3)%8,weapon:(day+floor(day/8))%3,rule:(day+floor(day/5))%4}
}
const attributes=['每阶斩击伤害 +2','每阶第三刀伤害 +6','每阶射击伤害 +2']
window.createJourney=function({g,u,profile,persist,stages,arms,keys,panel,box,text,circle,sound,onBattle,onExit,isTouch,onLodge,getArm,setArm}){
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
 let patrolPage=0,drag=null,trip=null,walk=0,dir=1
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
 function changePatrol(step){
   patrolPage=(patrolPage+step+patrols.length)%patrols.length
   sound(440,660,.08,.04,'triangle')
 }
 let view='world',home='world',dialog,toast='',expires=0,time=0,trial
 const sealed=()=> (data.wins&192)!==192&&!(profile.found&4)
 const status=i=>data.done&(1<<i)?3:!(data.accepted&(1<<i))?0:window.quests[i].progress(data)[0]>=window.quests[i].progress(data)[1]?2:1
 const achievements=()=>[
   ['采药人','采齐六株灵草',count(data.herbs),6],
   ['行万里','走访九处关卡',min(9,count(data.visits)+data.visited.length),9],
   ['守诺','交付三件委托',count(data.done),3],
   ['百炼','累计锻造三阶',data.forge,3],
   ['镇夜','探索中攻克九关',min(9,count(data.wins)+data.cleared.length),9],
   ['照影','单场弹反十枚',data.parries,10],
   ['无瑕','无伤击败守关者',data.clean,1],
   ['日课','完成一次每日挑战',data.dailyCount,1],
   ['破晓','连战击败蚀日',profile.found>>2,1]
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
 function battle(i,hunt=false){
   if(i===8&&sealed()){notice('先攻克镜花洲和断钟楼');return}
   if(!chapters[i])return
   trip=null;drag=null
   if(!hunt){
     data.city=i;marker=stops[i]
     const x=locations[i][0]
     if(x<offset||x>=offset+480)offset=limit(x-240)
     record(i,'visits','visited');commit()
   }
   keys.clear();onBattle(i,null,hunt)
 }
 function talk(i){
   open('dialog','world');dialog=i
   data.talk|=1<<i;commit()
 }
 function loot(ore){
   // Fill one missing bit, preserving non-contiguous collections from old saves.
   const herb=(data.herbs+1)&~data.herbs&63
   if(herb){data.herbs|=herb;ore+=2}
   data.ore+=ore
   return '星铁 +'+ore+(herb?'    灵草 +1':'')
 }
 function huntReward(stage,time){
   data.patrolBest[stage]=min(time,data.patrolBest[stage]||Infinity)
   profile.dust++
   return commit(loot(2)+'    灯砂 +1')
 }
 function accept(){
   const i=dialog,s=status(i),q=window.quests[i]
   if(s===1){open('world');return}
   back()
   if(s===0){data.accepted|=1<<i;commit('接取 · '+q.title)}
   if(s===2){data.done|=1<<i;profile.dust+=q.reward;data.ore+=3;commit('交付 · 灯砂 +'+q.reward+'  星铁 +3')}
   if(s===3&&i===0){open('forge','world');return}
   if(s===3&&i===1){save();onLodge();return}
   sound(690,1340,.18,.055,'triangle')
 }
 function forge(i){
   const n=data.ranks[i],cost=2+2*n
   if(n>=3){notice('此武器已锻至三阶');return}
   if(data.ore<cost){notice('星铁不足 · 战胜夜巡、守关者或交付委托');return}
   data.ore-=cost;data.ranks[i]++;data.forge++
   setArm(i)
   sound(180,55,.25,.15,'triangle');sound(1740,760,.38,.065);sound(0,0,.12,.085,'noise',3600)
   commit(arms[i].name+' 锻造至 '+(n+1)+' 阶 · 已装备')
 }
 function result(stage,p,t,daily,explore,riskReward=0){
   data.parries=max(data.parries,p.parries)
   if(!p.harmed)data.clean=1
   let msg=''
   if(explore){
     const first=!won(stage)
     record(stage,'wins','cleared')
     msg=(first?'首胜 · ':'')+loot(first?4:1)
     profile.dust+=riskReward
   }
   if(daily){
     if(data.day<daily.day){
       data.day=daily.day;data.best=t;data.dailyCount++;data.ore+=4;profile.dust+=5
       msg='每日首胜 · 灯砂 +5  星铁 +4'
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
   text(arms[getArm()].name+' +'+data.ranks[getArm()],243,15,9,pale)
   text('委托'+(window.quests.some((_,i)=>status(i)===2)?' ◆':''),318,15,9,gold)
   text('行囊',380,15,9,pale)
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
   text('夜巡',28,242,9,gold)
   text((patrolPage+1)+' / 3',28,257,8,dim)
   patrols[patrolPage].forEach((i,j)=>{
     const x=62+136*j
     const locked=i===8&&sealed(),best=data.patrolBest[i]
     box(x,240,.6,21,'#536575')
     text(isTouch()?'◆':['J','K','L'][j],x+18,250,9,locked?dim:gold)
     text(stages[i].name,x+61,245,10,locked?dim:pale)
     text(locked?'未解锁':best?'最佳 '+best.toFixed(1)+' 秒':window.patrolPlans[i]?'异变 · 三波':'常规 · 三波',x+61,258,7,best?aqua:dim)
   })
   text('›',465,249,19,gold)
 }
 function tasks(){
   heading('委 托','战胜夜巡或守关者可得灵草    ·    已收集 '+count(data.herbs)+' / 6')
   window.quests.forEach((q,i)=>{
     const y=68+i*58,s=status(i)
     panel(36,y,408,52,s===2?aqua:'#476076')
     window.drawPortrait(u,i,41,y+3,46,time)
     text((isTouch()?'':['Z   ','X   ','C   '][i])+q.name+'   ·   '+q.title,99,y+16,9,gold,'left')
     text(q.desc+'    '+q.progress(data).join('/'),99,y+35,8,pale,'left')
     text(['接委托','进行中','可交付','已完成'][s]+'   ›',400,y+26,9,s===2?aqua:dim)
   })
 }
 function pack(){
   box(0,0,480,270,'#050c19ae')
   panel(108,18,264,234,'#ac8651')
   text('行 囊',240,42,15,gold)
   text('星铁 '+data.ore+'    灯砂 '+profile.dust+'    灵草 '+count(data.herbs)+'/6',240,63,8,dim)
   const labels=['装备 · '+arms[getArm()].name+'  +'+data.ranks[getArm()],'星铁锻造','灯阁修炼','夜行成就','返回首页']
   labels.forEach((s,i)=>{
     const y=86+i*29
     text(isTouch()?'◆':String(i+1),145,y,7,gold)
     text(s,240,y,10,i===4?gold:pale)
     text('›',336,y,12,dim)
     if(i<4)box(134,y+14,212,.5,'#71869a64')
   })
   text('返回地图',240,233,8.5,aqua)
 }
 function packAction(i){
   if(i===0)open('equip','world')
   if(i===1)open('forge','world')
   if(i===2){save();onLodge()}
   if(i===3)open('medals','world')
   if(i===4){save();onExit()}
   if(i===5)back()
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
     if(i<2&&s!==3)button(327,100,92,i?'灯阁修炼':'星铁锻造',aqua,24)
     text(q.lines[s],144,138,10,pale,'left')
     text(q.title+'   ·   '+q.desc+'   '+q.progress(data).join('/'),144,160,8.1,aqua,'left')
     text(s===3?'已交付':'报酬   灯砂 +'+q.reward+'     星铁 +3',144,179,8,dim,'left')
   const action=['接下委托','返回地图','交付委托',i===0?'锻造':i===1?'修炼':'告辞'][s]
   box(80,200,146,30,'#a43628')
   text((isTouch()?'':'E   ')+action,153,215,10,pale)
   text('离开',327,215,9,pale)
 }
 function forgeCard(){
   const equipping=view==='equip'
   heading(equipping?'随 身 装 备':'星 铁 坊',equipping?'选择一把武器，探索与连战共用':'星铁 '+data.ore+'    ·    锻造后自动装备')
   arms.forEach((a,i)=>{
     const x=33+140*i,n=data.ranks[i],c=a.color
     panel(x,74,133,143,c)
     text((i+1)+'  '+a.name+'   +'+n,x+66,91,10,c)
     u.save();u.translate(x+66,126);u.rotate(-.82)
     const w=[5,9,3][i]
     box(-w/2,-24,w,36,c);box(-w/2,-24,1.6,36,'#fff')
     box(-10,11,20,3,gold);box(-2,14,4,12,'#b76242');box(-3,25,6,3,gold)
     u.restore()
     text(equipping?['均衡连斩','慢斩高伤','速射快装'][i]:attributes[i],x+66,160,8,pale)
     button(x+8,178,117,equipping?(i===getArm()?'已装备':'装备'):n===3?'已满阶':'锻造  ·  '+(2+2*n)+' 星铁',(equipping||n<3&&data.ore>=2+2*n)?gold:dim,28)
   })
   text(equipping?'可在星铁坊进一步强化武器':'夜巡、守关和每日首胜可得星铁',240,235,7.5,dim)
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
   heading('今 日 试 炼',trial.stamp+'    ·    本地零点更换，统一装备，无修炼或锻造加成')
   panel(69,71,342,160,'#706090')
   text(stages[trial.stage].name+'   ·   '+stages[trial.stage].boss,240,94,15,gold)
   text(arms[trial.weapon].name+'   /   '+trialRules[trial.rule],240,121,9,aqua)
   text(stages[trial.stage].hint,240,143,8)
   text(done?'首胜已领取   ·   今日最佳 '+data.best.toFixed(1)+' 秒':'首胜奖励   星铁 +4     灯砂 +5',240,166,8,dim)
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
   if(view==='pack')pack()
   if(view==='forge'||view==='equip')forgeCard()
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
   if(view==='pack'){if(i>=0&&i<5)packAction(i);else if(k==='KeyI')back();return}
   if(view==='equip'){if(i>=0&&i<3){setArm(i);back()}return}
   if(view==='forge'){if(i>=0&&i<3)forge(i);return}
   if(view!=='world')return
   const patrol=['KeyJ','KeyK','KeyL'].indexOf(k)
   if(k==='ArrowLeft'||k==='ArrowRight')scroll(k==='ArrowLeft'?-96:96)
   else if(k==='BracketLeft'||k==='BracketRight')changePatrol(k==='BracketLeft'?-1:1)
   else if(patrol>=0)battle(patrols[patrolPage][patrol],true)
   else if(i>=0&&i<visible().length)battle(visible()[i])
   else if(k==='KeyI')open('pack','world')
   else if(k==='KeyB')open('forge','world')
   else if(k==='KeyQ')setArm((getArm()+1)%3)
 }
 function pointer(x,y){
   if(view==='dialog'){
     if(dialog<2&&status(dialog)!==3&&x>=327&&x<=419&&y>=100&&y<=124){if(dialog===0)open('forge','world');else{save();onLodge()}return}
     if(y>=198&&y<=233){if(x>=80&&x<=226)accept();if(x>=254&&x<=400)back()}
     return
   }
   if(view==='pack'){if(x>=108&&x<=372&&y>=72&&y<=247)packAction(floor((y-72)/29));else back();return}
   if(view!=='world'&&x>=380&&y<=50){back();return}
   if(view==='tasks'){
     const i=floor((y-68)/58)
     if(x>=36&&x<=444&&i>=0&&i<3&&y-68-i*58<=52)talk(i)
   }else if(view==='world'){
     if(y<=30){
       if(x>=411)back()
       else if(x>=349)open('pack','world')
       else if(x>=287)open('tasks','world')
       else if(x>=202)open('equip','world')
       else if(x>=160)scroll(96)
       else if(x>102&&trip)battle(trip.id)
       else if(x>=54&&x<=102)scroll(-96)
       return
     }
     if(y>=231){
       const j=floor((x-62)/136)
       if(x>=448)changePatrol(1)
       else if(x<56)changePatrol(-1)
       else if(j>=0&&j<3&&(x-62)%136<112)battle(patrols[patrolPage][j],true)
       return
     }
     const pos=x+Math.round(offset)
     const index=locations.findIndex(([X,Y])=>Math.abs(pos-X)<=35&&y>=Y-39&&y<=Y+26)
     if(index>=0)depart(index)
   }else if(view==='daily'&&x>=158&&x<=322&&y>=186&&y<=216)dailyStart()
   else if(view==='equip'&&x>=33&&x<453&&y>=74&&y<=217){setArm(floor((x-33)/140));back()}
   else if(view==='forge'&&x>=33&&x<453&&y>=175&&y<=211&&((x-33)%140)>=7&&((x-33)%140)<=126)forge(floor((x-33)/140))
 }
 return {open,key,pointer,get offset(){return offset},press,moveMap,release,scroll,won,battle,travelStep,render,result,save,today,huntReward,blur(){drag=null;save()}}
}
})()
