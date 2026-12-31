// Short-lived, pixel-snapped impact glyphs. The caller owns time and camera shake.
;(()=>{
 const {PI,round,cos,sin,min,max}=Math,tau=PI*2,white='#fffde4'
 const life={cut:.16,finisher:.25,shot:.13,reflect:.21,parry:.23,hurt:.2,break:.34,slay:.23,multi:.28,elite:.34,frenzy:.26}
 const priority={slay:1,multi:1,frenzy:2,elite:2,parry:3,break:4,hurt:4}
 const hits=[]
 function add(x,y,angle,type,color){
   if(!life[type])return
   // Stacked volleys can hit the same target on a single physics step.
   const rank=priority[type]||0
   for(let i=hits.length-1;i>=0;i--){
     const h=hits[i],dist=(x-h.x)**2+(y-h.y)**2
     if(type==='parry'&&h.type===type&&h.age<.06&&dist<18**2)return
     if(h.age>=.026||dist>=36)continue
     if(type===h.type)return
     if((rank===1||type==='elite')&&!h.rank)hits.splice(i,1)
   }
   // Keep defensive cues above a screen-wide sweep. Evict oldest within a tier.
   if(hits.length>=10){
     if(rank<hits[0].rank)return
     hits.shift()
   }
   let i=hits.length
   while(i&&hits[i-1].rank>rank)i--
   hits.splice(i,0,{x:round(x),y:round(y),a:angle||0,type,c:color||'#ffca67',rank,age:0,fresh:true})
 }
 function paint(g,h){
   const {x,y,a,type,c}=h,k=h.age/life[type],ease=1-(1-k)**3
   const fade=min(1,(1-k)*1.55)
   function dot(X,Y,w){
     g.fillRect(round(X)-Math.floor(w/2),round(Y)-Math.floor(w/2),w,w)
   }
   function stroke(d,from,to,width,color){
     const u=cos(d),v=sin(d),length=to-from
     g.fillStyle=color
     for(let j=0;j<length;j++){
       const r=from+j
       dot(x+u*r,y+v*r,max(1,round(width*(1-j/length))))
     }
   }
   function glint(d,size){
     const r=size*(.75+ease*.25),gap=k*k*r
     stroke(d,gap,r,5*(1-k),c)
     stroke(d,gap,r*.88,3*(1-k),white)
   }
   function arc(d,span,r,w,color){
     g.fillStyle=color
     for(let i=0;i<=span*r*1.2;i++){
       const v=d+i/(r*1.2)
       dot(x+r*cos(v),y+r*sin(v),w)
     }
   }
   g.globalAlpha=fade
   if(k<.74&&g.createRadialGradient&&['cut','finisher','break','parry','elite'].includes(type))
     window.combatInk.impact(g,x,y,a,k,c,type!=='cut')
   if(type==='cut'||type==='finisher'){
     const big=type==='finisher',d=a-PI*.3
     for(const side of [0,PI]){
       glint(d+side,big?34:23)
       if(big)glint(d+side+PI/2,22)
       arc(d+side+k,.98*(1-k),6+ease*(big?24:12),k<.25?2:1,c)
     }
   }else if(type==='frenzy'){
     for(const side of [0,PI]){
       const d=a+side
       stroke(d,8+ease*22,32+ease*18,5*(1-k),c)
       stroke(d,8+ease*22,27+ease*18,2*(1-k),white)
       arc(d-.5,.95*(1-k),13+ease*17,2,c)
     }
   }else if(type==='slay'||type==='multi'||type==='elite'){
     const elite=type==='elite',chain=type==='multi'||elite,count=elite?12:chain?9:6
     // A short rim breaks into two travelling crescents on chain kills.
     for(const side of [0,PI]){
       const d=a+side-.65+k*.85,r=6+ease*(elite?32:chain?24:15)
       if(elite){
         glint(a+side-.72,43)
         arc(d+PI/2,1.1*(1-k),r+5,2,c)
       }
       arc(d,1.15*(1-k),r,k<.22?2:1,c)
       if(chain){
         arc(d+.15,.8*(1-k),r-3,1,white)
         stroke(d+.75,r-4,r+7*(1-k),2,white)
       }
     }
     // Leave the core clear as the dark fragments break away from the cut.
     for(let i=0;i<count;i++){
       const d=a+i*tau/count+.22,r=4+ease*(10+(i*7)%9+(chain?4:0))
       const X=x+cos(d)*r,Y=y+sin(d)*r-9*k+13*k*k
       const size=max(1,round((i%2?4:3)*(1-k)))
       g.fillStyle='#101325';dot(X,Y,size+1)
       g.fillStyle=c;dot(X-cos(d),Y-sin(d),size)
       if(i%3===0){g.fillStyle=white;dot(X-1,Y-1,1)}
     }
     g.globalAlpha=fade*max(0,1-k*1.65)
     for(const side of [0,PI]){
       glint(a+side-.72,chain?29:21)
       if(chain)glint(a+side+.72,20)
     }
     g.globalAlpha=fade
   }else if(type==='parry'){
     const r=7+ease*19
     stroke(a,r-6,r+14,5*(1-k),c)
     stroke(a,r-6,r+11,3*(1-k),white)
     for(let i=0;i<4;i++){
       const d=PI*i/2
       arc(d+.1+k*.6,1.35*(1-k),r,2,c)
       arc(d+.08+k*.6,1.2*(1-k),r-2,1,white)
       glint(d,i%2?21:14)
     }
   }else if(type==='break'){
     // Eight pieces of a broken seal fly outward, leaving its centre clear.
     for(let i=0;i<8;i++){
       const d=i*PI/4,r=10+ease*(i%2?20:26)
       arc(d-.29+k*.6,.58*(1-k),r,2,c)
       arc(d-.3+k*.6,.5*(1-k),r-2,1,white)
       stroke(d,r-7,r+6*(1-k),3,white)
     }
   }else if(type==='hurt'){
     for(let i=0;i<7;i++){
       const d=i*tau/7+.32,r=8+ease*(i%2?12:17)
       stroke(d,4+ease*13,r,4,c)
       stroke(d,5+ease*13,r-3,1,white)
     }
   }else{
     const big=type==='reflect'
     for(const side of [0,PI]){
       glint(a+side,big?21:11)
       glint(a+side+PI/2,big?15:7)
     }
     if(big)arc(a-1.1,2.2,7+ease*14,2,c)
   }
   if(k<.28){
     g.fillStyle=white
     dot(x,y,max(1,round((type==='shot'?4:7)*(1-k/.28))))
   }
 }
 window.hitFX={
   add,
   reset(){hits.length=0},
   draw(g,dt){
     if(!hits.length)return
     g.save()
     for(let i=0;i<hits.length;){
       const h=hits[i]
       if(!h.fresh)h.age+=dt
       h.fresh=false
       if(h.age>=life[h.type])hits.splice(i,1)
       else{paint(g,h);i++}
     }
     g.restore()
   }
 }
})()

// The third cut unfurls from a normal grip. Only the edge leaves a long trail,
// so threats on the floor remain visible through the centre of the swing.
;(()=>{
 const {PI,cos,sin,round,min,max}=Math
 const ink='#27182b',gold='#ffbd39',hot='#fffbd2'
 const sat=v=>min(1,max(0,v))
 window.drawGreatBlade=function(g,p,t,color=gold){
   const k=p.swing
   if(!k)return
   const progress=sat((k-.14)/.58),turn=PI*2*progress
   const a=p.angle+turn,dx=cos(a),dy=sin(a)
   const extend=1-(1-min(sat(k/.14),sat((1-k)/.28)))**2
   const length=34+114*extend
   const alpha=g.globalAlpha
   g.save()
   g.translate(round(p.x),round(p.y-10))
   function dot(x,y,w=1){
     g.fillRect(round(x)-Math.floor(w/2),round(y)-Math.floor(w/2),w,w)
   }
   function at(r,v,w){dot(dx*r-dy*v,dy*r+dx*v,w)}
   const fade=sat((.94-k)/.22),span=min(turn,3.48)*fade
   for(let layer=0;layer<4&&span>0;layer++){
     const radius=[145,147,133,110][layer],arc=span*[1,.52,.84,.48][layer]
     g.fillStyle=[gold,hot,color,gold][layer]
     for(let j=0;j<arc*radius;j++){
       const f=j/(arc*radius),h=a-j/radius-.05
       const r=radius-(layer===0?8:3)*f
       if(j%8===0)g.globalAlpha=alpha*fade*(1-f)*[.54,.97,.65,.45][layer]
       dot(cos(h)*r,sin(h)*r,layer?2:round(5-4*f))
     }
   }
   // Gold flakes follow the trailing edge instead of filling the attack disk.
   for(let j=1;j<=18&&span>0;j++){
     const f=j/19,h=a-span*f,r=147-((j*19)%51)+9*f
     g.globalAlpha=alpha*(1-f)*fade
     g.fillStyle=j%3?gold:hot
     dot(r*cos(h),r*sin(h),2)
     if(!(j%3)){
       dot(r*cos(h)+2,r*sin(h));dot(r*cos(h),r*sin(h)-2)
     }
   }
   g.globalAlpha=alpha
   // Split vermilion tassel, dark wrapped haft and crescent guard.
   for(const side of [-1,1]){
     for(let j=0;j<22;j++){
       const v=side*(1+j*.14)+j*.65+2*sin(t*26-j*.4)
       g.fillStyle=side<0?'#9e1632':'#fa4225'
       at(-4-j*.86,v,j>16?2:3)
     }
   }
   for(const [c,w] of [[ink,6],['#a83725',4],[gold,2]]){
     g.fillStyle=c
     for(let r=-4;r<=15;r++)if(w>2||r%4===0)at(r,0,w)
   }
   for(const [c,w] of [[ink,5],[gold,3],[hot,1]]){
     g.fillStyle=c
     for(let j=-8;j<=8;j++)at(14+j*j*.05,j,w)
   }
   // Paint the spine, damascene core and bright leading edge in pixel rows.
   for(const [c,offset,width] of [[ink,-1,2],['#a85a19',0,1],['#384061',0,.6],[color,.17,.13],[gold,.6,.4],[hot,.9,.1]]){
     g.fillStyle=c
     for(let r=16;r<=length;r++){
       const f=(r-16)/(length-16),bend=-extend*10*f**4
       const w=min(4+extend*(4+6*f),1+(length-r)*.5)
       const start=bend-w*.5+(offset<0?-1:offset*w)
       const stop=offset<0?bend+w*.5+1:start+w*width
       for(let v=start;v<=stop;v+=.9)at(r,v,offset===.9?1:2)
     }
   }
   g.fillStyle=hot
   for(let i=0;i<4;i++){
     const f=.2+.2*i,r=16+(length-16)*f,v=-extend*10*f**4
     for(let j=-3;j<=3;j++)at(r+j,v,Math.abs(j)<2?3:1)
   }
   g.restore()
 }
})()

// Hovering relics and the two directions of the returning saw.
;(()=>{
 const {round:R,sin:S,cos:C,PI,sqrt,abs}=Math
 const ink='#101427',gold='#ffc756',white='#fffee0'
 const light={sunblade:'#ffc84a',storm:'#72baff',lotus:'#ff729e',wisp:'#e294ff',drum:'#ed8346',nova:'#ff6d32',thorn:'#be8fff',rune:'#ffda72',tide:'#47ebdf',wheel:'#ffc046',bow:'#b691ff',frost:'#5eeaff',ember:'#ff583d',magnet:'#87ffb9',
   mirror:'#da8bff',comet:'#ffb62c',blood:'#ff284e',echo:'#48fcdc',
   great:'#ffd868',flame:'#ff5721',star:'#6edfff',rifle:'#ffb62b',crossbow:'#46f4ba',
   split:'#9ceeff',vortex:'#99f886',fuse:'#ff6837',moon:'#f7c9ff'}
 const heirColors=['#ff5d48','#75edff','#ff8538','#6bfa97','#ffd867','#be8dff','#ff98c6','#e4bb61','#ff375e',
   '#f5ac59','#86baff','#ff552a','#54ffd6','#ffcb49','#6ecaff','#fb8be0','#ffc967','#b974ff','#c3f9ff','#ffba37']
 heirColors.forEach((color,i)=>{light['boss'+i]=color})
 function brush(g,k=1){
   // Keep even the smallest bevels on the pixel grid at pickup size.
   if(k!==1)return (x,y,w,h,c)=>{
     const i=R(x*k),j=R(y*k)
     g.fillStyle=c;g.fillRect(i,j,R((x+w)*k)-i||1,R((y+h)*k)-j||1)
   }
   return (x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
 }
 function disc(px,x,y,r,c){
   for(let j=-r;j<=r;j++){
     const w=R(sqrt(r*r-j*j))
     px(x-w,y+j,w*2+1,1,c)
   }
 }
 window.drawSaw=function(g,x,y,t,returning,k=1){
   const px=brush(g,k),a=(returning?-1:1)*t*4.2,edge=returning?'#62f9ec':gold
   g.save();g.translate(R(x),R(y))
   disc(px,0,0,12,ink)
   // Trailing bevels are darker than the sharpened hooks.
   for(let k=0;k<9;k++){
     const d=a+k*PI*2/9,u=C(d),v=S(d)
     for(let j=0;j<6;j++){
       const r=9+j,w=6-j,q=j*.72*(returning?1:-1)
       const X=u*r+v*q,Y=v*r-u*q
       px(X-w/2-1,Y-w/2-1,w+2,w+2,ink)
       px(X-w/2,Y-w/2,w,w,j<3?'#819ec9':white)
       px(X+v*w*.35,Y-u*w*.35,2,2,j<3?edge:white)
     }
   }
   disc(px,0,0,10,'#344969');disc(px,0,0,9,edge)
   disc(px,0,0,8,ink)
   for(let i=0;i<3;i++)for(let r=2;r<8;r++){
     const d=a+i*2*PI/3+r*.09
     px(r*C(d)-1,r*S(d)-1,3,3,r<6?'#c5ddf1':edge)
   }
   disc(px,0,0,4,ink);disc(px,0,0,3,edge)
   px(-1,-1,3,3,ink);px(-2,-3,3,1,white)
   g.restore()
 }
 window.drawRelic=function(g,x,y,kind,t){
   const px=brush(g),c=light[kind]||gold
   g.save();g.translate(R(x),R(y))
   // Low stone plinth, brass rim and inlaid seal.
   px(-18,-1,37,5,'#08102099')
   for(let j=0;j<3;j++){
     const w=16-j*2
     px(-w,-j*3-2,w*2+1,4,ink);px(1-w,-j*3-2,w*2-1,2,j===2?gold:'#57647d')
   }
   px(-3,-8,7,8,ink);px(-2,-7,5,5,c);px(-1,-6,2,2,white)
   for(let j=0;j<6;j++){
     const u=(t*.51+j*.381)%1
     px((j%2?1:-1)*(13+S(t*2+j)*4),-9-u*31,1,u<.54?2:1,u<.54?c:white)
   }
   g.translate(0,R(-25+S(t*3+x)*2))
   for(let j=2;j>0;j--)disc(px,0,0,12+j*3,c+'17')
   icon(g,px,kind,t,c,1)
   g.restore()
 }
 // Draw with chunky pixels rather than scaled canvas strokes. The same glyph
 // fits both the ground pickup and the inventory slot.
 function trophy(px,id,t,c){
   const dark='#394068',red='#a62639'
   function stroke(x,y,X,Y,w,col){
     const n=Math.max(1,abs(X-x),abs(Y-y)),d=w>>1
     for(let i=0;i<=n;i++)px(x+(X-x)*i/n-d,y+(Y-y)*i/n-d,w,w,col)
   }
   function bar(x,y,X,Y,w,col=c){
     stroke(x,y,X,Y,w+2,ink)
     stroke(x,y,X,Y,w,col)
     stroke(x,y-1,X,Y-1,1,white)
   }
   function gem(x,y,r,col=c){
     disc(px,x,y,r+1,ink);disc(px,x,y,r,col)
     px(x-1,y-1,2,2,white)
   }
   const sides=[-1,1]
   switch(id){
     case 'knocker':
       bar(-9,13,5,-5,3,'#d2af78')
       gem(5,-6,7,gold);disc(px,5,-6,4,ink)
       bar(1,-10,8,-10,2,white);px(3,-3,4,4,red)
       stroke(1,-2,2,8,2,red);gem(2,9,2,c)
       break
     case 'oar':
       bar(-10,12,11,-12,2,'#d09362')
       bar(-10,11,-4,4,7,c)
       stroke(-12,12,-4,3,1,white);bar(8,-14,13,-10,2,gold)
       break
     case 'brush':
       bar(-4,4,11,-12,4,'#b8793b')
       bar(-5,3,-1,7,2,gold)
       disc(px,-7,7,5,white);stroke(-6,7,-13,12,4,white)
       stroke(-6,9,-13,12,3,red);px(-14,13,2,2,red);gem(10,-12,2,gold)
       break
     case 'coin':
       gem(0,0,12,gold);disc(px,0,0,10,'#955431')
       disc(px,0,0,9,c);px(-5,-5,11,11,gold);px(-3,-3,7,7,ink)
       for(const d of sides){px(7*d-1,-2,3,5,red);px(-2,d*7-1,5,3,red)}
       break
     case 'dream':
       px(-13,-7,26,16,ink);px(-11,-6,23,13,'#594083')
       for(const d of sides){
         bar(11*d,-7,11*d,7,4,c);stroke(11*d,7,12*d,12,1,red)
         gem(12*d,12,1,gold)
       }
       for(let j=-7;j<=7;j++){
         const h=R((1-j*j/49)*(3+S(t*3)))
         px(j,-h,1,2*h+1,white)
       }
       disc(px,0,0,3,c);px(-1,-3,3,7,ink);px(0,-2,1,2,white)
       break
     case 'bell':
       gem(0,-10,3,gold);disc(px,0,-10,1,ink)
       disc(px,0,-2,9,ink);disc(px,0,-2,8,'#ab6b3e')
       px(-8,-2,17,10,'#b77738');px(-5,-5,2,12,gold)
       for(const y of [-3,3,8])bar(y===8?-11:-8,y,y===8?11:8,y,2,gold)
       gem(0,12,2,c)
       break
     case 'fang':
     case 'horn':
       for(const d of sides)for(let i=0;i<19;i++){
         const x=d*R(9-i*i/44),y=i-9,w=1+R((18-i)/4)
         px(x-w,y,2*w+1,1,ink);px(x-w+1,y,2*w-1,1,i<5?c:white)
         px(x-w+1,y,1,1,gold)
         if(id==='horn'&&i%5===0)stroke(x,y,x+5*d,y-3,2,gold)
       }
       gem(0,-8,4,c);break
     case 'scale':
       bar(-13,-6,13,-6,2,gold);bar(0,-12,0,10,2,gold)
       for(const d of sides){
         for(const a of sides)stroke(d*9,-5,d*9+a*4,5,1,white)
         bar(d*9-4,5,d*9+4,5,2,c)
       }
       gem(0,10,3,red);break
     case 0:case 18:case 'rifle':{
       const rifle=id==='rifle',wolf=id===18
       bar(-13,10,-3,3,5,red)
       bar(-3,3,13,-7,rifle?4:6,dark)
       bar(9,-8,13,-3,3)
       stroke(1,-1,10,-6,2,c)
       stroke(-2,5,0,10,3,gold)
       if(rifle){
         bar(-5,-2,3,-7,3,gold);gem(3,-7,2)
       }else if(wolf){
         stroke(-10,-3,-2,-10,3,c);stroke(-2,-10,-5,-5,2,c)
         for(let j=0;j<3;j++)stroke(2+3*j,3-j,2+3*j,7-2*j,2,white)
       }else for(const x of [-6,0]){
         stroke(x,-1,x-4,-9,3,c);stroke(x-4,-9,x,-7,2,white)
       }
       gem(-4,2,3,rifle?gold:c)
       break
     }
     case 1:case 10:case 'crossbow':
       for(const side of sides){
         stroke(0,8,14*side,1,1,white)
         bar(0,-6,13*side,0,4)
         if(id===1){
           for(const j of [7,12])stroke(j*side,-2,(j+1)*side,-10+j%4,2,white)
           bar(3*side,0,8*side,4,2)
         }else if(id===10){
           bar(3*side,-5,10*side,-12,4,white)
           bar(10*side,-12,10*side,-3,2)
           stroke(5*side,2,9*side,4,3,'#ff86be')
         }else for(let j=0;j<3;j++){
           const x=(5+j*4)*side,y=-11+j*3
           stroke(0,3,x,y,2,c);gem(x,y,2,gold);px(x,y,2,2,dark)
         }
       }
       bar(0,12,0,-10,3,gold)
       for(let j=0;j<5;j++)px(-j,j-14,2*j+1,2,j<3?white:c)
       gem(0,0,4)
       break
     case 2:case 11:{
       const furnace=id===11
       bar(-10,10,0,0,6,red)
       bar(-3,3,7,-7,furnace?14:10,dark)
       bar(furnace?1:3,-12,12,furnace?-1:-3,4)
       if(furnace){
         for(let i=-4;i<=4;i+=4)stroke(i-4,-i-3,i+3,4-i,2,i?c:gold)
         gem(-5,5,4,c)
       }else{
         for(const x of [-11,-6,-1])stroke(-5,0,x,-10+x%3,3,c)
         stroke(-6,-2,-6,-8,3,gold);gem(-2,1,4,gold)
       }
       break
     }
     case 3:
       for(const s of sides){
         gem(-s*7,8,4,gold);disc(px,-s*7,8,2,ink)
         bar(-s*4,4,s*8,-9,3)
         stroke(s*8,-9,s*9,-14,2,white)
       }
       gem(0,0,2,gold)
       break
     case 4:case 13:{
       const teeth=id===4?5:8
       for(let j=0;j<teeth;j++){
         const a=j*2*PI/teeth+t*.45
         bar(8*C(a),8*S(a),13*C(a+.42),13*S(a+.42),id===4?3:5)
       }
       gem(0,0,10);disc(px,0,0,7,ink)
       if(id===4)for(let j=0;j<36;j++){
         const r=7-j*.18,a=j*.24+t
         px(r*C(a)-1,r*S(a)-1,2,2,white)
       }
       else for(const s of sides)for(let j=-4;j<=4;j+=4)stroke(j,5*s,j,2*s,2,c)
       break
     }
     case 5:
       for(const s of sides){
         stroke(-8,0,3,13*s,1,white)
         bar(7,0,9,7*s,4);bar(9,7*s,3,13*s,3)
       }
       stroke(-12,0,14,0,2,gold);gem(2,0,6)
       disc(px,2,0,4,white);px(1,-3,3,7,ink)
       break
     case 6:
       for(let j=-12;j<=12;j++){
         const a=j*.094
         stroke(0,10,15*S(a),8-19*C(a),2,j%4?c:gold)
         if(j%4===0)gem(15*S(a),8-19*C(a),2,white)
       }
       gem(0,5,4,red)
       break
     case 7:case 9:
       bar(-12,12,6,-6,3,gold)
       if(id===7){
         bar(-4,-11,11,4,9,'#ad6732')
         for(const h of [-7,7])bar(h-5,h-3,h+3,h-11,4)
         gem(3,-4,4)
       }else{
         for(let j=-11;j<=11;j++){
           const y=R(j*j/24)
           stroke(j+2,-6,j+2,-12+y,2,dark)
           px(j+2,-12+y,2,3,c)
           px(j+2,-12+y,2,1,white)
         }
         for(let j=0;j<=12;j++)px(12-j*.45,j-7,3,2,c)
         gem(3,-5,4,gold)
       }
       break
     case 8:case 15:
       for(const s of id===15?sides:[1]){
         bar(-s*10,11,s*9,-8,4)
         bar(-s*8,0,s,8,2,gold)
         stroke(s*9,-8,s*10,-13,2,white)
       }
       if(id===8){gem(-6,-6,6);disc(px,-5,-7,5,ink)}
       else gem(0,0,3,white)
       break
     case 12:
       bar(-9,13,6,-10,3,gold)
       for(let j=0;j<24;j++){
         const x=11-j,y=-10+j*j/34,w=6-j*.24
         px(x,y,2,R(w)+1,c);px(x,y,2,1,white)
       }
       gem(4,-7,3)
       break
     case 14:case 17:case 19:
       bar(-12,12,11,-11,3,id===19?red:gold)
       if(id===17){
         for(const s of sides){
           bar(1,0,4+6*s,-4+6*s,3)
           bar(4+6*s,-4+6*s,8+6*s,-8+6*s,2,white)
         }
       }else if(id===19){
         for(let j=0;j<18;j++)px(j-10,4-j*.3+4*S(j*.44+t*3),3,3,c)
         bar(0,-2,-6,-10,2);bar(0,-2,-2,-13,2)
       }else{
         for(let i=0;i<3;i++)gem(-7+i*4,-6-3*i,2)
         stroke(2,1,6,8,3,c)
       }
       for(let j=-4;j<=4;j++)px(8-j,abs(j)-11,2,10-2*abs(j),j<0?c:white)
       gem(1,-1,3,c)
       break
     case 16:
       bar(0,-13,0,13,4,red)
       for(const s of sides)for(const d of sides){
         bar(0,s*3,d*8,s*8,3);bar(d*8,s*8,0,s*12,2,gold)
       }
       gem(0,0,5)
       break
     case 'split':
       for(let j=-12;j<=12;j++){
         const w=R((12-j)*.5)
         px(-w,j,2*w+1,1,c)
         px(-w,j,w+1,1,'#7774ea')
         px(w-1,j,2,1,white)
       }
       for(const j of [-1,0,1])stroke(1,2,14,2+j*6,2,['#ff6373',gold,'#74ff89'][j+1])
       stroke(-14,2,1,2,2,white)
       break
     case 'vortex':
       gem(0,0,10,'#154c58')
       for(const s of sides)for(let j=0;j<35;j++){
         const a=j*.114+t*1.8,r=(13-j*.34)*s
         px(r*C(a)-1,r*S(a)-1,3,3,j>21?white:c)
       }
       break
     case 'fuse':
       for(const x of [-6,0,6])bar(x,11,x,-4,4,red)
       for(const y of [0,7])stroke(-9,y,9,y,2,gold)
       stroke(0,-5,5,-10,2,white)
       for(let j=0;j<6;j++){
         const d=j*PI/3+t*2
         px(5+6*C(d),-10+5*S(d),2,2,c)
       }
       gem(5,-10,3,gold)
       break
     case 'sunblade':
       gem(4,-5,8,gold);bar(-11,12,12,-12,4)
       bar(-11,2,-2,11,3,red);gem(-7,7,2)
       break
     case 'storm':
       for(const s of sides)bar(-7+s*3,5+s*3,9+s*3,-10+s*3,4)
       bar(-10,10,0,0,6,dark);gem(0,0,5);bar(4,-12,12,-4,2,gold)
       break
     case 'lotus':
       for(let i=-2;i<=2;i++){
         const h=i*.66
         bar(0,7,13*S(h),3-13*C(h),5,i%2?red:c)
       }
       gem(0,5,4,gold);bar(-7,11,7,11,2)
       break
     case 'wisp':
       for(const s of sides){
         bar(s*3,0,s*12,-11,5);bar(s*2,3,s*9,9,4)
         gem(s*8,-5,3);stroke(0,0,s*5,-9,1,gold)
       }
       bar(0,-3,0,8,2,gold)
       break
     case 'drum':
       gem(0,2,11,red);gem(0,2,8);gem(0,2,4,gold)
       for(const s of sides)bar(s*12,-12,s*5,-3,2,gold)
       break
     case 'nova':
       for(let i=-1;i<2;i++)bar(-5+i*4,4+i*4,10+i*3,-11+i*3,3)
       gem(-4,4,8);gem(-4,4,4,gold)
       break
     case 'thorn':
       for(const i of [-1,0,1])bar(i*5,7,i*11,-13+abs(i)*7,3)
       bar(-9,7,9,7,3,gold);gem(0,7,4)
       break
     case 'rune':
       px(-8,-13,16,26,ink);px(-7,-12,14,24,c)
       stroke(-5,-9,4,-9,2,red);stroke(0,-7,0,8,2,red)
       for(const s of sides)stroke(0,-5,s*5,3,2,red)
       break
     case 'tide':
       gem(0,0,12,dark)
       for(let i=0;i<52;i++){
         const h=i*.18+t,r=11-i*.19
         px(r*C(h)-1,r*S(h)-1,3,3,i>38?white:c)
       }
       break
     case 'moon':
       gem(0,0,11);disc(px,4,-4,10,ink)
       stroke(5,-9,5,1,2,white);stroke(0,-4,10,-4,2,white)
       gem(-7,6,3,gold);stroke(-7,9,-7,14,2,red)
   }
 }
 function icon(g,px,kind,t,c,k){
   if(kind.startsWith('boss')){
     const id=+kind.slice(4)
     // Override individual cases only. Other relics may reuse the legacy silhouette.
     const art={0:'knocker',1:'oar',2:'brush',4:'coin',5:'dream',11:'coin',16:'bell',17:'fang',18:'fang',19:'horn',25:6,29:'scale'}
     trophy(px,art[id]??window.bossArms?.[id]?.art??id,t,c)
   }
   else if(['rifle','crossbow','split','vortex','fuse','moon','sunblade','storm','lotus','wisp','drum','nova','thorn','rune','tide'].includes(kind))trophy(px,kind,t,c)
   else if(kind.startsWith('seal')){
     const n=Number(kind.at(-1)),color=['#ef8eda','#8fdcff','#ff7c40','#ffd768'][n]
     for(let i=-12;i<=12;i++){
       const w=12-Math.abs(i)
       px(-w,i,w*2+1,1,ink)
       if(w>1)px(1-w,i,w*2-1,1,w<4?white:color)
       if(w>4)px(4-w,i,w*2-7,1,'#41223f')
     }
     for(let j=0;j<=n;j++)px(j*3-n*1.5,-3,1.5,7,white)
   }else if(kind==='spear'){
     for(let j=-12;j<12;j++){
       px(j-1,-j,4,2,ink);px(j,-j,2,1,gold)
       if(j>3){const w=Math.min(13-j,j-3);px(j-w,-j-w,w*2+1,w*2+1,'#38afd4');px(j,-j,2,2,white)}
     }
     for(let i=0;i<10;i++)px(3-i,-5-i%3,2,3,'#fa4c34')
   }else if(kind==='fan'){
     for(let i=-12;i<=12;i++){
       const y=R(i*i/19)-10
       px(i,y,1,5,'#ff839a');px(i,y,1,2,white)
       if(i%4===0)for(let j=0;j<20;j++)px(i*(1-j/20),y+(11-y)*j/20,1,2,gold)
     }
     disc(px,0,10,3,white)
   }else if(kind==='great'||kind==='flame'){
     const fire=kind==='flame'
     for(let j=-10;j<=14;j++){
       const x=R(j*.72+(j>4?(j-4)**2*.045:0)),y=-j
       const w=j<-4?2:Math.min(14-j,fire?3:5)
       if(fire&&j>=-4&&j<10){
         const h=R(5+3*S(j*1.2+t*8))
         px(x-h-3,y-h,4,4,'#ff5220');px(x-h,y-h+2,3,3,gold)
       }
       px(x-w-1,y,2*w+3,1,ink)
       px(x-w,y,2*w+1,1,j<-4?'#a13232':fire?'#ff4323':'#5774ae')
       px(x,y,w+1,1,j<-4?gold:c);px(x+w,y,1,1,white)
     }
     for(let j=-6;j<=6;j++)px(j-4,4+j*.66,3,2,gold)
     disc(px,-3,5,2,white);disc(px,-8,12,2,c)
   }else if(kind==='star'){
     for(const d of [-1,1])for(let i=0;i<=14;i++){
       const x=d*i,y=R(-8+i*i*.064)
       px(x,10-i*.42,1,1,white)
       px(x-1,y-2,3,5,ink);px(x,y,2,3,c);px(x,y-1,2,1,white)
       if(i>6)px(x,-11+i*.62,2,2,gold)
     }
     px(-3,-12,7,26,ink);px(-1,-12,3,25,gold)
     for(let i=-5;i<=5;i++){
       const w=5-abs(i)
       px(-w,i-3,2*w+1,1,c)
     }
     px(-1,-12,2,16,white);px(-7,-4,15,2,white)
   }else if(kind==='wheel'){
     window.drawSaw(g,0,0,t*.18,false,k)
   }else if(kind==='mirror'){
     for(const d of [-1,1]){
       for(let i=-9;i<=13;i++){
         const h=i>9?13-i:3,X=d*(i*.82+(i>7?(i-7)*.5:0)),Y=1-i
         if(i<-3){
           px(X-2,Y-2,5,5,ink);px(X-1,Y-1,3,3,i%3?'#8547ac':gold)
         }else{
           px(X-h-1,Y,2*h+3,1,ink)
           px(X-h,Y,2*h+1,1,'#7730c7');px(X,Y,h+1,1,c)
           px(X+d*h,Y,1,1,white)
         }
       }
       for(let j=-4;j<=4;j++)px(d*(j-4),5+j,2,2,gold)
       disc(px,-d*8,11,2,ink);disc(px,-d*8,11,1,c)
     }
     disc(px,0,1,2,white)
   }else if(kind==='comet'){
     for(let j=0;j<=13;j++){
       const X=-14+j*.55,Y=10-j
       px(X,Y,4,4,ink);px(X+1,Y+1,2,2,j%4?gold:'#b55b2b')
     }
     for(let j=0;j<=6;j++){
       const X=-6+j*2,Y=-3-8*S(j*.49)
       disc(px,X,Y,2,ink);px(X-1,Y-1,3,2,white);px(X,Y,1,1,ink)
     }
     const X=6+R(S(t*3)),Y=2
     for(let j=0;j<8;j++){
       const d=j*PI/4+t*.9
       for(let k=6;k<=11;k++){
         const w=12-k
         px(X+k*C(d)-w/2,Y+k*S(d)-w/2,w,w,k<9?gold:white)
       }
     }
     disc(px,X,Y,8,ink);disc(px,X,Y,7,c);disc(px,X,Y,5,'#9f4424')
     disc(px,X,Y,3,gold);px(X-2,Y-2,3,3,white)
   }else if(kind==='blood'){
     for(let j=0;j<=21;j++){
       const w=R(7*(1-j/21)),X=4-R(15*(j/21)**3)
       px(X-w-1,j-9,2*w+3,1,ink);px(X-w,j-9,2*w+1,1,'#92113f')
       px(X,j-9,w+1,1,c);px(X+w,j-9,1,1,white)
     }
     px(-5,-10,18,6,ink);px(-4,-9,16,4,gold);px(-3,-9,13,1,white)
     disc(px,4,-7,5,ink);disc(px,4,-7,4,c);px(2,-10,2,3,white)
     const y=R((t*8)%9)
     disc(px,-9,-4+y,2,c);px(-9,-7+y,1,3,c);px(-10,-5+y,1,1,white)
   }else if(kind==='echo'){
     for(const d of [-1,1]){
       for(let j=0;j<10;j++)px(d*(13-j),-12+j,2,2,gold)
       disc(px,d*6,-5,2,white)
     }
     for(let j=-6;j<=10;j++){
       const w=11-R((j-2)**4/1024)
       px(-w-1,j,2*w+3,1,ink);px(-w,j,2*w+1,1,j<0?white:'#126e85')
       if(j>=0)for(let i=-1;i<=1;i++)px(i*7+abs(j-5)-2,j,2,1,c)
     }
     for(const j of [0,9]){
       px(-10,j,21,2,ink)
       for(let i=-2;i<=2;i++)px(i*4,j,2,2,gold)
     }
     for(const d of [-1,1])for(let j=-5;j<=5;j++)px(d*(15-R(j*j/9)),j+2,1,1,c)
   }else if(kind==='bow'){
     for(const d of [-1,1])for(let i=0;i<=12;i++){
       const X=d*i,Y=R(-6+i*i*.05)
       px(X,7-i*.5,1,1,'#f7d4ff')
       px(X-1,Y-2,3,6,ink);px(X,Y-1,1,4,i%7?c:gold);px(X,Y,1,1,white)
       if(i>9)px(X,Y-3,1,2,c)
     }
     px(-3,-10,7,22,ink);px(-2,-8,5,19,'#904444');px(-1,-5,3,13,gold)
     for(let j=-11;j<7;j++)px(j<-4?0:j<0?-2:1,j,2,1,white)
     for(const d of [-1,1])for(let j=0;j<5;j++){
       px(d*(10+j),-4+j,2,2,c)
       px(d*(14-j),j,2,1,white)
       px(d*(10+j),j+4,2,1,c)
     }
     for(let j=0;j<5;j++)px(-j,-13+j,1+2*j,1,j<3?white:c)
     px(-4,4,9,2,ink);px(-3,4,7,1,c);px(-1,10,3,3,gold)
   }else if(kind==='frost'){
     for(let j=-13;j<=13;j++){
       const w=R((13-abs(j))*.67)
       px(-w-1,j,2*w+3,1,ink);px(-w,j,2*w+1,1,'#3380bd')
       px(-w,j,w+1,1,c);px(-w,j,1,1,white)
       px(0,j,1,1,j<0?white:'#caffff')
     }
     for(const d of [-1,1])for(let j=0;j<8;j++){
       px(d*(11-j),j-3,2,3,c);px(d*(11-j),j-3,1,1,white)
     }
     disc(px,0,0,3,white);px(-1,-1,3,3,'#32bddc')
   }else if(kind==='ember'){
     for(let j=-2;j<=2;j++){
       const n=R(11-abs(j)*2+S(t*10+j)*2)
       for(let k=0;k<n;k++)px(j*4-2+S(k*.4+t*6),-4-k,5-R(4*k/n),1,k<5?'#ff9e25':c)
     }
     disc(px,0,1,10,ink);disc(px,0,1,9,c);disc(px,0,1,7,'#a32037')
     for(let j=0;j<15;j++)px(-6+j*.8,3-5*S(j*.4+t*3),2,2,gold)
     disc(px,0,1,4,'#ff8e19');disc(px,0,1,2,white);px(-6,-5,4,2,white)
   }else if(kind==='magnet'){
     disc(px,0,-9,4,gold);disc(px,0,-9,2,ink)
     const d=R(3*S(t*4))
     px(d-1,6,3,7,'#e44436');disc(px,d,9,2,c)
     for(let j=-7;j<=6;j++){
       const w=j===6?11:R(6+j*.3+2*(j/7)**4)
       px(-w-1,j,2*w+3,1,ink);px(-w,j,2*w+1,1,j===3?c:gold)
       px(-w+1,j,2,1,white);px(w-3,j,3,1,j===3?white:'#a6531c')
     }
     px(-10,7,21,2,ink);px(-8,7,17,1,c)
     disc(px,0,-1,4,ink);px(-1,-4,3,7,c);px(-3,-2,7,3,c);px(-1,-2,3,3,white)
   }
 }
 function glints(px,age,c){
   if(age<0||age>.48)return
   const u=age/.48
   for(let i=0;i<6;i++){
     const x=(i%2?1:-1)*(4+u*(10+i)),y=-5-(27+i*2)*u*(2-1.45*u)
     const w=u<.43?2:1
     px(x,y,w,w,i%3?c:white)
   }
 }
 // Equipment art without the bounce, shadow or glow of a floor pickup.
 window.gearGlyph=function(g,id,t,k=1){
   if(!id){
     const px=brush(g,k)
     for(let i=-11;i<=12;i++){
       px(i-2,-i-2,5,5,ink)
       px(i-1,-i-1,3,3,i< -4?'#af5737':'#53cfda')
       if(i>=-4)px(i-1,-i-1,2,1,white)
     }
     for(let j=-4;j<=4;j++)px(-5+j,5+j,2,2,gold)
     return
   }
   const c=light[id]||(id.startsWith('boss')&&window.bossArms[+id.slice(4)]?.color)||gold
   icon(g,brush(g,k),id,t,c,k)
 }
 // Small identifying details in grip space, shared by the menu and combat.
 function heirTrim(g,index,c,t){
   const p=brush(g),sway=R(S(9*t)*2)
   const gem=(x,y,col=c)=>{
     p(x-3,y-2,7,5,ink);p(x-2,y-3,5,7,ink)
     p(x-2,y-1,5,3,col);p(x-1,y-2,3,5,col);p(x-1,y-1,2,2,white)
   }
   const tassel=(x,y,col)=>{
     p(x,y,1,5,gold);p(x-1,y+4,3,3,col)
     for(let i=0;i<6;i++)p(x-1+R(i*sway/6),y+7+i,2,1,col)
   }
   const tooth=(x,y,s,len,col)=>{
     for(let i=0;i<len;i++)p(x+R(i*.52),y+i*s,1+R(4*(1-i/len)),1,col)
   }
   const blood='#e43b41'
   switch(index){
     case 0:tassel(6,3,blood);break
     case 1:for(let i=0;i<3;i++)p(16+i*3,-6+i,2,12-2*i,c);break
     case 2:p(22,-1,8,2,blood);p(31,1+sway,2,2,blood);break
     case 3:case 26:
       gem(12,0,index===3?c:blood)
       if(index===26)tassel(5,4,c)
       break
     case 4:case 11:
       if(index===11){
         for(let i=0;i<3;i++){p(5+i*3,5+i*2,4,4,c);p(6+i*3,6+i*2,2,2,ink)}
         tassel(13,10,blood)
       }else p(10,-2,6,5,ink)
       break
     case 5:gem(13,0,blood);break
     case 6:gem(14,0,blood);break
     case 7:p(16,-10,2,21,c);break
     case 8:gem(14,0,blood);p(13,-1,3,3,ink);break
     case 9:case 39:
       if(index===39)tassel(12,4,blood)
       else for(const s of [-1,1])tooth(16,8*s,s,7,c)
       break
     case 10:case 27:case 32:case 37:case 40:
       for(const s of [-1,1]){
         if(index===10)tooth(8,10*s,s,8,c)
         if(index===27)for(let j=0;j<3;j++)p(7+j*3,(9-j*2)*s,6,2,j===1?blood:white)
         if(index===32)gem(10,12*s,white)
         if(index===37)tooth(12,9*s,-s,8,c)
         if(index===40)gem(8,13*s,gold)
       }
       if(index===37)gem(18,0,blood)
       if(index===40)tassel(8,13,c)
       break
     case 12:case 46:
       if(index===46)for(let i=0;i<4;i++)p(13+i*3,i*2-1,1,5,white)
       else p(16,-2,9,2,c)
       break
     case 13:case 21:case 34:
       if(index===13)gem(13,0,blood)
       if(index===21)for(const s of [-1,1])tooth(9,8*s,s,9,white)
       if(index===34){p(8,-6,9,13,ink);p(16,-5,2,11,c)}
       break
     case 14:case 22:case 30:case 44:
       if(index===14)tassel(13,2,c)
       if(index===22)gem(13,7,gold)
       if(index===30)for(let j=0;j<3;j++)p(8+j*3,-5+j,2,9-j,c)
       if(index===44)for(const s of [-1,1])tooth(11,2*s,s,8,white)
       break
     case 15:p(8,-5,2,11,gold);break
     case 16:tassel(10,6,blood);break
     case 17:gem(10,0,blood);break
     case 18:for(const s of [-1,1])tooth(6,5*s,s,6,c);break
     case 19:gem(9,0,c);break
     case 20:tassel(5,4,blood);tassel(9,5,gold);break
     case 23:case 38:
       if(index===23)for(const s of [-1,1])p(26,6*s,8,2,white)
       else for(let j=0;j<3;j++)p(19+j*4,4,2,6+R(2*S(t*6+j)),c)
       break
     case 24:gem(18,0,c);break
     case 25:gem(15,0,white);break
     case 28:for(let i=0;i<5;i++)p(12+i*3,-5-R(S(i+t*8)*2),2,5,c);break
     case 29:p(11,-2,4,4,c);break
     case 31:case 45:case 48:
       if(index===31)for(let i=0;i<3;i++)p(16+4*i,-8+i,2,5,c)
       if(index===45)tooth(24,2,1,9,white)
       if(index===48){gem(23,-3,gold);tassel(13,4,c)}
       break
     case 33:for(const s of [-1,1])gem(16,9*s,'#ffaacb');break
     case 35:p(12,-1,23,2,white);tassel(8,1,blood);break
     case 36:case 43:
       for(const s of [-1,1])if(index===43)gem(19,7*s,c)
       else p(10,s*5,10,2,c)
       break
     case 41:for(let i=0;i<6;i++)p(7+i*3,-3,1,7,blood);break
     case 42:for(const s of [-1,1])p(11,10*s,14,3,c);break
     case 47:gem(17,0,blood);p(17,-2,1,5,ink);break
     case 49:p(11,-6,16,3,white);for(let i=0;i<4;i++)p(13+i*3,-6,1,3,blood);break
   }
 }
 // Grip space faces right. Freeze the flip at the start of a swing.
 window.gearColor=id=>light[id]||({fan:'#ffa4ce',spear:'#53cfda'})[id]||gold
 window.carryWeapon=function(g,id,t,x,y,angle,scale,motion={}){
   const index=id?.startsWith('boss')?+id.slice(4):-1
   const relic=window.bossArms[index],type=relic?.name.slice(-1)
   const gun=relic?.form||(['rifle','storm','crossbow'].includes(id)&&id)
   const bow=gun==='crossbow'||id==='star'
   const kick=motion.kick||0,beat=motion.beat||0
   const c=relic?.color||window.gearColor(id)
   g.save();g.translate(R(x),R(y));g.rotate(angle);g.scale(scale,scale)
   if(C(motion.facing??angle)<0)g.scale(1,-1)
   if(kick){
     g.translate(-R(kick*(bow?2:gun==='storm'?6:4)),0)
     g.rotate(-kick*(bow?.035:gun?.115:.06))
   }
   if(gun&&(!bow||!relic))window.drawGun(g,gun,0,0,0,t,relic?.color)
   else if(relic){
     g.save()
     g.fillStyle=ink;g.fillRect(0,-2,14,5)
     g.fillStyle=gold;g.fillRect(0,-1,14,2)
     g.translate(13,0);g.rotate(PI/2)
     if(type==='轮'||type==='钱')g.rotate(beat*PI)
     if(type==='扇')g.scale(.76+beat*.44,1)
     window.bossAspects.weaponArt(g,index,relic,t,kick,beat)
     g.restore()
     g.fillStyle=gold;g.fillRect(0,-1,4,3)
   }else{
     g.save()
     g.translate(id==='spear'?5:10,0)
     g.rotate(id==='fan'||id==='star'?PI/2:PI/4)
     window.gearGlyph(g,id,t)
     g.restore()
   }
   if(relic)heirTrim(g,index,c,t)
   if(kick){
     const tip=bow?(relic?27:id==='star'?22:29):gun?34:26
     const n=R(kick*10)
     if(bow){
       for(let i=-11;i<=11;i++){
         g.fillStyle=white;g.fillRect(R(12+(1-abs(i)/11)*(n-6)),i,1,1)
       }
       for(const side of [-1,1]){
         g.fillStyle=c;g.fillRect(tip-6,side*4,n,1)
       }
     }else if(gun){
       for(const side of [-1,1])for(let i=0;i<n;i++){
         g.fillStyle=c;g.fillRect(tip+i,side*R(i*.54)-1,2,2)
       }
       g.fillStyle=c;g.fillRect(tip,-2,n,5)
     }
     g.fillStyle=white;g.fillRect(tip,-1,n+2,2)
   }
   g.restore()
 }
 window.drawDrop=function(g,x,y,kind,t,age=1,rare=false){
   const px=brush(g),c=light[kind]||(kind.startsWith('boss')&&window.bossArms?.[+kind.slice(4)]?.color)||gold,rim=rare?gold:c
   const bounce=age<.28?12*S(PI*age/.28):age<.44?4*S(PI*(age-.28)/.16):0
   g.save();g.translate(R(x),R(y))
   px(-9,-1,19,3,'#05091899');px(-5,0,11,1,rim)
   glints(px,age,rim)
   g.translate(0,R(-13-bounce+S(3*t+x)*1.3))
   disc(px,0,0,11,rim+'28')
   if(rare){
     for(const d of [-1,1]){
       const u=(t*.72+d*.26+1)%1
       px(d*11,-11+u*18,1,4,gold);px(d*11-1,-10+u*18,3,1,white)
     }
   }
   icon(g,brush(g,.625),kind,t,c,.625)
   g.restore()
 }
 window.drawLootChest=function(g,x,y,t,opened,age=1){
   const px=brush(g),rim=opened?'#c28d52':gold
   g.save();g.translate(R(x),R(y))
   px(-16,-2,33,4,'#07091c99')
   const top=opened?-23:-18
   px(-13,top,27,9,ink);px(-10,top-2,21,3,ink)
   px(-11,top+1,23,6,opened?'#69313a':'#d74f30');px(-9,top,19,2,rim)
   for(const d of [-1,1])px(d*9-1,top+1,3,7,rim)
   if(opened){
     px(-13,-16,27,8,ink);px(-10,-17,21,2,rim)
     px(-9,-14,19,3,'#391f31');glints(px,age,gold)
   }
   px(-14,-11,29,12,ink);px(-12,-9,25,8,opened?'#80302e':'#ad362e')
   px(-12,-9,25,2,rim);px(-12,-3,25,1,'#632336')
   for(const d of [-1,1]){
     px(d*10-1,-9,3,8,rim);px(d*10,-5,1,2,white)
   }
   if(!opened){
     px(-4,-12,9,9,ink);px(-3,-11,7,7,rim);px(-1,-9,3,2,ink);px(0,-8,1,3,ink)
     px(-12,-11,25,1,white)
     const h=R(3*S(4*t))
     if(h>0){px(8-h,-18,h*2+1,1,white);px(8,-18-h,1,h*2+1,white)}
   }
   g.restore()
 }
})()
