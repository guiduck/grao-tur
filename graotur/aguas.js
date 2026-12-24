// The four landscape studies use local axes (the pool is y=0).
// Fall profiles and the river bends are artistic interpretations of the sources
// linked in the panel. They are not measurements or directions to a trail.
(()=>{
 const council='https://www.graomogol.mg.leg.br/institucional/noticias/10-dias-dez-lugares-incriveis-de-grao-mogol-';
 const places=[
   {id:'mirante',name:'Cachoeira do Mirante',site:'Córrego das Mortes',description:'Logo na entrada de Grão Mogol, a água desce uns sete metros pelos degraus de pedra. Repare como ela se divide em dois fios antes de cair no poço escuro.',url:council+'4',source:'Câmara de Grão Mogol',angle:-.14,tilt:.46,focus:[0,.31,.84],range:3.28},
   {id:'veu',name:'Véu das Noivas',site:'Várzea dos Quartéis · Escurinha',description:'Chegando pela MG-307, antes do balneário, cê já vê o fio de água que desce cerca de 34 metros pela pedra. A antiga Várzea dos Quartéis também é conhecida por aqui como Córrego Escurinha.',url:council+'8',source:'Câmara de Grão Mogol',angle:.095,tilt:.38,focus:[-.04,1.04,.33],range:4.08},
   {id:'fumaca',name:'Cachoeira da Fumaça',site:'Cristália · Sul de Grão Mogol',description:'Do lado de Cristália, ao sul de Grão Mogol, a água passa espremida entre paredões avermelhados. Repare nas pocinhas redondas que a água cavou no lajedo. Tem umas que parecem feitas no compasso, sô.',url:'https://descobertasdothelmo.blogspot.com/2012/11/no-diamante-bruto-de-grao-mogol.html',source:'Registro fotográfico de Thelmo',angle:-.32,tilt:.61,focus:[0,.32,.86],range:3.79},
   {id:'vau',name:'Praia do Vau',site:'Rio Itacambiruçu · Divisa com Cristália',description:'Ao sul de Grão Mogol, o rio faz uma curva entre bancos de areia e pedras que despontam da água. Ali pertinho da praia, a capela do Divino Espírito Santo lembra o tempo do garimpo.',url:'https://bib.pucminas.br/teses/Geografia_PatriciaRosaAguiar_30664_Textocompleto.pdf#page=133',source:'Complexo do Vau · PUC Minas',angle:-.24,tilt:.66,focus:[0,.067,-.04],range:3.22}
 ];
 const {sin,cos,PI,abs,min,max,exp}=Math;
 const clamp=(v,l,h)=>min(h,max(l,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 function study(T,site){
   const H=1,veil=site.id==='veu',torrent=site.id==='fumaca',beach=site.id==='vau';
   const scene=new T.Scene(),time={value:0};
   let seed=1927+places.indexOf(site)*37;
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const choose=list=>list[Math.floor(rnd()*list.length)];
   const rockPalette=veil?[0x847568,0x887a66,0xa78b6d,0x77685b,0xb29571,0x9f8870]:
     torrent?[0x934d34,0x964831,0x763a28,0x744936,0xa56646,0x684b3d]:
     [0x77543d,0x724931,0x49372f,0x553a2b,0x8f6645,0x7d5d43];
   const colors=[0x7b8540,0x606b38,0x8e8c47,0xa09a4e,0x405132,0x616939,0x717c3c,0x4b5a33];
   const rgb=(c,f)=>[(c>>16)*f/255,((c>>8)&255)*f/255,(c&255)*f/255];
   let vertices=[],attrs=[];
   function tri(a,b,c,k,m=k,n=k){
     vertices.push(...a,...b,...c);attrs.push(...k,...m,...n);
   }
   function quad(a,b,c,d,k,l=k,m=k,n=k){
     tri(a,b,c,k,l,m);tri(a,c,d,k,m,n);
   }
   function batch(code,transparent=false,points=false){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
     g.setAttribute('detail',new T.Float32BufferAttribute(attrs,3));
     const mat=new T.ShaderMaterial({uniforms:{time,unit:{value:site.range}},transparent,depthWrite:!transparent,side:T.DoubleSide,
     vertexShader:`
       attribute vec3 detail;
       varying vec3 k,p;
       uniform float time,unit;
       void main(){
         k=detail;p=position;
         `+(points?`
         float t=fract(k.x+time*k.z);
         float b=4.*t*(1.-t);
         p+=vec3(k.y*t,b*(.32+.68*k.x),t*(.25+k.x))*unit*.017;
         gl_PointSize=1.1+2.45*b;
         k.x=b;`:'')+`
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
     fragmentShader:`
       varying vec3 k,p;
       uniform float time,unit;
       float paper(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711,.00584))));}
       float hash(vec2 v){vec3 a=fract(v.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
       float noise(vec2 v){
         vec2 i=floor(v),r=fract(v);r=r*r*(3.-2.*r);
         return mix(mix(hash(i),hash(i+vec2(1,0)),r.x),mix(hash(i+vec2(0,1)),hash(i+1.),r.x),r.y);
       }
       void main(){
         float grain=paper(gl_FragCoord.xy)-.5;
         vec3 q=p/unit;
         vec3 c;
         float alpha=1.;
         `+code+`
         vec3 tint=vec3(1.,.943,.803);
         c=mix(c,tint,.046)+grain*.047;
         gl_FragColor=vec4(c,alpha);
       }`
     });
     mat.forceSinglePass=true;
     const item=points?new T.Points(g,mat):new T.Mesh(g,mat);
     if(transparent)item.renderOrder=points?3:2;
     scene.add(item);vertices=[];attrs=[];
   }
   // Broken polygonal rings give cobbles and quartzite blocks different bedding.
   function stone(x,y,z,w,h,d,col=choose(rockPalette),n=7,lean=0,tree=false){
     const a=[],b=[],c=[],phase=rnd()*PI,skew=(rnd()-.5)*.33;
     const root=[x,y-h*.6,z],top=[x+w*skew,y+h*.51,z+d*.05];
     for(let j=0;j<n;j++){
       const ang=j*PI*2/n+phase,R=.78+.38*rnd(),u=R*cos(ang),v=R*sin(ang);
       const B=lean*u;
       a.push([x+w*u*.86,y+h*(B-.48+rnd()*.09),z+d*v*.83]);
       b.push([x+w*u,y+h*(B-.2+.36*rnd()),z+d*v]);
       c.push([x+w*(u*(tree?.59:.82)+skew),y+h*(B+.27+.23*rnd()),z+d*v*(tree?.73:.88)]);
     }
     for(let j=0;j<n;j++){
       const i=(j+1)%n,t=.92+rnd()*.15;
       tri(root,a[i],a[j],rgb(col,.54));
       quad(a[j],a[i],b[i],b[j],rgb(col,t*.71));
       quad(b[j],b[i],c[i],c[j],rgb(col,t));
       tri(c[j],c[i],top,rgb(col,t*1.12));
     }
   }
   function bush(x,y,z,size){
     stone(x,y+size*.36,z,size*.55,size*1.04,size*.58,choose(colors),7,0,true);
   }
   function tuft(x,y,z,size){
     const base=[x,y-size*.16,z];
     for(let j=0;j<16;j++){
       const a=j*2.4,f=rnd(),r=size*(1-f*.68),u=r*cos(a),v=r*sin(a);
       const tip=[x+u,y+size*(.24+f*.84),z+v];
       const mid=[x+u*.56,y+size*(.34+f*.51),z+v*.56];
       const c=rgb(choose(colors),.95+rnd()*.58);
       const left=[mid[0]-.07*size,mid[1],mid[2]-.06*size],right=[mid[0]+.07*size,mid[1],mid[2]+.06*size];
       tri(base,left,right,c);tri(tip,right,left,c);
     }
   }
   // Coordinates in fall heights. The Vau has its own local river-width scale.
   const sq=x=>x*x, sat=x=>clamp(x,0,1);
   const ebb=(t,a,b)=>{const f=sat((t-a)/(b-a));return f*f*(3-2*f)};
   const relief=(x,z)=>.51*sin(x*4+z*3)+.29*cos(z*9-x*7)+.13*sin(z*18+x*14)+.07*sin(z*34-x*31);
   const bark=0x513c2b;
   function stem(a,b,r){
     const side=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
     const u=new T.Vector3(0,0,1).cross(side).normalize(),v=side.clone().cross(u);
     const edge=(p,t,s)=>p.map((val,i)=>val+r*s*(u.getComponent(i)*cos(t)+v.getComponent(i)*sin(t)));
     for(let i=0;i<5;i++){
       const t=i*PI*.4,l=t+PI*.4;
       quad(edge(a,t,1),edge(a,l,1),edge(b,l,.57),edge(b,t,.57),rgb(bark,.78+.16*sin(t)));
     }
   }
   function tree(x,y,z,h){
     const trunk=[x+h*(rnd()-.5)*.31,y+h*.61,z+h*(rnd()-.5)*.23];
     stem([x,y-.17*h,z],trunk,.043*h);
     const base=choose(colors);
     for(let i=0;i<6;i++){
       const a=i*2.4,d=i===0?0:h*(.18+.24*rnd());
       const end=[trunk[0]+cos(a)*d,y+h*(.92+.18*rnd())-.47*d,trunk[2]+sin(a)*d];
       stem(trunk,end,.021*h);
       const r=h*(.18+.11*rnd());
       stone(...end,r,r*1.25,r,base,7,0,true);
       stone(end[0]+r*.47,end[1]+r*.45,end[2],r*.71,r*.94,r*.7,choose(colors),6,0,true);
     }
   }

   // Each shore is sketched from the reference photos, linearly interpolated
   // between visible bends. The Vau runs across the scene, the pools downstream.
   const banks=beach?[
     [-3,-.49,.32],[-1.45,-.4,.46],[-1,-.38,.45],[-.75,-.31,.41],[-.57,-.4,.36],
     [-.26,-.42,.4],[.01,-.35,.35],[.19,-.31,.21],[.42,-.34,.114],[.68,-.52,-.09],
     [.87,-.6,-.24],[1.08,-.62,-.27],[1.43,-.58,-.22],[3,-.4,.11]
   ]:veil?[
     [-.9,-.14,.1],[.09,-.17,.14],[.19,-.29,.27],[.31,-.43,.32],[.5,-.49,.41],
     [.62,-.52,.42],[.85,-.45,.32],[.97,-.33,.31],[1.08,-.23,.25],[1.12,-.11,.24],
     [1.26,.07,.19],[1.47,.18,.32],[2,.28,.47],[4,.1,.36]
   ]:torrent?[
     [-1,.22,.74],[.17,-.06,.67],[.4,-.25,.63],[.63,-.53,.42],[.8,-.47,.31],
     [.98,-.26,.26],[1.17,-.19,.15],[1.32,-.36,.08],[1.6,-.54,-.08],[1.82,-.56,-.21],
     [2.17,-.53,-.26],[3.8,-.65,-.35]
   ]:[
     [-1,-.22,.19],[.19,-.56,.4],[.37,-.85,.68],[.71,-1.04,.86],[.97,-.99,.82],
     [1.23,-.93,.69],[1.5,-.68,.77],[1.74,-.51,.56],[1.92,-.52,.21],[2.21,-.61,-.13],[4,-.4,.14]
   ];
   function boundary(u,i){
     for(let j=1;j<banks.length;j++){
       const a=banks[j-1],b=banks[j];
       if(u<=b[0])return mix(a[i],b[i],sat((u-a[0])/(b[0]-a[0])));
     }
     return banks[banks.length-1][i];
   }
   function margin(x,z){
     const u=beach?x:z,v=beach?z:x;
     return max(boundary(u,1)-v,v-boundary(u,2))+.025*relief(x*4,z*4);
   }
   // Rounded potholes are cut into the shelf, with water at the level of
   // the stream. Leave narrow rims between neighbouring bowls.
   const bowls=[
     [.64,.83,.201,.167],[.51,1.21,.221,.224],[.23,1.5,.138,.12],[.77,1.53,.122,.139],
     [.27,1.88,.279,.202],[-.77,.97,.174,.212],[-.61,1.29,.132,.101],[-.97,1.45,.144,.164],
     [-.89,1.89,.199,.146],[.84,.45,.105,.134],[.98,1.11,.075,.093]
   ];
   function hollow(x,z){
     let f=12;
     if(torrent)for(const [a,b,r,s] of bowls)f=min(f,sq((x-a)/r)+sq((z-b)/s));
     return f;
   }
   function floor(x,z){
     const d=margin(x,z),n=relief(x,z);
     if(beach){
       const dune=max(0,d-.27);
       return d*(.15+.033*n)+dune*(.21+.16*n)+.01*relief(x*3,z*3)*sat(d*6)
         +.33*ebb(-z,.91,2.2)*(.75+.37*n);
     }
     if(torrent){
       const shelf=.12+.052*n+.025*relief(x*2,z*2)+max(0,-z+.75)*.31+max(0,d-.79)*.62;
       const pit=hollow(x,z);
       const scallop=.036*relief(x*5,z*5)+.017*sin(31*z-14*x);
       const rim=shelf-.075*exp(-sq(pit-1.24)*2.5);
       return min(d*2.4,rim,(pit-1)*.29+scallop);
     }
     // Below the western escarpment the bank dips under the inclined strata.
     if(veil&&x<0){
       const base=d*(.62+.14*n)+.017*relief(x*3,z*3);
       return mix(base,min(base,.31+.036*n),ebb(-x,.55,.74));
     }
     const rise=veil?.88:.53;
     return d*(.64+.16*n)+max(0,d)*rise*sat(1-z)+.026*relief(x*3,z*3);
   }
   const patches=[];
   // Ground shadow ink is baked at the vertices, with no runtime shadow pass.
   function plant(x,z,h,canopy){
     const y=floor(x,z);
     if(y<.008)return;
     if(canopy)tree(x,y,z,h);else bush(x,y,z,h);
     patches.push([x+h*.29,z-h*.16,h*.74,.34]);
   }
   function shingle(x,z,r,h,d,col,lean=.12){
     const y=floor(x,z);
     if(y< -h*.65)return;
     stone(x,y+.12*h,z,r,h,d,col,7,lean);
     patches.push([x+r*.16,z,r*1.2,.28]);
   }
   function surroundings(){
     for(let i=0;i<(beach?1120:790);i++){
       const x=(rnd()-.5)*(beach?4.9:4.2),z=beach?rnd()*3.6-2.24:rnd()*2.58;
       const d=margin(x,z);
       if(d<.015||!beach&&z<lip(x)+.035)continue;
       if(veil&&x<.02&&z<1.45&&d<.86)continue;
       const near=beach?z>.1:z>(veil?.78:1.34);
       const sand=beach&&(z>0?x<.12:x<.46&&x>-.83);
       if(torrent){
         if(hollow(x,z)<2.1||d<.4)continue;
         if(d>.78&&rnd()<.32)tuft(x,floor(x,z),z,.04+rnd()*.071);
         else if(d>.75||z<.72){
           const r=.05+rnd()*.19;
           shingle(x,z,r,r*(.84+rnd()*1.55),r*.81,choose(rockPalette));
         }
       }else if(d>(beach?(sand?.39:.24):.16)&&rnd()<.76){
         if(beach&&abs(x+.41)<.19&&abs(z+.92)<.24)continue;
         const tall=rnd()<.23&&(!near||d>.48);
         const k=(beach?.22:veil?.21:.34)*(near?.47:1);
         plant(x,z,(.28+rnd()*.81)*k*(tall?1.44:.74),tall);
       }else if(!sand||d>.38){
         const r=(.015+rnd()**2*(beach?.095:veil?.086:.137))*(near?.79:1);
         shingle(x,z,r,r*(beach?.53:1.24),r*.75,choose(rockPalette));
       }else if(d>.31)tuft(x,floor(x,z),z,.026+rnd()*.042);
     }
   }
   function terrain(){
     const count=torrent?184:124,rows=torrent?146:103;
     const width=beach?6:4.8,z0=beach?-2.6:-.97,depth=beach?5:4.8;
     const shade=new Float32Array((count+1)*(rows+1)).fill(1);
     for(const [x,z,r,s] of patches){
       const a=(x/width+.5)*count,b=(z-z0)/depth*rows,dx=r*count/width,dz=r*rows/depth;
       for(let j=max(0,Math.floor(b-dz));j<=min(rows,b+dz);j++)
         for(let i=max(0,Math.floor(a-dx));i<=min(count,a+dx);i++){
           const t=sat(1-sq((i-a)/dx)-sq((j-b)/dz));
           const idx=j*(count+1)+i;
           shade[idx]=max(.54,shade[idx]*(1-t*s));
         }
     }
     let prev;
     for(let j=0;j<=rows;j++){
       const row=[];
       for(let i=0;i<=count;i++){
         const x=width*(i/count-.5),z=z0+depth*j/rows;
         const y=floor(x,z),d=margin(x,z),n=relief(x,z);
         const sand=beach&&d<.35+.055*n;
         let color=beach?(sand?0xffedc5:d<.43?0xbfab81:0x817a50):
           torrent?0xa55e45:d<.21?veil?0x978b7d:0x83634f:0x6e6745;
         if(veil&&x<0&&z<1.4)color=0x635b53;
         const light=shade[j*(count+1)+i]*(.98+.06*n)*(sand?.8+.2*ebb(y,0,.018):.84+.16*ebb(y,0,.09));
         const p=[x,y,z],c=rgb(color,light);
         row.push([p,c]);
         if(i&&j){
           const [a,k]=prev[i-1],[b,l]=prev[i],[m,f]=row[i-1];
           quad(a,b,p,m,k,l,c,f);
         }
       }
       prev=row;
     }
   }
   // Top edge of each escarpment, and projection of the different beds.
   function lip(x){
     if(torrent)return -.14-.38*x+.51*abs(x-.31)+.05*sin(10*x);
     return (veil?-.03:-.10)+(veil?.61:.31)*abs(x)**1.39+.04*sin(9*x);
   }
   function crest(x){
     const s=abs(x);
     if(torrent)return 1-.47*sat(s)+.16*sin(6*x)+.2*sat(s-.65);
     if(veil)return 1+.28*sat(2.7*x)-.16*sat(-x*1.55)+.066*sin(9*x)+.038*sin(23*x);
     return 1+.067*sin(x*6)+.16*sat(s);
   }
   // Keep the boulders, spray and trees at pool scale while raising the cliff.
   const drop=y=>veil?y+1.40*max(0,y-.14):y;
   function wall(){
     const layers=veil?59:torrent?10:18,dx=veil?.035:.062,N=2*Math.ceil(1.94/dx);
     const pt=(x,i,inset=0)=>{
       const t=i/layers,f=sat(t);
       const skew=veil?.092*x:torrent?.14*x:-.07*x;
       const y=mix(t+skew,crest(x)*t,ebb(t,.63,1))+(veil?.026:.043)*sin(x*4+t*2)*sin(f*PI)+(veil?.005:.011)*relief(x*2,t);
       const steps=veil?.108*(1-f):torrent?.24*(1-f):.23*(1-f)+.086*ebb(.63-f,0,.13);
       const z=lip(x)+steps+.023*relief(x*3,t*2)+inset+.05*relief(x*1.9,t)*sat(abs(x)*3);
       return [x,drop(y),z];
     };
     for(let j=0;j<N;j++){
       const x=(j-N*.5)*dx,l=x+dx;
       const top=pt(x,layers),next=pt(l,layers);
       const back=(p,d)=>[p[0],p[1]-d*(veil?.64:.09),p[2]-d];
       quad(top,next,back(next,2.6),back(top,2.6),rgb(torrent?0x865339:0x756445,.91));
       if(torrent&&abs(x)>.32){
         const r=.09+.137*abs(sin(17*x));
         stone(x,top[1]-.023,top[2]-.12,r,r*1.21,.19,rockPalette[j%rockPalette.length]);
       }
       if(abs(x)>.21&&rnd()<.63){
         const r=.04+rnd()*.09;
         stone(top[0],top[1],top[2]-.08,r,r*1.4,r,choose(rockPalette));
         if(!torrent)bush(x,top[1],top[2]-.11,r*1.24);
       }
     }
     for(let i=-3;i<layers;i++){
       let j=0;
       const shift=(rnd()-.5)*(veil?.039:.061);
       while(j<N){
         const end=min(N,j+2+Math.floor(rnd()*7));
         const face=shift+.028*rnd(),base=choose(rockPalette);
         for(;j<end;j++){
           const x=(j-N*.5)*dx,l=x+dx;
           const A=pt(x,i,face),B=pt(l,i,face),C=pt(l,i+1,face+.006),D=pt(x,i+1,face+.006);
           const far=p=>[p[0],p[1],p[2]-.11];
           const damp=veil?abs(x)<.18||x<-.13&&x>-.95:abs(x)<.29;
           const f=(damp?.62:1)*(veil&&x>.17?1.19:1)*(.86+.12*rnd());
           quad(A,B,C,D,rgb(base,f*.72),rgb(base,f*.72),rgb(base,f),rgb(base,f));
           quad(A,D,far(D),far(A),rgb(base,f*.58));
           quad(B,C,far(C),far(B),rgb(base,f*.72));
           quad(D,C,far(C),far(D),rgb(base,f*1.15));
           quad(A,B,far(B),far(A),rgb(base,f*.41));
           if(abs(x)>.24&&rnd()<.093){
             const size=.018+rnd()*(torrent?.162:.073);
             if(torrent||abs(x)>.32&&(!veil||x>0))stone(...D,size,size*(torrent?1.48:.81),size*.52,base,6,.29);
           }
           if(abs(x)>.23&&rnd()<.045&&!torrent&&(!veil||x>0)){
             tuft(...D,.02+.031*rnd());
             if(rnd()<.26)bush(...D,.04+rnd()*.042);
           }
         }
       }
     }
   }
   // The left bank is one steep, water-polished rock face. Its toe follows
   // the pool contour. Thin fractures run obliquely across the wet slabs.
   function escarpment(){
     const N=48;
     const face=(i,t,depth=0)=>{
       const z=.144+1.075*i/N;
       const high=.65-.56*ebb(z,.23,1.22)+.043*sin(z*14)+.034*sin(31*z);
       const h=t*high;
       const x=boundary(z,1)+.038-.245*h-.061*(1-exp(-9*max(0,h)))
         +.013*sin(18*z+4*h)+.006*relief(z*7,h*3)-depth;
       return [x,drop(h),z+.026*t*sin(11*z)];
     };
     for(let j=-1;j<14;j++){
       const t=j/14,u=(j+1)/14;
       const color=choose([0x514c46,0x393735,0x444142,0x5b554e,0x494844]);
       for(let i=0;i<N;i++){
         const A=face(i,t),B=face(i+1,t),C=face(i+1,u),D=face(i,u);
         quad(A,B,C,D,rgb(color,.88),rgb(color,.9),rgb(color,1.04),rgb(color,1.08));
         if(j===13){
           const edge=a=>[a[0]-.58,a[1]-.44,a[2]-.24];
           quad(C,D,edge(D),edge(C),rgb(0x776758,.94));
         }
         if(i===N-1||i===0){
           const a=i?B:A,b=i?C:D;
           quad(a,b,[b[0]-.58,b[1],b[2]],[a[0]-.58,a[1],a[2]],rgb(color,.81));
         }
       }
     }
     // Skewed ledges at the mouth of the pool with a narrow channel between them.
     for(const [x,y,z,w,h,d,tilt,color] of [
       [-.302,.061,.908,.17,.17,.137,-.36,0x504b45],
       [-.232,.03,1.024,.183,.13,.173,-.28,0x827466],
       [-.128,.004,1.128,.158,.097,.165,-.17,0x5f5549],
       [.287,.054,1.054,.19,.137,.128,.39,0x887b64],
       [.262,.014,1.151,.123,.087,.17,.26,0x655c52],
       [.011,.004,1.039,.068,.049,.046,.18,0x483f37],
       // A broad dark step directly under the falling veil, with two low side spurs.
       [-.026,.055,.198,.211,.159,.139,-.18,0x383535],
       [-.172,.03,.254,.129,.132,.112,.33,0x544f4a],
       [.176,.057,.193,.121,.164,.134,.18,0x4c4841],
       [.115,.012,.321,.098,.084,.082,.11,0x665e52],
       [-.068,.016,.34,.066,.062,.065,-.26,0x393431]
     ])stone(x,y,z,w,h,d,color,9,tilt);
   }
   function ledges(){
     if(veil){
       escarpment();
       // Dark broken buttress left of the veil, slanting pale beds on the right.
       for(let i=0;i<24;i++){
         const t=i/24,x=-.46+.23*t+.02*sin(i*2);
         stone(x,drop(.042+i*.034),.21-.19*t,.24-.13*t,.112,.094,choose([0x4d4336,0x534e45,0x665947]),7,.43);
       }
       // The pale right shoulder is broken up by trees rooted on the shelves.
       for(let i=0;i<43;i++){
         const x=.39+.45*rnd(),y=.14+rnd()*1.76,z=lip(x)+.045;
         stone(x,y,z,.18,.074,.094,choose([0x85786b,0x89755d,0x756957]),8,.24);
         if(i%4===0)tree(x,y,z,.23+rnd()*.32);
         else bush(x,y,z+.063,.07+rnd()*.14);
       }
       for(let j=0;j<7;j++){
         const z=.41+.062*j;
         shingle(.42+.029*j,z,.174,.195,.176,choose([0x918781,0x756b61,0x85776c]),-.46);
       }
       for(let i=0;i<88;i++){
         const z=.31+.7*rnd(),x=boundary(z,2)+rnd()*.22,r=.026+rnd()*.078;
         shingle(x,z,r,r*1.48,r*.88,choose([0xa39b8f,0xb2a390,0x807870]),-.38);
       }
       for(let i=0;i<16;i++)plant(.41+rnd()*.17,.23+.36*rnd(),.064+.112*rnd(),i%3===0);
       for(let j=0;j<31;j++){
         const x=-.53+rnd()*.36,z=.17+rnd()*.16;
         stone(x,.024+rnd()*.038,z,.049,.08,.058,choose(rockPalette));
       }
     }else if(torrent){
       for(let i=0;i<36;i++){
         const x=-.76+rnd()*.27,z=.39+rnd()*.36;
         stone(x,.13+rnd()*.26,z,.107,.234,.176,choose(rockPalette));
       }
       for(let j=0;j<12;j++){
         const y=.16+j*.068;
         stone(.74,y,.25-.031*j,.273,.23,.169,choose(rockPalette),8,.23);
         stone(-.59,y*.83,.34,.237,.155,.203,choose(rockPalette),7,-.21);
       }
       // Squared-off outcrop splitting the outflow.
       stone(-.45,.125,.81,.218,.377,.167,0x693b2e,8,-.15);
       stone(-.38,.045,.91,.164,.19,.13,0x794839,7,.15);
     }else{
       for(let j=0;j<7;j++){
         stone(.038,j*.077,.241-.011*j,.072,.125,.081,0x603c29,7,.19);
       }
       for(let i=0;i<4;i++){
         stone(-.73,.09+.067*i,.19,.53,.085,.109,0x704d39,7,-.28);
       }
       for(let j=0;j<4;j++)shingle(.87+j*.087,1.1+j*.13,.30,.13,.22,0xc7b597,-.39);
       plant(.95,.79,.54,true);plant(-1.12,.54,.58,true);
     }
   }
   function river(){
     // Exposed iron-stained slabs flank the narrows. Low seams continue
     // under the sand, reappearing as reefs along the opposite beach.
     for(const [a,b,len,w,n] of [[.49,.21,.29,.126,6],[.94,-.016,.33,.18,8],
       [-.95,.54,.32,.11,4],[.28,-.432,.31,.12,4],[-.72,-.345,.22,.09,3],[.99,-.67,.39,.18,6]]){
       for(let j=0;j<n;j++){
         const x=a+.028*j,z=b+.049*j*(b<-.25?-1:1);
         const r=len*(.44+rnd()*.38);
         for(let k=-2;k<=2;k++){
           const u=x+k*r*.51,v=z+w*(rnd()-.56);
           const size=.024+rnd()*.056;
           shingle(u,v,size,size*(.37+rnd()*.42),size*.64,choose(rockPalette));
         }
         stone(x,.017+j*.024,z,r,.049,w*.81,choose(rockPalette),8,.32);
         patches.push([x,z,r,.28]);
       }
     }
     for(let i=0;i<218;i++){
       const x=rnd()*2.64-1.32,s=i%2+1;
       if(s===2&&x<.24&&x>-.76||s===1&&x<.09&&x>-.44)continue;
       const z=boundary(x,s)+.21*(rnd()-.47),r=.008+rnd()**3*.052;
       shingle(x,z,r,.68*r,r*.7,choose(rockPalette));
     }
     for(let j=0;j<11;j++){
       const x=.58+.047*j;
       stone(x,.001,-.245-.029*j+.038*sin(j),.017+.028*rnd(),.029,.024,0x66574c);
     }
     plant(-.62,.65,.282,true);plant(-.69,.71,.161,true);
     // The chapel sits back from the sand, with a free-standing wooden cross.
     const x=-.41,z=-.849,y=floor(x,z)-.016;
     const A=[x-.071,y+.104,z],B=[x+.071,y+.104,z],D=[x,y+.141,z];
     const far=p=>[p[0],p[1],p[2]-.186];
     for(const p of [A,B]){
       quad(p,D,far(D),far(p),rgb(p===A?0xa85836:0x814833,1));
       quad(p,far(p),[p[0],y-.06,z-.186],[p[0],y-.06,z],rgb(0x977b5c,1));
     }
     tri(A,B,D,rgb(0xba976f,1));
     quad(A,B,[x+.071,y-.065,z],[x-.071,y-.065,z],rgb(0xb79a72,1));
     quad([x-.018,y,z+.001],[x+.018,y,z+.001],[x+.018,y+.073,z+.001],[x-.018,y+.073,z+.001],rgb(0x503327,1));
     stem([x,y-.04,z+.11],[x,y+.18,z+.11],.005);
     stem([x-.045,y+.138,z+.11],[x+.045,y+.138,z+.11],.004);
   }
   surroundings();
   if(beach)river();
   else {wall();ledges()}
   terrain();
   batch(`
     vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
     float sun=dot(normal,normalize(vec3(-.61,.76,.36)));
     float facing=.52+.48*sun;
     float heightFade=clamp(q.y*2.,0.,1.);
     float occlusion=.91+.09*heightFade;
     float paperLines=smoothstep(.36,.95,sin(gl_FragCoord.x*.85+gl_FragCoord.y*.64+grain*.49));
     float pigment=noise(vec2(q.x+q.z,q.y)*vec2(160.,420.));
     float moss=step(k.r,k.g);
     float light=.63+facing*.61-.105*(1.-facing)*paperLines;
     float seam=sin(q.y*790.+q.x*29.+noise(q.xz*6.)*16.+pigment*2.);
     float vein=smoothstep(.75,.99,seam)*(1.-moss);
     float fleck=noise(vec2(q.x+q.z,q.y)*vec2(123.,67.));
     float wash=smoothstep(.67,.85,k.r)+.72*moss;
     c=k*light*occlusion*mix(.64+.31*pigment+.16*vein+.41*fleck,.96+.11*pigment+.08*fleck,clamp(wash,0.,1.));
     c=mix(c,vec3(.99,.92,.78),.16*smoothstep(.32,.81,q.y));
     c=mix(c,vec3(dot(c,vec3(.30,.59,.11)))*vec3(1.06,1.,.89),.23);
     c=mix(c,vec3(.98,.93,.82),.52*smoothstep(.36,1.08,-q.z));
     ${veil?`
       float wet=(1.-smoothstep(-.23,-.029,p.x))*(1.-smoothstep(.96,1.24,p.z))
                 *(1.-smoothstep(1.45,1.96,p.y));
       wet=max(wet,(1.-smoothstep(.12,.34,abs(p.x)))*(1.-smoothstep(.16,.41,p.z)));
       float fissure=noise(vec2(p.z*11.,p.y*31.+p.z*17.)+fleck*.56);
       float sheen=pow(max(0.,dot(normal,normalize(vec3(.78,.49,.35)))),6.);
       c=mix(c,c*vec3(.72,.77,.81)*(.82+.31*fissure)
         +vec3(.204,.198,.18)*sheen*(.22+.58*fissure)*smoothstep(.21,.84,pigment),wet);
     `:''}
   `);
   // Reflections drift with the current. Only the Fumaça gets the jade wash.
   const impact=torrent?.57:veil?.328:.35;
   const R=4;
   quad([-R,0,-R],[R,0,-R],[R,0,R],[-R,0,R],beach?[1,0,0]:[0,torrent?1:0,impact]);
   batch(`
     // The pool ends inside the cliff. A horizontal plane must never
     // appear as a second body of water behind the crest.
     if(k.x<.5&&p.z<-.08)discard;
     float radius=length(vec2(p.x-.12*k.y,p.z-k.z));
     vec2 uv=p.xz*vec2(20.,86.);
     vec2 drift=mix(vec2(.2,-2.3),vec2(1.2,-.48),k.x)*time;
     float fine=noise(uv*2.8+drift*1.35);
     float stroke=noise(uv+drift+fine*1.28);
     float rings=sin(radius*104.-time*5.+stroke*2.);
     float deep=noise(p.xz*4.+stroke*.18);
     vec3 dark=mix(vec3(.047,.034,.04),vec3(.108,.12,.14),deep);
     vec3 jade=mix(vec3(.051,.235,.215),vec3(.35,.565,.444),deep);
     c=mix(dark,jade,k.y)*(.84+.26*stroke);
     c+=vec3(.13,.16,.19)*smoothstep(.45,.99,stroke)*(.26+.72*fine);
     float foam=1.-smoothstep(.032,.17+.128*k.y,radius+stroke*.044);
     c+=.12*smoothstep(.93,1.,rings)*max(0.,1.-1.6*radius)*(1.-k.x);
     c=mix(c,vec3(.98,.969,.90),clamp(foam*(.7+.58*fine)*(1.-k.x),0.,1.));
     c+=smoothstep(.85,.978,stroke)*.22;
     float rapids=smoothstep(.57,.85,noise(p.xz*vec2(18.,6.)-vec2(0.,time*1.5)+fine*.48));
     float foamLine=1.-smoothstep(.01,.04,abs(radius-.41+.022*stroke));
     c+=.29*foamLine*(1.-k.x)*stroke+.26*rapids*k.y*(1.-smoothstep(.2,.46,radius));
     c+=.19*rapids*k.x*smoothstep(.42,.78,p.x);
     c=mix(c,vec3(.98,.93,.82),k.x*smoothstep(1.32,2.72,abs(p.x)));
   `);
   if(!beach){
     // The veil fans out over a ledge. At Fumaça the drops enter from
     // the right and step across the ledges into a shared plunge pool.
     const profiles=veil?[
       [[.014,1.045,-.075,.092],[.014,1.01,.026,.092],[-.012,.9,.082,.122],[-.031,.73,.139,.099],[-.033,.42,.172,.094],[-.027,.152,.205,.104],[-.031,.11,.278,.134],[.013,.01,.345,.103]],
       [[.069,1.065,-.014,.025],[.11,.991,.076,.043],[.132,.81,.119,.039],[.138,.53,.171,.024],[.14,.16,.194,.045],[.148,.12,.24,.044],[.17,.004,.318,.059]],
       [[-.057,.974,.018,.042],[-.107,.89,.076,.039],[-.153,.78,.096,.033],[-.134,.43,.145,.037],[-.142,.127,.178,.056],[-.17,.084,.292,.07],[-.182,.004,.371,.046]],
       [[.018,.93,.088,.043],[.044,.82,.139,.033],[.067,.66,.167,.021],[.05,.143,.221,.025],[.045,.006,.365,.04]]
     ]:torrent?[
       [[.47,.979,-.12,.12],[.441,.93,.046,.114],[.39,.79,.175,.134],[.334,.53,.297,.11],[.264,.31,.446,.155],[.198,.001,.576,.181]],
       [[.191,1.105,-.12,.102],[.155,1.05,.036,.112],[.084,.84,.169,.11],[.023,.66,.28,.104],[-.071,.25,.422,.113],[-.12,0,.558,.17]]
     ]:[
       [[.047,1.026,-.059,.102],[.028,.96,.054,.094],[.018,.73,.101,.058],[-.027,.58,.193,.078],[-.049,.546,.255,.095],[-.064,.47,.295,.08],[-.083,.012,.349,.102]],
       [[.074,.99,.024,.044],[.054,.725,.096,.051],[.085,.53,.208,.031],[.112,.36,.277,.045],[.146,0,.326,.045]]
     ];
     profiles.forEach((knots,b)=>{
       const strips=veil?19:torrent?32:21;
       let last;
       for(let i=0;i<knots.length-1;i++)for(let j=0;j<=7;j++){
         if(i&&j===0)continue;
         const t=j/7,prev=knots[i-1]||knots[i],a=knots[i],d=knots[i+1],next=knots[i+2]||d;
         const [x,y,z,w]=a.map((v,n)=>mix(v,d[n],t)+t*(1-t)*.5*((1-t)*(2*v-d[n]-prev[n])+t*(2*d[n]-v-next[n])));
         const row=[];
         for(let q=0;q<=strips;q++){
           const u=q/strips,f=(i+t)/(knots.length-1),angle=q*7.6+f*11;
           const p=[H*(x+w*(u*2-1+.055*sin(angle)))*(veil?.68:1),H*drop(y),H*(z+.009*cos(angle)+.008*sin(q*2+f*13))];
           const attrs=[u,drop(1)-drop(y),b +sin(q*.5)*.17];row.push([p,attrs]);
           if(last&&q>0){
             const [l,k]=last[q-1],[r,m]=last[q],[o,n]=row[q-1];
             quad(l,r,p,o,k,m,attrs,n);
           }
         }
         last=row;
       }
     });
     batch(`
       float edge=abs(k.x*2.-1.);
       vec2 flow=vec2(k.x*19.+k.z*3.+.52*sin(k.y*10.),k.y*6.-time*4.6);
       float sheet=noise(flow)+.36*noise(flow*vec2(4.,3.));
       float sparkle=smoothstep(.35,.93,sheet);
       c=mix(vec3(.7,.76,.73),vec3(1.,.998,.95),sparkle);
       alpha=( .245+.64*sparkle+.11*min(k.y,1.))*(1.-smoothstep(.70,1.05,edge+.17*grain+.08*sin(90.*k.y)));
       ${veil?'alpha*=mix(.42,.93,smoothstep(.48,.98,sheet))*(1.-.36*smoothstep(.19,.93,k.y));':''}
     `,true);
     // Broken arcs of whitewater drift from the point of impact.
     for(let j=0;j<44;j++){
       const a=rnd()*PI*2,rad=rnd()*.105,sz=.003+rnd()*.025,at=t=>[
         H*((rad+.042)*cos(a+t)+(torrent?.044:0)),H*.003,H*(impact+rad*sin(a+t))
       ];
       for(let i=0;i<6;i++){
         const [x,y,z]=at(i*.07),[u,v,w]=at((i+1)*.07);
         const offset=sz*H*(.27+rnd()*.67);
         quad([x,y,z],[u,v,w],[u,v,w+offset],[x,y,z+offset],[rad,i/6,a]);
       }
     }
     batch(`
        float ripple=sin(k.z*1.7+time*2.-k.y*.42);
        c=vec3(.97,.97,.93);
        alpha=(.21+.17*ripple)*(1.-smoothstep(.05,.11,k.x));
     `,true);
     for(let i=0;i<1100;i++){
       const sign=rnd()-.5,f=rnd(),r=rnd();
       if(veil&&i%2){
         vertices.push(sign*.293,.138-.029*(sign+.5),.236+r*.042);
       }else vertices.push(sign*H*(torrent?.67:veil?.35:.34),.018,(impact+(r-.5)*.093)*H);
       attrs.push(f,sign*(1.2+2*rnd()),1.1+rnd()*1.16);
     }
     batch(`
        c=vec3(.98,.98,.94);
        alpha=.72*k.x*(1.-smoothstep(.18,.5,length(gl_PointCoord-.5)));
     `,true,true);
   }
   return {scene,time,dispose(){scene.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}};
 }

 let activeView;
 window.mostrarAguas=(active,id='mirante')=>{
   if(!active){activeView?.dispose();activeView=null;return}
   if(activeView){activeView.select(id);return}
   const T=window.THREE,host=document.getElementById('atlas'),detail=document.getElementById('detail');
   const figure=document.createElement('div'),panel=document.createElement('div');
   host.classList.add('water-view');
   figure.className='water-figure';
   figure.innerHTML='<div class="water-caption"><span class="small"></span><h3></h3></div>'+
     '<div class="water-window"><canvas></canvas></div>'+
     '<div class="water-controls"><button aria-label="Girar pra esquerda">↶</button>'+
     '<button aria-label="Afastar">−</button><button class="small">Recentrar</button>'+
     '<button aria-label="Aproximar">+</button><button aria-label="Girar pra direita">↷</button></div>'+
     '<small>Arraste pra girar · Vista ilustrativa</small>';
   panel.className='water-panel';
   panel.innerHTML='<div class="small">Grão Mogol e redondezas</div><h2>Águas da serra</h2>'+
     '<nav aria-label="Rios e cachoeiras"></nav><div class="water-info" aria-live="polite"><p></p><a target="_blank" rel="noopener"></a></div><div id="water-locator"></div>';
   host.insertBefore(figure,detail);detail.append(panel);
   const map=figure.querySelector('.water-window'),canvas=map.querySelector('canvas'),link=panel.querySelector('a');
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
   const engine=gl&&new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
   const cam=gl&&new T.PerspectiveCamera(46,1,.1,500),reduce=matchMedia('(prefers-reduced-motion: reduce)');
   const buttons=places.map((place,i)=>{
     const btn=document.createElement('button');btn.type='button';
     btn.innerHTML='<span>0'+(i+1)+'</span>'+place.name+'<i aria-hidden="true">↗</i>';
     btn.onclick=()=>select(place.id);
     panel.querySelector('nav').append(btn);return btn;
   });
   let current,art,frame=0,last=0,turn,tilt,zoom,drag,approachEnd=0;
   // Keep the near bank below the sightline at every zoom and aspect ratio.
   function limitTurn(value){
     const arc=current.id==='vau'?.46:current.id==='veu'?.36:.51;
     return current.angle+clamp(value-current.angle,-arc,arc);
   }
   function reset(){turn=current.angle;tilt=current.tilt;zoom=1;approachEnd=0}
   function render(ts=0){
     if(!art||document.hidden)return;
     const approach=reduce.matches?0:clamp((approachEnd-ts)/700,0,1);
     const [x,y,z]=current.focus,r=current.range*(1+.2*approach**3)/zoom*max(1,1.03/cam.aspect);
     cam.position.set(x+sin(turn)*cos(tilt)*r,y+sin(tilt)*r,z+cos(turn)*cos(tilt)*r);
     cam.lookAt(x,y,z);
     art.time.value=reduce.matches?0:ts*.001;
     engine.render(art.scene,cam);
   }
   function loop(ts){
     frame=0;
     if(!art||document.hidden||reduce.matches)return;
     if(ts-last>=40){render(ts);last=ts}
     frame=requestAnimationFrame(loop);
   }
   function refresh(){render(performance.now());if(!frame&&art&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(loop)}
   function resize(){
     if(!engine||map.clientWidth<1||map.clientHeight<1)return;
     const w=map.clientWidth,h=map.clientHeight;
     cam.aspect=w/h;cam.updateProjectionMatrix();
     const scale=min(1.75,devicePixelRatio,Math.sqrt(1050000/w/h));
     engine.setSize(Math.round(w*scale),Math.round(h*scale),false);refresh();
   }
   function select(key){
     const place=places.find(p=>p.id===key)||places[0];
     if(current===place)return;
     current=place;drag=null;reset();
     buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(places[i]===current)));
     figure.querySelector('.small').textContent=current.site;
     figure.querySelector('h3').textContent=current.name;
     panel.querySelector('p').textContent=current.description;
     link.textContent=current.source+' ↗';link.href=current.url;
     placePhotos(place.id==='veu'?'Cachoeira Véu das Noivas':place.name);
     canvas.setAttribute('role','img');canvas.setAttribute('aria-label',current.name+' em 3D. Arraste pra mudar a vista.');
     if(engine){
       art?.dispose();art=study(T,current);
       if(!reduce.matches){
         approachEnd=performance.now()+700;
         map.animate([{opacity:.22},{opacity:1}],{duration:540,easing:'ease-out'});
       }
       resize();
     }else{
       map.textContent='Pra ver a maquete em 3D, abra a página num navegador com WebGL 2.';
       figure.querySelector('.water-controls').hidden=true;
       figure.querySelector('small').textContent='Dê uma olhada no guia ao lado.';
     }
     window.locateWater?.(current.id);
   }
   figure.querySelectorAll('button').forEach((b,i)=>{
     b.onclick=()=>{
       if(i===2)reset();
       if(i===1||i===3)zoom=clamp(zoom*(i===1?.85:1.18),.88,1.56);
       if(i===0||i===4)turn=limitTurn(turn+(i===0?-.17:.17));
       refresh();
     };
   });
   map.onpointerdown=e=>{
     if(!e.isPrimary)return;
     map.setPointerCapture(e.pointerId);
     drag=[turn,tilt,e.clientX,e.clientY];
   };
   map.onpointermove=e=>{
     if(!drag||!e.isPrimary)return;
     turn=limitTurn(drag[0]-(e.clientX-drag[2])*.004);
     const beach=current.id==='vau';
     tilt=clamp(drag[1]+(e.clientY-drag[3])*.003,beach?.51:current.id==='veu'?.23:.32,beach?.98:current.id==='veu'?.73:.94);refresh();
   };
   map.onlostpointercapture=()=>{drag=null};
   const isolate=e=>e.stopPropagation();
   detail.addEventListener('wheel',isolate);
   figure.addEventListener('wheel',e=>{
     isolate(e);
     if(e.ctrlKey)return;
     e.preventDefault();
     zoom=clamp(zoom*exp(-e.deltaY*.0011),.88,1.56);refresh();
   },{passive:false});
   const obs=new ResizeObserver(resize);
   obs.observe(map);
   document.addEventListener('visibilitychange',refresh);
   reduce.addEventListener('change',refresh);
   activeView={select,dispose(){
     cancelAnimationFrame(frame);obs.disconnect();art?.dispose();art=null;
     document.removeEventListener('visibilitychange',refresh);
     reduce.removeEventListener('change',refresh);
     detail.removeEventListener('wheel',isolate);
     engine?.dispose();engine?.forceContextLoss();
     host.classList.remove('water-view');figure.remove();panel.remove();
   }};
   select(id);
 };
})();
