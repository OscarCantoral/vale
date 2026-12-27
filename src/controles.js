/* Ajustes de sesión y controles de los minijuegos.
   Los ejercicios normales mantienen sus campos de texto y número del navegador. */
function resumenDuracion(n){
  const {largos,minijuegos,ejercicios}=M.distribucion(n);
  return `<div class="tramosDuracion">${largos.map((cantidad,d)=>`<div class="tramoD${d}">
      <strong>${cantidad}</strong><span>${niveles[d].nombre}</span><small>${[15,25,60][d]} %</small>
    </div>`).join('')}</div>
    <div class="mezclaDuracion"><span>${icono('juego',20)}<b>${minijuegos}</b> minijuegos</span>
      <span>${icono('lista',18)}<b>${ejercicios}</b> ejercicios</span></div>`;
}
function elegirDuracion(){
  const anterior=leer(clave(M.DINAMICO));
  const cuenta=anterior?.ruta?.reduce((a,e)=>a+e.retos.length,0);
  const n=M.largosDinamicos.includes(cuenta)?cuenta:100;
  const reemplazo=anterior&&anterior.pantalla!=='fin';
  abrir('Partida dinámica',`<p class="eligeTotal">¿Cuántos retos quieres jugar?</p>
    <div class="opcionesTotal" role="group" aria-label="Cantidad de retos">${M.largosDinamicos.map(t=>
      boton('duracion',t,'numeroTotal',t,`aria-pressed="${t===n}" aria-label="${t} retos"`)).join('')}</div>
    <div class="datosTotal" aria-live="polite">${resumenDuracion(n)}</div>
    <p class="reglaTotal">65 % minijuegos y 35 % ejercicios. Las cantidades se redondean al reto más cercano.</p>
    ${reemplazo?'<p class="avisoReinicio">Al empezar, reemplazarás tu partida dinámica anterior.</p>':''}`,
    'duracion',boton('iniciarDinamico',icono('jugar',18)+' Empezar · '+n+' retos','primario',n));
  modal.scrollTop=0;
}
function cambiarDuracion(n){
  if(modal.dataset.tipo!=='duracion'||!M.largosDinamicos.includes(n))return;
  modal.querySelectorAll('.numeroTotal').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.valor===n)));
  modal.querySelector('.datosTotal').innerHTML=resumenDuracion(n);
  const btn=modal.querySelector('[data-accion="iniciarDinamico"]');
  btn.dataset.valor=n;btn.innerHTML=icono('jugar',18)+' Empezar · '+n+' retos';
}
function alMenu(){
  cerrar(false);
  if(s){
    soltarDireccion();
    descontar();
    completarAccion();
    guardar();
  }
  $('#fiesta').replaceChildren();
  inicio();
}

// Teclado compacto. Un solo destino activo por pantalla, incluso con dos puertas.
function tecladoProducto(varios=false){
  return `<div class="padProducto${varios?' conPaso':''}" role="group" aria-label="Teclado de números">
    ${[1,2,3,4,5,6,7,8,9,0].map(n=>boton('cifraMQ',n,'numMQ',n)).join('')}
    ${boton('cifraMQ',icono('borrar',22),'numMQ borrarMQ',-1,'aria-label="Borrar cifra"')}
    ${varios?boton('cifraMQ',icono('seguir',20),'numMQ pasarMQ',10,'aria-label="Siguiente casilla"'):''}
  </div>`;
}
const camposProducto='.juego input[data-campo],.juego input[data-puerta],.juego #respuesta';
function destinoProducto(el){
  if(!el||!el.isConnected||!el.matches(camposProducto))return;
  const previo=$('.juego .destinoMQ');
  if(previo!==el){
    previo?.classList.remove('destinoMQ');
    el.classList.add('destinoMQ');
    if(el.value&&!el.matches('#respuesta'))el.dataset.reemplazar='1';
  }
  if(el.hasAttribute('data-puerta')){
    s.m.monitorActivo=+el.dataset.puerta;
    for(const panel of app.querySelectorAll('[data-monitor]')){
      panel.classList.toggle('elegidoMQ',panel.contains(el));
    }
  }
}
function montarTeclas(){
  if(!$('.juego .padProducto'))return;
  const lista=[...app.querySelectorAll(camposProducto)];
  if(!lista.length)return;
  if(actual().tipo==='guardia'){
    const m=s.m,pendiente=m.escrito.findIndex(x=>x!=='');
    const lado=m.monitorActivo??(pendiente>=0?pendiente:actual().visitas[m.i].lado);
    destinoProducto(lista[lado]);
  }else destinoProducto(lista.find(el=>!el.value)||lista[0]);
}
function moverCasilla(el,confirmar){
  const campos=[...app.querySelectorAll('[data-campo]')];
  const otro=campos[campos.indexOf(el)+1]||campos.find(x=>!x.value);
  if(otro)return destinoProducto(otro);
  if(confirmar){
    const listo=$('.resolverPareja')||$('.siguienteHoja')||$('.entregaMQ');
    if(listo)return listo.click();
  }
  destinoProducto(campos[0]);
}
function escribirProducto(n,confirmar=false){
  const el=$('.juego .destinoMQ');
  if(!el||el.disabled||pendiente||modal.open||s?.pantalla!=='reto')return;
  if(el.form?.querySelector('button[type=submit]')?.disabled)return;
  if(n===10){
    if(el.form)return el.form.requestSubmit();
    return moverCasilla(el,confirmar);
  }
  let v=el.value;
  if(n===-1)v=v.slice(0,-1);
  else{
    if(el.dataset.reemplazar||v==='0'||v.length===el.maxLength)v='';
    v+=String(n);
  }
  delete el.dataset.reemplazar;
  el.value=v;
  el.dispatchEvent(new Event('input',{bubbles:true}));
  if($('#mensaje'))$('#mensaje').textContent='';
  if(el.matches('[data-campo]')&&v.length===el.maxLength){
    const campos=[...app.querySelectorAll('[data-campo]')];
    const otro=campos[campos.indexOf(el)+1];
    if(otro&&!otro.value)destinoProducto(otro);
  }
}
function iniciarTeclas(){
  app.addEventListener('focusin',e=>destinoProducto(e.target));
  app.addEventListener('click',e=>{
    const monitor=e.target.closest('[data-monitor]');
    if(monitor)destinoProducto(monitor.querySelector('input'));
    else if(e.target.matches(camposProducto)){
      destinoProducto(e.target);
      if(e.target.value)e.target.dataset.reemplazar='1';
    }
  });
  // El teclado físico sigue sirviendo en una computadora. En el teléfono,
  // readonly e inputmode=none evitan que se abra el teclado del sistema.
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||s?.pantalla!=='reto'||modal.open||pendiente)return;
    const el=$('.juego .destinoMQ');
    if(!el)return;
    const k=e.key;
    if(!/^\d$/.test(k)&&!['Enter','Backspace','Delete'].includes(k))return;
    if(k==='Enter'&&e.target.matches('button:not([data-accion="cifraMQ"])'))return;
    e.preventDefault();e.stopPropagation();
    if(descontar()||e.repeat&&k==='Enter')return;
    if(k!=='Enter'&&document.activeElement!==el)el.focus({preventScroll:true});
    escribirProducto(k==='Enter'?10:k==='Backspace'||k==='Delete'?-1:+k,true);
  },true);
}
