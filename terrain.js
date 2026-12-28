// Courtyard traps lock their footprints before striking. All positions are world pixels.
;(()=>{
 const {abs,hypot,min,max,round,cos,sin,PI}=Math
 const themes=[
   ['#6ee7ff','惊雷 · 引敌入圈'],
   ['#b4f7ff','落冰 · 离开雪印'],
   ['#ff894a','火道 · 横移躲避'],
   ['#b8f469','竹刃 · 避开斜线'],
   ['#ffce66','流沙 · 圆心安全'],
   ['#cb96ff','幽潮 · 上下躲避'],
   ['#ff9fcb','双花 · 避开花印'],
   ['#ffdc92','钟鸣 · 躲进环间'],
   ['#ff596f','血阵 · 斜向撤离']
 ]
 const warning=1.3,fade=.3,interval=4.8
 // Pressure plates can be baited by either side. Their timers are combat time.
 window.createSpikes=function(stage){
   const positions=[[[181,151],[299,151]],[[240,108],[240,194]],[[180,151],[240,151],[300,151]]]
   const plates=positions[stage%3].map(([x,y])=>({x,y,delay:0,rearm:0}))
   function update(dt,{player,mobs,hurt,hit}){
     for(const p of plates){
       const on=a=>abs(a.x-p.x)<=19&&abs(a.y-p.y)<=15
       if(p.rearm>0){p.rearm=max(0,p.rearm-dt);continue}
       if(p.delay<=0){
         if(on(player)||mobs.some(on))p.delay=.78
         continue
       }
       p.delay-=dt
       if(p.delay>0)continue
       p.rearm=3.4
       if(on(player))hurt()
       for(const m of mobs)if(on(m))hit(m,42)
     }
   }
   function draw(g){
     for(const p of plates){
       const up=p.rearm>3.13,alarm=p.delay>0
       g.save();g.translate(p.x,p.y)
       g.fillStyle='#0b1121';g.fillRect(-20,-16,41,33)
       g.fillStyle=up?'#ffcd70':alarm?'#ff6254':p.rearm?'#454352':'#c48c55'
       g.fillRect(-19,-15,39,31)
       g.fillStyle=alarm?'#672a32':'#293044';g.fillRect(-17,-13,35,27)
       for(const x of [-12,-4,4,12])for(const y of [-8,0,8]){
         g.fillStyle='#080d19';g.fillRect(x-3,y-2,7,5)
         const h=up?14:3
         for(let j=0;j<h;j++){
           const w=round(2*(1-j/h))
           g.fillStyle=up?'#fff2cf':alarm?'#ff8f5c':'#79869b'
           g.fillRect(x-w,y-j,w*2+1,1)
         }
       }
       if(alarm){g.fillStyle='#fff4c1';g.fillRect(-19,14,round(39*(1-p.delay/.78)),2)}
       g.restore()
     }
   }
   return {draw,update}
 }
 window.createFireVents=function(room,stage){
   const f=room.floor,vents=[]
   const count=room.kind==='trap'||room.kind==='elite'?4:2
   const vertical=f.h>400
   for(let j=0;j<count;j++){
     const d=j%2?1:-1,near=j<2
     const X=240+d*(vertical?(near?63:138):(near?128:231))
     const Y=151+d*(vertical?(near?102:-153):(near?-47:72))
     for(const [x,y] of [[X,Y],[X,302-Y],[X+d*55,Y],[X-d*55,Y],[240+d*135,151-d*60]]){
       if(f.outside(x,y,32)||room.layout.some(([a,b])=>hypot(a-x,b-y)<40))continue
       if([...f.wind,...vents].some(p=>hypot(p.x-x,p.y-y)<80))continue
       vents.push({x,y,clock:-1-j*.78-(stage%3)*.3,hit:new Set()})
       break
     }
   }
   function update(dt,{player,mobs,hurt,hit}){
     for(const v of vents){
       v.clock+=dt
       if(v.clock>=4.8){v.clock-=4.8;v.hit.clear()}
       if(v.clock<1.1||v.clock>=2)continue
       for(const a of [player,...mobs]){
         if(hypot(a.x-v.x,a.y-v.y)>28||v.hit.has(a)||!a.hp)continue
         v.hit.add(a)
         if(a===player)hurt()
         else hit(a,46)
       }
     }
   }
   function draw(g){
     for(const {x,y,clock:t} of vents){
       const hot=t>=1.1&&t<2,warn=t>=0&&t<1.1
       g.save();g.translate(x,y)
       g.fillStyle='#10121e';g.fillRect(-15,-8,30,16)
       g.fillStyle=hot?'#ffb543':warn?'#e44b22':'#813529'
       for(let j=-12;j<=12;j+=4)g.fillRect(j,-6,2,12)
       if(hot||warn){
         g.beginPath();g.arc(0,0,28,0,PI*2)
         g.fillStyle=hot?'#ff562e80':'#fa39223d';g.fill()
         g.lineWidth=2;g.strokeStyle=hot?'#ffcf62':'#fd6034';g.stroke()
         if(warn){
           g.beginPath();g.arc(0,0,25,-PI/2,PI*2*t/1.1-PI/2)
           g.strokeStyle='#ffe0a0';g.stroke()
         }else for(let j=-4;j<=4;j++){
           const h=round((34-abs(j)*4+9*sin(t*23+j*4))*min(1,(2-t)*9))
           for(let k=0;k<h;k+=2){
             const X=round(j*5+sin(t*12+k*.15+j)*k*.13),Y=round(9*cos(j*2)-k)
             g.fillStyle=k>h*.72?'#fc4421':k>h*.32?'#ff8b21':'#ffec83'
             g.fillRect(X-2,Y,k>h*.7?3:5,3)
           }
         }
       }
       g.restore()
     }
   }
   return {vents,update,draw}
 }
 window.createTerrain=function(stage,room,originX,floor){
   const [color,hint]=themes[stage]
   const left=floor?floor.l+70:originX+126,right=floor?.r??originX+448,top=floor?.t??64,bottom=floor?.b??239
   let wait=1.1,cycle=room,zones=[]
   function lock(player,mobs){
     // Lightning marks the nearest pursuer. Other traps aim at the hero's last position.
     const dist=m=>hypot(m.x-player.x,m.y-player.y)
     const target=stage===0?mobs.reduce((a,b)=>dist(a)<dist(b)?a:b):player
     const x=round(max(left+22,min(right-22,target.x))),y=round(target.y)
     const side=cycle++%2?1:-1
     const ring=(X,Y,r,inner=0)=>zones.push({x:X,y:Y,r,inner})
     const lane=(X,Y,dx,dy,w)=>zones.push({x:X,y:Y,dx,dy,w})
     switch(stage){
       case 0:ring(x,y,30);break
       case 1:ring(x,y,34);break
       case 2:lane(x,y,0,1,16);break
       case 3:lane(x,y,side*.8,.6,11);break
       case 4:ring(x,y,58,33);break
       case 5:lane(x,y,1,0,13);break
       case 6:ring(x,y,26);ring(x+(x<originX+286?65:-65),303-y,26);break
       case 7:ring(x,y,38,23);ring(x,y,85,70);break
       case 8:lane(x,y,0,1,12);lane(x,y,1,0,12);break
     }
   }
   function exposed(p){
     if(p.x<left||p.x>right||p.y<top||p.y>bottom)return false
     return zones.some(z=>{
       const x=p.x-z.x,y=p.y-z.y
       if(z.w)return abs(x*z.dy-y*z.dx)<=z.w
       const d=hypot(x,y)
       return d>=z.inner&&d<=z.r
     })
   }
   function update(dt,{player,mobs,hurt,hit}){
     if(!mobs.length){zones=[];wait=1.1;return}
     wait-=dt
     if(!zones.length&&wait<=0){
       lock(player,mobs)
       wait=warning
     }else if(wait<=0&&wait+dt>0){
       if(exposed(player))hurt()
       // Damage can remove a mob from the live array. Overlapping zones hit once.
       for(const m of mobs.slice())if(exposed(m))hit(m,32)
     }else if(wait<=-fade){
       zones=[]
       wait+=interval-warning
     }
   }
   function draw(g){
     if(!zones.length)return
     const flash=wait<=0,progress=flash?1:1-wait/warning
     const fill=color+(flash?'aa':progress>.75?'59':'30')
     const edge=flash?'#fff9e8':color
     function rect(x,y,w,h,c){
       g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
     }
     g.save()
     g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip()
     if(flash)g.globalAlpha=max(0,1+wait/fade)
     for(const z of zones){
       const {x,y,r,inner,dx,dy,w}=z
       if(w){
         // Scan along the major axis to keep both diagonal edges pixel sharp.
         const horizontal=abs(dx)>dy
         const half=round(w/(horizontal?abs(dx):dy))
         for(let i=horizontal?left:top;i<=(horizontal?right:bottom);i++){
           const middle=horizontal?y+(i-x)*dy/dx:x+(i-y)*dx/dy
           function strip(offset,size,c){
             if(horizontal)rect(i,middle+offset,1,size,c)
             else rect(middle+offset,i,size,1,c)
           }
           strip(-half,half*2+1,fill)
           for(const d of [-1,1]){
             strip(d*half,1,edge)
             if((i+round(progress*40))%12<7)strip(d*half*(1-progress),1,'#fff6da')
           }
         }
       }else{
         for(let j=-r;j<=r;j++){
           const a=round(Math.sqrt(r*r-j*j)),b=abs(j)<inner?round(Math.sqrt(inner*inner-j*j)):0
           if(b){rect(x-a,y+j,a-b,1,fill);rect(x+b,y+j,a-b,1,fill)}
           else rect(x-a,y+j,2*a+1,1,fill)
         }
         const n=Math.ceil(2*PI*r)
         for(let i=0;i<n;i++){
           const a=i*2*PI/n-PI/2,X=cos(a),Y=sin(a)
           rect(x+X*r,y+Y*r,2,2,i<=progress*n?'#fff6da':edge)
           if(inner)rect(x+X*inner,y+Y*inner,1,1,edge)
         }
         if(!inner){
           const petals=stage===6?5:stage===1?6:4
           for(let k=0;k<petals;k++){
             const a=k*2*PI/petals-PI/2
             for(let j=5;j<r-5;j++){
               const X=x+j*cos(a),Y=y+j*sin(a)
               if(stage===6){
                 const width=4*sin((j-5)*PI/(r-11))
                 for(const d of [-1,1])rect(X+d*width*sin(a),Y-d*width*cos(a),2,2,edge)
               }else{
                 rect(X,Y,2,2,edge)
                 if(stage===1&&j>=15&&j<=21){
                   for(const d of [-1,1])rect(X+d*(j-15)*sin(a),Y-d*(j-15)*cos(a),2,2,edge)
                 }
               }
             }
           }
         }
       }
     }
     g.restore()
   }
   return {update,draw,hint}
 }
})()
