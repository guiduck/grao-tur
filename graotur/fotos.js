// The two local albums travel with the site. Remote pictures are requested only on opening.
const guidePhotos=(()=>{
 const local=(...ids)=>ids.map(id=>'graotur/album/'+id+'.jpg');
 const iepha='https://www.mg.gov.br/sites/default/files/media/iepha/d_image/2026/03/';
 const museum='https://www.mg.gov.br/iepha/bem/bem-tombado/grao-mogol-centro-historico-de-grao-mogol';
 const exhibits={
   'Matriz de Santo Antônio':local('067','064','063','041','046','028','034','032','056','089','044','042','061','006','001','021','011','047','051','079','080','084','085','086','087','088','091','092'),
   'Balneário do Córrego':local('corrego-81','corrego-4','corrego-70','corrego-83','corrego-6','corrego-40','corrego-47','corrego-87','corrego-105','corrego-152','corrego-171','corrego-214'),
   'Igrejinha do Rosário':local('078','077','074','073','075','071','068'),
   'Centro Histórico':[iepha+'matriz_de_santo_antnio_e_frum.jpg',iepha+'beco-da-cachoeira-do-infernoa9d04db9-656c-bdda-c981-8429fd820053.jpg'],
   'Rua Direita e Casa da Cultura':['https://www.graomogol.mg.leg.br/institucional/noticias/10-dias-dez-lugares-incriveis-de-grao-mogol-9/@@images/6e1eb69e-ea2f-4c43-a748-ffdde2aaf046.png'],
   'Casa Velha Vinho e Prosa':["https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjneYazyniOsEKYjLdFEQuUDVwr-v63TGpus_EJZi9mmeE6D33GYiCofkHm-pcsCn5724DL7tpPQqVEYYyC4DX29SWmivsFargycBgvGhn1nJPlE9Psjrp5MNUDJ8s2UHh-B0wDdKaJ70IIlaEoi8DCmx9akK0i23E2JHTxufaPKAgOqiymI9EVx6NdbfsA/s1024/03.jpg","https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjhOj9kdcShZZVSjjw7y76S6QyAEsAA2OGYUBDfzcgKUDCt4yXwbd6CuthkqBoDcJu3fVHt2UnZXBUvdY02eo0jk93ciXEzG_NRZ8dVhfRWmrmMKnu7MEZieVLcnP5sgz2FLbsiewI70IbEew5McEf2dEnAyT9qeFCVoPzHRrec1hqsJ3fadVgHMdesP9VQ/w640-h344/04.jpg"],
   'Prefeitura de Grão Mogol':["https://www.mpmg.mp.br/data/files/D0/54/77/46/F324E910FD8492E9B9A8F9C2/prefeitura-grao-mogol_NOTICIA04.jpg","https://www.mpmg.mp.br/data/files/78/24/B5/E4/E324E910FD8492E9B9A8F9C2/prefeitura-grao-mogol_NOTICIA02.jpg"],
   'Igrejinha do Vau':local('igrejinha_do_vau-e1601945817839'),
   'Ruínas da Tropa':local('ruinas_tropa'),
   'Pinturas rupestres':local('sitio_arqueologico'),
   'Presépio Mãos de Deus':local('presepio_deus'),
   'Festa do Divino Espírito Santo':local('festa_do_divino-1024x682'),
   'Pastorinhas e Folia de Reis':local('pastorinhas-1024x768'),
   'Vinícola Vale do Gongo':['https://www.agenciaminas.mg.gov.br/api/files/legacy_news_68956_system/news/images/000/125/956/original/vinho1.jpg','https://www.agenciaminas.mg.gov.br/ckeditor_assets/pictures/22832/content_corte1.jpg','https://www.agenciaminas.mg.gov.br/ckeditor_assets/pictures/22833/content_corte2.jpg'],
   'Parque Estadual de Grão Mogol':local('trilha_barao','cachoeira_noiva'),
   'Trilha do Barão':local('trilha_barao','trilha_barao2'),
   'Lapa do Fróes':local('lapa_froes'),
   'Gruta do Quebra Coco':local('gruta_coco'),
   'Cachoeira do Mirante':local('cachoeira_mirante'),
   'Cachoeira Véu das Noivas':local('cachoeira_noiva'),
   'Praia do Vau':["https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiDQI5ljfky5HHCHMHYODuTQgATFLhFR8_2MDGuLgnilFxEXMnV4u16OqZQnMTGRakBf5blMi7f0YDArR7l1D_Od6RvXgUkxSFsk9v0Ic0CvK4BxW3r-MVCr6hnmzl7j8Nu5zjyNMOiUTg/s1600/GEDC0524.JPG","https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhwe9gISiVbMY7F7jZ2qC_dghQgmCs8b-duU7YJGmVqan3-LmS05kymi9cjlFr60mA_z7BD8wfOVOpOUcPQ8HUEkkiBhX947GbLad25FmknTp1x4Kq4foUlAJgfJ6qN7bQGEoRnLv_9qzg/s1600/GEDC0554.JPG"],
   'Cachoeira da Fumaça':["https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgjk_AV76oXY7uZDnc7N-EU22DU7Jv8xqSK6wemVcqSdByMmNAT-Wy-K5v1cqnGd0oGQVgEnuQoudemG9OLj1c8vdorXl7kMNpxR26ryUgv4crvpdM6MT5YLhsdPitJ1bPwotllIJLJ7b58/s1600/Gr%C3%A3o+Mogol+3+244.JPG"],
   'Rio Itacambiruçu':local('rio_Itacambiracu')
 };
 const dialog=document.createElement('dialog');
 dialog.id='pictures';dialog.setAttribute('aria-labelledby','phototitle');
 dialog.innerHTML='<div><h3 id="phototitle"></h3><button type="button" aria-label="Fechar imagens">×</button></div>'+
   '<figure></figure><nav><button aria-label="Foto anterior">←</button><span aria-live="polite"></span><button aria-label="Próxima foto">→</button></nav>'+
   '<a target="_blank" rel="noopener noreferrer"></a>';
 document.body.append(dialog);
 const frame=dialog.querySelector('figure'),credit=dialog.querySelector('a');
 const [close,prev,next]=dialog.querySelectorAll('button');
 let album=[],place='',index=0;
 const imageSearch=name=>'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(name+' Grão Mogol MG');
 function move(step){
   index=(index+step+album.length)%album.length;
   const img=new Image();
   const url=album[index];
   img.alt=place+' · '+(index+1);
   img.referrerPolicy='no-referrer';
   img.onerror=()=>{
     if(!frame.contains(img))return;
     const link=document.createElement('a');
     link.target='_blank';link.rel='noopener noreferrer';link.href=imageSearch(place);
     link.textContent='Procurar imagens de '+place+' ↗';
     frame.replaceChildren('A foto não abriu por aqui. Confira a conexão ou dê uma olhada na fonte.',link);
   };
   frame.replaceChildren(img);img.src=url;
   dialog.querySelector('nav span').textContent=String(index+1).padStart(2,'0')+' / '+String(album.length).padStart(2,'0');
   prev.hidden=next.hidden=album.length===1;
 }
 close.onclick=()=>dialog.close();
 dialog.onclose=()=>frame.replaceChildren();
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 dialog.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
 };
 dialog.onclick=e=>{
   if(e.target!==dialog)return;
   const {left,right,top,bottom}=dialog.getBoundingClientRect();
   if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dialog.close();
 };
 return (o,first)=>{
   const pictures=exhibits[o.name];
   if(!pictures){
     const a=document.createElement('a');
     a.textContent='Buscar imagens ↗';a.target='_blank';a.rel='noopener noreferrer';
     a.href=imageSearch(o.name);
     return a;
   }
   const b=document.createElement('button');
   b.type='button';b.textContent='Ver imagens';b.setAttribute('aria-haspopup','dialog');
   b.onclick=()=>{
     album=pictures;place=o.name;index=first?Math.max(0,pictures.indexOf(local(first)[0])):0;
     dialog.querySelector('h3').textContent=place;
     const site=album[0];
     credit.hidden=site.startsWith('graotur/');
     if(!credit.hidden){
       const beach=place==='Praia do Vau';
       credit.href=beach?'https://roteirogm.blogspot.com/p/galeria-de-fotos-adicionais.html':site.startsWith(iepha)?museum:o.url;
       credit.textContent=(beach?'Roteiro de campo · Grão Mogol':site.startsWith(iepha)?'IEPHA-MG':o.source)+' ↗';
     }else{credit.removeAttribute('href');credit.textContent=''}
     dialog.showModal();move(0);
   };
   return b;
 };
})();

function placePhotos(name,container=$('.place-actions'),first,label='Fotos'){
 container.querySelector('.photo-shortcut')?.remove();
 const item=catalog.find(o=>o.name===name);
 if(!item)return;
 const button=guidePhotos(item,first);
 button.className='photo-shortcut';
 button.textContent=label;
 button.setAttribute('aria-label','Ver fotos de '+name);
 container.append(button);
}
