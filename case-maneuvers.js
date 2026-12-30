// Each cast owns its geometry and clock. Interrupting a cast drops both
// the hazard and its visual; no independent timers survive a room change.
;(()=>{
const {hypot,sin,cos,PI,abs,min,max,atan2}=Math,T=2*PI
const clamp=k=>min(1,max(0,k)),white='#fff2cc',hot='#ff4a52',ink='#250e23'
function lane(x,y,h,start,end,r){
 const u=cos(h),v=sin(h)
 return {x:x+u*start,y:y+v*start,u,v,len:end-start,r}
}
function point(o,f){
 return {x:o.x+o.u*o.len*f,y:o.y+o.v*o.len*f}
}
function touches(o,p,lo=0,hi=1){
 const x=p.x-o.x,y=p.y-o.y,k=max(lo*o.len,min(hi*o.len,x*o.u+y*o.v))
 return hypot(x-o.u*k,y-o.v*k)<=o.r
}
function stroke(g,x,y,X,Y,c,n){
 g.strokeStyle=c;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
}
function line(g,o,f,h,c,n){
 const a=point(o,f),b=point(o,h)
 stroke(g,a.x,a.y,b.x,b.y,c,n)
}
function band(g,o,k,live,c){
 g.lineCap='round'
 line(g,o,0,1,live?'#fa243955':'#b603303d',2*o.r)
 for(const s of [-1,1]){
   g.save();g.translate(-o.v*s*o.r,o.u*s*o.r)
   line(g,o,0,1,hot,1.3);line(g,o,0,k,white,1)
   g.restore()
 }
 line(g,o,0,1,live?c:'#ffc6a389',live?3:1)
}
function web(a,p,outside,wall){
 let age=0,beat=0,lines=[],hit=false
 const wind=.93,hold=1.14
 function weave(){
   const h=atan2(p.y-a.y,p.x-a.x)+PI/2+beat*.97
   const sign=beat?-1:1
   const clear=s=>[33,50,68].every(d=>!outside(p.x+cos(h)*d*s,p.y+sin(h)*d*s,7)&&!wall(p.x+cos(h)*d*s,p.y+sin(h)*d*s,7))
   const gap=clear(sign)||!clear(-sign)?sign:-sign
   a.angle=atan2(p.y-a.y,p.x-a.x)
   lines=[]
   // The unstitched interval is always at least 40px wide.
   lines[0]=gap>0?lane(p.x,p.y,h,-240,24,5):lane(p.x,p.y,h,-24,240,5)
   lines.push(gap>0?lane(p.x,p.y,h,76,240,5):lane(p.x,p.y,h,-240,-76,5))
   if(a.rage)lines.push(lane(p.x,p.y,h+1.22,-205,205,5))
   age=0;hit=false
 }
 weave()
 return {name:'血线织牢',tip:'穿缺口或闪过红线',get lines(){return lines},
   get pose(){return {wind:age<wind?age/wind:0,strike:clamp(1-(age-wind)/.34)*(age>=wind)}},
   update(dt,{hurt,cue}){
     const prev=age;age+=dt
     if(prev<wind){
       const strand=Math.floor(age*4/wind)
       if(age>=wind)cue?.(35,true,beat)
       else if(!prev||strand>Math.floor(prev*4/wind))cue?.(35,false,strand+beat)
     }
     if(age>=wind&&!hit&&lines.some(o=>touches(o,p))){
       hit=true;hurt()
     }
     if(age<wind+hold)return false
     if(++beat===(a.rage?2:1))return true
     weave();return false
   },
   draw(g,t){
     g.save()
     const k=clamp(age/wind),live=age>=wind
     for(const o of lines){
       band(g,o,k,live,hot)
       for(const f of [0,1]){
         const {x,y}=point(o,f)
         g.fillStyle=ink;g.fillRect(x-3,y-4,7,8)
         g.fillStyle=white;g.fillRect(x-1,y-7,2,12)
         g.fillStyle=hot;g.fillRect(x-2,y-6,4,3)
       }
       const end=point(o,k)
       if(!live){
         stroke(g,a.x,a.y-7,end.x,end.y,'#ffedd8a0',.9)
         stroke(g,end.x-o.u*14,end.y-o.v*14,end.x+o.u*4,end.y+o.v*4,white,2)
       }
       for(let j=0;j<o.len*k;j+=16){
         const {x,y}=point(o,j/o.len),s=2+sin(t*8+j)
         stroke(g,x-o.v*s,y+o.u*s,x+o.v*s,y-o.u*s,live?white:hot,1.5)
         if(j+16<=o.len*k){
           const u=x+o.u*8+o.v*4,v=y+o.v*8-o.u*4
           stroke(g,x,y,u,v,'#ffb9b9bb',1);stroke(g,u,v,x+o.u*16,y+o.v*16,'#ffb9b9bb',1)
         }
       }
     }
     g.restore()
   }
 }
}
function cavalry(a,p,outside,wall){
 let age,beat=0,path,hit,wind,run
 function aim(){
   age=0;hit=false;wind=beat?.72:.9
   const h=atan2(p.y-a.y,p.x-a.x),u=cos(h),v=sin(h)
   a.angle=h
   let len=0
   for(let j=1;j<=340;j++){
     const x=a.x+j*u,y=a.y+j*v
     if(outside(x,y,10)||wall(x,y,10))break
     len=j
   }
   path=lane(a.x,a.y,h,0,len,17)
   run=max(.12,len/(a.rage?540:440))
 }
 aim()
 return {name:a.rage?'回马断魂':'铁骑破阵',tip:'侧闪避开马蹄',get path(){return path},
   get pose(){return {wind:age<wind?age/wind:0,strike:age>=wind?clamp(1-(age-wind-run)/.26):0,riding:age>=wind&&age<wind+run}},
   update(dt,{hurt,spark,sound,cue}){
     const prev=age;age+=dt
     if(!prev)cue?.(39,false,beat)
     if(age<wind)return false
     const f=clamp((age-wind)/run),before=clamp((prev-wind)/run)
     if(before<1){
       const hoof=Math.floor(f*path.len/39)
       if(path.len&&(!before||hoof>Math.floor(before*path.len/39)))cue?.(39,true,hoof)
       const {x,y}=point(path,f)
       a.x=x;a.y=y
       if(!hit&&touches(path,p,before,f)){hit=true;hurt()}
       if(f===1){spark(x,y,'#ffc879',16,89);sound(90,36,.17,.1,'triangle')}
     }
     if(age<wind+run+.29)return false
     if(++beat===(a.rage?2:1))return true
     aim();return false
   },
   draw(g,t){
     const live=age>=wind,f=clamp((age-wind)/run)
     g.save()
     g.globalAlpha*=clamp(1-(age-wind-run)/.29)
     if(!live){
       band(g,path,age/wind,false,white)
       for(let j=(age*55)%26;j<path.len;j+=26){
         const {x,y}=point(path,j/path.len)
         for(const s of [-1,1])stroke(g,x,y,x-path.u*8+path.v*s*6,y-path.v*8-path.u*s*6,white,1.8)
       }
     }else{
       // Spectral hoof prints, staggered left and right behind the mount.
       for(let j=0;j+14<path.len*f;j+=24){
         const {x,y}=point(path,j/path.len)
         g.save();g.translate(x,y);g.rotate(atan2(path.v,path.u))
         for(const s of [-1,1]){
           g.beginPath();g.arc(s*4,8*s,3.5,-2.2,2.2)
           g.lineWidth=1.6;g.strokeStyle='#ffd499';g.stroke()
         }
         g.restore()
       }
       for(let j=0;j<21;j++){
         const k=max(0,f-(j%7)*.046),s=sin(j*21+t*7)*15
         g.save();g.translate(path.v*s,-path.u*s)
         line(g,path,max(0,k-.13),k,j%3?'#ff753899':white,j%3?2:1)
         g.restore()
       }
       for(let j=0;j<path.len*f;j+=17){
         const {x,y}=point(path,j/path.len)
         g.fillStyle='#ffd084';g.fillRect(x,y+sin(j)*6,4,2)
       }
     }
     g.restore()
   }
 }
}
// Decorative strokes stay inside the locked lane until the hit. Broken
// material can scatter beyond it during recovery, after damage is spent.
function texture(g,o,id,t,k,hit,life,c,gesture){
 const wave=[1,15,30,34,44].includes(id)
 const shard=[6,7,12,23,24,32,46].includes(id)
 const paper=[2,14,27,31,36,49].includes(id)
 const root=[9,11,33,45].includes(id)
 const stride=wave?17:root?21:paper?37:29
 const amp=o.r*(hit?1.25:.66)
 const h=atan2(o.v,o.u)
 g.save();g.translate(o.x,o.y);g.rotate(h)
 g.globalAlpha*=hit?1:.32+.58*k
 for(let j=0;j<o.len;j+=stride){
   const x=j+stride*.5
   const u=o.x+o.u*x,v=o.y+o.v*x
   if(u<0||u>480||v<35||v>270)continue
   const s=sin(j*2.4+id)>0?1:-1
   const b=amp*s*(.64+.28*sin(t*7+j))
   const peak=sin(life*PI)
   if(wave){
     const y=amp*sin(t*6+j*.07)*.55
     stroke(g,j,y,j+9,-amp*.6,c,2)
     stroke(g,j+9,-amp*.6,j+16,y,white,1)
     if(hit)stroke(g,j+9,-amp*.6,j+12,-amp-12*peak,white,2)
   }else if(root){
     const y=hit?b+s*16*peak:b*k
     stroke(g,j,0,j+11,y,ink,4);stroke(g,j,0,j+11,y,c,2)
     stroke(g,j+5,y*.5,j+12,-y*.6,white,1)
     stroke(g,j+11,y,j+17,y*.6,c,1.5)
   }else if(paper){
     g.save();g.translate(x,b*.48+peak*s*19);g.rotate(.22*s+peak*s*1.4)
     g.fillStyle=ink;g.fillRect(-7,-4,14,9);g.fillStyle=white;g.fillRect(-6,-3,12,7)
     g.fillStyle='#842036';g.fillRect(-5,-2,3,3);g.fillRect(-1,-2,6,1);g.fillRect(-1,0,4,1)
     if(hit)for(let m=0;m<4;m++){g.fillStyle=ink;g.fillRect(6+m*4,4*sin(m+j),4-m,3)}
     g.restore()
   }else if(shard){
     stroke(g,x-9,0,x,b,white,1.5)
     stroke(g,x,b,x+9,0,c,2)
     if(hit)stroke(g,x,b,x-3,b+s*18*peak,white,2)
   }else if(gesture==='爪'||id===18||id===19){
     for(let m=-1;m<=1;m++)stroke(g,x-8,m*3,x+8,m*3+b*.7,m?c:white,1.6)
   }else{
     const r=hit?.58+.33*peak:.28+.1*k
     g.save();g.translate(x,0);g.scale(r,r)
     window.bossAspects.token(g,id,c,k,t+j)
     g.restore()
   }
 }
 g.restore()
}
// Each movement has a locked target. Red ink marks the trajectory, the
// bright leading edge is the part that can hit. A beat deals damage once.
function ritual(a,p){
 const {id,color:c}=a.formArt
 const first={x:p.x,y:p.y},memory=[]
 let age,beat=0,hit,events,title,tip,wind,active,previous
 const pos=(v,h,d)=>({x:v.x+cos(h)*d,y:v.y+sin(h)*d})
 const angle=(u,v)=>atan2(v.y-u.y,v.x-u.x)
 const dist=(u,v)=>hypot(v.x-u.x,v.y-u.y)
 const pair=fn=>{fn(-1);fn(1)}
 const half=PI/2
 function lock(){
   const origin={x:a.x,y:a.y},target={x:p.x,y:p.y},mirror={x:480-p.x,y:303-p.y}
   const h=angle(origin,target),D=dist(origin,target),cross=h+half
   const old=previous||first
   previous=target
   a.angle=h;events=[];age=0;hit=false
   wind=beat?.84:.96;active=1.04
   function action(name,hint){title=name;tip=hint}
   function add(path,start=0,end=1){events.push({path,start,end})}
   function bar(at,d,n,r=9,start=0,end=.33){
     add(()=>lane(at.x,at.y,d,-n,n,r),start,end)
   }
   function disc(at,r=25,start=0,end=.42){
     add(()=>({center:at,r:0,width:r}),start,end)
   }
   function pulse(at,r0,r1,b=8,start=0,end=1){
     add(k=>({center:at,r:r0+(r1-r0)*k,width:b}),start,end)
   }
   function slide(at,d,travel,n,r=9,start=0,end=1){
     add(k=>{
       const u=pos(at,d,travel*(k-.5))
       return lane(u.x,u.y,d+half,-n,n,r)
     },start,end)
   }
   function turn(at,d,sweep,n,r=9,start=0,end=1){
     add(k=>lane(at.x,at.y,d+sweep*(k-.5),-n,n,r),start,end)
   }
   function fly(from,to,r=12,bow=0,start=0,end=1){
     const d=angle(from,to),len=dist(from,to)
     add(k=>({center:pos(pos(from,d,len*k),d+half,sin(k*PI)*bow),r:0,width:r}),start,end)
   }
   function flock(at,n,r0,r1,twist,b=11,rot=0,start=0,end=1){
     for(let i=0;i<n;i++)add(k=>({center:pos(at,rot+T*i/n+twist*k,r0+(r1-r0)*k),r:0,width:b}),start,end)
   }
   // The remembered trail only contains positions sampled before this tell.
   function trail(r,reverse=false){
     const samples=memory.length?memory:[first]
     let lastMark
     const count=min(5,samples.length)
     for(let i=0;i<count;i++){
       const j=reverse?count-i-1:i
       const mark=samples[Math.floor(j*(samples.length-1)/max(1,count-1))]
       if(i&&dist(mark,lastMark)<10){events[events.length-1].end=.41+i*.13;continue}
       disc(mark,r,i*.13,.41+i*.13)
       lastMark=mark
     }
   }
   function sweep(d,n=124,width=11){slide(target,d,142,n,width)}
   function bridge(d,gap){
     pair(s=>slide(pos(target,d+half,s*116+gap),d,148,85,10))
   }
   function jaws(d,n=65){
     pair(s=>slide(pos(target,d,s*48),d+(s>0?PI:0),96,n,10))
   }
   function rain(n,d,spacing,r=18){
     for(let j=0;j<n;j++){
       const offset=j-(n-1)/2
       disc(pos(target,d,offset*spacing),r,j*.08,.36+j*.08)
     }
   }
   function fan(n,spread,d=h){
     for(let j=0;j<n;j++){
       const u=d+spread*(j-(n-1)/2)
       fly(origin,pos(origin,u,max(125,D+55)),12,0,j*.04,1)
     }
   }
   function blink(d,count,span){
     for(let i=0;i<count;i++){
       const dt=i*.62/(count-1)
       bar(target,d+i*span,236,9,dt,dt+.25)
     }
   }
   function ringOut(at=origin){
     const radius=dist(at,target)
     pulse(at,max(0,radius-66),radius+70,10)
   }
   function returnTo(at){
     fly(at,target,17,0,0,.55);fly(target,at,17,0,.55,1)
   }
   switch(id){
   case 0:
     if(!beat){
       action('借门入户','绕开夹门')
       jaws(0,51)
     }else{
       action('三叩无归','先纵后横再离原位')
       blink(half,2,half)
       disc(first,36,.67,1)
     }
     break
   case 1:
     if(!beat){
       action('横渡忘川','走到船尾')
       slide(target,0,178,38,16)
     }else{
       action('两岸逆流','穿过两船之间')
       pair(s=>slide(pos(target,half,36*s),s>0?0:PI,184,28,12))
       pulse(old,0,68,7,.25)
     }
     break
   case 2:
     if(!beat){
       action('纸鹤分翎','侧躲纸鹤')
       fan(5,.3)
     }else{
       action('折翼归巢','离开合拢处')
       flock(target,6,95,0,1.3,14)
       disc(origin,48,.6,1)
     }
     break
   case 3:
     if(!beat){
       action('如影随形','别走回脚印')
       disc(first,26)
       rain(3,h,31,16)
     }else{
       action('百步倒行','旧脚印倒着炸')
       trail(25,true)
       bar(target,cross,84,10,.62,1)
     }
     break
   case 4:
     if(!beat){
       action('散尽千金','离开钱眼')
       flock(target,6,0,85,.78,13)
     }else{
       action('收寿入柜','绕到钱阵外')
       flock(old,8,110,0,-1.5,13)
       returnTo(origin)
     }
     break
   case 5:
     if(!beat){
       action('魇翅合围','闪出双翅')
       pair(s=>turn(target,h+s*.6,s*1.4,91,9))
     }else{
       action('长眠之瞳','背向夜魇避梦')
       disc(target,43,0,.57)
       pair(s=>pulse(pos(target,cross,s*69),0,90,7,.18))
     }
     break
   case 6:
     if(!beat){
       action('镜后换身','留意另一面')
       pair(s=>bar(s>0?target:mirror,s*.78,97,14))
     }else{
       action('双镜对照','远离连线')
       bar(pos(target,angle(target,mirror),dist(target,mirror)/2),angle(target,mirror),dist(target,mirror)/2+19,14)
       fly(mirror,target,20,36)
       fly(target,mirror,20,-36)
     }
     break
   case 7:
     if(!beat){
       action('响钟逐客','闪过扩散钟波')
       ringOut()
     }else{
       action('余声倒灌','一出一回')
       pulse(target,0,100,12,0,.55)
       pulse(target,100,0,12,.55,1)
     }
     break
   case 8:
     if(!beat){
       action('吞光','逃离暗心')
       disc(target,46,0,.78)
     }else{
       action('黑日旋臂','顺着影子转')
       turn(old,angle(old,target),PI,165,12)
       flock(old,4,0,89,1.55,11)
     }
     break
   case 9:
     if(!beat){
       action('地脉翻身','侧闪地裂')
       rain(7,0,35,21)
     }else{
       action('倒山压顶','躲开山脊和落石')
       slide(target,half,115,129,17)
       rain(5,.35,43,22)
     }
     break
   case 10:
     if(!beat){
       action('雪地迎亲','穿过尾焰')
       flock(target,9,0,118,.53,9)
     }else{
       action('九尾锁轿','绕开旧轿位')
       flock(old,9,96,0,-1,10)
       turn(target,.38,1.6,96,10)
     }
     break
   case 11:
     if(!beat){
       action('井绳索命','横移躲钩')
       returnTo(origin)
     }else{
       action('债井沉底','别回井口')
       disc(old,40,0,1)
       pulse(target,98,0,13)
       bar(target,h,78,8,0,.3)
     }
     break
   case 12:
     if(!beat){
       action('断命镰','顺着镰刀转')
       turn(target,h,2.4,88,10)
     }else{
       action('追魂连足','横穿足迹')
       rain(7,h,25,16)
       trail(19,true)
     }
     break
   case 13:
     if(!beat){
       action('黄沙陷城','离开沙口')
       pulse(target,90,0,14)
     }else{
       action('万户沉没','离开合口再躲沙浪')
       jaws(half,91)
       disc(old,49,.1,.8)
       pulse(target,0,90,7,.4)
     }
     break
   case 14:
     if(!beat){
       action('死信投递','横移避信')
       fly(origin,target,21,32)
       fly(origin,target,15,-32)
     }else{
       action('无人签收','远离旧地址')
       returnTo(old)
       rain(5,cross,46,16)
     }
     break
   case 15:
     if(!beat){
       action('水面之下','上下换岸')
       slide(target,half,136,114,11)
     }else{
       action('倒影成双','两边水线相向而来')
       pair(s=>slide(s>0?target:mirror,s*half,119,113,10))
       disc(old,27,.5,1)
     }
     break
   case 16:
     if(!beat){
       action('铜掌落地','走出掌印')
       disc(target,34)
       pair(s=>disc(pos(target,cross,s*52),24,.21,.73))
     }else{
       action('昨日千手','别回到旧掌印')
       trail(29)
       flock(target,5,84,0,.51,17,0,.32)
     }
     break
   case 17:
     if(!beat){
       action('日轮啮合','远离齿圈')
       flock(target,10,73,0,.65,10)
     }else{
       action('众口夺日','穿过外圈缺齿')
       jaws(cross)
       pulse(origin,D+76,max(0,D-72),12)
     }
     break
   case 18:
     if(!beat){
       action('狼爪裂地','穿过三爪间隙')
       for(let j=-1;j<=1;j++)bar(pos(target,cross,j*43),h,132,9,.13*(j+1),.48+.13*(j+1))
     }else{
       action('雷牙回扑','躲开交叉扑击')
       pair(s=>fly(pos(target,cross,108*s),pos(target,cross,-108*s),18,23*s))
       disc(target,30,.54,1)
     }
     break
   case 19:
     if(!beat){
       action('烛角开天','侧移躲双角')
       blink(h-.37,2,.74)
     }else{
       action('烛龙盘天','避开旋转龙身')
       turn(origin,h,1.55,D+60,12)
       pulse(origin,D+75,max(0,D-52),8)
     }
     break
   case 20:
     if(!beat){
       action('拦轿索亲','从轿侧让路')
       slide(target,h,177,25,21)
     }else{
       action('八抬围亲','向外穿过轿夫')
       flock(target,8,112,0,.78,13)
       slide(old,cross,135,28,15)
     }
     break
   case 21:
     if(!beat){
       action('借寿宴','穿出席心')
       disc(target,28)
       flock(target,8,50,78,.78,12)
     }else{
       action('满席无生','离开宴桌再进圈')
       pulse(old,115,18,12)
       jaws(0,41)
     }
     break
   case 22:
     if(!beat){
       action('七房亮灯','穿过灯隙')
       rain(7,0,48,15)
     }else{
       action('鬼门换位','找门缝')
       bridge(0,52)
       bar(old,0,106,11,.56,1)
     }
     break
   case 23:
     if(!beat){
       action('折纸双亲','离开纸折线')
       pair(s=>bar(target,s*.61,110,9))
     }else{
       action('首尾对折','绕开折面中心')
       pair(s=>turn(target,s*.8,-s*1.6,114,9))
       disc(mirror,31,.5,1)
     }
     break
   case 24:
     if(!beat){
       action('墓兵踏阵','闪出军阵')
       bridge(h,54)
     }else{
       action('荒坟点兵','避开长矛和旧坟')
       trail(20)
       fan(5,.21)
     }
     break
   case 25:
     if(!beat){
       action('戏扇开屏','从扇骨间穿过')
       fan(7,.32)
     }else{
       action('双袖合台','反向躲回袖')
       pair(s=>turn(origin,h+s*.65,-s*1.76,D+53,9))
       disc(old,25,.51,1)
     }
     break
   case 26:
     if(!beat){
       action('踏空一步','沿桥错步')
       rain(5,0,32,18)
     }else{
       action('多走一步','旧桥板依次塌落')
       trail(23)
       slide(target,0,156,23,14)
     }
     break
   case 27:
     if(!beat){
       action('描皮','横穿笔锋')
       turn(target,.82,1.13,97,10)
     }else{
       action('画皮成真','避开画像和本体')
       disc(mirror,37)
       fly(mirror,target,17,30)
       turn(old,.35,1.42,97,12)
     }
     break
   case 28:
     if(!beat){
       action('三炷请愿','绕过香火')
       rain(3,0,59,25)
     }else{
       action('愿火反噬','三道火圈向外扩散')
       for(let j=-1;j<=1;j++)pulse(pos(target,0,j*77),0,84,8,.12*(j+1))
     }
     break
   case 29:
     if(!beat){
       action('命秤倾斜','走到杆外')
       turn(target,0,1.04,132,12)
     }else{
       action('秤盘互换','躲开左右秤盘')
       pair(s=>slide(pos(target,0,48*s),half*s,138,40,12))
       bar(old,.42,145,9,.47,.92)
     }
     break
   case 30:
     if(!beat){
       action('蛟尾出井','远离蛟尾')
       pulse(target,0,104,12)
     }else{
       action('逆流破井','躲开逆浪和蛟首')
       pair(s=>fly(origin,target,19,s*70))
       pulse(old,117,0,11)
     }
     break
   case 31:
     if(!beat){
       action('逆寄昨日','闪开回信')
       fly(target,origin,17,29)
     }else{
       action('昨日退件','信沿来路返回')
       trail(18,true)
       fly(old,target,26,-27)
     }
     break
   case 32:
     if(!beat){
       action('骨灰飞雪','离开灰阵')
       flock(target,7,0,95,1.4,10)
     }else{
       action('倒伞收魂','躲开收拢的伞骨')
       flock(old,7,130,0,1.72,12)
       turn(target,half,PI,67,8)
     }
     break
   case 33:
     if(!beat){
       action('盘根破土','离开根须')
       rain(5,.56,39,23)
     }else{
       action('摇篮落地','旧根发芽再落果')
       trail(19)
       flock(target,5,0,98,-.57,16)
     }
     break
   case 34:
     if(!beat){
       action('月沉水底','避开月轮')
       pulse(target,72,0,11)
       disc(target,21,0,.26)
     }else{
       action('捞月回潮','闪过弯月再避潮')
       pair(s=>fly(origin,target,20,65*s))
       sweep(half,98,9)
     }
     break
   case 36:
     if(!beat){
       action('朱笔点名','错开三笔')
       blink(0,3,PI/3)
     }else{
       action('生死簿除名','墨迹沿脚步蔓延')
       trail(22)
       bar(target,.9,101,12,.55,1)
       bar(target,-.9,101,12,.55,1)
     }
     break
   case 37:
     if(!beat){
       action('迁床借路','从床脚绕过')
       slide(target,0,153,31,18)
     }else{
       action('梦屋搬迁','远离新旧床位')
       disc(old,45,0,.54)
       disc(target,45,.5,1)
       fly(old,target,21,38)
     }
     break
   case 38:
     if(!beat){
       action('烛油流淌','侧移躲烛泪')
       rain(5,h,28,20)
     }else{
       action('吹灯拔蜡','避开旧蜡再穿火')
       trail(24)
       fan(3,.53)
     }
     break
   case 40:
     if(!beat){
       action('吞声铃','走出铃心')
       pulse(target,0,80,13)
     }else{
       action('哭声回谷','停手静步避回声')
       pair(s=>pulse(pos(target,0,68*s),0,114,9))
     }
     break
   case 41:
     if(!beat){
       action('六指点穴','绕过指尖')
       flock(target,6,0,68,.25,14)
     }else{
       action('掌中乾坤','逃出合拢的手掌')
       flock(target,6,105,0,-.46,14)
       disc(target,27,.64,1)
     }
     break
   case 42:
     if(!beat){
       action('城心鼓动','躲过两拍鼓点')
       pulse(target,0,75,10,0,.53)
       pulse(target,0,75,10,.53,1)
     }else{
       action('城墙夹击','先躲墙再闪震波')
       jaws(0,137)
       pulse(target,0,93,10,.45)
     }
     break
   case 43:
     if(!beat){
       action('倒悬法印','离开倒掌')
       rain(3,half,48,26)
     }else{
       action('佛手翻天','顺着掌阵旋转')
       turn(target,0,2.24,125,12)
       flock(old,4,85,0,.8,12)
     }
     break
   case 44:
     if(!beat){
       action('白骨撑篙','远离长篙')
       bar(target,h,173,12)
       slide(target,cross,96,24,8)
     }else{
       action('拆舟成骨','横移躲开骨刺')
       fan(5,.43)
       rain(5,half,39,16)
     }
     break
   case 45:
     if(!beat){
       action('空棺出行','绕开棺头')
       slide(target,h,144,20,26)
     }else{
       action('三棺封路','侧移绕棺')
       for(let i=-1;i<=1;i++)slide(pos(target,cross,i*72),h,177,17,18,.1*(i+1))
     }
     break
   case 46:
     if(!beat){
       action('剪落人影','离开剪口')
       pair(s=>turn(target,s*.57,s*1.05,79,8))
     }else{
       action('影市换身','避开原影和剪口')
       trail(22,true)
       blink(h,2,half)
     }
     break
   case 47:
     if(!beat){
       action('泉眼开合','走出瞳孔')
       disc(target,31)
       pulse(target,74,0,9,.28)
     }else{
       action('百眼汇聚','背对泉眼避视线')
       flock(target,8,126,0,1,12)
       bar(old,angle(old,target),187,9,.4,.7)
     }
     break
   case 48:
     if(!beat){
       action('叩关两响','闪过两道门闩')
       blink(half,2,half)
     }else{
       action('三叩天门','越过横闩再出门')
       jaws(0,104)
       slide(target,half,114,101,9,.32)
       disc(first,26,.68,1)
     }
     break
   case 49:
     if(!beat){
       action('铺卷为牢','离开摊开的书页')
       pair(s=>slide(target,0,s*155,74,11))
     }else{
       action('末页抹名','躲开墨迹再离开合卷处')
       trail(23,true)
       jaws(0,114)
       disc(old,29,.62,1)
     }
     break
   default:throw Error('Unknown boss move '+id)
   }
 }
 lock()
 // Sampling is independent of the render rate. Stop recording when the
 // second attack locks so that a dodge never moves its destination.
 let sampleAt=0
 const clock=e=>clamp(((age-wind)/active-e.start)/(e.end-e.start))
 function hidden(){
   if(!beat)return false
   if(id===5||id===47)return cos(p.angle-angle(p,a))<-.16
   if(id===40)return !p.moving&&!p.shot&&!p.swing&&!p.dash
   return false
 }
 function contains(o){
   return o.center?abs(dist(o.center,p)-o.r)<=o.width:touches(o,p)
 }
 function paint(g,o,live,t,alpha){
   g.save();g.globalAlpha*=alpha
   if(o.center){
     const {x,y}=o.center,r=o.r,b=o.width
     const circle=(u,n,col)=>{
       if(u<=0)return
       g.beginPath();g.arc(x,y,u,0,T);g.strokeStyle=col;g.lineWidth=n;g.stroke()
     }
     const low=max(0,r-b),high=r+b
     circle((high+low)/2,high-low,live?c+'88':'#e5243a55')
     circle(high,live?2:1.3,live?white:hot)
     circle(low,1.6,live?white:hot)
     if(r===0||live){
       const count=r?min(12,max(4,Math.round(r/18))):1
       for(let i=0;i<count;i++){
         const u=t*.65+i*T/count
         g.save();g.translate(x+r*cos(u),y+r*sin(u))
         const k=min(.93,b/18)
         g.scale(k,k);window.bossAspects.token(g,id,c,live?1:clamp(age/wind),t+i);g.restore()
       }
     }
   }else{
     band(g,o,live?1:clamp(age/wind),live,c)
     if(live)texture(g,o,id,t,1,true,.12,c,'')
   }
   g.restore()
 }
 function guide(g,e){
   const start=e.path(0),end=e.path(1)
   g.save();g.globalAlpha*=.62
   if(start.center){
     if(dist(start.center,end.center)>1){
       let prev=start.center
       for(let j=1;j<=12;j++){
         const next=e.path(j/12).center
         stroke(g,prev.x,prev.y,next.x,next.y,hot,1.6);prev=next
       }
     }else if(start.r!==end.r){
       const {x,y}=start.center
       for(let j=0;j<12;j++){
         const u=T*j/12,from=pos({x,y},u,start.r),to=pos({x,y},u,end.r)
         stroke(g,from.x,from.y,to.x,to.y,hot,1)
       }
     }
   }else{
     for(const f of [0,1]){
       let prev=point(start,f)
       for(let j=1;j<=8;j++){
         const next=point(e.path(j/8),f)
         stroke(g,prev.x,prev.y,next.x,next.y,hot,1);prev=next
       }
     }
   }
   g.restore()
 }
 return {get name(){return title},get tip(){return tip},get beat(){return beat},
   get pose(){return {wind:age<wind?age/wind:0,strike:age>=wind?clamp(1-(age-wind)/.6):0}},
   update(dt,{cue,hurt}){
     const prev=age;age+=dt
     if(!beat&&age>=sampleAt){memory.push({x:p.x,y:p.y});sampleAt+=.11}
     if(!prev)cue?.(id,false,beat)
     if(prev<wind&&age>=wind)cue?.(id,true,beat)
     for(const e of events){
       if(hit||age<wind+active*e.start||prev>wind+active*e.end)continue
       if(!hidden()&&contains(e.path(clock(e)))){hit=true;hurt()}
     }
     if(age<wind+active+.18)return false
     if(beat||!a.rage)return true
     beat=1;lock();return false
   },
   draw(g,t){
     g.save()
     if(hidden())g.globalAlpha*=.28
     const tick=(age-wind)/active
     for(const e of events){
       if(tick>e.end)continue
       if(tick<e.start){
         guide(g,e)
         paint(g,e.path(0),false,t,.77)
         const u=clamp(age/(wind+active*e.start))
         paint(g,e.path(u),false,t,.34)
       }else paint(g,e.path(clock(e)),true,t,1)
     }
     g.restore()
   }
 }
}
window.caseManeuver=(a,p,outside,wall)=>{
 const id=a.formArt.id
 return id===35?web(a,p,outside,wall):id===39?cavalry(a,p,outside,wall):ritual(a,p)
}
})()
