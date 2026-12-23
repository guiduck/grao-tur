// A single, transparent WebGL surface follows the two non-overlapping signposts.
// The label for each arrow comes from its original HTML button.
function initPlacas() {
  const T=window.THREE, brand=document.querySelector('.brand'), post=document.getElementById('post');
  if(!T?.ExtrudeGeometry||!brand||!post||brand.dataset.hasModel)return;
  const surfaceGL=document.createElement('canvas'), gl=surfaceGL.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return;
  const renderer=new T.WebGLRenderer({canvas:surfaceGL,context:gl,alpha:true,antialias:true});
  // WebKit can lose the transparent WebGL layer when it moves between
  // the fixed welcome and the sticky menu. Composite each painted frame
  // into a stable 2D layer there, keeping the same geometry and hit areas.
  const canvas=navigator.vendor==='Apple Computer, Inc.'?document.createElement('canvas'):surfaceGL;
  const copy=canvas!==surfaceGL&&canvas.getContext('2d');
  brand.dataset.hasModel='true';
  post.dataset.hasModel='true';
  canvas.className='sign-model';canvas.ariaHidden='true';
  renderer.setClearColor(0,0);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,1,110);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=Array.from(post.querySelectorAll('.arrow'));
  const key=new T.DirectionalLight('#ffe7c1',2.2);
  key.position.set(-5,9,9);
  const rim=new T.DirectionalLight('#ffdfa1',1.65);
  rim.position.set(2,5,-4);
  scene.add(key,rim,new T.HemisphereLight('#fff4e9','#c39d78',1.78));
  const home=new T.Group(),menu=new T.Group();
  scene.add(home,menu);
  const {sin,cos,PI}=Math,TAU=PI*2;
  let state=4427;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const unit=(lo,hi)=>lo+rand()*(hi-lo);

  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
  }
  function surface(w,h) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d');
  }
  function texture(ctx,paint=true){
    const t=new T.CanvasTexture(ctx.canvas);
    if(paint)t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  // Coarse growth rings wrap around knots, then split into finer fibres.
  function timber(idx){
    const pole=idx===-2;
    const w=1024,h=pole?112:224;
    const c=surface(w,h),relief=surface(w,h),pixels=c.createImageData(w,h),f=pixels.data;
    const bands=Float32Array.from({length:650},()=>unit(-1,1));
    const knot=unit(.08,.91)*w,at=unit(.32,.72)*h;
    for(let x=0;x<w;x++){
      const off=5*sin(x*.013)+2*cos(x*.021+idx)+x*.009;
      const dx=(x-knot)*.32;
      for(let y=0;y<h;y++){
        const d=Math.sqrt(dx*dx+(y-at)**2);
        const ring=y+off+2.6*sin(y*.038+x*.014)+18*sin((y-at)*.073)/(1+d*d*.0011);
        const t=ring+25;
        const fine=bands[Math.floor(t+rand()*.5)]*11+sin(t*1.78)*4+sin(t*4+x*.06)*6;
        const broad=sin(t*.16)*7+sin(t*.095)*5-15*Math.pow(Math.abs(sin(t*.121)),16);
        const val=fine+broad+unit(-8,8)-(12+18*cos(d*1.7))/(1+d*d*.003);
        const i=(y*w+x)*4;
        const offset=(idx%2?3:15)+val-(1-y/h)*-13;
        f[i]=100+offset;f[i+1]=53+offset*.76;f[i+2]=27+offset*.52;f[i+3]=255;
      }
    }
    c.putImageData(pixels,0,0);
    for(let i=0;i<110;i++){
      const x=unit(0,w),y=unit(0,h);
      c.lineWidth=unit(.4,2.5);
      c.strokeStyle=i%4?'#1b0b0540':'#ffdc925f';
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+28,y+unit(-3,4),x+unit(38,154),y+unit(-3,5));c.stroke();
    }
    for(let i=0;i<8;i++){
      const s=i%2?1:-1,x=s===1?0:w,y=unit(.05,.95)*h;
      c.fillStyle='#241208bb';c.beginPath();c.moveTo(x,y);
      c.lineTo(x+38*s,y-1);c.lineTo(x+unit(60,198)*s,y+4);
      c.lineTo(x+57*s,y+3);c.lineTo(x+29*s,y+6);c.lineTo(x,y+unit(4,11));c.fill();
    }
    relief.drawImage(c.canvas,0,0);
    if(!pole){
      c.textAlign='center';c.textBaseline='middle';c.font='76px Georgia,serif';
      c.shadowOffsetY=-4;c.shadowColor='#170804';c.shadowBlur=5;
      c.fillStyle='#fff8df';c.fillText(buttons[idx].textContent.trim(),w*(idx%2?.54:.46),h*.525,w*.72);
    }
    const face=new T.MeshPhongMaterial({map:texture(c),bumpMap:texture(relief,false),bumpScale:.046,shininess:12,specular:0x261a10});
    return face;
  }
  function plank(parent,idx,height,depth){
    const pole=idx===-2,arrow=idx>=0,dir=idx%2?-1:1;
    const shape=new T.Shape(),r=height/2,end=arrow?3.8:4.95;
    const points=[[-4.96,-r+.08]];
    for(let side of [-1,1]){
      for(let i=0;i<=29;i++){
        const x=-4.88+(end+4.88)*(side===-1?i:29-i)/29;
        const edge=unit(-.03,.03)+.034*sin(x*2.65+idx)+.02*sin(x*5);
        points.push([x,side*r+edge*(pole?.4:1)]);
        if(i===8||i===20)points.push([x-side*.09,side*(r-unit(.035,.085))]);
      }
      if(arrow&&side===-1)points.push([4.89,-.055],[4.9,.05]);
    }
    points.push([-4.96,r-.06],[-4.94,r*.37],[-4.80,r*.32],[-4.97,r*.29],[-4.98,-.44*r]);
    points.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](dir*x,y));
    shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.055,bevelSize:.04,bevelSegments:3});
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      uv.setXY(i,x/10+.5,y/(height+.12)+.5);
      p.setZ(i,p.getZ(i)+.022*cos(x*1.8+idx)+.029*sin(x+y));
    }
    geo.computeVertexNormals();
    const face=timber(idx);
    const side=new T.MeshPhongMaterial({color:0x734224,shininess:8,specular:0x573418});
    const body=mesh(parent,geo,[face,side],0,0,-depth);
    return body;
  }

  const iron=new T.MeshPhongMaterial({color:0x675142,shininess:28,specular:0xc7aea2});
  const rust=new T.MeshPhongMaterial({color:0x372119,shininess:9,specular:0x734929});
  const ring=new T.TorusGeometry(.098,.022,7,16),stud=new T.SphereGeometry(.077,12,8);
  function nail(group,x,y){
    mesh(group,ring,rust,x,y,.1).scale.setScalar(.83);
    mesh(group,stud,iron,x,y,.113).scale.z=.63;
  }
  carveWelcome(T,home);
  const link=new T.TorusGeometry(.065,.019,6,12);
  const pitch=.19,arm=4.15,capacity=192;
  const links=new T.InstancedMesh(link,iron,capacity*2),dummy=new T.Object3D();
  // Only the eyes belong to the plank. The ceiling mounts stay fixed in space.
  scene.add(links);
  links.frustumCulled=false;
  home.rotation.set(-.125,.105,.026);
  home.updateMatrix();
  const mounts=[-arm,arm].map(x=>{
    nail(home,x,1.05);
    const eye=mesh(home,ring,iron,x,1.3,-.095);
    const rest=eye.position.clone().applyMatrix4(home.matrix);
    return {eye,rest,upper:rest.clone(),lower:new T.Vector3()};
  });
  // Fixed substeps keep the two short, stiff chain impacts stable even at 30 Hz.
  // The plank falls freely until either suspension takes up its slack.
  const step=1/480;
  let lastTick,elapsed,span,gravity,x,y,angle,vx,vy,spin;
  let armed=true;
  function release(now){
    lastTick=now;elapsed=0;armed=false;
    x=-.56;y=span+2.7;angle=-.045;
    vx=1.02;vy=0;spin=.056;
    gravity=2*y/(.65*.65);
  }
  function fall(t){
    while(elapsed+step<=t){
      let fx=-2.65*vx,fy=-gravity,torque=-3*spin;
      for(const {rest} of mounts){
        const rx=rest.x*cos(angle)-rest.y*sin(angle),ry=rest.y*cos(angle)+rest.x*sin(angle);
        const dx=rest.x-rx-x,dy=span+rest.y-ry-y,d=Math.hypot(dx,dy);
        if(d<=span)continue;
        const speed=-((vx-ry*spin)*dx+(vy+rx*spin)*dy)/d;
        // Tension only. On the rebound a chain cannot push the plank down.
        const tension=Math.max(0,8600*(d-span)+85*speed)/d;
        fx+=tension*dx;fy+=tension*dy;torque+=tension*(rx*dy-ry*dx);
      }
      vx+=fx*step;vy+=fy*step;spin+=torque*step/8.9;
      x+=vx*step;y+=vy*step;angle+=spin*step;elapsed+=step;
    }
  }
  const nodes=64,wave=new Float32Array(nodes+1),arc=new Float32Array(nodes+1);
  function hang(now,still,slide){
    if(armed)release(now);
    // A shader compile, a background tab or a missed frame must never
    // skip the chain impact. Scroll changes the view, not the fall clock.
    const t=still?3:Math.min(3,elapsed+Math.min(.05,Math.max(0,(now-lastTick)/1000)));
    lastTick=now;
    if(t>=3){elapsed=3;x=y=angle=0}
    else fall(t);
    home.position.set(x,y,0);
    home.rotation.set(-.125+(still?0:ay*.09)+slide*.62,.105+(still?0:ax*.18)-slide*.45,.026+angle+slide*.107);
    home.updateMatrix();
    let count=0;
    for(const {rest,eye,lower,upper} of mounts){
      lower.copy(eye.position).applyMatrix4(home.matrix);
      const dx=upper.x-lower.x,dy=upper.y-lower.y,dz=upper.z-lower.z;
      if(dy<=0)continue;
      const length=Math.hypot(dx,dy,dz);
      // Before impact the excess chain pays out above the frame. Afterwards,
      // carry the slack up each side in a wave, resampling by arc length so
      // neighbouring links turn with the tangent without stretching apart.
      // Pointer parallax is a viewing effect, not additional slack.
      const slack=Math.max(0,Math.min(span-length,.014+Math.max(0,t-.65)*6.4,1.25-t));
      const phase=t*16+rest.x;
      let bends=0;
      for(let j=1;j<=nodes;j++){
        const u=j/nodes;
        wave[j]=sin(PI*u)*sin(TAU*1.6*u-phase);
        bends+=(wave[j]-wave[j-1])**2;
      }
      const amp=Math.sqrt(2*length*slack/(nodes*bends));
      for(let j=1;j<=nodes;j++){
        const du=dx/nodes+amp*(wave[j]-wave[j-1]);
        arc[j]=arc[j-1]+Math.hypot(du,dy/nodes,dz/nodes);
      }
      let j=1;
      for(let k=0;k<capacity;k++){
        const s=.16+k*pitch;
        if(s>arc[nodes])break;
        while(j<nodes&&arc[j]<s)j++;
        const f=(s-arc[j-1])/(arc[j]-arc[j-1]),u=(j-1+f)/nodes;
        const dv=wave[j]-wave[j-1];
        dummy.position.set(lower.x+dx*u+amp*(wave[j-1]+f*dv),lower.y+dy*u,lower.z+dz*u);
        dummy.rotation.set(Math.atan2(dz,dy),k%2?1.18:.04,-Math.atan2(dx+amp*dv*nodes,dy),'ZXY');
        dummy.scale.set(.97,1.95,1);dummy.updateMatrix();
        links.setMatrixAt(count++,dummy.matrix);
      }
    }
    links.count=count;
    links.instanceMatrix.needsUpdate=true;
    return elapsed<3;
  }
  let focus=-1;
  // Prepare both signs behind the initial loading screen.
  // A quick scroll can request the remaining planks synchronously.
  const planks=[];
  let pole;
  function addDirection(i){
    const button=buttons[i];
    const group=new T.Group();menu.add(group);
    const face=plank(group,i,2,.32).material[0];
    const x=-parseFloat(getComputedStyle(button).getPropertyValue('--x'))/10;
    nail(group,x,.75);nail(group,x,-.75);
    const enter=()=>{focus=i;request()},leave=()=>{if(focus===i)focus=-1;request()};
    button.addEventListener('pointerenter',enter);button.addEventListener('pointerleave',leave);
    button.addEventListener('focus',enter);button.addEventListener('blur',leave);
    planks.push({group,button,face,x,hover:0});
  }
  function buildPiece(){
    if(planks.length<buttons.length)addDirection(planks.length);
    else if(!pole){
      pole=plank(menu,-2,.98,.68);
      pole.rotation.z=PI*.5-.018;
    }
  }
  let host=null,frame=0,prev=0,px=0,py=0,ax=0,ay=0,resize=true,warming=true;
  function request(){if(!warming&&!frame)frame=requestAnimationFrame(paint)}
  function measure(next){
    const intro=next===brand;
    if(next!==host){
      host?.classList.remove('has-plank');host=next;host.append(canvas);
    }
    const w=host.offsetWidth,h=host.offsetHeight,u=w/10;
    const left=.24*w,top=intro?innerHeight*.36:w*.19;
    const width=w+2*left,height=h+2*top;
    canvas.style.left=-left+'px';canvas.style.top=-top+'px';
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    const ratio=Math.min(devicePixelRatio*1.12,2.4,Math.sqrt(1300000/(width*height)));
    renderer.setDrawingBufferSize(width,height,ratio);
    if(copy){canvas.width=surfaceGL.width;canvas.height=surfaceGL.height}
    camera.aspect=width/height;
    camera.position.z=30;camera.fov=2*Math.atan(height/(60*u))*180/PI;camera.updateProjectionMatrix();
    home.visible=links.visible=intro;menu.visible=!intro;
    if(intro){
      span=(top+h*.5)/u-.88;
      for(const m of mounts)m.upper.y=m.rest.y+span;
      brand.style.animation='none';
    }
    if(!intro){
      while(!pole)buildPiece();
      pole.position.set(-.08,-1,-1.30);
      pole.scale.x=(h/u+3.45)/10;
      for(const {button,group,x} of planks){
        group.position.set(-x,(h/2-button.offsetTop-button.offsetHeight/2)/u,0);
        group.scale.y=button.offsetHeight/u/2.16;
      }
    }
    resize=false;
  }
  function paint(now){
    frame=0;
    const p=Math.max(0,scrollY/document.querySelector('#start').offsetHeight);
    if(p>=.56)armed=true;
    if(document.hidden||p>=1.53||gl.isContextLost())return;
    const intro=p<.56,next=intro?brand:post;
    if(next!==host||resize)measure(next);
    const still=reduce.matches;
    const ease=still?1:1-Math.exp(-Math.min(90,now-prev)*.011);prev=now;
    ax+=(px-ax)*ease;ay+=(py-ay)*ease;
    let animate=Math.abs(ax-px)+Math.abs(ay-py)>.003;
    if(intro){
      const slide=still?0:p;
      // Wait until the hero is in view. Never settle a newly armed drop
      // while the returning section is still above the viewport.
      home.visible=links.visible=!armed||still||p<=.14;
      if(home.visible&&hang(now,still,slide))animate=true;
    }else{
      const slide=still?0:Math.min(0,Math.max(-1,p-1));
      menu.rotation.set(still?0:ay*.018+slide*.12,still?0:ax*.074,0);
      planks.forEach((a,i)=>{
        const hover=i===focus?1:0,dir=i%2?-1:1;
        a.hover+=(hover-a.hover)*ease;
        animate||=Math.abs(a.hover-hover)>.003;
        const b=still?0:a.hover;
        a.group.position.x=-a.x-dir*b*.30;
        a.group.position.z=.64*b;
        a.group.rotation.set(-.105+b*.1,dir*(.115-b*.24)+slide*(.44-i*.07),dir*(.052-.035*b));
        a.face.emissive.setRGB(.128*a.hover,.054*a.hover,.012*a.hover);
      });
    }
    renderer.render(scene,camera);
    if(copy){
      copy.globalCompositeOperation='copy';
      copy.drawImage(surfaceGL,0,0);
    }
    host.classList.add('has-plank');
    if(animate&&!still)request();
  }
  const observer=new ResizeObserver(()=>{resize=true;request()});
  observer.observe(brand);observer.observe(post);
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduce.matches||scrollY>=innerHeight*1.96)return;
    px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;request();
  },{passive:true});
  // After reaching the junction only the CSS translation changes.
  let atPost=false;
  addEventListener('scroll',()=>{
    const reached=scrollY>=document.getElementById('start').offsetHeight;
    if(!reached||!atPost||host!==post)request();
    atPost=reached;
  },{passive:true});
  addEventListener('resize',()=>{resize=true;request()});
  document.addEventListener('visibilitychange',request);
  reduce.addEventListener('change',request);
  surfaceGL.addEventListener('webglcontextlost',()=>{
    host?.classList.remove('has-plank');
    delete brand.dataset.hasModel;
    delete post.dataset.hasModel;
    brand.style.removeProperty('animation');
  });
  surfaceGL.addEventListener('webglcontextrestored',()=>{
    brand.dataset.hasModel='true';
    post.dataset.hasModel='true';
    brand.classList.remove('await-drop');
    request();
  });
  // Compile both the relief and the instanced chain shader under the
  // opening screen. The first actual fall starts after the background decodes.
  measure(brand);
  hang(performance.now(),true,0);
  renderer.render(scene,camera);
  armed=true;
  return async()=>{
    // Warm both materials on the loading screen before accepting scroll.
    while(!pole){
      buildPiece();
      await new Promise(requestAnimationFrame);
    }
    measure(post);renderer.render(scene,camera);
    measure(brand);
    warming=false;
    resize=true;
    paint(performance.now());
  };
}
