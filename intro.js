// Boss cut-ins use the exact combat sprites enlarged without interpolation.
;(()=>{
 const cards=[
   ['听雨寺','守殿夜叉','赤鬼','鬼火亮起青环时，挥刀弹反','#ffb85e','#832d38'],
   ['霜月渡','凝霜灵狐','雪魄','引冰陨到她身旁，再闪开','#9eeaff','#155783'],
   ['烬火台','熔炉之主','焚心','离开赤纹火道，诱敌入阵','#ff944b','#a62224'],
   ['竹影涧','藏锋竹客','青篁','竹刃交叉，避开绿色斩线','#c2f987','#236143'],
   ['星沙城','流沙古王','砂王','贴近砂王，或远离金沙震环','#ffe17a','#9e5922'],
   ['幽冥宫','摄魂双瞳','夜魇','双瞳锁定时，移开或弹反','#ee9eff','#682277'],
   ['镜花洲','镜中剑姬','绯镜','避开双花印，弹回飞樱','#ffafce','#9e2950'],
   ['断钟楼','负钟行者','钟魁','钟波向外扩散，迎着波纹闪避','#ffdc93','#83612f'],
   ['无灯渊','吞天之影','蚀日','躲进血线间隙，狂化后提防追弹','#ff665d','#990f27']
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
 window.paintIntro=function(u,t,stage,touch,realm){
   if(!cards[stage])return
   if(!head){
     head=document.createElement('canvas');head.width=head.height=64
     plate=document.createElement('canvas');plate.width=480;plate.height=270
   }
   const [place,title,name,copy,c,shade]=realm?[realm.name,'异境守关',realm.boss,realm.hint,...cards[stage].slice(4)]:cards[stage]
   const g=plate.getContext('2d'),h=head.getContext('2d')
   const slide=(1-clamp(t/.29))**3,exit=clamp((t-1.67)/.18)**3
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
   window.drawFighter(h,{kind:'boss',x:32,y:55,angle:PI/2,stage,rage:stage===8},t)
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
   label(place+'   ·   '+title,345,73,10.5,c)
   const gradient=u.createLinearGradient(0,96,0,155)
   gradient.addColorStop(0,paper);gradient.addColorStop(.44,'#fffbe6');gradient.addColorStop(1,c)
   u.lineJoin='round';u.strokeStyle=ink;u.lineWidth=4
   u.font='bold 58px KaiTi, STKaiti, "Microsoft YaHei", serif'
   for(let i=0;i<2;i++){
     const x=305+i*60,y=i?128:121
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
   label(copy,345,186,9.3,paper)
   u.restore()
   u.save()
   u.textAlign='center';u.textBaseline='middle'
   u.fillStyle='#060b19cc';u.fillRect(0,246,480,24)
   label(touch?'轻触跳过':'点击 / 回车跳过',434,258,7.5,paper)
   u.fillStyle=c;u.fillRect(0,268,480*clamp(t/1.85),2)
   u.restore()
 }
})()

