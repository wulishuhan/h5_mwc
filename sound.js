'use strict'

window.createSound=function({read,save}){
 const {max,min}=Math
 let muted=!!read('nightlamp.mute'),mix=read('nightlamp.mix')|0
 let ac,noise,bus,fx,score,scene='',next=0,step=0,pulse=0,active=true
 function levels(){
   if(!bus)return
   const fade=(node,v)=>node.gain.setTargetAtTime(v,ac.currentTime,.02)
   fade(bus,muted||!active?0:.82)
   fade(fx,mix&1?0:1)
   fade(score,mix&2||!scene||scene==='law'?0:scene==='domain'?.45:1)
 }
 function setMute(){
   muted=!muted
   save('nightlamp.mute',Number(muted))
   levels()
   if(!muted)sound(720,930,.09,.045)
 }
 function toggle(bit){
   if(muted){muted=false;mix=3-bit}
   else mix^=bit
   if(mix===3){muted=true;mix=0}
   save('nightlamp.mute',Number(muted));save('nightlamp.mix',mix)
   levels()
   if(bit===1)sound(720,930,.09,.045)
 }
 function voice(out,n,f,end,len,vol,wave='sine',filter=0,attack=.003){
   const v=ac.createGain(),s=wave==='noise'?ac.createBufferSource():ac.createOscillator()
   if(wave==='noise'){s.buffer=noise;s.loop=len>.45}
   else{s.type=wave;s.frequency.setValueAtTime(f,n);s.frequency.exponentialRampToValueAtTime(end,n+len)}
   v.gain.setValueAtTime(.0001,n)
   v.gain.linearRampToValueAtTime(vol,n+attack)
   v.gain.exponentialRampToValueAtTime(.0001,n+len)
   if(filter){
     const band=ac.createBiquadFilter()
     band.type='bandpass';band.Q.value=.85
     band.frequency.setValueAtTime(filter,n)
     band.frequency.exponentialRampToValueAtTime(max(80,filter*.28),n+len)
     s.connect(band).connect(v)
   }else s.connect(v)
   v.connect(out);s.start(n);s.stop(n+len)
 }
 function sound(f,end,len,vol=.08,wave,filter,delay=0){
   if(!ac||muted||!active||mix&1)return
   voice(fx,ac.currentTime+delay,f,end,len,vol,wave,filter)
 }
 // Two gestures per case: anticipation and contact, ordered like spiritArt.forms.
 const parts=[
   'wood knock','wash drip','paper rip','step step','coin toll',
   'breath moan','glass crack','hum bronze','void flare','groan stone',
   'song chime','drip chain','chain whip','groan roar','paper stamp',
   'drip surge','hum palms','flare roar','snarl bite','roar thunder',
   'silk song','breath coin','hum flare','paper crack','step stone',
   'hum song','knock step','silk rip','song bronze','chain coin',
   'wash roar','whip chain','moan paper','wood groan','wash glass',
   'silk snap','scratch stamp','chime moan','breath void','snarl hoof',
   'chime void','silk pluck','groan drum','moan bronze','step bone',
   'chain knock','scratch snip','void glass','wood thunder','paper void'
 ].map(p=>p.split(' '))
 function cue(id,live,beat=0){
   if(!ac||muted||!active||mix&1||!parts[id])return
   const k=(beat&&id!==39?1.16:1)*(1+id%7*.032),n=ac.currentTime
   const tone=(a,b,len,v,d=0,w='sine',rise=.003)=>voice(fx,n+d,a*k,b*k,len,v,w,0,rise)
   const air=(f,len,v,d=0,rise=.003)=>voice(fx,n+d,0,0,len,v,'noise',f*k,rise)
   const ring=(f,len=1)=>{for(const r of [1,2.07,3.82])tone(f*r,f*r*.994,len/r+.14,.088/r)}
   const tap=(f,d=0)=>{air(f*6,.068,.19,d);tone(f,f*.54,.19,.145,d,'triangle')}
   switch(parts[id][+live]){
     case 'hoof': {
       const high=beat%2
       tap(high?335:221)
       tone(high?134:99,55,.2,.14)
       air(high?2900:1120,.17,.115,.013)
       break
     }
     case 'silk': {
       const f=245+beat*93
       tone(f,f*2.08,.31,.058,0,'triangle',.18)
       tone(f*1.51,f*3.19,.27,.024,0,'sine',.17)
       air(4100,.25,.046,0,.16);break
     }
     case 'snap':air(4900,.092,.2);tone(1660,220,.32,.11,0,'triangle');tone(880,390,.31,.064,.032);break
     case 'wood':tap(174);break
     case 'knock':tap(207);tap(170,.135);break
     case 'step':tap(125);air(710,.27,.135,.074);break
     case 'wash':air(790,.78,.24,0,.39);break
     case 'surge':air(1700,.52,.28);tone(90,310,.25,.065,.06);break
     case 'drip':for(const d of [0,.114,.17])tone(356+d*980,1130,.145,.086,d);break
     case 'paper':for(const d of [0,.052,.13])air(3700,.14,.145,d);break
     case 'rip':air(4640,.31,.21);air(950,.22,.059,.052);break
     case 'scratch':air(3150,.2,.16);air(1830,.32,.12,.09,.09);break
     case 'stamp':tap(283);tone(122,44,.26,.17);break
     case 'coin':ring(1110,.39);tone(870,862,.28,.052,.093);break
     case 'toll':ring(281,1.52);break
     case 'breath':air(1800,.67,.144,0,.38);break
     case 'moan':tone(348,162,.75,.081,0,'triangle',.13);air(660,.63,.123);break
     case 'glass':ring(833,.88);break
     case 'crack':air(5200,.22,.19);for(let i=0;i<4;i++)tone(1920-i*267,860,.19,.046,i*.032);break
     case 'hum':tone(128,182,.76,.09,0,'triangle',.43);break
     case 'bronze':ring(153,1.95);tap(328);break
     case 'void':tone(173,34,.67,.16);air(520,.63,.17,0,.19);break
     case 'flare':air(2550,.46,.24,0,.08);tone(210,51,.27,.13);break
     case 'groan':tone(74,99,.68,.066,0,'sawtooth',.29);air(420,.71,.2);break
     case 'stone':tap(97);for(let i=1;i<=4;i++)tap(147+i*35,i*.047);break
     case 'song':tone(340,514,.56,.064,0,'triangle',.2);tone(514,443,.52,.06,.27,'sine',.08);break
     case 'chime':ring(677);break
     case 'chain':for(let i=0;i<4;i++){air(3790,.1,.089,i*.07);tone(881+i*117,845,.17,.052,i*.07)}break
     case 'whip':air(4200,.24,.21,0,.12);tap(514,.122);break
     case 'roar':tone(144,38,.58,.095,0,'sawtooth');air(890,.62,.26);break
     case 'palms':for(let i=0;i<5;i++)tap(173+i*22,i*.052);break
     case 'snarl':air(756,.58,.19,0,.14);tone(89,148,.46,.073,0,'sawtooth',.12);break
     case 'bite':air(1940,.15,.23);tap(361,.039);break
     case 'thunder':air(890,.87,.3);tone(118,32,.84,.21);tap(112,.156);break
     case 'pluck':for(let i=0;i<6;i++)tone(382+i*81,355+i*81,.34,.069,i*.047,'triangle');break
     case 'drum':tone(150,58,.64,.2);tap(136,.18);break
     case 'bone':tap(410);tap(291,.048);tap(513,.17);break
     case 'snip':tap(912);air(5800,.11,.13,.034);tap(780,.115);break
   }
 }
 let hitUntil=0,hard=false,side=0
 function hit(type,heavy,guard,style){
   if(!ac||muted||!active||mix&1)return
   const now=ac.currentTime
   if(now<hitUntil&&(!heavy||hard))return
   hitUntil=now+(heavy?.079:.047);hard=heavy
   const f=(side^=1)?1:.89
   if(guard||type==='reflect'){
     sound(0,0,.084,.18,'noise',4100)
     sound(974*f,845*f,.45,.093);sound(2100,1970,.21,.049)
   }else{
     const shot=type==='shot'
     sound(0,0,heavy?.155:.09,.18,'noise',heavy?1420:shot?4300:2660)
     const pitch=style==='blunt'?270:style==='twin'?860:style==='pole'?680:shot?740:460
     sound(pitch*f,style==='blunt'?74:123,style==='twin'?.081:.119,.092,'triangle')
     if(heavy)sound(0,0,.26,.13,'noise',720,.043)
   }
   sound((heavy?162:223)*f,heavy?37:62,heavy?.32:.15,heavy?.2:.13)
 }
 // Detuned bronze partials over a low impact. No samples or speech files.
 function unfold(form){
   const f=136+form.n*7
   sound(0,0,.72,.15,'noise',980)
   sound(154,41,.82,.17)
   for(const k of [1,2.03,3.91,5.33])sound(f*k,f*k*.98,1.85/k+.4,.094/k,'sine',0,.04)
   if(['tide','dragon','tree','silk'].includes(form.kind))sound(0,0,1.8,.07,'noise',2400, .13)

 }
 function signal(id,knock){
   if(knock){
     sound(0,0,.07,.25,'noise',1060)
     sound(207,112,.21,.2,'triangle');sound(318,269,.31,.052)
   }else if(id===18){
     sound(0,0,.44,.33,'noise',730);sound(133,35,.55,.18)
   }else{
     const f=id===42?146:id===25?395:670
     sound(f,f*.99,.87,.15);sound(f*2.7,f*2.65,.42,.046)
   }
 }
 // Schedule a short lookahead on the audio clock, never on combat RNG.
 const phrases=[
   [0,null,7,10,null,5,3,null,0,12,null,10,7,null,5,null],
   [7,10,null,14,12,null,7,5,null,3,7,null,10,5,2,null],
   [0,7,3,null,10,7,null,5,0,null,12,10,7,3,2,null]
 ]
 function beat(n,id,rage){
   const battle=scene==='boss'||scene==='fight',dark=scene==='domain'
   const root=110*2**((battle||dark?[-2,0,-5,2][id%4]:0)/12)
   const bar=step%16,boss=scene==='boss'
   // Four drum patterns, with an extra offbeat in the second phase.
   const style=id===39?1:id===35?2:id%4
   const play=(f,len,v,delay=0,attack=.008)=>voice(score,n+delay,f,f*.998,len,v,'sine',0,attack)
   if(bar%4===0){
     const f=root*[1,.75,.89,.667][bar/4]
     play(f,3.4,.04,0,.15);play(f*1.502,2.7,.018,.04,.19)
   }
   if(boss){
     if([0x4441,0x5959,0x1121,0x4949][style]&(1<<bar))voice(score,n,148,51,.31,.075,'triangle')
     if(bar%4===3||rage&&bar%4===1)voice(score,n,0,0,.155,.041,'noise',890+style*220)
   }else if(battle&&bar%2===0)voice(score,n,148,51,.29,.051,'triangle')
   const note=boss?phrases[Math.floor(id/4)%3][(bar+style*4)%16]:phrases[battle?2:scene==='map'?1:0][bar]
   if(!dark&&note!=null){
     const f=root*2**((note+(step%32>=16?5:0))/12)*(battle?1:2)
     play(f,1.7,.036);play(f*2.01,.54,.015);play(f*(boss?[3,1.5,4.01,2.7][style]:3),boss?.48:.19,boss?.016:.009)
     if(!battle)play(f*1.003,1.18,.009,.21)
   }
   if(dark)voice(score,n,0,0,1.4,.051,'noise',520+id*17,.21)
   step++
 }
 function tick(key,id=0,law,rage){
   if(!ac||muted||!active)return
   const now=ac.currentTime
   if(scene!==key){
     scene=key;step=0;next=now+.025;pulse=now+.25;levels()
   }
   if(!scene)return
   if(scene==='law'){
     if(law&&now>=pulse){
       pulse=now+min(.95,.4+law.left*.16)
       if(!law.cue&&!law.verb().startsWith('鸣')&&law.verb()!=='叩'){
         sound(92,46,.19,.075);sound(78,42,.17,.048,'sine',0,.14)
       }
     }
     return
   }
   if(mix&2)return
   if(next<now)next=now+.01
   if(next<=now+.09){
     beat(next,id,rage)
     next+=({home:.65,map:.55,fight:.34,boss:rage?.226:.265,domain:.49})[scene]
   }
 }
 function unlock(){
   const Context=window.AudioContext||window.webkitAudioContext
   if(!ac&&Context){
     ac=new Context()
     bus=ac.createGain();bus.gain.value=muted?0:.82
     fx=ac.createGain();score=ac.createGain();fx.connect(bus);score.connect(bus)
     const limiter=ac.createDynamicsCompressor()
     limiter.threshold.value=-14;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.14
     bus.connect(limiter).connect(ac.destination)
     noise=ac.createBuffer(1,ac.sampleRate*.45,ac.sampleRate)
     const data=noise.getChannelData(0)
     let seed=23
     for(let i=0;i<data.length;i++){seed=seed*16807%2147483647;data[i]=seed/1073741824-1}
     levels()
   }
   if(ac&&ac.state!=='running')ac.resume().catch(()=>{})
 }
 document.addEventListener?.('visibilitychange',()=>{active=!document.hidden;levels()})
 return {sound,cue,hit,unlock,setMute,toggle,tick,unfold,signal,get muted(){return muted},enabled:bit=>!muted&&!(mix&bit)}
}
