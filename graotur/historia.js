// Chapters use the same letter layout as the atlas introduction.
(()=>{
 const chapters=[
   ['Antes do garimpo','A serra já contava causos','Espia o bichinho ali na pedra. De tão quieto, quase que a gente escuta ele correr. Muito antes da lida do diamante, quem morava nestas serras já pintava nas paredes das lapas.','pedra'],
   ['Fim do século XVIII','O arraial da Serrinha','Diamante! Palavra pequena, de atravessar léguas. Veio gente de longe, garimpando sem licença da Coroa portuguesa. Na serra do Itacambiruçu, um rancho fez vizinhança com outro. Daí, a Serrinha.','rio'],
   ['Um causo do garimpo','A luz na janela','Diz o causo de José Geraldo Mendonça que Antônio de Souza chefiava jagunços na defesa dos garimpos. Como foi que o prenderam? Uma luzinha só. Bela Dona acendeu a lamparina na janela, sinal pros soldados de tocaia no quintal.','lamparina'],
   ['Século XIX','De vila a cidade','Primeiro, o cincerro. A tropa, essa ainda vinha longe, escondida na volta do caminho. Trazia sal, mantimento, notícia. Em 1849 o arraial virou vila. E a 14 de maio de 1858, Grão Mogol virou cidade.','tropas'],
   ['1839 a 1858','Pedra sobre pedra','Pra passar debaixo desse arco, dois passos bastam. Pra erguer a Matriz de Santo Antônio, quase vinte anos. Pense nas pessoas escravizadas que trabalharam na obra. Quais seriam seus nomes?','arco'],
   ['Século XIX','A trilha do Barão','De cá, o arraial. De lá, a Fazenda do Cafezal, de Gualter Martins Pereira, o Barão de Grão Mogol. No meio, essa subida toda. Quem calçou a trilha e levantou os muros, pedra a pedra, foi a gente que o barão escravizou.','barao'],
   ['De 2017 pra cá','A prosa continua','Em 2017 o Estado protegeu o centro histórico. E o causo, quem guarda? Cê conta um pra mim, eu levo adiante. Na volta, se duvidar, vem tão mudadinho que a gente pede pra ouvir de novo.','divino']
 ];
 const book=$('#historyBook'), title=book.querySelector('h2'),copy=book.querySelector('p');
 const plate=book.querySelector('.plates'), trail=book.querySelector('.times');
 const [prev,next]=book.querySelectorAll('nav>button');
 let at=0,shown=-1,change=0,touch;
 const photos=chapters.map(([,heading],i)=>{
   const tab=document.createElement('button');
   tab.type='button';tab.textContent=String(i+1).padStart(2,'0');
   tab.setAttribute('aria-label',heading);tab.onclick=()=>go(i);
   trail.append(tab);
   const image=new Image();image.alt='';image.decoding='async';plate.append(image);
   return image;
 });
 function loadPhoto(i){
   if(photos[i]&&!photos[i].src)photos[i].src='graotur/historia/'+chapters[i][3]+'.jpg';
 }
 function paint(){
   shown=at;
   book.querySelector('.chapter').scrollTop=0;
   const [era,heading,text]=chapters[at];
   book.querySelector('.era').textContent=era;
   if(reduced.matches){title.textContent=heading;copy.textContent=text}
   else{scatterLetters(title,heading,365);scatterLetters(copy,text,740)}
   photos.forEach((p,i)=>p.classList.toggle('current',i===at));
   loadPhoto(at+1);
 }
 function go(i){
   if(i<0||i>=chapters.length||i===at&&shown===i)return;
   clearTimeout(change);at=i;
   loadPhoto(i);
   prev.disabled=!i;
   const last=i===chapters.length-1;
   next.textContent=last?'↓':'→';
   next.setAttribute('aria-label',last?'Seguir pro mapa':'Próximo capítulo');
   Array.from(trail.children).forEach((tab,n)=>tab.setAttribute('aria-current',n===i?'step':'false'));
   if(reduced.matches||shown<0){paint();return}
   book.querySelectorAll('.scatter span span').forEach(el=>{
     el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{duration:210,delay:Math.random()*175,fill:'forwards'});
   });
   change=setTimeout(paint,395);
 }
 let visible=false;
 window.historyScene=level=>{
   if(level>0)loadPhoto(at);
   if(!visible&&level>.44){visible=true;go(at)}
   if(visible&&level===0){
     visible=false;clearTimeout(change);shown=-1;
     title.replaceChildren();copy.replaceChildren();
     photos.forEach(p=>p.classList.remove('current'));
   }
 };
 window.historyScene(Number(book.style.opacity));
 $('#historySign').onclick=()=>{at=0};
 prev.onclick=()=>go(at-1);
 next.onclick=()=>at===chapters.length-1?goToSection(3):go(at+1);
 document.addEventListener('keydown',e=>{
   if(book.inert||$('dialog[open]'))return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();go(at+(e.key==='ArrowRight'?1:-1));
   }
 });
 book.ontouchstart=e=>{touch=e.touches[0]};
 book.ontouchend=e=>{
   if(!touch)return;
   const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)go(at+Math.sign(dx));
   touch=null;
 };
})();
