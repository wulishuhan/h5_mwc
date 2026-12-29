// Final beats are keyed by the case seal. All coordinates are locked before the tell.
;(()=>{
const {PI,cos,sin,atan2,hypot}=Math,V=PI/2
const shift=(p,x,y=0)=>({x:p.x+x,y:p.y+y})
const reflect=p=>({x:480-p.x,y:303-p.y})
const dot=(p,r,inner=0)=>({x:p.x,y:p.y,r,inner})
const line=(p,h,w)=>({x:p.x,y:p.y,h,w})
const cross=(p,h,w)=>[line(p,h,w),line(p,h+V,w)]
const pair=fn=>[-1,1].map(fn)
const rails=(p,h,g,w)=>pair(s=>line(shift(p,-sin(h)*s*g,cos(h)*s*g),h,w))
const wreath=(p,n,r,w,h=0)=>Array.from({length:n},(_,j)=>{
 const a=h+j*2*PI/n
 return dot(shift(p,r*cos(a),r*sin(a)),w)
})
// o is the first footprint, p the current one, q the preceding one, b the boss.
const moves={
 轿:['八鬼落轿','穿过轿杠，再离轿心',[.94,.68,.87],
   ({i,o})=>i===2?[dot(o,47),...wreath(o,8,95,17)]:rails(o,V,78-47*i,19)],
 椅:['借寿还席','出席心，再回原处',[.96,.84,.72],
   ({i,o})=>i===0?[dot(o,48)]:i===1?[dot(o,132,43)]:[dot(o,28),...wreath(o,6,74,23)]],
 门:['客满封门','左右换道，避开门槛',[.86,.62,.9],
   ({i,o,p})=>i===2?[...rails(o,V,55,20),line(p,0,16)]:[-1,0,1].map(s=>line(shift(o,88*s+44*i),V,21))],
 面:['纸人折身','斜折两次，再离纸心',[.87,.64,.83],
   ({i,o,p})=>i===2?[...cross(o,PI/4,10),dot(o,34)]:[line(p,i?-.72:.72,21)]],
 碑:['万冢点卯','墓碑逐行升起，横移避将',[.95,.59,.59,.8],
   ({i,o,p})=>i===3?[line(p,V,24)]:[-2,-1,0,1,2].map(s=>dot(shift(o,63*s+31*(i%2),46*(i-1)),25))],
 画:['剥面留影','离开墨印，避开连线',[.9,.73,.91],
   ({i,o,p,q})=>i===2?[line(o,atan2(q.y-o.y,q.x-o.x),15),dot(p,31)]:[dot(p,37),dot(reflect(p),37)]],
 香:['香尽愿断','穿过香柱，躲开落灰',[.85,.67,.96],
   ({i,o,p})=>i===2?[-1,0,1].map(s=>dot(shift(o,68*s),35)):[line(p,V+i*.28,14),...rails(p,V+i*.28,68,12)]],
 秤:['命悬一线','远离秤盘，再跨秤杆',[.92,.68,.8],
   ({i,o,p})=>i===2?[line(o,0,18),dot(p,25)]:pair(s=>dot(shift(o,78*s,(i?39:-39)*s),42))],
 井:['蛟翻十二井','穿过井隙，回到内圈',[1,.75,.86],
   ({i,o})=>i===2?[dot(o,156,52)]:[dot(o,32),...wreath(o,6,85,23,i*PI/6)]],
 信:['原路退回','避开两次落印，再离旧路',[.79,.58,.97],
   ({i,o,p,q})=>i<2?[dot(p,32)]:[dot(o,40),dot(q,36),line(o,atan2(q.y-o.y,q.x-o.x),11)]],
 雪:['六月埋骨','沿雪堆两侧绕行',[.98,.72,.64],
   ({i,o,p})=>[dot(shift(o,0,54*(i-1)),45),line(p,V,12+i*3)]],
 树:['槐枝招手','枝条扇扫，绕开树根',[.9,.63,.8],
   ({i,b,h})=>[line(b,h+(i-1)*.45,17),dot(b,36+12*i)]],
 月:['水中捞月','出月心，入月心，再避倒影',[.95,.85,.8],
   ({i,o,p})=>i===0?[dot(o,45)]:i===1?[dot(o,152,42)]:[dot(reflect(o),49),line(p,0,18)]],
 针:['红线锁魂','斜穿针眼，再横移',[.85,.56,.56,.86],
   ({i,p})=>i===3?[line(p,V,25)]:[line(p,.5+i*.52,11),...rails(p,.5+i*.52,58,9)]],
 书:['生死勾销','横竖两笔，末笔斜勾',[.72,.68,1.03],
   ({i,p,o})=>i===2?[line(o,-.63,24),dot(p,27)]:[line(p,i*V,18)]],
 屋:['两岸同眠','躲开倒影，再跨过河面',[.88,.71,.96],
   ({i,p,o})=>i===2?[line(o,0,26),line(p,V,12)]:[dot(p,34),dot(reflect(o),32+20*i)]],
 烛:['烛尽巷空','贴近巷心，再向外闪',[.87,.71,.86],
   ({i,o})=>i===2?[line(o,V,43)]:rails(o,V,85-39*i,25)],
 马:['百骑踏雾','让开骑阵，提防回马枪',[.94,.51,.95],
   ({i,p,o,h})=>i===2?[line(p,h+V,23),line(o,h,14)]:i?[line(o,h,22)]:rails(o,h,47,20)],
 铃:['噤声回响','穿过外环，避开铃心',[.95,.68,.77],
   ({i,o})=>[dot(o,[138,87,38][i],[95,45,0][i])]],
 掌:['六指按魂','穿指缝，再离掌心',[.98,.64,.88],
   ({i,o})=>i===2?[dot(o,55)]:[-1,0,1].map(s=>dot(shift(o,s*70+35*i-18,i?42:-42),28))],
 鼓:['空城四鼓','快慢交替，进出鼓圈',[.94,.55,.88,.62],
   ({i,o})=>[i%2?dot(o,122,42):dot(o,34+i*5)]],
 佛:['倒悬法印','两斜一横，远离交点',[.82,.65,.98],
   ({i,o,p})=>i===2?[line(o,0,18),dot(o,42)]:[line(p,i?1.05:-1.05,18)]],
 骨:['白骨横渡','横穿河道，错开骨排',[.92,.7,.84],
   ({i,o,p})=>i===2?[line(p,V,17),...rails(o,0,55,13)]:[line(o,i?-.26:.26,21),dot(p,24)]],
 棺:['移棺换位','棺列交错，走进空位',[1,.71,.9],
   ({i,o})=>[-2,-1,0,1,2].map(s=>dot(shift(o,78*s+39*(i%2),i===2?0:32*(i?1:-1)),i===2?35:28))],
 剪:['剪断人影','避开剪锋，再离旧影',[.88,.61,.79],
   ({i,o,p})=>i===2?[dot(o,42),dot(p,30)]:pair(s=>line(o,s*(.82-i*.52),13))],
 眼:['百目追魂','瞳阵收缩，最后离开中心',[1,.75,.76],
   ({i,o})=>i===2?[dot(o,50)]:wreath(o,8,109-i*43,21,i*PI/8)],
 环:['夜半三叩','两快一慢，避开门框',[.72,.56,1.05],
   ({i,o,p})=>i===2?[...rails(o,V,58,19),line(p,0,20)]:[dot(p,31),line(p,V,11)]],
 卷:['万案归一','避开朱印，末笔十字封卷',[.88,.6,.8,1.07],
   ({i,p,o,q})=>i===3?[...cross(o,PI/4,14),dot(p,30)]:[line(p,i*.78,13),dot(q,25)]]
}
// Only lock a pattern if a player can walk to a gap before impact.
// Sample the whole segment at body radius, including the edges of wharves.
function reachable(zones,p,wall,wind){
 const clear=(x,y)=>!zones.some(z=>{
   const dx=x-z.x,dy=y-z.y
   if(z.w)return Math.abs(dx*sin(z.h)-dy*cos(z.h))<=z.w+5
   const d=hypot(dx,dy)
   return d<=z.r+5&&d>=z.inner-5
 })
 if(clear(p.x,p.y))return true
 const distance=Math.floor((wind-.18)*108)
 for(let j=0;j<24;j++){
   const dx=cos(j*PI/12),dy=sin(j*PI/12)
   for(let n=3;n<=distance;n+=3){
     const x=p.x+n*dx,y=p.y+n*dy
     if(x<20||x>460||y<57||y>246||wall(x,y,7))break
     if(n%6===0&&clear(x,y))return true
   }
 }
 return false
}
window.caseFinal=design=>{
 const move=moves[design?.sigil]
 if(!move)return
 const [name,tip,beats,shape]=move
 let o,q,h
 return {name,tip,beats,lock(i,p,b,wall){
   const current={x:p.x,y:p.y}
   if(!i){o=q=current;h=atan2(p.y-b.y,p.x-b.x)}
   const zones=shape({i,p:current,o,q,h,b})
   q=current
   if(reachable(zones,p,wall,beats[i]))return zones
   for(const z of zones){
     if(z.w)z.w*=.65
     else if(z.inner)z.inner+=(z.r-z.inner)*.4
     else z.r*=.7
   }
   while(zones.length&&!reachable(zones,p,wall,beats[i]))zones.pop()
   // In a sealed corner leave the player's current tile safe.
   return zones.length?zones:[dot(current,108,42)]
 }}
}
})()
