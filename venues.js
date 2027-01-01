// Architectural footprints. The same spans define physics,
// spawn exclusion, the walkable floor and the clipping path for attacks.
;(()=>{
const {round:R,sin:S,cos:C,abs:A,PI}=Math
const themes={
 bridge:[26],theatre:[25],wharf:[1,14,15,30,34,37,44,47],
 banquet:[20,21,29],grave:[9,24,45],archive:[22,31,36,49]
}
const types=new Map()
for(const [type,ids] of Object.entries(themes))for(const id of ids)types.set(id,type)
// North/south galleries and height of the aisle are measured in scene pixels.
// Leave the stage and the forty-nine planks aligned with their ritual marks.
const galleries={
 1:[70,70,78],9:[88,105,73],14:[116,64,74],15:[91,91,81],
 20:[60,120,79],21:[128,87,80],22:[65,65,76],24:[107,68,74],
 29:[72,128,73],30:[92,62,82],31:[118,98,75],34:[64,118,77],
 36:[123,71,82],37:[110,110,76],44:[62,85,74],45:[78,113,79],
 47:[86,86,82],49:[121,121,73]
}
// Remaining arenas retain their cover. Corner terraces cut only into the
// outer apron. A single polygon drives the art, movement and telegraph clip.
const corners={
 0:[21,21,24,24],2:[42,20,20,42],3:[50,13,42,18],4:[36,36,36,36],
 5:[12,12,41,41],6:[42,24,24,42],7:[51,51,13,13],8:[18,52,37,17],
 10:[54,54,27,27],11:[44,44,44,44],12:[17,48,48,17],13:[35,27,45,42],
 16:[53,53,36,36],17:[42,42,53,53],18:[47,18,47,18],19:[26,48,16,32],
 23:[41,15,15,41],27:[16,16,48,48],28:[38,38,14,14],32:[19,47,24,51],
 33:[26,26,52,52],35:[33,33,48,48],38:[22,42,18,48],39:[11,11,28,28],
 40:[54,28,54,28],41:[25,46,49,20],42:[17,17,17,17],43:[13,13,51,51],
 46:[47,20,20,47],48:[14,14,33,33]
}
window.bossCourt=id=>{
 const cuts=corners[id]
 if(!cuts)return
 const [a,b,c,d]=cuts,l=13,r=467,t=50,bottom=253
 const points=[[l+a,t],[r-b,t],[r,t+b],[r,bottom-d],[r-d,bottom],[l+c,bottom],[l,bottom-c],[l,t+a]]
 function outside(x,y,pad=0){
   const u=Math.min(x-l,r-x),v=Math.min(y-t,bottom-y)
   return u<pad||v<pad||u+v<cuts[(x<240?0:1)+(y<151?0:2)]+pad*Math.SQRT2
 }
 function clip(g){
   g.beginPath();g.moveTo(...points[0])
   for(let i=1;i<points.length;i++)g.lineTo(...points[i])
   g.closePath();g.clip()
 }
 return {id,cuts,points,clip,outside}
}
function create(id,f,kind,doors){
 const type=types.get(id)
 if(!type)return
 const boss=!f,bridge=type==='bridge',opera=type==='theatre'
 const {l,r,t,b}=f||{l:13,r:467,t:50,b:253}
 const size=boss?0:({trap:-14,guard:-6,bless:7,elite:29,armory:14,secret:-12,stash:22,lamp:19})[kind]||0
 const lane=bridge?72:opera?80:type==='wharf'?86:type==='archive'?74:97
 const gallery=boss&&galleries[id]
 const half=boss?(gallery?gallery[2]:bridge?66:85):Math.min(lane+size,(b-t)/2-24)
 const top=opera?t:151-half,bottom=opera?Math.min(b-30,151+(boss?36:Math.max(40,46+size))):151+half
 const aisle=boss?70:Math.min(174,92+size*2+(id%3)*13)
 const north=gallery?gallery[0]:bridge&&doors?.U==null?0:aisle
 const south=gallery?gallery[1]:bridge&&doors?.D==null?0:aisle
 const spans=[[l,top,r,bottom]]
 if(north&&top>t)spans.push([240-north,t,240+north,top])
 if(south)spans.push([240-south,bottom,240+south,b])
 function outside(x,y,pad=0){
   return x<l+pad||x>r-pad||y<t+pad||y>b-pad||
    y<top+pad&&top>t&&(!north||A(x-240)>north-pad)||
    y>bottom-pad&&(!south||A(x-240)>south-pad)
 }
 // A diagonal can cut a concave corner between two legal samples. At
 // each gallery threshold the full body must already fit in the aisle.
 function dashLimit(x,y,dx,dy,reach,pad){
   if(!dy)return reach
   for(const [edge,width,sign] of [[top+pad,north,-1],[bottom-pad,south,1]]){
     if(sign<0&&top===t)continue
     const d=(edge-y)/dy
     if(d<0||d>reach||d===0&&sign*dy<0)continue
     if(!width||A(x+dx*d-240)>width-pad)return Math.max(0,d-.001)
   }
   return reach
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
 return {type,id,kind,boss,l,r,t,b,top,bottom,north,south,outside,dashLimit,clip,turn,spans,scripted:bridge||opera}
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
// The two strings trace the north and south silhouettes from west to east.
// Digits measure the projection beyond the clear crossing, not tiles.
const silhouettes=`
山门飞檐 64259995246 00477777400 drum 雷鼓三叩
双尖渡舟 02468886420 04689998640 ferry 两舷结冰
纸人展臂 17431813471 02157875120 fold 纸骨对折
竹节曲涧 05931594052 23178319710 weave 竹阵穿风
铜钱串 27615951672 27615951672 toll 铜钱索寿
枕畔双榻 68860306886 29871217892 mirror 双枕入梦
对镜花瓣 17951815971 17951815971 bloom 镜花并蒂
钟腹垂口 00147974100 48999999984 drum 钟舌落地
残日缺口 03689861000 02578999750 gate 影墙合围
卧尸山脊 01494752120 26899847730 quake 地脉翻身
九尾雪扇 19495959491 02466766420 fan 雪尾横扫
井台辘轳 03679997630 05778987750 toll 井绳收紧
回折山道 06874201270 07210247860 weave 追命绳阵
流沙兽吻 07632023670 07976567970 quake 沙脊沉陷
鱼尾邮船 94356777420 94356777420 ferry 逆流冲岸
倒影双宅 02895101580 08510159820 mirror 借影换岸
铜掌莲座 05959595950 13789998731 drum 铜掌复鸣
噬日牙关 18490809481 18490809481 toll 牙阵闭合
双狼夹谷 09731013790 04757975740 fan 狼群夹击
龙角天阙 09513931590 03477877430 gate 天门开裂
花轿抬杆 02279997220 01168886110 parade 迎亲巡街
寿桃双瓣 03698589630 25889998852 toll 寿席分盏
七间客舍 68393939386 00467776400 gate 客房封门
折纸马背 01746731950 16410601461 fold 纸马折返
点将台 16627972661 03679997630 quake 空坟起阵
折扇戏台 25789998752 00136763100 fan 双袖封台
悬索桥墩 67001610076 67001610076 gate 桥索断节
人面眉峰 04985458940 02789998720 mirror 画皮剥离
三炉香案 06820902860 02478887420 weave 三炷穿香
阴秤双盘 19310601391 69620102696 toll 两盘易位
盘蛟曲渠 03797410370 07301479730 ferry 龙渠倒灌
雁翅驿道 96024742069 02457975420 fold 退信封口
积雪山坳 16853124681 03698789630 quake 雪坞崩落
槐冠垂根 25896969852 08134943180 bloom 槐根抱月
弯月灯埠 98521012589 26899999862 ferry 月潮漫埠
寿衣双袖 27764946772 96416861469 weave 双梭对穿
书脊双页 17894249871 16894949861 fold 墨页翻卷
枕河连屋 05942592150 05129524950 mirror 梦岸重叠
蜡泪烛台 01520902510 14789998741 parade 流蜡过街
马蹄关隘 07962026970 03689998630 parade 铁骑分道
双耳回谷 97245854279 86123732168 drum 无声回震
六指峰峦 91829392819 14789998741 fan 六指扇落
鼓面城垛 74949494947 02568986520 drum 城鼓裂地
倒檐悬殿 26889998862 64259995246 gate 倒梁下坠
鱼骨长舟 16385858361 16385858361 ferry 白骨离岸
群棺列阵 68629292686 02692829620 parade 夜棺出巡
剪口双岔 96312621369 85310701358 fold 影剪闭合
眼睑泉池 01468986410 01468986410 bloom 百目轮睁
三重关楼 07729892770 02257775220 gate 三门落闩
阴卷两轴 99555755599 99444944499 fold 封卷朱批
`.trim().split('\n').map(row=>{
 const [label,north,south,device,name]=row.split(' ')
 return {label,north,south,device,name}
})
const hallForms={
 start:[1,1],guard:[.76,1],lamp:[1,.63],trap:[.54,.75],elite:[1,1],
 armory:[.72,.96],bless:[.8,.8],stash:[.55,.93],curse:[.9,.58],secret:[.6,1]
}
function hall(room){
 const {scene,kind,floor:f,doors}=room
 const theme=types.get(scene.id)
 if((theme==='bridge'||theme==='theatre')&&['start','guard','trap','elite'].includes(kind))return
 const design=silhouettes[scene.id]
 const type=theme||('土叶雪迹雾冰'.includes(scene.ground)?'wild':'shrine')
 const {l,r,t,b,w,h}=f
 const [up,down]=hallForms[kind]
 const reverse=['guard','curse','secret'].includes(kind)
 const invert=['armory','trap','stash'].includes(kind)
 const lane=Math.min(kind==='trap'?64:kind==='elite'?86:72,h*.32)
 const reach=h/2-lane
 // A broad landing joins each real doorway. Closed banks follow the silhouette.
 function bank(sign,pattern,amp,door){
   const pts=[]
   for(let i=0;i<=10;i++){
     const u=i/10,x=R(l+w*u)
     let z=Number(pattern[reverse?10-i:i])/9
     // A long street opens out at its ends, while a shrine draws combat
     // into its nave. Keep each case's peaks in all of the variants.
     const centre=S(PI*u),lobes=S(2*PI*u)**2
     switch(kind){
       case 'guard':z=.43*z+.57*(1-centre**3);break
       case 'trap':z=.38*z+.62*(.5+sign*.5*S(4*PI*u));break
       case 'lamp':z=.35*z+.65*centre**3;break
       case 'armory':z=.43*z+.57*lobes;break
       case 'bless':z=.25*z+.75*Math.sqrt(Math.max(0,1-(2*u-1)**2));break
       case 'stash':z=.33*z+.67*(sign<0?u:1-u);break
       case 'curse':z=.36*z+.64*(sign<0?lobes:1-lobes);break
       case 'secret':z=.33*z+.67*u*u;break
       case 'elite':z=.76*z+.24*centre;break
     }
     const depth=R(lane+reach*z*amp)
     if(door&&A(x-240)<86)continue
     pts.push([x,151+sign*depth])
   }
   if(door)pts.push([174,sign<0?t:b],[306,sign<0?t:b])
   return pts.sort((a,b)=>a[0]-b[0])
 }
 const top=bank(-1,invert?design.south:design.north,up,doors.U!=null)
 const bottom=bank(1,invert?design.north:design.south,down,doors.D!=null)
 const points=top.concat(bottom.slice().reverse())
 function sample(line,x){
   let i=1
   while(i<line.length-1&&x>line[i][0])i++
   const [a,u]=line[i-1],[b,v]=line[i]
   return u+(v-u)*(x-a)/(b-a)
 }
 // Cache the vertical bounds for a moving square, including every peak
 // between its two sides. A character cannot clip the tip of an inlet.
 const bands=new Map()
 function outside(x,y,pad=0){
   if(x<l+pad||x>r-pad||y<t+pad||y>b-pad)return true
   if(A(y-151)<=lane-pad)return false
   const radius=Math.max(0,Math.ceil(pad)),i=R(x-l)
   let bounds=bands.get(radius)
   if(!bounds){
     bounds=new Float32Array(2*(w+1)).fill(NaN)
     bands.set(radius,bounds)
   }
   if(Number.isNaN(bounds[2*i])){
     const a=Math.max(l,l+i-radius),b=Math.min(r,l+i+radius)
     let high=Math.max(sample(top,a),sample(top,b)),low=Math.min(sample(bottom,a),sample(bottom,b))
     for(const [u,v] of top)if(u>a&&u<b)high=Math.max(high,v)
     for(const [u,v] of bottom)if(u>a&&u<b)low=Math.min(low,v)
     bounds[2*i]=high+radius;bounds[2*i+1]=low-radius
   }
   return y<bounds[2*i]||y>bounds[2*i+1]
 }
 function clip(g){
   g.beginPath();g.moveTo(...points[0])
   for(let i=1;i<points.length;i++)g.lineTo(...points[i])
   g.closePath();g.clip()
 }
 function turn(a,p){
   if(A(a.y-151)<lane-9&&A(p.y-151)<lane-9)return
   const dx=p.x-a.x,dy=p.y-a.y
   if(A(dx)<3)return
   const n=Math.ceil(A(dx)/4)
   for(let i=1;i<n;i++){
     if(!outside(a.x+dx*i/n,a.y+dy*i/n,7))continue
     // All vertical slices intersect the spine. Leave the cove first,
     // then walk along the spine until there is a clear diagonal to prey.
     return A(a.y-151)>lane-14?{x:a.x,y:151}:{x:p.x,y:151}
   }
 }
 return {type,plan:design.label,points,top,bottom,outside,clip,turn}
}
window.fitVenue=function(room){
 const f=room.floor
 if(!f)return
 const v=hall(room)||create(room.scene.id,f,room.kind,room.doors)
 if(!v)return
 f.design=silhouettes[room.scene.id]
 f.venue=v;f.outside=v.outside
 if(v.plan)f.cuts=[0,0,0,0]
 // Keep cover in broad entrance courts, away from the central door lanes.
 f.walls=room.layout=room.scene.id===0&&room.kind==='start'?
   [[98,92],[382,210]].filter(([x,y])=>!v.outside(x,y,28)):[]
 f.wind=f.wind.filter(o=>!v.outside(o.x,o.y,21)&&f.walls.every(([x,y])=>Math.hypot(o.x-x,o.y-y)>48))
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
// Bake the structure out into the landscape. The playable perimeter is
// the only railing. No rectangular arena texture lies behind the building.
window.paintCaseHall=function(g,room){
 const {floor:f,scene,doors}=room,{l,r,t,b,w,h,venue:v}=f
 const {p,bar,line,glow}=tools(g)
 const water=v.type==='wharf'||v.type==='bridge',wild=['wild','grave'].includes(v.type)
 const cloth=['theatre','banquet'].includes(v.type),archive=v.type==='archive'
 const tone=scene.color
 let seed=scene.id*101+room.id*79+1
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 const X=l-80,Y=t-96,W=w+160,H=h+192
 p(X,Y,W,H,water?'#051123':wild?'#080f19':'#100e1c')
 for(let j=0;j<H;j++){
   const y=Y+j
   if(water){
     for(let k=0;k<6;k++)p(X+rand(W),y,5+rand(54),1,['#143451','#102441','#175064','#0c1e31'][rand(4)])
   }else if(!wild){
     for(let x=X;x<X+W;x+=46){
       const e=(y+R(6*S(x*.01)))%46
       p(x,y,45,1,e%6?'#191628':'#242035')
       if(e===0){p(x-2,y,49,3,night);p(x-2,y,49,1,'#493343')}
     }
   }
 }
 for(let j=0;j<130;j++){
   const x=X+rand(W),y=Y+rand(H)
   if(!v.outside(x,y,0))continue
   if(wild){
     const z=12+rand(18)
     for(let n=0;n<z;n++)bar(x,y-n,R((z-n)*.72)+rand(4),2,n%4?'#13252c':'#1a3032')
     if(v.type==='grave'){bar(x,y-12,6,15,'#353441');bar(x,y-14,5,2,'#67657a');bar(x,y-10,1,8,night)}
   }else if(!water&&rand(3)===0){
     bar(x,y-28,2,35,night);bar(x,y-21,4,8,'#8c2632');bar(x,y-20,2,6,'#e47942');glow(x,y-17,16,'#f04d23')
   }
 }
 window.hallDepth(g,room)
 const pts=v.points
 const edge=(a,b,c,size,shift=0)=>{
   const n=Math.max(A(b[0]-a[0]),A(b[1]-a[1]))
   for(let j=0;j<=n;j++)p(a[0]+(b[0]-a[0])*j/n-size/2,a[1]+(b[1]-a[1])*j/n-size/2+shift,size,size,c)
 }
 const around=(c,size,d)=>pts.forEach((a,i)=>edge(a,pts[(i+1)%pts.length],c,size,d))
 around('#070914',12,16);around(water?'#312334':'#352838',10,9);around('#171421',9,4)
 g.save();v.clip(g)
 p(l,t,w,h,water?'#4c393b':cloth?'#632337':wild?'#273435':archive?'#472f32':'#222738')
 if(water){
   for(let x=l;x<r;x+=16){
     p(x,t,15,h,['#49333a','#5b4441','#443138'][rand(3)])
     p(x,t,1,h,'#8e6454')
     for(let j=0;j<17;j++)p(x+rand(14),t+rand(h),1,4+rand(23),j%2?'#fadbaf30':'#120f2480')
     for(const y of [93,207])p(x+5,y,3,2,'#cf9967')
   }
 }else{
   const size=archive?17:cloth?24:wild?36:28
   for(let y=t;y<b;y+=size)for(let x=l-(y%2)*32;x<r;x+=size*2){
     p(x,y,size*2-1,size-1,rand(2)?'#080a1942':'#50425930')
     p(x,y,size*2-1,1,'#d4bd9727');p(x,y,1,size-1,'#03071266')
   }
   if(cloth||archive){p(l,113,w,76,'#7c2637');for(const s of [-1,1])p(l,151+s*34,w,2,'#ba8b5b')}
 }
 for(let i=0;i<530;i++)p(l+rand(w),t+rand(h),2+rand(6),1,i%3?'#18132461':'#b5ab943d')
 window.paintStoryFloor(g,scene,f)
 window.hallInlay(g,room)
 g.restore()
 around(night,9,0);around(water?'#88513b':'#695049',5,0);around(wild?'#a59d79':'#e5ac66',1,-1)
 for(const chain of [v.top,v.bottom])for(let i=1;i<chain.length;i++){
   const [x,y]=chain[i-1],[u,q]=chain[i],n=Math.ceil((u-x)/42)
   for(let j=0;j<n;j++){
     const a=R(x+(u-x)*j/n),z=R(y+(q-y)*j/n)
     if(A(a-240)<58&&(z===t||z===b))continue
     bar(a,z-5,3,10,night);bar(a,z-4,2,5,brass);bar(a,z-4,2,1,light)
     if(j===0&&i%3===1){
       bar(a,z-18,2,15,night);bar(a,z-19,4,7,'#a43337');bar(a,z-18,2,5,light)
       glow(a,z-16,17,tone)
     }
   }
 }
 for(const d in doors){
   const [x,y]=f.exits[d],vertical=d==='U'||d==='D'
   g.save();g.translate(x,y)
   g.rotate(({U:0,D:PI,L:-PI/2,R:PI/2})[d])
   const half=vertical?51:29
   for(let j=0;j<7;j++){
     bar(0,-j*6,half,6,'#382c30');bar(0,-j*6,half,1,'#aa7650')
   }
   for(const s of [-1,1]){
     bar(s*half,-33,4,40,night);bar(s*half,-10,5,14,'#843138')
     bar(s*half,-11,6,2,'#edaf5b');bar(s*half,-8,2,6,light)
   }
   g.restore()
 }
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
 if(!v.scripted&&!v.boss)window.paintVenueProps(g,v,time)
 if(v.boss)window.bossScenery(g,window.caseRooms[v.id],v,time)
 if(room)for(const key in room.doors){
   const [x,y]=room.floor.exits[key],vertical='UD'.includes(key)
   bar(x,y-(vertical?2:34),vertical?57:2,vertical?4:68,'#d49856')
 }
}
})()
