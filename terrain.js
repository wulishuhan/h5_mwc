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
   ['#ff596f','血阵 · 斜向撤离'],
   ['#ffce66','崩山 · 躲开内震与外环'],
   ['#b4f7ff','冰河 · 走出冰棱带'],
   ['#ff8142','熔井 · 躲开三枚火印'],
   ['#c6ff72','剪风 · 避开双斜线'],
   ['#ffd365','沙眼 · 贴近中心或退出外圈'],
   ['#bdabff','冥河 · 横潮纵浪交替'],
   ['#f69ade','镜湖 · 留意对岸镜影'],
   ['#ffcd80','钟阵 · 穿过十字与震环'],
   ['#ff6580','吞日 · 十字斜线交替'],
   ['#6ee7ff','雷网 · 移入雷道间隙'],
   ['#ff9959','天崩 · 两环之间躲避龙息']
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
       if(on(player))hurt(1,0,'地刺 · 踩亮踏板后立即离开')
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
         if(a===player)hurt(1,0,'喷火口 · 绕开冒火的地砖')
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
 // Conduct the second beat from the building itself. Unlike the tracking
 // attack, it never acquires the hero. Repeated beats alternate banks.
 const deviceTips={
   drum:'走出鼓点',ferry:'退到两舷之间',fold:'避开合页斜线',weave:'穿梭线间',
   toll:'躲入空心',mirror:'避开两侧倒影',bloom:'站在花心',gate:'穿过门隙',
   quake:'避开地脉',fan:'离开扇骨',parade:'让开行列'
 }
 function deviceScore(f,kind,stage,side,zones){
   const {device}=f.design
   const x=240,y=151
   const d=round(f.w*(kind==='trap'?.21:kind==='elite'?.27:.24))
   const size=kind==='elite'?1.1:kind==='secret'?.9:1
   const disk=(u,v,r,inner=0)=>zones.push({x:u,y:v,r:round(r*size),inner:round(inner*size)})
   function rail(u,v,angle,w){
     let dx=cos(angle),dy=sin(angle)
     if(dy<0){dx=-dx;dy=-dy}
     zones.push({x:u,y:v,dx,dy,w:round(w*size)})
   }
   // Each case sets the number of emitters, sweep or safe gap.
   switch(device){
     case 'drum':{
       const hits=({0:3,7:1,16:4,40:2,42:5})[stage]
       for(let i=0;i<hits;i++)disk(x+(i-(hits-1)/2)*62+side*20,y,28)
       if(stage===7||stage===40)disk(x+side*20,y,98,76)
       break
     }
     case 'ferry':{
       const slant=({1:0,14:.12,30:-.21,34:.18,44:-.08})[stage]*side
       for(const s of [-1,1])rail(x,y+s*55,slant,14)
       if(stage===30||stage===44)disk(x-side*d,y,25)
       break
     }
     case 'fold':{
       const angle=({2:.68,23:.35,31:1.14,36:.9,46:.25,49:1.32})[stage]
       for(const s of [-1,1])rail(x+side*d*.44,y,angle*s,12)
       if(stage===49)rail(x-side*d,y,PI/2,9)
       break
     }
     case 'weave':{
       const angle=({3:.91,12:.56,28:PI/2,35:1.25})[stage]
       const count=stage===35?3:stage===28?1:2
       for(let j=-count;j<=count;j++)rail(x+j*58,y,side*angle,stage===35?7:10)
       break
     }
     case 'toll':{
       const r=({4:65,11:85,17:103,21:70,29:51})[stage]
       for(const s of [-1,1])disk(x+s*d*.68,y+s*side*15,r,r-23)
       if(stage===29)rail(x,y,side*.16,8)
       break
     }
     case 'mirror':{
       const offset=({5:0,6:22,15:39,27:52,37:12})[stage]
       for(const s of [-1,1])disk(x+s*d*.72,y+side*s*offset,41)
       if(stage===27||stage===37)rail(x,y,PI/2,9)
       break
     }
     case 'bloom':{
       const n=stage===33?6:9
       for(let i=0;i<n;i++){
         const h=PI*2*i/n+side*.27
         disk(x+round(108*cos(h)),y+round(60*sin(h)),stage===33?22:16)
       }
       break
     }
     case 'gate':{
       const gap=({8:48,19:76,22:56,26:97,43:68,48:88})[stage]
       for(let j=-1;j<=1;j++)rail(x+j*gap+side*gap*.38,y,PI/2,stage===26?18:10)
       break
     }
     case 'quake':{
       const n=({9:3,13:4,24:5,32:6})[stage]
       for(let i=0;i<n;i++)disk(x+(i-(n-1)/2)*56,y+(i%2?1:-1)*side*23,32)
       break
     }
     case 'fan':{
       const n=({10:5,18:3,25:4,41:6})[stage]
       for(let i=0;i<n;i++)rail(x,y+side*84,PI/2+(i-(n-1)/2)*.46,8)
       break
     }
     case 'parade':{
       const n=({20:4,38:3,39:2,45:5})[stage]
       if(stage===39)for(const s of [-1,1])rail(x,y+s*32,side*.07,14)
       else for(let i=0;i<n;i++)for(const s of [-1,1])disk(x+(i-(n-1)/2)*66,y+side*14+s*24,19)
       break
     }
   }
 }
 window.roomHazards=(room,stage,cache)=>{
   const id=room.scene.id,{kind}=room
   const vents=cache==='fire'||id===0||kind==='trap'&&cache!=='wind'
   return {
     terrain:window.createTerrain(id,room.id,0,room.floor,kind),
     fire:vents?window.createFireVents(room,stage):null,
     spikes:kind==='trap'||cache==='iron'&&kind==='guard'?window.createSpikes(stage):null
   }
 }
 window.createTerrain=function(stage,room,originX,floor,kind){
   const scene=window.caseRooms[stage]
   const tips=['横移避开轿列','退出席心与外环','侧移穿过门缝','走出折痕','绕开墓碑','斜离扇面','离开桥面','避开墨眼','穿过香隙','上下让开秤杆',
     '避开鼓心和井圈','离开信封折线','横移躲开雪堆','避开斜枝','走出水月','躲开斜针','离开墨道','避开倒影','横移避开烛火','侧移让路',
     '走进回声间隙','离开掌心与指印','躲在两圈之间','斜离倒香','避开骨节','穿过棺列','上下脱离剪口','离开目阵','避开三道门槛','走进页边空白']
   const color=themes[stage]?.[0]||scene.color
   const baseHint=scene.trap+' · '+(themes[stage]?.[1].split(' · ')[1]||tips[stage-20])
   let hint=baseHint,building=false,beat=0
   const left=floor?floor.l:originX+126,right=floor?.r??originX+448,top=floor?.t??64,bottom=floor?.b??239
   const diagonal=kind==='elite',cross=kind==='trap'||kind==='armory'
   const counter=diagonal?'斜十字':cross?'十字斩':'震裂'
   let wait=1.1,cycle=room,zones=[],echo=[]
   function retaliation({x,y}){
     if(!diagonal&&!cross)return [{x,y,r:88,inner:0}]
     const d=Math.SQRT1_2
     return diagonal
       ?[-d,d].map(dx=>({x,y,dx,dy:d,w:19}))
       :[{x,y,dx:1,dy:0,w:17},{x,y,dx:0,dy:1,w:17}]
   }
   function lock(player,mobs){
     building=!!floor?.design&&(beat++%2===(kind==='trap'||kind==='elite'?0:1))
     if(building){
       deviceScore(floor,kind,stage,beat%4<2?1:-1,zones)
       hint=floor.design.name+' · '+deviceTips[floor.design.device]
       return
     }
     hint=baseHint
     // Lightning marks the nearest pursuer. Other traps aim at the hero's last position.
     const dist=m=>hypot(m.x-player.x,m.y-player.y)
     const target=stage===0?mobs.reduce((a,b)=>dist(a)<dist(b)?a:b):player
     const x=round(max(left+22,min(right-22,target.x))),y=round(target.y)
     const side=cycle++%2?1:-1
     const ring=(X,Y,r,inner=0)=>zones.push({x:X,y:Y,r,inner})
     const lane=(X,Y,dx,dy,w)=>zones.push({x:X,y:Y,dx,dy,w})
     const row=(n,dx,dy,r)=>{
       for(let j=0;j<n;j++)ring(x+dx*(j-(n-1)/2),y+dy*(j-(n-1)/2),r)
     }
     const spokes=(n,r,w)=>{
       for(let j=0;j<n;j++)ring(x+round(r*cos(j*PI*2/n)),y+round(r*sin(j*PI*2/n)),w)
     }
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
       case 9:ring(x,y,33);ring(x,y,113,89);break
       case 10:for(let i=-2;i<=2;i++)ring(x+i*52,y+side*i*16,28);break
       case 11:ring(x,y,36);ring(x-60,y+side*44,32);ring(x+60,y+side*44,32);break
       case 12:for(const d of [-1,1])lane(x+d*46,y,side*.8,.6,12);break
       case 13:ring(x,y,96,39);break
       case 14:for(const d of [-1,0,1])if(side>0)lane(x,y+80*d,1,0,12);else lane(x+80*d,y,0,1,12);break
       case 15:ring(x,y,33);ring(480-x,y,33);ring(x,302-y,33);break
       case 16:lane(x,y,1,0,9);lane(x,y,0,1,9);ring(x,y,82,64);break
       case 17:if(side>0){lane(x,y,1,0,13);lane(x,y,0,1,13)}
         else for(const d of [-1,1])lane(x,y,.707*d,.707,13)
         break
       case 18:for(const d of [-1,0,1])lane(x+d*86,y,side*.6,.8,11);break
       case 19:ring(x,y,55,34);ring(x,y,114,93);lane(x,y,side*.8,.6,10);break
       // These warnings teach the case's main attack in smaller groups.
       case 20:for(let j=-1;j<=2;j++)for(let i=0;i<=1;i++)ring(x+side*i*62,y+j*42,18);break
       case 21:ring(x,y,26);ring(x,y,84,65);break
       case 22:for(let j=-3;j<=3;j++)lane(x+j*47,y,0,1,6);break
       case 23:for(const d of [-1,1])lane(x,y,d*.8,.6,10);break
       case 24:row(5,58,0,19);row(4,45,side*42,15);break
       case 25:for(const d of [-1,0,1])lane(x,y,d*.6,d?.8:1,8);break
       case 26:lane(x,y,1,0,21);break
       case 27:ring(x,y,29);ring(x+side*78,y,29);break
       case 28:for(const j of [-1,0,1])lane(x+j*64,y,0,1,12);break
       case 29:lane(x,y,1,0,9);ring(x-87,y,32);ring(x+87,y,32);break
       case 30:ring(x,y,19);spokes(12,79,12);break
       case 31:for(const d of [-1,1])lane(x,y,d*12/13,5/13,11);break
       case 32:for(const j of [-1,0,1])ring(x,y+j*48,24+j*6);break
       case 33:for(const j of [-1,0,1])lane(x+j*65,y,side*.6,.8,10);break
       case 34:ring(x,y,28);ring(x,y,93,74);break
       case 35:for(let j=-2;j<=2;j++)lane(x+j*60,y,side*5/13,12/13,7);break
       case 36:lane(x,y,-.8,.6,12);lane(x+side*68,y,0,1,10);break
       case 37:ring(x,y,27);ring(480-x,302-y,36);break
       case 38:for(let j=-2;j<=2;j++)lane(x+j*72,y,0,1,11);break
       case 39:lane(x,y,.8, .6,15);lane(x,y+side*80,.8,.6,15);break
       case 40:ring(x,y,17);ring(x,y,55,40);ring(x,y,96,81);break
       case 41:ring(x,y,31);for(let j=-5;j<=5;j+=2)ring(x+j*14,y-66+abs(j)*4,11);break
       case 42:ring(x,y,45);ring(x,y,110,91);break
       case 43:for(const d of [-1,1])lane(x,y,d*5/13,12/13,9);lane(x,y-58,1,0,7);break
       case 44:lane(x,y,12/13,5/13,9);for(const d of [-1,1])ring(x+84*d,y+35*d,26);break
       case 45:for(const i of [-1,0,1])for(const j of [-1,0,1])ring(x+i*83,y+j*35,17);break
       case 46:for(const d of [-1,1])lane(x,y,d*24/25,7/25,10);break
       case 47:ring(x,y,23);spokes(8,68,17);break
       case 48:for(const j of [-1,0,1])lane(x,y+j*65,1,0,10);break
       case 49:lane(x,y,1,0,10);for(let j=-2;j<=2;j++)lane(x+j*74,y,0,1,7);break
     }
   }
   function exposed(p,areas){
     if(p.x<left||p.x>right||p.y<top||p.y>bottom||floor?.outside(p.x,p.y))return false
     return areas.some(z=>{
       const x=p.x-z.x,y=p.y-z.y
       if(z.w)return abs(x*z.dy-y*z.dx)<=z.w
       const d=hypot(x,y)
       return d>=z.inner&&d<=z.r
     })
   }
   function update(dt,{player,mobs,hurt,hit}){
     if(!mobs.length){zones=[];echo=[];wait=1.1;return}
     wait-=dt
     if(!zones.length&&wait<=0){
       lock(player,mobs)
       wait=warning
     }else if(wait<=0&&wait+dt>0){
       // Only a newly triggered perfect dodge can turn the strike against the room.
       if(exposed(player,zones)&&hurt(1,0,hint)===true&&kind)echo=retaliation(player)
       // Resolve overlaps once, before kills or explosions move the remaining targets.
       const strikes=mobs.map(m=>[m,(exposed(m,zones)?32:0)+(exposed(m,echo)?44:0)])
       for(const [m,n] of strikes)if(n)hit(m,n)
     }else if(wait<=-fade){
       zones=[];echo=[]
       wait+=interval-warning
     }
   }
   function draw(g){
     if(!zones.length)return
     const flash=wait<=0,progress=flash?1:1-wait/warning
     function rect(x,y,w,h,c){
       g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
     }
     g.save()
     g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip()
     floor?.venue?.clip(g)
     if(building&&window.caseAct){
       const phase=flash?-wait/fade:progress-1
       const anchor=zones[0]
       window.caseAct(g,stage,anchor.x,anchor.y-12,0,phase,beat,.54)
     }
     if(flash)g.globalAlpha=max(0,1+wait/fade)
     for(const z of echo.length?zones.concat(echo):zones){
       const returned=echo.includes(z)
       const fill=returned?'#6effd455':color+(flash?'aa':progress>.75?'59':'30')
       const edge=returned?'#91ffdc':flash?'#fff9e8':color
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
   return {update,draw,get building(){return building},get areas(){return zones},get hint(){
     return kind&&this.warningActive?hint+' / 闪反'+counter:hint
   },get warningActive(){return zones.length>0&&wait>0}}
 }
})()
