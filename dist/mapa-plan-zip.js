// ZIP clásico, sin compresión. La misma función se usa en la compilación y en el navegador.
export function zipPlan(files, base) {
 const limit=0xffffffff, flags=0x800; // Nombres en UTF-8
 const encoder=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
 const paths=new Set(), directories=new Set(), entries=[];
 const invalid=()=>{throw new Error('El paquete de Atlas está dañado o tiene otro formato.')};
 const checkCount=count=>{
  if(count>=0xffff)throw new RangeError('Demasiados archivos para un ZIP clásico.');
 };
 if(!Array.isArray(files))throw new TypeError('Se necesita una lista de archivos.');
 checkCount(files.length);
 let size=0, directorySize=0, oldDirectory=0, oldEnd=0;
 function add(path,bytes){
  if(!(bytes instanceof Uint8Array))throw new TypeError('El archivo debe contener bytes.');
  if(typeof path!=='string'||!path.startsWith('Atlas-Plan/')||/[\\:\x00-\x1f\x7f<>"|?*]/u.test(path))
   throw new Error('Ruta de archivo inválida.');
  if(path.length>65535||bytes.length>=limit)throw new RangeError('Archivo fuera de los límites del ZIP.');
  const name=encoder.encode(path);
  if(name.length>65535)throw new RangeError('Nombre de archivo demasiado largo.');
  if(decoder.decode(name)!==path)throw new Error('El nombre de archivo no es UTF-8 válido.');
  const key=path.normalize('NFC').toLowerCase();
  const parts=key.split('/');
  let prefix='';
  for(let i=0;i<parts.length;i++){
   const part=parts[i];
   if(!part||/[. ]$/.test(part)||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/.test(part))
    throw new Error('Ruta de archivo inválida.');
   prefix+= (i?'/':'')+part;
   if(paths.has(prefix))throw new Error('Ruta duplicada en el paquete.');
   if(i<parts.length-1)directories.add(prefix);
  }
  if(directories.has(key))throw new Error('La ruta de archivo ya es una carpeta.');
  paths.add(key);
  entries.push({name,bytes,offset:size,mode:/\.(?:command|sh)$/i.test(path)?0o100755:0o100644});
  size+=30+name.length+bytes.length;
  directorySize+=46+name.length;
  if(size+directorySize+22>=limit)throw new RangeError('El paquete supera el tamaño de un ZIP clásico.');
 }

 // Solo se admiten paquetes producidos por esta función. Leemos vistas de los datos
 // existentes sin descomprimirlos ni duplicarlos en memoria.
 if(base!==undefined){
  if(!(base instanceof Uint8Array)||base.length<22||base.length>=limit)invalid();
  const view=new DataView(base.buffer,base.byteOffset,base.length);
  oldEnd=base.length-22;
  const count=view.getUint16(oldEnd+10,true);
  oldDirectory=view.getUint32(oldEnd+16,true);
  if(view.getUint32(oldEnd,true)!==0x06054b50||view.getUint32(oldEnd+4,true)!==0||
     view.getUint16(oldEnd+8,true)!==count||view.getUint16(oldEnd+20,true)!==0||
     oldDirectory+view.getUint32(oldEnd+12,true)!==oldEnd)invalid();
  checkCount(count+files.length);
  for(let i=0;i<count;i++){
   if(size+30>oldDirectory)invalid();
   const start=size+30+view.getUint16(size+26,true);
   const end=start+view.getUint32(size+18,true);
   if(end>oldDirectory)invalid();
   add(decoder.decode(base.subarray(size+30,start)),base.subarray(start,end));
  }
  if(size!==oldDirectory||size+directorySize!==oldEnd)invalid();
 }
 for(const entry of files){
  if(!Array.isArray(entry)||entry.length!==2)throw new TypeError('Entrada de archivo inválida.');
  add(entry[0],entry[1]);
 }

 const out=new Uint8Array(size+directorySize+22), view=new DataView(out.buffer);
 const u16=(offset,n)=>view.setUint16(offset,n,true);
 const u32=(offset,n)=>view.setUint32(offset,n,true);
 const table=new Uint32Array(256);
 for(let i=0;i<table.length;i++){
  let crc=i;
  for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  table[i]=crc;
 }
 let central=size;
 for(const {name,bytes,offset,mode} of entries){
  let crc=limit;
  for(let i=0;i<bytes.length;i++)crc=(crc>>>8)^table[(crc^bytes[i])&255];
  u32(offset,0x04034b50);
  u16(offset+4,20);
  u16(offset+6,flags);
  u16(offset+12,0x21); // Fecha DOS fija, 1 de enero de 1980
  u32(offset+14,crc^limit);
  u32(offset+18,bytes.length);
  u32(offset+22,bytes.length);
  u16(offset+26,name.length);
  out.set(name,offset+30);
  out.set(bytes,offset+30+name.length);

  u32(central,0x02014b50);
  u16(central+4,0x0314); // Creado en Unix
  out.set(out.subarray(offset+4,offset+30),central+6);
  u32(central+38,mode*65536);
  u32(central+42,offset);
  out.set(name,central+46);
  central+=46+name.length;
 }
 if(base!==undefined){
  // Las cabeceras originales y el índice regenerado deben coincidir, incluido
  // el CRC de cada recurso. Esto rechaza rutas alteradas y enlaces simbólicos.
  for(let i=0;i<oldDirectory;i++)if(base[i]!==out[i])invalid();
  for(let i=oldDirectory;i<oldEnd;i++)if(base[i]!==out[size+i-oldDirectory])invalid();
 }
 u32(central,0x06054b50);
 u16(central+8,entries.length);
 u16(central+10,entries.length);
 u32(central+12,directorySize);
 u32(central+16,size);
 return out;
}
