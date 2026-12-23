// The front hall's right wall faces -X. Texture coordinates use the
// 544 × 408 reference view of photo 061, with each corner set independently.
function avisosMatriz(T,world,draw){
 const tex=new T.TextureLoader().load(window.fotoAvisos,draw);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const print=new T.MeshBasicMaterial({map:tex,color:0xfbf3e8});
 const pieces=new T.Group();pieces.name='Memória da paróquia';world.add(pieces);
 const timber=new T.MeshStandardMaterial({color:0x763b22,roughness:.78});
 const metal=new T.MeshStandardMaterial({color:0xb99e81,metalness:.39,roughness:.58});
 const block=new T.BoxGeometry(),bolt=new T.SphereGeometry(.009,7,5);
 function solid(x,y,z,d,h,w,material){
   const part=new T.Mesh(block,material);
   part.position.set(x,y,z);part.scale.set(d,h,w);pieces.add(part);
 }
 function page(x,y,z,w,h,uv){
   const g=new T.PlaneGeometry(w,h);
   const corners=g.getAttribute('uv');
   for(let j=0;j<4;j++)corners.setXY(j,uv[j*2]/544,1-uv[j*2+1]/408);
   const face=new T.Mesh(g,print);
   face.rotation.y=-Math.PI/2;face.position.set(x,y,z);pieces.add(face);
 }
 function plaque(y,z,w,h,uv){
   solid(1.364,y,z,.042,h+.008,w+.008,metal);
   page(1.341,y,z,w,h,uv);
   for(const a of [-1,1])for(const b of [-1,1]){
     const rivet=new T.Mesh(bolt,metal);rivet.position.set(1.34,y+a*(h/2-.017),z+b*(w/2-.017));pieces.add(rivet);
   }
 }
 plaque(1.83,8.82,.59,.425,[87,117,236,104,89,210,238,212]);
 plaque(1.28,8.82,.485,.39,[105,258,222,257,105,352,223,360]);
 solid(1.35,1.59,9.935,.083,.714,1.20,timber);
 for(const s of [-1,1]){
   solid(1.295,1.59+s*.332,9.935,.04,.052,1.21,timber);
   solid(1.295,1.59,9.935+s*.58,.04,.705,.052,timber);
 }
 solid(1.295,1.59,9.935,.04,.705,.046,timber);
 page(1.305,1.59,9.645,.55,.62,[321,132,526,122,324,296,523,313]);
 const second=new T.Mesh(new T.PlaneGeometry(.55,.62),new T.MeshBasicMaterial({color:0x93172a}));
 second.rotation.y=-Math.PI/2;second.position.set(1.305,1.59,10.225);pieces.add(second);
 // Small parish print pinned to the right leaf of the notice case.
 const parish=new T.TextureLoader().load(window.fotoFachada,draw);
 parish.colorSpace=T.SRGBColorSpace;
 const printCard=new T.Mesh(new T.PlaneGeometry(.202,.26),new T.MeshBasicMaterial({map:parish}));
 printCard.rotation.y=-Math.PI/2;printCard.position.set(1.297,1.63,10.31);pieces.add(printCard);
 solid(1.302,1.63,10.31,.005,.287,.232,new T.MeshBasicMaterial({color:0xfff5db}));
 const lock=new T.Mesh(bolt,metal);lock.scale.setScalar(2);lock.position.set(1.268,1.59,9.935);pieces.add(lock);
}
