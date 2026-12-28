// Symmetric relics, drawn from the centre outward in the room's native pixel grid.
;(()=>{
 const {round:R,sin:S,cos:C,PI}=Math
 const relics=[
   ['#903d23','#f39129','#ffda50','#fffac5',[
    'W', 'WL', 'WML', 'WLML..L', 'WLMM.LM',
    'WLMMMLS...L', 'WLLMSMS..LM', 'WLWLSMSLLM',
    'WWLWLSSLMS', 'WWLLMLLLM', 'LLMMSSMS', 'MMSSS', 'S'
   ]],
   ['#3054a1','#409ee5','#67f9ff','#f4ffff',[
    'W', 'WL', 'WL...W', 'L...WL', 'L..WLM',
    'LM.LM..LL', 'WLWM..LM', 'WWLLLLWWWL', 'WLWM..LM',
    'LM.LM..LL', 'L..WLM', 'L...WL', 'WL...W', 'WL', 'W'
   ]],
   ['#a71f43','#fa472d','#ffad38','#fff694',[
    '...L......W', '..M......WL', 'LLM.....LLM',
    'WLM...LLMM', 'WL..LLMMMSW', 'LL.LLMSMLL', 'MMLLMSLLMS',
    'LLMLSLLM.L', 'WLLMLM.LM', 'WLMMS.L', 'LLM',
    'MM.L', 'L..M', 'M.L', '..M'
   ]],
   ['#146454','#39c373','#abf353','#ffffb3',[
     'W','WL','WLM','LLM','MLM.L','LMMLM','WLLML..L','WLLLM.LL','LLMMMLM',
     'MLLMSLM','LLMMMLM','WLLMMS','LLMMS','MMS'
   ]],
   ['#962846','#ff6124','#ffac24','#fff68b',[
     'W','L','L....L','MLLLLM','LMMSML','LMLLMM','LMWWLM','LMWWLMMLW',
     'LMWWLM','LMLLMM','LMMSML','MLLLLM','L....L','L','W'
   ]],
   ['#5a2794','#b45afd','#ff96ff','#fff5ff',[
     '.......LLL','...W.LLWLM','..W.LWMWMM','.W.LWMMSMM','W.LMMMSMM',
     'WLMMMLLM','WLMMLM','WMSMLLL','W.LMWLML','L.MMWMM','..LMML','..L.L','....L'
   ]],
   ['#a2316f','#ff75ae','#ffb5d4','#ffffea',[
     'WL','WLL','WLM.LWL','LLMLWLL','LMLLLLM','LWWWMM','WWLLMMMLL',
     'WWMLLLLWL','LMMLWLLL','MLLLMMS','LWLLML','LLM.LL','LM'
   ]],
   ['#9c5629','#e4923c','#ffe176','#fff9c3',[
     'WL','SL','WLLM','LLLMM','WLLLML','MLSLLM','LLMMMS','LLMLLM','MMSSMM',
     'WLLLLLL','LLMMMML','SSSSS','L','WM'
   ]],
   ['#a4003a','#ff173f','#ff696e','#fff3b4',[
     'W','WL','LL.L','LMLL','WMLM...L','WWLLM.LL','WLLMMMLM','LLMLMMLMS',
     'WLMMLMLM','LMMLMMS','MMSLLS','LLLMS','MMS'
   ]]
 ]
 const shades={S:0,M:1,L:2,W:3},ink='#0d1828',mint='#74ffbd'
 // Precompute a dark silhouette as well as the bright facets.
 const art=relics.map(([s,m,l,w,rows])=>{
   const edge=new Set(),dots=[]
   rows.forEach((row,y)=>[...row].forEach((k,x)=>{
     if(k==='.')return
     for(const X of x?[-x,x]:[0]){
       dots.push([X,y,[s,m,l,w][shades[k]]])
       for(const d of [-1,1,32,-32])edge.add(y*32+X+16+d)
     }
   }))
   return [...Array.from(edge,n=>[(n&31)-16,n>>5,ink]),...dots]
 })
 const ring=Array.from({length:160},(_,i)=>{
   const a=i*PI/80+PI/2
   return [R(C(a)*22),R(S(a)*22)]
 })
 window.drawShrine=function(g,t,stage,x,y,progress=0,lit=false){
   const [,mid,gold,shine]=relics[stage],c=lit?mint:gold,p=lit?1:Math.min(1,Math.max(0,progress))
   function px(a,b,w,h,col){g.fillStyle=col;g.fillRect(R(a),R(b),w,h)}
   function bar(b,r,h,col){px(-r,b,2*r+1,h,col)}
   g.save();g.translate(R(x),R(y))
   if(!lit){
     const end=R(p*ring.length)
     for(let i=0;i<ring.length;i++){
       const [a,b]=ring[i]
       if(i<end)px(a,b,2,2,mint)
       else if(i%10<6)px(a,b,1,1,c+'b0')
     }
     if(end){const [a,b]=ring[end%ring.length];px(a-1,b-1,3,3,'#ffffff')}
     for(const d of [-1,1]){
       px(20*d-1,-1,3,3,ink);px(20*d,0,1,1,c)
       px(-1,20*d-1,3,3,ink);px(0,20*d,1,1,c)
     }
   }
   const bob=R(2*S(t*3+x)),h=-23+bob-p*3
   const light=g.createRadialGradient(0,-14,0,0,-14,21)
   light.addColorStop(0,c+(lit?'88':'60'));light.addColorStop(1,c+'00')
   g.fillStyle=light;g.fillRect(-21,-35,42,42)
   bar(2,12,3,'#09121d80')
   bar(-3,8,7,ink);bar(-1,10,4,ink);bar(0,9,2,'#485469')
   bar(-4,7,2,'#263045');bar(-4,6,1,c)
   bar(-2,5,2,'#735348');bar(0,3,3,ink)
   if(lit){
     for(let i=0;i<3;i++)px(-3+i,-2+i,2,2,mint)
     for(let i=0;i<5;i++)px(-1+i,-i,2,2,mint)
   }else{
     bar(-1,1,2,p?mint:mid);bar(-2,0,1,shine)
   }
   for(const [a,b,col] of art[stage])px(a,h+b,1,1,col)
   const n=lit?8:4
   for(let i=0;i<n;i++){
     const k=(t*(.44+p*.38)+i/n)%1,a=S(i*13+k*4)*(12+3*k),b=-4-k*27
     px(a,b,1,1,c)
     if(k>.5&&k<.63){px(a-1,b,3,1,c);px(a,b-1,1,3,shine)}
   }
   g.restore()
 }
})()

;(()=>{
 const {round:R,sin:S,cos:C}=Math
 // Both prizes hover above the same open lacquer chest.
 const prizes=[
   ['...ggg...','..g...g..','...ggg...','..ttttt..','.twwwwlt.','twlllmmlt','twltttlmt','twt...tmt','tlt...tmt','twltttlmt','tmlwlllmt','.tmwllmt.','..tmllt..','...tmt...','....g....','...grg...','...r.r...'],
   ['.............w','...........wwl','..........wwlm','.........wwlm.','........wwlm..','.......wwlm...','......wwlm....','.....wwlm.....','..g.wwlm......','..ggwlm.......','...ggg........','..rgmgg.......','.rgm..gg......','grm...........','gg............']
 ]
 const art=prizes.map((rows,i)=>{
   const pal={g:'#ffca64',r:'#ec5941',w:'#fffce4',t:'#22766f',l:i?'#ffae39':'#7ffff1',m:i?'#ed5d23':'#29c5ac'}
   const dots=[]
   rows.forEach((row,y)=>[...row].forEach((k,x)=>{
     if(pal[k])dots.push([x-(i?7:4),y,pal[k]])
   }))
   return dots
 })
 window.paintPrize=function(g,t,x,y,kind){
   const blade=kind===2,c=blade?'#ff9732':'#54ffdb',ink='#110f21',gold='#ffbf58',h=-42+R(2*S(t*3))
   function px(X,Y,w,b,v){g.fillStyle=v;g.fillRect(R(X),R(Y),w,b)}
   function band(Y,r,b,v){px(-r,Y,2*r+1,b,v)}
   g.save();g.translate(R(x),R(y))
   band(-1,17,4,'#070b1c8c')
   for(const [Y,r,b,v] of [[-20,11,10,ink],[-18,13,10,ink],[-18,10,9,'#95472d'],[-16,11,7,'#5e2e28'],[-14,9,6,'#201829'],[-11,14,12,ink],[-10,12,9,'#98402e'],[-10,12,3,'#351826'],[-9,11,1,gold],[-2,12,1,'#bc753e']])band(Y,r,b,v)
   for(const d of [-1,1]){
     px(d*10-1,-18,3,7,'#bd743d')
     px(d*10-1,-10,3,9,gold)
     px(d*10,-7,1,3,'#9f5535')
   }
   band(-12,10,2,c);band(-8,3,5,ink);band(-8,2,4,gold);band(-7,0,2,ink)
   const glow=g.createRadialGradient(0,-24,0,0,-24,23)
   glow.addColorStop(0,c+'a0');glow.addColorStop(1,c+'00')
   g.fillStyle=glow;g.fillRect(-23,-47,46,46)
   for(let i=0;i<10;i++){
     const k=(t*.64+i*.1)%1,X=(i%2?1:-1)*(9+3*S(i*2+t)+k*4),Y=-12-k*31
     px(X,Y,1,1,c)
     if(C(i+t*6)>.85){px(X-1,Y,3,1,c);px(X,Y-1,1,3,'#fffbe1')}
   }
   const dots=art[blade?1:0]
   for(const [X,Y] of dots)px(X-1,h+Y-1,3,3,ink)
   for(const [X,Y,col] of dots)px(X,h+Y,1,1,col)
   g.restore()
 }
})()

;(()=>{
 const {round:R,sin:S,cos:C}=Math
 const ink='#0b1020',stone='#41465a',edge='#838499'
 window.paintAltar=function(g,t,x,y,kind,used){
   const bless=kind==='bless',secret=kind==='secret',stash=kind==='stash'||secret
   const tint=bless?'#ffd458':secret?'#ffd35a':stash?'#55bfff':'#ff384d',light=used?'#655f68':tint
   const pale=used?'#888290':bless||secret?'#fffac5':stash?'#d5fcff':'#ffb286'
   const metal=used?'#534d53':bless||secret?'#c98139':stash?'#4679b7':'#962b3d'
   const bob=used?0:R(2*S(t*3))
   function px(X,Y,w,h,c){g.fillStyle=c;g.fillRect(R(X),R(Y),w,h)}
   function bar(Y,r,h,c){px(-r,Y,r*2+1,h,c)}
   function diamond(X,Y,r,c){
     for(let j=-r;j<=r;j++)px(X-r+Math.abs(j),Y+j,2*(r-Math.abs(j))+1,1,c)
   }
   g.save();g.translate(R(x),R(y))
   bar(-2,23,5,'#06081b88');bar(2,17,2,'#06081b55')
   for(let i=0;i<2;i++){
     const h=-4-i*4,w=20-i*3
     bar(h,w,5,ink);bar(h+1,w-1,2,stone);bar(h+1,w-2,1,edge)
   }
   if(bless){
     // Twin vermilion columns and a swept, gilt tiled roof.
     bar(-38,15,30,ink);bar(-34,12,22,'#552e33')
     for(const d of [-1,1]){
       px(d*13-2,-34,5,26,'#873933')
       px(d*13-1,-32,1,22,metal)
       for(const j of [-32,-14,-10])px(d*13-3,j,7,2,metal)
       px(d*18,-36,1,11,metal);px(d*18-1,-25,3,7,'#af3839')
       px(d*18,-25,1,3,light)
     }
     for(let j=-21;j<=21;j++){
       const a=Math.abs(j),Y=-36-R(5*(a/21)**4),h=R(4+6*(1-a/21))
       px(j,Y-h,1,h+3,ink)
       px(j,Y-h+1,1,h-1,j%4?stone:edge)
       px(j,Y,1,1,metal)
     }
     diamond(0,-46,3,metal);diamond(0,-46,1,pale)
     bar(-13,9,5,ink);bar(-13,8,1,metal)
     for(let j=-6;j<=6;j++)bar(-23+j,R(Math.sqrt(42-j*j)),1,metal)
     for(let j=-4;j<=4;j++)bar(-23+j,R(Math.sqrt(19-j*j)),1,ink)
     diamond(0,-23+bob,3,light);diamond(0,-23+bob,1,pale)
   }else if(stash){
     // Cold iron strongbox. The raised lid exposes an empty lining after looting.
     const top=used?-39:-33
     bar(top,14,17,ink);bar(top+2,17,16,ink)
     bar(top+3,15,14,metal);bar(top+5,13,12,used?ink:'#24416a')
     if(!used)bar(top+3,14,1,pale)
     bar(-24,18,17,ink);bar(-22,16,13,used?'#293147':'#273a62')
     bar(-21,16,4,used?ink:metal)
     if(!used)bar(-21,16,1,light)
     for(const d of [-1,1]){
       px(d*12-2,top+2,5,-10-top,metal)
       px(d*12-1,top+3,1,-12-top,used?stone:light)
       for(const j of [-20,-12])px(d*12-1,j,2,2,edge)
     }
     diamond(0,-17,6,ink);diamond(0,-17,4,light);diamond(0,-17,2,pale)
     if(!used){
       diamond(0,-42+bob,5,light);diamond(0,-42+bob,3,pale)
       if(secret){
         for(const d of [-1,1])for(let j=0;j<7;j++)px(d*(7+j),-42+bob-j,2,6,metal)
         px(-1,-49+bob,3,15,light);px(-6,-43+bob,13,3,pale)
       }else{
         px(-1,-45+bob,3,7,'#459bec');px(-3,-43+bob,7,3,'#459bec')
       }
     }
   }else{
     // Hooked basalt horns surrounding a split, suspended bloodstone.
     for(const d of [-1,1]){
       for(let j=0;j<29;j++){
         const X=d*R(9+9*S(j*.085)),w=R(5-j*.176)
         px(X-w,-10-j,2*w+1,1,ink)
         if(w>0)px(X-w+1,-10-j,w,1,stone)
         if(j%7<5)px(X-d*w,-10-j,1,1,metal)
       }
       diamond(d*17,-18,2,light)
     }
     bar(-14,12,6,ink);bar(-13,10,1,metal);bar(-10,6,1,light)
     const Y=used?-21:-31+bob
     for(let j=-12;j<=12;j++){
       const w=R((12-Math.abs(j))*.69),X=R(S(j*.7)*1.2)
       px(-w-1,Y+j,2*w+3,1,ink)
       if(w>1){
         px(-w,Y+j,w+X,1,metal)
         px(X+1,Y+j,w-X,1,light)
       }
     }
     if(!used){diamond(0,Y,4,pale);px(0,Y-3,1,7,ink)}
   }
   if(!used){
     const Y=stash?-21:-25
     const f=g.createRadialGradient(0,Y,0,0,Y,25)
     f.addColorStop(0,tint+'68');f.addColorStop(1,tint+'00')
     g.fillStyle=f;g.fillRect(-25,Y-25,50,50)
     for(let j=0;j<10;j++){
       const q=(t*(bless?.41:stash?.59:.79)+j*.1)%1
       const X=R((j%2?1:-1)*(15+7*S(j*3+t+q*3))),v=R(-6-q*44)
       px(X,v,1,kind==='curse'?2:1,light)
       if(C(j+t*5)>.88){px(X-1,v,3,1,light);px(X,v-1,1,3,pale)}
     }
   }
   g.restore()
 }
})()
