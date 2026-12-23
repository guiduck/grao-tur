// Fallback plate coordinates only. The live atlas uses the 3D terrain in relevo.js.
const spots=[
 ['Matriz','Centro histórico','Matriz de Santo Antônio','Lá na Praça Ezequiel Pereira, a Matriz abre três portas pra rua. Entre pela do meio e olhe lá pra frente, onde o forro azul se curva sobre o altar.','church',594,300,'M413 233 530 190 593 161 695 205 803 262 819 338 710 451 590 502 429 407 361 345Z',[[497,260,'Casario'],[592,331,'Matriz'],[600,404,'Praça Ezequiel Pereira']]],
 ['Balneário do Córrego','Águas da serra','Balneário do Córrego','Qual cantinho cê quer ver de perto? Escolha na maquete ou na planta. É só arrastar pra girar.','hotel',956,480,'M789 402 935 319 1102 341 1176 469 1112 582 879 581 739 516Z',[[867,493,'Chalés'],[976,508,'Piscinas'],[1024,402,'Margem do córrego']]],
 ['Vinícola','Vale do Gongo','Vinícola Vale do Gongo','Mesmo na seca braba do Norte de Minas, a água da irrigação mantém as videiras viçosas. Venha andar entre as parreiras que dão o vinho Casa Velha.','wine',205,157,'M41 108 194 21 312 57 320 147 252 237 95 283 18 233Z',[[150,76,'Videiras'],[217,155,'Sede'],[149,229,'Parreirais']]],
 ['Presépio','Arte a céu aberto','Presépio Mãos de Deus','Vá subindo a rampa de pedra sem pressa. A cada volta da encosta, as figuras de pedra-sabão contam mais um pedacinho da história do nascimento de Jesus.',null,241,487,'M54 418 169 347 304 400 418 531 323 585 93 563Z',[[170,446,'Rochedos'],[232,506,'Presépio'],[315,516,'Escadaria']]],
 ['Águas','Rios e cachoeiras','Águas da serra','Do Mirante até a areia da Praia do Vau, siga o rumo das águas.',null,1007,164,'M835 81 978 28 1169 111 1133 287 1041 288 935 221 870 187Z',[[1010,119,'Alto da queda'],[1001,215,'Poço'],[1095,276,'Rio']]],
 ['Trilhas','Caminhos da serra','Trilhas do parque','As pedras irregulares deste caminho foram assentadas por pessoas escravizadas. Para visitar, agende com o IEF e contrate um guia ou condutor.',null,625,82,'M362 82 487 24 710 9 803 71 722 159 577 148 409 170Z',[[550,54,'Serra'],[626,90,'Trilha'],[566,147,'Caminho do arraial']]],
 ['Rio','Praia do Vau','Rio Itacambiruçu','Lá pras bandas do sul de Grão Mogol, o rio vai contornando os lajedos. Na curva do Vau, a mata se abre e aparece uma prainha de areia clara.',null,754,520,'M687 527Q755 485 821 519L815 546Q760 520 690 550Z',[[754,520,'Itacambiruçu']]],
 ['Prefeitura','Rua Cristiano Relo · Rua Direita','Prefeitura de Grão Mogol','Da Praça Coronel Janjão, lá no finzinho da Rua Direita, espia o beiral da Prefeitura. Debaixo das telhas de barro, uma fileirinha de mãos-francesas azuis segura o telhado do casarão.',null,624,239,'M602 222h44v34h-44Z',[[624,239,'Prefeitura']]],
 ['Cultura','Rua Direita','Casa da Cultura','Quem é daqui conhece a Rua Hilário Marinho também por Rua Direita. É nesse pedaço do centro que fica o casarão de pedra da Casa da Cultura.',null,661,346,'M636 327h50v38h-50Z',[[661,346,'Casa da Cultura']]],
 ['Casa Velha','Rua Luiz Gonçalves','Casa Velha Vinho e Prosa','É no número 13 da Rua Luiz Gonçalves. Repare no telhado de barro e na plaquinha junto ao portão. Foi no quintal da Casa Velha que uma parreira antiga deu a ideia de plantar uva lá no Vale do Gongo.',null,571,202,'M546 181h50v42h-50Z',[[571,202,'Casa Velha']]],
 ['Rosário','Praça Leontina Figueiredo','Igrejinha do Rosário','Passou a ponte? Logo ali, a escadinha de pedra faz uma meia-lua na porta da igreja. Lá dentro, Nossa Senhora do Rosário segura um terço comprido.',null,747,258,'M721 235h52v46h-52Z',[[747,258,'Rosário']]]
];
const atlas=$('#atlas'),drawing=$('#drawing'),detail=$('#detail'),items=[];
let chosen=-1,model,waterId;
// Fetch data on approach, but keep context creation and uploads out of
// the sign handoff. A pause on the second scene can warm the map early.
async function mapWindow(){
 while(scrollFrame||touching||held||performance.now()-lastTravel<240){
   await new Promise(resolve=>setTimeout(resolve,70));
 }
}
const nearMap=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return;
 nearMap.disconnect();
 Promise.all(['terreno','miniatura','palha','marcos','patrimonio','relevo','regioes'].map(load)).then(async()=>{
   await mapWindow();
   model=await reliefAtlas(THREE,$('#relief'),choose,mark);
   atlas.classList.add('has-relief');
   if(chosen>=0)choose(chosen,waterId);
   requestAnimationFrame(()=>requestAnimationFrame(atlasLoaded));
 }).catch(e=>{
   console.warn('Usando gravura estática',e);
   $('#heading .small').textContent='Mapa ilustrado';
   const img=$('.chart');
   img.onload=()=>{img.hidden=false};
   img.src=img.dataset.src;
   img.decode().then(atlasLoaded,atlasLoaded);
 });
},{rootMargin:'38% 0px'});
nearMap.observe(atlas);
// The reading card is an annotation. It never intercepts a map gesture.
const notes=[
 'Entre pela porta do meio e repare no forro azul lá no fundo.',
 'Um cantinho de sombra e água fresca na beira do córrego.',
 'É daqui que sai a uva do vinho Casa Velha.',
 'Uma cena do Natal em cada volta da subida.',
 'Quedas, poços e prainhas de rio aqui das redondezas.',
 'Cinco caminhos pra conhecer a serra a pé.',
 'Repare na volta que o rio dá pra contornar as pedras.',
 'Repare nas janelas azuis e nas telhas de barro lá no fim da Rua Direita.',
 'Um casarão de pedra na antiga Rua Direita.',
 'Uma parada na Rua Luiz Gonçalves.',
 'A capela de pedra do outro lado da ponte.'
];
const card=document.createElement('aside');
card.className='map-note';card.setAttribute('aria-hidden','true');card.hidden=true;
atlas.append(card);
function mark(i){
 card.hidden=i<0||chosen>=0;
 if(!card.hidden){
   card.dataset.side=i<2||i===4?'start':'end';
   card.innerHTML='<small>'+spots[i][1]+'</small><strong>'+spots[i][2]+'</strong>'+notes[i];
 }
 model?.mark(i);
 items.forEach((parts,j)=>parts.forEach(el=>el.classList.toggle('active',j===i)));
}
function centerMap(){
 if(chosen<0||model)return;
 const [,,,,,x,y]=spots[chosen],vertical=matchMedia('(max-aspect-ratio:1/1)').matches;
 const scale=vertical?2.1:2.85;
 drawing.style.transform='translate('+((vertical?50:32)-scale*x/12)+'%, '+(50-scale*y/6)+'%) scale('+scale+')';
 drawing.style.setProperty('--inv',1/scale);
}
function choose(i,destination){
 if(chosen!==i&&chosen===4)window.mostrarAguas(false);
 if(chosen!==i&&chosen===5)window.mostrarTrilhas(false);
 waterId=i===4?destination:undefined;
 const [,area,name,desc,id,,,,labels]=spots[i];
 chosen=i;mark(i);
 atlas.classList.add('zoom');detail.hidden=false;
 detail.scrollTop=0;
 $('#area').textContent=area;
 $('#detail h2').textContent=name;$('#detail p').textContent=desc;
 $('#visit').textContent=id?({hotel:'Abrir o balneário',wine:'Passear entre as parreiras',church:'Ir à praça'}[id]+' →'):'Prosear com a gente →';
 $('#visit').onclick=()=>id==='hotel'?showInfo('about'):id?openTour(id):showInfo('contact');
 if(id==='hotel'&&!model)$('#visit').textContent='Sobre a Grão Tur →';
 if(i===7||i===10){
   $('#visit').textContent='Ver imagens →';
   $('#visit').onclick=()=>guidePhotos(catalog.find(o=>o.name===name)).click();
 }
 if(i===6||i===9){
   $('#visit').textContent=i===6?'Conhecer a Praia do Vau →':'Ir à vinícola →';
   $('#visit').onclick=()=>{if(i===6){model?.visit(-1);choose(4,'vau')}else choose(2)};
 }
 if(i===5)window.mostrarTrilhas(true);
 if(i===4)window.mostrarAguas(true,waterId);
 if(i===4||i===5){$('#back').focus({preventScroll:true});return}
 if(model){
   model.visit(i);$('#back').focus({preventScroll:true});return;
 }
 $('#pins').replaceChildren();
 for(const [x,y,label] of labels){
   const pin=document.createElement('span');pin.textContent=label;
   const narrow=matchMedia('(max-aspect-ratio:1/1)').matches;
   const dy=narrow&&label==='Escadaria'?46:0;
   pin.style.left=x/12+'%';pin.style.top=(y+dy)/6+'%';$('#pins').append(pin);
 }
 centerMap();$('#back').focus({preventScroll:true});
}
window.resetAtlas=function(){
 const old=chosen;
 if(old===4)window.mostrarAguas(false);
 else if(old===5)window.mostrarTrilhas(false);
 else if(old>=0)model?.visit(-1);
 else if(document.body.dataset.step==='3')model?.reset();
 chosen=-1;mark(-1);
 atlas.classList.remove('zoom');detail.hidden=true;drawing.style.transform='';$('#pins').replaceChildren();
 if(old>=0)items[old][1].focus({preventScroll:true});
};
$('#back').onclick=window.resetAtlas;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')&&document.body.dataset.step==='3'&&!model?.back())window.resetAtlas()});
addEventListener('resize',centerMap);
spots.forEach(([label,,title,,,x,y,d],i)=>{
 const svg=document.createElementNS('http://www.w3.org/2000/svg','g'),num=String(i+1).padStart(2,'0');
 svg.innerHTML='<path d="'+d+'"/><circle cx="'+x+'" cy="'+y+'" r="18"/><text x="'+x+'" y="'+(y+5)+'">'+num+'</text>';
 svg.setAttribute('role','button');svg.setAttribute('tabindex','0');svg.setAttribute('aria-label',title);
 svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i)}};
 $('#areas').append(svg);
 const b=document.createElement('button');b.innerHTML='<small>'+num+'</small>'+(i===1?'Balneário':label);b.setAttribute('aria-label',title);
 $('#places').append(b);
 items.push([svg,b]);
 for(const el of [svg,b]){
   el.onclick=()=>choose(i);
   el.onfocus=el.onpointerenter=()=>mark(i);
   el.onblur=el.onpointerleave=()=>mark(chosen);
 }
});
