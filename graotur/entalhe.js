// Wood, recessed panel and painted relief are solid meshes with vertex
// colours. The two batches share one material and require no image upload.
function carveWelcome(T,home){
  const {sin,cos,PI,exp}=Math;
  const finish=new T.MeshPhongMaterial({vertexColors:true,specular:0x271909,shininess:15});
  const wood=[],tone=[],faces=[];
  const nx=80,ny=128;
  const row=nx+1;
  // Narrow bands follow the two knots. The outer lip is raised and bevelled.
  for(let j=0;j<=ny;j++){
    const t=2*j/ny-1;
    for(let i=0;i<=nx;i++){
      const u=i/nx;
      let x=9.93*(u-.5);
      const v=Math.abs(t),edge=v**7;
      const split=Math.max(0,1-Math.abs(j-84)/2);
      x+=.019*sin(t*7)*(2*u-1)+.19*split*(1-u)**14-.12*Math.max(0,1-Math.abs(j-38)/2)*u**18;
      const grain=t*1.29;
      const knot=exp(-((x-2.43)**2*3.4+(grain+.6)**2*39))+exp(-((x+3.15)**2*2.5+(grain-.72)**2*35));
      const ripple=.024*sin(3*x+grain*4)+.013*cos(x*5-3*grain);
      const y=grain+ripple+.055*knot*sin(grain*10)+edge*(.036*sin(1.8*x+t)+.024*sin(i*11+t)+.013*cos(i*3));
      const rim=Math.max((v-.793)*1.29+.047*sin(x*4+3*t)+.019*cos(x*8),Math.abs(x)-4.79);
      const lip=Math.min(1,Math.max(0,rim/.047));
      const bevel=Math.max(0,1-Math.min(j,ny-j,i,nx-i));
      const line=.47*sin(j*1.47+x*.38)+.28*sin(2.86*j+x*.91)+.19*cos(j*7.1-x*.47);
      const z=.026+.036*lip-.025*bevel+.006*line+.011*sin(1.18*x+t)-.009*knot;
      const tint=(1+.22*line+.06*sin(17*x+j*3.46)-.38*knot)*(1+.77*lip-.35*bevel);
      wood.push(x,y,z);tone.push(.082*tint,.026*tint,.010*tint);
      const k=j*row+i;
      if(i&&j)faces.push(k-row-1,k-row,k,k-row-1,k,k-1);
    }
  }
  // Duplicate the perimeter to keep the grain normals off the end cuts.
  const border=[];
  for(let i=0;i<nx;i++)border.push(i);
  for(let j=0;j<ny;j++)border.push(j*row+nx);
  for(let i=nx;i>0;i--)border.push(ny*row+i);
  for(let j=ny;j>0;j--)border.push(j*row);
  const start=wood.length/3;
  border.forEach((idx,i)=>{
    const [x,y,z]=wood.slice(idx*3,idx*3+3);
    wood.push(x,y,z,x*.997,y*.985,-.27);
    tone.push(.146,.049,.015,.063,.018,.005);
    const a=start+2*i,b=start+2*((i+1)%border.length);
    faces.push(a,a+1,b,b,a+1,b+1);
  });
  const body=new T.BufferGeometry();
  body.setAttribute('position',new T.Float32BufferAttribute(wood,3));
  body.setAttribute('color',new T.Float32BufferAttribute(tone,3));
  body.setIndex(faces);body.computeVertexNormals();
  home.add(new T.Mesh(body,finish));

  // Stroke outlines in the 772 x 158 coordinates of the supplied mark.
  const xyz=[],rgb=[],scale=9.12/772;
  const shape=pts=>{
    const path=new T.Shape();
    pts.forEach(([x,y],i)=>path[i?'lineTo':'moveTo'](x,-y));
    path.closePath();return path;
  };
  function carve(path,color,depth=7,offset=0,bevel=1.12){
    const g=new T.ExtrudeGeometry(path,{depth,bevelThickness:1.35,bevelSize:bevel,bevelSegments:1,curveSegments:12});
    const p=g.attributes.position,paint=new T.Color(color);
    const end=g.groups[0].count;
    for(let i=0;i<p.count;i++){
      const light=i<end?1:.6;
      xyz.push((p.getX(i)-386)*scale,(p.getY(i)+77)*scale,.012+(p.getZ(i)+offset)*scale);
      rgb.push(paint.r*light,paint.g*light,paint.b*light);
    }
    g.dispose();
  }
  function arc(x,y,r,from,to){
    const n=Math.ceil(Math.abs(to-from)*7);
    return Array.from({length:n+1},(_,i)=>{
      const a=from+(to-from)*i/n;
      return [x+r*cos(a),y+r*sin(a)];
    });
  }
  function band(x,y,r,a,b,color){
    carve(shape([...arc(x,y,r+7,a,b),...arc(x,y,r-7,b,a)]),color);
  }
  function bar(x,y,X,Y,color){
    const n=7/Math.hypot(X-x,Y-y),a=(Y-y)*n,b=(x-X)*n;
    carve(shape([[x+a,y+b],[X+a,Y+b],[X-a,Y-b],[x-a,y-b]]),color,7.25);
  }
  function circle(x,color){
    const path=shape(arc(x,83,53,0,2*PI).slice(0,-1));
    path.holes.push(shape(arc(x,83,39,2*PI,0).slice(0,-1)));
    carve(path,color);
  }
  function R(x,color){
    band(x+45,83,45,PI,2*PI+.72,color);
    bar(x,83,x,131,color);bar(x+46,80,x+89,128,color);
  }
  const red=0xf8806e,gold=0xffda3d;
  band(60.78,76.63,46,-.28,.19-2*PI,red);
  bar(60,85,105,85,red);
  R(125,0x83b6fc);
  circle(275,gold);bar(321,82,321,131,gold);bar(252,18,299,18,gold);
  circle(384,0x88c779);
  band(611,82.61,46,-1.,PI+1.,0x80ddff);
  R(659,0xff9948);
  const dark=0x352525;
  carve(shape([[501,8],[517,8],[517,22],[556,41],[513,140],[505,140],[462,41],[501,22]]),dark);
  carve(shape([[505,11],[513,11],[513,24],[551,43],[510,136],[507,136],[467,43],[505,24]]),0xd9cfb7,2,7,.35);
  const crown=new T.Shape();crown.moveTo(452,-45);
  crown.quadraticCurveTo(509,11,565,-45);crown.closePath();
  carve(crown,dark,4,8);
  const cap=new T.Shape();cap.moveTo(460,-42);
  cap.quadraticCurveTo(509,1,557,-42);cap.lineTo(509,-21);cap.closePath();
  carve(cap,0xffebc8,2,12,.48);
  carve(shape([[473,42],[509,27],[547,42]]),0xeddcbc,2,12,.35);
  const seal=new T.Shape();
  seal.moveTo(465,-74);seal.quadraticCurveTo(508,-8,553,-74);seal.lineTo(544,-82);
  seal.quadraticCurveTo(534,-63,516,-58);seal.lineTo(516,-129);seal.lineTo(502,-129);
  seal.lineTo(502,-58);seal.quadraticCurveTo(485,-61,473,-82);seal.closePath();
  carve(seal,0x493935,5,10,1.5);
  const relief=new T.BufferGeometry();
  relief.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  relief.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  relief.computeVertexNormals();
  home.add(new T.Mesh(relief,finish));
}
