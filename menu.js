// The title landscape is baked once on the same native grid as the arenas.
;(()=>{
 const {round:R,sin:S,cos:C,abs:A,sqrt}=Math
 const gold='#ffd28b',paper='#fff3d4',mist='#a5c4d1',jade='#89e4dc',dark='#081625'
 let base,g,seed=725,areas=[],paintedPage
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function glow(x,y,r,c){
   const f=g.createRadialGradient(x,y,0,x,y,r)
   f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,f)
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
     const r=w-i*3,b=y-i*17
     rect(x-r*.56,b-13,r*1.12,15,'#122139')
     rect(x-r*.49,b-10,r*.98,6,'#a45232')
     for(let j=-r*.45;j<r*.5;j+=4)rect(x+j,b-9,2,5,rand()<.45?'#f7b854':'#ffdb82')
     rect(x-r*.7,b-3,r*1.4,2,'#040f22')
     for(let j=-r;j<=r;j++){
       const k=A(j/r),v=b-10-8*k**5,top=v-12*(1-k)**2
       rect(x+j,top,1,v-top+4,'#091529')
       if(j%4===0)rect(x+j,top+1,1,v-top,'#243651')
       rect(x+j,top,1,1,j<0?'#abd5cf':'#53698a')
       rect(x+j,v+2,1,1,'#f79d5c')
       if(j%5===0)rect(x+j,v+4,1,2,'#531f2b')
     }
     for(const d of [-1,1]){
       const X=x+d*(r-2)
       rect(X,b-19,1,8,'#242137');rect(X-1,b-11,3,4,'#f45625')
       rect(X,b-10,1,2,'#fff1a4');glow(X,b-9,7,'#ff7f3666')
     }
     glow(x,b-7,22,'#ff762934')
   }
   rect(x-1,y-n*16-16,2,20,'#10213a')
   for(let j=0;j<3;j++)rect(x-3,y-n*16-6-j*3,6,1,'#132c3f')
 }
 function bake(){
   base=document.createElement('canvas');base.width=480;base.height=270;g=base.getContext('2d')
   const sky=g.createLinearGradient(0,0,0,184)
   for(const [k,c] of [[0,'#080d22'],[.38,'#38203b'],[.73,'#973549'],[1,'#ff8759']])sky.addColorStop(k,c)
   rect(0,0,480,270,sky)
   for(let i=0;i<210;i++)rect(480*rand(),rand()*116,1,1,'#d7faff77')
   glow(321,72,149,'#e625369e');glow(321,72,91,'#ff64259c')
   const moon=g.createLinearGradient(0,11,0,125)
   moon.addColorStop(0,'#ffdda3');moon.addColorStop(.47,'#ff7545');moon.addColorStop(1,'#d31938')
   for(let i=-59;i<=59;i++){
     const r=R(sqrt(59**2-i*i))
     rect(321-r,72+i,2*r+1,1,moon)
     for(let j=-r;j<r;j+=2){
       const rock=S(j*.21+i*.05)+C(i*.36-j*.09)+S((i+j)*.48)+rand()*.8
       if(rock>1.65)rect(321+j,72+i,2,1,rock>2.5?'#ae273042':'#c93a3829')
     }
   }
   for(let j=0;j<14;j++){
     const x=rand()*480,y=35+rand()*77
     for(let k=0;k<7;k++)rect(x+rand()*32,y+k,rand()*78,1,'#a2d3d927')
   }
   for(let j=0;j<4;j++){
     const col=['#883446','#52233c','#2a2037','#101c32'][j]
     for(let x=0;x<480;x++){
       const y=109+j*18+15*S(x*.032+2*j)+8*C(x*.083+j)+3*S(x*.22)+rand()*3
       rect(x,y,1,192-y,col)
       if(rand()<.5)rect(x,y+1,1,rand()*16,'#b8ece617')
       if(j>1&&rand()<.13)pine(x,y+4,7+rand()*16,col)
     }
     const fog=g.createLinearGradient(0,111+j*16,0,143+j*16)
     fog.addColorStop(0,'#abebe900');fog.addColorStop(1,'#c7bad94a')
     rect(0,111+j*16,480,33,fog)
   }
   for(let x=338;x<480;x++){
     const y=147+14*C(x*.055)+5*S(x*.12)
     rect(x,y,1,200-y,'#0e2035')
     if(rand()<.13)pine(x,y+3,12+rand()*24,'#0e2035')
   }
   pagoda(391,139,5,38);pagoda(354,152,2,19);pagoda(451,147,2,26)
   for(let j=0;j<9;j++){
     const x=332+j*19,y=154+6*S(j*1.7)
     rect(x-11,y,23,28,'#0a1d31')
     for(let k=-14;k<=14;k++)rect(x+k,y-7+A(k)*.38,1,8,'#14223a')
     for(let k=0;k<5;k++)rect(x-8+k*4,y+3,2,4,rand()<.28?'#773d36':'#ffb455')
     glow(x,y+4,13,'#ff762b3d')
   }
   // Stone moon bridge, with the arch open to the mist beyond.
   for(let x=202;x<363;x++){
     const v=(x-283)/81,y=R(151+23*v*v)
     rect(x,y,1,7,'#101b32');rect(x,y,1,1,'#ffb77a')
     rect(x,y-5,1,1,'#362539')
     if(x%7===0)rect(x,y-7,2,7,'#11182c')
     const h=R(181-23*sqrt(Math.max(0,1-(v*1.55)**2)))
     if(h>y+6)rect(x,y+6,1,h-y-6,'#16263c')
     if(x%26===0){rect(x-1,y-9,3,4,'#ff9040');glow(x,y-8,9,'#ff87475f')}
   }
   const lake=g.createLinearGradient(0,181,0,218)
   lake.addColorStop(0,'#346981');lake.addColorStop(1,'#0a243c')
   rect(0,181,480,39,lake)
   for(let j=0;j<36;j++){
     const d=R(S(j*2.7)*3+rand()*4)
     g.drawImage(base,0,179-j,480,1,d,181+j,480,1)
     rect(0,181+j,480,1,'#15355677')
   }
   for(let i=0;i<580;i++)rect(rand()*480,181+rand()*58,3+rand()*22,1,rand()<.5?'#6bbfc73d':'#0619316a')
   for(let i=0;i<164;i++)rect(316+(rand()-.5)*55,181+rand()*37,rand()*10,1,'#ff87514b')
   // Wet planks and balustrade.
   rect(0,218,480,52,'#091322')
   for(let j=0;j<7;j++){
     rect(0,218+j*8,480,6,'#17283c')
     for(let k=0;k<5;k++){
       const X=R((k+.29*(j%2))*112+j*4)
       rect(X,218+j*8,2,6,'#08122a')
       rect(X+4,221+j*8,2,1,'#aac2c6')
     }
     for(let i=0;i<54;i++)rect(rand()*480,218+j*8+rand()*4,rand()*27,1,'#4760775e')
   }
   for(let i=0;i<2;i++){
     const x=i?382:0,w=i?98:224
     rect(x,192,w,6,'#451f2a');rect(x,191,w,1,'#db8549');rect(x,204,w,4,'#532834')
     for(let j=0;j<3;j++){
       const X=i?386+j*43:218-j*65
       rect(X-5,182,10,39,'#0a1423');rect(X-4,182,3,36,'#6f3232');rect(X-7,183,14,4,'#261625');rect(X-6,182,12,1,'#fcad56')
       rect(X-6,213,12,3,'#402433');rect(X-6,213,12,1,'#a05740')
       rect(X-6,188,12,1,'#c67949');rect(X-7,218,14,3,'#080f20')
       for(let k=0;k<5;k++)rect(X-4+k,181-k,9-2*k,1,k===4?'#ffca78':'#9e4e33')
     }
   }
   for(let i=0;i<430;i++)rect(389+rand()*91,218+rand()*47,rand()*9,1,'#ef7b363a')
   for(let j=0;j<85;j++)rect(310+rand()*59,220+rand()*48,rand()*19,1,'#98def233')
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
   const d=R(3*S(t*1.7))
   line(x,0,x+d,y,2,'#1d1522');x+=d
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
   // Distant paper lanterns rise from the valley, fading below the tree line.
   for(let i=0;i<6;i++){
     const a=(i*.618+t*(.019+i%3*.008))%1
     const x=221+i*47%46+7*S(i*2+a*5),y=140-a*142
     const w=i%3===0?5:3
     g.globalAlpha=Math.min(1,a*7,(1-a)*6)*.94
     glow(x,y,w*2.8,'#ff6d27b0')
     rect(x-w/2,y-w,w,w+1,'#f24b22')
     rect(x-w/2+1,y-w+1,w-2,w,'#ffcf64')
     rect(x-1,y,2,1,'#fff0ac')
   }
   g.globalAlpha=1
   for(let j=0;j<12;j++){
     const a=(t*.91+j*.281)%1
     const X=220+j*97%251,Y=222+j*37%45
     const w=R(a*8)
     g.globalAlpha=(1-a)*.62
     rect(X-w,Y,w*2+1,1,'#91c3ce')
     if(a<.24)rect(X,Y-3+a*9,1,2,'#d8f9ff')
   }
   g.globalAlpha=1
   // The reflected column widens towards the viewer. Fade wavelets at both ends.
   for(let j=0;j<39;j++){
     const k=(j*.619+t*.23)%1,a=S(k*Math.PI),x=321+S(j*34)*(8+k*24)+4*C(5*k+t*1.5)
     rect(x-6,182+k*35,4+R(14*a),1,a>.8?'#ff9065ab':'#ff858459')
   }
   for(let j=0;j<9;j++){
     const k=(t*.52+j*.273)%1,x=251+j*37%115,y=184+j*17%32
     if(k>.69)continue
     rect(x-k*9,y,1+k*17,1,k>.44?'#99c6d02a':'#aed2db75')
     rect(x-k*5,y+2,k*11,1,'#bad7e435')
   }
   moonBride(t)
   procession(t)
 }
 // A veiled face behind the procession, dissolving into the lower moon.
 function moonBride(t){
   g.save()
   g.translate(321,56+R(S(t*.7)*1.5))
   const ink='#210e22',wine='#6f1729'
   for(let j=-38;j<43;j++){
     const y=j+38,q=Math.min(1,y/64)
     g.globalAlpha=.9*Math.min(1,y/9,(43-j)/33)
     const w=R(36*sqrt(Math.max(0,1-(Math.min(0,j+5)/34)**2))+q*7)
     const jaw=R(23*sqrt(Math.max(0,1-((j+4)/33)**2))*(1-Math.max(0,j)*.012))
     const mid=R(j*.12)
     if(!w)continue
     rect(mid-w,j,2*w,1,ink)
     for(const d of [-1,1]){
       rect(mid+d*(w-3),j,3,1,wine)
       for(let n=0;n<4;n++)rect(mid+d*(w-9-n*4+S(j*.17+n)),j,1,1,'#80314377')
     }
     if(j<-19||!jaw)continue
     rect(mid-jaw,j,2*jaw,1,'#bd5b4c')
     rect(mid-jaw+3,j,2*jaw-6,1,j<-10?'#e68960':'#ffc684')
     rect(mid-jaw+5,j,Math.max(0,jaw-5),1,'#ffde9b')
     if(j>3&&j<22)rect(mid-11,j,1,1,'#aa2128')
     if(j>3&&j<14)rect(mid+12,j,2,1,'#9a252a')
   }
   g.globalAlpha=.98
   const open=Math.min(1,A(S(t*.54+1))*16)
   for(const d of [-1,1]){
     for(let i=0;i<14;i++){
       const x=d*(5+i),y=R(2-i*.25),h=R(3*S(i*Math.PI/14)*open)
       rect(x,y-h,1,2*h+2,ink)
       rect(x,y-6-R(S(i*.24)*2),1,1,wine)
     }
     glow(11*d,1,8,'#ff1600b4')
     rect(11*d,1-R(2*open),1,4*open,'#fff9bf')
     for(let i=0;i<5;i++){
       const x=d*(5+i*6)
       line(x,-18,x+d*9,-31+i,2,'#ff5838')
       rect(x+d*9-1,-33+i,4,4,'#ffcb70')
       line(x,-16,x+d*7,-13-i,2,wine)
     }
     for(let i=0;i<7;i++){
       const x=d*(17+i),length=32+R(S(i*5)*14)
       for(let j=0;j<length;j++)rect(x+d*R(4*S(j*.08+t*.4+i*.12)),j-16,1,1,ink)
     }
   }
   rect(-1,-16,3,7,'#a72129');rect(-3,-14,7,1,gold)
   line(-4,16,4,16,1,'#8c1725');rect(-1,17,4,1,'#c32528')
   g.restore()
 }
 // A cut-paper wedding crosses the moon. Everything fades at the cloud banks.
 function procession(t){
   const ink='#231023',rim='#ffbd80',wine='#781628'
   const center=321+((t*5+103)%236)-118
   const ground=x=>103+R((x-321)**2*.0014)
   const fade=x=>Math.max(0,Math.min(1,(62-A(x-321))/19))
   const y=ground(center)+R(S(t*5))
   // Thread of cloud under the procession.
   for(let j=0;j<18;j++){
     const x=321+S(j*31.2+t*.19)*51,Y=ground(x)+j%6
     rect(x-9,Y,13+j%14,1,j%3?'#700e3544':'#ffd8a947')
   }
   g.globalAlpha=fade(center)
   if(g.globalAlpha){
     const x=center
     rect(x-23,y-10,47,2,ink)
     rect(x-11,y-27,23,17,ink)
     rect(x-9,y-25,19,14,wine)
     rect(x-6,y-24,13,12,'#3b1022')
     for(let i=0;i<9;i++){
       const r=R(2+11*sqrt(i/8))
       rect(x-r,y-35+i,2*r+1,1,ink)
       if(i>1)rect(x-r+2,y-35+i,r-1,1,'#751227')
     }
     for(const d of [-1,1]){
       line(x+11*d,y-28,x+15*d,y-31,1,ink)
       const X=x+13*d
       rect(X,y-28,1,9,ink);rect(X-1,y-24,3,4,'#dd3422');rect(X,y-24,1,3,rim)
       for(let j=0;j<11;j++)rect(x+d*R(3+3*S(j*.2))-2,y-25+j,5,1,'#bc1a2a')
       rect(x+8*d,y-26,1,16,'#f04e29')
     }
     rect(x-1,y-38,3,3,ink);rect(x,y-39,1,1,rim)
     rect(x-12,y-12,25,2,ink);rect(x-11,y-13,22,1,'#e04028')
   }
   for(const [i,dx] of [-53,-37,-18,18,35,50].entries()){
     const x=center+dx,Y=ground(x)+R(S(t*5+i*.5))
     g.globalAlpha=fade(x)
     if(!g.globalAlpha)continue
     const step=R(2*S(t*5+i))
     for(const d of [-1,1])line(x+d,Y-5,x+d*step,Y,1,ink)
     for(let j=0;j<10;j++)rect(x-2-j*.21,Y-13+j,4+j*.3,1,ink)
     rect(x-2,Y-17,5,5,ink)
     for(let j=0;j<4;j++)rect(x-j-1,Y-20+j,3+j*2,1,ink)
     rect(x+2,Y-15,1,1,rim)
     line(x,Y-11,x+5,Y-9,2,ink)
     if(A(dx)>20){
       line(x+5,Y-7,x+5,Y-23,1,ink)
       rect(x+4,Y-25,8,2,ink);rect(x+11,Y-23,1,4,ink)
       rect(x+9,Y-20,5,7,wine);rect(x+10,Y-19,3,5,'#ff6233')
       rect(x+11,Y-18,1,3,rim)
     }
   }
   g.globalAlpha=1
 }
 function nightLight(x,y,t){
   const X=x+R(S(t*2)*2)
   line(x,y,X-5,y+8,1,'#2f1821');line(x,y,X+5,y+8,1,'#ffc578')
   glow(X,y+17,31+2*S(t*5),'#ff7723bf')
   rect(X-6,y+9,13,16,'#521b20')
   rect(X-5,y+10,11,13,'#ff7125')
   rect(X-3,y+11,7,12,'#ffcb50')
   rect(X-1,y+11,3,11,'#fff5b1')
   rect(X-2,y+14,5,1,'#c75427');rect(X,y+13,1,6,'#c75427');rect(X-1,y+19,3,1,'#c75427')
   for(const d of [-1,1])rect(X+4*d,y+9,1,15,'#a73a22')
   for(const j of [8,23]){
     rect(X-7,y+j,15,3,'#2b1723')
     rect(X-6,y+j,13,1,gold)
   }
   for(let j=0;j<7;j++)rect(X-1+S(t*3+j*.32),y+26+j,3,1,'#bc2930')
 }
 function pilgrim(t,weapon){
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
   g.save();g.translate(300,240);g.scale(1.45,1.45)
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
   // Carry the saved main weapon behind the shoulder. Keep the starter scabbard on an empty slot.
   if(weapon)window.carryWeapon(g,weapon,t,10,-45,-.78,1.68)
   else{
     line(-11,-32,-53,-14,5,ink);line(-12,-32,-53,-14,1,edge)
     line(-11,-31,-51,-14,2,'#294359')
     for(const i of [0,3])line(-53+i,-14-i*.43,-52+i,-11-i*.43,1,sun)
     line(6,-38,39,-51,4,ink);line(6,-38,39,-51,1,sun)
     for(let i=0;i<6;i++)line(24+3*i,-44-i*1.2,25+3*i,-42-i*1.2,1,i===5?sun:'#ba5d37')
     line(20,-49,24,-38,3,ink);line(20,-49,24,-38,1,gold)
   }
   shape(ink,-8,-60,10,-59,16,-54,23,-35,16,-31,11,-33,19,-19,3,-14,-21,-17,-16,-40)
   shape(blue,10,-58,16,-54,21,-36,15,-40)
   line(15,-55,22,-36,1,sun);line(16,-35,21,-37,1,'#9a4632')
   // A short brass hook hangs from the curled fingers.
   line(20,-35,29,-38,3,ink);line(21,-35,30,-38,1,sun)
   rect(27,-38,5,4,'#542d29');rect(28,-38,4,1,'#f39952')
   nightLight(30,-36,t)
   // Cape folds fan out from the collar. Only the free hem catches the gust.
   const hem=R(-37+wind*3),lift=R(2*S(t*2.8-.45))
   shape(ink,0,-60,12,-56,13,-44,9,-39,16,-21,7,-18,-3,-22,-15,-17,-27,-24,hem,-23+lift,hem+5,-28+lift,hem-7,-28+lift,-26,-35,-15,-53)
   shape(navy,-3,-58,11,-55,9,-46,-4,-31,-15,-23,-24,-27,hem+2,-26+lift,-22,-36,-15,-52)
   shape(blue,-14,-53,2,-59,-9,-46,-28,-31,hem,-29+lift,-25,-36)
   shape('#203953',3,-56,11,-55,9,-43,-1,-27,-8,-23,-2,-40)
   shape('#38596b',9,-52,10,-45,6,-37,4,-34)
   line(-15,-52,-25,-36,1,'#588996');line(9,-57,14,-52,1,sun)
   line(8,-40,14,-23,1,'#c0734c')
   // A stitched gold lantern emblem on the travelling cloak.
   for(const d of [-1,1]){
     line(-3,-49,-3+6*d,-43,1,'#b68453')
     line(-3+6*d,-43,-3,-37,1,'#805639')
   }
   rect(-5,-45,5,5,'#ce7333');rect(-4,-44,3,3,'#ffdd8a')
   rect(-3,-39,1,5,'#c84b29')
   rect(-7,-72,16,15,ink)
   for(let i=0;i<59;i++){
     const k=i/59,y=-59-9*k+k*(5*S(t*4.5-i*.16)+2*S(t*2.5-i*.17))
     const h=R(7-5*k)
     rect(-6-i,y,1,h+1,'#670f26');rect(-6-i,y,1,h,i%21<7?'#dc2d26':'#ad1e23')
     rect(-6-i,y,1,1,'#ff6a36')
   }
   shape('#a71922',-11,-64,10,-64,12,-56,-7,-54,-14,-57)
   line(-7,-56,10,-59,2,'#ee3e29');rect(10,-61,2,5,sun)
   // Use the combat profile, including the jade hairpin and swaying ward.
   g.save();g.translate(3,-87);g.scale(2,2)
   window.drawPilgrimPortrait(g,t)
   g.restore()
   for(let i=0;i<17;i++){
     const x=-7-i*1.4,y=-39+i*.85+S(t*3+i*.45)
     rect(x,y,2,1,i%3?'#397892':jade)
   }
   glow(-3,-43,10,'#ff9f3688')
   if(!weapon)line(-24,-24,-52,-12,1,'#78ead5')
   for(let i=0;i<3;i++){
     const k=(i/3+t*.28)%1,x=-43+6*S(k*8+i*3)-k*15,y=-10-k*47
     g.globalAlpha=S(k*Math.PI)
     glow(x,y,11,'#09dcc696')
     for(let j=0;j<8;j++)rect(x+S(j*.53+t*5+i)*j*.26,y-j,3-j*.29,1,j<3?'#dbfff1':'#45f5db')
   }
   g.globalAlpha=1
   g.restore()
 }
 // Ten lit windows per tier. A jade light records a flawless clear.
 function towerScene(t,tower){
   const x=343
   rect(0,0,480,270,'#080d2040')
   glow(355,121,130,'#e44f3438')
   for(let i=0;i<5;i++){
     const y=214-i*36,w=89-i*8,h=w-20,lit=tower.highest>=(i+1)*10
     const perfect=lit&&tower.flawless.filter(id=>Math.floor(id/10)===i).length===10
     rect(x-h,y-25,h*2,27,'#0e101e')
     rect(x-h+3,y-20,h*2-6,17,'#401f29')
     for(let j=0;j<10;j++){
       const id=i*10+j,X=R(x+(j-4.5)*(h-4)/5)
       const on=tower.highest>id,active=(tower.next?.id??(tower.highest<50?0:-1))===id
       const c=tower.flawless.includes(id)?'#80f4db':on?'#ffc366':'#794137'
       rect(X-3,y-17,7,13,'#070e1b')
       rect(X-2,y-16,5,11,c)
       rect(X,y-16,1,11,'#321c24');rect(X-2,y-13,5,1,'#321c24')
       if(on)glow(X,y-10,6,c+'68')
       if(active){
         const b=R(2*S(t*3))
         glow(X,y-11,12+b,'#ff5422df')
         rect(X-2,y-13,5,7,'#ff5628');rect(X-1,y-15+b,3,8,paper)
       }
     }
     for(const d of [-1,1]){
       rect(x+d*h-2,y-24,4,23,'#742928')
       rect(x+d*h-1,y-23,1,21,'#e28a57')
     }
     rect(x-h-6,y-3,h*2+12,4,'#070e19')
     rect(x-h-6,y-3,h*2+12,1,lit?gold:'#855054')
     for(let j=-w;j<=w;j++){
       const k=A(j/w),edge=y-21-R(11*k**6)
       const top=edge-R((i===4?20:12)*(1-k)**2)-3
       rect(x+j,top,1,edge-top+3,j%4?'#0d1525':'#213048')
       rect(x+j,top,1,1,j<0?'#abc2bd':'#80636a')
       rect(x+j,edge,1,1,lit?gold:'#c36142')
       if(j%6===0)rect(x+j,edge+2,2,2,'#642831')
     }
     for(const d of [-1,1]){
       const X=x+d*(w-4),Y=y-14+S(t*2+i+d)
       line(X,y-27,X,Y,1,'#2d1422')
       rect(X-3,Y-4,7,9,perfect?'#239c96':lit?'#ff5626':'#9b3430')
       rect(X-1,Y-3,3,7,lit?paper:'#dc7144')
       rect(X,Y+5,1,5,gold)
       if(lit)glow(X,Y,13,perfect?'#77fff599':'#ff632a9a')
     }
   }
   for(let i=0;i<6;i++)rect(x-76-3*i,215+i*3,152+6*i,3,i%2?'#191a2b':'#482f36')
   rect(x-1,8,3,19,dark)
   for(let j=0;j<4;j++)rect(x-2-j,12+j*3,5+2*j,1,gold)
   for(let i=0;i<29;i++){
     const y=226-(t*11+i*39)%195,X=247+i*61%200+6*S(t+i)
     rect(X,y,2,2,i%2?'#ffc379':'#f15a33')
   }
   const shade=g.createLinearGradient(0,0,282,0)
   shade.addColorStop(0,'#070c19');shade.addColorStop(.77,'#080d1bee');shade.addColorStop(1,'#080d1b00')
   rect(0,0,282,270,shade)
   rect(0,234,480,36,'#070c19ec')
 }
 function backdrop(ctx,t,tower,weapon){
   if(!base)bake()
   g=ctx;g.drawImage(base,0,0)
   if(tower){towerScene(t,tower);return}
   crossing(t);lantern(445,48,t);pilgrim(t,weapon)
   for(let i=0;i<15;i++){
     const phase=i*3.7+t*.8
     const x=222+(i*67)%256+8*C(phase),y=166+i*37%95+6*S(phase)
     g.globalAlpha=.25+.55*(.5+.5*S(phase*2))
     glow(x,y,5,'#ff8a23a8');rect(x,y,1.5,1.5,'#ffe896')
   }
   g.globalAlpha=1
   for(let i=0;i<128;i++){
     const Y=(i*79+t*(91+i%7*11))%270,X=(i*197+480-Y*.25)%480
     rect(X,Y,1,4,'#c3f3ff30')
   }
   for(let i=0;i<21;i++){
     const y=(t*(13+i%6)+i*57)%270,x=(i*239+480-y*.76+10*S(t+i))%480
     rect(x,y,4,2,'#c44531');rect(x+2,y-1,2,1,'#f78a40')
   }
   const shade=g.createLinearGradient(0,0,278,0)
   shade.addColorStop(0,'#080b17f7');shade.addColorStop(.56,'#0a0d1de9');shade.addColorStop(1,'#0b0e1e00')
   rect(0,0,278,270,shade)
 }
 window.titleScene=backdrop
 window.menuAction=(x,y,page=paintedPage)=>{
   if(page!==paintedPage)return
   return areas.find(([,a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)?.[0]
 }
 window.paintMenu=function(u,t,o){
   const {page,focus,rows,title,subtitle,foot,touch}=o
   paintedPage=page;areas=[]
   u.save();u.textAlign='center';u.textBaseline='middle'
   function word(s,x,y,n,c=paper,face=false){
     u.fillStyle=c;u.font='bold '+n+'px '+(face?'KaiTi,STKaiti,':'')+'"Microsoft YaHei",sans-serif';u.fillText(s,x,y)
   }
   function box(x,y,w,h,c){u.fillStyle=c;u.fillRect(x,y,w,h)}
   const main=page==='home',x=119,w=main?144:190
   if(page==='tower'||page==='restartTower'){
     const cx=121
     const button=(i,y)=>{
       const [label,a]=rows[i],active=i===focus
       areas.push([a,27,y-16,188,32])
       box(27,y-15,188,30,active?'#dd804d':'#51404a')
       box(28,y-14,186,28,active?'#a83025':'#171d2b')
       word(label,cx,y,active?13:11,active?paper:mist,true)
     }
     areas.push(['back',401,4,77,31])
     box(406,8,66,23,'#0a0e1dcc');word('‹  返回',439,19,10,paper)
     word('灵 异 塔',cx,30,23,paper,true)
     word('第 '+o.floor+' 层   ·   '+o.boss,cx,64,14,gold,true)
     if(o.again){
       word('确定从第一层重新登塔？',cx,101,12,paper)
       word('本轮用时和进度将清空',cx,122,9,mist)
       word('已点亮的塔灯与纪录保留',cx,138,9,jade)
       button(0,169);button(1,206)
     }else{
       word(o.name+'   /   '+o.hearts+' 颗心   ·   失败重试本层',cx,84,9,mist)
       box(27,100,188,31,'#192432')
       for(const d of [-1,1]){
         const X=cx+d*77
         areas.push([d<0?'planPrev':'planNext',X-18,97,36,37])
         word(d<0?'‹':'›',X,114,20,gold)
       }
       word(o.build,cx,116,Math.min(10,128/o.build.length),jade)
       button(0,157)
       if(rows.length>1)button(1,193)
       else word('每十层亮灯 · 十层无伤亮青灯',cx,192,9,mist)
       const reward=o.floor>o.highest?'首通 +'+o.firstDust+' 灯砂':'首通已领'
       word(reward+'   ·   '+(o.flawless.includes(o.floor-1)?'无伤已达成':'首次无伤 +1'),cx,221,9,gold)
     }
     const time=n=>Math.floor(n/60)+'分'+Math.floor(n%60)+'秒'
     word(o.warning||('最高 '+o.highest+' / 50     ·     无伤 '+o.flawless.length+' 层     ·     '+(o.best?'最快登顶 '+time(o.best):'本轮 '+time(o.time)+'   重试 '+o.retries+' 次')),240,251,10,o.warning?'#ff9477':paper)
     u.restore();return
   }
   if(main){
     const cx=116
     function path(points,c,width=1,fill=false){
       u.beginPath()
       for(let k=0;k<points.length;k+=2){
         if(k)u.lineTo(points[k],points[k+1])
         else u.moveTo(points[k],points[k+1])
       }
       if(fill){u.closePath();u.fillStyle=c;u.fill()}
       else{u.lineWidth=width;u.strokeStyle=c;u.stroke()}
     }
     function wash(top,bottom,stops){
       const gradient=u.createLinearGradient(0,top,0,bottom)
       for(const [k,c] of stops)gradient.addColorStop(k,c)
       return gradient
     }
     // A three-character seal and brushed gold title.
     const inkGold=wash(32,98,[[0,'#fff8d9'],[.52,'#ffe5ae'],[1,'#d3894c']])
     for(let j=0;j<3;j++){
       const X=[53,108,162][j],Y=[66,56,68][j],n=[58,68,55][j]
       u.save();u.translate(X,Y);u.rotate([-.08,.04,-.06][j])
       word('夜灯录'[j],1,2,n,'#85212b',true)
       word('夜灯录'[j],0,0,n,j===1?inkGold:paper,true)
       u.restore()
     }
     box(192,32,14,36,'#b13023')
     u.strokeStyle='#ffba84';u.lineWidth=.5;u.strokeRect(193.5,33.5,11,33)
     for(let j=0;j<3;j++)word('镇夜司'[j],199,40+j*10,9,paper,true)
     for(const d of [-1,1]){
       const x=cx+d*46
       box(d<0?34:x,111,36,.55,'#c99a60')
       path([x-2,111,x,109,x+2,111,x,113],gold,0,true)
     }
     word(subtitle,cx,111,9.5,gold)
     // The button and its hit area remain fixed while the selection glints.
     const hot=focus===0
     areas.push(['world',28,126,176,42])
     u.save();u.translate(cx,147)
     const lacquer=wash(-19,19,[[0,hot?'#cc4d2a':'#963b2b'],[.5,hot?'#b93122':'#90291e'],[1,'#771d1d']])
     function plaque(w,h,c){
       path([-w+7,-h,w-7,-h,w,-h+7,w,h-7,w-7,h,-w+7,h,-w,h-7,-w,-h+7],c,0,true)
     }
     u.shadowColor='#080710';u.shadowBlur=18
     plaque(87,20,'#50181b');u.shadowBlur=0
     plaque(86,19,hot?'#ffd18a':'#bc885a');plaque(85,18, lacquer)
     for(const d of [-1,1]){
       u.save();u.scale(d,1)
       for(const v of [-1,1]){
         u.save();u.scale(1,v)
         path([0,15.5,75,15.5,82,9,82,0],'#ffcd8377',.5)
         path([73,15,73,10,78,10,78,13],gold,.8)
         u.restore()
       }
       u.restore()
     }
     word(rows[0][0].split('').join(' '),0,0,17,'#fff6d9',true)
     u.restore()
     // Keep utility actions separate from the single map entrance.
     for(let i=1;i<=2;i++){
       const [label,action]=rows[i],X=cx+(i-1.5)*78,active=i===focus
       areas.push([action,X-29,181,58,51])
       if(i>1)box(X-39,189,.6,33,'#b2c7c53d')
       u.save();u.translate(X,197)
       const c=active?gold:'#ffdb9f'
       u.lineCap='round';u.lineJoin='round'
       if(active){
         const aura=u.createRadialGradient(0,2,0,0,2,28)
         aura.addColorStop(0,'#ffb85842');aura.addColorStop(1,'#ffb85800')
         box(-28,-26,56,56,aura)
         box(-13,32,26,1,gold)
       }
       if(i===1){
         for(const d of [-1,1]){
           u.save();u.scale(d,1)
           path([-9,-10,-5,-9,6,4,4,6,-9,-6],c,0,true)
           path([2,8,8,2],c,1.6);path([6,6,9,9],c,2)
           u.restore()
         }
       }else{
         for(let j=0;j<8;j++){u.rotate(Math.PI/4);box(-1.5,-10,3,3,c)}
         for(const r of [7.4,3]){u.beginPath();u.arc(0,0,r,0,Math.PI*2);u.strokeStyle=c;u.lineWidth=1.4;u.stroke()}
       }
       word(label,0,20,10,active?gold:'#e5edf2')
       u.restore()
     }
     if(focus)word(['','首领对决、灵异塔与每日异闻','调整声音、画面和操作'][focus],cx,249,8.5,mist)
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
     if(page==='settings'){
       box(x-w/2,y-h/2,w,h,active?'#873023':'#0e1d2be8')
       box(x-w/2,y-h/2,2,h,active?gold:'#304355')
       word(label,x-49,y,10.5,active?paper:'#d9e5ef')
       if(detail){
         const on=detail!=='关闭'
         word(detail,x+32,y,9,active?paper:on?jade:mist)
         box(x+58,y-5,22,10,on?'#2d9287':'#455164')
         box(x+(on?71:59),y-4,8,8,on?'#c8fff1':'#a7b3c4')
       }else word('›',x+69,y,16,gold)
       return
     }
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
