/* Benito. La despedida y la mesa de la cena corresponden a momentos distintos. */
function fotoBenito(){
  return `<img class="fotoBenito" src="${fuentesPNG.retoBenito}" alt="El tío Jairo sujeta la jaula de Benito, un conejito de color crema.">`;
}
function panelBenito(q,m){
  const p=q.retos[m.i];
  return `<div class="tratoMQ">
    ${estadoRonda(q,m,'Pregunta')}
    <div class="escenaBenito">${fotoBenito()}
      <div class="vozBenito"><b>Tío Jairo</b><span>${formulaCorta(p)} = ?</span></div>
      <div class="despedidaMQ" hidden><span>El tío Jairo se llevó a Benito…</span></div>
    </div>
    ${entrada(false,'Escribe el resultado',s.borrador,'Responder')}</div>`;
}
function responderBenito(q,m,n){
  const p=q.retos[m.i];
  if(n!==M.producto(p))return finBenito(q,m,false,false);
  tocar();m.i++;m.bien++;m.ultima='✓ '+M.formula(p);
  if(m.i===q.meta)return finBenito(q,m,true,false);
  actualizarJuego();premio($('.vozBenito'),8);
}
function finBenito(q,m,ok,tiempoAgotado){
  $('#resolver').inert=true;
  if(ok){
    $('.vozBenito span').textContent='¡Trato hecho!';
    premio($('.fotoBenito'),25);
  }else{
    anotarError(q.retos[m.i]);
    $('.fotoBenito').setAttribute('aria-hidden','true');
    $('.vozBenito').setAttribute('aria-hidden','true');
    $('.despedidaMQ').hidden=false;
    $('.ultimo').textContent='';
  }
  despues(ok?760:1650,()=>calificar(ok,ok?'¡Salvaste a Benito!':'Esa noche, en la cena…',tiempoAgotado,
    ok?'Acertaste las '+q.meta+' preguntas. Tu tío cumplió su palabra y Benito se queda contigo.':'Nunca más volviste a ver a Benito. Al servir la cena, alguien te dijo…'),!ok);
}
function historiaBenito(ok){
  return `<div role="img" aria-label="${ok?'Benito corre libre con su zanahoria':'Un guiso humeante sobre la mesa de la cocina vacía'}" class="desenlaceBenito ${ok?'libre':'cenaVacia'}" style="background-image:url(${fuentesPNG.finalBenito})"></div>
   ${ok?'':`<div class="guisoMQ">«Prueba el guiso. Es de conejo».<br><strong>¿De conejo…? 🤔</strong></div>`}`;
}
/* Cocina hecha con piezas vectoriales. El chorro solo apunta al insecto elegido. */
function cocinaMQ(){
  const envases=M.rango(4).map(i=>`<g transform="translate(${419+53*i} ${215-i%2*17})">
    <rect x="-17" y="3" width="39" height="${63+i%2*17}" rx="7" fill="#cce7da" stroke="#648487" stroke-width="3"/>
    <rect x="-14" y="19" width="33" height="${42+i%2*17}" rx="4" fill="${['#e97755','#f3cc80','#7ac07f','#fcf0cc'][i]}"/>
    <rect x="-17" width="39" height="10" rx="2" fill="#4c6473"/><rect x="-10" y="12" width="6" height="32" rx="2" fill="#fffc"/>
   </g>`).join('');
  return `<svg viewBox="0 0 660 367" class="valleMQ" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="azulejoCasa" width="66" height="66" patternUnits="userSpaceOnUse">
        <rect width="66" height="66" fill="#c1e8e1"/><rect x="2" y="2" width="62" height="62" rx="5" fill="#8acbc6"/>
        <path d="M5 58V9Q5 6 10 6H57" stroke="#a8ded8" stroke-width="3" fill="none"/>
      </pattern><linearGradient id="tablaCasa" x2="0" y2="1"><stop stop-color="#f8c183"/><stop offset="1" stop-color="#e3985b"/></linearGradient>
    </defs>
    <rect width="660" height="367" fill="url(#azulejoCasa)"/>
    <g transform="translate(10 30)">
      <rect x="10" y="5" width="169" height="189" rx="10" fill="#548995"/><rect x="10" width="169" height="189" rx="10" fill="#fff6df"/>
      <rect x="21" y="9" width="147" height="170" fill="#9fdef8"/>
      <circle cx="127" cy="60" r="29" fill="#ffde83"/>
      <path d="M21 151Q55 101 100 123T168 102V179H21" fill="#83be83"/><path d="M21 138Q76 128 168 161V179H21" fill="#53a587"/>
      <path d="M96 4V180M20 87H169" stroke="#fff6df" stroke-width="9"/>
      <path d="M5 -15H185V37Q170 55 155 37Q140 55 125 37Q110 55 95 37Q80 55 65 37Q50 55 35 37Q20 55 5 37" fill="#ff785b"/>
      <path d="M26 -14V38M56 -14V38M86 -14V38M116 -14V38M146 -14V38M176 -14V38" stroke="#ffad75" stroke-width="13"/>
    </g>
    <path d="M0 275H660V367H0" fill="url(#tablaCasa)"/>
    <path stroke="#9d503d" stroke-width="8" d="M0 275H660M0 336H660"/>
    <path d="M0 343H660M48 285L26 333M627 285L646 333" stroke="#ffc990" stroke-width="3"/>
    <ellipse cx="510" cy="286" rx="119" ry="7" fill="#674a5544"/>${envases}
    <path d="M0 14H660" stroke="#344659" stroke-width="26"/><path d="M0 22H660" stroke="#da9054" stroke-width="9"/>
  </svg>`;
}
function pulverizadorMQ(){
  return `<svg class="pulverizadorMQ" viewBox="0 0 176 182" aria-label="Pulverizador">
    <path fill="#fdc078" stroke="#87472e" stroke-width="4" d="M0 163L31 98Q32 83 49 71L75 52Q95 52 96 69L76 98L93 139L77 182H0Z"/>
    <g transform="rotate(15 90 100)" stroke="#1d3753" stroke-width="4" stroke-linejoin="round">
      <path d="M110 64Q136 60 144 28L127 24L101 48Z" fill="#fd9139"/>
      <path d="M78 62V43L51 41L53 26Q62 15 89 15H138V35L106 41V67" fill="#fff8cd"/>
      <path d="M132 10H157V38H132Z" fill="#e36a46"/>
      <path d="M71 52H112V68H71Z" fill="#237d89"/>
      <path d="M65 66H117Q112 88 121 101Q151 140 134 188H54Q30 132 59 103Q77 86 65 66" fill="#4796e1"/>
      <path d="M75 79Q91 101 71 117L64 138" fill="none" stroke="#afe4fe" stroke-width="9" stroke-linecap="round"/>
      <circle cx="98" cy="139" r="27" fill="#fff8c5"/>
      <ellipse cx="98" cy="139" rx="8" ry="13" fill="#3d3954"/>
      <path d="M88 127L86 123M110 124L108 128M83 139H114" stroke-linecap="round"/>
      <path d="M79 158L117 120" stroke="#ff654c" stroke-width="6"/>
    </g>
    <path d="M34 97Q48 88 67 93Q79 101 67 112L49 116Q82 120 69 134L45 140Q77 144 65 158L44 160" stroke="#87472e" stroke-width="4" fill="#ffc375" stroke-linecap="round"/>
  </svg>`;
}
function panelPlagas(q,m){
  const sitios=m.insectos.length===3?[[42,30],[81,29],[61,67]]:[[44,31],[76,61]];
  return `${vidasMision(q,m,'Eliminados')}<div class="plagasMQ">
    ${cocinaMQ()}${insectosVisibles(q,m,sitios)}
    <div class="rocioMQ"></div>${pulverizadorMQ()}
    <div class="selloLimpio" hidden></div>
  </div>${entrada(false,'Resuelve cualquier insecto',s.borrador,'Eliminar')}`;
}
function rociarBicho(presa){
  const envase=$('.pulverizadorMQ'),fondo=$('.plagasMQ'),nube=$('.rocioMQ');
  const a=envase.getBoundingClientRect(),b=presa.getBoundingClientRect(),c=fondo.getBoundingClientRect();
  const x=a.left+a.width*.975,y=a.top+a.height*.24;
  const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
  const ang=Math.atan2(dy,dx);
  Object.assign(nube.style,{left:(x-c.left)+'px',top:(y-c.top)+'px',width:Math.hypot(dx,dy)+'px',rotate:ang+'rad'});
  nube.innerHTML='<i></i>'.repeat(18);
  envase.style.transformOrigin='97.5% 24%';
  animar(envase,[{rotate:'0rad'},{rotate:(ang-.25)+'rad',offset:.22},{rotate:(ang-.25)+'rad',offset:.72},{rotate:'0rad'}],630);
  nube.querySelectorAll('i').forEach((el,i)=>{
    const y=(i%7-3)*4;
    animar(el,[{left:0,opacity:0,translate:'0 0'},{opacity:1,offset:.17},{left:'98%',opacity:.2,translate:'0 '+y+'px',scale:.64}],265+11*(i%4),106+i*9);
  });
  animar(presa,[{opacity:1,scale:1},{opacity:1,scale:1.18,offset:.35},{scale:0,rotate:'130deg',opacity:0}],300,310);
  golpeSonoro(566,.043);
}
function finPlagas(q,m,ok,agotado){
  $('#resolver').inert=true;$('#mensaje').textContent='';
  const sello=$('.selloLimpio');
  sello.hidden=false;sello.textContent=ok?'¡Cocina limpia!':agotado?'¡Tiempo!':'Sin vidas';
  document.querySelectorAll('.objetivoSapo').forEach(el=>el.hidden=ok);
  if(ok)premio(sello,22);
  despues(1020,()=>calificar(ok,ok?'¡Ni un bicho a la vista!':'¡Quedan bichos!',agotado,
    'Eliminaste '+m.i+' de '+q.meta+' insectos.'));
}
