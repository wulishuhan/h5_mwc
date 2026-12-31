// Late scenery is cosmetic. Only the perimeter and the original obstacle
// anchors participate in collisions. Static pixel work is baked once.
;(()=>{
 const {sin,cos,PI,round:R,abs,min,max}=Math,T=2*PI
 const wood='#743e37',bone='#eddbb5',blood='#6a152a',brass='#c8894c'
 const ink='#090b18',deep='#151424',beam='#572637',red='#ac3035',gold='#cf8843',light='#ffe2a1',slate='#354056',mist='#7797a1'
 const both=fn=>{fn(-1);fn(1)}
 const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
 function brush(g,scene){
   const {p,bar,line,oval,glow}=window.storyBrush(g)
   const c=scene.color
   const prop=(k,x,y,s=1,a=0,t=1)=>{
     g.save();g.translate(R(x),R(y));g.rotate(a);g.scale(s,s)
     window.storyProp(g,{p,bar,line,oval,glow},k,0,0,t,c,5)
     g.restore()
   }
   function cord(x,y,X,Y,sag,col){
     const n=max(1,abs(X-x))
     repeat(n+1,i=>{
       const u=i/n,h=y+(Y-y)*u+sag*4*u*(1-u)
       p(x+i,h,1,3,ink);p(x+i,h,1,1,col)
       if(i%8===0)p(x+i,h,2,2,light)
     })
   }
   function pole(x,y,h,col=red){
     bar(x,y-h,5,h,ink);p(x-3,y-h,7,h-2,beam);p(x-2,y-h,3,h-4,col)
     for(const d of [0,5,h-10,h-4]){
       bar(x,y-h+d,7,4,ink);bar(x,y-h+d,6,2,gold);p(x-5,y-h+d,4,1,light)
     }
   }
   function lamp(x,y,col='#ff7a32'){
     glow(x,y,26,col)
     bar(x,y-12,1,27,ink);bar(x,y-9,5,16,ink)
     bar(x,y-7,6,12,red);bar(x,y-7,4,12,col);bar(x,y-6,2,10,light)
     for(const j of [-9,-4,2,6])bar(x,y+j,5,1,j===6?gold:'#6d2a3099')
     p(x-1,y+8,2,8,red);p(x,y+9,1,5,gold)
   }
   function roof(x,y,w,h,col=slate){
     for(let i=-w;i<=w;i++){
       const u=abs(i)/w,v=R(h*max(0,u-.45)*1.6),a=R(8*u**5)
       const k=y-h+v-a,len=h-v+3
       p(x+i,k-2,1,len+7,ink)
       p(x+i,k,1,len,i%5===0?'#111526':i%5===1?'#566071':col)
       p(x+i,k,1,1,mist);p(x+i,y-a,1,2,deep)
       p(x+i,y-a+3,1,1,gold)
       if(i%6===0)p(x+i,y-a-2,2,2,'#87909a')
     }
     bar(x,y-h-3,R(w*.48),3,ink);bar(x,y-h-3,R(w*.48),1,gold)
     both(d=>{bar(x+d*(w-2),y-12,1,6,gold);p(x+d*(w-2),y-14,2,2,light)})
   }
   function house(x,y,w,h,lit=true){
     bar(x,y-h,w,h,ink);bar(x,y-h,w-3,h-4,beam)
     for(let i=x-w+6;i<x+w-10;i+=12){
       p(i,y-h+3,10,h-10,deep)
       p(i+1,y-h+5,8,h-15,lit?'#9b462c':'#283044')
       for(let j=1;j<9;j+=3)p(i+j,y-h+4,1,h-12,ink)
       for(let j=7;j<h-7;j+=6)p(i,y-h+j,10,1,ink)
     }
     bar(x,y-6,w,2,ink);bar(x,y-5,w,1,gold)
     roof(x,y-h,w+7,12)
   }
   function steps(x,y,w,n){
     repeat(n,i=>{
       bar(x,y+i*4,w+i*4,4,ink);bar(x,y+i*4,w+i*4-1,3,'#463840')
       bar(x,y+i*4,w+i*4-1,1,'#aa7960')
       p(x-12+i*2,y+i*4,1,3,ink)
     })
   }
   function pine(x,y,h,col){
     line(x,y,x+3,y-h,ink,3)
     for(let j=0;j<h*.8;j++){
       const d=R(1+j*.32*(.9+.24*sin(j*.52)))
       bar(x+sin(j*.14)*2,y-h+j,d,2,col)
       if(j%7===0)bar(x-2,y-h+j,d-1,1,'#82ada733')
     }
   }
   function ring(x,y,w,h,col,thick=1){
     for(let j=0;j<360;j++)p(x+w*cos(j*T/360),y+h*sin(j*T/360),thick,thick,col)
   }
   function path(pts,col,w=1){
     for(let i=2;i<pts.length;i+=2)line(pts[i-2],pts[i-1],pts[i],pts[i+1],col,w)
   }
   return {p,bar,line,oval,glow,c,prop,cord,pole,lamp,roof,house,steps,pine,ring,path}
 }
 // Side galleries have separate silhouettes from the combat deck.
 window.hallDepth=function(g,room){
   const {floor:f,scene,kind}=room,{l,r,t,b,venue:v}=f
   const {p,bar,line,cord,pole,lamp,house,roof,pine,prop,glow,c}=brush(g,scene)
   const river=['wharf','bridge'].includes(v.type),forest=['wild','grave'].includes(v.type)
   g.save()
   // Exclude the landings as well as the deck.
   g.beginPath();g.rect(l-80,t-96,f.w+160,f.h+192)
   g.moveTo(...v.points[0]);for(const pt of v.points)g.lineTo(...pt)
   g.closePath();g.clip('evenodd')
   both(d=>{
     const x=d<0?l:r
     const mid=v.top.filter(([u])=>d*(u-240)>90)
     const a=mid[R((mid.length-1)*.5)],y=a[1]-7
     if(river){
       for(let j=0;j<4;j++){
         const u=x-d*(32+j*40)
         house(u,t-17+R(14*sin(j)),17,18,false)
         for(let n=0;n<22;n++)bar(u+3*sin(n),t+n-15,4+n%3,1,'#82e2de27')
       }
       prop('船',a[0],y-9,1.55);pole(a[0]-28,y,44,slate)
       cord(a[0]-24,y-32,a[0]+26,y-23,9,gold)
       lamp(a[0]+12,y-16,'#5dc5d1')
     }else if(forest){
       repeat(20,i=>{
         const u=x-d*i*12
         pine(u,t+60+sin(i*4)*28,62+i%4*14,i%3?'#142331':'#25404a')
       })
       house(a[0],y-8,30,28,false)
       repeat(8,i=>pine(x+d*(14+i*8),t+i*57,58+i%4*20,'#142532'))
       both(s=>prop(scene.props[0],a[0]+s*46,y,1.35))
     }else{
       for(let j=0;j<4;j++)house(x-d*(8+66*j),t-10+13*(j%2),31,30,false)
       house(a[0],y-1,45,38)
       both(s=>{pole(a[0]+41*s,y,38);lamp(a[0]+s*31,y-21)})
       prop(scene.props[d===1?1:0],a[0],y-1,1.08)
       for(let j=t-24;j<b+40;j+=61)house(x+d*42,j,31,48,j%3!==0)
     }
     const k=v.bottom.filter(([u])=>d*(u-240)>92)
     for(let i=0;i<k.length;i++){
       const [u,h]=k[i]
       if(forest)pine(u,h+60,57,'#08131e')
       else if(river){
         prop(i%2?'灯':'船',u,h+51,1.12)
         for(let j=0;j<9;j++)bar(u+sin(j)*6,h+52+j,7+j%3,1,'#7ebfdd55')
       }else house(u,h+99,35,57,false)
     }
     if(room.doors.U!=null){pole(240+61*d,t+4,51);lamp(240+63*d,t-19)}
   })
   if(room.doors.U!=null)roof(240,t-42,83,20)
   g.restore()
 }
 window.hallInlay=function(g,room){
   const {floor:f,scene,kind}=room,{l,r,t,b,venue:v}=f
   const {p,bar,line,oval,ring,path,c}=brush(g,scene)
   g.save();v.clip(g)
   // Inlaid edge stones, vertical cast shadows and scalloped corner joints.
   for(const chain of [v.top,v.bottom]){
     const dir=chain===v.top?1:-1
     for(let j=1;j<chain.length;j++){
       const [a,h]=chain[j-1],[u,z]=chain[j]
       for(let x=a;x<u;x++){
         const y=h+(z-h)*(x-a)/(u-a)
         const shadow=dir===1?20+5*cos(x*.11):10
         p(x,y,1,dir*shadow,'#05071962')
         p(x,y+dir*7,1,dir*3,'#060b1d94')
         p(x,y+dir*10,1,1,'#cf9b645a')
         if(x%14<9)p(x,y+dir*14,1,1,'#e7b56b55')
       }
       if(dir>0)path([a,h,a+24,h+40,a+15,h+39,a-4,h],'#090c1c42',5)
     }
   }
   const pat=({start:0,guard:1,trap:2,elite:3,lamp:4,bless:4,curse:2,armory:1,stash:0,secret:3})[kind]
   const col=c+'46'
   both(s=>{
     const x=240+s*f.w*.26
     if(pat===0){
       for(const q of [-1,1]){line(240+q*43,t,240+q*43,b,'#deb27944',2);line(l,151+q*31,r,151+q*31,col)}
       repeat(4,i=>bar(x,135+i*10,25,1,'#c5a07330'))
     }else if(pat===1||pat===2){
       for(let i=0;i<7;i++){
         const u=240+s*(66+i*29),d=pat===1?0:i%2?26:-26
         path([u-9*s,136+d,u,151+d,u-9*s,166+d],col,2)
         line(u-12,180,u+11,180,'#ce9a643b')
       }
     }else{
       const rad=pat===3?88:54
       ring(240,151,rad+4*s,rad*.62+s*3,col)
       repeat(9,i=>{
         const a=i*T/9
         ring(x+19*cos(a),151+12*sin(a),10,6,col)
       })
     }
     for(let i=0;i<6;i++){
       const u=x+s*(38+i*11),h=151+sin(i*5)*36
       p(u,h,7,2,'#100e1f75');p(u,h+2,4,1,'#deb2794a')
     }
   })
   g.restore()
 }
 // Drifting depth layers, limited to the perimeter. Never paint over actors.
 window.hallAir=function(g,room,time,cx,cy){
   const {floor:f,scene}=room,{l,r,t,b,venue:v}=f
   const {p,bar,glow,line}=window.storyBrush(g)
   const river=v.type==='wharf'||v.type==='bridge'
   const x0=240+(cx||0)*.13
   g.save()
   for(let j=0;j<38;j++){
     const x=l-54+(j*87+time*(river?17:6)+x0+f.w)%(f.w+108)
     const y=t-58+(j*71+R(6*sin(time+j))+f.h)%(f.h+116)
     if(!v.outside(x,y))continue
     if(river){bar(x,y,10+j%18,1,'#97ecff47');bar(x-5,y+3,5,1,'#97ecff35')}
     else{bar(x,y,13+j%18,3,'#b3cbed0b');bar(x+10,y-1,9+j%10,1,'#b3cbed12')}
   }
   for(const s of [-1,1]){
     const x=s<0?l-21:r+21
     for(let j=0;j<4;j++){
       const y=t+((j+1)*f.h/5)+(cy||0)*.15
       if(abs(y-151)<48)continue
       const u=R(x+sin(time*1.1+j)*3)
       line(x,y-39,u,y,ink,2);bar(u,y,6,14,ink);bar(u,y+2,5,10,beam)
       bar(u,y+3,3,7,scene.color);p(u,y+4,1,4,light);glow(u,y+5,17+sin(time*2+j)*3,scene.color)
     }
   }
   g.restore()
 }
 // Painted back walls, floor mosaics and their moving focal points share
 // local coordinates in the 480 x 270 combat view.
 function compose(g,scene,v){
   const id=scene.id
   const {p,bar,line,oval,glow,c,prop,cord,pole,lamp,roof,house,steps,pine,ring,path}=brush(g,scene)
   const actors=[]
   const animate=(k,x,y,s=1,a=0,motion='still')=>actors.push({k,x,y,s,a,motion})
   const row=(k,n,width,y,s=1)=>repeat(n,j=>prop(k,240+width*(j/(n-1)-.5),y,s))
   const flanks=(k,d,y,s=1)=>both(i=>prop(k,240+d*i,y,s))
   const posts=(d,h=54)=>both(s=>pole(240+s*d,52,h))
   const lamps=(d,y)=>both(s=>lamp(240+s*d,y))
   const aisle=v?.top??50
   function panel(x,y,w,h,base){
     bar(x,y-h,w,h,ink);bar(x,y-h+2,w-2,h-4,base)
     both(s=>{p(x+s*(w-5),y-h+4,1,h-8,gold);bar(x,y-(s>0?5:h-4),w-4,1,gold)})
   }
   function drape(x,y,w,h,col){
     for(let j=-w;j<=w;j++){
       const len=R(h-11*(j/w)**2+3*sin(j*.24))
       p(x+j,y,1,len,j%7===0?ink:j%7===1?red:col)
       p(x+j,y+len,1,2,gold)
       if(j%5===0)p(x+j,y+len+2,1,4,gold)
     }
   }
   function cabinets(x,y,w,n){
     panel(x,y,w,n*15+5,deep)
     for(let i=0;i<n;i++){
       for(let j=0;j<(w-5)*.5;j++){
         const X=x-w+6+j*4,Y=y-6-15*i
         p(X,Y-10+j%3,3,10-j%3,[slate,'#774338','#9e7955','#5b615b'][(j*7+i)%4])
         p(X,Y-7,2,1,light)
       }
       bar(x,y-6-i*15,w-2,2,beam);bar(x,y-6-i*15,w-2,1,gold)
     }
   }
   function sail(x,y,w,h,side){
     p(x-2,y-h,5,h,ink);p(x,y-h,2,h,gold)
     for(let j=0;j<h-6;j++){
       const u=R(5*sin(j*.12)),n=R(w*(.68+.32*sin(j*PI/h)))
       p(x+u,y-h+j,n*side,1,j%9===0?'#553444':j%9===1?'#b48463':'#845849')
     }
   }
   function arch(x,y,w){
     both(s=>pole(x+s*(w-7),y,34))
     roof(x,y-33,w+7,16)
     steps(x,y-3,w-9,3)
   }
   function ridge(x,y,w,h,col){
     repeat(w*2,i=>{
       const z=R(h*(1-abs(i-w)/w)+3*sin(i*.28)+2*cos(i*.62))
       p(x-w+i,y-z,1,z,col)
       if(z>h*.62)p(x-w+i,y-z,1,R(z*.23),mist)
     })
   }
   function wave(x,y,w,col){
     for(let i=-w;i<=w;i++)p(x+i,y+sin(i*.12)*3+sin(i*.034)*4,1,2,col)
   }
   // Underfoot motifs stay dimmer than live tells.
   g.save();v.clip(g)
   p(0,0,480,270,'#080c1c2c')
   repeat(12,i=>{p(0,aisle+i*3,480,3,'#090e1d'+(64-5*i).toString(16).padStart(2,'0'))})
   const etch=c+'55'
   const sideFloor=(fn)=>both(s=>fn(240+s*146,s))
   const carpet=(w,col)=>{
     bar(240,50,w,205,col+'66')
     both(s=>{p(240+s*w,50,2,205,'#dd975f70')
       repeat(21,j=>bar(240+(w-6)*s,51+j*10,2,3,'#eacf714f'))})
   }
   const dial=(x,y,r,n)=>{
     ring(x,y,r,r*.65,etch,2);ring(x,y,r-7,r*.65-5,etch)
     repeat(n,i=>{const a=i*T/n
       line(x+cos(a)*(r-12),y+sin(a)*(r-12)*.65,x+cos(a)*r,y+sin(a)*r*.65,etch,2)
     })
   }
   const strip=(x,y,w,h)=>{
     p(x,y,w,h,'#d7b48332')
     for(let i=7;i<w-3;i+=8)for(let j=5;j<h-5;j+=7)if((i+j)%4)p(x+i,y+j,3,5,'#170f22a6')
     p(x+w-14,y+h-18,9,9,'#b6303966')
   }
   switch(id){
     case 0:carpet(38,beam);sideFloor((x)=>{repeat(5,i=>strip(x-18+i*8,80+29*i,12,22))});break
     case 1:both(s=>{wave(240,150+s*56,228,'#70ceeb46');line(20,150+s*65,454,150+s*65,'#b2966877',3)})
       repeat(10,i=>p(i*50,85,2,132,'#12132261'));break
     case 2:repeat(16,i=>strip(40+i*26,95+sin(i*3)*37,18,32));break
     case 3:repeat(21,i=>line(20+i*24,50,i*25-24,250,'#02162061',3+i%4));break
     case 4:repeat(5,i=>{dial(72+i*84,151,40,12);bar(72+i*84,143,8,16,ink+'70')});break
     case 5:sideFloor((x)=>{bar(x,56,55,195,'#42163866');dial(x,144,44,8)});break
     case 6:repeat(10,i=>path([240,150,240+76*cos(i*.628),150+56*sin(i*.628),240+260*cos(i*.628+.21),150+160*sin(i*.628+.21)],etch));break
     case 7:dial(240,151,121,13);dial(240,151,73,13);break
     case 8:oval(240,144,85,60,ink+'95');repeat(22,i=>line(240+sin(i*2)*78,144+cos(i*2)*55,240+sin(i*2)*230,145+cos(i*2)*125,'#09071277',5));break
     case 9:sideFloor((x,s)=>repeat(7,i=>path([x,246,x-i*s*14,179+i*6,x-s*88,86,240,139],i%2?etch:ink+'7f',2)));break
     case 10:carpet(61,'#9f1f30');repeat(9,i=>line(240,220,240+48*(i-4),66,'#dbd6ea39',2));break
     case 11:dial(240,151,84,8);oval(240,151,55,30,ink+'68');sideFloor((x)=>dial(x,151,29,4));break
     case 12:repeat(20,i=>{const x=i*24;both(s=>oval(x,151+s*14+35*sin(i*.29),5,3,'#170e1caa'))});break
     case 13:repeat(12,i=>ring(225+sin(i)*27,150,42+i*15,15+i*8,'#d2a15630'));break
     case 14:repeat(13,i=>wave(240,73+i*13,224,i%3?'#007c9b50':'#66bbb843'));break
     case 15:both(s=>{bar(240,151+s*51,164,2,etch);repeat(7,i=>p(90+i*50,151,1,50*s,etch))});break
     case 16:dial(240,151,116,60);path([185,97,240,151,337,109],etch,5);break
     case 17:oval(240,151,100,76,'#be502540');oval(222,142,92,68,ink+'a2');break
     case 18:repeat(6,i=>path([i*83,67,54+i*70,132,31+i*75,138,60+i*74,239],etch,2));break
     case 19:repeat(24,i=>ring(35+i*18,151+53*sin(i*.29),21,14,etch));break
     case 20:carpet(73,'#bb152c');repeat(95,i=>p(145+i*79%192,68+i*37%164,4,2,'#f27d725e'));break
     case 21:repeat(4,i=>sideFloor((x,s)=>dial(x-s*54,90+i*44,29,8)));break
     case 22:repeat(7,i=>{p(28+i*63,69,54,100,'#d5a84a16');bar(55+i*63,72,17,4,etch)});break
     case 23:repeat(6,i=>path([i*84,55,42+i*84,153,i*84,245],etch));break
     case 24:repeat(5,i=>repeat(3,j=>{p(67+76*i,91+j*47,34,35,ink+'45');bar(84+i*76,100+47*j,7,2,etch)}));break
     case 25:repeat(9,i=>path([240,184,240+182*cos(PI*i/8),184-104*sin(PI*i/8)],'#ffb95738',2));break
     case 26:both(s=>{line(13,151+s*44,467,151+s*44,etch,2);repeat(8,i=>p(44+i*56,151+s*28,3,7,etch))});break
     case 27:sideFloor((x)=>strip(x-26,68,53,166));break
     case 28:repeat(3,i=>{dial(112+i*128,151,57,8);line(112+i*128,96,112+i*128,220,etch)});break
     case 29:sideFloor((x)=>dial(x,132,59,20));line(81,186,394,116,etch,3);break
     case 30:repeat(12,i=>dial(240+cos(i*PI/6)*128,151+sin(i*PI/6)*66,28,4));break
     case 31:repeat(5,i=>path([i*90,107,46+i*90,162,i*90+89,107],etch,2));break
     case 32:repeat(60,i=>oval(15+i*97%453,56+i*59%181,11+i%7,3,'#def3ff29'));break
     case 33:repeat(13,i=>path([240,68,240+80*cos(i),140+sin(i*4)*36,25+i*36,244],'#12231684',4));break
     case 34:oval(240,145,68,47,'#ffe8993b');oval(253,136,59,44,'#0a1530a3');repeat(6,i=>wave(240,116+i*11,198,etch));break
     case 35:repeat(15,i=>line(43+i*27,50,424-i*26,246,'#e22a533c'));carpet(35,'#961536');break
     case 36:strip(142,55,192,191);path([172,207,247,139,220,157,309,101],'#801e2a99',4);break
     case 37:both(s=>path([45,168,151,151+s*70,256,156,350,151+s*46,436,153],etch,2));break
     case 38:repeat(9,i=>{const x=42+i*49;bar(x,58,8,60+37*cos(i),'#a8273849');oval(x,118+37*cos(i),16,6,'#a8273849')});break
     case 39:both(s=>{line(8,150+s*45,470,150+s*45,ink+'80',9);repeat(12,i=>ring(20+i*39,150+s*18+sin(i)*9,6,5,etch))});break
     case 40:repeat(6,i=>sideFloor(x=>ring(x,151,25+i*21,12+i*12,etch)));break
     case 41:repeat(6,i=>oval(110+i*52,110-22*sin(i*.67),18,27,'#b6a37247'));oval(240,174,91,49,'#995e473b');break
     case 42:repeat(3,i=>path([20,151+i*6,154,151+i*6,195,111+i*6,222,183+i*6,253,135+i*6,282,151+i*6,460,151+i*6],etch));break
     case 43:repeat(7,i=>path([232,219,89+i*48,64,240,104],ink+'55',4));break
     case 44:repeat(17,i=>path([50+i*23,92,30+i*23,119,50+i*23,202,67+i*23,213],'#d2c5924a',4));break
     case 45:repeat(5,i=>{bar(80+i*80,99,19,113,ink+'4e');bar(80+i*80,105,13,4,etch)});break
     case 46:sideFloor((x,s)=>repeat(4,i=>line(x+s*52,57+i*17,x-s*108,242-i*13,ink+'7a',4)));break
     case 47:repeat(8,i=>{const x=240+cos(i*PI/4)*124,y=151+sin(i*PI/4)*54;ring(x,y,26,12,etch);oval(x,y,7,8,ink+'66')});break
     case 48:repeat(3,i=>{bar(240,94+i*57,226,6,ink+'88');bar(240,96+i*57,226,1,etch)});break
     case 49:both(d=>strip(240+d*83-47,70,94,161));path([113,196,192,158,166,189,347,115],'#cd32316b',4);break
   }
   g.restore()
   // Surround the apron with masonry, leaving the approaches clear.
   if(v.points){
     repeat(4,j=>{
       const s=j%2?1:-1,d=j>1?1:-1
       const x=240+227*s,y=d>0?253:50,n=v.cuts[j]
       for(let i=-13;i<n;i++){
         const h=n-i
         p(x-s*i,y,1,d>0?-h:h,ink)
         p(x-s*i,y-d*h,1,-d*3,slate)
         p(x-s*i,y-d*h,1,1,gold)
         if(i%7===0)p(x-s*i,y-d*h,3,3,light)
       }
     })
   }
   const north=v.north||0,south=v.south||0
   const cap= (x,y,k,s=1)=>{steps(x,y-4,17,2);prop(k,x,y-5,s)}
   const sun=(x,y,r,col)=>{glow(x,y,r*2,col);oval(x,y,r,r,col)}
   const trees=(n,h)=>repeat(n,i=>pine(i*480/(n-1),51,22+h*(.5+.5*cos(i*3.41)),i%2?'#132032':'#192337'))
   const scroll=(x,y,w,h)=>{
     bar(x,y-h,w,h,'#c7a97a')
     both(s=>bar(x,y-h/2+s*h/2,w+4,3,wood))
     for(let i=-w+6;i<w-3;i+=6)for(let j=6;j<h-6;j+=5)if((i*j)%7)p(x+i,y-j,2,3,'#482f37')
     p(x+w-8,y-10,5,5,red)
   }
   switch(id){
     case 0:
       both(s=>{house(240+s*135,52,69,31);pole(240+s*48,54,48)})
       panel(240,48,43,45,beam)
       repeat(7,j=>{p(204+j*12,7,1,37,ink);repeat(3,i=>p(207+j*12,12+i*11,3,3,gold))})
       arch(240,54,58);animate('环',240,51,1.1);lamps(64,35);break
     case 1:
       both(s=>{
         const x=240+s*153
         sail(x,70,34,63,s);cord(x-51,47,x+45,30,16,brass)
         bar(x,65,68,5,wood);bar(x,65,68,1,gold)
         animate('船',x-s*40,51,.92,0,'float')
       })
       sun(240,22,18,'#9dd6d8');break
     case 2:
       repeat(6,i=>house(40+80*i,45,36,27,i%2))
       cord(0,12,480,16,20,red);repeat(13,i=>prop('纸',24+36*i,58,.76,i%2?.12:-.12))
       animate('纸',240,55,1.65);lamps(101,43);break
     case 3:
       trees(22,42)
       repeat(31,i=>{const x=i*16;line(x,54,x+13,-5,i%2?'#294338':'#142821',5)
         repeat(4,j=>p(x+3*j,47-j*13,6,2,'#658062'))})
       both(s=>{prop('竹',240+s*115,57,1.9);animate('人',240+s*61,48,1.25,0,'sway')});break
     case 4:
       repeat(13,i=>{const x=18+i*37;house(x,52,17,24,i!==6);lamp(x,29,i===6?'#58d6bf':'#ec6930')})
       arch(240,56,34);animate('秤',240,54,1.25);break
     case 5:
       repeat(5,i=>{const x=53+i*94;panel(x,54,46,58,'#3e263e');prop('床',x,51,1.6)
         both(s=>drape(x+s*32,0,12,49,'#773855'))})
       animate('眼',240,42,1.54);break
     case 6:
       repeat(7,j=>{const x=30+j*70;panel(x,52,25,50,'#1f4351')
         line(x-18,27,x+4,6,'#8fbcc1',2);prop('镜',x,50,1.18)})
       animate('面',240,53,1.12,0,'float');break
     case 7:
       posts(102);bar(240,8,128,7,wood);bar(240,8,128,1,gold)
       both(s=>{cord(240+s*101-44,6,240+s*101+43,6,20,gold);prop('钟',240+s*100,51,1.16)})
       animate('钟',240,62,1.85,0,'sway')
       line(267,35,343,22,wood,8);line(267,35,343,22,gold);break
     case 8:
       sun(240,14,36,'#f64a2b');oval(233,8,34,34,ink)
       repeat(19,i=>{const x=i*26;oval(x,36,6,7,ink);bar(x,41,7,13,ink);p(x-2,36,4,1,c)})
       break
     case 9:
       repeat(6,j=>ridge(42+j*78,68,70,48+13*sin(j*2),j%2?'#3b3444':'#473742'))
       flanks('碑',149,70,1.4);animate('眼',240,48,1.74);break
     case 10:
       trees(20,34);both(s=>{ridge(240+s*137,52,106,48,'#34435e');prop('烛',240+83*s,55,1.2)})
       arch(240,53,52);drape(240,0,33,15,blood);animate('轿',240,55,1.31)
       repeat(7,i=>bar(240,56+4*i,42+4*i,3,'#a1bed840'));break
     case 11:
       panel(240,54,89,59,deep);posts(85);bar(240,3,87,5,wood)
       repeat(11,i=>{const x=164+i*15;line(x,6,x,19+i%3*6,gold);ring(x,25+i%3*6,5,5,gold,2)})
       animate('井',240,60,1.57);lamps(97,39);break
     case 12:
       ridge(60,53,142,62,'#253643');ridge(390,52,136,52,'#343446')
       both(s=>{pole(240+s*140,57,50);prop('马',240+s*103,57,1.26)})
       repeat(3,j=>cord(100,7+j*6,380,11+j*4,23-j*3,red))
       animate('绳',240,55,1.5);break
     case 13:
       repeat(9,i=>house(22+i*55,43+sin(i)*14,23,30,false))
       repeat(15,i=>wave(240,39+i,240,i%3?'#735139':'#bc8045'))
       flanks('门',170,54,1.2);break
     case 14:
       both(s=>{house(240+s*178,70,45,37);prop('柜',240+s*202,65)})
       cord(5,5,475,5,13,gold)
       repeat(13,i=>prop('信',24+i*36,33+10*sin(PI*i/12),.75))
       animate('船',240,40,1.15,0,'float');break
     case 15:
       both(s=>{const x=240+154*s;house(x,67,48,36,false);panel(x,65,17,35,'#327080')
         prop('镜',x,68,1.3);g.save();g.translate(x,234);g.scale(1,-.68);g.globalAlpha=.38;house(0,0,48,36,false);g.restore()})
       sun(240,18,17,'#bae7e5');break
     case 16:
       panel(240,48,81,51,deep)
       repeat(12,i=>prop('掌',240+65*cos(i*T/12),42+14*sin(i*T/12),.85,i*T/12))
       animate('钟',240,53,1.39);posts(82);break
     case 17:
       sun(240,18,31,'#f4873b')
       both(s=>{repeat(7,i=>ridge(240+s*(46+i*30),53,17,20+22*cos(i*3),'#392334'))
         line(240+s*20,30,240+s*62,-10,ink,13)})
       break
     case 18:
       repeat(11,j=>ridge(j*48,55,42,30+18*cos(j*3),'#172435'))
       repeat(6,i=>{const x=26+i*85;path([x,0,x-14,18,x-6,17,x-22,43],'#91d9ee',2)})
       flanks('骨',138,55,1.45);animate('眼',240,47,1.56);break
     case 19:
       both(s=>{const x=240+s*112;house(x,54,69,38,false)
         path([x,48,240+s*61,25,240+s*103,1],gold,5);line(240+s*72,33,240+s*34,5,gold,3)})
       path([237,0,259,18,228,32,244,52],c,5);glow(240,25,58,c);break
     case 20:
       both(s=>{const x=240+s*153;drape(x,0,81,46,blood);pole(x+s*42,71,68)
         prop('轿',x,70,1.43);animate('人',x-s*38,65,1.18)})
       cord(18,4,462,4,25,red);lamps(57,30);break
     case 21:
       both(s=>{house(240+s*185,69,45,48);repeat(4,i=>prop('椅',240+s*(143+i*26),71,.9))
         bar(240+s*182,65,48,8,red);prop('烛',240+s*185,63)})
       animate('椅',240,46,1.66);lamps(49,26);break
     case 22:
       repeat(7,j=>{const x=36+j*68;panel(x,48,30,47,beam);prop('门',x,49,1.35);if(j!==6)lamp(x+23,25)})
       animate('灯',444,59,1.32,0,'sway');break
     case 23:
       repeat(8,i=>{const x=i*62;path([x,42,x+27,5,x+60,42,x,42],bone,2)
         path([x,42,x+27,24,x+60,42],red,2)})
       flanks('马',74,58,1.64);row('纸',5,190,57,.89);break
     case 24:
       repeat(12,i=>{const x=15+i*41;prop('碑',x,39,1.15);prop('盔',x+12,50,.76)})
       both(s=>{const x=240+s*168;steps(x,58,42,4);animate('旗',x,58,1.65,0,'sway')});break
     case 25:
       roof(240,14,212,17)
       both(s=>{const x=240+s*199;drape(x,10,30,45,blood);lamp(x,43);prop('面',x,51)})
       repeat(7,i=>prop('面',120+i*40,33+11*sin(i*.53),.7))
       animate('衣',240,51,1.12,0,'sway');break
     case 26:
       both(s=>{const x=240+s*184;pole(x,88,67,slate);lamp(x,33,'#f58249')})
       both(s=>cord(56,38+s*6,424,38+s*6,32,gold))
       repeat(9,i=>{const x=80+i*40;line(x,52+sin(i*.39)*16,x,84,wood)})
       animate('绳',240,78,1.1,0,'sway');sun(320,21,14,'#b9cad2');break
     case 27:
       repeat(9,i=>{const x=36+i*51;scroll(x,50,19,47);prop('面',x,45,.93)})
       animate('面',240,60,1.8,0,'float');break
     case 28:
       arch(240,53,98);flanks('佛',63,51,1.22);cap(240,57,'佛',1.55)
       repeat(3,i=>{const x=213+27*i;line(x,54,x,31,blood,2);glow(x,31,11,'#ff7535')})
       lamps(118,37);break
     case 29:
       both(s=>{const x=240+s*158;house(x,64,58,34);drape(x,23,57,17,blood)
         repeat(3,i=>prop('秤',x-34+i*34,68,1.05))})
       animate('秤',240,51,1.51,0,'sway');break
     case 30:
       both(s=>{const x=240+s*165;bar(x,14,70,55,deep)
         repeat(6,i=>{bar(x-58+i*23,19,7,49,'#163857');p(x-60+i*23,20,2,47,'#5396a9')})
         bar(x,15,71,7,wood);prop('井',x,67,1.55)})
       animate('鼓',240,47,1.42);break
     case 31:
       repeat(9,i=>{const x=36+51*i;panel(x,51,24,49,wood);prop('信',x,48,.95)})
       both(s=>{cabinets(240+s*177,73,48,2);prop('灯',240+s*171,63,1.12)})
       break
     case 32:
       repeat(9,i=>ridge(i*61,54,69,30+13*cos(i),'#687080'))
       row('雪',7,416,57,1.12);animate('炉',240,57,1.58);break
     case 33:
       trees(28,55)
       both(s=>{const x=240+s*114
         path([x,56,x+12*s,17,240+s*46,7,240,16],'#201420',17)
         path([x,56,x+12*s,17,240+s*46,7,240,16],'#655040',4)
         prop('树',x,57,1.7);line(240+s*15,8,240+s*12,39,gold,2)})
       animate('床',240,48,1.07,0,'sway');break
     case 34:
       sun(240,19,23,'#ffda96');oval(251,12,21,20,deep)
       both(s=>{repeat(4,i=>{const x=240+s*(95+i*37);prop('灯',x,61+sin(i)*8,.76);glow(x,53,21,'#ff9043')})
         animate('船',240+s*144,65,1.46,0,'float')});break
     case 35:
       panel(240,52,166,56,'#341327')
       repeat(37,i=>{const x=80+i*9;line(x,9,240+(x-240)*.63,55,i%3?red:gold)})
       posts(158);bar(240,9,166,6,wood);bar(240,9,166,1,gold)
       both(s=>{prop('针',240+s*115,53,1.48);drape(240+s*187,0,28,41,blood)})
       animate('衣',240,63,1.7,0,'sway');lamps(155,33);break
     case 36:
       both(s=>{cabinets(240+s*181,67,56,4);cabinets(240+s*58,42,53,3)})
       scroll(240,47,40,47);animate('书',240,51,1.32);break
     case 37:
       repeat(6,i=>{const x=38+i*79,y=33+sin(i*2)*11;house(x,y,31,27,false)
         both(s=>line(x+s*18,y,x+s*23,62,'#6e5967',2))})
       flanks('床',160,68,1.38);animate('屋',240,47,1.1,0,'float');break
     case 38:
       repeat(15,i=>{const x=16+i*32;const h=15+R(22*(1+sin(i*1.7))*.5)
         bar(x,52-h,6,h,red);p(x-4,52-h,2,h,wood);glow(x,50-h,18,'#fa5b25')
         oval(x,47-h,2,5,light)})
       both(s=>drape(240+s*181,0,34,25,blood));animate('烛',240,57,1.45);break
     case 39:
       repeat(17,i=>{const x=i*30;p(x,22,29,31,'#282733');p(x,14,21,11,slate);p(x,14,21,2,mist)})
       arch(240,51,49);flanks('旗',121,52,1.42);flanks('盔',174,54,1.22)
       animate('马',240,53,1.21);break
     case 40:
       repeat(7,i=>{const x=39+i*67;ridge(x,51,46,61,slate);prop('洞',x,47,1.31)})
       cord(30,17,450,17,9,gold);animate('铃',240,54,1.24,0,'sway');break
     case 41:
       repeat(6,i=>{const x=52+i*74;ridge(x,53,61,52-abs(i-2)*6,'#43425b');prop('碑',x,53,.7)})
       animate('掌',240,58,1.55);break
     case 42:
       repeat(11,i=>{const x=20+44*i;panel(x,54,24,44,beam);prop('鼓',x,50,i%2?1.1:.8)})
       animate('心',240,57,1.7);break
     case 43:
       g.save();g.translate(0,57);g.scale(1,-1);house(240,53,116,33,false);flanks('佛',81,55,1.15);g.restore()
       both(s=>{cord(240+s*165-39,7,240+s*165+39,7,19,gold);animate('香',240+s*164,22,1,PI)})
       animate('佛',240,9,1.31,PI);break
     case 44:
       both(s=>{const x=240+s*155
         repeat(7,i=>{const u=x+(i-3)*18;line(u,67,u+14*s,28,bone,4);oval(u+14*s,28,4,5,bone)})
         cord(x-68,40,x+68,40,11,gold);prop('船',x,67,1.64)})
       animate('骨',240,44,1.32,0,'float');break
     case 45:
       repeat(13,i=>prop('棺',26+i*36,42,.91,i%2?.11:-.11))
       both(s=>{prop('棺',240+s*151,68,1.68,.12*s);pole(240+s*199,68,56)})
       cord(41,18,439,18,23,red);break
     case 46:
       cord(4,0,476,0,19,gold)
       repeat(11,i=>{const x=20+i*44;prop('铃',x,36+15*sin(i*.31),.86);line(x,38,x+6,54,red)})
       animate('剪',240,59,1.34,0,'sway');break
     case 47:
       repeat(11,i=>{const x=26+i*43;oval(x,29,22,16,deep);prop('眼',x,44,1)})
       flanks('井',168,67,1.25);animate('眼',240,55,1.85);break
     case 48:
       repeat(3,i=>{const x=240+(i-1)*131;arch(x,49,59);panel(x,51,37,37,blood);prop('门',x,51,1.16)})
       animate('环',240,55,1.14);lamps(197,24);break
     case 49:
       both(s=>{cabinets(240+s*178,76,55,5);scroll(240+s*74,43,26,44)})
       steps(240,38,43,4);panel(240,40,63,16,wood);bar(240,21,66,4,gold)
       flanks('烛',43,24,.83);animate('卷',240,44,1.38);break
   }
   // Seam shadows and a near lip frame the lower edge without hiding a fighter.
   const bottom=v.bottom??253
   if(!v.scripted)both(s=>{
     const x=240+s*(125+south*.5),w=R(101-south*.5)
     bar(x,bottom+2,w,10,ink);bar(x,bottom+3,w,2,wood)
     for(let j=-w+4;j<w;j+=16){p(x+j,bottom+4,10,3,slate);p(x+j,bottom+3,6,1,gold)}
     if(v.points){
       if([3,9,12,18,32,33,40,41].includes(id))pine(240+s*216,284,54,deep)
       else roof(240+s*174,274,62,11)
     }
   })
   return actors
 }
 let lastArt
 window.bossScenery=function(g,scene,v,t){
   let art=lastArt?.scene===scene?lastArt:null
   if(!art){
     const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270
     const actors=compose(canvas.getContext('2d'),scene,v)
     lastArt=art={scene,canvas,actors}
   }
   g.drawImage(art.canvas,0,0)
   const {prop,glow,p}=brush(g,scene)
   for(const {k,x,y,s,a,motion} of art.actors){
     const wave=sin(t*1.6+x*.3)
     const u=motion==='sway'?wave*3:0,h=motion==='float'?wave*4:0
     glow(x+u,y-12,21+3*wave,scene.color)
     prop(k,x+u,y+h,s,a+u*.027,t)
   }
   if(v.type==='wharf')for(let j=0;j<26;j++){
     const x=20+(j*71+t*11)%440,y=236+(j*37)%32
     if(v.outside(x,y,-8))p(x,y,7+5*sin(j+t),1,'#b4dcec5e')
   }
 }
})()
