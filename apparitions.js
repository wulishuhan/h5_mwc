// A signature owns its timing, contact points and drawings. Dropping the strike
// (death, phase change or taboo) also discards every pending contact.
window.createApparitions=function({g,px,line,arc,oval,glow,clipArena,wall,beyondArena,shot,spark,sound,hurt,impact,opening}){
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
   吞城兽:['earth','地陷 · 离开裂口','#ffb15a'],
   阴邮差:['trace','阴驿 · 远离旧脚印','#6af5c6'],
   狐新娘:['mirror','狐影 · 离开交叉爪痕','#96dfff'],
   叩天烛龙:['sky','烛龙落 · 躲开火印','#ff7451'],
   归土将:['earth','起坟 · 移出裂土','#c7f690'],
   井底蛟:['water','蛟翻身 · 离开水眼','#77dbff'],
   白丧客:['sky','飞灰 · 离开纸钱落印','#edf5ff'],
   剪影婆:['trace','剪魂 · 避开旧影','#ff85ab'],
   窥天客:['eyes','百目 · 弹反两发破招','#94ff9a']
 }
 const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 function seek(x,y,fallback,away){
   for(let r=0;r<=200;r+=12)for(let i=0;i<(r?16:1);i++){
     const X=x+r*cos(i*PI/8),Y=y+r*sin(i*PI/8)
     if(!beyondArena(X,Y,13)&&!wall(X,Y,13)&&(!away||hypot(X-away.x,Y-away.y)>76))return {x:X,y:Y}
   }
   return {x:fallback.x,y:fallback.y}
 }
 function begin(a,p,name){
   const [form,cueText,color]=styles[name],rage=a.rage
   const from={x:a.x,y:a.y},target={x:p.x,y:p.y}
   const landing=['sky','earth','water'].includes(form)
   const wind=landing?(rage?1.06:1.26):form==='mirror'?1.12:.88
   const m=a.strike={kind:'X',chain:'X',age:0,wind,form,color,cueText,from,target,marks:[],rage,landing,hit:false}
   a.vx=a.vy=a.wind=a.swing=a.poise=0
   m.end=wind+.32
   if(landing){
     m.to=seek(p.x,p.y,a)
     m.radius=form==='earth'?56:form==='sky'?48:42
     sound(form==='sky'?280:185,form==='sky'?1200:38,.48,.07,'triangle')
   }else if(form==='gate'||form==='eyes'){
     m.reflected=0
     const eyes=form==='eyes',count=eyes?(rage?4:3):3
     for(let i=0;i<count;i++){
       const h=atan2(a.y-p.y,a.x-p.x)+(i-(count-1)/2)*(eyes?1.47:.78)
       const o=seek(p.x+cos(h)*125,p.y+sin(h)*91,a,p)
       m.marks.push({...o,h:atan2(p.y-o.y,p.x-o.x),at:.66+i*(rage?.25:.37)})
     }
     m.end=m.marks.at(-1).at+.76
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
   if(m.landing){
     const fly=form==='sky',q=min(1,max(0,(k-.16)/.78))
     const travel=fly?q*q:q*q*(3-2*q)
     a.x=from.x+(m.to.x-from.x)*travel;a.y=from.y+(m.to.y-from.y)*travel
     a.lift=fly?min(1,q*4,(1-q)*4)*71:q>0&&q<1?24:0
     if(age<wind*.73&&k>=.73)sound(fly?1490:100,fly?100:610,.26,.08,'triangle')
     if(!m.hit&&k===1){
       m.hit=true;a.lift=0
       contact(m.to,m.radius,2);impact(4,.047);sound(0,0,.24,.12,'noise',fly?1200:390)
       if(rage)for(let i=0;i<8;i++)shot(a,i*PI/4+PI/8,96,false)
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
       o.hit=true;shot(o,o.h,form==='gate'?128:151,false).omen=m
       if(rage&&form==='gate')shot(o,o.h+.34,128,false).omen=m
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
     a.strike=null;a.lift=0;opening(a,m.landing?.92:.65)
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
   if(m.landing){
     seal(m.to,m.radius,k,hit)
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
       if(!o.hit)for(let j=16;j<65;j+=8)px(x+j*cos(h),y+j*sin(h),2,2,f>.8?red:ivory)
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
 return {styles,begin,update,paint,wings}
}
