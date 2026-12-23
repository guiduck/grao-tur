// Vale do Gongo. Pigments are assigned in world space so they stay with the
// land and the foliage throughout the travelling shot.
function vinhedo({T,world,cam,canvas,mobile,rand,between,particles}){
  world.background=new T.Color(getComputedStyle(document.documentElement).getPropertyValue('--paper').trim());
  const batch=()=>({points:[],rgb:[],sizes:[],kinds:[]});
  const terrain=batch(),vines=batch();
  const soil=0,wood=1,berry=2,foliage=3;
  const {sin,cos,abs,max,min}=Math;
  const tint=list=>list.split(' ').map(s=>new T.Color('#'+s));
  const leaf=tint('84932e b4bd38 a6af36 99ae24 c7cf57 b2c565 78883b 89982e');
  const gold=tint('f6f897 ffffb9 f6ec97 edee79 e2e779 faf9af eff191 d2d858');
  const fruit=tint('6e2846 a22b4d da4261 b52a4a cd3861 8c3553 b12a55');
  const clay=tint('f8c589 ffdfae f5c19c f8d298 d99365 f9b685 ffeba5 f3a974');
  const grass=tint('b7b83e d4c94b e6df70 afb947 c9c653 f9ea85');
  const bark=tint('ab6740 995b38 b76b36 8d492a cf8751');
  const pick=p=>p[Math.floor(rand()*p.length)];
  const density=mobile?.58:1;
  function dot(x,y,z,r,c,k=1,kind=foliage){
    const {points,rgb,sizes,kinds}=kind===soil?terrain:vines;
    // Pack local stem height into the fractional part for the wind shader.
    kinds.push(kind===wood?kind+.1*max(0,y-base(x,z)):kind);
    points.push(x,y,z);
    sizes.push(r);
    rgb.push(c.r*k,c.g*k,c.b*k);
  }
  const lane=3.03,entry=3.85;
  // A shallow convex climb with a higher shoulder on the right. Vines,
  // ground and camera all sample this surface in world metres.
  function base(x,z){
    const uphill=max(0,6-z);
    const shoulder=T.MathUtils.smoothstep(uphill,3,43);
    return uphill*(.027+.00175*uphill)
      +shoulder*(.0062*x*x+.061*x+.43*sin(.24*x+.13*z)+.57*sin(.11*x-.12*z))
      +.06*sin(z*.46+x*.35)+.032*cos(z*.87+x*.88);
  }
  // Alternate the exposed, dusty tractor tracks with strips of grass. Use
  // more, smaller dots inside the two nearest lanes to reveal fine detail.
  function ground(n,span,r){
    for(let i=0;i<n*density;i++){
      const x=between(-span,span),z=between(-46.5,10);
      const d=x-lane*Math.round(x/lane);
      const edge=abs(d)/lane;
      const mottling=sin(x*6+sin(4*z))+cos(z*2.42+x*3.1)+sin(z*7.3);
      const turf=edge<.098+.036*mottling||edge>.377+.035*mottling;
      const shade=T.MathUtils.smoothstep(abs(d-.23+.09*sin(z*3)),.68,1.36);
      const light=(1.1+.11*mottling+.12*cos(6*x-z))*(z<entry?1-.57*shade:1)*between(.86,1.14);
      dot(x,base(x,z)+rand()*.042+(turf?.033:0),z,between(.49,1.08)*r,pick(turf?grass:clay),light,soil);
    }
  }
  ground(28000,16,.15);
  ground(41000,5,.097);
  ground(45000,2.4,.056);
  function stroke(x,y,z,dx,dy,dz,steps,r){
    for(let k=0;k<steps;k++){
      const q=k/steps;
      dot(x+dx*q,y+dy*q,z+dz*q,r*between(.8,1.16),pick(bark),between(.79,1.17),wood);
    }
  }
  function grapes(x,y,z,scale){
    const bend=between(-.048,.048);
    stroke(x,y,z,bend,.29,.02,10,.017);
    for(let i=0;i<27;i++){
      const a=i*2.4,h=i/27,r=(.079-.066*h)*scale;
      const light=(1-.25*h+.17*cos(a))*(.7+rand()*.75);
      dot(x+cos(a)*r+bend*h,y-h*.276*scale,z+sin(a)*r,.034*scale*between(.72,1.09),pick(fruit),light,berry);
    }
  }
  for(let row=-5;row<5;row++){
    const center=(row+.5)*lane,near=abs(center)<2,rate=near?1:abs(center)<5?.6:.28;
    for(let j=0;j<32;j++){
      const z=entry-j*1.56-abs(center)*.06;
      const x=center+.04*sin(z*.79+center),b=base(x,z);
      const unripe=rand(),height=between(1.91,2.21)+.134*sin(z*.81+center);
      // Gnarled stem, forked arms and trellis post.
      const lean=between(-.15,.15);
      stroke(x,b,z,lean,.68,-.17,18,.054);
      for(const s of [-1,1])stroke(x+lean,b+.66,z-.17,-lean,.51,.72*s,20,.032);
      if(j%3===0)stroke(x-.148,b,z-.03,.02,height-.21,.01,42,.048);
      for(let k=0;k<(near?6:2)*density;k++){
        const s=k%2===0?-1:1;
        const gx=x+s*between(.28,.43),gy=between(.65,1.09)+b,gz=z+between(-.67,.63);
        grapes(gx,gy,gz,between(.76,1.27));
        stroke(gx,gy+.25,gz,x-gx,.085,0,12,.022);
        for(let l=0;l<15;l++){
          dot(gx+between(-.155,.155),gy+between(.15,.46),gz+between(-.12,.12),between(.035,.093),pick(leaf));
        }
      }
      // Bunch the brush marks into irregular shoots. Strong backlight on
      // their top leaves bleeds to citron instead of a solid wall of green.
      for(let k=0;k<15;k++){
        const dz=between(-.78,.78),dx=between(-.24,.24);
        const cy=between(.79,height)+.064*sin(dz*6);
        const width=between(.19,.34),reach=between(.2,.41);
        const sunny=between(.76,1.33);
        for(let i=0;i<61*density*rate;i++){
          const u=between(-1,1),v=between(-1,1),w=between(-1,1);
          if(u*u+v*v+w*w>1)continue;
          const px=x+dx+width*u,py=cy+reach*v,pz=z+dz+w*.41;
          const scatter=rand();
          const r=(.024+.102*scatter*scatter)*(near?1:1.32);
          const incidence=min(1,max(0,(py-.62)*.61+.14*u+.16*v-.11*sin(pz*3+px*4)));
          const paint=rand()<incidence*incidence+.085*unripe?gold:leaf;
          dot(px,b+py,pz,r,pick(paint),(.51+.69*incidence)*sunny*between(.77,1.23));
        }
      }
    }
  }
  // The last vines and the two flanks read as broken strokes at this
  // distance. They extend the field without duplicating full grape clusters.
  for(let row=-13;row<13;row++){
    const x=(row+.5)*lane;
    const end=-60+4*sin(x*.21);
    for(let z=abs(x)<16?-46:0;z>end;z+=-1.36){
      const y=base(x,z);
      for(let i=0;i<12*density;i++){
        const h=between(.6,2.04);
        dot(x+between(-.46,.46),y+h,z+between(-.75,.75),between(.13,.44),
          pick(h>1.62?gold:leaf),.44+.33*h);
      }
      for(let i=0;i<9*density;i++){
        const gx=x+between(-1.52,1.52),gz=z+between(-.8,.8);
        const r=between(.32,.66);
        dot(gx,base(gx,gz),gz,r,pick(abs(x-gx)<.6?grass:clay),1,soil);
      }
    }
  }
  // Two draws. The soil is a translucent wash behind opaque vines, so
  // overlapping brush marks blend without blurring individual berries.
  const u={clock:{value:0},pixel:{value:1},portrait:{value:0},reveal:{value:0},paper:{value:world.background}};
  function paint({points,rgb,sizes,kinds},wash){
    const mat=new T.ShaderMaterial({
      transparent:wash,depthWrite:!wash,uniforms:u,
      defines:wash?{GROUND:1}:{},
      vertexShader:`
        attribute vec3 ink;
        attribute float radius,kind;
        uniform float clock,pixel,portrait,reveal;
        uniform vec3 paper;
        varying vec3 pigment;
        varying float opacity;
        void main(){
          vec4 v=modelViewMatrix*vec4(position,1.);
          vec4 clip=projectionMatrix*v;
          vec2 q=clip.xy/max(.01,clip.w);
          float seed=fract(dot(position,vec3(13.18,7.41,28.4))+radius*63.);
          vec2 edge=abs(q+vec2(0.,.1));
          edge.y*=mix(1.1,1.33,portrait);
          float d=length(edge*sqrt(edge));
          float rim=smoothstep(.22,1.03,d+.10*(seed-.5));
          float depth=max(.12,-v.z);
          float delay=.26*min(1.,d)+.35*seed;
          float growth=smoothstep(delay,delay+.39,reveal);
          float size=radius*pixel/depth;
          float air=max(.78*smoothstep(5.,58.,depth),smoothstep(46.,61.,-position.z));
          #ifdef GROUND
            size*=1.24;
            opacity=mix(.67,.96,rim);
          #else
            // Twigs bend with the vine. The tiny eddies at the perimeter
            // only affect leaves and wood, leaving the grapes together.
            float height=kind<2.?10.*fract(kind):1.7;
            float bend=smoothstep(.03,1.95,height);
            float gust=sin(clock*1.05+position.z*1.22+position.x*.63);
            float phase=6.283*seed+position.z*1.4;
            float flutter=kind==2.?0.:rim*(kind<2.?.56:1.);
            vec2 drift=vec2(sin(clock*1.31+phase),cos(clock*1.65+phase));
            clip.x+=bend*(.014+.027*rim)*gust*projectionMatrix[0][0];
            clip.xy+=flutter*drift*min(.016*clip.w,.063)*smoothstep(.01,.45,height);
            size*=1.+flutter*.19*drift.y;
            opacity=1.;
          #endif
          float diameter=mix(size,min(size,6.+6.*seed),rim)*(1.-rim)*growth;
          gl_PointSize=clamp(diameter,1.,68.);
          opacity*=smoothstep(.08,1.,diameter);
          pigment=mix(ink,paper,min(1.,air+.16*rim+.42*(1.-growth)+.065*step(2.5,kind)));
          gl_Position=clip;
          if(diameter<.09 || clip.w<=0.)gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader:`
        varying vec3 pigment;
        varying float opacity;
        void main(){
          vec2 uv=gl_PointCoord*2.-1.;
          float r2=dot(uv,uv);
          if(r2>1.)discard;
          #ifdef GROUND
            float alpha=opacity*(1.-smoothstep(.24,1.,r2));
          #else
            if(opacity<.06)discard;
            float alpha=1.;
          #endif
          gl_FragColor=vec4(pigment,alpha);
          #include <colorspace_fragment>
        }`
    });
    particles(points,rgb,sizes,mat).geometry.setAttribute('kind',new T.Float32BufferAttribute(kinds,1));
  }
  paint(terrain,true);
  paint(vines,false);
  // Prime the shader once, then let the atlas use the GPU during the zoom.
  let primed=false;
  let start;
  return (p,x,y,t)=>{
    const portrait=cam.aspect<.85;
    const now=performance.now();
    if(start===undefined&&!canvas.closest('.preparing'))start=now;
    const elapsed=reduced.matches?6:(now-(start??now))*.001;
    const descent=1-T.MathUtils.smoothstep(elapsed,1.85,4.12);
    u.reveal.value=T.MathUtils.clamp((elapsed-1.92)/2.18,0,1);
    world.visible=!primed||u.reveal.value>0;
    primed=true;
    const cx=.153*sin(4*p)+.083*cos(p*2),cz=8-20*p+(portrait?1.3:-.39)+1.72*descent;
    cam.position.set(cx,1.48+.046*sin(p*7)+base(cx,cz)+.36*descent,cz);
    cam.rotation.set(.047+.020*p+y-.037*descent,x*(portrait?.56:1)+.007*sin(t*.32),0,'YXZ');
    u.clock.value=t;
    u.pixel.value=canvas.height*(mobile?1.41:1.24);
    u.portrait.value=portrait?1:0;
  };
}
