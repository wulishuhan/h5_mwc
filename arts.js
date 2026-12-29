// Each cast commits to a position on the first warning frame. The attack
// checks exactly the same footprint once, then only its afterglow remains.
;(()=>{
 const {abs,round,hypot,sin,cos,PI,atan2,min,max,sqrt}=Math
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
         if(r<=25||hypot(p.x-mirror.x,p.y-mirror.y)<=25)hurt(1,0,'镜花 · 避开脚下和对侧的花印')
         for(const o of [h,mirror])spark(o.x,o.y-6,color,19,80)
         if(h.volley)for(const j of [-1,0,1])shot(mirror,atan2(y-mirror.y,x-mirror.x)+j*.21,100,false)
       }else if(bell){
         sound(510,390,.78,.08)
         sound(1030,790,.52,.05)
       }else{
         // Use the nearest locked beam, including its thin tip at the origin.
         const delta=atan2(dy,dx)-a
         const j=round(delta*n/tau)
         if(abs(sin(delta-j*tau/n)*r)<=8)hurt(1,0,'蚀光 · 站到两道射线之间')
         spark(x,y-10,color,24,111)
       }
       sound(0,0,.17,.065,'noise')
     }
     if(bell){
       h.r=190*after
       if(!h.hit&&abs(h.r-r)<=7){
         h.hit=true
         hurt(1,0,'钟波 · 朝扩散的波纹闪避穿过')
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
         if(abs(dx)+abs(dy)<=142&&abs(abs(dx)-abs(dy))<=16)hurt(1,0,'竹刃 · 走出交叉斜线')
       }else if(stage===4){
         for(let j=0;j<36;j++){
           const a=tau*j/36,x=h.x+63*cos(a),y=h.y+63*sin(a)
           if(inside(x,y))spark(x,y,color,4,85,a)
         }
         const r=hypot(dx,dy)
         if(r>=39&&r<=87)hurt(1,0,'沙环 · 退到外圈或靠近圆心')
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
// One-shot, self-contained phase patterns. All coordinates are locked
// on entry. Preview, hit checks and impact traces share the same geometry.
 const names=['鬼门双扇','三叠寒星','炉心十字','万竹成阵','星砂回旋','幽门对渡','五瓣镜华','暮鼓晨钟','赤日八荒']
 const colors=['#ff7758','#68e6ff','#ff8b32','#94fd7b','#ffcc58','#d48eff','#ff8cbc','#ffe480','#ff3854']
 const finishers=[
   ['青竹剪','先避斜剪，再离直线'],['流砂葬','砂环向内，向外突围'],
   ['魇瞳围猎','离开紫线或迎击鬼火'],['镜花双生','避开双镜，弹回飞花'],
   ['断魂三响','两短一长，听钟换向'],['日蚀天倾','站入环隙，再避赤芒']
 ]
 window.createFury=function(stage,final=false){
   const events=[],c=colors[stage]
   let time=0,end=0,arena=false
   function add(at,zones,shots=[]){
     events.push({at,zones,shots,fired:false})
     end=max(end,at+.32)
   }
   function lock(p,b,wall){
     const d=atan2(p.y-b.y,p.x-b.x)
     const circle=(x,y,r,inner=0)=>({x,y,r,inner})
     const strip=(x,y,a,w)=>({x,y,a,w})
     const beam=(o,a,v)=>{
       let length=10
       const limit=final||stage===5?500:133
       while(length<limit&&!wall(o.x+length*cos(a),o.y+length*sin(a),2))length+=4
       return {x:o.x,y:o.y,a,v,length}
     }
     const list=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
     if(final){
       const {x,y}=p
       switch(stage){
         case 3:
           add(.82,[-1,1].map(s=>strip(x,y,s*PI/4,10)))
           add(1.73,[strip(x,y,0,12),strip(x,y,PI/2,12)])
           break
         case 4:
           // Follow the receding outer edge through the next warning.
           for(let j=3;j>=1;j--)add(1+(3-j)*.66,[circle(x,y,j*40,(j-1)*40)])
           break
         case 5:{
           const flanks=eyes(b,p,wall)
           for(const [i,o] of [...flanks,{x:b.x,y:b.y,a:d}].entries())
             add(.9+.55*i,[],list(3,j=>beam(o,o.a+(j-1)*.33,157)))
           break
         }
         case 6:{
           // Mirror the columns about the temple centre. Opposed blossoms
           // launch from the edges, leaving time to parry even at midcourt.
           const columns=[x]
           if(abs(x-240)>24)columns.push(480-x)
           add(.94,columns.map(X=>strip(X,y,PI/2,16)))
           const petals=[]
           for(const [i,X] of [x,480-x].entries()){
             const top=i?y<151:y>=151
             const o={x:X,y:arena?top?52:251:top?66:237}
             for(let j=-2;j<=2;j++)petals.push(beam(o,(top?1:-1)*PI/2+j*.39,126))
           }
           add(1.76,[],petals)
           break
         }
         case 7:
           add(.74,[strip(x,y,0,14)])
           add(1.43,[strip(x,y,PI/2,14)])
           add(2.59,[circle(x,y,49)])
           break
         case 8:
           add(1.15,[circle(x,y,30),circle(x,y,129,78)])
           add(2.14,[],list(16,j=>beam(b,d+j*tau/16,145)))
           break
       }
       return
     }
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
       arena=!!b.arena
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
       if(final&&stage===7)sound(e===events[2]?196:392,98,.52,.085,'sine')
       else sound(e.shots.length?490:170,80,.21,.075,'triangle')
       if(hit)hurt()
     }
     return time>=end
   }
   function draw(g,t){
     if(!events.length)return
     g.save()
     const l=arena?13:32,r=480-l,top=arena?50:64,bottom=303-top
     g.beginPath();g.rect(l,top-11,r-l,bottom-top+11);g.clip()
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
           box(-500,-w,1000,2*w+1,fill)
           for(const side of [-1,1]){
             box(-500,side*w,1000,1,edge)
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
       if(final&&stage===5&&e.shots.length&&!e.fired){
         const {x,y}=e.shots[0]
         for(let j=-10;j<=10;j++){
           const h=round((10-abs(j))*.6)
           box(x+j,y-11-h,1,h*2+1,c)
           if(abs(j)<3)box(x+j,y-15,1,9,'#210e35')
         }
       }
       for(const s of e.shots){
         g.save();g.translate(round(s.x),round(s.y)-11);g.rotate(s.a)
         const length=s.length
         for(let j=10;j<length;j+=6){
           const x=s.x+j*cos(s.a),y=s.y+j*sin(s.a)
           if(x<l||x>r||y<top||y>bottom)break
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
   if(final){
     const [name,tip]=finishers[stage-3]
     return {name,tip,update,draw}
   }
   return {name:names[stage],update,draw}
 }
})()
// Realm phase change. Each procession of arrows and every projectile share
// a ray. A single refuge stays clear across all waves, even on diagonals.
;(()=>{
 const {PI,sin,cos,round,abs,min,max,hypot}=Math
 // angle in eighth-turns, speed in pixels per second, space between lanes
 const storms={
   quake:['山崩地裂','#ffb969',[[2,126,33],[-2,179,33]]],
   ice:['千棱雪幕','#77eaff',[[1,149,36],[3,178,36]]],
   forge:['焚天逆火','#ff8149',[[-2,117,34],[-2,204,34]]],
   wind:['折风三叠','#a0ffd4',[[0,204,29],[1,187,44],[0,247,29]]],
   sand:['合沙葬日','#ffce63',[[0,138,29],[4,138,29],[2,192,44]]],
   river:['冥河回流','#ae9aff',[[4,156,28],[4,235,28],[0,197,29]]],
   mirror:['双镜交辉','#ff9dcf',[[1,168,37],[5,168,37]]],
   bell:['八方钟鸣','#ffe284',[[2,145,42],[0,195,26],[-2,165,42]]],
   eclipse:['残月侵天','#ff506e',[[3,140,43],[0,200,32],[-1,190,43]]],
   storm:['奔雷连闪','#7be6ff',[[2,202,46],[2,247,46],[4,235,29]]],
   dragon:['苍龙巡天','#ffac51',[[1,159,43],[0,208,28],[-1,204,43]]]
 }
 // Each digit is an eighth-turn. The opera and bridge keep their venue beats.
 const lostStorms=[
   ['花轿夹道','042',175,34],['分寿回席','260',150,29],['七门错位','135',171,31],
   ['纸灰逆燃','662',168,28],['荒冢点兵','404',181,33],null,null,
   ['泼墨描眉','317',182,31],['三炷倒香','612',163,27],['秤盘对落','624',190,36],
   ['十二井潮','406',179,26],['驿路退信','051',206,31],['六月逆雪','657',173,29],
   ['槐枝摇影','731',165,32],['沉灯归港','024',185,28],['红线穿针','151',201,30],
   ['勾名三笔','027',176,26],['夜半移屋','462',186,34],['烛泪连坠','222',165,29],
   ['雾骑过关','004',210,31],['谷中回声','373',192,34],['六指压阵','234',184,27],
   ['空城鼓点','262',183,32],['倒香悬梁','603',187,29],['长骨渡河','420',202,32],
   ['千棺错行','153',183,28],['裁影双剪','171',207,29],['百目合围','357',191,27],
   ['三叩连环','206',203,30],['末页封卷','147',210,26]
 ]
 window.createStorm=function(stage,pattern,design){
   const score=lostStorms[design?.id-20]
   const [name,color,plan]=score?[score[0],design.color,Array.from(score[1],(turn,i)=>
     [Number(turn),score[2]+[0,19,36][i],score[3]+[0,6,0][i]])]:storms[pattern]||storms.quake
   let time=0,safe,waves
   function lock(p,b,wall){
     // Prefer a clear, reachable pocket outside the player's current lane.
     let best=Infinity
     for(let y=84;y<=220;y+=17)for(let x=48;x<=432;x+=24){
       if(wall(x,y,21)||hypot(x-b.x,y-b.y)<48)continue
       const d=hypot(x-p.x,y-p.y)
       let cost=abs(d-65)+abs(x-p.x)*.08
       for(let i=1;i<8;i++)if(wall(p.x+(x-p.x)*i/8,p.y+(y-p.y)*i/8,7)){cost=Infinity;break}
       if(cost<best){best=cost;safe={x,y}}
     }
     safe??={x:p.x,y:p.y}
     waves=plan.map(([turn,speed,gap],i)=>{
       const angle=turn*PI/4,dx=cos(angle),dy=sin(angle),rays=[]
       // Extend parallel lines back to the edge of the arena. Skip the
       // central lane and trim the warning at the first physical obstacle.
       for(let k=-18;k<=18;k++){
         if(!k)continue
         const off=Math.sign(k)*(34+(abs(k)-1)*gap)
         const X=safe.x-dy*off,Y=safe.y+dx*off
         const back=min(abs(dx)<.001?Infinity:(X-(dx>0?14:466))/dx,
                        abs(dy)<.001?Infinity:(Y-(dy>0?51:252))/dy)
         const x=X-back*dx,y=Y-back*dy
         if(x<13||x>467||y<50||y>253)continue
         // The outer rectangle may be water. Find the first playable stretch,
         // keeping the ten-pixel muzzle offset shared by shot() and draw().
         let start=-1
         for(let s=10;s<530;s+=3){
           const u=x+dx*s,v=y+dy*s
           const end=u<13||u>467||v<50||v>253
           if(!end&&!wall(u,v,2)){
             if(start<0)start=s
             continue
           }
           if(start>=0&&s-start>24){
             rays.push({x:x+dx*(start-10),y:y+dy*(start-10),length:s-start+10})
             break
           }
           if(end)break
           start=-1
         }
       }
       return {angle,speed,rays,at:.93+i*(plan.length===3?.65:.89)}
     })
   }
   function update(dt,{player,enemy,shot,sound,wall}){
     if(!waves){
       lock(player,enemy,wall)
       sound(212,617,.39,.055,'triangle')
     }
     time+=dt
     for(const w of waves)if(!w.done&&time>=w.at){
       w.done=true
       for(const r of w.rays)shot(r,w.angle,w.speed,false)
       sound(310+w.speed,94,.22,.065,'triangle')
     }
     return time>=waves.at(-1).at+.55
   }
   function draw(g,t){
     if(!waves)return
     g.save()
     g.beginPath();g.rect(12,38,456,216);g.clip()
     for(const w of waves){
       const left=w.at-time
       if(w.done||left>(w===waves[0]?.94:.63))continue
       for(const r of w.rays){
         g.save();g.translate(round(r.x),round(r.y)-11);g.rotate(w.angle)
         g.fillStyle=left<.16?'#fff9d9':color
         g.globalAlpha=.55
         for(let x=10;x<r.length;x+=9)g.fillRect(x,-1,3,1)
         g.globalAlpha=1
         for(let x=15+round(8*(1-left));x<r.length;x+=56){
           for(let i=0;i<=4;i++)for(const d of [-1,1])g.fillRect(x-i,d*i,2,1)
         }
         g.restore()
       }
     }
     g.translate(safe.x,safe.y)
     // Ground marker sits at the feet, below the plane of the projectiles.
     for(let j=0;j<64;j++){
       const a=j*PI/32
       g.fillStyle=j%8<2?'#e7fff3':'#65ffe0'
       g.fillRect(round(20*cos(a)),round(20*sin(a)),2,2)
     }
     const n=round(5+sin(t*6)*2)
     g.fillRect(-n,0,2*n+1,1);g.fillRect(0,-n,1,2*n+1)
     g.restore()
   }
   return {name,tip:'青圈避弹 · 挥刀可反',update,draw,get safe(){return safe}}
 }

 // The last stand is a sequence of locked ground strikes. Each beat takes
 // a fresh snapshot and tests the same bands and rings as the warning.
 const finals={
   quake:['裂岳三震','跟进震波内侧',[.92,.61,.61]],
   ice:['六棱霜狱','出冰心再回身',[.94,.83]],
   forge:['熔炉淬星','绕开火印与炉心',[.87,.66,.86]],
   wind:['逆风裁影','横移躲开追斩',[.82,.52,.72]],
   sand:['金砂吞城','先入眼再逃离',[1.12,.87]],
   river:['黄泉断渡','河道轮换 · 上下走',[.99,.82,.73]],
   mirror:['双生换影','避开双印与连线',[.94,.82]],
   bell:['九霄丧钟','十字后接斜十字',[.97,.86,.69]],
   eclipse:['蚀日无光','留在青色月环',[1.14,.93]],
   storm:['雷狼围猎','离开雷笼交点',[.79,.66,.84]],
   dragon:['龙脊焚界','躲尾扫再穿龙息',[.94,.65,.98]]
 }
 window.createRealmFinal=function(stage,pattern,design){
   if(!finals[pattern])pattern='quake'
   const finale=window.caseFinal(design)
   const [name,tip,beats]=finale?[finale.name,finale.tip,finale.beats]:finals[pattern]
   const color=finale?design.color:storms[pattern][1]
   const tau=2*PI,sky='#67ffe0',white='#fffad9'
   let field,origin,shadow,anchor,dir,zones,beat=0,age=0,flash=0
   function lock(p,b,wall){
     if(finale){
       field=[13,50,454,203]
       return finale.lock(beat,p,b,wall)
     }
     const point=({x,y})=>({x,y})
     const disk=(o,r,inner=0)=>({...o,r,inner})
     const line=(o,h,w)=>({...o,h,w})
     const cross=(o,h,w)=>[line(o,h,w),line(o,h+PI/2,w)]
     if(!field){
       field=b.arena?[13,50,454,203]:[32,64,416,175]
       origin=point(p)
       shadow={x:480-p.x,y:303-p.y}
       dir=Math.atan2(p.y-b.y,p.x-b.x)
       // Keep the refuge reachable even if a pillar or the boss blocks
       // the way to the middle. Staying put is always a valid fallback.
       anchor=origin
       if(pattern==='sand'||pattern==='eclipse'){
         const [l,t,w,h]=field
         let best=Infinity
         for(let j=0;j<24;j++){
           const a=tau*j/24,x=p.x+54*cos(a),y=p.y+54*sin(a)
           if(x<l+28||x>l+w-28||y<t+28||y>t+h-28||hypot(x-b.x,y-b.y)<45)continue
           if(wall(x,y,18)||wall((x+p.x)/2,(y+p.y)/2,16))continue
           const d=hypot(240-x,151-y)
           if(d<best){best=d;anchor={x,y}}
         }
       }
     }
     switch(pattern){
       case 'quake':return [disk(origin,48+beat*50,beat*50)]
       case 'ice':return beat?[disk(origin,114,34)]:[disk(origin,28),...[0,1,2].map(i=>line(origin,i*PI/3,8))]
       case 'forge':{
         if(beat===2)return [disk(origin,66)]
         const vents=[-1,1].map(d=>disk({x:origin.x+52*d*beat,y:origin.y+42*d*(1-beat)},32))
         return [...vents,disk(p,23)]
       }
       case 'wind':return beat===2?cross(p,dir,12):[line(p,dir+(beat?-.55:.55),17)]
       case 'sand':return [beat?disk(anchor,62):disk(anchor,550,38)]
       case 'river':{
         const y=origin.y>151?190:113
         return beat===1?[line({x:240,y:303-y},0,48)]:[line({x:240,y},0,48),line(p,PI/2,12)]
       }
       case 'mirror':return beat?[line(origin,Math.atan2(shadow.y-origin.y,shadow.x-origin.x),18),disk(p,23)]:[disk(origin,38),disk(shadow,38)]
       case 'bell':return beat===2?[disk(origin,96,36)]:cross(origin,beat*PI/4,17)
       case 'eclipse':return beat?[disk(anchor,550,77),disk(anchor,34)]:[disk(anchor,550,29)]
       case 'storm':{
         const forks=[-1,0,1].map(i=>line({x:p.x+67*i,y:p.y+67*i},beat===1?0:PI/2,13))
         if(beat===2)forks.push(line(p,0,14))
         return forks
       }
       case 'dragon':return beat===2?[-1,0,1].map(i=>line(b,dir+i*.31,12)):[line(p,dir+(beat?-.78:.78),22),disk(b,49)]
     }
   }
   function update(dt,{player:p,enemy:b,wall,sound,hurt,spark}){
     if(flash>0){
       flash-=dt
       if(flash>0)return false
       zones=null
     }
     if(beat===beats.length)return true
     age+=dt
     if(!zones){
       zones=lock(p,b,wall)
       sound(230+beat*90,780,beats[beat]*.65,.04,'triangle')
     }
     if(age<beats[beat])return false
     let caught=false
     for(const z of zones){
       const x=p.x-z.x,y=p.y-z.y,d=hypot(x,y)
       if(z.w?abs(x*sin(z.h)-y*cos(z.h))<=z.w:d>=z.inner&&d<=z.r)caught=true
       spark(z.x,z.y-4,color,9,116)
     }
     if(caught)hurt()
     sound(320+beat*80,49,.25,.085,'triangle')
     beat++;age=0;flash=beat===beats.length?.22:.08
     return false
   }
   function draw(g){
     if(!zones)return
     const hit=flash>0,k=hit?0:1-age/beats[beat]
     g.save();g.beginPath();g.rect(...field);g.clip()
     for(const z of zones){
       const edge=k<.19?white:finale?'#ff554f':color
       g.save();g.translate(z.x,z.y)
       g.fillStyle=hit?color+'82':'#fa345932'
       if(z.w){
         g.rotate(z.h)
         g.fillRect(-530,-z.w,1060,2*z.w)
         for(const sign of [-1,1]){
           g.fillStyle=edge;g.fillRect(-530,sign*z.w,1060,2)
           g.fillStyle=white;g.fillRect(-530,round(sign*z.w*k),1060,1)
         }
       }else{
         const circle=(r,c,w)=>{
           g.beginPath();g.arc(0,0,r,0,tau)
           g.lineWidth=w;g.strokeStyle=c;g.stroke()
         }
         g.beginPath();g.arc(0,0,z.r,0,tau)
         if(z.inner){g.moveTo(z.inner,0);g.arc(0,0,z.inner,0,tau)}
         g.fill('evenodd')
         if(z.r<550)circle(z.r,edge,2)
         if(z.inner)circle(z.inner,z.r===550?sky:edge,2)
         circle(z.inner+(min(175,z.r)-z.inner)*k,white,1)
         if(finale&&!hit&&!z.inner){
           g.fillStyle='#310e23'
           if(design.sigil==='眼'){
             const lid=round((1-k)*4)
             for(let i=-8;i<=8;i++){
               const h=round(lid*(1-i*i/64))
               g.fillRect(i,-h,1,h*2+1)
             }
             g.fillStyle=color;g.fillRect(-2,-lid,4,2*lid+1)
             g.fillStyle=white;g.fillRect(-1,-lid,2,2)
           }else if(design.sigil==='卷'||design.sigil==='信'){
             g.fillRect(-7,-7,14,14);g.fillStyle='#ff5a49'
             g.fillRect(-6,-6,12,12);g.fillStyle=white
             g.fillRect(-4,-4,2,8);g.fillRect(-1,-4,5,2);g.fillRect(2,-2,2,4)
           }else{
             for(let j=0;j<4;j++){
               g.rotate(PI/2)
               g.fillStyle=color;g.fillRect(-1,4+round(k*5),2,4)
             }
           }
         }
       }
       g.restore()
     }
     g.restore()
   }
   return {name,tip,update,draw}
 }
})()

// Last-stand arts own their clocks and locked coordinates. Dropping the cast
// on stagger cancels all pending strikes, without timers or delayed callbacks.
;(()=>{
 const {abs,round,sin,cos,PI,hypot,min,max}=Math,tau=2*PI
 const titles=[['追魂三雷','连走三步避雷印'],['蚀月锁庭','收圈前进入青印'],['十字飞翎','穿过箭隙或弹反']]
 window.createEclipseArt=function(stage){
   if(stage>=3)return window.createFury(stage,true)
   const kind=stage,[name,tip]=titles[kind]
   const marks=[],radius=24,green='#64ffe5',gold='#ffd376',white='#fff8df'
   let age=0,field,safe
   function refuge(p,b,wall){
     // Bias towards the interior but keep the walk shorter than one dash.
     let best=Infinity,o={x:p.x,y:p.y}
     for(let i=0;i<16;i++){
       const x=round(p.x+60*cos(i*tau/16)),y=round(p.y+60*sin(i*tau/16))
       if(x<field.l+28||x>field.r-28||y<field.t+28||y>field.b-28)continue
       if(wall(x,y,24)||wall((x+p.x)/2,(y+p.y)/2,13)||hypot(x-b.x,y-b.y)<59)continue
       const cost=hypot(240-x,151-y)
       if(cost<best){best=cost;o={x,y}}
     }
     return o
   }
   function volley(vertical,wall){
     const rays=[],{l,r,t,b}=field
     const n=vertical?11:6
     for(let j=0;j<n;j++){
       const edge=j%2===0,f=(j+.5)/n
       const x=vertical?l+f*(r-l):edge?l:r
       const y=vertical?edge?t:b:t+f*(b-t)
       const a=vertical?edge?PI/2:-PI/2:edge?0:PI
       let len=10
       while(len<(vertical?b-t:r-l)&&!wall(x+len*cos(a),y+len*sin(a),2))len+=2
       if(len>=24)rays.push({x,y,a,len})
     }
     return rays
   }
   function update(dt,{player:p,enemy:b,wall,shot,hurt,spark,sound}){
     if(!field){
       field=b.arena?{l:13,r:467,t:50,b:253}:{l:32,r:448,t:64,b:239}
       if(kind===1)safe=refuge(p,b,wall)
       if(kind===2)for(const i of [0,1])marks.push({at:.83+i*.8,rays:volley(!!i,wall)})
       sound(335,790,.27,.05,'triangle')
     }
     age+=dt
     if(kind===0&&marks.length<3&&age>=marks.length*.59){
       marks.push({x:p.x,y:p.y,at:marks.length*.59+.72})
       sound(690,1200,.15,.035)
     }
     for(const m of marks){
       if(m.hit||age<m.at)continue
       m.hit=true
       if(m.rays){
         for(const r of m.rays)shot(r,r.a,m.at<1?205:155,false)
         sound(720,170,.22,.065,'triangle')
       }else{
         if(hypot(p.x-m.x,p.y-m.y)<=radius)hurt()
         spark(m.x,m.y-3,gold,16,99)
         sound(0,0,.15,.08,'noise',1800)
       }
     }
     if(safe&&!safe.hit&&age>=1.78){
       safe.hit=true
       if(hypot(p.x-safe.x,p.y-safe.y)>38)hurt()
       spark(safe.x,safe.y-6,green,19,90)
       sound(310,62,.29,.085,'triangle')
     }
     return age>=2.14
   }
   function draw(g,t){
     if(!field)return
     const {l,r,t:top,b}=field
     function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
     function circle(o,r,c,w=1){
       g.beginPath();g.arc(o.x,o.y,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
     }
     g.save();g.beginPath();g.rect(l,top-12,r-l,b-top+12);g.clip()
     for(const m of marks){
       const left=m.at-age
       if(m.rays){
         if(m.hit||left>.84)continue
         for(const ray of m.rays){
           g.save();g.translate(round(ray.x),round(ray.y)-11);g.rotate(ray.a)
           for(let j=10;j<ray.len;j+=9)px(j,-1,4,1,'#ffa46299')
           for(let j=12+round((.84-left)*12);j<ray.len;j+=54)
             for(let k=-4;k<=4;k++)px(j-abs(k),k,2,1,left<.17?white:gold)
           g.restore()
         }
       }else if(left>-.19){
         const k=max(0,left/.72)
         g.beginPath();g.arc(m.x,m.y,radius,0,tau)
         g.fillStyle=m.hit?'#ffefa397':'#fa483a44';g.fill()
         circle(m,radius,k<.24?white:gold,2);circle(m,k*radius,white)
         if(m.hit){
           for(let j=0;j<m.y-top;j++)px(m.x+4*sin(j*.29)+2*sin(j*.73+t*18),m.y-j,3,2,white)
         }else for(let j=0;j<4;j++){
           const d=j*PI/2+t*2
           px(m.x+(radius+3)*cos(d),m.y+(radius+3)*sin(d),3,3,gold)
         }
       }
     }
     if(safe){
       const radius=38+166*max(0,1-age/1.78)
       g.beginPath();g.rect(l,top,r-l,b-top);g.moveTo(safe.x+radius,safe.y)
       g.arc(safe.x,safe.y,radius,0,tau)
       g.fillStyle=safe.hit?'#fc415b80':'#de294d38';g.fill('evenodd')
       circle(safe,radius,age>1.54?white:'#ff7961',2)
       circle(safe,38,green,2)
       for(let j=0;j<6;j++){
         const d=t*2+j*tau/6
         px(safe.x+32*cos(d),safe.y+32*sin(d),3,3,green)
       }
     }
     g.restore()
   }
   return {name,tip,update,draw}
 }
})()
