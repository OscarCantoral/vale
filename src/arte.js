/* Ilustraciones vectoriales de la galaxia y controles. */
const destellos='<path d="M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM18 2v5m-2.5-2.5h5M20 16v4m-2-2h4"/>';
const trazos={
  candado:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>',
  efectos:destellos,sinEfectos:destellos+'<path d="M2 2 22 22"/>',
  sonido:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5z" fill="currentColor"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>',
  silencio:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  ayuda:'<circle cx="12" cy="12" r="9.6"/><path d="M9 9a3 3 0 1 1 4.6 2.5c-1.2.8-1.6 1.2-1.6 2.1M12 17h.01"/>',
  imprimir:'<path d="M6 8V3h12v5M6 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-3M6 14h12v7H6zM17.5 11h.2"/>',
  casa:'<path d="m2 11 10-8 10 8M5 9v11h5v-6h4v6h5V9"/>',
  reloj:'<circle cx="12" cy="13.4" r="8.5"/><path d="M12 9v5l3 1.7M9.8 1.7h4.4M19 6.5l1.3-1.4"/>',
  infinito:'<path d="M12 12c-2-3-3.4-5-5.5-5a5 5 0 0 0 0 10c4.5 0 6.5-10 11-10a5 5 0 0 1 0 10c-2.1 0-3.5-2-5.5-5Z"/>',
  jugar:'<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" stroke-width="1" fill="currentColor"/>',
  pausa:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  seguir:'<path d="M4 12h16m-7-7 7 7-7 7"/>',atras:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  bien:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',cerrar:'<path d="m6 6 12 12M18 6 6 18"/>',
  repetir:'<path d="M4 10a8.5 8.5 0 1 1 2.1 8M4 4v6h6"/>',
  borrar:'<path d="M9 5h12v14H9l-7-7zM12 9l6 6m0-6-6 6"/>',
  libro:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Z M12 6v14"/>',
  juego:'<path d="M8 6h8c4 0 5 5 6 11 .3 3-3 4-5 1l-2-2H9l-2 2c-2 3-5 2-5-1C3 11 4 6 8 6Z"/><path d="M6 11h4M8 9v4m7-1h.01m2-2h.01"/>',
  voz:'<path d="M2 8h4l11-5v16L6 14H2ZM6 14l2 7h4l-2-5M20 8q3 3 0 6"/>',
  lista:'<path d="m3 6 1 1 2-3M10 6h11M3 12l1 1 2-3m4 2h11M3 18l1 1 2-3m4 2h11"/>'
};
function icono(nombre,tam=21){
  return `<svg aria-hidden="true" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${trazos[nombre]}</svg>`;
}
const cohete=`<svg viewBox="0 0 64 64" aria-hidden="true">
<defs><linearGradient id="casco" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".56" stop-color="#f5f8ff"/><stop offset="1" stop-color="#8c9cff"/></linearGradient></defs>
<g transform="rotate(43 32 32)"><path fill="#fe713f" d="M24 42Q21 53 32 63Q43 53 40 42"/><path fill="#ffdf40" d="M28 44Q26 51 32 57Q38 51 36 44"/>
<path fill="#ff645c" d="M23 27Q9 32 12 49L24 41M41 27Q55 32 52 49L40 41"/>
<path fill="url(#casco)" d="M32 1Q12 18 22 43L42 43Q52 18 32 1"/><path fill="#ff7660" d="M32 1Q25 7 23 14Q32 17 41 14Q39 7 32 1"/>
<circle cx="32" cy="25" r="7" fill="#5863bc"/><circle cx="32" cy="25" r="5" fill="#51e2ff"/><circle cx="30" cy="23" r="2" fill="#fff"/>
<path stroke="#7074d7" stroke-width="4" stroke-linecap="round" d="M24 43h16"/></g></svg>`;
function estrella(tam=24){
  return `<svg aria-hidden="true" width="${tam}" height="${tam}" viewBox="0 0 40 40">
  <path fill="#e67a18" d="M17.3 5Q20-1 23 5l4 8 9 1q6 1 2 6l-7 7 2 9q0 5-5 3l-8-4-8 4q-5 2-5-3l2-9-7-7q-4-5 2-6l9-1Z"/>
  <path fill="#ffca2c" d="M17.3 3Q20-2 23 3l4 8 9 1q6 1 2 6l-7 7 2 9q0 5-5 3l-8-4-8 4q-5 2-5-3l2-9-7-7q-4-5 2-6l9-1Z"/>
  <path fill="#ffea78" d="M18 3Q20 0 22 3l4 9 10 1-16 7L9 34l2-10-8-9 11-2Z"/>
  <path fill="#ffaf18" d="m20 20 10 5 2 10-12-4Z"/><path d="m15.5 14 4-8" stroke="white" stroke-width="2.8" stroke-linecap="round"/></svg>`;
}
function planeta(d,clave=''){
  const id='orbe'+d+clave;
  const colores=[['#dcff71','#76ed67','#0ac69b','#007b93','#124790'],['#9ffffd','#3edcff','#548bff','#5243cf','#302078'],['#fff482','#ffbb40','#ff753d','#e03446','#8b2069'],['#ffddf9','#ff88de','#de45d7','#962bd5','#391e8f']][d];
  const fondo=d===3?`<g fill="#f595fb" opacity=".48">
    <path d="M38 66Q102 85 180 42L180 76Q119 108 34 87ZM35 130Q89 117 150 94L195 120Q134 132 85 151Z"/></g>
    <path d="M60 112l4 6 8 1-7 4-1 7-3-7-7-2 6-3ZM141 43l3 5 6 1-5 4-1 6-3-5-6-1 5-4Z" fill="#ffdbf6"/>`:[
  `<path fill="#05cfa5" d="M46 50Q65 84 90 76T139 80Q153 95 184 75L190 123Q157 110 146 133T92 146Q51 127 36 124Z"/>
   <path fill="#1bb3ae" d="M29 83Q53 62 71 90T114 125Q145 124 142 140L94 173 40 151Z"/>
   <path fill="#9cf14f" d="M53 40Q94 32 90 49Q88 56 101 60Q103 69 84 68C70 66 71 76 62 76L44 71ZM149 38Q126 58 154 66Q161 70 177 64L174 38Z"/>
   <path fill="#5dda52" d="M184 80Q156 72 156 88Q154 99 147 104Q136 117 150 119T158 129L179 125ZM49 88Q78 103 64 116Q59 122 76 132T72 154L40 125Z"/>
   <path fill="#56cf5d" d="M100 155Q93 147 98 138Q103 130 122 135L146 143 131 157Z"/>
   <path fill="#effff0" opacity=".82" d="M63 61q-2-7 6-7 5-12 15-6 3 2 4 6 9 0 9 7Z M148 84q0-5 5-5 4-11 13-5 2 2 3 5 8 0 9 5Z"/>`,
  `<g transform="rotate(-15 110 90)"><path fill="#c1fdfb" opacity=".35" d="M28 49Q104 80 190 48v11Q129 93 28 58Z"/>
   <path fill="#5782ff" opacity=".52" d="M21 63Q98 101 196 70V92Q115 120 25 84Z"/>
   <path fill="#6141d1" opacity=".52" d="M20 111Q121 141 195 112v13Q108 154 20 121Z"/>
   <path fill="#93cdff" opacity=".53" d="M27 95Q96 124 190 97v5Q98 133 29 100ZM40 133Q100 156 174 137v9Q102 168 40 143Z"/></g>
   <g fill="#2627ba" opacity=".24"><ellipse cx="74" cy="65" rx="7" ry="5" transform="rotate(-34 74 65)"/><circle cx="64" cy="77" r="3.5"/><circle cx="145" cy="60" r="4"/></g>`,
  `<path d="M32 74Q67 31 101 58T160 65T188 78M45 107Q83 88 67 119T102 154M142 136Q123 117 168 109T177 135" fill="none" stroke="#ef4725" opacity=".3" stroke-width="13"/>
  <g fill="#cf3d25" opacity=".36"><ellipse cx="68" cy="75" rx="9" ry="7" transform="rotate(-35 68 75)"/><circle cx="78" cy="61" r="3.7"/><circle cx="150" cy="64" r="6"/><ellipse cx="132" cy="134" rx="11" ry="7"/><circle cx="154" cy="122" r="4"/></g>`][d];
  const detalle=d===3?`<g fill="none" stroke-linecap="round">
    <path d="M37 96C29-5 177-14 183 76" stroke="#3c267f" stroke-width="15"/>
    <path d="M37 93C29-9 177-17 183 73" stroke="#9deeff" stroke-width="7"/>
    <path d="M47 122l-4-36M182 109l-4-36" stroke="#2a205e" stroke-width="27"/>
    <path d="M39 120l-4-32M189 106l-4-32" stroke="#ffb431" stroke-width="18"/>
    <path d="M37 112l-3-22M188 98l-3-22" stroke="#fff295" stroke-width="6"/>
    <path d="M18 56V35l-12 5M202 49V23l14 4" stroke="#ffe185" stroke-width="4"/></g>
    <g fill="#ffdc54"><ellipse cx="14" cy="56" rx="6" ry="5"/><ellipse cx="198" cy="49" rx="6" ry="5"/></g>`:[
   `<g stroke="#0f9763" stroke-width="4" stroke-linecap="round" fill="none"><path d="M112 37q-4-15-17-20M110 35q1-16 12-19"/></g>
    <path fill="#22d457" d="M107 27C91 31 81 20 76 5Q105 1 107 27Z"/><path fill="#bdff61" d="M76 5Q105 1 107 27Q93 12 76 5Z"/>
    <path fill="#52ed54" d="M112 23Q114-1 145 5Q136 28 112 23"/><path fill="#caff5d" d="M112 23Q114-1 145 5Q123 10 112 23"/>
    <g fill="#e8fff9"><path d="M26 101q-1-7 8-7 6-14 19-6 4 3 4 7 9-1 11 6Z"/><path d="M153 63q0-6 8-6 6-13 17-5 2 2 3 5 7 0 9 6Z"/></g>`,
    `<path fill="none" d="M15 91C-8 134 228 133 205 91" transform="rotate(-19 110 91) translate(0 7)" stroke="#474fd6" stroke-width="13"/>
    <path fill="none" d="M15 91C-8 134 228 133 205 91" transform="rotate(-19 110 91) translate(0 4)" stroke="#94bcff" stroke-width="12"/>
    <path fill="none" d="M15 91C-8 134 228 133 205 91" transform="rotate(-19 110 91) translate(0 2)" stroke="#ecfcff" stroke-width="7"/>`,
    ''][d];
  const atras=d===3?'':['',
    `<ellipse cx="110" cy="95" rx="96" ry="29" transform="rotate(-19 110 95)" fill="none" stroke="#9fa7ff" stroke-width="12"/>`,
    `<path fill="#fd5133" d="M61 132Q30 104 36 52L54 66Q47 38 68 11L76 34Q109 23 125 0Q137 16 128 32Q166 25 167 9Q177 34 168 52L188 42Q175 70 179 95L154 129Z"/>
    <path fill="#ff9e18" d="M63 114Q45 90 50 71L63 78Q56 45 70 32L79 48Q106 25 120 15L113 40Q146 39 162 25L157 68L177 58L159 105Z"/>`][d];
  const mirada=`<g fill="#151440">${[87,133].map((x,i)=> d===1&&i?'<path d="M126 88q6-10 14-2" stroke="#151440" fill="none" stroke-width="5" stroke-linecap="round"/>':`<ellipse cx="${x}" cy="87" rx="6.4" ry="9.7"/><circle cx="${x-1.5}" cy="83" r="2.3" fill="white"/>`).join('')}</g>
  ${d===2?'<path d="m77 69 16 5m35 0 16-5" stroke="#7f3037" stroke-linecap="round" stroke-width="4"/>':''}
  <ellipse cx="75" cy="99" rx="9" ry="4.8" fill="#ff8289" opacity=".82"/><ellipse cx="145" cy="99" rx="9" ry="4.8" fill="#ff8289" opacity=".82"/>
  <path d="M98 96Q109 100 122 95C122 115 99 117 98 96" fill="#27153d"/>
  <path d="M102 106Q109 101 118 105Q111 114 102 106" fill="#ff7086"/>`;
  return `<svg class="planeta" aria-hidden="true" viewBox="0 0 220 168">
  <defs><radialGradient id="${id}" cx=".33" cy=".18" r=".85">${colores.map((color,i)=>`<stop offset="${[0,.3,.61,.86,1][i]}" stop-color="${color}"/>`).join('')}</radialGradient>
  <radialGradient id="${id}s" cx=".41" cy=".32" r=".7"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="${colores[4]}" stop-opacity=".35"/><stop offset="1" stop-color="${colores[1]}" stop-opacity=".58"/></radialGradient>
  <clipPath id="${id}c"><circle cx="110" cy="91" r="65"/></clipPath></defs>
  <g>${atras}<circle cx="110" cy="91" r="65" fill="url(#${id})"/>
  <g clip-path="url(#${id}c)">${fondo}<circle cx="110" cy="91" r="65" fill="url(#${id}s)"/>
  <path d="M60 61q8-16 30-25" stroke="white" opacity=".52" stroke-width="6" stroke-linecap="round" fill="none"/>
  <circle cx="99" cy="33" r="2.7" fill="#fff" opacity=".67"/></g>
  <circle cx="110" cy="91" r="64" stroke="white" opacity=".23" fill="none" stroke-width="2"/>
  <g transform="rotate(${[-6,-8,6,-7][d]} 110 93) translate(0 ${d===1?-9:0})">${mirada}</g>${detalle}
  </g></svg>`;
}
function cielo(){
  let seed=33;
  function r(){seed=(seed*16807)%2147483647; return seed/2147483647}
  const estrellas=Array.from({length:185},(_,i)=>{
    const x=r()*1440,y=r()*940;
    if(x>337&&x<1103&&y<352)return "";
    return i%12?`<circle cx="${x}" cy="${y}" r="${r()*1.65+.5}" fill="${i%2?'#acbaff':'white'}" opacity="${.23+r()*.7}"/>`:
      `<path d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8Z" transform="translate(${x} ${y}) scale(${.5+r()*.8})" fill="${i%24?'#ffdd79':'#c4bcff'}"/>`;
  }).join('');
  return `<svg viewBox="0 0 1440 940" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="rayo" x2="1" y2="0"><stop stop-color="#aacaff"/><stop offset="1" stop-color="#798cff" stop-opacity="0"/></linearGradient>
    <radialGradient id="luna" cx=".66" cy=".28" r=".7"><stop stop-color="#885de9"/><stop offset="1" stop-color="#28205e"/></radialGradient></defs>
    ${estrellas}
    <g fill="none" stroke-width="1.5" stroke="#b2a2ff" opacity=".24"><path d="m1290 397 78 51-29 58 81 40M40 634l70-58 26 62-35 68"/><path stroke-dasharray="6 9" d="M-30 212Q275 420 403 105T989-41M941 962Q967 778 1231 785T1497 554"/></g>
    <g fill="#c6ccff" opacity=".65">${[[1290,397],[1368,448],[1339,506],[1420,546],[40,634],[110,576],[136,638],[101,706]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>
    <g transform="translate(102 246) rotate(-26)" opacity=".72"><ellipse rx="83" ry="19" stroke="#a277ef" fill="none" stroke-width="7"/><circle r="48" fill="url(#luna)"/><ellipse cx="-16" cy="-20" rx="11" ry="8" fill="#42367c" opacity=".75"/><circle cx="6" cy="-9" r="5" fill="#483991" opacity=".55"/><path d="M-83 0C-83 26 83 26 83 0" fill="none" stroke="#b098ff" stroke-width="7"/></g>
    <g transform="translate(1210 223) rotate(-30)"><path d="M0-2 170 0 0 2Z" fill="url(#rayo)"/><circle r="3" fill="#feffff"/></g>
    <g transform="translate(212 790) rotate(-32)"><path d="M0-2 170 0 0 2Z" fill="url(#rayo)"/><circle r="3" fill="white"/></g>
    <g transform="translate(1378 804)" opacity=".63"><circle r="96" fill="url(#luna)"/><g fill="#402a91"><ellipse cx="-6" cy="-60" rx="21" ry="10"/><circle cx="-54" cy="-10" r="13"/><circle cx="20" cy="-28" r="7"/></g></g>
  </svg>`;
}
