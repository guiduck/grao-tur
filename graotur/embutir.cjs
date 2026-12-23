// Chrome disallows sampling file:// textures in WebGL. Use a lazy, local copy.
const fs=require('node:fs');
const data={};
for(const key of ['003','037','043','042','013','030','001','024','022','023','028','036','039','060']){
  data[+key]='data:image/jpeg;base64,'+fs.readFileSync(__dirname+'/album/'+key+'.jpg').toString('base64');
}
fs.writeFileSync(__dirname+'/texturas.js','window.matrizFotos='+JSON.stringify(data)+';');
