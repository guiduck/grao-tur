const guide=$('#guide'),catalog=[...window.cultura,...window.natureza];
const key=s=>s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
for(const g of new Set(catalog.map(o=>o.group)))$('#group').add(new Option(g,g));
function searchGuide(){
 const q=key($('#search').value.trim()).replace('itacambiracu','itacambirucu'),group=$('#group').value;
 const found=catalog.filter(o=>(!group||o.group===group)&&key(o.name+' '+o.description+' '+o.group).includes(q));
 $('#total').textContent=found.length?found.length+(found.length===1?' resultado':' resultados'):'Não achamos por aqui. Que tal buscar por outro nome?';
 const list=$('#results');list.replaceChildren();
 for(const o of found){
   const item=document.createElement('details');
   item.innerHTML='<summary><span class="small"></span><strong></strong></summary><p></p><a target="_blank" rel="noopener"></a>';
   item.querySelector('span').textContent=o.group;
   item.querySelector('strong').textContent=o.name;
   item.querySelector('p').textContent=o.description;
   const link=item.querySelector('a');if(o.source&&o.url){link.textContent=o.source+' ↗';link.href=o.url}else link.remove();
   let i=spots.findIndex(s=>s[2]===o.name);
   const water={'Cachoeira do Mirante':'mirante','Cachoeira Véu das Noivas':'veu','Praia do Vau':'vau','Cachoeira da Fumaça':'fumaca'}[o.name];
   if(water)i=4;
   if(o.name==='Rio Itacambiruçu')i=6;
   if(o.name==='Rua Direita e Casa da Cultura')i=8;
   if(['Trilha do Barão','Trilha da Tropa','Parque Estadual de Grão Mogol'].includes(o.name))i=5;
   if(i>=0){
      const go=document.createElement('button');go.textContent='Ver no mapa →';
      go.onclick=()=>{
        guide.close();stopTrip();gestureStart=null;
        choose(i,water);
        paintTrip(sections[3].offsetTop);
        if(i===5&&o.name.startsWith('Trilha')){
          const name=o.name.split(' ').at(-1);
          Array.from(detail.querySelectorAll('.track-panel button')).find(b=>b.textContent.includes(name))?.click();
        }
      };
      item.append(go);
   }
   item.append(guidePhotos(o));
   list.append(item);
 }
}
$('#group').onchange=$('#search').oninput=searchGuide;
for(const b of document.querySelectorAll('[data-guide]'))b.onclick=()=>{
 searchGuide();guide.showModal();guide.scrollTop=0;
};
$('#guide .close').onclick=()=>guide.close();
