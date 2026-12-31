// The Lantern Court. All geometry is snapped to the native 480 × 270 grid.
;(()=>{
 let lamps=[[115,115],[365,115],[115,207],[365,207]]
 const {round:R,cos:C,sin:S,PI}=Math
 let base,g,seed=9973
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const ink='#0b1020',deep='#131a2a',light='#4e6a78',gold='#d9964e'
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function line(x,y,X,Y,c){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))))
   for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c)
 }
 function bar(x,y,w,h,c){box(x-w/2,y,w,h,c)}
 function oval(x,y,w,h,c){
   for(let i=-h;i<=h;i++)bar(x,y+i,2*R(w*Math.sqrt(1-i*i/(h+.25)**2)),1,c)
 }
 function glow(x,y,w,h,c){
   const col=g.createRadialGradient(0,0,0,0,0,1)
   col.addColorStop(0,c);col.addColorStop(1,'#ff772000')
   g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=col;g.fillRect(-1,-1,2,2);g.restore()
 }
 function stone(x,y,w,h,c){
   box(x,y,w,h,c);box(x+1,y,w-2,1,'#aacddd20');box(x+w-1,y+1,1,h-1,'#10102140')
   box(x,y+1,1,h-2,'#a9d8db0e')
   for(let i=0;i<5;i++)box(x+1+rand()*(w-6),y+1+rand()*(h-3),1+rand()*3,1,pick(['#93ded315','#11152e24']))
 }
 function seal(){
   const x=240,y=152,k=.73,a='#82724f',b='#5a6056',m='#293948'
   function path(r,n,col){
     let u=x+r,v=y
     for(let j=1;j<=n;j++){
       const t=PI*2*j/n,U=x+C(t)*r,V=y+S(t)*r*k
       line(u,v,U,V,col);u=U;v=V
     }
   }
   g.save();g.globalAlpha=.55
   oval(x,y,62,45,'#24394a80')
   for(const r of [63,59,56,52,33,29,23])path(r,160,r===56||r===23?b:a)
   path(61,8,b);path(31,8,b)
   for(let i=0;i<8;i++){
     const t=i*PI/4
     function mark(u,v,U,V,col){
       line(x+C(t)*u-S(t)*v,y+k*(S(t)*u+C(t)*v),x+C(t)*U-S(t)*V,y+k*(S(t)*U+C(t)*V),col)
     }
     for(let j=0;j<3;j++){
       const d=37+j*5
       for(let l=0;l<2;l++){
         if([7,6,5,4,0,1,2,3][i]>>j&1)mark(d+l,-8,d+l,8,a)
         else{mark(d+l,-8,d+l,-2,a);mark(d+l,2,d+l,8,a)}
       }
     }
     mark(33,0,40,15,b);mark(33,0,40,-15,b)
     mark(55,0,57,-3,a);mark(55,0,57,3,a);mark(60,0,57,-3,a);mark(60,0,57,3,a)
   }
   oval(x,y,18,13,m)
   for(let i=-13;i<=13;i++){
     const w=R(18*Math.sqrt(1-i*i/182))
     box(x,y+i,w,1,a)
   }
   oval(x,y-6,9,6,a);oval(x,y+6,9,6,m)
   oval(x,y-6,3,2,m);oval(x,y+6,3,2,a)
   g.restore()
 }
 function floor(){
   box(0,0,480,270,'#182737')
   for(let j=0;j<13;j++)for(let i=-1;i<16;i++){
     const x=i*32+(j%2)*16,y=j*16+49
     stone(x,y,31,15,pick(['#273b4c','#2a4051','#2c4254','#293d50','#263a4d']))
     if(rand()<.13){
       const d=x+3+rand()*19
       line(d,y,d+3,y+5,'#1e3040');line(d+3,y+5,d+1,y+7,'#1e3040')
       line(d+2,y+4,d+6,y+5,'#1e3040')
     }
   }
   for(let i=0;i<56;i++){
     const x=36+rand()*395,y=65+rand()*166
     for(let j=0;j<6;j++)bar(x+rand()*13-6,y+j,4+rand()*21,1,pick(['#69b7c013','#96eaf715','#171b3824']))
   }
   for(const x of [39,440])for(let y=64;y<240;y+=16)stone(x-5,y,10,15,'#354854')
   for(const y of [64,230])for(let x=44;x<435;x+=23)stone(x,y,22,9,'#384a54')
   g.save();g.globalAlpha=.42
   for(let i=0;i<4;i++){
     g.save();g.translate(i%2?480:0,i>1?303:0);g.scale(i%2?-1:1,i>1?-1:1)
     box(46,75,388,1,gold);box(46,75,1,154,gold)
     box(49,78,42,1,gold);box(49,78,1,37,gold)
     for(const [x,y] of [[52,81],[63,81],[52,92]]){
       box(x,y,9,1,gold);box(x,y,1,9,gold);box(x+8,y,1,9,gold);box(x,y+8,9,1,gold)
       box(x+3,y+3,3,3,gold)
     }
     g.restore()
   }
   g.restore()
   seal()
   for(const p of [0,1,2,3]){
     const shade=g.createLinearGradient(...[[25,0,117,0],[455,0,363,0],[0,59,0,98],[0,248,0,197]][p])
     shade.addColorStop(0,'#080e20c0');shade.addColorStop(1,'#080e2000')
     g.fillStyle=shade;g.fillRect(0,0,480,270)
   }
 }
 function pillar(x,y,h,w){
   bar(x,y-h,w+4,h,ink);bar(x,y-h,w,h,'#632039')
   box(x-w/2+1,y-h,3,h,'#ac413b');box(x+w/2-2,y-h,2,h,'#401a2b')
   for(const j of [y-h+6,y-10]){bar(x,j,w+3,4,'#512735');bar(x,j,w+3,1,gold);bar(x,j+3,w+3,1,'#a8633a')}
   bar(x,y-6,w+4,6,deep);bar(x,y-7,w+4,2,light);bar(x,y-3,w+8,2,'#384352')
 }
 function roof(x,y,w,h){
   bar(x,y-h,w*.76,h,ink)
   for(let i=-w/2;i<=w/2;i++){
     const lift=R(Math.pow(Math.abs(i)/(w/2),6)*h*.55)
     const yy=y-lift
     const tile=(i+3*w)%6
     box(x+i,yy-h,1,h,['#172235','#273c51','#314c60','#26384d','#1b263f','#111932'][tile])
     for(let j=5;j<h;j+=6)box(x+i,yy-j,1,1,tile>3?ink:'#415369')
     box(x+i,yy,1,4,ink);box(x+i,yy,1,1,light)
     box(x+i,yy+1,1,1,tile<3?'#a4673e':'#614137')
     box(x+i,yy-h,1,1,'#577383')
     if(tile===2){box(x+i-1,yy,3,3,'#344d60');box(x+i,yy,1,1,'#9caca8')}
   }
   for(const d of [-1,1]){
     const e=x+d*(w/2),v=y-R(h*.55)
     box(e-2,v-5,5,5,'#7b4828');box(e-1,v-6,3,4,gold);box(e,v-7,1,4,'#ffe292')
   }
 }
 function lantern(x,y){
   box(x-1,y-11,2,13,ink)
   bar(x,y-2,9,2,gold);bar(x,y,13,13,'#901b26');bar(x,y+2,15,9,'#cf3220')
   bar(x,y,9,13,'#ed5125');bar(x,y+1,7,11,'#ff9f3d')
   box(x-2,y+1,1,10,'#ffdc7e');bar(x,y+13,9,2,'#69322a')
   bar(x,y+15,5,1,gold);bar(x,y+16,3,7,'#c73129')
   glow(x,y+6,26,24,'#ff87237d')
 }
 function temple(){
   box(0,0,480,61,ink)
   box(0,29,480,25,'#301c31')
   for(let x=0;x<480;x+=26){
     box(x,34,23,15,'#733637');box(x+1,35,21,12,'#301d2c')
     for(let j=2;j<21;j+=4)box(x+j,35,2,12,'#76332d')
     box(x,39,23,2,'#4b2731');box(x,44,23,1,'#814333')
   }
   for(let i=0;i<20;i++)stone(i*24,54,23,7,'#343746')
   box(0,60,480,4,'#0e1826')
   for(const x of [49,112,175,305,368,431])pillar(x,62,40,10)
   roof(240,29,480,30)
   bar(240,15,114,48,ink)
   bar(240,24,92,36,'#582432')
   for(let i=0;i<10;i++)box(200+i*8,25,7,33,i===4||i===5?'#722332':'#962c32')
   for(const y of [30,53])bar(240,y,80,3,'#612533')
   for(let i=0;i<10;i++)for(let j=0;j<4;j++)box(203+i*8,30+j*7,2,1,'#d58d42')
   box(239,25,2,34,ink)
   for(const x of [232,248]){
     oval(x,42,5,4,'#49202b');oval(x,41,4,3,'#c77f3c')
     box(x-2,42,5,5,'#f8c063');box(x-1,43,3,3,'#54222a')
   }
   for(let i=0;i<3;i++){
     bar(240,59+i*4,84+i*8,4,'#202b39')
     bar(240,59+i*4,84+i*8,1,'#687176')
     bar(240,60+i*4,84+i*8,1,'#49515a')
   }
   for(const x of [193,287])pillar(x,64,49,11)
   bar(240,18,125,10,'#702b2e');bar(240,26,120,1,gold)
   roof(240,20,148,20)
   bar(240,16,38,12,'#592e20');bar(240,17,36,10,'#d18a43');bar(240,18,34,8,deep)
   for(let i=-1;i<=1;i++){line(240+i*10,19,243+i*10,22,gold);line(240+i*10,19,237+i*10,22,gold);bar(240+i*10,23,4,1,gold)}
   for(const x of [82,160,210,270,320,398])lantern(x,x===210||x===270?29:33)
   for(let i=0;i<90;i++){
     const x=pick([82,160,210,270,320,398])
     bar(x+rand()*13-6,66+rand()*23,2+rand()*10,1,'#ff834227')
   }
 }
 function lamp(x,y){
   oval(x,y+5,20,6,'#0c102682')
   for(const [dy,w,h,col] of [[-8,24,12,ink],[-8,22,9,'#36435a'],[-6,24,2,light],[-12,18,6,'#263348'],[-12,18,1,'#788187'],[-18,12,7,'#5e5550'],[-18,20,4,'#292b39'],[-19,18,2,'#d0864b'],[-30,16,11,ink],[-30,12,11,'#ef6821'],[-29,10,9,'#ffb43a'],[-27,6,7,'#fff1a1']])bar(x,y+dy,w,h,col)
   for(const d of [-1,1])box(x+d*4,y-30,1,11,'#77321c')
   bar(x,y-32,24,4,ink);bar(x,y-32,24,1,'#4a5c68')
   for(let j=0;j<6;j++)bar(x,y-33-j,21-j*3,1,j%2?'#243346':'#354458')
   bar(x,y-40,5,3,gold);bar(x,y-42,1,3,'#ffce6e')
   box(x-1,y-11,2,5,'#c28c50')
   for(let j=0;j<9;j++)bar(x-4+rand()*8,y+6+rand()*20,3+rand()*9,1,'#e5945430')
   glow(x,y-23,25,22,'#ff941e58')
 }
 function maple(x,y,r,pal){
   for(let i=0;i<r*r/4;i++){
     const u=rand()*PI*2,d=Math.sqrt(rand())*r,X=x+C(u)*d,Y=y+S(u)*d*.57
     box(X,Y,2+rand()*6,1+rand()*3,pal[0])
     box(X+1,Y-1,3,2,pick(pal))
   }
 }
 function border(){
   for(let i=0;i<2;i++){
     g.save()
     if(i){g.translate(480,0);g.scale(-1,1)}
     box(0,0,30,270,ink)
     box(17,30,9,215,'#452431')
     for(let j=0;j<14;j++)stone(24,33+j*16,7,15,'#2c3c4b')
     for(let j=0;j<5;j++){
       const y=43+j*46
       pillar(18,y+11,41,11)
       if(j%2===1)lantern(23,y-15)
     }
     for(let j=0;j<38;j++)box(4,j*7,16,5,'#27344b')
     box(15,0,2,250,'#415169')
     for(const y of [63,149,226])box(10,y,15,3,ink)
     g.restore()
   }
   box(0,240,480,30,ink)
   for(let j=0;j<20;j++)stone(j*24,240,23,7,'#415565')
   box(0,248,480,2,'#782f32')
   for(let j=0;j<16;j++)pillar(15+j*30,267,19,9)
   roof(240,279,480,18)
   for(let i=0;i<4;i++){
     g.save();g.translate(i%2?480:0,i>1?270:0);g.scale(i%2?-1:1,i>1?-1:1)
     for(let j=0;j<5;j++)line(0,83+j,63,7+j,'#251825')
     for(let j=0;j<14;j++){
       const x=rand()*76,y=rand()*(99-x)
       maple(x,y,7+rand()*15,['#391b31','#672039','#932435','#c34030','#d65530'])
     }
     for(let j=0;j<8;j++)maple(rand()*85,rand()*18,10+rand()*16,['#171629','#311b30','#511b31','#711d2e'])
     g.restore()
   }
   for(let j=0;j<220;j++){
     const x=rand()*480,y=32+rand()*235
     if(x>75&&x<405&&y>95&&y<223&&rand()<.93)continue
     box(x,y,3,1,pick(['#a9392c','#932a30','#69283b']));box(x+1,y-1,1,1,'#e9622a')
   }
 }
 // Two outdoor courts share the same walkable perimeter as the temple.
 function mountain(){
   box(0,0,480,270,'#101933')
   for(let y=0;y<90;y++)box(0,y,480,1,'rgb('+(19+y/2|0)+','+(32+y*.9|0)+','+(65+y|0)+')')
   for(let j=0;j<95;j++)box(rand()*480,rand()*65,1,1,'#d4faff80')
   glow(345,35,59,56,'#91eaff8c')
   oval(345,35,22,22,'#cef8fa');oval(345,35,19,19,'#efffff')
   for(let j=0;j<3;j++)for(let x=0;x<480;x++){
     const y=R(41+j*10+7*S(x*.046+j*3)+5*C(x*.093)+2*S(x*.24+j)+rand()*2)
     box(x,y,1,70,['#486386','#304567','#182844'][j])
     box(x,y,1,1+rand()*3,['#7796b1','#486482','#213751'][j])
   }
   for(let i=0;i<48;i++)bar(rand()*480,33+rand()*30,8+rand()*50,1,'#b0e7ee24')
   for(let y=67;y<250;y++)box(0,y,480,1,pick(['#16314b','#1a405d','#193954']))
   for(let j=0;j<140;j++)bar(pick([15,465]),rand()*202+58,rand()*24,1,'#69c1ce68')
   for(const x of [7,29,68,117,310,399,436,474]){
     const h=15+rand()*33
     for(let i=0;i<h;i++){
       const w=1+i*.41*(.6+(i%9)/15)
       bar(x,65-h+i,w*2,2,'#11213b')
       if(i%9<3)bar(x,65-h+i,w*1.7,1,'#9bbcd1')
     }
   }
   box(31,64,418,180,ink)
   for(let x=32;x<448;x+=13){
     const c=pick(['#274458','#2b495f','#305064','#304961'])
     box(x,65,12,175,c);box(x,66,1,173,'#7796a862')
     for(let i=0;i<21;i++)box(x+rand()*11,68+rand()*161,1,rand()*12,'#102b452e')
     for(const y of [81,220])box(x+5,y,2,2,'#192e43')
   }
   for(let i=0;i<130;i++)bar(35+rand()*406,pick([76,225])+rand()*12-6,rand()*19,1,'#c5f9ff36')
   for(const y of [63,235]){
     box(27,y,426,8,ink);box(27,y,426,3,'#546d81');box(28,y,424,2,'#cadfee')
     for(let x=32;x<=448;x+=52){
       bar(x,y-7,9,17,ink);bar(x,y-6,5,14,'#665161')
       bar(x,y-8,12,4,'#5e7892');bar(x,y-9,10,2,'#eeffff')
       bar(x,y-2,6,2,gold)
     }
   }
   for(let i=0;i<4;i++){
     const x=i%2?468:10,y=i>1?241:72
     for(let j=0;j<10;j++)maple(x+rand()*32-16,y+rand()*65-33,14,['#102439','#204055','#45788b','#afcedd'])
   }
   for(const [x,y] of lamps){
     oval(x,y,20,7,'#10203988')
     for(const d of [-1,1,0]){
       const X=x+8*d,h=d?21:36
       for(let j=-6;j<=6;j++){
         const top=y-h+Math.abs(j)*1.8
         box(X+j,top,1,y-top+3,j<0?'#619ec1':'#255484')
         box(X+j,top,1,2,j<0?'#edffff':'#8cdcee')
         box(X+j,y-6+Math.abs(j)*.8,1,5,'#193054')
       }
       line(X,y-h,X,y-7,'#bcffff')
     }
     glow(x,y-16,20,27,'#59f8ff66')
   }
 }
 function furnace(){
   box(0,0,480,270,'#210e23')
   for(let x=0;x<480;x+=8){
     const y=rand()*48
     box(x,y,7,83,pick(['#40182a','#36122a','#191324']))
     box(x,y,1,70,'#af3728')
   }
   for(const x of [12,93,156,240,324,387,468]){
     const w=x===240?48:16
     bar(x,0,w+17,66,ink)
     bar(x,0,w+8,65,'#692533')
     for(let j=0;j<w;j++)box(x-w/2+j,0,1,65,pick(['#f14920','#ff9c28','#c82b18','#ffd645']))
     for(let j=0;j<5;j++)bar(x,rand()*60,w,2,'#fff47788')
     glow(x,52,66,47,'#ff4816ad')
     for(const s of [-1,1])pillar(x+s*(w/2+6),66,58,6)
   }
   for(const x of [13,467]){
     box(x-16,64,33,184,'#b52319')
     for(let i=0;i<370;i++)bar(x+rand()*31-15,64+rand()*182,rand()*11,2,pick(['#ee5918','#ffad2a','#551124']))
   }
   box(30,62,420,182,'#170e1c')
   for(let i=0;i<13;i++)for(let j=0;j<8;j++){
     const x=32+32*i,y=64+j*22
     stone(x,y,31,21,pick(['#403040','#36293a','#3a2e41','#463343']))
     for(const X of [x+2,x+27])box(X,y+2,2,2,'#806053')
     if(rand()<.2){
       line(x,y+6,x+12,y+12,'#ae4832');line(x+12,y+12,x+10,y+20,'#76273a')
     }
   }
   for(const y of [64,232]){
     box(32,y,416,7,ink)
     for(let i=0;i<52;i++)box(34+i*8,y+1,4,5,'#f25b25')
     glow(240,y,270,20,'#ff521752')
   }
   for(const x of [33,445])box(x,65,2,171,'#ff7d32')
   for(const x of [0,143,300,432]){
     for(let i=0;i<16;i++){
       const y=27+S(i/15*PI)*19
       box(x+i*5,y,9,6,ink);box(x+i*5+1,y,7,1,'#ad6044');box(x+i*5+2,y+2,5,2,'#56333a')
     }
   }
   for(const [x,y] of lamps){
     oval(x,y,21,8,'#190e21ad')
     for(let i=0;i<4;i++){
       const w=26-i*3
       bar(x,y-i*6,w,6,ink);bar(x,y-i*6,w-2,2,'#965440');bar(x,y-i*6+3,w-6,2,'#682434')
     }
     for(const d of [-1,1])for(let j=0;j<9;j++)bar(x+d*(8+j*.45),y-16-j,5-j*.4,2,gold)
     bar(x,y-20,19,4,'#fc6124');bar(x,y-21,15,2,'#ffdc55')
     glow(x,y-19,29,23,'#fe481bb0')
   }
 }
 function sky(a,b){
   const f=g.createLinearGradient(0,0,0,63)
   f.addColorStop(0,a);f.addColorStop(1,b);g.fillStyle=f;g.fillRect(0,0,480,270)
 }
 function bamboo(){
   sky('#142e3b','#9bdeae')
   for(let i=0;i<48;i++){
     const x=rand()*480,y=rand()*37
     bar(x,y,16+rand()*45,64,'#35695555')
     maple(x,y,15,['#316353','#3d7055','#55865e'])
   }
   for(let i=0;i<140;i++){
     const x=rand()*480
     line(x,0,x+rand()*15-8,64,'#173f3880')
   }
   box(0,53,480,217,'#154644')
   for(let i=0;i<960;i++)bar(rand()*480,54+rand()*216,rand()*14,1,pick(['#2a726c','#103638','#427969']))
   for(const [x,w] of [[110,16],[156,7],[316,29],[360,9]]){
     for(let i=-w;i<w;i+=2)box(x+i,0,2,59,pick(['#528f86','#7dc5ac','#44878a','#397978']))
     for(let i=0;i<w*2;i++)oval(x+(rand()-.5)*(w*2+10),56+rand()*4,3+rand()*4,2,pick(['#81beaa','#b5eac8','#5faba6']))
     glow(x,55,w+10,21,'#bfffe978')
   }
   box(31,64,418,176,'#172e2c')
   for(let j=0;j<11;j++){
     let x=32
     while(x<448){
       let w=18+R(rand()*22)
       if(x+w>436)w=448-x
       const y=64+j*16
       stone(x,y,w-1,15,pick(['#324d47','#2e4747','#2b4642','#34534b']))
       for(let i=0;i<8;i++)box(x+rand()*(w-4),y+rand()*3,3,1,pick(['#4a6646','#77955555','#172e2c']))
       box(x,y+13,2,2,'#172e2c')
       x+=w
     }
   }
   for(let i=0;i<13;i++){
     const x=rand()*500
     for(let j=0;j<165;j++)box(x-j*.55,64+j,4+rand()*9,1,'#b0ff9910')
   }
   for(const y of [63,240])for(let x=23;x<458;x+=7){
     oval(x,y,5+rand()*6,5,'#0e2823')
     oval(x,y-2,6,4,pick(['#335245','#437049','#416434']))
     box(x-4,y-6,6,1,'#80aa55')
     for(let j=0;j<3;j++)line(x+j,y-3,x+rand()*8-4,y-rand()*9-3,'#629242')
   }
   for(const d of [-1,1])for(let i=0;i<12;i++){
     const X=d===1?0:480,x=X+d*(i<8?rand()*25:36+rand()*52),s=(rand()-.5)*.18
     for(let y=i*5-50;y<(i<8?270:59);y+=30){
       const a=x+y*s
       if(i<8&&(a-X)*d>27)continue
       for(let j=0;j<30;j++){
         const b=a+j*s
         box(b-4,y+j,9,1,'#112727')
         box(b-3,y+j,6,1,'#1f5940');box(b-2,y+j,2,1,'#467c40')
       }
       bar(a,y,10,3,'#102b29');bar(a,y,9,1,'#789e58')
       for(let k=-2;k<=2;k++){
         const dir=d*(8+rand()*11)
         for(let u=0;u<14;u++)bar(a+u*dir/14,y-k*u*.37+u*u*.04,1+S(u/14*PI)*3,1,k%2?'#337044':'#184232')
       }
     }
   }
   for(const [x,y] of lamps){
     oval(x,y+2,17,6,'#071d2399')
     for(const d of [-1,1,0]){
       const X=x+7*d,h=d?21+d*4:34
       for(let i=0;i<h;i++){
         const w=R((d?9:13)*Math.min(1,(h-i+3)/9))
         bar(X,y-i,w,1,'#14212b')
         bar(X,y-i,w-2,1,'#384a53');box(X-w/2+1,y-i,2,1,'#687776')
       }
       oval(X,y-h,5,3,'#366238');bar(X,y-h-2,8,1,'#a9cd58')
     }
     bar(x,y-20,8,2,'#182730');bar(x,y-19,6,1,'#ffc078')
     box(x-1,y-16,3,7,'#b23d24');box(x,y-15,1,4,'#ffe881')
     oval(x,y,12,3,'#253a38');bar(x,y-2,21,1,'#5e8445')
   }
 }
 function sand(){
   sky('#873c62','#ffb94b')
   glow(136,36,68,50,'#ffb827da')
   oval(136,40,22,22,'#fff69b')
   for(let i=0;i<36;i++)bar(rand()*480,22+rand()*33,rand()*58,1,'#ff996995')
   for(let i=0;i<75;i++){
     const x=rand()*480,y=39+rand()*17
     bar(x,y,10+rand()*14,26,pick(['#bd5745','#a74542','#c65f46']))
     if(i%3===0)oval(x,y,6,6,'#b04d46')
   }
   for(const x of [40,83,186,249,327,383,437]){
     const y=x===327?23:29+rand()*9
     oval(x,y,12,10,'#5a2a40');bar(x,y-15,1,15,'#52233c');bar(x,y-13,3,2,'#fca24d')
     bar(x,y,26,32,'#632a3d')
     for(let i=-1;i<=1;i++){
       bar(x+7*i,y+6,4,12,'#361d33');bar(x+7*i,y+6,2,4,'#ff934a')
     }
     for(const d of [-1,1]){
       const X=x+d*16
       bar(X,y-6,6,42,'#482539');bar(X,y-6,8,2,'#fec862')
       for(let i=0;i<9;i++)bar(X,y-6-i,8-i,1,'#422139')
     }
   }
   box(0,55,480,215,'#371f31')
   for(let i=0;i<25;i++){
     const x=i*20
     box(x,55,19,8,'#824036');box(x,54,19,2,'#f39947')
     box(x+3,50,11,7,'#703136');box(x+3,49,11,1,'#ffb155')
   }
   for(let j=0;j<11;j++)for(let i=0;i<13;i++){
     const x=32+i*32,y=64+j*16
     stone(x,y,32,16,pick(['#664143','#633f40','#694344','#603c40']))
     for(let k=0;k<6;k++)bar(x+rand()*26,y+rand()*15,rand()*11,1,pick(['#d9944c26','#4f293535']))
   }
   for(let i=0;i<11;i++){
     const x=rand()*480,y=rand()*130+73
     for(let j=0;j<150;j++)box(x+j,y+4*S(j*.04),1,rand()*2,'#efae6235')
   }
   for(const y of [73,229]){
     box(32,y-6,416,13,'#4c2c38')
     for(const d of [-1,1])box(32,y+d*6,416,1,'#ae7648')
     for(let x=40;x<448;x+=16){
       for(let i=-4;i<=4;i++)bar(x,y+i,10-Math.abs(i)*2,1,'#a65c42')
       bar(x,y-1,3,3,'#efad60')
     }
   }
   for(const x of [15,465]){
     for(let j=0;j<13;j++)stone(x-12,51+j*16,24,15,'#884436')
     for(const y of [60,140,220]){
       bar(x,y-21,29,56,ink);bar(x,y-21,25,56,'#a34c33')
       bar(x,y-21,16,56,'#6d2839');bar(x,y-21,8,56,'#962835')
       for(let i=-8;i<=8;i++)bar(x,y+i,17-2*Math.abs(i),1,'#e7953a')
       bar(x,y-3,6,7,'#752538');bar(x,y-2,3,4,'#ffc466')
       bar(x,y-25,31,6,'#753338');bar(x,y-24,31,2,'#ffb84d')
     }
   }
   box(0,240,480,30,'#532732')
   for(let x=0;x<480;x+=14)stone(x,240,13,9,'#b6653a')
   for(const [x,y] of lamps){
     oval(x+4,y+3,18,6,'#33182988')
     bar(x,y-21,21,24,ink)
     for(let i=0;i<4;i++){
       bar(x,y-i*7,24-i*3,5,'#7f3d30');bar(x,y-i*7,24-i*3,1,'#ffbd59')
     }
     bar(x,y-21,16,15,'#422032');bar(x,y-18,3,9,'#e68c38')
     for(let i=-7;i<=7;i++)bar(x,y-28+i,16-2*Math.abs(i),1,'#ffd666')
     for(let i=-5;i<=5;i++)bar(x,y-28+i,12-2*Math.abs(i),1,'#307777')
     bar(x,y-31,4,7,'#adffed');glow(x,y-28,16,15,'#6affee66')
   }
 }
 function palace(){
   sky('#130d32','#512278')
   for(let i=0;i<4200;i++){
     const x=rand()*480,y=31+16*S(x*.018)+(rand()+rand()-1)*35
     box(x,y,1+rand()*4,1,pick(['#ac51eb4a','#82adf044','#ffadd833']))
   }
   for(let i=0;i<640;i++)box(rand()*480,rand()*255,1,1,pick(['#f4cefd','#e28eef','#7c69e2']))
   glow(334,34,58,52,'#d862ffa5')
   oval(334,34,20,20,'#fff6ff');oval(331,30,19,19,'#2c1952')
   for(const x of [37,96,175,240,284,389,447]){
     const y=x===240?8:R(rand()*15+22)
     for(let j=0;j<3;j++){
       const Y=y+j*14
       bar(x,Y,24+j*6,17,'#170e30')
       for(let k=-2;k<=2;k++)bar(x+4*k,Y+3,2,8,k%2?'#b875dd':'#6a3ba1')
       for(let i=-18-j*4;i<=18+j*4;i++){
         const H=R(4*(i/(18+j*4))**4)
         box(x+i,Y-3-H,1,6,'#110c2f');box(x+i,Y-3-H,1,1,'#a165c7')
       }
     }
     bar(x,y-15,2,15,'#201339')
   }
   box(31,62,418,179,'#130e2c')
   for(let j=0;j<8;j++)for(let i=0;i<16;i++)stone(32+i*26,64+j*22,25,21,pick(['#2c224a','#292249','#261e42']))
   for(let i=0;i<520;i++)box(rand()*480,rand()*171+65,1,1,'#eaa6ff55')
   for(let i=0;i<3;i++)glow(80+160*i,154,82,74,'#804caf33')
   for(const r of [37,44,72,76,81]){
     for(let i=0;i<600;i++){
       const a=i*PI/300
       box(240+r*C(a),151+r*S(a),1,1,'#9766b677')
     }
   }
   for(let i=0;i<16;i++){
     const a=i*PI/8,b=a+PI*5/8
     line(240+72*C(a),151+72*S(a),240+72*C(b),151+72*S(b),'#865aa96e')
     oval(240+76*C(a),151+76*S(a),2,2,'#b989c9')
   }
   for(const y of [62,239]){
     box(20,y-1,440,6,'#180e2d');box(20,y,440,1,'#ae6edb')
     for(let x=32;x<=448;x+=32)bar(x,y-3,6,7,'#9f71ca')
   }
   for(const x of [22,458]){
     bar(x,62,6,180,'#180e2c')
     for(let y=60;y<=244;y+=45){
       bar(x,y-17,13,32,'#1a0d30');bar(x,y-16,3,30,'#563b8d')
       bar(x,y-16,18,3,'#aa67ba');bar(x,y+12,18,3,'#ab5a95')
       oval(x,y,5,8,'#994fbd');oval(x,y,3,6,'#ffd9fc')
       glow(x,y,18,25,'#dd5eff8c')
     }
   }
   for(const [x,y] of lamps){
     oval(x,y+3,16,6,'#0b0820b0')
     for(let j=0;j<4;j++){
       bar(x,y-4*j,25-3*j,5,'#160f30');bar(x,y-4*j,25-3*j,1,'#ac68bc')
     }
     for(const d of [-1,1])for(let j=0;j<19;j++){
       const X=x+d*(6+5*S(j*.14))
       bar(X,y-11-j,5-j*.2,1,'#261642');bar(X+d,y-11-j,1,1,'#dd87ff')
     }
     oval(x,y-24,7,8,'#a942de');oval(x,y-24,5,6,'#eeaaff')
     bar(x,y-28,2,9,'#5b237c');glow(x,y-25,20,20,'#cc55ff66')
   }
 }
 function drift(t,stage){
   if(stage===3){
     for(const [x,w] of [[110,16],[156,7],[316,29],[360,9]])
       for(let i=0;i<w;i++)box(x+(i*7)%(2*w)-w,(i*19+t*87)%53,1,5,'#b9ffff8a')
     for(let i=0;i<18;i++){
       const y=(i*73+t*18)%270,x=(i*131+10*C(t+i)+y*.31)%480
       box(x,y,4,1,'#8ccf61');box(x+1,y+S(i+t*4),2,1,'#d9ed76')
     }
   }else if(stage===4){
     for(let i=0;i<52;i++)box((i*131+t*(39+i%6*12))%480,68+i*53%175+S(t*3+i)*3,i%4+1,1,'#ffce7877')
   }else{
     for(let i=0;i<39;i++){
       const x=i*137%480,y=(i*91+270-t*6%270)%270
       box(x,y,1,1,'#ffd9fe')
       if(S(i+t*3)>.85){bar(x,y,5,1,'#eba9ff');box(x,y-2,1,5,'#fff0fe')}
     }
     for(const [x,y] of lamps)glow(x,y-24,18+5*S(t*4),19,'#b43aff70')
   }
 }
 // Mountain skylines are baked once per room.
 function ridge(y,rough,colour){
   let h=0
   for(let x=0;x<480;x++){
     h=h*.85+(rand()-.5)*4
     const v=y+rough*(S(x*.061+y)+.45*C(x*.185)+.2*h)
     box(x,v,1,82,colour)
   }
 }
 function mirror(){
   sky('#493876','#ff9fa6')
   glow(318,31,50,48,'#ffb59bc0');oval(318,31,15,15,'#fff0cf')
   ridge(40,5,'#8b6290');ridge(49,4,'#4f476e')
   box(0,51,480,219,'#3d5680')
   for(let i=0;i<1700;i++){
     const x=rand()*480,y=52+rand()*218
     bar(x,y,rand()*21,1,y<72||x<18||x>462?pick(['#db9bc981','#b775a688','#7d6fb9']):pick(['#7ea1c9','#8271a5','#2f4871']))
   }
   for(let i=0;i<26;i++)bar(318+rand()*20-10,51+rand()*12,rand()*17,1,'#ffcebc')
   for(let d=0;d<2;d++){
     g.save()
     if(d){g.translate(480,0);g.scale(-1,1)}
     for(let j=0;j<6;j++){
       const y=23*j+36
       for(let i=0;i<9;i++){
         line(0,y+i,45,y+i-34,'#331e42')
         line(37,y+i-28,69,y+i-29,'#331e42')
       }
       for(let k=0;k<20;k++){
         const x=rand()*80
         maple(x,y-x*.44+rand()*15,10+rand()*11,['#82375e','#b84f77','#e87497','#f7a6ae','#ffcfcd'])
       }
     }
     for(let j=0;j<20;j++)maple(rand()*30,rand()*255,18,['#502650','#7f3261','#a94874','#ec7193'])
     g.restore()
   }
   box(29,64,422,177,'#1a1d3a')
   for(let j=0;j<8;j++)for(let i=0;i<16;i++){
     const x=32+i*26,y=64+j*22
     stone(x,y,25,21,pick(['#3a4265','#414467','#3c4163']))
     box(x+1,y,23,1,'#bdadd438')
     for(let k=0;k<3;k++)line(x+2+k*4,y+18,x+12+k*4,y+4,'#c7acfe0b')
   }
   for(let j=0;j<240;j++){
     const y=rand()*155+73,x=rand()*410+35
     if(x<90||x>390||y<90||y>201)bar(x,y,rand()*4+1,1,pick(['#f281a955','#f98fa088','#ffb3ac55']))
   }
   for(const y of [62,238]){
     box(24,y,432,6,'#302241');box(24,y,432,1,'#f8b0b6');box(24,y+1,432,2,'#b45472')
     for(let x=32;x<=448;x+=52){
       bar(x,y-8,8,15,ink);bar(x,y-8,5,12,'#8b395a')
       bar(x,y-10,10,4,'#462341');bar(x,y-10,9,1,'#f9ba8d')
       oval(x,y-11,2,2,'#ffba72')
     }
   }
   for(const [x,y] of lamps){
     oval(x,y+1,18,6,'#15163894')
     bar(x,y-8,24,12,ink);bar(x,y-7,22,3,'#906685')
     bar(x,y-12,14,9,'#332341');bar(x,y-11,14,1,'#e49a79')
     for(const [r,c] of [[13,ink],[12,'#f4ad83'],[10,'#783452'],[9,'#65b1c6'],[7,'#8fd6dc']])oval(x,y-23,r,r,c)
     for(let i=0;i<3;i++)line(x-7+3*i,y-21,x+1+3*i,y-30,'#e1ffff')
     for(const d of [-1,1])bar(x+d*10,y-16,3,11,'#dd527a')
     glow(x,y-22,17,20,'#c7f9ff40')
   }
 }
 function bronze(x,y,k){
   g.save();g.translate(x,y);g.scale(k,k)
   oval(0,-42,7,7,'#282833');oval(0,-42,4,4,'#997242')
   for(let j=0;j<41;j++){
     const w=R(15+6*(j/40)**5-(j<6?6-j:0))
     bar(0,j-40,w*2+2,1,'#221e23');bar(0,j-40,w*2-2,1,'#685635')
     bar(-3,j-40,w*1.3,1,'#99824a');box(-w+4,j-40,3,1,'#c69e55')
     box(w-6,j-40,4,1,'#405443')
     if([2,6,25,33,38].includes(j)){
       bar(0,j-41,2*w+4,3,'#463428');bar(0,j-41,w*2+2,1,'#ebc573')
     }
   }
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
     oval(i*5,-30+j*5,2,2,'#4c4431');oval(i*5,-31+j*5,1,1,'#e7b059')
   }
   for(let i=-2;i<=2;i++)oval(i*7,-11,2,2,'#403829')
   oval(0,1,21,3,'#241e23');bar(0,3,4,5,'#b37b49')
   g.restore()
 }
 function belfry(){
   sky('#335374','#d4dfdb')
   ridge(36,11,'#7288a0');ridge(52,13,'#485e77')
   for(let i=0;i<260;i++){
     const x=rand()*480,y=51+rand()*214
     oval(x,y,12+rand()*22,4+rand()*9,pick(['#b7cbd2','#8cadbd','#d6dfd9','#a1b8c5']))
   }
   for(const x of [36,96,191,296,408,449]){
     const h=[36,296,449].includes(x)?R(26+rand()*25):70
     pillar(x,65,h,15)
     for(let j=0;j<6;j++)box(x-7+rand()*11,64-h-rand()*7,2,9,'#592f31')
   }
   bar(144,6,128,9,ink);bar(144,8,126,5,'#77382b')
   roof(144,6,150,13);roof(378,15,135,26)
   bronze(144,54,1)
   for(const x of [96,191,296,408]){
     for(let j=0;j<12;j++)bar(x+1,13+j*2,13,1,j%3?'#9d4c39':'#f7be74')
     box(x+6,34,4,16,'#bf302d');box(x+7,36,1,13,'#e07541')
   }
   box(30,62,420,179,'#1d222e')
   for(let j=0;j<11;j++)for(let i=0;i<13;i++){
     const x=32+i*32,y=64+j*16
     stone(x,y,31,15,pick(['#444956','#464c56','#3b4451','#404656']))
     if(rand()<.34){
       line(x+17,y,x+10,y+5,'#242c38');line(x+10,y+5,x+16,y+9,'#242c38')
       line(x+16,y+9,x+14,y+15,'#242c38');line(x+12,y+6,x+5,y+10,'#282d38')
     }
   }
   for(const r of [46,51,56]){
     for(let i=0;i<320;i++){
       const a=i*PI/160
       box(240+C(a)*r,151+S(a)*r*.76,2,1,'#d59c5250')
     }
   }
   for(let i=0;i<8;i++){
     const a=i*PI/4
     for(const r of [22,31,39])for(const d of [-1,1]){
       line(240+C(a)*r,151+S(a)*r*.76,240+C(a+d*.39)*(r-9),151+S(a+d*.39)*(r-9)*.76,'#d59c5266')
     }
   }
   for(const y of [64,232])for(let x=32;x<448;x+=16){
     stone(x,y,15,8,'#61646a')
     for(let j=0;j<3;j++)box(x+rand()*12,y+rand()*7,4,1,'#d29e51')
   }
   for(const x of [27,452]){
     for(let y=64;y<240;y+=22)stone(x-4,y,9,20,'#555463')
     for(const y of [106,194])pillar(x,y,32,11)
   }
   for(const [x,y] of lamps){
     oval(x,y+1,17,6,'#101d2a99')
     for(const d of [-1,1])pillar(x+d*10,y+2,30,4)
     bronze(x,y-7,.47)
     bar(x,y-32,31,6,ink);bar(x,y-31,29,2,'#914637');bar(x,y-30,30,1,'#ffa84e')
     roof(x,y-32,34,6)
   }
 }
 function lotus(x,y){
   for(const d of [-1,1])for(let i=0;i<3;i++){
     for(let k=0;k<12;k++){
       const X=x+d*k*(.13+i*.57),Y=y-k*(1.4-i*.4)
       bar(X,Y,1+S(k*PI/12)*7,2,i===2?'#ad1032':'#e4193c')
       bar(X+d*2,Y,1,1,'#ff6972')
     }
   }
   bar(x,y-4,8,1,'#fa8d7b')
 }
 function abyss(){
   sky('#494957','#dadbd4')
   for(let i=0;i<160;i++)bar(rand()*480,rand()*70,rand()*60,1,'#16171e18')
   glow(340,32,61,61,'#ff11299a')
   oval(340,32,24,24,'#e71226');oval(340,32,22,22,'#ff4b49');oval(339,30,21,21,'#120f1a')
   ridge(52,8,'#676977');ridge(55,6,'#3b3b43')
   for(let i=0;i<110;i++)bar(rand()*480,47+rand()*24,rand()*75,1,'#ece9e93a')
   ridge(64,9,'#21212c')
   box(0,63,480,207,'#18191f')
   for(let j=0;j<1200;j++){
     const x=rand()*480,y=64+rand()*188
     bar(x,y,rand()*40,1,pick(['#4d4b551e','#b2b5bf0f','#08080d66','#5a5a6921']))
   }
   for(let i=0;i<260;i++)bar(338+rand()*45-24,60+rand()*168,rand()*31,1,'#ff102520')
   for(let i=0;i<20;i++){
     const X=rand()*410+35,Y=rand()*135+80
     for(let k=0;k<86;k++){
       const a=k*PI/43,r=10+rand()
       box(X+C(a)*r,Y+S(a)*r*.27,1,1,'#a5a3b52a')
     }
   }
   for(const x of [24,456])for(let j=0;j<14;j++){
     const y=65+13*j
     oval(x,y,9,8,'#09090d');bar(x,y-6,14,2,'#686470')
     if(j%3===0)lotus(x,y)
   }
   for(const y of [63,239])for(let i=0;i<170;i++){
     const x=rand()*480
     bar(x,y+rand()*4-2,rand()*17,1,pick(['#8f1433','#be2742','#fa7171','#5b202a']))
   }
   for(const x of [8,56,90,154,258,399,453]){
     const h=rand()*36+12
     line(x,64,x-4,64-h,'#100f17')
     for(let j=0;j<9;j++){
       const y=64-h+j*2,X=x-4+(j%2?1:-1)*j
       line(x-3,y+4,X,y,'#100f17');bar(X,y,rand()*14,2,'#100f17')
     }
   }
   for(let i=0;i<12;i++)lotus(42+i*36,248+rand()*7)
   for(const [x,y] of lamps){
     oval(x,y,17,6,'#08080c')
     for(let j=0;j<5;j++){
       const w=24-j*2
       bar(x,y-j*3,w,3,'#1e1d25');bar(x,y-j*3,w-1,1,'#a6a0a1')
     }
     glow(x,y-19,28,26,'#ff00166a')
     lotus(x,y-12)
     box(x-1,y-26,3,7,'#ffd1b9')
   }
 }
 function branchWeather(t,stage){
   if(stage===7){
     for(let i=0;i<24;i++)bar((i*107+t*(11+i%5))%480,i*43%29+33,10+i%9,1,'#eeffff78')
     for(let i=0;i<16;i++)bar((i*93+t*56)%480,67+(i*31)%167+S(t+i),i%7+1,1,'#ffedac80')
     return
   }
   const dark=stage===8
   for(let i=0;i<38;i++){
     const y=(i*37+t*(11+i%9))%270,x=(i*131+y*.46+S(t+i)*14+480)%480
     box(x,y,3,1,dark?'#de1037':'#ffadca');box(x+1,y+S(i+t*4),2,1,dark?'#ff5067':'#ffdae2')
   }
   for(let i=0;i<16;i++){
     const k=(t*.5+i*.73)%1,x=dark?326+i*13%36:i%2?17:463,y=i*47%165+70
     for(const d of [-1,1])bar(x,y+d*k*2,k*24,1,dark?'#fd28413b':'#d2f8ff78')
   }
 }
 function weather(t,stage){
   if(stage>=6)return branchWeather(t,stage)
   if(stage>=3)return drift(t,stage)
   const cold=stage===1
   for(let i=0;i<90;i++){
     const y=(i*79+t*(14+i%17)*(cold?1:-1)%270+270)%270
     const x=(i*139+S(i+t*1.3)*7+y*.18+480)%480
     box(x,y,1+i%2,1,cold?'#ebffffa6':'#ff9a44ad')
   }
   for(const [x,y] of lamps){
     glow(x,y-22,24+3*S(t*5+x),25,cold?'#78fbff40':'#ff7a234d')
     if(!cold)for(let i=-6;i<=6;i++){
       const h=R((9-Math.abs(i))*(1.2+.65*S(i+t*12)))
       box(x+i,y-20-h,1,h,'#ff661f');box(x+i,y-20-h/2,1,h/2,'#ffec72')
     }
   }
 }
 let current=-1
 function make(stage){
   current=stage;seed=9973
   base=document.createElement('canvas');base.width=480;base.height=270
   g=base.getContext('2d')
   if(stage===1)return mountain()
   if(stage===2)return furnace()
   if(stage===3)return bamboo()
   if(stage===4)return sand()
   if(stage===5)return palace()
   if(stage===6)return mirror()
   if(stage===7)return belfry()
   if(stage===8)return abyss()
   floor();temple()
   for(const p of lamps)lamp(...p)
   border()
 }
 window.paintRoom=function(ctx,t=0,won=false,dry=false,stage=0,layout){
   if(layout&&layout!==lamps){
     if(layout.length!==lamps.length||layout.some(([x,y],i)=>x!==lamps[i][0]||y!==lamps[i][1]))current=-1
     lamps=layout
   }
   if(current!==stage)make(stage)
   g=ctx;g.save();g.imageSmoothingEnabled=false;g.drawImage(base,0,0)
   if(stage){if(!dry)weather(t,stage);g.restore();return}
   if(won){
     bar(240,28,48,31,'#08212b');bar(240,56,48,3,'#9ceaca')
     for(let i=0;i<4;i++)bar(240,60+i*4,48+i*5,2,'#80fdce70')
     for(let i=0;i<14;i++)box(221+(i*31)%40,57-(i*7+t*12)%26,1,2,'#adffcd')
     glow(240,57,43,26,'#64ffd09b')
   }
   for(const [x,y] of lamps){
     const d=t*6+x*.16+y
     glow(x,y-24,22+3*S(d),20,'#ffae3244')
     for(let i=0;i<3;i++)box(x+4*S(i*9+d*.5),y-23-(d*1.6+i*8)%24,1,1,'#ffcb61')
   }
   if(!dry){
     for(let i=1;i<=83;i++){
       const y=(i*51+t*(78+i%6*14))%270,x=(i*347+t*4-y*.22+480)%480
       box(x,y,1,3,'#bae8ff2c');box(x-1,y+3,1,2,'#bae8ff1c')
     }
     for(let i=0;i<21;i++){
       const u=t*.85+i*.618,k=u%1
       if(k>.5)continue
       const x=40+(i*137+Math.floor(u)*119)%400,y=80+(i*71+Math.floor(u)*91)%152
       g.globalAlpha=.5-k
       bar(x,y-3*k,10*k,1,'#74c6d7');bar(x,y+3*k,12*k,1,'#74c6d7')
     }
     g.globalAlpha=1
     for(let i=0;i<12;i++){
       const y=(i*97+t*(10+i%5))%270,x=(i*163+10*C(t*1.3+i)+y*.54+480)%480
       box(x,y,3,1,'#d24730');box(x+1,y+S(i+t*3),2,1,'#ee7a38')
     }
   }
   g.restore()
 }
 // Cache individual courtyards, not the empty rectangle around a sparse route.
 let roadKey,road
 const pathColors={start:'#c3e5fb',lamp:'#71ffdd',armory:'#ff9951',boss:'#ff518c',bless:'#adf792',curse:'#cf83ff',stash:'#ffdc72'}
 function roadTile(stage,r){
   // Preserve the active arena's bake and obstacle list.
   const oldBase=base,oldStage=current,oldG=g,oldLamps=lamps,oldSeed=seed
   lamps=r.layout;make(stage)
   const tile=base,col=r.color||pathColors[r.kind]||gold
   box(32,64,416,175,col+'0c')
   // Paired hanging standards and matching inlaid corner marks.
   for(const d of [-1,1]){
     const x=240+d*118
     box(x-16,25,33,3,ink);box(x-15,25,31,1,gold)
     for(let i=-12;i<=12;i++){
       box(x+i,28,1,39-Math.abs(i),ink)
       box(x+i,28,1,37-Math.abs(i),Math.abs(i)===10?col:col+'36')
     }
     glow(x,43,23,24,col+'48')
     for(let i=-7;i<=7;i++)for(const sign of [-1,1]){
       box(x+i,44+sign*(7-Math.abs(i)),1,1,col)
     }
     box(x-1,39,3,11,col);box(x-4,43,9,3,col);box(x-1,43,3,3,ink)
     for(const y of [76,225]){
       const h=y===76?1:-1,X=240+179*d
       box(Math.min(X,X-d*54),y,55,1,col+'87')
       box(X,Math.min(y,y+15*h),1,16,col+'87')
       for(let j=0;j<3;j++)box(X-d*(j*6+4)-1,y+4*h-1,3,3,col+'9a')
     }
     // The same crest is readable on interior rooms without visible roof space.
     const X=240+d*93,Y=151
     glow(X,Y,36,24,col+'32')
     for(let k=0;k<48;k++){
       const a=k*PI/24
       if(k%12<10)box(X+18*C(a),Y+12*S(a),2,1,col+'77')
     }
     g.save();g.translate(X,Y);g.globalAlpha=.78
     for(const side of [-1,1]){
       switch(r.kind){
         case 'armory':
           line(-7*side,6,7*side,-6,col);line(-7*side,5,7*side,-7,col)
           line(-1*side,7,-7*side,1,gold);break
         case 'lamp':
           box(side*6-1,-3,2,7,col);box(-5,side*5,11,1,col)
           box(-3,-4,7,9,col+'80');box(-1,-3,3,7,col);break
         case 'boss':
           line(2*side,2,10*side,-2,col);line(2*side,1,9*side,-3,col)
           line(6*side,-3,9*side,-8,col);line(3*side,4,2*side,7,col);break
         case 'curse':
           for(let j=-10;j<=10;j++)box(j,side*(6-Math.abs(j)*.6),2,1,col)
           box(-1,-4,3,9,col);break
         case 'stash':
           box(-8,5*side,17,1,col);box(8*side,-4,1,10,col)
           box(-8,-1,17,1,col);box(-2,-2,5,5,col);break
         case 'bless':
           for(const a of [0,5,10]){
             line(0,7,side*a,-7+a*.8,col)
             line(side*a,-7+a*.8,side*(a*.42+2),6,col)
           }
           break
         default:
           line(0,-7,side*10,0,col);line(0,7,side*10,0,col);box(-2,-2,5,5,col)
       }
     }
     g.restore()
   }
   // Each half of a passage is baked independently. Depth points into this room.
   function edge(x,y,axis,depth,length,gap,neighbor){
     const shade=neighbor?neighbor.color||pathColors[neighbor.kind]||gold:col
     g.save()
     if(axis)g.transform(1,0,0,depth,x,y)
     else g.transform(0,1,depth,0,x,y)
     function rail(from,to){
       box(from,0,to-from,5,ink);box(from,1,to-from,2,'#663344')
       box(from,3,to-from,1,'#bc8b52')
       for(let i=from+3;i<to-3;i+=23){
         box(i,0,4,5,ink);box(i+1,1,2,2,'#d19a60')
       }
     }
     if(!neighbor)rail(-length,length+1)
     else{
       rail(-length,-gap);rail(gap,length+1)
       for(let j=0;j<16;j++){
         box(-gap,j,2*gap,1,j%8===0?'#0e1827':j%8===1?'#595668':'#353448')
         for(let k=0;k<5;k++)box(-gap+(j*21+k*7)%(2*gap-6),j,5,1,'#dec4a416')
       }
       for(const side of [-1,1]){
         const p=side*gap
         box(p-2,0,4,16,ink);box(p,0,1,15,gold)
         box(p-4,0,8,7,ink);box(p-2,1,4,4,shade)
         box(p-1,1,2,2,'#fffada');glow(p,3,14,13,shade+'6a')
         line(0,5,side*8,11,shade);line(0,6,side*8,12,shade)
       }
     }
     g.restore()
   }
   edge(32,151,false,1,87,36,r.left)
   edge(448,151,false,-1,87,36,r.right)
   edge(240,64,true,1,208,60,r.up)
   edge(240,239,true,-1,208,60,r.down)
   base=oldBase;current=oldStage;lamps=oldLamps;seed=oldSeed;g=oldG
   return tile
 }
 const routeKinds=['start','lamp','armory','boss']
 // Bake the courtyard once. The mask follows the same diagonal cuts used for motion.
 const halls=new WeakMap()
 window.paintHall=function(ctx,t,stage,r,rooms,cx,cy,hero){
   if(r.floor.venue?.plan){
     const {l,t:top,w,h}=r.floor
     if(!halls.has(r)){
       const sheet=document.createElement('canvas')
       sheet.width=w+160;sheet.height=h+192
       const bg=sheet.getContext('2d')
       bg.translate(80-l,96-top)
       window.paintCaseHall(bg,r)
       halls.set(r,sheet)
     }
     ctx.fillStyle=ink;ctx.fillRect(cx,cy,480,270)
     ctx.drawImage(halls.get(r),l-80,top-96)
     window.hallAir(ctx,r,t,cx,cy)
     window.paintStoryRoom(ctx,r.scene,t,r.layout,r,hero||{x:240,y:151})
     return
   }
   if(r.floor.venue){
     window.paintVenue(ctx,r.floor.venue,t,r)
     window.paintStoryRoom(ctx,r.scene,t,[],r,hero||{x:240,y:151})
     return
   }
   const {l,r:right,t:top,b,w,h,cuts}=r.floor
   if(!halls.has(r)){
     const adjacent=d=>rooms[r.doors[d]]
     const tile=roadTile(stage,{...r,layout:[],left:adjacent('L'),right:adjacent('R'),up:adjacent('U'),down:adjacent('D')})
     const sheet=document.createElement('canvas')
     sheet.width=w+128;sheet.height=h+152
     const old=g,oldSeed=seed
     g=sheet.getContext('2d');g.imageSmoothingEnabled=false
     g.translate(64-l,84-top)
     g.fillStyle=ink;g.fillRect(l-64,top-84,w+128,h+152)
     g.drawImage(tile,0,0,480,270,l-32*w/416,top-64*h/175,480*w/416,270*h/175)
     seed=stage*83+r.id*521+11
     for(let i=0;i<4;i++){
       const n=cuts[i]
       if(!n)continue
       g.save();g.translate(i%2?right:l,i>1?b:top);g.scale(i%2?-1:1,i>1?-1:1)
       for(let j=0;j<n;j++){
         const width=n-j
         box(0,j,width,1,j%13?'#111a2a':'#293448')
         box(width-9,j,9,1,'#422735')
         box(width-5,j,3,1,r.color);box(width-1,j,2,1,ink)
         if(j%19===0)box(width-10,j,4,4,gold)
       }
       g.restore()
     }
     if(r.scene)window.paintStoryFloor(g,r.scene,r.floor)
     else for(const [x,y] of r.layout)lamp(x,y)
     g=old;seed=oldSeed
     halls.set(r,sheet)
   }
   ctx.drawImage(halls.get(r),l-64,top-84)
   g=ctx;ctx.save();ctx.translate(cx,cy)
   if(stage)weather(t,stage)
   else for(let j=0;j<70;j++)box((j*347+t*4)%480,(j*51+t*98)%270,1,3,'#bae8ff2c')
   ctx.restore()
   if(r.scene)window.paintStoryRoom(ctx,r.scene,t,r.layout,r,hero||{x:240,y:151})
   else for(const [x,y] of r.layout)glow(x,y-24,22+3*S(t*5+x),20,'#ffae3244')
 }
 window.paintRoad=function(ctx,t,stage,rooms,camX,camY=0){
   // Expedition supplies obstacle arrays in travel order, ending at x=0.
   if(Array.isArray(rooms[0])){
     rooms=rooms.map((layout,i)=>({x:(i+1-rooms.length)*416,y:0,kind:routeKinds[i],layout}))
   }
   const key=stage+'|'+rooms.map(r=>[r.x,r.y,r.kind,r.layout,JSON.stringify(r.doors)].join(':')).join('|')
   if(roadKey!==key){
     road=rooms.map(({x,y,kind,layout,doors,color})=>({x,y,kind,layout,doors,color}))
     for(const r of road){
       const near=(dx,dy)=>road.find(n=>n.x===r.x+dx&&n.y===r.y+dy)
       if(r.doors){
         r.left=road[r.doors.L];r.right=road[r.doors.R];r.up=road[r.doors.U];r.down=road[r.doors.D]
       }else{
         r.left=near(-416,0);r.right=near(416,0);r.up=near(0,-175);r.down=near(0,175)
       }
     }
     roadKey=key
   }
   const visible=road.filter(r=>r.x<camX+480&&r.x+480>camX&&r.y<camY+270&&r.y+270>camY)
   ctx.save()
   ctx.fillStyle=ink;ctx.fillRect(camX,camY,480,270)
   // Outer roofs/trees first, then the exact non-overlapping walkable rectangles.
   for(const r of visible){
     if(!r.tile)r.tile=roadTile(stage,r)
     ctx.drawImage(r.tile,r.x,r.y)
   }
   const prev=lamps
   lamps=[]
   for(const r of visible){
     ctx.drawImage(r.tile,32,64,416,175,r.x+32,r.y+64,416,175)
     for(const [x,y] of r.layout)lamps.push([x+r.x-camX,y+r.y-camY])
   }
   g=ctx;ctx.translate(camX,camY)
   if(stage)weather(t,stage)
   else{
     for(const [x,y] of lamps)if(x>-30&&x<510&&y>-10&&y<330)glow(x,y-24,22+3*S(t*5+x),20,'#ffae3244')
     for(let i=1;i<=83;i++)box((i*347+t*4+480)%480,(i*51+t*(78+i%6*14))%270,1,3,'#bae8ff2c')
   }
   lamps=prev
   ctx.restore()
 }
})()
