// Only ordinary attacks between the venue, combo and ultimate scripts.
window.bossBehavior=(()=>{
 const arts={冲:'冲锋',扫:'横扫',冰:'冰轮',火:'焰扇',轮:'鬼火轮',散:'散射'}
 // An independent cursor keeps every third (realm chain) beat from
 // permanently masking a move. The second score starts fresh at half HP.
 const scores={
   敲门僧:['踏','散冲轮扫','冲扫散轮'],摆渡娘:['渡','冰散冲冰','冰冲扫冰'],
   纸扎匠:['退','冲火扫轮','火轮冲火'],跟脚鬼:['追','散冲扫冲','冲扫冲散'],
   卖寿郎:['守','轮扫散轮','扫轮散冲'],夜魇:['伏','冲轮散扫','火冲扫轮'],
   镜中替身:['镜','散轮冲扫','冲冰扫散'],钟魁:['踏','轮冲扫散','扫冲轮扫'],
   蚀日:['旋','轮火冲散','冰冲火轮'],枕山尸:['踏','扫轮冲扫','冲扫轮扫'],
   狐新娘:['退','冰冲散轮','冲冰火扫'],井下债主:['守','火扫轮火','火冲扫火'],
   赶命鬼:['追','冲散冲轮','冲扫散冲'],吞城兽:['踏','冲扫散扫','扫火冲扫'],
   阴邮差:['渡','散冲散轮','轮冲散火'],水替:['镜','冰散扫冲','冲散冰扫'],
   百臂铜尊:['旋','散扫轮扫','火扫轮火'],啖日鬼:['伏','轮冲火扫','冲轮扫火'],
   食鬼狼:['追','冲扫冲轮','散冲扫冲'],叩天烛龙:['旋','轮冲火扫','冲火冰扫'],
   红盖头:['伏','散冲火扫','冲扫火轮'],借寿翁:['退','轮散扫轮','散冰扫轮'],
   掌灯客:['渡','火散冲轮','火冲散火'],折面郎:['镜','火冲散扫','散火扫冲'],
   归土将:['踏','冲扫轮散','轮扫冲扫'],
   // 吊嗓伶 and 数步人 have fully scripted venues.
   画皮师:['镜','散冲轮散','扫轮冲火'],应愿公:['守','轮散扫火','冰扫轮冲'],
   秤命婆:['退','散轮冲散','轮扫散火'],井底蛟:['旋','冰冲轮扫','冲冰冲扫'],
   逆行差:['退','冲散轮冲','散冲火冲'],白丧客:['渡','冰轮散冰','散冰冲冰'],
   槐中母:['守','轮扫散扫','扫散轮火'],捞月鬼:['伏','冰冲扫轮','轮冲冰扫'],
   千针娘:['旋','散火散轮','火散轮火'],抄书吏:['镜','轮散冲轮','散冲轮冰'],
   梦行郎:['渡','轮冲散扫','冰散冲扫'],吹灯妇:['退','火散轮扫','轮火冲散'],
   无头骑:['追','冲轮冲扫','火冲扫冲'],噤声童:['伏','散冲轮扫','冲散冲扫'],
   六指仙:['旋','散轮散冲','散火轮冲'],鼓腹王:['踏','轮扫轮散','轮冲扫火'],
   逆佛:['镜','轮火扫散','冰扫冲轮'],摆骨人:['渡','散轮扫冲','轮冰散冲'],
   守棺将:['守','扫冲轮扫','冲轮扫冲'],剪影婆:['追','散冲轮冲','冲散扫冲'],
   窥天客:['退','轮散冰轮','冰火散轮'],叩关煞:['踏','冲扫冲散','扫冲火冲'],
   执卷人:['伏','散轮冲火','火冰冲扫']
 }
 function next(score,a,d,reach){
   const key=a.rage?'rageBeat':'normalBeat',beat=a[key]||0
   const moves=score[a.rage?2:1]
   a[key]=beat+1
   const art=arts[moves[beat%moves.length]]
   // Punish kiting with a parryable charge, or turn a ranged cast into
   // a clearly telegraphed sweep when the player corners a retreating foe.
   if(art==='横扫'&&d>reach+18)return ['踏','追','伏'].includes(score[0])?'冲锋':'散射'
   if(d<reach*.7&&art==='散射'&&['退','守'].includes(score[0]))return '横扫'
   return art
 }
 // [toward player, sideways, speed]. walk normalizes the direction.
 function step(score,a,p,d,side,pace){
   const speed=(a.size>1?48:pace||86)*(a.rage?1.16:1)
   const radius=a.size>1?54:35
   switch(score[0]){
     case '踏':return d<=radius?null:[1,0,speed*.85]
     case '追':return [d>radius?1:0,side*.36,speed]
     case '守':return d>130?[1,0,speed*.6]:d<radius?[-1,0,speed*.55]:null
     case '旋':return [(d-78)/52,a.rage?-1:1,speed*.92]
     case '渡':return [(d-100)/50,side,speed*.84]
     case '退':return d<88?[-1,side*.42,speed*.92]:[(d-126)/48,side,speed*.65]
     case '伏':return a.cd>.31?null:[d>radius?1:0,side*.55,speed*1.28]
     case '镜':{
       // Match the player's lateral movement, then invert it after the shift.
       const lateral=p.moving?Math.sin(p.angle-a.angle):side*.5
       return [(d-80)/44,(a.rage?-1:1)*lateral,speed*.87]
     }
   }
 }
 // Lock each projectile once. Dotted trails and the release share this list.
 function volley(name,a){
   const {art,angle,rage}=a
   if(art==='横扫'||art==='冲锋')return null
   const rays=[],tau=2*Math.PI,ring=art==='鬼火轮'||art==='冰轮'
   const add=(offset,v)=>rays.push({h:angle+offset,v})
   const fan=(center,n,gap,v)=>{
     for(let i=0;i<n;i++)add(center+(i-(n-1)/2)*gap,v)
   }
   if(name==='千针娘'&&!ring){
     // Needle bundles leave a full lane between the two sleeves.
     for(const s of [-1,1])fan(s*.49,rage?4:3,.135,rage?151:125)
     if(rage)add(0,76)
   }else if(name==='六指仙'&&ring){
     for(let i=0;i<6;i++)fan(i*tau/6,rage?3:2,.19,91)
   }else if(name==='鼓腹王'&&ring){
     // Two beats along the same spokes, both parryable.
     for(let i=0,n=rage?8:6;i<n;i++){
       add(i*tau/n,126);add(i*tau/n,56)
     }
   }else if(name==='秤命婆'&&!ring){
     for(const s of [-1,1])fan(s*.56,rage?4:3,.23,(s>0)!==!!rage?146:74)
     add(0,101)
   }else if(name==='百臂铜尊'&&ring){
     for(let i=0;i<4;i++)fan(i*tau/4,rage?5:3,.17,105)
   }else if(name==='吹灯妇'&&!ring){
     const side=rage?-1:1
     for(let i=0;i<(rage?8:6);i++)add(side*(i*.23-.46),150-i*12)
   }else if(name==='枕山尸'&&ring){
     for(let i=0;i<8;i++){
       add(i*tau/8,i%2?54:105)
       if(rage&&i%2===0)for(const s of [-1,1])add(i*tau/8+s*.22,74)
     }
   }else if(name==='执卷人'&&ring){
     for(let i=0;i<3;i++){
       fan(i*tau/3,rage?5:3,.22,95)
       add((i+.5)*tau/3,59)
     }
   }else{
     const n=ring?(rage?16:12):(rage?7:5)
     for(let k=0;k<n;k++){
       const offset=ring?tau*k/n:(k-(n-1)/2)*.295
       add(offset,ring?77:102)
       if(art==='冰轮'&&k%2===0)add(offset+Math.PI/n,49)
       if(art==='焰扇'&&k%2===1)add(offset,158)
     }
   }
   return rays
 }
 return {scores,next,step,volley}
})()

// Each beat locks its own geometry. Only the first beat samples the hero.
// A later beat may repeat a mark, but never retarget a dodge.
window.weaponScore=function(a,p,arm){
 const {PI,cos,sin}=Math,h=a.angle,q={x:p.x,y:p.y},b={x:a.x,y:a.y}
 const offset=(o,d,k=h)=>({x:o.x+d*cos(k),y:o.y+d*sin(k)})
 const side=(d,o=q)=>offset(o,d,h+PI/2)
 const dot=(o,r,inner=0)=>({...o,r,inner})
 const lane=(k,w=12,o=q)=>({...o,h:k,w})
 const cross=(k,w)=>[lane(k,w),lane(k+PI/2,w)]
 const pair=(d,r)=>[dot(side(-d),r),dot(side(d),r)]
 const petals=(n,d,r)=>Array.from({length:n},(_,i)=>dot(offset(q,d,h+2*PI*i/n),r))
 const beats=[]
 const mark=(...zones)=>beats.push({zones})
 const fire=(n,gap,v,turn=0)=>beats.push({rays:Array.from({length:n},(_,i)=>({h:h+turn+gap*(i-(n-1)/2),v}))})
 const line=(k,w)=>mark(lane(k,w))
 const slam=r=>mark(dot(q,r))
 const ring=(r,i)=>mark(dot(b,r,i))
 const fork=(gap,w)=>mark(lane(h,w,side(-gap)),lane(h,w,side(gap)))
 const tip='离开红区'
 switch(arm.name){
   case '叩门骨杖':fire(3,.32,118);fire(4,.32,148);break
   case '引魂船桨':line(h+PI/2,18);mark(...pair(43,30));break
   case '点睛朱笔':mark(...cross(0,11));slam(33);break
   case '剪命竹剪':mark(lane(h-.58),lane(h+.58));line(h,14);break
   case '买命铜钱':mark(dot(q,65,25));slam(28);break
   case '不醒枕':mark(...pair(32,33));slam(39);break
   case '血镜团扇':fire(5,.27,112);mark(...petals(5,36,19));break
   case '丧钟槌':ring(58,0);ring(114,58);break
   case '吞日鬼刀':mark(...cross(h,10));mark(...cross(h+PI/4,10));break
   case '开坟斧':line(h,17);mark(...[-64,0,64].map(d=>dot(offset(q,d),32+d/9)));break
   case '狐嫁冰弩':fire(6,.22,130);fire(3,.22,195);break
   case '还愿井钱':slam(29);mark(...pair(58,31));break
   case '刈魂镰':line(h-.65,17);line(h+.65,17);break
   case '饿鬼轮':ring(158,63);ring(69,0);break
   case '引魂枪':line(h,12);fire(3,.15,190);break
   case '替身双刃':mark(dot(q,34),dot(b,34));line(h,10);break
   case '昨日铜钟':mark(...cross(0,12));mark(...cross(PI/4,12));break
   case '残阳鬼牙':mark(...petals(8,54,22));slam(40);break
   case '食鬼狼牙':fork(38,13);line(h,17);break
   case '叩天龙角':ring(107,40);fire(7,.18,166);break
   case '合卺扇':fire(4,.38,138);fire(5,.3,138);break
   case '寿骨轮':mark(dot(q,87,47));mark(dot(q,48,18));break
   case '客灯枪':line(h,10);mark(dot(offset(q,41),31),dot(offset(q,-41),31));break
   case '纸灰炮':slam(42);fire(10,PI/5,108,PI/10);break
   case '荒冢斧':slam(34);mark(...pair(61,36),dot(q,21));break
   case '索命戏扇':fire(7,.31,114);line(0,14);break
   case '断索剪':line(PI/2,17);mark(lane(.7,10),lane(-.7,10));break
   case '描魂弓':fire(3,.19,161);mark(dot(q,27),dot({x:480-q.x,y:q.y},27));break
   case '愿火刃':mark(lane(h-.4,11),lane(h+.4,11));slam(37);break
   case '称心秤':mark(dot(side(-28),36));mark(dot(side(28),36));break
   case '沉井枪':mark(dot(q,52,21));line(h,18);break
   case '驿雷铳':fire(1,0,220);fire(3,.24,210);break
   case '灰雪弩':fire(7,.24,98);fire(6,.24,176);break
   case '槐花扇':slam(26);mark(...petals(6,44,21));break
   case '沉月轮':ring(126,77);mark(dot(q,42,14));break
   case '穿针刃':mark(...cross(h+.4,8));fork(28,9);break
   case '墨痕戟':line(h,16);mark(lane(h+PI/2,11),...pair(52,25));break
   case '移梦弓':fire(2,.5,145);slam(32);break
   case '烛泪炮':mark(...pair(40,24));fire(5,.19,175);break
   case '借道斧':line(h,22);fork(46,14);break
   case '哑泉弩':fire(5,.42,122);mark(dot(q,58,26));break
   case '六印杵':mark(...petals(6,60,23));line(h,14);break
   case '擂城锤':ring(73,0);ring(156,90);break
   case '逆光戟':mark(lane(h,10),lane(h-.53,10),lane(h+.53,10));ring(84,31);break
   case '渡骨枪':fork(27,10);fire(5,.21,165);break
   case '棺钉铳':fire(4,.18,178);line(h,13);break
   case '影缝镰':line(h+PI/2,11);mark(...cross(h+.78,9));break
   case '窥天刃':mark(dot(q,74,32));mark(...cross(h,12));break
   case '叩关铳':fire(3,.38,144);fire(5,.19,194);break
   case '封卷刃':mark(...cross(PI/4,13));mark(lane(0,12),...pair(46,22));break
   default:throw Error('Missing weapon score '+arm.name)
 }
 // Empowered weapons repeat the opener after a full dodge window.
 if(a.rage)beats.push(beats[0])
 return {name:arm.name,color:arm.color,origin:b,beats,index:0,
   get beat(){return beats[this.index]},
   // Keep the prop on the same frozen aim as the warning, even after a dodge.
   get pose(){
     const {zones,rays}=this.beat
     if(rays){
       const mid=(rays[0].h+rays[rays.length-1].h)/2
       const aim=offset(b,56,mid)
       return {x:Math.max(46,Math.min(434,aim.x)),y:aim.y-17,h:mid}
     }
     const center=zones.length===1?zones[0]:q
     const lift=center.y>123?-47:32
     return {x:Math.max(46,Math.min(434,center.x)),y:center.y+lift,h:zones[0].h??h}
   },
   get hint(){return this.beat.rays?'可弹反':arm.name==='不醒枕'?'避开催眠':tip}}
}
