// One hand-pixelled motif per testimony. Same shapes on the atlas, in the
// room and on the spirit, so a landmark also identifies its owner in combat.
;(()=>{
const {round,sin,cos,abs,PI}=Math
const motifs={
 轿:'.....+...../...#####.../.##+++++##./###########/.+RRRRRRR+./.+RR...RR+./.+R.....R+./.+R..+..R+./.+RRRRRRR+./+++++++++++/.#.......#.',
 椅:'.+.....+./.#######./.#..+..#./.#.+++.#./.#..+..#./##.....##/#########/.+#####+./.#.....#./.#.....#.',
 门:'###########/+++++++++++/##...+...##/##...+...##/##...+...##/##.+.+.+.##/##...+...##/##...+...##/##...+...##/##..+++..##/##.+++++.##',
 面:'+.#######.+/###########/.#########./.RR#####RR./.#..###..#./.#########./..R#####R../..#.....#../...#RRR#.../....###....',
 碑:'....###..../..#######../..#+++++#../..##.+.##../..##+++##../..##.+.##../..##.+.##../..#######../.#########./+++++++++++',
 扇:'...+++++.../.++#####++./+###R#R###+/#+##R#R##+#/.#+##R##+#./..#+#R#+#../...##R##.../....###..../.....+...../....+.+....',
 桥:'.+...+...+./.+..###..+./.+##.+.##+./##...+...##/+++++++++++/##.......##/#..##.....#/......###..',
 画:'+++++++++/..#####../..#+++#../..#+.+#../..#+++#../..##+##../..#...#../..#####../+++++++++/.+.....+.',
 香:'..+..+..+../..#..#..#../..#..#..#../..#..#..#../..#..#..#../+#+++++++#+/.#########./..##+++##../...#####.../..##...##..',
 秤:'.....+...../....+#+..../+++++#+++++/..+..#..+../.+.+.#.+.+./+...+#+...+/#####.#####/.###...###./.....+.....',
 井:'..+.....+../..+.....+../###########/..#.....#../..#..+..#../..#.+#+.#../..#..+..#../..#.....#../###########/..+.....+../..+.....+..',
 信:'+++++++++++/#.+++++++.#/##.+++++.##/###.+++ .###/####.R.####/###.RRR.###/##.++R++.##/#.+++++++. #/+++++++++++',
 雪:'...+.+.../...###.../....+..../.+.###.+./..#.#.#../..#####../...###.../.#######+/#########/.#.....#.',
 树:'...++..#.../.####.####./#####+#####/.#########./...##+#..+./...#+#...+./....##..###/...###+..../..##.+##.../###....###.',
 月:'....++++.../..++......./.++......../.++......../+++......../+++......../.+++.....+./.++++...++./..++++++.../....++.....',
 针:'.......++/......+.+/.....+.+./....+++../...+#..../..+#.RRR./.+#.R...R/+#..R..R./....RRR..',
 书:'####...####/#+++#+#+++#/#+.+#+#.+#+/#####+#####/#+.+#+#.+#+/#####+#####/#+.+#+#.+#+/#####+#####/....+++....',
 屋:'.....+...../....###..../...#####+../..##+++##../.##+++++##./###########/..#.....#../..#+..+.#../..#...+.#../..###.###../.#.......#.',
 烛:'.....+.../....++.../...+++.../..+###+../...+#+.../....+..../..#####../..#+###../..#+###../..#####../+++++++++',
 马:'.+...+...../.##.###..../.#######.../.#+######../.####..###./####...###./##....####./.....####../....####.../...######..',
 铃:'....+..../...+.+.../...###.../..#####+./..##+##../..##+##../.#######+/#########/....+..../...+++...',
 掌:'.....+...../...+.+.+.../.+.#.#.#.+./.#.#.#.#.#./.#.#.#.#.#./.#########./.#########./+#########./.########../..######.../...####....',
 鼓:'..+++++++../.+#######+./+#.#####.#+/+#########+/+####+####+/+#########+/+#.#####.#+/.+#######+./..+++++++../..#.....#..',
 佛:'...#####.../..#######../.##..#..##./##..###..##/..#######../...#+++ #.../....###..../....#+#..../....###..../.....+.....',
 骨:'.......++../......++++./......+++++/.....++..++/....++...../...++....../..++......./++++......./++++......./.+++.......',
 棺:'..+++++../.+#####+./.#######./.##+++##./.###+###./..##+##../..##+##../..#####../..#####../..+++++..',
 剪:'+.......+/.+.....+./..+...+../...+.+.../....#..../...+.+.../.##...##./#..#.#..#/#..#.#..#/.##...##.',
 眼:'.....+...../..+..+..+../...#####.../.##++R++##./#+++R.R+++#/.##++R++##./...#####.../..+..+..+../.....+.....',
 环:'..#######../.###+++###./###++#++###/..+..#..+../.++..#..++./.+.......+./.++.....++./..++...++../...+++++...',
 卷:'++#######++/+#+++++++#+/.+##### #+./.+#++###+./.+####+#+./.+#+++##+./.+####+#+./.+######+./+#+++++++#+/++#######++'
}
const black='#110e20',ivory='#fff0ca',red='#e5354b'
const shapes={}
for(const [k,s] of Object.entries(motifs)){
 const rows=s.replaceAll(' ','').split('/'),pixels=[]
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v!=='.')pixels.push([i-(row.length>>1),j-(rows.length>>1),v])
 }))
 shapes[k]=pixels
}
function brush(g){
 return (x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
}
function mark(p,d,x,y,k=1){
 for(const [i,j,v] of shapes[d.sigil])p(x+i*k,y+j*k,k,k,v==='+'?ivory:v==='R'?red:d.color)
}
window.paintCaseMark=(g,d,x,y)=>mark(brush(g),d,x,y)
window.paintCaseCity=function(g,d,t){
 const p=brush(g),c=d.color
 const wet='桥井月骨铃眼'.includes(d.sigil),spire=d.shape==='tower'
 for(const s of [-1,1]){
   if(wet){
     for(let i=0;i<5;i++)p(s*14-7+sin(t*2+i)*3,-3+i,12-i,1,i%2?c:'#314466')
   }else{
     const h=spire?16:8
     p(s*13-4,-h,9,h,black);p(s*13-3,-h+2,7,h-3,d.ink)
     for(let i=0;i<3;i++)p(s*13-1,-h+3+i*4,2,2,c)
     for(let j=0;j<4;j++)p(s*13-j-1,-h-4+j,3+j*2,1,j===3?c:black)
   }
 }
 if(d.shape==='wide'||wet){
   for(let j=-22;j<=22;j++){
     const y=-6+round(4*(j/22)**2)
     p(j,y,1,4,black);p(j,y,1,1,c)
     if(j%7===0)p(j,y-3,1,4,ivory)
   }
 }
 p(-12,-4,25,6,black);p(-12,-3,25,1,c)
 const y=-16+round(1.4*sin(t*2))
 for(let i=-12;i<=12;i++){
   const w=wet||d.shape==='round'?round(Math.sqrt(156-i*i)):spire?9:12
   p(-w,y+i,w*2+1,1,black)
   p(-w,y+i,1,1,c);p(w,y+i,1,1,c)
 }
 if(!wet&&d.shape!=='round'){
   for(let j=0;j<6;j++){
     const w=(spire?2:5)+2*j
     p(-w,y-17+j,w*2+1,2,j===5?c:black)
     p(-w+2,y-17+j,w,1,d.ink)
   }
   for(const s of [-1,1]){
     p(s*15,y-14,1,5,ivory);p(s*15-1,y-9,3,4,c)
   }
 }
 mark(p,d,0,y,spire?1:2)
 for(let j=0;j<8;j++)p(cos(j*6+t*.8)*17,y-10*sin(j*6+t*.8),1,1,ivory)
}
// Robes, masks and headpieces share the combat pose but follow the testimony.
window.paintSpirit=function(g,a,t){
 const d=a.design,k=d.sigil,p=brush(g),c=a.hit>0?'#ffffff':d.color,b=d.ink
 const step=a.moving?sin((a.walk||0)*.147):0
 const swing=sin((a.swing||0)*PI),move=round((a.dash?5:0)+swing*3)
 const gold='#f5bc61',dark='#261a30',pale='#dfd2c7'
 const pair=fn=>{fn(-1);fn(1)}
 const box=(x,y,w,h,col)=>{p(x-1,y-1,w+2,h+2,black);p(x,y,w,h,col)}
 function disk(x,y,r,col){
   for(let j=-r;j<=r;j++){
     const w=round(Math.sqrt(r*r-j*j))
     p(x-w,y+j,w*2+1,1,col)
   }
 }
 function beam(x,y,X,Y,w,col){
   const n=Math.max(abs(X-x),abs(Y-y),1)
   for(let j=0;j<=n;j++)p(x+(X-x)*j/n,y+(Y-y)*j/n,w,w,col)
 }
 g.save();g.translate(round(a.x),round(a.y));g.scale(cos(a.angle||0)<0?-1:1,1)
 const m=a.strike,o=m?.beat
 const phase=o?Math.min(1,(m.age-o.start)/(o.at-o.start)):0
 const release=o?.hit?Math.min(1,(m.age-o.at)/.09):0
 const raise=phase*(2-phase)*(1-release)
 const thrust=sin(release*PI*.68)
 const chant=round(thrust*4-raise*2)
 function palm(s){
   return {x:s*(15+round(raise*3))+(s>0?round(thrust*10):0),
     y:-13-round(raise*(s>0?19:11)+thrust*6)}
 }
 const armor='碑棺鼓掌'.includes(k),float='月佛眼铃井'.includes(k)
 const gown='轿扇针烛树剪秤'.includes(k)
 if(k==='铃')g.scale(.84,.84)
 if(k==='佛'){g.translate(0,-44);g.scale(1,-1)}
 const hem=armor?9:gown?14:10
 if(!float)pair(s=>{
   const x=s*5+round(s*step*3),y=-round(Math.max(0,s*step)*4)
   box(x-3,y-8,6,7,b);p(x-3,y-3,7,2,c)
 })
 g.translate(move+chant,round(thrust*3-raise+sin(t*3)*(float?2:1)-abs(step)*2+(a.wind?2:0)-(float?3:0)))
 // The silhouette behind the body stays visible even during a swing.
 if('佛月眼铃鼓'.includes(k)){
   disk(0,-23,18,c);disk(0,-23,17,black);disk(0,-23,15,b);disk(0,-23,14,dark)
 }
 if(k==='棺'||k==='书'||k==='门'){
   box(-14,-38,28,29,b);p(-13,-37,26,1,c)
   pair(s=>{p(s*12,-35,1,23,gold);p(s*11-1,-29,3,10,c)})
 }
 if(k==='马'){
   box(-17,-15,32,10,b);box(10,-24,8,16,dark);box(10,-25,12,7,b)
   p(17,-23,3,1,red);p(10,-29,2,6,c)
   pair(s=>{box(12*s-1,-8+round(step*s*3),3,7,black);p(12*s-1,-3+round(step*s*3),3,2,c)})
 }
 if(k==='井')for(let j=0;j<26;j++){
   const x=round(16*sin(j*.22+t)) ,y=-3-j
   disk(x,y,4,black);disk(x,y,3,b);p(x-1,y,2,1,c)
 }
 if(k==='树'||k==='佛'||k==='掌')pair(s=>{
   for(let i=0;i<3;i++){
     const y=-18-i*6
     beam(s*6,y,s*17,y-4,3,b);beam(s*17,y-4,s*19,y-11,2,c)
     if(k==='掌')p(s*19-1,y-14,4,6,ivory)
     if(k==='树')disk(s*17,y-9,3,i===1?b:c)
   }
 })
 if('针剪骨画卷信'.includes(k)){
   beam(-18,-8,12,-40,3,black);beam(-18,-8,12,-40,1,c)
   if(k==='剪')beam(-18,-40,13,-7,2,ivory)
   if('画卷'.includes(k)){disk(12,-38,3,ivory);p(14,-42,2,4,red)}
 }
 for(let i=0;i<19;i++){
   const w=round(7+(hem-7)*i/18),y=-22+i
   p(-w-1,y,w*2+3,1,black);p(-w+1,y,w*2-1,1,i===16?c:b)
   p(-w+1,y,3,1,dark);p(w-2,y,1,1,c)
   if(i>10)pair(s=>p(s*round((i-9)*.65),y,1,1,i%3===1?c:dark))
 }
 if(gown)for(let j=0;j<8;j++){
   const w=10+j
   p(-w,-9+j,2*w,1,j===6?gold:j===7?black:b)
   for(let q=-2;q<=2;q++)p(q*(4+j*.38),-9+j,1,1,j===6?ivory:dark)
 }
 if(k==='鼓'){disk(0,-15,13,gold);disk(0,-15,12,b);disk(0,-15,9,red)}
 pair(s=>{
   const x=s*(armor?11:9),y=-21+round(sin(t*4+s)*1.5-s*swing*4)
   if(o){
     const hand=palm(s),X=hand.x,Y=hand.y
     const ex=round((X+x)*.5),ey=round((Y+y)*.5+5)
     for(const [w,col] of [[8,black],[6,b],[2,c]]){
       beam(x-w/2,y-w/2,ex-w/2,ey-w/2,w,col)
       beam(ex-w/2,ey-w/2,X-w/2,Y-w/2,w,col)
     }
     if(gown)for(let j=0;j<12;j++)p(ex-3+s*j*.4,ey+j,6,1,j===10?gold:b)
     box(X-3,Y-2,6,4,gold);p(X-2,Y-3,4,4,pale)
     if(s>0){
       const r=4+round(raise*6+thrust*4)
       disk(X,Y-3,r,black);disk(X,Y-3,r-1,o.ready?'#67ffed':m.color)
       disk(X,Y-3,r-2,dark)
       mark(p,d,X,Y-3)
     }
     return
   }
   box(x-4,y,8,armor?9:13,b);p(x-4,y,8,2,c);p(x-4,y+7,8,1,gold)
   p(x-4,y+2,2,5,dark);p(x+2,y+2,2,5,c+'80')
   if(gown)for(let j=0;j<9;j++)p(x-3+s*j*.65,y+11+j,6,1,j===7?gold:b)
   if(armor){
     for(let j=0;j<3;j++){box(x-6+s*(2-j),y-3+j*4,11,3,dark);p(x-5+s*(2-j),y-3+j*4,9,1,c)}
   }
   p(x-2,y+9,4,3,pale)
   beam(6*s,-22,0,-15,2,c)
 })
 p(-8,-12,17,3,black);p(-2,-13,5,4,gold)
 // Hand props are drawn in front of the sleeve.
 if(!o&&'门秤灯信骨椅扇铃桥屋针卷烛画书香剪'.includes(k)){
   const y=-14+round(sin(t*4))
   p(-13,-23,1,7,gold);box(-18,y-5,11,11,b);mark(p,d,-13,y)
 }
 if(k==='马'){
   p(-5,-25,11,4,black);p(-4,-24,9,1,red)
   for(let j=0;j<6;j++)p(sin(j+t*3)*3,-26-j*2,2,2,c)
   g.restore();return
 }
 const mask='面雪扇画剪骨'.includes(k),beard='椅香书'.includes(k)
 disk(0,-28,10,black);disk(0,-28,9,b)
 box(-6,-33,13,11,mask?ivory:black)
 if(mask){
   p(-6,-32,2,9,pale);p(-4,-23,9,1,pale)
   p(-3,-24,7,1,red);p(-4,-25,1,1,red);p(4,-25,1,1,red)
   if(k==='面'||k==='扇')pair(s=>{beam(s*4,-31,s*9,-37,2,c);p(s*5,-27,2,2,red)})
   if(k==='骨'){p(-5,-25,11,4,black);for(let j=-3;j<=3;j+=2)p(j,-24,1,3,ivory)}
 }
 if(beard)for(let i=0;i<9;i++)p(-5+Math.floor(i/2),-25+i,11-2*Math.floor(i/2),1,i%3?pale:ivory)
 pair(s=>{
   if(!'眼轿'.includes(k)){
     p(s*3-1,-29,3,2,mask?black:a.rage?red:c)
     p(s*3,-29,1,1,mask?red:ivory)
   }
   if('碑井香掌棺'.includes(k)){
     beam(s*6,-33,s*13,-37,3,gold);beam(s*13,-37,s*14,-41,2,c)
   }
   if('针烛树秤扇'.includes(k)){
     disk(s*8,-35,4,black);disk(s*8,-35,3,b);p(s*8-2,-35,5,1,c)
     p(s*8,-29,1,9,gold);p(s*8-1,-22,3,4,c)
   }
 })
 if(k==='轿'){
   for(let i=0;i<19;i++){
     const w=7+Math.floor(i/4)
     p(-w,-37+i,2*w+1,1,i===17?gold:b)
     p(-w+1,-37+i,2,1,c);p(w-2,-37+i,1,1,red)
   }
   pair(s=>{for(let i=0;i<3;i++)disk(s*i*4,-39+i,2,gold)})
   pair(s=>{p(s*6,-33,1,13,gold);p(s*8,-28,2,12,dark)})
   p(-4,-30,9,2,dark);p(-2,-27,5,1,gold);p(0,-28,1,4,gold)
 }else if(k==='眼'||k==='佛'||k==='鼓'||k==='月'){
   disk(0,-28,8,black);mark(p,d,0,-28)
   if(k==='眼')pair(s=>{for(let j=0;j<3;j++)mark(p,d,s*(14+j%2*4),-34+j*10+sin(t*3+j))})
 }else if('书卷信'.includes(k)){
   box(-7,-41,14,7,black);p(-15,-35,31,2,c);p(-1,-40,3,6,gold)
 }else if('桥门骨屋雪'.includes(k)){
   for(let i=0;i<7;i++)p(-2-i*2,-40+i,5+i*4,1,i===6?c:b)
   p(-13,-33,27,1,black)
 }else if(k==='椅'||k==='香'){
   disk(0,-34,6,pale);p(-8,-32,17,2,b)
 }else{
   p(-8,-35,17,2,c);p(-2,-37,5,5,gold)
 }
 // The props stay readable in idle poses, before the domain appears.
 if(k==='扇'){
   pair(s=>{
     for(let j=0;j<5;j++){
       const y=-36-j*2+round(sin(t*3+j*.55))
       p(s*(7+j*2),y,2,3,j===4?ivory:c)
     }
     p(s*3-2,-32,4,1,red)
   })
   for(let j=-2;j<=2;j++)disk(j*3,-38+abs(j),2,j%2?c:gold)
 }
 if(k==='掌'){
   // The sixth fingerprint sits next to the thumb.
   const y=-39+round(sin(t*3))
   box(-5,y,11,8,red)
   for(let i=0;i<6;i++)p(-6+i*2,y-6+abs(2-i),1,8,ivory)
   p(-3,y+3,7,1,gold)
 }
 if(k==='树'){
   pair(s=>{
     for(let j=0;j<3;j++){
       const x=s*(14+3*j),y=-36+j*5
       beam(x,y,x+s*3,y-6,1,gold)
       disk(x+s*3,y-6,2,'#c44456')
       p(x+s*3,y-7,1,2,ivory)
     }
   })
   const x=round(2*sin(t*3))
   beam(17,-32,13+x,-19,1,gold);beam(17,-32,22+x,-19,1,gold)
   box(12+x,-19,12,4,b);p(13+x,-19,10,1,ivory)
 }
 if(k==='画'){
   box(-6,-32,13,10,ivory)
   p(-5,-31,2,8,pale);p(4,-30,1,5,red)
   p(-4,-28,4,1,black)
 }
 if(k==='雪')pair(s=>{
   p(s*3-1,-30,3,3,black)
   p(s*9,-34,2,15,ivory)
   p(s*10,-19,2,3,pale)
 })
 if(k==='卷'){
   box(-6,-33,13,13,ivory)
   for(let i=-3;i<=3;i+=3)p(i,-32,1,5+round(2*sin(t*3+i)),black)
   p(0,-24,4,3,red)
   pair(s=>{p(10*s,-36,3,21,pale);p(10*s,-34,3,2,red)})
 }
 if(k==='井'||k==='碑'||k==='棺'){
   pair(s=>{beam(s*4,-27,s*12,-21,1,gold);beam(s*4,-27,s*9,-19,1,c)})
 }
 if(k==='卷'||k==='书')pair(s=>p(8*s,-32,2,16,gold))
 if(k==='烛')for(let j=0;j<8;j++)p(sin(t*9+j*.5)*2-1,-37-j,3,2,j<4?red:c)
 if(k==='井'){box(0,-27,11,5,b);p(8,-23,2,4,ivory)}
 g.restore()
}
})()
