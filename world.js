// Five stops per stretch. Coordinates are shared by the painting and hit tests.
;(()=>{
 const {round:R,floor:F,cos:C,sin:S,abs:A,PI}=Math
 const paths=[
   [[48,166],[137,106],[234,139],[327,182],[425,108]],
   [[48,105],[146,171],[231,153],[316,88],[427,136]],
   [[51,137],[132,187],[219,112],[323,98],[426,168]],
   [[49,168],[149,120],[239,179],[334,146],[428,87]]
 ]
 const palettes=[
   ['#170e27','#bd3844','#ff6942','#693044','#392239','#1e1931','#0e1021','#936071',0],
   ['#071222','#377977','#9af5df','#25515a','#183847','#112137','#080f1e','#558980',1],
   ['#130c27','#80468a','#ef7da8','#552b60','#342044','#1e1737','#100e20','#835d91',6],
   ['#210d21','#ae3028','#ff8845','#702132','#42172c','#24142b','#120b1b','#98504a',2]
 ]
 const moons=[[272,64],[87,70],[382,75],[218,65]]
 const per=window.atlasSpan=paths[0].length
 window.atlasPoint=i=>paths[F(i/per)%paths.length][i%per]
 window.atlasRoute=(i,f)=>{
   const [x,y]=window.atlasPoint(i),[X,Y]=window.atlasPoint(i+1)
   const a=x+F(i/per)*480,b=X+F((i+1)/per)*480
   return [a+(b-a)*f,y+(Y-y)*f*f*(3-2*f)-12*S(f*PI)]
 }
 window.drawTraveller=(ctx,x,y,t,walk,dir,running,weapon,gear)=>{
   g=ctx;ctx.save();ctx.translate(R(x),R(y)+3)
   oval(0,0,9,3,'#061221ad')
   if(running)for(let j=0;j<5;j++){
     const u=(walk/29+j*.2)%1
     rect(-dir*(5+u*13),-u*4,2,1,j%2?gold:'#fff6be')
   }
   ctx.scale(.86,.86)
   window.drawFighter(ctx,{kind:'hero',x:0,y:0,angle:dir===1?0:PI,walk,moving:running,gear},t)
   window.carryWeapon(ctx,weapon,t,dir*5,-10,dir>0?-.39:PI+.39,.74)
   ctx.restore()
 }
 let seed,g
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const choice=a=>a[F(rand()*a.length)]
 const ink='#101426',gold='#efb969'
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function bar(x,y,r,h,c){rect(x-r,y,2*r+1,h,c)}
 function oval(x,y,w,h,c){
   for(let i=-h;i<=h;i++)bar(x,y+i,R(w*Math.sqrt(1-i*i/(h+.25)**2)),1,c)
 }
 function glow(x,y,r,c){
   const a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
 }
 const leaves=[['#631f39','#a8323a','#d65336','#ff8e47'],['#1c4059','#43637b','#92bbca','#e0ffff'],['#332034','#66323c','#b44a2c','#f99039'],['#143438','#1e6250','#479656','#9aba58'],['#263931','#52613b','#899441','#c7ba63'],['#271544','#582e78','#984ea0','#e380ec'],['#552c57','#a54975','#ef86a0','#ffd3ce'],['#1a282e','#374349','#69797a','#b3c3be'],['#16151e','#3f3640','#753440','#e33145']]
 function wild(x,y,z){
   const p=leaves[z]
   oval(x,y,12,4,'#0d132654')
   if(z===2||z===7||z===8){
     for(const d of [-1,1,0]){
       const h=R(9+rand()*15),X=x+d*6
       for(let i=0;i<h;i++){
         const w=R(7-i*6/h)
         bar(X,y-i,w,1,ink);bar(X,y-i,w-1,1,p[1]);rect(X-w+1,y-i,w,1,p[2])
         if(i>h*.68)bar(X,y-i,w-1,1,p[3])
       }
     }
     return
   }
   if(z===3){
     for(let i=0;i<4;i++){
       const X=x+R(rand()*14-7),h=R(rand()*17+26)
       rect(X-2,y-h,5,h,ink);rect(X-1,y-h,3,h,p[1]);rect(X-1,y-h,1,h,p[2])
       for(let j=6;j<h;j+=11){
         bar(X,y-j,2,1,p[3])
         for(let k=0;k<9;k++)bar(X+(i%2?1:-1)*k,y-j-k*.6,1,2,p[2])
       }
     }
     return
   }
   bar(x,y-24,3,25,ink);rect(x-2,y-21,2,20,'#704038')
   if(z===1){
     for(let j=0;j<3;j++)for(let i=0;i<15;i++){
       const w=R(i*(.85-j*.13)),Y=y-20-j*10+i
       bar(x,Y,w,1,p[0]);bar(x,Y-2,w,1,p[1])
       if(i<11)bar(x,Y-2,w,1,i<8?p[3]:p[2])
     }
     return
   }
   for(const [dx,dy] of [[0,0],[-7,3],[7,2],[0,10]]){
     const X=x+dx,Y=y-15-dy
     oval(X,Y,9,7,p[0]);oval(X,Y-2,8,6,p[1]);oval(X-1,Y-5,7,3,p[2])
     for(let i=0;i<11;i++)rect(X+rand()*14-7,Y+rand()*6-8,2+rand()*2,1,choice(p))
   }
 }
 // Buildings are drawn at native map resolution to retain one-pixel details.
 function landmark(i,time){
   const t=time+i*1.37
   function sparks(x,y,c,n){
     for(let k=0;k<n;k++){
       const a=(t*.64+k*.381)%1
       rect(x+S(k*17+a*5)*(3+a*5),y-a*17,1,a<.5?2:1,a<.7?c:c+'77')
     }
   }
   function glint(x,y,c){
     rect(x-2,y,5,1,c);rect(x,y-2,1,5,c);rect(x,y,1,1,'#ffffff')
   }
   const snow='#c2f4ff',fire='#ff6135',jade='#4dc79c',rose='#ff96bc',lilac='#c694ff',stone='#637b94',light='#ffedac'
   const pair=fn=>{for(const sign of [-1,1])fn(sign)}
   function roof(x,y,w,c){
     for(let j=0;j<5;j++){
       const r=R(w*(.42+.145*j))
       bar(x,y+j,r+1,2,ink);bar(x,y+j,r,1,j===4?gold:c)
     }
     pair(d=>{rect(x+d*w-1,y+1,3,3,c);rect(x+d*w,y,1,2,gold)})
   }
   function tower(x,y,w,h,c){
     bar(x,y-h,w+1,h+1,ink);bar(x,y-h,w,h,c)
     rect(x-w,y-h,2,h,'#ffffff40');rect(x+1,y-h,w,h,'#10142360')
     for(let j=-w+2;j<w;j+=4)rect(x+j,y-h+2,1,3,light)
   }
   function hall(x,y,w,h,c){
     tower(x,y,w,h,'#973f36');roof(x,y-h-4,w+4,c)
     bar(x,y-6,2,7,ink);rect(x-1,y-5,2,5,gold)
   }
   function spire(x,y,w,h,c){
     for(let j=0;j<h;j++){
       const r=F(w*j/h)
       bar(x,y-h+j,r+1,1,ink);bar(x,y-h+j,r,1,c);rect(x-r,y-h+j,1,1,snow)
     }
   }
   function orb(x,y,r,c){
     glow(x,y,2*r,c+'8a');oval(x,y,r+1,r+1,ink);oval(x,y,r,r,c)
     oval(x-2,y-2,R(r*.45),R(r*.45),'#ffffff73')
   }
   function ring(x,y,r,c){
     for(let j=0;j<96;j++)rect(x+C(j*PI/48)*r,y+S(j*PI/48)*r,2,2,c)
   }
   function flag(x,y,c){
     rect(x,y-10,1,11,gold)
     for(let j=1;j<9;j++)rect(x+j,y-10+R(S(j*.72-t*6)*j*.24),1,6-F(j/2),c)
   }
   function arch(c){
     for(let j=-21;j<=21;j++){
       const y=R(-10+9*(j/21)**2)
       rect(j,y,1,5,ink);rect(j,y,1,2,c)
       if(j%5===0)rect(j,y-3,1,4,gold)
     }
   }
   oval(0,2,22,3,'#09111bc9')
   const design=window.realms?.[i-9]?.design
   if(design)return window.paintCaseCity(g,design,t)
   function lantern(x,y,c=fire){
     rect(x,y-6,1,6,gold);glow(x,y,7,c+'88')
     bar(x,y-3,2,6,c);bar(x,y-2,3,4,c);rect(x-1,y-2,1,4,light)
     bar(x,y+3,1,1,gold);rect(x,y+4,1,3,c)
   }
   function alley(y,c){
     for(let j=0;j<3;j++)pair(d=>{
       const x=d*(6+5*j),z=y+5*j
       tower(x,z,5,9,'#593346');roof(x,z-13,7,c)
       rect(x-2,z-6,5,6,ink);rect(x-1,z-5,1,4,gold)
     })
   }
   switch(i%20){
    case 0: // Rain temple
     hall(0,0,13,11,'#455983');hall(0,-14,7,7,'#607b9c')
     pair(d=>{
       const x=d*12+R(2*S(t*2+d*.4))
       rect(d*12,-11,1,3,gold);glow(x,-6,9,'#ff812d91')
       oval(x,-6,2,3,fire);rect(x,-7,1,3,light)
     })
     for(let j=0;j<12;j++)rect((j*19)%47-23,-32+(t*41+j*7)%30,1,3,'#b6dffb75')
     break
    case 1: // Ferry with sail and crescent
     oval(-9,-19,8,8,snow);oval(-6,-21,7,7,'#384969')
     g.save();g.translate(0,R(1.5*S(t*2)));g.rotate(.065*S(t*2.1))
     rect(3,-27,1,22,gold)
     for(let j=0;j<17;j++)rect(5,-25+j,2+F(j*.75),1,j%5?snow:stone)
     for(let j=0;j<5;j++)bar(0,-6+j,20-j*2,1,j===0?gold:'#853d2b')
     pair(d=>rect(d*15,-9,5,3,gold));g.restore();bar(5*S(t*2),2,12,1,snow);break
    case 2:{
     alley(-11,'#8f4851')
     for(let j=-1;j<=1;j++){
       const x=j*9,y=-9-3*(1-A(j))+R(S(t*3+j))
       bar(x,y,3,8,'#d3b38e');bar(x,y-7,3,7,'#fff0ca')
       pair(d=>{rect(x+2*d,y-4,1,1,ink);rect(x+2*d,y-2,1,1,fire)})
       bar(x,y+2,4,1,'#d42e29')
     }
     pair(d=>{spire(d*17,1,4,R(8+4*S(t*8+d)),fire);sparks(d*16,-4,light,6)})
     break
    }
    case 3:
     pair(d=>{tower(d*10,0,2,22,jade);rect(d*10-3,-7,7,2,gold)})
     rect(-15,-16,31,2,jade);roof(0,-25,19,'#267651')
     rect(-3,-19,7,8,gold);rect(-2,-18,5,6,ink)
     for(let j=0;j<6;j++){
       const a=(t*.42+j*.36)%1
       const x=-22+a*43+6*S(a*5+j),y=-31+a*30
       rect(x,y,3,1,j%2?jade:'#c2e97c');rect(x+1,y-1,1,1,jade)
     }
     break
    case 4:{
     alley(-10,'#593247')
     for(let j=0;j<3;j++)pair(d=>lantern(d*(5+j*5),-23+j*7+R(S(t*4+j)),j===1?gold:fire))
     for(let j=0;j<6;j++)bar(0,-10+j*2,1+F(j/2),1,j%2?gold:'#ce5836')
     break
    }
    case 5:{
     tower(0,0,15,21,'#34213e');roof(0,-27,19,'#715794')
     for(let j=-2;j<=2;j++){
       bar(j*6,-19,2,7,ink)
       if(j===R(2*S(t*.8)))bar(j*6,-18,1,5,lilac)
     }
     bar(0,-11,19,2,'#8b6780');bar(0,-9,4,10,ink)
     pair(d=>lantern(d*14,-6,lilac))
     const h=1+R(3*Math.max(0,S(t*2)))
     oval(0,-29,9,h+1,ink);oval(0,-29,8,h,'#e6abff')
     oval(R(4*S(t)),-29,2,h,ink)
     break
    }
    case 6:
     ring(0,-15,12,rose);ring(0,-15,9,lilac);orb(0,-15,5,snow);pair(d=>glint(d*11*C(t),-15+d*11*S(t),rose))
     pair(d=>{hall(d*14,0,4,8,'#bc5987');rect(d*8-1,-12,2,12,rose)})
     break
    case 7:
     pair(d=>tower(d*11,0,2,21,stone));roof(0,-25,16,stone)
     g.save();g.translate(0,-20);g.rotate(.39*S(t*2.6));g.translate(0,20)
     oval(0,-13,6,7,gold);bar(0,-10,6,4,'#c18036');bar(0,-7,8,2,light);bar(0,-5,1,4,gold);g.restore();break
    case 8:
     pair(d=>{spire(d*15,0,4,24,'#45223c');spire(d*9,0,3,12,fire)})
     ring(0,-21,10,fire);orb(0,-21,7,'#41102a');oval(0,-21,6,7,ink)
     rect(-1,-14,2,13,fire)
     for(let j=0;j<12;j++){
       const a=t*1.8+j*PI/6,r=10+((t*6+j*2)%8)
       rect(C(a)*r,-21+S(a)*r,2,2,j%3?fire:gold)
     }
     break
    case 9:{
     const breath=R(2*S(t*1.6))
     for(let x=-21;x<=21;x++){
       const h=R((1-A(x)/22)*(24+breath)+4*C(x*.47)+4)
       rect(x,-h,1,h,'#715455');rect(x,-h,1,2,'#d4aa7a')
     }
     const h=R(5*Math.max(0,S(t*1.6)))
     oval(0,-11,11,h+2,ink);oval(0,-11,9,h,light);oval(R(4*S(t)),-11,3,h,fire)
     rect(R(4*S(t)),-11-h,2,2*h+1,ink)
     break
    }
    case 10:{
     pair(d=>{hall(d*12,-6,6,10,snow);spire(d*19,-2,3,16,'#7393bd')})
     const y=R(S(t*3))
     bar(0,-6+y,18,2,gold);bar(0,-14+y,9,14,'#ac1934')
     roof(0,-18+y,11,fire);bar(0,-12+y,4,9,'#47182c')
     pair(d=>{rect(d*6,-12+y,1,10,gold);lantern(d*13,-7,fire)})
     for(let j=0;j<16;j++)rect(S(j*12.3+t)*20,-37+(j*11+13*t)%36,1,2,snow)
     break
    }
    case 11:{
     pair(d=>tower(d*11,-4,1,18,'#75403e'));roof(0,-26,16,'#553447')
     bar(0,-8,14,8,'#634354');oval(0,-8,14,6,stone);oval(0,-8,11,4,ink)
     bar(0,-20,1,11,'#cf8960')
     for(let j=0;j<4;j++){
       const k=(t*.45+j*.25)%1,x=R(8*S(j*3+1)),y=-22+14*k
       oval(x,y,2,2,gold);rect(x,y,1,1,ink)
     }
     glow(0,-9,12,'#ff62258c')
     break
    }
    case 12:{
     pair(d=>{spire(d*14,0,8,25,stone);tower(d*16,0,1,19,'#a46b45')})
     for(let x=-16;x<=16;x++)rect(x,-19+R(4*(1-x*x/256)),1,2,'#ff4331')
     for(let j=0;j<6;j++){
       const k=(j/6+t*.6)%1
       rect((j%2?1:-1)*(2+4*k),-14+14*k,2,3,k>.8?fire:light)
     }
     break
    }
    case 13:{
     const sink=R(S(t)*3)
     pair(d=>hall(d*11,sink-6,6,11,'#ae7041'))
     hall(0,sink-4,8,17,'#d99452')
     for(let j=0;j<11;j++)for(let x=-20;x<=20;x++)
       rect(x,-8+j+R(2*S(x*.16+t+j*.1)),1,1,j%4?'#c08246':gold)
     oval(0,-5,9,3,ink)
     for(let x=-6;x<=6;x+=3)rect(x,-7,2,2,light)
     break
    }
    case 14:
     arch(lilac);pair(d=>{tower(d*16,-4,2,10,'#785d96');orb(d*16,-17,3,jade)})
     ring(0,-20,6,jade)
     for(let j=0;j<4;j++){
       const x=(t*11+j*12)%48-24
       orb(x,-6+2*S(t*3+j),1,jade)
     }
     break
    case 15:
     pair(d=>{spire(d*11,0,7,21,'#834683');ring(d*11,-19,7,rose);orb(d*11,-19,4,snow)})
     arch(rose)
     pair(d=>glint(d*11+6*C(t*2),-19+d*6*S(t*2),snow))
     break
    case 16:{
     pair(d=>hall(d*14,0,5,9,'#65777f'))
     ring(0,-17,14,gold)
     for(let j=0;j<12;j++)rect(12*C(j*PI/6),-17+12*S(j*PI/6),2,2,light)
     const a=-t*1.6
     glint(14*C(a),-17+14*S(a),light)
     bar(0,-25,2,4,gold);oval(0,-16,6,8,'#925931')
     bar(0,-11,8,3,gold);bar(0,-18,6,1,light);rect(-1,-9,3,4,fire)
     break
    }
    case 17:{
     glow(0,-22,17,'#f1463388');oval(0,-22,12,12,fire)
     oval(4+R(S(t)*3),-24,12,12,'#1c1029')
     for(let j=-2;j<=2;j++)hall(j*8,0,4,6+(j%2?0:3),'#443452')
     break
    }
    case 18:
     pair(d=>{
       spire(d*13,0,6,22,'#354f80');orb(d*13,-20,3,snow)
       const charge=t%3/3
       glow(d*13,-20,5+charge*11,'#70ceff95')
       rect(d*13+5*C(5*t),-20+d*5*S(5*t),2,2,snow)
     })
     for(let j=0;j<2;j++)for(let k=0;k<15;k++)rect(5-j*4-F(k*.55),-32+j*13+k,6,1,j?gold:light)
     if(t%3<.38){
       const frame=F(t*12)
       for(let j=-13;j<=13;j++)rect(j,-20+4*S(j*1.6+frame),2,2,snow)
       glow(0,-20,20,'#9cefffab')
     }
     arch(snow);break
    case 19:
     ring(0,-18,16,gold)
     for(let j=0;j<8;j++){
       const a=t+j*PI/4
       glint(C(a)*18,-18+S(a)*18,light)
     }
     pair(d=>{hall(d*15,0,5,10,'#98422d');spire(d*17,-14,2,11,gold)})
     hall(0,0,10,15,'#bd5826');hall(0,-16,6,8,gold);orb(0,-30,3,fire)
   }
 }
 function pine(x,y,h,c,light){
   rect(x-1,y-h,2,h,c)
   for(let k=0;k<4;k++){
     const w=R(h*(.1+.05*k)),Y=y-h+R(k*h*.18)
     for(let j=0;j<=w;j++){
       const span=R(j*(.65+rand()*.45))
       bar(x,Y+j,span,2,c)
       if(j%3===0)rect(x-span,Y+j,span,1,light)
     }
   }
 }
 // Heights and colours depend on the position in the landscape, never on a tile edge.
 function mix(a,b,t){
   const c=n=>R(parseInt(a.slice(n,n+2),16)*(1-t)+parseInt(b.slice(n,n+2),16)*t).toString(16).padStart(2,'0')
   return '#'+c(1)+c(3)+c(5)
 }
 function colors(X){
   const k=Math.max(0,(X-240)/480),i=F(k),t=k-i
   const a=palettes[i%4],b=palettes[(i+1)%4]
   return a.slice(0,8).map((v,j)=>mix(v,b[j],t*t*(3-2*t)))
 }
 function ridge(y,layer,base,cols){
   for(let x=0;x<480;x++){
     const X=base+x+layer*1043,p=cols[x]
     const h=25+A(S(X/51)*21+S(X/19)*13)+5*S(X/7)+3*C(X/3)+2*S(X*3)
     const Y=R(y-h)
     rect(x,Y,1,240-Y,p[3+layer])
     if(rand()<.6)rect(x,Y,1,rand()*11,'#fddcb218')
     if(layer&&rand()<.09)pine(x,Y+4,6+F(rand()*10),p[3+layer],p[3+layer])
   }
 }
 // Use absolute coordinates and time so a drag or cache eviction never resets motion.
 // The silhouettes are part of the far bank. Their eyes and votive lights
 // are drawn in world coordinates so panning never restarts a blink.
 function watcher(x,y,kind,t){
   const breathe=R(2*S(t*1.1+x)),shade='#100f20',cloak='#171327'
   y+=breathe
   for(let j=0;j<69;j++){
     g.globalAlpha=.86*Math.min(1,(69-j)/34)
     const w=R(10+Math.min(j,16)*.51+Math.max(0,j-18)*.7+3*S(j*.1))
     const X=x+R(j*j*.0025*S(t+j*.09))
     bar(X,y+j,w,1,cloak)
     if(j>18)for(let n=-2;n<=2;n++)rect(X+n*w*.37+2*S(j*.12+n),y+j,3,1,shade)
   }
   g.globalAlpha=.84
   oval(x,y+13,13,14,'#0d0b19')
   for(const d of [-1,1]){
     for(let j=0;j<30;j++){
       rect(x+d*(17+j*.25)+3*S(j*.13+t),y+8+j,2,1,'#76243c')
       if(j<22)rect(x+d*(10-j*.42),y+22+j,2,1,'#443041')
     }
   }
   if(kind===0){
     // Wide hat and trailing strips of mourning paper.
     for(let j=0;j<=18;j++){
       bar(x,y-14+j,2+j*2,1,shade)
       rect(x-j*2-2,y-14+j,2,1,'#a85147')
       if(j>4)rect(x+j,y-14+j,1,1,'#552139')
     }
     bar(x,y+5,39,1,'#b4453e')
     bar(x,y+6,35,2,shade)
     for(const d of [-1,1])for(let j=0;j<27;j++){
       const X=x+d*31+3*S(t*2+j*.16)
       rect(X,y+6+j,3,1,'#bf7759')
       if(j%4<3)rect(X+1,y+6+j,1,1,'#821635')
     }
   }else if(kind===1){
     for(const d of [-1,1])for(let j=0;j<27;j++){
       const u=x+d*(12+R(14*S(j*.078)))
       bar(u,y+6-j,3-F(j/8),1,shade)
       if(j<15)bar(x+d*(20+j),y-4-F(j*.7),1,2,shade)
     }
   }else{
     for(let j=0;j<14;j++)bar(x,y-j,Math.max(1,12-j),1,shade)
     for(let j=-3;j<=3;j++)rect(x+4*j,y-4-A(j)*3,1,16,'#61273d')
   }
   const blink=S(t*1.3+x)>.973
   for(const d of [-1,1]){
     const X=x+d*7
     glow(X,y+12,11,blink?'#ef25222a':'#ff2d3499')
     if(!blink){bar(X,y+12,3,1,'#ff3a38');rect(X,y+11,1,3,'#ffd593')}
   }
   g.globalAlpha=1
 }
 function haunt(offset,t){
   for(let k=F((offset-90)/480);k*480<offset+550;k++){
     const x=k*480
     if(k<0)continue
     const [X,Y]=[[66,91],[222,79],[385,108],[96,85]][k%4]
     watcher(x+X,Y,k%3,t)
     for(let i=0;i<10;i++){
       const u=x+21+i*47+9*S(t*.68+i),a=(t*.12+i*.381)%1,v=189-a*98
       g.globalAlpha=S(PI*a)*.75
       glow(u,v,12,'#35e7d4aa')
       oval(u,v,2,3,'#55f1da')
       rect(u,v,1,2,'#fffdd4')
       for(let j=1;j<=4;j++)rect(u+2*S(j*.7+t*5+i),v-j-1,1,2,'#77fbe7')
     }
     g.globalAlpha=1
   }
   // A thin moving bank of river fog over the apparitions.
   for(let i=F(offset/58)-1;i<F(offset/58)+11;i++){
     const x=i*58+14*S(t*.4+i),y=132+14*S(i*1.64+t*.23)
     for(let j=0;j<7;j++)bar(x+j*4,y+j,22+R(S(j*.8+i)*13),1,'#c4b3d72c')
   }
 }
 function road(i,t,gate){
   const [a,b]=window.atlasPoint(i),[c,d]=window.atlasPoint(i+1)
   const n=R((c-a+(i%per===per-1?480:0)+A(d-b)*.4)/6)
   const open=i<gate
   for(let j=0;j<n;j++){
     const [x,y]=window.atlasRoute(i,j/n)
     rect(x-1,y-1,4,4,'#120a1dde')
     rect(x,y,2,2,open?'#ffc679':'#927185')
   }
   if(open&&i===gate-1){
     const [x,y]=window.atlasRoute(i,t*.48%1)
     glow(x,y,10,'#ffb544cd');rect(x-1,y-1,3,3,'#ffefa6')
   }
 }
 function atmosphere(offset,t){
   haunt(offset,t)
   for(let layer=0;layer<2;layer++){
     const speed=layer?9:4,spacing=layer?126:98
     const start=F((offset-speed*t)/spacing)
     for(let i=start-1;i<start+7;i++){
       const x=i*spacing+speed*t+18*S(i*19)
       const y=(layer?130:57)+13*S(i*37+layer)+2*S(t*.42+i)
       const c=layer?'#e6d1ef16':'#ffb0a41b'
       for(let j=0;j<5;j++){
         const w=R(15+7*C(i*8+j))
         oval(x+j*9-18,y-5*S(j*.8),w,2+j%2,c)
       }
       bar(x-6,y+4,34,1,c);bar(x+16,y+6,19,1,c)
     }
   }
   const left=F((offset-10)/480)*480
   for(let k=left;k<=offset+490;k+=480){
     for(let i=0;i<75;i++){
       const x=k+i*137%480,y=170+i*31%55,p=t*2.5+i*3.72
       if(S(p)>.12)bar(x+4*C(p),y,R(4*S(p)),1,'#a9c3d077')
     }
   }
   // A lantern ferry crosses the lake behind the islands, leaving a broken wake.
   const ferry=offset+((t*13-offset+190)%560+560)%560-40
   const water=199+R(3*S(ferry*.022)),deck=water+R(S(t*2.8))
   for(let j=0;j<9;j++){
     const age=(t*.6+j/9)%1
     rect(ferry-9-age*26,water+age*5,4,1,'#c7efff85')
   }
   for(let j=0;j<4;j++)bar(ferry,deck-3+j,13-j*2,1,j?ink:gold)
   bar(ferry-2,deck-8,5,5,'#441633')
   bar(ferry-2,deck-9,6,2,ink)
   rect(ferry-5,deck-7,2,3,gold);rect(ferry-1,deck-7,2,3,gold)
   rect(ferry+8,deck-13,1,10,ink)
   for(let i=0;i<5;i++)bar(ferry+3,deck-8+i,i,1,ink)
   oval(ferry+3,deck-10,2,3,'#e1e7d8')
   rect(ferry+4,deck-11,1,1,ink)
   glow(ferry+8,deck-11,11,'#35fdd699')
   bar(ferry+8,deck-12,1,4,'#7bffdd')
   for(let j=1;j<=6;j++)bar(ferry+8+2*S(j+t*4),water+2*j,1+R(S(j+t)),1,'#59edc588')
   const flight=offset+((t*18-offset)%690+690)%690-90
   for(let j=0;j<5;j++){
     const x=flight-j*10,y=55+A(j-2)*5+3*S(t+j)
     const wing=R(2*S(6*t+j))
     rect(x,y,2,1,ink)
     for(const d of [-1,1]){
       rect(x+2*d,y+wing*.5,2,1,ink)
       rect(x+4*d,y+wing,2,1,ink)
     }
   }
 }
 function cascade(x,y,base,t){
   const h=base-y-6
   for(let j=0;j<11;j++){
     const f=(t*(1.08+(j%3)*.09)+j*.387)%1
     const v=F(h*f*f),length=Math.min(h-v,2+F(9*f))
     rect(x+(j*5)%6,y+6+v,1,length,j%3?'#c9faffbc':'#f1ffffec')
   }
   for(let j=0;j<9;j++){
     const f=(t*1.7+j*.413)%1
     rect(x+3+(j%2?1:-1)*f*10,base-20*f*(1-f),1,2,'#deffffc4')
   }
   bar(x+3,base+1,6+R(2*S(t*7)),1,'#e6ffffbd')
   bar(x+3,base+3,3+R((t*6)%9),1,'#c2f4ff82')
 }
 function bake(page,total){
   const tile=document.createElement('canvas')
   tile.width=480;tile.height=270;g=tile.getContext('2d')
   seed=816+page*217
   const p=palettes[page%4]
   const baseX=page*480,cols=Array.from({length:480},(_,x)=>colors(baseX+x))
   for(let x=0;x<480;x++){
     const sky=g.createLinearGradient(0,29,0,125)
     sky.addColorStop(0,cols[x][0]);sky.addColorStop(1,cols[x][1])
     rect(x,0,1,270,sky)
   }
   for(let i=0;i<85;i++)rect(rand()*480,30+rand()*55,1,1,'#fff3c680')
   const [mx,my]=moons[page%4]
   if(page%2===0){
     glow(mx,my,86,p[2]+'bd')
     for(let j=-31;j<=31;j++){
       const r=R(Math.sqrt(31**2-j*j))
       bar(mx,my+j,r,1,mix(page%4?'#ffd5ca':'#ffd290',p[2],(j+31)/48*.72))
       if(j%7===0)bar(mx+R(S(j)*r*.5),my+j,R(r*.37),1,'#b1223f33')
     }
     if(page%4===2){
       oval(mx+4,my-6,26,26,'#3c1734')
       oval(mx+5,my-7,25,25,'#1b122a')
     }
     for(let j=0;j<4;j++)bar(mx+11,my+6+j*3,10+j*3,1,p[1]+'99')
   }
   ridge(123,0,baseX,cols);ridge(151,1,baseX,cols)
   ridge(191,2,baseX,cols)
   // Water and broken reflections behind the foreground cliffs.
   for(let x=0;x<480;x++)rect(x,167,1,76,cols[x][4])
   for(let i=0;i<660;i++){
     const x=rand()*480,y=168+rand()*65
     rect(x,y,1+rand()*14,1,page%2===0&&A(x-mx)<rand()*49?p[2]+'70':rand()<.5?cols[F(x)][5]+'99':cols[F(x)][7]+'40')
   }
   const cliffs=document.createElement('canvas')
   cliffs.width=480;cliffs.height=270;g=cliffs.getContext('2d')
   // A cliff can cross a cache boundary. Both sides use the same geometry.
   for(let id=Math.max(0,page*per-1);id<Math.min(total,(page+1)*per+1);id++){
     seed=157+id*313
     const [local,y]=window.atlasPoint(id),x=local+(F(id/per)-page)*480
     const p=palettes[F(id/per)%4]
     const w=30+F(rand()*10)
     const base=Math.max(177,y+21)
     oval(x,base,26,3,p[7]+'70')
     for(let j=-w;j<=w;j++){
       const h=R(base-y-3+S(j/7)*2+rand()*2)
       rect(x+j,y+3,1,h,p[6])
       if((j+w)%7<3)rect(x+j,y+3,1,h*.83,p[5])
       if(j<0&&rand()<.37)rect(x+j,y+6,1,h*.64,p[7]+'45')
     }
     // Broken rock shelves and trees let the cliff merge with the waterline.
     for(const side of [-1,1]){
       for(let j=0;j<4;j++){
         const X=x+side*(w-9+j*5),H=R((base-y)*(.51-.11*j)+rand()*5)
         for(let k=0;k<H;k++){
           const span=R(3+9*(1-k/H)+rand()*2)
           bar(X,base-k,span,1,p[6])
           rect(X-span,base-k,rand()*4,1,p[5])
         }
         pine(X,base-H+2,7+F(rand()*11),p[6],p[4])
       }
     }
     for(let k=0;k<22;k++){
       const X=x+F(rand()*2*w)-w
       bar(X,base-2-F(rand()*6),2+F(rand()*6),1,p[5])
     }
     oval(x,base+2,w+12,3,p[6])
     if(y<122){
       const X=x+(x<240?23:-23)
       for(let k=0;k<6;k++){
         rect(X+k,y+5,1,base-y-4,p[7]+(k%3?'88':'dd'))
       }
       for(let k=0;k<13;k++)bar(X+rand()*15-5,base+rand()*4,rand()*6,1,p[7])
     }
     for(let k=0;k<15;k++)rect(x+rand()*44-22,base+rand()*8,rand()*14,1,p[5])
     oval(x,y+4,w+1,7,p[5]);oval(x,y+2,w,5,p[7]);oval(x,y+3,w-1,4,p[5])
     for(const d of [-1,1]){
       pine(x+31*d,y+2,14+F(rand()*15),p[6],p[4])
       g.save();g.translate(x+d*22,y+3);g.scale(.54,.54);wild(0,0,p[8]);g.restore()
     }
   }
   seed=157+page*127
   for(let i=0;i<90;i++){
     const x=F(rand()*480)
     pine(x,238,9+F(rand()*(14+18*A(S((baseX+x)/110)))),cols[x][6],cols[x][5])
   }
   return {tile,cliffs}
 }
 const tiles=new Map()
 window.drawAtlasTerrain=function(ctx,offset,total,time=0,gate=total-1,next=-1){
   const current=F(offset/480)
   for(const key of tiles.keys())if(A(key-current)>1)tiles.delete(key)
   for(let page=current;page<=current+1&&page*per<total;page++){
     if(!tiles.has(page))tiles.set(page,bake(page,total))
   }
   ctx.save()
   ctx.translate(-offset,0)
   const last=Math.min(current+1,F((total-1)/per))
   for(let k=current;k<=last;k++)ctx.drawImage(tiles.get(k).tile,k*480,0)
   g=ctx
   atmosphere(offset,time)
   for(let k=current;k<=last;k++)ctx.drawImage(tiles.get(k).cliffs,k*480,0)
   for(let i=Math.max(0,current*per-1);i<Math.min(total-1,(last+1)*per);i++)road(i,time,gate)
   for(let i=current*per;i<Math.min(total,(last+1)*per);i++){
     const [local,y]=window.atlasPoint(i),x=local+F(i/per)*480
     if(x<offset-45||x>offset+525)continue
     if(y<122)cascade(x+(local<240?23:-23),y,Math.max(177,y+21),time+i)
     if(i===next)glow(x,y-12,39,'#ff682a9c')
     ctx.save();ctx.translate(x,y)
     if(i>gate)ctx.globalAlpha=.64
     landmark(i,time);ctx.restore()
     if(i>gate){
       // Wax seal with a small brass padlock.
       const X=x+17,Y=y-5
       oval(X,Y,6,6,'#220e20');oval(X,Y,5,5,'#852337')
       bar(X,Y-3,1,1,'#ffce91')
       for(const d of [-1,1])rect(X+d*2,Y-2,1,2,'#ffce91')
       bar(X,Y,3,3,'#ffce91');rect(X,Y+1,1,2,'#6a1b29')
     }
   }
   ctx.restore()
 }
})()
