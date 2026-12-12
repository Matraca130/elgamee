// Los bloques siguen las unidades de GP Cursada (mapa-cursada.js).
// Un vector se estudia junto con su unidad sin cambiar su grupo biológico.
const parasitologia='Parasitología',virologia='Virología';
const bloques=[
 ['intestinales',parasitologia,'Intestinales',['226–239','240–246']],
 ['tisulares',parasitologia,'Tisulares',['247–266']],
 ['zoonoticos',parasitologia,'Zoonóticos',['267–288']],
 ['ectoparasitos',parasitologia,'Ectoparásitos',['289–299']],
 ['respiratorios',virologia,'Respiratorios',['125–144']],
 ['hepatitis',virologia,'Hepatitis',['145–164']],
 ['vih',virologia,'VIH',['165–192']],
 ['herpesvirus',virologia,'Herpesvirus',['193–211']],
 ['arbovirus',virologia,'Arbovirus y hantavirus',['212–225']]
];

export function bloquesDeCursada(clases){
 const unicas=[...new Map(clases.map(c=>[c.id,c])).values()];
 return bloques.map(([id,area,titulo,paginas])=>({
  id,area,titulo,clases:unicas.filter(c=>paginas.includes(c.paginas))
 })).filter(b=>b.clases.length);
}
