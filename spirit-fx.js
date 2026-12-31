// One instance per room. Only direct actions and credited kills can emit effects.
;(()=>{
 const {PI,cos,sin,hypot,atan2,min,max}=Math,T=2*PI
 const ice='#72ffed',sun='#ffce65',rose='#ff819d',lilac='#c9a2ff'
 const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x)
 function step(p,h,r){return {x:p.x+cos(h)*r,y:p.y+sin(h)*r}}
 window.createSpiritFX=function({powers,levels=new Map(),targets,hit,blocked,wall,move,progress={}}){
   const rank=k=>levels.get(k)||(powers.has(k)?1:0)
   function blades(p,visit){
     const n=rank('orbit')
     for(let i=0;i<(n===3?8:2*n);i++){
       const outer=i>=4,h=(outer?-4:5)*clock+T*i/(n===1?2:4),r=outer?71:43
       visit(step(p,h,r),h,r,outer)
     }
   }
   const effects=[],bladeCD=new WeakMap()
   let clock=0
   function emit(kind,p,life,extra={}){
     if(effects.length>=40)return
     effects.push({kind,x:p.x,y:p.y,h:p.angle,life,age:0,...extra})
   }
   function closest(p,r,skip){
     let best
     for(const b of targets()){
       const d=dist(p,b)
       if(b.hp>0&&d<r&&!skip?.has(b)&&!blocked(p,b)){best=b;r=d}
     }
     return best
   }
   function slash(p,scale){
     if(rank('echo'))emit('echo',p,.4,{scale,spin:p.combo===3})
     if(rank('echo')===3)emit('echo',p,.4,{age:-.16,scale,spin:p.combo===3})
     if(p.combo===3){
       const waves=Number(rank('刃')===3)+Number(rank('wave')>0)+Number(rank('wave')===3)
       for(let i=0;i<waves;i++)emit('wave',p,.36,{age:-i*.15,scale:min(2.3,scale+(rank('wave')>1?.2:0)),seen:new Set()})
     }
     if(rank('edge'))for(const d of rank('edge')===3?[-.38,0,.38]:[0])
       emit('edge',p,.46,{h:p.angle+d,scale:scale*(rank('edge')>1?1.3:1),seen:new Set()})
   }
   function volley(p){
     if(!powers.has('arc'))return
     let from=p
     const chain=new Set()
     for(let j=0;j<2+2*rank('arc');j++){
       const b=closest(from,j?94:180,chain)
       if(!b)break
       chain.add(b)
       emit('arc',from,.22,{to:{x:b.x,y:b.y}})
       hit(b,10,angle(from,b),'灵息')
       from=b
     }
   }
   // Only a direct split projectile can jump. A jump cannot produce another bolt.
   function jump(b){
     if(!rank('fork')||!rank('arc')||clock<nextJump)return
     const to=closest(b,110,new Set([b]))
     if(!to)return
     nextJump=clock+.14
     emit('arc',b,.22,{to:{x:to.x,y:to.y}})
     hit(to,9,angle(b,to),'引雷弹')
   }
   let nextJump=0
   function land(p,start){
     if(powers.has('vortex'))emit('wind',p,.48,{lit:!!rank('trail'),seen:new Set()})
     if(powers.has('trail'))emit('fire',start,rank('trail')>1?1.55:1.05,{h:angle(start,p),length:dist(start,p),next:0})
   }
   function slay(b,source){
     if(source==='引魂火')return
     if(rank('soul')){
       const available=9-effects.filter(e=>e.kind==='soul').length
       for(let i=0;i<min(rank('soul'),available);i++)emit('soul',b,1.25,{age:-.085*i,h:-PI/2})
     }
     if(source==='葬花'||!powers.has('bloom'))return
     progress.bloomKills=(progress.bloomKills||0)+1
     if(progress.bloomKills>=6-rank('bloom')){
       progress.bloomKills=0
       const target=closest(b,150)||b
       emit('flower',target,.56)
       if(rank('bloom')===3)for(const side of [-1,1]){
         const bud=step(target,angle(b,target)+side*PI/2,62)
         if(!wall(bud.x,bud.y,4))emit('flower',bud,.56,{age:-.13})
       }
     }
   }
   function update(dt,p){
     clock+=dt
     if(rank('疾')===3&&p.moving&&Math.floor(clock*15)!==Math.floor((clock-dt)*15))emit('mist',p,.22)
     if(powers.has('orbit')){
       const points=[]
       blades(p,o=>points.push(o))
       for(const b of targets()){
         if(bladeCD.get(b)>clock)continue
         if(points.some(o=>dist(o,b)<17)&&!blocked(p,b)){
           bladeCD.set(b,clock+(rank('orbit')===1?.38:.23))
           hit(b,rank('soul')?12:8,angle(p,b),rank('soul')?'焰月':'鬼手')
         }
       }
     }
     for(let i=effects.length-1;i>=0;i--){
       const e=effects[i],age=e.age+=dt
       if(age>=e.life){effects.splice(i,1);continue}
       if(age<0||e.kind==='arc'||e.kind==='mist')continue
       if(e.kind==='soul'){
         if(age<.1)continue
         const b=closest(e,185)
         if(!b)continue
         e.h=angle(e,b)
         if(dist(e,b)<12){e.age=e.life;hit(b,12,e.h,'引魂火')}
         else Object.assign(e,step(e,e.h,248*dt))
         continue
       }
       if(e.kind==='edge'){
         Object.assign(e,step(e,e.h,340*dt))
         if(wall(e.x,e.y,2)){effects.splice(i,1);continue}
       }
       if(e.kind==='echo'||e.kind==='flower'){
         if(e.fired||age<(e.kind==='echo'?.21:.24))continue
         e.fired=true
       }
       if(e.kind==='fire'){
         if(age<e.next)continue
         e.next=age+.24
       }
       for(const b of targets()){
         if(e.seen?.has(b))continue
         const d=dist(e,b),h=angle(e,b)
         if(e.kind==='wind'){
           if(d>18&&d<(rank('vortex')>1?134:98)&&b.kind==='minion'&&!b.elite&&!b.captain&&!blocked(e,b))
             move(b,-cos(h)*dt*155,-sin(h)*dt*155)
           if(e.lit&&age>=.24&&d<=68&&!e.seen.has(b)&&!blocked(e,b)){
             e.seen.add(b)
             hit(b,13,h,'冥火旋涡')
           }
           if(rank('vortex')===3&&age>=.39&&age-dt<.39&&d<76&&!blocked(e,b))hit(b,16,h,'风葬')
           continue
         }
         if(e.kind==='fire'){
           const along=max(0,min(e.length,d*cos(h-e.h)))
           if(dist(step(e,e.h,along),b)<(rank('trail')===3?36:20)&&!blocked(step(e,e.h,along),b))hit(b,5,h,'踏雾')
           continue
         }
         if(e.kind==='edge'&&d>16*e.scale)continue
         if(e.kind==='wave'&&d>12+age/e.life*88*e.scale)continue
         if(e.kind==='flower'&&d>56)continue
         if(e.kind==='echo'&&(d>60*e.scale||!e.spin&&cos(h-e.h)<.13))continue
         if(blocked(e,b))continue
         e.seen?.add(b)
         const [power,name]={edge:[rank('edge')>1?10:7,'斩灯'],wave:[14,'斩邪'],flower:[19,'葬花'],echo:[(e.spin?13:8)+(rank('echo')>1?4:0),'借影']}[e.kind]
         hit(b,power,e.kind==='edge'?e.h:h,name)
       }
     }
   }
   function draw(g,p){
     g.save()
     g.translate(0,-10)
     g.globalCompositeOperation='lighter'
     function stroke(x,y,h,r,span,c,w){
       g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,h-span,h);g.stroke()
     }
     function crescent(x,y,h,r,span,c){
       for(let i=0;i<5;i++)stroke(x,y,h-i*span/5,r,span/5+.02,c+['ff','ce','99','66','32'][i],3.6-i*.65)
       stroke(x,y,h,r+1,span*.45,'#fffacb',1)
     }
     function flame(x,y,k,c){
       g.fillStyle=c+'48';g.fillRect(x-4,y-5-k,8,8+k)
       g.fillStyle=c;g.fillRect(x-2,y-3-k,4,6+k)
       g.fillStyle='#fffacc';g.fillRect(x-1,y-3,2,4)
     }
     blades(p,(o,h,r,outer)=>{
       const c=rank('soul')?'#ff8545':outer?sun:ice
       if(rank('soul'))flame(o.x,o.y,4,sun)
       stroke(p.x,p.y,h+(outer?1:0),r,1,c+'48',2)
       crescent(o.x,o.y,h+(outer?-1.5:1.5),9,3.6,c)
     })
     for(const e of effects){
       if(e.age<0)continue
       const {kind,x,y,h,age,scale}=e,k=age/e.life
       g.globalAlpha=min(1,4*(1-k))
       if(kind==='mist'){
         g.fillStyle=ice+'55';g.fillRect(x-4,y-8,8,15);g.fillRect(x-3,y-14,6,6)
       }else if(kind==='echo'&&age>.12){
         const f=min(1,(age-.12)/.24)
         crescent(x,y,h+(f-.5)*(e.spin?T:3)+1.2,54*scale,e.spin?4.8:2.5,lilac)
       }else if(kind==='wave'){
         for(let j=0;j<6;j++)crescent(x,y,k+j*T/6,12+88*k*scale,.93,sun)
       }else if(kind==='edge'){
         const o=step(e,h,-14*scale)
         crescent(o.x,o.y,h+1,16*scale,2,ice)
       }else if(kind==='wind'){
         if(e.lit)for(let j=0;j<8;j++){
           const o=step(e,k*6+j*T/8,68-44*k);flame(o.x,o.y+6,4,sun)
         }
         for(let j=0;j<3;j++)crescent(x,y,k*6+j*T/3,(90-76*k)*(rank('vortex')>1?1.35:1),1.84,ice)
         if(rank('vortex')===3&&k>.74)stroke(x,y,T,76,T,sun,2)
       }else if(kind==='flower'){
         for(let j=0;j<8;j++){
           const a=j*T/8+k*.6,r=24*min(1,k*2.3)
           g.save();g.translate(x,y);g.rotate(a);g.beginPath()
           g.ellipse(r,0,r+2,6,0,0,T);g.fillStyle=rose+'47';g.fill()
           g.strokeStyle=rose;g.lineWidth=1;g.stroke();g.restore()
         }
       }else if(kind==='soul'){
         for(let j=1;j<=4;j++){
           const o=step(e,h,-j*3)
           g.fillStyle='#ffa63168';g.fillRect(o.x,o.y,5-j,5-j)
         }
         flame(x,y,3,sun)
       }else if(kind==='fire'){
         for(let j=0;j<=e.length;j+=8){
           const o=step(e,h,j)
           flame(o.x,o.y+9,3+3*sin(clock*18+j),ice)
           if(rank('trail')===3)for(const side of [-1,1]){
             const q=step(o,h+PI/2,side*18)
             flame(q.x,q.y+9,2,ice)
           }
         }
       }else if(kind==='arc'){
         g.beginPath();g.moveTo(x,y)
         for(let j=1;j<=9;j++)g.lineTo(x+(e.to.x-x)*j/9+(j<9?sin(j*7+age*47)*6:0),y+(e.to.y-y)*j/9+(j<9?cos(j*9+age*53)*6:0))
         g.lineWidth=4;g.strokeStyle=lilac+'55';g.stroke()
         g.lineWidth=1.3;g.strokeStyle='#e9eaff';g.stroke()
       }
     }
     g.restore()
   }
   return {slash,volley,land,slay,update,draw,jump}
 }
})()
