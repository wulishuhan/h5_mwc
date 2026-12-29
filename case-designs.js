// Authored in case order. Attack geometry is sampled once, at wind-up.
;(()=>{
const {PI}=Math
const designs=[
 // route, order, squad, floor, attack, geometry, ink, accent, relic
 ['RRURRD','GLTE','wmlh','wide','八抬空轿 · 横移出轿阵',({grid})=>grid(2,4,54,44,20,-27,22),'861736','ff5060','轿'],
 ['URRRDL','TEGL','gcml','round','百岁席 · 离开席心与外圈',({ring})=>ring(38,87,149),'59352a','ffc86a','椅'],
 ['RRRRUR','LTGE','hwlm','tower','七号房 · 走进门缝',({bars})=>bars(7,55,11,0),'343264','75eddd','门'],
 ['LLDLUU','LGTE','bwgh','court','对折 · 避开斜折痕',({line})=>[line(.62),line(-.62),line(0,9)],'983833','fff1c4','面'],
 ['UUURRD','EGTL','gcch','tower','列阵点名 · 穿过碑林',({grid})=>grid(5,3,64,59,22),'394e47','a9f3ac','碑'],
 ['RURDDL','TLEG','wlcm','round','点戏 · 躲开追光与喝彩',({dot,x})=>[dot(0,0,46),dot(480-2*x,0,28)],'70214d','ff94cb','扇'],
 ['RRRRRR','GTEL','hhlw','wide','数步 · 看准桥板上的空隙',({line,x})=>[line(PI/2,23),line(PI/2,16,x<240?84:-84)],'273452','a3d9ff','桥'],
 ['ULLLDR','LTGE','whmw','court','描眉 · 避开成双墨点',({dot})=>[dot(-42,0,49),dot(42,0,49)],'44365b','e6d8ff','画'],
 ['RUUULL','ELGT','mgcm','tower','三炷香 · 横穿香隙',({bars})=>bars(3,62,17,.13),'743526','ffb34c','香'],
 ['DRRUUR','GETL','chbl','wide','半斤心 · 斜离秤杆',({dot,line})=>[line(-.22,11),dot(-98,22,45),dot(98,-22,45)],'6c2345','ffa273','秤'],
 ['UURDDR','ETLG','mghm','round','十二井 · 避开鼓心与井口',({orbit})=>orbit(12,93,22,31),'135566','71e8ed','井'],
 ['LLULUR','GLTE','hwwl','wide','退信 · 避开信封折线',({line})=>[line(.46,11),line(-.46,11),line(0,9,0,58),line(0,9,0,-58)],'464073','b8b4ff','信'],
 ['LDDDRR','TLGE','lbwh','court','灰雪堆 · 向两侧退开',({dot})=>[dot(0,-52,26),dot(0,0,37),dot(0,68,48)],'48566c','effaff','雪'],
 ['URURUR','LGTE','wwmc','tower','垂枝 · 斜穿枝间',({bars})=>bars(5,65,14,-.38),'27483c','baf58b','树'],
 ['RRDLLD','GTLE','mlhg','wide','双月沉江 · 避开两轮月',({dot})=>[dot(0,0,47),dot(0,0,121,88)],'15385b','71dfff','月'],
 ['LULULU','TLEG','llhw','tower','缝衣针 · 走入针隙',({bars})=>bars(9,44,7,.48),'772451','ff78b3','针'],
 ['DLLLUR','EGLT','wmcm','court','一笔勾销 · 避开墨道',({line})=>[line(-.47,19),line(1.42,12,-72),line(1.42,12,72)],'2b3950','f6e5b6','书'],
 ['RDRDRD','LGET','whhm','wide','两岸换梦 · 走出倒影',({line,dot,x,y})=>[line(0,16),dot(480-2*x,303-2*y,52)],'373561','b6a0ff','屋'],
 ['UUUUUR','TGLE','bbmg','tower','烛巷合拢 · 横移一格',({bars})=>bars(5,72,22,0),'7c1f2c','ff7545','烛'],
 ['LLLULL','GELT','hhcl','wide','雾骑借道 · 侧身让路',({aim})=>aim(3,68,17),'343c54','8fbddb','马'],
 ['DDLDRR','LTGE','mhwl','round','山哭 · 躲入回声间隙',({dot})=>[dot(0,0,28),dot(0,0,76,55),dot(0,0,137,112)],'17515c','78ffd7','铃'],
 ['UULLUL','EGTL','cglw','tower','六指印 · 退出掌心',({dot})=>[dot(0,0,45),...[-75,-45,-15,15,45,75].map(d=>dot(d,-80+Math.abs(d)*.42,16))],'6a2948','ff85a3','掌'],
 ['RDDDRR','GLET','ggcb','round','城心搏动 · 靠近鼓边',({ring})=>ring(73,123,217),'722432','ff9064','鼓'],
 ['DDDDDL','LEGT','mcwg','tower','倒悬香 · 闪出倒三角',({line})=>[line(0,13,0,-60),line(1.05,14),line(-1.05,14)],'483056','ffcd82','佛'],
 ['LLLDDR','TGEL','lhml','wide','撑骨过河 · 离开白骨',({line,dot})=>[line(.32,13),...[-1,1].flatMap(d=>[-1,1].map(q=>dot(106*d,35*d+15*q,27)))],'2c4053','ffefc3','骨'],
 ['URRRDD','ELTG','gccw','court','空棺列阵 · 横移避棺',({grid})=>grid(3,5,85,34,23),'4e2925','ef9861','棺'],
 ['DRURRU','GLTE','wwhl','wide','剪影 · 纵移脱剪口',({line,dot})=>[line(.31,14),line(-.31,14),dot(-86,-28,32,14),dot(-86,28,32,14)],'423466','db96ff','剪'],
 ['LURRUU','TLEG','mwmh','round','百目齐开 · 散出瞳阵',({orbit})=>orbit(8,78,28,29),'16526a','72fff2','眼'],
 ['RRURUL','EGTL','cchb','tower','三叩鬼门 · 斜离门框',({bars,line})=>[...bars(3,96,16,0),line(0,14,0,-54)],'721f29','ff8159','环'],
 ['ULLDDD','ETGL','cwmh','court','封卷 · 闪入页边留白',({bars,line})=>[...bars(5,85,13,.08),line(.08,12),line(-.68,10)],'39273e','ffd383','卷']
]
// Upper and lower banks of pillars. The four approach lanes stay clear.
const pillars={
 轿:'BEHK',椅:'AFIJ',门:'ABEF',面:'CK',碑:'ACFHJL',扇:'BDFI',桥:'AFGL',画:'CI',香:'ACE',
 秤:'AJ',井:'BDEHJK',信:'AFL',雪:'BGK',树:'CDHL',月:'BGJL',针:'AEHJ',书:'BCDE',屋:'AEGK',
 烛:'CDIJ',马:'BJL',铃:'CDGL',掌:'ACDF',鼓:'AFHK',佛:'HIJK',骨:'CFGH',棺:'ACEHJL',剪:'EHI',
 眼:'AFHIJK',环:'BCEK',卷:'ABEFGL'
}
window.caseDesigns=designs.map(([route,order,squad,shape,hint,cast,ink,color,sigil],i)=>({
 walls:[...pillars[sigil]].map(letter=>{
   const n=letter.charCodeAt(0)-65
   return [[102,139,174,306,341,378][n%6],n<6?101:201]
 }),
 route,order,squad,shape,hint,ink:'#'+ink,color:'#'+color,sigil,id:i+20,
 strike(a,{x,y}){
   const dot=(dx,dy,r,inner=0)=>({x:x+dx,y:y+dy,r,inner})
   const line=(h,w=13,dx=0,dy=0)=>({x:x+dx,y:y+dy,h,w})
   const row=(n,f)=>Array.from({length:n},(_,j)=>f(j-(n-1)/2))
   const heading=Math.atan2(y-a.y,x-a.x)
   return cast({x,y,dot,line,
     grid:(n,m,w,h,r,dx=0,dy=0)=>row(n,j=>row(m,k=>dot(dx+j*w,dy+k*h,r))).flat(),
     bars:(n,g,w,s)=>row(n,j=>line(PI/2+s,w,g*j)),
     fan:(n,g,w)=>row(n,j=>line(heading+g*j,w,a.x-x,a.y-y)),
     aim:(n,g,w)=>row(n,j=>line(heading,w,-Math.sin(heading)*g*j,Math.cos(heading)*g*j)),
     ring:(r,b,c)=>[dot(a.x-x,a.y-y,r),dot(a.x-x,a.y-y,c,b)],
     orbit:(n,s,r,m)=>[dot(0,0,m),...row(n,j=>dot(Math.cos(j*2*PI/n)*s,Math.sin(j*2*PI/n)*s,r))]
   })
 }
}))
})()
