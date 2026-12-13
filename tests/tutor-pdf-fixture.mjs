// Los ensayos del controlador pasan por el mismo índice local que una
// consulta real. Los pasajes son sintéticos y se limitan a cada escenario.
export function conPDF(...pages){
 const doc={id:'apunte-prueba',title:'Apunte de prueba',pages};
 return {docs:()=>[doc],conectado:()=>true};
}

export function conCita(texto,datos){
 const cita=datos.extracto.trim().split(/\s+/).slice(0,35).join(' ');
 if(!datos.fuente?.pagina||cita.length<16||cita.split(' ').length<4)throw Error('Falta un pasaje de prueba para la respuesta simulada.');
 return 'CITA='+JSON.stringify([cita])+'\n'+texto;
}
