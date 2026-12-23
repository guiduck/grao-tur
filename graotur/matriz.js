function basilica({T,world,cam,between,rand,particles,draw,mobile}){
 // The stock virtual walk uses local coordinates. The observed span between
 // the aisle walls is wider relative to the nave length (photos 041, 091, 099).
 const breadth=1.14;
 if(typeof avisosMatriz==='function')avisosMatriz(T,world,draw);
 world.scale.x=breadth;
 const pi=Math.PI,vec=a=>new T.Vector3(...a);
 const wood='#52392e',dark='#372920',cedar='#925a3b',gold='#c8ad76',ivory='#ece1ca',mint='#799082';
 const batches=new Map(),obj=new T.Object3D(),loader=new T.TextureLoader(),photos=new Map();
 const matte=new T.MeshStandardMaterial({roughness:1}),lit=new T.MeshBasicMaterial();
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7),rods=new Map();
 // Indirect shade under the choir and pews, narrow bands of sunlight through the high windows.
 function sunlight(s){
   s.vertexShader='varying vec3 localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     localPoint=(instanceMatrix*vec4(position,1.)).xyz;
   `);
   s.fragmentShader='varying vec3 localPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=localPoint;
     if(p.z<11.85 && p.x<12.){
       float nave=step(-11.8,p.z);
       float edge=smoothstep(3.92,6.6,abs(p.x))*nave;
       float shade=1.-.28*edge*(1.-smoothstep(3.7,4.15,p.y));
       float under=smoothstep(.75,1.05,abs(p.x))*(1.-smoothstep(3.25,3.68,abs(p.x)));
       under+=smoothstep(4.26,4.59,abs(p.x))*(1.-smoothstep(6.,6.3,abs(p.x)))*step(-3.5,p.z);
       shade*=1.-.78*under*(1.-smoothstep(.02,.54,p.y))*step(-7.,p.z)*step(p.z,7.);
       float timber=sin(p.x*61.+p.z*.84+p.y*75.+4.*sin(p.z*1.3+p.x*1.9));
       float grain=sin(p.x*118.+p.z*.54+timber*1.7);
       outgoingLight*=shade*(.90+timber*.03+grain*.019);
       float footZ=p.z+(6.68-p.y)*.358;
       float strip=abs(fract((footZ-8.)/4.26+.5)-.5)*4.26;
       float sunlit=(1.-smoothstep(.34,.89,strip))*(1.-smoothstep(.45,1.76,abs(p.x-6.58+(6.68-p.y)*1.335)));
       outgoingLight+=sunlit*vec3(.052,.032,.018)*nave;
     }
     #include <opaque_fragment>
   `);
 }
 matte.onBeforeCompile=sunlight;
 const beamY=new T.Vector3(0,1,0);
 function texture(id){
   if(!photos.has(id)){
     const t=loader.load(window.matrizFotos[id],draw);
     t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;photos.set(id,t);
   }
   return photos.get(id);
 }
 // The masonry sample is the bare patch below the noticeboard on photo 61.
 const rock=new T.MeshStandardMaterial({map:texture(60),roughness:1,side:T.DoubleSide});
 rock.onBeforeCompile=s=>{
   sunlight(s);
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 wall=(instanceMatrix*vec4(position,1.)).xyz;
     vec2 coord=vec2(abs(normal.x)>.5?wall.z:wall.x,wall.y);
     vMapUv=coord;
   `);
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     // The two clear masonry patches in frame 060 have different aspect
     // ratios. Blend them at irregular intervals to suppress mirrored seams.
     vec2 q=vMapUv;
     q.y+=.018*sin(q.x*2.+sin(q.y*8.));
     float course=floor(q.y*2.55);
     float lobe=cos(course*9.27+q.x*1.2);
     vec2 patchA=abs(fract(q*vec2(.28,.123))*2.-1.)*vec2(.25,.73)+vec2(.606,.13);
     vec2 patchB=abs(fract(q*vec2(.097,.495))*2.-1.)*vec2(.695,.193)+vec2(.146,.076);
     vec3 tint=mix(texture2D(map,patchA).rgb,texture2D(map,patchB).rgb,.37+.21*lobe);
     diffuseColor.rgb*=mix(tint,vec3(dot(tint,vec3(.27,.58,.15))),.32);
   `);
 };
 function part(geo,mat,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
   const layer=x>30?1:0,key=geo.uuid+mat.uuid+layer;
   if(!batches.has(key))batches.set(key,{geo,mat,layer,items:[]});
   obj.position.set(x,y,z);obj.scale.set(w,h,d);
   if(rx?.isQuaternion)obj.quaternion.copy(rx);else obj.rotation.set(rx,ry,rz);
   obj.updateMatrix();batches.get(key).items.push([obj.matrix.clone(),c]);
 }
 const box=(x,y,z,w,h,d,c,...r)=>part(cube,matte,x,y,z,w,h,d,c,...r);
 const stone=(x,y,z,w,h,d)=>part(cube,rock,x,y,z,w,h,d,'#fff5df');
 const ball=(x,y,z,r,c)=>part(sphere,matte,x,y,z,r,r,r,c);
 function bar(a,b,w,d,c){
   const axis=vec(b).sub(vec(a)),len=axis.length(),q=obj.quaternion.clone().setFromUnitVectors(beamY,axis.normalize());
   box(...vec(a).lerp(vec(b),.5).toArray(),w,len,d,c,q);
 }
 function rod(x,y,z,rt,rb,h,c){
   const r=Math.max(rt,rb),k=rt/r+','+rb/r;
   if(!rods.has(k))rods.set(k,new T.CylinderGeometry(rt/r,rb/r,1,12));
   part(rods.get(k),matte,x,y,z,r,h,r,c);
 }
 // Rectify quadrilaterals from the field photos directly on the appropriate mesh.
 function photo(id,ref,corners,x,y,z,w,h,rz=0,curve=0){
   const g=new T.PlaneGeometry(w,h,32,20),uv=g.attributes.uv,p=g.attributes.position;
   for(let i=0;i<uv.count;i++){
     const u=uv.getX(i),v=1-uv.getY(i);
     const at=k=>((1-u)*corners[k]+u*corners[k+2])*(1-v)+((1-u)*corners[k+4]+u*corners[k+6])*v;
     uv.setXY(i,at(0)/ref[0],1-at(1)/ref[1]);
     if(curve)p.setZ(i,curve*Math.pow((u-.5)*2,2));
   }
   const m=new T.Mesh(g,new T.MeshBasicMaterial({map:texture(id),side:T.DoubleSide}));
   if(curve){
     m.material.transparent=true;
     m.material.onBeforeCompile=s=>{
       s.vertexShader='varying vec2 panel;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          panel=position.xy/vec2(${w},${h});
       `);
       s.fragmentShader='varying vec2 panel;\n'+s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         diffuseColor.a*=1.-smoothstep(.408,.5,length(panel));
       `);
     };
     m.material.customProgramCacheKey=()=>String(id);
   }
   if(x>30)m.layers.set(1);
   m.position.set(x,y,z);m.rotation.z=rz;world.add(m);return m;
 }
 const halos=[],lightCanvas=document.createElement('canvas');lightCanvas.width=lightCanvas.height=128;
 const cx=lightCanvas.getContext('2d'),gr=cx.createRadialGradient(64,64,0,64,64,64);
 for(const [p,c] of [[0,'#ffffee'],[.075,'#ffe2a9cb'],[.25,'#ffb55f50'],[1,'#fa963100']])gr.addColorStop(p,c);
 cx.fillStyle=gr;cx.fillRect(0,0,128,128);
 const flare=new T.CanvasTexture(lightCanvas),plane=new T.PlaneGeometry();
 function glow(x,y,z,r,opacity=.7){
   const a=new T.Mesh(plane,new T.MeshBasicMaterial({map:flare,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity}));
   if(x>30)a.layers.set(1);
   a.position.set(x,y,z);a.scale.setScalar(r*2);world.add(a);halos.push(a);
 }
 function lamp(x,y,z,r){
   part(sphere,lit,x,y,z,r,r*1.45,r,'#fff7cf');glow(x,y,z,r*10,.72);
 }
 function chandelier(x,y,z,r){
   const mount=11.5-.458*Math.abs(x);
   rod(x,(y+mount)/2,z,.011,.011,mount-y,dark);
   for(const offset of [.32,.437,.537])rod(x,y+offset,z,.061,.048,.044,'#875e32');
   rod(x,y,z,.05,.06,.68,gold);ball(x,y-.26,z,.14,gold);
   for(let i=0;i<7;i++){
     const a=2*pi*i/7,b=x+r*Math.cos(a),d=z+r*Math.sin(a);
     const mid=[x+.53*(b-x),y-.203,z+.53*(d-z)];
     bar([x,y-.1,z],mid,.019,.019,'#75512d');
     bar(mid,[b,y-.016,d],.017,.017,'#875e32');
     rod(b,y,z,.066,.031,.056,'#bb8948');
     rod(b,y+.06,d,.024,.051,.3,gold);lamp(b,y+.24,d,.048);
   }
 }
 function arch(x,y,z,rx,ry,width,depth,c){
   for(let i=0;i<32;i++){
     const point=n=>[x+rx*Math.cos(n*pi/32),y+ry*Math.sin(n*pi/32),z];
     bar(point(i),point(i+1),width,depth,c);
   }
 }
 // Contiguous curved soffit and spandrel. The lower boundary follows the
 // spring line rather than running a rectangular slab through the arch.
 function spandrel(x,y,z,rx,ry,top,depth,tint='#fff5df'){
   const pos=[];
   const quad=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d);
   let last;
   for(let j=0;j<=48;j++){
     const a=pi*j/48,u=x+rx*Math.cos(a),v=y+ry*Math.sin(a),ceiling=top(u);
     const q=[[u,v,z],[u,ceiling,z],[u,ceiling,z-depth],[u,v,z-depth]];
     if(last)for(let k=0;k<4;k++)quad(last[k],last[(k+1)%4],q[(k+1)%4],q[k]);
     last=q;
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
   part(g,rock,0,0,0,1,1,1,tint);
 }
 world.background=new T.Color('#14213b');
 world.fog=new T.FogExp2('#ce9d72',.008);
 const sky=new T.HemisphereLight(0xfffaf3,0xcdbfb4,1.4);sky.layers.enable(1);world.add(sky);
 const sun=new T.DirectionalLight(0xffebd7,.95);sun.layers.enable(1);sun.position.set(6,9,6);world.add(sun);
 for(const [x,y,z,power,col] of [[0,5,-7,100,0xffdcaf],[0,5,-17,85,0xd3edff],[0,5,4,72,0xffe7d1]]){
   const l=new T.PointLight(col,power,14);l.position.set(x,y,z);world.add(l);
 }
 const animarFachada=fachada({box,bar,rod,ball,glow,stone,photo,texture,T,world,rand});
 // Swollen hand-turned profiles, matching the balustrade and pulpit balusters.
 function spindle(x,y,z){
   rod(x,y,z,.026,.026,.86,cedar);
   rod(x,y-.06,z,.025,.062,.24,wood);
   rod(x,y-.225,z,.062,.033,.103,wood);
   for(const v of [-.29,.102,.253])rod(x,y+v,z,.048,.048,.043,cedar);
   part(sphere,matte,x,y+.175,z,.054,.074,.054,wood);
 }
 function railing(x,z,l,cross=false){
   const n=Math.ceil(l/.186);
   for(let i=0;i<=n;i++)spindle(x+(cross?l*i/n:0),4.53,z+(cross?0:l*i/n));
   for(let t=0;t<=l;t+=2.75)box(x+(cross?t:0),4.55,z+(cross?0:t),.13,1.04,.13,wood);
   for(const y of [4.1,4.97,5.045])box(x+(cross?l/2:0),y,z+(cross?0:l/2),cross?l:.14,.11,cross?.14:l,wood);
 }
 // Plank floor, sanctuary steps and the rear choir loft.
 // Long boards across the aisles, with offset end joints and a low rear step.
 const boards=['#806552','#876e58','#8d715a','#89664a','#92785e'];
 for(let i=0;i<64;i++){
   const x=(i-31.5)*.21875;
   for(let start=-9.09;start<12;){
     const end=Math.min(start+between(3,6.8),12);
     box(x,-.071,(start+end)/2,.216,.14,end-start-.008,boards[Math.floor(rand()*5)]);
     start=end;
   }
 }
 // Deep passage beneath the choir, looking into the nave as in 063–064.
 for(const s of [-1,1]){
   if(s>0)stone(2.56,1.86,9.94,2.34,3.72,3.51);
   else{
     stone(-2.014,1.86,9.94,1.248,3.72,3.51);
     stone(-3.18,1.86,10.74,1.08,3.72,1.91);
     stone(-3.18,3.196,8.99,1.08,1.048,1.601);
     stone(-3.802,1.86,9.844,.283,3.72,3.692);
   }
   for(let j=0;j<8;j++){
     const y=.228+j*.449;
     stone(s*1.419,y,8.166,.237,.443,.212);
   }
   for(let i=0;i<9;i++){
     const z=8.28+i*.39;
     box(s*1.375,2.395,z,.044,.105,.384,'#76634d');
   }
 }
 spandrel(0,2.39,11.699,1.39,1.18,()=>3.75,3.514);
 arch(0,2.39,8.173,1.39,1.18,.127,.154,'#a59276');
 for(let i=-6;i<=6;i++)box(i*.212,.008,9.94,.21,.025,3.52,boards[(i+6)%5]);
 // Grey salt-and-pepper granite, inset black cross and Paschal candle (042–045).
 const granite=new T.MeshLambertMaterial();
 granite.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 quartz;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     quartz=(instanceMatrix*vec4(position,1.)).xyz;
   `);
   shader.fragmentShader='varying vec3 quartz;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 q=floor(quartz*210.);
     float n=fract(sin(dot(q,vec3(7.09,45.27,11.1)))*43758.523);
     outgoingLight*=mix(.7,.17+1.12*n,1.-smoothstep(.86,3.,length(fwidth(quartz))*176.));
     #include <opaque_fragment>
   `);
 };
 const fx=-3.248,fz=8.965;
 const granitePart=(g,y,dx,dy,dz)=>part(g,granite,fx,y,fz,dx,dy,dz,'#cdcfc9');
 granitePart(cube,.061,.652,.122,.614);
 granitePart(cube,.381,.522,.537,.513);
 granitePart(cube,.66,.581,.046,.593);
 granitePart(new T.CylinderGeometry(.485,.368,.349,4,1,false,pi/4),.847,1,1,1);
 granitePart(cube,1.06,.736,.092,.712);
 granitePart(new T.CylinderGeometry(.255,.269,.042,8),1.126,1,1,1);
 box(fx,.397,fz-.275,.056,.216,.038,'#1b1715');box(fx,.426,fz-.276,.196,.051,.039,'#1b1715');
 const waxZ=fz+.635;
 const bronze='#795130';
 // The Paschal candle stands on a brass saucer, behind the font (044).
 rod(fx,.09,waxZ,.092,.148,.15,bronze);
 rod(fx,.72,waxZ,.027,.042,1.18,bronze);
 for(const s of [-1,1]){
   const edge=t=>[fx+s*(.018+.082*Math.sin(t*pi)),1.065+.234*t,waxZ];
   for(let i=0;i<12;i++)bar(edge(i/12),edge((i+1)/12),.012,.019,bronze);
 }
 for(const y of [.16,1.063,1.268,1.303])rod(fx,y,waxZ,.051,.052,.018,'#ae8848');
 rod(fx,1.323,waxZ,.135,.033,.032,'#77562f');
 rod(fx,1.342,waxZ,.14,.136,.009,'#c7a562');
 rod(fx,1.365,waxZ,.069,.053,.04,'#644222');
 rod(fx,1.388,waxZ,.072,.072,.009,gold);
 // Map the painted face of 042 onto the cylindrical front. The photograph
 // already includes the foreshortening near its edges.
 const wax=new T.CylinderGeometry(.049,.05,.563,48,8,true);
 const coords=wax.attributes.uv;
 for(let i=0;i<coords.count;i++){
   const theta=(coords.getX(i)-.5)*2*pi,t=coords.getY(i);
   const u=190-5*t+16.1*Math.sin(theta);
   coords.setXY(i,u/340,1-(296-174*t)/450);
 }
 const icon=new T.MeshBasicMaterial({map:texture(42),color:0xffedd1});
 part(wax,icon,fx,1.676,waxZ,1,1,1,'#ffffff');
 part(sphere,matte,fx,1.954,waxZ,.049,.017,.049,'#e8bc51');
 rod(fx,1.978,waxZ,.002,.0025,.022,'#392919');
 glow(fx,1.955,waxZ-.018,.115,.16);
 bar([fx,1.152,fz-.018],[fx,1.183,fz+.031],.006,.006,bronze);
 // Side aisles rise one step alongside the front central pews (040–041).
 for(const s of [-1,1]){
   for(let i=0;i<7;i++)box(s*(3.124+i*.183),.076,-5.99,.181,.151,6.1,boards[i%5]);
   box(s*3.667,.065,-2.93,1.292,.131,.049,wood);
   box(s*3.667,.146,-2.909,1.301,.028,.085,cedar);
 }
 for(let i=0;i<3;i++)box(0,.078+i*.155,-9.13-i*.32,14,.16,.34,cedar);
 box(0,.2,-10.82,14,.52,2.84,wood);box(0,.2,-17,6,.52,10,wood);
 for(let i=0;i<63;i++)box((i-31)*.22,.457,-10.96,.217,.031,2.47,boards[i%5]);
 for(let i=0;i<45;i++)box(0,.456,-12.08-i*.22,5.8,.021,.217,i%3?'#784330':'#854830');
 // Choir bridge and bell tower seen from inside, in photos 046, 086,
 // 089, 097 and 099. Two tall arcades flank a narrow, vaulted doorway.
 for(let i=0;i<18;i++)box(0,3.943,8.356+i*.194,8.09,.18,.192,boards[i%5]);
 box(0,3.875,8.255,8.19,.267,.15,dark);
 box(0,3.79,10.45,13.84,.114,2.8,wood);
 railing(-4.04,8.255,8.08,true);
 for(let i=-6;i<=6;i++)box(i,3.705,Math.abs(i)>4?10.45:10,.15,.26,Math.abs(i)>4?2.85:3.51,dark);
 const roofAt=x=>11.67-Math.abs(x)*3.2/7;
 spandrel(0,5.95,10.03,.586,.668,roofAt,.76);
 arch(0,5.95,9.256,.607,.69,.097,.045,'#bfa686');
 // The belfry slit and long bell rope are aligned above the arch.
 box(0,9.527,9.246,.348,1.264,.052,'#18130d');
 for(const s of [-1,1])box(s*.192,9.525,9.211,.055,1.35,.087,'#a58a69');
 box(0,8.866,9.212,.451,.061,.108,'#ceba8f');
 rod(.37,6.585,8.55,.012,.012,5.084,'#ad916b');
 for(const s of [-1,1]){
   for(let i=0;i<12;i++){
     const x=.586+(i+.5)*1.093/12,top=roofAt(x);
     stone(x*s,(4.025+top)/2,9.65,1.093/12,top-4.025,.76);
   }
   spandrel(2.849*s,8.315,10.03,1.17,1.19,roofAt,.76);
   arch(2.849*s,8.315,9.272,1.19,1.214,.111,.065,'#d9bd93');
   box(1.655*s,6.186,9.252,.083,4.3,.087,'#be9c74');
   // Lateral returns, stone piers on either side of the gallery.
   stone(1.53*s,6.216,10.89,.29,4.37,1.73);
   stone(4.001*s,6.31,10.89,.38,4.55,1.73);
   stone(4.001*s,8.95,10.89,.38,.734,1.73);
   stone(s*2.85,6.979,11.693,2.21,5.881,.086);
   stone(s*5.347,6.228,11.694,2.712,4.419,.084);
   box(s*3.995,6.286,9.157,.188,4.56,.21,dark);
   for(const x of [2.59,5.17])shutter(x*s);
   glow(s*2.8,8.23,10.18,1.1,.2);
 }
 // Open central window, framed by the external masonry.
 for(const s of [-1,1])stone(s*.867,5.77,11.64,.657,3.453,.67);
 stone(0,4.268,11.64,1.078,.432,.67);
 function shutter(x){
   const z=11.566,base=x===0?4.54:4.305;
   box(x,base+1.034,z,1.016,2.066,.158,dark);
   for(const a of [-1,1]){
     box(x+.246*a,base+1.03,z-.083,.472,2.011,.054,'#67462e');
     for(const y of [.527,1.524]){
       box(x+.244*a,base+y,z-.109,.374,.879,.06,wood);
       box(x+.244*a,base+y,z-.126,.326,.815,.056,'#79543a');
     }
     box(x+.537*a,base+.999,z-.04,.099,2.103,.327,'#c1a781');
     ball(x+.071*a,base+.963,z-.189,.041,gold);
   }
   part(sphere,lit,x,base+2.033,z,.5,.463,.066,'#f8d299');
   arch(x,base+2.025,z-.086,.54,.503,.138,.341,'#d5bf98');
   box(x,base+2.03,z-.096,1.08,.076,.164,wood);
   for(let i=1;i<6;i++)bar([x,base+2.032,z-.077],[x+.478*Math.cos(i*pi/6),base+2.032+.449*Math.sin(i*pi/6),z-.077],.021,.024,cedar);
   box(x,base-.027,z-.084,1.226,.098,.373,'#b9a485');
 }
 // Chair and small audio rack by the central doorway.
 const chair=[.68,8.899];
 for(const a of [-1,1])for(const b of [-1,1])box(chair[0]+a*.174,4.26,chair[1]+b*.185,.038,.45,.039,wood);
 box(chair[0],4.5,chair[1],.413,.065,.438,wood);
 for(let i=-2;i<=2;i++)box(chair[0]+i*.089,4.788,chair[1]+.191,.034,.515,.049,wood);
 box(chair[0],5.048,chair[1]+.191,.411,.09,.059,wood);
 box(-1.072,4.435,8.905,.56,.797,.55,'#24201e');
 for(let i=0;i<5;i++){
   box(-1.072,4.211+i*.12,9.19,.52,.097,.044,'#111010');
   for(let k=-3;k<=3;k++)ball(-1.072+k*.056,4.211+i*.12,9.224,.011,'#9b8f73');
 }
 box(-1.072,4.859,8.905,.556,.051,.49,'#575657',-.14);
 const loftLight=new T.PointLight(0xffedd7,12,8);
 loftLight.position.set(0,7.03,7.65);world.add(loftLight);
 // Matte pew panels cut from hardwood. Unlike the gilded trim they have no specular pass.
 const oak=new T.MeshLambertMaterial();
 oak.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 oakPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     oakPos=(instanceMatrix*vec4(position,1.)).xyz;
   `);
   s.fragmentShader='varying vec3 oakPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float rings=sin(92.*oakPos.y+96.*oakPos.z+.8*sin(oakPos.x*4.+oakPos.y*7.));
     float contact=.39+.59*smoothstep(.01,.72,oakPos.y);
     outgoingLight=min(outgoingLight,vec3(.42,.18,.079))*(.59+rings*.052)*contact;
     #include <opaque_fragment>
   `);
 };
 const end=new T.Shape();
 end.moveTo(-.29,.012);end.lineTo(-.25,.37);end.quadraticCurveTo(-.32,.47,-.19,.507);
 end.quadraticCurveTo(.06,.48,.115,.86);end.bezierCurveTo(.132,1.1,.33,1.08,.31,.9);
 end.lineTo(.236,.38);end.lineTo(.27,.012);end.closePath();
 const cheek=new T.ExtrudeGeometry(end,{depth:.065,bevelThickness:.008,bevelSize:.009,bevelSegments:1,curveSegments:6});
 function pew(x,y,z,w){
   const c=rand()<.5?'#904e30':'#884628',trim='#aa6c40';
   const plank=(dx,dy,dz,a,b,d,h,rx=0)=>part(cube,oak,x+dx,y+dy,z+dz,a,b,d,h,rx);
   plank(0,.458,-.043,w,.067,.432,trim);
   plank(0,.396,-.198,w,.086,.055,c);
   plank(0,.755,.2,w,.404,.062,c,-.142);
   plank(0,.958,.227,w,.051,.085,trim,-.142);
   plank(0,.59,.25,w-.13,.045,.121,trim);
   plank(0,.801,.241,.132,.081,.009,wood,-.142);
   plank(0,.801,.248,.116,.068,.009,'#bcb196',-.142);
   plank(0,.801,.255,.01,.052,.007,dark,-.142);
   plank(0,.813,.257,.036,.009,.007,dark,-.142);
   plank(0,.534,.311,w-.13,.128,.029,c);
   plank(0,.195,-.377,w-.16,.045,.14,wood);
   plank(0,.24,-.377,w-.19,.046,.132,'#623925');
   for(const a of [-1,1]){
     const dx=a*(w/2-.036);
     part(cheek,oak,x+dx+.032,y,z,1,1,1,c,0,-pi/2);
     plank(dx,.057,-.01,.106,.102,.591,wood);
     plank(dx,.118,-.17,.063,.082,.484,c,-.39);
   }
 }
 const tile=new T.CylinderGeometry(.102,.112,.367,6,1,true,-pi/2,pi);
 const terracotta=['#dfd0b6','#bdb098','#c2b095','#ded5c0','#d0bf9e','#baa68f'];
 // Grey-veined marble in the tall recessed panels flanking the arch.
 const marble=new T.MeshLambertMaterial();
 marble.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 localMarble;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     localMarble=(instanceMatrix*vec4(position,1.)).xyz;
   `);
   s.fragmentShader='varying vec3 localMarble;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 v=localMarble;
     float a=(v.x+v.z)*25.-v.y*21.+.6*sin(15.*v.x+11.*v.y)+.23*sin(v.y*46.);
     outgoingLight*=.76+.052*sin(a)+.038*sin(3.*a)-.102*pow(abs(cos(a)),17.);
     #include <opaque_fragment>
   `);
 };
 const galleryEnd=-7.28;
 // Nave, galleries with turned balusters, open timber roof and tile battens.
 for(const s of [-1,1]){
   stone(s*6.96,4.25,0,.49,8.5,24);
   // Open doorways from the two stair bays to the side rooms.
   stone(s*4.94,5.67,-12,4.24,5.86,.56);
   stone(s*4.035,1.37,-12,2.43,2.74,.56);
   stone(s*6.77,1.37,-12,.58,2.74,.56);
   for(const a of [5.245,6.485])box(s*a,1.67,-12,.117,2.4,.65,'#856244');
   box(s*5.86,2.79,-12,1.47,.145,.69,'#927154');
   // Sanctuary doors (021, 031, 032) on the inside walls of both rooms.
   // The cheek of the chapel pews stays clear of the leaf and the threshold.
   const jamb=14.58;
   stone(s*3.04,3.67,-(12+jamb-.67)/2,.39,7.34,jamb-.67-12);
   stone(s*3.04,3.67,-(22+jamb+.67)/2,.39,7.34,22-jamb-.67);
   stone(s*3.04,5.12,-jamb,.39,4.44,1.34);
   for(const a of [-1,1])box(s*3.04,1.695,-jamb+a*.662,.53,2.47,.105,'#6e5034');
   box(s*3.04,2.923,-jamb,.56,.147,1.49,'#795a3f');
   // A single panelled wooden leaf swung in against the inner wall.
   const px=s*3.31;
   box(px,1.667,-15.935,.097,2.398,1.24,'#a2865f');
   for(let r=0;r<4;r++)for(const f of [-1,1]){
     const py=.783+.587*r,pz=-15.935+.294*f;
     box(px,py,pz,.124,.502,.499,'#9b7248');
     box(px,py,pz,.142,.426,.432,'#b29976');
   }
   ball(px+s*.109,1.59,-16.445,.047,gold);
   for(let i=0;i<24;i++){
     const x=2.85+(i+.5)*(7-2.85)/24,top=11.7-x*3.2/7;
     stone(s*x,(top+8.5)/2,-12,(7-2.85)/24,top-8.5,.52);
   }
   gallery(s);
   rafters(s);
   part(cube,marble,s*2.96,4.05,-11.59,.403,7.36,.45,'#ded8c8');
   for(const y of [.7,1.13,7.47,7.68])box(s*2.96,y,-11.6,.54,.16,.65,gold);
   // Two broad central blocks, and two shorter outer blocks directly under the galleries.
   for(let j=0;j<14;j++)pew(s*2.052,0,5.12-j*.965,1.96);
   for(let j=0;j<9;j++)pew(s*5.443,0,5.12-j*.965,1.71);
   for(let j=0;j<3;j++)pew(s*5.11,4.035,3.2-j*.99,1.71);
   // Arched clerestory windows and their recessed stone reveals.
   for(let j=0;j<5;j++){
     const z=8-j*4.26;
     part(cube,lit,s*6.689,6.57,z,.05,1.83,1.02,s===1?'#fff3c8':'#eed9b7');
     part(sphere,lit,s*6.69,7.46,z,.04,.53,.51,'#fff2cb');
     for(const a of [-1,1])box(s*6.6,6.54,z+a*.56,.22,1.93,.13,ivory);
     for(let k=0;k<16;k++){
       const t=(k+.5)*pi/16;
       box(s*6.6,7.46+.56*Math.sin(t),z+.56*Math.cos(t),.22,.14,.13,-1===s?ivory:'#fae1b4',-t);
     }
     box(s*6.57,5.59,z,.33,.12,1.4,ivory);
     if(s===1){glow(6.45,6.86,z,1.3,.23);shaft(z)}
   }
   for(const z of [-5,2.5,8.6]){
     box(s*6.66,1.35,z,.14,2.7,1.57,dark);
     for(let n=-4;n<=4;n++)box(s*6.56,1.26,z+n*.141,.08,2.5,.134,wood);
     for(const a of [-1,1]){
       box(s*6.55,1.37,z+a*.814,.23,2.74,.14,cedar);
       for(const y of [.66,1.92])box(s*6.5,y,z+a*.32,.07,1.06,.54,dark);
     }
     box(s*6.53,2.72,z,.28,.19,1.88,cedar);
     ball(s*6.4,1.12,z+.14,.07,gold);
   }
   for(const z of [-8.84,-4.59,5.7])chandelier(s*3.68,6.11,z,.39);
   sideAltar(s);
 }
 for(const z of [-6.422,1.38])chandelier(0,6.715,z,.428);
 // Gallery with open stairwells on both sides, transverse members below and turned rails.
 function gallery(s){
   // Keep the entire altar bay clear up to the roof. The rail, decking,
   // bearer, last post and joists all stop at the same transverse frame.
   const lane=x=>s*x,end=galleryEnd,landing=-4.6,rear=9.05;
   for(let i=0;i<15;i++){
     const x=4.04+(i+.5)*.18,start=x<5.1?end:landing;
     box(lane(x),3.952,(start+rear)/2,.179,.16,rear-start,i%3?'#856046':'#966a44');
   }
   railing(lane(4.04),end,-1.031-end);
   railing(lane(4.04),.141,8.116);
   railing(lane(5.06),end,landing-end);
   railing(s<0?-5.06:4.04,end,1.02,true);
   for(const x of [4.05,5.036])box(lane(x),3.83,(end+rear)/2,.165,.26,rear-end,dark);
   for(let i=0;i<=28;i++){
     const z=end+i*(rear-end)/28,cut=z<landing+.07;
     box(lane(cut?4.56:5.42),3.75,z,cut?1.05:2.78,.238,.122,dark);
     if(!cut && i%4===0){
       part(sphere,lit,lane(5.3),3.627,z,.055,.019,.055,'#f1fbff');
       glow(lane(5.3),3.59,z,.3,.34);
     }
   }
   const n=20;
   for(let i=0;i<n;i++){
     const z=landing-(n-i-.5)*.28,y=.46+(i+1)*3.575/n;
     box(lane(5.86),y-.054,z,1.39,.108,.292,cedar);
     box(lane(5.86),y-.097,z-.125,1.36,.185,.04,wood);
     box(lane(5.86),y-.015,z-.147,1.44,.042,.042,'#a6633e');
     if(i%2===0)spindle(lane(5.24),y+.395,z);
   }
   for(const x of [5.23,6.49]){
     bar([lane(x),.41,-10.2],[lane(x),3.875,landing],.125,.235,wood);
     bar([lane(x),1.42,-10.2],[lane(x),4.95,landing],.084,.095,cedar);
   }
   for(const z of [-10.14,landing]){
     const y=z<-8?.46:4.04;
     box(lane(5.24),y+.52,z,.132,1.04,.132,wood);
     ball(lane(5.24),y+1.083,z,.084,cedar);
   }
   // A high arched shutter above the doorway, outside the altar's pediment.
   const edge=lane(5.85);
   box(edge,5.21,-11.693,1.07,2.38,.1,dark);
   for(let i=-4;i<4;i++)box(edge+(i+.5)*.126,5.16,-11.622,.122,2.23,.065,wood);
   for(const a of [-1,1])box(edge+.57*a,5.175,-11.61,.113,2.37,.235,'#978468');
   arch(edge,6.31,-11.61,.57,.63,.145,.235,'#978468');
   box(edge,4.006,-11.575,1.33,.125,.307,wood);
 }
 // Dark principal trusses, medium pitched rafters, narrow purlins and curved clay tiles.
 function rafters(s){
   const rise=3.2/7,angle=-s*Math.atan(rise);
   box(s*3.5,10.194,0,7.78,.078,24.22,'#806040',0,0,angle);
   for(let i=0;i<22;i++){
     const x=(i+.5)*7/22,y=11.693-x*rise;
     box(s*x,y-.134,0,.053,.073,24.1,wood,0,0,angle);
     for(let j=0;j<113;j++){
       const z=-11.897+j*.2124;
       part(tile,matte,s*x,y-.005,z,.98,1,.96,terracotta[Math.floor(rand()*6)],0,0,pi/2+angle);
     }
   }
   for(let i=0;i<42;i++){
     const z=-11.81+i*.574;
     box(s*3.5,9.851,z,7.72,.164,.098,dark,0,0,angle);
   }
   for(const x of [2.13,4.04,6.61])box(s*x,11.284-x*rise,0,.162,.223,24,dark);
   for(const [i,z] of [galleryEnd,-3.86,-1.38,.49,2.98,6.4,8.26].entries()){
     box(s*4.04,4.715,z,.193,9.43,.213,'#3b281f');
     for(const y of [.18,3.56,3.9,4.21,9.12])box(s*4.04,y,z,.248,.12,.261,wood);
     bar([s*4.04,2.88,z],[s*5.014,3.77,z],.131,.18,dark);
     bar([s*4.04,7.6,z],[s*2.47,9.891,z],.144,.179,dark);
     box(s*3.5,9.546,z,7.72,.22,.215,dark,0,0,angle);
     if(i%2===0){
       box(s*1.99,9.01,z,4.04,.16,.214,wood);
       bar([s*.22,9.11,z],[s*2.42,9.98,z],.112,.153,dark);
     }
   }
 }
 function sideAltar(s){
   const x=4.03*s,z=-10.855;
   box(x,2.62,z,1.98,4.29,.69,mint);
   for(let k of [-1,1]){
     box(x+k*.974,3.096,z,.07,3.47,.41,'#75613d');
     box(x+k*.989,3.096,z,.062,3.34,.325,'#ac9366');
     box(x+k*.985,1.01,z,.13,.92,.67,ivory);
   }
   if(s===1)photo(36 ,[522,696],[155,130,373,130,126,586,408,586],x,2.97,z+.351,1.77,3.48);
   else photo(39,[530,707],[168,1,346,55,171,405,347,411],x,2.97,z+.351,1.77,3.48);
   for(const a of [-1,1]){
     rod(x+a*.91,3.05,z+.38,.083,.116,3.49,ivory);
     for(const y of [1.42,1.55,3,4.56,4.7])rod(x+a*.91,y,z+.38,.14,.14,.095,gold);
     bar([x+a*1.06,4.83,z+.37],[x,5.52,z+.37],.11,.24,ivory);
     for(let i=0;i<14;i++){
       const h=.68*(1-i/14);
       box(x+a*(i+.5)/14,4.8+h/2,z+.24,.073,h,.15,'#d0a864');
     }
   }
   box(x,4.79,z,2.21,.13,.91,gold);
   box(x,5.58,z+.35,.047,.46,.05,gold);box(x,5.64,z+.36,.25,.05,.05,gold);
   box(x,.98,z+.58,2.03,1,.86,ivory);
   box(x,1.45,z+.64,2.22,.084,1.02,'#fff7e5');
   box(x,1.345,z+1.14,2.22,.235,.025,'#fff5de');
   if(s===1)photo(37,[316,420],[50,267,287,264,53,327,283,326],x,.858,z+1.085,1.972,.711);
   photo(30,[316,237],[0,43,315,27,0,102,315,96],x,1.345,z+1.156,2.21,.239);
   for(let i=-15;i<=15;i++)ball(x+i*.07,1.225,z+1.14,.034,ivory);
   if(s<0)for(let i=-1.5;i<=1.5;i++){
     const xx=x+i*.47;
     part(sphere,matte,xx,.86,z+1.02,.15,.15,.02,wood);
     box(xx,.86,z+1.05,.04,.28,.03,gold);box(xx,.86,z+1.05,.26,.04,.03,gold);
   }
 }
 // Shallow segmental triumphal arch, stone spandrels and blue barrel vault.
 spandrel(0,7.56,-11.74,2.85,1.63,u=>11.7-Math.abs(u)*3.2/7,.52);
 arch(0,7.56,-11.79,2.85,1.63,.32,.74,ivory);
 arch(0,7.56,-11.373,2.99,1.77,.059,.055,'#ceb77b');
 for(const s of [-1,1]){
   const xx=s*2.96;
   for(const [y,w] of [[.58,.61],[.89,.53],[1.08,.54],[7.39,.54],[7.52,.64],[7.67,.71]])
     box(xx,y,-11.55,w,.1,.71,ivory);
   for(const [base,top] of [[.65,1.657],[1.765,7.331]]){
     box(xx,(base+top)/2,-11.35,.34,top-base,.083,'#958b75');
     part(cube,marble,xx,(base+top)/2,-11.288,.279,top-base-.064,.061,'#d2cbbd');
   }
   for(const y of [1.62,1.71,1.78,7.295])box(xx,y,-11.542,.478,.054,.637,'#d8c8ac');
   for(let k=0;k<11;k++){
     const x=s*(k+.5)*.052,y=9.51-.76*x*x;
     bar([x,y,-11.58],[x+s*.11,y+.083,-11.58],.054,.078,gold);
     ball(x,y,-11.57,.041,gold);
   }
 }
 for(let i=0;i<58;i++){
   const x=(i+.5)/58*5.82-2.91,y=7.15+1.98*Math.sqrt(1-(x/2.94)**2);
   box(x,y,-16.89,.106,.12,10.4,i%2?'#a3bcc8':'#acc4cd');
 }
 const saint=photo(22,[396,297],[344,5,345,294,13,6,8,294],0,8.985,-15.84,3.29,3.68,0,.42);
 saint.rotation.x=pi/2;
 // Photo 023 is the smaller barrel vault *inside* the retable (028).
 // Follow the spring line of its arch. The near edge of the ceiling
 // projects to the top of the frame when looking up from the altar.
 const vault=new T.PlaneGeometry(1,1,64,12);
 const {position:vp,uv:vt}=vault.attributes;
 for(let i=0;i<vp.count;i++){
   const t=vt.getX(i)*2-1,v=.5-vt.getY(i),a=t*pi/2;
   vp.setXYZ(i,1.42*Math.sin(a),7.18+1.03*Math.cos(a),-20.465-v*2.01);
   // Straighten the seams in the planks and level the tips of the wings.
   // Continue just the bare blue boards down the two sides of the arch.
   const u=t*(1.79-.25*t*t);
   const q=Math.abs(u)>1?Math.sign(u)*(1+.21*(Math.abs(u)-1)):u;
   const px=557+q*442-v*157,py=889+q*55+v*664;
   vt.setXY(i,px/1200,1-py/1600);
 }
 const dome=new T.Mesh(vault,new T.MeshBasicMaterial({map:texture(23),side:T.DoubleSide}));
 world.add(dome);
 // Each pointed opening gets its own vertical axis and level sill. Trace
 // the inside of the jambs in photo 028, excluding the sloping wall.
 const ogive=t=>Math.sqrt(1-.92*t*t)-Math.sqrt(.08)*t*t;
 function niche(x,base,h,r,[left,right,foot,shoulder,tip,apex]){
   const [leftBase,leftTop]=left,[rightBase,rightTop]=right;
   const rise=r*1.37,straight=h-rise;
   const g=new T.PlaneGeometry(1,1,12,32);
   const {position:p,uv}=g.attributes;
   for(let i=0;i<p.count;i++){
     const u=uv.getX(i)*2-1,y=uv.getY(i)*h;
     const t=Math.max(0,(y-straight)/rise),v=Math.min(1,y/straight);
     const width=ogive(t);
     const lo=leftBase+(leftTop-leftBase)*v,hi=rightBase+(rightTop-rightBase)*v;
     const cx=(lo+hi)*.5*(1-t)+tip*t;
     const py=foot+(shoulder-foot)*v+(apex-shoulder)*t;
     uv.setXY(i,(cx+u*width*(hi-lo)*.5)/1200,1-py/1600);
     p.setXYZ(i,x+u*width*r,base+y,-19.521);
   }
   world.add(new T.Mesh(g,new T.MeshBasicMaterial({map:texture(28)})));
   const trim='#d5bd97';
   for(const sign of [-1,1]){
     const post=x+sign*(r+.016);
     box(post,base+straight/2,-19.477,.055,straight,.126,trim);
     box(post,base+straight/2,-19.41,.013,straight,.017,ivory);
     box(post,base+straight,-19.46,.079,.045,.14,trim);
     const point=t=>[x+sign*(r+.016)*ogive(t),base+straight+rise*t,-19.46];
     for(let j=0;j<18;j++)bar(point(j/18),point((j+1)/18),.061,.11,trim);
   }
   ball(x,base+h+.025,-19.449,.045,trim);
   for(const [dy,w,d] of [[-.012,.19,.23],[-.058,.135,.18],[-.1,.105,.14]])
     box(x,base+dy,-19.54+d/2,2*r+w,.045,d,trim);
 }
 for(const s of [-1,1]){
   box(2.78*s,7.23,-16.97,.39,.26,10.24,ivory);
   box(2.8*s,7.06,-16.97,.33,.071,10.24,gold);
 }
 stone(0,4.64,-22,6.14,9.28,.5);
 box(0,1.67,-20.34,5.5,2.49,1.6,ivory);
 photo(28,[530,707],[42,352,514,334,23,465,528,454],0,2.17,-19.52,5.42,1.52);
 for(const s of [-1,1]){
   const x=s*2.087;
   box(x,5,-20.33,1.29,4.53,1.58,'#68704f');
   niche(x,3.32,1.76,.376,s<0?[[176,195],[280,293],706,559,253,496]:
     [[966,947],[1097,1071],658,498,1001,425]);
   niche(x,5.47,1.37,.321,s<0?[[226,236],[301,306],427,345,279,296]:
     [[945,936],[1037,1024],349,261,973,205]);
   for(const dx of [-.659,.659])box(x+dx,5,-19.46,.12,4.53,.26,ivory);
   for(const y of [2.86,3.01,7.12,7.27])box(x,y,-19.44,1.51,.116,.32,ivory);
   box(x,1.24,-19.48,.78,1.53,.15,'#497066');box(x,1.29,-19.38,.62,1.14,.06,mint);
   for(let i=0;i<8;i++){
     const xx=s*(1.43-i*.095);
     box(xx,3.13-i*.047,-19.29,.12,.068,.14,ivory);
     rod(xx,2.98-i*.022,-19.29,.022,.037,.31-i*.039,mint);
   }
 }
 arch(0,7.18,-19.49,1.42,1.03,.18,.32,ivory);
 photo(24,[392,523],[78,15,383,53,62,475,372,506],0,5.61,-21.46,3.29,5.24);
 for(const a of [-1,1]){
   rod(a*1.06,5.36,-21.32,.094,.12,2.92,mint);
   for(const y of [3.98,4.08,6.79])rod(a*1.06,y,-21.31,.15,.15,.096,gold);
 }
 for(let i=0;i<5;i++)box(0,3.23+i*.147,-19.98-i*.29,2.68,.16,.31,i%2?mint:ivory);
 for(let i=0;i<16;i++){
   const xx=(i-7.5)*.165;
   rod(xx,3.193,-19.19,.022,.033,.41,ivory);
   ball(xx,3.22,-19.19,.045,mint);
 }
 box(0,3.43,-19.19,2.84,.08,.11,mint);
 for(const y of [.53,.62,2.81])box(0,y,-19.46,5.53,.11,.4,ivory);
 for(const x of [-1.36,-.46,.46,1.36]){
   box(x,1.09,-18.67,.65,.12,.64,wood);box(x,1.59,-18.93,.65,1.24,.11,wood);
   box(x,1.62,-18.86,.52,.98,.09,'#86422a');
   for(const dx of [-.27,.27])for(const dz of [-.24,.24])box(x+dx,.8,-18.67+dz,.086,.69,.086,dark);
 }
 // Freestanding altar, photographed in 030 and 033. The lace overlaps
 // the front edge. The turned uprights and floral arrangement stand proud.
 box(0,.507,-13.438,2.54,.089,1.56,'#78492e');
 box(0,1.012,-13.61,2.223,.98,.812,'#764328');
 photo(30,[316,237],[2,105,314,104,2,222,314,225],0,.947,-13.19,2.203,.814);
 for(const sign of [-1,1]){
   spindle(sign*.823,.991,-13.137);
   for(const k of [.93,1.074])box(sign*k,1.018,-13.164,.047,1.012,.089,'#955737');
   for(let k=0;k<4;k++){
     const x=sign*(.397+.115*k);
     bar([x,.79,-13.134],[x+sign*.089,1.286,-13.134],.009,.015,'#442715');
     for(let b=0;b<6;b++)part(sphere,matte,x+sign*(.046+b*.007),1.107+b*.032,-13.12,.012,.035,.012,'#9e7133',0,0,b%2?-.49:.49);
   }
 }
 rod(0,1.21,-13.111,.198,.073,.217,'#3f2416');
 rod(0,.958,-13.111,.024,.024,.295,'#57341c');
 rod(0,.791,-13.111,.032,.128,.086,'#42281c');
 box(0,1.551,-13.61,2.418,.057,1.01,'#fff6ec');
 photo(30,[316,237],[0,43,315,27,0,102,315,96],0,1.446,-13.054,2.42,.258);
 for(let i=-11;i<=11;i++)part(sphere,matte,i*.104,1.332,-13.068,.051,.043,.01,'#efddc7');
 for(let i=-4;i<=4;i++){
   const x=i*.23,z=-12.905;
   rod(x,.609,z,.105,.082,.155,'#56331c');
   for(let j=0;j<10;j++){
     const a=pi*2*j/10;
     part(sphere,matte,x+.099*Math.sin(a),.68+.022*Math.sin(a*3),z+.085*Math.cos(a),.024,.036,.123,['#52651c','#92a430','#6c8122'][j%3],.15*Math.cos(a),a,.1);
   }
   if(!i)continue;
   const tx=x+.069*Math.cos(i*7),ty=1.012+.113*Math.cos(i*1.7);
   bar([x,.659,z],[tx,ty,z],.009,.012,'#556329');
   for(let j=0;j<3;j++){
     const dx=tx+(j%2?1:-1)*.037,dy=ty-.048*j;
     for(let k=0;k<5;k++){
       const a=pi*2*k/5;
       part(sphere,matte,dx+.022*Math.sin(a),dy+.024*Math.cos(a),z+.012,.021,.029,.009,['#af3280','#de6bac','#e395a9'][(j+k)%3],0,0,-a);
     }
     ball(dx,dy,z+.024,.011,'#efce87');
   }
 }
 // Matching cantilevered pulpits in the openings of the galleries
 // (052, 053 and 082). Supports stay outside the pews below them.
 for(const s of [-1,1]){
   for(let i=0;i<7;i++)box(s*3.546,3.981,-.445+(i-3)*.179,1.146,.124,.178,i%2?cedar:'#7e4c2f');
   for(const a of [-1,1]){
     const z=-.445+a*.586;
     bar([s*4.049,2.83,z],[s*3.063,3.955,z],.114,.112,dark);
     box(s*3.57,3.895,z,1.159,.167,.12,wood);
     box(s*3.57,5.02,z,1.154,.102,.128,cedar);
     for(let i=0;i<5;i++)spindle(s*(3.94-i*.176),4.51,z);
     box(s*3.051,4.512,z,.094,1.122,.11,wood);
     box(s*4.04,4.512,z,.127,1.122,.13,wood);
   }
   for(let n=-2;n<=2;n++)spindle(s*3.051,4.51,-.445+n*.195);
   for(const y of [3.963,4.085,5.015])box(s*3.051,y,-.445,.144,.11,1.317,cedar);
   for(const y of [4.086,4.95])box(s*3.051,y,-.445,.12,.06,1.35,wood);
 }
 // Narrow open wooden ambo with the red lectionary to the left (032).
 const ax=-1.945,az=-11.472;
 box(ax,.502,az,.517,.071,.448,wood);
 for(const side of [-1,1]){
   spindle(ax+side*.19,.963,az);
   box(ax+side*.197,1.032,az+.159,.044,1.028,.045,wood);
   box(ax+side*.197,.966,az-.171,.044,.88,.045,wood);
 }
 box(ax,1.462,az,.589,.064,.491,cedar,-.298);
 box(ax,1.174,az+.24,.349,.81,.028,ivory);
 box(ax,1.505,az,.392,.069,.296,'#efe1b9',-.298);
 box(ax,1.544,az+.011,.405,.018,.309,'#a1231e',-.298);
 box(ax,1.557,az+.011,.011,.013,.143,gold,-.298);
 box(ax,1.569,az+.049,.076,.012,.012,gold,-.298);
 // The two side doors lead to rooms alongside the blue vault. The sequence follows
 // the stair landing, chapel and sacristy in the photographs. Dimensions are estimated.
 const chapelX=4.91;
 for(const s of [-1,1]){
   const x=s*chapelX;
   // Cut the openings into the masonry. Only the wood lintel lip sits
   // in front of the interior plane, the recess extends out towards the street.
   const inner=6.715,depth=.76,sill=1.46,head=3.34,half=.732;
   const windows=[-22.16,-16.67];
   function wall(from,to,bottom,top){
     stone(s*(inner+depth/2),(bottom+top)/2,(from+to)/2,depth,top-bottom,to-from);
   }
   let start=-26;
   for(const z of windows){
     wall(start,z-half,0,7.54);
     wall(z-half,z+half,0,sill);
     wall(z-half,z+half,head,7.54);
     start=z+half;
   }
   wall(start,-12,0,7.54);
   stone(x,3.76,-25.98,3.875,7.52,.51);
   stone(s*3.04,3.67,-24,.39,7.34,4);
   for(let i=0;i<18;i++)box(x+(i-8.5)*.203,.393,-19,.201,.128,14,boards[i%5]);
   // The chapel has a flat central register and two canted blue-board slopes.
   const profile=u=>5.16-Math.max(0,Math.abs(u)-.427)*.509;
   for(let i=-14;i<=14;i++){
     const u=i*.129,ang=Math.abs(i)>3?-Math.sign(u)*.471:0;
     const color=s<0?'#544034':['#6d858e','#7c969f','#738e99','#79909d'][Math.abs(i)%4];
     box(x+u,profile(u),-19,.131/Math.cos(ang),.094,14.05,color,0,0,ang);
   }
   for(const a of [-1,1]){
     for(const [v,w,c] of [[.394,.032,gold],[.431,.055,wood],[.479,.025,ivory],[1.668,.044,ivory],[1.731,.09,wood]]){
       box(x+a*v,profile(v)-.062,-19,w,.071,14,c);
     }
     for(const z of [-24.91,-21.49,-17.54,-13.52]){
       lamp(x+a*1.62,4.379,z,.024);
       glow(x+a*1.62,4.37,z,.31,.12);
     }
   }
   for(const z of windows){
     const back=inner+depth;
     box(s*(inner+depth/2-.021),head-.074,z,depth+.05,.148,1.702,'#452a1c');
     box(s*(inner+depth/2),sill+.018,z,depth,.036,2*half,'#78614e');
     box(s*back,(head+sill)/2,z,.057,head-sill,2*half+.04,'#1e1410');
     for(const a of [-1,1]){
       for(let i=0;i<4;i++){
         const offset=a*(i+.5)*.18;
         box(s*(back-.075),2.341,z+offset,.086,1.724,.177,['#63391d','#714224','#56321d','#673b20'][i]);
       }
       box(s*(back-.164),2.357,z+a*.647,.108,1.753,.095,'#412619');
       for(const y of [1.616,3.093])box(s*(back-.148),y,z+a*.32,.06,.078,.598,'#48271b');
     }
     box(s*(back-.216),2.411,z,.088,.082,1.438,'#321f16');
     for(const a of [-1,1])box(s*(back-.264),2.414,z+a*.568,.04,.174,.044,'#211b16');
   }
   const doorX=6.489*s;
   box(doorX,1.665,-12.91,.089,2.4,1.16,'#af916a');
   for(let j=0;j<4;j++)for(const a of [-1,1]){
     box(doorX-s*.052,.76+.585*j,-12.91+a*.27,.054,.478,.437,'#7a6142');
     box(doorX-s*.078,.76+.585*j,-12.91+a*.27,.054,.41,.382,'#b69d79');
   }
   ball(doorX-s*.15,1.61,-13.37,.052,gold);
 }
 const chapelLamp=new T.PointLight(0xffedd8,12,10);chapelLamp.position.set(4.91,3.4,-22.44);world.add(chapelLamp);
 const vestryLamp=new T.PointLight(0xffdcab,24,9);vestryLamp.position.set(-4.91,3.43,-16.6);world.add(vestryLamp);
 // Small chapel, white reredos, red sanctuary lamp and kneeling rail.
 for(let i=0;i<7;i++)pew(5.04,.46,-19.04+i*.969,1.958);
 // 006 locates the framed panel between the two ceiling mouldings. In
 // 003 the grain runs diagonally across the photograph, along the chapel.
 const panelZ=-19.74;
 // Keep the medallion round after the transverse scale of the nave.
 const panelLength=.622*breadth*.97;
 box(chapelX,5.091,panelZ,.744,.045,panelLength+.15,'#63503b');
 const medal=photo(3,[396,528],[277,133,363,375,3,217,89,459],chapelX,5.066,panelZ,.622,panelLength);
 medal.rotation.x=pi/2;
 for(const side of [-1,1]){
   box(chapelX+side*.326,5.06,panelZ,.032,.029,panelLength+.056,'#99734c');
   box(chapelX,5.06,panelZ+side*(panelLength/2+.013),.622,.029,.028,'#99734c');
   box(chapelX+side*.309,5.048,panelZ,.006,.009,panelLength+.007,gold);
   box(chapelX,5.048,panelZ+side*(panelLength/2-.001),.619,.009,.006,gold);
 }
 // The two kneeling angels in 001. Cross sections follow the outlines in
 // the original plate. Keep the wings behind the shoulders and the hands
 // in front of the drapery. The camera sees a fixed, closed surface.
 function chapelAngel(side,x){
   const left=side<0,origin=left?126:1170,foot=left?1582:1544;
   const positions=[],colors=[],uv=[],indices=[],segments=24;
   const unit=.00196,angle=-side*.24;
   // Rows: source y, left and right contours, depth centre, half depth.
   // For the missing edge of the right figure, use the visible wing as a
   // colour reference and tuck the far arm behind the hands.
   function loft(rows,part=''){
     for(let j=0;j<rows.length;j++){
       const [y,l,r,z,d]=rows[j];
       const start=positions.length/3;
       for(let i=0;i<segments;i++){
         const t=2*pi*i/segments,s=Math.sin(t),c=Math.cos(t);
         const px=(l+r+(r-l)*s)*.5;
         const u=px-origin,v=z+d*c;
         positions.push(x+unit*(u*Math.cos(angle)+v*Math.sin(angle))/breadth,
           1.236+(foot-y)*unit,-24.681+unit*(v*Math.cos(angle)-u*Math.sin(angle)));
         let tx=px;
         if(part==='wing')tx=1126-6*s;
         else if(part==='arm')tx=1137-5*s;
         else if(px>1197)tx=1197-(px-1197)*.65;
         const ty=part==='wing'?1278+(y-1251)*.28:part==='arm'?1327+(y-1308)*.33:y;
         uv.push(tx/1200,1-ty/1600);
         const shade=(.56+.44*c)*1.18;
         colors.push(shade,shade,shade);
       }
       if(!j)continue;
       for(let i=0;i<segments;i++){
         const a=start+i,b=start+(i+1)%segments;
         indices.push(a,b,a-segments,b,b-segments,a-segments);
       }
     }
   }
   if(left){
     loft([[1289,91,91,-23,0],[1297,79,95,-27,6],[1329,66,107,-30,14],
       [1374,61,106,-32,17],[1430,65,99,-33,15],[1475,77,102,-28,10],[1500,96,96,-23,0]]);
     loft([[1267,153,153,2,0],[1271,143,162,1,13],[1283,133,166,1,20],
       [1294,126,163,1,23],[1309,112,148,0,22],[1323,100,139,-4,17],[1343,89,115,-9,12],[1363,93,93,-10,0]]);
     loft([[1307,146,146,1,0],[1322,130,152,0,14],[1335,108,164,0,24],
       [1352,102,168,1,31],[1382,99,154,2,29],[1409,89,158,0,32],
       [1421,87,164,0,36],[1443,89,178,9,45],[1459,93,176,10,41],
       [1484,100,166,10,31],[1500,87,160,5,22],[1516,134,168,6,11],[1518,150,150,5,0]]);
     loft([[1335,112,112,14,0],[1344,101,118,18,10],[1378,101,117,24,11],
       [1387,102,131,28,12],[1401,108,119,27,6],[1403,112,112,25,0]]);
     loft([[1347,152,152,34,0],[1355,144,155,36,7],[1369,138,151,38,9],
       [1383,110,140,37,11],[1397,106,121,35,9],[1402,111,111,28,0]]);
     loft([[1345,164,164,-3,0],[1364,154,173,6,10],[1378,153,173,12,11],[1380,165,165,8,0]]);
     loft([[1485,101,101,-8,0],[1496,80,104,-9,14],[1504,68,97,-11,12],
       [1512,62,77,-12,9],[1526,61,70,-14,6],[1537,59,59,-15,0]]);
     loft([[1497,121,121,28,0],[1503,113,131,33,8],[1519,115,129,35,9],[1521,122,122,35,0]]);
     loft([[1506,123,123,0,0],[1521,82,161,0,36],[1536,79,176,0,45],
       [1558,70,184,0,54],[1564,69,185,0,55],[1578,68,186,0,55],[1582,127,127,0,0]]);
   }else{
     loft([[1250,1127,1127,-24,0],[1270,1119,1131,-26,6],[1310,1115,1145,-29,13],
       [1370,1120,1140,-30,11],[1401,1124,1124,-29,0]]);
     loft([[1251,1231,1231,-29,0],[1290,1200,1239,-32,12],[1320,1176,1237,-30,16],
       [1360,1172,1233,-30,15],[1413,1182,1219,-24,12],[1441,1184,1184,-18,0]],'wing');
     loft([[1241,1156,1156,0,0],[1246,1141,1168,0,14],[1259,1138,1176,3,21],
       [1273,1142,1181,4,22],[1287,1149,1189,0,18],[1304,1163,1198,-4,17],[1310,1182,1182,-7,0]]);
     loft([[1284,1166,1166,0,0],[1297,1150,1190,0,17],[1308,1137,1201,1,29],
       [1328,1135,1206,1,34],[1351,1131,1201,0,32],[1379,1128,1203,0,35],
       [1401,1123,1207,1,40],[1414,1130,1202,6,42],[1430,1134,1191,8,36],
       [1456,1137,1186,8,30],[1466,1147,1184,5,20],[1486,1166,1166,2,0]]);
     loft([[1306,1140,1140,10,0],[1316,1133,1144,15,8],[1345,1127,1141,26,10],
       [1359,1131,1159,31,12],[1372,1148,1180,35,10],[1381,1164,1184,38,9],[1395,1181,1181,39,0]]);
     loft([[1307,1194,1194,3,0],[1316,1192,1207,10,9],[1349,1196,1213,18,11],
       [1360,1189,1211,23,10],[1372,1181,1198,28,8],[1378,1183,1183,31,0]],'arm');
     loft([[1456,1172,1172,23,0],[1466,1167,1182,29,7],[1480,1173,1190,33,10],[1489,1181,1181,32,0]]);
     loft([[1477,1164,1164,0,0],[1489,1138,1196,0,31],[1506,1129,1208,0,40],
       [1525,1119,1218,0,48],[1539,1120,1217,0,48],[1544,1169,1169,0,0]]);
   }
   // Overlapping gilded flight feathers follow the outer sweep of the wings.
   const featherPoint=(u,y,v)=>[x+unit*(u*Math.cos(angle)+v*Math.sin(angle))/breadth,
     1.236+(foot-y)*unit,-24.681+unit*(v*Math.cos(angle)-u*Math.sin(angle))];
   for(let i=0;i<6;i++){
     const tip=left?1487-13*i:1437-13*i;
     const start=left?1319+12*i:1286+12*i;
     let previous;
     for(let k=0;k<=8;k++){
       const t=k/8;
       const u=side*(42+3*i+9*Math.sin(t*pi)-14*t*t);
       const point=featherPoint(u,start+(tip-start)*t,-15+3*Math.sin(t*pi));
       if(k)bar(previous,point,.0038,.005,i%2?'#b18848':'#77522b');
       previous=point;
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(indices);
   world.add(new T.Mesh(g,new T.MeshBasicMaterial({map:texture(1),vertexColors:true})));
   rod(x,1.236,-24.681,.108,.118,.012,'#443325');
 }
 for(const a of [-1,1]){
   const x=4.91+.658*a;
   rod(x,2.742,-25.123,.066,.075,1.379,'#f2ead6');
   for(const y of [2.011,2.053,3.426,3.491])rod(x,y,-25.123,.088,.091,.049,y<3?'#384747':ivory);
   box(x,1.712,-25.139,.226,.464,.201,ivory);
   for(const y of [1.506,1.96])box(x,y,-25.117,.271,.058,.258,'#374e51');
   for(const y of [3.536,3.786,3.825])box(x,y,-25.125,.239,.045,.212,ivory);
   // Fluted plinths and the two small statues either side of the altar in 001.
   const plinth=4.91+1.079*a;
   rod(plinth,.84,-24.681,.092,.11,.604,ivory);
   for(let j=0;j<14;j++){
     const phi=j*pi/7;
     rod(plinth+Math.sin(phi)*.098,.84,-24.681+Math.cos(phi)*.098,.011,.015,.55,'#c8b595');
   }
   for(const y of [.528,1.159]){
     rod(plinth,y,-24.681,.143,.144,.092,ivory);
     box(plinth,y+(y<1?-.045:.045),-24.681,.312,.062,.32,ivory);
   }
   chapelAngel(a,plinth);
 }
 // Allow room between the wood kneeler and the lace-covered altar.
 box(4.91,.508,-24.797,2.556,.087,1.31,wood);
 box(4.91,.95,-24.899,1.648,.812,.661,'#472e22');
 box(4.91,1.415,-24.824,1.87,.091,.962,'#faf4e6');
 for(const a of [-1,1])box(4.91+a*.904,1.125,-24.825,.04,.632,.96,'#eee5d4');
 box(4.91,2.567,-25.419,1.534,2.495,.371,ivory);
 const retable=photo(1,[1200,1600],[245,0,965,0,236,1460,996,1430],4.91,2.967,-25.223,1.58,3.014);
 retable.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float axis=abs(vMapUv.x-.5);
     if(vMapUv.y > mix(.976,.87,smoothstep(.083,.202,axis)) && axis>.047)discard;
   `);
 };
 photo(1,[1200,1600],[213,1473,1062,1450,205,1598,1063,1586],4.91,1.245,-24.338,1.854,.399);
 for(let i=-9;i<=9;i++)ball(4.91+i*.096,1.046,-24.35,.037,'#e7e0cf');
 for(const a of [-1,1]){
   const x=4.91+a*.398;
   rod(x,1.616,-24.639,.018,.029,.295,'#7c5527');
   for(const [y,r] of [[1.49,.077],[1.54,.046],[1.761,.048]])rod(x,y,-24.639,r*.71,r,.049,gold);
   rod(x,1.924,-24.639,.018,.02,.289,ivory);
 }
 glow(4.923,3.56,-25.185,.212,.47);
 box(4.91,1.292,-22.14,3.48,.091,.1,dark);
 for(let i=-9;i<=9;i++)spindle(4.91+i*.182,.885,-22.14);
 // Curved paired stripes of the rug in front of the step.
 const rug=new T.MeshLambertMaterial();
 rug.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 carpet;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     carpet=position.xz*2.;
   `);
   shader.fragmentShader='varying vec2 carpet;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=carpet;
     float curve=sin(6.*p.y+2.*p.x)+.52*cos(8.*p.x-4.*p.y);
     float stripe=sin(32.*p.x+3.2*curve+sin(p.y*11.));
     float edge=max(abs(p.x),abs(p.y));
     diffuseColor.rgb=mix(vec3(.038,.019,.012),vec3(.536,.341,.186),
       smoothstep(-.28,.02,stripe)*step(edge,.93)*step(.027,abs(p.y)));
   `);
 };
 part(cube,rug,4.91,.474,-23.396,1.89,.032,1.424,ivory);
 // Sacristy cabinets, crucifix, devotional picture and wooden niche.
 for(let i=0;i<4;i++){
   const x=-6.12+i*.8;
   box(x,1.29,-25.22,.79,1.68,.74,wood);
   for(const side of [-1,1]){
     box(x+side*.193,1.29,-24.82,.352,1.49,.059,'#8f5b34');
     for(let k=0;k<2;k++)box(x+side*.193,.937+k*.705,-24.776,.267,.594,.034,cedar);
     ball(x+side*.064,1.26,-24.72,.034,gold);
   }
 }
 box(-4.92,2.135,-25.22,3.29,.108,.81,cedar);
 box(-4.92,3.01,-25.24,.115,1.72,.099,dark);box(-4.92,3.41,-25.24,.936,.105,.108,dark);
 box(-4.92,2.203,-25.24,.52,.133,.44,dark);
 for(const a of [-1,1]){
   const x=-4.92+a*1.128;
   rod(x,2.294,-25,.073,.145,.223,gold);rod(x,2.593,-25,.042,.048,.427,ivory);lamp(x,2.818,-25,.035);
 }
 box(-3.79,1.02,-18.14,.914,1.13,2.53,'#243025');
 box(-3.79,1.591,-18.14,1.05,.118,2.65,gold);
 for(let i=0;i<4;i++){
   box(-4.267,1.02,-19.08+i*.63,.071,.98,.555,gold);
   box(-4.31,1.02,-19.08+i*.63,.032,.924,.508,'#243025');
   ball(-4.358,1.221,-19.08+i*.63,.036,gold);
 }
 box(-3.441,2.355,-18.14,.111,1.505,1.32,'#243025');
 photo(13,[316,420],[96,121,217,97,87,250,206,277],-3.503,2.41,-18.14,1.04,1.263).rotation.y=-pi/2;
 box(-3.86,1.728,-18.14,.817,.247,2.48,'#673c61');
 photo(13,[316,420],[36,233,305,302,46,324,299,365],-4.32,1.687,-18.14,2.48,.506).rotation.y=-pi/2;
 photo(43,[316,420],[78,45,236,53,82,374,233,387],-6.694,2.169,-18.34,.741,1.52).rotation.y=pi/2;
 for(let i=0;i<3;i++){
   const z=-15.96+i*.67;
   box(-6.18,.914,z,.47,.08,.49,cedar);
   box(-6.414,1.194,z,.047,.605,.478,wood);
   for(const a of [-1,1])for(const b of [-1,1])box(-6.18+a*.2,.68,z+.199*b,.041,.47,.046,wood);
 }
 for(const {geo,mat,layer,items} of batches.values()){
   const mesh=new T.InstancedMesh(geo,mat,items.length);mesh.layers.set(layer);
   items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))});
   world.add(mesh);
 }
 // Directional, feathered shafts and airborne dust, attenuated down the nave.
 function shaft(z){
   const start=vec([6.58,6.68,z]),end=vec([-2.23,.08,z-2.36]);
   const axis=start.clone().sub(end);
   const m=new T.Mesh(new T.CylinderGeometry(.54,1.47,axis.length(),28,1,true),new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`
       varying vec2 v;varying float facing;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         v=uv;facing=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));
         gl_Position=projectionMatrix*p;
       }`,
     fragmentShader:`
       varying vec2 v;varying float facing;
       void main(){
         float haze=.76+.13*sin(v.x*99.)+.07*sin(v.x*246.)+.04*sin(v.x*517.);
         float density=pow(facing,2.)*haze*(.013+.047*v.y*v.y)*smoothstep(0.,.21,v.y);
         gl_FragColor=vec4(1.,.84,.53,density);
       }`
   }));
   m.position.copy(start).lerp(end,.5);m.quaternion.setFromUnitVectors(beamY,axis.normalize());world.add(m);
   const pool=new T.Mesh(plane,new T.MeshBasicMaterial({map:flare,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.105}));
   pool.position.set(end.x,.016,end.z);pool.rotation.x=-pi/2;pool.scale.set(6.4,3.7,1);world.add(pool);
 }
 const dots=[],rgb=[],sizes=[];
 for(let i=0;i<370;i++){
   const a=rand();
   dots.push(6.58-8.81*a,6.68-6.6*a+between(-.8,.8),8-(i%5)*4.26-a*2.36+between(-.64,.64));
   rgb.push(1,.86,.57);sizes.push(between(1,3.2));
 }
 const dust=new T.ShaderMaterial({uniforms:{clock:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute float radius;uniform float clock;void main(){
     vec3 p=position+vec3(.12*sin(clock*.34+position.y),.19*sin(clock*.42+position.x*4.),0.);
     vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(radius*6./-v.z,1.,4.);
   }`,fragmentShader:`void main(){gl_FragColor=vec4(1.,.88,.61,.245*(1.-smoothstep(.1,.5,distance(gl_PointCoord,vec2(.5)))));}`});
 particles(dots,rgb,sizes,dust);
 const stops=[
   [4.57,2.09,-12.81,.053,-.033],[-5.4,2.09,-13.44,.04,-.06],
   [-4.75,5.63,4.7,-.18,-.82],[0,5.65,8.93,-.19,0],
   [4.75,5.63,4.7,-.18,.82],[0,1.64,1.5,.36,pi],
   [-3.55,5.66,-.445,-.32,-.62],[3.55,5.66,-.445,-.32,.62],
   [0,1.64,5.57,.19,0],[-3.22,1.62,cam.aspect<.8?6.08:6.77,-.285,pi],[0,1.64,9.59,-.018,-pi/2],
   [4.91,2.125,-20.04,.043,0]
 ];
 return (p,x,y,t,open,domeMix=0,angelMix=0,approach=0)=>{
   cam.layers.set(0);
   if(p>=3.5){
     const [cx,cy,cz,tilt,angle]=stops[Math.round(p)-4];
     const offset=Math.round(p)===14?Math.max(-1.16,Math.min(0,1.36-1.42/cam.aspect)):0;
     cam.position.set((cx+offset)*breadth,cy,cz);cam.rotation.set(tilt+y,x+angle,0,'YXZ');
     if(Math.round(p)===15&&approach){
       const yaw=x-.24*angelMix;
       const distance=cam.aspect<.85?.83:.98;
       cam.position.x+=1.079*breadth*angelMix+distance*Math.sin(yaw)*approach;
       cam.position.z+=(-24.681+distance*Math.cos(yaw)-cz)*approach;
       cam.position.y+=(1.57-cy)*approach;
       cam.rotation.set(y+tilt*(1-approach),yaw,0,'YXZ');
     }
     animarFachada(open,t,cz);
     halos.forEach(a=>a.quaternion.copy(cam.quaternion));return;
   }
   p=Math.min(3,p);
   const outside=Math.max(30,13+10.65/cam.aspect);
   const z=p<1?outside+(11.08-outside)*p:p<2?11.08-17.68*(p-1):-6.6-4.21*(p-2);
   cam.position.set(0,1.64+.47*T.MathUtils.smoothstep(-z,8.9,10),z);
   const tilt=.178+.177*T.MathUtils.smoothstep(z,16,30)-.14*T.MathUtils.smoothstep(z,8,12)*(1-T.MathUtils.smoothstep(z,12,21))-.17*Math.max(0,p-2);
   if(domeMix>0){
     cam.position.y+=(2.39-cam.position.y)*domeMix;
     cam.position.z+=(-18.19-cam.position.z)*domeMix;
   }
   cam.rotation.set(T.MathUtils.lerp(tilt,1.195,domeMix)+y,x,0,'YXZ');
   animarFachada(open,t,z);
   dust.uniforms.clock.value=t;halos.forEach(a=>a.quaternion.copy(cam.quaternion));
 };
}
