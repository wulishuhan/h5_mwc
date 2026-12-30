// Each verb owns its test, prompt and target. The arena stays in world
// coordinates so story venues and ordinary boss rooms share the same rules.
;(()=>{
const {sin,cos,PI,atan2,hypot,min,max,round}=Math,T=2*PI
const laws=`
门 第三声 门环 叩叩叩
水 冥河不等客 渡船 随静
纸 点睛即燃 纸鹤 射近斩
影 脚印认主 鞋印 行停归
钱 阳寿不找零 铜钱 取归静
眼 梦醒无声 魇眼 背静
镜 镜中借命 铜镜 背射
钟 禁钟绝响 钟舌 鸣斩鸣射
日 影比人先归 日影 离归定
山 尸山吐息 石枕 躲静
雪 新娘不见客 红绸 背行
井 欠债还绳 井绳 近斩离
影 脚停魂散 断索 奔闪
山 陷沙没顶 沙脊 离奔
纸 死信须退 封蜡 取返射
水 水下倒影 水镜 背近斩
钟 昨日重演 铜掌 斩射斩
日 日落前归 残阳 随归
雷 雷声落爪 狼牙 鸣闪迎斩
火 逆鳞不可视 龙烛 射背
帘 落轿不回头 轿帘 斩背离
钱 寿宴封席 寿碗 近停归
门 七号房熄灯 纸灯 射静近
纸 纸亲只认半张脸 纸脸 斩离射
山 点兵避旗 墓旗 近射归
帘 曲终谢幕 戏鼓 鸣斩鸣闪
桥 断桥忌回头 桥板 行停行
镜 画皮怕火 画轴 射斩离
火 香尽愿灭 香炉 近静射
钱 人心两平 秤盘 取返定
井 破井逆潮 井沿 离闪归
纸 退回昨日 旧信 射离归静
雪 飞灰不落身 白伞 随停背
树 槐下莫哭 摇篮 近静归
水 月碎方可渡 水月 射随
丝 寿衣缝口 红线 近斩闪
纸 除名须改笔 名册 射斩射
门 梦游莫惊 枕席 行静背
火 不可借火 灯芯 背停射
雷 阴骑借道 路边马桩 躲停迎斩
钟 声落即死 哭铃 斩静
手 多出一指 指骨 近斩斩
钟 心跳不可乱 心鼓 鸣射鸣斩
手 不可仰佛 倒莲 背定归
桥 白骨不可留岸 船骨 取返斩
门 入棺前断钉 棺钉 近斩归
丝 断影先断线 影线 斩闪静
眼 百眼无处藏 泉眼 背射背
门 扣关三问 门环 叩射叩
卷 空白页留名 末页 射近斩归
`.trim().split('\n').map(row=>{
 const [scene,name,object,verbs]=row.split(' ')
 return {scene,name,object,steps:verbs.match(/鸣.|迎.|./gu)}
})
const ink='#110d1b',ivory='#fff0be',gold='#ffc366',red='#ee4451'
function path(p,a,outside,wall,id){
 let best,score=-Infinity
 for(let i=0;i<48;i++){
   const h=i*T/48+id*.49,dx=cos(h),dy=sin(h)
   for(let j=3;j<=114;j+=3){
     const x=p.x+j*dx,y=p.y+j*dy
     if(outside(x,y,7)||wall(x,y,7)||hypot(x-a.x,y-a.y)<18)break
     if(j<42||outside(x,y,13)||wall(x,y,13))continue
     const controls=(x<120&&y>148)||(x>329&&y>93)||(x>120&&x<360&&y<85)
     const quality=j+min(85,hypot(x-a.x,y-a.y))*.4+min(36,y-50,250-y)-(controls?100:0)
     if(quality>score){best={x,y};score=quality}
   }
 }
 return best
}
function trial(f,p,a,outside,wall){
 const law=laws[f.id],home={x:p.x,y:p.y},end=path(p,a,outside,wall,f.id)
 const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 const span=end?distance(home,end):0
 // No spatial requirement can strand a player in a blocked corner.
 const steps=law.steps.map(v=>!end&&'近取随归返离躲'.includes(v)?'鸣斩':v)
 let index=0,age=0,progress=0,held=0,travel=0,next=0,done=false,failed=false
 let prev={...home},last={},cue=false,trail=[],mistake='',pulse=0
 const verb=()=>steps[index]
 const rhythm=()=>verb()==='叩'||verb()?.startsWith('鸣')
 const wait=()=>verb()==='叩'?.74:.96
 const duration=()=>rhythm()?3.85:verb()==='随'?5:3.6
 const target=()=>{
   const v=verb()
   if(v==='归'||v==='返')return home
   if(v==='随'&&end){
     const k=min(1,max(0,(age-.55)/2.35))
     return {x:home.x+(end.x-home.x)*k,y:home.y+(end.y-home.y)*k}
   }
   if(v==='取'||v==='近'||v==='躲')return end
 }
 function tip(){
   const v=verb(),obj=law.object
   if(v==='鸣闪'&&f.id===18)return cue?'雷落 · 现在点闪':'等雷声再点闪'
   if(v==='叩')return cue?'门响 · 点斩回应':'等敲门声再点斩'
   if(v==='躲'&&f.id===39)return '在马桩旁站稳'
   if(v==='近'&&f.id===22)return '靠近熄灭的灯'
   if(v==='斩'&&f.id===40)return '点斩 · 让哭铃响一次'
   if(rhythm()){
     const act=v==='叩'?'斩':v[1]
     return cue?'现在点「'+act+'」':'等钟响再点「'+act+'」'
   }
   return ({斩:'点斩 · 斩断'+obj,射:'点射 · 击碎'+obj,闪:'按方向点闪',迎斩:'面朝首领点斩',
     取:'拾起'+obj,近:'靠近'+obj,归:'回到起点',返:'带'+obj+'回起点',离:'离开红圈',
     行:'连续走半秒',奔:'不停步跑过长路',停:'松开方向站稳',静:'松开方向和斩射',定:'一秒内不要出招',
     背:'背向首领走半秒',随:'跟紧移动的'+obj,躲:'靠近'+obj+'并站稳'})[v]
 }
 function tick(dt,cmd,api){
   if(done||failed)return
   const v=verb()
   const cut=cmd.cut&&!last.cut,shoot=cmd.shoot&&!last.shoot,dash=cmd.evade&&!last.evade
   last={cut:cmd.cut,shoot:cmd.shoot,evade:cmd.evade}
   pulse=max(0,pulse-dt)
   if(next>0){next-=dt;prev={x:p.x,y:p.y};return}
   age+=dt
   const delta=distance(prev,p),moving=!!(cmd.x||cmd.y)
   prev={x:p.x,y:p.y}
   if(!trail.length||distance(trail.at(-1),p)>6){trail.push(prev);if(trail.length>18)trail.shift()}
   const facing=cos(p.angle-atan2(a.y-p.y,a.x-p.x))
   const still=!moving&&!cmd.evade&&!p.dash
   const quiet=!cmd.cut&&!cmd.shoot&&!cmd.evade
   let ok=false
   function hold(test,seconds){
     held=test?held+dt:0
     progress=min(1,held/seconds);ok=progress>=1
   }
   if(rhythm()){
     const phase=age%1.66
     const open=phase>=wait()&&phase<wait()+.6
     if(open&&!cue){
       if(api.signal)api.signal(f.id,v==='叩')
       else if(v==='叩')api.sound(160,46,.17,.16,'triangle')
       else if(f.id===18)api.sound(230,40,.34,.09,'sawtooth')
       else api.sound(900,440,.32,.13,'triangle')
       pulse=.38
     }
     cue=open
     ok=open&&(v==='鸣射'?shoot:v==='鸣闪'?dash:cut)
   }else switch(v){
     case '斩':ok=cut;break
     case '射':ok=shoot;break
     case '迎斩':ok=cut&&facing>.18;break
     case '闪':ok=dash&&moving;break
     case '取':case '近':case '归':case '返':ok=distance(p,target())<17;break
     case '躲':hold(distance(p,end)<21,.45);break
     case '离':hold(distance(p,home)>min(49,span*.7),.23);break
     case '行':hold(delta>.01&&moving,.48);break
     case '奔':travel=delta>.01?travel+delta:0;progress=min(1,travel/min(88,max(36,span*.8)));ok=progress>=1;break
     case '停':hold(still,.57);break
     case '静':hold(still&&quiet,.84);break
     case '定':hold(quiet,1);break
     case '背':hold(moving&&facing<-.22,.46);break
     case '随':
       if(distance(p,target())<24)held+=dt
       progress=min(1,held/1.45)
       ok=progress>=1&&age>=2.65&&distance(p,end)<23;break
   }
   if(ok){
     api.sound(470,1150,.14,.08,'triangle');api.spark(p.x,p.y-9,gold,11,66)
     if(index===steps.length-1){done=true;return}
     index++;next=.22;cue=false;age=progress=held=travel=pulse=0
   }else if(age>=duration()){
     failed=true
     mistake=rhythm()?'听到提示音后半秒内点'+(v==='叩'?'斩':v[1])+'，每次先松手':tip()
   }
 }
 return {law,steps,home,end,enemy:a,trail,tick,verb,target,get done(){return done},get failed(){return failed},
   get seconds(){return age},get tip(){return tip()},get reason(){return mistake},get index(){return index},get cue(){return cue},
   get left(){return max(0,duration()-age)},get progress(){return progress},get pulse(){return pulse},
   get fraction(){return max(0,1-age/duration())},get radius(){return min(49,span*.7)}}
}

// Draw behind the cast but across the whole viewport, including the walls.
// Terrain and the collision silhouette remain visible through the wash.
function room(g,t,f,age,judging){
 const {scene}=laws[f.id],c=f.color
 const water='水井桥'.includes(scene),fire='火雷日'.includes(scene),paper='纸卷镜'.includes(scene)
 const tone=water?'#156976':fire?'#923028':paper?'#72547c':scene==='树'?'#376457':'#78233c'
 const rect=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(round(x),round(y),round(w),round(h))}
 const line=(x,y,X,Y,k,n=1)=>{g.strokeStyle=k;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const oval=(x,y,w,h,k)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,w,h,0,0,T);g.fill()}
 const stamp=(x,y,u,h=0)=>{
   g.save();g.translate(round(x),round(y));g.rotate(h);g.scale(u,u)
   window.bossAspects.token(g,f.id,c,1,t+x);g.restore()
 }
 const fade=min(1,age*2.3)
 g.save();g.globalAlpha=.82*fade
 const wash=g.createLinearGradient(0,0,0,270)
 wash.addColorStop(0,ink);wash.addColorStop(.32,tone+'ae');wash.addColorStop(.65,ink+'94');wash.addColorStop(1,tone)
 g.fillStyle=wash;g.fillRect(0,0,480,270)
 const cx=240+42*sin(f.id*7),cy=134+12*cos(t)
 g.globalAlpha=fade*(judging?.37:.23)
 stamp(cx,cy,3.35,.13*sin(t))
 for(let j=0;j<24;j++){
   const y=51+j*9,x=(j*131+f.id*61)%480,d=sin(j*2.4+t*2),k=(t*.35+j*.31)%1
   if(water){
     rect((x+t*35)%520-55,y+3*d,72,2,c)
     rect((x+t*35)%520-41,y+3*d+3,41,1,ivory)
     if(j%5===0){g.beginPath();g.ellipse(x,y,50*k+2,14*k+2,0,0,T);g.strokeStyle=c;g.stroke()}
   }else if(scene==='丝'||scene==='帘'){
     const h=PI*2*j/24
     line(cx,cy,cx+380*cos(h+t*.06),cy+290*sin(h+t*.06),j%2?c:ivory)
     if(j%4===0){g.beginPath();g.ellipse(cx,cy,15+j*12,9+j*7,0,0,T);g.strokeStyle=c;g.stroke()}
   }else if(paper||scene==='雪'){
     const u=(x+20*d),v=270*k
     g.save();g.translate(u,v);g.rotate(.5*d)
     rect(-5,-9,11,19,ivory);rect(-4,-6,8,2,ink);rect(-2,-3,2,10,red);g.restore()
   }else if(scene==='钟'||scene==='钱'){
     if(j%3===0){
       g.beginPath();g.ellipse(cx,cy,15+282*k,10+146*k,0,0,T)
       g.strokeStyle=c;g.lineWidth=j%2?1:2;g.stroke()
     }
   }else if(scene==='眼'||scene==='影'||scene==='手'){
     const h=2+5*(1+cos(j+t*2))
     oval(x,y,19,h,ink);oval(x,y,14,h*.8,c);oval(x+6*d,y,3,h,ink)
   }else if(scene==='树'||scene==='山'){
     const side=j%2?1:-1
     let u=side>0?0:480,v=y
     for(let n=0;n<8;n++){
       const X=u+side*(18+7*cos(j+n)),Y=v+12*sin(n*8+j)+2*d
       line(u,v,X,Y,ink,7-n*.8);line(u,v-2,X,Y-2,c)
       if(n%2)line(u,v,X,Y-17,ink,2)
       u=X;v=Y
     }
   }else if(fire){
     const v=252-k*190
     rect(x+6*d,v,3,6,c);rect(x+6*d,v+4,2,7,ivory)
     if(scene==='雷'&&j%5===0){line(x,30,x+14,89,c);line(x+14,89,x-5,77,c);line(x-5,77,x+11,150,c)}
   }else{
     const u=j*23-22
     rect(u,30,5,230,ink);rect(u+4,31,1,220,c);rect(u+9,111+8*d,8,10,gold)
   }
 }
 g.globalAlpha=fade*.84
 for(let i=0;i<10;i++){
   const x=i*54-4,d=sin(t*2+i)
   if(water){
     for(let j=0;j<3;j++){
       rect(x,249+3*d+j*5,55,5,j%2?c:ink)
       rect(x,48-j*6+3*d,55,6,j%2?ink:tone)
     }
     if(scene==='桥')rect(x,39,5,30,ink)
   }else if(fire){
     for(let j=0;j<9;j++){
       const h=17+8*sin(t*5+i*8+j*.54)+5*cos(j*3)
       rect(x+6*j,270-h,6,h,tone);rect(x+6*j,274-h,4,h,c)
     }
   }else{
     const h=12+9*d
     rect(x,21,46,18+h,ink);rect(x,38+h,46,2,c)
     rect(x+3,37+h,1,12,gold);rect(x+42,37+h,1,12,gold)
   }
   if(i%2===1)stamp(x+10,47+7*d,.69,.17*d)
   if(i%2===0)stamp(x+24,252+4*d,.84,.12*d)
 }
 for(const x of [0,465])rect(x,0,15,270,ink)
 g.restore()
}
function signs(g,t,f,test,p){
 const v=test.verb(),dest=test.target(),c=f.color
 const spot=dest||test.home
 function ring(x,y,r,col,n=2){
   g.strokeStyle=col;g.lineWidth=n;g.beginPath();g.arc(x,y,r,0,T);g.stroke()
 }
 g.save()
 if(test.effect){
   const {to,from,shot,age}=test.effect,k=min(1,age/.22)
   g.save()
   g.globalAlpha=1-k
   if(shot){
     const x=from.x+(to.x-from.x)*k,y=from.y+(to.y-from.y)*k
     g.strokeStyle=ivory;g.lineWidth=2;g.beginPath();g.moveTo(from.x,from.y);g.lineTo(x,y);g.stroke()
     g.fillStyle=gold;g.fillRect(x-3,y-3,6,6)
   }else{
     const h=atan2(to.y-from.y,to.x-from.x)
     g.strokeStyle=ivory;g.lineWidth=3;g.beginPath()
     g.arc(from.x,from.y,22+9*k,h-1.4+2*k,h+2.2*k);g.stroke()
   }
   g.restore()
 }
 if(dest||v==='离'){
   const x=spot.x,y=spot.y
   if(v==='离'){
     g.fillStyle='#ba1d374d';g.beginPath();g.arc(x,y,test.radius,0,T);g.fill()
     ring(x,y,test.radius,red)
   }else{
     const h=atan2(y-p.y,x-p.x),n=hypot(x-p.x,y-p.y)
     g.fillStyle=ivory
     for(let j=10+(t*28)%11;j<n-16;j+=11)g.fillRect(p.x+j*cos(h),p.y+j*sin(h),3,2)
     g.translate(round(x),round(y))
     const nearby=n<24
     if(nearby)g.globalAlpha=.48
     if(v==='随'&&'水桥'.includes(test.law.scene)){
       for(let j=-23;j<=23;j++){
         const k=round(j*j/80)
         g.fillStyle='#622f26';g.fillRect(j,2-k,1,8-k)
         g.fillStyle=gold;g.fillRect(j,1-k,1,2)
       }
       g.fillStyle=ivory;g.fillRect(-16,11,23,1);g.fillRect(-9,13,24,1)
       g.strokeStyle=gold;g.lineWidth=2;g.beginPath()
       g.moveTo(17,-16);g.lineTo(24+sin(t*4)*3,9);g.stroke()
     }else if(f.id===39){
       g.fillStyle=ink;g.fillRect(-9,-30,18,35)
       g.fillStyle=gold;g.fillRect(-9,-26,18,2);g.fillRect(-9,-6,18,2)
       g.fillStyle=red;g.fillRect(-4,-27,8,21);g.fillRect(-14,-20,28,4)
     }else if(f.id===35){
       g.strokeStyle=red;g.lineWidth=3;g.beginPath()
       g.moveTo(-22,-37);g.lineTo(0,0);g.lineTo(22,-37);g.stroke()
       g.fillStyle=ivory;g.fillRect(-1,-32,3,32)
       g.fillStyle=red;g.fillRect(-4,-17,9,8)
     }else{
       g.fillStyle=ink;g.fillRect(-17,1,35,5)
       g.fillStyle=gold;g.fillRect(-17,1,35,2)
       if(v==='归'||v==='返'){
         g.fillStyle=ivory;g.fillRect(-6,-16,12,16);g.fillStyle=red;g.fillRect(-1,-14,2,12);g.fillRect(-4,-12,8,2)
       }else{
         g.save();g.translate(0,-12+sin(t*5));g.scale(.84,.84)
         window.bossAspects.token(g,f.id,c,1,t);g.restore()
       }
     }
     if(!nearby){
       const y=-36+sin(t*5)*3
       g.fillStyle=ivory;g.fillRect(-5,y,11,2);g.fillRect(-3,y+2,7,2);g.fillRect(-1,y+4,3,2)
     }
   }
 }else if(v==='叩'||v.startsWith('鸣')){
   ring(p.x,p.y,test.cue?22:17+3*sin(t*4),test.cue?ivory:red,2)
   if(test.pulse)ring(p.x,p.y,24+(.38-test.pulse)*64,gold)
 }else if(v==='射'||v==='斩'){
   const x=test.enemy.x,y=test.enemy.y-19
   g.translate(x,y)
   g.fillStyle='#160f19e8';g.beginPath();g.arc(0,0,18,0,T);g.fill()
   ring(0,0,18+sin(t*6),gold,1)
   g.scale(.84,.84);window.bossAspects.token(g,f.id,c,1,t)
 }else if(v==='背'||v==='迎斩'){
   const h=atan2(test.enemy.y-p.y,test.enemy.x-p.x)+(v==='背'?PI:0)
   g.translate(p.x,p.y);g.rotate(h)
   g.fillStyle=ivory
   const x=24+3*sin(t*6)
   for(let i=-5;i<=5;i++)g.fillRect(x-Math.abs(i),i,3,1)
 }else if(v==='行'||v==='奔'){
   g.fillStyle=gold
   for(const j of test.trail)g.fillRect(j.x-1,j.y,3,2)
 }else if('静停定'.includes(v))ring(p.x,p.y,16+test.progress*8,ivory,1)
 g.restore()
}
window.domainLaws={laws,trial,room,signs}
})()
