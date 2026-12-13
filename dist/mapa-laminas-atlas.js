import {repasoGenes,nombresVirion} from './mapa-laminas-vih.js';
import {inmunizacion} from './mapa-laminas-inmunidad.js';
// Esquemas originales para reconstrucción escrita. GP Cursada pp. 169–172,
// 184–186, 190–191 y 252–253. Sin escala. Orden de segmentos según CDC DPDx.
function adulto(done,active,labels,dividido=true){
 const names=['Escólex','Ventosas','Rostelo','Cuello','Estróbila','Inmadura','Madura','Grávida'];
 const ink=i=>active===i?'#ffce97':done[i]?'#63ebd2':'#aac1e0';
 const halo=i=>done[i]?'#64ebd1':active===i?'#ffc580':'#b8abed';
 const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 function pin(i,x,y,px,py,m,l){
  const hot=i===active,c=ink(i),side=x<250?'start':'end';
  return `<g role="button" data-part="${i}" tabindex="0" aria-label="Zona ${i+1}${labels&&done[i]?', '+names[i]:''}" fill="none" stroke-linejoin="round">
    ${tocar(i)}
    <path stroke="${c}" stroke-width="${hot?2.6:1.7}" d="M${x} ${y} ${m} L${px} ${py}"/>
    <circle cx="${px}" cy="${py}" r="4" fill="${c}" stroke="#0a1528" stroke-width="1.5"/>
    <circle cx="${x}" cy="${y}" r="26" fill="${hot?'#ffce9722':'transparent'}" stroke="${hot?c:'none'}"/>
    <circle cx="${x}" cy="${y}" r="18" fill="${hot||done[i]?c:'#152c46'}" stroke="${c}" stroke-width="1.6"/>
    <text x="${x}" y="${y+5.5}" font-size="18" font-weight="700" text-anchor="middle" fill="${hot||done[i]?'#092132':'#eaf6ff'}">${i+1}</text>
    ${labels&&done[i]?`<text x="${x+(x<250?24:-24)}" y="${y+(l?24:-10)}" text-anchor="${side}" fill="#dcfff9" font-size="18" font-weight="600">${names[i]}</text>`:''}
  </g>`;
 }
 // El área de toque coincide con la anatomía y comparte el botón del
 // rótulo. Así no se agrega una segunda parada de teclado por zona.
 const cabeza='M248 23 C187 24 202 101 260 100 C318 101 333 24 272 23Z';
 const cuello='M232 83Q248 98 238 120Q261 127 282 120Q272 97 288 83';
 const ventosas=[[234,50],[286,50],[243,78],[277,78]];
 function tocar(i){
  const zonas=[
   ()=>`<path d="${cabeza}"/>`,
   ()=>ventosas.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15"/>`).join(''),
   ()=>'<ellipse cx="260" cy="22" rx="26" ry="18"/>',
   ()=>`<path d="${cuello}Z"/>`,
   ()=>'<rect x="320" y="118" width="31" height="265" rx="8"/>'
  ];
  return `<g fill="transparent" aria-hidden="true" data-toque="${i}">${i<5?zonas[i]():`<path d="${seg[i-5]}"/>`}</g>`;
 }
 const seg=[
 'M238 119 Q258 125 282 119 Q293 140 292 166 Q265 176 226 166 Q227 144 238 119Z',
 'M226 166 Q256 175 292 166 Q308 202 305 246 Q262 258 214 246 Q211 209 226 166Z',
 'M214 246 Q262 258 305 246 C322 301 321 381 264 383 C207 383 195 323 214 246Z'];
 return `<defs><linearGradient id="eg-body"><stop stop-color="#724b9e"/><stop offset=".23" stop-color="#c087bb"/><stop offset=".5" stop-color="#efa8b6"/><stop offset=".79" stop-color="#bd7bae"/><stop offset="1" stop-color="#623e8e"/></linearGradient>
 <radialGradient id="eg-disk" cx=".44" cy=".4"><stop stop-color="#391955"/><stop offset=".5" stop-color="#623779"/><stop offset=".75" stop-color="#cd789e"/><stop offset=".91" stop-color="#ffa997"/><stop offset="1" stop-color="#7c447b"/></radialGradient>
 <pattern id="eg-speck" width="16" height="23" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.4" fill="#ffded1" opacity=".4"/><circle cx="11" cy="16" r="1.9" fill="#68236d" opacity=".3"/></pattern></defs>
 <ellipse cx="260" cy="200" rx="173" ry="182" fill="none" stroke="#426695" stroke-dasharray="1 8"/>
 <g stroke-width="1.8" stroke-linejoin="round">
 <path d="${cuello}" fill="url(#eg-body)" stroke="${halo(3)}"/>
 ${dividido?seg.map((s,i)=>`<g><path d="${s}" fill="url(#eg-body)" stroke="${halo(i+5)}" stroke-width="${i+5===active?3:1.6}"/><path d="${s}" fill="url(#eg-speck)"/></g>`).join(''):`<path d="M238 119Q260 127 282 119 C307 202 345 377 262 383 C180 383 214 204 238 119" fill="url(#eg-body)" opacity=".45" stroke="#f2c5ff" stroke-dasharray="5 4"/>`}
 ${dividido?`<path d="M250 127 Q211 288 235 355 M270 127 Q308 288 283 355" stroke="#ffc7ba" opacity=".53" fill="none"/>
 <g fill="#8d4d92" opacity="${done[5]?1:.43}">${range(8,i=>`<circle cx="${247+i%4*8}" cy="${138+Math.floor(i/4)*12}" r="2.6"/>`)}</g>
 <g fill="#763674" stroke="#913d80" opacity="${done[6]?1:.58}">
 ${range(18,i=>`<circle cx="${236+(i%6)*9}" cy="${184+Math.floor(i/6)*10+Math.sin(i)*3}" r="2.7"/>`)}
 <path d="M260 225 Q228 200 230 228 Q244 243 260 229 Q290 245 290 221 Q283 208 260 225 M260 225 L260 182" stroke-width="3"/></g>
 <g fill="none" stroke="#84386e" stroke-width="8" stroke-linecap="round" opacity="${done[7]?1:.55}"><path d="M260 270 Q251 323 264 364"/>
 ${range(7,i=>`<path d="M260 ${277+i*12} q-16 2 ${-31+i} -8 M260 ${277+i*12} q14 -3 ${30-i} -12"/>`)}</g>
 ${done[7]?range(7,i=>range(7,j=>`<circle fill="#ffd693" cx="${230+i+(10-i/3)*j}" cy="${269+i*12+Math.sin(j*.6)*7}" r="2.1"/>`)):''}
 <path d="M323 119h10v263h-10" fill="none" stroke="${ink(4)}"/>`:''}
 <path d="${cabeza}" fill="url(#eg-body)" stroke="${halo(0)}"/>
 ${ventosas.map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${i>1?13:16}" ry="${i>1?12:15}" fill="url(#eg-disk)" stroke="${halo(1)}"/>`).join('')}
 <ellipse cx="260" cy="27" rx="22" ry="15" fill="#bb759d" stroke="${halo(2)}"/>
 ${[0,1].map(row=>range(15,i=>`<path d="M${241+2.7*i} ${18+row*9+Math.abs(7-i)*.75}q${i<7?-5:5} -8 ${i<7?-2:2} -10" fill="none" stroke="#ffe2b0" stroke-width="1.7"/>`)).join('')}</g>
 ${dividido?[pin(0,45,53,212,52,'H162'),pin(1,474,99,287,51,'H365 L329 51'),pin(2,474,30,274,22,'H365',true),pin(3,45,111,241,109,'H155'),pin(4,474,203,333,206,'H387'),pin(5,45,167,233,146,'H171'),pin(6,45,231,220,216,'H154'),pin(7,45,325,220,324,'H165')].join(''):''}`;
}

function virion(done, active, labels){
  const names = nombresVirion;
  const color = i => active === i ? '#ffd39f' : done[i] ? '#62ead2' : '#9ab6da';
  const tint = (i,c) => done[i] ? '#62ead2' : c;
  const series = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const grad = (id,colors,radial=false) => {
    const tag=radial?'radialGradient':'linearGradient';
    return '<'+tag+' id="v-'+id+'" '+(radial?'cx=".35" cy=".26" r=".82"':'x1="0" y1="0" x2=".8" y2="1"')+'>'+
      colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
  };
  const espiculas=[-164,-137,-110,-83,-57,-30,0,28,54,80,114,138,165,180];
  const tocar = i => {
    // En la matriz se dejan libres los lugares ocupados por las espículas.
    const cortes=i<2?espiculas.map(a=>`<g transform="rotate(${a})">${i===0?'<ellipse cy="-149" rx="19" ry="13"/>':'<rect x="-10" y="-136" width="20" height="34" rx="6"/>'}</g>`).join(''):'';
    const geometria=i<2?cortes:i===2?espiculas.map((a,j)=>{
      const arco=((espiculas[j+1]??espiculas[0]+360)-a-11)*Math.PI/180;
      return `<path transform="rotate(${a+5.5})" d="M0 -109 A109 109 0 0 1 ${109*Math.sin(arco)} ${-109*Math.cos(arco)}" fill="none" stroke="transparent" stroke-width="16"/>`;
    }).join(''):
      i===3?'<use href="#v-body" transform="rotate(-19)" stroke="transparent" stroke-width="9"/>':
      '<path transform="rotate(-19)" d="M-13-64H13L27 51Q23 65 0 63Q-26 65-27 51Z"/>';
    return `<g data-toque="${i}" aria-hidden="true" fill="transparent" transform="translate(260 200)">${geometria}</g>`;
  };
  const callout = (i,x,y,target,mid,tx,ty,side) => {
    const focus = active===i, win=done[i], ink=color(i), show=labels&&win;
    const gp = 'M'+x+' '+y+' '+mid+' '+target;
    const [u,v]=target.split(' ');
    return `<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${show?', '+names[i]:''}" style="cursor:pointer" fill="none" stroke-linejoin="round">
      ${tocar(i)}
      <path d="${gp}" stroke="#08152a" stroke-width="4" opacity=".8"/><path d="${gp}" stroke="${ink}" stroke-width="${focus?2:1.35}"/>
      <circle cx="${u}" cy="${v}" r="${focus?6:4}" fill="${ink}" stroke="#0b1e39" stroke-width="1.6"/>
      ${focus?'<circle cx="'+u+'" cy="'+v+'" r="10" stroke="'+ink+'" stroke-width="1.2"/>':''}
      <circle cx="${x}" cy="${y}" r="25" fill="transparent"/>
      ${focus?'<circle cx="'+x+'" cy="'+y+'" r="22" fill="'+ink+'" fill-opacity=".13" stroke="'+ink+'" stroke-opacity=".65"/>':''}
      <circle cx="${x}" cy="${y}" r="18" fill="${focus||win?ink:'#10243c'}" stroke="${ink}" stroke-width="1.4"/>
      <text x="${x}" y="${y+5.5}" font-weight="700" font-size="18" text-anchor="middle" fill="${focus||win?'#0b2133':'#e3edff'}">${i+1}</text>
      ${show?`<text x="${tx}" y="${ty}" fill="#dffcf8" font-size="18" font-weight="600" text-anchor="${side}">${names[i]}${i===4?'<tspan x="'+tx+'" dy="20" fill="#b6cedd" font-size="16" font-weight="500">2 copias</tspan>':''}</text>`:''}
    </g>`;
  };
  return `<defs>
    ${grad('cell',['#244573','#122f53','#102444','#0a1428'],true)}
    ${grad('lipid-ink',['#9feaff','#478cce','#274774'],true)}
    ${grad('plate',['#fbecff',tint(2,'#b3a5f6'),done[2]?'#238d91':'#645ca2'],true)}
    ${grad('outer',['#f3fffb',tint(0,'#9ee1e1'),done[0]?'#1c9794':'#3e929e'],true)}
    ${grad('anchor',[tint(1,'#fff1be'),tint(1,'#ffb895'),done[1]?'#159896':'#be685c'])}
    ${grad('cone',['#e0faff',tint(3,'#72baff'),done[3]?'#229892':'#3264b2','#253e76'])}
    ${grad('inside',['#254677','#172e55','#0a192d'],true)}
    <radialGradient id="v-fog"><stop offset=".58" stop-color="#277db2" stop-opacity=".22"/><stop offset="1" stop-color="#277db2" stop-opacity="0"/></radialGradient>
    <pattern id="v-net" width="16" height="27.712" patternUnits="userSpaceOnUse"><path d="M8 0V4.62L0 9.235V18.475L8 23.094V27.712M8 4.62L16 9.235V18.475L8 23.094" stroke="#193964" stroke-width="1.2" fill="none"/></pattern>
    <g id="v-lipid">
      <path d="M-1.1-128L-.5-123.4 -1.8-120.7M1-128L1.4-124 .8-121" fill="none" stroke="#5ba9df" stroke-width="1.1"/>
      <circle cy="-129.5" r="2.57" fill="url(#v-lipid-ink)"/>
    </g>
    <g id="v-patch">
      <path d="M-5-112.4Q-4-116 0-114.6Q6-115 6-110.8C7-107.3 4-106.6 2-105.5Q-1-102-3-106Q-7-108-5-112.4Z" fill="url(#v-plate)" stroke="${tint(2,'#d2c2ff')}" stroke-width=".65"/>
    </g>
    <g id="v-spike">
      <path d="M-4-107Q-1-114-4-129L-7-143H7L4-129Q1-120 4-107Q2-101 0-109Q-1-103-4-107" fill="url(#v-anchor)" stroke="#132b4a" stroke-width="1.3"/>
      <path d="M0-139L.3-114M-4-136L-1.8-127M4-136L2-127" stroke="#fff" opacity=".55" fill="none" stroke-width="1.3" stroke-linecap="round"/>
      <g fill="url(#v-outer)" stroke="#133349" stroke-width=".9">
        <path d="M-2-151Q-8-159-13-152C-19-147-12-135-8-136S-2-143-2-151Z"/>
        <path d="M2-151Q8-159 13-152C19-147 12-135 8-136S2-143 2-151Z"/>
        <path d="M0-157C-7-158-11-147-6-143Q0-135 6-143C11-147 7-158 0-157Z"/>
      </g>
    </g>
  </defs>
  <g transform="translate(260 200)">
    <circle r="182" fill="url(#v-fog)"/>
    <circle r="167" stroke="#76c5e4" stroke-opacity=".24" fill="none" stroke-dasharray="1 8" stroke-width="1.2"/>
    <circle r="129.5" fill="url(#v-cell)" stroke="#1972a4" stroke-width="1.8"/>
    <circle r="123.6" stroke="#3878aa" stroke-opacity=".25" fill="none" stroke-width="11"/>
    ${series(132,i=>'<use href="#v-lipid" transform="rotate('+(i*360/132)+')"/>')}
    ${series(120,i=>'<use href="#v-lipid" transform="rotate('+(i*3+1)+') translate(0 -246.5) scale(1 -1)"/>')}
    ${series(48,i=>'<use href="#v-patch" transform="rotate('+(i*7.5)+')"/>')}
    ${espiculas.map(a=>'<use href="#v-spike" transform="rotate('+a+')"/>').join('')}
    ${series(25,i=>'<circle cx="'+(68*Math.cos(i*1.7))+'" cy="'+(82*Math.sin(i*2.4))+'" r="'+(1+i%3*.45)+'" fill="#9ec6ff" opacity=".25"/>')}
    <g transform="rotate(-19)" stroke-linejoin="round">
      <defs><path id="v-body" d="M-20-80C-18-99 17-99 20-80L47 56C52 95-51 95-47 56Z"/></defs>
      <use href="#v-body" fill="url(#v-cone)" stroke="${tint(3,'#95dbff')}" stroke-width="1.2"/>
      <use href="#v-body" fill="url(#v-net)" opacity=".65"/>
      <path d="M-14-75Q0-87 14-75L36 52C41 74-41 74-36 52Z" fill="url(#v-inside)" stroke="${tint(3,'#8abde7')}" stroke-width="1.1"/>
      <path d="M-42 53C-43 84 44 84 42 53" fill="none" stroke="#daedff" stroke-width="1.1" opacity=".5"/>
      <path d="M-7-61C-20-48 4-46-6-35S-21-23-11-15S-1-3-17 4S-22 23-13 26S-4 38-19 43Q-28 49-17 55" fill="none" stroke="${tint(4,'#ffca92')}" stroke-width="3.9" stroke-linecap="round"/>
      <path d="M6-62C23-49-5-48 8-37S19-26 8-16S7 1 16 5S28 17 12 25S9 39 19 43Q29 48 17 56" fill="none" stroke="${tint(4,'#ff9e95')}" stroke-width="3.9" stroke-linecap="round"/>
      <g fill="#d5b8fb" stroke="#f2ddff" stroke-width=".9">
        <path d="M-7 7Q-1 3 3 8Q8 14 3 17Q-3 22-6 17Q-12 15-7 7Z"/>
        <path d="M-5 45Q2 38 7 46L5 51L-2 54L-7 51Z"/>
      </g>
    </g>
  </g>
  <g font-family="inherit">
    ${callout(0,43,62,'186 72','157 62',69,49,'start')}
    ${callout(1,477,62,'363 125','429 125',451,49,'end')}
    ${callout(2,43,228,'154 228','',70,214,'start')}
    ${callout(3,477,226,'313 226','',450,212,'end')}
    ${callout(4,410,348,'257 256','354 348',434,350,'start')}
  </g>`;
}
function curva(done, active, labels){
  const names = ['Aguda','Crónica','Sida'];
  const bounds=[40,161,359,480], sky='#7dcafa', peach='#ffb692';
  const paths=[
    ['M40 121C61 123 65 223 92 223S123 153 161 153','M40 282C65 282 62 117 88 117S114 252 161 254'],
    ['M161 153C226 153 310 207 359 248','M161 254C235 257 301 236 359 198'],
    ['M359 248Q415 286 480 293','M359 198C404 168 424 123 480 114']
  ];
  const ends=[[40,121,282],[161,153,254],[359,248,198],[480,293,114]];
  const points = (x,y,z) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${sky}"/><path d="M${x} ${z-6}l6 6-6 6-6-6Z" fill="${peach}"/>`;
  return `<g fill="none" font-family="inherit" stroke-linecap="round" stroke-linejoin="round">
    <path d="M82 29h34" stroke="${sky}" stroke-width="3"/><path d="M299 29h34" stroke="${peach}" stroke-width="3"/>
    <circle cx="99" cy="29" r="4.6" fill="${sky}"/><path d="M316 23l6 6-6 6-6-6Z" fill="${peach}"/>
    <g fill="#d7e5f3" font-size="18" font-weight="500">
      ${labels?`<text x="126" y="35">${done[2]?'Linfocitos T CD4+':'Linfocitos T'}</text><text x="343" y="35">Carga viral</text>`:''}
    </g>
    <path d="M40 120H480M40 177H480M40 234H480M40 291H480" stroke="#759eba" stroke-opacity=".26" stroke-dasharray="2 6"/>
    <path d="M161 63V308M359 63V308" stroke="#8db8d6" stroke-opacity=".46" stroke-dasharray="3 5"/>
    <path d="M33 97V308H488M480 302l8 6-8 6M27 105l6-8 6 8" stroke="#82a3c2" stroke-width="1.5"/>
    ${paths.map((phase,i)=>{
      const x=bounds[i], w=bounds[i+1]-x, mid=x+w/2, win=done[i], hot=i===active;
      const color=win?'#62ead2':hot?'#ffd39f':'#9ab6da', show=win&&labels;
      return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${show?', '+names[i]:''}" style="cursor:pointer">
        <rect x="${x+2}" y="57" width="${w-4}" height="249" rx="12" fill="${color}" fill-opacity="${hot?'.067':win?'.026':'0'}"/>
        <circle cx="${mid}" cy="80" r="23" fill="transparent"/>
        ${hot?`<circle cx="${mid}" cy="80" r="21" fill="${color}" fill-opacity=".14" stroke="${color}" stroke-opacity=".6"/>`:''}
        <circle cx="${mid}" cy="80" r="16" fill="${hot||win?color:'#10243c'}" stroke="${color}" stroke-width="1.4"/>
        <text x="${mid}" y="85.5" font-size="18" font-weight="700" text-anchor="middle" fill="${hot||win?'#0b2133':'#e3edff'}">${i+1}</text>
        ${win?phase.map((d,j)=>`<path d="${d}" stroke="${j?peach:sky}" stroke-width="3.7"/>`).join(''):''}
        ${show?`<text x="${mid}" y="338" fill="#b2f7e6" text-anchor="middle" font-size="17" font-weight="600">${names[i]}</text>`:`<path d="M${mid-27} 337h54" stroke="#668ba8" stroke-dasharray="3 4" stroke-width="1.5"/>`}
      </g>`;
    }).join('')}
    <g stroke="#091423" stroke-width="1.3" pointer-events="none">${ends.map((p,i)=>done[i]||done[i-1]?points(...p):'').join('')}</g>
    <text x="260" y="378" text-anchor="middle" font-size="16" fill="#abc0d4">Tres fases sin tratamiento · Tiempo sin escala</text>
  </g>`;
}

function edad(done, active, labels){
  const names=['Prueba virológica','Tamizaje Ag/Ac'];
  const icons=[
    `<path d="M-21-5C-24-31 24-31 21-5M-21-5C-31-9-29 7-21 6C-16 27 16 27 21 6C29 7 31-9 21-5" fill="currentColor" fill-opacity=".08"/>
    <path d="M-2-23C-5-15 5-13 6-18C8-25-1-29-6-26"/>
    <path d="M-12-2q3-4 6 0M6-2q3-4 6 0M-3 8q3 3 6 0"/>
    <path d="M-23 10Q-30 21-22 30L-7 43Q0 49 7 43L22 30Q31 20 23 10" fill="currentColor" fill-opacity=".12"/>
    <path d="M-25 16L7 43M25 16L-2 36M-19 25l8-1M19 25l-8-1"/> `,
    `<path d="M-15-6C-16-14-18-24-10-28Q-3-33 6-29Q21-27 15-6L9-17Q3-14-6-17Q-14-18-15-6Z" fill="currentColor" fill-opacity=".2"/>
    <path d="M-15-7C-22-9-20 2-14 2Q-10 13 0 14Q10 13 14 2C20 2 22-9 15-7" fill="currentColor" fill-opacity=".08"/>
    <path d="M-8-3h1M7-3h1M-3 6q3 2 6 0"/>
    <path d="M-8 11V17L-22 23Q-30 26-31 39Q0 49 31 39Q30 26 22 23L8 17V11" fill="currentColor" fill-opacity=".12"/>
    <path d="M-12 19Q0 31 12 19M-20 33v8M20 33v8"/>`
  ];
  return `<g text-anchor="middle" font-family="inherit" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <text x="260" y="35" fill="#dcf0fa" font-size="18" font-weight="600">Pruebas de VIH</text>
    <circle cx="260" cy="60" r="4.5" fill="#bcd1ed"/>
    ${names.map((name,i)=>{
      const x=i?382:138, hot=active===i, win=done[i], show=labels&&win;
      const ink=win?'#62ead2':hot?'#ffd39f':'#9ab6da', tone=win?'#62ead2':i?'#c9b3fa':'#91d8f9';
      return `<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${labels?(i?', adulto':', lactante de dos meses'):''}${show?', '+name:''}" style="cursor:pointer">
        <path d="M260 60H${x+(i?-16:16)}Q${x} 60 ${x} 76V94" stroke="${hot||win?ink:'#577695'}" stroke-width="2"/>
        <g transform="translate(${x} 146)">
          <rect x="-113" y="-78" width="226" height="312" fill="transparent"/>
          <circle r="54" fill="${tone}" fill-opacity=".06" stroke="${tone}" stroke-opacity=".85" stroke-width="1.6"/>
          <circle r="60" stroke="${tone}" stroke-opacity=".42" stroke-dasharray="1 7"/>
          <g transform="translate(0 -7)" color="${tone}" stroke="currentColor" stroke-width="2.7">${icons[i]}</g>
          ${labels?`<text y="85" font-size="18" font-weight="600" fill="#e1efff">${i?'Adulto':'Lactante de 2 meses'}</text>
          <text y="107" font-size="17" fill="#b2c7de">${i?'Evaluación inicial':'Exposición perinatal'}</text>`:''}
          <path d="M0 119v13M0 174v14" stroke="${ink}" stroke-width="1.5"/>
          <circle cy="153" r="25" fill="transparent"/>
          ${hot?`<circle cy="153" r="22" fill="${ink}" fill-opacity=".13" stroke="${ink}" stroke-opacity=".65"/>`:''}
          <circle cy="153" r="16" fill="${hot||win?ink:'#10243c'}" stroke="${ink}" stroke-width="1.4"/>
          <text y="158.5" font-size="18" font-weight="700" fill="${hot||win?'#0b2133':'#e3edff'}">${i+1}</text>
          ${show?`<text y="214" font-size="17" font-weight="600" fill="#b2f7e6">${name}</text>`:`<path d="M-67 212h134" stroke="#668ba8" stroke-dasharray="3 4" stroke-width="1.5"/>`}
        </g>
      </g>`;
    }).join('')}
  </g>`;
}

const repasoHistoria=[
 {zona:0,pregunta:'¿Qué hito marca la aparición de anticuerpos detectables contra el VIH?',
  respuesta:'Seroconversión|seroconversión para VIH|seroconversión del VIH|seroconversión al VIH',pista:'Pensá en el cambio de seronegativo a seropositivo.'},
 {zona:0,pregunta:'Después de la caída inicial, ¿cómo se recuperan los CD4 antes del descenso prolongado?',
  respuesta:'Parcialmente|parcial|recuperación parcial|se recuperan parcialmente|en parte|recuperación incompleta|de forma parcial|de manera parcial|aumentan parcialmente|ascenso parcial|suben parcialmente|se recuperan en parte|aumento parcial|incompleta|en forma parcial',
  pista:'Compará la altura al inicio y al final del primer tramo.'},
 {zona:1,pregunta:'Durante la latencia clínica sin tratamiento, ¿qué pasa con la replicación viral?',
  respuesta:'Continúa|sigue|persiste|se mantiene|hay replicación|sigue replicándose|continúa la replicación|sigue la replicación|el virus sigue replicándose|continúa a bajo nivel|persiste a bajo nivel|continúa la replicación viral|se sigue replicando|no se detiene|no cesa|continúa replicándose',
  pista:'Que no haya síntomas no significa que el virus esté inactivo.'}
];
const repasoEdad=[
 {zona:0,pregunta:'¿A qué rama de los dos casos corresponde la posible interferencia de anticuerpos maternos?',
  respuesta:'Lactante|lactante de 2 meses|bebé de 2 meses|bebé|2 meses|lactante expuesto|exposición perinatal|lactante con exposición perinatal|lactante de dos meses con exposición perinatal|perinatal',
  pista:'Pensá en la edad y en el tiempo transcurrido desde el nacimiento.'},
 {zona:0,pregunta:'¿Por qué vía llegaron al lactante los anticuerpos que pueden interferir?',
  respuesta:'Transplacentaria|placenta|vía transplacentaria|a través de la placenta|por vía transplacentaria|paso transplacentario|placentaria|atraviesan la placenta|por la placenta',
  pista:'Pensá en el intercambio durante la gestación.'},
 {zona:1,pregunta:'¿A qué rama del esquema corresponde el tamizaje inicial de cuarta generación?',
  respuesta:'Adulto|adulta|persona adulta|adultos|adultas|personas adultas|paciente adulto|paciente adulta',
  pista:'Elegí uno de los dos casos del dibujo.'}
];

export const laminas=[
 {id:'eg-adulto',tema:'echinococcus-granulosus-adulto',titulo:'Echinococcus · adulto',claves:['escólex','es colex','mis colics','scolex','equinococo','e granulosus','estróbila','rostelo','proglótides','proglótide','hidatidosis','equinococosis'],fuente:'GP Cursada · pp. 252–253, fig. 2 · CDC DPDx, adulto A',dibujar:adulto,
 inicial:['3|tres|3 proglótides|tres proglótides|tres proglótidos|3 proglótidos','En el esquema típico de la guía, ¿cuántas proglótides dibujarías?','No cuentes ni la cabeza ni el cuello. El número puede variar entre ejemplares.'],
 partes:[
 ['Escólex|scolex','Fijación|fijar|anclaje|anclarse|fijarse|sujeción|adhesión|fijación intestinal|adherirse|fijación al intestino|fijarse al intestino|se fija al intestino|fijación a la pared intestinal|anclaje a la pared intestinal|fijarse a la pared intestinal|fijarse a la mucosa intestinal|anclarse a la pared intestinal|adhesión a la pared intestinal|se fija a la pared intestinal','¿Qué región es la cabeza?','¿Cuál es su función principal?','Pensá en cómo se mantiene en el intestino.'],
 ['Ventosas|ventosa|acetábulos|acetábulo','Cuatro|4|4 ventosas|cuatro ventosas|2 pares|dos pares','¿Qué estructuras circulares ves?','¿Cuántas hay en total?','Contá los discos del extremo anterior.'],
 ['Rostelo|rostellum','Doble corona de ganchos|dos hileras de ganchos|2 hileras de ganchos|dos coronas de ganchos|2 coronas de ganchos|doble fila de ganchos|doble corona|dos filas de ganchos','¿Qué estructura ocupa el ápice?','¿Cómo se disponen sus ganchos?','Pensá en el número de hileras.'],
 ['Cuello','Corto|breve|pequeño|corta|corto y estrecho|corto entre escólex y estróbila|corto entre el escólex y la estróbila|corto entre el escólex y el estróbilo','¿Qué zona une la cabeza y el cuerpo?','¿Cómo es su longitud relativa?','Comparala con la región segmentada.'],
 ['Estróbila|estróbilo|estrobila','Proglótides|proglótidos|segmentos|anillos|3 proglótides|tres proglótides|cadena de proglótides|cuerpo formado por proglótides|formado por proglótides|formada por proglótides','¿Cómo se llama el conjunto segmentado?','¿Qué unidades lo forman?','El corchete comprende el cuerpo después del cuello.'],
 ['Inmadura|inmaduro|proglótide inmadura|proglótido inmaduro','En desarrollo|en formación|en maduración|no desarrollado|sin desarrollar|poco desarrollado|aún en desarrollo|órganos en desarrollo|en desarrollo reproductivo|sin madurar|aparato reproductor en formación|aparato reproductor en desarrollo|órganos reproductores en formación|órganos reproductores en desarrollo','¿Qué tipo de proglótide es?','¿En qué estado está su aparato reproductor?','Es la más próxima al cuello.'],
 ['Madura|maduro|proglótide madura|proglótido maduro','Desarrollado|funcional|completo|desarrollados|órganos desarrollados|órganos reproductores desarrollados|aparato reproductor desarrollado|fértil|ya desarrollado|madurez sexual|órganos reproductores funcionales|aparato reproductor funcional|funcionales','¿Qué tipo de proglótide es?','¿En qué estado está su aparato reproductor?','Buscá las estructuras reproductoras del segmento intermedio.'],
 ['Grávida|grávido|proglótide grávida|proglótido grávido','Huevos|con huevos|útero lleno de huevos|útero con huevos|lleno de huevos|llena de huevos|tiene huevos|contiene huevos|muchos huevos|huevos embrionados|acumula huevos|útero grávido con huevos|el útero contiene huevos|útero que contiene huevos|útero repleto de huevos|útero lleno de huevos embrionados','¿Qué tipo de proglótide es?','¿Qué contiene el útero en esta etapa?','Es el segmento terminal, el más alejado del cuello.']
 ]},
 {id:'vih-virion',extra:[...repasoGenes,{zona:4,pregunta:'¿Cuál es la polaridad de cada copia del ARN genómico?',respuesta:'Positiva|positivo|de sentido positivo|sentido positivo|polaridad positiva|ARN positivo|ARN+|+|ARN monocatenario positivo',pista:'Pensá en el sentido del ARN mensajero.'}],siguiente:'vih1-genes',tema:'vih-1',titulo:'VIH-1 · estructura del virión',fuente:'GP Cursada · pp. 169–171 · revisión del virión maduro, PMC8876946',claves:['VIH','HIV','virión VIH','gp120','gp 120','gp41','gp 41','p17','p24','estructura VIH'],dibujar:virion,partes:[
 ['gp120|gp 120|glucoproteína 120|glicoproteína 120|glicoproteína gp120|glucoproteína gp120','CD4|receptor CD4|linfocito CD4|unión a CD4|unión al CD4|se une al CD4|se une a CD4|receptor de membrana CD4','¿Cuál es la glicoproteína externa?','¿A qué receptor se une primero?','Antes de unirse al correceptor reconoce una molécula del linfocito.'],
 ['gp41|gp 41|glucoproteína 41|glicoproteína 41|glicoproteína gp41|glucoproteína gp41','Fusión|fusión de membranas|fusión de las membranas|fusionar membranas|fusiona las membranas|fusión viral','¿Cuál es la glicoproteína transmembrana?','¿Qué proceso permite entre las membranas?','Pensá en qué sucede después de la unión.'],
 ['p17|p 17|ma|matriz p17','Matriz|matriz viral|ma|la matriz|matriz proteica','¿Qué proteína está bajo la envoltura?','¿Qué capa forma?','Rodea a la cápside.'],
 ['p24|p 24|ca|cápside p24','Cápside|cápside viral|cápside cónica|ca|capside del virus','¿Qué proteína forma el cono?','¿Cómo se llama esa cubierta interna?','Encierra el material genético.'],
 ['ARN|RNA|ARN monocatenario|ARN positivo|ARN monocatenario positivo|ARN de cadena simple|ARN monocatenario de sentido positivo|ARN monocatenario de polaridad positiva|ARN+|ARN monocatenario +|ARN de cadena simple positivo|ARN monocatenario (+)','Dos|2|dos copias|2 copias|dos copias monocatenarias|dos copias de ARN|dos copias de ARN monocatenario|dos copias de ARN monocatenario de sentido positivo','¿Qué ácido nucleico lleva el virión?','¿Cuántas copias monocatenarias lleva?','Distinguí el genoma del virión del material integrado.','genoma','El virión lleva dos copias de ARN monocatenario de sentido positivo. La descripción de doble cadena de la p. 169 es incorrecta.']
 ]},
 {id:'vih-historia',tipo:'serie',extra:repasoHistoria,tema:'vih-1',titulo:'VIH · historia natural sin tratamiento',claves:['VIH','HIV','SIDA','primoinfección VIH','primoinfección','síndrome retroviral agudo','síndrome de inmunodeficiencia adquirida','síndrome de punto de eficiencia','latencia clínica','carga viral','pre vih'],fuente:'GP Cursada · pp. 184–186 · NIH, fases del VIH y glosario',dibujar:curva,partes:[
 ['Aguda|fase aguda|infección aguda|primoinfección|infección primaria|aguda primaria','Pico|pico inicial|pico de viremia|pico de carga viral|pico inicial de viremia|pico inicial de carga viral|pico de la carga viral|aumenta hasta un pico|aumenta|aumenta mucho|muy alta|alta|sube|ascenso|aumento|elevada','¿Cuál es la primera fase?','¿Cómo cambia la carga viral al inicio?','Pensá en el primer cambio en la cantidad de virus en sangre.','tiempo','Puede haber síndrome retroviral agudo. La rápida replicación explica el pico de viremia.'],
 ['Crónica|fase crónica|infección crónica|latencia clínica|latencia','Descenso gradual|disminuyen|bajan|caen|descenso|descenso progresivo|descenso lento|caída progresiva|disminución gradual|disminuyen progresivamente|bajan lentamente|disminución|descienden','¿Qué fase suele cursar con pocos síntomas?','¿Qué tendencia sigue el recuento de linfocitos afectados durante años?','Pensá en el deterioro inmunitario a lo largo del tiempo.','tiempo','El recuento de CD4 baja de forma gradual. Durante la latencia clínica puede continuar la replicación, incluso sin síntomas.'],
 ['Sida|síndrome de inmunodeficiencia adquirida|síndrome de la inmunodeficiencia adquirida|fase de sida|etapa de sida','CD4|LT CD4|linfocitos T CD4|linfocitos CD4|T CD4|LTCD4|recuento de CD4','¿Qué síndrome corresponde a la fase avanzada?','¿Qué población de linfocitos cae marcadamente?','Pensá en la célula diana del virus.','tiempo','El deterioro inmunitario es avanzado y los CD4 son muy bajos. Este esquema resume tres fases. El tratamiento puede evitar la progresión.']
 ]},
 {id:'vih-edad',extra:repasoEdad,tema:'vih-1',titulo:'VIH · pruebas según la edad',claves:['VIH','HIV','VIH perinatal','exposición perinatal','VIH diagnóstico','diagnóstico VIH','anticuerpos maternos','VIH en niños','VIH en adultos'],fuente:'Casos educativos · GP Cursada, pp. 188–191 · Argentina, Ministerio de Salud, ETMI-PLUS, ed. 2025, pp. 13–14 y 19 · NIH, 25/06/2026',dibujar:edad,partes:[
 ['Prueba virológica|virológica|molecular|PCR|RT PCR|carga viral|prueba molecular|prueba virológica molecular|diagnóstico virológico|prueba de ácidos nucleicos|PCR viral|prueba de PCR|PCR para VIH|prueba virológica por PCR|carga viral por PCR|PCR de VIH|test molecular|NAT|método virológico molecular|método molecular|detección molecular|PCR de ARN|carga viral plasmática por PCR','Anticuerpos maternos|IgG materna|IgG maternas|anticuerpos de la madre|anticuerpos maternos circulantes|presencia de anticuerpos maternos|persistencia de anticuerpos maternos|persistencia de IgG materna|pueden persistir anticuerpos maternos|anticuerpos maternos transplacentarios|IgG materna transplacentaria|anticuerpos de origen materno','Con exposición perinatal, ¿qué tipo de prueba se usa?','¿Qué interfiere con la serología del lactante?','Pensá en el origen de los anticuerpos circulantes.','placenta','Los anticuerpos maternos pueden persistir en el lactante. Por eso el caso evalúa la detección molecular del virus.'],
 ['Tamizaje Ag/Ac|Ag Ac|Ag y Ac|antígeno y anticuerpos|antígenos y anticuerpos|anticuerpos y antígeno|Cuarta generación|4ta generación|4 generación|4ta|ELISA de cuarta generación|ELISA cuarta generación|ELISA 4ta generación|ELISA de 4ta generación|test de cuarta generación|prueba de cuarta generación|ELISA de 4 generación|prueba combinada Ag Ac|serología Ag Ac|serología de cuarta generación|tamizaje serológico de antígeno y anticuerpos|tamizaje de cuarta generación|antígeno p24 y anticuerpos|p24 y anticuerpos|tamizaje serológico Ag Ac|prueba de antígeno y anticuerpos','Confirmación|confirmar|confirmar el resultado|prueba confirmatoria|confirmación diagnóstica|estudios confirmatorios|confirmarlo|confirmación según algoritmo|prueba de confirmación|confirmar según el algoritmo local|carga viral confirmatoria|confirmar con carga viral|se debe confirmar|confirmar el diagnóstico|confirmar la infección','En el adulto, ¿qué detecta el tamizaje combinado? Indicá ambos blancos o la generación.','Ante un resultado reactivo, ¿qué paso general falta?','Pensá en el alcance de una prueba inicial.','anticuerpo','Un resultado reactivo aislado requiere confirmación. La guía de cursada menciona Western blot, pero no es un paso universal.']
 ]},
 {id:'inmunidad-tipos',dibujar:inmunizacion,tema:'inmunidad',titulo:'Inmunización · origen de la protección',tipo:'arbol',claves:['vacunas','vacuna','inmunidad','inmunización','inmunoglobulina','inmunoprofilaxis','inmunidad activa','inmunidad pasiva'],fuente:'Testimonios · p. 2 · CDC Pink Book, cap. 1',partes:[
 ['Activa artificial|artificial activa|inmunidad activa artificial|inmunización activa artificial','Memoria|memoria inmunológica|memoria inmunitaria|memoria inmune|células de memoria','¿Qué inmunidad induce una vacuna? Indicá tipo y origen.','¿Qué deja la respuesta para el futuro?','El organismo produce su propia respuesta.','escudo'],
 ['Pasiva artificial|inmunidad pasiva artificial|inmunización pasiva artificial|artificial pasiva','Anticuerpos|inmunoglobulinas|anticuerpos preformados|Ig|IgG','¿Qué inmunidad aporta una inmunoglobulina administrada? Indicá tipo y origen.','¿Qué recibe la persona ya formado?','La protección es inmediata y temporal.','anticuerpo'],
 ['Pasiva natural|inmunidad pasiva natural|natural pasiva|inmunización pasiva natural','IgG|inmunoglobulina G|anticuerpos IgG','¿Qué inmunidad se transfiere por la placenta? Indicá tipo y origen.','¿Qué clase de anticuerpo pasa?','Hay transferencia materna.','placenta']
 ]}
];

