// Case order is permanent. Each row binds a hand prop, a sequence of
// locked floor patterns and the short instruction shown during the cast.
;(()=>{
const {sin:S,cos:C,PI,min,max,abs,round:R,hypot}=Math,T=2*PI
const rows=`
杖 门夹叩 门闩三响 横移后转向
桨 潮横 断缆沉舟 两浪交替
笔 十散 点睛焚纸 斜穿纸阵
剪 剪追 借脚断影 离开旧脚印
钱 秤钱 铜钱索寿 穿过钱缝
眼 目夜 合眼入梦 远离瞳心
镜 镜折 碎镜换命 远离两处倒影
槌 钟震 夺户钟声 从钟阵缺口穿出
蚀 夜吞 众影蚀日 离开暗心
山 裂山 卧尸翻身 横穿山脊
狐 花轿 狐火迎亲 越过喜轿
链 钱井 井债追命 躲开井沿
镰 追剪 断绳催命 侧移再转弯
口 吞裂 陷城巨口 走出沙口
信 信横 阴信过河 错开两排信
镜 镜潮 替身渡水 避开对岸倒影
掌 横纵返 昨日重掌 别回到第一掌
口 日吞 啖尽天光 避开齿圈
狼 爪雷 爪阵引雷 横穿爪痕
龙 角裂 双角开天 远离龙角交点
轿 轿花 八抬抛绣 走出轿阵
寿 席钱 借命开席 躲开席心
灯 门纵锁 七门闭户 连续横移
面 折剪 纸亲对折 离开折痕
斧 山纵 荒冢列兵 横穿墓列
扇 扇合 双袖谢幕 避开扇骨
步 步返 断桥错步 躲开来回脚印
笔 镜页 画骨收皮 错开两幅画
香 香火 三炷索愿 绕过香头
秤 秤衡 阴秤易命 别跟着秤盘走
蛟 潮角 破井翻江 侧移躲开蛟角
信 信返 隔夜退信 别回原位
雪 散雪 骨灰成雪 穿过雪隙
枝 根花 槐根葬花 先避根再穿花隙
月 月潮 沉月倒灌 远离月牙
针 针返 穿针回缝 侧躲回针
简 页十 朱墨除名 斜穿字缝
床 屋镜返 迁床过河 错开旧屋
烛 火合 烛泪封巷 远离烛心
马 驰横 铁骑借道 闪到蹄印侧面
铃 震钟 禁声回谷 过铃阵缺口
指 指掌返 六指锁魂 离开掌心
鼓 席震 城墙搏动 闪出鼓面
佛 纵掌合 倒悬佛印 避开并拢的手
骨 棹步 骨舟借命 横穿骨篙
棺 棺夹 空棺入户 绕开棺列
剪 剪折 风铃裁魂 离开剪口
瞳 目雷 泉底窥天 穿过眼隙
锁 叩门锁 三响封门 远离最后门闩
卷 页合 末页封名 避开合卷处
`.trim().split('\n').map((s,id)=>{
 const [prop,score,name,tip]=s.split(' ')
 return {id,prop,score,name,tip}
})
const ink='#100d1c',blood='#ba2236',gold='#ffc467',bone='#fff1cd',wood='#844032'
function shape(key,p,first,last,beat,mark){
 const {x,y}=p
 const put=(u,v,r=20)=>mark(x+u,y+v,r)
 const row=(h,n=3,gap=50,r=21)=>{for(let i=-n;i<=n;i++)if(i)put(C(h)*i*gap,S(h)*i*gap,r)}
 const circle=(n,w,h,r,a=0)=>{for(let i=0;i<n;i++)put(C(a+T*i/n)*w,S(a+T*i/n)*h,r)}
 const pair=fn=>{fn(-1);fn(1)}
 const dx=x-last.x,dy=y-last.y
 const heading=beat&&hypot(dx,dy)>4?Math.atan2(dy,dx):0
 switch(key){
 case '叩':break
 case '门':pair(s=>{for(let j=-1;j<=1;j++)put(s*78,j*50,22)});break
 case '锁':row(0,4,45,23);break
 case '夹':pair(s=>{put(s*54,0,23);put(s*95,0,20)});break
 case '横':row(0,3,57,26);break
 case '纵':row(PI/2,3,50,24);break
 case '潮':row(PI/2,2,68,29);pair(s=>put(s*110,0,21));break
 case '十':row(0,2,49);row(PI/2,2,49);break
 case '散':circle(5,83,63,20,.31);break
 case '剪':row(.59,2,49,18);row(-.59,2,49,18);break
 case '追':row(heading,3,47,21);break
 case '秤':pair(s=>put(93*s,28*s,34));break
 case '钱':circle(6,83,67,24,PI/6);break
 case '目':pair(s=>{put(77*s,0,30);put(125*s,-39,17)});break
 case '夜':circle(4,98,74,26,.78);break
 case '镜':mark(480-x,303-y,31);pair(s=>put(61*s,0));break
 case '折':row(beat?-.8:.8,3,44,21);break
 case '钟':circle(4,90,68,23);break
 case '震':circle(8,111,83,22,.39);break
 case '吞':circle(6,65,47,18,.52);break
 case '裂':row(.36,3,49,23);break
 case '山':for(let j=-3;j<=3;j++)if(j)put(45*j,-abs(j)*16,23);break
 case '花':circle(6,80,69,23,.32);break
 case '轿':pair(s=>pair(j=>put(s*53,j*48,26)));break
 case '井':circle(5,67,67,19,-PI/2);break
 case '信':for(let i=-3;i<=3;i++)if(i)put(i*45,i%2*32,19);break
 case '返':mark(first.x,first.y,29);if(hypot(x-first.x,y-first.y)>67)mark((x+first.x)/2,(y+first.y)/2,20);break
 case '日':circle(8,103,72,19);break
 case '爪':for(const j of [-1,0,1])pair(s=>put(53*s+9*j,j*41,19));break
 case '雷':circle(5,104,69,24,1.2);break
 case '角':pair(s=>{put(45*s,-32,21);put(76*s,-71,24);put(48*s,36,18)});break
 case '席':circle(8,123,59,19);break
 case '扇':for(let j=-2;j<=2;j++)put(108*S(j*.49),-70*C(j*.49),22);break
 case '合':row(heading+PI/2,2,46,21);break
 case '步':row(0,4,41,17);break
 case '页':pair(s=>{for(let j=-2;j<=2;j++)put(s*65+j*8,j*44,17)});break
 case '香':pair(s=>put(67*s,0,28));break
 case '火':circle(5,75,55,19,.15);break
 case '衡':row(-.29,3,43,21);break
 case '雪':circle(7,103,68,19);break
 case '根':pair(s=>{put(46*s,10,21);put(83*s,39,23);put(86*s,-25,19)});break
 case '月':for(let j=-3;j<=3;j++)put(42*j,66-j*j*7,19);break
 case '针':row(-.42,4,42,16);break
 case '屋':pair(s=>pair(j=>put(s*73,j*44,22)));break
 case '驰':for(let j=-3;j<=3;j++)if(j)put(j*48,(j%2)*16,22);break
 case '指':for(let j=-3;j<3;j++)put((j+.5)*36,-62+abs(j+.5)*12,17);break
 case '掌':pair(s=>put(66*s,0,31));break
 case '棹':row(.23,4,49,17);break
 case '棺':pair(s=>{put(s*50,0,23);put(s*103,0,24);put(s*103,47,22)});break
 default:throw Error('Unknown domain '+key)
 }
}
// A jointed grip, its shadow and the summoned version use the same drawing.
function brush(g,flash=false){
 const p=(x,y,w,h,c)=>{g.fillStyle=flash&&c!==ink?c===blood||c===wood?gold:bone:c;g.fillRect(R(x),R(y),R(w),R(h))}
 function oval(x,y,w,h,c){
   h=max(1,R(h))
   for(let j=-h;j<=h;j++){
     const r=R(w*Math.sqrt(1-(j/(h+.25))**2))
     p(x-r,y+j,r*2+1,1,c)
   }
 }
 function line(x,y,X,Y,w,c){
   const n=max(1,abs(X-x),abs(Y-y)),d=w>>1
   for(let j=0;j<=n;j++)p(x+(X-x)*j/n-d,y+(Y-y)*j/n-d,w,w,c)
 }
 function rod(x,y,X,Y,w,c){line(x,y,X,Y,w+2,ink);line(x,y,X,Y,w,c)}
 function box(x,y,w,h,c){p(x-1,y-1,w+2,h+2,ink);p(x,y,w,h,c)}
 return {p,oval,line,rod,box}
}
const pair=fn=>{fn(-1);fn(1)}
function token(g,id,c,k,t){
 const {p,oval,line,rod,box}=brush(g),prop=rows[id].prop
 const d=S(t*5),v=R(k*5)
 function eye(x,y,r){
   oval(x,y,r+1,6,ink);oval(x,y,r,2+k*3,bone)
   oval(x+d*2,y,3,2+k*3,blood);p(x+d*2-1,y-3,2,7,ink);p(x+d*2-1,y-2,2,2,'white')
 }
 function ring(x,y,r){oval(x,y,r+2,r+2,ink);oval(x,y,r,r,gold);oval(x,y,r-3,r-3,wood);oval(x,y,r-4,r-4,ink)}
 function fire(x,y){for(let j=0;j<13;j++)p(x-4+j*.33+S(t*9+j*.47)*j*.22,y-j,9-j*.6,2,j>7?c:blood);oval(x,y-3,2,4,bone)}
 function tooth(x,y,s){for(let j=0;j<10;j++)p(x-2+j*.2,y+s*j,5-j*.4,1,j<3?gold:bone)}
 function leaf(x,y,w,h){
   box(x-w,y-h,2*w+1,2*h+1,bone)
   for(let j=-1;j<=1;j++)p(x+4*j,y-h+3,2,h+abs(j)*3,wood)
   p(x+1,y+h-6,4,4,blood)
 }
 switch(prop){
 case '杖':case '锁':
   if(id===0)rod(0,13,0,4,3,wood)
   else pair(s=>box(s*9-5,-14,11,27,wood))
   ring(0,0,9);box(-3,-11,7,6,gold);p(-1,-10,3,3,blood)
   pair(s=>line(s*6,6,s*7+d*2,13+v,2,blood));break
 case '桨':case '骨':
   rod(0,14,0,-14,3,bone)
   if(id===1){box(-5,-15,11,16,'#436988');p(-4,-14,2,14,c);p(1,-13,1,16,gold)}
   else pair(s=>{oval(s*3,-11,4,4,bone);oval(s*3,11,4,4,bone)})
   break
 case '笔':
   rod(0,14,0,-5,4,wood);p(-3,-6,7,3,gold)
   for(let i=0;i<13;i++)p(-4+i*.33+i*i*.025*d,-6-i,9-i*.62,1,i>6?blood:bone)
   p(3*d,-20-v,2,3,blood);break
 case '剪':
   pair(s=>{ring(s*6,9,5);const x=s*(3+v*2)
     rod(-s*5,6,x,-15,3,bone);line(0,0,x,-15,1,c)})
   oval(0,0,2,2,gold);break
 case '钱':case '寿':
   ring(0,0,12);oval(0,0,9,9,'#c08134');box(-3,-3,7,7,ink)
   pair(s=>{p(-2,s*7,5,2,bone);p(s*7,-2,2,5,blood)})
   if(id===21)pair(s=>{rod(s*9,4,s*10,15,3,wood);rod(s*10,-5,s*11,-14,2,wood)})
   break
 case '眼':case '瞳':case '山':
   if(id===9)for(let j=-3;j<=3;j++)box(j*4-2,-17+abs(j)*4,4,22-abs(j)*3,'#805654')
   else for(let j=-2;j<=2;j++)pair(s=>line(0,0,j*7,s*(12-abs(j)*3),2,c))
   eye(0,0,11)
   if(id===47)pair(s=>eye(s*10,8,5))
   break
 case '镜':case '月':case '蚀':
   ring(0,0,12);oval(0,0,9,9,c)
   if(id===8||id===34)oval(4+d*2,-3,9,9,ink)
   else{line(-7,2,2,-7,2,bone);line(0,6,6,0,1,bone);line(1,-9,-2,0,1,ink);line(-2,0,7,4,1,ink);rod(0,11,0,17,2,gold)}
   break
 case '铃':case '鼓':case '槌':
   if(id===42){ring(0,0,12);oval(0,0,9,9,blood);eye(0,0,7)}
   else{ring(0,-10,4);oval(0,0,9,10,gold);box(-10,1,21,7,'#ab6037');p(-10,6,21,2,gold);rod(0,7,d*4,13,3,gold)}
   break
 case '狐':case '花':case '枝':
   for(let j=0;j<8;j++){
     g.save();g.rotate(j*T/8+t*.4)
     line(0,0,0,-14,2,'#69223a');oval(0,-5-v,id===10?2:4,6,id===10?bone:'#db3252')
     p(-1,-11-v,2,3,id===10?blood:gold);g.restore()
   }
   eye(0,0,6);break
 case '链':
   for(let j=0;j<4;j++)ring(S(t*4+j)*3,j*8-12,5)
   break
 case '镰':case '斧':
   rod(0,14,0,-12,3,wood)
   if(id===12){for(let j=0;j<16;j++)p(j,-12+j*j*.045,2,5-j*.26,c)}
   else{for(let j=-9;j<=9;j++)p(1,-7+j,12-abs(j)*.5,1,abs(j)>6?bone:c);p(9,-13,2,13,bone)}
   break
 case '口':case '狼':
   oval(0,0,14,7+v,blood);oval(0,0,13,5+v,ink)
   pair(s=>{for(let i=-2;i<=2;i++)tooth(i*5,s*(5+v-abs(i)), -s)})
   break
 case '信':
   box(-12,-8,25,17,bone);pair(s=>line(s*12,-7,0,2,1,wood));p(-3,-1,7,6,blood);p(-1,0,2,3,gold);break
 case '掌':case '指':case '佛':
   oval(0,3,10,10,gold)
   for(let j=-2;j<=2;j++)rod(j*4,0,j*(4+k*2),-17+abs(j)*4,3,bone)
   if(id===41)rod(7,6,15,1,3,bone)
   eye(0,3,7);break
 case '龙':case '蛟':
   pair(s=>{rod(0,10,s*9,-4,4,c);rod(s*9,-4,s*12,-16,2,gold);rod(s*6,0,s*3,-9,2,gold)})
   eye(0,6,6);break
 case '轿':case '床':
   box(-12,-7,25,15,blood);box(-6,-6,13,14,ink);pair(s=>rod(s*11,-8,s*11,12,2,gold))
   if(id===20){box(-15,-11,31,4,gold);box(-8,-14,17,3,blood);p(-1,-17,3,4,gold)}
   else p(-10,-6,20,5,bone)
   break
 case '灯':case '烛':case '香':
   if(id===22){box(-9,-9,19,18,'#35706b');pair(s=>box(-10,s*9,21,2,gold));line(0,10,d*3,17,2,blood);eye(0,0,6)}
   else for(let j=id===28?-1:0;j<=(id===28?1:0);j++){rod(j*8,12,j*8,-5,j===0?5:2,blood);fire(j*8,-5)}
   break
 case '面':case '雪':
   oval(0,0,10,13,bone);pair(s=>{p(s*4-2,-4,4,3,ink);oval(s*7,1,2,2,blood)})
   p(-4,5,9,2,blood);if(id===23)line(-4,-12,5,12,1,wood);break
 case '扇':
   for(let j=-6;j<=6;j++){
     const h=j*(.055+k*.16)
     rod(0,9,20*S(h),9-20*C(h),3,j%2?c:blood)
     line(0,9,20*S(h),9-20*C(h),1,gold)
   }
   oval(0,10,3,3,gold);break
 case '步':case '马':
   oval(0,0,8,12,wood);oval(0,-1,5,9,c)
   if(id===39)oval(0,3,4,8,ink)
   else{p(-5,4,11,2,blood);for(let j=-2;j<=2;j++)oval(j*4,-12+abs(j),1,2,bone)}
   break
 case '秤':
   rod(-15,d*4,15,-d*4,2,gold);pair(s=>{line(s*12,-s*d*4,s*12,10,1,bone);oval(s*12,10,6,3,wood)});p(-1,-10,3,20,c);break
 case '针':
   rod(0,12,0,-15,2,bone);ring(0,10,4)
   for(let j=0;j<17;j++)p(-j,10+S(j*.4+t*4)*3,2,2,blood)
   break
 case '棺':
   box(-9,-15,19,31,wood);box(-7,-13,15,27,ink);leaf(0,0,5,10);break
 case '简':case '卷':
   leaf(0,0,10,12);pair(s=>rod(s*11,-14,s*11,14,2,gold));break
 }
}

// The jaws and paws lead the impact. Keep the feet at the actor's origin.
function beast(g,a,t,w,z){
 const {line,p,rod,oval}=brush(g,a.hit>.55),{id,color:c}=a.formArt
 const wolf=id===18,sand=id===13,deep=id===30
 const dark=wolf?'#252139':sand?'#633326':deep?'#15324c':'#60112b'
 const mid=wolf?'#574974':sand?'#c07837':deep?'#257284':'#b72b32'
 const step=a.moving?S((a.walk||0)*.15):0
 const bob=2*S(t*4)+(deep?-10*w+6*z:sand?8*w-7*z:wolf?6*w-5*z:3*w-6*z)
 const x=R(deep?3+14*z-5*w:(wolf?17:13)+9*z-5*w),y=R((wolf?-29:-28)+bob)
 function scale(x,y,r){
   oval(x,y,r+1,r+1,ink);oval(x,y,r,r,dark);oval(x,y-r*.36,r*.88,r*.57,mid)
   line(x-r*.5,y-r*.6,x,y-r*.22,2,c);line(x,y-r*.22,x+r*.5,y-r*.66,2,c)
 }
 if(a.rage&&!(a.shift>.48)){
   const f=1-(a.shift||0)/.48
   for(let j=0;j<6;j++){
     const u=-6-j*4,h=-20+bob+S(j+t*5)*2
     const X=u-(wolf?10:deep?6:2)*f,Y=h-(sand?16:deep?10:22-j*2)*f
     rod(u,h,X,Y,4,mid);line(u,h,X,Y,1,c)
     if(sand){rod(X-4,Y,X+4,Y,2,wood);p(X-1,Y-3,3,3,gold)}
     else if(!wolf)rod(X,Y+5,X-6,Y-3,2,gold)
   }
 }
 if(wolf){
   for(let j=0;j<14;j++)oval(-10-j*1.65,-14-j+S(j*.32+t*5)*4,7-j*.39,7-j*.39,j>10?c:dark)
   oval(-2,-22+bob,18,9,ink);oval(-2,-23+bob,16,7,dark)
   for(let i=0;i<4;i++){
     const u=(i%2?10:-11)+(i<2?-4:2),d=step*(i===1||i===2?5:-5)
     const foot=u+d+(i===3?12*z:0),h=-3-min(0,-d)-(i===3?w*8:0)
     rod(u,-17+bob,u-4,-10,5,mid);rod(u-4,-10,foot,h,4,dark)
     for(let j=0;j<3;j++)p(foot+j*2,h-1+j%2,2,3,bone)
   }
   for(let j=0;j<7;j++){
     const h=-34+j*2+bob
     rod(6,h,-13-j*2,h-10+j,4,j%2?dark:mid)
     line(2,h,-11-j*2,h-8+j,1,c)
   }
 }else if(sand){
   for(let i=0;i<7;i++)scale((i-3)*6,-6-abs(i-3)*3+S(i+t*6)*2,7)
   scale(0,-18+bob,16)
   // A ruined skyline follows the dune as the jaws erupt.
   for(let i=-2;i<=2;i++){
     const u=i*7,h=-27+bob-6*C(i*3)
     rod(u,-13,u,h,4,wood)
     line(u-4,h,u+4,h,2,gold);p(u-1,h+3,2,3,ink)
   }
   for(let i=0;i<12;i++)p(i*4-23,-4-(i*5+t*28)%14*(w+z),2,2,gold)
 }else if(deep){
   // Coils slide through the broken well rather than trailing like a tail.
   for(let j=0;j<3;j++){
     oval(0,-5-j*3,24-j*3,5,ink);oval(0,-6-j*3,23-j*3,4,mid)
     for(let i=-2;i<=2;i++)p(i*7+3*S(t*4+j),-4-j*3,3,1,c)
   }
   for(let i=12;i>=0;i--){
     const f=i/12
     scale(x*(1-f)-12*S(f*PI+t*.55)*S(f*PI),y*(1-f)-9*f,6)
   }
   for(let i=-2;i<=2;i++)rod(7*i,-3,7*i,0,5,'#435071')
 }else{
   for(let j=24;j>=0;j--){
     const v=j/24
     scale(x*(1-v)-27*v-14*S(v*T+t*.7)*S(v*PI),y*(1-v)-5*v+10*S(v*PI)-13*v**7,8-5*v**3)
   }
   pair(s=>{rod(-1,-16,10*s,-8,3,mid);for(let j=0;j<3;j++)line(10*s,-8,(14+j*2)*s,-8+j*3,2,bone)})
 }
 g.save();g.translate(sand?3:x,y);g.rotate(-.34*w+.22*z)
 if(sand)g.scale(1.48,1.17)
 if(deep){
   g.scale(.83,1.1)
   pair(s=>{for(let i=0;i<4;i++)rod(-6,0,-17-i*2,s*(4+i*3+w*4),2,i%2?c:mid)})
 }else if(!wolf&&!sand){
   for(let i=0;i<6;i++){
     const u=-5-i*3,h=-7+i*2
     rod(-4,h,u-4,h-7,3,blood);line(u-4,h-7,u-8,h-10+S(t*6+i)*3,2,gold)
   }
   rod(12,-4,12,-11,3,blood)
   for(let j=0;j<10;j++)p(10+S(t*9+j*.4)*j*.26,-11-j,5-j*.4,2,j<4?bone:gold)
 }
 for(let j=0;j<(sand?0:2);j++){
   const u=3-j*9
   rod(u,-4,u-8,-18+j*3,3,wolf?mid:gold)
   if(deep){
     rod(u,-9,u+3,-19,2,c);line(u+3,-19,u+10,-22,1,bone)
   }else if(!wolf&&!sand)rod(u-5,-12,u-12,-12,2,bone)
 }
 const open=R((sand?8:3)+6*w+10*z+(a.rage?2:0))
 oval(3,2+open/2,11,open/2+3,ink);oval(4,2+open/2,8,open/2+1,blood)
 rod(-5,3,9,open+4,4,mid);rod(7,open+4,15,open+2,3,bone)
 oval(0,-3,11,10,ink);oval(0,-4,10,8,mid)
 for(let i=0;i<4;i++){
   p(4+i*3,1,2,i%3?3:6,bone);p(5+i*3,open,2,3,bone)
 }
 rod(3,-3,15,-1,5,dark);line(5,-6,15,-4,2,bone)
 p(14,-4,4,4,ink);line(-6,-9,4,-5,4,ink);line(-4,-8,3,-5,2,c);p(0,-7,2,2,'white')
 if(!wolf&&!sand)for(let j=0;j<28;j++)p(13-j,1+S(t*6+j*.3)*3+j*.38,2,1,gold)
 if(wolf)for(let j=0;j<3;j++){
   rod(-6,-5-j*2,-11-j*4,-15+j*3,2,mid)
   p(-10-j*4,-14+j*3,2,1,c)
 }
 if(w+z>.1||a.rage)for(let j=0;j<14;j++)p(-4-j*1.4,-8-j*.54+S(j*1.4+t*16)*2,3,1,c)
 g.restore()
}
function draw(g,a,t){
 const {id}=a.formArt,dir=C(a.angle||0)<0?-1:1
 const pose=a.fury?.pose
 const m=a.strike
 const volley=m?.kind==='B'&&m.age>=m.wind
 const beat=m?.beat
 const wind=beat&&!beat.hit?min(1,max(0,(m.age-beat.start)/(beat.at-beat.start))):
   m?.wind&&!m.hit?min(1,m.age/m.wind):a.wind||0
 const pulse=volley?1-((m.age-m.wind)%.33)/.33:0
 const w=pose?.wind??(volley?1-pulse:wind)
 const z=pose?.strike??max(a.swing||0,a.dash?.8:0,pulse,beat?.hit?max(0,1-(m.age-beat.at)/.28):0)
 g.save()
 g.translate(R(a.x),R(a.y));g.scale(dir,1)
 if([13,18,19,30].includes(id))beast(g,a,t,w,z)
 else window.drawApparition(g,a,t,w,z,brush(g,a.hit>.55))
 g.restore()
}
// Resting width, height and growth at awakening. Combat tempo and sweep
// range use the original chapter stats, so tall casters keep their speed.
const builds=[
 [1.28,1.45,1.09],[1.12,1.62,1.06],[.92,1.06,1.12],[.86,1.32,1.04],[1.72,1.37,1.14],
 [1.02,1.83,1.10],[.93,1.24,1.12],[1.82,1.88,1.12],[1.88,1.95,1.16],[2.42,2.14,1.15],
 [1.17,1.33,1.15],[1.78,1.94,1.12],[.96,1.61,1.08],[2.35,1.65,1.19],[.91,1.14,1.05],
 [1.06,1.72,1.06],[1.81,2.03,1.14],[1.56,2.01,1.16],[1.58,1.19,1.12],[2.19,2.16,1.18],
 [1.15,1.76,1.08],[1.48,1.15,1.06],[.94,1.88,1.11],[.82,.94,1.08],[1.91,2.08,1.13],
 [1.07,1.52,1.08],[1.24,1.79,1.12],[.89,1.36,1.09],[1.49,1.92,1.15],[1.42,1.09,1.08],
 [1.83,1.56,1.17],[.97,1.23,1.07],[1.09,1.57,1.09],[1.74,2.21,1.16],[1.35,1.89,1.12],
 [.94,1.53,1.06],[1.33,1.73,1.11],[1.56,1.25,1.07],[.91,1.75,1.12],[1.79,1.92,1.11],
 [1.26,1.56,1.13],[1.63,1.85,1.12],[2.24,1.68,1.17],[2.12,2.22,1.16],[1.02,1.84,1.08],
 [2.14,1.98,1.14],[.86,1.18,1.09],[1.75,1.74,1.16],[2.06,2.24,1.15],[1.51,1.88,1.34]
]
function stature(a){
 const [width,height,growth]=builds[a.formArt.id]
 const phase=a.rage?1+(growth-1)*max(0,1-(a.shift||0)/.91):1
 const w=width*phase,h=height*phase
 // Keep the footprint constant at the north wall. Only lower the upper
 // body, with a limit so a giant never turns into a miniature.
 const visible=max(h*.79,min(h,(a.y-7)/39))
 return {w,h:visible,radius:max(16,min(39,16*w))}
}
function transform(g,a,b){
 const flying=a.strike?.form==='sky'&&a.lift
 const scale=flying?1-.26*a.lift/71:1
 const lift=min(a.lift||0,max(0,a.y-39*b.h*scale-(flying?24:8)))
 g.translate(a.x,a.y-lift)
 // Rotate around the feet, never around the room origin.
 if(a.reel&&!a.strike&&!a.wind&&!a.fury&&!a.shift){
   const lean=C(a.reelHeading)*S(PI*a.reel/.115)
   g.rotate(lean*.14/max(1,b.w))
 }
 g.scale(b.w*scale,b.h*scale);g.translate(-a.x,-a.y)
}
// Bound weapons appear during the regular wind-up and release only.
// Draw in world space so a giant's hand prop cannot cover the dodge cue.
function armament(g,a,build,arm,t){
 if(a.shift||a.strike||a.fury||a.stun||!(a.wind||a.swing||a.dash))return
 const wind=min(1,a.wind||0),release=a.dash?1:a.swing||0
 const sweep=a.art==='横扫',rush=a.art==='冲锋'
 const h=a.angle+(sweep?(wind?-wind*1.5:-1.5+(1-release)*T):0)
 const r=build.radius+5+release*9,y=a.y-min(24,14*build.h)
 const c=arm.color,id=a.formArt.id
 const {p}=brush(g)
 g.save()
 g.translate(R(a.x),R(y))
 // Short echoes follow the actual attack, never the telegraph.
 if(release)for(let j=1;j<=9;j++){
   const d=h-(sweep?j*.15:0),l=r-(sweep?0:j*3)
   g.globalAlpha=release*(10-j)/12
   for(const side of [-1,1])p(l*C(d)-side*6*S(d),l*S(d)+side*6*C(d),3,2,c)
 }
 g.globalAlpha=wind?.64+.36*wind:max(.35,release)
 g.translate(R(r*C(h)),R(r*S(h)))
 g.rotate(h+PI/2+(rush?0:sweep?-.38:-wind*.24))
 weaponArt(g,id,arm,t,wind,release)
 g.restore()
}
// Local coordinates: the weapon points up. Both owners share its silhouette.
function weaponArt(g,id,arm,t,wind,release){
 const c=arm.color,type=arm.name.slice(-1)
 const {rod,box,line,oval,p}=brush(g)
 g.save()
 if(type===rows[id].prop){
   g.scale(.85,.85);token(g,id,c,wind||release,t)
 }else if(type==='钱'||type==='剪'){
   g.scale(.85,.85);token(g,type==='钱'?4:3,c,wind||release,t)
 }else if(type==='轮'){
   g.rotate(t*4)
   oval(0,0,13,13,ink);oval(0,0,11,11,bone);oval(0,0,8,8,wood)
   for(let i=0;i<8;i++){
     g.rotate(PI/4)
     box(-1,-14,3,6,id===13?blood:id===21?gold:c)
   }
   oval(0,0,4,4,c);p(-1,-3,2,7,ink)
 }else if(type==='角'||type==='牙'){
   for(const side of [-1,1]){
     for(let j=0;j<20;j++){
       const u=side*(6-j*j*.014)
       line(u,10-j,u,10-j,max(1,R(7-j*.32)),j<5?gold:bone)
       if(type==='角'&&j===8)rod(u,10-j,side*11,-8,2,c)
     }
   }
 }else if(type==='钟'){
   oval(0,-1,8,8,ink);oval(0,-1,7,7,gold)
   box(-7,-1,15,9,wood);box(-10,6,21,3,gold);oval(0,11,2,2,c)
   line(0,-5,0,4,2,c)
 }else if(type==='枕'){
   box(-10,-6,21,13,'#704278')
   for(const side of [-1,1])box(side*9-2,-7,4,15,gold)
   oval(0,0,6,3,bone);oval(0,0,2,3,blood)
 }else if('弓弩'.includes(type)){
   for(const s of [-1,1]){
     rod(0,-5,12*s,4,3,wood);line(0,-6,12*s,3,1,c)
     line(12*s,4,0,5+wind*7,1,bone)
   }
   if(type==='弩')rod(0,12,0,-8,3,gold)
   rod(0,4,0,-14,1,c);p(-2,-13,5,3,bone)
 }else if('铳炮'.includes(type)){
   const w=type==='炮'?6:3
   box(-3,2,7,12,wood);box(-w,-11,2*w+1,16,'#465069')
   for(const j of [-12,-7,3])box(-w-1,j,w*2+3,2,gold)
   p(-1,-6,3,8,c);oval(0,-14,2+release*5,2+release*5,c);oval(0,-14,2,2,bone)
 }else if(type==='扇'){
   for(let i=-5;i<=5;i++){
     const d=i*.225
     rod(0,9,18*S(d),9-18*C(d),3,i%2?c:bone)
     line(0,9,14*S(d),9-14*C(d),1,wood)
   }
   box(-2,8,5,4,gold)
 }else if('枪戟杵'.includes(type)){
   rod(0,16,0,-11,3,wood);box(-3,-6,7,4,gold)
   for(const s of [-1,1]){
     if(type==='戟')rod(0,-4,s*7,-12,2,c)
     line(0,-4,s*5,6,2,blood)
   }
   for(let j=0;j<12;j++)line(0,-6-j,0,-6-j,max(1,R((12-j)*(type==='杵'?.8:.47))),c)
   line(0,-6,0,-17,1,bone)
 }else if(type==='斧'||type==='锤'){
   rod(0,14,0,-13,3,wood)
   for(const s of [-1,1])for(let j=1;j<=11;j++){
     const w=type==='锤'?6:2+R(j*.5)
     line(s*j,-8-w,s*j,-8+w,2,j>9?bone:j%6?c:gold)
   }
   box(-2,-10,5,5,blood)
 }else if('刀刃镰'.includes(type)){
   for(const s of arm.name.includes('双')?[-1,1]:[1]){
     const x=s*(arm.name.includes('双')?5:0)
     rod(x,13,x,-2,3,wood);box(x-4,2,9,2,gold)
     for(let j=0;j<18;j++){
       const u=x+s*R(j*j/(type==='镰'?24:85)),w=type==='刀'?6:3
       line(u-w,1-j,u,1-j,2,c);p(u+1,-j,1,2,bone)
     }
   }
 }else{
   g.scale(.87,.87);token(g,id,c,wind||release,t)
 }
 g.restore()
}
window.bossAspects={armament,weaponArt,rows,draw,token,shape,stature,transform}
})()
