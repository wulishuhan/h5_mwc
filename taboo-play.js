// Shared by live encounters and isolated trials. The game owns mode changes and input.
window.createTabooPlay=function({g,px,arc,oval,wall,walk,spark,pop,sound,cyan,amber,red,white}){
const {PI,atan2,sin,cos,round,max}=Math,TAU=PI*2
function trigger(id,room,event){
 const q=window.caseTaboos[id].room
 if(room.tabooDone||q.room!==room.kind||q.event!==event)return false
 room.tabooDone=true
 return true
}
function threshold(id,boss){
 return boss.tabooDone?0:Math.floor(boss.max*window.caseTaboos[id].hp/100)
}
function begin(run,player,enemy,room){
 if(!run.training)run.tabooStart={x:player.x,y:player.y}
 const f=room?.floor
 const clear=(x,y)=>!wall(x,y,7)&&(f?
   x>=f.l+7&&x<=f.r-7&&y>=f.t+7&&y<=f.b-7&&!f.outside(x,y,7):
   x>=20&&x<=460&&y>=57&&y<=246)
 const exit=f&&f.exits[run.trail.route[room.id]]
 const goal=exit?{x:exit[0],y:exit[1]}:{x:240,y:151}
 enemy.taboo=window.startTaboo(run.chapterId,player,!!room,clear,goal,f?.venue||enemy.venue)
 player.vx=player.vy=player.dash=player.swing=player.stun=0
 player.aftercut=null
 sound(360,55,.65,.13,'triangle')
}
function failure(q,p,cmd){
 const moving=cmd.x||cmd.y,attack=cmd.cut||cmd.shoot
 switch(q.kind){
   case 'quiet':return moving?'还在移动 · 松开方向和斩射一秒':attack?'仍在出招 · 松开斩射并站定一秒':'站定时间不足 · 提前松开方向和斩射'
   case 'hush':return attack?'仍在出招 · 提前松开斩和射':'停手太晚 · 至少提前半秒松开斩射'
   case 'knock':return '只敲了 '+q.index+' 次 · 每次点斩后先松手'
   case 'reply':return q.index?'射已完成 · 松开后再点斩':'先点射，松开后再点斩'
   case 'release':return q.index?'已出刀 · 随后松开斩和射一秒':'先点斩一次，再松开斩和射'
   case 'beat':return q.index?'已经走够 · 接着停满半秒':'先连续走半秒，再停半秒'
   case 'pulse':return '未完成第 '+(q.index+1)+' 步 · '+q.tip
   case 'back':return q.out?'已出圈 · 倒计时结束前回到圈内':'先出红圈，再回到起点'
   case 'follow':return q.progress?'跟灯时间不足 · 最后一秒留在青圈内':'跟丢游灯 · 最后一秒跟紧青圈'
   case 'seal':return Math.hypot(p.x-q.target.x,p.y-q.target.y)<=q.radius?'已入青印 · 松手后重新点斩':'先走到青印内，再点斩'
   case 'walk':return moving&&!p.moving?'撞墙停步 · 沿空处走满半秒':'最后半秒持续移动'
   case 'gaze':return '睁眼时出招 · 看见预告就松开斩射'
   case 'door':return '第三声时朝向不对 · 提前背对红门'
   default:return q.tip
 }
}
function tick(dt,run,enemy,p,cmd,room){
 const rule=enemy.taboo
 walk(p,cmd.x,cmd.y,122,dt)
 if(cmd.x||cmd.y)p.angle=atan2(cmd.y,cmd.x)
 const before=rule.index,lit=rule.lit,open=rule.open
 const result=rule.tick(dt,p,cmd)
 if(rule.kind==='door'&&rule.index!==before)sound(160,40,.24,.19,'triangle')
 else if(lit!==rule.lit||open!==rule.open)sound(470,120,.15,.09,'triangle')
 else if(rule.index!==before){spark(p.x,p.y-8,cyan,6,55);sound(460,680,.1,.04,'triangle')}
 if(result==='live')return
 enemy.taboo=null
 const reason=result==='dead'?failure(rule,p,cmd):null
 if(run.training?.drill){
   run.training.reason=reason
   sound(result==='dead'?190:380,result==='dead'?36:960,.32,.09,'triangle')
   return result==='dead'?'lost':'won'
 }
 if(result==='dead'){
   run.tabooDeath={name:rule.name,tip:reason}
   p.hp=0;p.harmed=true
   spark(p.x,p.y-12,red,32,100);sound(190,36,.6,.16,'triangle')
   return 'lost'
 }else{
   p.immune=max(p.immune,.65);pop(p,'禁忌解除',cyan);sound(380,960,.28,.09,'triangle')
 }
}
function draw(q,player,anim){
 const {kind,x,y,r}=q
 if(q.age!=null)window.paintSceneTaboo(g,q,player)
 const mark=(a,b,size,good)=>{
   const radius=Math.max(2,round(size))
   oval(a,b,radius,radius,good?'#32fbe550':'#ff343b55')
   arc(a,b,radius,0,TAU,good?cyan:red,2)
 }
 if(kind==='lane'){
   g.save();g.translate(x,y);g.rotate(atan2(q.uy,q.ux))
   px(-r*.8,-360,r*1.6,720,'#ff343b48')
   for(const edge of [-r*.8,r*.8])px(edge,-360,2,720,red)
   g.restore()
 }else if(kind==='ring'){
   mark(x,y,r*1.35,true);mark(x,y,r*.6,false)
 }else if(kind==='shadow'){
   const pt=q.ghost||q;mark(pt.x,pt.y,r*.7,false)
 }else if(['back','flee','pulse','frost'].includes(kind)){
   const inward=kind==='pulse'&&q.index===1
   mark(x,y,inward?r*.72:r,inward||kind==='back'&&q.out)
 }
 if(q.target){
   const a=q.target.x,b=q.target.y
   if(q.stream){
     for(let i=0;i<q.stream.length;i+=6){
       const pt=q.stream[i]
       px(pt.x-2,pt.y,5,1,'#77efe69c')
     }
   }
   mark(a,b,q.radius+(kind==='follow'?6:0),true)
   for(let i=0;i<4;i++){
     const h=anim*2+i*PI/2
     px(a+cos(h)*7,b+sin(h)*7,2,2,white)
   }
 }
 const lit=q.safe?cyan:amber
 arc(player.x,player.y,12,0,TAU,'#141020',2)
 if(q.left>0)arc(player.x,player.y,12,-PI/2,TAU*q.left/q.duration-PI/2,lit,2)
}
// Draw the flame above actors so it stays visible when standing on the target.
function flame(q,anim){
 const {x,y}=q.target,b=y-5+sin(anim*6)
 oval(x,b,8,8,'#ffbe4855')
 px(x-4,b-5,9,9,'#231824')
 px(x-3,b-4,7,7,'#fc6541');px(x-2,b-3,5,5,'#ffe28a')
 px(x-1,b-2,3,3,white);px(x-4,b-6,9,2,amber);px(x,b+4,1,4,amber)
}
return {trigger,threshold,begin,tick,draw,flame}
}
