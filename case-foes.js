// Case retainers. Attack scores are ordered beats in the locked attacker's
// coordinate frame: forward along the aim, sideways across it.
;(()=>{
const {round:R,cos:C,sin:S,PI,hypot,min,max,abs}=Math
const rows=`
叩门童 三叩避开门前 103 叩叩震
溺舟魂 侧闪避开船头 117 棹浪
纸火童 先避火点再躲十字 106 灰十
倒足客 别走回原脚印 76 印回
寿钱串 踏进钱环内侧 84 钱环
枕中客 离开双眼交点 105 睛合
碎镜娘 横移后避开镜像 110 镜斜
游钟 敲响后贴近钟心 69 震环
缚影兵 横移再离开影子 92 刺印
山眼虫 避开成排地刺 95 岩裂
引轿狐 先躲狐扑再避红绸 87 扑绸
井绳鬼 避开绳圈和井口 106 钱井
断缰驹 横移避开两轮奔袭 113 驰驰
沙口兽 退到沙口外 75 井咬
衔信鸦 移出三封阴信 114 信散
倒屋怪 离开倒影再避屋檐 90 镜压
刻日掌 连拍会回到原处 98 掌印回
食光蛾 闪出日影再避双翼 90 钱翼
雷牙幼狼 侧闪狼扑再避落雷 94 扑雷
守隙蛇 退到双角外 106 角裂
空轿仆 先躲轿杆再躲轿底 100 棹压
食岁椅 离开椅脚再避席心 77 足井
走廊灯 离开门缝直线 126 门刺
折脸纸偶 走出交叉折痕 89 斜十
墓兵 横移避矛再躲土刺 98 刺岩
吊线伶 避开双袖合击 97 袖合
替步鬼 横穿脚印避开末步 116 步步终
剥面笔 离开墨点与笔锋 112 灰斜
香脚童 从三炷香之间穿过 94 香燃
秤砣怪 交替躲开左右秤盘 100 左右衡
鼓鳞蛟 贴近鼓心再横移 76 环浪
逆信蛾 退信沿原路折返 120 信回
灰雪人 离开脚下的灰堆 104 灰散
摇篮蛛 避开树根和落花 98 根花
沉月灯 离开月影和水线 110 钱浪
穿衣针 横移后躲开回针 128 刺绸回
噬字简 闪出封页和墨线 93 页十
背床怪 离开床脚围出的地面 78 足横压
流蜡妇 躲开滴蜡和两侧烛火 110 印燃
空鞍马 侧闪马蹄和回刀 125 驰横
缄口铃 贴近铃心避开回声 73 震钱环
牵手魈 脱离指尖合围 80 掌合
肉鼓螯 穿过两道鼓波 65 环震环
倒香僧 移出倒香交叉点 107 香斜
撑骨鱼 侧移避开骨篙 110 棹角
跳棺 避开落棺和钉阵 87 压散
剪影螳 离开剪口中线 90 剪合
浮眼水母 走出视线和瞳心 111 睛雷
游门煞 穿过门框再躲门闩 108 门横
墨卷灵 避开卷边与落印 112 页合终
`.trim().split('\n')
const roster=rows.map((line,id)=>{
 const [name,tip,range,score]=line.split(' ')
 return {id,name,tip,range:+range,score,color:window.spiritArt.forms[id].color}
})
function lock(a,p,s){
 const h=Math.atan2(p.y-a.y,p.x-a.x),d=hypot(p.x-a.x,p.y-a.y)
 return {x:a.x,y:a.y,h,d,i:0,age:0,s}
}
function zones(c){
 const {x,y,h,d,i,s}=c,out=[]
 const point=(u,v)=>[x+u*C(h)-v*S(h),y+u*S(h)+v*C(h)]
 function path(a,b,A,B,r,inner=0){out.push([...point(a,b),...point(A,B),r,inner])}
 function spot(a,b,r,inner){path(a,b,a,b,r,inner)}
 const pair=fn=>{fn(-1);fn(1)}
 const cross=(h,l,r)=>{for(let j=0;j<2;j++){const u=l*C(h+j*PI/2),v=l*S(h+j*PI/2);path(d-u,-v,d+u,v,r)}}
 switch(s.score[i]){
 case '叩':spot(d,i?12:-12,21);break
 case '震':spot(d,0,32);break
 case '棹':path(0,0,d+30,0,13);break
 case '浪':path(d,-55,d,55,11);break
 case '灰':spot(d,0,22);break
 case '十':cross(0,48,8);break
 case '印':spot(d,0,27);break
 case '回':path(d+14,0,0,0,13);break
 case '钱':spot(d,0,42,19);break
 case '环':spot(0,0,min(100,d+18),max(20,d-13));break
 case '睛':pair(k=>path(0,k*27,d+10,-k*4,7));break
 case '合':path(d-34,0,d+34,0,14);break
 case '镜':pair(k=>spot(d,k*19,23));break
 case '斜':cross(PI/4,55,8);break
 case '刺':path(6,0,d+40,0,8);break
 case '岩':for(let j=-1;j<=1;j++)spot(d+j*31,0,18);break
 case '裂':pair(k=>path(d,0,d+37,k*38,10));break
 case '扑':path(0,0,d,0,17);break
 case '绸':pair(k=>path(5,k*13,d+30,k*13,8));break
 case '井':spot(d,0,35);break
 case '驰':path(0,0,d+52,i?24:0,15);break
 case '咬':pair(k=>path(d-22,k*25,d+12,0,15));break
 case '信':for(let j=-1;j<=1;j++)spot(d,j*37,15);break
 case '散':for(let j=0;j<5;j++)spot(d+35*C(j*PI*.4),35*S(j*PI*.4),14);break
 case '压':path(d-13,0,d+13,0,23);break
 case '掌':for(let j=-2;j<=2;j++)spot(d-j*j*6,j*15,14);break
 case '翼':pair(k=>path(0,k*40,d,k*17,14));break
 case '雷':spot(d,0,25);spot(d+38,0,13);break
 case '角':pair(k=>path(7,0,d+24,k*22,12));break
 case '足':pair(k=>pair(j=>spot(d+j*18,k*17,14)));break
 case '门':pair(k=>path(3,k*30,d+24,k*30,10));break
 case '袖':pair(k=>path(4,k*6,d+12,k*35,12));break
 case '步':spot((i+1)*d/3,0,23);break
 case '终':spot(d,0,30);break
 case '香':for(let j=-1;j<=1;j++)path(5,j*29,d+23,j*42,7);break
 case '燃':pair(k=>spot(d,k*29,26));break
 case '左':case '右':spot(d,i?30:-30,29);break
 case '衡':path(d,-43,d,43,8);break
 case '根':pair(k=>path(0,k*30,d,k*12,10));break
 case '花':for(let j=0;j<6;j++)spot(d+31*C(j*PI/3),31*S(j*PI/3),18);break
 case '页':pair(k=>path(d+k*28,-36,d+k*28,36,10));break
 case '横':path(d,-44,d,44,14);break
 case '剪':pair(k=>path(2,k*35,d+25,-k*12,9));break
 default:throw Error(s.name)
 }
 return out
}
function inside([x,y,X,Y,r,hole],p){
 const u=X-x,v=Y-y,f=max(0,min(1,((p.x-x)*u+(p.y-y)*v)/(u*u+v*v||1)))
 const d=hypot(p.x-x-u*f,p.y-y-v*f)
 return d>=hole&&d<=r
}
function prepare(c){
 c.zones=zones(c)
 c.beat=c.s.score[c.i]
 c.time=c.i ? .48 : .8
 c.age=0
}
function step(a,dt,{player:p,chase,blocked,hurt,spark,sound,busy}){
 const s=roster[a.caseId],d=hypot(a.x-p.x,a.y-p.y)
 if(a.wind&&a.ritual){
   const c=a.ritual
   c.age+=dt
   a.wind=min(1,c.age/c.time)
   if(c.age<c.time)return
   a.impact={...c,life:.21}
   if(c.zones.some(z=>inside(z,p))&&!blocked(c,p))hurt(1,0,s.name+' · '+s.tip)
   for(const [x,y,X,Y] of c.zones)spark((x+X)/2,(y+Y)/2,s.color,4,55)
   sound(155+c.i*62,61,.12,.05,'triangle')
   if(++c.i<s.score.length){prepare(c);a.wind=.001}
   else{a.wind=0;a.ritual=null;a.cd=1.35}
   return
 }
 a.ritual=null
 a.angle=Math.atan2(p.y-a.y,p.x-a.x)
 if(d>s.range||blocked(a,p)){chase(a,dt,d);return}
 if(!a.cd&&!busy){
   a.ritual=lock(a,p,s);prepare(a.ritual)
   a.wind=.001
   sound(340,540,.13,.03,'triangle')
 }
}
// All coordinates are local to the feet. Limbs hinge separately from the
// torso so the gathering, strike and recoil read even at native resolution.
function draw(g,a,t){
 const id=a.caseId,c=roster[id].color,ink='#100e20',bone='#ffe8bb',gold='#efa74d',red='#ca3436',b='#453143'
 const k=a.wind||0,lift=R(k*7),hit=a.impact?a.impact.life/.21:0
 const wave=S(t*4),stride=a.moving?S(a.walk*.2):0
 const reach=R(9*hit-3*k),bob=R(2*wave+3*hit-2*k)
 g.save();g.translate(R(a.x),R(a.y));g.scale(C(a.angle)<0?-1:1,1)
 function p(x,y,w,h,col){g.fillStyle=a.hit>.7?'#fff4d3':col;g.fillRect(R(x),R(y),w,h)}
 function box(x,y,w,h,col){p(x-1,y-1,w+2,h+2,ink);p(x,y,w,h,col)}
 function oval(x,y,w,h,col){
   w=R(w);h=R(h)
   for(let j=-h;j<=h;j++){let u=R(w*Math.sqrt(1-(j/(h+.25))**2));p(x-u-1,y+j,2*u+3,1,ink);p(x-u,y+j,2*u+1,1,col)}
 }
 function line(x,y,X,Y,w,col){
   const n=max(abs(X-x),abs(Y-y),1)
   for(let i=0;i<=n;i++)p(x+(X-x)*i/n-w/2,y+(Y-y)*i/n-w/2,w,w,col)
 }
 function rod(x,y,X,Y,col=bone,w=2){line(x,y,X,Y,w+2,ink);line(x,y,X,Y,w,col)}
 function pair(fn){fn(-1);fn(1)}
 function eye(x,y,w=5){oval(x,y,w,3,bone);p(x-1,y-2,3,5,red);p(x,y-2,1,4,ink);p(x-1,y-1,1,1,'white')}
 function face(x,y,col=bone){
   box(x-5,y-5,11,10,col)
   pair(s=>p(x+s*3-1,y-2,3,2,ink));p(x-1,y+2,3,1,red)
 }
 function cloak(col,w=9){
   for(let j=0;j<13;j++){let u=R(4+(w-4)*j/12);p(-u-1,-16+j,2*u+3,1,ink);p(1-u,-16+j,u*2-1,1,col)}
   line(-4,-15,3,-8,1,gold);p(-6,-8,13,2,red)
 }
 function legs(n,col){
   for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*6,X=x+stride*(i%2?3:-3)
     rod(x,-10,X,-2,col);p(X-1,-2,5,2,ink)
   }
 }
 function hand(x,y,s){
   oval(x,y,5,5,bone)
   for(let j=-2;j<=2;j++)rod(x+2*j,y-2,x+j*(3+k),y-8+abs(j)+hit*6,gold,1)
   p(x-2,y-1,5,2,red);p(x+3*s,y-3,4,2,bone)
 }
 function rope(x,y,n,col){
   for(let i=0;i<n;i++)p(x+S(t*4+i*.29)*i*.18,y+i,2,2,col)
 }
 function horns(x,y){
   pair(s=>{rod(x+s*4,y,x+s*9,y-5-lift,bone);rod(x+s*9,y-5-lift,x+s*9,y-9-lift,gold,1)})
 }
 function bell(x,y,w){
   oval(x,y-3,w,7,gold);box(x-w-2,y,2*w+5,4,'#ac5534')
   p(x-w-1,y+1,w*2+3,1,bone);p(x-1,y+4,3,4,c)
 }
 function horse(bare){
   legs(4,bone);oval(0,-11,12,6,b)
   rod(-10,-12,-15,-8+wave*5,red,3)
   if(!bare){rod(7,-10,10,-20+hit*5,bone,5);box(8,-23+hit*5,10,6,bone);p(10,-22+hit*5,3,2,red)}
   box(-7,-18,12,6,red);p(-5,-17,8,1,c)
 }
 function scroll(x,y){
   box(x-7,y-8,15,17,bone)
   pair(s=>box(x+s*8,y-10,2,21,gold))
   for(let j=-1;j<=1;j++)p(x+j*4,y-6,2,7+abs(j)*3,b)
   p(x+2,y+3,4,4,red)
 }
 function roots(n){
   for(let j=0;j<n;j++)pair(s=>{
     const x=s*(10+j*3),y=-14-j*4+stride*s*2
     rod(s*4,-11,x,y,c,1);rod(x,y,x+s*3,-2-abs(stride)*4,red,1)
   })
 }
 function wings(col){
   pair(s=>{
     const y=-19-lift+hit*13+wave*4
     for(let i=0;i<4;i++)rod(s*3,-12,s*(16-i*2),y+i*4,i===1?c:col,3)
   })
 }
 function teeth(x,y){
   box(x-8,y-3,17,8,'#601c31')
   for(let j=-7;j<=7;j+=3){p(x+j,y-3,2,3,bone);p(x+j+1,y+2,1,2,bone)}
 }
 const float=[1,4,5,6,7,14,17,22,26,27,29,31,34,35,36,40,43,44,47,49].includes(id)
 g.translate(reach,float?bob:R(-abs(stride)*2+hit*3))
 switch(id){
 case 0:
   legs(2,red);box(-8,-24,16,20,'#83352e');pair(s=>p(s*6,-23,1,18,gold))
   oval(0,-14-lift,7,7,gold);oval(0,-14-lift,4,4,ink)
   rod(0,-19,7+hit*9,-11-lift,bone,3);break
 case 1:
   rod(-10,-3,11+reach,-24-lift,gold);face(-3,-16,bone)
   for(let i=0;i<6;i++)p(-14+i,-10+i,29-2*i,1,i?b:c)
   pair(s=>rope(s*8,-9,9,c));break
 case 2:
   legs(2,bone);cloak(bone);face(0,-20)
   pair(s=>{rod(s*3,-14,s*(12+hit*4),-13-lift, bone,4);p(s*4-1,-19,2,2,red)})
   p(-6,-26,13,2,red);p(-2,-29,5,3,bone);break
 case 3:
   pair(s=>{rod(s*7,-1,s*3,-13+stride*s*3,c);rod(s*3,-13,s*10,-21-lift,ink,4);p(s*7-4,-2,6,2,red)})
   oval(0,-9,6,6,b);eye(0,-7);break
 case 4:
   for(let j=0;j<4;j++){const x=R((3-j)*3*S(j+t*3)),y=-5-j*6-lift
     oval(x,y,5,5,gold);p(x-2,y-2,5,5,ink)}
   rope(0,-6-lift,7,red);break
 case 5:
   cloak('#615083');face(0,-19,'#c0afd8');p(-6,-22,13,4,ink)
   pair(s=>{rod(s*3,-12,s*(10+lift),-14-lift,bone);eye(s*(10+lift),-14-lift,4)})
   rope(-4,-7,8,c);break
 case 6:
   for(let j=0;j<5;j++){const h=t+j*PI*.4,r=11+lift
     rod(C(h)*r,-13+S(h)*r,C(h)*(r+5),-13+S(h)*(r+5),bone,3)}
   oval(0,-14,7,10,c);face(0,-14);line(-3,-18,4,-10,2,b);break
 case 7:
   rod(0,-26,5*wave,-19-lift,red);bell(0,-12-lift,10)
   rod(-13,-7,10+hit*6,-7-lift,b,3);break
 case 8:
   legs(2,b);cloak(ink);oval(0,-20,8,7,b);eye(0,-21)
   rod(-9,-10,15+hit*10,-15-lift,c);rope(-8,-14,14,red);break
 case 9:
   roots(2);oval(0,-13,10,8,'#80604e');eye(0,-12,7)
   for(let i=-2;i<=2;i++)box(i*4-2,-26+abs(i)*3-lift,4,7,'#93715a');break
 case 10:
   legs(4,red);pair(s=>rod(-6,-8,-14,-17+s*6-lift,bone,4))
   oval(0,-10,10,6,red);face(8,-15);horns(8,-17)
   box(0,-22,15,5,red);p(0,-18,15,1,gold);break
 case 11:
   legs(2,b);box(-9,-14,19,10,'#5a4550');oval(0,-14,10,4,c);oval(0,-14,7,3,ink)
   rod(-7,-15,-4,-24-lift,gold);oval(1,-25-lift,5,5,bone);oval(1,-25-lift,3,3,ink);break
 case 12:horse(false);rod(7,-14,-16,-20-lift,red);break
 case 13:
   oval(0,-7,14,6,'#ac7151');teeth(0,-9)
   pair(s=>rod(s*9,-8,s*13,-19-lift,gold,3));break
 case 14:
   wings(ink);oval(0,-14,6,8,b);p(4,-18,4,2,red)
   box(4,-13,11,8,bone);line(4,-13,9,-9,1,b);line(9,-9,15,-13,1,b);break
 case 15:
   legs(3,c);box(-9,-22,18,14,b);eye(0,-16)
   pair(s=>rod(0,-8,s*13,-14-lift,c,3));break
 case 16:
   hand(0,-14-lift,1);rod(0,-10,0,-2,gold,4)
   pair(s=>rod(0,-6,s*7,-2,c));break
 case 17:wings(red);oval(0,-13,8,8,gold);oval(2,-15,7,7,ink);teeth(0,-8);break
 case 18:
   legs(4,b);oval(0,-10,11,6,b);horns(6,-16);oval(7,-16,7,6,c)
   teeth(11,-12+hit*5);p(9,-18,5,2,red);break
 case 19:case 30:case 44:{
   for(let j=0;j<9;j++){
     const x=8-j*3,y=-16+j+S(j*.6+t*5)*4-lift
     oval(x,y,4,4,j%2?b:c);if(id===44)rod(x,y-5,x,y+5,bone,1)
   }
   if(id===19)horns(8,-18)
   if(id===30){oval(-6,-18,8,8,gold);oval(-6,-18,6,6,red)}
   if(id===44)rod(-11,-4,13,-27,bone,2)
   eye(9,-17-lift,6);break
 }
 case 20:
   legs(4,gold);box(-10,-21,21,16,red);box(-5,-19,11,13,ink)
   pair(s=>rod(s*13,-4,s*13,-21-lift,gold));barTop();break
 case 21:
   legs(2,'#804333');box(-10,-12,21,4,red);box(-10,-25,4,14,gold)
   rod(-7,-18,8,-17-lift,b);teeth(0,-9);break
 case 22:
   rod(-6,-26,6,-26,gold);box(-8,-23,17,16,'#237578')
   pair(s=>p(s*6,-22,1,14,c));eye(0,-15);rope(0,-7,8,gold);break
 case 23:
   legs(2,bone);cloak(red)
   pair(s=>{face(s*(5+lift),-19+s*2);rod(0,-10,s*12,-8-lift,bone)})
   break
 case 24:
   legs(2,b);box(-9,-13,17,9,'#546154');box(-8,-25,14,13,'#686b60')
   p(-5,-21,9,2,ink);rod(-8,-8,15+reach,-17-lift,gold);p(13+reach,-19-lift,6,3,c);break
 case 25:
   cloak('#921d45');face(0,-21);pair(s=>{
     rod(0,-13,s*(14+lift),-17-lift,bone,4)
     rod(s*5,-16,s*8,-27,c);p(s*8,-31,1,13,gold)
   });p(-5,-21,11,2,red);break
 case 26:
   pair(s=>{const y=-12+s*(4+stride*3)-lift
     oval(s*6,y,5,8,b);p(s*6-2,y-4,5,9,bone)
     for(let j=-1;j<=1;j++)p(s*6+j*3,y-8,2,3,c)})
   break
 case 27:
   rod(-7,-3,9,-28,gold,4);rod(-6,-6,-11,-1,red,4)
   face(3,-15);line(-2,-14,7,-17,2,ink);rope(6,-10,7,b);break
 case 28:
   legs(2,gold);oval(0,-10,11,7,b);barTop()
   for(let j=-1;j<=1;j++){rod(j*5,-16,j*7,-26-lift+abs(j)*4,gold,1);p(j*7-1,-27-lift+abs(j)*4,3,3,red)}
   break
 case 29:
   rod(0,-23,0,-8,gold)
   pair(s=>{const y=-20+s*(wave*4+lift)
     rod(0,-21,s*13,y,bone);p(s*13,y,1,11,gold);oval(s*13,y+10,5,3,c)})
   eye(0,-21);break
 case 31:wings(bone);box(-5,-21,11,16,b);p(-4,-18,9,6,bone);p(-1,-16,3,3,red);horns(0,-20);break
 case 32:
   oval(0,-8,10,7,'#ada4ab');oval(0,-20,7,7,bone)
   pair(s=>{p(s*3,-22,2,2,ink);rod(s*5,-12,s*13,-12-lift,b,1)})
   p(-3,-17,7,1,red);break
 case 33:
   roots(3);pair(s=>{rod(0,-15,s*10,-26-lift,b);p(s*9,-25-lift,4,5,red)})
   oval(0,-12,9,5,'#915145');oval(0,-14,7,2,bone);face(R(wave*2),-17);break
 case 34:
   for(let j=0;j<8;j++){let h=j*PI/4+t*.7
     rod(0,-10,C(h)*(12+lift),-10+S(h)*7,c,3)}
   oval(0,-19,8,8,bone);oval(3,-21,7,7,ink);break
 case 35:
   for(let j=0;j<19;j++)p(-17+j,-14+S(t*6+j*.38)*6,2,2,red)
   rod(-7,-12,13+reach,-18-lift,bone);oval(-8,-12,4,4,gold);oval(-8,-12,2,2,ink);break
 case 36:
   for(let j=-3;j<=3;j++){const y=-24+abs(j)*2+S(t*4+j)*2
     box(j*3-1,y,3,17,bone);p(j*3,y+3,1,9,b)}
   teeth(0,-9+hit*4);break
 case 37:
   legs(4,b);box(-13,-15,27,8,'#815043');box(-13,-17,27,4,bone)
   pair(s=>rod(s*12,-11,s*12,-21-lift,b))
   oval(-5,-20,6,3,c);rope(8,-15,14,red);break
 case 38:
   cloak(red);oval(0,-20,6,7,bone);p(2,-21,5,2,ink)
   for(let j=0;j<7;j++)p(-7+j*2,-20,2,6+R(3*S(j*3+t)),bone)
   rod(0,-25,2*wave,-31-lift,gold,3);break
 case 39:horse(true);rod(6,-12,14+reach,-18-lift,bone,3);rope(-4,-19,10,c);break
 case 40:
   pair(s=>{bell(s*8,-12+wave*s*4-lift,5);rod(0,-25,s*8,-18+wave*s*4-lift,bone)})
   p(-6,-26,13,2,red);break
 case 41:
   pair(s=>{rod(0,-5,s*10,-14-lift,b,3);hand(s*10,-14-lift,s)})
   p(-8,-9,17,2,red);break
 case 42:
   roots(2);oval(0,-14,11,11,gold);oval(0,-14,9,9,red);eye(0,-14)
   pair(s=>rod(s*12,-8,s*(14-lift),-21,bone));break
 case 43:
   pair(s=>rod(s*4,-15,s*9,-26-lift,gold));box(-7,-21,15,10,'#823526')
   face(0,-7);p(-6,-5,13,2,ink);rope(0,-3,6,red);break
 case 45:
   legs(2,b);box(-9,-29,18,25,'#613536');box(-7,-27,14,21,ink)
   face(1,-20);rod(-8,-7,5+lift,-27,b,5);p(-4,-16,7,7,gold);p(-2,-15,3,5,red);break
 case 46:
   roots(2);eye(0,-19)
   pair(s=>{rod(-6,-12+s*6,13,-12-s*(8+lift-7*hit),bone);oval(-7,-12+s*6,3,3,gold)})
   break
 case 47:
   for(let j=-2;j<=2;j++)rope(j*4,-14,13+R(2*S(t*3+j)),c)
   oval(0,-19,12,8,'#296874');eye(0,-19,7)
   pair(s=>eye(s*(10+lift),-13,3));break
 case 48:
   legs(2,b);pair(s=>{box(s*(6+lift)-5,-27,10,21,b);oval(s*(4+lift),-15,3,4,gold);oval(s*(4+lift),-15,2,2,ink)})
   barTop();break
 case 49:
   scroll(0,-15);pair(s=>rod(s*7,-12,s*(13+lift),-5,red,2))
   p(-5,-16,11,3,ink);p(0,-16,2,3,red);break
 }
 function barTop(){box(-12,-23,25,3,gold);box(-7,-26,15,3,red)}
 if(k>.6){p(-2,-18,5,1,'#fffbe6');p(0,-20,1,5,'#fffbe6')}
 g.restore()
}
function warn(g,a){
 const c=a.ritual
 if(a.wind&&c)paint(g,c,a.wind,false)
 if(a.impact)paint(g,a.impact,1-a.impact.life/.21,true)
}
// Keep the last part of the wind-up inside the telegraph. Only the locked
// floor shape applies damage; these strokes give the impact its material.
function accent(g,c,z,k,struck){
 const [x,y,X,Y,r,hole]=z,id=c.s.id,beat=c.beat
 const f=struck?1:max(0,(k-.58)/.42)
 if(!f)return
 const color=c.s.color
 const flight=1-(1-f)**2
 const line=x!==X||y!==Y
 const a=line?Math.atan2(Y-y,X-x):c.h
 const d=hypot(X-x,Y-y)
 const b='#fff0c6',red='#f4473d',ink='#29152b'
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(R(x),R(y),w,h)}
 function trace(pts,col,w){
   g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
   g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 function loop(r,col,w=2){g.beginPath();g.arc(0,0,r,0,PI*2);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 g.save()
 g.globalAlpha=struck?max(0,1-k):.25+.55*f
 if(line){
   g.translate(x,y);g.rotate(a)
   const l=d*flight
   if('袖绸根'.includes(beat)||id===35){
     const pts=[]
     for(let j=0;j<=18;j++)pts.push([j*l/18,S(j*.47-f*6)*r*.45])
     trace(pts,id===33?'#5d4928':red,beat==='袖'?10:5)
     trace(pts,b,1)
     for(let j=3;j<18;j+=4)rect(...pts[j],3,4,color)
   }else if('驰扑角'.includes(beat)){
     for(let j=0;j<3;j++){
       const h=(j-1)*6
       trace([[0,h],[l*.73,h*1.6],[l,h]],j===1?b:color,3)
     }
     trace([[l-15,-9],[l+4,0],[l-15,9]],b,2)
   }else if('棹刺剪'.includes(beat)){
     const w=beat==='棹'?7:4
     trace([[0,0],[l,0]],ink,w+3);trace([[0,0],[l,0]],b,w)
     trace([[l-11,-w],[l+4,0],[l-11,w]],color,3)
   }else if('十斜页'.includes(beat)||id===49){
     trace([[0,0],[l,0]],ink,7);trace([[0,0],[l,0]],red,1.5)
     for(let j=5;j<l;j+=9){
       rect(j,S(j)*6-2,4,5,id===2?b:ink)
       rect(j+1,S(j)*6,2,2,red)
     }
   }else if(beat==='浪'){
     for(let j=0;j<l;j+=8){
       g.beginPath();g.arc(j,0,5,PI,2*PI);g.strokeStyle=color;g.lineWidth=3;g.stroke()
     }
   }else{
     trace([[0,0],[l*.5,-4],[l,0]],color,4)
     trace([[l-6,-5],[l+1,0],[l-6,5]],b,2)
   }
 }else{
   g.translate(x,y)
   if(hole||'叩震'.includes(beat)){
     const rad=hole+(r-hole)*flight
     loop(rad,color,3)
     if(id===4||id===11){
       g.rotate(k*2)
       g.strokeStyle=b;g.lineWidth=2;g.strokeRect(-r*.5,-r*.5,r,r)
     }
     if(id===0){
       g.translate(0,-19*(1-flight));loop(10,b,3);rect(-4,-14,8,7,red)
     }
   }else if(id===26||id===3){
     g.rotate(c.h+PI*.5)
     rect(-5,-5,10,13,ink);rect(-4,7,8,5,red)
     for(let j=-2;j<=2;j++)rect(j*3,-10+abs(j),2,4,b)
   }else if(id===14||id===31){
     g.translate(0,-25*(1-flight));rect(-10,-7,21,14,b)
     trace([[-10,-7],[0,0],[10,-7]],ink,1.5);rect(-2,-1,4,4,red)
   }else if(id===33||id===34){
     for(let j=0;j<6;j++){
       g.rotate(PI/3);g.beginPath();g.ellipse(0,-r*.44,3,r*.44*flight,0,0,2*PI)
       g.fillStyle=j%2?color:'#e04350';g.fill()
     }
     rect(-2,-2,5,5,b)
   }else if('岩雷足散'.includes(beat)){
     const up=id===9||id===23
     const h=(up?24:-24)*(struck?1:flight)
     trace([[-6,0],[2,-h], [5,0]],ink,5)
     trace([[-4,0],[2,-h],[4,0]],color,2)
     if(beat==='雷')trace([[0,0],[-6,-11],[7,-18],[-3,-45]],b,3)
   }else if(id===49){
     const w=R(24*f)
     g.rotate(.14);rect(-w/2,-w/2,w,w,red);rect(-w/2+2,-w/2+2,max(0,w-4),max(0,w-4),ink)
     if(w>12){rect(-6,-7,3,14,red);rect(-5,-2,11,3,red);rect(3,-7,3,14,red)}
   }else{
     loop(4+r*.32*flight,color)
     for(let j=0;j<5;j++){g.rotate(PI*.4);rect(-1,-r*flight,3,6,b)}
   }
 }
 g.restore()
}
function paint(g,c,k,release){
 const col=release?c.s.color:k>.74?'#ffcc70':'#ff725c'
 g.save()
 g.lineCap='round'
 function stroke(w,color){
   g.lineWidth=w;g.strokeStyle=color;g.stroke()
 }
 for(const z of c.zones){
   const [x,y,X,Y,r,hole]=z
   const dot=x===X&&y===Y
   const h=Math.atan2(Y-y,X-x)
   g.beginPath()
   if(dot){
     g.arc(x,y,(r+hole)/2,0,2*PI)
     stroke(r-hole,col+'33')
   }else{
     g.moveTo(x,y);g.lineTo(X,Y);stroke(2*r,col+'33')
   }
   g.beginPath()
   if(dot){
     g.arc(x,y,r,0,PI*2)
     if(hole){g.moveTo(x+hole,y);g.arc(x,y,hole,0,PI*2)}
   }else{
     g.arc(x,y,r,h+PI/2,h+PI*1.5)
     g.arc(X,Y,r,h-PI/2,h+PI/2);g.closePath()
   }
   stroke(2.8,'#220e20ae');stroke(1.3,col)
   if(!release){
     g.beginPath()
     if(dot)g.arc(x,y,r,-PI/2,k*2*PI-PI/2)
     else{g.moveTo(x,y);g.lineTo(x+(X-x)*k,y+(Y-y)*k)}
     stroke(1.6,'#fff2ca')
     accent(g,c,z,k,false)
     continue
   }
   g.globalAlpha=1-k
   if(dot){
     for(let j=0;j<10;j++){
       const a=j*.2*PI+c.h,f=hole+(r-hole)*k
       const X=x+C(a)*f,Y=y+S(a)*f
       g.beginPath();g.moveTo(X,Y)
       if('灰岩裂香燃花'.includes(c.beat))g.lineTo(X+C(a)*7,Y-S(k*PI)*(9+j%3*5))
       else g.lineTo(X+C(a+.7)*7,Y+S(a+.7)*7)
       stroke(j%2?2:4,j%2?'#fff4cc':col)
     }
   }else{
     g.beginPath();g.moveTo(x,y)
     g.quadraticCurveTo((x+X)/2+S(h)*r*S(PI*k),(y+Y)/2-C(h)*r*S(PI*k),X,Y)
     stroke(6,col);stroke(2,'#fff6dc')
   }
   accent(g,c,z,k,true)
   g.globalAlpha=1
 }
 g.restore()
}
function slot(team){
 if(team.includes('i'))return team.lastIndexOf('i')
 // Specialist-only formations can spare a duplicate, never the sole guard or captain.
 for(const role of ['h','l','b'])if(team.indexOf(role)!==team.lastIndexOf(role))return team.indexOf(role)
 return -1
}
window.caseFoes={roster,step,draw,warn,inside,slot}
})()
