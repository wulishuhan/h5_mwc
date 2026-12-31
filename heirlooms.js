// Boss weapons cast in room-local coordinates. All collision and drawing use
// the same snapshots; switching rooms discards the entire instance.
;(()=>{
 const {PI,cos,sin,atan2,hypot,round,min,max,abs}=Math,T=2*PI
 const cues={cut:'第三刀',shot:'第三发',dash:'闪避落地',parry:'弹反'}
 // Attacks and dashes have their own cadence. Group simultaneous projectile parries.
 window.armTrigger=trigger=>({trigger,cue:cues[trigger],cooldown:trigger==='parry'?.35:.1})
 window.bossArms=[
   ['叩杖两声，扇形鬼火穿透敌阵','#ff854b','shot'],
   ['挥桨引来三场追身冰陨','#7cefff','shot'],
   ['朱砂点地，燃起十字火道','#ff933e','shot'],
   ['双刃交剪，剪口迸裂','#76fba4','dash'],
   ['铜钱往返两次，外圈伤害较低','#ffda68','cut'],
   ['梦眼夹射，首次命中催眠小怪','#c384ff','shot'],
   ['镜花绽放，五瓣飞樱四散','#ff98c8','parry'],
   ['以自身为中心敲出三重钟波','#ffe29a','parry'],
   ['血日升起，八道赤芒向外斩出','#ff6557','cut'],
   ['向前劈出三段逐渐扩大的地震','#feba64','cut'],
   ['六枚冰棱从四周合围猎物','#98ecff','shot'],
   ['横排三座火牢依次爆燃','#ff874a','shot'],
   ['三道宽风刃从身后扫向前方','#72ffdf','dash'],
   ['沙环外弱内强，砂心爆裂','#edc45a','cut'],
   ['冥河贯穿直线，再从两岸合击','#ae9bff','cut'],
   ['在自身与敌人脚下引爆相连双印','#ffa7e6','dash'],
   ['钟响两次，先震十字再斩斜十字','#ffd584','parry'],
   ['八枚鬼牙合咬，夜幕炸开','#b597ff','cut'],
   ['两侧雷道封路，中路追雷贯穿','#73e4ff','shot'],
   ['双环扩散，龙息沿角尖喷发','#ffcb55','cut']
 ].map(([desc,color,trigger],id)=>({name:window.caseIndex[id].weapon,desc,color,...window.armTrigger(trigger)}))

 const point=o=>({x:o.x,y:o.y})
 const step=(o,a,d)=>({x:o.x+d*cos(a),y:o.y+d*sin(a)})
 const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x)
 const dist=(a,b)=>hypot(b.x-a.x,b.y-a.y)
 function createBossArms(){
   let fx=[],now=0,imprint
   function cast(index,player,target,origin){
     const weapon=window.bossArms[index]
     if(!weapon)return
     const p=point(player),q=target?point(target):step(p,player.angle||0,82)
     const h=dist(p,q)>1?angle(p,q):player.angle||0,n=h+PI/2
     const count=new Map(),color=weapon.color
     imprint={index,at:now,h,o:step(p,h,min(44,dist(p,q)))}
     function add(shape,o,delay,power,duration,params){
       fx.push({index,source:weapon.name,shape,o,at:now+delay,power,duration,color,count,falloff:shape==='ring'&&[4,13,21].includes(index),hit:new Set(),...params})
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
         each(2,j=>line(q,PI*(.25+.5*j),320,.04+j*.11,24,24))
         blast(q,62,.23,18)
         break
       case 4:
         ring(p,134,0,24);ring(p,134,.38,25,true)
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
         ring(q,148,.04,24,true);blast(q,61,.42,31)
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
         // Outer sand still tags the whole crowd, but the core rewards close aim.
         const damage=e.falloff&&dist(o,m)>78?Math.round(power*.58):power
         hit(m,damage,a??(angle(o,m)+(e.inward?PI:0)),e.source)
         // The two eyes share one hit counter. Never interrupt a captain or a boss.
         if(e.index===5&&!count&&m.kind==='minion'&&!m.elite&&!m.captain&&m.hp>0){
           m.wind=m.lunge=0
           m.dream=.65;m.stun=max(m.stun||0,m.dream)
         }
         if(!count)spark(m.x,m.y-9,e.color,5,86)
       }
       e.done=shape==='ray'||shape==='blast'||k>=1
     }
     fx=fx.filter(e=>now<e.at+e.duration)
   }
   function draw(g){
     if(imprint&&now-imprint.at<.34){
       const {index,at,h,o}=imprint
       window.caseAct(g,index,o.x,o.y-13,h,(now-at)/.34,0,.63)
     }
     if(!fx.length)return
     g.save()
     const alpha=g.globalAlpha
     for(const e of fx){
       const {o,shape,color,a,len}=e,t=now-e.at,k=max(0,t/e.duration)
       if(t<-.16||k>=1)continue
       g.globalAlpha=alpha*(t<0?(shape==='ring'?.08:.24):shape==='dart'?1:min(1,(1-k)*2))
       g.save()
       g.translate(round(o.x),round(o.y)-9)
       const fxInk=window.combatInk
       if(shape==='ring'){
         const r=e.r*(e.inward?1-k:k)
         if([19,30,34,47].includes(e.index))fxInk.tide(g,r,k,color,e.inward)
         else if([7,40,42].includes(e.index))fxInk.ripple(g,r,k,color)
         else fxInk.wheel(g,r,k,color,e.inward)
       }else if(shape==='blast'){
         fxInk.blast(g,e.r,k,color,t<0)
         if(e.index===22&&t>=0)fxInk.lantern(g,k,color)
       }
       else{
         g.rotate(a)
         if(shape==='dart'){
           if([0,5,23,28,37].includes(e.index))fxInk.wisp(g,k*len,color,k)
           else fxInk.dart(g,k*len,color)
         }
         else fxInk.lance(g,len,k,color,e.bolt,t<0)
       }
       g.restore()
     }
     g.restore()
   }
   return {cast,update,draw}
 }
 window.createBossArms=createBossArms
})()
