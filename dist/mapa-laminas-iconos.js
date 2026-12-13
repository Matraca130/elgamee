// Pictogramas de orientación para el mapa. Coordenadas locales de 48 × 48.
// Sin referencias externas ni identificadores que se compartan entre las miniaturas.
const menta='#77ecd8',lila='#d2b6ff',salmon='#ffad9a',miel='#ffe19a',hielo='#c5edf9';
const turquesa='#207e85',violeta='#69539d',rojo='#a84661',oro='#b57744',fondo='#0d2037';
const trazo=(d,c,g=2.3,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${g}"/>`;
const punto=(x,y,r,c,borde='none',g=1.8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${borde}" stroke-width="${g}"/>`;
const ovalo=(x,y,rx,ry,c,borde='none',g=1.8)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${borde}" stroke-width="${g}"/>`;
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rueda=(n,svg)=>repetir(n,i=>`<g transform="rotate(${i*360/n} 24 24)">${svg}</g>`);
const porTipo={
 virus:rueda(9,trazo('M24 13V5',menta,2.6)+punto(24,5,2.4,menta))+
  punto(24,24,13.5,turquesa,menta,2.3)+trazo('M14 22Q16 15 23 14',hielo,1.8)+
  punto(21,21,3.3,miel)+punto(30,24,2.6,lila)+punto(23,30,2.2,salmon),
 genoma:`<g transform="translate(24 24) rotate(34) scale(.92) translate(-24 -24)">`+
  trazo('M16 7H32M18 12H30M18 21H30M16 26H32M19 30H29M17 39H31',miel,2)+
  trazo('M15 4C15 17 33 17 33 24S15 32 15 44',menta,3.8)+
  trazo('M33 4C33 17 15 17 15 24S33 32 33 44',lila,3.8)+'</g>',
 anticuerpo:trazo('M8 9L21 25V41M40 9L27 25V41',lila,5)+
  trazo('M5 16L12 25M43 16L36 25',menta,4)+trazo('M8 9L12 14M40 9L36 14',miel,5)+
  trazo('M19 29H29M19 35H29',hielo,1.5),
 celula:trazo('M6 15C9 6 20 3 28 7S41 10 43 22S36 40 26 42S9 39 6 31Q2 24 6 15Z',menta,2.4,'#165565')+
  punto(20,22,8,violeta,lila,2)+punto(18,20,2.8,lila)+
  trazo('M29 13Q37 16 35 22M14 34L19 36',miel,2.6)+punto(32,30,2.7,salmon)+punto(10,15,1.6,hielo),
 sangre:trazo('M24 4C21 10 9 22 9 29a15 15 0 0 0 30 0C39 22 27 10 24 4Z',salmon,2.4,rojo)+
  trazo('M20 18Q10 30 18 36',hielo,2.5)+ovalo(28,29,6.7,4.6,'#ed7282',salmon,1.6)+ovalo(28,29,3.1,1.6,rojo),
 tiempo:punto(24,24,19,'#243f5c',hielo,2.3)+rueda(12,trazo('M24 8V10',menta,1.6))+
  trazo('M24 14V24L33 30',miel,3.1)+punto(24,24,2.9,salmon),
 prueba:trazo('M30 7H12Q8 7 8 11V38Q8 42 12 42H29Q33 42 33 38V11Q33 7 30 7Z',hielo,2.2,'#22405e')+
  trazo('M15 5H26V11H15Z',miel,2,oro)+trazo('M14 18H27M14 24H19M14 30H18',menta,2)+
  trazo('M36 35L43 42',lila,4)+punto(31,29,8.5,'#193454',lila,2.5)+trazo('M27 29L30 32L35 26',menta,2.3),
 higado:trazo('M5 22Q6 8 20 9Q31 11 41 11Q46 12 42 18Q36 26 27 28Q21 28 12 37Q4 43 4 34Z',salmon,2.4,rojo)+
  trazo('M28 11Q20 20 24 28M10 19Q12 13 19 14',salmon,2.2)+
  trazo('M23 29Q24 36 20 36Q15 34 19 30L22 27',menta,1.8,turquesa),
 intestino:trazo('M12 38H9Q6 38 6 34V12Q6 7 11 7H37Q42 7 42 12V33Q42 38 37 38H27Q23 38 23 43',salmon,6.4)+
  trazo('M15 15H30Q36 15 34 20Q33 22 30 22H17Q12 22 14 27Q15 30 19 30H33',miel,3.8)+
  trazo('M4 15H8M4 24H8M14 5V9M24 5V9M34 5V9M40 16H44M40 25H44M32 36V40',rojo,1.7),
 pulmon:trazo('M18 13C11 11 4 26 4 37Q5 44 16 39Q21 37 20 30V18Q20 14 18 13ZM30 13C37 11 44 26 44 37Q43 44 32 39Q27 37 28 30V18Q28 14 30 13Z',salmon,2.1,rojo)+
  trazo('M24 5V18L14 29M24 18L34 29',hielo,3.5)+trazo('M17 25L11 24M31 25L37 24M20 10H28M20 15H28',menta,2.1),
 cerebro:trazo('M24 9C21 2 11 5 11 12Q3 14 6 23C1 28 5 35 10 35C11 43 22 45 24 38C27 45 37 43 38 35C43 35 47 28 42 23Q45 14 37 12C37 5 27 2 24 9Z',lila,2.3,violeta)+
  trazo('M24 9V38M11 12Q12 19 18 18M6 23Q15 20 14 27M10 35Q13 31 19 32Q21 27 18 24M37 12Q29 11 30 18M42 23Q33 23 36 30M38 35Q31 36 30 30L31 24',lila,2.3),
 corazon:trazo('M15 20V7M22 18C19 4 38 4 36 17M28 8V4M33 9L36 5',salmon,4.2)+
  trazo('M23 16C7 10 4 25 12 32Q18 40 32 43C40 40 42 28 37 20Q34 14 23 16Z',salmon,2.3,rojo)+
  trazo('M26 21Q31 26 29 32L32 38M29 30L24 34',miel,1.8)+
  trazo('M20 22Q22 14 28 13L39 12M12 15L8 9',menta,3.8),
 piel:trazo('M5 15Q10 10 15 14T26 14T37 14L43 14V39H5Z',salmon,2,'#9c485d')+
  trazo('M6 21Q11 17 16 20T26 20T36 20L42 20',miel,3)+trazo('M6 32H42V38H6Z',miel,1.7,oro)+
  trazo('M13 33V37M23 33V37M33 33V37',miel,2)+trazo('M23 28C17 21 21 12 13 5',hielo,2.8)+
  punto(23,28,3,lila)+trazo('M30 26Q32 22 34 26T38 26',lila,1.9),
 agua:trazo('M24 4C20 14 10 20 10 28C10 47 38 47 38 28C38 20 28 14 24 4Z',menta,2.4,turquesa)+
  trazo('M12 29Q18 24 24 29T36 29',menta,2.2)+trazo('M22 17L17 24',hielo,2.7)+punto(22,35,2,hielo),
 huevo:`<g transform="rotate(23 24 24)">`+ovalo(24,24,14.2,20,'#7f5646',miel,2.3)+ovalo(24,24,10,15,'#412f45',salmon,1.8)+
  punto(21,21,3.5,miel)+punto(28,24,3.2,salmon)+punto(22,29,3.8,miel)+'</g>',
 larva:trazo('M39 12C29 2 13 9 10 21C7 33 21 42 34 35Q40 31 40 26C36 30 30 31 24 27Q19 22 25 18Q30 16 35 19Z',miel,2.2,oro)+
  trazo('M29 9L27 16M20 11L23 18M13 17L21 21M10 25L21 24M15 33L23 28M23 37L27 31M31 36L32 31',miel,1.8)+
  ovalo(37,15,6,5,rojo,salmon,2),
 gusano:trazo('M8 37C4 31 7 23 13 23C21 22 20 37 30 36C44 34 42 11 30 10C21 9 23 20 14 17Q9 16 10 9',salmon,7)+
  trazo('M8 37C4 31 7 23 13 23C21 22 20 37 30 36C44 34 42 11 30 10C21 9 23 20 14 17Q9 16 10 9',rojo,2)+punto(10,9,4,miel),
 quiste:punto(24,24,19,'#2d4f66',menta,2.5)+punto(24,24,15.1,'#152f4b',hielo,1.5)+
  punto(19,19,6.2,violeta,lila)+punto(31,24,4.9,turquesa,menta)+punto(21,31,3.7,oro,miel)+punto(29,14,1.4,lila),
 disco:`<g transform="rotate(-19 24 24)">`+ovalo(24,25,20,13.5,'#285469',menta,2.2)+
  ovalo(24,23,15.5,9.3,turquesa,hielo,1.6)+ovalo(24,23,9.6,5.2,fondo,menta,2.1)+
  trazo('M7 20Q12 11 27 12',hielo,2)+'</g>',
 vector:trazo('M19 18L10 12L4 14M18 24L8 22L4 28M19 29L11 34L12 41M29 18L38 12L44 14M30 24L40 22L44 28M29 29L37 34L36 41M21 10L15 5M27 10L33 5',lila,2)+
  ovalo(24,28,9,13,oro,miel,2)+trazo('M16 28H32M18 34H30',miel,2.1)+
  ovalo(24,13,6,5,violeta,lila,2)+ovalo(24,20,8,5,turquesa,menta,2),
 animal:ovalo(9,20,4.6,6.4,oro,miel)+ovalo(19,12,4.6,6.6,oro,miel)+ovalo(30,12,4.6,6.6,oro,miel)+ovalo(39,21,4.5,6.3,oro,miel)+
  trazo('M15 29Q24 15 33 29C41 36 36 44 29 41Q24 39 19 41C10 44 7 35 15 29Z',miel,2.1,oro),
 persona:punto(24,13,8.5,'#396b82',menta,2.3)+trazo('M6 41Q7 25 18 24L24 31L30 24Q41 25 42 41Z',menta,2.3,'#22596c')+
  trazo('M24 31V40M15 37V41M33 37V41',hielo,1.9),
 nucleo:punto(24,24,18,'#382d63',lila,2.6)+punto(24,24,14.8,'none','#9985c5',1.6)+
  rueda(8,punto(24,6,2.1,menta,fondo,1.2))+punto(28,22,5.5,salmon)+
  trazo('M18 14Q12 18 18 21T17 29Q18 34 24 33T33 30',lila,2.1),
 proteina:trazo('M8 30C11 17 18 12 26 26S37 39 40 17',hielo,2.8)+
  punto(8,30,4.8,rojo,salmon)+punto(13,19,5,turquesa,menta)+punto(23,20,5.4,violeta,lila)+
  punto(29,30,5.2,oro,miel)+punto(38,27,4.6,turquesa,menta)+punto(40,16,4.6,rojo,salmon),
 escudo:trazo('M24 4Q33 10 41 10V23Q40 36 24 44Q8 36 7 23V10Q15 10 24 4Z',menta,2.4,'#185664')+
  trazo('M24 10Q29 14 36 14V23Q35 33 24 38Z','#207582',1.5,'#207582')+
  trazo('M15 23L22 30L33 17',miel,4),
 ojo:trazo('M3 24Q24 -3 45 24Q24 51 3 24Z',hielo,2.2,'#375474')+
  punto(24,24,10.5,turquesa,menta,2.4)+punto(24,24,5.7,fondo)+punto(27,20,2.6,hielo),
 placenta:ovalo(22,22,18,16.5,rojo,salmon,2.4)+
  trazo('M22 22L17 13L11 15M17 13L19 9M22 22L30 16L34 17M30 16V12M22 22L14 28L10 25M14 28L16 33M22 22L27 28L33 30',salmon,2)+
  trazo('M22 22Q19 44 31 41C42 38 32 28 44 26',miel,4.4)+trazo('M22 22Q19 44 31 41C42 38 32 28 44 26',rojo,1.5)+punto(22,22,3.3,miel),
 aire:trazo('M6 16H27C37 16 35 5 29 5Q24 5 24 10',menta,3.1)+
  trazo('M4 24H37C45 24 46 12 39 12Q36 12 36 16',hielo,3.1)+
  trazo('M11 32H27C37 32 36 43 29 43Q24 43 24 39',lila,3.1)+punto(6,32,1.7,lila)
};

export function icono(tipo){
 const dibujo=Object.hasOwn(porTipo,tipo) ? porTipo[tipo] : porTipo.celula;
 return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dibujo}</g>`;
}
