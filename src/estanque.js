/* Cada insecto vivo tiene un producto distinto, así que la respuesta decide el objetivo. */
function vidasMision(q,m,unidad){
  return `<div class="marchaMQ"><span>${unidad} · ${m.i} / ${q.meta}</span>
    <span aria-label="${m.vidas} vidas" class="saludMQ">${'♥'.repeat(m.vidas)}<i>${'♥'.repeat(q.vidas-m.vidas)}</i></span></div>`;
}
function fondoEstanque(){
  const matas=M.rango(16).map(i=>`<g transform="translate(${(i*43+5)%640} 220) rotate(${i*53%34-17})">
      <path fill="#317c68" d="M-4 4Q-32-22-25-72L-6-26Q-12-55 3-98L7-18Q16-64 33-65L11 3Z"/>
      ${i%3?'':'<path stroke="#285f51" stroke-width="4" d="M-7 0L3-103"/><rect x="-3" y="-117" rx="6" width="13" height="34" fill="#925133"/>'}
    </g>`).join('');
  const flor=`<g fill="#ff98bf" stroke="#ffe0de" stroke-width="1"><path d="M0 0Q-29 0-37-17Q-13-18 0 0M0 0Q22 4 37-17Q10-17 0 0"/><path d="M0 0Q-15-16 0-34Q14-17 0 0M0 0Q-23-2-23-29Q-5-21 0 0M0 0Q23-2 23-29Q5-21 0 0" fill="#ffd0e1"/></g><ellipse rx="9" ry="5" fill="#ffd950"/>`;
  return `<svg class="valleMQ" viewBox="0 0 640 364" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="cieloLago" x2="0" y2="1"><stop stop-color="#8ee3f6"/><stop offset="1" stop-color="#fff2bd"/></linearGradient>
    <linearGradient id="aguaMQ" x2="0" y2="1"><stop stop-color="#4bcac9"/><stop offset="1" stop-color="#237b9f"/></linearGradient></defs>
    <path fill="url(#cieloLago)" d="M0 0H640V230H0Z"/><circle cx="440" cy="61" r="49" fill="#ffe49e" stroke="#fff8d055" stroke-width="25"/>
    <path fill="#ffffffb8" d="M18 51Q28 39 41 40Q65 2 98 36Q110 27 138 51ZM347 110Q372 88 395 94Q422 57 449 89Q473 85 491 110Z"/>
    <path fill="#7dbf91" d="M0 101Q83 72 207 135T426 140T640 83V220H0Z"/>
    <path fill="#489575" d="M0 149Q123 115 217 170T451 171T640 138V230H0Z"/>
    ${matas}
    <path fill="url(#aguaMQ)" d="M0 211Q146 200 355 214T640 208V366H0Z"/>
    <g fill="none" stroke="#aef4e7" stroke-linecap="round" opacity=".68">${M.rango(35).map(i=>`<path stroke-width="${i%4+1}" d="M${(33+i*175)%635} ${219+(i*17)%136}h${12+i%8*4}"/>`).join('')}</g>
    <ellipse cx="128" cy="335" rx="155" ry="24" fill="#175f66"/><ellipse cx="128" cy="328" rx="157" ry="24" fill="#85c951"/>
    <path fill="#489535" d="M147 332L255 307 237 340Z"/>
    <ellipse cx="492" cy="335" rx="60" ry="12" fill="#176761"/><ellipse cx="492" cy="331" rx="63" ry="12" fill="#8dcb4e"/>
    <g transform="translate(481 328)">${flor}</g><g transform="translate(251 334) scale(.65)">${flor}</g>
    <g transform="translate(387 231) scale(.5)"><ellipse rx="67" ry="12" fill="#80c94d"/>${flor}</g></svg>`;
}
function insectosVisibles(q,m,lugares){
  return m.insectos.map((k,i)=>k==null?'':`<div class="objetivoSapo" data-insecto="${k}" style="left:${lugares[i][0]}%;top:${lugares[i][1]}%;--demora:-${i*1.24}s">
        <b>${formulaCorta(q.retos[k])}</b>
        <div class="voladorMQ"><div class="bichoMQ ${q.bichos[k]}" role="img" aria-label="${q.bichos[k]}"><i></i><i></i><i></i><em></em></div></div>
      </div>`).join('');
}
function estanque(q,m){
  const tres=m.insectos.length===3;
  const lugares=tres?[[49,23],[81,24],[72,61]]:[[51,24],[77,54]];
  return `${vidasMision(q,m,'Capturas')}
    <div class="charcaMQ">
      ${fondoEstanque()}
      ${insectosVisibles(q,m,lugares)}
      <div class="lenguaMQ"></div><canvas width="440" height="383" class="sapoMQ" aria-label="Sapo"></canvas>
    </div>
    ${entrada(false,'Resuelve cualquier insecto',s.borrador,'Atrapar')}`;
}
function capturar(q,m,n){
  const indice=m.insectos.findIndex(k=>k!=null&&M.producto(q.retos[k])===n);
  if(indice<0){
    m.vidas--;m.errores++;tocar(false);
    if(!m.vidas)return finalInsectos(q,m,false,false);
    s.borrador='';actualizarJuego();
    mensaje('Ese resultado no está en pantalla. ¡Otra vez!');
    animar($('.saludMQ'),[{scale:1},{scale:1.22},{scale:1}],340);return;
  }
  const k=m.insectos[indice],grupo=$('[data-insecto="'+k+'"]'),presa=grupo.querySelector('.voladorMQ');
  presa.style.animationPlayState='paused';grupo.querySelector('b').style.opacity='0';
  if(q.tipo==='plagas')rociarBicho(presa);
  else lanzarLengua(presa);
  tocar();premio(presa,6);
  despues(655,()=>{
    m.i++;m.bien++;
    m.ultima=(q.tipo==='sapo'?'¡Ñam! ':'¡Fuera! ')+M.formula(q.retos[k]);
    const siguiente=m.i+m.insectos.length-1;
    m.insectos[indice]=siguiente<q.meta?siguiente:null;
    if(m.i===q.meta)return finalInsectos(q,m,true,false);
    actualizarJuego();
  });
}
function lanzarLengua(presa){
  const rana=$('.sapoMQ'),lengua=$('.lenguaMQ'),campo=$('.charcaMQ');
  const a=rana.getBoundingClientRect(),b=presa.getBoundingClientRect(),c=campo.getBoundingClientRect();
  // Boca abierta del dibujo de 1100 × 957. La base queda oculta bajo la mandíbula.
  const x=a.left+a.width*.926,y=a.top+a.height*.38;
  const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
  Object.assign(lengua.style,{left:(x-c.left)+'px',top:(y-c.top)+'px',
    width:Math.hypot(dx,dy)+'px',rotate:Math.atan2(dy,dx)+'rad'});
  pintarSprite(rana,'sapoCome');
  animar(lengua,[{scale:'0 1'},{scale:'1 1',offset:.41},{scale:'1 1',offset:.53},{scale:'0 1'}],610,0,'ease-in-out');
  animar(presa,[{translate:'0 0'},{translate:(-dx)+'px '+(-dy)+'px',scale:.48}],302,300,'ease-in');
}
function finalInsectos(q,m,gana,agotado){
  const p=m.insectos.find(k=>k!=null);
  if(!gana&&p!=null)m.revisar.push(M.formula(q.retos[p]));
  if(q.tipo==='plagas')return finPlagas(q,m,gana,agotado);
  const campo=$('.charcaMQ');
  campo.classList.add('finCharca');
  $('#mensaje').textContent='';
  $('#resolver').inert=true;
  pintarSprite($('.sapoMQ'),gana?'sapoFeliz':'sapoTriste');
  const estado=$('.saludMQ');
  estado.textContent=gana?'¡Ñam!':agotado?'Tiempo':'Sin vidas';
  estado.setAttribute('aria-label',estado.textContent);
  if(gana)premio($('.sapoMQ'),20);
  despues(1210,()=>calificar(gana,gana?'¡Pancita llena!':'¡Se escaparon!',agotado,'Atrapaste '+m.i+' de '+q.meta+' insectos.'));
}
function pintarEstadoSapo(ok){pintarSprite($('.gestoSapo'),ok?'sapoFeliz':'sapoTriste')}

