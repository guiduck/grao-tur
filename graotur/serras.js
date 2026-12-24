// Offline surface in local metres. Only the 3D model receives vertical scale.
// The profile, contour spacing and selected elevations use the unscaled samples.
function serraTrilhas(canvas,svg,data){
 const smallScreen=matchMedia('(max-width:640px) and (orientation:portrait),(max-height:590px) and (orientation:landscape) and (pointer:coarse)');
 const T=THREE,{x,z,step,w,h}=data;
 const decode=s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0));
 const field=new Uint16Array(decode(data.surface).buffer),forest=decode(data.forest);
 const clamp=(a,l,b)=>Math.min(b,Math.max(l,a));
 const cell=(u,v)=>clamp(Math.round((v-z)/step),0,h-1)*w+clamp(Math.round((u-x)/step),0,w-1);
 function height(u,v){
   const i=clamp((u-x)/step,0,w-1.001),j=clamp((v-z)/step,0,h-1.001);
   const k=Math.floor(j)*w+Math.floor(i),a=i%1,b=j%1;
   return ((field[k]&2047)*(1-a)+(field[k+1]&2047)*a)*(1-b)+
          ((field[k+w]&2047)*(1-a)+(field[k+w+1]&2047)*a)*b;
 }
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,65000);
 const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
 const gpu=context&&new T.WebGLRenderer({canvas,context,antialias:true,alpha:true});
 const ctx=!gpu&&canvas.getContext('2d');
 const palette=[[.73,.74,.59],[.87,.82,.65],[.96,.89,.73],[.85,.75,.57],[.76,.65,.54],[.83,.77,.68],[.57,.72,.68],[.67,.77,.65]];
 const ground=new T.ShaderMaterial({
   side:T.DoubleSide,
   vertexShader:`
    attribute vec3 pigment;
    varying vec3 ink, N;
    varying float altitude;
    void main(){
      altitude=position.y;
      ink=pigment;
      N=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 ink, N;
    varying float altitude;
    void main(){
      vec3 n=normalize(N);
      float sun=max(dot(n,normalize(vec3(-.54,.77,.38))),0.);
      float shade=1.-sun;
      vec2 p=gl_FragCoord.xy;
      float h=altitude/25.;
      float d=abs(fract(h+.5)-.5);
      float pixel=max(fwidth(h),.00001);
      float contour=(1.-smoothstep(.18,1.10,d/pixel))*(1.-smoothstep(.28,.75,pixel));
      float major=1.-step(.5,mod(floor(h+.5),4.));
      float grain=fract(52.982*fract(dot(p,vec2(.06711,.00584))));
      float hatch=smoothstep(.54,.99,sin(.95*p.x+.58*p.y+grain*.45));
      vec3 color=ink*(1.13-.37*shade)-vec3(.09,.086,.077)*hatch*shade;
      color-=vec3(.17+.09*major)*contour;
      gl_FragColor=vec4(color+(grain-.5)*.042,1.);
    }`
 });
 const foliage=new T.ShaderMaterial({
   side:T.DoubleSide,
   vertexShader:`
    attribute vec3 pigment;
    varying vec3 tone;
    void main(){
      tone=pigment;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 tone;
    void main(){ gl_FragColor=vec4(tone,1.); }`
 });
 let route,originX,originZ,base,heading,stretch,span,size,model,canopy;
 function mesh(p,c,indices,material){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('pigment',new T.Float32BufferAttribute(c,3));
   if(indices){g.setIndex(indices);g.computeVertexNormals()}
   const obj=new T.Mesh(g,material);
   obj.scale.y=stretch;scene.add(obj);return obj;
 }
 function clear(){
   for(const item of [model,canopy])if(item){scene.remove(item);item.geometry.dispose()}
 }
 function build(index){
   clear();
   const coords=data.routes[index],a=coords[0],b=coords.at(-1);
   heading=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const X=coords.map(p=>p[0]),Z=coords.map(p=>p[1]);
   originX=(Math.min(...X)+Math.max(...X))/2;originZ=(Math.min(...Z)+Math.max(...Z))/2;
   span=Math.hypot(b[0]-a[0],b[1]-a[1]);
   let dist=0;
   route=[[a[0],height(...a),a[1],0]];
   for(let j=1;j<coords.length;j++){
     const [u,v]=coords[j-1],du=coords[j][0]-u,dv=coords[j][1]-v;
     const len=Math.hypot(du,dv),count=Math.ceil(len/15);
     for(let k=1;k<=count;k++){
       const U=u+du*k/count,V=v+dv*k/count;
       route.push([U,height(U,V),V,dist+len*k/count]);
     }
     dist+=len;
   }
   const heights=route.map(p=>p[1]),min=Math.min(...heights),max=Math.max(...heights);
   base=(max+min)/2;
   stretch=clamp(Math.round(span*.24/(max-min)),2,6);
   size=Math.max(span*1.04,3600);
   const stride=Math.max(1,Math.ceil(size*2/(step*350)))*step;
   const i0=Math.max(0,Math.floor((originX-size-x)/step)),j0=Math.max(0,Math.floor((originZ-size-z)/step));
   const lo=x+i0*step,top=z+j0*step;
   const cols=1+Math.floor((Math.min(x+step*(w-1),originX+size)-lo)/stride);
   const rows=1+Math.floor((Math.min(z+step*(h-1),originZ+size)-top)/stride);
   const positions=[],colors=[],triangles=[];
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     const u=lo+i*stride,v=top+j*stride,k=cell(u,v),m=field[k];
     positions.push(u,m&2047,v);
     colors.push(...palette[m>>11]);
     if(i&&j){
       const q=j*cols+i;
       triangles.push(q-cols-1,q-1,q,q-cols-1,q,q-cols);
     }
   }
   model=mesh(positions,colors,triangles,ground);
   // Tree symbols describe cover, not individual surveyed trees. A 3x3 count
   // gates each crown; a grass, rock, water or built cell stays free of trees.
   let seed=79;
   const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const p=[],c=[];
   function tri(a,b,d,l){p.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(l*.965,l,l*.82)}
   for(let i=0;i<8200;i++){
     const u=originX+(rnd()-.5)*span*1.55,v=originZ+(rnd()-.5)*span*1.45;
     if(u<lo||u>lo+(cols-1)*stride||v<top||v>top+(rows-1)*stride)continue;
     const k=cell(u,v),type=field[k]>>11,trees=(forest[k]&15)/9;
     if(type>1||rnd()>(type===0?trees:.24))continue;
     const radius=span*(.0031+rnd()*.005)*(type===0?1:.55);
     const H=height(u,v),tall=radius*(1.45+rnd())/stretch;
     const apex=[u-radius*.22,H+tall,v],root=[u,H-radius/stretch,v];
     // A narrow, grounded ink shadow on the downslope side of the crown.
     const mark=(dx,dz)=>[u+dx*radius,height(u+dx*radius,v+dz*radius)+.42,v+dz*radius];
     tri(mark(-.36,0),mark(.72,.76),mark(1.96,.55),.54);
     tri(mark(-.36,0),mark(.76,-.42),mark(1.96,.55),.55);
     const hue=.67+rnd()*.17+(type===1?.07:0);
     const ring=Array.from({length:6},(_,j)=>{
       const t=j*Math.PI/3,r=radius*(.8+.35*rnd());
       return [u+Math.cos(t)*r,H+tall*(.44+rnd()*.2),v+Math.sin(t)*r];
     });
     for(let j=0;j<6;j++){
       const a=ring[j],b=ring[(j+1)%6],l=hue-.13*Math.cos((j+.5)*Math.PI/3);
       tri(a,b,apex,l);tri(a,b,root,l-.23);
     }
   }
   canopy=mesh(p,c,null,foliage);
   return {route,stretch,biome:data.biomes[forest[cell(...a)]>>4],min,max};
 }
 let projected;
 function probe(progress){
   const dot=svg.querySelector('.probe');
   dot.style.display=progress<0?'none':'';
   if(progress>=0&&projected){dot.setAttribute('cx',projected[progress][0]);dot.setAttribute('cy',projected[progress][1])}
 }
 function draw(turn,tilt,progress=-1,plan=null){
   // Local X is east and Z is south. Looking straight down keeps north
   // at the top and preserves horizontal distances on both renderers.
   const C=plan?1:Math.cos(heading+turn),S=plan?0:Math.sin(heading+turn);
   const st=plan?1:Math.sin(tilt),ct=plan?0:Math.cos(tilt);
   const screen=([u,H,v])=>[(u-originX)*C+(v-originZ)*S,((v-originZ)*C-(u-originX)*S)*st-(H-base)*stretch*ct];
   const path=route.map(screen);
   const bounds=[0,1].map(i=>{
     const a=path.map(p=>p[i]),l=Math.min(...a),r=Math.max(...a);
     return [(r+l)*.5,r-l];
   });
   const [[mx,width],[my,depth]]=bounds;
   // Fit the relief and its SVG overlay to the same visible area, including
   // wider, shallow canvases on phones. Keep the desktop view at 1000 × 700.
   const mobile=!plan&&smallScreen.matches;
   const vh=mobile?1000*canvas.clientHeight/Math.max(1,canvas.clientWidth):700;
   const center=vh/2+4;
   svg.setAttribute('viewBox','0 0 1000 '+vh);
   const scale=plan?Math.min(860/width,520/depth)*plan.zoom:mobile?
     Math.min(860/width,Math.max(1,vh*.78-44)/depth,1160/span):Math.min(780/width,435/depth,1080/span);
   const cx=mx-(plan?.x||0)/scale,cy=my-(plan?.y||0)/scale;
   const px=([u,v])=>[500+(u-cx)*scale,center+(v-cy)*scale];
   if(gpu){
     const mid=base*(plan?1:stretch);
     model.scale.y=plan?1:stretch;
     canopy.visible=!plan;
     cam.up.set(0,plan?0:1,plan?-1:0);
     cam.position.set(originX-S*ct*30000,mid+st*30000,originZ+C*ct*30000);
     cam.lookAt(originX,mid,originZ);
     cam.left=cx-500/scale;cam.right=cx+500/scale;
     cam.top=center/scale-cy;cam.bottom=(center-vh)/scale-cy;
     cam.updateProjectionMatrix();
     gpu.render(scene,cam);
   }else{
     ctx.setTransform(canvas.width/1000,0,0,canvas.height/vh,0,0);
     ctx.clearRect(0,0,1000,vh);
     for(let j=-700;j<700;j+=7)for(let i=-510;i<510;i+=7){
       const a=cx+i/scale,d=(plan?cy:0)+j/scale,u=originX+a*C-d*S,v=originZ+a*S+d*C;
       const y=px(screen([u,height(u,v),v]))[1];
       ctx.fillStyle='rgb('+palette[field[cell(u,v)]>>11].map(n=>Math.round(n*255)).join(',')+')';
       ctx.fillRect(i+500,y,8,10);
     }
   }
   const pts=path.map(px),d=pts.map(([u,v],i)=>(i?'L':'M')+u.toFixed(1)+' '+v.toFixed(1)).join('');
   for(const el of svg.querySelectorAll('path'))el.setAttribute('d',d);
   svg.querySelectorAll('g').forEach((g,i)=>g.setAttribute('transform','translate('+pts[i?pts.length-1:0].join(' ')+')'));
   projected=pts;probe(progress);
   return scale;
 }
 return {build,draw,probe,dispose(){clear();ground.dispose();foliage.dispose();gpu?.dispose();gpu?.forceContextLoss()}};
}
