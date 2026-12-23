// Park panel + simplified OSM ways (see src/trilhas.py).
(()=>{
 const atlasPaper='https://bib.pucminas.br/teses/Geografia_PatriciaRosaAguiar_30664_Textocompleto.pdf#page=119';
 const paths=[
   null, // The park panel numbers its routes from 1.
   ['Cavalhada','Bem no começo da trilha tem um desvio pra Pedra Rica. Olhando de perto, cê ainda vê na rocha as marcas do garimpo.',null,null,'Mapa 23 · PUC Minas',atlasPaper],
   ['Barão','Por este caminho se ia do arraial até a fazenda do barão. No século XIX, pessoas escravizadas assentaram as pedras que formam o calçamento.','11,2 km','1.203 m','Perfil · PUC Minas','https://bib.pucminas.br/teses/Geografia_PatriciaRosaAguiar_30664_Textocompleto.pdf#page=136'],
   ['Tropa','Na subida, a gente cruza o Ribeirão do Inferno e passa pelos currais antigos. Era ali, onde hoje ficam as ruínas, que os tropeiros paravam pra descansar.','≈ 7 km','1.171 m','Estudo · Unimontes','https://www.periodicos.unimontes.br/index.php/verdegrande/article/download/7070/7477#page=20'],
   ['Curral de Pedras','Passou pelas ruínas do curral? Daí o caminho toma o rumo da Cachoeira Véu das Noivas. As medidas vêm de uma caminhada registrada em 2023.','14,19 km','1.184 m','Registro · Wikiloc','https://pt.wikiloc.com/trilhas-trekking/trilha-curral-de-pedra-151488072'],
   ['Ruínas do Deodato','Saindo pelo lado sudoeste de Grão Mogol, a trilha vai costeando a serra até as ruínas do Deodato.',null,null,'Mapa 23 · PUC Minas',atlasPaper]
 ];
 const provenance=['','Trecho aproximado · Painel do parque e Pedra Rica','Traçado simplificado · OpenStreetMap','Trecho mapeado · OpenStreetMap','Traçado aproximado · Painel do parque','Trecho aproximado · Painel e OpenStreetMap'];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const fmt=n=>Math.round(n).toLocaleString('pt-BR')+' m';
 let unmount,pending;
 window.mostrarTrilhas=active=>{
   if(!active){unmount?.();unmount=null;return}
   if(unmount)return;
   const host=document.getElementById('atlas'),detail=document.getElementById('detail');
   const figure=document.createElement('div'),panel=document.createElement('div');
   host.classList.add('track-view');
   figure.className='track-figure';panel.className='track-panel';
   figure.innerHTML='<div class="track-caption"><span class="small">Só um tiquinho, a serra já vem…</span><h3></h3></div>'+
     '<div class="track-map"><canvas width="1400" height="980"></canvas>'+
     '<svg viewBox="0 0 1000 700" aria-hidden="true">'+
     '<path stroke="#fff6da" stroke-width="10"/><path stroke="#a33b23" stroke-width="5" pathLength="1"/>'+
     '<g><circle r="11"/><circle fill="var(--red)" r="4"/></g>'+
     '<g><circle r="6"/><line y2="-39" stroke-width="3"/><polygon points="0,-39 33,-31 0,-21" fill="var(--red)"/></g>'+
     '<circle class="probe" r="10" fill="var(--red)" stroke="var(--paper)" stroke-width="4"/></svg></div>'+
     '<div class="track-key"><b></b><span>Árvores</span><span>Arbustos</span><span>Campos</span></div>'+
     '<div class="track-controls"><button type="button" aria-label="Girar a vista pra esquerda">↶</button>'+
     '<button type="button" class="small">Recentrar</button><button type="button" aria-label="Girar a vista pra direita">↷</button></div>'+
     '<small></small>';
   panel.innerHTML='<div class="small">Parque Estadual de Grão Mogol</div><h2>Trilhas da serra</h2>'+
     '<nav aria-label="Trilhas do parque"></nav><div class="track-info" aria-live="polite"></div>'+
     '<details><summary>Como a gente fez o mapa</summary><p>Pra desenhar a serra, usamos o modelo de superfície <a target="_blank" rel="noopener" href="https://registry.opendata.aws/copernicus-dem/">Copernicus GLO-30</a>. Entre uma curva de nível e outra são 25 m de altura. O mapa é ilustrativo. As altitudes estimadas aqui podem ser diferentes das que a gente mede na trilha.</p>'+
     '<p>Pro bioma, seguimos o <a href="https://geoftp.ibge.gov.br/informacoes_ambientais/estudos_ambientais/biomas/vetores/" target="_blank" rel="noopener">IBGE, 2019</a>. Agrupamos a cobertura do solo em quadrados de 30 m. Onde cê vê mais copas, a mata é mais fechada.</p>'+
     '<p>© <a href="https://esa-worldcover.org/en/data-access" target="_blank" rel="noopener">ESA WorldCover</a> project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.</p></details>';
   host.insertBefore(figure,detail);detail.append(panel);
   const info=panel.querySelector('.track-info'),map=figure.querySelector('.track-map');
   const canvas=map.querySelector('canvas'),line=map.querySelector('svg');
   let viewer,index=2,angle=.21,tilt=.72,probe=-1,frame=0,drag,stopped=false;
   const buttons=paths.slice(1).map(([name],i)=>{
     const btn=document.createElement('button');btn.type='button';
     btn.innerHTML='<span>0'+(i+1)+'</span>'+name+'<i aria-hidden="true">↗</i>';
     btn.onclick=()=>select(i+1);
     panel.querySelector('nav').append(btn);
     return btn;
   });
   function paint(){
     if(!frame)frame=requestAnimationFrame(()=>{frame=0;viewer?.draw(angle,tilt,probe)});
   }
   function profile({route,min,max}){
     const block=document.createElement('div');block.className='track-profile';
     const km=route.at(-1)[3];
     const points=route.map((p,i)=>(i?'L':'M')+(300*p[3]/km).toFixed(2)+' '+(40-35*(p[1]-min)/(max-min)).toFixed(2)).join('');
     block.innerHTML='<div>Altitude estimada <output></output></div>'+
       '<svg viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true"><path d="'+points+'V46H0Z" fill="currentColor" opacity=".13"/><path d="'+points+'" stroke="currentColor" stroke-width="1.5" fill="none"/><line x1="0" x2="0" y1="0" y2="46" stroke="currentColor" opacity="0"/></svg>'+
       '<input type="range" aria-label="Explorar altitudes do trecho ilustrado" min="0" max="1000" value="0">';
     const out=block.querySelector('output'),cursor=block.querySelector('line'),input=block.querySelector('input');
     function locate(t){
       probe=t<0?-1:route.findIndex(p=>p[3]>=km*t);
       cursor.setAttribute('opacity',probe<0?0:1);
       cursor.setAttribute('transform','translate('+300*t+' 0)');
       out.textContent=probe<0?fmt(min)+' – '+fmt(max):'≈ '+fmt(route[probe][1]);
       if(probe>=0)input.setAttribute('aria-valuetext',out.textContent);
       viewer.probe(probe);
     }
     input.onpointermove=e=>locate(clamp((e.clientX-input.getBoundingClientRect().left)/input.clientWidth,0,1));
     input.oninput=()=>locate(+input.value/1000);
     input.onpointerleave=input.onblur=()=>locate(-1);
     info.prepend(block);locate(-1);
   }
   function select(i){
     index=i;
     if(!viewer)return;
     angle=.21;tilt=.72;probe=-1;drag=null;
     const [name,desc,distance,peak,source,url]=paths[i],terrain=viewer.build(i);
     buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k+1===i)));
     figure.querySelector('.small').textContent='Percurso 0'+i+' · '+provenance[i];
     figure.querySelector('h3').textContent=[null,'Trilha da Cavalhada','Trilha do Barão','Trilha da Tropa','Curral de Pedras','Ruínas do Deodato'][i];
     figure.querySelector('.track-key b').textContent=terrain.biome;
     figure.querySelector('small').textContent='Relevo ampliado '+terrain.stretch+'× na vertical · Arraste pra girar';
     info.innerHTML=(distance?'<div class="track-stats"><div><span>Distância registrada</span>'+distance+'</div><div><span>Máxima registrada</span>'+peak+'</div></div>':'')+
       '<p>'+desc+'</p>'+(url?'<a target="_blank" rel="noopener" href="'+url+'">'+source+' ↗</a>':'');
     profile(terrain);
     map.setAttribute('role','img');
     map.setAttribute('aria-label',name+', vista da serra com o caminho marcado em vermelho.');
     line.classList.remove('traced');viewer.draw(angle,tilt);
     void line.getBoundingClientRect();line.classList.add('traced');
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)map.animate([{opacity:.36,transform:'scale(.966)'},{opacity:1,transform:'scale(1)'}],{duration:430,easing:'ease-out'});
   }
   figure.querySelectorAll('button').forEach((button,i)=>{
     button.onclick=()=>{angle=i===1?.21:clamp(angle+(i-1)*.28,-1.35,1.35);if(i===1)tilt=.72;paint()};
   });
   map.onpointerdown=e=>{
     if(!e.isPrimary)return;
     map.setPointerCapture(e.pointerId);drag=[angle,tilt,e.clientX,e.clientY];
   };
   map.onpointermove=e=>{
     if(!drag||!e.isPrimary)return;
     angle=clamp(drag[0]+(e.clientX-drag[2])*.006,-1.35,1.35);
     tilt=clamp(drag[1]+(e.clientY-drag[3])*.005,.42,1.31);paint();
   };
   map.onlostpointercapture=()=>{drag=null};
   const isolate=e=>e.stopPropagation();
   figure.addEventListener('wheel',isolate);detail.addEventListener('wheel',isolate);
   pending??=Promise.all([load('parque'),load('serras')]).catch(err=>{pending=null;throw err});
   pending.then(()=>{
     if(stopped)return;
     viewer=serraTrilhas(canvas,line,window.parque);
     select(index);
   }).catch(err=>{
     console.error(err);
     figure.querySelector('.small').textContent='O relevo não abriu. Volte ao mapa e tente mais uma vez.';
   });
   unmount=()=>{
     stopped=true;cancelAnimationFrame(frame);viewer?.dispose();
     host.classList.remove('track-view');detail.removeEventListener('wheel',isolate);
     figure.remove();panel.remove();
   };
 };
})();
