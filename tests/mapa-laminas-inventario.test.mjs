import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {catalogo,tituloReto,tituloArea} from '../dist/mapa-laminas-datos.js';
import {figura} from '../dist/mapa-laminas-figura.js';
import {nuevaPractica,corregir} from '../dist/mapa-laminas-practica.js';

// Inventario de la edición 166, sección 9. Para cada ID se tomó la secuencia
// de [nombre, rasgo] de sus puntos numerados, conservando tildes, mayúsculas
// y orden. La huella es SHA-256 en base64url sobre el JSON compacto en UTF-8.
// Cambiar un sinónimo o mejorar un dibujo no exige cambiar estas referencias.
const firmas={
 'eg-adulto':'4T2rdQOgC4r5xi-URlb3Kn9anNCo1saUmMrDpd2C46Q',
 'taenia-vias':'tO8wVy47meAiFoe94Eb1n1vycHqNc0TBISWYRLITmlE',
 'taenia-anatomia':'KH1RVd6bn5skD2TAt6EbSJn-KozwEfx_PEa1HECUqIY',
 'equinococo-estadios':'vLz-yf2VultFK0Txe-acdHyJg328uNeS8YEcBDESfNs',
 'hidatide-corte':'pjP-NIVE4_fQ5yBAGr_BmrmGF7fY1pzvvLOx4JCAlbQ',
 'triquina-ciclo':'XO08Iyk4H12FhmQLl73pXi9BWs82MqWv1YrozHZeZX4',
 'toxo-estadios':'5JCRFlt74CcZsln00OeQhM4rKh4Y7UEkQRSS0iIY5zg',
 'cruzi-formas':'bI57W_BHtDv5fK5Goq-t2CiAkO0T4WtJp04YGu3FaMs',
 'cruzi-evidencia':'KEERhXjQ8l9Zc0HrS0AB9DB4DGMl03Leop-hMwopbWw',
 'cmp-toxo-serologia':'qHV8cRaCYv7yUB0MhBi6EXCWrMWHBk4WJCQ2F8WaXcA',
 'vih-virion':'yKFEs0Ourr2E_hqq4SqJFQ7o8s12nz2ILfLZGgF8Hl8',
 'vih-historia':'hNXOWS6rD33fp-Vb9HTwiEeIXPa9_cP3I-7_dorscDM',
 'vih-edad':'RO97y-_ZLSr5Gd6WGA1GedR9wLDBejLsxJMSQyQF_qM',
 'vih1-entrada':'72oNltNEOrpRUU0A6u7AXysyjIgQDum5yrSzlz2EcIQ',
 'vih1-salida':'J-kRPYppYOSd15ngiGiTbX8xyJigBN5YMSK5tKpfTRE',
 'vih1-genes':'talzAg5-i86de6GMi-ydhg9tXXRvXWOuAkrJkWOgjF8',
 'vih1-pol':'pxvifcKkE8UFL0Ck5OgrdVr_3zYSShY1iDaeHuiOB3M',
 'vih2-comparacion':'eetAH4KHE1pnjGB5P4GdbIg3bFAjvsHU5JEEj_TiuJk',
 'inmunidad-tipos':'bHabwnMBe1WD-orH9IIZtcyA6GRg5DJO83zwhOkhOPw',
 'ascaris-migracion':'VhhvdegnpEjvQ1KiW88JTJSvqfiMft4xBY1vOeHAtJA',
 'trichuris-rasgos':'xhocARRMEsgpwi3AC5Cv-dLDyl5n6uaynxXc1yoIhjs',
 'ancylostoma-boca':'2hDDGc13kxn0GGDMWh2AVrvpztzti0FKJY5y_9OTTIs',
 'necator-ciclo':'ai6BYcZcF7wVoSnD2Ac8RHc3wAcVQVNWXkMR7CLsD0M',
 'strongyloides-autoinfeccion':'x2MTqhT140PBOOhmG8-8V--x5oV2_OqNBjqeMkU7CQw',
 'giardia-formas':'PHqmJhSyY_Y5F4yA4O4uWAyiKJbkmjv2r0DW0AHasDo',
 'enterobius-graham':'qE0jBjTqUn7Db0fWt-jed3F0_-AXeZYOlfEIuBTayEc',
 'loffler-helmintos':'B46S9uEmy8pie923zkX-s1p8GulnJSQT3oc37GTmWsU',
 'vha-huellas':'f5eIp8WzixXzZ3s3J6Qw_dZTgxsiZDhQ9ImjG5Vkyi8',
 'vhb-matriz':'IITWm2WUv_rDfYi3Z9mGGde5aRO60QBH0-w348rcT3s',
 'vhb-ventana':'3NH1toxKWqBEnkSFHM_cLTpYM2Htcw_hPqxFOWhU454',
 'vhc-evidencia':'1g4va2b-gBqsCEInuGpA0JMfVUD3yYqiIbJPwjjp34g',
 'cmp-hepatitis-ac':'tyMa9ipLCYrGaPcWmzZVAnQwPz5S79pSQnsFa2IYnw8',
 'vhs1-virion':'p2DxOAgSfjhxev_KUZv8PDU0AWvu9vVTEbZJwfBOMUM',
 'vhs2-recurrencia':'zOX2vwLl6JmR0l78sjWlh_pBsasx0XTOlM2JO5ttJKE',
 'vvz-fases':'i0sm1u2Zs8kzp2gy2Jk4IhXB7tubJYAx2rKwYurLwNI',
 'cmv-vinculos':'w8DBsI3woUZQhkqqXEDZIRGjjJxCD3Z2zNk_PnY23Hc',
 'vhh6-infancia':'elx9PerB5cRUuJii6ZAHKkYVHBfn-VmeinALpHyiGR8',
 'vhh7-vinculos':'j_qqzT0VOWogUs14U289GKV2pjv-kRc5snOVC4F3Zw4',
 'veb-celulas':'t7pOYJbES0ZQwtzMauMvnneLQ9Skee3zl2Rhmk0W2Ak',
 'vhh8-asociaciones':'tUu7f7lPQlnDeQo-ytm8GvL37L3adzNySzdno2xxzQ4',
 'veb-serologia':'o4PPeU8pJneUHhTBxvYwq19umm1VY2V3qtJnLHUEtFw',
 'herpes-subfamilias':'zrcmFYyDtw6CixxCcplOdCyR9oUBlVf7HHCnRcuG3z8',
 'resp-gripe-corte':'pe_be-x4FWvsUsKAQbKNMVcaBuTnLkmiLLAlaivoevo',
 'resp-gripe-variacion':'SGTbiAL_X1BezFrVPX1OM0A8-9NL86DmmpRvzV3yiI0',
 'resp-b-linajes':'3vVVQaauWpvjPeDWkGmCW6z2WqLxxE6VsqbJSQPKU-Y',
 'resp-c-espicula':'iwLDDLJhv3xAUUY-k2_1doaY7Zkk_sAlR1uJOHLX0QY',
 'resp-vsr-sincitio':'n966M8vp-GpxTx0JaLMHRES95F-FLz86vTbfHRCmqVk',
 'resp-parainfluenza-crup':'09FDr7_PN83o3MwgWvp35YT3U5dDjkCFk_d-ZZYZiaY',
 'resp-hmpv-rasgos':'BoNxSJLL_aowZHCe6eZ5G-sDJr5x6QNaPI0rINjtY04',
 'resp-rino-resfrio':'jiLgOKBgUfSu0OJPl7VCzrgFnjLWKoVylS33o8VVMrU',
 'resp-adeno-capside':'1Hup_mG3vQgHqbrsx7_Yv3eRWyUo-cmTlhs9_ogd4v4',
 'resp-cov-estructura':'J_PcT6CwjyPxD4ozIcfakog5-mC6szHOKRJOqTJhFMA',
 'cmp-oculares':'2u80ipU9E1zzpNQGf40Uo1SD25X77CPhLcwgGzTOEhs',
 'cmp-respiratorios':'GKzKeOrord5jjQ1QkA-Ju2mIOkoTW8S7_pdzVaSRIyE',
 'cmp-influenza':'nd1CiHvnE4-0ZqaU8mSJsWeGZaEVs_osFD3Z_ri7Sxs',
 'sarcoptes-surco':'MsU9gICRvIRuhUyOx43cc_vMhtaxjjiZfq8Pz4tkD9s',
 'pediculus-ciclo':'CQYk3ZdgOJDihD5Cu8sRa5F1Q79TGw3FvlEbucnBsno',
 'pthirus-agarre':'QyUxYAsLntrxzMYckr18xxD0DvDLHj-H8zZQjXyxtM0',
 'pulex-metamorfosis':'OmFjKi0xki3EQdqF87j2QFq8DirT8Q_CO5bT9nthvZU',
 'ixodidae-dorso':'jFuFftc7uZ5925uKcu1XqtXelGOGHwzUWIV4TS7MkAo',
 'argasidae-dorso':'PtDv1Lxti7gMI1tX07-0SLWBqmzJEpXPWRmAC-01oak',
 'triatoma-formas':'kQ1r0YE8SPu_Tszd7Hic-rPz5xEf2WlHFktuVtZ4h-I',
 'aedes-estadios':'0sADYl7c8W2tIzRwRu__j_bHm171gCyj1GfaULDxnUI',
 'dengue-estructura':'onS5ta1jSLJiPJvp5Hcy4zb3-QOqEXJHYBlGoHHtZRQ',
 'dengue-cronologia':'bJ_b8ROVZd2U03VXq7jmB4_pDzBb_dfb7uheptMDl0M',
 'dengue-inmunidad':'VnVqmiUOZ2P-deddJhp551QpR3bWd7OK14Y6ygFF5tg',
 'amarilla-fases':'J_ljnXJt-M-MKMYoMKw-a7dR2OYjH1uGBN6WnCbpXWw',
 'zika-vias':'O1vSEnN7eTe_gdFuQfYIiikpMDcZZfh-TAx0OshnLQA',
 'andes-pulmon':'-q4bzUTKeRiFkzeh1-S4c3tQ2YDX3bbPNJQBKHFPVEs',
 'cmp-dengue':'JmVFEuFHXKemMgmU8cKZNK1dahH67L5QXl9HZhu-ce8',
 'grupo-cestodos':'LA1SmhDrl3VXGuDdT7ZWMKK6qhBKV2JpvoN27GoLk7M',
 'grupo-trematodos':'Rn-iEszN5WQMWkAOlKit8Je_phnUPRFQaGVju9lJJyg',
 'grupo-apicomplejos':'WjhPsTxPYPRMwXvYLdTe5oUNKDqHl8AMaPU_QXReMMg',
 'grupo-libres':'w-6QroE4AVvejlaRo1xlZWZX9lXtoXQ9U7OPs-iPqac',
 'grupo-geohelmintos':'ASm7Krmtq3k_IQDtGoshecC2o2GmV3mqITt9kJ8lT7A',
 'grupo-loffler':'toxFRygWiP8O_wD9R34vGjXvqN0ixAzckXF9W2Ag1vU',
 'grupo-ectos':'aMYkgTqVp0LjNaj5q7bhtHPbp8dV4Ep8Goov8Wj6EuU',
 'grupo-heteroxenos':'YA8ZvgvgVPLvjm8jcbOaszgLW59kgyVNK79I8X59uiI',
 'grupo-monoxenos':'ukj28wBmIksMcoPkYOQXN1I6SdQiozPGO4-KG7elPcg',
 'grupo-eosinofilia':'CFVnt-YglsBSsm1RagMOE1P08xhCGFe-n2y2FoKBNq0',
 'grupo-flavivirus':'bs75uKTJmFGSIByotCvRhrXfUkb1WGujtvq8AVKBvuE',
 'grupo-oculares':'Wkl4a5jcmtcOc_RsKj8xxZl-KPo_1xF4bH0HKktyh5w',
 'grupo-lenti':'FSGX3_vDmbt4sgWIEw1e-TKUfHB4cNMjmGfBxDRg1w8',
 'grupo-hanta':'m6CJgY_DAHlsOj_Cl7aPpw3RVlTZfRTGOHEdmgyzu40',
};

const clave=s=>s.split('|')[0];
test('Edición 166 · 84 IDs y 286 pares de nombre y rasgo en su posición original',()=>{
 assert.equal(Object.keys(firmas).length,84);
 assert.deepEqual(catalogo.map(l=>l.id).sort(),Object.keys(firmas).sort());
 let cantidad=0;
 for(const l of catalogo){
  const pares=l.partes.map(p=>p.slice(0,2).map(clave));
  cantidad+=pares.length;
  assert.equal(createHash('sha256').update(JSON.stringify(pares)).digest('base64url'),firmas[l.id],l.id);
 }
 assert.equal(cantidad,286);
});

test('Cada una de las 286 zonas exige los dos campos y conserva su posición al reintentar',()=>{
 for(const l of catalogo){
  const e=nuevaPractica(l);
  if(l.inicial)assert.ok(corregir(l,e,clave(l.inicial[0])).correcto,l.id);
  l.partes.forEach(([n,r],i)=>{
   const id=l.id+' · '+(i+1),nombre=clave(n),rasgo=clave(r);
   assert.equal(e.zona,i,id);
   for(const [a,b] of [[nombre,''],['',rasgo],['no es '+nombre,rasgo],[nombre,'no es '+rasgo]]){
    assert.equal(corregir(l,e,a,b).correcto,false,id);
    assert.equal(e.hecho[i],false,id);
    assert.equal(e.zona,i,id);
   }
   for(const [j,otro] of l.partes.entries()){
    if(j===i)continue;
    assert.equal(corregir(l,e,clave(otro[0]),rasgo).correcto,false,id);
    // En inmunidad pasiva, IgG también es un ejemplo válido de anticuerpo.
    if(l.id==='inmunidad-tipos'&&i===1&&j===2)continue;
    assert.equal(corregir(l,e,nombre,clave(otro[1])).correcto,false,id);
   }
   assert.ok(corregir(l,e,nombre,rasgo).correcto,id);
   assert.equal(e.hecho[i],true,id);
  });
  assert.ok(e.hecho.every(Boolean),l.id);
  assert.equal(e.primeras,l.inicial?1:0,l.id);
 }
});

// Cada texto SVG es independiente. Unir los numerales de dos zonas podría
// simular una respuesta que nunca estuvo en pantalla, como «1 2».
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
function textos(svg){
 const rotulos=[...svg.matchAll(/<(text|title|desc)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
  .map(m=>m[2].replace(/<[^>]*>/g,' ').trim());
 const voz=[...svg.matchAll(/\b(?:aria-label|aria-description|aria-valuetext|alt|title|data-tooltip)\s*=\s*(["'])(.*?)\1/gi)]
  .map(m=>m[2]);
 return {rotulos,voz};
}

test('Al ocultar, cada punto sigue numerado y se retiran claves del título, el SVG y su texto accesible',()=>{
 for(const l of catalogo){
  const pools=[...l.partes.flatMap(p=>p.slice(0,2)),...(l.extra||[]).map(p=>p.respuesta)];
  const claves=new Set(pools.flatMap(pool=>pool.split('|')).map(normal).filter(Boolean));
  for(let i=-1;i<l.partes.length;i++){
   const svg=figura(l,l.partes.map(()=>true),i,false,true);
   const {rotulos,voz}=textos(svg);
   const zonas=[...svg.matchAll(/data-part="(\d+)"/g)].map(m=>Number(m[1])).sort((a,b)=>a-b);
   assert.deepEqual(zonas,l.partes.map((_,j)=>j),l.id);
   for(const j of zonas){
    const n=String(j+1);
    assert.ok(rotulos.includes(n),l.id+' · falta el punto '+n);
    assert.ok(voz.some(t=>normal(t).startsWith('zona '+n)),l.id+' · falta el acceso '+n);
   }
   const campos=[tituloReto(l),tituloArea(l),...rotulos,...voz];
   for(const t of campos){
    const campo=' '+normal(t)+' ';
    for(const clave of claves){
     // Los números solos pueden ser la identificación de la zona.
     if(/^\d+$/.test(clave))continue;
     assert.ok(!campo.includes(' '+clave+' '),l.id+' · «'+clave+'» en «'+t+'»');
    }
   }
  }
 }
});
