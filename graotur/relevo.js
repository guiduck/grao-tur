// Metric local grid. X east, Z south. Elevation and road centerlines come from src/atlas.py.
async function terrainModel(T,world){
 // Yield between batches so the scroll timeline and sign stay responsive.
 let deadline=performance.now()+9;
 async function breathe(){
   if(performance.now()<deadline)return;
   if(scrollFrame||touching)await mapWindow();
   if(window.scheduler?.yield)await window.scheduler.yield();
   else await new Promise(resolve=>setTimeout(resolve,0));
   deadline=performance.now()+9;
 }
 const {ways,heights,x0,y0,step}=serra;
 let seed=392;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const {sin,cos,PI,hypot,max,min}=Math;
 const lerp=(a,b,f)=>a+(b-a)*f;
 const clamp=x=>max(0,min(x,1));
 const raw=(x,z)=>{
   const u=(x-x0)/step,v=(z-y0)/step,i=Math.floor(u),j=Math.floor(v);
   if(!heights[j+1]||!heights[j]||i<0||i>=heights[0].length-1)return -20;
   return lerp(lerp(heights[j][i],heights[j][i+1],u-i),lerp(heights[j+1][i],heights[j+1][i+1],u-i),v-j)-831;
 };
 function relief(x,z){
   const h=raw(x,z);
   return h*(1+.73*clamp((hypot(x,z)-160)/530)*clamp((hypot(x-8213,z+5376)-250)/550))*clamp((max(Math.abs(x),Math.abs(z))-40)/55);
 }
 const platforms=[[-653,1949,95],[-729,1394,54],[123.1,2867.6,163],[56,-197,72],[43,85,14],[-31,-356,35],[234.55,-106.25,15.5],[67,222,40]];
 const sampled=new Map();
 function elevation(x,z){
   // All lookups are grid corners. The stride exceeds the extent of the atlas.
   const key=x+65536*z;
   if(sampled.has(key))return sampled.get(key);
   const y=sample(x,z);
   sampled.set(key,y);return y;
 }
 function sample(x,z){
   const h=relief(x,z);
   for(const [a,b,r] of platforms){
     const dist=hypot(x-a,z-b);
     if(dist<r+60)return lerp(relief(a,b),h,clamp((dist-r)/60));
   }
   return h;
 }
 // Sample the same two triangles as the visible ground. This keeps
 // treads and foundations flush with the steepest parts of the hillside.
 function height(x,z){
   const grid=x>=-1800&&x<=1800&&z>=-1600&&z<=2400?40:80;
   const ox=grid===80?3800:0;
   const a=Math.floor((x-ox)/grid)*grid+ox,b=Math.floor(z/grid)*grid;
   const u=(x-a)/grid,v=(z-b)/grid;
   if(u===0&&v===0)return elevation(x,z);
   const lo=elevation(a,b),hi=elevation(a+grid,b+grid);
   return lo*(1-max(u,v))+hi*min(u,v)+(u>v?elevation(a+grid,b):elevation(a,b+grid))*Math.abs(u-v);
 }
 const sites=[[0,2],[-653,1949],[8213,-5376],[67,222],[-729,1394],[252,-1080],[123.1,2867.6],[56,-197],[43,85],[-31,-356],[234.55,-106.25]];
 const pins=sites.map(([x,z])=>new T.Vector3(x,height(x,z),z));
 const [,,vale]=pins;
 // Praça Coronel Janjão (OSM 1046910294) and the open junction at the
 // town hall. Keep the entire roof footprint out of the public space.
 const square={x:54.2,y:pins[7].y,z:-231.7,angle:.49,w:31,d:26};
 const cs=cos(square.angle),sn=sin(square.angle),civic=pins.slice(7);
 function reserved(x,z,pad=0){
   const u=x-square.x,v=z-square.z;
   if(Math.abs(cs*u-sn*v)<square.w/2+pad&&Math.abs(sn*u+cs*v)<square.d/2+pad)return true;
   if(x>29-pad&&x<59+pad&&z>-216-pad&&z<-185+pad)return true;
   return civic.some(p=>hypot(p.x-x,p.z-z)<(p===pins[7]?25:p===pins[9]?38:17));
 }
 let xyz=new Float32Array(3*65536),tone=new Float32Array(65536),count=0,prints=[];
 // Radial compression keeps the road network continuous. Local visits use
 // metric space again, so their walls, paving and plants keep their proportions.
 const fold={value:1};
 function compress(p){
   const k=.5+.5/(1+(p.x*p.x+p.z*p.z)*.00000084);
   return new T.Vector3(p.x*k,p.y*1.18,p.z*k);
 }
 const mat=new T.ShaderMaterial({
   uniforms:{fold},
   side:T.DoubleSide,
   vertexShader:`attribute float ink; varying vec2 tileUV; varying float value; varying vec3 p;
     uniform float fold;
     void main(){
       value=ink;p=position;tileUV=uv;
       vec3 q=p;
       q.xz*=mix(1.,.5+.5/(1.+dot(p.xz,p.xz)*.00000084),fold);
       q.y*=1.+.18*fold;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
     }`,
   fragmentShader:`
     #ifdef RESORT
       uniform vec2 centre;
     #endif
     varying vec2 tileUV;varying float value;varying vec3 p;
     void main(){
       vec3 n=normalize(cross(dFdx(p),dFdy(p)));
       if(n.y<-.1)n=-n;
       float sun=dot(n,normalize(vec3(-.67,.76,.43)));
       float glow=.796+.28*sun;
       // Vector motifs on the wall and roof faces, fading below a pixel.
       // The texture coordinates encode bays, stories and rows of clay tiles.
       if(value>2.){
         float k=mod(value,2.);
         float pen=0.;
         vec2 grid=fract(tileUV);
         float px=max(fwidth(tileUV.x),fwidth(tileUV.y));
         if(value>4.){
           pen=.13*step(.78,grid.y)+.065*step(.9,grid.x);
         }else{
           float door=(1.-step(1.,tileUV.x))*step(.0,tileUV.y);
           float jamb=step(abs(grid.x-.5),.16+door*.046);
           float pane=step(.28,grid.y)*step(grid.y,.68+door*.31);
           pen=.52*jamb*pane+.12*step(.91,grid.y)+.095*step(grid.y,.06);
         }
         gl_FragColor=vec4(vec3(k*glow-pen*(1.-smoothstep(.23,.83,px))),1.);
         return;
       }
       // Negative ink identifies ceramic roofs and blue joinery in the historic centre.
       if(value< -1.){
         gl_FragColor=vec4(vec3(.30,.46,.84)*(-value-1.)*glow,1.);
         return;
       }
       if(value<0.){
         gl_FragColor=vec4(vec3(1.,.535,.277)*(-value)*glow,1.);
         return;
       }
       float shade=value;
       #ifdef RESORT
         // The valley floor and the city's terrain must print as one surface.
         // Preserve roof ridges, banks and the dark water along the creek.
         float margin=length((p.xz-centre)/vec2(67.,54.));
         float soil=smoothstep(.82,.97,n.y)*smoothstep(.48,.56,value);
         float feather=smoothstep(.55,1.08,margin)*smoothstep(.34,.45,value);
         float join=max(soil*.89,feather);
         shade=mix(value,.95,join);
         glow=mix(glow,1.013,join);
       #endif
       float stroke=.008*cos(p.x*1.5+p.z*1.7);
       if(shade>.92&&n.y>.35){
         float f=p.y/19.;
         float iso=abs(fract(f+.5)-.5);
         float wash=.5+.24*sin(p.x*.024+sin(p.z*.031))+.26*cos(p.z*.021+p.x*.043);
         stroke-=.05*wash;
         stroke-=.1*(1.-smoothstep(.0,max(.012,fwidth(f)*1.15),iso))*smoothstep(50.,340.,length(p.xz));
       }
       gl_FragColor=vec4(vec3(shade*glow+stroke),1.);
     }`
 });
 // Partition only the two largest urban batches. The tiles share the
 // original vertex buffers, and each triangle belongs to exactly one tile.
 const tiles=[];
 async function partition(g){
   const group=new T.Group(),buckets=new Map();
   const arr=g.attributes.position.array;
   for(let i=0;i<count;i+=3){
     if(!(i%49152))await breathe();
     const x=arr[3*i],z=arr[3*i+2];
     const cell=Math.abs(x)<950&&Math.abs(z)<950?240:660;
     const key=cell*100000+Math.floor(x/cell)*1000+Math.floor(z/cell);
     let bucket=buckets.get(key);
     if(!bucket){bucket=[];buckets.set(key,bucket)}
     bucket.push(i,i+1,i+2);
   }
   for(const bucket of buckets.values()){
     if(performance.now()>deadline)await breathe();
     let l=Infinity,b=Infinity,n=Infinity,r=-Infinity,t=-Infinity,f=-Infinity;
     for(let j=0;j<bucket.length;j++){
       const i=bucket[j]*3;
       l=min(l,arr[i]);r=max(r,arr[i]);
       b=min(b,arr[i+1]);t=max(t,arr[i+1]);
       n=min(n,arr[i+2]);f=max(f,arr[i+2]);
     }
     // Compute a sphere from the true bounds, including triangles crossing
     // a border. Its centre follows the vertex shader's radial compression.
     const tile=new T.BufferGeometry();
     tile.setFromPoints([new T.Vector3(l,b,n),new T.Vector3(r,t,f)]);
     tile.computeBoundingSphere();
     const sphere=tile.boundingSphere,centre=sphere.center.clone();
     sphere.radius=.5*hypot(r-l,(t-b)*1.18,f-n)+.1;
     for(const [key,attr] of Object.entries(g.attributes))tile.setAttribute(key,attr);
     tile.setIndex(new T.BufferAttribute(new Uint32Array(bucket),1));
     const mesh=new T.Mesh(tile,mat);
     tiles.push({mesh,sphere,centre,compressed:compress(centre)});
     group.add(mesh);
   }
   return group;
 }
 function flush(name,split=false){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(xyz.slice(0,3*count),3));
   g.setAttribute('ink',new T.BufferAttribute(tone.slice(0,count),1));
   if(prints.length){
     const uvs=new Float32Array(count*2);
     for(const [start,w,h] of prints){
       const y=h===2?-1:0;
       uvs.set([0,y,w,y,w,h+y,0,y,w,h+y,0,h+y],start);
     }
     g.setAttribute('uv',new T.BufferAttribute(uvs,2));prints=[];
   }
   function add(m){m.name=name;world.add(m);count=0;return m}
   return split?partition(g).then(add):add(new T.Mesh(g,mat));
 }
 function tri(a,b,c,k){
   if(count+3>tone.length){
     const grow=arr=>{const out=new Float32Array(2*arr.length);out.set(arr);return out};
     xyz=grow(xyz);tone=grow(tone);
   }
   let j=3*count;
   xyz[j++]=a[0];xyz[j++]=a[1];xyz[j++]=a[2];
   xyz[j++]=b[0];xyz[j++]=b[1];xyz[j++]=b[2];
   xyz[j++]=c[0];xyz[j++]=c[1];xyz[j]=c[2];
   tone[count++]=k;tone[count++]=k;tone[count++]=k;
 }
 function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
 function ground(x,z,d=0){return [x,height(x,z)+d,z]}
 function tile(x1,z1,x2,z2,stepSize,shade){
   for(let z=z1;z<z2;z+=stepSize)for(let x=x1;x<x2;x+=stepSize){
     const y=height(x,z),k=shade+.019*sin(x*.012+z*.003)+rnd()*.021;
     quad([x,y,z],ground(x+stepSize,z),ground(x+stepSize,z+stepSize),ground(x,z+stepSize),k);
   }
 }
 tile(-3800,-3200,-1800,3800,80,.936);
 tile(1800,-3200,3800,3800,80,.936);
 tile(-1800,-3200,1800,-1600,80,.936);
 tile(-1800,2400,1800,3800,80,.936);
 tile(-1800,-1600,1800,2400,40,.936);
 const groundMesh=flush('Serra');
 await breathe();
 tile(3800,-7600,11000,1000,80,.93);
 tile(-2200,-7600,3800,-3200,80,.94);
 const farMesh=flush('Espinhaço');
 await breathe();
 function ribbon(path,width,k,lift=1,stepSize=18){
   let prev=null;
   function sample(x,z,s,c){
     const half=width*.5;
     const q=[ground(x+s*half,z-c*half,lift),ground(x-s*half,z+c*half,lift)];
     if(prev)quad(prev[0],prev[1],q[1],q[0],k);
     prev=q;
   }
   for(let i=1;i<path.length;i++){
     const [x,z]=path[i-1],[a,b]=path[i],d=hypot(a-x,b-z);
     if(!d||Math.abs(x)>3500&&Math.abs(z)>7000||d>2200){prev=null;continue}
     const n=Math.ceil(d/stepSize);
     for(let j=0;j<=n;j++)sample(lerp(x,a,j/n),lerp(z,b,j/n),(b-z)/d,(a-x)/d);
   }
 }
 function block(x,y,z,w,h,d,k,angle=0,roof=0){
   const c=cos(angle),s=sin(angle);
   const at=(u,v,l)=>[x+u*c-v*s,y+l,z+u*s+v*c];
   const base=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
   const bottom=base.map(a=>at(...a,0)),top=base.map(a=>at(...a,h));
   for(let i=0;i<4;i++){let n=(i+1)%4;quad(bottom[i],bottom[n],top[n],top[i],k)}
   if(!roof)quad(...top,k);
   else{
     const a=at(-w/2,0,h+roof),b=at(w/2,0,h+roof);
     tri(top[0],a,top[3],k);tri(top[1],top[2],b,k);
     quad(top[0],top[1],b,a,k*.74);quad(a,b,top[2],top[3],k*.64);
   }
 }
 function tree(x,z,r,detailed=false,planted=false,bed){
   if(!planted&&(hypot(x+653,z-1949)<79||hypot(x-67,z-222)<17||reserved(x,z)||hypot(x-123,z-2868)<116))return;
   const y=bed??height(x,z),variant=sin(x*7.41+z*.3);
   const spire=variant>.88&&r>2;
   const h=r*(1.24+rnd()*.86)*(spire?1.37:1),v=.61+.24*rnd(),n=detailed?7:5;
   if(spire)r*=.63;
   // Vary the lean and silhouette without allocating separate tree meshes.
   function crown(cx,cy,cz,radius,high,count,shade){
     const top=[cx+.18*radius*variant,cy+high,cz],base=[cx,cy,cz];
     let left,lower;
     for(let j=0;j<=count;j++){
       const t=(j%count)*2*PI/count+variant,dx=radius*cos(t),dz=radius*sin(t);
       const swell=.92+.16*cos(3*t+cx);
       const u=[cx+dx*swell,cy+high*(.32+.09*sin(2*t)),cz+dz*swell];
       const a=[cx+dx*.74+.08*radius,cy+high*(.73+.10*cos(3*t+cz)),cz+dz*.78];
       if(j){tri(lower,u,base,shade*.68);quad(lower,u,a,left,shade);tri(a,left,top,shade+.12)}
       lower=u;left=a;
     }
   }
   crown(x,y+h*(detailed?.22:.04),z,r,h*(detailed?.78:.96),n,v);
   if(detailed||r>=3&&r<9){
     crown(x-.68*r,y+.23*h,z+.19*r,r*.54,h*.45,5,v+.04);
     crown(x+.43*r,y+.31*h,z-.52*r,r*.69,h*.49,5,v-.04);
     if(detailed)block(x,y,z,.15*r,h*.55,.15*r,.42);
   }
   if(r>1){
     const pt=i=>ground(x+.4*r+cos(i*PI/3)*r*1.32,z-.26*r+r*sin(i*PI/3),.23);
     for(let j=1;j<5;j++)tri(pt(0),pt(j),pt(j+1),.65);
   }
 }
 const roads=[],occupied=new Map();
 function index(x,z){return Math.floor(x/10)+Math.floor(z/10)*1000}
 const keep=(x,z,r)=>{
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(occupied.has(index(x+10*i,z+10*j)))return false;
   return true;
 };
 function house(x,z,w,d,angle,detail=false){
   if(reserved(x,z,.5*hypot(w,d)+.8))return;
   const y=height(x,z),h=5.1+rnd()*4.7,c=cos(angle),s=sin(angle);
   const tint=.98+rnd()*.084;
   const pt=(u,v)=>ground(x+u*c-v*s+3.6,z+u*s+v*c-3.6,.32);
   const wall=(u,v,l)=>[x+u*c-v*s,y+l,z+u*s+v*c];
   const base=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
   quad(...base.map(a=>pt(...a)),.59);
   const high=base.map(a=>wall(...a,h)),low=base.map(a=>wall(...a,0));
   const deep=base.map(a=>wall(...a,-4.1));
   for(let j=0;j<4;j++){
     const k=(j+1)%4;
     quad(...[low[j],low[k],deep[k],deep[j]],.72);
     prints.push([count*2,max(2,Math.round((j%2?d:w)/3.55)),h>8?2:1]);
     quad(high[j],high[k],low[k],low[j],2+tint);
   }
   const eaves=base.map(([u,v])=>wall(u+Math.sign(u)*.54,v+Math.sign(v)*.55,h-.09));
   const hip=w>d*1.14&&h<8.3,peak=h+min(4,d*.288);
   const inset=hip?d*.31:-.35;
   const a=wall(-w/2+inset,0,peak),b=wall(w/2-inset,0,peak);
   tri(eaves[0],a,eaves[3],hip?.72:tint);tri(eaves[1],eaves[2],b,hip?.74:tint);
   prints.push([count*2,w*.69,d*.53]);
   quad(eaves[0],eaves[1],b,a,4+tint*.81);
   prints.push([count*2,w*.69,d*.53]);
   quad(a,b,eaves[2],eaves[3],4+tint*.74);
   if(detail)block(x+c*w*.32,y+peak-.5,z+s*w*.32,.73,1.48,.71,.78,angle);
 }
 for(const [kind,type,p] of ways){
   if(performance.now()>deadline)await breathe();
   if(kind==='highway'){
     const rural=type==='track'||type==='footway';
     ribbon(p,rural?4:9,rural?.52:.54,1.12);ribbon(p,rural?2.6:7.2,1.01,1.32);
     if(!rural&&type!=='service')roads.push(p);
     for(let j=1;j<p.length;j++){
       const [x,z]=p[j-1],[a,b]=p[j],d=hypot(x-a,z-b);
       for(let i=0;i<d;i+=4)occupied.set(index(lerp(x,a,i/d),lerp(z,b,i/d)),1);
     }
   }else if(kind==='waterway'){
     ribbon(p,type==='river'?24:10,.38,1.43);
     for(let i=0;i<p.length;i+=2){
       const [x,z]=p[i];if(hypot(x,z)<3100&&hypot(x+729,z-1394)>66)for(let j=0;j<4;j++)tree(x+rnd()*52-26,z+rnd()*44-22,6+9*rnd());
     }
   }else if(kind==='building'&&type!=='church'&&p.length>=4){
     const [a,b,c]=p;
     const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2;
     if(max(Math.abs(x),Math.abs(z))<22||hypot(x-67,z-222)<23||hypot(x+653,z-1949)<78)continue;
     const len=(a,b)=>min(32,max(5,hypot(a[0]-b[0],a[1]-b[1])));
     house(x,z,len(a,b),len(b,c),Math.atan2(b[1]-a[1],b[0]-a[0]),hypot(x,z)<180);
     occupied.set(index(x,z),1);
   }
 }
 for(const path of roads)for(let i=1;i<path.length;i++){
   if(performance.now()>deadline)await breathe();
   const [x,z]=path[i-1],[a,b]=path[i],d=hypot(a-x,b-z);
   const az=Math.atan2(b-z,a-x);
   for(let j=5;j<d;j+=14+rnd()*6)for(let s of [-1,1]){
     const off=(12+3*rnd())*s,X=lerp(x,a,j/d)-sin(az)*off,Z=lerp(z,b,j/d)+cos(az)*off;
     if(!keep(X,Z,0)||hypot(X,Z)>1280||Math.abs(X)<28&&Math.abs(Z)<50||hypot(X-67,Z-222)<34)continue;
     if(rnd()<.24||hypot(X,Z)>930&&rnd()<.62)tree(X,Z,5+rnd()*3);
     else house(X,Z,9+rnd()*4,8+rnd()*4,az+(s===1?PI:0),hypot(X,Z)<155);
     occupied.set(index(X,Z),1);
   }
 }
 const streets=await flush('Arruamento e casario',true);
 await breathe();
 // The church faces north, across Praça Ezequiel Pereira.
 // Two interchangeable batches in the same footprint. The sectional view
 // keeps the aisles clear and exposes both stairs and side rooms.
 block(0,.36,13,16,9,23,.85);
 block(0,9.38,13,23,.26,16,.86,PI/2,3.28);
 block(0,.3,29,16,7,10,.78);
 block(0,7.25,29,10,.21,16,.76,PI/2,2.68);
 block(0,8.9,2,16,.36,.89,.57);
 function finial(x,y,z,r,h){
   const a=[x,y+h,z];
   for(let i=0;i<4;i++){
     const corner=j=>[x+(j%4<2?r:-r),y,z+((j+1)%4<2?r:-r)];
     tri(a,corner(i),corner(i+1),.4);
   }
   block(x,y+h,z,.12,.92,.12,.22);block(x,y+h+.55,z,.64,.1,.1,.26);
 }
 function opening(x,y,z,w,h){
   block(x,y,z,w,h-w*.4,.2,.27);
   for(let i=0;i<9;i++){
     const v=y+h-w*.4,pt=j=>[x+w*.5*cos(j*PI/9),v+w*.5*sin(j*PI/9),z-.1];
     tri([x,v,z-.1],pt(i),pt(i+1),.29);
   }
 }
 for(const s of [-1,1]){
   block(s*7.3,8.9,2.56,1.22,2.48,1.74,.84);
   opening(s*7.3,9.58,1.61,.57,1.18);
   finial(s*7.3,11.38,2.56,.78,2);
   block(s*4,9.45,1.9,7.81,.18,.44,.93);
   for(let i=0;i<5;i++){
     block(s*8.08,5.8,5+i*4,.19,2.26,1.1,.34);
     block(s*8.09,5.61,5+i*4,.24,.16,1.45,.46);
   }
   for(let i=0;i<9;i++)block(s*8.05,.7,2+i*3,.23,8.62,.36,.72);
   for(let i=0;i<24;i++){
     const v=.34*i;
     block(s*v,12.94-v*.41,13,.15,.08,23.4,.57);
   }
 }
 for(let i=-2;i<=2;i++){
   opening(i*2.88,5.95,1.42,1.12,2.32);
   block(i*2.88,5.85,1.37,1.5,.16,.32,.69);
 }
 for(let i=-1;i<=1;i++){
   opening(i*5.85,.66,1.4,i?1.76:2.35,i?3.22:3.97);
   for(let s of [-1,1])block(i*5.85+s*(i?.96:1.28),.69,1.39,.16,i?2.6:3.1,.25,.6);
 }
 block(0,9,2.3,3.8,4.92,3.4,.92);
 for(let x of [-.65,.65])opening(x,9.95,.59,.85,1.55);
 for(let i=0;i<3;i++)block(0,[9.45,11.7,13.86][i],2.3,4,.16,3.63,.71);
 for(let j=0;j<24;j++){
   const edge=(i,r,z)=>[r*cos(i*PI/12),12.77+r*sin(i*PI/12),z];
   tri([0,12.77,.47],edge(j,.62,.47),edge(j+1,.62,.47),.3);
   tri([0,12.77,.44],edge(j,.5,.44),edge(j+1,.5,.44),1);
 }
 block(0,12.77,.4,.08,.38,.05,.22);block(.14,12.77,.4,.33,.08,.05,.22);
 finial(0,13.95,2.3,2.05,3.2);
 const shell=flush('Matriz · cobertura e fachada');
 const bench=(x,z,w,y=.75)=>{
   block(x,y,z,w,.45,.44,.61);block(x,y+.43,z-.2,w,.53,.12,.38);
 };
 for(const s of [-1,1]){
   block(s*7.62,.7,17.6,.58,2.45,33.5,.79);
   block(s*4.7,.7,1.23,6,.85,.51,.8);
   block(s*3.23,.7,29,.46,2.31,10,.77);
   block(s*4.27,.7,24,2.4,2.31,.44,.68);
   block(s*7.06,.7,24,1,2.31,.44,.68);
   for(let i=0;i<14;i++)bench(s*2.15,6+i*1.03,2.36);
   for(let i=0;i<10;i++)bench(s*5.36,6+i*1.03,1.61);
   for(let i=0;i<17;i++)block(s*5.49,.72,16+i*.32,1.57,.22+i*.2,.33,.54);
   for(let i=0;i<5;i++)block(s*3.91,.72,4.1+i*4.3,.19,3.4,.19,.41);
   block(s*5.76,4.04,21.96,3.6,.19,1.7,.63);
 }
 block(0,.72,33.85,15,2.43,.5,.81);
 block(0,.72,28,6.1,.46,11,.87);block(0,1.18,28,2.7,1,.88,.48);
 block(0,1.18,32,4.5,2.86,1.4,.53);
 for(let i=0;i<6;i++)bench(5.41,25.25+i*.92,2.23);
 block(5.3,.72,32,2.5,1.4,.74,.54);
 block(-6.7,.72,29,.78,1.33,6,.52);block(-5.2,.72,32,3.5,1.62,.61,.53);
 const plan=flush('Matriz · nave, capela e sacristia');
 plan.visible=false;
 block(0,.05,17,18,.67,36,.67);
 for(let i=0;i<6;i++)block(0,.1*i,-1+i*.37,4.25,.13,.4,.8);
 block(0,.03,-20,36,.15,29,.85);
 for(const s of [-1,1]){
   for(let i=0;i<7;i++){
     tree(s*13,-5-4.75*i,2.76,true);
     if(i<5)tree(s*11.6,3+i*6.6,2.25,true);
   }
   for(let i=0;i<4;i++){
     block(s*7,.18,-6-i*7,3,.47,.51,.52);
     block(s*7,.62,-6.26-i*7,3,.46,.1,.45);
     block(s*9,.18,-7-i*7,.15,3.1,.15,.33);
     block(s*9,3.28,-7-i*7,.53,.66,.53,.76,0,.38);
   }
   block(s*7.25,.08,-1,9,.74,.38,.67);
 }
 const plaza=flush('Adro e praça');
 for(const mesh of [shell,plan,plaza])mesh.geometry.scale(1.24,1.28,1.14);
 // Small orchards in the spaces between the mapped streets.
 for(let i=0;i<1800;i++){
   const x=rnd()*2180-1090,z=rnd()*1540-620;
   if(keep(x,z,0)&&!keep(x,z,2)&&hypot(x,z)>55&&hypot(x-67,z-222)>45)tree(x,z,4+rnd()*4);
 }
 for(let i=0;i<930;i++){
   if(!(i%50))await breathe();
   const x=rnd()*5500-2750,z=rnd()*5300-2300;
   if(hypot(x,z)<150||!keep(x,z,1))continue;
   for(let n=0;n<7;n++){
     const a=x+rnd()*68-34,b=z+rnd()*70-35;
     if(hypot(a-67,b-222)>46&&hypot(a-252,b+1080)>31&&hypot(a+729,b-1394)>77&&keep(a,b,0))tree(a,b,(hypot(a,b)<850?5:8)+rnd()*10);
   }
 }
 // Low, patchy scrub softens open banks without obscuring the streets.
 for(let i=0;i<380;i++){
   const x=rnd()*1850-925,z=rnd()*1540-615;
   if(!keep(x,z,1)||hypot(x,z)<90||hypot(x-67,z-222)<64)continue;
   for(let j=-2;j<=2;j++){
     const a=x+j*7,b=z+sin(j+z)*8;
     if(keep(a,b,0))tree(a,b,2.3+rnd()*2.3);
   }
 }
 const woods=await flush('Vegetação da serra',true);
 await breathe();

 // Vale do Gongo, north up. Hand-traced landmarks on a local grid with
 // 0.573 m units. Relative plot outlines, not surveyed boundaries. See
 // https://www.google.com/maps/@-16.51509,-42.81593,995m/data=!3m1!1e3
 {
   const metre=.573;
   const at=(u,v)=>[vale.x+(u-640)*metre,vale.z+(v-589)*metre];
   const path=line=>line.map(([u,v])=>at(u,v));
   const shore=[[21,64],[170,249],[272,330],[337,369],[394,439],[478,489],[458,611],[442,699],[488,784],[566,841],[734,860],[780,879],[806,987],[894,1079],[1092,1144]];
   const road=[[-230,-148],[43,-109],[196,-102],[309,5],[355,64],[426,131],[502,173],[536,213],[557,302],[583,385],[616,460],[669,531],[720,577],[770,582],[884,576],[934,581],[1037,654],[1151,791],[1289,881],[1547,938]];
   const access=[[624,467],[530,577],[512,624],[559,644],[532,711],[515,743],[541,781],[580,815],[606,798],[659,726],[704,621],[715,580]];
   const boundary=[[637,453],[722,414],[799,394],[909,333],[981,298],[1117,432],[1018,513],[964,497],[930,505],[893,558],[785,576],[730,566],[665,515],[637,453]];
   function track(line,w){
     ribbon(path(line),w+1.6,.55,.59,6);
     ribbon(path(line),w,1.06,.76,5);
   }
   ribbon(path(shore),10,.48,.66,6);
   ribbon(path(shore),5,.77,.89,5);
   track(road,6);track(access,2.8);track(boundary,2.3);
   track([[500,170],[389,100],[295,56],[264,139],[219,244],[235,281],[310,351],[374,386],[505,480],[549,443],[602,438]],2.7);
   track([[479,194],[377,267],[316,349]],2.1);
   track([[1021,655],[941,828],[922,850]],2.3);
   // Clip each row against its own irregular field. Shade the sunlit
   // spine, the sides and the furrows separately in one static batch.
   function plot(polygon,angle,spacing,shade){
     const c=cos(angle),s=sin(angle);
     const corners=polygon.map(([u,v])=>[(u*c+v*s)*metre,(v*c-u*s)*metre]);
     const across=corners.map(v=>v[1]);
     const row=(u,v)=>at((u*c-v*s)/metre,(u*s+v*c)/metre);
     for(let v=min(...across)+1;v<max(...across);v+=spacing){
       const cuts=[];
       corners.forEach(([x,y],i)=>{
         const [a,b]=corners[(i+1)%corners.length];
         if((y<v)!==(b<v))cuts.push(lerp(x,a,(v-y)/(b-y)));
       });
       cuts.sort((a,b)=>a-b);
       for(let k=0;k+1<cuts.length;k+=2){
         const lo=cuts[k]+.7,hi=cuts[k+1]-.7;
         if(hi-lo<3)continue;
         ribbon([row(lo,v+.43),row(hi,v+.43)],2.25,.59,.33,5);
         const sections=Math.ceil((hi-lo)/3.8);
         let prev;
         for(let j=0;j<=sections;j++){
           const u=lerp(lo,hi,j/sections),w=.42+.52*rnd(),h=1.29+.75*rnd();
           const sample=(d,y)=>ground(...row(u,v+d),y);
           const strip=[sample(-w,.49),sample(-w*.84,h),sample(.09,h+.33*rnd()),sample(w,h*.92),sample(w,.45)];
           if(prev)for(let m=0;m<4;m++)quad(prev[m],strip[m],strip[m+1],prev[m+1],shade+[.03,.17,.08,-.12][m]+rnd()*.115);
           prev=strip;
           if(!j||j===sections){
             const [x,y,z]=sample(0,0);
             block(x,y,z,.33,2.24,.33,.49,angle);
           }
         }
       }
     }
   }
   plot([[523,601],[608,500],[705,574],[656,721],[565,654],[570,635]],.62,3.45,.60);
   plot([[568,659],[651,727],[604,793],[526,738]],.61,3.67,.79);
   plot([[638,466],[833,388],[898,535],[879,550],[760,570],[689,533]],1.16,3.8,.69);
   plot([[838,383],[971,322],[1091,440],[1015,501],[977,484],[925,492],[906,524]],1.14,3.7,.72);
   plot([[476,275],[524,217],[546,310],[595,429],[542,435],[520,370],[480,314]],1.21,3.09,.53);
   plot([[362,394],[449,304],[500,352],[522,407],[512,464],[460,450]],.56,3.47,.65);
   plot([[279,144],[317,65],[473,187],[433,232]],.49,3.41,.61);
   plot([[224,251],[277,153],[425,236],[363,273],[305,342]],.49,3.55,.71);
   // The open plot below the road has tilled ground, no standing vines.
   for(let i=0;i<=30;i++){
     const f=i/30;
     const from=[727-63*f,594+187*f],to=[947-144*f,595+213*f];
     const line=[];
     for(let j=0;j<=8;j++){
       const t=j/8,flex=sin(t*PI);
       line.push(at(lerp(from[0],to[0],t)+7*flex,lerp(from[1],to[1],t)-6*flex+sin(i*.37+j)*2));
     }
     ribbon(line,.54+rnd()*.67,.70+.14*rnd(),.25,5);
   }
   for(let i=0;i<69;i++){
     const v=rnd();
     treeAt(985-165*v+rnd()*56-28,620+188*v,1.4+4.6*rnd());
   }
   const pond=path([[351,326],[405,276],[422,279],[427,297],[398,328],[361,351],[350,339],[351,326]]);
   ribbon(pond,3,.44,.7,3);
   for(let i=1;i<pond.length;i++)tri(ground(...pond[i-1],.72),ground(...pond[i],.72),ground(...at(386,312),.72),.66);
   for(const [u,v,w,d,a] of [[516,648,15,8,.62],[558,786,13,9,.59],[521,470,8,5,.45],[279,569,9,5,1.24],[245,50,17,10,.65],[201,109,10,6,.54]]){
     house(...at(u,v),w,d,a,true);
   }
   function treeAt(u,v,r){tree(...at(u,v),r)}
   for(const [u,v] of [[276,255],[416,262],[449,226],[488,220],[518,189],[638,513],[601,756],[702,558],[913,541],[974,493],[832,563],[618,456],[514,449],[318,369],[271,36],[220,75]]){
     treeAt(u,v,5+rnd()*5);
   }
   for(let j=1;j<shore.length;j++)for(let n=0;n<24;n++){
     const f=rnd(),[u,v]=shore[j-1],[a,b]=shore[j];
     treeAt(lerp(u,a,f)+rnd()*40-20,lerp(v,b,f)+rnd()*42-21,2+5*rnd());
   }
   for(let i=0;i<2360;i++){
     if(!(i%160))await breathe();
     const u=1530*rnd()-120,v=1520*rnd()-240;
     const north=v<min(425,(u-535)*3.2,709-u*.41);
     const west=u<min(186+.72*v,496,200+(v-208)**2*.004);
     const south=v>max(807,783+(u-630)*.16);
     const east=u>1116||u>950&&v>504;
     if(north||south||west||east){
       treeAt(u,v,2.8+6.1*rnd());
       if(i%4===0)treeAt(u+12,v-6,2.1+rnd()*2.2);
     }
   }
 }
 const farm=flush('Vale do Gongo');
 await breathe();
 // Small landscape studies for the remaining chapters.
 function outcrop(x,z,r,h){
   const y=height(x,z);
   let last;
   for(let i=0;i<=7;i++){
     const a=2*PI*i/7,u=r*cos(a),v=r*sin(a);
     const k=1+.24*sin(3*a+x*4),s=.92+.18*cos(a*2+z);
     const q=[[x+u*k,y-h*.38,z+v*s],[x+u*.86*s,y+h*(.46+.22*sin(a+z)),z+v*.83*k],[x+u*.63*k,y+h*(.83+.17*sin(a)),z+v*.54*s]];
     if(last){
       for(let j=0;j<2;j++)quad(last[j],q[j],q[j+1],last[j+1],.51+rnd()*.23);
       tri(last[2],q[2],[x,y+h,z],.8);
     }
     last=q;
   }
 }
 await breathe();
 const {lodge,mirante}=landmarks({pins,tri,quad,block,tree,flush,rnd,height});
 // The built-in bounds test runs before the compression shader. Cull at
 // the projected position instead so the resort stays visible at high zoom.
 const heritage=patrimonio({pins,square,tri,quad,block,tree:(x,z,r,detailed,bed)=>tree(x,z,r,detailed,true,bed),flush,rnd,height,ribbon});
 const miniCenter=compress(pins[1]);
 lodge.material=mat.clone();
 lodge.material.defines.RESORT=1;
 lodge.material.uniforms.fold=fold;
 lodge.material.uniforms.centre={value:new T.Vector2(pins[1].x,pins[1].z)};
 lodge.frustumCulled=mirante.frustumCulled=false;
 for(const mesh of heritage)mesh.frustumCulled=false;
 const path=[];
 for(let i=-60;i<=60;i++){
   const x=252+8*sin(i*.12),z=-1080+i*1.62;
   path.push([x,z]);
   block(x,height(x,z)-.43,z,3,.99,1.42,.78,-.46*cos(i*.12));
   const k=i%2?-1:1;
   outcrop(x+k*(6+13*rnd()),z,1+rnd()*3,1+rnd()*3);
   tree(x+k*(11+21*rnd()),z,2+rnd()*3,true);
 }
 ribbon(path,4,.62,.29,2);
 const paths=flush('Caminho de pedras');
 await breathe();
 xyz=tone=null;
 const sight=new T.Vector3(),delta=new T.Vector3();
 function cull(x,z,r,strength,cam){
   fold.value=strength;
   // Batches outside the camera's paper fade need no draw call.
   const town=hypot(x,z)<3400+r*1.9;
   groundMesh.visible=town;
   lodge.visible=hypot(x-lerp(pins[1].x,miniCenter.x,strength),z-lerp(pins[1].z,miniCenter.z,strength))<195+2*r;
   mirante.visible=town&&hypot(x,z)+r*1.9>144;
   heritage.forEach((mesh,i)=>{
     const p=pins[6+i];
     mesh.visible=strength>0||hypot(x-p.x,z-p.z)<(i?31:210)+r*2;
     if(i===1)mesh.children[0].visible=r<145;
   });
   streets.visible=town;
   if(town){
     cam.getWorldDirection(sight);
     for(const {mesh,sphere,centre,compressed} of tiles){
       sphere.center.lerpVectors(centre,compressed,strength);
       // Beyond this depth the paper shader has completely faded to paper.
       mesh.visible=delta.subVectors(sphere.center,cam.position).dot(sight)-sphere.radius<1.92*r;
     }
   }
   paths.visible=woods.visible=town&&hypot(x,z)+r*1.9>138;
   farMesh.visible=x+1.94*r>3700||z-1.94*r< -3100;
   farm.visible=hypot(x-vale.x,z-vale.z)<420+1.96*r;
 }
 function surface(x,z){
   // Invert the same radial mapping used by the vertex shader at the
   // centre of a dragged view, so the focus stays on the mountainside.
   let k=1;
   for(let i=0;i<6;i++)k=.5+.5/(1+(x*x+z*z)*.00000084/(k*k));
   return height(x/k,z/k)*1.18;
 }
 return {pins,shell,plan,cull,compress,surface};
}
