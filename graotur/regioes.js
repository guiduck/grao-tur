// One renderer, one depth pass and a single paper pass. At rest only the stream and pools need a timed pass.
async function reliefAtlas(T,host,select,highlight){
 const render=new T.WebGLRenderer({alpha:false,powerPreference:'high-performance'});
 const view=render.domElement,city=new T.Scene(),hotel=new T.Scene(),post=new T.Scene();
 const cam=new T.PerspectiveCamera(48,1,1,9000),plane=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const rt=new T.WebGLRenderTarget(1,1),moving=new T.WebGLRenderTarget(1,1);
 moving.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const landscape=new T.Group();
 city.add(landscape);
 const {pins,shell,plan,cull,compress,surface}=await terrainModel(T,landscape);
 const anchor=hotelPlacement(pins[1]);
 const place=(x,y,z)=>new T.Vector3(x,y,z).multiplyScalar(anchor.k).add(anchor);
 const hotelPose=([x,y,z,r,...rest])=>[...place(x,y,z).toArray(),r*anchor.k,...rest,1];
 const uni={tex:{value:rt.texture},depth:{value:rt.depthTexture},pixel:{value:new T.Vector2()},
   inverseVP:{value:new T.Matrix4()},range:{value:new T.Vector3()},under:{value:rt.texture},underZ:{value:rt.depthTexture},blend:{value:0},tileWash:{value:0},colorMix:{value:0},
   hot:{value:new T.Vector4()},isHotel:{value:0},focus:{value:0},
   shafts:{value:new T.Vector4()},glint:{value:new T.Vector3()}};
 const effect=new T.ShaderMaterial({
   uniforms:uni,depthWrite:false,depthTest:false,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
   varying vec2 st;
   uniform sampler2D tex,depth,under,underZ;
   uniform vec2 pixel;
   uniform vec3 range;
   uniform vec4 hot,shafts;
   uniform vec3 glint;
   uniform mat4 inverseVP;
   uniform float blend,tileWash,colorMix,isHotel,focus;
   float noise(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
   }
   float linearDepth(float z){return range.x*range.y/(range.y-z*(range.y-range.x));}
   float tone(vec3 c){return dot(c,vec3(.27,.58,.15));}
   float line(sampler2D tex,sampler2D depth,vec2 uv,float d,float t){
     float l=linearDepth(texture2D(depth,uv).r);
     float slope=abs(l-d)/max(.01,d);
     float shift=abs(tone(texture2D(tex,uv).rgb)-t);
     return smoothstep(.022,.24,shift)*.66+smoothstep(.004,.023,slope)*.58;
   }
   // The shafts share the engraving's depth buffer. Three taps towards
   // the light detect ridges and rooflines in front of the lit surface.
   float occluder(vec2 stepUV,float d){
     float nearD=linearDepth(texture2D(depth,st+stepUV).x);
     return smoothstep(.012,.085,(d-nearD)/range.z);
   }
   vec3 sunlight(vec3 col,float d,float contour,float grain){
     vec2 aspect=vec2(shafts.z,1.)/min(1.,shafts.z);
     vec2 p=(st-shafts.xy)*aspect;
     vec2 towardSun=vec2(-.14,.94)-p;
     float fan=-towardSun.x/max(.13,towardSun.y);
     // Shafts fall from above the pediment. The broad component catches
     // the surrounding dust while narrow streaks keep the engraving legible.
     float beam=.98*exp(-330.*pow(abs(fan-.14),2.))
               +.67*exp(-1800.*pow(abs(fan-.224),2.))
               +.48*exp(-500.*pow(abs(fan-.31),2.))
               +.51*exp(-980.*pow(abs(fan-.015),2.))
               +.21*exp(-3900.*pow(abs(fan+.065),2.));
     float mist=exp(-4.1*dot(p-vec2(-.05,.11),p-vec2(-.05,.11)));
     float veil=smoothstep(-.56,.18,p.y)*(1.-smoothstep(.48,.93,p.y));
     float scatter=beam*veil*(.94+.09*sin(fan*142.)+.06*sin(fan*445.))+.32*mist+.045;
     if(scatter>.001){
       vec2 path=towardSun/aspect;
       float cover=.44*occluder(path*.027,d)+.34*occluder(path*.073,d)+.22*occluder(path*.154,d);
       scatter*=1.-.64*cover;
     }
     // The star or cross catches the light only while visible.
     vec2 delta=(st-glint.xy)*aspect;
     float halo=exp(-190.*dot(delta,delta))*smoothstep(-.025,.02,(d-glint.z)/range.z);
     float amount=shafts.w*(1.12*scatter+.55*halo)*(.97+grain*.06);
     vec3 lit=mix(col,vec3(1.,.975,.857),min(.78,amount*.81)*(1.-.84*min(contour,1.)));
     return min(vec3(1.),lit+vec3(.064,.043,.022)*amount*(1.-.72*min(contour,1.)));
   }
   void main(){
     vec2 px=gl_FragCoord.xy;
     float g=noise(px)-.5;
     float fibers=noise(floor(px*vec2(.054,.86)))-.5;
     vec2 wobble=vec2(sin(px.y*.23+px.x*.05),sin(px.x*.26-px.y*.08));
     vec2 uv=st+pixel*(.38*vec2(g,noise(px.yx)-.5)+.21*wobble)*(1.-colorMix);
     float z=texture2D(depth,uv).x,d=linearDepth(z);
     vec3 pigment=texture2D(tex,uv).rgb;
     float v=tone(pigment);
     vec2 x=vec2(pixel.x,0.)*.86,y=vec2(0.,pixel.y)*.86;
     float contour=(line(tex,depth,uv+x,d,v)+line(tex,depth,uv-x,d,v)+line(tex,depth,uv+y,d,v)+line(tex,depth,uv-y,d,v))*.38;
     float darkness=(1.-v)*mix(1.,.57,isHotel);
     // Blend the prints after edge detection so a partially revealed tree
     // never invents a third silhouette between two depth samples.
     if(blend>0.){
       float low=tone(texture2D(under,uv).rgb);
       float dist=linearDepth(texture2D(underZ,uv).x);
       float edges=(line(under,underZ,uv+x,dist,low)+line(under,underZ,uv-x,dist,low)
              +line(under,underZ,uv+y,dist,low)+line(under,underZ,uv-y,dist,low))*.38;
       contour=mix(contour,edges,blend);
       darkness=mix((1.-v)*.57,1.-low,blend);
       d=mix(d,dist,blend);
     }
     darkness=clamp(darkness,0.,1.);
     float hatch=sin(px.x*1.35+px.y*.9+g*.65+1.6*sin(px.y*.044));
     float crosshatch=sin(px.x*.81-px.y*1.72+fibers);
     float wide=smoothstep(210.,1170.,range.z);
     float stipple=.56+.25*smoothstep(.34,.91,hatch)+.14*smoothstep(.7,1.,crosshatch)+g*.19;
     float ink=clamp(darkness*stipple+contour*mix(.61,.41,wide),0.,.86);
     float fog=1.-smoothstep(1.04,1.91,d/range.z);
     vec2 a=(st-.5)*2.;
     float vignette=1.-smoothstep(.57,1.17,length(a*vec2(.82,1.14)));
     float edge=mix(vignette*(1.-smoothstep(.48,.86,a.y)),1.-smoothstep(.67,1.2,abs(a.y)),focus*.71);
     vec3 paper=vec3(.985,.95,.858)+g*.042+fibers*.017;
     vec3 col=paper-mix(vec3(.635,.605,.56),vec3(.65,.62,.56),isHotel)*ink*edge*fog;
     if(hot.z>0. && z<1.){
       vec4 w=inverseVP*vec4(uv*2.-1.,z*2.-1.,1.);
       vec2 b=(w.xz/w.w-hot.xy)/hot.zw;
       float angle=atan(b.y,b.x);
       float r=length(b)+.095*sin(angle*3.)+.05*sin(angle*7.);
       float mask=(1.-smoothstep(.97,1.,r))*(.05+.24*smoothstep(.24,.85,sin((px.x+px.y)*.89))+.67*smoothstep(.92,.96,r));
       col=mix(col,vec3(.77,.22,.12),mask*(.42+.58*smoothstep(.6,.96,r)));
     }
     vec3 light=mix(pigment*.99+vec3(.025,.018,.012),vec3(.85,.82,.7),smoothstep(2.8,8.,d/range.z)*.66);
     col=mix(col,light,colorMix);
     // Keep the engraving visible through a light terracotta wash.
     float clay=smoothstep(.14,.32,pigment.r-pigment.b);
     float blue=smoothstep(.12,.28,pigment.b-pigment.r);
     col=mix(col,mix(col,pigment,.37+.29*blue),tileWash*max(blue,clay)*edge*fog);
     if(shafts.w>0.)col=sunlight(col,d,contour,g);
     gl_FragColor=vec4(col,1.);
   }`
 });
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),effect));
 render.setClearColor(0xfff7e6);
 host.append(view);
 const {sin,cos,exp,log,min,max,PI,hypot}=Math;
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=(a,l,h)=>max(l,min(a,h));
 const smooth=t=>t*t*(3-2*t);
 const regions=[
   ['Entrada',-53,8,26,1.94],['Recepção',-35,14,28,-2.56],['Restaurante',-31.75,-19.95,27,.28],
   ['Quadra',-18,11,30,2.85],['Ponte',-4,-21,25,-.62],['Piscinas',2,13,34,1.92],
   ['Quedas',-1,34,29,.44],['Chalés',43,25,38,-1.18],['Jardim',35,45,34,2.65],['Redes',15,5,20,1.14]
 ];
 const waterClock={value:0};
 let waterTimer;
 let decoded=false,loading,source,warmup;
 // Only fetch the detailed asset on intent. Keep GPU work out of map panning.
 function fetchVenue(){
   return source??=load('maquete').catch(err=>{source=null;throw err});
 }
 function decodeHotel(){
   hotel.visible=true;
   const sun=new T.OrthographicCamera(-102,102,100,-100,5,420);
   sun.position.set(-79,181,101);sun.lookAt(0,0,24);sun.updateMatrixWorld();
   const shadows=new T.WebGLRenderTarget(1536,1536);
   shadows.depthTexture=new T.DepthTexture(1536,1536,T.UnsignedIntType);
   const shader=new T.ShaderMaterial({
     uniforms:{
       waterClock,
       sunlight:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},
       occlusion:{value:shadows.depthTexture}
     },
     side:T.DoubleSide,
     vertexShader:`attribute vec3 rgb;varying vec3 c,p;
       void main(){c=rgb;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec3 c,p;
       uniform mat4 sunlight,modelMatrix;
       uniform float waterClock;
       float waveHash(vec2 a){
         vec3 v=fract(a.xyx*vec3(.1031,.103,.0973));
         v+=dot(v,v.yzx+33.33);
         return fract((v.x+v.y)*v.z);
       }
       float waveNoise(vec2 p){
         vec2 a=floor(p),t=fract(p); t=t*t*(3.-2.*t);
         return mix(mix(waveHash(a),waveHash(a+vec2(1.,0.)),t.x),
                    mix(waveHash(a+vec2(0.,1.)),waveHash(a+1.),t.x),t.y);
       }
       uniform sampler2D occlusion;
       void main(){
         vec3 n=normalize(cross(dFdx(p),dFdy(p)));
         float l=.75+.33*max(0.,dot(n,normalize(vec3(-.33,.87,.42))))+.07*n.y;
         vec3 uv=(sunlight*vec4(p,1.)).xyz*.5+.5;
         float shade=0.;
         if(max(abs(uv.x-.5),abs(uv.y-.5))<.5){
           for(int i=0;i<2;i++)for(int j=0;j<2;j++){
             float occluder=texture2D(occlusion,uv.xy+(vec2(float(i),float(j))-.5)/1536.).r;
             shade+=.25*smoothstep(.00036,.00145,uv.z-occluder);
           }
         }
         vec3 lit=c*l*mix(vec3(1.),vec3(.69,.735,.81),shade);
         #ifdef POOL
           // Local +Z follows the main creek. The side channel runs diagonally.
           float sideArm=1.-smoothstep(-14.,-9.,p.x);
           float fast=max(sideArm,smoothstep(0.,4.,max(-22.-p.z,p.z-34.)));
           float t=waterClock;
           vec2 flowUV=vec2(p.x-.43*sideArm*p.z,p.z+.25*sideArm*p.x);
           float v=flowUV.y-t*mix(.32,1.28,fast);
           float swell=sin(flowUV.x*2.1+v*3.8+t*.39)+.6*sin(v*5.4-flowUV.x*3.2);
           vec2 stream=vec2(flowUV.x,v)*vec2(2.1,5.3);
           float crest=waveNoise(stream+.55*swell);
           float ripple=waveNoise(stream*vec2(1.76,1.93)+vec2(t*.43,swell+t*.33));
           vec3 eye=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz);
           float fresnel=pow(1.-max(.0,eye.y),2.);
           float sky=.52+.18*cos(p.x*.43-p.z*.29+swell*.45)+.23*sin(p.x*1.1+v*.84);
           float light=(1.-.76*shade)*sky;
           lit+=vec3(.32,.45,.54)*(.26+fresnel)*light*(.09+crest+.6*ripple);
           float spark=smoothstep(.66,.95,crest)*smoothstep(.42,.83,ripple);
           lit+=vec3(.85,.82,.71)*spark*light*(.48+.28*fast);
         #elif defined(FALL)
           float t=waterClock;
           float u=p.x*17.+sin(p.z*3.+p.x*5.)+.24*sin(t*2.8+p.y*4.);
           float v=(p.z-p.y)*6.-t*13.;
           float streak=sin(v+2.*sin(u)+sin(.53*v-u))*.5+.5;
           float bubbles=smoothstep(.51,.99,streak)*(.54+.39*sin(u*2.+.53*v));
           lit=mix(lit,vec3(.98,.95,.84),(.12+.51*bubbles+.14*streak)*(1.-shade*.44));
         #elif defined(FOAM)
           float wave=.5+.5*sin(11.*p.x+17.*p.z-6.*waterClock+sin(p.x*7.-waterClock*3.));
           lit=mix(lit*.63,vec3(.99,.97,.9),wave*(1.-.6*shade));
         #endif
         gl_FragColor=vec4(lit,1.);
       }`
   });
   const wet={};
   for(const tag of ['water','fall','foam']){
     wet[tag]=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:shader.vertexShader,
       fragmentShader:shader.fragmentShader,uniforms:shader.uniforms,
       defines:{[tag==='water'?'POOL':tag.toUpperCase()]:1}});
   }
   for(const key of Object.keys(window.maquete)){
     const encoded=window.maquete[key];
     const s=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
     const data=new DataView(s.buffer,s.byteOffset,s.byteLength);
     const pos=new Float32Array(s.length/21*9),rgb=new Uint8Array(pos.length);
     for(let i=0,n=0;i<s.length;i+=21){
       for(let j=0;j<9;j++,n++){
         pos[n]=data.getInt16(i+j*2,true)*.01;
         rgb[n]=data.getUint8(i+18+j%3);
       }
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.BufferAttribute(pos,3));
     g.setAttribute('rgb',new T.BufferAttribute(rgb,3,true));
     const mesh=new T.Mesh(g,wet[key]||shader);
     if(wet[key])mesh.layers.enable(1);
     hotel.add(mesh);
   }
   coverRoofs(T,hotel,shader);
   // Bake sunlight only once, irrespective of user orbit.
   const depthMat=new T.MeshBasicMaterial({side:T.DoubleSide});
   hotel.overrideMaterial=depthMat;
   render.setRenderTarget(shadows);render.render(hotel,sun);render.setRenderTarget(null);
   hotel.overrideMaterial=null;depthMat.dispose();
   delete window.maquete;
   decoded=true;
   const c=$('#inset canvas'),top=new T.OrthographicCamera(-73,73,54,-54,1,400);
   top.position.set(-5,180,12);top.up.set(0,0,-1);top.lookAt(-5,0,12);
   // Keep the atlas drawing buffer intact. Resizing it twice in one frame
   // can leave WebKit presenting an empty canvas after opening the inset.
   const insetTarget=new T.WebGLRenderTarget(c.width,c.height);
   const ctx=c.getContext('2d'),snapshot=ctx.createImageData(c.width,c.height);
   try{
     render.setRenderTarget(insetTarget);render.render(hotel,top);
     const pixels=new Uint8Array(snapshot.data.length),stride=c.width*4;
     render.readRenderTargetPixels(insetTarget,0,0,c.width,c.height,pixels);
     // WebGL reads the bottom row first.
     for(let y=0;y<c.height;y++)snapshot.data.set(pixels.subarray(y*stride,(y+1)*stride),(c.height-y-1)*stride);
     ctx.putImageData(snapshot,0,0);
   }finally{
     render.setRenderTarget(null);insetTarget.dispose();
   }
   hotel.position.copy(anchor);hotel.scale.setScalar(anchor.k);
   hotel.visible=false;city.add(hotel);
 }
 let W,H,portrait,markerBottom,current=-1,zone=-1,hover=-1,job=0,raf=0,drag=null,flight=null,pose;
 const scenePins=[],little=[],big=[];
 const button=(root,i,label,action,over)=>{
   if(root===host&&action===select&&i>=6)label=spots[i][2];
   const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0');
   b.className='marker';b.dataset.label=label;b.setAttribute('aria-label',label);
   b.onclick=()=>action(i);
   b.onfocus=b.onpointerenter=()=>over(i);b.onblur=b.onpointerleave=()=>over(-1);
   root.append(b);return b;
 };
 spots.forEach(([label],i)=>scenePins.push(button(host,i,label,select,highlight)));
 const inset=$('#inset');
 inset.innerHTML='<div class="plan"><canvas width="584" height="432"></canvas></div><div class="key"></div>';
 function localHover(i){
   hover=i;
   for(const list of [big,little,$('#inset .key').children ])Array.from(list).forEach((b,j)=>b.classList.toggle('active',i===j));
   draw(false);
 }
 regions.forEach(([label,x,z],i)=>{
   big.push(button(host,i,label,orbit,localHover));
   const mark=button(inset.firstChild,i,label,orbit,localHover);
   mark.style.left=(x+78)/1.46+'%';mark.style.top=(z+42)/1.08+'%';
   little.push(mark);
   const key=button(inset.lastChild,i,label ,orbit,localHover);
   key.textContent=key.textContent+' '+label;
 });
 const mini=inset.querySelector('canvas');
 const compass=document.createElement('i');
 compass.className='bearing';compass.setAttribute('aria-hidden','true');mini.after(compass);
 const toggle=document.createElement('button');toggle.className='small fold';
 toggle.setAttribute('aria-controls','miniPlan');inset.firstChild.id='miniPlan';
 inset.append(toggle);
 function fold(small){
   inset.classList.toggle('folded',small);toggle.setAttribute('aria-expanded',!small);
   toggle.textContent=small?'＋ Minimapa':'− Minimapa';
 }
 toggle.onclick=()=>fold(!inset.classList.contains('folded'));
 fold(false);
 function closestRegion(event){
   const rect=mini.getBoundingClientRect();
   const x=(event.clientX-rect.left)*146/rect.width-78,z=(event.clientY-rect.top)*108/rect.height-42;
   let region=0,best=Infinity;
   regions.forEach(([,a,b],i)=>{
     const d=hypot(x-a,z-b);
     if(d<best){region=i;best=d}
   });
   return region;
 }
 mini.onpointermove=e=>localHover(closestRegion(e));
 mini.onpointerleave=()=>localHover(-1);
 mini.onclick=e=>orbit(closestRegion(e));
 let streetView=false,plazaView=false;
 function base(){
   const fit=w=>max(1,w/cam.aspect);
   if(current<0)return [-70,0,398,1870*fit(1.54),1.24,.565,0,0,0];
   if(current===1&&zone<0)return hotelPose([-6,1,13,158*fit(1.16),.23,1.1,1,1,0]);
   if(current===1){
     const [,x,z,r,a]=regions[zone];return hotelPose([x,zone===7?3.8:zone===6?-1:zone===2?3.8:zone===9?2.15:1.1,z,r*fit(.69),a,zone===2?.74:.6,0,1,1]);
   }
   if(current===0&&plan.visible)return [0,1,19,57*fit(1.11),2.91,1.21,1,0,0];
   const p=pins[current],d=[83,0,490,62,76,97][current];
   if(current===2)return [p.x,p.y+3,p.z-55,490*fit(1.11),.50,.82,1,0,0];
   if(current===3)return [p.x,p.y+7,p.z,62*fit(1.15),1.92,.51,1,0,0];
   if(current>=6){
     if(current===7)return plazaView
       ? [53,p.y+2,-218,86*fit(1.15),-1.58,portrait?1.05:.83,1,0,0]
       : [p.x-2,p.y+4.45,p.z-2,40*fit(1.15),-2.1,portrait?.52:.42,1,0,0];
     if(current===9&&streetView)return [p.x,p.y+3.38,p.z,30*fit(1.15),-.78,.36,1,0,0];
     const [h,r,a,b]=[[3,216,.28,.64],null,[3.8,41,1.32,.40],[2.8,49,-.56,portrait?.98:.88],[5.35,28,-.81,.285]][current-6];
     // Aim beyond the street gate, halfway down the long plot.
     const yard=current===9?11:0;
     return [p.x+yard*sin(.9),p.y+h,p.z-yard*cos(.9),r*fit(1.15),a,b,1,0,0];
   }
   return [p.x,p.y+(current===0?5:3),p.z+(current===0?7:0),d*fit(1.06),
     [2.77,0,.46,.26,.14,.58][current],[.52,0,.74,.63,.49,.74][current],1,0,0];
 }
 function go(end,ms=1850){

   const start=pose.slice();
   start[9]??=start[6];end[9]??=end[6];
   end[4]=start[4]+Math.atan2(sin(end[4]-start[4]),cos(end[4]-start[4]));
   if(reduced.matches){flight=null;pose=end}
   else flight={start,end,ms,t0:performance.now()};
   draw();
 }
 function interpolate(now){
   const {start:a,end:b,t0,ms}=flight;
   const t=clamp((now-t0)/ms,0,1),f=smooth(t),swap=a[7]!==b[7];
   if(swap){ // Interpolate in atlas coordinates, including the compressed view.
     const entering=b[7]===1,from=entering?a:b,to=entering?b:a;
     const u=entering?t:1-t,k=smooth(u);
     const unfolded=lerp(from[9],1,smooth(min(1,u/.64)));
     const dest=new T.Vector3(to[0],to[1],to[2]);
     dest.lerp(compress(dest),1-unfolded);
     const mix=1-(1-k)**4;
     pose=from.map((v,i)=>lerp(v,to[i],k));
     pose[0]=lerp(from[0],dest.x,mix);pose[1]=lerp(from[1],dest.y,mix);pose[2]=lerp(from[2],dest.z,mix);
     const span=hypot(from[0]-dest.x,from[2]-dest.z);
     pose[3]=exp(lerp(log(from[3]),log(to[3]),k))+max(0,span*.6-from[3])*(1-mix)*sin(PI*k);
     pose[7]=lerp(from[7],to[7],smooth(clamp((u-.65)/.28,0,1)));
     pose[9]=unfolded;
   }else{
     const inward=a[3]>b[3],delta=hypot(a[0]-b[0],a[2]-b[2]);
     const move=inward?1-(1-f)**2:f*f;
     pose=a.map((v,i)=>lerp(v,b[i],i<3?move:f));
     pose[3]=exp(lerp(log(a[3]),log(b[3]),f))+delta*.51*sin(PI*f)**2;
     if(delta>5000)pose[5]+=.4*sin(PI*f)**2;
   }
   if(t>=1){pose=b;flight=null}
 }
 // Hover changes ink only. The last colour and depth buffers remain valid
 // until the camera, viewport or geometry changes.
 let geometryDirty=true,wheeling=false,wheelEnd;
 function draw(rebuild=true){
   geometryDirty||=rebuild;
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function resize(){
   W=host.clientWidth;H=host.clientHeight;portrait=W<=H;
   markerBottom=null;
   const ratio=min(devicePixelRatio,1.7,Math.sqrt(1800000/(W*H)));
   render.setSize(Math.round(W*ratio),Math.round(H*ratio),false);
   rt.setSize(view.width,view.height);
   moving.setSize(Math.round(view.width*.72),Math.round(view.height*.72));
   cam.aspect=W/H;
   if(!pose||!flight&&!drag)pose=base();
   else if(flight){flight.end=base();flight.end[9]=flight.end[6]}
   draw();
 }
 function project(p){
   const q=(current<0?compress(p):p.clone()).project(cam);return [(q.x+1)*W/2,(1-q.y)*H/2,q.z];
 }
 let visible=[];
 function markers(list,points,show){
   const centers=[];
   if(show&&current<0&&!atlas.classList.contains('zoom')){
     markerBottom??=portrait?min(.72*H,$('#tools3').offsetTop-20):min(.84*H,H-88);
   }
   const bottom=current<0?(markerBottom??.72*H):portrait?.49*H:.84*H;
   list.forEach((b,i)=>{
     b.hidden=!show;if(!show)return;
     let [x,y,z]=project(points[i]);
     if(list===scenePins&&i===6&&pose[3]>=base()[3]*.76&&x<.061*W&&z<1){x=.061*W;y=clamp(y,90,H*.69)}
     else if(list===scenePins&&i===2){x=!portrait&&H<=570?.70*W:.85*W;y=.34*H;b.classList.add('far')}
     else if(z>1||z< -1||x<0||x>W||y<0||y>H){b.hidden=true;return}
     const origin=[x,y];
     if(list===scenePins&&i!==2){
       const close=smooth(clamp((790-pose[3])/530,0,1));
       x+=close*(i===1?-93:60);
       y-=close*(i===1?70:61);
     }
     x=clamp(x,22,W-22);y=clamp(y,H*.12,bottom);
     for(let n=0;n<9&&centers.some(([a,b])=>hypot(x-a,y-b)<(portrait?33:40));n++){
       const angle=n*2.4+i*1.3,r=(portrait?34:43)*(1+n*.2);
       x=clamp(origin[0]+r*cos(angle),19,W-19);y=clamp(origin[1]+r*sin(angle),H*.13,bottom);
     }
     centers.push([x,y]);b.style.left=x+'px';b.style.top=y+'px';
     const halfLabel=min(W/2,20+4.3*b.dataset.label.length);
     b.style.setProperty('--label-x',clamp(x,halfLabel,W-halfLabel)-x+'px');
     const dx=origin[0]-x,dy=min(origin[1],bottom)-y;
     b.style.setProperty('--stem',hypot(dx,dy)+'px');b.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
     visible.push([origin[0],origin[1],i]);
   });
 }
 const hotelPins=regions.map(([,x,z])=>place(x,2,z));
 // Cross on the scaled bell tower and star above the fifth landing.
 const cross=new T.Vector3(0,17.70*1.28,2.3*1.14);
 const star=pins[3].clone().add(new T.Vector3(-1,21.05,-10.75).applyAxisAngle(new T.Vector3(0,1,0),1.71));
 const lamp=new T.Vector3();
 let litRegion=-1;
 function frame(now){
   raf=0;
   clearTimeout(waterTimer);
   waterClock.value=reduced.matches?0:now*.001;
   if(flight)interpolate(now);
   const [x,y,z,r,a,b,off,local,color]=pose;
   cam.position.set(x+r*sin(a)*cos(b),y+r*sin(b),z+r*cos(a)*cos(b));cam.lookAt(x,y,z);
   cam.near=max(.14,r*.012);cam.far=max(1800,r*3.3);
   cam.setViewOffset(W,H,portrait?0:off*W*.182,portrait?H*.202*off:0,W,H);
   cam.updateMatrixWorld();
   uni.range.value.set(cam.near,cam.far,r);
   uni.inverseVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
   // The atlas stays in graphite. Pigment comes in over the last part
   // of the flight, with the same fade on the way back to the map.
   uni.tileWash.value=smooth(clamp((off-.58)/.42,0,1))*(1-smooth(clamp((r/max(1,1.15/cam.aspect)-52)/51,0,1)));
   uni.focus.value=off;uni.colorMix.value=color;uni.isHotel.value=local;
   if(current===0||current===3)litRegion=current;
   else if(!flight)litRegion=-1;
   uni.shafts.value.w=0;
   if(litRegion>=0&&off>.55&&!local){
     const strength=smooth(clamp((off-.55)/.45,0,1))*(1-smooth(clamp((b-.81)/.39,0,1)));
     uni.shafts.value.set(.5-(portrait?0:.182*off),.5+(portrait?.202*off:0),W/H,strength);
     lamp.copy(litRegion===0?cross:star).applyMatrix4(cam.matrixWorldInverse);
     const depth=-lamp.z;
     lamp.applyMatrix4(cam.projectionMatrix);
     uni.glint.value.set(.5+.5*lamp.x,.5+.5*lamp.y,depth);
   }
   const hp=local?hotelPins[hover]:current<0&&pins[hover]?compress(pins[hover]):pins[hover];
   if(!flight&&hp&&(local&&zone<0||current<0)){
     const size=local?9*anchor.k:[56,39,180,42,43,74,68,15,15,13,14][hover];
     uni.hot.value.set(hp.x,hp.z,size,size*1.13);
   }else uni.hot.value.z=0;
   const target=flight||drag?.moved||wheeling?moving:rt;
   if(geometryDirty||uni.tex.value!==target.texture){
     const overlap=local>0&&local<1;
     uni.blend.value=overlap?1-local:0;
     landscape.visible=local<1;hotel.visible=false;
     if(landscape.visible)cull(x,z,r,1-(pose[9]??off),cam);
     if(overlap){
       render.setRenderTarget(rt);render.render(city,cam);
       landscape.visible=false;
     }
     if(decoded)hotel.visible=local>0;
     uni.tex.value=target.texture;uni.depth.value=target.depthTexture;
     uni.pixel.value.set(1/target.width,1/target.height);
     render.setRenderTarget(target);render.render(city,cam);
     geometryDirty=false;
   }else if(local===1&&!reduced.matches){
     // Geometry and camera are unchanged. Depth-test the animated surfaces
     // against the cached banks, bridges and trees, leaving their pixels intact.
     cam.layers.set(1);render.autoClear=false;
     render.setRenderTarget(target);render.render(hotel,cam);
     render.autoClear=true;cam.layers.set(0);
   }
   render.setRenderTarget(null);render.render(post,plane);
   visible=[];
   markers(scenePins,pins,!flight&&current<0);
   markers(big,hotelPins,!flight&&current===1&&zone<0&&local);
   if(current===1){
     inset.inert=!local||zone<0&&!!flight;
     if(zone>=0){
       compass.style.left=((x-anchor.x)/anchor.k+78)/1.46+'%';compass.style.top=((z-anchor.z)/anchor.k+42)/1.08+'%';
       compass.style.transform='translate(-50%,-50%) rotate('+(-a)+'rad)';
     }
   }
   if(current===0||current===2){
     $('#visit').disabled=!!flight;
     cut.disabled=!!flight;
   }
   if(!flight&&(current===0||current===2)){
     const pt=current===0?new T.Vector3(0,5,11):pins[2];
     const [u,v]=project(pt);visible.push([u,v,current]);
   }
   if(flight)draw();
   else if(reduced.matches){
     // Present the cached image once more when there's no animation loop.
     requestAnimationFrame(()=>{if(!raf)render.render(post,plane)});
   }
   else if(current===1&&local===1&&!reduced.matches&&!document.hidden&&document.body.dataset.step==='3'){
     waterTimer=setTimeout(()=>draw(false),zone<0?65:32);
   }
 }
 function resumeWater(){
   if(current===1)draw(false);
 }
 document.addEventListener('visibilitychange',resumeWater);
 reduced.addEventListener('change',resumeWater);

 const cut=document.createElement('button');cut.id='cut';cut.hidden=true;
 $('#visit').before(cut);
 function expose(active){
   plan.visible=active;shell.visible=!active;
   cut.textContent=active?'Ver fachada':'Ver planta em 3D';
   cut.setAttribute('aria-pressed',active);
 }
 function showYard(street){
   streetView=street;
   cut.textContent=street?'Ver o quintal':'Ver da rua';
   cut.removeAttribute('aria-pressed');
 }
 function showPlaza(wide){
   plazaView=wide;
   cut.textContent=wide?'Ver a fachada':'Ver a praça';
   cut.removeAttribute('aria-pressed');
 }
 cut.onclick=()=>{
   if(current===7)showPlaza(!plazaView);
   else if(current===9)showYard(!streetView);
   else expose(!plan.visible);
   go(base(),960);
 };
 function panel(){
   cut.hidden=current!==0&&current!==7&&current!==9;
   cut.disabled=false;$('#visit').disabled=false;
   expose(false);
   if(current===7)showPlaza(false);
   if(current===9)showYard(false);
   const color=zone>=0,local=current===1;
   atlas.classList.toggle('orbit',color);
   atlas.classList.toggle('pousada',local);
   detail.hidden=current<0||color;
   inset.hidden=!local;
   if(color)atlas.insertBefore(inset,$('#orbitBar'));
   else {detail.insertBefore(inset,$('#visit'));fold(false)}
   little.forEach((b,i)=>b.setAttribute('aria-current',i===zone?'location':'false'));
   $('#visit').hidden=local||current===7||current===10;
   $('#orbitBar').hidden=!color;
   hover=-1;
   if(color){
     $('#orbitBar span').textContent=regions[zone][0];
     const shot=[4,40,47,null,83,105,87,171,152,null][zone];
     placePhotos(spots[1][2],$('#orbitBar'),shot?'corrego-'+shot:null);
   }
 }
 async function visit(i){
   const token=++job;
   current=i;zone=-1;panel();
   host.classList.remove('loading-model');
   if(i===1&&!decoded){
     inset.inert=true;
     host.classList.add('loading-model');
     try{
       loading??=fetchVenue().then(decodeHotel);
       await loading;
     }catch(e){
       loading=null;console.error(e);
       if(token===job)$('#detail p').textContent='A maquete não abriu por aqui. Volte ao mapa pra tentar de novo.';
       return;
     }finally{if(job===token)host.classList.remove('loading-model')}
   }
   if(token!==job)return;
   go(base(),i===2?2650:2020);
 }
 function orbit(i){
   if(current!==1||!decoded)return;
   if(flight&&zone<0&&i>=0)return;
   if(zone===i)return;
   zone=i;panel();localHover(-1);go(base(),1450);
   if(i>=0)$('#returnAerial').focus({preventScroll:true});
   else $('#back').focus({preventScroll:true});
 }
 $('#returnAerial').onclick=()=>orbit(-1);
 function limitZoom(r){
   const d=base()[3];
   return current<0?clamp(r,202*max(1,.75/cam.aspect),d*1.19):clamp(r,d*.27,d*1.95);
 }
 // The remote vineyard has its own jump marker. Bound free exploration to
 // the local sites in the same compressed coordinates used by the relief.
 const localSites=pins.filter((_,i)=>i!==2).map(compress);
 const bounds=['x','z'].map(axis=>{
   const values=localSites.map(p=>p[axis]);
   return [min(...values)-200,max(...values)+200];
 });
 function constrainAtlas(p){
   if(current>=0)return;
   const [cx,,cz,wide]=base();
   const detail=smooth(clamp((1-p[3]/wide)/.72,0,1));
   const limit=(v,c,[lo,hi])=>clamp(v,lerp(c-210,lo,detail),lerp(c+210,hi,detail));
   p[0]=limit(p[0],cx,bounds[0]);
   p[2]=limit(p[2],cz,bounds[1]);
   p[1]=surface(p[0],p[2])*detail;
 }
 function control(action){
   if(flight||current===1&&!decoded||current<0&&chosen>=0)return;
   if(action==='reset'){go(base(),850);return}
   const p=pose.slice();
   if(action==='left'||action==='right')p[4]+=action==='left'?-.45:.45;
   else p[3]=limitZoom(p[3]*(action==='in'?.72:1.39));
   constrainAtlas(p);
   go(p,320);
 }
 $('#tools3').hidden=false;
 $('#tools3').onclick=e=>{if(e.target.dataset.cam)control(e.target.dataset.cam)};
 function hit(e){
   const rect=view.getBoundingClientRect();
   let found=-1,best=current===0||current===2?min(W*.24,H*.21):clamp((current===1?10:130)*H/pose[3],26,68);
   for(const [x,y,i] of visible){
     const d=hypot(e.clientX-rect.left-x,e.clientY-rect.top-y);
     if(d<best){best=d;found=i}
   }
   return found;
 }
 const pointers=new Map();
 const pinchSpan=()=>{
   const [a,b]=pointers.values();
   return hypot(a[0]-b[0],a[1]-b[1]);
 };
 function pan(dx,dy){
   const scale=2*pose[3]*Math.tan(cam.fov*PI/360)/H;
   const lateral=-dx*scale,forward=dy*scale/sin(pose[5]),a=pose[4];
   pose[0]=drag.cx+lateral*cos(a)-forward*sin(a);
   pose[2]=drag.cz-lateral*sin(a)-forward*cos(a);
   constrainAtlas(pose);
 }
 view.onpointerdown=e=>{
   if(flight||e.button!==0)return;
   pointers.set(e.pointerId,[e.clientX,e.clientY]);
   view.setPointerCapture(e.pointerId);
   if(pointers.size>1){drag.moved=true;drag.span=pinchSpan();drag.r=pose[3];return}
   drag={x:e.clientX,y:e.clientY,a:pose[4],b:pose[5],cx:pose[0],cz:pose[2],moved:false,turn:e.shiftKey};
 };
 view.onpointermove=e=>{
   if(drag){
     if(!pointers.has(e.pointerId))return;
     pointers.set(e.pointerId,[e.clientX,e.clientY]);
     if(drag.span!=null){
       if(pointers.size>=2){pose[3]=limitZoom(drag.r*drag.span/max(2,pinchSpan()));constrainAtlas(pose);draw()}
       return;
     }
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(hypot(dx,dy)<5&&!drag.moved)return;
     if(!drag.moved){view.style.cursor='grabbing';(current===1?localHover:highlight)(-1)}
     drag.moved=true;
     if(current<0&&!drag.turn)pan(dx,dy);
     else{
       pose[4]=drag.a-dx*.006;
       pose[5]=clamp(drag.b+dy*.005,current<0?.45:.31,zone<0?1.4:1.18);
     }
     draw();return;
   }
   const i=hit(e);view.style.cursor=i<0?'grab':'pointer';
   if(i!==hover&&(current<0||current===1))(current===1?localHover:highlight)(i);
 };
 function releasePointer(e){
   pointers.delete(e.pointerId);
   if(pointers.size)return;
   drag=null;view.style.cursor='grab';draw();
 }
 view.onpointerup=e=>{
   if(!drag)return;
   const i=hit(e);
   if(!drag.moved&&i>=0){
     if(current===0||current===2)$('#visit').click();
     else (current===1?orbit:select)(i);
   }
   releasePointer(e);
 };
 view.onlostpointercapture=view.onpointercancel=releasePointer;
 view.onpointerleave=()=>{if(!drag)(current===1?localHover:highlight)(-1)};
 let excess=0,lastWheel=0,atLimit=0;
 // Scrolling down continues the journey. A further upward scroll after
 // reaching the widest view leaves the atlas, without fighting trackpad inertia.
 atlas.addEventListener('wheel',e=>{
   if(current<0&&chosen>=0||e.ctrlKey||!atlas.classList.contains('ready')||document.body.dataset.step!=='3')return;
   const article=e.target.closest('article');
   if(article&&article.scrollHeight>article.clientHeight)return;
   e.preventDefault();
   if(flight||current===1&&!decoded||drag||!e.deltaY)return;
   const now=performance.now(),d=clamp(e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?H:1),-200,200);
   if(current<0&&d<0&&pose[3]>=limitZoom(Infinity)-.01){
     if(now-lastWheel>520)excess=0;
     if(now-atLimit>180||now-lastWheel>145)excess-=d;
     if(excess>=90){
       excess=0;
       document.documentElement.classList.remove('navigating');
       window.resetAtlas();
       goToSection(2);
     }
   }else{
     excess=0;atLimit=now;
     const next=limitZoom(pose[3]*exp(d*(current<0?-.00165:.0012)));
     if(next!==pose[3]){
       pose[3]=next;
       constrainAtlas(pose);
       wheeling=true;clearTimeout(wheelEnd);
       wheelEnd=setTimeout(()=>{wheeling=false;draw()},120);
       draw();
     }
   }
   lastWheel=now;
 },{passive:false});
 new ResizeObserver(resize).observe(host);
 resize();
 function wineZoom(){
   if(current!==2)return;
   const p=pins[2];
   go([p.x-23,p.y+2,p.z+19,48,1.02,.28,0,0,0,1],1650);
 }
 return {visit,wineZoom,reset:()=>{if(current===2)go(base(),850);else control('reset')},back:()=>{if(zone<0)return false;orbit(-1);return true},mark:i=>{
   clearTimeout(warmup);
   if(i===1&&current<0&&!decoded&&!navigator.connection?.saveData){
     warmup=setTimeout(()=>fetchVenue().catch(()=>{}),260);
   }
   scenePins.forEach((b,j)=>b.classList.toggle('active',i===j));
   hover=i;draw(false);
 }};
}
