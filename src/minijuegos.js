/* Minijuegos de la ronda final. El reloj empieza después de leer las reglas. */
function ficha(q){
  if(M.nuevos[q.tipo])return fichaNueva(q);
  const n=niveles[s.d];
  const datos={
    memoria:['Memoria espacial','memoria','Voltea una carta de arriba y otra de abajo. Une cada multiplicación con su resultado. Los pares que aciertes se quedan descubiertos.',n.pares+' pares'],
    cuadro:['Completa el cuadro','cuadro','Toca un espacio vacío. Multiplica el número de su fila por el de su columna, escribe el resultado y confírmalo. Pasarás a la siguiente casilla vacía.',(q.huecos?.length||0)+' por completar'],
    ruleta:['La ruleta','ruleta','Gira dos veces para sacar los factores. Multiplica los números que señale la flecha.',n.rondas+' rondas'],
    dados:['Dados mágicos','dados','Lanza los dos dados y multiplica los números que queden al frente. Son dados mágicos y pueden mostrar hasta el '+n.max+'.',n.rondas+' rondas'],
    caja:['Caja del súper','caja','Atiende a una clienta. Multiplica la cantidad por el precio de cada producto y cobra un producto a la vez.',n.productos+' productos'],
    rodillos:['Tragamonedas','rodillos','Haz girar los rodillos y multiplica los dos números que salgan. Aquí solo jugamos con números.',n.rondas+' rondas'],
    tres:['Tres en raya','tres','Tú juegas con X. Elige una casilla y resuelve su multiplicación para marcarla. La computadora juega con O. Intenta alinear tres marcas.', 'Tú llevas la X'],
    puente:['Puente de cristal','puente','Elige la igualdad correcta de cada fila para mover tu ficha. Si pisas el cristal equivocado, puedes volver a intentarlo.',n.filas+' filas']
  };
  const [nombre,tipo,reglas,cuenta]=datos[q.tipo];
  return {nombre,tipo,reglas,cuenta};
}
function presentacion(){
  const q=actual(),f=ficha(q);
  return `<div class="centro presentacion">
    <div class="insignia">${miniIcono(q.tipo)}</div>
    ${cabecera('Minijuego',f.nombre)}
    <p>${f.reglas}</p>
    <div class="ficha"><b>${f.cuenta}</b><b>${icono(s.ms?'reloj':'infinito',18)}${s.ms?tiempo(s.ms/1000):'Sin cronómetro'}</b></div>
    ${boton('empezarJuego',icono('jugar',18)+'Empezar','primario amplio')}</div>`;
}
function miniIcono(tipo){
  if(M.nuevos[tipo])return '<span class="sello" aria-hidden="true">'+M.nuevos[tipo][1]+'</span>';
  const dibujos={
    memoria:'<rect x="2" y="16" width="33" height="47" rx="6" fill="#52c4ff" transform="rotate(-13 20 42)"/><rect x="29" y="8" width="35" height="48" rx="6" fill="#8951ed" transform="rotate(12 43 28)"/><text x="48" y="44" fill="white" font-size="29">?</text>',
    cuadro:'<rect x="7" y="7" width="58" height="58" rx="6" fill="#7765ed"/><path d="M26 7v58m20-58v58M7 26h58M7 46h58" stroke="white" stroke-width="3"/><rect x="28" y="28" width="16" height="16" fill="#ffdb62"/>',
    ruleta:'<circle cx="36" cy="36" r="32" fill="#6454dd"/><path fill="#ffbd36" d="M36 4v64L14 59l44-46Z"/><path fill="#43e3bf" d="M4 36h64L59 58 13 14Z"/><circle cx="36" cy="36" r="10" fill="white"/>',
    dados:'<rect x="9" y="9" width="54" height="54" rx="10" fill="#5e54df" transform="rotate(12 36 36)"/><g fill="white"><circle cx="26" cy="20" r="5"/><circle cx="51" cy="26" r="5"/><circle cx="36" cy="36" r="5"/><circle cx="21" cy="46" r="5"/><circle cx="46" cy="52" r="5"/></g>',
    caja:'<path d="M3 10h10l9 37h34l12-27H17" fill="#8ae8d4" stroke="#5145bd" stroke-width="5" stroke-linejoin="round"/><circle cx="26" cy="59" r="6" fill="#5145bd"/><circle cx="53" cy="59" r="6" fill="#5145bd"/>',
    rodillos:'<rect x="2" y="12" width="68" height="48" rx="9" fill="#f5ad20"/><rect x="7" y="20" width="58" height="32" rx="4" fill="white"/><text x="36" y="43" fill="#423597" font-size="21">2×3</text>',
    tres:'<g fill="none" stroke-width="6" stroke-linecap="round"><path d="m7 16 22 22M7 38l22-22" stroke="#4380ec"/><circle cx="49" cy="42" r="16" stroke="#d45eda"/></g>',
    puente:'<path d="M15 8h17L31 30H9ZM40 8h17l7 22H41ZM8 36h22l-2 26H2ZM42 36h22l6 26H44Z" fill="#6fa7f9"/><circle cx="16" cy="49" r="8" fill="#ffd042"/>'
  };
  return `<svg width="74" height="74" viewBox="0 0 72 72" aria-hidden="true" text-anchor="middle">${dibujos[tipo]}</svg>`;
}
function empezarJuego(){
  s.m={i:0,errores:0,revisar:[],arriba:null,pares:[],completas:{},seleccion:0,valor:'',
    tablero:Array(9).fill(''),elegida:null,camino:[],a:null,b:null,ultima:'',bien:0};
  prepararNuevo(actual(),s.m);s.pantalla='reto';guardar();render();
}
// El reloj solo corre cuando se puede interactuar. Al salir se guarda el movimiento resuelto.
function cancelarAnimacion(){
  if(pendiente)clearTimeout(pendiente.timer);
  pendiente=null;
}
function terminarAnimacion(){
  if(!pendiente)return;
  const {fn}=pendiente;
  cancelarAnimacion();
  if(!s||s.pantalla!=='reto')return;
  fn();
  if(!pendiente)activarTiempo();
}
function completarAccion(){
  while(pendiente)terminarAnimacion();
}
function despues(ms,fn){
  cancelarAnimacion();
  marca=0;
  pendiente={fn,timer:setTimeout(terminarAnimacion,sinMovimiento()?Math.min(230,ms):ms)};
}
function actualizarJuego(){
  s.borrador='';guardar();
  $('.panel').innerHTML=jugar();
  if(!modal.open&&!matchMedia('(pointer: coarse)').matches)$('#respuesta')?.focus({preventScroll:true});
}
function jugar(){
  const q=actual(), f=ficha(q), m=s.m;
  const modo=M.nuevos[q.tipo]?juegoNuevo:{memoria:memoria,cuadro:tableroCuadro,tres:tres,puente:puente,caja:caja}[q.tipo]||sorteo;
  return `<div class="juego ${q.tipo}"><div class="cabJuego">${miniIcono(q.tipo)}<h1>${f.nombre}</h1></div>
    ${modo(q,m)}<div class="ultimo" role="status">${esc(m.ultima)}</div></div>`;
}
function anotarError(par){
  const m=s.m;m.errores++;
  if(par&&!m.revisar.includes(M.formula(par)))m.revisar.push(M.formula(par));
  tocar(false);
}
function resumenJuego(q){
  const m=s.m;
  if(q.tipo==='caja')return comprobante(q,m,m.i===q.lista.length);
  return m.revisar.length?`<div class="recordar"><b>Recuerda</b>${m.revisar.map(f=>'<span>'+esc(f)+'</span>').join('')}</div>`:'';
}
function agotadoJuego(){
  const q=actual(),m=s.m;
  let par=q.accion?q.retos[m.i]:q.tipo==='sopa'?q.objetivos[m.i]:q.tipo==='boveda'?q.pistas[m.i]:null;
  if(q.tipo==='tres'&&m.elegida!==null)par=q.casillas[m.elegida];
  if(q.tipo==='cuadro')par=M.celda(m.seleccion);
  if(q.tipo==='puente')par=q.filas[m.i].find(p=>p.valor===M.producto(p));
  if(q.tipo==='caja')par=q.lista[m.i];
  if(q.tipo==='memoria'&&m.arriba!==null)par=q.pares[m.arriba];
  if(m.a&&m.b)par=m;
  if(par&&!m.revisar.includes(M.formula(par)))m.revisar.push(M.formula(par));
  calificar(false,'Tiempo agotado',true,'Puedes practicar este minijuego sin reloj en el repaso final.');
}
function memoria(q,m){
  return `<p class="consigna">${m.arriba===null?'Elige una carta de arriba':'Busca el resultado abajo'} · ${m.pares.length} de ${q.pares.length} pares</p>
  ${[q.pares,q.abajo].map((cartas,abajo)=>`<h3>${abajo?'Resultados':'Multiplicaciones'}</h3>
  <div class="cartas ${abajo?'inferior':''}" style="--cols:${cartas.length===3?3:cartas.length===5?5:4}">
  ${cartas.map((c,i)=>{
    const n=abajo?c:M.producto(c), abierta=m.pares.includes(n), activa=!abajo&&m.arriba===i;
    const mostrar=abierta||activa;
    const valor=abajo?n:c.a+' × '+c.b;
    const bloqueo=abierta||(abajo?m.arriba===null:m.arriba!==null);
    return boton(abajo?'abajo':'arriba',mostrar?valor:'?','carta '+(abierta?'par':activa?'visible':''),i,
      (bloqueo?'disabled ':'')+(!mostrar?`aria-label="${abajo?'Resultado':'Operación'} ocult${abajo?'o':'a'} ${i+1}"`:''));
  }).join('')}</div>`).join('')}`;
}
function voltear(i){
  const q=actual(),m=s.m;
  if(m.arriba===null||m.pares.includes(q.abajo[i]))return;
  const par=q.pares[m.arriba],n=q.abajo[i],ok=M.producto(par)===n;
  const carta=$('.inferior').children[i];
  carta.classList.add(ok?'visible':'distinta');
  carta.removeAttribute('aria-label');carta.textContent=n;
  tocar(ok);
  despues(ok?430:980,()=>{
    if(ok){m.pares.push(n);m.ultima=M.formula(par)}
    else{m.ultima='Recuerda la posición y busca otra vez.';m.errores++}
    m.arriba=null;
    if(m.pares.length===q.pares.length)calificar(true,'¡Todos los pares!',false,'Encontraste '+m.pares.length+' parejas de multiplicaciones y resultados.');
    else actualizarJuego();
  });
}
function tableroCuadro(q,m){
  const faltan=q.huecos.filter(i=>!m.completas[i]);
  if(!faltan.includes(m.seleccion))m.seleccion=faltan[0];
  const par=M.celda(m.seleccion),max=niveles[s.d].max;
  const fila=M.rango(8,2);
  return `<p class="consigna">${faltan.length===1?'Falta una casilla':'Faltan '+faltan.length+' casillas'}. Toca una para resolverla.</p>
  <div class="cuadroZona"><div class="matriz" aria-label="Cuadro de multiplicar">
    <b>×</b>${fila.map(n=>`<b class="${n===par.b?'pista':''}">${n}</b>`).join('')}
    ${fila.map(a=>`<b class="${a===par.a?'pista':''}">${a}</b>`+fila.map(b=>{
      if(a>max&&b>max)return '<span class="hueco"></span>';
      const i=(a-2)*8+b-2;
      if(faltan.includes(i))return boton('celda',m.seleccion===i?m.valor||'?':'','casilla '+(m.seleccion===i?'activa':''),i,`aria-label="Fila ${a}, columna ${b}"`);
      return `<span class="${m.completas[i]?'solucion':a===b?'diagonal':''}">${a*b}</span>`;
    }).join('')).join('')}
  </div><div class="teclado"><div class="operando">${par.a} × ${par.b} = <b>${m.valor||'?'}</b></div>
  <div class="teclas">${[1,2,3,4,5,6,7,8,9,-1,0,10].map(n=>boton('tecla',n<0?icono('borrar'):n===10?icono('bien'):n,'tecla '+(n===10?'listo':''),n,n===-1?'aria-label="Borrar"':n===10?'aria-label="Confirmar"':'')).join('')}</div>
  <div id="mensaje" class="mensaje" role="status"></div></div></div>`;
}
function digito(v,q,m){
  if(v===10){
    if(!m.valor)return mensaje('Escribe el producto.');
    const par=M.celda(m.seleccion);
    if(Number(m.valor)!==M.producto(par)){
      anotarError(par);m.valor='';actualizarJuego();mensaje('Inténtalo otra vez.');return;
    }
    m.completas[m.seleccion]=true;m.valor='';m.ultima=M.formula(par);
    const faltan=q.huecos.filter(i=>!m.completas[i]);
    if(!faltan.length)return calificar(true,'¡Cuadro completo!',false,'Resolviste '+q.huecos.length+(q.huecos.length===1?' casilla.':' casillas.'));
    m.seleccion=faltan.find(i=>i>m.seleccion)??faltan[0];tocar();
  }else if(v===-1)m.valor=m.valor.slice(0,-1);
  else if(m.valor.length<2)m.valor+=v;
  actualizarJuego();
}
function ruleta(q,m){
  const nums=M.rango(niveles[s.d].max-1,2), paso=360/nums.length;
  const angulo=-(nums.indexOf(m.b||m.a||2)*paso);
  const colores=['#6058e5','#1684b0','#8e41c0','#0a867e','#af376c','#4359cc','#be4b20','#0876a2'];
  return `<div class="ruedaBase"><div class="rueda" style="transform:rotate(${angulo}deg);background:conic-gradient(from ${-paso/2}deg,${nums.map((n,i)=>colores[i]+' '+i*paso+'deg '+(i+1)*paso+'deg').join(',')})">
  ${nums.map((n,i)=>`<b style="transform:rotate(${i*paso}deg)">${n}</b>`).join('')}<span>${estrella(28)}</span></div></div>`;
}
function dado(n){
  const valores=M.rango(niveles[s.d].max-1,2);
  return `<div class="perspectiva"><div class="dado">${M.rango(6).map(i=>`<b style="--cara:${i}">${i===0?n||'?':valores[(i+(n||0))%valores.length]}</b>`).join('')}</div></div>`;
}
function maquina(m){
  return `<div class="maquina">${[m.a,'×',m.b].map((n,i)=>`<div><span class="${i===1?'signo':'rodillo'}">${n||'?'}</span></div>`).join('')}<i></i></div>`;
}
function sorteo(q,m){
  const r=q.tipo==='ruleta',d=q.tipo==='dados';
  const txt=r?(m.a?'Girar por el segundo número':'Girar por el primer número'):d?'Lanzar dados':'Girar rodillos';
  const visual=r?ruleta(q,m):d?`<div class="cubos">${dado(m.a)}${dado(m.b)}</div>`:maquina(m);
  return `<p class="consigna">Ronda ${m.i+1} de ${q.rondas}</p>${visual}
    <div class="factores">${m.a||'?'} × ${m.b||'?'} = ?</div>
    ${m.b?entrada(false,'Escribe el producto',s.borrador):boton('azar',icono('repetir',19)+txt,'primario amplio')}`;
}
function lanzar(q,m){
  if(m.b)return;
  const max=niveles[s.d].max,n=M.azar(2,max);
  let segundo=null;
  if(q.tipo==='ruleta'){
    const pieza=$('.rueda');
    pieza.style.transform='rotate('+(1440-(n-2)*360/(max-1))+'deg)';
  }else{
    segundo=M.azar(2,max);
    if(q.tipo==='dados'){
      document.querySelectorAll('.dado').forEach((c,i)=>{
        c.firstElementChild.textContent=[n,segundo][i];
        c.classList.add('lanzado');
      });
    }else{
      const piezas=document.querySelectorAll('.rodillo');
      piezas.forEach((c,i)=>{
        c.innerHTML=[...M.barajar(M.rango(max-1,2)),...[n,segundo].slice(i,i+1)].map(x=>'<b>'+x+'</b>').join('');
        c.style.setProperty('--n',max-1);c.classList.add('rodar');
      });
      $('.maquina').classList.add('accionada');
    }
  }
  $('[data-accion="azar"]').disabled=true;
  despues(q.tipo==='ruleta'?1150:930,()=>{
    if(m.a)m.b=n;
    else{m.a=n;m.b=segundo}
    actualizarJuego();
  });
}
function caja(q,m){
  const p=q.lista[m.i], [nombre,emoji,u]=M.alimentos[p.item];
  return `${comprobante(q,m)}<p class="consigna">Producto ${m.i+1} de ${q.lista.length} · Calcula cuánto cobrar.</p>
    <div class="ticket"><span class="producto" aria-hidden="true">${emoji}</span><h2>${nombre}</h2>
    <div><span>Cantidad</span><b>${p.a} ${u==='unidad'?'unidades':u+'s'}</b></div>
    <div><span>Precio por ${u}</span><b>S/ ${p.b}</b></div>
    <div><span>Importe</span><b>S/ ?</b></div></div>
    ${entrada(false,'Importe en soles',s.borrador,'Cobrar')}`;
}
function tres(q,m){
  const ganar=M.ganadora(m.tablero)||[];
  const eleccion=q.casillas[m.elegida];
  return `<p class="consigna">Tú juegas con <b class="equis">X</b> · La computadora juega con <b class="circulo">O</b></p>
  <div class="gato">${q.casillas.map((p,i)=>{
    const ficha=m.tablero[i];
    const estado=(ficha==='X'?'equis':ficha==='O'?'circulo':m.elegida===i?'elegida':'')+(ganar.includes(i)?' ganadora':'');
    return boton('elegir',ficha||p.a+' × '+p.b,'fichaGato '+estado,i,ficha?'disabled':'');
  }).join('')}</div>${eleccion?entrada(false,eleccion.a+' × '+eleccion.b+' = ?',s.borrador,'Marcar X'):'<p class="consigna">Elige una casilla para resolverla.</p>'}`;
}
function turno(q,m){
  const linea=M.ganadora(m.tablero);
  if(!linea&&m.tablero.includes(''))return false;
  const quien=linea?m.tablero[linea[0]]:null;
  const titulo=quien==='X'?'¡Ganaste!':quien==='O'?'Ganó la computadora':'¡Empate!';
  $('.panel').innerHTML=`<div class="juego tres">${tres(q,m)}</div>`;
  const logro=quien!=='O'||m.errores===0;
  const mensaje=quien==='O'&&logro?'¡Todas tus multiplicaciones fueron correctas! Ganaste una estrella.':'Resolviste '+m.bien+' multiplicaciones para colocar tus X.';
  despues(900,()=>calificar(logro,titulo,false,mensaje));
  return true;
}
function ponerX(q,m){
  m.tablero[m.elegida]='X';m.elegida=null;m.bien++;s.borrador='';
  if(turno(q,m))return;
  $('.panel').innerHTML=`<div class="juego tres">${tres(q,m)}</div>`;
  $('.gato + p').textContent='La computadora está pensando…';
  despues(530,()=>{
    const i=M.jugada(m.tablero,s.d,m.bien,m.errores);
    m.tablero[i]='O';
    if(!turno(q,m))actualizarJuego();
  });
}
function puente(q,m){
  const fin=q.filas.length;
  const num=Math.min(3,fin-m.i);
  const rows=M.rango(num,m.i).reverse();
  return `<p class="consigna">Fila ${m.i+1} de ${fin} · Pisa la igualdad correcta.</p>
  <div class="cristal">
    <div class="destino">${m.i+num===fin?'★ Meta ★':'↑'}</div>
    ${rows.map(i=>`<div class="tramo ${i===m.i?'activo':'lejano'}">${q.filas[i].map((p,l)=>boton('cruzar',p.a+' × '+p.b+' = '+p.valor,'baldosa',l,i===m.i?'':'disabled')).join('')}</div>`).join('')}
    <div class="basePuente ${m.i?'lado'+m.camino.at(-1):''}"><i class="peon"></i></div>
    <div class="traza">${q.filas.map((_,i)=>`<i class="${i<m.i?'pasada':''}"></i>`).join('')}</div>
  </div>`;
}
function avanzarPuente(q,m,lado){
  const p=q.filas[m.i][lado];
  const casilla=$('.tramo.activo').children[lado];
  if(p.valor!==M.producto(p)){
    anotarError(p);casilla.classList.add('rota');casilla.disabled=true;
    m.ultima='¡Cuidado! '+M.formula(p)+'. Prueba el otro cristal.';
    $('.ultimo').textContent=m.ultima;guardar();return;
  }
  tocar();casilla.classList.add('firme');
  const rect=casilla.getBoundingClientRect(),peon=$('.peon'),origen=peon.getBoundingClientRect();
  peon.style.transform=`translate(${rect.left+rect.width/2-origen.left-origen.width/2}px,${rect.top+rect.height/2-origen.top-origen.height/2}px)`;
  despues(430,()=>{
    m.ultima=M.formula(p);m.camino.push(lado);m.i++;
    if(m.i===q.filas.length)calificar(true,'¡Cruzaste el puente!',false,'Superaste las '+m.i+' filas de cristal.');
    else actualizarJuego();
  });
}
function resolverJuego(n){
  const q=actual(),m=s.m;
  if(q.tipo==='sopa')return responderSopa(q,m,n);
  const p=q.tipo==='caja'?q.lista[m.i]:q.tipo==='tres'?q.casillas[m.elegida]:m;
  if(!p||!p.a||!p.b)return;
  if(n!==M.producto(p)){
    anotarError(p);mensaje('Prueba otra vez. Piensa en '+p.b+' grupos de '+p.a+'.');guardar();return;
  }
  m.ultima='¡Bien! '+M.formula(p);
  if(q.tipo==='tres'){tocar();ponerX(q,m);return}
  m.i++;
  if(q.tipo==='caja'&&m.i===q.lista.length){
    return calificar(true,'¡Compra terminada!',false,'Atendiste los '+m.i+' productos de la clienta.');
  }
  if(q.rondas&&m.i===q.rondas)return calificar(true,'¡Rondas completas!',false,'Resolviste las '+m.i+' multiplicaciones. '+m.ultima);
  m.a=m.b=null;tocar();actualizarJuego();
}
function accionJuego(accion,v){
  if(pendiente||descontar())return;
  const q=actual(),m=s.m;
  if(M.nuevos[q.tipo])return controlNuevo(q,m,accion,v);
  switch(accion){
    case 'arriba':m.arriba=v;actualizarJuego();break;
    case 'abajo':voltear(v);break;
    case 'celda':m.seleccion=v;m.valor='';actualizarJuego();break;
    case 'tecla':digito(v,q,m);break;
    case 'azar':lanzar(q,m);break;
    case 'elegir':m.elegida=v;actualizarJuego();$('#respuesta')?.focus();break;
    case 'cruzar':avanzarPuente(q,m,v);break;
  }
}
