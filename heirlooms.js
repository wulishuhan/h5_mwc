// Boss weapons cast in room-local coordinates. All collision and drawing use
// the same snapshots; switching rooms discards the entire instance.
;(()=>{
 const {PI,cos,sin,atan2,hypot,round,min,max,abs}=Math,T=2*PI
 const cues={cut:'第三刀',shot:'第三发',dash:'闪避落地',parry:'弹反'}
 // Attacks and dashes have their own cadence. Group simultaneous projectile parries.
 window.armTrigger=trigger=>({trigger,cue:cues[trigger],cooldown:trigger==='parry'?.35:.1})
 window.bossArms=[
   ['鬼门火铳','两轮扇形鬼火穿透敌阵','#ff854b','shot'],
   ['雪葬弩','三连冰陨追踪敌人落下','#7cefff','shot'],
   ['炼魂炉炮','炮弹落地炸开十字火道','#ff933e','shot'],
   ['剪命竹剪','两道竹刃交叉剪向敌人','#76fba4','dash'],
   ['埋骨砂轮','金沙环飞出，再向刀心收拢','#ffda68','cut'],
   ['魇瞳弓','双瞳从敌人左右夹射鬼火','#c384ff','shot'],
   ['血镜团扇','镜花绽放，五瓣飞樱四散','#ff98c8','parry'],
   ['丧钟槌','以自身为中心敲出三重钟波','#ffe29a','parry'],
   ['吞日鬼刀','血日升起，八道赤芒向外斩出','#ff6557','cut'],
   ['开坟斧','向前劈出三段逐渐扩大的地震','#feba64','cut'],
   ['狐嫁冰弩','六枚冰棱从四周合围猎物','#98ecff','shot'],
   ['烬骨炮','横排三座火牢依次爆燃','#ff874a','shot'],
   ['刈魂镰','三刃掠过，钩镰反扫身后','#72ffdf','dash'],
   ['饿鬼轮','远处沙环向敌人收缩，砂心爆裂','#edc45a','cut'],
   ['引魂枪','冥河贯穿直线，再从两岸合击','#ae9bff','cut'],
   ['替身双刃','在自身与敌人脚下引爆相连双印','#ffa7e6','dash'],
   ['百手降魔杵','铜阵先震十字，再斩斜十字','#ffd584','parry'],
   ['镇狱戟','八方魔刃向内合斩，夜幕炸开','#b597ff','cut'],
   ['天狗雷铳','两侧雷道封路，中路追雷贯穿','#73e4ff','shot'],
   ['阴河龙骨枪','双环扩散，龙息沿枪尖喷发','#ffcb55','cut']
 ].map(([name,desc,color,trigger])=>({name,desc,color,...window.armTrigger(trigger)}))

 const point=o=>({x:o.x,y:o.y})
 const step=(o,a,d)=>({x:o.x+d*cos(a),y:o.y+d*sin(a)})
 const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x)
 const dist=(a,b)=>hypot(b.x-a.x,b.y-a.y)
 function createBossArms(){
   let fx=[],now=0
   function cast(index,player,target,origin){
     const weapon=window.bossArms[index]
     if(!weapon)return
     const p=point(player),q=target?point(target):step(p,player.angle||0,82)
     const h=dist(p,q)>1?angle(p,q):player.angle||0,n=h+PI/2
     const count=new Map(),color=weapon.color
     function add(shape,o,delay,power,duration,params){
       fx.push({source:weapon.name,shape,o,at:now+delay,power,duration,color,count,hit:new Set(),...params})
     }
     const blast=(o,r,d,power,track)=>add('blast',o,d,power,.22,{r,track})
     const ring=(o,r,d,power,inward=false)=>add('ring',o,d,power,.39,{r,inward})
     const ray=(o,a,len,d,power,w=13,bolt=false)=>add('ray',o,d,power,.18,{a,len,w,bolt})
     const line=(o,a,len,d,power,w)=>ray(step(o,a,-len/2),a,len,d,power,w)
     const dart=(o,a,len,d,power)=>add('dart',o,d,power,len/410,{a,len})
     const each=(k,f)=>{for(let j=0;j<k;j++)f(j)}
     const reach=max(182,dist(p,q)+45)
     if(index>=20)window.castLostArm(index,{p,q,h,n,reach,target,origin,step,angle,dist,blast,ring,ray,line,dart,each})
     else switch(index){
       case 0:
         each(2,j=>each(5,i=>dart(p,h+(i-2)*(.29-j*.1),reach,j*.17,16)))
         break
       case 1:
         each(3,j=>blast(point(q),34,.13+j*.18,16,target))
         break
       case 2:
         blast(q,39,.1,25)
         each(2,j=>line(q,j*PI/2,260,.19,14))
         break
       case 3:
         each(2,j=>line(q,PI*(.25+.5*j),320,.08+j*.14,26))
         break
       case 4:
         ring(p,155,0,24);ring(p,155,.38,25,true)
         break
       case 5:
         for(const s of [-1,1]){
           const eye=step(q,n,94*s)
           each(3,j=>dart(eye,angle(eye,q)+(j-1)*.22,192,j*.09,16))
         }
         break
       case 6:
         blast(q,48,.12,22)
         each(5,j=>dart(q,h+T*j/5,123,.14,16))
         break
       case 7:
         each(3,j=>ring(p,105+j*34,j*.14,16))
         break
       case 8:
         each(8,j=>ray(p,h+j*PI/4,reach,.09+(j%2)*.12,20,11))
         break
       case 9:
         each(3,j=>blast(step(p,h,32+51*j),38+j*14,.06+j*.13,26))
         break
       case 10:
         each(6,j=>{
           const a=h+j*T/6
           dart(step(q,a,114),a+PI,148,.05*(j%3),17)
         })
         break
       case 11:
         each(3,j=>blast(step(q,0,48*(j-1)),53,.08+j*.14,19))
         break
       case 12:
         each(3,j=>ray(step(p,n,(j-1)*38),h,reach,.06+j*.08,j===1?36:24,21))
         line(step(p,h,-34),n,176,.26,26,32)
         break
       case 13:
         ring(q,168,.04,24,true);blast(q,61,.42,31)
         break
       case 14:
         ray(p,h,reach,.07,31,25)
         for(const s of [-1,1])each(4,j=>dart(step(step(p,h,reach*j/4),n,s*64),-n+2*h+(s<0?PI:0),100,.21,14))
         break
       case 15:
         blast(p,62,.07,21);blast(q,62,.07,21)
         ray(p,h,dist(p,q)+12,.17,24,16)
         break
       case 16:
         each(4,j=>line(q,j*PI/4,286,.09+.22*(j%2),17))
         break
       case 17:
         each(8,j=>{
           const a=h+j*PI/4
           ray(step(q,a,136),a+PI,131,.05+j*.038,18,10)
         })
         blast(q,58,.44,22)
         break
       case 18:
         for(const s of [-1,1])ray(step(p,n,43*s),h,reach,.06,23,17,true)
         ray(p,h,reach,.19,40,17,true)
         break
       case 19:
         ring(p,70,0,18);ring(p,132,.1,18)
         each(5,j=>dart(p,h+(j-2)*.16,reach,.23,20))
         break
     }
     if(fx.length>40)fx.splice(0,fx.length-40)
   }
   function update(dt,{targets,hit,spark,sound}){
     now+=dt
     let sounded=false
     const enemies=targets()
     for(const e of fx){
       const t=now-e.at
       if(e.track?.hp>0&&!e.started)e.o=point(e.track)
       if(t<0||e.done)continue
       const {shape,o,power,a,len,duration}=e
       if(!e.started){
         e.started=true
         if(!sounded){
           const heavy=shape==='blast'||shape==='ring'
           sound(heavy?230:980,heavy?48:210,.15,.042,'triangle')
           sounded=true
         }
       }
       const k=min(1,t/duration),prev=max(0,(t-dt)/duration)
       for(const m of enemies){
         // A dense volley should not multiply item procs for every pellet.
         const count=e.count.get(m)||0
         if(count>=3||e.hit.has(m)||m.hp<=0||m.shift||m.lift>12)continue
         const pad=m.size>1?15:10
         if(shape==='blast'){
           if(dist(o,m)>e.r+pad)continue
         }else if(shape==='ring'){
           const r=dist(o,m),r0=e.r*(e.inward?1-prev:prev),r1=e.r*(e.inward?1-k:k)
           if(r<min(r0,r1)-pad-5||r>max(r0,r1)+pad+5)continue
         }else{
           const x=m.x-o.x,y=m.y-o.y
           const proj=x*cos(a)+y*sin(a),side=abs(y*cos(a)-x*sin(a))
           const moving=shape==='dart'
           if(side>(moving?5:e.w)+pad||proj<(moving?prev*len:0)-pad||proj>(moving?k*len:len)+pad)continue
         }
         e.hit.add(m);e.count.set(m,count+1)
         hit(m,power,a??(angle(o,m)+(e.inward?PI:0)),e.source)
         if(!count)spark(m.x,m.y-9,e.color,5,86)
       }
       e.done=shape==='ray'||shape==='blast'||k>=1
     }
     fx=fx.filter(e=>now<e.at+e.duration)
   }
   function draw(g){
     if(!fx.length)return
     g.save()
     const alpha=g.globalAlpha
     for(const e of fx){
       const {o,shape,color,a,len}=e,t=now-e.at,k=max(0,t/e.duration)
       if(t<-.16||k>=1)continue
       const light='#fffee3'
       g.globalAlpha=alpha*(t<0?.32:shape==='dart'?1:min(1,(1-k)*2))
       g.save()
       g.translate(round(o.x),round(o.y)-9)
       function box(x,y,w,h,c){
         g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
       }
       if(shape==='ring'||shape==='blast'){
         const r=shape==='ring'?e.r*(e.inward?1-k:k):e.r*(t<0?1:.35+.65*k)
         const steps=min(90,max(24,round(r*.8)))
         for(let j=0;j<steps;j++){
           const h=T*j/steps
           box(r*cos(h),r*sin(h),j%4?2:4,2,j%4?color:light)
         }
         if(shape==='blast'){
           const y=t<0?t*420:0
           box(-2,y-18,5,18,color);box(-1,y-12,2,14,light)
           for(let j=0;j<6;j++)box(r*cos(j*T/6)-2,r*sin(j*T/6)-3,4,7,color)
         }
       }else{
         g.rotate(a)
         if(shape==='dart'){
           const x=k*len
           box(x-18,-1,17,2,color)
           box(x-9,-3,8,6,color)
           box(x-6,-1,7,2,light)
         }else{
           for(let j=0;j<len;j+=7){
             const y=e.bolt?sin(j*8+now*60)*5:0
             box(j,y-2,7,4,color)
             if(t>=0)box(j,y,7,1,light)
             if(j%21===0)box(j,y-4,2,8,color)
           }
         }
       }
       g.restore()
     }
     g.restore()
   }
   return {cast,update,draw}
 }
 window.createBossArms=createBossArms
})()
