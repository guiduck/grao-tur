// Local axes of terreno.js. Simplified OpenStreetMap river, streams and roads,
// with 100 m contours derived from the Copernicus DEM in parque.js.
// This overview uses the real relative distances, unlike the main illustrated map.
(()=>{
 const places=[
   ['mirante','Mirante',-729,1394],
   ['veu','Véu das Noivas',-6608,3524],
   ['fumaca','Fumaça',-1398,3756],
   ['vau','Praia do Vau',295,2972]
 ];
 function mount(host){
   const map=document.createElement('div');
   map.className='waters-chart';
   map.setAttribute('role','group');
   map.setAttribute('aria-label','Onde ficam os rios e as cachoeiras por aqui');
   map.innerHTML=`<style>
     #water-locator{width:100%;max-width:390px;margin:clamp(12px,2vh,24px) auto 0}
     .waters-chart{position:relative;isolation:isolate;outline:1px solid #70532e55;container-type:inline-size}
     .waters-chart svg{width:100%;display:block;color:#503d28}
     .waters-chart button{position:absolute;display:grid;place-items:center;width:36px;height:36px;transform:translate(-50%,-50%);color:var(--red);font:14px Georgia,serif;font-size:clamp(12px,4cqw,15px)}
     .waters-chart button span{background:var(--paper);border:1px solid;border-radius:50%;display:grid;place-items:center;box-shadow:0 1px 4px #5736132e;width:1.84em;height:1.84em;font-size:.8em;line-height:1}
     .waters-chart button em{position:absolute;font-style:normal;right:calc(50% + 1.02em);white-space:nowrap;text-shadow:0 0 3px var(--paper),0 0 3px var(--paper),0 0 3px var(--paper)}
     .waters-chart button:last-child em{bottom:calc(50% + 1.05em);left:50%;right:auto;transform:translateX(-64%)}
     .waters-chart button[data-place=veu] em{right:auto;left:50%;bottom:calc(50% + 1.16em);transform:translateX(-34%)}
     .waters-chart button[aria-pressed=true] span{color:var(--paper);border-color:var(--red);background:var(--red);outline:1px solid #ac361a88;outline-offset:2px}
     .waters-chart button:hover em,.waters-chart button:focus-visible em,.waters-chart button[aria-pressed=true] em{text-decoration:underline;text-underline-offset:.18em}
     #water-locator small{display:block;text-align:right;margin:.55em 0;font:11px Georgia,serif;color:#665339}
     #water-locator small a{font:inherit;color:inherit}
   </style>
   <svg viewBox="0 0 366 184" role="img" aria-label="Grão Mogol fica ao norte. Indo pro sul, o Balneário do Córrego fica antes do rio. Já o Véu das Noivas fica mais a oeste.">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
     <path d="M150,164 157,131 155,126 166,121 193,120 220,137 230,136 246,126 262,108 289,99 300,99 306,62 316,36 337,55 375,71M177,150 193,157 209,158 220,178 230,183 252,174 273,148 295,157 327,141 354,112 375,106M0,105 16,92 31,94 25,121 29,137M27,156 27,167 37,151 48,154 64,176 70,176M91,158 96,163 107,162 134,152 138,142 128,126 134,110 150,86 171,107 187,111 198,109 209,117 225,118 241,109 262,79 278,90 287,72 292,30 300,29 305,20 316,20 332,25 345,46 359,53 375,55M193,178 193,190 202,180 200,174 196,174M264,180 284,188 300,186 321,158 348,150 370,127 375,130M-1,67 0,74 0,67 11,61 16,65 21,63 27,74 41,67 43,60 48,62 48,83 56,88 57,94 40,131 48,136 64,164 70,166 80,141 86,136 107,152 120,147 116,131 118,121 138,94 145,72 161,75 163,83 174,88 182,100 198,93 209,104 214,104 229,94 240,78 246,62 235,51 246,45M248,-8 271,14 268,31 262,34 256,30 251,40M315,-8 332,7 346,35 375,43M37,29 37,35 56,46 60,78 86,83 87,105 101,115 102,122 105,121 104,115 123,105 145,55 155,56 161,52 174,78 187,87 204,74 214,76 220,74 220,68 204,71 200,67 201,40 204,36 225,29 237,14 239,3 233,-8M349,-8 357,8 370,13 375,19M59,13 55,24 68,46 70,64 80,66 90,51 96,23 102,17 107,22 116,56 116,72 110,83 112,92 118,79 123,86 125,83 128,62 139,33 182,53 185,46 180,30 204,22 210,8 219,3 213,-8M150,2 161,19 166,7 171,13 177,9 182,-8" stroke="#866847" opacity=".18" stroke-width=".8"/>
     <path d="M212,58 221,56 226,58 231,54 249,50 261,69 260,72 263,84 263,101 265,102 269,115 278,123M58,133 56,138 53,139 49,148 49,172 34,187M147,122 157,126 161,125 163,129 171,133M44,67 47,75 43,87 39,92 34,94 30,92 23,102 23,109 21,112 23,116 22,124 17,129 16,134 11,138 10,144" stroke="#769096" stroke-width="1.25"/>
     <path d="M144,201 145,185 148,178 146,171 158,159 158,144 167,139 172,132 182,137 188,132 194,134 199,141 206,147 231,155 237,155 248,139 258,136 264,130 274,126 282,120 295,124 304,130 310,132 313,128 321,127 340,112 346,102 351,100 358,91 367,91 375,96 386,92" stroke="#769096" stroke-width="3.2"/>
     <path id="water-road" d="M14,135 18,146 21,168 26,173 41,178 50,191 114,195 142,164 151,139 158,128 165,121 192,127 205,136 229,147 238,144 248,135 251,136 252,146 259,148 268,142 284,136 303,144 317,139 324,140 335,131 337,131 341,136 342,157 340,162 333,163 327,171 325,186 329,197M249,134 262,84 264,82 270,86 268,77 271,71 280,37 280,21 285,19" stroke="#725737" stroke-width="2.5"/>
     <use href="#water-road" stroke="#f5ebce" stroke-width="1.4"/>
    </g>
    <g fill="currentColor" font-family="Georgia,serif" font-size="14" text-anchor="end" stroke="var(--paper)" stroke-width="3" paint-order="stroke">
     <text x="274" y="25">Grão Mogol</text>
     <text x="252" y="100">Balneário do Córrego</text>
     <text x="139" y="147" font-size="12" font-style="italic">MG-307</text>
     <text x="24" y="20" text-anchor="middle" font-size="12">N</text>
     <text x="53" y="32" text-anchor="start" font-size="12">1 km</text>
    </g>
    <g fill="currentColor">
     <path d="M24 23l-5 18 5-4 5 4Z"/>
     <path d="M51 36v4h35.71v-4" fill="none" stroke="currentColor"/>
     <path d="M286 15l6 6-6 6-6-6Z" stroke="var(--paper)"/>
     <circle cx="262.68" cy="90.61" r="4" stroke="var(--paper)"/>
    </g>
   </svg>`;
   places.forEach(([key,label,x,z],i)=>{
     const button=document.createElement('button');
     button.type='button';
     button.dataset.place=key;
     button.style.left=(286+x/28)*100/366+'%';
     button.style.top=(21+z/28)*100/184+'%';
     button.innerHTML='<span>0'+(i+1)+'</span><em>'+label+'</em>';
     button.onclick=()=>window.mostrarAguas(true,key);
     map.append(button);
   });
   host.append(map);
   const credit=document.createElement('small');
   credit.innerHTML='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · Copernicus DEM';
   host.append(credit);
 }
 window.locateWater=id=>{
   const host=document.getElementById('water-locator');
   if(!host)return;
   if(!host.firstElementChild)mount(host);
   for(const button of host.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.place===id));
 };
})();
