// Story props replace the generic lanterns at the original collision anchors.
// Everything except the plinth is painted behind the actors.
;(()=>{
const {sin:S,cos:C,round:R,abs:A,PI}=Math
const ink='#0c0d1b',obsidian='#211b2e',wood='#67353a',gold='#df9954',bone='#f5dbab',red='#c42536',blood='#68142a'
function painter(g){
 function p(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function bar(x,y,r,h,c){p(x-r,y,r*2+1,h,c)}
 function oval(x,y,w,h,c){
   for(let j=-h;j<=h;j++)bar(x,y+j,R(w*Math.sqrt(1-(j/(h+.3))**2)),1,c)
 }
 function line(x,y,u,v,c,w=1){
   const n=Math.max(1,A(x-u),A(y-v))
   for(let i=0;i<=n;i++)p(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)
 }
 function glow(x,y,r,c){
   const f=g.createRadialGradient(x,y,0,x,y,r)
   f.addColorStop(0,c+'83');f.addColorStop(1,c+'00')
   p(x-r,y-r,2*r,2*r,f)
 }
 return {p,bar,oval,line,glow}
}
function prop(g,tools,k,x,y,t,c,depth){
 const {p,bar,oval,line,glow}=tools
 g.save();g.translate(R(x),R(y))
 const wave=S(t*2),pulse=.5+.5*wave,sway=R(2*wave),open=R(6*Math.max(0,S(t*1.5)))
 const both=f=>{f(-1);f(1)}
 const panel=(w,h,col)=>{bar(0,-h,w, h,ink);bar(0,1-h,w-2,h-2,col);p(-w+1,1-h,1,h-2,gold)}
 function eye(X,Y,r){
   const h=R((.55+.45*S(t*2+X))*r*.5)
   oval(X,Y,r+2,h+1,ink)
   if(!h)return
   oval(X,Y,r,h,bone);oval(X+sway,Y,h,h,red);bar(X+sway,Y-h,0,2*h+1,ink);p(X+sway-1,Y-h,1,2,'#fffbe7')
 }
 function face(X,Y){
   oval(X,Y,6,7,ink);oval(X,Y,5,6,bone)
   for(const d of [-1,1]){p(X+2*d-1,Y-1,2,2,ink);p(X+3*d-1,Y+1,2,2,red)}
   bar(X,Y+3,1,1,blood)
 }
 function flame(X,Y){
   glow(X,Y,16,c);oval(X,Y,3,4,c);line(X,Y,X+sway,Y-5-pulse*3,c,2);p(X-1,Y-1,2,4,bone)
 }
 function roof(Y){
   for(let i=0;i<7;i++)bar(0,Y+i,4+2*i,1,i===6?gold:i%2?ink:obsidian)
   both(d=>line(14*d,Y+5,18*d,Y+2,gold))
 }
 oval(0,3,18,5,'#070810a6')
 bar(0,-4,12,9,ink);bar(0,-4,11,6,wood);bar(0,-4,11,1,c)
 g.translate(0,-4)
 switch(k){
   case '门':case '柜':case '屋':case '环':{
     const h=k==='屋'?19:30
     panel(13,h,ink)
     const gap=k==='屋'?0:open
     both(d=>{
       const X=d<0?-11:gap
       p(X,2-h,12-gap,h-3,k==='柜'?wood:blood)
       p(X,2-h,1,h-3,gold)
       for(let j=4;j<h;j+=7)p(X+2,j-h,1,1,gold)
       oval(d*(gap+3),-h/2,2,3,gold);oval(d*(gap+3),-h/2,1,2,wood)
     })
     if(gap>3)eye(0,-19,3)
     if(k==='柜')for(let j=0;j<3;j++)bar(0,-7-j*7,11,2,ink)
     else roof(-h-6)
     if(k==='环'){oval(0,-14+sway,8,8,gold);oval(0,-14+sway,6,6,ink);bar(0,-22,3,4,bone)}
     break
   }
   case '轿':
     g.translate(0,sway)
     bar(0,-4,22,2,gold);panel(13,27,blood);bar(0,-24,9,19,ink)
     roof(-33);bar(0,-35,2,4,gold)
     for(let j=0;j<6;j++)bar(0,-32+j,3+j,1,j%2?'#811329':'#bb2332')
     if(depth>=3)face(0,-15)
     for(let j=0;j<18;j++){
       const u=R(open*S(j*.12))
       both(d=>{
         bar(d*(6+u/2),-24+j,5-u/2,1,j===16?gold:red)
         p(d*(4+u*.7),-24+j,1,1,blood)
         p(d*(1+u),-24+j,1,1,gold)
       })
     }
     both(d=>{p(d*14,-24,1,12,gold);bar(d*14,-13,1,7,red)})
     break
   case '船':
     for(let j=0;j<9;j++)bar(0,-9+j,20-j,1,j%3?wood:gold)
     for(let j=0;j<8;j++)bar(-3,-17+j,4+j,1,j%2?obsidian:wood)
     p(12,-26,1,20,ink);flame(12,-22+sway)
     for(let j=0;j<3;j++)bar(2*S(j+t),j*2,15-j*2,1,c)
     break
   case '佛':
     oval(0,-23,14,15,gold);oval(0,-23,13,14,blood)
     oval(0,-13,10,12,ink);oval(0,-13,8,11,wood)
     oval(0,-25,7,9,gold);bar(0,-33,6,4,ink);bar(0,-37,3,5,ink)
     both(d=>{bar(3*d,-25,1,1,ink);oval(6*d,-6,6,4,gold);line(8*d,-16,d,-9,bone,2)})
     eye(0,-29,3);bar(0,-4,12,4,obsidian)
     break
   case '纸':case '人':case '面':case '衣':case '雪':case '骨':
     if(k==='雪'){oval(0,-10,11,10,'#b5d7e6');oval(0,-20,8,8,bone)}
     else{
       for(let j=0;j<17;j++)bar(0,-17+j,5+R(j*.29),1,k==='人'?ink:k==='纸'?bone:obsidian)
       both(d=>{line(4*d,-17,13*d,-9+sway,k==='纸'?bone:wood,4);p(d*10,-10+sway,3,5,c)})
       bar(0,-10,7,2,red)
     }
     if(k==='衣'){bar(0,-21,11,1,gold);p(0,-35,1,14,gold);for(let j=0;j<4;j++)p(1,-17+j*4,2,2,open>j?gold:wood)}
     else if(k==='骨'){
       for(let j=0;j<4;j++)bar(0,-16+j*3,6-j,1,bone)
       face(0,-23);bar(0,-23,4,2,ink);p(0,-20,2,2,ink)
     }else if(k==='面'){for(let j=-1;j<=1;j++)face(j*8,-22+A(j)*7+sway*j)}
     else face(R(4*Math.tanh(5*S(t))),-23+sway)
     break
   case '竹':case '树':
     for(let i=-2;i<=2;i++){
       const h=34+R(9*C(i*4)),X=i*5
       line(0,0,X,-h,ink,4);line(1,0,X,-h,wood,2)
       for(let j=0;j<4;j++)oval(X+4*S(i+j)+sway,j*5-h,6,3,j%2?'#214749':'#18323b')
       if(k==='竹')for(let j=0;j<4;j++)p(X*.6,-5-j*6,4,1,c)
     }
     if(k==='树'){both(d=>line(d*8,-28,d*6+sway,-12,gold));bar(sway,-13,8,6,wood);bar(sway,-13,8,1,bone)}
     break
   case '棺':case '碑':
     panel(11,28,k==='棺'?ink:'#464659')
     if(k==='棺'){eye(4,-20,4);bar(-open,-27,9,26,wood);bar(-open,-26,8,1,gold)}
     else{bar(0,-31,8,3,'#646577');bar(0,-3,13,4,obsidian)}
     bar(k==='棺'?-open:0,-24,3,15,k==='棺'?bone:ink)
     for(let j=0;j<4;j++)bar(k==='棺'?-open:0,-22+j*3,j%2?2:1,1,k==='棺'?red:gold)
     break
   case '镜':case '月':case '眼':case '洞':
     if(k==='镜')panel(6,13,wood)
     oval(0,-18,15,16,ink);oval(0,-18,13,14,c);oval(0,-18,12,13,obsidian)
     if(k==='镜'){face(sway,-19);line(-9,-13,7,-28,'#d8ffffa6',2);line(-7,-10,9,-25,bone)}
     if(k==='月'){oval(0,-18,11,11,bone);oval(4,-22,9,9,obsidian)}
     if(k==='眼')eye(0,-18,10)
     if(k==='洞')for(let j=0;j<3;j++)oval(0,-18,10-j*3,11-j*3,j%2?wood:ink)
     break
   case '鼓':case '心':
     oval(0,-15,15,15,gold);oval(0,-15,14,14,blood)
     oval(0,-15,9+R(2*S(t*5)),10,k==='心'?red:bone)
     for(let i=0;i<12;i++)p(12*C(i*PI/6),-15+12*S(i*PI/6),2,2,gold)
     if(k==='心')both(d=>line(0,-16,d*9,-32,red,2))
     else both(d=>line(d*9,-5,d*3,-15+sway,wood,2))
     break
   case '掌':
     oval(0,-12,9,10,bone)
     for(let j=0;j<6;j++)line(-7+j*3,-14,-11+j*4+sway,-32+A(j-2)*3,bone,3)
     eye(0,-12,5);break
   case '马':case '盔':
     if(k==='马'){
       line(3,-2,-8,-23,ink,9);bar(-8,-22,10,8,ink)
       both(d=>line(-6+d*3,-19,-7+d*5,-28,ink,3))
       line(-14,-21,-13,-15,red,2);p(-9,-20,3,1,c)
     }else{
       oval(0,-11,11,11,obsidian);bar(0,-11,10,7,ink);bar(0,-13,13,2,gold)
       both(d=>line(7*d,-15,12*d,-24,gold,2));p(-1,-26,3,12,red)
     }
     break
   case '椅':case '床':
     panel(12,k==='椅'?28:14,wood)
     if(k==='椅'){bar(0,-25,8,14,ink);for(let j=-2;j<=2;j++)p(j*3,-24,1,13,gold)}
     else{bar(0,-13,14,9,blood);bar(-7,-15,4,4,bone)}
     bar(0,-10,13,3,gold);bar(0,-7,9,7,ink)
     if(open>2)both(d=>p(d*3,-5,2,1,c))
     break
   case '秤':case '绳':case '旗':
     bar(0,-30,1,30,wood);line(-15,-26-sway,15,-26+sway,gold,2)
     both(d=>{
       const X=d*11,Y=-25+d*sway
       if(k==='旗'){bar(X,Y,4,19,blood);p(X-1,Y+3,2,9,gold);return}
       line(X,Y,X+sway,Y+12,bone)
       if(k==='秤'){bar(X+sway,Y+12,6,2,gold);bar(X+sway,Y+14,4,1,wood)}
       else{oval(X+sway,Y+15,4,5,gold);oval(X+sway,Y+15,3,4,ink)}
     })
     break
   case '信':case '书':case '卷':
     panel(14,11,wood)
     for(let j=0;j<3;j++){bar(j*3-3,-13-j*3,8,2,bone);bar(j*3-3,-14-j*3,8,1,blood)}
     g.translate(0,-7+sway)
     if(k==='信'){
       bar(0,-24,10,13,bone);both(d=>line(10*d,-24,0,-17,wood));bar(0,-18,2,4,red)
     }else{
       const w=6+open
       bar(0,-28,w,18,bone)
       for(let j=0;j<4;j++)bar(0,-25+j*3,w-3-j%3,1,wood)
       both(d=>bar(0,-20+d*10,w+2,3,gold));p(w-5,-15,3,3,red)
     }
     break
   case '钟':case '铃':
     both(d=>bar(d*12,-33,1,33,wood));bar(0,-34,15,3,gold)
     g.translate(sway,0);bar(0,-32,1,8,bone)
     for(let i=0;i<16;i++)bar(0,-25+i,5+R(i*.28),1,i%6?wood:gold)
     bar(0,-10,11,2,gold);bar(sway,-8,2,4,c)
     break
   case '井':case '炉':case '香':
     panel(12,12,obsidian);oval(0,-12,14,6,gold);oval(0,-13,12,5,ink)
     if(k==='井'){eye(0,-13,7);both(d=>bar(d*11,-29,1,16,wood));bar(0,-30,14,2,wood);p(0,-29,1,14,gold)}
     else for(let j=-1;j<=1;j++){
       p(j*5,-27,1,14,gold)
       if(k==='炉')flame(j*5,-18+sway)
       else{p(j*5,-28,1,2,red);for(let i=0;i<12;i++)p(j*5+S(t+i*.35)*3,-29-i,2,1,'#f6dec970')}
     }
     break
   case '针':case '剪':
     both(d=>{line(d*10,-29,-d*8,-3,bone,2);oval(d*9,-28,4,5,gold);oval(d*9,-28,3,4,ink)})
     for(let i=-15;i<=15;i++)p(i,-14+4*S(t*3+i*.3),1,2,red)
     break
   case '烛':
     for(let j=-1;j<=1;j++){const h=R(18+6*S(t+j*3));bar(j*7,-h,2,h,red);flame(j*7,-h-4)}
     break
   case '灯':
     panel(5,16,wood);panel(10,29,blood);roof(-34);bar(0,-24,6,12,gold);flame(0,-17);break
 }
 g.restore()
}
function floorArt(g,scene,f){
 const {ground:k,color:c,id}=scene,{p,bar,line,oval}=painter(g)
 const {l,r,t,b,cuts}=f
 const water='水镜冰'.includes(k),cloth='绸宴烛'.includes(k),wooden='木声街'.includes(k),dirt='土叶迹'.includes(k)
 g.save()
 g.beginPath()
 for(const [x,y] of [[l+cuts[0],t],[r-cuts[1],t],[r,t+cuts[1]],[r,b-cuts[3]],[r-cuts[3],b],[l+cuts[2],b],[l,b-cuts[2]],[l,t+cuts[0]]])g.lineTo(x,y)
 g.closePath();g.clip()
 p(l,t,r-l,b-t,water?'#08273d99':cloth?'#3f0b238c':dirt?'#18221780':wooden?'#3923267a':'#140e2480')
 if(cloth){
   for(const s of [-1,1]){
     p(240+s*51-2,t,4,b-t,'#d89e5f7a')
     for(let y=t;y<b;y+=16)for(let i=-4;i<=4;i++)bar(240+s*45,y+i,4-A(i),1,'#d4a6604d')
   }
   p(200,t,80,b-t,'#83142c68')
 }else if(wooden||water){
   for(let y=t;y<b;y+=15){
     p(l,y,r-l,2,'#060c183b')
     if(!water)for(let x=l+((y-t)%30?65:0);x<r;x+=130)p(x,y,1,15,'#09081955')
   }
 }
 // A worn central floor motif stays visible from the starting camera.
 if(cloth){
   for(const s of [-1,1]){
     for(let j=0;j<6;j++){
       const x=240+s*(83+17*j)
       p(x-3,t,5,b-t,j%2?'#1c0e2180':'#a5494438')
       for(let y=t+22;y<b;y+=43)p(x-2,y,3,4,'#d28b504a')
     }
   }
   for(let i=0;i<12;i++){
     const a=i*PI/6
     line(240+32*C(a),151+32*S(a),240+38*C(a),151+38*S(a),gold+'69',2)
   }
   for(let a=0;a<PI*2;a+=.022)for(const radius of [28,31,42])
     p(240+radius*C(a),151+radius*S(a),1,1,gold+'80')
   if(id===20)for(const d of [-1,1]){
     const x=240+d*10
     for(const dy of [-18,-12,1,15])bar(x,151+dy,8,2,'#e5a05980')
     p(x-1,130,2,8,'#e5a05980')
     for(const dy of [-10,5]){p(x-6,151+dy,13,7,'#ed9a5580');p(x-4,153+dy,9,3,'#68142a')}
     for(const side of [-1,1])p(x+side*4,149,2,5,'#e5a05980')
   }
 }else if(water){
   for(const s of [-1,1]){
     const X=240+s*119
     p(X-56,t,113,b-t,'#0918346b')
     for(let j=0;j<50;j++){
       const y=t+R((b-t)*j/50)
       bar(X+S(j*7+id)*34,y,8+R(C(j*4)*5),1,'#63c8d946')
     }
     // Submerged figures look up from beneath the flagstones.
     for(let j=0;j<3;j++){
       const x=X+S(j+id)*27,y=151+77*(j-1)+17*s
       oval(x,y+5,11,26,'#060e2192');oval(x,y-19,8,8,'#060e21a9')
       for(let q=-2;q<=2;q++)bar(x+q,y+q*6,12,1,'#78cfdd2e')
     }
   }
 }else if(k==='雨'||k==='烟'){
   for(const s of [-1,1]){
     const X=240+s*111
     for(let j=0;j<72;j++){
       const y=55+(j*49)%199
       bar(X+S(j*7)*26,y,6+R(4*C(j)),1,'#859cb138')
     }
     for(let j=0;j<4;j++){
       const x=X+S(j*9)*33,y=151-78+j*55
       g.save();g.translate(x,y);g.rotate(s*.35*C(j*4))
       bar(0,-10,7,21,'#b48a536e')
       for(let n=-4;n<=4;n+=3)for(let i=-7;i<8;i+=3)p(n,i,1,2,'#381d2c94')
       p(-5,5,3,3,'#851635be');g.restore()
     }
   }
 }else if(k==='迹'||k==='土'||k==='叶'||k==='雪'){
   for(let j=0;j<125;j++){
     const X=240+S(j*9)*134,Y=151+C(j*3.924)*113
     for(let q=0;q<4;q++)line(X,Y,X+S(q*7)*7,Y-2-q*2,q%2?'#070d1b77':c+'3e')
   }
 }else if(k==='墨'||k==='纸'){
   for(const s of [-1,1]){
     const X=240+s*106
     for(let j=0;j<15;j++)oval(X+S(j*15)*19,150+C(j*11)*75,5+R(A(S(j))*16),9,'#0c0a1e45')
     for(let j=0;j<5;j++){
       const y=60+j*47
       g.save();g.translate(X+12*S(j),y);g.rotate(S(j*14+s)*.6)
       bar(0,-16,11,33,'#dbba8377')
       for(let q=-8;q<=8;q+=4)for(let m=-11;m<=10;m+=4)p(q,m,2,3,'#20142885')
       p(-7,8,5,5,'#a5152cbe');g.restore()
     }
   }
 }else if(k==='声'){
   for(const s of [-1,1])for(let i=0;i<4;i++){
     const radius=15+i*8
     for(let j=0;j<90;j++)p(240+s*114+C(j*.07)*radius,151+S(j*.07)*radius,2,1,c+'54')
   }
 }
 for(let j=0;j<125;j++){
   const x=l+(137*j+id*79)%(r-l),y=t+(89*j+j*j*3+id*37)%(b-t)
   if(water)bar(x,y,4+R(11*A(S(j))),1,j%3?'#82cbe02a':'#030b2457')
   else if(k==='墨'||k==='纸'){
     if(j%3===0){p(x,y,9,13,'#e8bb7a47');p(x+2,y+2,1,8,'#190d2482');p(x+5,y+7,2,3,'#cf3a3685')}
   }else if(dirt){line(x,y,x+7,y-4,'#1410196a');p(x+6,y-5,5,2,c+'40')}
   else if(k==='裂'){line(x,y,x+12,y+11,'#05091c60');line(x+12,y+11,x+6,y+20,c+'39')}
   else p(x,y,j%5+1,2,c+'37')
 }
 g.restore()
}
window.storyProp=prop
window.storyBrush=painter
window.paintStoryFloor=floorArt
window.paintVenueProps=function(g,v,t){
 const scene=window.caseRooms[v.id],tools=painter(g)
 for(const side of [-1,1]){
   const x=240+side*(v.north+43)
   prop(g,tools,scene.props[side>0?0:1],x,v.top-5,t+side,scene.color,5)
   if(v.type==='wharf')prop(g,tools,'船',x,v.bottom+38+S(t+side)*2,t,scene.color,3)
 }
}
// Pre-render the arena floor once, like the hall sheets in room.js.
let arenaArt,lastScene
const arena={l:32,r:448,t:64,b:239,cuts:[0,0,0,0]}
// Sample actual turns and stops in simulation time. A second set of feet
// catches up in the bamboo grove even after the player stops walking.
window.recordCaseStep=function(r,hero,time){
 const steps=r.steps
 while(steps.length&&time-steps[0].at>2.3)steps.shift()
 const last=steps.at(-1)
 if(!last||Math.hypot(hero.x-last.x,hero.y-last.y)>12){
   r.nextFoot=1-r.nextFoot
   steps.push({x:hero.x,y:hero.y,at:time,foot:r.nextFoot,angle:last?Math.atan2(hero.y-last.y,hero.x-last.x):0})
   if(steps.length>18)steps.shift()
 }
 r.stepTime=time
}
function footsteps(g,tools,r){
 const {p,oval}=tools
 for(const step of r.steps||[]){
   const age=r.stepTime-step.at
   g.save()
   g.translate(R(step.x),R(step.y));g.rotate(step.angle)
   g.globalAlpha*=Math.min(1,2.3-age)
   const Y=step.foot?3:-3
   oval(0,Y,4,2,'#050917b0')
   if(r.scene.ground==='迹'&&age>.32){
     const y=Y+13
     oval(0,y,4,2,'#190914')
     for(let j=-2;j<=2;j++)p(5-A(j),y+j,1,1,'#be5556')
   }
   g.restore()
 }
}
function haunting(g,tools,scene,t,depth,hero){
 const {p,bar,line,oval}=tools
 const id=scene.id
 if(id===0||id===48){
   // The same three knocks return at the valley of doors.
   const beat=t%6,age=beat%1
   if(beat>=3||age>.65)return
   const alpha=(1-age/.65)*.6
   g.globalAlpha*=alpha
   for(const d of [-1,1]){
     const x=240+d*92
     for(let i=0;i<3;i++)for(let j=0;j<48;j++){
       const h=age*44+i*5
       p(x+C(j*PI/24)*h,100+S(j*PI/24)*h*.44,2,1,scene.color)
     }
   }
 }else if(id===2){
   for(let j=0;j<11;j++){
     const k=(t*.17+j*.137)%1,x=66+(j*97)%340+9*S(t+j),y=212-130*k
     p(x,y,4,6,bone);p(x+1,y+2,2,1,blood);p(x,y+5,4,1,red)
   }
 }else if(id===5){
   // Occupied windows, all facing the room the visitor entered.
   for(let j=0;j<6;j++){
     const x=98+j*55+(j>=3?9:0),y=79
     bar(x,y,14,26,wood);bar(x,y+1,12,23,ink)
     bar(x,y+2,11,20,j===Math.floor(t*.9)%6?'#926984':'#513d5c')
     const lean=R(2*S(t*1.8+j))
     oval(x+lean,y+10,4,5,ink);bar(x,y+15,7,8,ink)
     p(x+lean-2,y+10,5,1,bone)
     for(let k=-1;k<=1;k++)p(x+k*8,y+1,1,22,obsidian)
     bar(x,y+6,12,1,wood)
   }
 }else if(id===10){
   for(const d of [-1,1]){
     const x=240+d*112
     for(let i=0;i<18;i++){
       const y=76+i*3
       p(x+S(i*.3+t)*3,y,4,3,blood);p(x+S(i*.3+t)*3,y,1,3,red)
     }
     bar(x,77,7,8,red);bar(x,80,6,1,gold)
   }
 }else if(id===25){
   // The seated audience applauds, including the empty seat in front.
   for(let j=0;j<5+depth;j++){
     const x=240+(j%2?1:-1)*(58+Math.floor(j/2)*21),y=190+R(C(j)*9)
     const clap=R(4+4*S(t*8+j))
     oval(x,y,7,7,ink);oval(x,y,5,5,bone)
     for(const d of [-1,1]){
       p(x+d*2-1,y-1,2,2,ink)
       line(x+d*7,y+13,x+d*clap,y+6,bone,2)
     }
   }
 }else if(id===47){
   for(let i=0;i<5+depth;i++){
     const x=240+C(i*2.4)*(85+i*6),y=150+S(i*2.4)*68
     const blink=R(4*Math.max(0,S(t*1.7+i)))
     oval(x,y,10,blink+2,ink)
     if(!blink)continue
     oval(x,y,8,blink,bone)
     const a=Math.atan2(hero.y-y,hero.x-x)
     oval(x+4*C(a),y+S(a),blink,blink,'#236368');oval(x+4*C(a),y+S(a),1,blink,ink)
   }
 }else if(id===49){
   const cursor=R((t%7)*9)
   for(let j=0;j<Math.min(cursor,42);j++){
     const x=158+Math.floor(j/7)*7,y=86+j%7*6
     p(x,y,4,1,bone);p(x+j%3,y-1,1,4,bone)
   }
   if(cursor<42){
     const x=158+Math.floor(cursor/7)*7,y=86+cursor%7*6
     line(x,y,x+18,y-22,gold,2);p(x,y,3,4,red)
   }else bar(202,122,4,9,red)
 }
}
window.paintStoryRoom=function(g,scene,t,layout,room,hero,court){
 const f=room?.floor||arena,{ground:k,color:c,props}=scene
 const depth=!room?6:room.id<7?room.id:room.kind==='secret'?5:3
 const tools=painter(g),{p,bar,oval,line,glow}=tools
 g.save()
 if(!room){
   if(lastScene!==scene){
     arenaArt=document.createElement('canvas')
     arenaArt.width=480;arenaArt.height=270
     floorArt(arenaArt.getContext('2d'),scene,f)
     lastScene=scene
   }
   g.drawImage(arenaArt,0,0)
   if(court){
     // Court geometry uses world coordinates. Undo the arena floor zoom for this layer only.
     g.save();g.translate(240,151);g.scale(1/1.09,1/1.16);g.translate(-240,-151)
     window.bossScenery(g,scene,court,t)
     g.restore()
   }
 }
 // A passing vision, flat and translucent like a shadow on the floor.
 // It follows the room clock, never the camera or the player's hitbox.
 if(room&&!room.cleared&&f.venue?.type!=='theatre'&&f.venue?.type!=='bridge'){
   const phase=(t*.095+room.id*.27)%1
   const X=240+S(phase*2*PI)*113,Y=107+4*C(t*2)
   const alpha=.17+.24*(1+C(phase*4*PI))*.5
   g.save()
   g.translate(X,Y);g.scale(1.38,1.38)
   g.globalAlpha*=alpha
   const item=room.kind==='trap'?props[1]:props[0]
   if('轿船棺'.includes(item)){
     const count=item==='轿'&&depth>=3?4:2
     for(const d of [-1,1])for(let i=0;i<count;i++){
       const x=d*(24+14*i),y=R(2*S(t*6+d+i))
       oval(x,y-18,4,5,ink)
       for(let j=0;j<14;j++)bar(x,y-14+j,2+R(j*.25),1,ink)
       bar(x,y-18,1,1,bone)
       if(i){line(x,y-7,x+5,y-26,gold);bar(x+5,y-28,2,6,c)}
     }
   }
   prop(g,tools,item,0,0,t,c,depth)
   g.restore()
   g.save()
   g.globalAlpha*=.52
   haunting(g,tools,scene,t,depth,hero)
   g.restore()
 }
 // Room function determines the supporting scenery. Leave the exit lanes clear.
 const support={bless:'香',curse:'人',secret:'柜',stash:'椅',lamp:'灯',armory:'旗',elite:'盔'}
 const secondary=support[room?.kind]||props[1]
 for(const [j,[x,y]] of layout.entries()){
   const item=j%2?secondary:props[0]
   glow(x,y-16,29+3*S(t*3+j),c)
   prop(g,tools,item,x,y,t*(1+depth*.055)+j*2,c,depth)
 }
 // Peripheral props stay beyond the walkable boundary, away from the doors.
 const cut=Math.max(...f.cuts)
 for(const s of [-1,1]){
   const x=240+s*Math.max(60,(f.r-f.l-2*cut)*.34)
   if(room&&!f.venue)prop(g,tools,props[s>0?0:1],x,f.t-3,t+s,c,depth)
   if(k==='雨'){
     for(let j=0;j<5;j++){
       const a=(t*.74+j*.37)%1,X=240+s*(75+j*21),Y=151+S(j*34+s)*81
       for(let u=0;u<28;u++)p(X+C(u*.225)*a*14,Y+S(u*.225)*a*5,2,1,'#b5e3ff44')
     }
   }
   if(k==='绸'||k==='烛'){
     for(let j=0;j<7;j++){
       const X=240+s*(66+j*22),Y=151+S(j*3+s)*106
       bar(X,Y,5,3,'#77152592')
       bar(X-2,Y,1,3,'#e9a45098')
     }
   }
 }
 const active=room?.cleared ? .25 : 1
 g.globalAlpha*=active
 if(room&&room.steps?.length)footsteps(g,tools,room)
 if((k==='水'||k==='镜')&&!f.venue){
   const x=hero.x+13*S(t*1.8),y=hero.y+8
   for(let j=0;j<26&&y+j<f.b;j++){
     const X=x+2*S(j*.6+t*3)
     bar(X,y+j,j<14?6:4,1,'#030e20aa')
     if(j===19)for(const d of [-1,1])p(X+d*2,y+j,2,1,'#bbf6fc')
   }
 }
 for(let i=0;i<14+depth*4;i++){
   const a=(t*(.09+.015*(i%4))+i*.381)%1
   const x=f.l+40+(i*139%(f.r-f.l-80))+S(t+i)*9
   const y=f.t+12+('烟烛雾'.includes(k)?1-a:a)*(f.b-f.t-24)
   if(f.outside?.(x,y,10))continue
   if(k==='墨'||k==='纸'){p(x,y,4,6,'#f4d5a681');p(x+1,y+1,1,3,blood)}
   else if(k==='烟'||k==='雾'||k==='水')bar(x,y,14+R(S(t+i)*9),2,'#afcad321')
   else if(k==='声'&&i%8===0){for(let j=0;j<36;j++)p(x+C(j*PI/18)*a*28,y+S(j*PI/18)*a*11,2,1,c+'55')}
   else if(k==='雨')p(x,y,1,5,'#a2e0f96a')
   else if(k==='绸'||k==='烛')p(x,y,4,2,'#ff524daf')
   else p(x,y,2,2,k==='雪'?'#ffffffe0':c+'91')
 }
 g.restore()
}
})()
