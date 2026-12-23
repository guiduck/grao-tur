// Elevação da matriz. Referência principal: fotografia 067, vista do adro. Folhas e almofadas de madeira das fotos 064 e 068.
function fachada({box,bar,rod,ball,texture,T,world,rand}) {
  const {PI,sin,cos}=Math;
  const brass='#c29352',wood='#54311f',black='#1d1616',bronze='#8b6947';
  // Alvenaria do frontão e do adro em uma malha, iluminada pelo sol.
  const xyz=[],surfaces=[];
  const front=12.26;
  function quad(a,b,c,d,type=0){
    for(const v of [a,b,d,b,c,d]){xyz.push(...v);surfaces.push(type)}
  }
  function panel(x,y,z,w,h,d,type=0){
    const a=[x-w/2,y-h/2,z],b=[x+w/2,y-h/2,z],c=[b[0],y+h/2,z],e=[a[0],c[1],z];
    const far=([i,j,k])=>[i,j,k-d];
    quad(a,b,c,e,type);
    for(const [p,q] of [[a,b],[b,c],[c,e],[e,a]])quad(p,far(p),far(q),q,type);
    quad(far(e),far(c),far(b),far(a),type);
  }
  function line(x,y,x2,y2,z,w,type=2){
    const k=w*.5/Math.hypot(x-x2,y-y2),u=(y-y2)*k,v=(x2-x)*k;
    quad([x-u,y-v,z],[x2-u,y2-v,z],[x2+u,y2+v,z],[x+u,y+v,z],type);
  }
  function arch(x,y,z,r,t,type,steps=20,rise=r,full=false){
    const p=(i,s)=>[x+(r+s)*cos(i),y+(rise+s)*sin(i),z];
    for(let i=0;i<steps;i++){
      const u=PI*(full?2:1)/steps;
      quad(p(i*u,0),p(i*u,t),p((i+1)*u,t),p((i+1)*u,0),type);
    }
  }
  function archway(x,b,h,r,z,rim){
    for(const side of [-1,1]){
      panel(x+side*(r+rim/2),b+h/2,z,rim,h,.17,2);
    }
    arch(x,b+h,z,r,rim,2);
    for(let i=0;i<=20;i++){
      const a=i*PI/20;
      line(x+r*cos(a),b+h+r*sin(a),x+(r+rim)*cos(a),b+h+(r+rim)*sin(a),z+.005,.012,4);
    }
  }
  // Entradas laterais fechadas, com as mesmas almofadas das duas folhas centrais.
  function shutters(x,b,z,r,h,rows){
    box(x,b+h*.5,z,2*r,h,.045,black);
    for(const s of [-1,1]){
      const u=x+s*r*.5;
      box(u,b+h*.5,z+.034,r-.014,h-.024,.048,wood);
      for(let j=0;j<rows;j++){
        const y=b+(j+.5)*h/rows;
        box(u,y,z+.064,r-.139,h/rows-.136,.024,'#301d14');
        box(u,y,z+.08,r-.185,h/rows-.19,.026,'#69412b');
        for(const k of [-1,1]){
          box(u+k*(r*.5-.079),y,z+.091,.021,h/rows-.129,.018,'#815233');
          box(u,y+k*(h/rows*.5-.072),z+.091,r-.132,.024,.018,'#7c5135');
        }
      }
      ball(x+s*.076,b+h*.46,z+.136,.033,brass);
    }
    box(x,b+h,z+.076,2*r,.074,.089,wood);
    arch(x,b+h,z+.009,r,-r,4);
    for(let j=1;j<6;j++)line(x,b+h,x+r*cos(j*PI/6),b+h+r*sin(j*PI/6),z+.021,.021,3);
  }
  // Lateral wings, projecting central bay and clear opening for the virtual walk.
  for(const s of [-1,1]){
    panel(s*4.42,4.25,front,5.16,8.5,.52);
    panel(s*1.47,4.25,12.43,.74,8.5,.69);
    for(const x of [1.64,3.62,6.73]){
      panel(s*x,4.26,x<2?12.49:12.31,.44,8.5,.15);
      panel(s*x,.7,x<2?12.55:12.37,.55,1.4,.22,2);
    }
    const x=5.17*s;
    shutters(x,0,12.287,.71,3.04,4);
    archway(x,0,3.04,.71,12.42,.18);
  }
  // Vão realmente aberto no centro do coro, com ombreiras até a face interna.
  panel(0,4.42,12.43,2.2,.24,.69);
  panel(0,7.553,12.43,2.2,1.894,.69);
  for(const s of [-1,1]){
    panel(s*.803,5.573,12.43,.594,2.066,.69);
    box(s*.5,5.573,12.296,.049,2.066,.173,wood);
  }
  box(0,6.606,12.347,1.012,.086,.12,wood);
  arch(0,6.606,12.46,.506,-.506,4);
  for(let i=0;i<32;i++){
    const p=k=>[1.1*cos(k*PI/32),3.2+1.1*sin(k*PI/32),12.43];
    const a=p(i),b=p(i+1);
    quad(a,b,[b[0],4.3,12.43],[a[0],4.3,12.43]);
    quad(a,b,[b[0],b[1],11.74],[a[0],a[1],11.74],2);
    quad([a[0],a[1],11.74],[b[0],b[1],11.74],[b[0],4.3,11.74],[a[0],4.3,11.74]);
  }
  archway(0,0,3.2,1.1,12.56,.20);
  arch(0,3.2,12.40,1.1,-1.1,4);
  // Splayed illuminated stone reveals, including the circular openings
  // either side of the belfry and the iron cross on the central spire.
  for(const s of [-1,1]){
    for(const y of [.14,.245])panel(s*1.37,y,12.61,.36,.098,.25,2);
    for(const a of [-1,1]){
      const x=5.17*s+a*.706;
      panel(x,1.52,12.434,.068,3.04,.195,2);
    }
    arch(5.17*s,3.04,12.446,.67,.059,2);
  }
  // Five tall shuttered windows with wrought-iron balconies.
  for(const x of [-5.17,-2.59,0,2.59,5.17]){
    const z=x?12.296:12.476,b=x?4.38:4.54;
    if(x)shutters(x,b,z,.506,2.066,2);
    archway(x,b,2.066,.506,z+.112,.136);
    panel(x,b-.038,z+.191,1.277,.077,.39,2);
    for(const y of [.058,.945])box(x,y+b,z+.139,1.02,.049,.064,black);
    for(let k=-3;k<4;k++){
      const u=x+k*.13;
      rod(u,b+.5,z+.139,.014,.014,.887,black);
      if(k%2===0)for(const v of [.19,.50,.81]){
        rod(u,b+v,z+.139,.028,.048,.109,black);
        ball(u,b+v-.052,z+.139,.048,black);
      }
    }
  }
  function cornice(x,y,z,w,d){
    for(let i=0;i<4;i++)panel(x,y+i*.068,z+i*.046,w+i*.11,.068,d+i*.08,2);
  }
  cornice(0,8.25,12.39,14.04,.81);
  cornice(0,8.43,12.61,3.74,1);
  for(const s of [-1,1])for(let i=0;i<15;i++)panel(s*(1.97+i*.34),8.185,12.408,.115,.141,.157,2);
  function spire(x,y,z,r,height){
    const top=[x,y+height,z];
    for(let i=0;i<4;i++){
      const at=k=>[x+r*Math.sign(cos(k*PI/2+.78)),y,z+r*Math.sign(sin(k*PI/2+.78))];
      const a=at(i),b=at(i+1);
      quad(a,b,top,top,3);
      bar(a,top,.037,.037,brass);
    }
    rod(x,y+height+.21,z,.027,.027,.56,brass);
    box(x,y+height+.30,z,.59,.058,.05,brass);
    if(x===0)arch(x,y+height+.30,z+.03,.122,.025,2,24,.122,true);
  }
  for(const s of [-1,1]){
    // Triangular pediment, paired oculi, openwork cornice and corner turrets.
    const x=6.39*s;
    quad([0,8.5,12.20],[7*s,8.5,12.20],[0,11.58,12.20],[0,11.58,12.20]);
    quad([1.67*s,10.63,12.21],[x,8.55,12.21],[x,9.22,12.21],[1.67*s,11.30,12.21]);
    for(const h of [11.45,12.02,12.11])line(1.67*s,h-.72,x,h-2.8,12.27,.11,2);
    for(let i=0;i<9;i++){
      const xx=2+i*.47,yy=11.58-xx*.44;
      arch(s*xx,yy,12.25,.16,.119,0);
      panel(s*(xx+.235),yy+.023,12.24,.149,.41,.32);
      arch(s*xx,yy,12.226,.16,-.16,4);
      panel(s*xx,yy-.076,12.22,.324,.16,.114,4);
    }
    arch(s*2.55,9.64,12.27,.20,.06,2,24,.20,true);
    arch(s*2.55,9.64,12.26,.20,-.20,4,24,.20,true);
    for(const t of [-1,1])line(s*2.55-.14,9.64-.14*t,s*2.55+.14,9.64+.14*t,12.28,.038,2);
    panel(x,9.54,12.3,.87,2.06,1);
    for(const a of [-1,1])panel(x+a*.36,9.556,12.34,.11,1.88,.174,2);
    panel(x,8.87,12.35,.92,.74,1.1);
    box(x,9.72,12.32,.39,.82,.044,black);
    arch(x,10.13,12.35,.195,-.195,4);
    archway(x,9.31,.82,.195,12.38,.084);
    cornice(x,10.49,12.38,.86,1.1);
    spire(x,10.76,11.77,.5,2.08);
  }
  // Bifora, sinos e óculo profundo sob o coruchéu (foto 067).
  panel(0,10.01,12.39,3.61,2.74,2.9);
  panel(0,8.99,12.48,3.67,.56,.25,2);
  for(const x of [-1.42,0,1.42]){
    arch(x,9,12.5,.201,-.201,4,20,.201,true);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      if(x)line(x,9,x+.204*cos(a),9+.204*sin(a),12.51,.035,2);
      else if(j%2===0)arch(.139*cos(a),9+.139*sin(a),12.51,.105,.037,2,18,.105,true);
    }
  }
  for(const x of [-.504,.504]){
    box(x,9.94,12.404,.7,1.35,.03,black);
    arch(x,10.61,12.422,.35,-.35,4);
    archway(x,9.27,1.34,.35,12.50,.115);
    box(x,10.32,12.47,.70,.065,.08,wood);
    rod(x,10.10,12.51,.028,.028,.37,bronze);
    rod(x,9.90,12.51,.104,.163,.29,bronze);
    rod(x,9.73,12.51,.163,.24,.09,brass);
    ball(x,9.657,12.51,.045,bronze);
  }
  cornice(0,11.23,12.48,3.59,3.02);
  for(let j=-14;j<=14;j++)panel(.125*j,11.16,12.528,.078,.122,.14,2);
  panel(0,12.4,12.23,3.4,1.89,3.26);
  for(const s of [-1,1])panel(1.461*s,12.41,12.294,.48,1.859,.12);
  arch(0,12.44,12.26,.452,-.452,4,40,.452,true);
  arch(0,12.44,12.31,.279,.122,2,40,.279,true);
  for(let k=0;k<40;k++){
    const x=cos(k*PI/20),y=sin(k*PI/20);
    line(x*.279,12.44+y*.279,x*.40,12.44+y*.40,12.32,.011,3);
  }
  cornice(0,13.23,12.36,3.37,3.3);
  spire(0,13.5,10.68,1.64,6.13);
  panel(0,14.88,12.111,.438,.586,.421,2);
  panel(0,14.84,12.121,.286,.344,.094,4);
  arch(0,15.012,12.121,.143,-.143,4);
  // Adro, stairs and retaining walls open along the central axis.
  panel(0,-.155,20.2,32,.30,8.5,5);
  panel(0,-.5,53,64,.25,35,6);
  for(let k=0;k<3;k++)panel(0,-.16-k*.105,20.45+k*.34,4.2,.112,.4,5);
  for(const s of [-1,1]){
    panel(s*8,-.08,20,10.76,.23,7,7);
    panel(s*8,.34,20.4,11.9,.85,.49);
    panel(s*8,.8,20.43,11.9,.084,.54,2);
    panel(s*2.53,.55,20.5,.95,1.36,.77);
    panel(s*2.53,1.25,20.54,1.03,.097,.85,2);
    for(let i=0;i<79;i++){
      const x=s*(3+10*rand()),z=13+rand()*6.3;
      for(let j=0;j<13;j++){
        const a=rand()*PI*2,h=rand()*.4+.13,r=rand()*.55;
        const tip=[x+r*cos(a),h,z+r*sin(a)];
        quad([x-.06*sin(a),0,z+.06*cos(a)],[x+.06*sin(a),0,z-.06*cos(a)],tip,tip,7);
      }
    }
  }
  // Broad stair and low ornamental beds in front of the forecourt.
  function tree(x,z,h) {
    const bark='#513725';
    const sway=rand()*.75-.35,base=-.34;
    rod(x,h*.26+base,z,h*.018,h*.038,h*.52,bark);
    for(let i=0;i<9;i++){
      const a=i*2.4,r=h*(.23+rand()*.12),tx=x+r*cos(a)+sway, tz=z+r*sin(a);
      const y=h*(.6+rand()*.25);
      bar([x,h*.35,z],[tx,y,tz],.126,.135,bark);
      for(let n=0;n<5;n++){
        const ax=tx+(rand()-.5)*h*.3,az=tz+(rand()-.5)*h*.33;
        const ay=y+h*(n*.035-.015),rr=h*(.08+.105*rand());
        ball(ax,ay,az,rr*.82,['#3a4522','#576327','#6f7933','#83914c','#96984b'][n]);
        // Irregular outer sprays break up each crown against the sky.
        for(let k=0;k<35;k++){
          const f=k*2.4,v=k/17.5-.97,m=Math.sqrt(1-v*v);
          const cx=ax+rr*m*cos(f),cz=az+rr*m*sin(f),cy=ay+rr*v;
          const w=rr*(.07+.18*rand()),mid=cz+rand()*.23;
          const tag=11+(v+.98)*.31+rand()*.36,dip=w*sin(k*3.85+n);
          quad([cx-w,cy-dip,cz],[cx+.19*w,cy+w*.63,mid],[cx+.87*w,cy+dip,cz],[cx,cy-.46*w,mid],tag);
        }
      }
    }
  }
  function casario(x,z,w,h,trim){
    const y=h-.4;
    box(x,y/2-.2,z,w,h,5.5,'#fcf0d8');
    for(const sign of [-1,1]){
      box(x,y+.49,z+sign*1.58,w+.42,.17,3.38,'#b25a36',sign*.33);
      for(let j=0;j<=w*5;j++){
        const u=x-w/2+j/5;
        bar([u,y+1.1,z],[u,y+.02,z+sign*3.19],.108,.116,j%3?'#bd623e':'#a55337');
      }
      for(let j=-1;j<=1;j++){
        const u=x+j*w*.305,zz=z+2.8*sign;
        box(u,j?1.59:1.02,zz,1.42,j?1.86:2.85,.12,trim);
        for(let k of [-1,1]){
          box(u+k*.298,j?1.59:1.03,zz+.08*sign,.51,j?1.6:2.55,.08,j?'#425357':'#6a3d26');
          if(j){
            box(u,1.59,zz+.17*sign,1.3,.054,.06,trim);
            for(const v of [1.18,2])box(u,v,zz+.161*sign,1.29,.043,.05,trim);
            box(u+k*.29,1.59,zz+.164*sign,.034,1.56,.045,trim);
            box(u,.655,zz+.15*sign,1.57,.115,.39,trim);
          }
        }
        box(u,2.57,zz+.09*sign,1.68,.11,.24,trim);
      }
    }
  }
  for(const s of [-1,1]){
    tree(10.4*s,17.3,7.92);tree(s*13,8.5,7);tree(s*15,24.3,6.1);
    tree(s*3.64,17.8,1.35);
    for(let i=0;i<4;i++){
      casario(s*(12+i*7.98),3+rand()*1.7,7.89,3.45+rand()*.52,['#285453','#6e4336','#38708e','#7a4333'][i]);
      casario(s*(4+i*7.84),43.3,7.7,3.9,['#235559','#794332','#45575f','#704327'][i]);
      tree(s*(7+i*7),37.8,6+rand()*3);
    }
    for(const x of [8.8,14.3]){
      for(const z of [21.51,33.7]){
        rod(x*s,1.44,z,.039,.081,3.7,black);
        rod(x*s,.056,z,.09,.175,.92,black);
        for(let i=-1;i<=1;i++){
          const xx=x*s+i*.41,b=3.62-Math.abs(i)*.36;
          if(i)bar([x*s,2.67,z],[xx,b-.29,z],.036,.046,black);
          rod(xx,b-.17,z,.14,.08,.15,black);
          ball(xx,b,z,.183,'#fff1cd');
          rod(xx,b+.19,z,.03,.186,.087,black);
        }
      }
    }
    for(let i=0;i<6;i++){
      const x=s*(3.41+i*1.58),z=17.38+rand()*2.1;
      for(let j=0;j<7;j++){
        const a=j*.923,xx=x+cos(a)*.43,zz=z+sin(a)*.43;
        ball(xx,.39,zz,.35+rand()*.18,'#4b5f34');
        for(let k=0;k<3;k++)ball(xx+rand()*.22,.74+rand()*.2,zz,.069,j%2?'#dd6777':'#e99764');
      }
    }
    for(let i=0;i<5;i++){
      const z=25+i*.095;
      box(s*6,.156,z,2.6,.063,.075,wood);
      box(s*6,.32+.097*i,24.98-.022*i,2.6,.074,.06,wood);
    }
    for(const xx of [-1,1]){
      for(const z of [25,25.4])box(s*6+xx,-.098,z,.085,.548,.08,black);
      box(s*6+xx,.465,24.88,.061,.615,.065,black,-.22);
    }
  }
  // Distant ridges are atmospherically faded, keeping the square framed even when turning.
  for(let k=0;k<3;k++){
    const r=53+9*k;
    const pt=i=>{
      const a=i*2*PI/240;
      return [r*cos(a),5+k*2+1.68*sin(6*a+k*1.7)+1.07*sin(a*11.5+k)+.3*cos(a*39)+.21*sin(a*81),19+r*sin(a)];
    };
    for(let i=0;i<240;i++){
      const a=pt(i),b=pt(i+1);
      quad(a,b,[b[0],-4,b[2]],[a[0],-4,a[2]],8+k);
    }
  }
  panel(0,-.49,73,136,.20,130,6);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('kind',new T.Float32BufferAttribute(surfaces,1));
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{masonry:{value:texture(60)}},
    vertexShader:`
      attribute float kind; varying vec3 p; varying float tag;
      void main(){p=position;tag=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform sampler2D masonry;
      varying vec3 p; varying float tag;
      float hash(vec2 v){
        vec3 q=fract(v.xyx*.1031); q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float pool(vec2 d){return 1./(1.+dot(d,d));}
      void main(){
        vec3 normal=abs(normalize(cross(dFdx(p),dFdy(p))));
        if(tag>10.5){
          vec3 leaves=mix(vec3(.023,.038,.016),vec3(.387,.394,.074),pow(max(0.,tag-11.),1.92));
          gl_FragColor=vec4(leaves,1.);
          #include <colorspace_fragment>
          return;
        }
        vec2 uv=normal.y>.6?p.xz:(normal.x>.6?p.zy:p.xy);
        float rough=hash(floor(uv*86.));
        vec2 g=uv*vec2(2.61,9.75);
        if(tag>2.5)g=tag<4.5?uv*vec2(3.,9.):uv*(tag<5.5?vec2(1.83,2.8):vec2(5.,6.));
        g.y+=.048*sin(3.7*g.x)+.098*rough+.081*sin(2.11*g.x+sin(g.y));
        g.x+=hash(vec2(floor(g.y),2.))*9.+sin(g.y*4.)*.038;
        g.x+=.16*sin(g.x*1.54+floor(g.y));
        vec2 f=fract(g);
        vec2 edge=min(f,1.-f);
        float joint=smoothstep(.009,.065,min(edge.x*2.,edge.y));
        float block=hash(floor(g));
        float mineral=hash(floor(uv*vec2(16.,42.)));
        float rock=(.33+.439*block+.24*rough+.17*mineral)*(.49+.51*joint)+.21*smoothstep(.79,.93,f.y);
        rock*=.96+.095*sin(g.y*33.+mineral+g.x);
        // Soft cast shadows along the masonry, lintels and the planted edges of the square.
        vec2 a=vec2(abs(p.x),p.y);
        float cavity=.19*exp(-abs(8.25-p.y)*8.)+.12*exp(-abs(a.x-1.86)*7.);
        vec3 c=vec3(.49,.353,.206)*rock;
        c=mix(c,vec3(.41,.338,.28)*rock,.48+.47*sin(block*37.));
        if(tag<1.5){
          // Rough stratified quartzite from the uncovered stone in 060.
          // Vary the bed widths, depth and reflected sky between courses.
          vec2 coord=uv;
          coord.y+=.013*sin(3.25*coord.x+.24*sin(6.*coord.y));
          vec2 st=abs(fract(coord*vec2(.245,.112))*2.-1.);
          vec3 chip=texture2D(masonry,st*vec2(.248,.71)+vec2(.612,.133)).rgb;
          vec3 band=texture2D(masonry,abs(fract(coord*vec2(.088,.474))*2.-1.)*vec2(.68,.181)+vec2(.153,.083)).rgb;
          vec3 source=mix(chip,band,.34+.24*cos(floor(coord.y*3.35)+coord.x*.72));
          float gray=dot(source,vec3(.29,.57,.14));
          // Sunlit ochre beds interrupted by cool quartz and iron-rich slabs.
          float vein=hash(floor(g)+vec2(4.1,19.65));
          float seam=smoothstep(.01,.137,edge.y+.021*sin(g.x*9.));
          vec3 quartz=mix(vec3(.278,.228,.173),vec3(.688,.548,.369),block);
          vec3 iron=mix(vec3(.29,.127,.059),vec3(.617,.332,.145),block);
          vec3 ochre=mix(vec3(.377,.218,.103),vec3(.688,.454,.237),block);
          vec3 bed=mix(ochre,quartz,smoothstep(.51,.87,vein));
          bed=mix(bed,iron,1.-smoothstep(.04,.24,vein));
          if(p.z>15.)bed=mix(iron,quartz,smoothstep(.23,.85,vein))*.65;
          float relief=(.715+.24*rough+.225*mineral)*(.66+.34*joint)*(.855+.145*seam);
          c=bed*relief*clamp(.53+gray*1.23,.52,1.6)+.119*source;
          c+=.065*vec3(1.,.775,.51)*smoothstep(.76,.97,f.y);
        }
        if(tag>1.5)c=vec3(.434,.314,.196)*(.41+.61*rock);
        if(tag>2.5)c=mix(vec3(.13,.091,.06),vec3(.287,.211,.132),block)*rock;
        if(tag>3.5)c=vec3(.018,.011,.007);
        if(tag>4.5)c=rock*vec3(.53,.395,.258);
        if(tag>5.5)c*=.62;
        if(tag>6.5)c=vec3(.146,.198,.041)*rock*(.7+normal.y);
        float shade=.38+.47*normal.z+.66*normal.y-cavity;
        if(p.z<12.6 && p.z>11.82){
          float cornice=8.25+step(a.x,1.86)*.18;
          float overhang=smoothstep(cornice-.36,cornice-.31,p.y)*step(p.y,cornice);
          float offset=a.x-1.84;
          float pier=step(0.,p.x)*step(0.,offset)*(1.-smoothstep(.21,.28,offset))*step(p.y,8.4);
          float lintel=step(0.,p.y-4.14)*step(p.y,4.38)*step(abs(a.x-5.17),.56);
          float distanceToDoor=abs(length(vec2(a.x,max(0.,a.y-3.2)))-1.315);
          shade*=1.-.54*max(pier,overhang);
          shade*=1.-.19*lintel-.34*exp(-distanceToDoor*14.);
          shade*=.55+.45*smoothstep(0.,1.22,p.y);
          shade*=1.-.46*step(.01,normal.x);
        }
        if(abs(p.z-20.4)<.2)shade*=.56+.38*smoothstep(0.,1.,p.y);
        if(p.z<11.745 && p.y<8.5)shade*=.34;
        vec2 garden=vec2(a.x-10.4,p.z-17.3);
        if(tag>4.5||p.z>=19.){
          float shadow=pool(garden*.26)+pool((garden+vec2(5.9,-1.2))*.86);
          shadow+=pool((vec2(a.x,p.z)-vec2(6.,25.))*vec2(.69,1.3));
          shade*=1.-.61*min(shadow,1.);
        }
        shade*=1.-.27*smoothstep(3.,6.9,p.x)*(1.-smoothstep(6.,8.,p.y))*(.68+.31*sin(p.x*8.+p.y*4.));
        if(tag<2.5 && p.z>11.74 && p.z<12.7){
          // The photograph shows a subdued dark facade with gold light
          // raking across the masonry from the edge of the forecourt.
          float wash=pool((a-vec2(3.18,.19))*vec2(.83,.57))+.57*pool((a-vec2(6.84,.23))*vec2(1.53,.71));
          wash+=.77*pool((a-vec2(3.85,8.67))*vec2(.76,1.35))+.69*pool((a-vec2(.1,12.34))*vec2(2.25,1.98));
          float pier=step(1.21,a.x)*step(a.x,1.94)*step(a.y,8.38);
          float jointDist=min(abs(a.x-3.62),abs(a.x-6.73));
          float recess=.25*exp(-abs(jointDist-.242)*21.)*step(a.y,8.22);
          float soffit=.38*exp(-abs(p.y-11.18)*5.)*step(a.x,1.783);
          shade*=.92-.18*pier-recess-soffit;
          c*=vec3(.91,.90,.977)+vec3(.36,.26,.15)*wash;
        }
        c*=max(.13,shade);
        if(tag>7.5)c=mix(vec3(.154,.215,.128),vec3(.55,.656,.702),(tag-8.)*.328+.054*sin(3.*p.x));
        
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `
  });
  world.add(new T.Mesh(geometry,material));
  // Fixed transom and radiating muntins above the two carved leaves.
  box(0,3.18,12.26,2.2,.115,.392,wood);
  for(let j=0;j<32;j++){
    const pt=k=>[1.07*cos(k*PI/32),3.2+1.07*sin(k*PI/32),12.437];
    bar(pt(j),pt(j+1),.075,.12,wood);
  }
  for(let i=1;i<6;i++)bar([0,3.2,12.436],[1.04*cos(i*PI/6),3.2+1.04*sin(i*PI/6),12.436],.038,.046,wood);
  const joinery=new T.MeshStandardMaterial({roughness:.72});
  joinery.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 plank;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      plank=(instanceMatrix*vec4(position,1.)).xyz;
      if(length(instanceMatrix[0].xyz)>length(instanceMatrix[1].xyz))plank.xy=plank.yx;
    `);
    s.fragmentShader='varying vec3 plank;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float ring=plank.x*184.+2.5*sin(plank.y*3.42+plank.x*7.)+.33*sin(plank.y*21.);
      float grain=.11*sin(ring)+.086*sin(ring*4.5+sin(plank.x*15.))+.061*sin(ring*9.);
      outgoingLight*=(1.+grain+.13*sin(ring*.33));
      #include <opaque_fragment>
    `);
  };
  const iron=new T.MeshStandardMaterial({color:'#b79157',roughness:.36,metalness:.47});
  const hoop=new T.TorusGeometry(.069,.011,7,22),hinges=[];
  for(const side of [-1,1]){
    const pivot=new T.Object3D();pivot.position.set(1.1*side,0,12.105);
    pivot.name='Porta da Matriz';world.add(pivot);hinges.push(pivot);
    const unit=new T.Object3D(),pieces=[];
    function tile(x,y,z,w,h,d,c){
      unit.position.set(-side*x,y,z);unit.scale.set(w,h,d);unit.updateMatrix();
      pieces.push([unit.matrix.clone(),new T.Color(c)]);
    }
    tile(.55,1.58,0,1.096,3.12,.097,'#51301d');
    for(const face of [-1,1]){
      const depth=face*.063;
      for(const x of [.062,.55,1.035])tile(x,1.57,depth,.116,3.12,.054,'#975d31');
      for(const y of [.098,.82,1.57,2.32,3.06])tile(.55,y,depth,1.086,.13,.055,'#935b35');
      for(const x of [.305,.794])for(let j=0;j<4;j++){
        const y=.456+j*.749;
        tile(x,y,face*.049,.359,.61,.009,'#512b19');
        tile(x,y,face*.055,.301,.546,.027,'#b07848');
        for(const t of [-1,1]){
          tile(x+t*.156,y,face*.068,.015,.566,.027,'#b87e48');
          tile(x,y+t*.273,face*.068,.319,.015,.027,'#c18c56');
          tile(x+t*.182,y,face*.084,.012,.617,.016,'#71422b');
          tile(x,y+t*.304,face*.084,.36,.012,.016,'#663824');
        }
      }
      for(const y of [.11,.82,1.57,2.32,3.06]){
        tile(.052,y,.094*face,.053,.053,.009,'#453326');
        tile(.208,y,.095*face,.299,.037,.009,'#392b21');
        for(const x of [.098,.286])tile(x,y,face*.105,.016,.019,.015,brass);
      }
      tile(.972,1.397,face*.098,.095,.243,.021,'#4c321f');
      tile(.972,1.424,face*.12,.051,.058,.041,brass);
      const handle=new T.Mesh(hoop,iron);handle.position.set(-side*.972,1.353,face*.141);pivot.add(handle);
    }
    const leaf=new T.InstancedMesh(new T.BoxGeometry(),joinery,pieces.length);
    pieces.forEach(([m,c],i)=>{leaf.setMatrixAt(i,m);leaf.setColorAt(i,c)});
    pivot.add(leaf);
    for(const y of [.37,1.59,2.88])rod(side*1.088,y,12.104,.033,.033,.195,bronze);
  }
  // The sky dome is camera-relative and only visible on the outdoor leg.
  const clock={value:0},haze={value:1};
  const sky=new T.Mesh(new T.SphereGeometry(88,32,20),new T.ShaderMaterial({
    side:T.DoubleSide,depthWrite:false,uniforms:{clock},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader:`
      varying vec3 dir;uniform float clock;
      float random2(vec2 v){return fract(sin(dot(v,vec2(31.754,131.55)))*8723.84);}
      float noise(vec2 p){
        vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
        return mix(mix(random2(i),random2(i+vec2(1.,0.)),f.x),mix(random2(i+vec2(0.,1.)),random2(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(dir);
        vec2 p=d.xz/(.21+max(.01,d.y))*3.5+vec2(clock*.012,0.);
        float clouds=noise(p)*.51+.25*noise(p*2.1)+.16*noise(p*4.6)+.08*noise(p*9.);
        vec3 c=mix(vec3(1.,.847,.592),vec3(.127,.393,.684),smoothstep(-.08,.76,d.y));
        c=mix(c,vec3(1.,.908,.747),.83*smoothstep(.52,.75,clouds));
        float r=distance(d,normalize(vec3(-.67,.73,-1.)));
        c+=vec3(1.,.78,.43)*(.36*exp(-5.2*r)+.91*exp(-30.*r)+.95*(1.-smoothstep(.018,.023,r)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-3;world.add(sky);
  // Warm optical scattering, with soft gaps where the canopy catches the sun.
  const rays=new T.Mesh(new T.PlaneGeometry(46,28),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock,haze},
    vertexShader:`
      varying vec3 dir;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);dir=p.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 dir;uniform float clock,haze;
      void main(){
        vec2 v=dir.xy/max(.01,-dir.z)-vec2(-.67,.73);
        float d=length(v),theta=atan(v.x,-v.y+.0001);
        float g=theta+.008*sin(theta*5.+clock*.37);
        float streaks=.33+.25*cos(31.*g)+.17*sin(81.*g)+.12*sin(127.*g)+.077*cos(208.*g);
        float field=smoothstep(-.1,.2,theta)*(1.-smoothstep(1.19,1.6,theta));
        float shafts=max(.0,streaks)*field*exp(-1.62*d)*.66;
        float a=(shafts+.51*exp(-d*6.62)+.09*exp(-d*1.6))*haze;
        gl_FragColor=vec4(1.,.845,.553,a);
      }`
  }));
  rays.position.set(0,9,16.2);rays.renderOrder=10;world.add(rays);
  return (open,t,zCamera)=>{
    hinges[0].rotation.y=open*PI*.5;
    hinges[1].rotation.y=-open*PI*.5;
    clock.value=t;
    sky.visible=zCamera>11.68;
    haze.value=Math.min(1,Math.max(0,(zCamera-16.3)/6));
    rays.visible=haze.value>0;
  };
}
