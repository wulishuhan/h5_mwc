// Runs inside the game closure in the developer build only.
;(()=>{
const $=id=>document.getElementById(id)
const ui={boss:'首领',item:'道具',combo:'组合技',buff:'灵符',files:'案卷'}
const cases=window.caseIndex
const pad=n=>String(n).padStart(2,'0')
const items=Object.keys(relicData).filter(id=>!id.startsWith('seal'))
const trigger={cut:'第三刀',second:'第二刀',shot:'第三发',volley:'第三发',dash:'闪避',parry:'弹反'}
const actionFor=id=>{
 if(id.startsWith('boss'))return window.bossArms[+id.slice(4)].trigger
 if(['storm','star','lotus','nova','split','bow','rifle','crossbow'].includes(id))return 'shot'
 if(['spear','thorn','comet','wisp'].includes(id))return 'dash'
 if(['vortex','rune'].includes(id))return 'parry'
 return id==='mirror'?'second':'cut'
}
const support=['echo','magnet','blood','ember','frost']
const outfitsFor=id=>planner.presets.filter(p=>p[2][0]===id)
const catalog={
 files:cases.map(caseRecord),
 boss:cases.map(({id,boss,name,weapon,title},i)=>({id:i,name:boss,sub:'第 '+pad(i+1)+' 关 · '+name,group:'第 '+(10*Math.floor(i/10)+1)+'–'+(10*Math.floor(i/10)+10)+' 关',extra:[weapon,title,window.domainLaws.laws[i].name,window.caseTaboos[i].name,window.bossAspects.rows[i].name,window.spiritArt.shiftStyle(window.spiritArt.forms[i])].join(' ')})),
 item:items.map(id=>({id,name:relicData[id][0],sub:id.startsWith('boss')?cases[+id.slice(4)].boss+' · 收容物':lootSlot(id)+' · '+quality(id),group:id.startsWith('boss')?'收容物':lootSlot(id),extra:[relicData[id][1],...outfitsFor(id).map(p=>p[0])].join(' '),icon:id})),
 combo:recipes.map(([a,b,name,desc,act],id)=>({id,name,sub:relicData[a][0]+' + '+relicData[b][0],group:act==='haunt'?'收容物组合':'常规组合',extra:desc,icon:a})),
 buff:buffs.spirits.map(o=>({id:o.kind,name:o.name,sub:'进化 · '+buffs.label(o,3),group:'灵符',extra:o.desc,glyph:o.glyph}))
}
for(const art of borrowArts)catalog.item.push({id:'borrow-'+art.kind,name:art.name,sub:'借招符 · 局内掉落',group:'借招符',extra:art.desc+' '+relicData[art.kind][0],icon:art.kind,borrow:art})
const node=(tag,label,cls)=>{
 const n=document.createElement(tag)
 if(label!=null)n.textContent=label
 if(cls)n.className=cls
 return n
}
function button(parent,label,fn,active){
 const el=node('button',label)
 el.onclick=fn
 if(active!=null)el.setAttribute('aria-pressed',String(active))
 parent.append(el)
 return el
}
let tab='boss',entry,visible=[],part=0,paused=false,elapsed=0,end=0,done=0,carry=0,frames=0,action,group=[],focus='',dead=false
const linksBySpirit=buffs.links
const modes=['法器','二阶法器','招牌技','二阶招牌','变身','鬼蜮','破法','绝招','禁忌','退场','鬼蜮招式','半血弹幕','连招','房间禁忌']
const icons=new Map()
function thumb(o){
 if(o.glyph)return node('span',o.glyph,'glyph')
 const key=o.icon||'case'+o.id
 if(!icons.has(key)){
   const el=node('canvas');el.width=el.height=48
   const c=el.getContext('2d')
   c.imageSmoothingEnabled=false
   if(o.icon){
     c.translate(24,23);c.scale(1.35,1.35);window.drawDrop(c,0,13,o.icon,0,1,false)
   }else{
     c.translate(24,24)
     window.bossAspects.token(c,o.id,window.bossArms[o.id].color,.7,.2)
   }
   icons.set(key,el)
 }
 const out=node('canvas');out.width=out.height=48
 out.getContext('2d').drawImage(icons.get(key),0,0)
 return out
}
function list(){
 const keyword=$('query').value.trim().toLowerCase(),filter=$('filter').value
 visible=catalog[tab].filter(o=>(!filter||o.group===filter)&&[o.name,o.sub,o.extra,tab==='boss'||tab==='files'?o.id+1:o.id].join(' ').toLowerCase().includes(keyword))
 $('count').textContent=visible.length+' / '+catalog[tab].length
 $('entries').replaceChildren()
 for(const o of visible){
   const b=button($('entries'),'',()=>select(o,tab==='files'?part:tab==='item'?itemPart(o):0),o===entry)
   const label=node('span',o.name)
   label.append(node('small',o.sub));b.append(thumb(o),label)
 }
 if(!visible.length)$('entries').append(node('p','没有匹配项，请换一个关键词。'))
 for(const id of ['prev','next'])$(id).disabled=!visible.length
}
// The overview shares the runtime prop animations but never ticks the arena.
let actClock=0,actCards=[],actScroll=0
function drawActs(){
 for(const {g,id,el} of actCards){
   const rect=el.getBoundingClientRect()
   if(rect.bottom<0||rect.top>window.innerHeight)continue
   const phase=actClock%2
   g.clearRect(0,0,138,110)
   window.caseAct(g,id,69,59,0,phase<1.1?phase/1.1-1:min(.88,(phase-1.1)/1.04),Math.floor(actClock/2))
 }
}
function filterActs(){
 const term=$('actQuery').value.trim().toLowerCase()
 const grid=$('actGrid')
 grid.replaceChildren()
 actCards=[]
 cases.forEach(({id,boss,name,weapon})=>{
   if(![pad(id+1),boss,name,weapon].join(' ').toLowerCase().includes(term))return
   const el=button(grid,'',()=>{go('boss',id);$('preview').scrollTop=0})
   const canvas=node('canvas');canvas.width=138;canvas.height=110
   el.append(node('small',pad(id+1)+'　'+name),canvas,node('strong',boss),node('span',weapon))
   actCards.push({g:canvas.getContext('2d'),id,el})
 })
 if(!actCards.length)grid.append(node('p','没有匹配的演出'))
 drawActs()
}
function toggleActs(){
 paused=!paused
 $('actPause').textContent=paused?'播放':'暂停'
}
$('actQuery').oninput=()=>{$('acts').scrollTop=0;filterActs()}
$('actPause').onclick=toggleActs
$('actReset').onclick=()=>{actClock=0;drawActs()}
$('acts').onscroll=()=>{if(paused&&tab==='acts')drawActs()}
// Read-only room inspector. The route, floor masks and combat clocks come
// from the live modules. It never enters a room or rolls a drop.
const roomAtlas=(()=>{
 let id=0,index=0,map,room,theme,boss,hazards,clock=0,show=true,scale=1
 const canvas=$('mapCanvas'),g=canvas.getContext('2d')
 const player={x:240,y:151,hp:9},foe={x:298,y:151,hp:9}
 const hooks={player,mobs:[foe],hurt(){},hit(){}}
 const titles={start:'入口',guard:'遭遇',trap:'机关',lamp:'点灯',elite:'镇将',armory:'兵库',boss:'首领',bless:'赐福',stash:'补给',curse:'契约',secret:'密室'}
 cases.forEach((c,i)=>$('mapCase').add(new Option(pad(i+1)+'　'+c.name+' · '+c.boss,String(i))))
 const extent=r=>r.floor||{w:454,h:203,l:13,r:467,t:50,b:253,exits:{L:[13,151],R:[467,151],U:[240,50],D:[240,253]}}
 function stamp(r){
   const el=node('canvas');el.width=158;el.height=78
   const c=el.getContext('2d'),f=extent(r),v=r.floor?r.floor.venue:boss||window.bossCourt(id)
   c.translate(79,39)
   const zoom=min(142/f.w,66/f.h)
   c.scale(zoom,zoom);c.translate(-240,-151)
   c.save()
   if(v)v.clip(c)
   c.fillStyle=r.color+'86';c.fillRect(f.l,f.t,f.w,f.h)
   c.fillStyle=r.scene.color+'55'
   for(let j=f.t;j<f.b;j+=25)c.fillRect(f.l,j,f.w,4)
   c.restore()
   c.fillStyle='#ffda84'
   for(const d in r.doors){
     const [x,y]=f.exits[d]
     c.fillRect(x-3/zoom,y-3/zoom,6/zoom,6/zoom)
   }
   return el
 }
 function drawRoute(){
   const plan=node('div',null,'route-grid')
   const xs=[...new Set(map.rooms.map(r=>r.x))].sort((a,b)=>a-b)
   const ys=[...new Set(map.rooms.map(r=>r.y))].sort((a,b)=>a-b)
   plan.style.gridTemplateColumns='repeat('+xs.length+',1fr)'
   for(const r of map.rooms){
     const cell=node('div')
     cell.style.gridColumn=String(xs.indexOf(r.x)+1)
     cell.style.gridRow=String(ys.indexOf(r.y)+1)
     if(r.doors.R!=null)cell.append(node('i',null,'east'))
     if(r.doors.D!=null)cell.append(node('i',null,'south'))
     const b=button(cell,r.mark,()=>selectRoom(r.id),r===room)
     b.title=r.name
     b.setAttribute('aria-label',r.name)
     plan.append(cell)
   }
   $('mapRooms').append(plan)
 }
 function selectRoom(n){
   index=Number.isInteger(+n)&&map.rooms[+n]?+n:0;room=map.rooms[index]
   const f=room.floor
   clock=0;paused=false;carry=0
   $('mapPause').textContent='暂停'
   $('mapName').textContent=room.name
   $('mapShape').textContent=titles[room.kind]+' · '+(f?f.design.label:cases[id].boss)
   $('mapRooms').replaceChildren()
   drawRoute()
   for(const r of map.rooms){
     const b=button($('mapRooms'),'',()=>selectRoom(r.id),r===room)
     b.append(stamp(r),node('span',r.name))
     b.title=titles[r.kind]
   }
   hazards=f?window.roomHazards(room,theme,map.rule.cache):null
   $('mapCue').disabled=$('mapLayers').disabled=!hazards
   $('mapMeta').textContent=f?[room.scene.trap,f.design.name,hazards.fire?.vents.length?'火口 × '+hazards.fire.vents.length:'',hazards.spikes?'地刺踏板':'',f.wind.length?'风阵 × '+f.wind.length:''].filter(Boolean).join('　·　'):cases[id].title+'　·　'+cases[id].weapon
   const q=map.rule.bounty
   $('mapGoal').textContent='悬赏 · '+q.label+' × '+q.need+(q.tip?'　'+q.tip:'')
   labHash('maps',id,index)
   render(0)
 }
 function open(i,n){
   id=Number.isInteger(+i)&&cases[+i]?+i:id
   theme=themeFor(id)
   $('mapCase').value=String(id)
   $('mapRound').value=String(assaultView)
   map=caseMap(id)
   boss=window.makeVenue(id)
   selectRoom(n??index)
 }
 function advance(dt){
   clock+=dt
   if(hazards){
     player.x=240+sin(clock*1.1)*68;player.y=151+sin(clock*2)*24
     foe.x=240+cos(clock*1.8)*65
     for(const item of Object.values(hazards))item?.update(dt,hooks)
   }
 }
 function render(dt){
   const f=extent(room),{width:w,height:h}=canvas
   if(dt)advance(dt)
   g.save()
   g.imageSmoothingEnabled=false
   g.fillStyle='#090d17';g.fillRect(0,0,w,h)
   scale=min((w-96)/f.w,(h-98)/f.h)
   g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-240,-151)
   if(room.floor){
     window.paintHall(g,clock,theme,room,map.rooms,0,0,player)
     if(show){
       for(const pad of f.wind){
         g.fillStyle='#45ffdf55';g.beginPath();g.ellipse(pad.x,pad.y,32,19,0,0,Math.PI*2);g.fill()
         g.strokeStyle='#59deee';g.stroke()
       }
       if(room.kind==='lamp')drawShrine(g,clock,theme,240,151,0,false)
       hazards.fire?.draw(g);hazards.spikes?.draw(g);hazards.terrain.draw(g)
     }
   }else if(boss)window.paintVenue(g,boss,clock)
   else{
     g.save();g.translate(240,151);g.scale(1.09,1.16);g.translate(-240,-151)
     paintRoom(g,clock,false,false,theme,[])
     window.paintStoryRoom(g,room.scene,clock,room.layout,null,player,window.bossCourt(id))
     g.restore()
   }
   for(const d in room.doors){
     const [x,y]=f.exits[d]
     g.save();g.translate(x,y);g.scale(1/scale,1/scale)
     g.fillStyle='#251914';g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill()
     g.strokeStyle='#ffcb79';g.lineWidth=2;g.stroke()
     g.font='bold 23px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffdb85'
     g.fillText(map.dirs[d][3],0,0);g.restore()
   }
   g.restore()
   const label=!hazards?'首领战场':!show?'地形预览':hazards.terrain.warningActive?hazards.terrain.hint:'等待机关发动'
   if($('mapAlert').textContent!==label)$('mapAlert').textContent=label
 }
 function cycle(d){open((id+cases.length+d)%cases.length,index)}
 function pause(){paused=!paused;$('mapPause').textContent=paused?'播放':'暂停'}
 $('mapCase').onchange=()=>open($('mapCase').value,0)
 $('mapPrev').onclick=()=>cycle(-1)
 $('mapNext').onclick=()=>cycle(1)
 $('mapRound').onchange=()=>{assaultView=Number($('mapRound').value);open(id,index)}
 $('mapReset').onclick=()=>selectRoom(index)
 $('mapPause').onclick=pause
 $('mapCue').onclick=()=>{
   if(!hazards)return
   if(!show)$('mapLayers').onclick()
   if(!paused)pause()
   // Run through the current warning and stop just before the following hit.
   for(let i=0;i<240&&hazards.terrain.warningActive;i++)advance(1/60)
   for(let i=0;i<360&&!hazards.terrain.warningActive;i++)advance(1/60)
   for(let i=0;i<64;i++)advance(1/60)
   render(0)
 }
 $('mapLayers').onclick=()=>{show=!show;$('mapLayers').setAttribute('aria-pressed',String(show));render(0)}
 $('mapBoss').onclick=()=>go('boss',id)
 canvas.onclick=e=>{
   const rect=canvas.getBoundingClientRect()
   const zoom=min(rect.width/canvas.width,rect.height/canvas.height)
   for(const [d,n] of Object.entries(room.doors)){
     const [x,y]=extent(room).exits[d]
     if(Math.hypot(e.clientX-rect.left-rect.width/2-(x-240)*scale*zoom,e.clientY-rect.top-rect.height/2-(y-151)*scale*zoom)<23){selectRoom(n);return}
   }
 }
 return {open,render,cycle,pause,selectRoom,get current(){return room}}
})()
// Developer-only case browser. All previews use temporary actors and dungeon instances.
function caseMap(id){
 const theme=themeFor(id),realm=window.realms[id-9]
 return window.createDungeon(theme,realm?.design?.walls||stages[theme].walls,realm,assaultView)
}
function caseRecord(c,id){
 const file=window.nightCases[id],foe=window.caseFoes.roster[id],rule=window.caseTaboos[id]
 return {id,name:c.name,sub:pad(id+1)+' · '+c.boss+' · '+foe.name,group:file.grade+' 级',glyph:pad(id+1),
   extra:[c.title,c.weapon,c.combo,...file.lines,file.quote,file.end,foe.tip,rule.name,rule.room.name,window.domainLaws.laws[id].name,...Object.values(window.caseRooms[id].names)].join(' ')}
}
const roles={s:'射手',i:'小鬼',h:'猎犬',l:'枪兵',g:'盾兵',w:'影客',b:'火罐',m:'咒师',c:'精英',C:'镇将'}
function inspectPack(id,map,r,lethal){
 const rule=map.rule
 const teams=window.hordePlan(r.kind,themeFor(id),window.realms[id-9],lethal,rule)
 const loot=fixedRewards(r.kind,map.rule.cache,lethal)
 const waves=teams.map((team,index)=>{
   const pattern=window.assaultPattern(r.kind,rule,index+1)
   const counts=new Map()
   formationSlots(team,true).forEach(k=>{
     const name=k==='case'?window.caseFoes.roster[id].name:roles[k]||k
     counts.set(name,(counts.get(name)||0)+1)
   })
   return ['环围','扇面','夹击'][pattern]+' · '+[...counts].map(([name,n])=>name+(n>1?' × '+n:'')).join('　')
 })
 return {waves,total:teams.join('').length,loot:loot.map(([name,desc])=>name+' · '+desc).join('　或　')}
}
let sample,lethalView=false,assaultView=0
function labHash(kind,id,which){
 const suffix=assaultView&&(kind==='maps'||kind==='files')?'/'+assaultView:''
 try{history.replaceState(null,'','#'+[kind,id,which].join('/')+suffix)}catch{}
}
function renderSample(dt){
 const {actor:a,target:p,g}=sample
 const idle=()=>{}
 while(dt>0){
   const step=Math.min(dt,1/120)
   sample.clock+=step;dt-=step
   a.cd=Math.max(0,a.cd-step)
   if(a.impact&&(a.impact.life-=step)<=0)a.impact=null
   window.caseFoes.step(a,step,{player:p,chase:idle,blocked:()=>false,hurt:()=>{sample.flash=.22},spark:idle,sound:idle})
   sample.flash=Math.max(0,sample.flash-step)
 }
 g.fillStyle='#10141c';g.fillRect(0,0,360,190)
 g.fillStyle='#1c212b'
 for(let x=0;x<360;x+=20)g.fillRect(x,0,1,190)
 for(let y=0;y<190;y+=20)g.fillRect(0,y,360,1)
 window.caseFoes.warn(g,a)
 g.strokeStyle=sample.flash?'#ff735c':'#76d9c1';g.lineWidth=2
 g.beginPath();g.arc(p.x,p.y,7,0,Math.PI*2);g.stroke()
 g.fillStyle=g.strokeStyle;g.fillRect(p.x-2,p.y-2,4,4)
 window.caseFoes.draw(g,a,sample.clock)
 const cast=a.ritual
 $('beat').textContent=cast?'第 '+(cast.i+1)+' 击 · '+cast.beat+'　'+Math.round(a.wind*100)+'%':a.impact?'落击':'待机'
}
function showFile(id){
 const c=cases[id],file=window.nightCases[id],foe=window.caseFoes.roster[id],rule=window.caseTaboos[id],law=window.domainLaws.laws[id]
 const out=$('fileBody')
 out.replaceChildren();sample=null
 $('info').replaceChildren()
 labHash('files',id,part)
 const block=(name,...lines)=>{
   const box=node('section')
   box.append(node('h2',name))
   for(const line of lines)box.append(node('p',line))
   out.append(box);return box
 }
 const links=section('本案速查')
 button(links,'导出本案 JSON',()=>{
   const map=caseMap(id)
   const rooms=map.rooms.map(r=>{
     const {id:index,name,kind,doors}=r
     const layout={index,name,kind,doors,terrain:r.floor?.design.name}
     if(kind==='boss')return layout
     return {...layout,normal:inspectPack(id,map,r,false),lethal:inspectPack(id,map,r,true)}
   })
   const data={case:c,story:file,foe,taboo:rule,domain:law,bounty:map.rule.bounty,route:map.route,assault:assaultView,rooms}
   const a=node('a')
   a.download='case-'+pad(id+1)+'.json'
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 })
 button(links,'首领 · '+c.boss,()=>go('boss',id))
 button(links,'战场 · '+c.name,()=>go('maps',id,6))
 link(links,'item','boss'+id,c.weapon)
 link(links,'combo',recipes.findIndex(r=>r[0]==='boss'+id),c.combo)
 const rules=section('禁忌与鬼蜮',rule.room.event+' · '+rule.room.tip,roomTiming(rule.room))
 button(rules,rule.room.name,()=>go('boss',id,13))
 button(rules,rule.name+' · '+rule.hp+'%',()=>go('boss',id,8))
 button(rules,law.name+' · 破解',()=>go('boss',id,6))
 rules.append(node('p',law.steps.join(' → ')))
 if(part===0){
   block(file.grade+' 级　／　'+file.title,...file.lines)
   block(c.boss+' · 登场','「'+file.quote+'」')
   block('结案',file.end)
   block('专属小怪 · '+foe.name,foe.tip)
 }else if(part===1){
   const box=block(foe.name+'　／　'+foe.score.split('').join(' → '),foe.tip)
   const canvas=node('canvas');canvas.width=360;canvas.height=190
   const target={x:222,y:100},actor={caseId:id,x:222-Math.min(84,foe.range-1),y:100,angle:0,cd:.32,wind:0}
   sample={actor,target,g:canvas.getContext('2d'),clock:0,flash:0}
   const row=node('div',null,'row')
   button(row,'暂停',e=>{paused=!paused;e.currentTarget.textContent=paused?'播放':'暂停'})
   button(row,'重播',()=>select(entry,1))
   const beat=node('span');beat.id='beat';row.append(beat)
   box.append(canvas,row,node('p','起手距离 ≤ '+foe.range+'　·　固定靶命中时闪红'))
   renderSample(0)
 }else{
   const map=caseMap(id),q=map.rule.bounty
   const packs=map.rooms.filter(r=>r.kind!=='boss').map(r=>[r,inspectPack(id,map,r,lethalView)])
   const box=block('全清普通房间 · '+packs.reduce((n,[r,p])=>n+p.total,0)+' 敌','悬赏 · '+q.label+' × '+q.need+'　灯砂 +'+q.dust)
   for(const [i,name] of ['常规','绝境'].entries())button(box,name,()=>{lethalView=!!i;showFile(id)},lethalView===!!i)
   for(const [i,name] of ['首轮','再战','三战'].entries())button(box,name,()=>{assaultView=i;showFile(id)},assaultView===i)
   if(q.tip)box.append(node('p',q.tip))
   const opening=buffs.opening(map.rule)
   button(box,'查看本轮路线 ↗',()=>go('maps',id,0))
   button(box,'满藏掉落 · 借招符 ↗',()=>go('item','borrow-storm'))
   box.append(node('p','清场后步速从 1.35 倍升至 2 倍，持续走动 0.3 秒即可达到。进房重置，战斗和闪避不获得赶路加速。'))
   box.append(node('p','清场后可在 100 像素内拾取无遮挡的装备、灵符与借招符。战斗中、开箱和祭坛选择仍需贴近。'))
   box.append(node('p','末波剩下三敌以内，弓手、咒师和普通精英会主动压近。镇将和已预警的攻击照常行动。'))
   box.append(node('p',opening?'第 1 和第 '+(opening===1?2:4)+' 枚灵符组成随机联动。':'前两枚灵符分别改变攻击方式和移速或刀长，顺序随机。'))
   box.append(node('p','同一案件每次重新探索会轮换阵形，三轮循环。环围从四周逼近，扇面聚在一侧，夹击从两翼合围。展开查看编队和固定奖励。'))
   for(const [r,p] of packs){
     const d=node('details')
     d.append(node('summary',r.name+'　·　'+p.waves.length+' 波　'+p.total+' 敌'))
     p.waves.forEach((w,i)=>d.append(node('p',pad(i+1)+'　'+w)))
     if(p.loot)d.append(node('p',p.loot,'fixedLoot'))
     button(d,'查看地形与机关 ↗',()=>go('maps',id,r.id))
     box.append(d)
   }
 }
}

function go(type,id,which){
 if(tab==='acts')actScroll=$('acts').scrollTop
 if(type==="files"&&id==null)id=tab==="maps"?roomAtlas.current.scene.id:tab==="boss"?entry?.id:0
 if(tab==='files'&&id==null&&['maps','boss'].includes(type))id=entry.id
 tab=type
 $('sections').replaceChildren()
 for(const [k,v] of Object.entries(ui))button($('sections'),v,()=>go(k),tab===k)
 button($('sections'),'动态演出',()=>go('acts'),tab==='acts')
 button($('sections'),'房间地图',()=>go('maps'),tab==='maps')
 $('desk').hidden=tab==='acts'||tab==='maps'
 $('maps').hidden=tab!=='maps'
 $('acts').hidden=tab!=='acts'
 if(tab==='maps'){actCards=[];roomAtlas.open(id,which);return}
 if(tab==='acts'){
   paused=false;actClock=0;carry=0
   $('actPause').textContent='暂停'
   try{history.replaceState(null,'','#acts')}catch{}
   filterActs()
   $('acts').scrollTop=actScroll
   drawActs()
   return
 }
 actCards=[]
 $('filter').replaceChildren(new Option('全部'+ui[tab],''))
 for(const v of new Set(catalog[tab].map(o=>o.group)))$('filter').add(new Option(v,v))
 $('filter').hidden=tab==='buff'
 $('query').value=''
 select(catalog[tab].find(o=>String(o.id)===String(id))||catalog[tab][0],which)
}
function bossModes(id){
 if(!window.makeVenue(id)?.scripted)return modes
 return modes.map((label,i)=>i===11?'二阶场地连击':label)
}
function itemModes(id){
 if(id.startsWith('borrow-'))return ['效果演示']
 const labels=id.startsWith('boss')?['效果演示','觉醒']:id==='fan'?['双刃夹击','弹反飞刃']:['效果演示']
 if(lootSlot(id)==='主武器')labels.push('三段连击','射击动作')
 for(const [name] of outfitsFor(id))labels.push(name)
 return labels
}
function select(o,which=0){
 entry=o
 const labels=tab==="files"?["剧情与规则","专属小怪","敌群与奖励"]:tab==='boss'?bossModes(o.id):tab==='buff'?['一重','二重','三重 · 进化',...(linksBySpirit[o.id]?['联动']:[])]:tab==='item'?itemModes(o.id):['效果演示']
 part=labels[which]?Number(which):0
 $('modes').replaceChildren()
 labels.forEach((v,i)=>button($('modes'),v,()=>select(o,i),part===i))
 $('title').textContent=o.name
 $('path').textContent=ui[tab]+'　/　'+o.sub
 list()
 const selected=$('entries').querySelector('[aria-pressed=true]')
 if(selected){
   const box=$('entries'),r=selected.getBoundingClientRect(),b=box.getBoundingClientRect()
   if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-(b.height-r.height)/2
   if(r.left<b.left||r.right>b.right)box.scrollLeft+=r.left-b.left-(b.width-r.width)/2
 }
 labHash(tab,o.id,part)
 $('info').replaceChildren()
 paused=false
 $('fileBody').hidden=tab!=='files'
 $('demo').hidden=tab==='files'
 if(tab==='files'){showFile(o.id);return}
 restart()
 details()
 paint(0)
}
function section(title,...lines){
 const area=node('section')
 area.append(node('h2',title))
 for(const v of lines)if(v)area.append(node('p',v))
 $('info').append(area)
 return area
}
function link(area,kind,id,label){
 button(area,label||catalog[kind].find(o=>o.id===id).name,()=>go(kind,id))
}
let portrait
let inspectMotion=0
const poses=['站立','跑动','挥刀','闪避']
function outfitCard(){
 const gear=player.gear
 const name=gear.filter(Boolean).map(id=>relicData[id][0]).join(' · ')
 if(!name)return
 const area=section('装备预览')
 const canvas=node('canvas',null,'outfit')
 canvas.width=192;canvas.height=54
 canvas.setAttribute('aria-label',name+' · 正面、侧面、背面')
 const row=node('div',null,'gear-poses')
 const buttons=poses.map((label,i)=>button(row,label,()=>{
   inspectMotion=i
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
   portrait.start=elapsed
   paintOutfit()
 },inspectMotion===i))
 area.append(canvas,row)
 portrait={ctx:canvas.getContext('2d'),gear,buttons,start:0}
}
// Exercise the same attachment and grip poses without moving the training target.
function gearPose(seconds){
 const running=inspectMotion===1,cut=inspectMotion===2,dodge=inspectMotion===3
 const beat=seconds%.85,combo=1+Math.floor(seconds/.85)%3
 const swing=cut&&beat<.58?beat/.58:0
 const dash=dodge&&beat<.5?1-beat/.5:0
 return {moving:running||dash>0,walk:running?seconds*65:(1-dash)*405*.165,swing,combo,dash}
}
function paintOutfit(){
 if(!portrait)return
 const {ctx,gear,start}=portrait
 const time=Math.max(0,elapsed-start),motion=gearPose(time)
 ctx.clearRect(0,0,192,54)
 for(const [i,angle] of [PI/2,0,-PI/2].entries()){
   const x=32+64*i,y=39
   const actor={kind:'hero',x,y,gear,angle,...motion}
   const pose=window.cutPose(actor,window.weaponMotion.styleOf(gear[0]))
   const d=pose?.d??(i===2?-.85:-.42)
   const hand=()=>window.carryWeapon(ctx,gear[0],time,pose?pose.x+pose.handX:x+5,pose?y+pose.bob+pose.handY:y-8,d,.54)
   const behind=pose?sin(d)<-.2:i===2
   ctx.fillStyle='#09101c';ctx.fillRect(x-12,y-1,24,3)
   if(behind)hand()
   window.drawFighter(ctx,actor,time,pose)
   if(!behind)hand()
 }
}
function roomTiming(room){
 return room.onCompletion?'完成动作立即解除，倒计时是最长期限。':'按原有禁忌时序判定。'
}
function details(){
 portrait=null
 const {id,sub}=entry
 if(tab==='boss'){
   const c=cases[id],law=window.domainLaws.laws[id],rule=window.caseTaboos[id],arm=window.bossArms[id],style=window.bossAspects.rows[id]
   const plan=part<2?window.weaponScore(enemy,player,arm):null
   const phases=plan?.beats.map((beat,i)=>{
     const zones=beat.zones||[]
     const spec=beat.rays?beat.rays.length+' 发 · 速度 '+beat.rays[0].v:zones.map(z=>z.w?'直线宽 '+2*z.w:z.inner?'环 '+z.inner+'–'+z.r:'圆半径 '+Math.round(z.r)).filter((v,i,all)=>all.indexOf(v)===i).join(' ／ ')
     return '第 '+(i+1)+' 击　'+spec+(zones.length>1?' × '+zones.length:'')
   })
   if(part<2)section(arm.name,...phases,'起手锁定方向。临近落招时危险区边缘高亮，飞弹可弹反，破势可中断后续攻击。')
   else if(part===4){
     const art=window.spiritArt,move=art.shiftStyle(enemy.formArt)
     section('半血换位 · '+move,art.shifts[move].tip,'起手优先选择能反击的落点。光环亮起后位置锁定，可绕柱躲避。换位期间无法命中，落地后展开鬼蜮。')
   }
   else if(part===5||part===6)section(enemy.domain.name,law.name+' · '+law.object,law.steps.join(' → '),'演示自动执行破解动作。')
   else if(part===13)section(rule.room.name,rule.room.event+' · '+rule.room.tip,roomTiming(rule.room))
   else if(part===8)section(rule.name,'血量阈值 '+rule.hp+'% · '+rule.tip,'房间禁忌 · '+rule.room.name+'　'+rule.room.tip)
   else section(bossModes(id)[part],focus,enemy.fury?.tip||'')
   if(part===2)section('实战触发','多数首领在首回合受击、积累破势值后可提前亮招。已锁定的攻击仍会继续。破势可打断，致命攻击仍可直接击杀。')
   section('案卷 · '+c.title,'生命 '+enemy.max+'　破势 '+enemy.limit,window.createGhostDomain(enemy.formArt).name,'鬼蜮招式 · '+style.name+'　'+style.tip)
   const area=section('关联收容物',arm.cue+' · '+arm.desc)
   link(area,'item','boss'+id,arm.name)
   button(area,'查看案卷与敌群',()=>go('files',id))
   button(area,'查看本案房间地图',()=>go('maps',id,0))
   link(area,'combo',recipes.findIndex(r=>r[0]==='boss'+id),c.combo)
   area.append(node('code','case '+pad(id+1)+' / boss'+id))
 }else if(entry.borrow){
   section('借招符 · '+entry.name,entry.borrow.desc,'收齐常规装备后探索掉落。附近有目标时拾取即放一招，空场保留。三连末刀、第三发、闪避或弹反续放。仅本局有效。')
   link(section('关联装备'),'item',entry.borrow.kind,relicData[entry.borrow.kind][0])
   section('命中明细 · 本轮').id='meter'
 }else if(tab==='buff'){
   const o=buffs.spirits[id]
   if(linksBySpirit[id]){
     const [other,name,desc]=linksBySpirit[id]
     section('联动 · '+name,o.name+' + '+buffs.spirits[other].name,desc)
   }
   for(let i=0;i<3;i++){
     const rank=buffs.upgrade(o,new Map([[buffs.key(o),i]]))
     section((i===part?'◆ ':'')+['一重','二重','三重'][i]+' · '+rank.name,rank.desc)
   }
   section('预览环境','使用关卡内灵符逻辑。自动触发挥刀、射击、闪避或击杀。').append(node('code','spirit '+id+' / '+buffs.key(o)))
 }else{
   const combo=tab==='combo',a=combo?recipes[id][0]:id
   const area=section(combo?'组合效果':quality(a)+' · '+lootSlot(a),combo?recipes[id][3]:relicData[a][1])
   area.append(node('code',combo?recipes[id].slice(0,2).join(' + '):a))
   outfitCard()
   if(!combo&&lootSlot(a)==='主武器'){
     const motion=window.weaponMotion
     section('实战动作 · '+motion.names[motion.styleOf(a)],
       '三段连击按实际出刀与收招时间播放。射击动作单独展示发射节奏。',
       a==='crossbow'?'纸鸦连弩每次扣动扳机分三拍射出五箭。':a==='boss40'?'哑泉弩以弹反发动专武，射击使用弩身。':'')
   }
   const equipped=section('演示配装',support.includes(a)?'使用索命飞锯触发副武器效果。':'')
   for(const k of group)link(equipped,'item',k,relicData[k][0]+(k==='wheel'&&support.includes(a)?' · 辅助':''))
   if(a.startsWith('boss'))equipped.append(node('small','每房第三次发动时，鬼影在 0.32 秒后追加一次专武攻击。'))
   if(a.startsWith('boss'))link(equipped,'boss',+a.slice(4),'查看首领 · '+cases[+a.slice(4)].boss)
   const meter=section('命中明细 · 本轮')
   meter.id='meter'
   if(!combo){
     const links=recipes.map((r,i)=>[r,i]).filter(([r])=>r.slice(0,2).includes(id))
     if(links.length){
       const area=section('关联组合 · '+links.length)
       for(const [r,i] of links)link(area,'combo',i,r[2]+' · '+relicData[r[0]===id?r[1]:r[0]][0])
     }
   }
 }
}

function bossPreview(id){
 if(part===13){
   trainingAction('start',{room:true,id})
   focus=enemy.taboo.name
   end=enemy.taboo.duration-.03
   return
 }
 practiceFight(id);finishIntro()
 const a=enemy,p=player
 Object.assign(a,{cd:99,angle:angle(a,p),weaponAt:Infinity})
 p.immune=99
 special=null;nextHazard=Infinity
 const raised=[1,3,5,6,7,9,10,11].includes(part)
 if(raised){
   a.rage=true;a.hp=Math.floor(a.max/2);a.domain=window.createGhostDomain(a.formArt);a.domainAt=Infinity
 }
 switch(part){
   case 0:case 1:
     beginWeapon(a,p);focus=a.weaponMove.name;break
   case 2:case 3:
     a.fury=window.caseManeuver(a,p,beyondArena,wall);focus=a.fury.name;break
   case 4:
     a.hp=Math.floor(a.max/2);enrage(a);focus=a.formArt.title;break
   case 5:case 6:
     a.fury=a.domain.unleash(a,p,beyondArena,wall,false,{practice:part===6})
     focus=a.domain.name;break
   case 7:
     a.eclipse=true;a.lastStand=true
     if(a.venue?.scripted)lockStrike(a,'SSSDS')
     else a.fury=run.realm?window.createRealmFinal(stage,run.realm.pattern,run.realm.design):window.createEclipseArt(stage)
     focus=a.fury?.name||'场地连击';break
   case 8:invokeTaboo(false);focus=a.taboo.name;end=a.taboo.duration-.03;break
   case 10:
     a.fury=a.domain.cast(p,beyondArena);focus=a.fury.name;break
   case 11:
     if(a.venue?.scripted){
       lockStrike(a,venueChain(a))
       focus=a.venue.type==='bridge'?'桥面三击后冲锋':'戏台双击后冲锋再追击'
     }else{storm(a);focus=a.fury.name||'半血弹幕'}
     break
   case 12:
     if(a.venue?.scripted)lockStrike(a,'SSS')
     else if(apparitions.styles[chapter().boss])castSignature(a,p)
     else lockStrike(a,run.realm?.chain||'VV')
     focus=strikeTip(a.strike)||'连招';break
   case 9:
     dead={fallen:{...a,x:0,y:20,artTime:anim},age:0,preview:true}
     end=window.spiritArt.duration;focus=a.formArt.end;break
 }
}
function itemPreview(id){
 const combo=tab==='combo',spirit=tab==='buff'?buffs.spirits[id]:null
 const recipe=combo?recipes[id]:null
 group=spirit?[]:combo?recipe.slice(0,2):[id]
 const preset=tab==='item'&&outfitsFor(id).find(p=>p[0]===itemModes(id)[part])
 if(preset)group=preset[2].slice()
 const a=group[0]
 if(support.includes(a))group.push('wheel')
 if(spirit){
   practiceFight(0);finishIntro()
   run.duel=false;run.explore=true;run.lethal=false
   enemy.arena=false;enemy.venue=null;enemy.court=null
   expedition()
   const trail=run.trail,k=buffs.key(spirit)
   for(let i=0;i<=Math.min(2,part);i++){
     const o=buffs.upgrade(spirit,trail.levels)
     trail.levels.set(k,o.rank)
     applyRoomBonus(o)
   }
   if(part===3){
     const other=buffs.spirits[linksBySpirit[id][0]]
     trail.levels.set(buffs.key(other),1)
     applyRoomBonus(other)
   }
   action=['move','cut','dash','orbit','kill','shot','cut','cut','shot','dash','parry','kill','cut'][id]
 }else{
   if(entry.borrow)group=[]
   profile.builds[0]=group.slice()
   trainingAction('start',null)
   action=entry.borrow?'borrow':recipe?.[4]||actionFor(a)
   if(action==='haunt')action=actionFor(a)
   if(action==='volley')action='shot'
   if(a.startsWith('boss')&&part===1)kit.armCount=2
   if(a==='fan'&&part===1)action='parry'
   if(a==='fuse')action='kill'
   if(tab==='item'){
     const label=itemModes(a)[part]
     if(label==='三段连击')action='chain'
     if(label==='射击动作')action='fire'
     if(preset)action=a==='storm'?'fire':a==='spear'?'dash':a==='fan'?'parry':'chain'
   }
 }
 if(a==='blood'){player.hp=3;player.souls=8}
 const ranged=action==='shot'||action==='fire'
 Object.assign(player,{x:ranged?139:191,y:151,angle:0,immune:99})
 // Keep the dummies still so the cast is easy to inspect.
 mobs.splice(8)
 const spots=[[236,151],[260,117],[271,172],[306,146],[216,190],[217,112],[152,156],[333,185]]
 mobs.forEach((m,i)=>{
   const [x,y]=spots[i]
   Object.assign(m,{x:(ranged||action==='chain'||id==='flame'||id==='sunblade')&&i===6?310:x,y,stun:60,hp:10000,max:10000,guard:0,localFoe:false,role:'i'})
 })
 focus=({chain:'三段连击',fire:'射击动作',move:'来回移动',kill:'连续击杀',orbit:'环绕切割',...trigger})[action]||'自动演示'
 end=action==='kill'?3.9:3.25
 if(entry.borrow){focus='拾取 · '+entry.name;end=3.65}
}
function drive(){
 keys.clear()
 if(action==='borrow'){
   if(frames===24)claimBorrow(entry.borrow)
   if(frames===150){focus='第三发 · 续放';player.shots=player.volley=kit.arrows=2;player.shot=0;keys.add('KeyK')}
   if(frames===268){focus='第三刀 · 续放';player.lastCut=t;player.combo=2;player.cd=player.swing=0;keys.add('KeyJ')}
   return
 }
 if(action==='chain'||action==='fire'){
   if(frames>=30&&(action==='fire'?player.shots<3:player.combo!==3))
     keys.add(action==='fire'?'KeyK':'KeyJ')
   return
 }
 if(action==='move'){keys.add(frames<130?'KeyD':'KeyA');return}
 if(action==='kill'&&frames>=36&&frames<=180&&(frames-36)%36===0&&mobs.length>1){
   const m=mobs[0];m.hp=1;damage(2,0,'cut',m);return
 }
 if(action==='dash'&&group.includes('spear')&&(frames===66||frames===226))keys.add('KeyK')
 if(frames!==38&&frames!==198)return
 const p=player
 p.angle=angle(p,aimTarget());p.cd=p.evade=p.shot=0;p.swing=0
 switch(action){
   case 'parry':parry();break
   case 'dash':keys.add('Space');keys.add(frames===38?'KeyD':'KeyA');break
   case 'shot':p.shots=p.volley=kit.arrows=2;keys.add('KeyK');break
   case 'second':case 'cut':
     p.lastCut=t;p.combo=action==='second'?1:2;keys.add('KeyJ');break
 }
}
function restart(){
 if(portrait)portrait.start=0
 elapsed=carry=frames=done=0;end=32;dead=false;keys.clear();queued={};mouse=null
 pointers.clear();farewell=null;freeze=shake=flash=0
 profile.activeBuild=0;profile.builds[0]=[]
 if(tab==='boss')bossPreview(entry.id)
 else itemPreview(entry.id)
 paint(0)
}
// Use the same keyboard input and collision checks as the playable room.
function driveEdict(q){
 keys.clear()
 if(frames<25)return
 const {kind,ux,uy,x,y,r,index}=q
 let target=q.target
 const along=n=>({x:x+n*ux,y:y+n*uy})
 if(kind==='frost'||kind==='pulse')target=along(kind==='pulse'&&index===1?0:r*1.3)
 if(kind==='trail')target=along((frames-25)%120<60?r*1.4:0)
 if(kind==='beat'&&!index)target=along(r*1.65)
 if(target){
   const dx=target.x-player.x,dy=target.y-player.y
   if(abs(dx)>1)keys.add(dx>0?'KeyD':'KeyA')
   if(abs(dy)>1)keys.add(dy>0?'KeyS':'KeyW')
   if(kind==='seal'&&hypot(dx,dy)<q.radius)keys.add('KeyJ')
 }
 if(kind==='knock'&&[48,94,140].includes(frames))keys.add('KeyJ')
 if(kind==='reply'&&frames===48)keys.add('KeyK')
 if((kind==='reply'||kind==='release')&&frames===94)keys.add('KeyJ')
}
function tick(dt){
 dt=advanceClock(dt)
 if(!dt)return
 elapsed+=dt;frames++
 if(dead)dead.age=elapsed
 else{
   if(tab!=='boss')drive()
   const edict=tab==='boss'&&part===13&&enemy.taboo
   if(edict?.onCompletion)driveEdict(edict)
   const q=enemy.fury?.trial
   if(q)domainStep(dt,demonstrateLaw(q,player,enemy))
   else if(mode==='play'&&!(tab==='boss'&&part===13&&done))physics(dt)
   if(edict?.onCompletion&&mode==='won'){
     // Hold the final pose briefly instead of showing the training results.
     keys.clear();mode='play';focus=edict.name+' · 已解除';done=elapsed
     end=elapsed+.65
   }
   if(tab==='boss'){
     const active=enemy.weaponMove||enemy.fury||enemy.strike||enemy.taboo||enemy.shift
     if(!done&&(!active||part===4&&!enemy.shift))done=elapsed
     if(done)end=Math.min(end,done+(part<=1?1.6:.65))
     enemy.cd=99;enemy.weaponAt=Infinity
   }
   for(const b of bits){b.life-=dt;b.x+=dt*b.vx;b.y+=dt*b.vy;b.vy+=175*dt}
   bits=bits.filter(b=>b.life>0)
   numbers=numbers.filter(n=>(n.age+=dt)<.63)
   echoes=echoes.filter(e=>(e.life-=dt)>0)
   shake=max(0,shake-dt*28);flash=max(0,flash-dt)
 }
 if(elapsed>=end||mode!=='play')restart()
}
let bounds=false
function drawBounds(){
 g.save()
 g.translate(-camera(),-cameraY())
 const zones=enemy.weaponMove?.beat?.zones||enemy.strike?.zones
 if(zones?.length)drawMarks(zones,1,'#ff6777','#ff67771f')
 for(const b of targets()){
   if(b.hp>0&&!b.shift&&!(b.lift>12))arc(b.x,b.y,b===enemy?bossBuild(b).radius:13,0,TAU,cyan)
 }
 for(const b of bullets)if(!b.good&&!b.dead&&!b.riteOrb)arc(b.x,b.y,10,0,TAU,red)
 g.restore()
}
function paint(dt){
 fxTime=dt
 if(dead)drawFarewell(dead,0)
 else render(dt)
 if(bounds&&!dead)drawBounds()
 paintOutfit()
 const meter=tab==='item'||tab==='combo'?$('meter'):null
 if(meter&&run.training?.moves&&meter.dataset.hits!==String(run.training.hits)){
   meter.dataset.hits=String(run.training.hits)
   const rows=Array.from(run.training.moves.values()).sort((a,b)=>b.total-a.total)
   meter.replaceChildren(node('h2','命中明细 · 本轮'),...rows.map(r=>node('p',r.name+'　'+r.hits+' 次　'+r.total)))
   if(!rows.length)meter.append(node('small','等待命中…'))
 }
 $('time').textContent=elapsed.toFixed(2)+' s'
 $('play').textContent=paused?'播放':'暂停'
 const move=enemy.weaponMove,q=enemy.fury?.trial
 const chain=action==='chain'&&player.combo?' · 第 '+player.combo+' 刀'+(player.swing?'　'+round(player.swing*100)+'%':''):''
 const shot=action==='fire'&&kit.release?' · 第 '+player.shots+' 发'+(entry.id==='crossbow'?' / 第 '+(kit.release.wave+1)+' 拍':''):''
 $('status').textContent=tab==='boss'?(move?focus+' · 第 '+(move.index+1)+' 击 · '+move.hint:q?q.law.name+' · '+q.tip:focus):focus+chain+shot+'　·　'+(run.training?'累计伤害 '+run.training.total:'关卡内演示')
}
function loop(now){
 const dt=min(.06,(now-last)/1000);last=now
 if(!paused&&!document.hidden){
   if(tab==='maps'){
     carry+=dt
     if(carry>=1/30){roomAtlas.render(carry);carry=0}
     requestAnimationFrame(loop);return
   }
   if(tab==='acts'){
     actClock+=dt;carry+=dt
     if(carry>=1/30){drawActs();carry=0}
     requestAnimationFrame(loop);return
   }
   if(tab==='files'){if(sample)renderSample(dt);requestAnimationFrame(loop);return}
   const delta=dt*parseFloat($('speed').value)
   carry+=delta
   while(carry>=1/120){carry-=1/120;tick(1/120)}
   paint(delta)
 }
 requestAnimationFrame(loop)
}
// A recovered weapon has a separate awakening tab before its attack demos.
function itemPart(next){
 const label=itemModes(entry.id)[part]
 return max(0,itemModes(next.id).indexOf(label))
}
function shiftEntry(d){
 if(!visible.length)return
 const i=visible.indexOf(entry)
 const next=visible[i<0?0:(i+d+visible.length)%visible.length]
 select(next,tab==='item'?itemPart(next):part)
}
$('query').oninput=$('filter').onchange=list
$('prev').onclick=()=>shiftEntry(-1)
$('next').onclick=()=>shiftEntry(1)
$('restart').onclick=()=>{paused=false;restart()}
$('play').onclick=()=>{paused=!paused;$('play').textContent=paused?'播放':'暂停'}
$('step').onclick=()=>{paused=true;tick(1/120);tick(1/120);paint(1/60)}
hud.onpointerdown=hud.onpointerup=hud.onpointermove=hud.onpointercancel=hud.onlostpointercapture=null
if(audio.enabled(2))audio.toggle(2)
if(!audio.muted)setMute()
$('listen').onclick=()=>{
 if(!window.AudioContext&&!window.webkitAudioContext){$('listen').textContent='不支持音效';return}
 unlock()
 setMute()
 $('listen').setAttribute('aria-pressed',String(!audio.muted))
}
$('bounds').onclick=()=>{
 bounds=!bounds
 $('bounds').setAttribute('aria-pressed',String(bounds))
 paint(0)
}
$('overlay').onclick=()=>{
 const hide=$('overlay').getAttribute('aria-pressed')!=='true'
 $('overlay').setAttribute('aria-pressed',String(hide))
 hud.hidden=hide
}
window.onblur=()=>keys.clear()
window.onkeyup=null
window.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(tab==='maps'){
   const key={Space:'mapPause',KeyR:'mapReset',ArrowLeft:'mapPrev',ArrowRight:'mapNext'}[e.code]
   if(key){e.preventDefault();$(key).click()}
   return
 }
 if(tab==='acts'){
   if(e.code==='Space'||e.code==='KeyR'){
     e.preventDefault()
     if(e.code==='Space')toggleActs()
     else $('actReset').click()
   }
   return
 }
 if(tab==='files'){
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();shiftEntry(e.code==='ArrowLeft'?-1:1)}
   return
 }
 const k={Space:'play',KeyR:'restart',ArrowLeft:'prev',ArrowRight:'next'}[e.code]
 if(k){e.preventDefault();$(k).click()}
}
touch=false;hints=false;tutorialDone=true
profile.collection=regularIds.slice();profile.trophies.fill(3)
window.addEventListener?.('resize',()=>{
 if(tab==='files')$('entries').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
})
const [kind,id,which,roundView]=location.hash.slice(1).split('/')
if((kind==='maps'||kind==='files')&&['1','2'].includes(roundView))assaultView=Number(roundView)
go(kind==='maps'||kind==='acts'||Object.hasOwn(ui,kind)?kind:'boss',id,which)
requestAnimationFrame(loop)
})()
