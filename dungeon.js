;(()=>{
// One grid step is the walkable rectangle, not the full background tile.
// Main path and the three rooms between the entrance and the general.
const chapters=[
 ['LLUURD','guard','lamp','trap'],
 ['URRDDL','trap','guard','lamp'],
 ['RURULL','lamp','trap','guard'],
 ['DLDLUU','guard','trap','lamp'],
 ['RUURRD','trap','lamp','guard'],
 ['ULULDD','lamp','guard','trap'],
 ['LDDRRU','guard','trap','lamp'],
 ['RDRUUR','trap','guard','lamp'],
 ['UULLDR','guard','lamp','trap']
]
const dirs={L:[-1,0,'R','←'],R:[1,0,'L','→'],U:[0,-1,'D','↑'],D:[0,1,'U','↓']}
const names={start:'外院',guard:'前哨',lamp:'灯堂',trap:'机关廊',elite:'镇守殿',armory:'武库',boss:'终门',bless:'祈福庭',stash:'药藏',curse:'血契坛',secret:'隐宝阁'}
const marks={start:'起',guard:'战',lamp:'灯',trap:'险',elite:'将',armory:'兵',boss:'王',bless:'福',stash:'药',curse:'契',secret:'秘'}
const colors={start:'#b4cee7',guard:'#ffa15e',lamp:'#73fff1',trap:'#fc8085',elite:'#ff985e',armory:'#ffcc68',boss:'#ff567b',bless:'#a5ed96',stash:'#7ad8ff',curse:'#d497ff',secret:'#ffd979'}
const obstacles=[
 [[141,106],[339,196]],[[120,200],[350,104],[314,214]],
 [[145,109],[145,199],[335,109],[335,199]],[[112,101],[366,213]],
 [[155,201],[325,102]],[[118,100],[362,100],[118,208],[362,208]]
]
const blessings=[
 ['逐风','移动速度 +18%',{'轻身':18}],
 ['碎岩','破势积累 +30%',{'碎甲':30}],
 ['流光','射速 +20%',{'疾射':20}]
]
const contracts=[
 ['噬火','斩击 +7，移速 −15%',{'锋锐':7,'轻身':-15}],
 ['寒弦','射击 +6，装弹速度 −30%',{'流星':6,'迅装':-30}],
 ['血月','斩击与射击 +4，闪避冷却 +25%',{'锋锐':4,'流星':4}]
]
const generals=['雷灯使','凝霜使','火狱使','竹刃使','砂轮使','幽门使','绯花使','金钟使','蚀影使']
window.createDungeon=function(stage,bossLayout){
 const [route,...middle]=chapters[stage]
 const rooms=[],kinds=['start',...middle,'elite','armory','boss']
 function add(kind,x,y){
   const id=rooms.length
   const layout=kind==='boss'?bossLayout:obstacles[kind==='lamp'?2:kind==='armory'?5:(id+stage)%5]
   rooms.push({id,kind,x,y,layout,doors:{},name:names[kind],color:colors[kind],mark:marks[kind]})
   return id
 }
 function link(i,d,j){
   rooms[i].doors[d]=j
   rooms[j].doors[dirs[d][2]]=i
 }
 function next(i,d){
   const [dx,dy]=dirs[d]
   return [rooms[i].x+416*dx,rooms[i].y+175*dy]
 }
 function free([x,y]){return !rooms.some(r=>r.x===x&&r.y===y)}
 add('start',0,0)
 for(const [i,d] of [...route].entries())link(i,d,add(kinds[i+1],...next(i,d)))
 // A detour with two entrances, plus a pact and a concealed vault.
 function loop(){
   for(const i of [1,2,3,0])for(const d in dirs){
     const a=next(i,d),b=next(i+1,d)
     if(!free(a)||!free(b))continue
     const u=add('bless',...a),v=add('stash',...b)
     link(i,d,u);link(i+1,d,v);link(u,route[i],v)
     return
   }
 }
 function branch(kind,anchors){
   for(const i of anchors)for(const d in dirs){
     const pos=next(i,d)
     if(free(pos)){link(i,d,add(kind,...pos));return}
   }
 }
 loop()
 branch('curse',[3,2,1,4,0])
 branch('secret',[4,5,3,1,0])
 const a={rooms,route,dirs,room:0,camX:0,camY:0,effects:[],bless:blessings[stage%3],curse:contracts[stage%3],general:generals[stage],keys:0}
 a.visible=(r,d)=>r.doors[d]!=null&&(rooms[r.doors[d]].kind!=='secret'||!!(a.keys&2))
 a.allowed=(r,d)=>a.visible(r,d)&&(rooms[r.doors[d]].kind!=='boss'||a.keys===3)
 a.discover=()=>{
   const r=rooms[a.room]
   r.visited=r.seen=true
   for(const d in r.doors)if(a.visible(r,d))rooms[r.doors[d]].seen=true
 }
 a.discover()
 return a
}
})()
