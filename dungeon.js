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
 {...window.caseIndex[9],pattern:'quake',aura:'eyes',hp:3600,size:1.85,route:'RRUULD',hint:'崩山 · 远离巨足',chain:'SJ'},
 {...window.caseIndex[10],pattern:'ice',aura:'silk',hp:2900,speed:248,route:'ULLDDR',hint:'冰棱 · 横移躲开',chain:'SDD'},
 {...window.caseIndex[11],pattern:'forge',aura:'smoke',hp:4300,size:1.7,route:'LULURR',hint:'火牢 · 离开三枚火印',chain:'SC'},
 {...window.caseIndex[12],pattern:'wind',aura:'silk',hp:3200,speed:280,route:'DRDRUU',hint:'剪风 · 躲入斜线空隙',chain:'SDS'},
 {...window.caseIndex[13],pattern:'sand',aura:'smoke',hp:4900,size:1.9,route:'LUULLD',hint:'流沙 · 贴身躲过沙环',chain:'SCJ'},
 {...window.caseIndex[14],pattern:'river',aura:'paper',hp:4100,route:'URURDD',hint:'冥河 · 上下移出河道',chain:'SJS'},
 {...window.caseIndex[15],pattern:'mirror',aura:'shade',hp:3850,speed:255,route:'RDDLLU',hint:'镜杀 · 避开对称双印',chain:'SDSD'},
 {...window.caseIndex[16],pattern:'bell',aura:'paper',hp:5400,size:1.75,route:'LDLUUL',hint:'裂地 · 斜走躲开十字',chain:'SJC'},
 {...window.caseIndex[17],pattern:'eclipse',aura:'smoke',hp:6400,size:1.45,speed:215,route:'UURRDL',hint:'永夜 · 穿出米字斩线',chain:'SDJS'},
 {...window.caseIndex[18],pattern:'storm',aura:'smoke',theme:3,hp:4800,speed:315,route:'RDDLUL',hint:'雷网 · 离开三条雷道',chain:'SDDS'},
 {...window.caseIndex[19],pattern:'dragon',aura:'eyes',theme:0,hp:7600,size:2,route:'LLDRDD',hint:'天崩 · 躲入双环之间',chain:'SJSDC'}
]
// A shortcut is encoded as start room, grid steps, destination room.
// A squad lists the specialists joining successive waves. The bounty pays once per run.
const journeys=[
 // title, shortcut, squad, arena, bounty, target, cache, main-room order (G guard, T trap, L lamp, E elite)
 ['惊雷引阵',null,'ihb','court','streak',12,'storm'],
 ['踏雪抢渡','0RR4','hlh','tower','dodge',2,'wind'],
 ['火罐连城','2U5','bbh','wide','trap',3,'fire'],
 ['疾风竹阵','2L5','lhw','tower','wind',2,'wind'],
 ['重盾沙堡',null,'glg','round','vault',1,'iron'],
 ['渡魂夜行','2L5','mhw','wide','mage',4,'moon'],
 ['双影迷津','0DD4','whl','round','shadow',2,'moon'],
 ['钟门反击','1UR5','glc','tower','parry',3,'iron'],
 ['长夜奔袭','0LLU5','wmh','court','streak',18,'storm'],
 ['撼地重围','0UUR5','gclh','round','elite',3,'iron','EGTL'],
 ['冰川逐猎','0LL4','hhlw','wide','dodge',3,'wind','TGEL'],
 ['熔炉爆阵','2U5','bbmb','round','trap',5,'fire','LEGT'],
 ['穿林风刃','2R5','hlwh','wide','wind',3,'wind','GETL'],
 ['流沙守军',null,'gglc','tower','vault',1,'iron','TLEG'],
 ['冥河摆渡','2R5','mlwm','wide','mage',6,'moon','ELTG'],
 ['镜像围猎','0DD4','whwl','court','shadow',4,'moon','GTEL'],
 ['碎钟回响','1L4','clgc','round','parry',5,'iron','LTEG'],
 ['蚀日围城','0RRU5','wmgc','tower','streak',22,'fire','ETGL'],
 ['奔雷兽群','2L5','hhwh','wide','wind',4,'storm','GLET'],
 ['天崩死斗','0DL4','cgwm','round','elite',5,'storm','EGLT']
]
const goals={streak:'连斩',dodge:'闪反',trap:'机关击杀',wind:'风阵引雷',vault:'清空隐宝阁',mage:'击杀咒师',shadow:'击杀影武者',parry:'弹反',elite:'击杀精英'}
function rulesFor(stage,realm){
 if(realm?.design){
   const {id,shape,order,squad}=realm.design
   const [,,,,event,need,cache]=journeys[realm.hall]
   return {id,shape,order,squad,title:window.nightCases[id].title,path:null,cache,
     bounty:{event,need,label:goals[event],count:0,dust:3}}
 }
 const id=realm?.hall??(realm?window.realms.indexOf(realm)+9:stage)
 const [title,path,squad,shape,event,need,cache,order]=journeys[id]||journeys[0]
 return {id,title,path,squad,shape,cache,order,bounty:{event,need,label:goals[event],count:0,dust:realm?3:2}}
}
const dirs={L:[-1,0,'R','←'],R:[1,0,'L','→'],U:[0,-1,'D','↑'],D:[0,1,'U','↓']}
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
function floorPlan(kind,stage,layout,rule){
 let [w,h,cut]=halls[kind]
 if(stage%2&&['guard','trap','secret'].includes(kind)){w-=156;h+=180}
 if(stage%3===2&&kind==='guard')cut=92
 if(rule.id){
   if(rule.shape==='tower'){w=Math.max(482,w-94);h+=120}
   if(rule.shape==='wide'){w+=132;h=Math.max(270,h-64)}
   if(rule.shape==='round'){w+=48;h+=88;cut=Math.floor(h*.34)}
   if(rule.shape==='court'){w+=56;h+=54}
   cut=Math.min(cut,Math.min(w,h)/2-42)
 }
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
 if(['guard','elite','bless','secret'].includes(kind)||rule.bounty.event==='wind'&&['start','trap','lamp'].includes(kind)){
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
// Rotate both ends of a proven shortcut together, including its intermediate rooms.
function replayRoute(base,rule,core){
 const hunt=rule.assault===1
 const template=(hunt?[1,7,8]:[0,3,4])[rule.id%3]
 const route=chapters[template][0], compass='URDL'
 const turns=4+compass.indexOf(base[0])+rule.assault-compass.indexOf(route[0])
 const rotate=s=>s.replace(/[URDL]/g,d=>compass[(compass.indexOf(d)+turns)%4])
 rule.path=hunt?rotate(journeys[template][1]):null
 // Keep the first guard hall in the introductory case.
 const start=rule.id===0?1:0
 core.push(...core.splice(start,rule.assault))
 rule.order=core.map(kind=>kind[0].toUpperCase()).join('')
 const foe=window.caseFoes.roster[rule.id].name
 Object.assign(rule.bounty,hunt?
   {event:'hunt',need:4,label:'斩'+foe,tip:'斩杀'+foe+' · 震退周围轻兵'}:
   {event:'pot',need:5,label:'引爆火罐',tip:'火罐爆炸范围扩大 · 引怪连爆'})
 return rotate(route)
}
window.createDungeon=function(stage,bossLayout,realm,assault=0){
 const [base,...middle]=chapters[stage]
 if(realm)middle.push(middle.shift())
 const rule=rulesFor(stage,realm)
 const core=rule.order?[...rule.order].map(k=>({G:'guard',T:'trap',L:'lamp',E:'elite'})[k]):[...middle,'elite']
 rule.assault=assault
 const route=assault?replayRoute(realm?.route||base,rule,core):realm?.route||base
 const scene=window.caseRooms[rule.id]
 const rooms=[],kinds=['start',...core,'armory','boss']
 function add(kind,x,y){
   const id=rooms.length
   const layout=kind==='boss'?bossLayout:obstacles[kind==='lamp'?2:kind==='armory'?5:(id+stage)%5]
   const floor=kind==='boss'?null:floorPlan(kind,stage,layout,rule)
   rooms.push({id,kind,x,y,floor,layout:floor?.walls||layout,doors:{},scene,name:scene.names[kind],color:colors[kind],mark:marks[kind]})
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
 const general=kinds.indexOf('elite')
 // A folded route can open a one-room shortcut across the bend.
 if(!assault&&realm?.design){
   for(let from=0;from<=2&&!rule.path;from++){
     for(const d in dirs){
       const [x,y]=next(from,d)
       const to=rooms.find(r=>r.id>=from+3&&r.id<6&&r.x===x&&r.y===y)
       if(to){rule.path=from+d+to.id;break}
     }
   }
 }
 if(rule.path){
   const steps=rule.path.slice(1,-1),end=Number(rule.path.at(-1))
   let from=Number(rule.path[0])
   for(const [i,d] of [...steps].entries()){
     const pos=next(from,d),last=i===steps.length-1
     const to=last?end:add(i?'stash':'curse',...pos)
     if(rooms[to].x!==pos[0]||rooms[to].y!==pos[1])throw Error('Invalid shortcut '+rule.path)
     rooms[from].shortcut=d
     link(from,d,to);from=to
   }
   const anchors=[general,2,1,3,0,5]
   branch('bless',[rule.id%4,...anchors])
   if(steps.length<3)branch('stash',[5,3,...anchors])
   if(steps.length===1)branch('curse',[1,3,...anchors])
 }else if(!assault&&(rule.id===4||rule.id===13)){
   // The sand cities have a deep treasury at the end of a single spur.
   branch('bless',[1,2,0])
   branch('stash',[7,1,2,0])
   branch('curse',[8,7,3,2])
 }else loop()
 if(!rooms.some(r=>r.kind==='curse'))branch('curse',[3,2,1,4,0])
 branch('secret',[general,5,3,1,0,2,4,7,8,9])
 for(const room of rooms)window.fitVenue(room)
 const a={rooms,route,dirs,rule,room:0,camX:0,camY:0,effects:[],general:generals[stage],keys:0}
 a.altars={bless:true,curse:true}
 a.visible=(r,d)=>r.doors[d]!=null&&(rooms[r.doors[d]].kind!=='secret'||!!(a.keys&2))
 // A detour may span several rooms. Rank each exit by its distance back
 // to the main path, preferring the later junction on equal-length routes.
 const depth=rooms.map(r=>r.id<route.length+1?0:Infinity)
 const queue=rooms.slice(0,route.length+1)
 for(const room of queue)for(const id of Object.values(room.doors)){
   if(depth[id]<=depth[room.id]+1)continue
   depth[id]=depth[room.id]+1
   queue.push(rooms[id])
 }
 for(const r of rooms){
   r.guides={}
   const exits=Object.keys(r.doors)
   const back=exits.filter(d=>depth[r.doors[d]]<depth[r.id]&&d!==r.shortcut)
     .sort((a,b)=>r.doors[b]-r.doors[a])[0]
   for(const d of exits){
     const q=rooms[r.doors[d]]
     r.guides[d]=q.kind==='boss'?'首领':r.shortcut===d?'捷径':
       route[r.id]===d?'主路':back===d?'回主路':
       q.id<r.id&&depth[q.id]===depth[r.id]?'返回':'支路'
   }
 }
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
 const groups=[['wheel','bow','mirror','comet','wisp','lotus','drum'],['frost','ember','magnet','blood','echo','split','vortex','fuse','moon','nova','thorn','rune','tide'],['great','flame','star','spear','fan','rifle','crossbow','sunblade','storm']]
 const weights={mob:[18,62,20],elite:[15,34,51],chest:[15,30,55]}
 const seen=new Set()
 let draws=0
 function roll(source,owned,slot,preferred=[]){
   const pools=groups.map(group=>group.filter(id=>!owned.has(id)))
   const chances=weights[source].map((weight,i)=>
     !pools[i].length?0:draws<3&&!seen.has(i)?3*weight:weight)
   const total=chances.reduce((sum,w)=>sum+w,0)
   if(!total)return null
   let index=0
   if(pools[slot]?.length)index=slot
   else{
     let pick=random()*total
     index=chances.findIndex(w=>(pick-=w)<0)
   }
   seen.add(index)
   draws++
   const matches=pools[index].filter(id=>preferred.includes(id))
   const pool=matches.length?matches:pools[index]
   if(index===2){
     const weight=id=>id==='great'||id==='fan'||id==='spear'?1:3
     let roll=random()*pool.reduce((sum,id)=>sum+weight(id),0)
     return pool.find(id=>(roll-=weight(id))<0)
   }
   return pool[Math.floor(random()*pool.length)]
 }
 return {roll}
}
