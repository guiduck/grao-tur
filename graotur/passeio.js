// On-demand Three.js scenes. Each visit owns its renderer and GPU resources.
function startTour(mode,root){
 const T=THREE,church=mode==='church',renderer=new T.WebGLRenderer({antialias:church,powerPreference:'high-performance'});
 const world=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.055,110),canvas=renderer.domElement;
 let quality=1,slowFrames=0,closed=false;
 const mobile=Math.min(innerWidth,innerHeight)<630;
 let seed=73;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const between=(a,b)=>a+(b-a)*rand();
 const stops=church?['Fachada','Entrada','Arco','Altar','Capela','Sacristia','Galeria esquerda','Coro','Galeria direita','Vista do coro','Púlpito esquerdo','Púlpito direito','Nave','Pia batismal','Placas da paróquia','Altar da capela']:['Primeiras mudas','Duas colheitas','Grande Ouro'];
 let zoom=1,zoomTarget=1,zoomTools;
 let domeButton,lookUp=false,domeMix=0,angel=0,angelMix=0,approach=0;
 const angelButtons=[];
 function focusDetail(on,side=0){
   if(!!(on||side)!==!!(lookUp||angel))plan.detail(!!(on||side));
   lookUp=on;
   angel=side;
   angelButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(side===2*i-1)));
   viewX=viewY=0;zoomTarget=1;
   domeButton.textContent=on?'Voltar ao altar':'Ver a pomba';
   draw();
 }
 const touches=new Map();
 let span=0;
 function magnify(factor){
   if(!church||!entered||passage||fade)return;
   zoomTarget=T.MathUtils.clamp(zoomTarget*factor,.88,1.95);
   draw();
 }
 function turn(x,y){
   if(angel){
     viewX=T.MathUtils.clamp(x,-.5,.5);
     viewY=T.MathUtils.clamp(y,-.26,.26);
     draw();return;
   }
   const tight=target===13||target===14;
   const arc=lookUp?.44:!church?.20:!entered?.21:tight?.91:1.83;
   viewX=T.MathUtils.clamp(x,-arc,arc);
   const ceiling=target===15?1.42:1.06;
   viewY=T.MathUtils.clamp(y,lookUp?-.31:!church?-.08:!entered?-.22:tight?-.52:-.83,lookUp?.19:!church?.065:!entered?.16:tight?.67:ceiling);
   draw();
 }
 let passage=null,fade=null,open=0,door,entered=false;
 let target=0,pos=target,viewX=0,viewY=0,yaw=0,pitch=0,drag,raf=0,last=0,time=0;
 root.replaceChildren(canvas);
 root.insertAdjacentHTML('beforeend','<div id="caption"><div class="small">'+(church?'Grão Mogol · MG':'Vinícola')+'</div><h2>'+(church?'Matriz de Santo Antônio':'Vale do Gongo')+'</h2></div><div id="steps"><p>Arraste pra olhar em volta · Role pra seguir pela fileira</p><nav></nav></div>');
 const events=new AbortController(),bind=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal});
 // Agência Minas, 24/04/2025. The captions follow the actual camera,
 // including when the traveller scrubs back with the wheel.
 const chapters=church?[
   'Repare na torre do meio. Depois de um desabamento, a Matriz ganhou esse novo desenho em 1923.',
   'Entre devagarinho. Debaixo do coro, a espessura do arco dá uma ideia de quanta pedra foi preciso pra erguer a Matriz.',
   'Olhe lá no alto. O arco marca a passagem da nave pro forro azul da capela-mor.',
   '“[…] para contemplar a beleza do Senhor e meditar no seu templo.”',
   'Nesse cantinho da Matriz, o azul do forro de madeira acompanha a inclinação do telhado até o pequeno altar.',
   'É na sacristia que se preparam as celebrações. Daqui dá pra ver de perto como as pedras da parede se encaixam.',
   'Da galeria esquerda, repare nas vigas que vão de um lado a outro da nave. A madeira sustenta a cobertura de telhas curvas.',
   'Aqui em cima fica o coro, de onde o canto acompanhava as celebrações. Lá na frente, o altar fica bem no eixo da porta.',
   'Do lado de cá, dá pra ver o púlpito da outra galeria. Os dois avançam um pouco sobre a nave.',
   'Vire o olhar pra entrada. Por cima dos três vãos, as vigas de madeira sustentam o piso do coro.',
   'Antes dos alto-falantes, o padre subia ao púlpito pra pregar. Desse ponto, a voz alcançava a nave.',
   'Repare no recorte das tábuas do guarda-corpo. Entre uma e outra, a gente enxerga a igreja lá embaixo.',
   'Foram pessoas escravizadas que ergueram esta igreja no século XIX. A pedra e a madeira guardam as marcas desse trabalho.',
   'Entre as duas entradas fica a pia batismal. Na frente da pedra clara, uma cruz escura. Logo atrás, o círio.',
   'Em 31 de dezembro de 2000, ex-alunos e a comunidade deixaram aqui uma homenagem ao professor e padre Oswaldo Simões.',
   'Chegue um tiquinho mais perto. No azul do nicho, o crucifixo fica bem debaixo da lamparina vermelha.'
 ]:[
   'Tudo começou em 2017, com 46 mudas de Merlot. Os sócios do Vale do Gongo queriam fazer um vinho só pra beber em casa.',
   'Com a ajuda da Epamig e da Unimontes, o pessoal do vale acertou a poda e a irrigação. Aí deu pra colher Merlot duas vezes por ano.',
   'Pois o vinho daqui foi longe. Em 2024, o Casa Velha trouxe de Bento Gonçalves a medalha Grande Ouro do Concurso Nacional de Vinhos de Mesa.'
 ];
 let chapter=-1,story,exitTimer,plan,captionReady=reduced.matches;
 if(church){
   captionReady=true;
   const memory=document.createElement('aside');memory.id='church-memory';
   memory.innerHTML='<button class="small" aria-expanded="true" aria-controls="story-matriz">História da Matriz</button><p id="story-matriz" aria-live="polite" aria-atomic="true"></p>';
   story=memory.lastElementChild;root.append(memory);
   memory.firstElementChild.onclick=()=>{
     story.hidden=!story.hidden;
     memory.firstElementChild.setAttribute('aria-expanded',String(!story.hidden));
   };
 }else{
   const caption=root.querySelector('#caption');
   story=document.createElement('p');story.setAttribute('aria-live','polite');story.setAttribute('aria-atomic','true');
   caption.append(story);
   // The first letter animation starts only once the title clears the centre.
   bind(story,'animationstart',e=>{
     if(e.animationName==='vineStory'){captionReady=true;narrate()}
   });
 }
 function narrate(){
   if(!captionReady&&!reduced.matches)return;
   captionReady=true;
   const next=Math.round(church?target:pos);
   if(exitTimer||chapter===next)return;
   function reveal(){
     exitTimer=null;
     if(closed)return;
     chapter=Math.round(church?target:pos);
     if(church){
       story.previousElementSibling.textContent=chapter===3?'Salmo 27,4 · ARA':'História da Matriz';
       story.classList.toggle('verse',chapter===3);
     }
     if(reduced.matches){story.classList.remove('scatter');story.textContent=chapters[chapter]}
     else scatterLetters(story,chapters[chapter],930);
   }
   const letters=story.querySelectorAll('span span');
   if(reduced.matches||!letters.length){reveal();return}
   const opacity=Array.from(letters,el=>getComputedStyle(el).opacity);
   letters.forEach((el,i)=>el.animate([{opacity:opacity[i]},{opacity:0}],{
     duration:340,delay:Math.random()*370,easing:'ease-in',fill:'both'
   }));
   exitTimer=setTimeout(reveal,720);
 }
 function jump(n,arriving=false){
   if(passage||fade)return;
   n=Math.max(0,Math.min(stops.length-1,n));
   if(church){
     if(!entered&&n>0)return;
     focusDetail(false);
     if(n>0&&!arriving)zoomTarget=1.12;
     angelButtons.forEach(b=>b.hidden=n!==15);
     domeButton.hidden=n!==3;
     zoomTools.hidden=n===0;
     if(n===0&&entered){
       entered=false;open=0;door.hidden=!reduced.matches;$('#steps').hidden=true;
     }
     if(n!==target&&(n>3||target>3||n===0)){
       if(reduced.matches)pos=n;
       else fade={at:performance.now(),from:pos};
     }
   }
   target=n;
   plan?.select(n,arriving);
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',Math.round(target)===i));
   draw();
 }
 const buttons=stops.map((label,i)=>{
   const b=document.createElement('button');b.textContent=label;
   b.onclick=()=>{viewX=viewY=0;jump(i)};
   $('#steps nav').append(b);return b;
 });
 if(church){
   plan=churchPlan($('#steps'),buttons);
   album();
   zoomTools=document.createElement('div');
   zoomTools.id='church-lens';zoomTools.hidden=true;
   zoomTools.setAttribute('role','group');zoomTools.setAttribute('aria-label','Olhar em volta');
   for(const [symbol,label,fn] of [
     ['−','Afastar',()=>magnify(1/1.18)],['+','Aproximar',()=>magnify(1.18)],
     ['↶','Olhar à esquerda',()=>turn(viewX+.23,viewY)],['↷','Olhar à direita',()=>turn(viewX-.23,viewY)],
     ['⌂','Recentrar',()=>focusDetail(false)]
   ]){
     const b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label);b.textContent=symbol;b.onclick=fn;zoomTools.append(b);
   }
   domeButton=document.createElement('button');
   domeButton.className='dome-view';
   domeButton.onclick=()=>focusDetail(!lookUp);
   zoomTools.append(domeButton);
   for(const side of [-1,1]){
     const b=document.createElement('button');
     b.className='angel-view';
     b.textContent=side<0?'Anjo E':'Anjo D';
     b.title=side<0?'Anjo da esquerda':'Anjo da direita';
     b.setAttribute('aria-label',b.title);
     b.onclick=()=>focusDetail(false,angel===side?0:side);
     angelButtons.push(b);zoomTools.append(b);
   }
   root.append(zoomTools);
   $('#steps').hidden=true;
   door=document.createElement('button');door.id='door';door.innerHTML='<span>Abrir porta</span>';
   root.append(door);
   door.onclick=()=>{
     door.hidden=true;drag=null;viewX=viewY=0;
     passage={at:performance.now(),yaw,pitch};draw();
   };
 }
 bind(canvas,'wheel',e=>{e.preventDefault();
   const dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?root.clientHeight:1);
   if(church)magnify(Math.exp(-dy*.00125));
   else jump(target+Math.max(-.24,Math.min(.24,dy*.0015)));
 });
 function distance(){
   const [a,b]=touches.values();
   return Math.hypot(a[0]-b[0],a[1]-b[1]);
 }
 bind(canvas,'pointerdown',e=>{
   if(!church&&!e.isPrimary)return;
   drag=[e.clientX,e.clientY];
   touches.set(e.pointerId,drag);
   if(touches.size===2)span=distance();
   canvas.setPointerCapture(e.pointerId);
 });
 bind(canvas,'pointermove',e=>{
   if(!drag||passage||fade||!touches.has(e.pointerId))return;
   const xy=[e.clientX,e.clientY];
   touches.set(e.pointerId,xy);
   if(touches.size>=2){
     const next=distance();
     if(span>5&&next>5)magnify(next/span);
     span=next;return;
   }
   const along=!church&&e.pointerType==='touch';
   if(along)jump(target+(drag[1]-xy[1])*2/root.clientHeight);
   turn(viewX+(xy[0]-drag[0])*.004/zoom,along?0:viewY+(xy[1]-drag[1])*.004/zoom);
   drag=xy;
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])bind(canvas,event,e=>{
   touches.delete(e.pointerId);drag=touches.values().next().value;span=touches.size>=2?distance():0;
 });
 bind(window,'keydown',e=>{
   if($('#album')?.open||church&&!entered||passage||fade)return;
   if(church&&['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
     e.preventDefault();
     if(e.key==='0')focusDetail(false);
     else magnify(e.key==='-'?1/1.18:1.18);
   }
   if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key)){
     e.preventDefault();
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       turn(viewX+(e.key==='ArrowLeft'?1:-1)*(church?.25:.075),viewY);
     }
     else if(church)turn(viewX,viewY+(e.key==='ArrowUp'?.14:-.14));
     else jump(Math.round(target)+(e.key==='ArrowUp'?1:-1));
   }
 });
 const animate=church?basilica({T,world,cam,between,rand,particles,draw,mobile}):vinhedo({T,world,cam,canvas,mobile,rand,between,particles});
 function resize(){
   const w=root.clientWidth,h=root.clientHeight;
   renderer.setPixelRatio(quality*Math.min(devicePixelRatio,1.6,Math.sqrt(1950000/(w*h))));
   renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=church?(cam.aspect<.85?82:65):(cam.aspect<.85?86:71);
   cam.updateProjectionMatrix();draw();
 }
 function draw(){if(!closed&&!raf)raf=requestAnimationFrame(frame)}
 function frame(now){
   raf=0;if(document.hidden||$('#album')?.open)return;
   if(now-last<26&&!reduced.matches){draw();return}
   // Back off resolution if this GPU persistently misses the frame budget.
   slowFrames=now-last>49?slowFrames+1:Math.max(0,slowFrames-2);
   if(slowFrames>18&&quality>.68&&!reduced.matches){quality*=.82;slowFrames=0;resize()}
   const dt=Math.min(.07,(now-last)/1000);last=now;time+=dt;
   const ease=reduced.matches?1:1-Math.exp(-dt*5);
   pos+=(target-pos)*ease;yaw+=(viewX-yaw)*ease;pitch+=(viewY-pitch)*ease;
   if(church){
     // Keep the same viewing distance when moving between the two plinths.
     const glide=reduced.matches?1:1-Math.exp(-dt*3.65);
     approach+=(Math.abs(angel)-approach)*glide;
     if(Math.abs(approach-Math.abs(angel))<.001)approach=Math.abs(angel);
     angelMix+=(angel-angelMix)*glide;
     if(Math.abs(angelMix-angel)<.001)angelMix=angel;
     domeMix+=(Number(lookUp)-domeMix)*ease;
     if(Math.abs(domeMix-Number(lookUp))<.001)domeMix=Number(lookUp);
     zoom+=(zoomTarget-zoom)*ease;
     if(Math.abs(zoom-zoomTarget)<.001)zoom=zoomTarget;
     const detail=Math.tan(cam.fov*Math.PI/360)*Math.min(3.95,4.28*cam.aspect);
     const lens=zoom*T.MathUtils.lerp(1,detail,domeMix*domeMix);
     if(cam.zoom!==lens){cam.zoom=lens;cam.updateProjectionMatrix()}
   }
   if(passage){
     const f=reduced.matches?1:T.MathUtils.clamp((now-passage.at)/3750,0,1);
     pos=T.MathUtils.smoothstep(f,0,1);
     yaw=passage.yaw*(1-T.MathUtils.smoothstep(f,0,.32));
     pitch=passage.pitch*(1-T.MathUtils.smoothstep(f,0,.32));
     open=T.MathUtils.smoothstep(f,.18,.68);
     if(f===1){
       passage=null;entered=true;$('#steps').hidden=false;jump(1,true);
     }
   }
   if(fade){
     const f=reduced.matches?1:Math.min(1,(now-fade.at)/560);
     pos=f<.5?fade.from:target;
     canvas.style.opacity=Math.abs(1-f*2);
     if(f===1){fade=null;if(target===0)door.hidden=false}
   }
   narrate();
   animate(pos,yaw,pitch,reduced.matches?0:time,open,domeMix,angelMix,approach);
   if(entered)plan.face(cam.rotation.y);
   if(church&&!door.hidden){
     cam.updateMatrixWorld();
     const point=new T.Vector3(0,1.61,12.18).project(cam);
     door.style.left=(point.x+1)*50+'%';door.style.top=(1-point.y)*50+'%';
     const unit=root.clientHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(1,cam.position.z-12.18));
     door.style.width=Math.max(45,unit*2.5)+'px';door.style.height=Math.max(56,unit*3.22)+'px';
   }
   renderer.render(world,cam);
   if(!reduced.matches)draw();
 }
 bind(window,'resize',resize);bind(document,'visibilitychange',draw);bind(reduced,'change',draw);
 resize();jump(target);
 return ()=>{
   closed=true;clearTimeout(exitTimer);events.abort();cancelAnimationFrame(raf);
   const resources=new Set();
   world.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)resources.add(o.geometry);
     if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}});
   resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();
 };
 function album(){
   const photos=[['067','Fachada ao anoitecer'],['063','Corredor central'],['046','Galeria e balaústres'],['089','Madeiramento do telhado'],['065','Arco de pedra'],['039','Altar lateral'],['023','Pintura da abóbada'],['028','Altar-mor'],['024','Santo Antônio'],['034','Arco e pintura da abóbada'],['036','Retábulo lateral'],['044','Pia batismal'],['043','Nicho de madeira'],['082','Vista da galeria'],['006','Bancos da capela'],['001','Altar da capela'],['061','Homenagem ao padre Oswaldo Simões'],['064','Sob o coro'],['084','Acesso lateral'],['085','Escada da galeria'],['087','Balaustrada e escada'],['091','Bancos do coro'],['005','Dependências laterais'],['041','Corredor da nave'],['051','Galeria da igreja'],['092','Púlpito de madeira'],['086','A nave vista do alto']];
   root.insertAdjacentHTML('beforeend','<button id="photos" class="small">Fotos</button><dialog id="album"><button class="close" aria-label="Fechar fotos">×</button><img><div><button aria-label="Anterior">←</button><span></span><button aria-label="Próxima">→</button></div></dialog>');
   let i=0;const panel=$('#album');
   function photo(n){
     i=(n+photos.length)%photos.length;
     const [file,alt]=photos[i];$('#album img').src='graotur/album/'+file+'.jpg';$('#album img').alt=alt;
     $('#album span').textContent=(i+1)+' / '+photos.length+' · '+alt;
   }
   const firstByStop=['067','063','065','028','006','005','082','091','051','064','092','092','041','044','061','001'];
   $('#photos').onclick=()=>{
     const file=lookUp?'023':firstByStop[target];
     photo(Math.max(0,photos.findIndex(([id])=>id===file)));
     panel.showModal();
   };
   $('#album .close').onclick=()=>panel.close();panel.onclose=draw;
   $('#album div button').onclick=()=>photo(i-1);$('#album div button:last-child').onclick=()=>photo(i+1);
   panel.onkeydown=e=>{if(e.key==='ArrowRight')photo(i+1);if(e.key==='ArrowLeft')photo(i-1)};
 }
 function particles(pos,rgb,size,material){
   const geo=new T.BufferGeometry();
   for(const [key,arr,n] of [['position',pos,3],['ink',rgb,3],['radius',size,1]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
   const cloud=new T.Points(geo,material);
   world.add(cloud);return cloud;
 }
}
