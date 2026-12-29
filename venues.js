// Architectural footprints. The same three rectangles define physics,
// spawn exclusion, the walkable floor and the clipping path for attacks.
;(()=>{
const {round:R,sin:S,cos:C,abs:A,PI}=Math
const themes={
 bridge:[26],theatre:[25],wharf:[1,14,15,30,34,37,44,47],
 banquet:[20,21,29],grave:[9,24,45],archive:[22,31,36,49]
}
const types=new Map()
for(const [type,ids] of Object.entries(themes))for(const id of ids)types.set(id,type)
function create(id,f,kind,doors){
 const type=types.get(id)
 if(!type)return
 const boss=!f,bridge=type==='bridge',opera=type==='theatre'
 const {l,r,t,b}=f||{l:13,r:467,t:50,b:253}
 const size=kind==='trap'?-9:kind==='elite'?13:kind==='armory'?6:0
 const lane=bridge?72:opera?80:type==='wharf'?86:type==='archive'?74:97
 const half=boss?(bridge?66:opera?85:78):Math.min(lane+size,(b-t)/2-24)
 const top=opera?t:151-half,bottom=opera?Math.min(b-30,151+(boss?36:31+size)):151+half
 const aisle=boss?70:Math.min(155,100+size+(id%3)*13)
 const north=bridge&&doors?.U==null?0:aisle,south=bridge&&doors?.D==null?0:aisle
 const spans=[[l,top,r,bottom]]
 if(north&&top>t)spans.push([240-north,t,240+north,top])
 if(south)spans.push([240-south,bottom,240+south,b])
 function outside(x,y,pad=0){
   return x<l+pad||x>r-pad||y<t+pad||y>b-pad||
    y<top+pad&&top>t&&(!north||A(x-240)>north-pad)||
    y>bottom-pad&&(!south||A(x-240)>south-pad)
 }
 function clip(g){
   g.beginPath()
   for(const [x,y,X,Y] of spans)g.rect(x,y,X-x,Y-y)
   g.clip()
 }
 // The two concave corners of an aisle are the only possible detour.
 function turn(a,p){
   for(const d of [-1,1]){
     const y=d<0?top:bottom,w=d<0?north:south
     if(!w||d<0&&top===t)continue
     const inWing=o=>(o.y-y)*d>0
     if(inWing(a)===inWing(p))continue
     const side=inWing(a)?p:a
     if(A(side.x-240)>w-10)return {x:240+Math.sign(side.x-240)*(w-16),y:y-d*16}
   }
 }
 return {type,id,kind,boss,l,r,t,b,top,bottom,north,south,outside,clip,turn,spans,scripted:bridge||opera}
}
// Each beat acquires position only on its own wind-up. The red footprints
// are also the hit test; no hidden danger in the audience or below the bridge.
window.venueBeat=function(a,p,m){
 const v=a.venue,bridge=v.type==='bridge'
 const i=(a.beats||0)%3
 a.beats=(a.beats||0)+1
 const lane=(x,y,h,w)=>({x,y,h,w})
 const disk=(x,y,r,inner=0)=>({x,y,r,inner})
 // Third beat is the heavy finish, even if a dash follows it.
 m.finisher=i===2
 m.intercept=m.finisher
 if(m.finisher)m.punish=1.04
 m.wind=(a.rage?.76:.96)+(i===2?.15:0)
 if(bridge){
   const step=(v.r-v.l-14)/48
   const x=v.l+7+R((p.x-v.l-7)/step)*step
   m.cueText=['四十八 · 横移避开断板','五十 · 上下避开拖索','四十九 · 躲进青线之间'][i]
   if(i===0)m.zones=[lane(x,151,PI/2,23),lane(x+(x<240?84:-84),151,PI/2,16)]
   if(i===1)m.zones=[lane(240,p.y,0,19),lane(240,p.y+(p.y<151?65:-65),0,10)]
   if(i===2){
     const gap=Math.max(60,Math.min(420,x+(p.x<240?66:-66)))
     m.gap=gap
     m.zones=[lane((v.l+gap-35)/2,151,PI/2,(gap-35-v.l)/2),
       lane((v.r+gap+35)/2,151,PI/2,(v.r-gap-35)/2)]
   }
 }else{
   m.cueText=['点戏 · 走出追光','喝彩 · 避开座席声浪','谢幕 · 从帷幕间穿过'][i]
   if(i===0)m.zones=[disk(p.x,p.y,46),disk(480-p.x,p.y,28)]
   if(i===1)m.zones=[-1,1].map(d=>{
     const x=240+d*(v.south+47)
     return lane(x,v.bottom+12,Math.atan2(p.y-v.bottom-12,p.x-x),13)
   })
   if(i===2)m.zones=[...[43,164,316,437].map(x=>lane(x,151,PI/2,38)),lane(240,130,0,16)]
 }
}
// The first phase transition of the other venues draws attacks from the
// riverbanks, archive aisles, banquet tables or graves.
window.venueCrossfire=function(a,p,m){
 const v=a.venue,second=m.chain.length===1
 const lane=(x,y,h,w)=>({x,y,h,w})
 const disk=(x,y,r)=>({x,y,r,inner:0})
 const pair=f=>[-1,1].map(f)
 const side=p.y<151?-1:1
 m.wind=second?.86:1.05
 if(v.type==='wharf'){
   m.cueText=second?'回潮 · 上下避开浪头':'引渡 · 躲开两岸牵索'
   m.zones=second?[lane(240,p.y,0,21)]:pair(d=>{
     const x=240+d*(v.north+23),y=d<0?v.top:v.bottom
     return lane(x,y,Math.atan2(p.y-y,p.x-x),11)
   })
 }else if(v.type==='archive'){
   m.cueText=second?'横批 · 躲开墨线':'封条 · 穿过书架间隙'
   m.zones=second?[lane(p.x,p.y,side*.38,13),lane(p.x,p.y,-side*.38,13)]:
     [-2,-1,0,1,2].map(i=>lane(p.x+i*76,151,PI/2,12))
 }else if(v.type==='grave'){
   m.cueText=second?'出土 · 远离脚下':'点坟 · 离开墓列'
   m.zones=second?[disk(p.x,p.y,47)]:
     [-2,-1,0,1,2].map(i=>disk(p.x+i*73,p.y+side*(i%2)*30,27))
 }else{
   m.cueText=second?'撤席 · 让开中路':'入席 · 避开两侧长桌'
   m.zones=second?[lane(240,151,PI/2,55)]:pair(d=>lane(240+d*132,151,PI/2,63))
 }
}
window.drawVenueBeat=function(g,m,k){
 const {p,bar,line,glow}=tools(g)
 const z=m.zones[0]
 if(m.gap){
   for(const side of [-1,1])for(let j=90;j<=211;j+=10)
     p(m.gap+side*30,j,2,6,'#a4fff3')
 }else if(z.r){
   for(let j=0;j<16;j++)bar(z.x,z.y+j-8,Math.sqrt(j*(16-j))*4,1,'#ffcf8045')
   for(const d of [-1,1])line(240+d*6,45,z.x+d*40,z.y,'#ffce7888')
 }else for(const q of m.zones){
   const x=q.x,y=q.y
   if(y>187){
     glow(x,181,25,'#ff4545')
     for(let j=0;j<6;j++){
       const f=(k+j/6)%1
       bar(x+C(q.h)*f*200,y+S(q.h)*f*200,2,2,light)
     }
   }else if(q.h===0){
     for(let j=0;j<24;j++)p(j*21+R(k*21),y-2,9,4,'#ffca82')
   }else if(q.w===38){
     for(let j=-34;j<=34;j+=8){
       const h=R(20+k*102+6*S(j))
       p(x+j,50,4,h,'#940d3e8a')
       bar(x+j,50+h,2,2,'#ffcd88')
     }
   }else if(q.w<40){
     for(let j=0;j<14;j++)line(x+(j%2?5:-5),85+j*10,x+(j%2?-5:5),95+j*10,light)
   }
 }
}
window.makeVenue=create
window.fitVenue=function(room){
 const f=room.floor
 if(!f)return
 const v=create(room.scene.id,f,room.kind,room.doors)
 if(!v)return
 f.venue=v;f.outside=v.outside
 // The furniture now belongs to the galleries beyond the fight floor.
 f.walls=room.layout=[]
 f.wind=f.wind.filter(o=>!v.outside(o.x,o.y,21))
 if(!f.wind.length&&['guard','elite','bless','secret'].includes(room.kind))
   f.wind=[{x:130,y:151},{x:350,y:151}]
}
const cache=new WeakMap()
const night='#090e1e',brass='#ce8647',light='#ffe0a1'
function tools(g){
 function p(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function bar(x,y,r,h,c){p(x-r,y,2*r+1,h,c)}
 function line(x,y,X,Y,c){
   const n=Math.max(1,A(X-x),A(Y-y))
   for(let i=0;i<=n;i++)p(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c)
 }
 function glow(x,y,r,c){
   const grad=g.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,c+'b0');grad.addColorStop(1,c+'00')
   p(x-r,y-r,2*r,2*r,grad)
 }
 return {p,bar,line,glow}
}
function bake(v){
 const {l,r,t,b,top,bottom,north,south,type,boss}=v
 const sheet=document.createElement('canvas')
 const x0=l-80,y0=t-90
 sheet.width=r-l+160;sheet.height=b-t+180
 const g=sheet.getContext('2d')
 g.translate(-x0,-y0)
 const {p,bar,line,glow}=tools(g)
 const water=type==='bridge'||type==='wharf',opera=type==='theatre',grave=type==='grave',archive=type==='archive'
 const wood=water?'#50404a':grave?'#383343':archive?'#51352e':'#713535'
 let seed=v.id*3987+109
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 p(x0,y0,sheet.width,sheet.height,water?'#09162b':'#100d1a')
 if(water){
   for(let j=0;j<sheet.height;j++){
     const y=y0+j
     for(let k=0;k<5;k++)p(x0+rand(sheet.width),y,5+rand(45),1,['#123250','#102942','#1c4357','#070f22'][rand(4)])
     const x=350+S(y*.24)*11+rand(19)
     bar(x,y,rand(33),1,j%3?'#47778160':'#99cad078')
   }
   for(let j=0;j<35;j++){
     const x=l+rand(r-l),y=y0+rand(sheet.height)
     for(let i=0;i<15;i++)bar(x,y+i,R(3+S(i*.21)*10),1,i<3?'#233d56':'#070e1b')
   }
 }
 g.save();v.clip(g)
 p(l,t,r-l,b-t,night)
 for(const [x,y,X,Y] of v.spans){
   const vertical=y!==top
   const len=vertical?Y-y:X-x,w=vertical?X-x:Y-y
   g.save();g.translate(x,y)
   if(vertical)g.transform(0,1,1,0,0,0)
   const step=type==='bridge'?(v.kind==='trap'?12:17):type==='wharf'?28:24
   for(let j=0;j<len;j+=step){
     const a=rand(4)
     p(j,0,step-1,w,wood);p(j,0,step-1,w,['#140d205e','#2b193a73','#0b102065','#35163055'][a])
     p(j,0,1,w,'#c38a6945')
     for(let q=0;q<12;q++)p(j+rand(step),rand(w),1,rand(32),rand(2)?'#080f2042':'#e1935833')
     if(type==='bridge'){
       const notch=rand(26)+6
       for(let i=0;i<notch;i++)p(j,(j%2?i:w-i-1),R((notch-i)*.24),1,'#141027')
       if(rand(3)===0)line(j+4,16,j+6,42,'#d9956050')
     }
     for(let k=7;k<w;k+=w-14){p(j+5,k,3,3,night);p(j+5,k,2,1,brass)}
   }
   g.restore()
 }
 if(!water){
   const width=opera?144:archive?39:grave?51:62
   p(240-width,t,width*2,b-t,archive?'#3e2433':grave?'#302935':'#781a32')
   for(const d of [-1,1]){
     p(240+d*(width-5),t,2,b-t,brass)
     for(let i=t;i<b;i+=10)bar(240+d*(width-10),i,1,2,'#d78d5577')
   }
   for(let i=0;i<90;i++){
     const a=i*PI/45
     for(const z of [26,32,40+5*C(a*8)])p(240+C(a)*z,137+S(a)*z*.7,2,1,'#e9a66673')
   }
   if(opera){
     for(const d of [-1,1])for(let j=0;j<3;j++){
       const x=240+d*(114+j*11)
       p(x,top,2,bottom-top,brass+'75')
       for(let y=top+7;y<bottom;y+=16)bar(x,y,2,2,brass)
     }
     for(let j=0;j<8;j++){
       const a=j*PI/4
       for(let k=0;k<26;k++){
         const h=a+.22*S(k*PI/13),r=14+8*C(k*PI/13)
         bar(240+r*C(h),137+r*S(h)*.7,1,1,'#ffbe6d8a')
       }
     }
   }
 }
 g.restore()
 if(type==='wharf'){
   for(const sign of [-1,1]){
     const x=240+sign*(north+23)
     bar(x,top-10,5,22,night);bar(x,top-12,4,3,brass)
     for(let j=0;j<3;j++)bar(x,top-5+j*3,6,1,light)
     line(x,top-4,x+sign*58,top-22,brass)
   }
 }
 function rail(x,X,y,side){
   if(X<=x)return
   p(x,y-4,X-x,6,night);p(x,y-4,X-x,2,brass)
   for(let j=x+7;j<X;j+=34){
     bar(j,y-10,2,14,night);bar(j,y-10,2,2,brass)
     if(j+34>=X)continue
     for(let q=0;q<34;q++){
       const h=y-8+R(4*S(PI*q/34))
       p(j+q,h,1,2,'#0a0b15');p(j+q,h,1,1,'#bc8052')
     }
     if(side&&rand(3)===0){p(j,y+2,1,19,'#925140');bar(j,y+19,3,6,'#9c2130');p(j,y+20,1,3,light)}
   }
 }
 for(const d of [-1,1]){
   const x=d<0?l:240+south,X=d<0?240-south:r
   if(top>t)rail(d<0?l:240+north,d<0?240-north:r,top,false)
   rail(x,X,bottom,true)
   for(const [y,Y,w] of [[t,top,north],[bottom,b,south]]){
     if(!w)continue
     p(240+w*d-2,y,4,Y-y,night);p(240+w*d,y,1,Y-y,brass)
   }
 }
 if(opera){
   // Raised apron and three wide steps down to the audience aisle.
   const apron=bottom-22
   p(l,apron,r-l,22,'#240f20')
   for(let j=0;j<3;j++){
     const y=apron+j*7
     p(l,y,r-l,1,'#a14937');bar(240,y,86+j*7,6,'#65303b')
     bar(240,y,86+j*7,1,brass)
   }
   const beam=boss?top:Math.max(top,60)
   for(const d of [-1,1]){
     const X=240+d*155
     bar(X,beam-38,7,71,'#3f1327');bar(X-2,beam-38,3,71,'#992233')
     for(const y of [beam-10,beam+22,beam+28])bar(X,y,9,3,brass)
     for(let j=0;j<122;j++){
       const x=240+d*(55+j),h=R(19+25*S(j*.024)+6*S(j*.16))
       p(x,beam-28,1,h,j%14<7?'#99182d':'#691125')
       p(x,beam-29+h,1,2,brass)
       if(j%8===0)p(x,beam-27+h,1,6,brass)
     }
     glow(X-d*15,beam+14,28,'#ff6a27')
     bar(X-d*15,beam+7,5,15,'#df4026');bar(X-d*15,beam+8,2,12,'#ffbd57')
     if(v.kind==='guard'||v.kind==='elite'||boss){
       for(let i=0;i<3;i++){
         const x=X+d*(13+i*17)
         bar(x,beam-24,6,61,'#230f21')
         for(let y=beam-24;y<beam+35;y+=8){
           line(x-6,y,x+6,y+8,'#904538')
           line(x+6,y,x-6,y+8,'#904538')
         }
       }
     }
   }
 }
 if(!water){
   for(const d of [-1,1])for(const [Y,end,w] of [[t-12,top-15,north],[bottom+15,b+42,south]]){
     for(let y=Y;y<end;y+=28)for(let j=w+18;j<(r-l)/2+32;j+=29){
       const x=240+j*d
       if(grave){
         bar(x,y-16,9,22,'#343143');bar(x,y-18,7,2,'#777482');bar(x,y-13,2,10,night);bar(x,y+5,12,3,'#514658')
       }else if(archive){
         bar(x,y-18,14,26,'#180f1a')
         for(let n=0;n<9;n++)bar(x-11+n*3,y-15+rand(5),1,16,['#ca8e55','#58465b','#827258'][rand(3)])
         bar(x,y+3,14,3,wood);bar(x,y+3,14,1,brass)
       }else{
         bar(x,y,13,9,'#371729');bar(x,y,13,1,brass)
         bar(x,y-10,7,12,'#5b1e30');bar(x,y-11,7,1,'#af493d')
         if(!opera){bar(x,y-5,12,6,'#972238');bar(x,y-6,5,3,light)}
       }
     }
   }
 }
 return {sheet,x0,y0}
}
window.paintVenue=function(g,v,time,room){
 if(!cache.has(v))cache.set(v,bake(v))
 const {sheet,x0,y0}=cache.get(v)
 g.drawImage(sheet,x0,y0)
 const {l,r,t,b,top,bottom,north,south,type}=v
 const {p,bar,line,glow}=tools(g)
 if(type==='bridge'||type==='wharf'){
   for(let i=0;i<110;i++){
     const x=l-30+(time*23+i*193)%(r-l+60),y=t-58+i*131%(b-t+128)
     if(!v.outside(x,y,-17))continue
     bar(x,y,6+R(4*S(time+i)),1,'#95f6ff50')
   }
   for(let i=0;i<7;i++){
     const x=240+(i%2?-1:1)*(88+i*20),y=(i%3?bottom+27:top-32)+S(time*2+i)*4
     if(!v.outside(x,y,-9))continue
     glow(x,y,17,'#3bbcbd');bar(x,y-3,4,8,'#90bdb5');bar(x,y+4,3,2,'#407379')
     for(const d of [-1,1])p(x+2*d-1,y,2,2,night)
     bar(x,y+7,10+R(4*C(time*3+i)),1,'#5fb8c7')
   }
   if(type==='bridge'){
     // Shredded paper streamers tied to the rail, with the bridge number
     // notched into the deck below them.
     for(let x=l+41;x<r;x+=102){
       if(A(x-240)<north+9)continue
       const h=15+R(3*S(time*2+x))
       bar(x,top-26,2,27,night)
       bar(x,top-27,3,2,brass)
       for(let j=0;j<h;j++){
         const X=x+5+R(2*S(time*3+j*.32+x))
         bar(X,top-23+j,2,1,'#e1bc80')
         if(j%3)p(X,top-23+j,1,1,'#923136')
       }
       line(x,top-24,x+8,top-24,brass)
     }
     for(let j=0;j<49;j++){
       const x=l+7+j*(r-l-14)/48
       bar(x,top+13,j%7===6?2:1,j%7===6?5:2,j===48?'#ff4242':'#e1b37d')
     }
   }
 }else if(type==='theatre'){
   for(const d of [-1,1])for(let y=bottom+15;y<b+42;y+=28)for(let j=south+18;j<(r-l)/2+32;j+=29){
     const x=240+j*d
     if(j===south+47&&y===bottom+15&&d===1)continue
     const clap=R(4+3*S(time*7+j+y*.1))
     bar(x,y-8,5,10,'#241428')
     bar(x,y-14,5,7,'#dfbf91');bar(x,y-7,3,3,light)
     for(const s of [-1,1]){
       p(x+s*2-1,y-12,2,3,night)
       line(x+6*s,y,x+clap*s,y-6,'#ad8b73')
       bar(x+clap*s,y-6,1,2,light)
     }
   }
   const x=240+S(time*.84)*93
   glow(x,122,67,'#ffbe5a')
   for(let j=0;j<15;j++)bar(x,125+j,Math.sqrt(j*(15-j))*4,1,'#ffde9254')
 }else{
   for(let j=0;j<23;j++){
     const x=l+(j*143+time*13)%(r-l),y=t+(j*83+time*16)%(b-t)
     p(x,y,3,5,type==='grave'?'#70c5b185':type==='archive'?'#edbe7a89':'#ed4d5889')
   }
 }
 if(!v.scripted)window.paintVenueProps(g,v,time)
 if(room)for(const key in room.doors){
   const [x,y]=room.floor.exits[key],vertical='UD'.includes(key)
   bar(x,y-(vertical?2:34),vertical?57:2,vertical?4:68,'#d49856')
 }
}
})()
