/* Torre de bloques. El rey avanza un piso por cada producto correcto. */
function monarcaMQ(){
  return `<svg class="monarcaMQ" viewBox="0 0 104 120" aria-label="El rey">
    <g stroke="#512543" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#bd2942" d="M38 69Q17 64 10 108L75 102 82 79Q70 62 38 69Z"/>
      <path fill="#693459" d="M36 93L35 110Q23 114 29 118H50V99ZM57 95V118H82Q82 110 70 110V97Z"/>
      <path fill="#ec3e49" d="M35 68L27 102Q55 108 78 102L68 68Z"/>
      <path d="M32 92H73V98H32Z" fill="#522e55"/><rect x="49" y="90" width="12" height="10" fill="#ffcf40"/>
      <path fill="#fff2da" d="M31 65Q13 70 29 80L46 76 70 79Q90 79 71 64Z"/>
      <path fill="#ffb472" d="M28 38Q6 43 24 65Q20 81 43 82L71 74Q92 69 84 50L78 34Z"/>
      <path fill="#8f3f22" d="M22 42Q14 61 26 70L36 76 37 44ZM28 64Q20 86 52 88Q85 85 82 63L62 69Z"/>
      <ellipse fill="#ffc08b" cx="29" cy="59" rx="8" ry="9"/>
      <path fill="#f98a56" d="M61 57Q79 50 76 64L62 66"/>
      <path fill="#ae4d29" d="M59 62Q48 57 42 65L34 66Q45 81 59 70Q68 79 83 69L77 66Q69 58 59 62Z"/>
      <g stroke="none" fill="#302039"><ellipse cx="48" cy="54" rx="3.9" ry="5.7"/><ellipse cx="74" cy="52" rx="3.4" ry="5.1"/></g>
      <path class="cejasRey" d="M42 45L52 42M69 41L77 43" fill="none"/>
      <path fill="#ffb624" d="M24 41L13 10L37 23 51 5 62 22 89 8 81 39Z"/>
      <path d="M22 33L82 31V40L23 43Z" fill="#ffeb64"/>
      <g fill="#ffe558"><circle cx="13" cy="10" r="5"/><circle cx="51" cy="6" r="5"/><circle cx="89" cy="8" r="5"/></g>
      <path fill="#39d4ff" d="M44 36L52 27 61 35 53 45Z"/>
    </g>
  </svg>`;
}
function muroMQ(){
  return `<svg class="valleMQ" viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">
    <defs>
     <pattern id="piedraReal" width="100" height="56" patternUnits="userSpaceOnUse">
       <rect width="100" height="56" fill="#2d2853"/>
       <g fill="#484078" stroke="#645894" stroke-width="1.5"><rect x="2" y="2" width="96" height="24" rx="5"/><rect x="-48" y="30" width="96" height="24" rx="5"/><rect x="52" y="30" width="96" height="24" rx="5"/></g>
     </pattern>
     <linearGradient id="luzTorre" x2="0" y2="1"><stop stop-color="#633b87"/><stop offset="1" stop-color="#221836"/></linearGradient>
    </defs>
    <rect width="500" height="400" fill="url(#piedraReal)"/>
    <path fill="url(#luzTorre)" stroke="#31244e" stroke-width="7" d="M120 390V167Q120 70 250 47Q380 70 380 167V390Z"/>
    ${[21,416].map(x=>`<g transform="translate(${x} 48)">
      <path d="M0 0H64V110L32 140 0 110Z" fill="#ae244b" stroke="#ffd778" stroke-width="4"/>
      <path fill="#ffcc4e" d="M12 60L25 71 32 54 39 71 52 60 46 88 17 88Z"/>
     </g>`).join('')}
    <path stroke="#9389b0" stroke-width="12" fill="#232044" d="M399 368V309Q400 282 435 280Q470 282 471 309V368Z"/>
    <path fill="#734e46" d="M404 368V311Q435 265 466 311V368Z"/>
    <path d="M410 324H460M410 349H460" stroke="#402e3b" stroke-width="9"/><circle cx="449" cy="337" r="6" fill="#ffcd5b"/>
    <path fill="#63578e" d="M0 368H500V400H0Z"/><path stroke="#bba9d3" stroke-width="6" d="M0 371H500"/>
  </svg>`;
}
const alturaRey=(q,m)=>35+57*m.i/q.meta;
function torreReal(q,m){
  const fuego=q.trampa==='fuego';
  return `${vidasMision(q,m,'Bloques')}
    <div class="torreMQ" style="--piso:${57/q.meta}%;--suelo:${alturaRey(q,m)}%">
     ${muroMQ()}
     <div class="trampaMQ ${fuego?'llamasMQ':'puasMQ'}" role="img" aria-label="${fuego?'Llamas':'Púas'}">${'<i></i>'.repeat(15)}</div>
     <div class="puertaReal"></div>
     ${monarcaMQ()}
     ${q.retos.map((p,i)=>i<m.i?'':`<div class="piedraMQ ${i===m.i?'iluminadaMQ':''}" style="top:${35+i*57/q.meta}%">
       <b>${formulaCorta(p)}</b></div>`).join('')}
    </div>${entrada(false,'Resuelve el bloque dorado',s.borrador,'Romper')}`;
}
function acercarTrampa(q,m){
  const techo=$('.trampaMQ');if(!techo)return;
  const transcurrido=s.repaso||!q.segundos?0:1-s.ms/(1000*q.segundos);
  const peligro=1-m.vidas/q.vidas*(1-transcurrido);
  techo.style.bottom=(94-(alturaRey(q,m)-24)*peligro)+'%';
}
function romperBloque(q,m,n){
  const p=q.retos[m.i],bloque=$('.iluminadaMQ');
  if(n!==M.producto(p)){
    m.vidas--;anotarError(p);
    if(!m.vidas)return finalCastillo(q,m,false,false);
    acercarTrampa(q,m);guardar();
    $('.saludMQ').innerHTML='♥'.repeat(m.vidas)+'<i>'+ '♥'.repeat(q.vidas-m.vidas)+'</i>';
    $('.saludMQ').setAttribute('aria-label',m.vidas+' vidas');
    animar(bloque,[{translate:'-5px'},{translate:'5px'},{translate:'0'}],228);
    mensaje('¡Cuidado! La trampa se acerca.');return;
  }
  tocar();m.i++;m.bien++;
  m.ultima='¡Bien! '+M.formula(p);
  premio(bloque,12);
  bloque.classList.add('escombrosMQ');
  bloque.innerHTML='<i></i>'.repeat(6);
  $('.torreMQ').style.setProperty('--suelo',alturaRey(q,m)+'%');
  $('.marchaMQ span').textContent='Bloques · '+m.i+' / '+q.meta;
  $('#mensaje').textContent='';
  despues(475,()=>{
    if(m.i===q.meta)return finalCastillo(q,m,true,false);
    actualizarJuego();
  });
}
function finalCastillo(q,m,ok,agotado){
  const torre=$('.torreMQ');
  torre.classList.add(ok?'escapaMQ':'atrapadoMQ');
  $('#mensaje').textContent='';
  $('#resolver').inert=true;
  const aviso=$('.saludMQ');
  aviso.textContent=ok?'¡A salvo!':agotado?'Tiempo':'Sin vidas';
  aviso.setAttribute('aria-label',aviso.textContent);
  if(ok)aviso.classList.add('salvadoMQ');
  if(agotado)anotarError(q.retos[m.i]);
  if(ok){premio($('.monarcaMQ'),20);golpeSonoro(715,.08)}
  else tocar(false);
  despues(1390,()=>calificar(ok,ok?'¡Salvaste al rey!':'El rey quedó atrapado',agotado,
    ok?'Llegaste hasta la puerta del castillo.':'Rompiste '+m.i+' de '+q.meta+' bloques.'));
}
