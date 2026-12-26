/* Miniaturas de la regata y el circuito. Comparten el motor de las demás carreras. */
const juguete=q=>q.tipo==='barcos'||q.tipo==='carritos';
function miniJuguete(q,i){
  const tono=i?'#f84d30':'#2870ea',oscuro=i?'#af222c':'#20439b',detalle=i?'#ffe665':'#71fff6';
  const aro=x=>`<g transform="translate(${x} 72)"><circle r="17" fill="#29283b"/><circle r="11" fill="#b3c8dd" stroke="#161b35" stroke-width="2"/>
    <path class="aroJuguete" d="M0-10v20M-10 0H10" stroke="#fff" stroke-width="4"/><circle r="4" fill="#354567"/></g>`;
  const vela=`<path d="M82 70V5" stroke="#4a3849" stroke-width="5"/><path d="M80 4 47 9 80 17" fill="${tono}"/>
    <path d="M77 19Q57 45 27 57H77Z" fill="${detalle}"/><path d="M77 31Q64 49 54 57H77Z" fill="${tono}"/>
    <path d="M88 5 Q137 26 151 57H88Z" fill="#fffef9" stroke="${oscuro}" stroke-width="2"/>
    <path d="M90 9Q124 28 130 56H90Z" fill="${tono}"/><path d="M104 29 108 37 116 38 110 44 112 52 104 48 96 52 98 44 92 38 101 37Z" fill="#fff"/>
    <path d="M12 64H109Q147 64 170 58L148 84H32Z" fill="${tono}" stroke="${oscuro}" stroke-width="4"/>
    <path d="M21 70H157L152 75H25Z" fill="#fff"/><path d="M25 86Q45 78 65 86T105 86T145 86" stroke="#c2f9ff" stroke-width="5" fill="none"/>`;
  const coche=`<path d="M10 29H46L37 37H27L33 50H20Z" fill="${oscuro}"/>
    <path d="M10 68 14 48 40 44 64 19Q69 15 102 17Q110 17 137 44L164 51 172 71H10Z" fill="${tono}" stroke="${oscuro}" stroke-linejoin="round" stroke-width="4"/>
    <path d="M52 44 72 23H82V44ZM90 23H102L125 44H90Z" fill="#3f3860"/><path d="M94 24H102L118 40H111ZM74 24H80L63 43H58Z" fill="#a1e6ff"/>
    <path d="M9 60H170V68H9Z" fill="${detalle}"/><path d="M156 51H165L169 58H156Z" fill="#fff9c3"/>
    <circle cx="89" cy="61" r="16" fill="white" stroke="${oscuro}" stroke-width="2"/>
    <text x="89" y="69" font-size="23" font-weight="900" text-anchor="middle" fill="${oscuro}">${i+1}</text>${aro(41)}${aro(139)}`;
  return dibujo('180 92',q.tipo==='barcos'?vela:coche,'miniJuguete');
}
function elegirJuguete(q){
  return `<p class="consigna">Elige tu ${q.tipo==='barcos'?'barquito':'carrito'}</p>
    <div class="escuadras">${equiposDe(q).map(({nombre},i)=>boton('equipoMQ',
      `<span class="viaEquipo">Carril ${i+1}</span>${miniJuguete(q,i)}<b>${nombre}</b><span class="elegirme">Elegir ${icono('seguir',16)}</span>`,'grupoRiel via'+i,i)).join('')}</div>
    <p class="piePuzzle">¡Resuelve las multiplicaciones para llegar primero!</p>`;
}
// Personajes de la orilla y de la panadería. La emoción se decide después de la entrega.
function personaMQ(id,feliz=null){
  const piel=['#ffd099','#b96948','#ed9f6e','#985839','#ffc497','#cc7955','#f9af78'][id],
    pelo=['#513049','#30203c','#793831','#272238','#db7336','#483039','#351f31'][id],
    tela=['#3168da','#ef4d44','#25aca1','#9863df','#e43c72','#e7901b','#2890c4'][id];
  return `<g>
    ${id%2?`<g fill="${pelo}"><circle cx="60" cy="44" r="39"/><circle cx="28" cy="30" r="16"/><circle cx="92" cy="30" r="16"/></g>`:''}
    <path d="M12 112Q14 77 60 77T108 112" fill="${tela}"/>
    <path d="M46 81Q59 104 74 81" fill="#fff"/>
    <g fill="${piel}"><circle cx="25" cy="51" r="9"/><circle cx="95" cy="51" r="9"/><rect x="24" y="9" rx="33" width="72" height="76"/></g>
    <path d="${id%3===0?'M23 51Q14 11 42 10Q48 2 60 7L75 2 73 7Q102 8 96 50L86 27Q70 38 36 25Z':id%3===1?'M21 50Q16 5 61 6Q104 6 98 50Q82 47 71 25Q51 45 31 43L23 55Z':'M23 50Q12 3 60 4Q108 5 96 50L86 33 80 39 76 30Q57 37 43 27L35 34 31 29Z'}" fill="${pelo}"/>
    <g fill="#362438"><ellipse cx="44" cy="53" rx="3.6" ry="5"/><ellipse cx="76" cy="53" rx="3.6" ry="5"/></g>
    <path d="M33 61h7m40 0h7" stroke="#ff786d" stroke-width="5" opacity=".56" stroke-linecap="round"/>
    <g fill="none" stroke="#50253b" stroke-width="3" stroke-linecap="round">
    ${feliz===false?'<path d="M38 42l13 6m18 0 13-6M50 72Q60 61 70 72"/>':feliz?'<path d="M45 63Q60 91 75 63Z" fill="#9b3545"/><path stroke="#fff" d="M50 65h20"/>':'<path d="M53 67Q60 70 67 67"/>'}</g>
    <g fill="${piel}"><ellipse cx="20" cy="105" rx="12" ry="8"/><ellipse cx="100" cy="105" rx="12" ry="8"/></g>
  </g>`;
}
function pistaJuguete(q,m){
  const agua=q.tipo==='barcos';
  const paisaje=`<rect width="800" height="400" fill="#b0e7ff"/><circle cx="125" cy="48" r="31" fill="#fff6a6"/>
    <path d="M0 78Q96 3 210 69T420 70T637 64T810 50V123H0" fill="#68b87a"/>
    <path d="M0 83Q134 49 241 82T440 77T800 77V130H0Z" fill="#abdc68"/>
    <path d="M0 96H800V141H0Z" fill="#fdcd84"/>
    ${[0,1].map(i=>`<g transform="translate(${234+213*i} 1) scale(.94)">${personaMQ(i,true)}</g>`).join('')}
    <path d="M0 108H800V400H0Z" fill="${agua?'#44c5e6':'#625f7f'}"/>
    <path d="M0 108H800" stroke="${agua?'#ddfaff':'#e25151'}" stroke-width="11"/>
    ${agua?M.rango(45).map(i=>`<path d="M${(i*149)%802} ${119+i*49%275}q9 5 18 0t18 0" stroke="#a9f3ff" opacity=".7" fill="none" stroke-width="3"/>`).join(''):
       '<path d="M0 393H800" stroke="#e25151" stroke-width="14"/><path d="M0 108H800M0 393H800" stroke="#fff" stroke-width="12" stroke-dasharray="30 30"/>'}
    <path d="M0 254H800" stroke="#fff" stroke-dasharray="${agua?'9 15':'35 24'}" stroke-linecap="round" stroke-width="6" opacity=".78"/>`;
  return `<div class="campoRiel pistaJuguetes">
    ${dibujo('800 400',paisaje,'valleMQ').replace('<svg ','<svg preserveAspectRatio="none" ')}
    <div class="metaRiel"><span>META</span></div>
    ${equiposDe(q).map((e,i)=>`<div class="carrilMQ via${i}"><div class="carroMQ"><span>${i===m.equipo?'TÚ':'RIVAL'}</span>${miniJuguete(q,i)}</div></div>`).join('')}
    <div class="salidaRiel" role="status">3</div></div>`;
}
