const $ = s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sections=[...document.querySelectorAll('section')];
function grain(){
 const c=document.createElement('canvas'); c.width=850;c.height=380;
 const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height);
 const row=Array.from({length:500},()=>Math.random()*22);
 for(let y=0,i=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const k=Math.hypot((x-180)*.24,y-230), l=Math.hypot((x-730)*.32,y-83);
   const v=y+4*Math.sin(x*.018+y*.02)+2*Math.sin(x*.009-y*.08)+16*Math.exp(-k/18)+12*Math.exp(-l/15);
   const t=Math.sin(v*1.7)*5+Math.sin(v*.27)*6+row[Math.floor(v+30)]+Math.random()*21+6*Math.sin(v*5+x*.04)-18;
   im.data.set([103+t,55+t*.78,26+t*.63,255],i);i+=4;
 }
 ctx.putImageData(im,0,0);document.documentElement.style.setProperty('--wood','url('+c.toDataURL('image/jpeg',.86)+')');
}
// The second hillside is only needed after the signpost.
function openLandscape(){
 const paper=$('#first-light');
 const first=new Image();
 first.src='graotur/chegada.jpg';
 const assets=[first.decode(),$('.timber img').decode(),document.fonts.ready];
 let startSign;
 function fallback(error){
   console.warn('Placa em madeira 2D',error);
   for(const node of [$('.brand'),$('#post')]){
     delete node.dataset.hasModel;
     node.classList.remove('has-plank');
     node.querySelector('.sign-model')?.remove();
   }
   $('.brand').style.removeProperty('animation');
 }
 try{startSign=initPlacas()}catch(error){fallback(error)}
 if(!startSign)grain();
 // Two paint opportunities allow the browser to finish the first GPU frame.
 Promise.allSettled(assets).then(()=>requestAnimationFrame(()=>requestAnimationFrame(async()=>{
   try{await startSign?.()}catch(error){fallback(error);grain()}
   document.documentElement.classList.remove('starting');
   measureStages();
   const hills=new Image();
   hills.fetchPriority='low';
   hills.src='graotur/serra.jpg';
   hills.decode().then(()=>{hillsReady=true;schedule()}).catch(()=>{});
   paper.setAttribute('aria-hidden','true');
   setTimeout(()=>paper.remove(),450);
 })));
}
openLandscape();
// Each leaf has its own air current, tumble and speed. The browser can pause
// the whole canopy without running a particle update loop.
const breeze=document.createElement('div');
breeze.className='breeze';$('.panorama').append(breeze);
for(let i=0;i<13;i++){
 const leaf=document.createElement('i');
 const width=10+(i*7)%15;
 const color=['#b46b1e','#cf8723','#c49a32','#9d6425','#d59b20','#967132'][i%6];
 leaf.style.cssText='left:'+((i*13)%25-4)+'%;top:'+(7+(i*17)%22)+'%;width:'+width+'px;color:'+color+
   ';--wind:'+(19+(i*23)%69)+'vw;--fall:'+(9+(i*11)%8)+'s;--delay:'+(1.57+i*.89)+'s;--spin:'+(2.8+i%5*.35)+'s';
 leaf.innerHTML='<svg viewBox="0 0 32 18" fill="currentColor"><path d="M6 11Q12 0 21 3L31 1C26 12 20 19 6 11Z"/><path d="M6 11Q21 10 31 1Q21 7 15 6Z" fill="#ffdc7c" opacity=".7"/><path d="M1 15Q4 11 11 10T26 5M13 10l4 3m0-4 2-4m2 3 3 2" fill="none" stroke="#75461c" stroke-width=".8"/></svg>';
 breeze.append(leaf);
}
const articles={
 about:['Sobre nós','A Grão Tur','Puxe uma cadeira aqui na varanda do Balneário do Córrego. É numa prosa dessas que a gente combina o passeio de amanhã. A Grão Tur mostra os cantinhos de Grão Mogol pelas histórias de quem vive entre o casario, os rios e a serra.',''],
 contact:['Fale com a gente','Vamos prosear?','Grão Tur · Balneário do Córrego<br>Rodovia MG-307, km 50<br>Grão Mogol, Minas Gerais','<p><a href="tel:+5538998486471">(38) 99848-6471</a><br><a href="tel:+553832381581">(38) 3238-1581</a><br><a href="mailto:contato@graotur.com.br">contato@graotur.com.br</a></p>']
};
function showInfo(id){
 const [tag,title,desc,link]=articles[id];
 $('#copy').innerHTML='<div class="small">'+tag+'</div><h2>'+title+'</h2><p>'+desc+'</p>'+link;
 $('#info').showModal();
}
$('.close').onclick=()=>$('#info').close();
// Snap gently only after a pause, never while scrubbing the illustration.
let scrollFrame=0,snapTimer=0,held=false,touching=false,lastScroll=scrollY,direction=0;
let wheelTarget=null,wheelSpeed=0,wheelPosition=0,wheelTime=0,lastWheelInput=0;
let gestureStart=null,directMap=false;
// offsetTop is integral, but a scroll position may fall between CSS pixels
// at browser zoom. Use the same stop for painting, hit testing and settling.
const stopTolerance=2;
let stops=sections.map(section=>section.offsetTop);
function stageAt(y){
 const i=Math.min(stops.length-1,Math.max(0,Math.round(y/stageHeight)));
 if(Math.abs(y-stops[i])<=stopTolerance)return i;
 return Math.max(0,Math.min(3,y/stageHeight));
}
function limitAtHistory(y){
 if(directMap||gestureStart===null)return y;
 const book=stops[2];
 if(gestureStart<book-stopTolerance)return Math.min(y,book);
 if(gestureStart>book+stopTolerance)return Math.max(y,book);
 return y;
}
function stopTrip(){
 clearTimeout(snapTimer);cancelAnimationFrame(scrollFrame);scrollFrame=0;
 wheelTarget=null;wheelSpeed=0;
}
for(const type of ['touchstart','pointerdown','keydown'])addEventListener(type,stopTrip,{passive:true,capture:true});
// Keep the timeline on the same paint as the programmatic scroll. A slow
// frame extends the trip instead of skipping through the next key poses.
function paintTrip(y){
 scrollTo(0,y);
 // The browser dispatches its scroll event later. Do not count that
 // echo as a fresh gesture starting just short of the checkpoint.
 lastScroll=scrollY;
 if(visualY!==scrollY)scrollScene();
}
function coast(now){
 const dt=Math.min(32,Math.max(0,now-wheelTime))/1000;
 wheelTime=now;
 // Hand the remaining travel to the scene easing while the wheel is
 // decelerating. Use its intended endpoint even on a slow frame.
 if(now-lastWheelInput>=155&&!held&&!touching){
   const end=wheelTarget,speed=wheelSpeed;
   stopTrip();
   settleCheckpoint(end,speed);
   return;
 }
 const distance=wheelTarget-wheelPosition;
 const omega=23,decay=Math.exp(-omega*dt);
 const c=omega*distance-wheelSpeed;
 const move=distance-(distance+c*dt)*decay;
 wheelSpeed=(wheelSpeed+omega*c*dt)*decay;
 wheelPosition+=Math.sign(move)*Math.min(Math.abs(move),stageHeight*.043);
 if(Math.abs(wheelTarget-wheelPosition)<.5){
   paintTrip(wheelTarget);stopTrip();queueCheckpoint();return;
 }
 paintTrip(wheelPosition);
 scrollFrame=requestAnimationFrame(coast);
}
// Keep the whole wheel gesture on the same timeline, including the
// small inertial deltas at the end of a trackpad swipe.
addEventListener('wheel',e=>{
 const chapter=e.target.closest('.chapter');
 if(chapter&&(e.deltaY>0?chapter.scrollTop+chapter.clientHeight<chapter.scrollHeight-1:chapter.scrollTop>0))return;
 if(e.ctrlKey||e.shiftKey||!e.deltaY||reduced.matches||
    document.documentElement.classList.contains('navigating')||$('dialog[open]')||
    e.target.closest('#crossing')&&crossing.scrollHeight>crossing.clientHeight)return;
 const dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?stageHeight:1);
 if(!e.cancelable){stopTrip();queueCheckpoint();return}
 lastWheelInput=performance.now();
 if(gestureStart===null||Math.sign(dy)!==direction)gestureStart=scrollY;
 direction=Math.sign(dy);
 e.preventDefault();
 if(wheelTarget===null){
   stopTrip();wheelPosition=wheelTarget=scrollY;wheelTime=performance.now();
   scrollFrame=requestAnimationFrame(coast);
 }else if(Math.sign(dy)!==Math.sign(wheelTarget-wheelPosition)){
   wheelSpeed=0;wheelTarget=wheelPosition;
 }
 wheelTarget=limitAtHistory(Math.min(stops[3],Math.max(0,wheelTarget+dy)));
},{passive:false,capture:true});
function settleCheckpoint(end=scrollY,speed=0){
 if(held||touching||scrollFrame||reduced.matches||document.hidden||$('dialog[open]')||
    document.documentElement.classList.contains('navigating'))return;
 end=limitAtHistory(end);
 const start=gestureStart??scrollY;
 gestureStart=null;
 // A pointer release on a chapter button isn't a scroll gesture.
 if(stops.some(y=>Math.abs(y-end)<=stopTolerance&&Math.abs(y-scrollY)<=stopTolerance))return;
 const dir=Math.sign(end-start)||direction||1;
 // Every interval has a destination. Keep a small overshoot only when
 // the same gesture actually crossed the stop, never when leaving it.
 const i=stops.findIndex(y=>y>=end-stopTolerance);
 let target=i<0?stops.length-1:i;
 if(dir<0&&target>0&&stops[target]>end+stopTolerance)target--;
 const passed=target-dir;
 if((stops[passed]-start)*dir>0&&Math.abs(end-stops[passed])<=Math.min(stageHeight*.14,88))target=passed;
 if(directMap&&target===2)target=dir>0?3:1;
 if(Math.abs(stops[target]-scrollY)>stopTolerance)goToSection(target,true,null,speed);
}
function queueCheckpoint(){
 clearTimeout(snapTimer);
 if(held||touching||scrollFrame||reduced.matches||document.documentElement.classList.contains('navigating'))return;
 snapTimer=setTimeout(()=>settleCheckpoint(),155);
}
addEventListener('pointerdown',()=>{held=true},{passive:true});
addEventListener('touchstart',()=>{touching=true},{passive:true});
for(const type of ['touchend','touchcancel'])addEventListener(type,e=>{
 touching=e.touches.length>0;
 if(!touching)queueCheckpoint();
},{passive:true});
for(const type of ['pointerup','pointercancel','blur'])addEventListener(type,()=>{
 if(held){held=false;queueCheckpoint()}
},{passive:true});
function goToSection(index,settling=false,done,speed=0){
 stopTrip();gestureStart=null;
 const from=scrollY,to=sections[index].offsetTop;
 const length=Math.abs(from-to)/stageHeight;
 // Keep the selected route if another gesture takes over midway.
 const startStage=stageAt(from);
 if(startStage<=1||startStage===3||index===2)
   directMap=!settling&&(index===3&&startStage<=1||index<=1&&startStage===3);
 if(reduced.matches||Math.abs(from-to)<1){paintTrip(to);directMap=false;done?.();return}
 const duration=settling?440+length*1100:Math.max(500,(Math.max(from,to)>stageHeight?1280:980)*Math.sqrt(length));
 // Match the velocity of the last wheel frame, tapering to zero at the stop.
 const carry=Math.max(0,Math.min(1.35,speed*duration/(1000*(to-from))));
 let elapsed=0,last=performance.now();
 function step(now){
   elapsed+=Math.min(settling?28:33,Math.max(0,now-last));last=now;
   const t=Math.min(1,elapsed/duration);
   paintTrip(from+(to-from)*(.5-.5*Math.cos(Math.PI*t)+carry*t*(1-t)**2));
   if(t<1)scrollFrame=requestAnimationFrame(step);
   else {scrollFrame=0;directMap=false;done?.()}
 }
 scrollFrame=requestAnimationFrame(step);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.closest('#historyBook nav')&&!b.hasAttribute('data-to')&&!scrollFrame){
   // A reader can click before the last few frames of a scroll have settled.
   // Keep them on the page they just picked.
   if(stageAt(scrollY)!==2)goToSection(2,true);
   return;
 }
 if(b.dataset.to!=null){
   $('#info').close();
   if(panelMap.classList.contains('ready'))window.resetAtlas();
   if(+b.dataset.to===3&&crossingActive&&stageAt(scrollY)===3)return;
   if(+b.dataset.to!==3)document.documentElement.classList.remove('navigating');
   goToSection(+b.dataset.to);
 }else if(b.dataset.info)showInfo(b.dataset.info);
});
const crossing=$('#crossing'),advance=$('#advance'),panelMap=$('#atlas');
// Lay out complete words once. Assistive technology receives one intact
// paragraph, and the visible letters fade without moving neighbouring words.
function scatterLetters(node,text,spread=1480){
 const fragment=document.createDocumentFragment();
 const readable=document.createElement('span');
 readable.textContent=text;
 fragment.append(readable);
 for(const word of text.split(' ')){
   if(fragment.childNodes.length>1)fragment.append(' ');
   const group=document.createElement('span');group.setAttribute('aria-hidden','true');
   for(const ch of word){
     const letter=document.createElement('span');
     letter.textContent=ch;letter.style.setProperty('--delay',Math.round(150+spread*Math.random())+'ms');
     group.append(letter);
   }
   fragment.append(group);
 }
 node.classList.add('scatter');node.replaceChildren(fragment);
}
const narrative=crossing.querySelector('p');
scatterLetters(narrative,narrative.textContent);
// Reuse one shuffled order in both directions. Only letters in the soft
// edge of the reveal need a new opacity, even with a fine trackpad.
const ink=[...narrative.querySelectorAll('span span')].map(el=>({
 el,start:.28+.46*Math.random(),alpha:-1
}));
function paintCrossing(level){
 crossing.style.setProperty('--paper-level',level);
 const progress=reduced.matches?1:level;
 for(const glyph of ink){
   const u=Math.min(1,Math.max(0,(progress-glyph.start)/.25));
   if(glyph.alpha===u)continue;
   glyph.alpha=u;
   glyph.el.style.opacity=u*u*(3-2*u);
 }
}
let scheduled=false,crossingActive=false,seen=false,mapReady=false,clockId,exitId;
function finishCrossing(){
 if(!crossingActive||advance.disabled)return;
 if(stageAt(scrollY)!==3&&!reduced.matches){
   goToSection(3,true,finishCrossing);return;
 }
 seen=true;crossingActive=false;
 stopTrip();paintTrip(panelMap.offsetTop);
 document.body.classList.remove('glimpse','opening');
 crossing.classList.add('leaving');
 panelMap.classList.add('ready','presenting');
 panelMap.inert=false;
 if(document.activeElement===advance&&advance.matches(':focus-visible'))$('#places button')?.focus({preventScroll:true});
 exitId=setTimeout(()=>{crossing.hidden=true;crossing.classList.remove('leaving')},reduced.matches?0:850);
 schedule();
}
function revealMap(){
 if(!mapReady||!crossingActive||document.body.classList.contains('glimpse'))return;
 if(stageAt(visualY)!==3)return;
 document.body.classList.add('glimpse');
 clearTimeout(clockId);
 clockId=setTimeout(()=>{advance.disabled=false},reduced.matches?0:380);
}
function beginCrossing(){
 crossingActive=true;
 crossing.hidden=false;advance.disabled=true;
 panelMap.inert=true;
 revealMap();
}
function atlasLoaded(){
 mapReady=true;revealMap();schedule();
}
advance.onclick=finishCrossing;
const heroBoard=$('.brand');
const fixedWelcome=matchMedia('(pointer:coarse),(max-aspect-ratio:1/1)');
const historyCopy=document.querySelectorAll('#historyBook .chronicle > :not(.plates)');
const bg=$('.panorama'),land=$('#land'),post=$('#post'),startButton=$('.down'),welcome=$('.welcome'),story=$('.story');
let stageHeight=sections[0].getBoundingClientRect().height,visualY=-1,lastTravel=0;
let armFallback=false,hillsReady=false;
function scrollScene(){
 scheduled=false;
 visualY=scrollY;
 const p=stageAt(visualY),step=Math.round(p);
 const still=reduced.matches;
 if(p>=.56)armFallback=true;
 if(p<=.14)armFallback=false;
 heroBoard.classList.toggle('await-drop',armFallback&&!still&&!heroBoard.dataset.hasModel);
 if(!scrollFrame&&(p<=1||p>=3))directMap=false;
 const travel=Math.max(0,p-1);
 const mapTravel=Math.max(0,directMap?travel/2:travel-1);
 const ease=(lo,hi)=>{const u=Math.max(0,Math.min(1,(travel-lo)/(hi-lo)));return u*u*(3-2*u)};
 const atEnd=p===3;
 crossing.inert=!atEnd;
 const history=sections[2];
 const level=directMap?ease(1.18,2):ease(1,2);
 const reveal=directMap?0:ease(.44,.99)*(1-level);
 history.style.opacity=reveal;
 history.style.visibility=reveal>0?'visible':'hidden';
 history.inert=reveal<.92;
 // Clear the chapter type before the next paragraph starts writing.
 const copyOpacity=1-ease(1.04,1.48);
 for(const el of historyCopy)el.style.opacity=copyOpacity;
 if(travel<=1||directMap||reveal>0)window.historyScene?.(reveal);
 document.body.classList.toggle('reading',reveal>.9);
 const body=document.body;
 // If the image arrived during a fast gesture, keep the original illustration
 // until the next stop rather than changing scenery halfway through the fade.
 if(hillsReady&&(p<=1||p>=2))bg.classList.add('hills-ready');
 bg.classList.toggle('scenery-active',p>=.82&&p<1.999&&!still);
 const entry=directMap?.59:0;
 if(mapTravel<=entry&&(crossingActive||!crossing.hidden)){
   clearTimeout(clockId);clearTimeout(exitId);
   crossingActive=false;crossing.hidden=true;crossing.classList.remove('leaving');
   body.classList.remove('glimpse');
 }
 if(!seen&&!crossingActive&&mapTravel>entry){
   if(typeof chosen!=='undefined'&&chosen>=0)seen=true;
   else beginCrossing();
 }
 if(crossingActive&&atEnd)revealMap();
 const showMap=seen&&!crossingActive&&mapTravel>entry;
 if(!atEnd)panelMap.classList.remove('presenting');
 body.classList.toggle('opening',travel>0&&(!showMap||!atEnd));
 // Keep both plates aligned to the viewport throughout the dissolve.
 panelMap.style.translate=atEnd||!travel?'':'0 '+(visualY-stops[3])+'px';
 land.style.setProperty('--spread',still?0:ease(0,.97));
 post.style.setProperty('--counter',still?0:ease(0,.57));
 land.style.setProperty('--mix',still?0:ease(0,.15));
 land.style.setProperty('--glow',ease(.54,.99));
 // Fade the entire panorama as one layer. Its masked children have their
 // own visibility rules and would otherwise bleed through the atlas paper.
 const landscape=1-(directMap?ease(.76,1.24):ease(.56,.94));
 bg.style.opacity=landscape;
 bg.style.visibility=landscape?'visible':'hidden';
 panelMap.style.setProperty('--paper-level',level);
 if(crossingActive)paintCrossing(level);
 document.documentElement.classList.toggle('navigating',atEnd&&showMap&&panelMap.classList.contains('has-relief'));
 panelMap.classList.toggle('ready',showMap);
 panelMap.inert=!showMap||!atEnd;
 const a=Math.min(p,1),smooth=(lo,hi)=>{const k=Math.max(0,Math.min(1,(a-lo)/(hi-lo)));return k*k*(3-2*k)};
 if(body.dataset.step!==String(step)){
   body.dataset.step=step;
   $('#count').textContent='0'+(step+1)+'  —  04';
 }
 breeze.style.opacity=1-smooth(.06,.63);
 breeze.hidden=p>=.63||still;
 bg.style.setProperty('--light-level',(still?Number(step===1):smooth(.6,1))*(1-ease(0,.32)));
 bg.style.setProperty('--fade',(1-.55*a)*(1-ease(0,.32)));
 $('#arrival').inert=p>=1.998;
 land.style.transform=still?'none':'scale('+(1.08-.08*a)+')';
 startButton.style.opacity=Math.max(0,1-a/.28);
 startButton.inert=a>=.28;
 startButton.style.visibility=a>=.28?'hidden':'';
 const pinned=fixedWelcome.matches;
 welcome.style.opacity=pinned?1-smooth(.01,.32):1;
 welcome.style.visibility=pinned&&a>=.32?'hidden':'';
 welcome.style.translate=still||pinned?'none':'0 '+(-a*21)+'vh';
 post.style.translate=travel>0||still?'':'0 '+(1-a)*26+'vh';
 story.style.opacity=(still?1:smooth(.69,.99))*(1-ease(0,.26));
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollScene)}}
addEventListener('scroll',()=>{
 const y=scrollY;
 lastTravel=performance.now();
 if(y!==lastScroll&&!scrollFrame){
   const dir=Math.sign(y-lastScroll);
   if(gestureStart===null||dir!==direction)gestureStart=lastScroll;
   direction=dir;
   // Stop native touch momentum here too, before a frame of the next
   // section can appear. Explicit navigation uses paintTrip instead.
   const bounded=limitAtHistory(y);
   if(!reduced.matches&&!document.documentElement.classList.contains('navigating')&&Math.abs(y-bounded)>stopTolerance){
     paintTrip(bounded);queueCheckpoint();return;
   }
 }
 lastScroll=y;if(visualY!==y)schedule();queueCheckpoint();
},{passive:true});
addEventListener('keyup',queueCheckpoint);
document.addEventListener('close',queueCheckpoint,true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueCheckpoint()});
function measureStages(){
 const previous=stops.findIndex(y=>Math.abs(y-visualY)<=stopTolerance);
 const oldHeight=stageHeight;
 stageHeight=sections[0].getBoundingClientRect().height;
 stops=sections.map(section=>section.offsetTop);
 if(oldHeight!==stageHeight&&previous>=0&&!scrollFrame&&!touching&&stops[previous]!==scrollY){
   paintTrip(stops[previous]);
 }
 schedule();queueCheckpoint();
}
// Deferred scripts can run before WebKit applies the final viewport styles.
new ResizeObserver(measureStages).observe(sections[0]);
addEventListener('resize',measureStages);
reduced.addEventListener('change',schedule);scrollScene();

const scene=$('#scene'), tour=$('#tour');
let scripts,temple,vines,release,version=0;
function load(file){return new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.src='graotur/'+file+'.js';s.onload=resolve;s.onerror=reject;document.head.append(s)
})}
async function openTour(id){
 const token=++version;
 tour.showModal();scene.className=id;
 tour.classList.add('preparing');
 scene.innerHTML='<div class="loading small">Só um tiquinho, já vamos começar o passeio…</div>';
 try{
   scripts??=Promise.all([load('passeio')]);if(id==='church')temple??=Promise.all([load('texturas'),load('fachada'),load('matriz'),load('planta'),load('avisos'),load('registro')]);
   if(id==='wine')vines??=load('vinho');
   await Promise.all([scripts,id==='church'?temple:vines]);
   if(token!==version)return;
   release=startTour(id,scene);
   if(id==='wine'&&!reduced.matches)model?.wineZoom();
   requestAnimationFrame(()=>requestAnimationFrame(()=>tour.classList.remove('preparing')));
 }catch(err){
   tour.classList.remove("preparing");console.error(err);scripts=vines=temple=null;
   scene.innerHTML='<div class="loading">Pra abrir o passeio, o navegador precisa de WebGL 2. Ative a aceleração gráfica ou experimente outro navegador.</div>';
 }
}
$('#exit').onclick=()=>tour.close();
tour.onclose=()=>{
 version++;release?.();release=null;
 if(scene.classList.contains('wine'))model?.reset();
 scene.replaceChildren();scene.className='';
};
