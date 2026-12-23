// Dry banana leaves in staggered courses. Each roof has its own map
// from distance along the eave and distance down the slope to world XYZ.
function coverRoofs(T,hotel,material,proxy){
 const {sin,cos,PI}=Math;
 const xyz=[],colors=[];
 let seed=421;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function face(a,b,c,tone,shade=1){
   xyz.push(...a,...b,...c);
   for(let i=0;i<3;i++)colors.push(...tone.map(v=>Math.min(255,v*shade)));
 }
 const straw=[[181,134,77],[183,143,85],[164,115,64],[197,156,95],[188,143,81],[158,109,57],[212,170,103]];
 const pick=()=>straw[Math.floor(rand()*straw.length)];
 function course(surface,u0,u1,v0,v1,n,last){
   if(proxy){
     const count=Math.max(2,Math.ceil(n/5));
     for(let i=0;i<count;i++){
       const a=u0+(u1-u0)*i/count,b=u0+(u1-u0)*(i+1)/count;
       proxy(surface(a,v0,.1),surface(b,v0,.1),surface(b,v1,.1),surface(a,v1,.1),.54+.07*rand());
     }
     return;
   }
   // The umber underside also shows between split tips.
   for(let i=0;i<n;i++){
     const step=(u1-u0)/n,a=u0+i*step,b=a+step;
     const f=(u,v)=>surface(u,v,-.028);
     const base=[107,70,40];
     face(f(a,v0),f(b,v0),f(b,v1),base);
     face(f(a,v0),f(b,v1),f(a,v1),base);
     const center=(a+b)*.5,tilt=(rand()-.5)*step*.45;
     const dry=pick(),hang=(last?.14:.035)+rand()*(last?.18:.075);
     const leaf=(side,t,z)=>surface(center+side*step*.58+tilt*t,v0+(v1-v0)*t,z);
     const left=leaf(-1,0,.088),rib=leaf(0,0,.118),right=leaf(1,0,.085);
     const midL=leaf(-1,.78,.105),mid=leaf(0,.78,.16),midR=leaf(1,.78,.107);
     face(left,rib,midL,dry,.84);face(midL,rib,mid,dry,1.04);
     face(right,midR,rib,dry,.75);face(midR,mid,rib,dry,.91);
     let prev=midL;
     for(let j=0;j<6;j++){
       const t=(j+1)/6;
       const end=j===5?midR:leaf(t*2-1,1.04+rand()*.19,.108-hang*(.37+rand()*.8));
       face(mid,prev,end,dry,.87+.24*rand());prev=end;
     }
   }
 }
 // Conical pavilion and lower crescent veranda. Local building axes
 // include the -0.12 rad rotation from implantacao.py.
 const radial=veranda=>(a,r,h)=>[
    -31.75+r*cos(a-.12),1.81+(veranda?2.93-.192*(r-4.84):5.03-.365*r)+h,-19.95-r*sin(a-.12)];
 const main=radial(false),annex=radial(true);
 for(let j=8;j>=0;j--){
   const r=j*.66;
   course(main,-.035*(j%2),2*PI-.035*(j%2),r,r+.66,Math.ceil((r+.66)*12),j===8);
 }
 for(let j=5;j>=0;j--){
   const r=4.84+j*.611;
   course(annex,PI*2/3-.022,PI*17/12+.022,r,r+.611,Math.ceil(r*4.72),j===5);
 }
 // Hipped canopy supported on the existing pergola rails.
 const sides=[[-1,0],[1,0],[0,-1],[0,1]];
 for(const [sx,sz] of sides){
   const at=(u,v,h)=>{
     const edge=v+.01;
     return [15+(sx?sx*edge:edge*u),4.63-.417*v+h,5+(sz?sz*(2.34+edge):(2.34+edge)*u)];
   };
   for(let j=3;j>=0;j--)course(at,-1,1,j*.685,(j+1)*.685,Math.ceil((j*.685+(sx?3:.65))*4.4),j===3);
 }
 if(proxy)return;
 const wood=new T.MeshBasicMaterial({color:0x73401f});
 const ridge=new T.Mesh(new T.CylinderGeometry(.098,.098,4.92,8),wood);
 ridge.rotation.x=PI/2;ridge.position.set(15,4.776,5);hotel.add(ridge);
 const cap=new T.Mesh(new T.CylinderGeometry(.09,.42,.31,12),wood);
 cap.position.set(-31.75,6.998,-19.95);hotel.add(cap);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('rgb',new T.BufferAttribute(new Uint8Array(colors),3,true));
 const roof=new T.Mesh(g,material);roof.name='Folhas de bananeira · salão, varanda e redes';hotel.add(roof);
}
