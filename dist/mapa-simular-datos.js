// Un caso cambia una condición por vez. La escena aporta contexto y la ruta
// resume el mecanismo concreto, incluso si se prueba una opción incorrecta.
function caso(clave,entrada,pista,medio,salida,escena,correcta,razon,matices={}){
 return {clave,entrada,pista,medio,salida,escena,correcta,razon,matices};
}
export const sistemas={
 chagas:[
  {
   nombre:'Diagnóstico',variable:'Cambiá la fase',pregunta:'¿Qué estrategia elegirías?',
   opciones:['Búsqueda directa en sangre','Usar dos serologías distintas','Estudio neonatal y seguimiento'],
   contraste:['Con pocos parásitos circulantes, un directo negativo puede pasar por alto la infección.','La respuesta de anticuerpos depende del momento de la infección.','El seguimiento neonatal responde a la transferencia de IgG materna.'],
   casos:[
    caso('aguda','Aguda','Infección reciente con abundantes parásitos en sangre.','Parasitemia alta','Método directo',2,0,
     'En la fase aguda es más fácil encontrar al parásito circulante con un método directo, como Strout.',{1:'Al inicio, los anticuerpos todavía pueden ser indetectables.'}),
    caso('cronica','Crónica','Pasaron años desde la infección. La parasitemia es baja e intermitente.','Pocos parásitos en sangre','Dos serologías',2,1,
     'Se buscan anticuerpos por dos técnicas distintas, como ELISA y HAI. Si discrepan, se usa una tercera.'),
    caso('bebe','Recién nacido','La madre tiene Chagas. La IgG del bebé es positiva al nacer.','IgG de origen incierto','Estudio y seguimiento',3,2,
     'La IgG materna cruza la placenta. Se usa micrométodo o PCR validada. Si da negativo, corresponden dos serologías desde los 10 meses.',{0:'Es un primer paso válido, pero un negativo aislado no alcanza.',1:'Dos pruebas de IgG al nacer también pueden detectar anticuerpos maternos.'})
   ]
  },{
   nombre:'Formas',variable:'Cambiá el lugar',pregunta:'¿Qué forma encaja en ese lugar?',
   opciones:['Tripomastigota','Amastigota','Epimastigota'],
   contraste:['El tripomastigota circula en sangre y no se divide allí.','El amastigota se multiplica dentro de células del mamífero.','El epimastigota se multiplica en el intestino del vector.'],
   casos:[
    caso('celula','Célula humana','Una célula del huésped ya fue invadida. El parásito se multiplica dentro de ella.','División intracelular','Amastigota',1,1,
     'El amastigota se divide en el citoplasma. Antes de salir a la sangre se diferencia en tripomastigota.'),
    caso('sangre','Sangre humana','El parásito acaba de salir de la célula y viaja hacia otros tejidos.','Diseminación','Tripomastigota',1,0,
     'El tripomastigota sanguíneo circula sin dividirse. Puede invadir otra célula o pasar a una vinchuca durante la alimentación.'),
    caso('vector','Vinchuca','El parásito se multiplica en el intestino de la vinchuca.','División en el vector','Epimastigota',0,2,
     'El epimastigota se divide en el vector. Después se diferencia en tripomastigota metacíclico, que sale en las heces.')
   ]
  },{
   nombre:'Transmisión',variable:'Cambiá el sitio de contacto',pregunta:'¿Por dónde podrían entrar los parásitos?',
   opciones:['Por la lesión en la piel','Por la mucosa expuesta','Falta una puerta de entrada'],
   contraste:['Esta vía requiere una lesión en la piel.','La entrada por mucosa requiere contacto con una superficie como la conjuntiva.','El parásito ya tiene una vía de entrada en este caso.'],
   casos:[
    caso('lesion','Rascado','Al rascarse, la persona lleva las heces de la vinchuca a una excoriación.','Barrera rota','Posible entrada cutánea',0,0,
     'La piel lesionada deja pasar tripomastigotas metacíclicos presentes en las heces. La saliva de la vinchuca no es el vehículo.'),
    caso('sana','Piel intacta','Las heces solo tocan piel sana. No hay heridas ni contacto con mucosas.','Barrera conservada','Sin entrada por esa piel',0,2,
     'La piel íntegra actúa como barrera. Si el material llega a una herida o a la conjuntiva, cambia el riesgo.'),
    caso('ojo','Conjuntiva','Una mano contaminada con heces de vinchuca toca el ojo.','Mucosa expuesta','Posible entrada ocular',0,1,
     'El tripomastigota metacíclico puede entrar por la conjuntiva sin atravesar la piel ni requerir otra picadura.')
   ]
  }
 ],
 hidatidosis:[
  {
   nombre:'Hospedadores',variable:'Cambiá el hospedador',pregunta:'¿Qué ingiere y qué se desarrolla?',
   opciones:['Huevos y luego quistes','Quistes fértiles y luego adultos','Huevos y luego adultos'],
   contraste:['Esa es la vía de los hospedadores intermediarios.','El adulto intestinal se desarrolla en el hospedador definitivo.','Del huevo sale una oncosfera que migra a tejidos del intermediario.'],
   casos:[
    caso('perro','Perro','El perro tiene acceso a vísceras ovinas con quistes fértiles.','Ingiere protoescólices','Adultos intestinales',2,1,
     'Es el hospedador definitivo. Los protoescólices del quiste originan adultos en el intestino delgado. Los huevos salen en las heces.'),
    caso('oveja','Oveja','Una oveja pasta en un campo contaminado con heces de perros infectados.','Ingiere huevos','Quistes en vísceras',1,0,
     'La oveja es intermediaria. La oncosfera atraviesa el intestino. Si un perro come sus vísceras con quistes fértiles, se cierra el ciclo.'),
    caso('humano','Humano','Una persona ingiere alimentos contaminados con huevos del parásito.','Migra la oncosfera','Quistes en tejidos',1,0,
     'El humano es intermediario accidental. Desarrolla quistes sobre todo en hígado y pulmón. No elimina huevos con la materia fecal.')
   ]
  },{
   nombre:'Cortar el ciclo',variable:'Cambiá la exposición',pregunta:'¿Qué consecuencia anticipás?',
   opciones:['Puede reinfectarse el perro','Se corta el retorno al perro','Puede infectarse una persona'],
   contraste:['El perro necesita acceso a los protoescólices del quiste fértil.','La barrera debe impedir que el perro coma las vísceras.','La vía humana del caso típico es la ingestión de huevos.'],
   casos:[
    caso('visceras','Vísceras crudas','El perro come un hígado de oveja con un quiste fértil.','Protoescólices al perro','Se reinicia el ciclo',2,0,
     'Los protoescólices originan adultos intestinales. El perro vuelve a liberar huevos que contaminan el ambiente.'),
    caso('barrera','Sin acceso','Se impide que el perro acceda a todas las vísceras infectadas.','Sin protoescólices','Se corta esta vía',2,1,
     'Se interrumpe el paso de la oveja al perro. La medida por sí sola no elimina los huevos ya presentes en el ambiente.',{2:'La exposición humana depende de que se ingieran huevos del ambiente.'}),
    caso('agua','Agua contaminada','Una persona bebe agua contaminada con huevos de Echinococcus.','Entra el huevo','Riesgo de quistes',1,2,
     'La oncosfera atraviesa la pared intestinal y llega a los órganos. La persona queda como hospedador intermediario accidental.',{1:'Este episodio ocurre en la rama humana del ciclo.'})
   ]
  },{
   nombre:'Diagnóstico',variable:'Cambiá el dato disponible',pregunta:'¿Cómo interpretás la evidencia?',
   opciones:['Priorizar ecografía hepática','El negativo no excluye un quiste','Puede eliminar huevos en heces'],
   contraste:['La ecografía ayuda a caracterizar el quiste hepático humano.','Una serología negativa aislada no descarta la enfermedad.','La eliminación de huevos requiere adultos intestinales.'],
   casos:[
    caso('higado','Sospecha hepática','En una persona con exposición compatible se sospecha un quiste hepático. ¿Qué estudio priorizás?','Lesión en un órgano','Ecografía',3,0,
     'La ecografía permite localizar y caracterizar el quiste. La serología puede complementar la evaluación.',{1:'Todavía no hay un resultado serológico que interpretar.'}),
    caso('suero','Serología negativa','Una ecografía muestra una lesión compatible con hidatidosis, pero la serología es negativa.','Sensibilidad variable','Persiste la sospecha',3,1,
     'La respuesta de anticuerpos puede variar. Se interpreta el resultado junto con las imágenes y el contexto clínico.',{0:'La ecografía ya se hizo. Pensá qué cambia con el resultado serológico.'}),
    caso('heces','Perro infectado','El perro tiene adultos maduros de Echinococcus en el intestino. ¿Qué puede aparecer en sus heces?','Adulto intestinal','Huevos en heces',0,2,
     'El perro es definitivo y libera huevos. El humano con quistes en tejidos no elimina huevos.',{0:'La pregunta se refiere al adulto intestinal del perro.',1:'El caso no describe una serología negativa.'})
   ]
  }
 ]
};

export function resolverCaso(grupo,entrada,opcion){
 const caso=grupo.casos[entrada];
 if(!caso||!Number.isInteger(opcion)||!grupo.opciones[opcion])return null;
 const acierto=caso.correcta===opcion;
 const detalle=acierto?'':(caso.matices[opcion]||grupo.contraste[opcion])+' ';
 return {acierto,parcial:caso.clave==='bebe'&&opcion===0,detalle:detalle+caso.razon,ruta:[caso.entrada,caso.medio,caso.salida],escena:caso.escena};
}
