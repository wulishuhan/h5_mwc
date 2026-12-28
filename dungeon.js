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
// Each night realm has a new route, a boss silhouette and a signature sequence.
window.realms=[
 {name:'震山门',pattern:'quake',boss:'撼岳鬼王',hp:3600,size:1.85,route:'RRUULD',hint:'崩山 · 远离巨足',chain:'SJ'},
 {name:'裂冰川',pattern:'ice',boss:'奔霜白狐',hp:2900,speed:248,route:'ULLDDR',hint:'冰棱 · 横移躲开',chain:'SDD'},
 {name:'熔骨井',pattern:'forge',boss:'熔炉巨灵',hp:4300,size:1.7,route:'LULURR',hint:'火牢 · 离开三枚火印',chain:'SC'},
 {name:'风刃岭',pattern:'wind',boss:'追风客',hp:3200,speed:280,route:'DRDRUU',hint:'剪风 · 躲入斜线空隙',chain:'SDS'},
 {name:'沉金沙',pattern:'sand',boss:'吞城兽',hp:4900,size:1.9,route:'LUULLD',hint:'流沙 · 贴身躲过沙环',chain:'SCJ'},
 {name:'冥河口',pattern:'river',boss:'引魂使',hp:4100,route:'URURDD',hint:'冥河 · 上下移出河道',chain:'SJS'},
 {name:'千镜湖',pattern:'mirror',boss:'镜影双生',hp:3850,speed:255,route:'RDDLLU',hint:'镜杀 · 避开对称双印',chain:'SDSD'},
 {name:'碎钟狱',pattern:'bell',boss:'百臂铜尊',hp:5400,size:1.75,route:'LDLUUL',hint:'裂地 · 斜走躲开十字',chain:'SJC'},
 {name:'永夜宫',pattern:'eclipse',boss:'吞日天魔',hp:6400,size:1.45,speed:215,route:'UURRDL',hint:'永夜 · 穿出米字斩线',chain:'SDJS'},
 {name:'雷鸣谷',pattern:'storm',boss:'掠电狼王',theme:3,hp:4800,speed:315,route:'RDDLUL',hint:'雷网 · 离开三条雷道',chain:'SDDS'},
 {name:'天崩殿',pattern:'dragon',boss:'镇世龙皇',theme:0,hp:7600,size:2,route:'LLDRDD',hint:'天崩 · 躲入双环之间',chain:'SJSDC'}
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
const generals=['雷灯使','凝霜使','火狱使','竹刃使','砂轮使','幽门使','绯花使','金钟使','蚀影使']
// Local coordinates share one centre, even when adjacent halls differ in size.
const halls={
 start:[624,344,70],guard:[708,320,0],lamp:[540,424,119],trap:[772,282,38],
 elite:[720,460,132],armory:[572,308,0],bless:[510,326,83],stash:[516,288,0],
 curse:[576,392,120],secret:[636,368,76]
}
function floorPlan(kind,stage,layout){
 let [w,h,cut]=halls[kind]
 if(stage%2&&['guard','trap','secret'].includes(kind)){w-=156;h+=180}
 if(stage%3===2&&kind==='guard')cut=92
 const l=240-w/2,r=240+w/2,t=151-h/2,b=151+h/2
 const cuts=[cut,cut,cut,cut]
 if(kind==='guard'||kind==='armory')cuts[stage%4]=Math.floor(h*.28)
 if(kind==='stash')cuts[stage%4]=cuts[(stage+2)%4]=68
 const exits={L:[l,151],R:[r,151],U:[240,t],D:[240,b]}
 function outside(x,y,pad=0){
   if(x<l+pad||x>r-pad||y<t+pad||y>b-pad)return true
   const dx=x<240?x-l:r-x,dy=y<151?y-t:b-y
   return dx+dy<cuts[(x<240?0:1)+(y<151?0:2)]+pad*1.415
 }
 const posts=layout.map(([x,y])=>[Math.round(240+(x-240)*w/416),Math.round(151+(y-151)*h/175)])
 if(w>=620)for(const d of [-1,1])posts.push([240+d*202,151-d*72])
 if(h>=410)for(const d of [-1,1])posts.push([240+d*74,151+d*143])
 const walls=posts.filter(([x,y],i)=>!outside(x,y,34)&&posts.slice(0,i).every(([u,v])=>Math.hypot(x-u,y-v)>60))
 const wind=[]
 if(['guard','elite','bless','secret'].includes(kind)){
   for(const side of [-1,1]){
     for(const [dx,dy] of [[75,68],[126,86],[38,94],[165,55]]){
       const x=240+side*dx,y=151+side*dy
       if(outside(x,y,38)||walls.some(([u,v])=>Math.hypot(x-u,y-v)<56))continue
       wind.push({x,y});break
     }
   }
 }
 return {w,h,l,r,t,b,cuts,exits,outside,walls,wind}
}
window.createDungeon=function(stage,bossLayout,realm){
 const [base,...middle]=chapters[stage],route=realm?.route||base
 if(realm)middle.push(middle.shift())
 const rooms=[],kinds=['start',...middle,'elite','armory','boss']
 function add(kind,x,y){
   const id=rooms.length
   const layout=kind==='boss'?bossLayout:obstacles[kind==='lamp'?2:kind==='armory'?5:(id+stage)%5]
   const floor=kind==='boss'?null:floorPlan(kind,stage,layout)
   rooms.push({id,kind,x,y,floor,layout:floor?.walls||layout,doors:{},name:names[kind],color:colors[kind],mark:marks[kind]})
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
 const a={rooms,route,dirs,room:0,camX:0,camY:0,effects:[],general:generals[stage],keys:0}
 a.altars={bless:true,curse:true}
 a.visible=(r,d)=>r.doors[d]!=null&&(rooms[r.doors[d]].kind!=='secret'||!!(a.keys&2))
 a.allowed=a.visible
 a.discover=()=>{
   const r=rooms[a.room]
   r.visited=r.seen=true
   for(const d in r.doors)if(a.visible(r,d))rooms[r.doors[d]].seen=true
 }
 a.discover()
 return a
}
})()

// One deck per expedition. The caller tracks both collected and unclaimed drops.
window.createLootDeck=function(random=Math.random){
 const groups=[['wheel','bow','mirror','comet'],['frost','ember','magnet','blood','echo','split','vortex','fuse','moon'],['great','flame','star','spear','fan','rifle','crossbow']]
 const weights={mob:[18,62,20],elite:[15,34,51],chest:[15,30,55]}
 const seen=new Set()
 let draws=0
 function roll(source,owned,slot){
   const pools=groups.map(group=>group.filter(id=>!owned.has(id)))
   const chances=weights[source].map((weight,i)=>
     !pools[i].length?0:draws<3&&!seen.has(i)?3*weight:weight)
   const total=chances.reduce((sum,w)=>sum+w,0)
   if(!total)return null
   let index=0
   if(pools[slot]?.length)index=slot
   else if(draws||!pools[0].length){
     let pick=random()*total
     index=chances.findIndex(w=>(pick-=w)<0)
   }
   seen.add(index)
   draws++
   const pool=pools[index]
   if(index===2){
     const weight=id=>id==='great'||id==='fan'||id==='spear'?1:3
     let roll=random()*pool.reduce((sum,id)=>sum+weight(id),0)
     return pool.find(id=>(roll-=weight(id))<0)
   }
   return pool[Math.floor(random()*pool.length)]
 }
 return {roll}
}
