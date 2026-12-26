/* Dos recorridos con el mismo impulso de las vagonetas. */
const corredoresMQ={
  rieles:escuadras,
  barcos:[{nombre:'Brisa'},{nombre:'Coral'}],
  carritos:[{nombre:'Rayo'},{nombre:'Cometa'}],
  tortugas:[{nombre:'Lima',img:'tortuga'},{nombre:'Coral',img:'tortuga'}],
  caracoles:[{nombre:'Canela',img:'caracol'},{nombre:'Ciruela',img:'caracol'}]
};
const equiposDe=q=>corredoresMQ[q.tipo];
function elegirAnimal(q){
  const playa=q.tipo==='tortugas';
  return `<p class="consigna">Elige tu ${playa?'tortuga':'caracol'}</p>
    <div class="escuadras eleccionAnimal">
    ${equiposDe(q).map(({nombre,img},i)=>boton('equipoMQ',`<span class="viaEquipo">Carril de ${i?'abajo':'arriba'}</span>
      <div class="fotoAnimal"><canvas width="408" height="${playa?251:168}" data-dibujo="${img}0" aria-hidden="true"></canvas></div>
      <b>${nombre}</b><span class="elegirme">Elegir ${icono('seguir',16)}</span>`,'grupoRiel via'+i,i)).join('')}</div>
    <p class="piePuzzle">${playa?'← La meta está a la izquierda':'La meta está a la derecha →'}</p>`;
}
function pistaAnimal(q,m){
  const playa=q.tipo==='tortugas';
  return `<div class="campoRiel pistaAnimal">
    <svg class="valleMQ" viewBox="0 0 660 360" preserveAspectRatio="none" aria-hidden="true">
      ${playa?costaMQ():senderoMQ()}
    </svg>
    <div class="metaRiel"><span>META</span></div>
    ${equiposDe(q).map(({nombre},i)=>`<div class="carrilMQ via${i}" data-via="${i}">
      <div class="carroMQ"><span>${i===m.equipo?'TÚ':'CPU'}</span><canvas width="408" height="${playa?251:168}" aria-label="${nombre}"></canvas></div>
    </div>`).join('')}
    <div class="salidaRiel" role="status">3</div>
  </div>`;
}
function costaMQ(){
  const palma=`<g><path d="M0 85Q0 40 15 0" fill="none" stroke="#995633" stroke-width="10"/><path fill="#118060" d="M15 0Q-29-32-47 12Q-32 3 8 4Q-23 6-19 40Q-4 19 16 5Q49 24 51 36Q53 10 24 1Q55-1 74 8Q45-28 21-5Q33-34 10-38Q16-24 15 0Z"/></g>`;
  return `<defs>
    <linearGradient id="cieloArena" x2="0" y2="1"><stop stop-color="#56cbf5"/><stop offset="1" stop-color="#fef9ce"/></linearGradient>
    <pattern id="granitosMQ" width="93" height="44" patternUnits="userSpaceOnUse"><ellipse cx="17" cy="11" rx="5" ry="2" fill="#eaad58"/><ellipse cx="65" cy="29" rx="3.7" ry="2" fill="#ffeeb2"/><circle cx="32" cy="39" r="2" fill="#df944e"/></pattern>
  </defs>
  <path fill="url(#cieloArena)" d="M0 0H660V104H0Z"/><circle cx="234" cy="46" r="32" fill="#fff6b2" stroke="#fff6b244" stroke-width="13"/>
  <path fill="#fcffff" d="M36 54Q42 39 55 43Q64 12 100 38Q128 33 135 54ZM398 45Q411 24 430 31Q452 3 475 29Q503 22 508 45Z"/>
  <path d="M0 85H660V170H0Z" fill="#24aacc"/><path fill="#30d9cf" d="M0 104Q130 120 297 107T660 102V170H0Z"/>
  <path fill="#389c8c" d="M68 85Q114 20 162 70Q185 50 224 85ZM400 85Q471 35 505 66Q584 3 660 65V85Z"/>
  <g transform="translate(618 21) scale(-.9 .92)">${palma}</g>
  <path fill="#ffda87" stroke="#ddfff5" stroke-width="9" d="M-9 124Q69 101 163 128T361 126T521 122T673 120V371H-9Z"/>
  <path fill="#f1be6a" d="M0 239Q130 231 353 239T660 237V360H0Z"/>
  <path fill="url(#granitosMQ)" d="M0 147H660V360H0Z"/>
  <path stroke="#fff6d0" stroke-width="4" stroke-dasharray="18 12" d="M0 237H660"/>
  ${[53,264,463,600].map((x,i)=>`<g transform="translate(${x} ${i%2?216:345}) rotate(${i*23})"><path fill="#fa8560" d="m0-11 3 8 9-2-7 6 5 8-10-4-8 5 4-9-8-5 9 1Z"/><circle r="2.6" fill="#ffc785"/></g>`).join('')}
  ${M.rango(12).map(i=>`<path d="M${(i*137)%640} ${90+i%4*5}h${9+i*2}" stroke="#adfffa" stroke-linecap="round" stroke-width="3"/>`).join('')}`;
}
function senderoMQ(){
  const seta=`<rect x="-7" y="-18" width="14" height="22" rx="6" fill="#fff2bc"/>
    <path d="M-24-12Q-20-45 0-45T24-12Z" fill="#f26746"/><g fill="#ffefc2"><circle cx="-10" cy="-25" r="5"/><circle cx="8" cy="-33" r="5"/></g>`;
  return `<defs>
    <pattern id="piedrasMQ" width="160" height="61" patternUnits="userSpaceOnUse"><ellipse cx="20" cy="24" rx="10" ry="4" fill="#eca970"/><ellipse cx="129" cy="7" rx="4" ry="3" fill="#bc7657"/><path d="M70 46h12" stroke="#ffd197" stroke-width="5" stroke-linecap="round"/></pattern>
  </defs>
  <path fill="#c0efde" d="M0 0H660V360H0Z"/>
  ${M.rango(16).map(i=>`<g transform="translate(${44*i} 88)"><rect x="-12" y="-66" width="24" height="87" fill="#658867"/><circle cy="${-58-(i%3)*20}" r="47" fill="${['#85c67a','#75b886','#57aa75'][i%3]}"/></g>`).join('')}
  <path fill="#256853" d="M0 0Q58 40 78 0H161Q144 46 91 52Q52 126 190 154H0ZM660 0H558Q618 116 490 142H660Z"/>
  ${M.rango(14).map(i=>`<circle cx="${i*52}" cy="${117-(i*31)%38}" r="54" fill="${i%2?'#338852':'#4fa852'}"/>`).join('')}
  <path fill="#91ca4e" d="M0 119Q104 105 209 118T416 113T660 118V360H0Z"/>
  ${[0,120].map(y=>`<g transform="translate(0 ${y})"><rect y="142" width="660" height="90" fill="#c98659"/><rect y="148" width="660" height="80" fill="#eeb97a"/><rect y="148" width="660" height="80" fill="url(#piedrasMQ)"/></g>`).join('')}
  ${[66,98,435,569,602].map((x,i)=>`<g transform="translate(${x} 119) scale(${i%2?.58:1})">${seta}</g>`).join('')}
  ${M.rango(15).map(i=>`<path transform="translate(${i*45} 254)" d="M0 0L-8-10 2-3 7-16 6-3 16-9 9 0Z" fill="#5aa93f"/>`).join('')}`;
}
