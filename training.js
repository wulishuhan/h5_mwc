// Practice has no save file. Keep the last clear for each matching encounter in memory.
;(()=>{
'use strict'
const gold='#ffd184',cyan='#72f4df',white='#fff3dc',dim='#a1b8cc',blue='#1a3249',red='#a63723'
const groups=['混编','轻兵','精英'],amounts=[1,10,20,50,100]
const patterns=['iihiglimwiih','i','c']
const categories=['近战','射击','道具技能','反击与灯爆']
const colors=[gold,cyan,'#d7a4ff','#ff906e']
function dps(stats,time){return time>0?Math.round(stats.total/time):0}
window.createTraining=function({chapters,themeFor,planner,relicData,u,text,box,panel,action,touch}){
 let page=0,pages=1,shortcut=false
 const pageSize=20
 const bossPage=()=>Math.floor(index/pageSize)
 let room=false,drill=false,boss=false,count=20,index=0,kind=0,safe=true
 const records=new Map()
 const target=()=>boss?chapters[index].boss:groups[kind]+' × '+count
 const keyId=()=>[boss?'b'+index:kind+'-'+count,safe].join('/')
 function begin(replay){
   page=0;pages=1;shortcut=!!replay
   if(replay)return {replay,drill:true,room:replay.room,boss:true,id:replay.id,safe:false}

   const key=keyId()
   return {key,drill:boss&&drill,room:boss&&drill&&room,casts:0,armDamage:0,name:target(),build:planner.info().name,boss,id:boss?index:0,safe,remaining:boss?0:count,
     pattern:patterns[kind],count:boss?1:count,wave:0,total:0,peak:0,hits:0,taken:0,kills:0,
     moves:new Map(),sources:[0,0,0,0],previous:records.get(key)}
 }
 function hit(s,type,n,source){
   if(n<=0||type==='trap')return
   const i=type==='cut'||type==='finisher'||source==='撞阵'?0:type==='shot'?1:type==='relic'?2:3
   const name=source||({cut:'普攻',finisher:'第三刀',reflect:'弹反',burst:'灯爆',counter:'闪反'})[type]||categories[i]
   const move=s.moves.get(name)||{name,total:0,hits:0,color:colors[i]}
   move.total+=n;move.hits++
   s.moves.set(name,move)
   pages=1+Math.ceil(s.moves.size/8)
   s.sources[i]+=n;s.total+=n;s.hits++;s.peak=Math.max(s.peak,n)
 }
 function finish(s,time){
   records.set(s.key,{build:s.build,dps:dps(s,time),time})
 }
 function button(x,y,w,h,label,active=false,primary=false){
   box(x,y,w,h,primary?red:active?'#245452':blue)
   if(primary||active)box(x,y,w,1,primary?gold:cyan)
   text(label,x+w/2,y+h/2+.5,primary?10:9,active?cyan:white)
 }
 const left=(s,x,y,z,c)=>text(s,x,y,z,c,'left')
 function draw(t){
   const stage=themeFor(index)
   const accent=boss?['#ffa563','#86e9ff','#ff8b63','#8bfacb','#ffcf75','#cf9fff','#ff94ca','#ffcc77','#d884ff'][stage]:['#ffac68','#8ce8ff','#d797ff'][kind]
   window.prepFrame(u,t,{text,boss,stage,formArt:window.spiritArt.forms[index],design:chapters[index].design,accent,group:{id:kind,count},
     title:boss?chapters[index].boss:groups[kind]+' × '+count,
     subtitle:boss?chapters[index].hp+' 生命':'共 '+Math.ceil(count/12)+' 批敌人'},settings)
 }
 function settings(){
   left('‹  配卡',62,39,10,dim)
   text('试炼场',240,38,14,gold)
   text(planner.info().name,385,39,9,dim)
   box(62,55,356,1,'#304153')
   for(const [i,name] of ['小怪群','首领'].entries()){
     const x=150+i*180,active=!!i===boss
     text(name,x,74,12,active?gold:dim)
     if(active)box(x-33,88,66,1.5,gold)
   }
   if(boss){
     const start=bossPage()*pageSize
     chapters.slice(start,start+pageSize).forEach((c,j)=>{
       const i=start+j,x=100+j%5*70,y=104+23*Math.floor(j/5)
       if(i===index)box(x-33,y-10,66,21,'#245452')
       text(c.boss,x,y,9.5,index===i?cyan:white)
     })
   }else{
     button(139,99,38,30,'−')
     text(count+' 只',240,114,18,white)
     button(303,99,38,30,'＋')
     amounts.forEach((n,i)=>{
       const x=120+i*60
       text(n,x,145,10,n===count?gold:dim)
     })
     groups.forEach((g,i)=>button(86+104*i,163,100,25,g,kind===i))
   }
   const last=records.get(keyId())
   const hint=boss?chapters[index].name:''
   if(boss){
     button(65,187,57,20,'‹ 上页');button(358,187,57,20,'下页 ›')
     const rule=window.caseTaboos[index]
     const detail=drill?(room?rule.room.name:rule.name):last?'秒伤 '+last.dps:''
     text((bossPage()+1)+' / '+Math.ceil(chapters.length/pageSize)+'   ·   '+hint+'   '+detail,240,198,8.5,dim)
   }else text(last?'上次  '+last.build+'   ·   秒伤 '+last.dps:hint,240,199,8.5,dim)
   if(boss&&drill)button(63,211,65,28,(touch()?'':'H ')+(room?'房间':'首领')+' ⇄',true)
   else{
     box(72,218,14,14,safe?'#256258':blue)
     if(safe)text('✓',79,225,11,cyan)
     left(boss?'保命':'保留最后一心',94,225,10,safe?white:dim)
   }
   if(boss)button(132,211,103,28,drill?'只练禁忌 ✓':touch()?'只练禁忌':'G 只练禁忌',drill)
   button(246,208,168,33,'开始试炼',false,true)
 }
 function pageBoss(d){
   const n=Math.ceil(chapters.length/pageSize)
   index=((bossPage()+n+d)%n)*pageSize
 }
 function choose(k){
   if(boss&&(k==='PageDown'||k==='PageUp')){pageBoss(k==='PageDown'?1:-1);return}
   if(k==='Enter'||k==='Space'){action('start');return}
   if(k==='KeyB'||k==='Escape'){action('loadout');return}
   if(k==='Tab'){boss=!boss;return}
   if(boss&&k==='KeyG'){drill=!drill;return}
   if(k==='KeyH'){if(boss&&drill)room=!room;else safe=!safe;return}
   const n=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5})[k]
   if(boss&&n)index=(index+n+chapters.length)%chapters.length
   if(!boss){
     if(n)count=Math.max(1,Math.min(100,count+n))
     if(/^Digit[1-5]$/.test(k))count=amounts[+k.at(-1)-1]
     if(k==='KeyG')kind=(kind+1)%groups.length
   }
 }
 function tap(x,y){
   if(y<56&&x>=42&&x<132){action('loadout');return}
   if(y>=207&&y<=244){
     if(x>=246&&x<415)action('start')
     else if(boss&&x>=132&&x<=235)drill=!drill
     else if(boss&&drill&&x>=62&&x<132)room=!room
     else if(!(boss&&drill)&&x>=62&&x<(boss?132:210))safe=!safe
     return
   }
   if(x<65||x>=415)return
   if(y>=56&&y<92){boss=x>=240;return}
   if(boss){
     if(y>=186){if(x<=125)pageBoss(-1);else if(x>=355)pageBoss(1);return}
     if(y<93||y>=185)return
     const i=bossPage()*pageSize+Math.floor((x-65)/70)+Math.floor((y-93)/23)*5
     if(i<chapters.length)index=i
   }else if(y>=95&&y<131){
     if(x>=130&&x<186)count=Math.max(1,count-1)
     if(x>=294&&x<350)count=Math.min(100,count+1)
   }else if(y>=131&&y<159&&x>=90&&x<390)count=amounts[Math.floor((x-90)/60)]
   else if(y>=159&&y<192&&x>=86&&x<398)kind=Math.floor((x-86)/104)
 }
 function hud(s,time){
   box(322,3,111,28,'#091827e8')
   left('伤害  '+s.total,328,11,8.5,gold)
   left('秒伤  '+dps(s,time),328,23,8.5,cyan)
   text(time.toFixed(1)+'s',411,17,8,dim)
   button(436,36,40,24,'统计')
   if(!s.boss){
     text('击败 '+s.kills+' / '+s.count,240,15,10,gold)
   }
 }
 function details(){page=(page+1)%pages}
 function breakdown(s){
   const moves=[...s.moves.values()].sort((a,b)=>b.total-a.total)
   moves.slice((page-1)*8,page*8).forEach((m,i)=>{
     const x=i<4?62:245,y=109+i%4*16
     left(m.name,x,y,8.5,m.color)
     box(x+53,y-2,52,5,blue);box(x+53,y-2,52*m.total/s.total,5,m.color)
     text(m.hits+'次',x+137,y,8,dim,'right')
     text(m.total,x+171,y,9,white,'right')
   })
 }
 function report(s,time,p,mode){
   const paused=mode==='pause',speed=dps(s,time)
   panel(47,19,386,218,'#d19f62')
   const tower=s.replay?.attempt.tower
   if(s.drill){
     const title=s.replay?.domain?(mode==='won'?'鬼蜮已破':'破蜮失败'):(mode==='won'?'禁忌解除':'触犯禁忌')
     text(paused?'暂停练习':title,240,58,16,mode==='lost'?'#ff8c7e':gold)
     text(s.name+' · '+s.rule.name,240,95,13,white)
     text(s.reason||s.rule.tip,240,126,11,cyan)
     text(s.replay&&!touch()?(tower?'R 再练一次    T 重试本层    B 返回灵异塔':'R 再练一次    T 重试本关    B 返回地图'):'单条练习 · 不计入战绩',240,162,9,dim)
   }else{
   left(paused?'试炼暂停':mode==='won'?'试炼完成':'试炼结束',63,39,14,gold)
   text(s.build+'  /  '+s.name,246,39,9,white)
   if(pages>1)button(342,27,76,23,page?(page===pages-1?'返回总览':'更多招式 ›'):(touch()?'招式明细':'Tab 明细'),true)
   const stats=[['有效伤害',s.total],['平均秒伤',speed],['单次最高',s.peak],['战斗用时',time.toFixed(1)+' 秒']]
   stats.forEach(([name,val],i)=>{
     const x=62+90*i
     text(name,x+43,65,9,dim);text(val,x+43,82,13,i===1?cyan:white)
   })
   if(page)breakdown(s)
   else{
   categories.forEach((name,i)=>{
     const y=109+i*16,n=s.sources[i]
     left(name,63,y,8.5,white)
     box(124,y-2,100,5,blue)
     if(n)box(124,y-2,100*n/s.total,5,colors[i])
     text(n,267,y,9,colors[i],'right')
   })
   box(281,104,1,60,'#36516a')
   ;[['命中',s.hits],['最高连击',p.peak],['击败',s.kills+' / '+s.count],['承受伤害',s.taken+' 心']].forEach(([name,n],i)=>{
     left(name,295,109+i*16,8.5,dim);text(n,413,109+i*16,9,white,'right')
   })
   }
   const prev=s.previous,diff=prev?speed-prev.dps:0
   if(!page&&mode==='lost'&&p.hp===0&&s.reason)text('鬼蜮 · '+s.reason,240,182,9,cyan)
   else text(page&&s.casts?s.armName+' · '+s.cue+'   '+s.casts+' 次   每分钟 '+Math.round(60*s.casts/Math.max(time,.01))+' 次   专武及联动伤害 '+s.armDamage:page?'按实际伤害排序  ·  附加增伤计入触发招式':prev?'同目标上次通关  '+prev.build+'   秒伤 '+prev.dps+'    本场 '+(diff>=0?'+':'')+diff:'',240,182,8.5,prev?cyan:dim)
   }
   const actions=reportActions(paused).map(k=>({resume:'继续',start:paused?'重试':'再来一次',setup:'换目标',loadout:'回配卡',retry:tower?'重试本层':'重试本关',map:tower?'返回灵异塔':'返回地图'})[k])
   const w=360/actions.length
   actions.forEach((name,i)=>button(62+i*w,197,w-5,28,name,false,!i))

 }
 function reportKey(k,mode){
   const paused=mode==='pause'
   if(k==='KeyB'||k==='KeyI')action(shortcut?'map':'loadout')
   else if(k==='KeyT')action(shortcut?'retry':'setup')
   else if(k==='KeyR')action('start')
   else if(mode==='play')return false
   else if(k==='Tab')details()
   else if(k==='Enter'||k==='Space')action(paused?'resume':'start')
   else if(k==='Escape')action(paused?'resume':shortcut?'map':'setup')
   else if(k==='KeyM')return false
   return true
 }
 function reportActions(paused){
   const options=shortcut?['start','retry','map']:['start','setup','loadout']
   return paused?['resume',...options]:options
 }
 function reportTap(x,y,paused){
   if(x>=336&&x<=425&&y>=20&&y<54){details();return}
   if(x<62||x>=422||y<194||y>228)return
   const actions=reportActions(paused)
   action(actions[Math.floor((x-62)*actions.length/360)])
 }
 return {begin,hit,finish,details,draw,choose,tap,hud,report,reportTap,reportKey}
}
})()
