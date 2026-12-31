// Enemy positions are feet. Keep the same eleven-pixel lift as ordinary bolts.
;(()=>{
 const {sin,cos,abs,min,max,round}=Math
 const ink='#111326',gold='#ffc464',sun='#fffada',orange='#fe6736'
 const teal='#58ffde',jade='#178c98',indigo='#6447ae'
 window.drawGun=function(g,id,x,y,d,t,tint){
   g.save();g.translate(round(x),round(y));g.rotate(d)
   if(cos(d)<0)g.scale(1,-1)
   const px=(x,y,w,h,c)=>{g.fillStyle=tint&&(c===gold||c===teal||c===orange)?tint:c;g.fillRect(x,y,w,h)}
   if(id==='storm'){
     px(0,-4,20,10,ink);px(1,-3,17,7,indigo);px(4,3,5,4,gold)
     for(const s of [-1,1]){
       px(12,s*4-2,23,5,ink);px(13,s*4-1,20,3,'#4188cd')
       px(16,s*4,17,1,teal);px(28,s*4-1,2,3,sun)
     }
     px(10,-5,6,11,ink);px(11,-4,4,9,gold)
     px(13,-2,13,5,jade);px(14,-1,12+round(5*sin(t*12)),3,teal)
     px(14,0,12,1,sun)
   }else if(id==='rifle'){
     px(0,-3,16,8,ink);px(1,-2,14,6,'#8a3728');px(3,-1,10,2,orange)
     px(9,-5,25,8,ink);px(10,-4,23,5,'#435575');px(11,-4,22,1,sun)
     for(const i of [11,16,27,31]){
       px(i,-5,3,8,ink);px(i,-4,2,6,gold);px(i,-4,2,2,sun)
     }
     px(19,-3,7,2,orange);px(20,-3,3+round(sin(t*12)),1,sun)
     px(7,-6,4,3,gold);px(12,3,5,2,'#be5039')
   }else{
     for(const s of [-1,1])for(let j=0;j<=15;j++){
       const v=s*j,q=round(21-j*j*.046)
       px(6+round(j*.28),v,2,1,sun)
       px(q-3,v,7,1,ink);px(q-2,v,5,1,j>11?indigo:jade)
       px(q,v,2,1,j%6===0?gold:teal)
       if(j===12){px(q-1,v-1,4,3,gold);px(q,v,2,1,indigo)}
     }
     px(0,-3,24,7,ink);px(2,-2,20,5,indigo)
     px(6,-2,2,5,gold);px(16,-3,3,7,gold)
     px(7,0,20,1,sun);px(24,-1,3,3,teal);px(27,0,2,1,sun)
   }
   g.restore()
 }
 // Intersect the whole segment so a fast projectile cannot hop over a target.
 function along(o,m,len,wall){
   if(m.hp<=0||m.shift>0||m.lift>12)return Infinity
   const x=m.x-o.x,y=m.y-o.y,r=m.kind==='boss'?17*(m.size||1):13
   const d=x*o.dx+y*o.dy,side=abs(y*o.dx-x*o.dy)
   if(side>=r||d<0&&!o.dist)return Infinity
   // The edge can enter the segment one tick before the target's centre.
   const half=Math.sqrt(r*r-side*side)
   if(d+half<0||d-half>len)return Infinity
   if(d>len&&flight(o,d,wall)<d)return Infinity
   return max(0,d-half)
 }
 function flight(o,len,wall){
   for(let n=0;n<len;n+=3){
     const at=min(n+3,len)
     if(wall(o.x+o.dx*at,o.y+o.dy*at,2))return n
   }
   return len
 }
 window.createRanged=function(){
   let pending=[],arrows=[],rays=[],marks=[],chime=0
   function fire(id,p,a){
     if(id==='rifle')pending.push({rifle:true,x:p.x,y:p.y,a,wait:0})
     else if(id==='crossbow')for(let i=0;i<3;i++)
       pending.push({p,a,wait:i*.065,wave:i})
   }
   function update(dt,{targets,hit,spark,sound,wall,release}){
     chime-=dt
     if(marks.length)marks=marks.filter(m=>(m.age+=dt)<.14)
     function strike(m,power,a,id){
       const hp=m.hp
       hit(m,power,a,id)
       if(m.hp>=hp)return
       const rifle=id==='rifle'
       marks.push({x:m.x,y:m.y,a,rifle,age:0})
       if(chime>0)return
       chime=.05
       if(rifle)sound(265,58,.115,.065,'triangle')
       else sound(1480,680,.065,.032,'sine')
     }
     for(const r of rays)r.age+=dt
     rays=rays.filter(r=>r.age<.15)
     for(const s of pending){
       s.wait-=dt
       if(s.wait>0)continue
       release?.(s.a,s.wave||0)
       if(s.rifle){
         const {x,y,a}=s,dx=cos(a),dy=sin(a)
         const ray={x,y,a,dx,dy,age:0}
         ray.len=flight(ray,860,wall)
         rays.push(ray)
         sound(174,38,.24,.14,'triangle');sound(0,0,.14,.1,'noise',1850)
         const muzzle=min(ray.len,29)
         spark(x+dx*muzzle,y+dy*muzzle-11,gold,9,146,a)
         if(ray.len<860)spark(x+dx*ray.len,y+dy*ray.len-11,orange,5,76,a+Math.PI)
         // Resolve a frozen line-up. Killing the first enemy may spawn a new wave.
         const line=targets().map(m=>({m,d:along(ray,m,ray.len,wall)})).filter(v=>v.d<=ray.len)
         line.sort((a,b)=>a.d-b.d)
         for(const {m} of line)strike(m,46,a,'rifle')
       }else{
         const {p,a,wave}=s
         sound(1040+wave*210,330,.105,.046,'triangle')
         const dx=cos(a),dy=sin(a),muzzle=flight({x:p.x,y:p.y,dx,dy},23,wall)
         spark(p.x+dx*muzzle,p.y+dy*muzzle-11,teal,3,65,a)
         for(const sign of wave?[-1,1]:[0]){
           const h=a+sign*wave*.145
           arrows.push({x:p.x,y:p.y,a:h,dx:cos(h),dy:sin(h),wave,dist:0})
         }
       }
     }
     pending=pending.filter(o=>o.wait>0)
     arrows=arrows.filter(o=>{
       const advance=dt*446+(o.dist?0:18),len=flight(o,advance,wall)
       let closest=null,d=len
       for(const m of targets()){
         const v=along(o,m,len,wall)
         if(v<=d){closest=m;d=v}
       }
       if(closest){strike(closest,o.wave?9:16,o.a,'crossbow');return false}
       o.x+=o.dx*len;o.y+=o.dy*len;o.dist+=len
       if(len<advance){spark(o.x,o.y-11,teal,3,54,o.a+Math.PI);return false}
       return o.dist<820
     })
   }
   function draw(g){
     for(const r of rays){
       const k=1-r.age/.15
       g.save();g.translate(round(r.x),round(r.y)-11);g.rotate(r.a)
       g.globalAlpha*=k
       const len=round(r.len)
       g.fillStyle=orange;g.fillRect(0,-4,len,8)
       g.fillStyle=gold;g.fillRect(0,-2,len,4)
       g.fillStyle=sun;g.fillRect(0,-1,len,2)
       for(let n=38;n<len-10;n+=32){
         const y=round((1-k)*9+4)
         g.fillStyle=gold;g.fillRect(n,-y,10,1);g.fillRect(n-6,y,5,1)
       }
       for(let j=0;j<12*k&&32+j<len;j++){
         const h=round((12*k-j)*.75)
         g.fillStyle=j<6?sun:gold;g.fillRect(32+j,-h,1,1+h*2)
       }
       g.restore()
     }
     for(const m of marks){
       const t=m.age/.14
       g.save();g.translate(round(m.x),round(m.y)-11);g.rotate(m.a)
       g.globalAlpha*=1-t
       if(m.rifle){
         // A gold exit flare on each enemy in the line.
         const x=round(3+16*t)
         for(const s of [-1,1]){
           g.fillStyle=gold;g.fillRect(x,round(s*(4+7*t)),8,2)
           g.fillStyle=sun;g.fillRect(x-3,round(s*(2+4*t)),13,1)
         }
       }else{
         // Fold the paper fletching back on impact.
         const x=round(-12-7*t),y=round(2+6*t)
         g.fillStyle=sun;g.fillRect(-11,0,12,1)
         for(const s of [-1,1]){
           g.fillStyle=jade;g.fillRect(x-2,s*y-1,6,3)
           g.fillStyle=teal;g.fillRect(x,s*y,5,1)
         }
       }
       g.restore()
     }
     for(const b of arrows){
       g.save();g.translate(round(b.x),round(b.y)-11);g.rotate(b.a)
       g.fillStyle=indigo;g.fillRect(-16,-2,9,5)
       g.fillStyle=gold;g.fillRect(-14,-1,4,3)
       g.fillStyle=teal;g.fillRect(-13,-1,12,3)
       g.fillStyle=sun;g.fillRect(-12,0,13,1);g.fillRect(-4,-2,2,5)
       g.restore()
     }
   }
   return {fire,update,draw}
 }
})()
