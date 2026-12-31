;(()=>{
const {PI,sin,cos,min,max,round,abs}=Math,T=PI*2
const ink='#0c091b',paper='#fff1ca',gold='#edb363',red='#ec3845'
// Stable atlas order. Each token identifies a silhouette, count and awakening.
const rows=`
gate3千户同叩 tide4冰河夜渡 paper5三千纸身 blade3竹影借形 scale4命秤倒悬
eye3梦里开眼 mirror4镜花千面 bell3裂钟回响 sun8黑日临渊 tomb3负山起棺
tail5九尾披雪 flame4熔骨焚契 blade5催命风轮 tomb5万户黄沙 paper3冥河来信
mirror3倒影分魂 hand5千手镇狱 sun6吞光巨口 bolt3雷牙逐魄 dragon5烛照九天
silk4八抬鬼轿 eye2百岁阴席 gate4第七间房 paper4纸亲开面 tomb4空坟点兵
fan6满堂喝彩 tide3断桥余步 mirror5丹青换骨 flame3万愿焚身 scale3半斤人心
dragon3逆水化龙 paper6昨日回邮 fan4六月飞灰 tree4百子垂枝 tide5沉月出水
silk6寿衣合缝 paper7墨海除名 gate2枕上迁城 flame5红烛垂泪 blade4雾关铁骑
bell4无声回谷 hand3第六枚印 bell2千城同震 hand4倒悬法界 tide2白骨为舟
tomb2千棺出行 blade2断影成双 eye5百目齐开 gate5三叩天关 scroll5山河入卷`
const sigils='门桥面剪秤眼画铃环碑轿井马屋信月掌眼骨烛'
const colors='ffae53 86eafa ff7640 85f1a0 ffd461 cb86ff ff9cda ffc46c ff5051 d4df9b a4dcff ff7546 8affd3 ffd274 64edcc 95baff ffbd77 da76ff 76c7ff ff7655'.split(' ')
const forms=rows.trim().split(/\s+/).map((row,id)=>{
 const [,kind,n,title]=row.match(/^([a-z]+)(\d)(.+)$/),d=window.caseDesigns[id-20]
 const end=window.nightCases[id].end.split(/[。！]/)[0]
 return {title,end,kind,sigil:d?.sigil||sigils[id],color:d?.color||'#'+colors[id],n:Number(n),id}
})
const sat=x=>min(1,max(0,x))
function line(g,c,w,...v){
 g.beginPath();g.moveTo(v[0],v[1])
 for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else{g.fillStyle=c;g.fill()}
}
function ring(g,x,y,r,c,w=1,start=0,end=T){
 g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function stamp(g,f,x,y,k=1){
 g.save();g.translate(round(x),round(y));g.scale(k,k)
 window.paintCaseMark(g,f,0,0);g.restore()
}
function disc(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()}

function wing(g,f,t,side){
 const {kind,n,color:c}=f
 for(let i=n-1;i>=0;i--){
   const v=i/max(1,n-1),q=sin(i*1.7+t*2+side),x=20+v*18,y=-19+v*37
   g.save()
   switch(kind){
   case 'gate':
    g.translate(13+i*6,-16+i*3+q)
    box(g,-2,0,6,34,ink);box(g,0,0,2,32,c);box(g,-3,-3,8,4,gold)
    line(g,ink,0,-7,0,1,-8,8,0);line(g,c,1,-7,0,1,-8,8,0)
    ring(g,1,9,3,paper);break
   case 'tide':case 'tail':case 'flame':case 'silk':{
    const tail=kind==='tail',silk=kind==='silk',fire=kind==='flame'
    const X=17+v*23+q*3,Y=(fire?-28+v*22:-25+v*40)+sin(t*3+side)*2
    g.beginPath();g.moveTo(4,16)
    g.bezierCurveTo(23,16,12+v*24,Y+15,X,Y)
    g.bezierCurveTo(X+(tail?13:6),Y+15,28,23,4,16)
    g.fillStyle=tail?'#546785':silk?'#871435':fire?'#ad2e25':'#1b5369';g.fill()
    g.strokeStyle=c;g.lineWidth=1.3;g.stroke()
    if(silk){line(g,gold,1,X,Y,X+q*4,Y+13);box(g,X+q*4-1,Y+12,3,5,c)}
    else if(!tail&&!fire){ring(g,X+3,Y+4,5,c,2,PI*.75,PI*2.7);box(g,X-1,Y,3,2,paper)}
    else line(g,paper,0,X,Y,X+4,Y+7,X+2,Y+11)
    break
   }
   case 'paper':case 'mirror':case 'fan':case 'blade':
    g.rotate(-.95+1.68*v+q*.08)
    if(kind==='mirror'){
      line(g,ink,0,17,0,28,-7,38,0,28,7);line(g,c,1.5,17,0,28,-7,38,0,28,7,17,0)
      line(g,paper,0,22,0,29,-5,26,2)
    }else if(kind==='paper'){
      g.translate(27+q*4,0);g.rotate(.5+q*.2)
      box(g,-5,-9,10,18,ink);box(g,-4,-8,8,16,paper)
      box(g,-3,-7,6,2,red);box(g,-1,-4,2,9,red);box(g,-3,0,6,1,red)
    }else{
      const fan=kind==='fan',r=fan?37:34+5*cos(i*3)
      line(g,ink,0,5,0,r-5,-6,r+2,0,r-5,6)
      line(g,fan?c+'bd':c,0,6,0,r-5,-4,r,0,r-6,4)
      line(g,paper,1,9,0,r,0)
      if(fan)ring(g,0,0,32,gold,2,-.2,.2)
    }break
   case 'hand':
    g.rotate(-1.18+2.1*v+.1*q)
    line(g,ink,8,5,0,23,0,30,-5);line(g,c,4,5,0,23,0,30,-5)
    box(g,27,-8,8,8,ink);box(g,28,-7,6,6,gold)
    for(let k=0;k<4;k++)box(g,27+2*k,-12+abs(k-1),1,6,paper)
    box(g,29,-6,3,3,red);break
   case 'tomb':
    g.translate(15+i*6,18);g.rotate(.1+i*.15)
    box(g,-5,-38,11,39,ink);box(g,-4,-37,9,36,'#3b303e')
    box(g,-3,-36,1,33,c);box(g,3,-36,1,33,gold)
    box(g,-2,-32,5,10,paper);box(g,0,-31,1,7,red)
    line(g,c,1,-4,-19,4,-12,-4,-5);break
   case 'bell':case 'scale':case 'tree':{
    const X=16+i*7,Y=-18+v*7+q
    line(g,ink,4,4,0,X,Y,X+3,Y-5);line(g,kind==='tree'?c:gold,2,4,0,X,Y,X+3,Y-5)
    const b=Y+10+v*12+q
    line(g,c,1,X,Y,X+q*2,b);g.translate(X+q*2,b)
    if(kind==='tree'){box(g,-2,-4,5,8,red);box(g,0,-2,1,9,gold);line(g,c,2,-4,-17,1,-19,4,-23)}
    else if(kind==='scale'){line(g,gold,1,-5,0,0,-6,5,0);line(g,c,0,-6,0,6,0,3,3,-3,3)}
    else{box(g,-4,-4,8,8,ink);box(g,-3,-3,6,6,gold);box(g,-5,2,10,2,c);box(g,-1,4,2,3,paper)}
    break
   }
   case 'eye':{
    const X=21+10*sin(v*PI),h=1+4*abs(q)
    line(g,ink,0,X-9,y,X,y-h-2,X+9,y,X,y+h+2)
    line(g,paper,0,X-7,y,X,y-h,X+7,y,X,y+h)
    disc(g,X,y,h*.8,c);box(g,X-1,y-h*.7,2,h*1.4,ink);break
   }
   case 'bolt':line(g,c,3,7,7,x-1,y+5,x-8,y+5,x+6,y-12);line(g,paper,1,7,7,x-1,y+5,x-8,y+5,x+6,y-12);break
   case 'sun':
    g.rotate(-1.55+3.1*v+sin(t)*.12)
    line(g,c,0,22,-3,31+4*q,-2,41+q*4,4,27,1);break
   case 'dragon':
    g.translate(16+i*5+q*3,10-i*8)
    disc(g,0,0,7,ink);ring(g,0,0,6,c,2);line(g,gold,0,0,-6,5,-13,4,-4)
    if(i===n-1){
      line(g,ink,9,0,0,8,3,14,2);line(g,c,6,0,0,8,3,14,2)
      box(g,1,-3,5,3,paper);box(g,3,-3,1,3,red)
      line(g,gold,2,0,-4,-2,-10,3,-14);line(g,gold,1,-2,-10,-7,-13)
      line(g,paper,1,11,4,17,8,20,5)
    }
    break
   case 'scroll':
    g.translate(14+i*6,0);g.rotate(.1*q)
    box(g,-3,-19+q*3,7,36,ink);box(g,-2,-18+q*3,5,33,paper)
    for(let k=0;k<7;k++)box(g,-1,-15+k*4+q*3,1+(k+i)%3,2,k===5?red:ink)
    box(g,-3,15+q*3,7,2,gold);break
   }
   g.restore()
 }
}
function mantle(g,f,t,power){
 const c=f.color
 g.save();g.scale(power,power)
 window.combatInk.halo(g,0,0,47,c)
 if(['sun','eye','hand'].includes(f.kind)){
   disc(g,0,-6,26,ink);ring(g,0,-6,26,c,2);ring(g,0,-6,23,gold)
 }
 for(const s of [-1,1]){
   g.save();g.scale(s,1);wing(g,f,t,s);g.restore()
 }
 g.restore()
}
function regalia(g,a,t){
 const f=a.formArt
 if(!f)return
 if(!a.rage){
   if(a.strike?.beat||a.taboo)return
   const x=a.x+(cos(a.angle)>0?-1:1)*19,y=a.y-24+sin(t*3)*2
   line(g,gold,1,a.x,a.y-17,x,y,x,y+12)
   box(g,x-1,y+9,3,5,red)
   disc(g,x,y,8,ink);ring(g,x,y,7,f.color)
   stamp(g,f,x,y)
   return
 }
 const k=a.shift?sat(1-a.shift/.48):1
 if(k<=0)return
 g.save();g.translate(a.x,a.y-21)
 g.globalAlpha*=a.strike||a.fury||a.taboo ? .58 : .91
 mantle(g,f,t,k*(.97+.03*sin(t*4)+.13*(a.wind||0)))
 g.restore()
}
// Preserve the pink hostile core and the cyan parry cue. Tails always trail
// behind the projectile, so its leading edge stays at the hit position.
function trail(g,f,x,y,h,t){
 const c=f.color
 g.save();g.translate(x,y);g.rotate(h)
 if(['dragon','tide','tail','silk','flame'].includes(f.kind)){
   for(const s of [-1,1]){
     const v=sin(t*18+x*.07+s)*3
     g.beginPath();g.moveTo(-2,3*s)
     g.quadraticCurveTo(-9,5*s+v,-19,v)
     g.lineTo(-4,0);g.fillStyle=c+'ab';g.fill()
   }
 }else if(['mirror','blade','bolt','fan','sun'].includes(f.kind)){
   line(g,c,0,-2,-3,-18,0,-2,3)
   line(g,paper,1,-4,0,-12,0)
 }else if(['paper','gate','scroll','tomb'].includes(f.kind)){
   g.rotate(sin(t*14+y)*.2)
   box(g,-14,-2,11,5,c);box(g,-12,0,7,1,ink);box(g,-10,-1,1,3,red)
 }else{
   ring(g,-6,0,4,c,1,1.3,5);ring(g,-10,0,3,c+'ab',1,1.5,4.8)
 }
 g.restore()
}
// The landing ring and the .48 s relocation are shared by every entrance.
function shiftStyle(f){
 if(['tail','dragon','fan','paper','bolt'].includes(f.kind))return '凌空'
 if(['tomb','gate','hand','tree'].includes(f.kind))return '遁地'
 if(['mirror','eye','silk','scroll'].includes(f.kind))return '分影'
 if(['blade','sun','flame'].includes(f.kind))return '掠火'
 return '回旋'
}
// Keep the destination fixed throughout the tell, including when the player dodges.
const shifts={
 '凌空':{tip:'飞往远侧高处，拉开距离。',tone:[380,940,.15,'sine']},
 '遁地':{tip:'在你身侧破土，留意地面的落点。',tone:[150,48,.23,'triangle']},
 '分影':{tip:'沿场地中心对映换位，认准光环里的真身。',tone:[810,320,.19,'sine']},
 '掠火':{tip:'横穿战场，落在对侧同一高度。',tone:[270,92,.12,'sawtooth']},
 '回旋':{tip:'绕到对角，向场地中央留出退路。',tone:[180,480,.16,'triangle']}
}
function shiftPoint(f,p){
 const side=p.x<240?1:-1
 switch(shiftStyle(f)){
   case '凌空':return [240+side*154,88]
   case '遁地':return [p.x+side*94,min(216,max(86,p.y))]
   case '分影':return [240+side*min(168,max(60,abs(p.x-240))),min(216,max(86,302-p.y))]
   case '掠火':return [240+side*138,min(212,max(90,p.y))]
   default:return [240+side*150,p.y<146?180:100]
 }
}
function shift(g,a){
 const f=a.formArt,c=f.color,d=a.dest||a,k=1-a.shift/.91
 const p=sat(k/.473),q=sat(1-a.shift/.48)
 const X=a.depart.x,Y=a.depart.y-16,x=d.x,y=d.y-16
 const style=shiftStyle(f),lift=min(68,max(0,min(Y,y)-38))
 const count=12+f.n
 if(style==='遁地'){
   for(const [cx,cy,z] of [[X,Y+16,p],[x,y+16,1-q]]){
     const fade=sin(PI*z)
     if(fade<.01)continue
     g.save();g.translate(cx,cy);g.scale(1,.34)
     disc(g,0,0,30*fade,ink);ring(g,0,0,31*fade,c,2)
     g.restore()
     for(let i=-3;i<=3;i++){
       const h=(20-abs(i)*4)*fade
       box(g,cx+i*7,cy-h,4,h,ink);box(g,cx+i*7,cy-h,2,3,c)
     }
   }
 }
 g.save();g.translate(x,d.y);g.scale(1,.44)
 disc(g,0,0,30,ink+'bc')
 ring(g,0,0,29,c,2);ring(g,0,0,24,paper)
 for(let i=0;i<12;i++){
   g.rotate(PI/6);box(g,25,-1,7,2,c)
 }
 g.restore()
 for(let i=0;i<count;i++){
   const h=i*2.4,v=sat(k*1.78-i*.022),w=v*v*(3-2*v)
   const arch=sin(v*PI),r=(1-v)*18+arch*34
   let u=X+(x-X)*w,z=Y+(y-Y)*w
   if(style==='凌空'){
     z-=lift*arch;u+=cos(h)*r*.52
   }else if(style==='遁地'){
     z+=15;u+=cos(h)*r*.32
     if(i%2)continue
   }else if(style==='分影'){
     z+=arch*(i%3-1)*42;u+=sin(h)*arch*16
   }else if(style==='掠火'){
     z+=arch*(i%2?9:-9);u+=(x-X)*arch*.14
     line(g,c+'92',2,u,z,u-(x-X)*.13,z-(y-Y)*.13)
   }else{
     u+=cos(h+k*3)*r;z+=sin(h+k*3)*r
   }
   line(g,c+'bf',1,u,z,u-(x-X)*.045*sin(v*PI),z-(y-Y)*.045*sin(v*PI)-3)
   if(i%4===0&&v<.9)stamp(g,f,u,z,.75)
   else box(g,u,z,2,2,paper)
 }
 g.save();g.translate(x,y)
 window.combatInk.halo(g,0,0,38+q*30,c)
 if(q<.52)stamp(g,f,0,0,1+p)
 if(q>0){
   const r=16+54*q
   g.globalAlpha=1-q
   for(let i=0;i<9;i++){
     g.rotate(T/9);line(g,c,0,7,-1,r,-2,r+7,0,r,2)
     ring(g,0,0,r,paper,1.5,0,.48)
   }
 }
 g.restore()
}
const duration=1.95
function release(g,a,age){
 const f=a.formArt,c=f.color,k=sat(age/duration),cut=sat((k-.18)/.49)
 const sink=['tide','dragon','scale','bell'].includes(f.kind)
 const fold=['gate','scroll','tomb','paper','fan'].includes(f.kind)
 const rise=['flame','tail','silk','tree'].includes(f.kind)
 const collapse=sat((k-.4)/.36),t=a.artTime+age*.52
 g.save()
 box(g,0,0,480,270,'#080815')
 const bg=g.createRadialGradient(240,126,5,240,126,224)
 bg.addColorStop(0,c+'59');bg.addColorStop(.65,c+'18');bg.addColorStop(1,ink+'00')
 g.fillStyle=bg;g.fillRect(0,0,480,270)
 for(let j=0;j<3;j++)for(let i=0;i<480;i+=2){
   const h=round((.22+abs(i-240)/250)*(54+25*cos(i*.041+j*2)+13*sin(i*.096+j)+6*sin(i*.24)-j*14))
   box(g,i,187-h,2,h+4,['#16132788','#100f20ca','#0a0916'][j])
 }
 const moon=63-18*collapse
 disc(g,240,114,moon,c+'30');ring(g,240,114,moon,c,1)
 for(let i=0;i<22;i++){
   const x=240+cos(i*51)*94+sin(i*7+t*3)*5
   box(g,x,186+i*2,6+(i*19%45),1,i%2?c+'4a':gold+'40')
 }
 g.save();g.translate(240,124)
 if(cut<1){
   g.save();g.globalAlpha=1-cut*.9
   const scale=2.5*(1-.34*cut)
   g.scale(scale,scale);mantle(g,f,t,1);g.restore()
   const slices=fold?9:7
   for(let j=0;j<slices;j++){
     const h=-84+j*168/slices,side=j%2?-1:1
     const dx=fold?side*cut*65:side*cut*cut*(12+j*4)
     const dy=sink?cut*cut*(66+j*6):rise?-cut*(40+j*7):fold?sin(j)*cut*22:side*cut*24
     g.save();g.globalAlpha=1-cut**3;g.translate(dx,dy)
     g.beginPath()
     if(fold)g.rect(h,-92,168/slices+.5,174)
     else g.rect(-98,h,196,168/slices+.5)
     g.clip();g.scale(2.75,2.75)
     window.drawFighter(g,a,t);g.restore()
   }
 }
 if(k<.4){
   g.save();g.rotate(fold?PI/2:sink?0:-.48)
   const w=180*sat(k*10)
   g.globalAlpha=sat(2-k*5)
   line(g,c,0,-w,1,0,-5,w,0,0,5);line(g,paper,2,-w,0,w,0)
   window.combatInk.flare(g,0,0,44*(1-k*2),paper);g.restore()
 }
 for(let j=0;j<55;j++){
   const h=j*2.4,r=28+cut*(38+j%8*9)
   const x=cos(h)*r*(1-collapse),y=sin(h)*r*.61*(1-collapse)+(sink?36:rise?-33:0)*sin(cut*PI)
   g.globalAlpha=(1-collapse)*(.5+.5*sin(t*7+j)**2)
   if(j%9===0)stamp(g,f,x,y,.8)
   else box(g,x,y,j%4+1,2,j%3?c:paper)
 }
 g.globalAlpha=sat((k-.45)*5)
 if(k>.45){
   window.combatInk.halo(g,0,0,58,c)
   ring(g,0,0,32,gold);ring(g,0,0,29,c)
   disc(g,0,0,28,ink);stamp(g,f,0,0,3+1.3*(1-collapse))
 }
 g.restore();g.restore()
}
window.spiritArt={forms,regalia,shiftStyle,shiftPoint,shifts,shift,release,stamp,trail,duration}
})()
