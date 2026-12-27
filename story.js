// Story vignettes are drawn on the same pixel grid as the courts.
;(()=>{
 const chapters={
   opening:['序  ·  灯灭','一夜之间，六盏长明灯尽灭。你提着最后一点火，踏进雨里。','#91ddff','#28405b'],
   mirror:['镜花洲','花落无声，水中却有人拔刀。第一把钥匙，就在倒影里。','#ffc6dc','#665481'],
   bell:['断钟楼','山巅的古钟早已断裂。风过时，第二把钥匙轻叩钟壁。','#ffdfa0','#856052'],
   abyss:['无灯渊','双钥转动，深渊睁眼。吞去六灯的蚀日，终于现身。','#ff6a53','#90243a'],
   ending:['终  ·  归灯','第六盏灯亮起时，寺外传来了归人的脚步。雨还没停。','#ffe4a5','#743e4e'],
   true:['真终  ·  天明','蚀日散尽。你吹熄手中的灯，第一次看清了回家的路。','#fff0a7','#e48c60']
 }
 window.storySound=function(scene,sound){
   const deep=scene==='abyss',metal=scene==='bell',soft=scene==='mirror'||scene==='true'
   sound(0,0,soft?.32:.44,soft?.031:.079,'noise')
   if(metal){
     sound(118,102,1.3,.12)
     sound(317,294,.71,.045)
     sound(741,690,.37,.024)
   }else if(soft)sound(690,129,.19,.031)
   else sound(deep?164:93,deep?23:41,deep?.93:.54,.095,'triangle')
 }
 const {sin,cos,round,abs,min,max,sqrt}=Math,ink='#080e1c',gold='#ffd076'
 let film
 window.paintStory=function(u,t,scene,touch){
   if(!chapters[scene])return
   if(!film){film=document.createElement('canvas');film.width=480;film.height=270}
   const g=film.getContext('2d'),[name,copy,light,sky]=chapters[scene]
   const cold=scene==='opening',water=scene==='mirror',tower=scene==='bell',red=scene==='abyss',dawn=scene==='true'
   const clamp=n=>min(1,max(0,n)),ease=n=>1-(1-clamp(n))**3
   function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
   function line(x,y,X,Y,w,c){
     const n=max(1,abs(X-x),abs(Y-y))
     for(let j=0;j<=n;j++)box(x+(X-x)*j/n,y+(Y-y)*j/n,w,w,c)
   }
   function disc(x,y,r,c){
     for(let j=-r;j<=r;j++){
       const d=round(sqrt(r*r-j*j))
       box(x-d,y+j,d*2+1,1,c)
     }
   }
   function halo(x,y,r,c){
     const glow=g.createRadialGradient(x,y,0,x,y,r)
     glow.addColorStop(0,c);glow.addColorStop(1,c.slice(0,7)+'00')
     box(x-r,y-r,r*2,r*2,glow)
   }
   function lamp(x,y,on){
     box(x-6,y-7,13,14,ink);box(x-8,y-4,17,8,ink)
     box(x-6,y-5,13,10,on?'#f65424':'#522236')
     box(x-4,y-6,9,12,on?'#ff8826':'#6d3940')
     box(x-2,y-5,5,10,on?'#fff4b4':'#3d2535')
     for(const i of [-4,4])box(x-6,y+i,13,1,'#80262999')
     box(x-4,y-9,9,2,gold);box(x-4,y+7,9,1,gold)
     box(x-1,y+8,3,7,'#ca3829')
     if(on)halo(x,y,27+2*cos(t*6+x),'#ff8a21ad')
   }
   function pilgrim(x,y,walking){
     const step=walking?round(sin(t*12)*4):1
     for(const d of [-1,1]){
       line(x+3*d,y-13,x+(step+3)*d,y-3,4,ink)
       box(x+(step+3)*d,y-2,7,3,ink)
     }
     y-=walking?round(abs(sin(t*12))*2):0
     for(let j=0;j<19;j++)box(x-5-j*.26,y-27+j,12+j*.36,1,ink)
     box(x-4,y-37,10,11,ink);box(x+3,y-32,3,3,'#e4a36e')
     for(let j=0;j<8;j++)box(x-2*j,y-42+j,2+4*j,1,j%3?'#201d2a':'#4a3440')
     box(x-15,y-35,32,2,ink);box(x-14,y-36,30,1,gold)
     line(x+4,y-26,x+12,y-21,4,ink);box(x+12,y-24,11,2,ink)
     box(x+20,y-23,1,10,ink)
     lamp(x+20,y-10,!dawn||t<2.3)
     box(x-6,y-29,12,3,'#db3829')
     for(let j=0;j<29;j++)box(x-5-j,y-29+sin(j*.24-t*6)*j*.12,j<22?2:1,j<24?4:2,j%9?'#c92d32':'#f55b37')
     line(x-4,y-18,x-24,y-6,2,ink);line(x-4,y-18,x-24,y-6,1,'#75768a')
   }
   g.clearRect(0,0,480,270)
   const haze=g.createLinearGradient(0,18,0,192)
   haze.addColorStop(0,ink+'f5');haze.addColorStop(.7,sky+'df');haze.addColorStop(1,light+'eb')
   box(0,0,480,210,haze)
   const sunX=tower?151:water?273:240,sunY=dawn?151-ease(t*.4)*62:88+sin(t)*2
   halo(sunX,sunY,109,light+'90')
   disc(sunX,sunY,red?56:dawn?40:30,light)
   if(red){
     disc(sunX-32*(1-ease(t*.62)),sunY,52,'#220e1b')
     for(let j=0;j<66;j++){
       const r=56+4*sin(j*8+t*5),a=j*.095+t*.09
       box(240+cos(a)*r,sunY+sin(a)*r,2,2,'#ffb15d')
     }
   }
   for(let j=0;j<35;j++)box((j*139+20*t)%550-70,42+j*67%85,15+j%6*12,1,light+'39')
   for(let k=0;k<2;k++)for(let x=0;x<480;x++){
     const y=round(132+k*23+17*sin(x*.032+k)+6*cos(x*.09)+2*sin(x*.8)-abs(x-240)*.09)
     box(x,y,1,195-y,k?'#12172bcf':'#2520398a')
   }
   if(water){
     box(0,134,480,76,'#142545')
     for(let j=0;j<61;j++){
       const w=round(sqrt(max(0,900-(j-16)**2)))
       if(w)box(273-w+sin(j*3+t*4)*5,134+j,w*2,1,j%3?'#edaaba':'#b983ad')
     }
     for(let j=0;j<149;j++)box(j*71%480+sin(j+t*2)*7,135+j*13%72,6+j%17,1,j%3?'#f9cbe64c':'#0b2045a0')
     for(const side of [0,1]){
       g.save()
       if(side){g.translate(480,0);g.scale(-1,1)}
       line(0,171,38,90,14,ink);line(38,90,119,47,8,ink);line(38,93,136,85,4,ink)
       for(let i=0;i<160;i++){
         const x=i*37%166,y=48+abs(sin(i*729.1))*49-x*.12+sin(x*.05)*12
         box(x,y,9,6,'#582448');box(x,y-3,7,4,['#b74d78','#fc9ec0','#ffdee2'][i%3])
       }
       g.restore()
     }
   }
   if(tower){
     for(const x of [154,315]){box(x,35,13,160,ink);box(x+10,36,2,145,'#714539')}
     box(113,32,255,16,ink);box(112,44,258,2,gold)
     g.save();g.translate(240,48);g.rotate(.085*sin(t*4))
     box(-4,-3,9,24,ink);disc(0,19,11,'#58362e');disc(0,19,5,ink)
     for(let j=0;j<82;j++){
       const r=round(min(39,13+sqrt(j)*4)+max(0,j-66)*.53)
       box(-r,24+j,r*2,1,ink);box(-r+3,24+j,r*2-6,1,'#663f34')
       box(-r+4,24+j,8,1,'#ab6941');box(6,24+j,r-10,1,'#392337')
     }
     for(const y of [45,50,84,96,102]){
       const r=y>90?47:39
       box(-r,y,r*2,3,'#402332');box(-r,y,r*2,1,gold)
     }
     for(let i=-2;i<=2;i++)disc(i*13,66,3,'#e6a654')
     for(let j=0;j<49;j++)box(14-j*.4+4*sin(j*.27),106-j,5-j*.07,1,ink)
     box(-4,106,8,13,ink);disc(0,118,6,gold)
     g.restore()
   }
   if(red){
     for(const d of [-1,1]){
       const x=240+d*(110-98*ease(t*.78))
       g.globalAlpha=1-clamp((t-1.18)*3)
       disc(x,109,11,gold);disc(x,109,7,ink)
       box(x-2,117,5,25,gold);box(x-2,132,10,4,gold);box(x-2,138,10,4,gold)
       g.globalAlpha=1
     }
     const a=ease((t-1.02)*.76)
     g.save();g.translate(240,round(86+118*(1-a)))
     for(let j=0;j<110;j++){
       const r=round(j<42?18+sin(j*.1)*5:31+(j-42)*.88+sin(j*.3)*4)
       box(-r,j,r*2,1,ink)
     }
     for(const d of [-1,1]){
       for(let j=0;j<39;j++)box(d*(16+sqrt(j)*3)-6+j*.15,18-j,13-j*.3,1,ink)
       line(4*d,26,16*d,21,3,'#ff372b');disc(10*d,24,1,'#fffbc1')
       line(28*d,48,9*d,82,2,'#92222b')
     }
     halo(0,24,24,'#ff29266a')
     g.restore()
   }
   if(cold||scene==='ending')for(let i=0;i<6;i++){
     const x=72+67*i,y=60+12*(i%3)+sin(t*2+i)*2,on=cold?t<.42+i*.28:t>.26+i*.41
     box(x,0,1,y-7,ink);lamp(x,y,on)
   }
   for(let x=0;x<480;x++)box(x,188+2*sin(x*.1)+sin(x*.6),1,24,ink)
   pilgrim(cold?139+38*t:red?117:water?179:tower?119:211,188,cold)
   const rain=cold||scene==='ending'
   for(let i=0;i<68;i++){
     const x=(i*149+t*32+sin(i+t*2)*7)%480,y=(i*43+t*(rain?155:water?32:-23)+420)%210
     box(x,y,water?3:1,rain?5:2,water?'#ffbbda':light+'a9')
   }
   box(0,0,480,23,ink);box(0,204,480,66,ink)
   for(const y of [22,204])box(0,y,480,1,light+'70')
   u.save();u.imageSmoothingEnabled=false;u.drawImage(film,0,0)
   u.textAlign='center';u.textBaseline='middle'
   function caption(text,x,y,size,col){
     u.font='bold '+size+'px "Microsoft YaHei",sans-serif'
     u.fillStyle=col;u.fillText(text,x,y)
   }
   caption('夜 灯 录',34,12,8,light)
   caption(touch?'轻触跳过':'点击 / 回车跳过',435,12,7.6,'#c3cfdf')
   u.globalAlpha=clamp(t*5)
   caption(name,240,222,12,light)
   u.globalAlpha=clamp((t-.15)*4)
   caption(copy,240,245,9.6,'#fff1db')
   u.fillStyle=light;u.fillRect(0,268,480*clamp(t/3.6),2)
   u.restore()
 }
})()
