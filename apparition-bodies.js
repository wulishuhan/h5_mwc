// Case silhouettes. Local origin is 21 pixels above the contact shadow.
// Winding up spreads joints, the impact snaps them through the target.
;(()=>{
const {sin:S,cos:C,abs:A,round:R,PI,max,min}=Math
const ink='#100b1b',night='#24182f',red='#ab1735',scarlet='#ff4851',gold='#f9b552',ivory='#fff0c8',bronze='#9e5737',jade='#337576',slate='#53526b',paper='#d7bc98'
function apparition(g,a,t,w,z,brush){
 const {id,color:c}=a.formArt,{p,oval:o,line:l,rod:r,box:b}=brush
 const d=S(t*4),stride=a.moving?S((a.walk||t*60)*.16):d*.15
 const awaken=a.rage?max(0,1-(a.shift||0)/.48):0
 const v=w-z,q=w+z,light=a.rage?scarlet:c
 const both=fn=>{fn(-1);fn(1)}
 function at(x,y,h,fn){
   g.save();g.translate(R(x),R(y));g.rotate(h);fn();g.restore()
 }
 function gem(x,y,u,h,col){
   o(x,y,u+1,h+1,ink);o(x,y,u,h,col);o(x-u*.22,y-h*.35,u*.68,h*.47,col===night?slate:col===red?scarlet:gold)
 }
 function eye(x,y,u=5){
   const h=max(1,R(u*(.4+.26*w+.12*d)))
   o(x,y,u+1,h+1,ink);o(x,y,u,h,ivory);o(x+1,y,h,h,light)
   p(x,y-h,2,2*h+1,ink);p(x,y-h,1,2,'white')
 }
 function ring(x,y,u,col=gold){
   o(x,y,u+1,u+1,ink);o(x,y,u,u,col);o(x,y,u-2,u-2,night)
   l(x-u*.84,y-u*.44,x-u*.43,y-u*.84,1,ivory)
   l(x+u*.32,y+u*.91,x+u*.8,y+u*.56,1,bronze)
   p(x-1,y-u,3,2,ivory)
 }
 function mask(x,y,col=ivory){
   o(x,y,7,8,ink);o(x,y,6,7,col)
   l(x-5,y-4,x-3,y-6,1,ivory);l(x+5,y+2,x+3,y+5,1,bronze)
   p(x-1,y+1,2,2,paper)
   both(s=>{l(x+s*2,y,x+s*5,y-2,2,ink);p(x+s*4-1,y+2,2,2,red)})
   p(x-2,y+4,5,1,ink);p(x-1,y-5,3,3,red)
 }
 function jaws(x,y,u,h){
   o(x,y,u+1,h+1,ink);o(x,y+1,u-2,h-2,red);o(x,y,u-3,h-3,ink)
   for(let j=-u+3;j<=u-3;j+=4)both(s=>{
     const k=y+s*(h-1-R(j*j/(u*2)))
     l(x+j,k,x+j,k-s*(2+(A(j)%3)),2,ivory)
   })
 }
 function ribbon(x,y,dx,dy,col,n=3){
   for(let i=0;i<=16;i++){
     const f=i/16
     p(x+dx*f+S(t*5+i*.45)*4*f,y+dy*f,n,2,col)
   }
 }
 function talisman(x,y,h=11){
   b(x-3,y,7,h,ivory);p(x-2,y+2,5,2,red);p(x,y+3,1,h-4,red);p(x-1,y+h-4,3,2,red)
 }
 function flame(x,y,size=10){
   for(let j=0;j<size;j++)p(x-4+S(t*7+j*.45)*j*.25+j*3/size,y-j,8-j*6/size,2,j<size*.4?ivory:c)
 }
 function joint(x,y,X,Y,u,U,col,n=3){
   r(x,y,X,Y,n,col);r(X,Y,u,U,n,col)
   if(n>=3){l(x,y-1,X,Y-1,1,col===slate?paper:gold);l(X,Y,u,U,1,col===bronze?gold:ivory)}
   o(X,Y,2,2,bronze);p(X-1,Y-1,2,2,gold);p(X-1,Y-1,1,1,ivory)
 }
 function fingers(x,y,h,n=5,col=ivory){
   at(x,y,h,()=>{
     for(let j=0;j<n;j++){
       const i=j-(n-1)/2
       r(i*2,0,i*(3+w),-9+A(i)*2,1,col)
     }
     o(0,1,5,4,ink);o(0,1,4,3,col);p(-1,0,3,2,red)
   })
 }
 function wheel(x,y,u,h){
   ring(x,y,u)
   for(let j=0;j<8;j++){
     const k=h+j*PI/4
     l(x,y,x+(u-2)*C(k),y+(u-2)*S(k),2,bronze)
   }
   eye(x,y,u*.46)
 }
 function roof(x,y,u){
   for(let i=-u;i<=u;i++){
     const h=y-R(6*(1-A(i)/u)+max(0,A(i)-u+3))
     p(x+i,h,1,y-h+3,ink);p(x+i,h,1,2,gold);p(x+i,h+2,1,2,red)
   }
   p(x-u,y+2,u*2+1,1,gold)
 }
 function wing(x,y,h,col){
   at(x,y,h,()=>{
     for(let i=0;i<6;i++){
       const end=21-i*2
       r(0,0,end,-14+i*5,4,col);l(2,0,end,-14+i*5,1,i%2?gold:c)
     }
   })
 }
 function smoke(x,y){
   for(let i=0;i<7;i++)ribbon(x+i*3-9,y,(i-3)*3,14+5*S(i+t*3),i%2?night:slate)
 }
 g.translate(R(z*3-w),-21+R(a.stun?5:a.opening?3:0))
 // Additional anatomy unfolds at the destination, after the old body vanishes.
 if(awaken>0)both(s=>{
   g.save();g.scale(s,1)
   const f=awaken*(1+.12*w),x=10+12*f,y=-10+S(t*4+s)*3
   const limb=(u,h,col=bronze)=>joint(3,4,x*.6,y+4,u,h,col,3)
   switch(id){
   case 0:limb(x,y);fingers(x,y,.42);break
   case 1:joint(6,7,18,10,x+4,y,jade);mask(x+4,y,paper);break
   case 2:case 14:wing(6,7,.5+.4*d-.5*w,id===2?red:slate);break
   case 3:limb(x,0,slate);jaws(x,0,7,6+3*w);break
   case 4:for(let j=0;j<5;j++)ring(x-j*2,y-8+j*7,4);break
   case 5:at(10,4,.38*v,()=>{o(x-8,3,9,15,ink);o(x-8,3,8,14,c);o(x-8,2,7,12,night);eye(x-7,2,6);ribbon(x-8,12,5,10,c,2)});break
   case 6:at(x,0,.47+.2*d,()=>{b(-6,-13,12,27,gold);b(-5,-12,10,25,jade);mask(0,0)});break
   case 7:limb(x,y);ring(x,y,7);b(x-7,y+3,15,4,gold);ribbon(x,y+6,3,12,red);break
   case 8:for(let i=0;i<3;i++)at(0,0,i*.75-.7+t*.18,()=>{r(12,0,x+5,1,4,night);eye(x+4,0,4)});break
   case 9:limb(x+3,-6,slate);fingers(x+3,-6,.5,5,paper);break
   case 10:limb(x,y-5,red);mask(x,y-5);ribbon(x,y,3,16,red);break
   case 11:for(let j=0;j<5;j++)ring(x+3*d,y+j*6,4);fingers(x+3*d,y,-.32);break
   case 12:for(let j=0;j<4;j++)joint(0,5,12,j*4-16,x,j*5-22,ivory,2);break
   case 15:limb(x,-4,jade);ribbon(x,-7,5,23,c);mask(x,-6,jade);break
   case 16:for(let i=0;i<3;i++)at(0,0,i*.7-.7,()=>{r(7,0,x+1,0,4,bronze);fingers(x+3,0,1.55,5,ivory)});break
   case 17:limb(x,y);jaws(x,y,8,6+4*w);break
   case 20:b(x-5,-8,11,20,red);roof(x,-10,8);ribbon(x,7,2,12,gold);mask(x,0);break
   case 21:limb(x,y,paper);mask(x,y);ribbon(x,y+3,4,14,ivory);break
   case 22:r(0,-10,x,y-4,2,bronze);gem(x,y,6,9,red);eye(x,y,4);ribbon(x,y+8,2,12,gold);break
   case 23:wing(7,0,-.35-.26*v,paper);mask(x+3,y+3);break
   case 24:r(9,15,x,-20,3,bronze);ribbon(x,-18,2,17,red,6);mask(x,-2,paper);break
   case 25:for(let j=0;j<4;j++)ribbon(5+j*3,-6,11+8*w,22-j*5,j%2?scarlet:ivory,3);break
   case 26:joint(0,3,x,y,x+3,14+3*stride,bronze);fingers(x+3,14,2.4);break
   case 27:at(x,y+4,.35,()=>{b(-6,-14,13,29,paper);mask(0,0);ribbon(0,10,3,11,red)});break
   case 28:limb(x,y);flame(x,y+5,15);fingers(x,y+7,.5,4,gold);break
   case 29:r(0,-4,x,-19,2,gold);r(x,-19,x,y+10,1,gold);jaws(x,y+10,8,6);break
   case 31:wing(9,1,-.3+.4*v,ivory);talisman(x,0);break
   case 32:r(0,0,x,y,2,paper);mask(x,y);ribbon(x,y+6,2,18,ivory);break
   case 33:joint(3,11,x,3,x+3,y-6,bronze,4);fingers(x+3,y-6,.2,5,jade);break
   case 34:ring(x,y+4,9,c);eye(x,y+4);ribbon(x,y+10,3,12,jade);break
   case 36:limb(x,y);fingers(x,y,.52);r(x-4,3,x+3,-19,2,bronze);p(x+2,-24,3,6,red);break
   case 37:b(x-3,-14,7,24,bronze);roof(x,-13,10);talisman(x,-9,15);break
   case 38:limb(x,y,red);mask(x,y);flame(x,y-6,11);ribbon(x,y+4,2,19,red,4);break
   case 40:ring(x-3,0,8);ribbon(x-3,6,2,12,red);eye(x-3,0);break
   case 41:limb(x+3,3,paper);fingers(x+3,3,.55,6,paper);break
   case 42:b(x-5,-10,11,25,slate);roof(x,-10,8);ring(x,2,7);eye(x,2,4);break
   case 43:at(x-6,6,PI,()=>mask(0,0,ivory));break
   case 44:limb(x,y,ivory);mask(x,y,paper);r(x,y-6,x+4,-21,2,ivory);break
   case 45:at(x,0,.52,()=>{b(-5,-16,11,31,bronze);b(-4,-15,9,28,night);talisman(0,-10,17)});break
   case 46:at(0,7,.92+.46*w,()=>{ring(0,0,5);r(0,0,0,-28,3,slate);l(-1,-4,-1,-28,1,ivory)});break
   case 47:for(let j=0;j<3;j++){joint(0,0,x,2,x+3,y+10*j,jade,2);eye(x+3,y+10*j,4)}break
   case 48:limb(x+1,5);fingers(x+1,5,1.56,5,gold);break
   case 49:wing(7,-2,-.35-.3*w,paper);for(let j=0;j<3;j++)talisman(x+j*4-4,y+j*4);break
   }
   g.restore()
 })
 switch(id){
 case 0:{ // A mendicant fused to a split temple door
   both(s=>{
     const x=s*(8+6*w)
     b(x-6,-13,13,31,bronze);p(x-4,-11,9,26,night)
     for(let j=-10;j<16;j+=7)p(x+3*s,j,2,2,gold)
     ring(x,1,4)
   })
   roof(0,-13,19)
   o(0,-3,7,9,ink);o(0,-4,6,7,paper);p(-6,-5,13,3,red)
   for(let i=0;i<9;i++)o(-7+i*2,6+4*S(i*.4),1,1,gold)
   joint(0,5,10,9,17+10*z,2-13*w,red,5)
   fingers(17+10*z,2-13*w,1.4*z)
   break
 }
 case 1:{ // The ferryman and the hull share a spine
   g.translate(0,R(2*d));g.rotate(.065*stride+.2*z)
   for(let j=-25;j<=25;j++){
     const h=R(j*j/73)
     p(j,8-h,1,10-h,bronze);p(j,8-h,1,3,ink);p(j,10-h,1,1,gold)
   }
   both(s=>{r(s*11,7,s*11,-8,2,red);ribbon(s*9,-8,s*3,14,c,2)})
   roof(0,-9,18);mask(0,-1)
   at(10,2,.64+.58*v,()=>{r(0,-23,0,18,2,paper);b(-3,10,7,13,jade)})
   for(let i=0;i<4;i++)p(-21+i*12+d*3,18+i%2,9,1,c)
   break
 }
 case 2:{ // A paper crane, open at the seams
   g.translate(0,R(d*3))
   both(s=>{g.save();g.scale(s,1);wing(2,0,-.4-.66*v+.25*stride,ivory);g.restore()})
   for(let j=0;j<17;j++){p(-12+j*.6,-4+j,25-j*1.32,1,j<7?ivory:paper);p(-j*.4,-4+j,2,1,red)}
   joint(3,0,7,-14,15+9*z,-13+w*4,ivory,4)
   o(15+9*z,-14+w*4,4,4,ivory);p(15+9*z,-15+w*4,3,2,ink)
   l(17+9*z,-12+w*4,25+9*z,-10,2,red)
   both(s=>ribbon(s*4,9,s*5,10,red,2))
   break
 }
 case 3:{ // Footsteps with no owner
   o(0,17,19,3,night)
   for(let i=0;i<6;i++){
     const x=(i-3)*6,h=S(i*2+t*6)
     joint(x,14,x-6,3+5*h,x-1,-4-10*w+5*h,slate,2)
     fingers(x-1,-4-10*w+5*h,.32*h)
   }
   o(2,8,13,7,ink);eye(6,6,7)
   for(let i=0;i<5;i++)p(14+i*2+8*z,13-i,2,4,c)
   break
 }
 case 4:{ // Walking pawn shop
   for(let i=-1;i<=1;i++){
     const x=i*11,y=-7-5*C(i*2+t*3)-w*5
     b(x-5,y,11,15-y,bronze)
     for(let j=0;j<3;j++){p(x-4,y+j*6,9,5,night);p(x-1,y+1+j*6,3,2,gold)}
   }
   both(s=>{wheel(s*11,14,5,t+stride);r(s*14,2,s*(21+5*w),-7+9*z,2,red);ring(s*(21+5*w),-7+9*z,6)})
   jaws(0,4,10,5+4*z);talisman(0,-18-4*w)
   break
 }
 case 5:{ // A sleeping face inside a moth
   g.translate(0,R(d*3))
   both(s=>{g.save();g.scale(s,1)
     at(1,0,-.48*v+.2*stride,()=>{
       for(let j=0;j<2;j++){
         const x=15-j*4,y=-6+j*16
         o(x,y,11-j*3,10-j*2,ink);o(x,y,10-j*3,9-j*2,c)
         o(x,y,8-j*3,8-j*2,night);eye(x,y,6-j*2)
         for(let k=-1;k<=1;k++)p(x+k*4,y+6-2*j,2,2,gold)
       }
     })
     r(0,-5,10,-19,1,gold);g.restore()
   })
   smoke(0,2);mask(0,-3);p(-4,-4,9,1,ink)
   break
 }
 case 6:{ // Broken standing mirror
   both(s=>{
     const x=s*(5+5*w)
     at(x,0,s*(.08+.32*v),()=>{
       b(-6,-16,13,33,gold);p(-5,-15,11,31,jade)
       l(-5,1,4,-10,2,ivory);l(-5,10,4,0,1,ivory)
       eye(0,-1);l(-4,4,2,6,1,ink);l(2,6,-1,15,1,ink)
     })
     for(let j=0;j<3;j++)at(s*(17+4*S(t+j)+z*5),j*12-12,t+j,()=>b(-2,-4,4,9,c))
   })
   r(-10,18,10,18,2,bronze)
   break
 }
 case 7:{ // A bronze bell with a living clapper
   at(0,-14,.25*d+.55*v,()=>{
     ring(0,-2,6);r(0,0,0,28,3,red);gem(0,31,5,5,bronze)
     for(let j=0;j<23;j++){
       const u=R(10+j*j/85)
       p(-u,j,u*2,1,ink);p(-u+1,j,2*u-2,1,bronze)
       p(-u+3,j,3,1,gold);p(u-5,j,4,1,night)
     }
     for(const y of [3,16,21])b(-12-y*.22,y,25+y*.44,2,gold)
     eye(0,10,8)
   })
   break
 }
 case 8:{ // Eclipse dragging silhouettes into the corona
   const h=t*.65+z
   for(let i=0;i<12;i++)at(0,0,h+i*PI/6,()=>{
     const u=18+5*S(i+t)+6*w
     joint(0,0,5,-13,0,-u,i%3?red:slate,2)
     if(i%3===0)fingers(0,-u,-.35,4,slate)
   })
   ring(0,0,15,scarlet);o(0,0,13,13,ink);o(3,-2,10,11,red);o(5,-4,10,10,ink)
   for(let i=0;i<3;i++)eye((i-1)*6,4-A(i-1)*4,3)
   break
 }
 case 9:{ // A horizontal corpse under a breathing ridge
   for(let i=-3;i<=3;i++){
     const h=R(11+15*A(C(i*2))+d*2+7*w)
     for(let j=0;j<h;j++){const u=1+j*.32;p(i*6-u,10-h+j,2*u+1,1,ink);p(i*6-u+1,10-h+j,u,1,slate)}
   }
   for(let j=0;j<4;j++){r(-22,7+j*3,19,7+j*3,3,night);p(-18+j*5,7+j*3,10,1,slate)}
   at(15+z*6,4-d*2,-1.23+z,()=>mask(0,0,paper))
   both(s=>fingers(s*14,15+stride*s*2,s*1.72,5,paper))
   break
 }
 case 10:{ // Fox under a bridal veil
   for(let i=-4;i<=4;i++)at(0,12,i*(.39+.08*w)+.12*S(i+t*4),()=>{
     const h=22+5*C(i+t*3)+z*5
     r(0,0,0,-h,6,red);o(0,-h,4,7,ivory);p(-1,-h,2,5,scarlet)
   })
   o(0,10,12,9,night)
   both(s=>{r(s*3,2,s*9,17+s*stride*2,4,ivory);r(s*5,-5,s*10,-18,5,ivory)})
   o(0,-1,10,9,ivory);o(0,5,5,4,ivory);p(-2,5,4,2,ink)
   both(s=>{l(s*3,1,s*7,-2,2,red);ribbon(s*9,-7,s*3,20,red,4)})
   b(-10,-11,21,6,red);p(-10,-7,21,1,gold);gem(0,-9,3,3,red)
   break
 }
 case 11:{ // A well that reels its debtors back in
   both(s=>{r(s*13,6,s*13,-15,3,bronze);ribbon(s*12,-12,s*4,13,red)})
   r(-18,-13,18,-13,3,gold);wheel(-14,-13,6,t+v*3)
   for(let j=0;j<3;j++)for(let i=0;i<5;i++)b(i*7-17+j%2,4+j*5,6,5,i%2?slate:jade)
   o(0,4,18,5,slate);o(0,3,15,4,ink)
   for(let i=0;i<6;i++)ring(i*2+d*2,-13+i*3,3)
   fingers(6+6*z,-3-12*w,.25+z)
   break
 }
 case 12:{ // Centipede made of running legs
   for(let i=8;i>=0;i--){
     const x=14-i*4,y=-10+i*2+3*S(i*.8+t*6)
     joint(x,y,x+5*S(t*9+i),y+6,x-3+stride*3,y+12,paper,2)
     gem(x,y,4,4,red)
   }
   mask(15,-10+d*2);r(10,-15,-11,-20+w*6,2,gold)
   for(let i=0;i<15;i++)p(-12-i*.6,-20+6*w+i,4-i*.19,2,c)
   break
 }
 case 14:{ // A letter-swallowing raven
   g.translate(0,R(d*3))
   both(s=>{g.save();g.scale(s,1);wing(1,-3,-.6*v+stride*.5,night);g.restore()})
   for(let i=-2;i<=2;i++)r(0,0,i*4,18-A(i)*3,3,slate)
   o(0,1,8,10,night);gem(5,-8,7,6,night);p(6,-10,3,2,scarlet)
   l(9,-7,20+z*5,-4,3,gold)
   at(14+z*5,1,.3*d,()=>{b(-7,-5,14,10,ivory);both(s=>l(s*7,-5,0,0,1,red));p(-2,-1,4,3,red)})
   break
 }
 case 15:{ // Inverted heads on either side of the waterline
   both(s=>at(s*(4+5*w),1,s<0?PI:0,()=>{
     for(let j=-3;j<=3;j++)ribbon(j*3,-11,6*d,18,j%2?night:jade)
     mask(0,-10+3*z,s<0?jade:ivory)
     fingers(11,-4-5*w,.6,4,jade)
   }))
   for(let i=-2;i<=2;i++)p(-17+4*S(i+t*3),i*2,35-A(i)*5,1,i%2?c:ivory)
   break
 }
 case 16:{ // Rotating bronze arms around a reliquary
   for(let j=0;j<10;j++)at(0,0,j*PI/5+t*.36+z*.5,()=>{
     const h=15+4*w+3*S(t*4+j)
     joint(0,0,5,-9,0,-h,bronze);fingers(0,-h,0,5,gold)
   })
   ring(0,0,12);mask(0,0,gold);eye(0,-3,4)
   break
 }
 case 17:{ // A jaw walking on its own teeth
   both(s=>{for(let i=0;i<3;i++)joint(s*11,6,s*(18+i*2),i*4-5,s*(15+i*3),16+stride*s*3,ivory,2)})
   o(0,0,18,15,night);jaws(0,0,17,9+6*w);gem(0,1,6-3*z,6-3*z,red)
   for(let i=-2;i<=2;i++)eye(i*6,-13+A(i),3)
   break
 }
 case 20:{ // The bridal chair carries itself
   for(let i=-3;i<=3;i++){
     const x=i*5+stride*4
     joint(i*4,6,i*5,11,x,17+3*S(i+t*6),red,2)
     p(x-1,16+3*S(i+t*6),4,2,gold)
   }
   g.translate(0,R(2*stride));b(-13,-11,27,22,night);roof(0,-12,19)
   both(s=>{b(s*11-1,-9,3,20,gold);ribbon(s*8,-9,s*w*4,17,red,4)})
   mask(0,0);b(-7,-9,15,13-9*w,red);p(-7,3-9*w,15,1,gold)
   r(-23,10,23,10,2,bronze)
   break
 }
 case 21:{ // A banquet mouth on a hundred-year table
   for(let i=-2;i<=2;i++)joint(i*6,4,i*8,10,i*7+stride*3,17,paper)
   b(-19,0,39,6,red);p(-19,0,39,1,gold)
   o(0,-6,13,12,bronze);both(s=>{o(s*11,-6,5,6,paper);eye(s*5,-10,4)})
   jaws(0,-1,11,6+5*w)
   for(let i=-3;i<=3;i++)r(i*2,5,i*3+2*d,15-A(i)+3*z,1,ivory)
   break
 }
 case 22:{ // A lantern with a room inside
   ring(0,-15,5);g.rotate(.1*stride+.28*v)
   for(let i=-3;i<=3;i++)ribbon(i*3,9,d*4,10-A(i),i%2?red:gold,2)
   o(0,0,15,13,red)
   for(let i=-2;i<=2;i++)o(i*4,0,3,12,scarlet)
   both(s=>b(-10,s*12-1,21,4,bronze))
   b(-5-4*w,-9,11+8*w,19,ink);flame(0,7,12+6*w);eye(0,-3)
   break
 }
 case 23:{ // Accordion-fold parents
   for(let j=-3;j<=3;j++)at(j*(5+2*w),2,j*.12*d,()=>{
     b(-3,-11,7,25,j%2?paper:ivory)
     l(-3,-9,3,3,1,bronze);p(-2,8,4,2,red)
   })
   both(s=>at(s*(9+7*w),-8+s*d*4,s*(.3+z),()=>mask(0,0)))
   eye(0,3,6)
   break
 }
 case 24:{ // The grave general is a mound of buried soldiers
   for(let j=-2;j<=2;j++)at(j*7,7,j*(.22+v*.13),()=>{
     r(0,0,0,-24,2,bronze);r(0,-24,0,-30,2,ivory);ribbon(0,-23,5,9,red)
   })
   for(let j=-2;j<=2;j++)gem(j*7,12-A(j)*2+stride*2,6,6,slate)
   b(-11,-5,23,18,night)
   for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)b(i*5-2,j*5,5,4,j%2?slate:bronze)
   mask(0,-8,paper);roof(0,-14,13)
   break
 }
 case 25:{ // Opera masks suspended by silk and an unfolding fan
   for(let j=-7;j<=7;j++)at(0,11,j*(.12+.1*w)+.12*d,()=>{
     r(0,0,0,-27,4,j%2?red:night);p(-1,-26,2,6,gold)
   })
   both(s=>{ribbon(s*8,1,s*11,17,scarlet,4);at(s*(11+w*5),d*s*4,.4*s,()=>mask(0,0,s>0?jade:red))})
   at(0,-3-6*z,.2*d,()=>{mask(0,0);jaws(0,4,4,3+3*w)})
   break
 }
 case 26:{ // Bridge planks stride on mismatched feet
   for(let i=-2;i<=2;i++){
     const x=i*8,y=R(4*S(t*6+i*2)-A(i)*4)
     joint(x,y,x+4,y+8,x+stride*4,14+y*.5,paper,3)
     r(x+stride*4,14+y*.5,x+stride*4+5,14+y*.5,3,bronze)
     b(x-3,y-5-w*6,7,10+6*w,bronze);p(x-2,y-3-w*6,2,8,gold)
     if(i<2)l(x,y-4,x+8,4*S(t*6+i*2+2)-A(i+1)*4-4,2,red)
   }
   eye(0,-3-w*7,6)
   break
 }
 case 27:{ // A face painted down a hanging skin
   at(-2,0,d*.15,()=>{
     for(let j=-10;j<=10;j++)p(j,-14,1,29+S(j+t*5)*3,paper)
     both(s=>r(-14,s*14,14,s*14,3,bronze))
     mask(0,-2);l(-4,4,3,9,1,red);p(3,9,1,4,red)
   })
   at(16,0,.25+.75*v,()=>{r(0,-17,0,7,3,ink);o(0,9,3,5,ivory);p(-1,11,3,6,red)})
   break
 }
 case 28:{ // A censer with three legs and hungry smoke
   for(let i=-1;i<=1;i++){
     r(i*7,8,i*10+stride*2,17,3,bronze)
     r(i*5,0,i*6,-15,2,red);flame(i*6,-15,6+5*w)
   }
   both(s=>ring(s*15,0,6))
   gem(0,5,14,9,jade);b(-15,-4,31,4,gold)
   jaws(0,6,9,4+3*w)
   break
 }
 case 29:{ // A crooked back vanishes into the balance beam
   at(0,-7,.21*d+.46*v,()=>{
     r(-22,0,22,0,2,gold)
     both(s=>{both(j=>l(s*17,0,s*17+j*6,14,1,paper));o(s*17,14,8,3,bronze);eye(s*17,12,4)})
   })
   smoke(0,4);o(-3,5,9,10,night);mask(1,3,paper);o(-5,-4,5,4,slate)
   r(0,-13,0,-5,2,red)
   break
 }
 case 31:{ // Backward-running postal wheel
   wheel(0,0,15,-t*2-z)
   for(let j=0;j<5;j++)at(0,0,j*PI*.4-t*2-z,()=>{
     b(-6,-18-5*w,13,8,ivory)
     both(s=>l(s*6,-18-5*w,0,-14-5*w,1,bronze));p(-1,-14-5*w,3,3,red)
   })
   break
 }
 case 32:{ // Ash falling upward into a funeral parasol
   g.rotate(.13*d+.24*v)
   r(0,-12,0,16,2,paper)
   for(let j=-4;j<=4;j++){
     const x=j*(4+w),y=-17+A(j)*2
     r(0,-15,x,y+5,4,ivory);l(0,-16,x,y+4,1,bronze)
     ribbon(x,y+4,2*d,12,ivory,2)
     for(let i=0;i<3;i++)p(x+d*3,17-(t*18+i*8+j*7+40)%23,2,3,paper)
   }
   mask(0,1);p(-6,0,13,2,ink)
   break
 }
 case 33:{ // Rocking cradles grow from the root system
   for(let j=-3;j<=3;j++){
     const x=j*6,h=-12-6*C(j*3)-w*4
     joint(0,6,j*3,-4,x,h,bronze,3)
     r(0,7,j*7,17+S(t*6+j)*3,3,bronze)
     if(j%2){
       const u=x+S(t*4+j)*4
       l(x,h,u,h+8,1,gold);gem(u,h+10,4,5,red);p(u-2,h+9,5,2,ink)
     }else{
       for(let k=-1;k<=1;k++){
         const u=x+k*5,y=h-3+A(k)*4
         r(x,h,u,y,2,bronze);o(u,y,4,3,jade);p(u-3,y-2,4,1,c)
         ribbon(u,y+1,k*2,7,night,1)
       }
     }
   }
   for(let i=-2;i<=2;i++)l(i*3,2,i*5,14,1,gold)
   eye(0,3,7);jaws(0,11,5,4+3*z)
   break
 }
 case 34:{ // A moon fished up by its reflection
   g.translate(0,R(d*2))
   both(s=>{
     const h=-6-7*w
     joint(s*6,14,s*18,6,s*14,h,jade,3)
     fingers(s*14,h,-s*.6,4,paper)
     ribbon(s*7,7,s*4,12,c,2)
   })
   o(0,-3,14,14,ink);o(0,-4,13,13,ivory);o(4,-7-w*3,11,11,night)
   eye(4,-6,6)
   for(let i=0;i<4;i++)p(-15+4*S(i+t*4),11+i*2,29-i*3,1,c)
   break
 }
 case 35:{ // Spindle spider. The red seam opens into a second mouth.
   const h=-4-R(4*w-2*z)
   for(let j=0;j<4;j++)both(s=>{
     const swing=S(t*(a.moving?13:4)+j*2+s)*2
     const x=s*(14+j*3+4*w),y=-16+j*7-6*w+swing
     const foot=x+s*(6-j*2+3*z),Y=12+j*2-3*A(swing)
     joint(s*5,h+j*3,x,y,foot,Y,bronze,3)
     l(x,y,foot,Y,1,ivory);l(s*5,h+j*3,x,y,1,scarlet)
     o(x,y,2,2,ink);p(x-1,y-1,2,2,gold)
     l(x,y,0,8,1,red)
   })
   o(0,h,13,14,ink);o(0,h,11,13,red)
   both(s=>{
     const u=s*(5+3*awaken)
     for(let j=0;j<10;j++){
       const x=R(10*Math.sqrt(1-((j-5)/5.5)**2))
       l(s*(2+3*awaken),h-8+j*2,s*(x+2*awaken),h-11+j*2,2,j%3?paper:scarlet)
       p(s*(x-1+2*awaken),h-12+j*2,2,1,ivory)
     }
     r(u,h-10,u+s*(6+5*w),h-19,1,ivory)
     p(u+s*(6+5*w)-1,h-20,3,3,scarlet)
   })
   if(awaken>.28){
     o(0,h,5,11,ink);eye(0,h-5,5);jaws(0,h+3,5,6)
     both(s=>{ribbon(10*s,h-6,s*14,16,scarlet,2);eye(10*s,h-4,3)})
   }else for(let j=-3;j<=3;j++)l(-2,h+j*3,2,h+j*3+2,1,gold)
   o(0,8,9,7,ink);o(0,7,8,5,night)
   both(s=>{
     eye(s*4,7,3);p(s*6,3,2,2,scarlet)
     joint(s*5,11,s*(7+3*w),15,s*2,18+3*z,ivory,2)
   })
   break
 }
 case 36:{ // Brushes growing out of a walking ink stone
   for(let i=-2;i<=2;i++)at(i*3,6,i*.26+.4*v,()=>{
     r(0,0,0,-17,3,bronze);p(-2,-17,5,3,gold);o(0,-19,3,5,ivory)
     p(-1,-25,3,5,ink);p(0,-28-w*5,2,2,red)
   })
   o(0,9,19,9,night);o(0,5,18,6,slate);o(0,4,14,4,ink)
   eye(0,10,7);both(s=>talisman(s*13,8,8))
   break
 }
 case 37:{ // Sleepwalking bed
   both(s=>{
     b(s*17-2,-12,5,21,bronze);gem(s*17,-14,3,3,red)
     joint(s*13,7,s*16+stride*5,12,s*12+stride*6,17-3*s*stride,paper,3)
   })
   for(let j=-13;j<=13;j++)p(j,3,1,-6-5*C(j*.15)-w*5,red)
   at(10,-5-5*w,1.16+z,()=>mask(0,0))
   b(-20,3,41,6,bronze);p(-20,3,41,1,gold);ribbon(-15,4,1,13,red)
   break
 }
 case 38:{ // Melted wax blowing its own flames out
   for(let j=-3;j<=3;j++){
     const h=-8-6*C(j*2)-w*5
     b(j*4-2,h,5,17-h,j%2?red:scarlet)
     p(j*4,h,2,6+3*S(t+j),ivory)
     if(j%2===0)flame(j*4,h,10-6*z)
   }
   at(3+6*z,-1,.22*v,()=>{mask(0,0);o(3,4,2+2*z,2,ink)})
   o(0,16,18,3,red)
   break
 }
 case 39:{ // Rear up on the tell, plant the hooves on the charge.
   const ride=a.fury?.pose?.riding||a.dash
   const gallop=ride?S(t*29):stride
   const lift=R(7*w+2*A(gallop))
   for(let j=0;j<4;j++){
     const front=j%2,x=(front?10:-12)+(j<2?-3:3),k=(j===1||j===2?1:-1)*gallop
     const foot=x+k*10+front*w*7,y=18-6*max(0,k)-front*lift*1.8
     joint(x,3-front*lift,x+k*7+front*w*9,9-6*k-front*lift,foot,y,j<2?night:slate,3)
     b(foot-2,y-1,6,3,ink);p(foot-2,y-2,5,1,gold)
     if(awaken)flame(foot,y,6)
   }
   g.translate(0,-R(lift*.62))
   for(let j=0;j<5;j++)ribbon(-14,j-3,-14+3*S(j),9-j*3,j%2?slate:night)
   o(0,1,19,9,ink);o(-2,-1,16,6,slate)
   for(let i=-3;i<=3;i++){
     b(i*4-2,-2,5,8-A(i),i%2?night:slate)
     p(i*4-2,5-A(i),5,1,gold);p(i*4,0,1,1,ivory)
   }
   const neck=-13-3*w+6*z
   joint(10,0,15,neck,23+3*z,neck+7,night,7)
   l(9,-1,14,neck,2,slate);l(13,neck,23+3*z,neck+6,2,paper)
   for(let i=0;i<5;i++)l(-6,-10+i*2,-22-i*2,-13+i*3+4*S(i*.7+t*7),3,i%2?red:scarlet)
   b(-9,-15,16,15,slate)
   both(s=>{gem(s*7,-12,5,4,night);l(s*7,-10,0,-4,2,gold)})
   for(let i=0;i<3;i++){p(-7,-9+i*4,13,2,night);p(-3,-9+i*4,5,1,paper)}
   b(-5,-17,9,4,ink);flame(-1,-16,6+8*awaken)
   l(13,neck,4,-3,1,bronze)
   for(let i=0;i<4;i++)l(12-i,neck+i*2,8-i,neck+i*2-3,1,scarlet)
   at(15,neck,.48-.2*z,()=>{
     o(2,1,6,5,ink);o(3,1,5,4,slate)
     r(4,1,11,3,5,night);l(5,-1,12,1,2,paper)
     r(-1,-2,-4,-8,2,night);l(-1,-3,-3,-7,1,ivory)
     l(0,-4,4,5,1,gold);l(8,-1,8,5,1,bronze)
     o(11,3,3,2,slate);p(12,2,2,1,ink)
     l(0,0,5,-1,2,ink);p(2,0,4,1,scarlet);p(4,0,1,1,ivory)
   })
   if(awaken){
     for(let i=0;i<5;i++)r(-10,-5-i*2,-10-(10+i*2)*awaken,-9-i*4-w*4,2,i%2?slate:paper)
     r(20,neck+2,26,neck-9,2,gold);l(24,neck-4,30,neck-6,2,ivory)
     for(let i=0;i<4;i++)flame(-12-i*4,-6-i*3,7)
   }
   // Hold the axe above the muzzle throughout the gallop.
   at(5,-9,.76+.40*z-.76*w,()=>{
     r(0,14,0,-28,2,bronze);p(-1,-28,1,40,gold)
     for(let j=0;j<12;j++){
       const u=R(3+4*S(j*.29))
       p(-u,-29+j,u+3,1,slate);p(-u,-29+j,2,1,ivory);p(0,-29+j,2,1,gold);p(1-u,-29+j,1,1,paper)
     }
     p(-3,-19,7,2,red);gem(0,0,3,3,bronze)
   })
   break
 }
 case 40:{ // A tiny bell child sealing its mouth
   g.translate(0,R(2*d))
   both(s=>{ring(s*9,-10,6);ribbon(s*6,6,s*3,10,red)})
   o(0,-2,12,13,ink);o(0,-1,10,11,ivory)
   both(s=>{o(s*5,-4,3,3,ink);p(s*5,-3,1,5,red)})
   jaws(0,5,6,4+4*w)
   both(s=>fingers(s*(3+8*w),6,s*.45,4,paper))
   ring(0,14,4,gold)
   break
 }
 case 41:{ // Six knuckles crawl like a crab
   for(let j=0;j<6;j++){
     const i=j-2.5
     const h=-12-9*w+A(i)*3
     joint(i*3,0,i*(6+2*w),h,i*8,h-6+S(j+t*6)*3+12*z,paper,4)
     p(i*8-1,h-8+S(j+t*6)*3+12*z,3,4,red)
   }
   o(0,5,14,13,ink);o(0,4,13,12,paper);eye(0,3,9)
   both(s=>r(s*7,11,s*14,17+s*stride*3,4,paper))
   break
 }
 case 42:{ // A beating drum inside the city wall
   for(let j=-2;j<=2;j++){
     b(j*8-4,-9,8,25,slate);b(j*8-3,-14,6,6,slate)
     p(j*8-2,-7,4,5,ink)
   }
   const u=12+R(2*S(t*8)+4*w)
   ring(0,2,u);o(0,2,u-3,u-3,red);eye(0,2,7)
   both(s=>{r(s*22,8,s*(12+7*w),-8+z*10,2,gold);gem(s*(12+7*w),-8+z*10,4,4,bronze)})
   break
 }
 case 43:{ // An inverted idol
   ring(0,7,11)
   for(let j=0;j<3;j++)both(s=>{
     joint(0,-7,s*(12+j*3),-13+j*7,s*(19+w*5),j*11-9,bronze,3)
     fingers(s*(19+w*5),j*11-9,PI-s*.5+z,5,gold)
   })
   both(s=>gem(s*5,-14,9,5,bronze))
   b(-7,-12,15,15,red);both(s=>l(s*7,-10,0,-2,2,gold));at(0,8+d,PI,()=>mask(0,0,gold))
   break
 }
 case 44:{ // Ribcage skiff
   g.rotate(.09*stride)
   for(let i=-3;i<=3;i++){
     joint(i*6,7,i*7,-3,i*5,-9-A(i)*2-6*w,ivory,3)
     p(i*6-1,5,3,6,bronze)
   }
   for(let i=-4;i<=4;i++)gem(i*5,13-i*i*.6,4,3,paper)
   mask(17,-6);r(-16,-18,6+10*z,17,2,paper);o(6+10*z,17,4,3,ivory)
   break
 }
 case 45:{ // Crawling coffin with a sliding lid
   both(s=>{for(let j=0;j<3;j++)joint(s*10,j*7-6,s*18,j*6-8,s*(23+stride*3),j*6+3,paper,3)})
   b(-11,-18,23,37,bronze);b(-9,-16,19,33,ink);mask(0,-7);fingers(3,9-5*z,.3)
   at(-10*w,-5*w,-.41*w,()=>{
     b(-8,-15,17,32,red);b(-6,-13,13,28,night);talisman(0,-10,19)
   })
   break
 }
 case 46:{ // A scissor blade pair growing from a shadow
   smoke(0,3);both(s=>at(0,0,s*(.17+w*.74),()=>{
     ring(0,10,7);r(0,4,0,-20,3,slate);l(s,0,s,-20,1,ivory)
     ribbon(s*4,11,s*8,9,red,2)
   }))
   eye(0,0,5)
   break
 }
 case 47:{ // A spring opening all its eyes
   for(let j=0;j<9;j++){
     const h=j*PI*2/9+t*.58,u=15+4*S(t*3+j)+5*w
     const x=C(h)*u,y=S(h)*u*.8
     joint(0,0,x*.45-y*.4,y*.45+x*.4,x,y,jade,2);eye(x,y,4)
   }
   ring(0,0,11,jade);eye(0,0,9)
   break
 }
 case 48:{ // A knocker that strikes from the other side
   both(s=>{
     const x=s*(8+6*w)
     b(x-7,-16,15,35,red);b(x-5,-14,11,30,night)
     for(let j=-2;j<=2;j++)p(x+s*3,j*6,2,2,gold)
     fingers(x-s*4,5-8*z,.2*s,4,bronze)
   })
   roof(0,-16,20);ring(0,3+5*z,9);mask(0,-6,gold)
   break
 }
 case 49:{ // The final page writes the player into itself
   for(let j=0;j<5;j++)both(s=>at(0,10,s*(.32+j*.19+.36*w+.09*S(t*4+j)),()=>{
     b(-5,-27,11,29,j%2?paper:ivory)
     for(let k=0;k<4;k++)p(-3,-23+k*4,5+(k%2)*2,2,ink)
     p(-2,-7,4,4,red)
   }))
   o(0,-1,8,13,ink);eye(0,-4,6)
   both(s=>ribbon(s*4,7,s*7,12,ink,4))
   at(13,1,.67-1.25*v,()=>{r(0,-23,0,9,3,bronze);o(0,12,3,6,ink);p(-1,15,3,5,scarlet)})
   break
 }
 default:throw Error('Missing apparition '+id)
 }
}
window.drawApparition=apparition
})()
