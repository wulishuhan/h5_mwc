// Second-phase domains use the same locked footprints for the tell and impact.
;(()=>{
 const {PI,sin,cos,min,max,hypot}=Math,T=PI*2
 const ink='#170e20',bone='#ffedc7'
 const family={hand:'hand',tree:'flower',silk:'flower',fan:'flower',tomb:'earth',scale:'earth',
   gate:'gate',tide:'water',eye:'eye',sun:'eye',flame:'fire',dragon:'fire',blade:'blade',paper:'paper',
   scroll:'paper',bell:'bell',bolt:'bolt',tail:'mirror',mirror:'mirror'}
 function create(f){
   const kind=({30:'water',35:'blade',39:'blade',45:'earth'})[f.id]||family[f.kind]
   const style=window.bossAspects.rows[f.id],{name:attack,tip}=style,color=f.color
   function stamp(g,k,t){
     if([16,24,33,43].includes(f.id))return motif(g,kind,color,k,t)
     g.scale(1.28,1.28)
     window.bossAspects.token(g,f.id,color,k,t)
   }
   const name='鬼蜮 · '+f.title
   function ground(g,t){
     g.save()
     g.fillStyle='#11052133';g.fillRect(0,0,480,270)
     const mist=g.createLinearGradient(0,50,0,253)
     mist.addColorStop(0,color+'57');mist.addColorStop(.24,color+'00')
     mist.addColorStop(.76,color+'00');mist.addColorStop(1,color+'50')
     g.fillStyle=mist;g.fillRect(0,48,480,210)
     g.globalAlpha=.32
     for(let i=0;i<10;i++){
       g.save();g.translate(31+i*47,(i%2?248:57)+sin(t*2+i)*4)
       if(!(i%2))g.rotate(PI)
       g.scale(.55,.55)
       stamp(g,1,t+i)
       g.restore()
     }
     g.restore()
   }
   function cast(player,outside,short=false){
     let marks=[],age=0,beat=0,hit=false
     const beats=short?1:style.score.length,first={x:player.x,y:player.y}
     let last=first
     const wind=kind==='gate'?.76:kind==='earth'?.96:.86
     function lock(p){
       marks=[];age=0;hit=false
       function mark(x,y,r){
         if(!marks.length||!outside(x,y,1))marks.push({x,y,r})
       }
       mark(p.x,p.y,kind==='hand'?32:kind==='gate'?27:25)
       window.bossAspects.shape(style.score[beat],p,first,last,beat,mark)
       last={x:p.x,y:p.y}
     }
     lock(player)
     return {name:attack,tip:short?'避开落印':tip,get marks(){return marks},
       get pose(){return {wind:hit?0:min(1,age/wind),strike:hit?max(0,1-(age-wind)/.34):0,beat}},
       update(dt,{player,hurt,cue}){
         if(!age)cue?.(f.id,false,beat)
         age+=dt
         if(!hit&&age>=wind){
           hit=true
           cue?.(f.id,true,beat)
           if(marks.some(o=>hypot(o.x-player.x,o.y-player.y)<=o.r))hurt()
         }
         if(age<wind+.34)return false
         if(++beat===beats)return true
         lock(player)
         return false
       },
       draw(g,t){
         const k=min(1,age/wind)
         for(const [index,o] of marks.entries()){
           g.save();g.translate(o.x,o.y)
           const life=max(0,(age-wind)/.34)
           if(!hit){
             g.fillStyle='#b3143348';g.strokeStyle='#ff6155';g.lineWidth=1.75
             g.beginPath();g.arc(0,0,o.r,0,T);g.fill();g.stroke()
             g.strokeStyle=bone;g.lineWidth=2
             g.beginPath();g.arc(0,0,o.r-3,-PI/2,T*k-PI/2);g.stroke()
           }else{
             g.globalAlpha=1-life
             ovalAt(g,0,5,o.r,o.r*.44,'#10051da1')
             for(let j=0;j<10;j++){
               const d=j*T/10+index,r=o.r*(.45+life*(1+j%3*.28))
               const x=cos(d)*r,y=sin(d)*r*.63-(kind==='earth'?22:10)*sin(PI*life)
               ovalAt(g,x,y,kind==='flower'?4:2+j%3,1.6,kind==='flower'?'#ff4473':j%2?color:bone,d+t)
             }
           }
           if(kind==='hand'){
             const lift=hit?0:42*sin(k*PI)**.6
             g.translate(0,-lift)
             g.rotate(sin(index*4+beat)*.46)
             if(hit){
               g.strokeStyle=color;g.lineWidth=2
               g.beginPath();g.ellipse(0,6,o.r*(1+life),o.r*.55,0,0,T);g.stroke()
             }
           }
           const s=o.r/29*(hit?1.08+.16*sin(PI*life):.38+.4*k)
           g.scale(s,f.id===24?s*(hit?1.28+.48*sin(PI*life):.55):s)
           g.globalAlpha=hit?max(0,1-((age-wind)/.34)**3):.5+.45*k
           stamp(g,hit?1:k,t+index*1.37)
           g.restore()
         }
       }
     }
   }
   function unleash(a,p,outside,wall,echo=false,{practice=false,reprise=false}={}){
     const verdict=()=>window.domainLaws.trial(f,p,a,outside,wall)
     const move=practice?null:echo||reprise?cast(p,outside,reprise):window.caseManeuver(a,p,outside,wall)
     let age=0,trial=practice?verdict():null
     return {domain:true,reprise,get age(){return age},get trial(){return trial},
       get name(){return trial?'必死 · '+trial.law.name:'鬼蜮 · '+move.name},
       get tip(){return trial?trial.tip:move.tip},
       get pose(){return trial?{wind:.7,strike:0}:move.pose},
       update(dt,api){
         age+=dt
         if(!trial&&move.update(dt,api)){
           trial=verdict()
           api.sound(440,64,.6,.11,'triangle')
         }
         return false
       },
       room(g,t){window.domainLaws.room(g,t,f,age,!!trial)},
       draw(g,t){
         if(trial)return
         g.save();veil(g,t,kind,color,age);move.draw(g,t);g.restore()
       },
       signs(g,t){if(trial)window.domainLaws.signs(g,t,f,trial,p)}
     }
   }
   return {kind,name,ground,cast,unleash}

 }
 // Peripheral movement identifies an active domain without adding a
 // second set of hazard colors or text across the center of the arena.
 function veil(g,t,kind,c,age){
   g.save()
   g.globalAlpha=.46*min(1,age*3)
   g.fillStyle=c;g.strokeStyle=c;g.lineWidth=1
   for(let i=0;i<26;i++){
     const x=(i*131)%480,edge=i%2?52:250,s=i%2?1:-1
     const k=(i*.381+t*.46)%1,y=edge+s*(5+37*k),d=sin(t*3+i*11)
     switch(kind){
     case 'water':
       g.fillRect(x+11*d,y,16+13*k,1);g.fillRect(x+5*d,y+s*4,8,1);break
     case 'bell':
       g.beginPath();g.arc(x,edge,6+k*29,0,T);g.stroke();break
     case 'paper':case 'mirror':
       g.save();g.translate(x+9*d,y);g.rotate(t+i);g.fillRect(-2,-4,4,9);g.restore();break
     case 'flower':case 'fire':
       ovalAt(g,x+d*7,y,2,5,c,d);ovalAt(g,x+d*7+3,y+4,1,3,bone,d);break
     case 'hand':case 'earth':case 'gate':
       g.fillRect(x,edge,3,17*s*(1+d));g.fillRect(x+5,edge,1,8*s*(1+d));break
     case 'eye':
       ovalAt(g,x,edge+9*s,7,3+d*2,c);ovalAt(g,x+d*3,edge+9*s,2,3,ink);break
     default:
       g.beginPath();g.moveTo(x,edge);g.lineTo(x+8*d,edge+17*s);g.lineTo(x-6,y);g.stroke()
     }
   }
   g.restore()
 }
 function ovalAt(g,x,y,w,h,col,a=0){
   g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,T);g.fill()
 }
 function motif(g,kind,c,k,t){
   function oval(x,y,w,h,col,a=0){
     ovalAt(g,x,y,w,h,col,a)
   }
   function line(x,y,X,Y,w,col){
     g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
   }
   function eye(y){
     oval(0,y,12,6,ink);oval(0,y,10,4,bone);oval(0,y,4,4,'#c72c30')
     oval(0,y,1.6,4,ink);oval(-1,y-2,1,1,'#ffffff')
   }
   if(kind==='hand'){
     g.save();g.translate(0,-(1-k)*18);g.rotate(.16*sin(t*3))
     line(0,32,0,4,18,ink);line(1,29,1,4,13,'#ad6742');line(-4,29,-4,4,3,c)
     for(let i=-2;i<=2;i++){
       const x=i*5,y=-32+Math.abs(i)**2*4,X=x*(1.3+.72*k)
       line(x,2,X,y,7,ink);line(x,1,X,y+1,4,c)
       line(X,y+2,X,y+5,2,bone)
     }
     oval(0,2,15,16,ink);oval(0,2,13,14,'#bd744e');oval(-2,1,11,13,c)
     line(-8,10,5,8,1,'#773629');line(8,-6,4,-9,1,ink);eye(2)
     line(-10,16,10,16,3,ink);g.restore()
   }else if(kind==='flower'){
     for(let layer=0;layer<2;layer++)for(let i=0;i<9;i++){
       g.save();g.rotate(i*T/9+layer*.32+t*.68)
       const r=(layer?18:30)*(.3+.7*k)
       g.fillStyle=layer?'#fd4562':'#9a1039'
       g.beginPath();g.moveTo(0,0);g.bezierCurveTo(r*.6,-9,r*.85,-5,r,-10)
       g.quadraticCurveTo(r*.76,7,0,0);g.fill()
       g.strokeStyle=layer?'#ffb574':'#ff4368';g.lineWidth=1.1
       g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.8,2,r+3,-9);g.stroke()
       oval(r+3,-9,1.3,1.3,bone);g.restore()
     }
     oval(0,0,5,5,ink);oval(0,0,3,3,'#ffd85b')
   }else if(kind==='earth'){
     oval(0,9,27,11,ink)
     for(let i=-2;i<=2;i++){
       const x=i*10,h=(i===0?40:i%2?24:14)*k*(1+.2*sin(t+i)),tip=x*1.28+sin(t)*6
       for(let j=0;j<2;j++){
         g.fillStyle=j?'#cf9059':'#512532'
         g.beginPath();g.moveTo(x-8,12);g.lineTo(tip,10-h);g.lineTo(j?x:x+9,10);g.fill()
       }
       line(x-7,7,tip,10-h,1.7,c)
       oval(x*1.3,-h-2+3*sin(t*9+i),3,2,'#dcaa76',t)
     }
   }else if(kind==='gate'){
     for(const d of [-1,1]){
       line(d*13,-17,d*13,19,22,ink);line(d*20,-22,d*20,19,4,c)
       oval(d*6,0,3,4,c);oval(d*6,0,1,2,ink)
     }
     line(-27,-19,27,-19,4,bone);line(0,-17,0,18,2,'#ff4237')
   }else if(kind==='eye'||kind==='mirror'){
     oval(0,0,19,21,ink);oval(0,0,17,19,c);oval(0,0,15,17,ink)
     if(kind==='eye'){eye(0);eye(-11);eye(11)}
     else{line(-7,-14,4,3,2,bone);line(4,3,-6,14,2,c);line(4,3,14,6,2,bone)}
   }else if(kind==='water'||kind==='bell'){
     for(let j=0;j<3;j++){
       const r=5+j*8
       oval(0,0,r,r,ink);g.strokeStyle=c;g.lineWidth=2
       g.beginPath();g.arc(0,0,r,t*3+j,t*3+j+5);g.stroke()
     }
     if(kind==='bell'){oval(0,0,12,14,c);line(-15,11,15,11,4,bone)}
   }else if(kind==='paper'){
     g.rotate(.24*sin(t*4));line(0,-21,0,20,19,bone)
     for(let i=-3;i<=3;i++)line(-6,i*5,5,i*5+3,2,'#9d1323')
     line(0,-19,0,19,2,'#b72321')
   }else if(kind==='fire'){
     for(let i=-2;i<=2;i++){
       oval(i*7,1,7,14+7*k,c,.3*sin(t*7+i));oval(i*7,9,4,9,bone)
     }
   }else if(kind==='bolt'){
     line(9,-39,-7,-4,6,c);line(-7,-4,7,-5,5,bone);line(7,-5,-5,25,4,c)
   }else{
     for(const d of [-1,1]){
       line(d*19,-19,-d*19,19,6,ink);line(d*19,-19,-d*19,19,3,bone)
       line(d*16,-19,-d*19,16,1,c)
     }
   }
 }
 window.createGhostDomain=create
})()
