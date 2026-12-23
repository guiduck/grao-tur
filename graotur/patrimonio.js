// Local metre grid of the atlas. The public facades face their actual
// street axes. The reference for the old town hall is the MPMG restoration album.
function patrimonio({pins,square,tri,quad,block,tree,flush,rnd,height}){
 const {sin,cos,PI,hypot,abs,max,min}=Math;
 const tau=2*PI;
 function boulder(x,y,z,r,d,h,k){
   const top=[x-.17*r,y+h,z-.12*d];
   const side=(i,f,dy)=>{
     const a=i*tau/7+x,b=f*(.94+.13*sin(a*3+z));
     return [x+r*cos(a)*b,y+h*(dy+.075*sin(2*a)),z+d*sin(a)*b];
   };
   for(let i=0;i<7;i++){
     const u=side(i,.72,.74),v=side(i+1,.72,.74);
     quad(side(i,1,-.47),side(i+1,1,-.47),v,u,k);
     tri(u,v,top,k+.13);
   }
 }
 function district({x,y,z},angle){
   const c=cos(angle),s=sin(angle),ground=y+1.54;
   const pt=(a,b,d)=>[x+c*a+s*d,ground+b,z+c*d-s*a];
   const box=(a,b,d,w,h,l,k,roof=0)=>block(...pt(a,b,d),w,h,l,k,-angle,roof);
   function shrub(a,d,r){
     const [u,,v]=pt(a,0,d);
     tree(u,v,r,true,abs(d)<32&&abs(a)<8.4?ground:undefined);
   }
   function rail(a,b,d,u,v,t,width,tone){
     // Rectangular beam between two local points.
     const len=hypot(u-a,t-d)||1;
     const f=(x,y,z,q)=>pt(x+q*(t-d)/len,y,z-q*(u-a)/len);
     const L=(x,y,z)=>[f(x,y,z,width),f(x,y,z,-width),f(x,y+width*1.6,z,-width),f(x,y+width*1.6,z,width)];
     const A=L(a,b,d),B=L(u,v,t);
     for(let j=0;j<4;j++)quad(A[j],A[(j+1)%4],B[(j+1)%4],B[j],tone);
   }
   function roof(a,b,d,w,l,H,k){
     const X=w/2,Z=l/2,m=max(.35,X-min(Z*.75,X*.8));
     const v=(x,y,z)=>pt(x+a,y+b,z+d);
     const top=[v(-m,H,0),v(m,H,0)];
     box(a,b-.13,d,w,.14,l,.48);
     for(const sign of [-1,1]){
       quad(v(-X,0,sign*Z),v(X,0,sign*Z),top[1],top[0],k+sign*.045);
       tri(v(sign*X,0,-Z),v(sign*X,0,Z),v(sign*m,H,0),k-.04);
       for(let i=1;k>0&&i<l/1.1;i++){
         const t=i*1.1/l,u=X*(1-t)+m*t,q=Z*(1-t),h=H*t;
         rail(a-u,b+h,d+sign*q,a+u,b+h,d+sign*q,.023,k-.1);
       }
       for(const side of [-1,1])
         rail(a+side*X,b,d+sign*Z,a+side*m,b+H,d,.087,k+.16);
     }
     rail(a-m,b+H,d,a+m,b+H,d,.11,k+.14);
   }
   function sideWindows(a,b,d,w,h,side){
     box(a,b,d,.16,h,w,.36);
     box(a+side*.06,b+h,d,.2,.12,w+.24,.69);
     box(a+side*.08,b-.11,d,.27,.12,w+.29,.63);
     box(a+side*.1,b,d,.1,h,.06,.62);
   }
   function window(a,b,d,w,h,door=false,shutters=false){
     box(a,b,d,w,h,.13,door?.29:.21);
     for(const sign of [-1,1]){
       box(a+sign*w/2,b,d+.09,.115,h,.10,.56);
       if(shutters)box(a+sign*w*.72,b+.03,d+.04,w*.37,h-.09,.10,.55);
     }
     box(a,b+h,d+.06,w+.24,.13,.17,.62);
     box(a,b-.10,d+.11,w+.25,.125,.26,.71);
     if(door||shutters){
       box(a,b,d+.085,.07,h,.07,.53);
       box(a,b+h*.73,d+.083,w,.07,.07,.53);
     }
   }
   function building(a,d,w,l,h,stone=false){
     box(a,-4,d,w,h+4,l,stone?.81:.98);
     box(a,-.3,d,w+.1,.7,l+.12,.54);
     if(stone){
       // Low-relief quartzite courses under the timber lintels.
       const z=d+l*.5;
       for(let row=0;row<h/.26;row++){
         const y=row*.26;
         let left=-w*.5;
         while(left<w*.5-.01){
           const next=min(w*.5,left+.52+rnd()*1.28);
          const t=.54+rnd()*.33;
           const lo=rnd()*.05;
           quad(pt(a+left,y+lo,z+.025),pt(a+next,y,z+.025),pt(a+next,y+.21,z+.025),pt(a+left,y+.245,z+.025),t);
           left=next;
         }
       }
     }
     for(const s of [-1,1]){
       box(a+s*(w/2-.12),.03,d,.27,h-.05,l+.07,.67);
       for(let j=0;j<(h>6?2:1);j++)
         for(const k of [-1,0,1])sideWindows(a+s*w*.5,j*3.51+1,d+k*l*.29,1.06,1.66,s);
     }
     box(a,h-.3,d,w+.34,.24,l+.34,.73);
     roof(a,h+.06,d,w+.99,l+1,Math.min(l*.24,2.21),-.69);
   }
   function walk(a,d,w,l){
     box(a,-4,d,w,3.97,l,.87);
     for(const i of [-1,1])box(a,-.28,d+i*(l/2-.14),w,.28,.28,.68);
   }
   function lantern(a,d){
     box(a,0,d,.095,2.88,.095,.3);
     box(a,.01,d,.27,.31,.27,.46);
     for(const sign of [-1,1]){
       box(a+.26*sign,2.63,d,.58,.058,.06,.35);
       box(a+.51*sign,2.13,d,.21,.35,.21,1.05);
       box(a+.51*sign,2.48,d,.31,.047,.31,.32,.12);
       box(a+.51*sign,2.12,d,.24,.06,.24,.31);
     }
   }
   return {box,pt,walk,lantern,shrub,rail,roof,building,window};
 }
 function cultura(){
   // Internal elevation from Ana Alaíde Amaral's Casa da Cultura photo.
   const {box,walk,window,building,rail,shrub,lantern}=district(pins[8],1.59);
   walk(0,4.4,23.5,7.7);
   for(let i=0;i<5;i++)box(-2,-3,8.38+i*.28,11,2.81-.19*i,.30,.76);
   building(-2.05,-3.23,16.7,8.3,7.48,true);
   building(8.24,-.8,5.48,12.8,7.48,true);
   window(-9.14,.06,1.01,1.24,2.55,true);
   for(const x of [-5.28,-2.02])window(x,.99,1.01,1.09,1.51);
   for(const x of [-8.14,-4.91,-1.68,1.55])window(x,4.58,1.01,1.18,2.08);
   window(4.52,3.87,1.01,1.25,2.66,true);
   window(8.24, .66,5.69,1.58,2.47,true);
   window(8.24,4.32,5.69,1.48,2.22,true);
   for(let i=0;i<4;i++)box(8.24,i*.16,6.36-i*.12,2.89,.17,1.66-i*.24,.75);
   box(4.65,3.55,1.89,1.7,.30,1.7,.48);
   for(let i=0;i<21;i++){
     const x=-2.235+.295*i,b=i*.181;
     box(x,b,1.87,.307,.18,1.48,.61);
     if(!(i%5))box(x,b,2.58,.092,1.21,.09,.38);
   }
   for(const d of [1.21,2.57])rail(-2.37,-.28,d,3.92,3.52,d,.092,.35);
   rail(-2.34,1.05,2.58,3.95,4.86,2.58,.069,.34);
   for(const x of [-8.54,.35,6.28])lantern(x,7.61);
   shrub(11.9,6.35,2.81);shrub(-12,-.9,2.24);
   return flush('Casa da Cultura');
 }
 function pracaJanjao(){
   const {box,pt,walk,lantern}=district(square,square.angle);
   walk(0,0,square.w-.8,square.d-.8);
   // Pale paving, a cross path and low planted terraces. Leave the
   // street corner open to the short facade of the Prefeitura.
   for(const side of [-1,1]){
     box(side*14.95,-.2,0,.3,.21,24.6,.68);
     box(side*1.6,-.03,0,.14,.04,24.6,.62);
     for(const end of [-1,1]){
       const a=side*8,d=end*6.2;
       box(a,-.05,d,9.6,.24,7.7,.71);
       box(a,.19,d,9.15,.035,7.25,.55);
       lantern(side*12.25,end*1.63);
       // Slatted seats facing the paths.
       for(const x of [a-1.9,a+1.9]){
         for(const off of [-.76,.76])box(x+off,0,end*1.86,.13,.43,.45,.38);
         for(let i=0;i<3;i++)box(x,.42,end*(1.69+.18*i),2.07,.07,.15,.48);
         for(let i=0;i<2;i++)box(x,.5+.17*i,end*2.06,2.07,.14,.07,.41);
       }
     }
   }
   // Palm crowns along the upper walk. Two folds per frond keep the
   // silhouettes legible from the oblique street view.
   for(const a of [-10,-5,5,10]){
     const d=-9,h=5.1+.47*cos(a);
     box(a,.2,d,.24,h,.24,.42);
     for(let i=0;i<11;i++){
       const t=i*tau/11+a,reach=1.9+.54*sin(i*4+a);
       const leaf=(r,y,w)=>pt(a+cos(t)*r-sin(t)*w,h+y,d+sin(t)*r+cos(t)*w);
       const root=leaf(0,0,0),mid=leaf(reach*.54,.81,0),end=leaf(reach,-.3+.43*sin(i),0);
       for(const side of [-1,1]){
         const edge=leaf(reach*.55,.54,side*.34);
         tri(root,mid,edge,.58+side*.08);
         tri(mid,end,edge,.51+side*.07);
       }
     }
   }
   for(const [a,d,r] of [[-6.4,-4.6,2.7],[10,-4,3.6],
     [-6,5,4.5],[-10.5,7.4,2.7],[6.7,6.3,4.1],[10.8,8,3.2],[10,4,2.4]]){
     const [x,y,z]=pt(a,.2,d);
     tree(x,z,r,true,y);
   }
 }
 function prefeitura(){
   // Restored corner house. The long facade faces Rua Cristiano Relo.
   const {box,pt,walk,roof,rail}=district(pins[7],-1.34);
   walk(0,.3,16.5,10.5);
   box(0,-3.7,0,14,10.94,7.9,1.02);
   box(0,-.32,0,14.07,.47,7.97,.67);
   box(0,3.53,0,14.10,.08,8,.95);

   // Coordinates along each facade run from left to right as viewed outside.
   function front(side){
     const pos=(u,h,d)=>side?[-7-d,h,u]:[u,h,3.95+d];
     const detail=(u,h,d,w,l,b,k)=>box(...pos(u,h,d),side?b:w,l,side?w:b,k);
     const edge=(u,h,d,v,y,f,w,k)=>rail(...pos(u,h,d),...pos(v,y,f),w,k);
     function opening(x,b,door,shutters){
       const W=door?.64:.46,H=door?2.74:1.72,arch=u=>b+H+.145*(1-u*u);
       const panel=(u,y,d)=>pt(...pos(x+u*W,y,d));
       for(let j=0;j<8;j++){
         const a=j*.25-1,c=a+.25;
         quad(panel(a,b,.046),panel(c,b,.046),panel(c,arch(c),.046),panel(a,arch(a),.046),door?-1.45:.18);
         edge(x+a*W,arch(a),.087,x+c*W,arch(c),.087,.068,.29);
       }
       for(const s of [-1,1]){
         detail(x+s*W,b,.076,.115,H,.116,-1.56);
         if(shutters){
           detail(x+s*W*1.52,b,.082,.38,H,.10,-1.51);
           for(let j=0;j<11;j++)detail(x+s*W*1.52,b+.12+j*.138,.146,.31,.032,.035,-1.63);
         }
       }
       if(door){
         for(let i=-3;i<=3;i++)detail(x+i*.152,b,.066,.018,H,.023,-1.31);
         detail(x,.015,.23,1.61,.115,.54,.81);
       }else{
         detail(x,b-.092,.1,W*2+.2,.107,.21,.34);
         detail(x,b,.073,.045,H,.035,.63);
         detail(x,b+H*.51,.073,W*2,.042,.035,.68);
       }
     }
     for(const x of (side?[-1.6,1.62]:[-5.34,-1.98,1.97,5.34])){
       const door=!side||x<0;
       opening(x,door?.12:1.11,door,false);
       edge(x,3.26,.03,x,3.47,.37,.037,.23);
       detail(x,3.26,.38,.18,.32,.18,1.1);
       detail(x,3.56,.38,.32,.057,.30,.22);
       detail(x,3.19,.38,.23,.061,.23,.23);
     }
     for(const x of (side?[-1.6,1.62]:[-5.57,-3.42,-1.15,1.15,3.42,5.57]))
       opening(x,4.54,false,!side);
     // Long exposed rafters and diagonal brackets under the overhang.
     const half=side?3.95:7;
     for(let j=0;j<=(side?14:25);j++){
       const x=mixEdge(j,side?14:25,half-.08);
       edge(x,7.14,0,x,6.87,.96,.059,-1.37);
       edge(x,6.39,.015,x,6.92,.74,.046,-1.42);
     }
     detail(0,6.87,.975,2*half+2,.13,.118,.27);
   }
   function mixEdge(j,n,half){return (2*j/n-1)*half}
   front(false);front(true);
   roof(0,7.11,0,16.1,9.98,1.96,-.72);
   pracaJanjao();
   // Neighbours follow the street beyond the eaves, clear of the corner.
   const row=district(pins[7],-1.34);
   for(const a of [-7.6,7.6])row.lantern(a,5.08);
   for(let i=-8;i<8;i++)box(i+.5,-.04,4.62,.97,.024,1.24,.8+.08*cos(4*i));
   for(const u of [13.4,21.8]){
     row.building(u,.02,7.28,7.83,3.84,u<14);
     for(const x of [-2.24,0,2.24])row.window(u+x,.14,4.02,1.26,2.74,true);
     walk(u,4.74,7.31,1.6);
   }
   const house=flush('Prefeitura · Rua Cristiano Relo');
   // Curved covers and recessed channels. Each course overlaps the one
   // below it. Trim the last tile of each column at the diagonal hip.
   const X=8.05,Z=4.99,R=.75*Z,H=1.96;
   for(const long of [true,false])for(const s of [-1,1]){
     const run=long?Z:R,span=long?X:Z,loss=long?R:Z;
     const rows=Math.round(run/.413),n=Math.round(span/.317),step=span/n;
     const point=(x,u,h)=>pt(long?x:s*(X-u),7.11+H*u/run+h,long?s*(Z-u):x);
     for(let i=-n;i<n;i++){
       const x=(i+.5)*step;
       const end=run*min(1,(span-abs(x))/loss);
       for(let j=0;j<rows&&j*run/rows<end;j++){
         const lo=j*run/rows,hi=min(end,(j+1)*run/rows);
         const tone=.726+.059*sin(i*75.2+j*16.91+s)+.03*cos(i*7+j*6);
         const profile=(u,flare)=>{
           const edge=span-u*loss/run;
           return [-1,-.6,-.39,0,.39,.6,1].map((q,t)=>
             point(max(-edge,min(edge,x+q*step*.5)),u,
              [.024,.034,.097,.121,.097,.034,.024][t]+flare));
         };
         const a=profile(lo,.042),b=profile(hi,0),rim=profile(lo,-.002);
         for(let t=0;t<6;t++){
           quad(a[t],a[t+1],b[t+1],b[t],-tone*[.83,.89,1.12,1.08,.91,.83][t]);
           quad(rim[t],rim[t+1],a[t+1],a[t],-tone*.64);
         }
       }
     }
   }
   // Rounded ridge tiles over the four hips and the ridge line.
   function ridge(a,b){
     const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz),n=Math.ceil(len/.43);
     const cap=(u,t,r)=>pt(a[0]+dx*u+dz/len*r*cos(t),a[1]+(b[1]-a[1])*u+.097+r*sin(t),a[2]+dz*u-dx/len*r*cos(t));
     for(let i=0;i<n;i++)for(let j=0;j<6;j++){
       const t=PI*j/6,v=t+PI/6;
       quad(cap(i/n,t,.175),cap(i/n,v,.175),cap((i+1)/n,v,.148),cap((i+1)/n,t,.148),-.81+.043*cos(i*21));
       quad(cap(i/n,t,.175),cap(i/n,v,.175),cap(i/n,v,.13),cap(i/n,t,.13),-.51);
     }
   }
   for(const s of [-1,1])for(const t of [-1,1])ridge([s*X,7.11,t*Z],[s*(X-R),7.11+H,0]);
   ridge([R-X,7.11+H,0],[X-R,7.11+H,0]);
   const tiles=flush('Telha colonial · capas e canais');
   house.add(tiles);
   return house;
 }
 // No. 13, viewed from the street. The photo shows the cartwheel gate,
 // the plaque on rough stone, and a long white wall with shuttered windows.
 // Aerial reference at the Casa Velha POI. Approximate walls and garden.
 function casa(){
   const {box,pt,building,walk,window,rail,roof,shrub}=district(pins[9],-.9);
   walk(0,4.93,18,2.35);
   const tiled=(a,b,d,w,depth,h)=>{
     const X=w/2,Z=depth/2;
     for(const s of [-1,1]){
       const v=(x,z,dy=0)=>pt(a+x,b+h*(1-z/Z)+dy,d+s*z);
       quad(v(-X,0),v(X,0),v(X,Z),v(-X,Z),s>0?-.74:-.59);
       tri(pt(a+s*(X-.18),b,d+Z-.51),pt(a+s*(X-.18),b+h,d),pt(a+s*(X-.18),b,d-Z+.51),.94);
       for(let x=-X;x<=X;x+=.215){
         rail(a+x,b+h,d,a+x,b,d+s*Z,.044,-(.72+rnd()*.19));
         box(a+x,b-.085,d+s*(Z-.4),.083,.105,.77,.32);
       }
       for(let z=.31;z<Z;z+=.31){
         const y=b+h*(1-z/Z);
         rail(a-X,y+.006,d+s*z,a+X,y+.006,d+s*z,.016,-.57);
       }
       box(a,b-.15,d+s*(Z-.12),w,.14,.13,.36);
     }
     rail(a-X,b+h,d,a+X,b+h,d,.093,-.92);
   };
   // Narrow house, entrance beside it, patios stepping back towards the stream.
   box(-4.73,-3.6,.04,7.44,7.33,9.62,.99);
   box(-4.73,.02,.04,7.49,.36,9.68,.51);
   tiled(-4.73,3.72,.04,7.98,10.98,1.86);
   for(const x of [-7.15,-5.16,-3.21]){
     window(x,1.02,4.92,1.08,1.89,false,true);
     for(let i=-2;i<=2;i++)box(x+i*.195,1.06,5,.175,1.76,.047,.33);
   }
   for(const d of [-3.55,-1.42,.71,2.84]){
     box(-.96,1.01,d,.13,1.82,1.17,.36);
     box(-.91,.95,d,.21,.105,1.29,.63);
   }
   for(const x of [-8.34,-1.14])box(x,.09,4.92,.19,3.52,.19,.31);
   // A bedded stone wall with a timber lintel and two heavy leaves.
   box(5.24,-3,4.61,6.42,5.88,.64,.67);
   for(let row=0;row<15;row++){
     let a=2.04;
     while(a<8.45){
       const b=min(8.45,a+.25+rnd()*.86);
       const z=4.96+.04*rnd(),h=.189*row;
       quad(pt(a,h,z),pt(b,h,z),pt(b,h+.17,z),pt(a,h+.161,z),.49+.31*rnd());
       a=b;
     }
   }
   tiled(5.23,2.9,4.61,6.6,1.03,.18);
   for(const x of [-.97,1.98])box(x,-.18,4.74,.19,3.47,.32,.24);
   box(.51,3.11,4.75,3.27,.24,.34,.24);
   tiled(.51,3.37,4.75,3.69,1.46,.29);
   box(.5,3.03,4.96,.44,.31,.052,.75);
   for(const [x,s] of [[-.88,1],[1.89,-1]]){
     const pos=(u,y)=>[x+s*.34*u,y,4.72-.94*u];
     for(let i=0;i<11;i++)box(...pos(i*.134,.02),.12,2.99,.08,.32,0,s*1.22);
     for(let i=0;i<18;i++){
       const a=i*tau/18,b=a+tau/18;
       const wheel=t=>pos(.69+.57*cos(t),1.37+.57*sin(t));
       rail(...wheel(a),...wheel(b),.049,.15);
       if(i%2===0)rail(...pos(.69,1.37),...wheel(a),.03,.19);
     }
   }
   box(3.19,2.07,5.06,1.53,.62,.092,.29);
   for(let i=0;i<2;i++)box(3.19,2.28+i*.17,5.126,i?1.18:.82,.061,.055,.87);
   rail(3.19,2.81,4.98,3.19,2.88,5.41,.036,.21);
   box(3.19,2.74,5.4,.21,.105,.19,1.08);
   // Local d runs from the gate (+5) to the rear pavilion (-28).
   // Enclose the plot and leave an open passage along the old house.
   box(0,-3,-13.6,16.8,2.99,35.8,.69);
   for(const s of [-1,1]){
     box(s*8.34,-2,-13.36,.23,3.55,35.5,.63);
     box(s*8.34,1.53,-13.36,.31,.12,35.5,.81);
   }
   box(0,-2,-31.1,16.92,3.4,.25,.61);
   // A run of stone paving leads under a trellis and around the back wing.
   const path=[[.56,4.54],[.58,-3.69],[2.32,-7.72],[6.78,-9.86],[6.78,-18.73],[1.02,-22.75],[-2.2,-26.1]];
   for(let i=1;i<path.length;i++){
     const [a,d]=path[i-1],[x,z]=path[i],n=Math.ceil(hypot(a-x,d-z)/.54);
     const p=(t,k)=>pt(a+(x-a)*t+(z-d)*k/n,.022,d+(z-d)*t-(x-a)*k/n);
     for(let j=0;j<n;j++)for(let k=-1;k<1;k++)
       quad(p(j/n,k*1.54),p(j/n,(k+1)*1.54),p((j+1)/n,(k+1)*1.54),p((j+1)/n,k*1.54),.86+.12*rnd());
   }
   // Clay-roofed outbuildings around the second patio.
   box(-2.09,-.2,-12.1,8.48,3.51,7.11,.91);
   tiled(-2.09,3.31,-12.1,9.28,7.99,1.46);
   for(const a of [-4.74,-2.1,.56])window(a,.13,-8.51,1.36,2.42,true);
   box(1.33,-.3,-17.89,8.38,3.43,4.83,.89);
   roof(1.33,3.18,-17.89,9.21,5.7,1.33,-.72);
   for(const z of [-19,-16.85])box(5.55,.9,z,.11,1.55,1.07,.27);
   // Octagonal roof at the back, visible between the tree crowns.
   const ring=(i,r,h)=>pt(-2.51+r*cos(i*PI/4),h,-26.61+r*sin(i*PI/4));
   for(let j=0;j<8;j++){
     const x=-2.51+3.34*cos(j*PI/4),z=-26.61+3.34*sin(j*PI/4);
     box(x,0,z,.21,2.78,.21,.32);
     tri(ring(j,4.08,2.78),ring(j+1,4.08,2.78),ring(0,0,4.58),-.74+.054*sin(j));
     quad(ring(j,4.08,2.78),ring(j+1,4.08,2.78),ring(j+1,4.08,2.63),ring(j,4.08,2.63),.33);
     for(let i=1;i<7;i++){
       const r=4.08*(1-i/7),h=2.78+i*1.8/7;
       quad(ring(j,r,h+.04),ring(j+1,r,h+.04),ring(j+1,r,h),ring(j,r,h),-.56);
     }
   }
   // The vine in the front yard, with interlaced canes and leaves.
   for(const x of [2.46,6.81]){
     for(const z of [-4.93,-1.25,2.43])box(x,0,z,.163,2.58,.16,.28);
     rail(x,2.5,-5.27,x,2.5,2.78,.097,.34);
   }
   for(let i=0;i<13;i++){
     const z=-5.18+i*.65;
     rail(2.14,2.65,z,7.12,2.65,z,.068,.39);
     for(let j=0;j<6;j++){
       const x=2.57+j*.77+.15*cos(i);
       if(sin(x*1.8+z)+cos(z*1.68-x)>.84)continue;
       boulder(...pt(x,2.85+.13*rnd(),z),.55,.43,.25+.23*rnd(),.42+.26*rnd());
     }
   }
   for(const z of [.77,-2.81]){
     box(4.68,.03,z,.26,.8,.3,.34);
     box(4.68,.81,z,2.23,.1,.95,.69);
     for(const s of [-1,1])box(4.68,.23,z+s*.82,2.12,.24,.32,.45);
   }
   for(const [a,d,r] of [[-5,-6.47,1.44],[-6.16,-18.7,2.49],[3.58,-24.5,2.14],
     [5.61,-28.9,2.22],[6.51,-6.35,1.72],[-6.95,-23,1.91],[1.82,-29.67,1.18],
     [-2.92,-6.81,.87],[4.28,-6.62,1.21],[7.42,-14.86,.79],[7.28,-12.8,.81]])shrub(a,d,r);
   for(let i=0;i<13;i++)shrub(-12+i*2.1,-34-1.4*sin(i*4),1.9+1.45*rnd());
   street(8.52,4.88);
   return flush('Casa Velha · Vinho e Prosa');
   function street(start,edge){
     for(const sign of [-1,1]){
       const a=sign*(start+3.36);
       building(a,edge-3.93,6.63,7.86,3.12,sign>0);
       for(let i=-1;i<=1;i++)window(a+i*1.97,i===0?.08:.96,edge+.08,1.11,i===0?2.48:1.63,i===0);
       walk(a,edge+.57,6.67,1.48);
     }
   }
 }
 function river(){
   // Excerpt from OSM way 24028646, east/south metres from the Matriz.
   // Bank width and sandbars interpreted from the Vau river photographs.
   const line=[[-938.4,3274.9],[-871.9,3248.3],[-796.8,3220.8],[-725.6,3164.5],[-702.9,3140.1],[-687.4,3106.5],[-654.2,3079.8],[-620.3,3049.7],[-579.3,3039.4],[-519.7,3029.7],[-469.7,3016],[-325.7,2947.8],[-247.3,2878.4],[-225.8,2852.5],[-199.2,2820.4],[-162,2791.9],[-122.3,2772.3],[-90.4,2773.2],[-58.4,2785.1],[-9.3,2824.5],[28.6,2846.5],[56.4,2857.3],[123.1,2867.6],[213.5,2870.4],[265,2883],[291.9,2897.7],[312.3,2921.6],[467.6,3029.5],[503.7,3063.9],[547.2,3085.5],[622.9,3107.2],[672.6,3109.9],[707.4,3098],[726.3,3065.6],[734.9,3017.2],[757.3,2990.5],[781.6,2981.5],[833,2959.4],[913.5,2960.3],[991.9,2957.4],[1086.4,2892.6],[1175.7,2844.3],[1265,2764.6]];
   const slices=[];
   for(let i=1;i<line.length;i++){
     const [x,z]=line[i-1],[a,b]=line[i],steps=Math.ceil(hypot(a-x,b-z)/(abs(x-123)<300?4:14));
     for(let j=0;j<steps;j++)slices.push([x+(a-x)*j/steps,z+(b-z)*j/steps]);
   }
   let previous;
   for(let i=0;i<slices.length;i++){
     const [x,z]=slices[i],[a,b]=slices[max(0,i-2)],[u,v]=slices[min(slices.length-1,i+2)];
     const len=hypot(u-a,v-b),C=(u-a)/len,S=(v-b)/len;
     const near=abs(x-123)<280;
     const local=(t,d,h)=>{
       const X=x+C*t-S*d,Z=z+S*t+C*d;
       return [X,height(X,Z)+1.59+h,Z];
     };
     const r=17+3.24*sin(x*.028)+1.82*cos(x*.071)+.74*rnd();
     const beach=1+29*Math.exp(-((x-151)**2)/1580)+14*Math.exp(-((x-265)**2)/1030);
     const L=r+2*sin(x*.14),R=r+3.1*cos(x*.11);
     const bars=[[-L-9,1.17,.79],[-L-4,.62,.88],[-L,.04,.73],[-L+1.32,.02,.65],[-L*.58,0,.51],[0,0,.48],[R*.63,0,.58],[R-1.34,.02,.69],[R,.04,.95],[R+beach*.54,.38,1.02],[R+beach+3,.84,.75],[R+beach+7,1.31,.83]];
     const row=bars.map(([d,h])=>local(0,d,h));
     if(previous)for(let j=1;j<row.length;j++){
       quad(previous[j-1],previous[j],row[j],row[j-1],bars[j-1][2]+rnd()*.032);
     }
     previous=row;
     if(!near)continue;
     for(let j=0;j<6;j++){
       const d=(rnd()-.5)*r*1.67,w=.64+rnd()*4.7;
       tri(local(-w*.48,d,.10),local(w*.53,d,.10),local(0,d+.07+rnd()*.34,.11),.74+rnd()*.37);
     }
     for(const side of [-1,1]){
       const bank=side<0?L:R;
       const rocks=1+Math.round(2.2+2.1*sin(x*.085+side*2));
       for(let j=0;j<rocks;j++){
         const d=(bank+14*rnd()-6.4)*side,[X,Y,Z]=local(rnd()*4,d,d<-bank||d>bank?.45:0);
         const radius=(.6+rnd()*2.89)*(side>0&&beach>12?.35:1);
         boulder(X,Y,Z,radius,1.46*radius,radius*(.47+rnd()*.86),.44+rnd()*.25);
       }
       for(let j=0;j<3;j++){
         const d=(side<0?L+6:R+beach+6)+rnd()*31;
         const [X,Y,Z]=local(rnd()*7,side*d,-.25);
         if(j===0||rnd()>.67)boulder(X,Y,Z,2+rnd()*3,3+rnd()*5,3+rnd()*4,.59+rnd()*.16);
         if(side>0&&x>83&&x<216&&d>R+beach+11)continue;
         tree(X,Z,2.8+rnd()*4.81);
       }
     }
   }
   for(let i=0;i<20;i++){
     const x=118+2.5*i,z=2909.6+.037*i;
     block(x,height(x,z)+2.1,z,.24,1.05,.24,.33);
   }
   tree(125,2905,7.3,true);tree(173,2903,5.4,true);
   return flush('Itacambiruçu · Praia do Vau');
 }
 // Praça Leontina Figueiredo, OSM 373271318 and chapel 1062954198.
 // The proportions of the front and the stair profiles follow album 077–078.
 function rosario(){
   const {pt,box,rail,shrub}=district(pins[10],-1.208);
   const face=5.35;
   // The long axis of the square runs towards the entrance.
   box(0,-4,1.5,23.5,3.4,28.55,.74);
   for(const s of [-1,1]){
     box(11.35*s,-.64,1.5,.8,.14,28.55,.93);
     box(0,-.64,1.5+s*13.9,21.9,.14,.74,.93);
     box(s*4.48,-.63,0,1.9,.13,11.9,.93);
     box(8.1*s,-.63,1.44,5.8,.12,1.37,.94);
     box(0,-.63,face*s,9.6,.13,1.57,.93);
     shrub(9.6*s,-8,2.4);
     shrub(10*s,8.2,1.49);
     for(let j=0;j<3;j++)boulder(...pt(s*(.6+j*.33),-.53,9.9),.24,.23,.36+rnd()*.3,.54);
     // Two walks fork around the triangular flower bed before the stairs.
     quad(pt(.67*s,-.53,8.4),pt(2.73*s,-.53,8.4),pt(7.13*s,-.53,11.39),pt(5.07*s,-.53,11.39),.91);
   }
   box(0,-.61,11.8,13.4,.1,1.12,.9);
   for(let j=0;j<12;j++)box(-5.5+j,-.61,13.48,.84,.12,1.83,.93);
   function stairs(side){
     const steps=side?5:7;
     const v=(a,b,d)=>side?pt(side*(4+d),b,1.44+a):pt(a,b,face+d);
     for(let j=0;j<steps;j++){
       const r=(side?.97:1.16)+j*(side?.35:.39),y=.87-j*1.39/steps;
       const p=(i,y)=>v(r*cos(i*PI/18),y,r*.93*sin(i*PI/18));
       for(let i=0;i<18;i++){
         tri(v(0,y,0),p(i,y),p(i+1,y),.86+rnd()*.1);
         quad(p(i,y),p(i+1,y),p(i+1,y-.35),p(i,y-.35),.5+rnd()*.17);
       }
     }
   }
   for(const s of [-1,0,1])stairs(s);
   box(0,-.61,0,8,6.75,10.7,.74);
   box(0,6.12,5.05,8,1.69,.6,.74);
   // Shallow, irregular quartzite courses. All details share one draw call.
   function wall(side){
     const w=side?5.35:4;
     const v=(x,y)=>side?pt(side*4.021,y,x):pt(x,y,face+.021);
     for(let y=-.48;y<(side?6:7.68);y+=.215){
       let x=-w;
       while(x<w){
         const u=min(w,x+.39+rnd()*.98);
         quad(v(x,y),v(u,y+.024),v(u,y+.19),v(x,y+.17+rnd()*.04),.54+rnd()*.28);
         x=u;
       }
     }
   }
   for(const s of [-1,0,1])wall(s);
   for(const s of [-1,1]){
     const e=(x,z)=>pt(s*x,7.75-.385*x,z);
     quad(e(0,-5.83),e(4.51,-5.83),e(4.51,4.8),e(0,4.8),-.67);
     tri(e(0,-5.35),e(4.25,-5.35),pt(0,6.11,-5.35),.73);
     for(let j=0;j<=42;j++){
       const z=-5.83+j*.25;
       rail(0,7.74,z,s*4.51,6.01,z,.043,-.72-rnd()*.13);
     }
     box(s*4.29,5.9,-.49,.34,.14,10.6,.45);
   }
   rail(0,7.77,-5.9,0,7.77,4.78,.115,-.78);
   // Lancets with double timber shutters and radiating transom bars.
   function opening(side,x,r,b,y){
     const v=(a,h,d)=>side?pt(side*(4+d),h,x+a):pt(x+a,h,face+d);
     function panel(l,u,f,t,d,k){quad(v(l,f,d),v(u,f,d),v(u,t,d),v(l,t,d),k)}
     panel(-r-.2,r+.2,b-.06,y,.044,.97);
     panel(-r,r,b,y,.057,.26);
     for(const s of [-1,1]){
       for(let j=0;j<3;j++){
         const h=(y-b)/3;
         panel(.11*r*s,.86*r*s,b+.07+j*h,b-.07+(j+1)*h,.08,.34);
       }
       const arch=(j,q,d)=>{
         const t=j/6;
         return v(s*(r+q)*(1-t*t),y+(r+q)*(1.16*t+.21*t*(1-t)),d);
       };
       for(let j=0;j<6;j++){
         quad(arch(j,0,.06),arch(j+1,0,.06),arch(j+1,.2,.06),arch(j,.2,.06),.89+.1*(j%2));
         tri(v(0,y,.07),arch(j,0,.07),arch(j+1,0,.07),j%2?.51:.65);
         if(j%2===0)quad(v(-.03,y,.09),v(.03,y,.09),arch(j,.034,.09),arch(j,-.034,.09),.19);
       }
     }
     panel(-.025,.025,b,y+1.16*r,.1,.16);
     panel(-r,r,y-.055,y+.03,.11,.16);
     panel(-r-.24,r+.24,b-.065,b+.025,.11,.92);
   }
   opening(0,0,.74,.91,4.14);
   for(const s of [-1,1]){
     opening(0,2.38*s,.46,2.18,3.87);
     opening(s,1.44,.66,.9,3.83);
     opening(s,-2.54,.47,2.18,3.8);
   }
   for(const x of [-2.38,0,2.38]){
     const y=x?4.89:5.58;
     box(x,y-.19,5.56,.054,.19,.37,.28);
     box(x,y,5.69,.17,.25,.17,1);
     box(x,y+.24,5.69,.26,.05,.26,.27,.11);
     box(x,y-.04,5.69,.17,.043,.17,.28);
   }
   box(0,6,5.4,8,.046,.1,.43);
   function circle(j,r,d){return pt(r*cos(j*tau/24),6+r*sin(j*tau/24),d)}
   for(let j=0;j<24;j++){
     tri(pt(0,6,5.5),circle(j,.31,5.5),circle(j+1,.31,5.5),.19);
     quad(circle(j,.31,5.51),circle(j,.45,5.51),circle(j+1,.45,5.51),circle(j+1,.31,5.51),j%2?.72:.98);
   }
   // Raised metal lettering. Strokes are indexed in a three by five grid,
   // starting at the bottom left. Each space lifts the pen.
   const letters={
     C:'ec02',A:'0d2 68',P:'0ce86',E:'ec02 68',L:'c02',N:'0c2e',
     S:'ec6820',R:'0ce86 72',I:'d1',O:'0ce20'
   };
   function inscription(label,y,curve){
     for(const [i,ch] of [...label].entries()){
       const x=(i-(label.length-1)/2)*.255;
       let prev;
       for(const token of letters[ch]){
         if(token===' '){prev=null;continue}
         const n=parseInt(token,16),u=x+(n%3-1)*.066,v=y+curve*x*x+Math.floor(n/3)*.052;
         if(prev){
           const [a,b]=prev,k=.017/hypot(u-a,v-b),dx=(v-b)*k,dy=(a-u)*k;
           quad(pt(a+dx,b+dy,5.414),pt(u+dx,v+dy,5.414),pt(u-dx,v-dy,5.414),pt(a-dx,b-dy,5.414),.13);
         }
         prev=[u,v];
       }
     }
   }
   inscription('CAPELLA',7.325,-.17);
   inscription('NS',6.915,0);
   inscription('ROSARIO',6.501,.17);
   // Stepped frontispiece, sunburst and three tapering stone finials.
   box(0,7.67,5.08,8.2,.13,.84,.51);
   box(0,7.8,5.08,8.36,.095,.97,.94);
   for(const [j,w] of [7.95,5.04,3.32,1.53,1].entries()){
     const y=7.89+j*.33;
     box(0,y,5.05,w,.33,.59,.71);
     box(0,y+.29,5.05,w+.059,.053,.66,.43);
   }
   for(const m of [-2,-1,0,1,2])rail(0,7.92,5.42,.78*m,9.19-.31*abs(m),5.42,.033,.96);
   for(const s of [-1,0,1]){
     const x=s*3.62,b=s?8.22:9.53,h=s?.8:1.26;
     const corner=i=>pt(x+.43*cos(PI*(i+.5)/2),b,5.05+.43*sin(PI*(i+.5)/2));
     for(let i=0;i<4;i++)tri(corner(i),corner(i+1),pt(x,b+h,5.05),.64);
     const a=s?.8:1.15;
     box(x,b+h-.05,5.05,.055,.49*a,.062,.16);
     box(x,b+h+.22*a,5.05,.43*a,.052,.062,.16);
   }
   return flush('Nossa Senhora do Rosário · Praça Leontina Figueiredo');
 }
 const meshes=[river(),prefeitura(),cultura(),casa(),rosario()];
 for(const mesh of meshes)mesh.frustumCulled=false;
 return meshes;
}
