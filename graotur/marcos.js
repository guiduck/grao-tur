// Geometry in local metres, packed into the same ink batches as the city.
function landmarks({pins,tri,quad,block,tree,flush,rnd,height}){
 const {PI,sin,cos,abs,max}=Math;
 const tau=PI*2;
 function drum(x,y,z,r,s,h,tone,top=.86,n=9,rough=.09,tilt=0){
   const point=(i,f,H)=>{
     const a=i*tau/n,q=1+rough*sin(3*a+x*3+z);
     return [x+f*r*cos(a)*q,y+H*h+tilt*cos(a),z+f*s*sin(a)*q];
   };
   for(let i=0;i<n;i++){
     const a=point(i,top,1),b=point(i+1,top,1);
     quad(point(i,1,0),point(i+1,1,0),b,a,tone*(.96+.06*sin(i+x)));
     tri(a,b,[x,y+h,z],tone*1.04);
   }
 }
 function ledge(x,y,z,r,s,h,k){
   drum(x,y,z,r,s,h,k,.77+.32*rnd(),7,.19,h*.14);
 }
 function sculpt(x,y,z,scale,animal=false){
   drum(x,y,z,.75*scale,.59*scale,.15,.68);
   if(animal){
     for(const a of [-1,1])for(const b of [-1,1])
       block(x+a*.28*scale,y+.15,z+b*.15,.09,.43*scale,.1,.7);
     drum(x,y+.4*scale,z,.53*scale,.26*scale,.39*scale,.96,.82,7);
     drum(x+.4*scale,y+.56*scale,z,.18*scale,.22*scale,.35*scale,1,.8,7);
     return;
   }
   const at=(d,off=.0)=>[x+off*scale,y+.15+d*scale,z];
   drum(...at(0),.47*scale,.38*scale,1.31*scale,.94,.54);
   drum(...at(.99),.41*scale,.32*scale,.51*scale,.78,.56);
   drum(...at(1.48),.22*scale,.215*scale,.4*scale,1.08,.8);
   drum(...at(1.79),.26*scale,.235*scale,.13*scale,.71,.55);
   for(const a of [-1,1])drum(x+a*.31*scale,y+.15+.76*scale,z+.15*scale,.14*scale,.18*scale,.59*scale,.89,.84,6);
 }
 function sanctuary({x,y,z}){
   // Each landing follows a different width of the rocky outcrop.
   const levels=[[-1,12,14],[1.5,6,12],[-2,0,10],[1,-6,8],[-1,-12,6]];
   for(let i=0;i<levels.length;i++){
     const [cx,cz,r]=levels[i],X=x+cx,Y=y+1.15+i*3.1,Z=z+cz;
     drum(X,y-4,Z,r,6.6,Y-y+3.9,.59,.98,19,.06);
     for(let j=-6;j<=6;j++){
       const a=j/6;
       ledge(X+a*r,Y-3.9,Z+4.3*(1-a*a)+.3,1.4+rnd(),2.1,3.54+rnd()*.37,.53+rnd()*.18);
       if(abs(j)>4)ledge(X+a*r,Y-1.2,Z-2,2,2,2+rnd()*3,.58+rnd()*.18);
     }
     const point=(u,d,h)=>[X+u*r,Y+h,Z+3.16-1.9*u*u+d];
     for(let j=-9;j<9;j++){
       const u=j*.1,v=u+.1;
       quad(point(u,-.78,0),point(v,-.78,0),point(v,.78,0),point(u,.78,0),.99);
       const [a,b,c]=point(u,.73,0);
       block(a,b,c,.082,.89,.082,.31);
       for(const h of [.47,.87])quad(point(u,.73,h),point(v,.73,h),point(v,.73,h+.063),point(u,.73,h+.063),.38);
     }
     if(i<4){
       const side=i%2?1:-1,[bx,bz,w]=levels[i+1];
       for(let j=0;j<16;j++){
         const t=j/16;
         const px=X+(bx-cx)*t+side*(r*(1-t)+w*t)*.85;
         const pz=Z+(bz-cz)*t+1.46;
         block(px,Y+j*.194-.59,pz,1.9,.8,.54,.84);
         for(const a of [-1,1])block(px+.93*a,Y+j*.194,pz,.15,.9,.45,.65);
       }
     }
     if(i<4){
       for(let j=-1;j<=1;j++)sculpt(X+j*r*.43,Y,Z+.21,1+.28*rnd(),i===0||j===-1&&i===2);
       sculpt(X+r*.21,Y,Z+.74,.86,true);
     }else{
       for(let j=0;j<10;j++){
         const a=j*PI/9;
         ledge(X+4.7*cos(a),Y-.9,Z-3*sin(a),1.8,1.6,5+rnd(),.58);
       }
       ledge(X,Y+4.3,Z-1,5.7,3.1,1.6,.71);
       sculpt(X-1.6,Y,Z+.2,1.33);sculpt(X+1.6,Y,Z+.2,1.36);
       block(X,Y,Z+.88,1.85,.69,.82,.69);drum(X,Y+.68,Z+.9,.51,.23,.29,1.05);
       for(let j=0;j<8;j++){
         const spike=(a,d)=>[X+sin(a)*d,Y+7.5+cos(a)*d,Z+1.25];
         tri(spike((j-.5)*PI/4,.48),spike(j*PI/4,j%2?1:1.93),spike((j+.5)*PI/4,.48),.39);
         tri(spike((j-.5)*PI/4,.48),spike(j*PI/4,0),spike((j+.5)*PI/4,.48),.39);
       }
     }
   }
   for(let i=0;i<45;i++){
     const a=i*2.4,r=19+rnd()*6;
     if(sin(a)<.77)tree(x+cos(a)*r,z+sin(a)*r,1.6+rnd()*2.7,true);
   }
 }
 function falls({x,y,z},H){
   const high=H>10,R=high?1:.67,lip=y+H+1;
   // Quartzite shelves break the silhouette. Keep an open cleft for the water.
   for(let j=-7;j<=7;j++){
     const u=j*4.15*R,cap=lip+(j?(.6+2.5*sin(j)+4*rnd()-max(0,abs(j)-3)*(high?3.4:1.5))*R:0);
     const rows=high?15:6;
     if(j&&high)for(let k=0;k<4;k++){
       const X=x+u+rnd()*3,Z=z-R*(5+rnd()*9);
       drum(X,cap-.57,Z,1.65+rnd(),2.5,1+rnd()*3,.56,.33,7,.23);
     }
     for(let i=0;i<rows;i++){
       const f=i/rows,h=(cap-y+4)/rows;
       const front=abs(j)<2?-4.6:-2.6+abs(j)*.98+sin(j*1.7+i*.27)*1.3;
       const X=x+u+1.6*sin(i*1.69+j),Y=y-4+i*h;
       ledge(X,Y,z+R*(front-4-f*3),(3.5+1.18*rnd())*R,(5.45+rnd())*R,h*(1.11+rnd()*.44),.37+rnd()*.41);
       if(abs(j)>1&&i%2===1)ledge(X,Y+.1,z+(front-f*3)*R,(2+rnd()*2)*R,2*R,h*(.23+.5*rnd()),.43+.28*rnd());
     }
     drum(x+u,y-4,z-15*R,5*R,8*R,cap-y+3,.64,1,8,.1,R*.85);
     for(let i=0;i<6;i++){
       const reach=(abs(j)>1?rnd()*7:0)*R;
       const X=x+u+(rnd()-.5)*5*R,Y=cap-.8-(i>1?rnd()*H*.9:0),Z=z+(-7+reach)*R;
       if(abs(j)>1||Y<cap-4){
         ledge(X,Y,Z,2.3*R,3*R,R*(1+2*rnd()),.62+.2*rnd());
         if(abs(j)>1)drum(X,Y+R,Z+1,1.32*R,R,R*1.85,.47,.41,7,.24);
       }
     }
   }
   const pool=1.12+y;
   drum(x,pool-4,z+7*R,14*R,10*R,4,.32,1,37,.106);
   for(let j=0;j<115;j++){
     const a=j*2.4,u=(13+5*rnd())*R*cos(a),v=(10+6*rnd())*R*sin(a);
     if(v>0&&abs(u)<3)continue;
     ledge(x+u,pool-1,z+7*R+v,(1+2*rnd())*R,(1.6+2*rnd())*R,1.08+rnd()*(.9+abs(u)*.15),.64+rnd()*.21);
   }
   for(let i=0;i<22;i++){
     const edge=(j,s)=>[x+R*(s*2.5+2.2*sin(j*.3)),pool-.011*j,z+R*(12+j)];
     quad(edge(i,-1),edge(i,1),edge(i+1,1),edge(i+1,-1),.38);
   }
   for(let j=-15;j<15;j++){
     const u=j/15,d=rnd()*.45;
     const point=(i,v)=>{
       const f=i/17,w=high?1.87:4.4;
       return [x+(w*(.69+.73*f*f+.16*sin(12*f))*v+.41*sin(f*8)+d*.3)*R,lip+.31-f*H,z+(-4.2+7.9*Math.sqrt(f)+d+.19*sin(i+j))*R];
     };
     for(let i=0;i<17;i++)
       quad(point(i,u),point(i+1,u),point(i+1,u+.115),point(i,u+.115),j%6===0?.98:1.63);
   }
   for(let j=0;j<80;j++){
     const u=(rnd()-.5)*7,v=rnd()*3;
     drum(x+u*R,pool-.02,z+(v+2)*R,.45*R,.46*R,.23+rnd()*.94,1.25,.56,5);
   }
   for(let j=0;j<22;j++){
     const r=1.5+.23*j;
     for(let i=0;i<15;i++){
       const p=(u,d)=>[x+R*(r+d)*cos(u*.21),pool+.065,z+(4.5+(r+d)*.55*sin(u*.21))*R];
       if(rnd()<.25)quad(p(i,0),p(i+1,0),p(i+1,.08),p(i,.08),.8);
     }
   }
   for(let j=0;j<84;j++){
     const u=(rnd()-.5)*18,v=6+rnd()*7;
     const p=(a,b)=>[x+(u+a)*R,pool+.033,z+(v+b)*R];
     tri(p(-.23,0),p(rnd()*1.97,.08),p(0,.19),.75+rnd()*.43);
   }
   // Specks of spray fan out from the last shelf.
   for(let i=0;i<410;i++){
     const f=rnd(),u=(rnd()-.5)*(2+5*f),v=1+rnd()*3;
     const X=x+u*R,Y=pool+H*(1-f)*.36,Z=z+R*(v+f*2);
     const r=.026+rnd()*.08;
     tri([X-r,Y,Z],[X+r,Y,Z],[X,Y+2.8*r,Z],1.46);
   }
   for(let i=0;i<72;i++){
     const a=i*2.4,r=(19+10*rnd())*R;
     if(abs(cos(a))>.54)tree(x+cos(a)*r,z+sin(a)*r+7,1.75+rnd()*3.2,true);
   }
 }
 sanctuary(pins[3]);
 // Front perpendicular to Rua Hilário Marinho (OSM 496370834).
 const monument=flush('Mãos de Deus'),base=pins[3];
 monument.geometry.translate(-base.x,-base.y,-base.z).rotateY(1.71).translate(base.x,base.y,base.z);
 falls(pins[4],7);
 const mirante=flush('Mirante');
 const p=pins[4];
 mirante.geometry.translate(-p.x,-p.y,-p.z).rotateY(1.06).translate(p.x,p.y,p.z);
 // Both LODs use the same anchor and metres per local unit.
 const anchor=hotelPlacement(pins[1]);
 const data=new DataView(Uint8Array.from(atob(window.miniatura),c=>c.charCodeAt(0)).buffer);
 // Feather the outer edge into the valley outside the chalets and courts.
 const world=([u,h,v])=>{
   const x=anchor.x+anchor.k*u,z=anchor.z+anchor.k*v;
   const edge=Math.max(Math.abs(u+5)/74,Math.abs(v-12)/61);
   const t=Math.max(0,Math.min(1,(edge-.79)/.21));
   const y=anchor.y+anchor.k*h;
   return [x,t?y+(height(x,z)-.25-y)*t*t*(3-2*t):y,z];
 };
 for(let i=0;i<data.byteLength;i+=19){
   const P=j=>world([0,2,4].map(d=>data.getInt16(i+j+d,true)*.01));
   tri(P(0),P(6),P(12),data.getUint8(i+18)/255);
 }
 coverRoofs(null,null,null,(a,b,c,d,t)=>quad(world(a),world(b),world(c),world(d),t));
 const lodge=flush('Balneário do Córrego · miniatura');
 return {lodge,mirante};
}
function hotelPlacement(pin){
 // The venue's local centre (-5,12) is the location of marker 02.
 const k=1;
 return {x:pin.x+5*k,y:pin.y+4,z:pin.z-12*k,k};
}
