// The title landscape is baked once on the same native grid as the arenas.
;(()=>{
 const {round:R,sin:S,cos:C,abs:A,sqrt}=Math
 const gold='#ffd28b',paper='#fff3d4',mist='#a5c4d1',jade='#89e4dc',dark='#081625'
 let base,g,seed=725,areas=[]
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function glow(x,y,r,c){
   const f=g.createRadialGradient(x,y,0,x,y,r)
   f.addColorStop(0,c);f.addColorStop(1,'#ff990000');rect(x-r,y-r,r*2,r*2,f)
 }
 function line(x,y,X,Y,w,c){
   const l=Math.max(1,A(X-x),A(Y-y))
   for(let j=0;j<=l;j++)rect(x+(X-x)*j/l,y+(Y-y)*j/l,w,w,c)
 }
 function pine(x,y,h,col){
   rect(x,y-h,2,h,col)
   for(let j=0;j<h*.9;j+=2){
     const r=(.06+rand()*.28)*j
     rect(x-r,y-h+j,2*r+1,2,col)
   }
 }
 function pagoda(x,y,n,w){
   for(let i=0;i<n;i++){
     const r=w-i*3,b=y-i*16
     rect(x-r*.56,b-13,r*1.12,15,'#122139')
     rect(x-r*.49,b-10,r*.98,6,'#a45232')
     for(let j=-r*.45;j<r*.5;j+=4)rect(x+j,b-9,2,5,rand()<.45?'#f7b854':'#ffdb82')
     rect(x-r*.7,b-3,r*1.4,2,'#040f22')
     for(let j=-r;j<=r;j++){
       const k=A(j/r),v=b-10-6*k**6
       rect(x+j,v-11*(1-k),1,4+11*(1-k),'#0e1b2f')
       rect(x+j,v-11*(1-k),1,1,'#6ba4af')
       rect(x+j,v+2,1,1,'#af6342')
     }
     for(const d of [-1,1])rect(x+d*(r-2),b-11,1,3,gold)
     glow(x,b-7,22,'#ff762934')
   }
   rect(x-1,y-n*16-16,2,20,'#10213a')
   for(let j=0;j<3;j++)rect(x-3,y-n*16-6-j*3,6,1,'#132c3f')
 }
 function bake(){
   base=document.createElement('canvas');base.width=480;base.height=270;g=base.getContext('2d')
   const sky=g.createLinearGradient(0,0,0,184)
   for(const [k,c] of [[0,'#0b1631'],[.45,'#285175'],[.82,'#67a4ad'],[1,'#f8bd89']])sky.addColorStop(k,c)
   rect(0,0,480,270,sky)
   for(let i=0;i<210;i++)rect(480*rand(),rand()*116,1,1,'#d7faff77')
   glow(332,68,98,'#d1f8e862')
   for(let i=-34;i<=34;i++){const r=sqrt(34**2-i*i);rect(332-r,68+i,2*r+1,1,'#ffefbe')}
   for(let j=0;j<42;j++){
     const x=rand()*480,y=45+rand()*79
     for(let k=0;k<4;k++)rect(x+rand()*24,y+k*2,rand()*86,2,'#6296aa42')
   }
   for(let j=0;j<4;j++){
     const col=['#4b8297','#356381','#214560','#132c48'][j]
     for(let x=0;x<480;x++){
       const y=99+j*20+19*S(x*.032+2*j)+8*C(x*.083+j)+3*S(x*.22)+rand()*3
       rect(x,y,1,192-y,col)
       if(j>1&&rand()<.13)pine(x,y+4,7+rand()*16,col)
     }
     for(let k=0;k<50;k++)rect(rand()*480,126+j*15+rand()*17,rand()*84,1,'#aee8dd19')
   }
   for(let x=338;x<480;x++){
     const y=147+14*C(x*.055)+5*S(x*.12)
     rect(x,y,1,200-y,'#0e2035')
     if(rand()<.13)pine(x,y+3,12+rand()*24,'#0e2035')
   }
   pagoda(399,151,5,32);pagoda(356,155,1,25);pagoda(451,147,2,26)
   for(let j=0;j<160;j++)rect(320+rand()*160,151+rand()*25,1+rand()*3,1,rand()<.3?'#ffac58':'#0e2035')
   rect(0,181,480,89,'#153852')
   for(let i=0;i<580;i++)rect(rand()*480,181+rand()*58,3+rand()*22,1,rand()<.5?'#6bbfc73d':'#0619316a')
   for(let i=0;i<164;i++)rect(329+(rand()-.5)*55,181+rand()*42,rand()*10,1,'#fff2bb4b')
   // Wet planks and balustrade.
   rect(0,218,480,52,'#091322')
   for(let j=0;j<7;j++){
     rect(0,218+j*8,480,6,'#17283c')
     for(let i=0;i<54;i++)rect(rand()*480,218+j*8+rand()*4,rand()*27,1,'#4760775e')
   }
   for(let i=0;i<2;i++){
     const x=i?370:0,w=i?110:232
     rect(x,192,w,6,'#451f2a');rect(x,191,w,1,'#db8549');rect(x,204,w,4,'#532834')
     for(let j=0;j<3;j++){
       const X=i?375+j*47:225-j*65
       rect(X-5,182,10,39,'#0a1423');rect(X-4,182,3,36,'#6f3232');rect(X-7,183,14,4,'#261625');rect(X-6,182,12,1,'#fcad56')
     }
   }
   for(let i=0;i<260;i++)rect(389+rand()*91,218+rand()*47,rand()*9,1,'#ef7b363a')
   for(let i=0;i<2;i++){
     const x=i?480:0,d=i?-1:1
     line(x,66,x+74*d,0,10,'#131124');line(x+25*d,35,x+110*d,22,3,'#151326')
     for(let j=0;j<430;j++){
       const X=rand()*127,Y=rand()*Math.max(6,68-X*.48)
       rect(x+d*X,Y-12,3+rand()*6,2+rand()*4,['#1d172a','#481d31','#7c2432','#ab3531'][j%4])
     }
   }
 }
 function lantern(x,y,t){
   const d=R(2*S(t*1.7))
   rect(x,0,2,y,'#1d1522');x+=d
   glow(x,y+13,54,'#ff702e92')
   for(let i=-12;i<=12;i++){
     const k=A(i),h=R(16-k*k*.042)
     rect(x+i,y+15-h,1,2*h,k>9?'#9e2023':k>6?'#ec4628':k>3?'#ff8428':'#ffca58')
   }
   for(let i=0;i<6;i++)rect(x-11,y+4+i*4,23,1,'#98201e66')
   for(const j of [y-3,y+29]){rect(x-9,j,19,4,'#39192a');rect(x-8,j,17,1,gold)}
   for(let j=0;j<15;j++)rect(x-2+S(t*2+j*.2)*2,y+33+j,5,1,'#bd3029')
 }

 function crossing(t){
   // The reflected column widens towards the viewer. Fade wavelets at both ends.
   for(let j=0;j<39;j++){
     const k=(j*.619+t*.23)%1,a=S(k*Math.PI),x=332+S(j*34)*(8+k*24)+4*C(5*k+t*1.5)
     rect(x-6,182+k*35,4+R(14*a),1,a>.8?'#fff4baab':'#d0ffff59')
   }
   for(let j=0;j<9;j++){
     const k=(t*.52+j*.273)%1,x=251+j*37%115,y=184+j*17%32
     if(k>.69)continue
     rect(x-k*9,y,1+k*17,1,k>.44?'#99c6d02a':'#aed2db75')
     rect(x-k*5,y+2,k*11,1,'#bad7e435')
   }
   // One distant flock travels across the moon, with staggered wing beats.
   for(let j=0;j<5;j++){
     const x=470-(t*13+105)%285-A(j-2)*9,y=61+j*5+4*S(t*1.27+j*.26)
     if(x<241||x>416)continue
     g.globalAlpha=Math.min(1,(x-241)/22,(416-x)/22)
     const flap=R(2.5*S(6*t+j*3))+1
     for(const d of [-1,1])line(x,y,x+d*(j===2?5:3),y-flap,1,'#13253c')
     rect(x-1,y,2,1,'#09152b');g.globalAlpha=1
   }
 }
 function pilgrim(t){
   const ink='#060d1a',navy='#122137',blue='#2c4a61',edge='#8cc9cb',sun='#ffcd87'
   const wind=S(t*2.8)+.5*S(t*4.9),breath=R(.75*S(t*2.4))
   // Integer scanlines keep the silhouette sharp as the cloth moves.
   function shape(c,...pts){
     const ys=pts.filter((_,i)=>i%2)
     for(let y=Math.min(...ys);y<Math.max(...ys);y++){
       const p=[]
       for(let i=0;i<pts.length;i+=2){
         const j=(i+2)%pts.length,a=pts[i+1],b=pts[j+1]
         if((a>y)!==(b>y))p.push(R(pts[i]+(pts[j]-pts[i])*(y-a)/(b-a)))
       }
       p.sort((a,b)=>a-b)
       for(let i=0;i<p.length;i+=2)rect(p[i],y,p[i+1]-p[i]+1,1,c)
     }
   }
   g.save();g.translate(295,228)
   for(let i=0;i<6;i++)rect(-32-i*3,i-1,58+i*4,1,'#040919a1')
   for(const d of [-1,1]){
     const x=d*12
     line(x*.5-4,-33,x-4,-10,9,ink)
     rect(x-3,-12,7,11,ink);rect(x-4,-3,10,4,ink)
     rect(x-1,-2,8,3,ink);rect(x+3,-12,1,9,blue);rect(x+1,-3,5,1,d>0?sun:edge)
     line(x-3,-17,x+2,-16,1,blue)
     for(let j=0;j<3;j++)line(x-2,-12+j*3,x+2,-10+j*3,1,navy)
     rect(x+2,-2,4,1,'#764639')
   }
   g.translate(0,breath)
   // Blade, brass throat and wound hilt.
   line(-11,-32,-53,-14,5,ink);line(-12,-32,-53,-14,1,edge)
   line(-11,-31,-51,-14,2,'#294359')
   for(const i of [0,3])line(-53+i,-14-i*.43,-52+i,-11-i*.43,1,sun)
   line(6,-38,39,-51,4,ink);line(6,-38,39,-51,1,sun)
   for(let i=0;i<6;i++)line(24+3*i,-44-i*1.2,25+3*i,-42-i*1.2,1,i===5?sun:'#ba5d37')
   line(20,-49,24,-38,3,ink);line(20,-49,24,-38,1,gold)
   shape(ink,-8,-60,10,-59,16,-54,23,-35,16,-31,11,-33,19,-19,3,-14,-21,-17,-16,-40)
   shape(blue,10,-58,16,-54,21,-36,15,-40)
   line(15,-55,22,-36,1,sun);line(16,-35,21,-37,1,'#9a4632')
   // Cape folds fan out from the collar. Only the free hem catches the gust.
   const hem=R(-37+wind*3),lift=R(2*S(t*2.8-.45))
   shape(ink,0,-60,12,-56,13,-44,9,-39,16,-21,7,-18,-3,-22,-15,-17,-27,-24,hem,-23+lift,hem+5,-28+lift,hem-7,-28+lift,-26,-35,-15,-53)
   shape(navy,-3,-58,11,-55,9,-46,-4,-31,-15,-23,-24,-27,hem+2,-26+lift,-22,-36,-15,-52)
   shape(blue,-14,-53,2,-59,-9,-46,-28,-31,hem,-29+lift,-25,-36)
   shape('#203953',3,-56,11,-55,9,-43,-1,-27,-8,-23,-2,-40)
   shape('#38596b',9,-52,10,-45,6,-37,4,-34)
   line(-15,-52,-25,-36,1,'#588996');line(9,-57,14,-52,1,sun)
   line(8,-40,14,-23,1,'#c0734c')
   rect(-7,-72,16,15,ink)
   for(let i=0;i<59;i++){
     const k=i/59,y=-59-9*k+k*(5*S(t*4.5-i*.16)+2*S(t*2.5-i*.17))
     const h=R(7-5*k)
     rect(-6-i,y,1,h+1,'#670f26');rect(-6-i,y,1,h,i%21<7?'#dc2d26':'#ad1e23')
     rect(-6-i,y,1,1,'#ff6a36')
   }
   shape('#a71922',-11,-64,10,-64,12,-56,-7,-54,-14,-57)
   line(-7,-56,10,-59,2,'#ee3e29');rect(10,-61,2,5,sun)
   // Straw hat with a low dark brim and lit woven ribs.
   shape(ink,-23,-66,0,-83,24,-69,15,-65,-12,-63)
   shape('#703e2b',-22,-67,0,-82,24,-69)
   shape('#bf783c',0,-82,23,-69,6,-70)
   for(let j=-20;j<=21;j+=4)line(0,-81,j,-69-R(j*.07),1,j<3?'#41232a':'#ffaf57')
   line(-22,-67,24,-70,2,'#402028');line(-22,-67,24,-70,1,'#da904c')
   line(0,-82,24,-70,1,gold);rect(-3,-83,7,2,ink);rect(-2,-83,6,1,sun)
   g.restore()
 }
 function backdrop(ctx,t){
   if(!base)bake()
   g=ctx;g.drawImage(base,0,0)
   crossing(t);lantern(445,48,t);pilgrim(t)
   for(let i=0;i<128;i++){
     const Y=(i*79+t*(91+i%7*11))%270,X=(i*197+480-Y*.25)%480
     rect(X,Y,1,4,'#c3f3ff30')
   }
   for(let i=0;i<21;i++){
     const y=(t*(13+i%6)+i*57)%270,x=(i*239+480-y*.76+10*S(t+i))%480
     rect(x,y,4,2,'#c44531');rect(x+2,y-1,2,1,'#f78a40')
   }
   const shade=g.createLinearGradient(0,0,278,0)
   shade.addColorStop(0,'#050d1ef7');shade.addColorStop(.56,'#081526e9');shade.addColorStop(1,'#08152500')
   rect(0,0,278,270,shade)
 }
 window.titleScene=backdrop
 window.menuAction=(x,y)=>areas.find(([,a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)?.[0]
 window.paintMenu=function(u,t,o){
   const {page,focus,rows,title,subtitle,foot,touch}=o
   areas=[]
   u.save();u.textAlign='center';u.textBaseline='middle'
   function word(s,x,y,n,c=paper,face=false){
     u.fillStyle=c;u.font='bold '+n+'px '+(face?'KaiTi,STKaiti,':'')+'"Microsoft YaHei",sans-serif';u.fillText(s,x,y)
   }
   function box(x,y,w,h,c){u.fillStyle=c;u.fillRect(x,y,w,h)}
   const main=page==='home',x=119,w=main?144:190
   if(main){
     word('夜灯录',110,61,48,'#793224',true)
     word('夜灯录',110,59,48,paper,true)
     box(188,44,14,29,'#b62e24');word('听',195,52,9);word('雨',195,65,9)
     box(60,92,43,.65,'#bd9556');box(135,92,43,.65,'#bd9556')
     word('◆',119,92,6,gold)
     const active=focus===0
     areas.push(['playNow',39,110,160,44])
     box(39,110,160,44,active?'#bd3927':'#802b23')
     box(40,111,158,1,'#ffbc71');box(40,152,158,1,'#e58750')
     word(rows[0][0],x,125,16,paper,true)
     word(subtitle,x,143,8.5,'#ffdfae')
     for(let i=1;i<4;i++){
       const [label,action]=rows[i],y=171+(i-1)*25
       areas.push([action,45,y-12,148,24])
       if(focus===i){box(45,y-11,148,22,'#354653');word('◆',62,y,5,gold)}
       word(label,x,y,10.5,focus===i?gold:paper)
     }
     word([touch?'轻点开始游戏':'按回车开始游戏','查看地图，选择想去的关卡','只打 Boss  ·  连闯六关  ·  升级','声音、画面和操作说明'][focus],x,250,8.5,mist)
     u.restore();return
   }else{
     word(title,x,40,24,paper,true)
     word(subtitle,x,66,8.3,mist)
     areas.push(['back',398,7,76,28]);box(404,9,64,24,'#081525ce');word('‹  返回',436,21,9,paper)
   }
   const step=main?32:Math.min(32,148/rows.length)
   rows.forEach(([label,action,detail],i)=>{
     const y=(main?121:94)+step*i,active=i===focus,h=step-2
     const stagePicker=action==='next'
     if(stagePicker)areas.push(['prev',x-w/2,y-h/2,34,h])
     areas.push([action,x-w/2,y-h/2,w,h])
     if(active){
       for(let j=0;j<h;j++){
         const n=R(2*S(j*3.82)+A(j-h/2)*.25)
         box(x-w/2+n,y-h/2+j,w-2*n,1,j%7===0?'#9c3025':'#ad3727')
       }
       box(x-w/2+6,y-h/2+1,w-12,.7,'#ffbd69')
       box(x-w/2+6,y+h/2-2,w-12,.6,'#ef8847')
       if(!stagePicker){
         word('◆',x-w/2+12,y,5,gold);word('◆',x+w/2-12,y,5,gold)
       }
     }
     if(stagePicker){
       for(const d of [-1,1]){
         const edge=x+d*(w/2-17)
         box(edge-12,y-10,24,20,active?'#691e1c88':'#28425599')
         for(let j=-4;j<=4;j++)box(edge+d*(2-A(j))-1,y+j,2,1,gold)
       }
     }
     if(detail){
       word(label,x-46,y,10,active?paper:mist);word(detail,x+34,y,10,active?paper:gold)
     }else word(label,x,y,main?13:11,active?paper:'#f1e4ca',true)
   })
   if(page==='practice'){
     word(touch?'点左右箭头切换关卡':'选中关卡后按 ← → 或点箭头切换',x,239,8,gold)
     word(foot,x,253,8,mist)
   }else if(!main&&foot)word(foot,x,250,8,mist)
   u.restore()
 }
})()
