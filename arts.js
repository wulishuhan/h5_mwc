// Each cast commits to a position on the first warning frame. The attack
// checks exactly the same footprint once, then only its afterglow remains.
;(()=>{
 const {abs,round,hypot,sin,cos,PI,atan2,min,max}=Math
 const tau=2*PI,white='#fff7d9'
 const inside=(x,y)=>x>=35&&x<=445&&y>=67&&y<=236
 function eyes(b,p,wall){
   const out=[],d=atan2(p.y-b.y,p.x-b.x)
   for(const side of [-1,1]){
     // Favor a clear line on the enemy's flank. Sealed gates fizzle.
     for(const turn of [1.57,2.17,1.04,.46,2.75]){
       const x=round(b.x+cos(d+side*turn)*53),y=round(b.y+sin(d+side*turn)*53)
       if(!inside(x,y)||wall(x,y,7)||hypot(x-p.x,y-p.y)<60)continue
       if(out.some(e=>hypot(e.x-x,e.y-y)<26))continue
       out.push({x,y,a:atan2(p.y-y,p.x-x)})
       break
     }
   }
   return out
 }
 // The second chapter introduces moving and two-part attacks.
 function laterArts(stage){
   const flower=stage===6,bell=stage===7
   const color=flower?'#ff9dcf':bell?'#ffda68':'#ff4253'
   let h,delay
   function reset(){h=null;delay=1.42}
   reset()
   function update(dt,{player:p,enemy:b,shot,hurt,spark,sound,wall}){
     if(!p.hp||!b.hp)return
     if(b.stun>0||b.shift>0){h=null;delay=max(.55,delay);return}
     delay-=dt
     if(!h&&delay<=0){
       const {x,y}=flower?p:b
       const rage=!!b.rage
       const wind=flower?1.15:bell?.95:rage?.89:1.14
       const a=atan2(p.y-y,p.x-x),n=rage?8:6
       const mirror={x:480-x,y:303-y}
       const volley=flower&&hypot(mirror.x-x,mirror.y-y)>68&&!wall(mirror.x,mirror.y,6)
       h={x,y,a,n,mirror,volley,rage,wind,age:0,hit:false,done:false,r:0}
       delay=flower?4.55:bell?4.8:rage?3.4:4.25
       sound(bell?310:490,bell?185:980,.38,.055,'triangle')
     }
     if(!h)return
     const {x,y,n,a,mirror,rage,wind}=h
     h.age+=dt
     const dx=p.x-x,dy=p.y-y,r=hypot(dx,dy),after=h.age-wind
     if(after<0)return
     if(!h.done){
       h.done=true
       if(flower){
         if(r<=25||hypot(p.x-mirror.x,p.y-mirror.y)<=25)hurt()
         for(const o of [h,mirror])spark(o.x,o.y-6,color,19,80)
         if(h.volley)for(const j of [-1,0,1])shot(mirror,atan2(y-mirror.y,x-mirror.x)+j*.21,100,false)
       }else if(bell){
         sound(510,390,.78,.08)
         sound(1030,790,.52,.05)
       }else{
         // Use the nearest locked beam, including its thin tip at the origin.
         const delta=atan2(dy,dx)-a
         const j=round(delta*n/tau)
         if(abs(sin(delta-j*tau/n)*r)<=8)hurt()
         spark(x,y-10,color,24,111)
       }
       sound(0,0,.17,.065,'noise')
     }
     if(bell){
       h.r=190*after
       if(!h.hit&&abs(h.r-r)<=7){
         h.hit=true
         hurt()
       }
       if(h.r>460)h=null
     }else if(!flower&&rage){
       if(after>=.42){
         for(let i=0;i<n;i++)shot(h,a+(i+.5)*tau/n,92,false)
         sound(600,120,.23,.06,'triangle')
         h=null
       }
     }else if(after>.27)h=null
   }
   function draw(g,t){
     if(!h)return
     const {x,y,a,n,age,wind,done,rage}=h,k=min(1,age/wind)
     function px(u,v,w,l,c){g.fillStyle=c;g.fillRect(round(u),round(v),w,l)}
     function ring(X,Y,r,c,width=1){
       const count=max(12,Math.ceil(tau*r))
       for(let i=0;i<count;i++){
         const d=i*tau/count,u=X+r*cos(d),v=Y+r*sin(d)
         if(inside(u,v))px(u,v,width,width,c)
       }
     }
     g.save()
     g.beginPath();g.rect(32,64,416,175);g.clip()
     const light=k>.8?white:color
     if(flower){
       if(done)g.globalAlpha=max(0,1-(age-wind)/.27)
       for(const o of [h,h.mirror]){
         for(let j=-25;j<=25;j++){
           const w=round(Math.sqrt(625-j*j))
           px(o.x-w,o.y+j,2*w+1,1,done?'#ffb4daa3':'#ff498737')
         }
         ring(o.x,o.y,25,light)
         ring(o.x,o.y,25*(1-k),white)
         for(let i=0;i<5;i++){
           const d=t*.7+i*tau/5
           ring(o.x+cos(d)*13,o.y+sin(d)*13,7,color)
         }
       }
       if(h.volley){
         const m=h.mirror,d=atan2(y-m.y,x-m.x)
         for(let u=6;u<55;u+=5)for(const j of [-1,0,1])px(m.x+u*cos(d+j*.21),m.y+u*sin(d+j*.21),2,2,white)
       }
     }else if(bell){
       if(!done){
         ring(x,y,54*(1-k),light,2)
         for(let i=0;i<16;i++){
           const d=tau*i/16
           for(let j=15;j<57;j+=5)px(x+j*cos(d),y+j*sin(d),2,2,color)
         }
       }else{
         ring(x,y,h.r+6,color,2)
         ring(x,y,h.r,white,2)
         ring(x,y,max(0,h.r-6),color,2)
       }
     }else{
       for(let i=0;i<n;i++){
         g.save();g.translate(round(x),round(y));g.rotate(a+tau*i/n)
         px(0,-8,465,17,done?'#ff334bbf':'#ed153038')
         for(const d of [-1,1])px(0,d*8,465,1,light)
         px(0,0,465,1,done?white:'#c62442')
         for(let j=0;j<460;j+=21)px(j+16*k,-2,3,5,color)
         if(rage&&done){
           g.rotate(PI/n)
           for(let j=12;j<76;j+=6)px(j,0,2,2,white)
         }
         g.restore()
       }
     }
     g.restore()
   }
   return {update,draw,reset}
 }
 window.createArts=function(stage){
   if(stage>=6&&stage<=8)return laterArts(stage)
   const color=['#97ff8e','#ffbf51','#f490ff'][stage-3]
   const wind=stage===4?1.32:1.12
   const period=stage===5?4.9:4.2
   let cast,delay
   function reset(){cast=null;delay=1.45}
   reset()
   function update(dt,{player:p,enemy:b,shot,hurt,spark,sound,wall}){
     if(!color||!b.hp||!p.hp)return
     if(b.shift>0||b.stun>0){
       cast=null
       delay=max(delay,.48)
       return
     }
     delay-=dt
     if(!cast&&delay<=0){
       const {x,y}=stage===4?b:p
       cast={x:round(x),y:round(y),elapsed:0,done:false,gates:stage===5?eyes(b,p,wall):null}
       delay=period
       sound(stage===4?140:550,stage===4?70:990,.35,.05,'triangle')
     }
     if(!cast)return
     const h=cast,dx=p.x-h.x,dy=p.y-h.y
     h.elapsed+=dt
     if(!h.done&&h.elapsed>=wind){
       h.done=true
       if(stage===3){
         for(const s of [-1,1])for(let i=-66;i<=66;i+=11){
           if(inside(h.x+i,h.y+s*i))spark(h.x+i,h.y+s*i,color,3,83,-PI/2)
         }
         if(abs(dx)+abs(dy)<=142&&abs(abs(dx)-abs(dy))<=16)hurt()
       }else if(stage===4){
         for(let j=0;j<36;j++){
           const a=tau*j/36,x=h.x+63*cos(a),y=h.y+63*sin(a)
           if(inside(x,y))spark(x,y,color,4,85,a)
         }
         const r=hypot(dx,dy)
         if(r>=39&&r<=87)hurt()
       }else for(const gate of h.gates){
         for(const k of [-1,0,1])shot(gate,gate.a+k*.24,94,false)
         spark(gate.x,gate.y-10,color,9,70)
       }
       sound(0,0,.18,.078,'noise')
     }
     if(h.elapsed>=wind+.26)cast=null
   }
   function draw(g,t){
     if(!cast)return
     const {x,y,elapsed,done,gates}=cast,k=min(1,elapsed/wind)
     const bright=k>.8?white:color
     function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
     g.save()
     g.beginPath();g.rect(32,64,416,175);g.clip()
     if(done)g.globalAlpha=max(0,1-(elapsed-wind)/.26)
     if(stage===3){
       g.translate(x,y)
       g.rotate(PI/4)
       for(let i=0;i<2;i++){
         g.rotate(PI/2)
         px(-100,-11,200,22,done?'#d3ffacbf':'#8fff822e')
         for(const s of [-1,1]){
           px(-100,s*11,200,1,bright)
           px(-100,s*11*(1-k),200,1,white)
           for(let m=20;m<100;m+=16){
             px(s*m,-9,1,19,'#95ed8977')
             px(s*m-1,-9,3,2,color);px(s*m-1,8,3,2,color)
           }
         }
       }
     }else if(stage===4){
       // Split the sandstone ring into pixel-aligned scan lines.
       for(let j=-87;j<=87;j++){
         const outer=round(Math.sqrt(87**2-j*j)),inner=round(Math.sqrt(max(0,39**2-j*j)))
         for(const s of [-1,1]){
           px(x+(s<0?-outer:inner),y+j,outer-inner,1,done?'#ffac48cb':'#ffbb403d')
           px(x+s*outer,y+j,1,1,color)
           if(inner)px(x+s*inner,y+j,1,1,color)
         }
       }
       for(let i=0;i<108;i++){
         const a=tau*i/108+t*.17,r=39+48*k
         px(x+r*cos(a),y+r*sin(a),2,2,bright)
         if(i%9===0)for(let j=-3;j<=3;j++)px(x+63*cos(a)+j,y+63*sin(a)+abs(j)-4,1,9-2*abs(j),bright)
       }
     }else for(const gate of gates){
       const X=gate.x,Y=gate.y-11
       for(let i=12;i<hypot(x-X,y-gate.y);i+=6)px(X+cos(gate.a)*i,Y+sin(gate.a)*i,2,1,bright)
       for(let j=-12;j<=12;j++){
         const h=round((1-(j/12)**2)*(2+6*k))
         px(X+j,Y-h,1,h*2+1,'#271137')
         for(const s of [-1,1])px(X+j,Y+s*h,1,1,bright)
       }
       for(let j=-3;j<=3;j++)px(X+j,Y-4+abs(j),1,9-2*abs(j),j?color:white)
     }
     g.restore()
   }
   return {update,draw,reset}
 }
})()

// One-shot, self-contained half-health patterns. All coordinates are locked
// on entry. Preview, hit checks and impact traces share the same geometry.
;(()=>{
 const {PI,cos,sin,round,abs,hypot,atan2,max,min,sqrt}=Math,tau=2*PI
 const names=['鬼门双扇','三叠寒星','炉心十字','万竹成阵','星砂回旋','幽门对渡','五瓣镜华','暮鼓晨钟','赤日八荒']
 const colors=['#ff7758','#68e6ff','#ff8b32','#94fd7b','#ffcc58','#d48eff','#ff8cbc','#ffe480','#ff3854']
 window.createFury=function(stage){
   const events=[],c=colors[stage]
   let time=0,end=0
   function add(at,zones,shots=[]){
     events.push({at,zones,shots,fired:false})
     end=max(end,at+.32)
   }
   function lock(p,b,wall){
     const d=atan2(p.y-b.y,p.x-b.x)
     const circle=(x,y,r,inner=0)=>({x,y,r,inner})
     const strip=(x,y,a,w)=>({x,y,a,w})
     const beam=(o,a,v)=>({x:o.x,y:o.y,a,v})
     const list=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
     switch(stage){
       case 0:
         // A second, staggered volley passes through the first fan's gaps.
         for(let j=0;j<2;j++)add(.88+j*.78,[],list(5-j,k=>beam(b,d+(k-2+j*.5)*.31,114)))
         break
       case 1:
         add(.98,[circle(p.x,p.y,24)])
         add(1.79,[-1,1].map(s=>circle(p.x+54*s,p.y,32)))
         break
       case 2:
         add(.95,[strip(p.x,p.y,PI/2,20)])
         add(1.81,[strip(p.x,p.y,0,20)])
         break
       case 3:
         add(1.23,list(7,k=>strip(p.x+(k-3)*77,p.y,PI/4,10)))
         break
       case 4:
         for(let j=0;j<3;j++)add(.94+j*.47,[],list(5,k=>beam(b,d+tau*(k/5+j/15),88+j*8)))
         break
       case 5:
         // Parallel streams flow in opposite directions through alternate lanes.
         for(const side of [1,-1]){
           const src=[]
           for(let y=79+(side===1?0:22);y<=229;y+=44){
             const x=side===1?36:444
             if(!wall(x,y,3))src.push(beam({x,y},side===1?0:PI,122))
           }
           add(side===1?.92:1.52,[],src)
         }
         break
       case 6:
         add(1.04,list(5,k=>circle(p.x+48*cos(k*tau/5),p.y+48*sin(k*tau/5),26)))
         add(1.94,[circle(p.x,p.y,32)])
         break
       case 7:
         add(1,[circle(p.x,p.y,43)])
         add(1.94,[circle(p.x,p.y,104,43)])
         break
       case 8:
         add(1.05,list(4,k=>strip(p.x,p.y,d+k*PI/4,6)))
         add(1.9,[],list(8,k=>beam(b,d+(k+.5)*PI/4,112)))
         break
     }
   }
   function update(dt,{player:p,enemy:b,shot,hurt,spark,sound,wall}){
     if(!events.length){
       lock(p,b,wall)
       sound(215,650,.43,.055,'triangle')
     }
     time+=dt
     for(const e of events){
       if(e.fired||time<e.at)continue
       e.fired=true
       const hit=e.zones.some(z=>{
         const x=p.x-z.x,y=p.y-z.y
         if(z.w)return abs(y*cos(z.a)-x*sin(z.a))<=z.w
         const r=hypot(x,y)
         return r>=z.inner&&r<=z.r
       })
       for(const z of e.zones)spark(z.x,z.y-4,c,9,87)
       for(const s of e.shots)shot(s,s.a,s.v,false)
       sound(e.shots.length?490:170,80,.21,.075,'triangle')
       if(hit)hurt()
     }
     return time>=end
   }
   function draw(g,t){
     if(!events.length)return
     g.save()
     g.beginPath();g.rect(32,64,416,175);g.clip()
     function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
     for(const e of events){
       const left=e.at-time
       // Delay the next warning until the player can read the current one.
       if(left<-.25||left>(e===events[0]?1.25:.8))continue
       const k=max(0,min(1,1-left/.95))
       const edge=k>.8?'#fffdeb':c,fill=c+(e.fired?'9e':'36')
       g.globalAlpha=e.fired?max(0,1+left*4):left>1?.52:1
       for(const z of e.zones){
         const {x,y,w,r,inner}=z
         if(w){
           g.save();g.translate(round(x),round(y));g.rotate(z.a)
           box(-470,-w,940,2*w+1,fill)
           for(const side of [-1,1]){
             box(-470,side*w,940,1,edge)
             for(let j=-462;j<460;j+=14)box(j,side*w*(1-k),6,1,c)
           }
           g.restore()
         }else{
           for(let j=-r;j<=r;j++){
             const outer=round(sqrt(r*r-j*j)),hole=round(sqrt(max(0,inner*inner-j*j)))
             for(const side of [-1,1]){
               box(x+(side===1?hole:-outer),y+j,outer-hole,1,fill)
               box(x+side*outer,y+j,1,1,edge)
               if(hole)box(x+side*hole,y+j,1,1,edge)
             }
           }
           const rad=r-(r-inner)*k
           for(let j=0;j<80;j++)box(x+rad*cos(j*tau/80),y+rad*sin(j*tau/80),1,1,'#fff5b8')
         }
       }
       for(const s of e.shots){
         g.save();g.translate(round(s.x),round(s.y)-11);g.rotate(s.a)
         const length=stage===5?409:133
         for(let j=10;j<length;j+=6){
           const x=s.x+j*cos(s.a),y=s.y+j*sin(s.a)
           if(x<32||x>448||y<64||y>239)break
           box(j,-1,3,2,j<length*k?edge:c+'88')
           if((j-10)%42===0){
             for(let q=1;q<5;q++)for(const sign of [-1,1])box(j-q,sign*q,2,1,c)
           }
         }
         g.restore()
       }
     }
     g.restore()
   }
   return {name:names[stage],update,draw}
 }
})()
