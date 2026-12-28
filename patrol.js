// Night patrols lock each warning to the ground. A new wave discards the
// previous warning, so it can never detonate under a fresh group of enemies.
;(()=>{
 const {PI,abs,hypot,cos,sin,atan2,round,min,max}=Math
 const tau=2*PI,white='#fff6d8'
 function plan(waves,hint,color,pattern){
   return {waves,hint,create(wave){
     const wind=1.22-wave*.1
     let delay=.44,cast=0,marks=[],fired=false
     function update(dt,{player,shot,hurt}){
       delay-=dt
       if(delay>0)return
       if(!marks.length){
         marks=pattern(player,wave,cast++)
         fired=false
       }
       if(!fired&&delay<=-wind){
         fired=true
         let hit=false
         for(const m of marks){
           if(m.angles){
             for(const a of m.angles)shot(m,a,83+wave*6,false)
             continue
           }
           const dx=player.x-m.x,dy=player.y-m.y
           const d=m.angle==null?abs(hypot(dx,dy)-m.radius):abs(dy*cos(m.angle)-dx*sin(m.angle))
           if(d<=m.width)hit=true
         }
         // Intersecting marks deal only one hit, even at the exact center.
         if(hit)hurt()
       }
       if(delay<=-wind-.23){marks=[];delay=3.2-wave*.25}
     }
     function draw(g){
       if(!marks.length)return
       const k=min(1,-delay/wind),edge=k>.8?white:color
       g.save()
       g.beginPath();g.rect(32,64,416,175);g.clip()
       if(fired)g.globalAlpha=max(0,1+(delay+wind)/.23)
       for(const m of marks){
         g.save()
         g.translate(m.x,m.y)
         if(m.angles){
           // Dotted spokes preview the actual flight directions.
           for(const a of m.angles){
             g.fillStyle=edge
             for(let r=12;r<=48;r+=6)g.fillRect(round(cos(a)*r)-1,round(sin(a)*r)-1,2,2)
           }
           g.fillStyle=color
           g.fillRect(-3,-3,6,6)
           ring(g,11,edge)
           ring(g,10-6*k,white)
         }else if(m.angle!=null){
           g.rotate(m.angle)
           g.fillStyle=color+(fired?'b0':'36')
           g.fillRect(-460,-m.width,920,m.width*2)
           for(const side of [-1,1]){
             g.fillStyle=edge
             g.fillRect(-460,side*m.width,920,1)
             g.fillStyle=white
             g.fillRect(-460,side*m.width*(1-k),920,1)
           }
         }else{
           const {radius:r,width:w}=m
           ring(g,r||w/2,color+(fired?'c0':'40'),r?2*w:w)
           ring(g,r+w,edge)
           if(r)ring(g,r-w,edge)
           ring(g,r+w*(1-k),white,2)
         }
         g.restore()
       }
       g.restore()
     }
     return {update,draw}
   }}
 }
 function ring(g,r,color,width=1){
   g.strokeStyle=color;g.lineWidth=width
   g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
 }
 window.patrolPlans={
   2:plan(['sl','gsc','sllc'],'熔火锁定脚下，横竖交替','#ff8349',({x,y},wave,cast)=>
     [{x,y,angle:(wave+cast)%2*PI/2,width:10+wave*2}]),
   4:plan(['ss','llc','gslsc'],'日轮放出砂弹，迎面挥刀弹反','#ffd35f',({x,y},wave)=>{
     const aim=atan2(y-151,x-240),n=4+wave*2
     return [{x:240,y:151,angles:Array.from({length:n},(_,i)=>aim+tau*i/n)}]
   }),
   5:plan(['sgc','slc','llcc'],'幽门对射，上下避开箭流','#bb92ff',({y},wave)=>{
     const lane=min(212,max(91,y)),spread=wave===1?[0]:wave===2?[-18,18]:[-24,0,24]
     return [40,440].flatMap(x=>spread.map(d=>({x,y:lane+d,angles:[x===40?0:PI]})))
   }),
   6:plan(['ssl','gcc','ssllc'],'镜花成双，避开两处花印','#ff98d8',({x,y},wave)=>{
     const bloom=(x,y)=>({x,y,radius:0,width:17+wave*3})
     return [bloom(x,y),bloom(480-x,303-y)]
   }),
   7:plan(['gll','sslc','lclc'],'钟声落在金环上，向内或向外躲','#ffda79',({x,y},wave)=>
     [{x:240,y:151,radius:max(24,hypot(x-240,y-151)),width:8+wave*2}]),
   8:plan(['slc','llgc','glscc'],'暗芒交叉，沿横向或纵向离开','#ff5868',({x,y},wave)=>
     [-1,1].map(side=>({x,y,angle:side*PI/4,width:6+wave})))
 }
})()
