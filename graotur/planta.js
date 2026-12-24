// Positions follow the cameras of matriz.js, in the original local axes.
function churchPlan(root,buttons){
 const levels=[[1,2,3,4,5,9,12,13,14,15],[6,7,8,10,11]];
 const points=[[0,0],[0,11.08],[0,-6.6],[0,-14.4],[4.57,-12.81],[-5.4,-13.44],[-4.75,4.7],[0,8.93],[4.75,4.7],[0,1.5],[-3.55,-.445],[3.55,-.445],[0,5.57],[-4.98,8.6],[4.6,9.94],[4.91,-20.04]];
 const x=u=>100+u*10,y=v=>16+(v+26)*6.9;
 let active=1,level=0,heading=0;
 const pews=[-5.64,-3.28,1.15,3.51].map(u=>Array.from({length:11},(_,i)=>
   '<rect x="'+x(u)+'" y="'+y(-6.9+i*1.16)+'" width="20" height="4" rx="1"/>').join('')).join('');
 const stairs=[-6.76,4.91].map(u=>'<rect x="'+x(u)+'" y="'+y(-10)+'" width="18" height="43" fill="url(#risers)" stroke="#917758"/>').join('');
 root.innerHTML=`<button class="fold-plan" aria-expanded="true" aria-controls="plan-body">Planta da Matriz</button>
 <div id="plan-body"><div class="floors"><button>Térreo</button><button>Galerias</button></div>
 <nav aria-label="Ambientes da igreja">
 <svg viewBox="0 0 200 300" aria-hidden="true">
 <defs><pattern id="risers" width="18" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H18" stroke="#917758"/></pattern></defs>
 <g fill="#f9ebcd" stroke="#7a5d3a" stroke-width="2">
 <path d="M30 16H170V278H119M81 278H30Z M84 239V275 M116 239V275"/>
 <g class="ground"><path d="M70 16V113H30M130 16V113H170M70 113H77M123 113H130"/>
 <path d="M77 26H123V38H77Z M82 45H118V53H82Z" fill="#cfb792"/>
 <g fill="#ab825b" stroke="none">${pews}</g></g>
 <g class="upper"><path d="M30 16H170V113H30Z" stroke="none" fill="#e4d5b9"/>
 <path d="M30 145H60V181L80 187V199L60 206V248H140V206L120 199V187L140 181V145H170V278H30Z" fill="#d8bb8d"/></g></g>
 ${stairs}</svg></nav><output></output><div class="leave"></div></div>`;
 const nav=root.querySelector('nav'),tabs=[...root.querySelectorAll('.floors button')],fold=root.firstElementChild;
 const body=root.querySelector('#plan-body'),label=root.querySelector('output');
 const toggle=open=>{fold.setAttribute('aria-expanded',open);body.hidden=!open};
 fold.onclick=()=>toggle(body.hidden);
 buttons.forEach((b,i)=>{
   if(!i){b.textContent='← Voltar à praça';root.querySelector('.leave').append(b);return}
   const [u,v]=points[i],name=b.textContent;
   b.title=name;b.setAttribute('aria-label',name);b.dataset.stop=i;
   b.style.left=x(u)/2+'%';b.style.top=y(v)/3+'%';
   b.innerHTML='<i></i><span>'+(['','Entrada','Arco','Altar','Capela','Sacristia','Galeria E','Coro','Galeria D','Vista do coro','Púlpito E','Púlpito D','Nave','Pia','Placas','Altar da capela'][i])+'</span>';
   nav.append(b);
 });
 function display(n){
   level=n;
   tabs.forEach((t,i)=>t.setAttribute('aria-pressed',n===i));
   nav.classList.toggle('upstairs',n===1);
   buttons.forEach((b,i)=>{if(i)b.hidden=!levels[n].includes(i)});
   label.textContent=levels[n].includes(active)?buttons[active].title:'Escolha um cantinho';
 }
 tabs.forEach((t,n)=>t.onclick=()=>display(n));
 display(0);
 let reopen=false;
 return {
   detail(on){
     if(on){
       reopen=!body.hidden;
       toggle(false);
     }else if(reopen){
       reopen=false;
       if(innerWidth>640&&innerHeight>535)toggle(true);
     }
   },
   select(i,arriving){
     if(i===0)return;
     active=i;display(levels[1].includes(i)?1:0);
     if(arriving){toggle(true);root.scrollTop=0}
     else if(innerWidth<=760||innerHeight<=550)toggle(false);
     buttons[i].style.setProperty('--bearing',heading+'rad');
   },
   face(angle){
     if(Math.abs(heading+angle)<.005)return;
     heading=-angle;buttons[active].style.setProperty('--bearing',heading+'rad');
   }
 };
}
