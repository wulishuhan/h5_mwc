// A signature owns its timing, contact points and drawings. Dropping the strike
// (death, phase change or taboo) also discards every pending contact.
window.createApparitions=function({g,px,line,arc,oval,glow,clipArena,wall,beyondArena,shot,spark,sound,hurt,impact,opening,blocked,counter}){
 const {PI,cos,sin,hypot,atan2,min,max}=Math,tau=2*PI
 const dark='#100f25',ivory='#fff5cf',red='#ff5465'
 const styles={
   敲门僧:['gate','三叩门 · 弹反两发破招','#ffaf51'],
   摆渡娘:['water','沉舟 · 离开水眼','#4dedec'],
   纸扎匠:['sky','纸鸢坠 · 横移避开落印','#ffb674'],
   跟脚鬼:['trace','踩影 · 别走回头路','#cb95ff'],
   卖寿郎:['ring','借寿 · 穿过收缩金环','#ffd461'],
   夜魇:['eyes','梦魇 · 弹反两发破招','#ff617e'],
   镜中替身:['mirror','换面 · 躲开两道镜斩','#ef94ff'],
   钟魁:['bell','丧钟 · 迎着钟波闪避','#ffd483'],
   蚀日:['eclipse','日蚀 · 躲进黑日中心','#df80ff'],
   水替:['twin','换水 · 斩倒影或离开水涡','#59ecff'],
   折面郎:['fold','折面 · 斩纸面或躲入折缝','#ffce82'],
   画皮师:['portrait','描魂 · 斩假身或绕背','#df95ff'],
   井下债主:['debt','索债 · 离开锁链或弹反青火','#ff995c'],
   百臂铜尊:['bronze','合掌 · 躲进指缝或弹反青火','#ffd569'],
   捞月鬼:['moon','捞月 · 避开月牙或弹反青火','#89caff'],
   赶命鬼:['hunt','索命 · 青光截刀可断追击','#adff89'],
   食鬼狼:['fang','噬魂 · 侧闪狼牙或迎刀弹反','#ff8775'],
   守棺将:['lid','开棺 · 绕背或等青光截刀','#ffd476'],
   叩关煞:['ram','破关 · 侧移或青光截刀','#97cbff'],
   枕山尸:['stomp','山崩 · 躲过巨足再回脚印','#ffba65'],
   吞城兽:['earth','地陷 · 离开裂口','#ffb15a'],
   阴邮差:['trace','阴驿 · 远离旧脚印','#6af5c6'],
   狐新娘:['mirror','狐影 · 离开交叉爪痕','#96dfff'],
   叩天烛龙:['sky','烛龙落 · 躲开火印','#ff7451'],
   归土将:['earth','起坟 · 移出裂土','#c7f690'],
   井底蛟:['water','蛟翻身 · 离开水眼','#77dbff'],
   白丧客:['sky','飞灰 · 离开纸钱落印','#edf5ff'],
   噤声童:['hush','嘘 · 铃响时留在青圈内','#76ffde'],
   六指仙:['palm','六指 · 离开掌心再穿回去','#edabff'],
   剪影婆:['trace','剪魂 · 避开旧影','#ff85ab'],
   红盖头:['bridal','轿帘','#ff7284'],
   掌灯客:['inn','七号灯','#64ffdb'],
   千针娘:['needle','缝衣','#ff97dd'],
   抄书吏:['ink','勾名','#bba3ff'],
   吹灯妇:['wick','吹灯','#ffb354'],
   无头骑:['rider','借道','#85eaff'],
   鼓腹王:['drum','催心鼓','#ff8057'],
   执卷人:['scroll','封卷','#ffe6a2'],
   窥天客:['eyes','百目 · 弹反两发破招','#94ff9a']
 }
 // Repeat casts rotate moves, independent of a phase change.
 const alternate={
   红盖头:['knot','合卺 · 斩喜结或避开红线','#ff7183'],
   掌灯客:['lamp','引路 · 走进灯圈或弹反青火','#ffca77'],
   千针娘:['seam','缝魂 · 穿过针线间隙','#ff728f'],
   无头骑:['ride','借道 · 上下避开阴骑','#a9eaff'],
   执卷人:['crossInk','封卷 · 横移再纵移避开墨痕','#ffd078'],
 }
 const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 function seek(x,y,fallback,away){
   for(let r=0;r<=200;r+=12)for(let i=0;i<(r?16:1);i++){
     const X=x+r*cos(i*PI/8),Y=y+r*sin(i*PI/8)
     if(!beyondArena(X,Y,13)&&!wall(X,Y,13)&&(!away||hypot(X-away.x,Y-away.y)>76))return {x:X,y:Y}
   }
   return {x:fallback.x,y:fallback.y}
 }
 // A lantern or a concave bank can cut the shot even when both ends fit.
 // Search at a fixed range first, so the parry rhythm stays predictable.
 function volleyOrigin(p,h,marks,a){
   let fallback
   for(const r of [110,92,78,65,52])for(let j=0;j<32;j++){
     const heading=h+(j%2?1:-1)*Math.ceil(j/2)*PI/16
     const dx=cos(heading),dy=sin(heading)
     const o={x:p.x+dx*r,y:p.y+dy*r}
     if(beyondArena(o.x,o.y,13)||wall(o.x,o.y,13))continue
     let clear=true
     for(let k=4;k<r;k+=3){
       if(wall(p.x+k*dx,p.y+k*dy,4)){clear=false;break}
     }
     if(!clear)continue
     fallback??=o
     if(marks.every(other=>distance(other,o)>34))return o
   }
   return fallback||seek(p.x,p.y,a,p)
 }
 // Each beat locks once. Pick a walkable exit before showing the telegraph.
 const sequences={
   bridal:['轿帘','lane light lane','lane light cross lane'],
   inn:['七号灯','light light burst','light burst light light'],
   needle:['缝衣','lane lane cross','lane lane lane cross'],
   ink:['勾名','cross burst lane','cross burst cross lane'],
   wick:['吹灯','burst light burst','burst light burst light'],
   rider:['借道','lane lane burst','lane lane lane burst'],
   drum:['催心鼓','burst burst light','burst burst light burst'],
   scroll:['封卷','lane cross light burst','cross light lane burst cross']
 }
 function unsafe(o,p){
   if(o.type==='light')return distance(o,p)>o.r
   if(o.type==='burst')return distance(o,p)<=o.r
   const x=p.x-o.x,y=p.y-o.y
   return Math.abs(x*sin(o.h)-y*cos(o.h))<=o.r||
     (o.type==='cross'&&Math.abs(x*cos(o.h)+y*sin(o.h))<=o.r)
 }
 function lockBeat(m,p){
   const i=m.marks.length,type=m.order[i],light=type==='light'
   const h=atan2(p.y-m.from.y,p.x-m.from.x)
   const dir=m.form==='needle'?i*PI/2:m.form==='rider'?h:h+i*PI/4
   const r=light?29:type==='burst'?41:type==='cross'?13:m.form==='rider'?24:18
   const o={type,h:dir,r,x:p.x,y:p.y,start:m.age}
   // Try both sides, then rotate the lane away from walls in tight corners.
   const d=light?60:type==='burst'?54:39
   for(let j=0;j<32&&!o.exit;j++){
     const a=dir+(type==='cross'?PI/4:PI/2)+(j%2)*PI+Math.floor(j/2)*PI/16
     let clear=true
     for(let k=1;k<=20;k++){
       const x=p.x+d*k/20*cos(a),y=p.y+d*k/20*sin(a)
       if(beyondArena(x,y,7)||wall(x,y,7)){clear=false;break}
     }
     if(!clear)continue
     const exit={x:p.x+d*cos(a),y:p.y+d*sin(a)}
     if(light)Object.assign(o,exit)
     if(j>=16&&unsafe(o,exit))o.h=a-(type==='cross'?PI/4:PI/2)
     if(!unsafe(o,exit))o.exit=exit
   }
   // A pocket with no straight route gets a shelter at the hero's feet.
   if(!o.exit){o.type='light';o.r=29;o.exit={x:p.x,y:p.y}}
   const duration=(i===0?.94:m.rage?.62:.76)+(o.type==='light'?.16:o.type==='burst'?.1:0)
   o.at=m.age+duration
   m.marks.push(o);m.beat=o
   const hint={light:'进青圈',burst:'出红圈',cross:'斜走',lane:'横移'}
   m.cueText=sequences[m.form][0]+' '+(i+1)+'/'+m.order.length+' · '+hint[o.type]
   if(i===m.order.length-1)m.end=o.at+.26
   sound(280+i*115,720+i*90,.12,.048,'triangle')
 }
 function advanceBeat(a,p,m){
   const o=m.beat
   if(!o.ready&&m.age>=o.at-.105){
     o.ready=true;m.cueText='闪避可断招'
     sound(940,1510,.08,.045,'triangle')
   }
   if(!o.hit&&m.age>=o.at){
     o.hit=true;m.cueText=sequences[m.form][0]
     const counter=p.aftercut
     if(unsafe(o,p))hurt(2,0,m.cueText)
     spark(o.x,o.y,m.color,15,100);impact(2,.032)
     sound(m.form==='drum'?135:620,42,.17,.08,'triangle')
     // hurt grants a new aftercut only during the perfect dodge window.
     if(p.aftercut&&p.aftercut!==counter){
       a.strike=null;opening(a,1.28)
       return
     }
   }
   if(o.hit&&m.age>=o.at+.12&&m.marks.length<m.order.length)lockBeat(m,p)
 }
 // Preserve the same angular gaps from the warning through the burst.
 function splinters(name){
   const rays=[]
   function fan(h,count,gap,v){
     for(let i=0;i<count;i++)rays.push({h:h+(i-(count-1)/2)*gap,v})
   }
   switch(name){
     case '纸扎匠':for(const d of [0,PI])fan(d,3,.32,120);break
     case '白丧客':for(let i=0;i<5;i++)fan(i*tau/5,2,.17,86);break
     case '叩天烛龙':for(let i=0;i<8;i++)fan(i*PI/4,1,0,i%2?80:145);break
     case '摆渡娘':for(const d of [PI/2,-PI/2])fan(d,3,.42,95);break
     case '井底蛟':for(let i=0;i<3;i++)fan(i*tau/3,3,.26,115);break
     case '吞城兽':for(let i=0;i<6;i++)fan(i*PI/3,1,0,77);break
     case '归土将':for(let i=0;i<4;i++)fan(PI/4+i*PI/2,2,.22,106);break
   }
   return rays
 }
 // Every mark owns a single contact. Drawing and resolution read the same
 // geometry, even if a phase change interrupts a half-finished sequence.
 function sequence(m){
   const {form,target:{x,y},marks,rage}=m
   const stamp=(at,r,inner=0)=>marks.push({x,y,at,r,inner})
   const stroke=(at,h,r,offset=0)=>marks.push({x:x-sin(h)*offset,y:y+cos(h)*offset,at,h,r})
   switch(form){
     case 'stomp':
       stamp(.95,44);stamp(1.68,rage?143:104,39)
       break
     case 'palm':
       stamp(.86,35)
       for(let i=0;i<6;i++){
         const h=i*PI/3
         marks.push({x:x+cos(h)*57,y:y+sin(h)*57,r:rage?30:24,at:1.48})
       }
       if(rage)stamp(2.13,35)
       break
     case 'seam':
       for(let i=-5;i<=5;i++){
         stroke(.95,.55,10,i*64)
         if(rage)stroke(1.78,-.55,10,i*64)
       }
       break
     case 'ride':
       stroke(.91,0,26)
       if(rage)for(const s of [-1,1])stroke(1.61,PI,28,s*52)
       break
     case 'crossInk':
       stroke(.85,PI/2,25);stroke(1.45,0,25)
       if(rage)for(const s of [-1,1])stroke(2.22,s*PI/4,14)
       break
     case 'hush':
       stamp(1.08,13);if(rage)stamp(2.1,13)
       break
     default:return false
   }
   m.sequence=true;m.wind=marks[0].at;m.end=marks.at(-1).at+.31
   sound(form==='stomp'?112:615,67,.38,.07,'triangle')
   return true
 }
 // A breakable prop belongs only to the current cast. Never put it inside
 // cover, on the boss, or beyond a wall that would block a sword cut.
 function bind(m,p,a){
   const aim=atan2(a.y-p.y,a.x-p.x)
   const side=p.y>151?-1:1
   for(const r of [85,70,56]){
     for(let i=0;i<16;i++){
       const h=aim+side*(i%2?1:-1)*Math.ceil(i/2)*PI/8
       const o={x:p.x+r*cos(h),y:p.y+r*sin(h)}
       if(beyondArena(o.x,o.y,13)||wall(o.x,o.y,13)||distance(o,a)<36||blocked(p,o))continue
       m.focus=o;break
     }
     if(m.focus)break
   }
   const {form,marks,target,rage}=m
   if(!m.focus)m.cueText=m.cueText.replace(/斩.+或/,'')
   const anchor=m.focus||m.from,h=atan2(p.y-anchor.y,p.x-anchor.x)
   m.bound=true;m.wind=form==='portrait'?1.12:1.34
   for(let i=0;i<(rage?2:1);i++){
     const o={...target,h,at:m.wind+i*.84}
     if(form==='twin'){
       Object.assign(o,i?anchor:target);o.r=i?69:47
     }else if(form==='knot'){
       o.h+=i*PI/2;o.width=14
     }else if(form==='fold'){
       o.h=i?0:PI/2;o.width=26
     }else{
       Object.assign(o,anchor)
       o.r=i?124:111;o.spread=i?2.4:1.09
     }
     marks.push(o)
   }
   m.end=marks.at(-1).at+.28
   sound(form==='knot'?780:330,122,.31,.05,'triangle')
 }
 function resolveBinding(a,p,m){
   for(const o of m.marks){
     if(o.hit||m.age<o.at)continue
     m.hit=o.hit=true
     const x=p.x-o.x,y=p.y-o.y,d=distance(o,p)
     const side=Math.abs(y*cos(o.h)-x*sin(o.h))
     const hit=m.form==='portrait'?d<=o.r&&cos(atan2(y,x)-o.h)>=cos(o.spread):
       m.form==='knot'?side<=o.width:m.form==='fold'?Math.abs(side-90*Math.round(side/90))<=o.width:d<=o.r
     if(m.form==='twin'&&m.focus&&o===m.marks[0]){
       spark(a.x,a.y-10,m.color,16,82)
       Object.assign(a,m.focus);a.angle=atan2(p.y-a.y,p.x-a.x)
       m.focus=null
     }
     if(hit)hurt(2,0,m.cueText,o)
     spark(o.x,o.y-8,m.color,18,110)
     sound(m.form==='fold'?1310:480,57,.21,.072,'triangle')
     impact(2,.036)
     if(m.rage&&o===m.marks[0])m.cueText={
       twin:'换水 · 远离现身处',
       portrait:'描魂 · 绕到假身正后方',
       knot:'合卺 · 红线转向，侧移',
       fold:'折面 · 横折，移到两道折痕之间'
     }[m.form]
   }
 }
 // Place the spirit on a clear approach to the original target. Near a wall
 // favour another direction over spawning behind cover or on the player.
 function rite(m,p,a){
   const aim=atan2(a.y-p.y,a.x-p.x)
   for(const r of [108,84,64]){
     for(let i=0;i<16;i++){
       const h=aim+(i%2?1:-1)*Math.ceil(i/2)*PI/8
       const o={x:p.x+r*cos(h),y:p.y+r*sin(h)}
       if(beyondArena(o.x,o.y,7)||wall(o.x,o.y,7)||blocked(p,o))continue
       m.orb={...o,h:h+PI,r};break
     }
     if(m.orb)break
   }
   m.walkCue=m.cueText.split('或')[0]
   if(!m.orb)m.cueText=m.walkCue
   m.rite=true;m.reflected=0;m.wind=1.52
   const {form,marks,from,target,rage}=m
   const base=form==='bronze'?from:target
   const h=form==='bronze'?aim+PI:aim
   // The refuge is on the same unobstructed path as the incoming light.
   for(let i=0;i<(rage?2:1);i++){
     const o={...base,at:m.wind+i*.83,h}
     if(form==='debt'){
       o.h=PI/4*i;o.width=15
     }else if(form==='bronze'){
       o.h+=i*PI/6;o.spread=.245;o.r=206
     }else if(form==='lamp'){
       if(!i&&m.orb){
         o.x=p.x+(m.orb.x-p.x)*62/m.orb.r
         o.y=p.y+(m.orb.y-p.y)*62/m.orb.r
       }
       o.r=39
     }else{
       o.h+=i*PI;o.r=98
       o.x+=cos(o.h)*71;o.y+=sin(o.h)*71
       o.shadow={x:o.x+cos(o.h)*54,y:o.y+sin(o.h)*54}
     }
     marks.push(o)
   }
   m.end=marks.at(-1).at+.31
   sound(320,930,.4,.046,'sine')
 }
 function riteHit(form,o,p){
   const dx=p.x-o.x,dy=p.y-o.y,h=atan2(dy,dx)-o.h,d=hypot(dx,dy)
   if(form==='lamp')return d>o.r
   if(form==='moon')return d<=o.r&&distance(o.shadow,p)>o.r
   if(form==='bronze')return d<=o.r&&cos(6*h)>=cos(6*o.spread)
   return min(Math.abs(dx*cos(o.h)+dy*sin(o.h)),Math.abs(dy*cos(o.h)-dx*sin(o.h)))<=o.width
 }
 function riteStep(m,p){
   const {orb,age,form,color}=m
   if(age>=1.08)m.cueText=m.walkCue
   if(orb&&!orb.sent&&age>=.42){
     orb.sent=true
     const b=shot(orb,orb.h,(orb.r-10)/.64,false)
     b.riteOrb=m;b.tint='#60ffe9'
     sound(1130,470,.24,.06,'triangle')
   }
   for(const o of m.marks)if(!o.hit&&age>=o.at){
     m.hit=o.hit=true
     if(riteHit(form,o,p))hurt(2,0,m.walkCue)
     if(m.rage&&o===m.marks[0])m.walkCue=m.cueText={
       debt:'索债 · 斜链将至，横移或纵移',
       bronze:'合掌 · 掌印转向，换到相邻空隙',
       lamp:'引路 · 灯圈回移，跟上青光',
       moon:'捞月 · 月牙翻面，远离红影'
     }[form]
     impact(2.7,.038)
     spark(o.x,o.y,color,16,98)
     sound(form==='bronze'?154:640,56,.27,.08,'triangle')
   }
 }
 // Each beat aims once. Only the next beat may react to a sidestep.
 // [wind-up, forward travel, reach, half-angle]
 const pursuit={
   hunt:[[.81,149,56,1.13],[.49,118,55,1.16],[.53,110,65,1.55]],
   fang:[[.83,214,72,.62],[.91,167,84,.79]],
   lid:[[1.14,78,115,2.24],[.64,26,93,2.55]],
   ram:[[.97,158,134,.25],[.55,90,104,.35],[.88,98,90,1.56]]
 }
 function aimBeat(a,p,m){
   const [wind,travel,reach,spread]=pursuit[m.form][m.beat]
   const h=atan2(p.y-a.y,p.x-a.x),dx=cos(h),dy=sin(h)
   const len=min(travel,distance(a,p)-reach*.46)
   let x=a.x,y=a.y
   for(let i=2;i<=len;i+=2){
     const X=a.x+i*dx,Y=a.y+i*dy
     if(wall(X,Y,10)||beyondArena(X,Y,10))break
     x=X;y=Y
   }
   m.swing={x,y,h,reach,spread,from:{x:a.x,y:a.y}}
   m.age=0;m.wind=wind;m.hit=m.cue=false
   a.angle=h
   sound(m.form==='lid'?90:280,62,wind*.68,.05,'triangle')
 }
 function pursue(a,p,m){
   const {x,y,h,from,reach,spread}=m.swing
   const left=m.wind-m.age
   if(!m.cue&&left<=.13){
     m.cue=true;sound(960,1620,.105,.055,'triangle')
   }
   const k=min(1,max(0,1-left/min(.29,m.wind*.4)))
   a.x=from.x+(x-from.x)*k;a.y=from.y+(y-from.y)*k
   if(left>0)return
   if(!m.hit){
     m.hit=true
     const d=atan2(p.y-y,p.x-x)-h
     if(distance(a,p)<=reach&&cos(d)>=cos(spread)&&!blocked(a,p)){
       if(counter(a,m.form==='lid'?1.34:1.08))return
       hurt(m.form==='hunt'?1:2,0,m.cueText)
     }
     const heavy=m.form==='lid'||m.form==='ram'
     impact(heavy?3:1.6,heavy?.046:.023)
     sound(heavy?182:790,42,.19,.085,'triangle')
     for(let i=-4;i<=4;i++){
       const u=h+spread*i/4
       spark(x+reach*cos(u),y+reach*sin(u),m.color,2,65,u)
     }
   }
   if(left>-.19)return
   if(++m.beat<pursuit[m.form].length-(m.rage?0:1))aimBeat(a,p,m)
   else{a.strike=null;opening(a,.88)}
 }
 function begin(a,p,name){
   const next=alternate[name]
   const [form,cueText,color]=next&&a.alternateSignature?next:styles[name],rage=a.rage
   if(next)a.alternateSignature=!a.alternateSignature
   const from={x:a.x,y:a.y},target={x:p.x,y:p.y}
   const landing=['sky','earth','water'].includes(form)
   const wind=landing?(rage?1.06:1.26):form==='mirror'?1.12:.88
   const m=a.strike={kind:'X',chain:'X',age:0,wind,form,color,cueText,from,target,marks:[],rage,landing,hit:false}
   a.vx=a.vy=a.wind=a.swing=a.poise=0
   m.end=wind+.32
   if(sequences[form]){
     m.order=sequences[form][rage?2:1].split(' ')
     m.end=Infinity
     lockBeat(m,p)
     return
   }
   if(['twin','knot','fold','portrait'].includes(form)){
     bind(m,p,a);return
   }
   if(['debt','bronze','lamp','moon'].includes(form)){
     rite(m,p,a);return
   }
   if(pursuit[form]){
     m.beat=0;aimBeat(a,p,m);return
   }
   if(sequence(m))return
   if(landing){
     m.to=seek(p.x,p.y,a)
     // The compact campaign keeps its evenly spaced dodge lanes.
     m.rays=!rage?[]:a.arena?splinters(name):Array.from({length:8},(_,i)=>({h:i*PI/4+PI/8,v:96}))
     m.radius=form==='earth'?56:form==='sky'?48:42
     sound(form==='sky'?280:185,form==='sky'?1200:38,.48,.07,'triangle')
   }else if(form==='gate'||form==='eyes'){
     m.reflected=0
     const eyes=form==='eyes',count=eyes?(rage?4:3):3
     for(let i=0;i<count;i++){
       const h=atan2(a.y-p.y,a.x-p.x)+(i-(count-1)/2)*(eyes?1.47:.78)
       const o=volleyOrigin(p,h,m.marks,a)
       m.marks.push({...o,h:atan2(p.y-o.y,p.x-o.x),at:.66+i*(rage?.25:.37)})
     }
     m.speed=eyes?151:128
     m.end=max(...m.marks.map(o=>o.at+distance(o,p)/m.speed))+.12
   }else if(form==='trace'){
     m.count=rage?4:3;m.end=(m.count-1)*.32+.98
   }else if(form==='mirror'){
     const h=atan2(a.y-p.y,a.x-p.x)+(p.y<151?1:-1)*PI/2
     m.to=seek(p.x+cos(h)*116,p.y+sin(h)*96,a,p)
     for(const o of [from,m.to])m.marks.push({...o,h:atan2(p.y-o.y,p.x-o.x)})
     sound(1240,240,.5,.06,'sine')
   }else{
     if(form==='eclipse'){
       const d=min(1,85/max(1,distance(a,p)))
       m.target=seek(p.x+(a.x-p.x)*d,p.y+(a.y-p.y)*d,p)
       if(distance(m.target,p)>105)m.target=target
     }
     m.end=form==='eclipse'?1.5:rage?2.15:1.55
     m.wind=form==='eclipse'?1.23:.48
     sound(218,95,.66,.08,'sine')
   }
 }
 function pulse(m){
   const k=min(1,max(0,(m.age-m.wind)/(m.end-m.wind-.15)))
   const phase=m.rage?1-Math.abs(1-k*2):k
   return 24+142*(m.form==='bell'?phase:1-phase)
 }
 function update(a,p,dt){
   const m=a.strike,{form,from,wind,age,color,rage}=m
   m.age+=dt
   const t=m.age,k=min(1,t/wind)
   const contact=(o,r,n)=>{
     spark(o.x,o.y-5,color,16,106)
     if(distance(o,p)<=r)hurt(n,0,m.cueText)
   }
   if(m.swing)return pursue(a,p,m)
   if(m.order){
     advanceBeat(a,p,m)
   }else if(m.bound)resolveBinding(a,p,m)
   else if(m.rite)riteStep(m,p)
   else if(m.sequence){
     let struck=false,danger=false
     for(const o of m.marks){
       if(o.hit)continue
       if(form==='hush'){
         if(t<o.at-.36){o.x=p.x;o.y=p.y;continue}
         if(!o.lock){o.lock=true;sound(1240,850,.3,.09,'sine')}
       }
       if(t<o.at)continue
       struck=o.hit=true
       const d=o.h===undefined?distance(o,p):Math.abs((p.x-o.x)*sin(o.h)-(p.y-o.y)*cos(o.h))
       if(form==='hush'?d>o.r:d<=o.r&&d>=(o.inner||0))danger=true
     }
     if(struck){
       m.hit=true
       if(danger)hurt(form==='stomp'||form==='ride'?2:1,0,m.cueText)
       const heavy=form==='stomp'||form==='palm'||form==='ride'
       impact(heavy?3:1,heavy?.04:.02)
       sound(heavy?138:930,heavy?30:152,.21,.08,heavy?'triangle':'sine')
     }
   }else if(m.landing){
     const fly=form==='sky',q=min(1,max(0,(k-.16)/.78))
     const travel=fly?q*q:q*q*(3-2*q)
     a.x=from.x+(m.to.x-from.x)*travel;a.y=from.y+(m.to.y-from.y)*travel
     a.lift=fly?min(1,q*4,(1-q)*4)*71:q>0&&q<1?24:0
     if(age<wind*.73&&k>=.73)sound(fly?1490:100,fly?100:610,.26,.08,'triangle')
     if(!m.hit&&k===1){
       m.hit=true;a.lift=0
       contact(m.to,m.radius,2);impact(4,.047);sound(0,0,.24,.12,'noise',fly?1200:390)
       for(const ray of m.rays)shot(a,ray.h,ray.v,false)
       if(form==='water')sound(940,128,.32,.06,'sine')
       if(form==='earth')sound(116,32,.29,.105,'triangle')
     }
   }else if(form==='trace'){
     if(m.marks.length<m.count&&t>=m.marks.length*.32){
       m.marks.push({x:p.x,y:p.y,at:t+.72});sound(460,108,.14,.044,'triangle')
     }
     for(const o of m.marks)if(!o.hit&&t>=o.at){
       o.hit=true;contact(o,32,1);sound(970,90,.11,.052,'triangle')
     }
   }else if(form==='eyes'||form==='gate'){
     for(const o of m.marks)if(!o.hit&&t>=o.at){
       o.hit=true;shot(o,o.h,m.speed,false).omen=m
       if(rage&&form==='gate')shot(o,o.h+.34,m.speed,false).omen=m
       spark(o.x,o.y,color,8,72);sound(form==='gate'?170:850,65,.16,.08,'triangle')
     }
   }else if(form==='mirror'){
     if(k===1&&!m.hit){
       m.hit=true
       const hit=m.marks.some(o=>Math.abs((p.x-o.x)*sin(o.h)-(p.y-o.y)*cos(o.h))<=15)
       if(hit)hurt(2,0,m.cueText)
       Object.assign(a,m.to);sound(1480,90,.21,.075,'triangle');impact(3,.035)
       for(const o of m.marks)spark(o.x,o.y-8,color,13,102)
       if(rage)for(const o of m.marks)shot(o,o.h,114,false)
     }
   }else if(form==='eclipse'){
     if(k===1&&!m.hit){
       m.hit=true
       if(distance(p,m.target)>46)hurt(2,0,m.cueText)
       sound(160,30,.26,.1,'triangle');impact(3,.04)
       if(rage)for(let i=0;i<10;i++)shot(a,i*tau/10,90,false)
     }
   }else if(k===1){
     if(!m.hit){m.hit=true;sound(355,72,.6,.1,'sine')}
     const d=distance(p,from)
     const pass=rage&&t>(m.end+wind-.15)/2?2:1
     if(m.pass!==pass&&Math.abs(d-pulse(m))<9){
       m.pass=pass;hurt(1,0,m.cueText)
     }
   }
   if(t>=m.end){
     a.strike=null;a.lift=0;opening(a,m.order?1:m.landing?.92:.65)
   }
 }
 function paint(a,anim){
   const m=a.strike,{form,from,color:c,age:t,wind,hit}=m
   const k=min(1,t/wind)
   const ring=(x,y,r,col,w=1)=>arc(x,y,r,0,tau,col,w)
   function seal(o,r,f,spent){
     const {x,y}=o
     glow(x,y,r+6,spent?c+'df':'#ff173f80')
     ring(x,y,r,spent?ivory:red,2)
     if(!spent)ring(x,y,max(1,r*(1-f)),ivory)
     for(let i=0;i<8;i++){
       const h=i*PI/4+f*.65
       line(x+cos(h)*(r-5),y+sin(h)*(r-5),x+cos(h)*(r+3),y+sin(h)*(r+3),c,2)
     }
   }
   function shade(o,alpha){
     g.save();g.globalAlpha=alpha
     window.drawFighter(g,{...a,x:o.x,y:o.y,lift:0,hit:0},anim)
     g.restore()
     px(o.x-5,o.y-21,10,2,c)
   }
   g.save();clipArena()
   if(m.order){
     const o=m.beat,{x,y,r,type}=o,f=min(1,(t-o.start)/(o.at-o.start))
     if(o.ready&&!o.hit)ring(a.x,a.y-12,21,'#5dfdf2',3)
     if(type==='light'){
       g.beginPath();g.rect(0,0,480,270);g.moveTo(x+r,y);g.arc(x,y,r,0,tau)
       g.fillStyle=o.hit?'#b6163a91':'#37092089';g.fill('evenodd')
       glow(x,y,32,'#4fffd782');ring(x,y,r,'#59ffe9',2);ring(x,y,r+60*(1-f),ivory)
       px(x-4,y-9,9,14,dark);px(x-3,y-7,7,10,'#59ffe9');px(x,y-12,1,20,ivory)
     }else if(type==='burst'){
       seal(o,r,f,o.hit)
       if(form==='drum')ring(x,y,r*f,c,3)
     }else{
       for(const h of type==='cross'?[o.h,o.h+PI/2]:[o.h]){
         g.save();g.translate(x,y);g.rotate(h)
         window.combatInk.lane(g,r,f,c,form,o.hit)
         g.restore()
       }
       if(form==='rider'){
         const d=115*(1-f)
         shade({x:x-cos(o.h)*d,y:y-sin(o.h)*d},.42+.38*f)
       }
     }
   }else if(m.bound){
     for(const o of m.marks){
       const {x,y,h,at,r,width:w,spread}=o,lead=at===wind?wind:.8
       if(t<at-lead||t>at+.15)continue
       const f=min(1,1+(t-at)/lead),edge=o.hit?ivory:f>.8?c:red
       if(form==='twin'){
         seal(o,r,f,o.hit)
         for(let j=0;j<4;j++)arc(x,y,r-7-j*6,3*t+j,3*t+j+2,c,2)
         continue
       }
       g.save();g.translate(x,y);g.rotate(h)
       if(form==='portrait'){
         g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-spread,spread);g.closePath()
         g.fillStyle=o.hit?c+'99':'#ff255740';g.fill()
         for(const s of [-1,1])line(0,0,r*cos(spread),s*r*sin(spread),edge)
         arc(0,0,r,-spread,spread,edge,2)
         arc(0,0,r-5,-spread,(2*f-1)*spread,ivory,2)
       }else if(form==='knot'){
         px(-510,-w,1020,w*2,o.hit?'#ffddd2af':'#ff114344')
         for(const s of [-1,1]){
           const z=i=>s*(1-f)*10*sin(i*.08+t*6)
           px(-510,s*w,1020,1,edge)
           for(let j=-500;j<500;j+=4){
             line(j,z(j),j+4,z(j+4),s>0?c:red,2)
           }
         }
       }else{
         const len=h?250:470
         for(let j=-5;j<=5;j++){
           const y=j*90
           px(-len,y-w,2*len,w*2,o.hit?'#ffeccaad':'#ff543444')
           for(const s of [-1,1]){
             px(-len,y+s*w,2*len,1,edge)
             px(-len,y+s*w*(1-f),2*len,1,ivory)
           }
           for(let i=-len;i<len;i+=14)px(i,y,7,1,c)
         }
       }
       g.restore()
     }
     if(m.focus){
       const {x,y}=m.focus,Y=y-19+2*sin(t*7),q=1+.08*sin(12*t)
       glow(x,Y,22,c+'88')
       if(form==='twin'){
         shade(m.focus,.58)
         oval(x,y,15,4,'#74ffff7a')
       }else if(form==='portrait'){
         g.save();g.globalAlpha=.78
         window.drawFighter(g,{kind:'hero',x,y,angle:m.marks[0].h},anim)
         g.restore()
         px(x-7,Y-4,14,4,dark);px(x-4,Y-3,9,2,c)
       }else if(form==='knot'){
         for(const s of [-1,1]){
           ring(x+s*6,Y-3,6,dark,4);ring(x+s*6,Y-3,6,red,2)
           line(x,Y,x+s*9,Y+13,red,3);px(x+s*9-1,Y+12,4,3,'#ffcf53')
         }
         px(x-3,Y-3,7,7,'#ffcf53');px(x-1,Y-1,3,3,red)
       }else{
         px(x-10,Y-10,21,19,dark);px(x-8,Y-8,17,16,ivory);px(x,Y-8,2,16,c)
         for(const s of [-1,1])line(x+s*3,Y,x+s*7,Y-3,dark,2)
         px(x-3,Y+4,7,2,red)
       }
       if(!hit)for(let j=0;j<4;j++)arc(x,Y,16*q,j*PI/2+.28,j*PI/2+1.2,'#66ffe4',2)
     }
   }else if(m.rite){
     const {orb}=m
     for(const o of m.marks){
       const {x,y,h,r,at}=o,lead=at===wind?wind:.8
       if(t<at-lead||t>at+.16)continue
       const f=min(1,1+(t-at)/lead),edge=o.hit?ivory:f>.83?c:red
       g.save();g.translate(x,y);g.rotate(h)
       g.fillStyle=o.hit?c+'9a':'#f3345040'
       if(form==='debt'){
         for(let i=0;i<2;i++){
           g.rotate(PI/2)
           const w=o.width
           g.fillStyle=o.hit?c+'aa':'#ff35433d';g.fillRect(-512,-w,1024,2*w)
           for(const s of [-1,1]){
             px(-512,s*w,1024,1,edge)
             for(let j=0;j<480;j+=18){
               const X=s*(j+16*f)
               line(X-5,0,X+6,0,dark,4)
               if(j%36)line(X-4,0,X+5,0,c,2)
               else {px(X-4,-3,10,6,c);px(X-2,-2,6,4,dark)}
             }
           }
         }
         ring(0,0,18*(1-f)+2,ivory,2)
       }else if(form==='bronze'){
         const w=o.spread
         for(let i=0;i<6;i++){
           g.rotate(PI/3)
           g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-w,w);g.fillStyle=o.hit?c+'aa':'#fa493641';g.closePath();g.fill()
           for(const s of [-1,1])line(0,0,r*cos(w),s*r*sin(w),edge)
           arc(0,0,r,-w,w,edge)
           const u=26+f*(r-44)
           px(u-14,-8,17,16,dark);px(u-12,-6,14,12,c)
           for(let j=-2;j<=2;j++)px(u,j*3,10-Math.abs(j)*2,2,ivory)
           px(u-9,-2,6,4,dark)
         }
       }else if(form==='lamp'){
         g.rotate(-h)
         oval(0,0,r,r,'#46ffc84d');ring(0,0,r,'#73ffe4',2)
         ring(0,0,r+40*(1-f),ivory)
         for(const s of [-1,1]){
           const X=s*r
           px(X-5,-16,11,17,dark);px(X-4,-14,9,12,c);px(X-1,-12,3,8,ivory)
           px(X,-1,2,7,red)
         }
       }else{
         const q=Math.acos(27/r)
         g.beginPath();g.arc(0,0,r,q,tau-q);g.arc(54,0,r,PI+q,PI-q,true)
         g.closePath();g.fill();g.strokeStyle=edge;g.lineWidth=2;g.stroke()
         arc(0,0,r-4,q,q+(tau-2*q)*max(.001,f),ivory,2)
       }
       g.restore()
     }
     if(orb&&!orb.sent){
       const X=orb.x,Y=orb.y-11
       for(let i=14;i<orb.r;i+=8)px(X+i*cos(orb.h),Y+i*sin(orb.h),2,2,'#8dffed')
       glow(X,Y,17,'#56ffd995');ring(X,Y,13-16*t,'#76fff0',2)
       px(X-2,Y-2,5,5,ivory)
     }
   }else if(m.swing){
     const {x,y,h,spread,reach:r,from}=m.swing
     const tint=m.cue?'#62fff4':red
     if(!hit&&distance(from,m.swing)>15){
       for(let i=0;i<6;i++){
         const q=(i+k)/6
         px(from.x+(x-from.x)*q,from.y+(y-from.y)*q,3,2,c)
       }
       if(k>.67)shade(from,.29)
     }
     g.save();g.translate(x,y);g.rotate(h)
     g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-spread,spread);g.closePath()
     g.fillStyle=hit?c+'75':'#ff304337';g.fill()
     for(const s of [-1,1])line(0,0,cos(spread)*r,s*sin(spread)*r,tint)
     arc(0,0,r,-spread,spread,hit?ivory:tint,2)
     arc(0,0,r-4,-spread,(2*k-1)*spread,ivory,2)
     if(form==='fang'){
       for(const s of [-1,1])for(let i=1;i<=4;i++){
         const u=s*i*spread/5
         line(r*cos(u),r*sin(u),r*cos(u)-12,r*sin(u)-s*8,ivory,3)
       }
     }else if(form==='ram'){
       for(let i=24;i<r;i+=18)for(const s of [-1,1])line(i-6,s*6,i,0,i<r*k?ivory:c,2)
     }else if(form==='lid'){
       const u=(2*k-1)*spread
       g.rotate(u);px(0,-2,r,4,dark);px(r-33,-7,33,14,c);px(r-30,-5,29,10,dark)
       px(r-21,-1,12,2,ivory);px(r-17,-4,2,8,ivory)
     }else for(let j=-1;j<=1;j++)arc(0,0,r-9+j*4,-spread*k,spread*k,c)
     g.restore()
     if(m.cue&&!hit){
       glow(a.x,a.y-25,17,'#4fffffab')
       line(a.x-12,a.y-25,a.x+12,a.y-25,ivory,2)
       line(a.x,a.y-32,a.x,a.y-18,ivory,2)
     }
   }else if(m.sequence){
     for(const o of m.marks){
       const {x,y,r,at,h,inner}=o
       const lead=at===wind?wind:form==='seam'?.81:.59
       if(t<at-lead||t>at+.19)continue
       const f=min(1,1+(t-at)/lead)
       if(form==='hush'){
         if(o.lock)oval(x,y,r,r,'#76ffde4f')
         ring(x,y,r,c,2);ring(x,y,r+39*(1-f),ivory)
         for(let j=-4;j<=4;j++){
           const height=o.lock?1:2+6*Math.abs(sin(12*t+j))
           px(x+4*j-1,y-33-height,2,height*2,o.lock?ivory:c)
         }
       }else if(h!==undefined){
         g.save();g.translate(x,y);g.rotate(h)
         px(-540,-r,1080,2*r,o.hit?c+'94':'#ff315638')
         for(const s of [-1,1])px(-540,s*r,1080,1,red)
         if(form==='ride'){
           if(h===PI)g.scale(1,-1)
           for(let i=-5;i<=5;i++){
             const u=104*i+94*f
             for(const s of [-1,1])line(u-11,s*10,u,0,o.hit?ivory:c,3)
             const stride=sin(24*t+i),y=stride>0?-2:0
             // Torn pennant, empty collar, spectral mane and galloping hooves.
             px(u-68,y-13,26,2,c);px(u-58,y-10,19,2,c)
             px(u-45,y-17,10,13,dark);px(u-44,y-17,8,2,red)
             px(u-48,y-13,16,4,dark);px(u-44,y-10,9,2,c)
             line(u-47,y-4,u-57,y-8+3*stride,c,3)
             px(u-50,y-6,27,12,dark);px(u-45,y-5,12,6,c)
             px(u-43,y-5,8,4,dark)
             px(u-31,y-13,9,13,dark);px(u-28,y-15,12,8,c)
             px(u-26,y-18,3,4,c);px(u-23,y-13,3,2,dark)
             px(u-21,y-9,6,4,c)
             for(const d of [0,17])line(u-45+d,y+4,u-46+d+6*stride,13,dark,4)
             for(const d of [0,16])line(u-43+d,6,u-47+d+5*sin(24*t+d),15,c,3)
           }
         }else if(form==='seam'){
           for(let j=-540;j<540;j+=30){
             const u=j+30*f
             line(u-9,3,u+9,-3,ivory,2);line(u+9,-3,u+21,3,c)
           }
         }else{
           px(-540,-r*f,1080,2*r*f,dark+'ba')
           for(let j=-540;j<540;j+=12)px(j,-r*f*sin(j),6,3,c)
         }
         if(o.hit)px(-540,-2,1080,4,ivory)
         g.restore()
       }else if(inner){
         g.beginPath();g.arc(x,y,r,0,tau);g.moveTo(x+inner,y);g.arc(x,y,inner,0,tau)
         g.fillStyle=o.hit?c+'99':'#ff395553';g.fill('evenodd')
         ring(x,y,inner,'#69ffd8',2);ring(x,y,r,red,2);ring(x,y,r-(r-inner)*f,c,2)
       }else{
         seal(o,r,f,o.hit)
         if(form==='stomp'){
           const Y=y-26*(1-f)
           oval(x,Y+9,14,19,dark)
           for(let j=-2;j<=2;j++)oval(x+j*9,Y-17+j*j,4,6,c)
         }else{
           for(let j=0;j<3;j++)arc(x,y,5+j*4,t,t+5,c,2)
         }
       }
     }
   }else if(m.landing){
     seal(m.to,m.radius,k,hit)
     if(!hit&&k>.28){
       for(const {h,v} of m.rays){
         const x=m.to.x+cos(h)*(m.radius+5),y=m.to.y+sin(h)*(m.radius+5)
         const l=v*.13
         line(x,y,x+cos(h)*l,y+sin(h)*l,dark,4)
         line(x+1,y+1,x+1+cos(h)*l,y+1+sin(h)*l,k>.8?ivory:red,2)
       }
     }
     if(hit){
       const f=min(1,(t-wind)/.31)
       for(let j=0;j<12;j++){
         const h=j*tau/12,r=m.radius*(.42+.58*f)
         const x=m.to.x+cos(h)*r,y=m.to.y+sin(h)*r*.65-23*sin(PI*f)
         if(form==='sky')line(x,y,x+cos(h)*7,y+sin(h)*7,c,3)
         else if(form==='earth'){px(x-3,y-2,7,5,dark);px(x-2,y-2,5,2,c)}
         else line(x,y,x-3*cos(h),y+7,c,2)
       }
     }
     if(form!=='sky'){
       const x=a.x,y=a.y
       if(form==='earth'){
         for(let j=0;j<7;j++){
           const h=2.4*j+t*.32,r=hit?m.radius:31
           const X=x+cos(h)*r*.64,Y=y+sin(h)*r*.4
           line(x,y,X,Y,dark,5);line(X,Y,x+cos(h+.2)*r,y+sin(h+.2)*r*.66,dark,4)
           line(x,y,X,Y,c,2)
         }
       }
       oval(x,y,22,7,dark)
       for(let i=0;i<3;i++){
         const r=6+((i*9+t*57)%27)
         if(form==='water'){
           g.save();g.translate(x,y);g.scale(1,.33);ring(0,0,r,c,2);g.restore()
         }else for(const d of [-1,1]){
           line(x+d*(r-6),y-4,x+d*r,y+3,c,2)
           line(x+d*r,y+3,x+d*(r+6),y-2,'#bf7348',2)
         }
       }
       for(let i=0;i<12;i++){
         const h=i*2.4,r=hit?m.radius:21,f=(t*2+i*.33)%1
         px(x+r*cos(h),y+sin(h)*r*.5-24*f*(1-f)*4,3,4,i%2?c:ivory)
       }
     }else if(!hit){
       for(let i=0;i<12;i++){
         const q=max(0,k-i*.038)
         const x=from.x+(m.to.x-from.x)*q,y=from.y+(m.to.y-from.y)*q
         px(x+sin(t*9+i)*13,y+cos(i*3)*8,5,2,i%2?c:ivory)
       }
     }
   }else if(form==='trace'){
     for(const o of m.marks){
       const q=1+(t-o.at)/.72
       if(q>1.27)continue
       seal(o,32,min(1,q),o.hit);shade({...o,y:o.y-12*(1-min(1,q))},.22+.48*min(1,q))
       if(o.hit)for(const s of [-1,1])line(o.x+s*23,o.y+5,o.x+s*6,o.y-24,c,3)
       if(o.hit)line(o.x-22,o.y+13,o.x+22,o.y-26,ivory,3)
     }
   }else if(form==='gate'||form==='eyes'){
     for(const o of m.marks){
       const {x,y,h}=o,f=max(0,min(1,1+(t-o.at)/.58))
       if(t-o.at>.24)continue
       glow(x,y,28,c+'85')
       if(form==='gate'){
         for(const d of [-1,1]){
           px(x+d*12-2,y-18,5,30,dark);px(x+d*12,y-18,2,30,c)
           px(x+d*(4+f*4)-3,y-13,6,22,'#9b2936')
           px(x+d*(4+f*4)-1,y-8,2,7,ivory)
         }
         px(x-17,y-19,35,3,c);px(x-12,y+10,25,3,c)
       }else{
         oval(x,y,18,10,dark);oval(x,y,15,2+7*f,ivory)
         oval(x+3*cos(h),y+3*sin(h),5,2+5*f,c);px(x-1,y-3,3,7,dark)
       }
       if(!o.hit)for(const dir of form==='gate'&&m.rage?[h,h+.34]:[h]){
         for(let j=16;j<65;j+=8)px(x+j*cos(dir),y+j*sin(dir),2,2,f>.8?red:ivory)
       }
     }
   }else if(form==='mirror'){
     shade(hit?from:m.to,.68)
     for(const o of m.marks){
       g.save();g.translate(o.x,o.y);g.rotate(o.h)
       px(-500,-15,1000,30,'#f6527950')
       for(const s of [-1,1])px(-500,s*15,1000,2,red)
       px(-500,-1,1000,hit?5:1,hit?ivory:c);g.restore()
     }
     seal(m.target,20,k,hit)
   }else if(form==='eclipse'){
     const {x,y}=m.target
     g.beginPath();g.rect(0,0,480,270);g.moveTo(x+46,y);g.arc(x,y,46,0,tau)
     g.fillStyle=hit?'#d3448790':'#30093893';g.fill('evenodd')
     ring(x,y,46,'#5dfdf2',2);ring(x,y,46+(1-k)*94,c)
     for(let i=0;i<16;i++){
       const h=i*PI/8+t*.45
       line(x+cos(h)*48,y+sin(h)*48,x+cos(h+.12)*75,y+sin(h+.12)*75,c,2)
     }
   }else{
     const r=pulse(m),{x,y}=from
     ring(x,y,r-9,c);ring(x,y,r+9,c)
     ring(x,y,r,k===1?red:ivory,k===1?3:1)
     for(let i=0;i<16;i++){
       const h=i*PI/8+t
       px(x+r*cos(h)-2,y+r*sin(h)-2,5,5,dark)
       px(x+r*cos(h)-1,y+r*sin(h)-1,3,3,c)
     }
   }
   g.restore()
 }
 function wings(a){
   const m=a.strike
   if(m?.form!=='sky'||!a.lift)return
   const spread=a.lift/71
   for(const s of [-1,1])for(let i=0;i<7;i++){
     const x=a.x+s*9,y=a.y-22+i*2
     const X=x+s*(46-4*i)*spread,Y=y+(-27+6*i+8*sin(m.age*15))*spread
     line(x,y,X,Y,dark,6);line(x,y,X,Y,i%2?m.color:ivory,4)
     line(X,Y,X-s*6,Y+4,red,2)
   }
 }
 return {styles,begin,update,paint,wings,seek}
}
