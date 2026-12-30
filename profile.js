'use strict'
window.readLanternProfile=function(ledger,cityCount){
 let data
 try{data=JSON.parse(window.localStorage.getItem(ledger))}catch{}
 const safe=(n,cap)=>Number.isSafeInteger(n)?Math.max(0,Math.min(n,cap)):0
 const raw=data?.travel||{},travel={}
 for(const [k,cap] of Object.entries({herbs:63,wins:511,visits:511,talk:7,accepted:7,done:7,medals:511,day:999999,parries:999999,clean:1,dailyCount:999999}))travel[k]=safe(raw[k],cap)
 for(const k of ['cleared','visited'])travel[k]=Array.isArray(raw[k])?[...new Set(raw[k].filter(i=>Number.isSafeInteger(i)&&i>=9&&i<cityCount))]:[]
 travel.standard=raw.standard!==false
 for(const key of ['readCases','metBoss']){
   travel[key]=Array.isArray(raw[key])?[...new Set(raw[key].filter(i=>Number.isInteger(i)&&window.nightCases[i]))]:[]
 }
 travel.perfect=Array.isArray(raw.perfect)?[...new Set(raw.perfect.filter(i=>Number.isSafeInteger(i)&&i>=0&&i<cityCount))]:[]
 travel.city=safe(raw.city,cityCount-1)
 travel.duels=safe(raw.duels,999999)
 if(raw.duels==null)travel.medals&=~8
 travel.best=Number.isFinite(raw.best)&&raw.best>0?raw.best:0
 travel.x=safe(raw.x,1439)||645;travel.y=safe(raw.y,809)||516

 const trophies=Array.from({length:window.bossArms.length},(_,i)=>safe(data?.trophies?.[i],3))
 const ids=key=>Array.isArray(data?.[key])?[...new Set(data[key].filter(id=>typeof id==='string'))]:[]
 const collection=ids('collection')
 return {travel,trophies,collection,tower:data?.tower,builds:data?.builds,activeBuild:safe(data?.activeBuild,3),dust:safe(data?.dust,999999),found:safe(data?.found,7),archive:safe(data?.archive,15)}
}

window.readLanternCheckpoint=function(checkpointKey,{ledger,incidents,regularIds,relicData,lootSlot,trophies}){
 try{
   const data=JSON.parse(window.localStorage.getItem(ledger)||'null')
   // Explicit null means the campaign has ended. Never resurrect a legacy slot.
   const record=data&&Object.hasOwn(data,'campaign')?data.campaign:JSON.parse(window.localStorage.getItem(checkpointKey))
   if(!record)return null
   const {stage,weapon,hard,path,bag,worn,relics,events,time,earned,peak,parries,breaks,retries,eventsWon,pending}=record
   const n=[0,1,2,3,4,5,2,4,5][stage]
   if((!n&&!(stage===0&&pending?.mode==='won'))||!Number.isInteger(stage)||weapon!==0||typeof hard!=='boolean')return
   if(!Number.isFinite(time)||time<0||![path,earned,peak,parries,breaks,retries,eventsWon].every(v=>Number.isSafeInteger(v)&&v>=0))return
   if(!Array.isArray(events)||events.length!==6||!incidents.every((_,i)=>events.includes(i)))return
   if(!Array.isArray(relics))return
   for(const list of [bag,worn]){
     if(!Array.isArray(list)||list.length>regularIds.length+2||new Set(list).size!==list.length||list.some(id=>typeof id!=='string'||!Object.hasOwn(relicData,id)))return
   }
   const seals=relics.map(i=>'seal'+i)
   if(seals.some(id=>!bag.includes(id))||bag.some(id=>!regularIds.includes(id)&&!seals.includes(id)))return
   if(worn.some(id=>!(bag.includes(id)||id.startsWith('boss')&&trophies[+id.slice(4)]===3)||worn.filter(k=>lootSlot(k)===lootSlot(id)).length>(lootSlot(id)==='配件'?2:1)))return
   if(!relics.every(i=>[0,1,2,3].includes(i))||path!==relics.reduce((p,i)=>p|(i<2?1:2),0)||relics.length!==(path&1)+(path>>1))return
   if(path>(n<2||stage===6?0:n<4||stage===7?1:3)||stage===8&&path!==3)return
   if(pending!==undefined){
     const {mode,elapsed,parries,breaks,payout,prize,resolved,offers}=pending
     if(!Number.isFinite(elapsed)||elapsed<0||![parries,breaks,payout].every(v=>Number.isSafeInteger(v)&&v>=0))return
     if(typeof prize!=='string'||typeof resolved!=='boolean')return
     if(mode==='won'){
       if(stage>=5||!Array.isArray(offers)||offers.length!==2||offers[0]===offers[1]||offers.some(id=>!regularIds.includes(id)||bag.includes(id)))return
     }else if(mode==='fork'?stage!==1&&stage!==3:mode!=='relic'||stage!==6&&stage!==7)return
   }
   return {stage,pending,weapon:0,hard,path,bag,worn,relics,events,time,earned,peak,parries,breaks,retries,eventsWon}
 }catch{return null}
}
