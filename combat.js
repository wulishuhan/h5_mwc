// Lantern burst. Positions are in arena coordinates until the HUD pass.
;(()=>{
 const {PI,round,sin,cos}=Math
 const radius=88,life=.42,buttonX=375,buttonY=169
 const gains={cut:10,finisher:15,shot:5,parry:16,reflect:9}
 const gold='#ffcd73',light='#fff5c8',teal='#7fefdf',ink='#091626'

 // Recoil is visual only. The feet, AI and attack telegraphs stay in world space.
 window.drawFoe=function(g,a,time){
   if(a.localFoe)window.caseFoes.draw(g,a,time)
   else if(a.role==='w')window.shadowDraw(g,a,time)
   else if(a.role)window.drawRaider(g,a,time)
   else window.drawMinion(g,a,time)
   if(a.dream>0){
     const x=round(a.x),y=round(a.y-32+sin(time*6))
     g.fillStyle='#d4aaff'
     for(let j=-5;j<=5;j++)g.fillRect(x+j,y-round(j*j*.09),1,2)
     for(let j=-1;j<=1;j++)g.fillRect(x+j*3,y+1,1,2)
   }
   if(a.hit||a.wind||a.captain||a.role==='w')return
   const x=round(a.x),y=round(a.y-18)
   if(a.caseId===2){
     // Folded paper masks with vermilion cheeks.
     g.fillStyle='#f5dfae';g.fillRect(x-5,y-6,11,9)
     g.fillStyle='#2c1b27';g.fillRect(x-3,y-3,2,1);g.fillRect(x+2,y-3,2,1)
     g.fillStyle='#b42e27';g.fillRect(x-4,y,2,2);g.fillRect(x+3,y,2,2)
   }else if(a.caseId===5){
     g.fillStyle='#dbc8fa';g.fillRect(x-5,y-4,11,4)
     g.fillStyle='#603961';g.fillRect(x-4,y-2,3,1);g.fillRect(x+2,y-2,3,1)
     g.fillStyle='#b095eb';g.fillRect(x+5,y-1,2,6+round(sin(time*4)))
   }else if(a.caseId===10){
     g.fillStyle='#a31b34';g.fillRect(x-6,y-6,13,5)
     g.fillStyle=gold;g.fillRect(x-6,y-2,13,1)
     g.fillStyle='#ee4650';g.fillRect(x-7,y-3,2,9+round(sin(time*5)))
   }
 }
 window.drawRecoil=function(g,a,time){
   const v=a.reaction
   if(!v||!a.hit)return window.drawFoe(g,a,time)
   const f=1-a.hit,punch=Math.sin(Math.min(1,(f+.11)*1.62)*Math.PI)
   const kick=punch-.23*Math.sin(Math.max(0,f-.56)*Math.PI/.44)
   const scale=v.blocked ? .32 : a.elite ? .58 : 1
   const power=(v.heavy?1.4:v.shot ? .62 : 1)*scale
   const tilt=kick*power,dx=cos(v.heading),dy=sin(v.heading)
   g.save()
   g.translate(a.x+round(tilt*dx*3),a.y+round(tilt*(dy*3-(v.heavy?4:1))))
   g.rotate(dx*tilt*.3)
   const squash=.19*Math.max(0,1-f*5)*power
   g.scale(1+squash,1-squash)
   g.translate(-a.x,-a.y)
   window.drawFoe(g,a,time)
   g.restore()
   if(v.blocked){
     const x=a.x+cos(a.angle)*15,y=a.y-8+sin(a.angle)*15
     window.combatInk.flare(g,x,y,12*a.hit,teal)
   }
 }
 // Draw the actual victim until the two halves of the paper shell burn away.
 // Its hit box is gone. Only travel() and the swept pack check drive impacts.
 function unravel(g,a,f,d,lift,alpha){
   const X=round(a.x+a.dx*d),Y=round(a.y+a.dy*d)
   const delay=a.pack ? .46 : .17,k=Math.max(0,(f-delay)/(1-delay))
   const burn=k*k,side=a.dx<0?-1:1
   const c=a.color
   g.globalAlpha=alpha*(1-f)*.55
   g.fillStyle=ink;g.fillRect(X-7,Y+9,15,3)
   g.save();g.translate(X,Y-lift)
   if(k<.82){
     g.globalAlpha=alpha*Math.min(1,1.45-1.8*k)
     g.save()
     g.rotate(side*(a.thrown?3.8:1.1)*f)
     const size=1-burn*.7
     g.scale(size,size)
     a.body.hit=f<.085?.9:0
     if(k===0)window.drawFoe(g,a.body,a.time)
     else for(const s of [-1,1]){
       g.save()
       g.translate(s*side*k*9,s*k*8)
       g.beginPath();g.moveTo(-32,side*11);g.lineTo(32,-side*11)
       g.lineTo(32,s*48);g.lineTo(-32,s*48);g.clip()
       window.drawFoe(g,a.body,a.time)
       g.restore()
     }
     if(k<.32){
       g.rotate(-side*.33)
       g.fillStyle=c;g.fillRect(-14,-1,28,3)
       g.fillStyle=light;g.fillRect(-10,0,21,1)
     }
     g.restore()
   }
   g.globalAlpha=alpha*(1-f*f)
   const n=a.elite?14:8
   for(let j=0;j<n;j++){
     const h=j*2.4,r=(5+f*(j%3+1)*8)
     const x=round(cos(h)*r-a.dx*f*13),y=round(sin(h)*r-f*11+burn*13)
     const paper=j%3===0,w=paper?3:2
     g.fillStyle=ink;g.fillRect(x-1,y-1,w+2,paper?7:4)
     g.fillStyle=paper?light:c;g.fillRect(x,y,w,paper?5:2)
     if(paper){g.fillStyle='#b63730';g.fillRect(x+1,y,1,3);g.fillRect(x,y+1,2,1)}
   }
   g.restore()
 }
 // A broken mask and coat tumble along the killing blow. Coordinates are feet.
 window.createKillRush=function(){
   const fallen=[],life=.32
   // Group finishing blows over a rolling window, including staggered bursts.
   const recent=[]
   let clock=0,nextAccent=0
   function cleave(){
     while(recent.length&&clock-recent[0]>.18)recent.shift()
     recent.push(clock)
     if(recent.length<3||clock<nextAccent)return false
     recent.length=0;nextAccent=clock+.3
     for(const a of fallen)if(a.age<=.18){
       a.flash=a.age
       a.color=a.elite?gold:teal
     }
     return true
   }
   // Local rectangles form one silhouette before separating into strips.
   const pieces=[
     [-4,-10,8,3],[-5,-7,10,4],[-3,-3,6,2],
     [-7,-1,5,4],[-2,-1,8,4],[-5,3,9,3],[-6,6,4,3],[2,6,4,3]
   ]
   function add(x,y,heading=0,streak=1,elite=false,pack,victim,time=0){
     // Keep live throws even if many enemies fall during a single swing.
     if(fallen.length>=8){
       const i=fallen.findIndex(a=>!a.pack)
       if(i>=0)fallen.splice(i,1)
     }
     const body=victim&&{x:0,y:10,role:victim.role,caseId:victim.caseId,localFoe:victim.localFoe,stage:victim.stage,angle:victim.angle,
       elite,lancer:victim.lancer,captain:victim.captain,wind:0,walk:0,hit:0,moving:false}
     fallen.push({body,time,x,y:y-10,dx:cos(heading),dy:sin(heading),elite,age:0,
       color:elite?gold:streak>=3?teal:({h:'#ff734e',b:'#ffae48',m:'#d687ff',w:'#ff76ad'})[body?.role]||'#ac91eb',
       pack,thrown:!!pack,travel:0,force:pack?92:elite?42:26+Math.min(streak,5)*2})
   }
   function travel(a){return a.force*(1-(1-Math.min(1,a.age/life))**3)}
   function update(dt,wall,collide){
     clock+=dt
     if(!fallen.length)return
     const impacts=[]
     for(const a of fallen){
       a.age+=dt
       if(!a.pack)continue
       const end=travel(a)
       // Sweep the same path that is rendered. Reinforcements aren't part of this throw.
       while(a.travel<end){
         const d=Math.min(end,a.travel+3)
         const x=a.x+a.dx*d,y=a.y+10+a.dy*d
         if(wall(x,y,5)){a.pack=null;break}
         a.travel=d
         const m=a.pack.find(m=>m.hp>0&&(m.x-x)**2+(m.y-y)**2<=17**2)
         if(!m)continue
         impacts.push([m,Math.atan2(a.dy,a.dx)])
         a.flash=a.age;a.pack=null
         break
       }
     }
     // Applying damage can append new fragments and replace the live enemy list.
     for(const [m,h] of impacts)if(m.hp>0)collide(m,h)
     while(fallen.length&&fallen[0].age>=life)fallen.shift()
   }
   function draw(g){
     if(!fallen.length)return
     g.save()
     const alpha=g.globalAlpha
     for(const a of fallen){
       const f=a.age/life,k=Math.max(0,(f-.18)/.82)
       const d=a.thrown?a.travel:travel(a),lift=(a.elite?13:9)*4*f*(1-f)
       g.globalAlpha=alpha
       if(a.pack){
         g.fillStyle=light
         for(const side of [-1,1])for(let j=0;j<16;j+=2){
           const u=d-j
           g.fillRect(round(a.x+a.dx*u-a.dy*side*4),round(a.y+a.dy*u+a.dx*side*4-lift),2,1)
         }
       }
       if(a.flash!=null){
         const s=(a.age-a.flash)/.13
         if(s<1){
           // Three short slashes follow the original impact, never the camera.
           g.globalAlpha=alpha*(1-s)
           for(const side of [-1,0,1]){
             for(let j=0;j<12;j++){
               const reach=(s-.5)*28+j*1.6,spread=side*(2+j*.26)
               const X=round(a.x+a.dx*reach-a.dy*spread),Y=round(a.y+a.dy*reach+a.dx*spread)
               g.fillStyle=side?a.color:light
               g.fillRect(X,Y,2,side?1:2)
             }
           }
         }
       }
       if(a.body){unravel(g,a,f,d,lift,alpha);continue}
       g.globalAlpha=alpha*.9*(1-k*k)
       for(let i=0;i<pieces.length;i++){
         const [u,v,w,h]=pieces[i],spread=(i*7%11-5)*k*2.3
         const along=d+(4-i)*k*3
         const x=round(a.x+u+a.dx*along-a.dy*spread)
         const y=round(a.y+v+a.dy*along+a.dx*spread-lift)
         const width=round(w*(1-k)),height=round(h*(1-k))
         if(!width||!height)continue
         g.fillStyle=ink;g.fillRect(x,y,width,height)
         g.fillStyle=i===1&&f<.24?light:a.color
         g.fillRect(x,y+(i===1?1:0),i===1?width:Math.ceil(width*.55),1)
         if(!i&&a.elite&&k<.55){
           g.fillRect(x-1,y-3,2,4);g.fillRect(x+width-1,y-3,2,4)
         }
       }
     }
     g.restore()
   }
   return {add,cleave,update,draw}
 }

 window.createShockwave=function(){
   const waves=[],duration=.36
   function start(x,y,color=gold){
     if(waves.length===2)waves.shift()
     waves.push({x:round(x),y:round(y),color,phase:(x*.13+y*.17)%6,age:0})
   }
   function update(dt){
     for(const w of waves)w.age+=dt
     while(waves.length&&waves[0].age>=duration)waves.shift()
   }
   function draw(g){
     if(!waves.length)return
     g.save()
     const alpha=g.globalAlpha
     for(const w of waves){
       const f=w.age/duration,k=1-(1-f)**3,r=8+64*k
       function pixel(x,y,c,width=1,height=1){
         g.fillStyle=c
         g.fillRect(w.x+round(x),w.y+round(y),width,height)
       }
       // Leave the floor visible between the widening arcs and fault lines.
       g.globalAlpha=alpha*(1-f)*.82
       for(let i=0;i<7;i++){
         const a=w.phase+i*2*PI/7,dx=cos(a),dy=sin(a)
         for(let j=0;j<25;j++){
           const h=a+j*.019,d=r-(j<8?8-j:0)
           pixel(cos(h)*d,sin(h)*d,j<18?w.color:light,2,1)
         }
         for(let j=6;j<Math.min(r,34+(i%4)*7);j++){
           const bend=3*sin(j*.3+i)+sin(j*.8)
           const x=j*dx-bend*dy,y=j*dy+bend*dx
           pixel(x,y,ink,2,2)
           if(j>r-18||j%11===0)pixel(x,y-1,w.color)
         }
       }
       g.globalAlpha=alpha*Math.min(1,(1-f)*2)
       for(let i=0;i<21;i++){
         const a=w.phase+i*2.4,d=r*(.54+i%6*.085)
         const x=d*cos(a),ground=d*sin(a),y=ground-4*f*(1-f)*(10+i%5*4)
         if(i%3===0){
           pixel(x,ground,'#080d2070',4,1)
           pixel(x,y,ink,4,3)
           pixel(x,y,'#7e8796',3,2)
           pixel(x+1,y,'#c9b397',2,1)
         }else{
           pixel(x-2*cos(a),y-2*sin(a),gold,2,1)
           pixel(x,y,light,1,2)
         }
       }
     }
     g.restore()
   }
   return {start,update,draw}
 }

 window.createBurst=function(){
   let charge=0,time=0,age=life,x,y
   function gain(type){
     charge=Math.min(100,charge+(gains[type]||0))
   }
   function activate(player,targets,bullets,hit){
     if(charge<100)return false
     const near=a=>(a.x-player.x)**2+(a.y-player.y)**2<=radius**2
     // A kill can start the next wave. Only strike enemies present at release.
     const foes=targets.filter(a=>a.hp>0&&!a.shift&&!(a.lift>12)&&near(a))
     const before=bullets.length
     for(let i=before-1;i>=0;i--){
       const b=bullets[i]
       if(!b.good&&!b.dead&&near(b))bullets.splice(i,1)
     }
     if(!foes.length&&before===bullets.length)return false
     charge=0;age=0;x=player.x;y=player.y-11
     for(const a of foes)hit(a,52)
     return true
   }
   function update(dt){time+=dt;age+=dt}
   function draw(g){
     if(age>=life)return
     const f=age/life,r=radius-(radius-16)*(1-f)**4
     g.save()
     g.globalAlpha=Math.min(1,(1-f)*2)
     // Broken gold rim with eight curling tongues of light.
     for(let i=0;i<8;i++){
       const a=i*PI/4+f*.5
       for(let j=0;j<48;j++){
         const h=a+j*.015,d=r-(1-j/48)**2*11
         g.fillStyle=j<18?teal:j<39?gold:light
         const w=j<28?2:3
         g.fillRect(round(x+d*cos(h))-1,round(y+d*sin(h))-1,w,w)
       }
     }
     for(let i=0;i<32;i++){
       const a=i*2.4,d=r*(.36+i%7*.11),X=round(x+d*cos(a)),Y=round(y+d*sin(a)-16*f)
       g.fillStyle=i%3?gold:teal
       g.fillRect(X,Y,2,3)
       if(i%4===0){g.fillStyle=light;g.fillRect(X-2,Y+1,6,1);g.fillRect(X,Y-2,1,7)}
     }
     g.restore()
   }
   function contains(x,y){return (x-buttonX)**2+(y-buttonY)**2<=22**2}
   function hud(u,touch){
     const full=charge===100,color=full?gold:teal
     u.save()
     u.textBaseline='middle';u.textAlign='center'
     if(touch){
       u.translate(buttonX,buttonY);u.scale(1.15,1.15)
       u.beginPath();u.arc(0,0,15,0,2*PI)
       u.fillStyle=full?'#a73920ed':'#091626bd';u.fill()
       u.lineWidth=2;u.strokeStyle='#617581';u.stroke()
       u.beginPath();u.arc(0,0,15,-PI/2,-PI/2+charge*PI/50)
       u.strokeStyle=color;u.stroke()
       u.fillStyle=full?light:'#c1d6dd';u.font='bold 11px "Microsoft YaHei",sans-serif'
       u.fillText('爆',0,0)
     }else{
       u.translate(122,16)
       u.fillStyle=full?'#8a301fee':ink;u.fillRect(-27,-9,54,19)
       u.fillStyle=full?light:'#c1d6dd';u.font='bold 8px "Microsoft YaHei",sans-serif'
       u.fillText('E  灯爆',0,-2)
       u.fillStyle='#354052';u.fillRect(-25,5,50,3)
       u.fillStyle=color;u.fillRect(-25,5,charge/2,3)
     }
     if(full){
       u.globalAlpha=.7+.3*sin(time*6)
       u.fillStyle=light
       for(const d of [-1,1]){
         const a=d*(touch?15:21)
         u.fillRect(a-2,-2,5,1);u.fillRect(a,-4,1,5)
       }
     }
     u.restore()
   }
   return {gain,activate,update,draw,hud,contains,get ready(){return charge===100}}
 }
})()
