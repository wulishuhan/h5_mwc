// Quest objectives are derived from the expedition ledger, including prior visits.
;(()=>{
 const {round,sin,cos,min}=Math
 function count(bits){
   let n=0
   for(;bits;bits&=bits-1)n++
   return n
 }
 window.quests=[
   {name:'铁匠·石砚',title:'淬火草',desc:'收集三株灵草',reward:4,
    lines:['炉火太烈，帮我寻三株灵草淬刃吧。','打退夜巡或守关者，就能带回灵草。','三株正好，听这刀响，像不像雨声？','新刃经得住风雨，也要记得磨。'],
    progress:d=>[min(3,count(d.herbs&63)),3]},
   {name:'灯师·素灯',title:'三缕灯芯',desc:'在探索中击败三名不同的守关者',reward:8,
    lines:['灯芯散了，去三处胜过守关者，替我引火。','每盏灯只认一缕火，换处关隘试试。','三缕火都回来了！今夜有人能照路了。','你看，风吹不灭这一盏了。'],
    progress:d=>[min(3,count(d.wins&511)+(d.cleared?.length||0)),3]},
   {name:'信使·阿翎',title:'风雨家书',desc:'到访四处关卡，与铁匠、灯师交谈',reward:6,
    lines:['替我探四处关口，再问问铁匠和灯师可好？','四处路况，两声平安，都得写进家书。','六笔齐了！这封家书总算能寄出去了。','回信来了，娘说等路通了就来看我。'],
    progress:d=>[min(4,count(d.visits&511)+(d.visited?.length||0))+count(d.talk&3),6]}
 ]
 const inks={
   '#':'#0a1021',o:'#252337',a:'#41354a',b:'#635468',m:'#9aa7b9',w:'#e8eeef',
   W:'#fffceb',F:'#ffdbab',f:'#d99064',h:'#803f34',Y:'#fff695',y:'#ffbd49',
   z:'#b9652e',Z:'#793935',r:'#ff5d3f',s:'#ba3235',t:'#681f31',P:'#ffd4c4',
   C:'#affff5',c:'#48e4ce',j:'#188d91',d:'#115264',v:'#6762b2',V:'#b5a9ff'
 }
 function art(...rows){
   const runs=[]
   rows.forEach((row,y)=>{
     for(let i=0;i<row.length;){
       const a=i,k=row[i++]
       while(row[i]===k)i++
       if(k!=='.')runs.push([a,y,i-a,inks[k]])
     }
   })
   return runs
 }
 function stamp(g,shape,x,y){
   for(const [u,v,w,c] of shape){
     g.fillStyle=c;g.fillRect(x+u,y+v,w,1)
   }
 }
 const smith=art(
   '.......####......',
   '......#aabb#.....',
   '......#zyyz#.....',
   '....##bbmaaa##...',
   '...#mammbbaabo#..',
   '..#bmmbbaoaaooo#.',
   '..#mmbrrYYYYrrs#.',
   '..#bsrrssssssst#.',
   '..#oo#FFfffFFf#..',
   '.#fboF##FFF##F#..',
   '.#hfoF#FFFfF#ff#.',
   '..#bommbbfhbmmo#.',
   '...#ombbbwmbbo#..',
   '..##Zobmmbmbo###.',
   '.#FfzZ#bbbo#ZzFf#',
   '#FFfzZy###yyZzFf#',
   '#ffhZzzYyyyyzZff#',
   '#hZZZzZZyZZzzZhh#',
   '.###ZzzZZzZZzZ##.',
   '..#oyyyyyyyyyyo#.',
   '..#aZZzyYyzZZao#.',
   '..#abZzzZZzzZbo#.',
   '..#ooZzzZZzzZoo#.',
   '..#zza######azz#.',
   '.#azoo#....#ooza#',
   '.######....######')
 const hammer=art(
   '..##.....',
   '.#myb###.',
   '#wmmmbbb#',
   '#wbbbbaa#',
   '.##oaaao#',
   '...#z###.',
   '...#y#...',
   '...#z#...',
   '..#FFf#..',
   '..#fhf#..',
   '...#z#...',
   '....#....')
 const master=art(
   '.....###.......',
   '....#mww#......',
   '....#mwm#..##..',
   '..##zyyyz##y#..',
   '.#wwWwwwwmm#...',
   '#mwWwwwwwwmm#..',
   '#mwwwmwwmmwm#..',
   '#mwmfFmmFFmm#..',
   '#mwm#FFmF#Fm#..',
   '#mmf#FFFF#fm#..',
   '#mmmFPPFFfmm#..',
   '#wm#mfFFfm#w#..',
   '#m#Cj##yy#jC#..',
   '#mjcCCyCccjjd#.',
   '#jcjdjyjjddyj#.',
   '#cjddydjdddcy#.',
   '#cdjyyYyyyyjd#.',
   '#jddjdyZddjjd#.',
   '.##jcdYzddjc#..',
   '..#jddyzjjjc#..',
   '.#djcdYzddjc#..',
   '.#jcjdyzddjcj#.',
   '.#jcddYzddjcj#.',
   '#jcjjjyzjjjccj#',
   '#CccccYYcccccC#',
   '.#############.')
 const lamp=art(
   '...#...',
   '...z...',
   '.#yyy#.',
   '#zrrrz#',
   '#ryWyr#',
   '#ryWyr#',
   '#ryYyr#',
   '.#zzz#.',
   '..#y#..',
   '...r...',
   '...s...')
 const courier=art(
   '......##......',
   '.....#YZ#.....',
   '....#yyyz#....',
   '...#yyzzyz#...',
   '..#yYyzzyyz#..',
   '.#Yyyyzyyyzz#.',
   '#YYyyyyyzzzzZ#',
   '.#ozzZZZZZzo#.',
   '..#obFFFFFF#..',
   '..#oo#FFF#f#..',
   '..#ao#FFF#f#..',
   '...#ffFFFf#...',
   '..#srrrzrs#...',
   '.#rPrrrPrrs#..',
   '.#avazyZZvZ#..',
   '.#VvzyVvvoZ#..',
   '.#FyyvvvvZf#..',
   '.#fyVVvvyzf#..',
   '..#aazyyzao#..',
   '..#vaa##vvv#..',
   '...#oo##oo#...',
   '..#azz##zza#..',
   '..####..####..')
 const pack=art(
   '.###.#..',
   '#WYw#y#.',
   '#mmw#z#.',
   '#Yyw#y#.',
   '#mwm#z#.',
   '#yYyyyz#',
   '#ZzzZZz#',
   '#zyyyyz#',
   '#zZyyZZ#',
   '#zzZZZz#',
   '.######.')
 const exclaim=art('.###.','#YYY#','#yYy#','#yYy#','#yyy#','.#y#.','..#..','.#Y#.','..#..')
 const question=['.#####.','#xxxxx#','#xx#xx#','.##xx#.','..#x#..','..#x#..','...#...','..#x#..','...#...']
 const marks=[exclaim,...['m','c'].map(c=>art(...question.map(row=>row.replaceAll('x',c))))]
 function light(g,x,y,r,c){
   const grad=g.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,c+'8c');grad.addColorStop(1,c+'00')
   g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function ground(g,w){
   g.fillStyle='#090f22a0'
   g.fillRect(-w,-2,w*2+1,3);g.fillRect(3-w,-3,w*2-5,1);g.fillRect(3-w,1,w*2-5,1)
 }
 window.drawVillager=function(g,t,i,x,y,status){
   g.save();g.translate(round(x),round(y))
   ground(g,10)
   const k=t*3+i,z=sin(k)>.45?-1:0
   if(i===0){
     stamp(g,smith,-8,-26+z)
     stamp(g,hammer,-12,-18+round(1.2*sin(k)))
     g.fillStyle='#ffb04f'
     for(let n=0;n<3;n++)g.fillRect(-9+round(3*sin(k+n)),-20-round((t*9+n*4)%12),1,1)
   }else if(i===1){
     const b=round(1.5*sin(k))
     stamp(g,master,-8,-26+z)
     g.fillStyle=inks.z;g.fillRect(7,-21,2,20);g.fillRect(7,-21,6,1)
     g.fillStyle=inks.F;g.fillRect(6,-13,3,3)
     stamp(g,lamp,9,-20+b)
     light(g,12,-15+b,12,'#ff8a32')
   }else{
     stamp(g,pack,-10,-18+z)
     for(let n=0;n<12;n++){
       const v=-11+round(1.3*sin(k*2+n*.39))
       g.fillStyle=inks.s;g.fillRect(4+n,v,1,n>9?2:3)
       g.fillStyle=inks.r;g.fillRect(4+n,v,1,1)
     }
     stamp(g,courier,-7,-23+z)
   }
   if(marks[status]){
     const v=-40+round(sin(t*4+i))
     if(status!==1)light(g,0,v+4,10,status?'#39e7c6':'#ffc73a')
     stamp(g,marks[status],status?-3:-2,v)
   }
   g.restore()
 }
 const sprig=art('.......C.......','......cCc......','......jCj......','...C...j...C...','.CcCc..j..cCcC.','..jccj.j.jccj..','...jjjcccjjj...','....ddjcjdd....','......djd......')
 window.drawHerb=function(g,t,i,x,y){
   g.save();g.translate(round(x),round(y))
   ground(g,6)
   const phase=t*3+i,head=-11+round(sin(phase)),color=['#fff28c','#a9fff6','#ffc1f2'][i%3]
   light(g,0,head,14,color)
   stamp(g,sprig,-7,-9)
   g.fillStyle=color
   for(let a=0;a<5;a++){
     const u=a*2*Math.PI/5
     g.fillRect(round(2*cos(u))-1,head+round(2*sin(u))-1,3,3)
   }
   g.fillStyle=inks.W;g.fillRect(-1,head-1,2,2)
   const u=round(6*cos(phase*.7)),v=head-6+round(sin(phase*2))
   g.fillRect(u-2,v,5,1);g.fillRect(u,v-2,1,5)
   g.restore()
 }
 // Portraits are authored on a separate grid so their expressions stay legible.
 window.drawPortrait=function(g,i,x,y,size,t=0){
   const smith=i===0,lady=i===1,runner=i===2
   const glow=['#df6128','#4ac6bb','#ffc344'][i],hair=lady?'w':smith?'b':'a'
   const cloth=['Z','j','v'][i],edge=['z','c','V'][i]
   const scale=size*4/52
   const snap=n=>round(round(n)*scale)/scale
   function p(x,y,w,h,c){
     g.fillStyle=inks[c]||c
     g.fillRect(snap(x),snap(y),snap(x+w)-snap(x),snap(y+h)-snap(y))
   }
   function oval(x,y,w,h,c){
     for(let j=-h;j<=h;j++){
       const u=round(w*Math.sqrt(1-j*j/(h+.25)**2))
       p(x-u,y+j,2*u+1,1,c)
     }
   }
   function block(x,y,w,h,c){
     p(x-w,y-h,2*w+1,2*h+1,'#');p(x-w+1,y-h+1,2*w-1,2*h-1,c)
   }
   function stroke(x,y,X,Y,w,c){
     const n=Math.max(1,Math.abs(x-X),Math.abs(y-Y))
     for(let k=0;k<=n;k++)p(x+(X-x)*k/n,y+(Y-y)*k/n,w,w,c)
   }
   g.save();g.translate(x,y);g.scale(size/52,size/52)
   g.beginPath();g.rect(0,0,52,52);g.clip()
   p(0,0,52,52,'#101829')
   light(g,26,29,33,glow)
   for(let j=0;j<17;j++)p((j*31+3)%52,53-(j*17+t*3)%55,1,1,glow)
   g.translate(0,round(.68*sin(t*2.5+i)))
   if(smith){
     stroke(15,47,5,24,5,'#');stroke(16,47,6,24,3,'z')
     block(7,23,7,6,'b');p(1,18,13,2,'m');p(2,18,3,10,'w');p(5,24,9,4,'a')
   }else if(lady){
     oval(24,31,19,22,'#');oval(24,31,18,21,'m')
     stroke(8,23,6,45,3,'w')
   }else{
     block(7,43,5,9,'m');p(3,35,8,6,'W');p(3,39,8,2,'z')
     stroke(34,40,50,32,5,'t');stroke(34,40,50,32,3,'r')
   }
   oval(26,55,25,18,'#');oval(26,55,23,17,cloth)
   for(const d of [-1,1]){
     stroke(26+d*10,39,26+d*20,45,3,edge)
     stroke(26+d*11,41,26+d*14,53,3,'#')
     stroke(26+d*11,41,26+d*14,53,2,smith?'y':edge)
     if(smith)oval(27+d*13,48,1,1,'Y')
   }
   if(!runner){
     oval(23,7,7,6,'#');oval(23,7,6,5,hair)
     p(20,3,5,2,lady?'W':'m');p(17,8,13,3,'z');p(18,8,10,1,'Y')
   }
   oval(26,24,18,16,'#');oval(26,24,17,15,hair)
   oval(26,25,16,14,lady?'m':'o')
   for(const u of [12,41]){
     oval(u,30,3,4,'#');oval(u,30,2,3,'f');p(u-1,29,2,2,'h')
     if(lady){p(u,32,1,6,'y');oval(u,38,1,2,'C')}
   }
   oval(27,28,14,13,'#');oval(27,28,13,12,'f')
   oval(28,28,12,11,smith?'#f1a875':'F')
   p(27,30,2,2,'f');p(28,29,1,1,'W')
   for(const u of [21,34]){
     p(u-3,31,5,2,smith?'f':'#ffaf90')
     const dy=smith?(u===21?1:-1):0
     stroke(u-3,24-dy,u+2,24+dy,smith?2:1,lady?'b':'o')
     p(u-3,27,6,1,'#')
     if((t+i*.91)%3.9>.14){
       p(u-2,28,5,2,'W');p(u,27,3,4,'#')
       p(u,29,2,1,lady?'j':'h');p(u+1,28,1,1,'W')
     }
   }
   p(26,35,5,1,'h');p(31,34,1,1,'h')
   if(smith){
     for(const d of [-1,1]){
       stroke(26+d*12,32,25+d*5,41,5,'a')
       stroke(26+d*12,32,25+d*5,40,3,'b')
       stroke(26,32,26+d*8,35,3,'m')
       stroke(26,32,26+d*5,33,1,'w')
     }
     oval(27,41,7,5,'a');oval(27,40,6,4,'b')
     stroke(24,38,27,43,2,'m');p(29,39,2,3,'m')
     p(10,16,32,6,'t');p(10,16,31,4,'s');p(11,16,26,1,'r')
     block(27,18,4,3,'z');p(25,17,5,2,'Y')
     stroke(12,17,4,12,3,'r')
   }else if(lady){
     oval(26,18,15,7,'w')
     for(const [u,v] of [[14,30],[18,23],[26,28],[34,22],[39,30]]){
       stroke(u-3,17,u,v-3,3,'m');stroke(u-2,16,u,v-2,2,'w')
     }
     stroke(17,13,37,6,2,'y');oval(38,6,3,3,'z');oval(38,6,2,2,'C')
     stroke(16,41,29,51,3,'C');stroke(35,40,21,51,3,'c')
     oval(26,48,2,2,'y');p(26,47,1,2,'Y')
   }else{
     for(let j=0;j<15;j++){
       const w=round(2+j*1.45)
       p(26-w-1,6+j,2*w+3,2,'#')
       p(26-w,6+j,2*w+1,1,j%4?'y':'z')
       p(26-round(w*.58),6+j,1+j%3,1,'Y')
     }
     block(26,20,24,2,'z');p(4,19,42,1,'Y')
     stroke(14,22,17,27,2,'a');stroke(30,21,28,24,2,'a')
     oval(26,42,14,4,'t');oval(26,41,13,3,'s')
     stroke(15,39,27,42,2,'r');stroke(36,42,26,46,2,'r')
     stroke(36,45,29,52,3,'y')
   }
   g.restore()
 }
})()
