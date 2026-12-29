// Boss cut-ins use the exact combat sprites enlarged without interpolation.
;(()=>{
 const cards=[
   ['雨夜来客','鬼火亮起青环时，挥刀弹反','#ffb85e','#832d38'],
   ['寒江旧渡','引冰陨到她身旁，再闪开','#9eeaff','#155783'],
   ['纸人点睛','离开赤纹火道，诱敌入阵','#ff944b','#a62224'],
   ['身后脚步','竹刃交叉，避开绿色斩线','#c2f987','#236143'],
   ['十三街主','贴近卖寿郎，或远离金沙震环','#ffe17a','#9e5922'],
   ['摄魂双瞳','双瞳锁定时，移开或弹反','#ee9eff','#682277'],
   ['镜内囚徒','避开双花印，弹回飞樱','#ffafce','#9e2950'],
   ['负钟行者','钟波向外扩散，迎着波纹闪避','#ffdc93','#83612f'],
   ['吞天之影','躲进血线间隙，狂化后提防追弹','#ff665d','#990f27']
 ]
 const {round,min,max,cos,sin,PI}=Math
 const clamp=n=>min(1,max(0,n)),ink='#080d1b',paper='#fff4d6'
 let head,plate
 window.introSound=function(stage,sound){
   const heavy=stage===8||stage===7||stage===2
   sound(0,0,heavy?.26:.17,heavy?.12:.084,'noise')
   sound([185,280,127,321,156,216,371,112,97][stage],heavy?26:46,heavy?.49:.27,.117,'triangle')
   if(stage===7)sound(492,437,.65,.029)
   if(stage===8)sound(72,21,.86,.11)
 }
 window.paintIntro=function(u,t,stage,touch,chapter,file){
   const duration=file?3.2:1.85
   if(!cards[stage])return
   if(!head){
     head=document.createElement('canvas');head.width=head.height=64
     plate=document.createElement('canvas');plate.width=480;plate.height=270
   }
   const {name:place,boss:name}=chapter
   const [subtitle,tip,c,shade]=cards[stage]
   const title=chapter.pattern?'异境守关':subtitle,copy=chapter.pattern?chapter.hint:tip
   const g=plate.getContext('2d'),h=head.getContext('2d')
   const slide=(1-clamp(t/.29))**3,exit=clamp((t-duration+.18)/.18)**3
   const kick=round(5*sin(t*108)*(1-clamp(t/.31)))
   const cx=round(110+7*t-120*slide-86*exit)+kick,cy=129
   function box(x,y,w,b,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,b)}
   function ray(x,y,dx,dy,width,col){
     const steps=max(1,Math.ceil(max(Math.abs(dx),Math.abs(dy))/3))
     g.fillStyle=col
     for(let j=0;j<steps;j++){
       const f=j/steps
       g.fillRect(round(x+dx*f),round(y+dy*f),3,max(1,round(width*(1-f))))
     }
   }
   function ring(r,start,span,col,w=1){
     g.fillStyle=col
     for(let j=0;j<r*span;j++){
       const a=start+j/r
       g.fillRect(round(cx+cos(a)*r),round(cy+sin(a)*r),w,w)
     }
   }
   g.clearRect(0,0,480,270)
   box(0,0,480,270,'#04091999')
   const bg=g.createLinearGradient(0,0,480,0)
   bg.addColorStop(0,shade);bg.addColorStop(.21,c);bg.addColorStop(.44,shade);bg.addColorStop(.58,ink);bg.addColorStop(1,'#121329')
   // Rough brush borders frame the two moving layers.
   for(let x=0;x<480;x+=2){
     const y=round(54-x*.054+sin(x*.07)*2+sin(x*1.22)),b=round(237-x*.054+sin(x*.42)*1.5)
     box(x,y-4,2,b-y+8,ink)
     box(x,y,2,b-y,bg)
     if(x%10)box(x,y-2,2,1,c)
     if(x%16)box(x,b+2,2,1,c)
   }
   for(let i=0;i<34;i++){
     const x=(i*137+round(t*46))%480,y=round(51-x*.054)
     const edge=i%2?y-7-i%13:y+197+i%12
     ray(x,edge,14+i%11*6,-3,i%3+1,i%4?ink:c)
   }
   g.save()
   g.beginPath();g.rect(0,45,252,175);g.clip()
   for(let i=0;i<44;i++){
     const x=(i*73+t*(270+i%5*82))%610-112,y=67+(i*37)%144
     if(x>200&&y>71&&y<199)continue
     const w=47+i%9*11
     ray(x,y,w,-w*.08,i%6+1,i%4===0?paper+'cc':i%3?ink+'6f':c+'72')
   }
   g.restore()
   for(const d of [-1,1]){
     for(let i=0;i<12;i++){
       const a=i*PI/6+d*t*.35
       ring(d>0?102:93,a,.41,d>0?c:ink+'ac',2)
       if(i%2===0)ring(96,a,.17,paper)
     }
   }
   h.clearRect(0,0,64,64)
   window.drawFighter(h,{kind:'boss',design:chapter.design,x:32,y:55,angle:PI/2,stage,rage:stage===8},t)
   const scale=stage===8?4:5
   g.save()
   g.beginPath();g.rect(0,21,240,208);g.clip()
   g.imageSmoothingEnabled=false
   g.drawImage(head,cx-scale*32,cy-scale*28+kick,64*scale,64*scale)
   g.restore()
   for(let j=0;j<12;j++){
     const y=189+j*4+(j%2)*2
     ray(-8,y,31+(j*13)%57,-5,2+j%4,j%4?ink:c)
   }
   // Dry ink separator and the opening edge glint.
   for(let y=43;y<225;y++){
     const x=round(249-y*.24+sin(y*8)*1.2)
     box(x,y,13,1,ink);box(x+3,y,3,1,c)
     if(y%7)box(x-4,y,1,1,paper)
   }
   const gleam=clamp(1-Math.abs(t-.26)*6)
   g.globalAlpha=gleam
   for(let i=0;i<4;i++)ray(cx-152,146+i,297,-26,3,paper)
   g.globalAlpha=1
   for(let i=0;i<32;i++){
     const x=(43*i+37*t)%480,y=213-(t*(38+i%5*7)+73*i)%173
     if(x>231&&x<447&&y>60&&y<198)continue
     box(x,y,2+i%3,2,i%4?c:paper)
   }
   u.save();u.imageSmoothingEnabled=false;u.drawImage(plate,0,0)
   u.textAlign='center';u.textBaseline='middle'
   function label(s,x,y,n,col){
     u.fillStyle=col
     u.font='bold '+n+'px "Microsoft YaHei",sans-serif'
     u.fillText(s,x,y)
   }
   u.translate(round(slide*122+exit*148)-kick,0)
   label(place+'   ·   '+(file?.title||title),345,73,10.5,c)
   const gradient=u.createLinearGradient(0,96,0,155)
   gradient.addColorStop(0,paper);gradient.addColorStop(.44,'#fffbe6');gradient.addColorStop(1,c)
   u.lineJoin='round';u.strokeStyle=ink;u.lineWidth=4
   const size=Math.min(58,144/name.length)
   u.font='bold '+size+'px KaiTi, STKaiti, "Microsoft YaHei", serif'
   for(let i=0;i<name.length;i++){
     const x=324+(i-(name.length-1)/2)*size,y=i%2?128:121
     u.strokeText(name[i],x,y+3);u.fillStyle=shade;u.fillText(name[i],x,y+3)
     u.fillStyle=gradient;u.fillText(name[i],x,y)
   }
   u.fillStyle='#b22a27';u.fillRect(400,106,15,31)
   u.fillStyle=paper;u.fillRect(401,107,13,29)
   u.fillStyle='#b22a27';u.fillRect(402,108,11,27)
   label(stage===8?'禁':'现',407.5,115,8,paper)
   label(stage===8?'忌':'身',407.5,128,8,paper)
   u.fillStyle=c
   for(const d of [-1,1])u.fillRect(d<0?266:351,166,73,1)
   for(let i=-3;i<=3;i++)u.fillRect(342+Math.abs(i),166+i,7-2*Math.abs(i),1)
   if(file)label('「'+file.quote+'」',336,185,Math.min(11,240/(file.quote.length+2)),paper)
   label(copy,345,file?211:186,9.3,file?c:paper)
   u.restore()
   u.save()
   u.textAlign='center';u.textBaseline='middle'
   u.fillStyle='#060b19cc';u.fillRect(0,246,480,24)
   label(touch?'轻触跳过':'点击 / 回车跳过',434,258,7.5,paper)
   u.fillStyle=c;u.fillRect(0,268,480*clamp(t/duration),2)
   u.restore()
 }
})()

