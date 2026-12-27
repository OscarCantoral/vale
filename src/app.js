const M=Motor, niveles=M.niveles;
const $=selector=>document.querySelector(selector);
const app=$('#app'), modal=$('#modal');
const historias=JSON.parse($('#historias').textContent);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const boton=(accion,txt,clase='primario',valor='',extra='')=>`<button type="button" class="${clase}" data-accion="${accion}" data-valor="${valor}" ${extra}>${txt}</button>`;
const redondo=(accion,nombre,alt)=>boton(accion,icono(nombre,22),'redondo','',`title="${alt}" aria-label="${alt}"`);
const tiempo=seg=>Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0');
const nombreEtapa=e=>e.tramo?'Tramo '+e.tramo+'/3':e.super?'Partida anterior':e.tabla?'Tabla del '+e.tabla:'Ronda aleatoria';
const necesitaActualizar=p=>(p.version||0)<13&&!p.continuarAnterior;
const clave=d=>'multiquest.4.partida.'+d;
const guardados={};
let s=null, marca=0, pendiente=null, audio, silenciarAviso;
let sonido=leer('multiquest.audio')===true;
let duradero=true;
function leer(k){
  try{return JSON.parse(localStorage.getItem(k))??guardados[k]}
  catch{return guardados[k]}
}
function escribir(k,v){
  guardados[k]=v;
  try{localStorage.setItem(k,JSON.stringify(v))}
  catch{duradero=false}
}
function guardar(){
  if(!s||s.repaso||s.practica)return;
  escribir(clave(s.d),s);
}
function aviso(txt){
  const a=$('#aviso');a.textContent=txt; a.hidden=false;
  clearTimeout(silenciarAviso); silenciarAviso=setTimeout(()=>a.hidden=true,3100);
}
function tocar(ok=true){
  if(!sonido)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume();
    (ok?[523,659,784]:[392,330]).forEach((f,i)=>{
      const osc=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.085;
      osc.frequency.value=f;v.gain.setValueAtTime(.058,t);v.gain.exponentialRampToValueAtTime(.001,t+.17);
      osc.connect(v);v.connect(audio.destination);osc.start(t);osc.stop(t+.18);
    });
  }catch{}
}
const sistemaReduce=matchMedia('(prefers-reduced-motion: reduce)');
let preferenciaEfectos=leer('multiquest.efectos');
const sinMovimiento=()=>preferenciaEfectos===undefined||preferenciaEfectos===null?sistemaReduce.matches:!preferenciaEfectos;
const ajustarEfectos=()=>document.documentElement.classList.toggle('reducido',sinMovimiento());
ajustarEfectos();
sistemaReduce.addEventListener?.('change',()=>{ajustarEfectos();barra()});
function celebrar(){
  if(sinMovimiento())return;
  const capa=$('#fiesta');
  capa.innerHTML=M.rango(34).map(i=>`<i style="left:${Math.random()*100}%;background:${['#ffd947','#3ef4d4','#fff','#fb6495','#9688ff'][i%5]};animation-delay:${Math.random()*.26}s;--x:${M.azar(-90,90)}px"></i>`).join('');
  setTimeout(()=>capa.replaceChildren(),1800);
}
function barra(){
  // En los sustos se usa el MP3 adjunto. El altavoz tiene la última palabra.
  if(leer('multiquest.audio')==null)sonido=!!(s&&['presentacion','reto','lectura'].includes(s.pantalla)&&M.nocturno(actual().tipo));
  $('#barra').innerHTML=`<button type="button" class="marca" data-accion="menuPrincipal" aria-label="MultiQuest · Volver al menú principal" title="Volver al menú principal">${cohete}<span>Multi<b>Quest</b></span></button>
  <nav aria-label="Opciones">${boton('efectos',icono(sinMovimiento()?'sinEfectos':'efectos',22),'redondo','',`title="${sinMovimiento()?'Activar':'Reducir'} animaciones" aria-label="Animaciones" aria-pressed="${!sinMovimiento()}"`)}${boton('sonido',icono(sonido?'sonido':'silencio',22),'redondo','',`title="${sonido?'Desactivar':'Activar'} sonido" aria-label="Sonido" aria-pressed="${sonido}"`)}
  ${s?redondo('pausa',s.pantalla==='fin'?'casa':'pausa',s.pantalla==='fin'?'Volver al inicio':'Pausar partida'):redondo('ayuda','ayuda','Cómo jugar')}</nav>`;
}
function inicio(){
  detenerGrito();
  cancelarAnimacion();s=null;marca=0;barra();
  document.body.className='inicio';
  app.innerHTML=`<div class="portada">
  <div class="bienvenida"><h1>Elige tu <em>nivel</em></h1>
    <p>Practica las tablas de multiplicar y descubre los minijuegos.</p></div>
  <div class="mundos">${M.modos.map((n,d)=>{
    const partida=leer(clave(d));
    const enCurso=partida&&partida.pantalla!=='fin';
    const texto=enCurso?(necesitaActualizar(partida)?'Elegir partida':'Continuar'):partida?'Volver a jugar':'Jugar';
    const info=enCurso?(necesitaActualizar(partida)?'Partida anterior':nombreEtapa(partida.ruta[partida.etapa])):partida?'Nivel completado':'';
    return `<button class="mundo d${d}" data-accion="nivel" data-valor="${d}" type="button">
      <span class="ilustracion"><span class="chispas"></span>${planeta(d)}<span class="estrellas">${estrella(31).repeat(d+1)}</span></span>
      <span class="datos"><strong>${n.nombre}</strong><span>Tablas del 2 al ${n.max}</span>
      <span class="duracion">${icono(d===M.DINAMICO?'juego':n.reloj?'reloj':'infinito',18)} ${d===M.DINAMICO?'Elige de 50 a 140 retos':d===2?'5 a 20 s de base':n.reloj?n.reloj[0]+' a '+n.reloj[1]+' s por pregunta':'Sin cronómetro'}</span></span>
      <span class="jugar">${icono('jugar',18)} ${texto}</span>
      ${info?`<span class="progresoGuardado">${info}</span>`:''}
    </button>`;
  }).join('')}</div>
  <div class="pie">${boton('catalogo',icono('juego',19)+'Minijuegos','enlace atajo')}${boton('imprimir',icono('imprimir',19)+'Imprimir ejercicios','enlace')}</div></div>`;
  subir();
}
function subir(){
  window.scrollTo(0,0);
  app.focus({preventScroll:true});
}
function abrir(titulo,contenido,tipo,acciones=''){
  modal.dataset.tipo=tipo;
  modal.innerHTML=`<div class="cabModal"><h2 id="tituloModal">${titulo}</h2>${redondo('cerrar','cerrar','Cerrar')}</div>${contenido}<div class="botonera">${acciones}</div>`;
  if(!modal.open)modal.showModal();
}
function cerrar(reanudar=true){
  modal.close();
  if(reanudar&&s?.pantalla==='reto')activarTiempo();
}
function ayuda(){
  abrir('Cómo jugar',`<div class="instrucciones">
  <p>${icono('lista')}<span><b>Elige un nivel.</b> En Fácil, Intermedio y Avanzado, termina cada tabla con sus minijuegos y completa la ronda aleatoria. En <b>Dinámico</b> eliges de 50 a 140 retos. Empiezas en Fácil (15 %), sigues en Intermedio (25 %) y terminas en Avanzado (60 %). El 65 % son minijuegos. Puedes pausar y continuar en este navegador.</span></p>
  <p>${icono('reloj')}<span><b>Tiempo extra en Avanzado.</b> Las historias reciben 4 o 6 segundos más según su extensión. Escribir en letras añade otros 4 segundos. El reloj ya incluye el tiempo extra.</span></p>
  <p>${icono('libro')}<span><b>Reparte los papeles.</b> En una historia puedes leer los dos cargos o compartir uno con quien te acompañe. Si ves círculos, cuéntalos.</span></p>
  <p>${icono('bien')}<span><b>Tu nota sobre 20.</b> Cada ejercicio o minijuego vale un acierto. Al terminar verás tus aciertos y la nota redondeada. En Avanzado puedes encontrar algún 0 o 1 en los juegos de acción.</span></p>
  <p>${icono('voz')}<span><b>Lee en voz alta</b> la multiplicación completa después de cada respuesta. El reloj se detiene al mostrar la solución.</span></p>
  <p>${icono('juego')}<span><b>Descubre ${M.juegos.length} minijuegos.</b> En la portada, pulsa <b>Minijuegos</b> para practicar uno sin cambiar el avance de tus niveles. En los minijuegos puedes responder con las teclas en pantalla. Para volver al inicio, toca el logo de MultiQuest. El botón de destellos regula las animaciones. Corta el cable, Patos al vuelo, Duelo de héroes, Ascensor de medianoche y los dos juegos nocturnos tienen cuenta regresiva incluso en Fácil.</span></p>
  </div>`,'ayuda',boton('cerrar','¡Entendido!'));
}
function pausar(){
  soltarDireccion();detenerGrito();
  if(!s||modal.open)return;
  if(s.pantalla==='fin'){inicio();return}
  descontar();completarAccion();
  marca=0;guardar();
  if(s.practica)return abrir('En pausa',`<p>${ficha(actual()).nombre} · ${niveles[s.d].nombre}</p><p>La práctica termina al salir. Tus niveles conservan su avance.</p>`,'pausa',
    boton('cerrar','Seguir jugando')+boton('catalogo','Elegir otro juego','suave')+boton('inicio','Volver al inicio','texto'));
  abrir('En pausa',`<p>${M.modos[s.d].nombre} · ${s.repaso?'Repaso':s.d===M.DINAMICO?nombreEtapa(etapa())+' · Reto '+numeroActual()+' de '+total():nombreEtapa(etapa())}</p>
    <p>${s.repaso?'Puedes volver al resumen para empezar el repaso otra vez.':duradero?'Tu avance queda guardado en este navegador.':'El navegador solo permite conservar la partida en esta pestaña.'}</p>`,'pausa',
    boton('cerrar',icono('jugar',17)+' Seguir jugando')+boton('inicio',icono('casa',18)+' Volver al inicio','suave')+
    (s.repaso?boton('volverResumen','Volver al resumen','texto'):boton('confirmarReinicio','Reiniciar nivel','texto')));
}
function partida(d,nueva=false,repaso=null,continuarAnterior=false,cantidad=null){
  cerrar(false);cancelarAnimacion();
  const existente=nueva||repaso?null:leer(clave(d));
  if(existente&&existente.pantalla!=='fin'){
    if(necesitaActualizar(existente)&&!continuarAnterior){
      abrir('Tienes una partida guardada','<p>Conserva tus puntos y tu recorrido anterior o empieza con la nueva distribución de ejercicios y minijuegos. Si empiezas de nuevo, se reemplaza el avance de este nivel.</p>','version',
        boton('anterior','Continuar la anterior','suave',d)+boton('renovar','Empezar el nuevo recorrido','primario',d));
      return;
    }
    s=existente;
    if(continuarAnterior)s.continuarAnterior=true;
    if(!s.version){
      // Mantiene el marcador y la posición. Cambian las actividades pendientes de la edición anterior.
      s.version=6;s.ruta=M.camino(d,historias);
      s.etapa=Math.min(s.etapa,s.ruta.length-1);
      s.paso=Math.min(s.paso,etapa().retos.length-1);
      s.errores=s.errores.filter(({q})=>q.tipo!=='cuadro'&&q.a!==1&&q.b!==1);
      if(s.pantalla==='lectura')siguiente();
      else if(s.pantalla==='entre'){guardar();render()}
      else comenzar();
      aviso('Conservamos tu avance y renovamos los retos pendientes.');
      return;
    }
    if(s.version<6)actualizarPartida();
    if(s.pantalla==='reto'){
      if(M.nocturno(actual().tipo)&&leer('multiquest.audio')!==false){sonido=true;prepararGrito()}
      return guardarYMostrarReto();
    }
    render();return;
  }
  if(!repaso&&d===M.DINAMICO&&!M.largosDinamicos.includes(cantidad))return elegirDuracion();
  s={d,version:13,ruta:repaso?[{tabla:null,retos:repaso}]:M.camino(d,historias,cantidad),etapa:0,paso:0,
     puntos:0,racha:0,mejor:0,errores:[],repaso:!!repaso};
  comenzar();
  if(!duradero&&!repaso)aviso('El avance se conserva mientras esta pestaña siga abierta.');
}
const etapa=()=>s.ruta[s.etapa], actual=()=>etapa().retos[s.paso];
const dificultad=(q=actual())=>q.dificultad??s.d;
const total=()=>s.ruta.reduce((a,e)=>a+e.retos.length,0);
const numeroActual=()=>s.paso+1+s.ruta.slice(0,s.etapa).reduce((n,e)=>n+e.retos.length,0);
function comenzar(){
  detenerGrito();
  cancelarAnimacion();marca=0;
  s.m=null;s.correccion=false;s.confusion=false;s.borrador='';s.resultado=null;
  s.pantalla=actual().juego?'presentacion':'reto';
  s.ms=s.repaso?0:actual().segundos*1000;
  guardarYMostrarReto();
}
function guardarYMostrarReto(){
  // Conserva los milisegundos restantes incluso al retomar una partida anterior.
  if(s.pantalla==='reto'&&!s.repaso&&s.ms>0){
    s.ms+=1000*M.ampliarTiempo(actual(),dificultad(),historias,s.correccion);
  }
  guardar();render();
}
function activarTiempo(){
  if(!marca&&s?.pantalla==='reto'&&s.ms>0&&!modal.open)marca=performance.now();
}
function descontar(){
  if(!marca||!s||s.pantalla!=='reto')return false;
  const ahora=performance.now();
  if((actual().tipo==='veterinaria'&&s.m.diagnostico)||(actual().deporte&&s.m.bloqueado)){marca=ahora;return false}
  s.ms=Math.max(0,s.ms-(ahora-marca));marca=ahora;
  const reloj=$('#tiempo');
  if(reloj){
    reloj.textContent=tiempo(Math.ceil(s.ms/1000));
    reloj.parentNode.classList.toggle('urgente',s.ms<=5000);
  }
  if(actual().tipo==='bomba')relojMaleta();
  if(actual().tipo==='rescate')acercarTrampa(actual(),s.m);
  if(s.ms<=0){
    marca=0;
    if(actual().juego)agotadoJuego();
    else calificar(false,'Tiempo agotado',true);
    return true;
  }
  return false;
}
function progreso(){
  const q=actual(),e=etapa(),resuelto=s.pantalla==='lectura';
  const numero=e.tramo?numeroActual():s.paso+1,tope=e.tramo?total():e.retos.length,cuenta=numero-(resuelto?0:1);
  const limite=!s.repaso&&q.segundos&&s.pantalla==='reto';
  return `<div class="estado">
    <div class="filaEstado"><div class="lugar"><span>${niveles[dificultad(q)].nombre}</span><b>${s.practica?'Práctica libre':s.repaso?'Repaso':nombreEtapa(e)}</b></div>
    <div class="marcas"><span class="puntos" title="Aciertos">${estrella(21)} ${s.puntos}</span>
    ${limite?`<span class="reloj">${icono('reloj',19)}<time id="tiempo">${tiempo(Math.ceil(s.ms/1000))}</time></span>`:`<span class="racha">Racha · ${s.racha}</span>`}</div></div>
    <div class="pasos"><div role="progressbar" aria-label="Progreso de la etapa" aria-valuemin="0" aria-valuemax="${tope}" aria-valuenow="${cuenta}"><i style="width:${cuenta*100/tope}%"></i></div>
    <span>Reto ${numero} de ${tope}</span></div></div>`;
}
function render(){
  if(s.pantalla==='presentacion'||s.pantalla==='reto'){
    actualizarPatosPrevios(actual(),s.m);
    if(M.actualizarDuelo(actual(),s.m,dificultad()))guardar();
  }
  if(['presentacion','reto','lectura'].includes(s.pantalla)&&actual().tipo==='ascensor'&&
    (s.pantalla!=='lectura'||s.m?.intruso)&&M.actualizarAscensor(actual(),s.m,dificultad()))guardar();
  barra();
  document.body.className='partida d'+dificultad()+(s.d===M.DINAMICO?' mixta':'');
  let html;
  switch(s.pantalla){
    case 'entre':html=entre();break;
    case 'fin':html=final();break;
    case 'presentacion':html=presentacion();break;
    case 'lectura':html=resultado();break;
    default:html=actual().juego?jugar():preguntar(actual());
  }
  const conEstado=!['entre','fin'].includes(s.pantalla);
  if(conEstado&&M.nocturno(actual().tipo))prepararEscenaNocturna(actual().tipo);
  if(conEstado&&actual().tipo==='heroes')cargarHeroes();
  if(conEstado&&actual().tipo==='ascensor')cargarAscensor();
  if(conEstado&&actual().tipo==='patos')cargarSprites('patos');
  if(conEstado&&['sapo','tortugas','caracoles'].includes(actual().tipo))cargarSprites(actual().tipo);
  if(conEstado&&(M.esHorda(actual().tipo)||actual().deporte||actual().tipo==='veterinaria'))cargarSprites(actual().tipo);
  app.innerHTML=`<div class="escenario">${conEstado?progreso():''}<section class="panel">${html}</section></div>`;
  if(conEstado&&actual().tipo==='ascensor'&&s.pantalla==='presentacion')montarPortadaAsc(actual());
  if(conEstado&&actual().tipo==='ascensor'&&s.pantalla==='lectura'&&s.m?.intruso)montarIntrusoAsc(actual(),s.m);
  if(conEstado&&actual().tipo==='heroes'&&s.pantalla!=='reto')montarHeroes(actual(),s.m);
  if(s.pantalla==='reto'&&M.esHorda(actual().tipo)){
    mostrarHorda(actual(),s.m);
    if(M.espacial(actual().tipo))pintarSprite($('.cabina'),'cabina');
    else pintarSprite($('.arma'),'pistola');
  }
  if(conEstado&&actual().tipo==='veterinaria')pintarPacientes();
  if(s.pantalla==='reto'&&actual().deporte){mostrarEleccion(actual(),s.m);dibujarDeporte(actual(),s.m)}
  if(s.pantalla==='reto'&&actual().aventura)montarAventura(actual(),s.m);
  if(s.pantalla==='lectura'&&actual().tipo==='sapo')pintarEstadoSapo(s.resultado.ok);
  if(s.pantalla==='reto'&&actual().juego)montarTeclas();
  subir();activarTiempo();
  if(!matchMedia('(pointer: coarse)').matches)$('#respuesta')?.focus({preventScroll:true});
}
function cabecera(marca,tit){
  return `<div class="titular"><div class="etiqueta">${marca}</div><h1>${tit}</h1></div>`;
}
function circulos(n){
  return `<span class="conjunto" aria-label="${n} círculos">${'<i aria-hidden="true"></i>'.repeat(n)}</span>`;
}
function historia(q){
  const h=historias[q.escena];
  const fmt=n=>q.tipo==='palabras'?M.letras(n):String(n);
  const b=q.tipo==='circulos'?circulos(q.b):'<strong>'+fmt(q.b)+'</strong>';
  return `<div class="guion">${h.dialogo.map((l,i)=>`<div class="dialogo rol${i%2}"><b>${esc(h.cargos[i%2])}</b><span>${esc(l).replace('{a}','<strong>'+fmt(q.a)+'</strong>').replace('{b}',b)}</span></div>`).join('')}</div>
  <h2 class="pregunta">${esc(h.pregunta)}</h2>`;
}
function entrada(palabras=false,label='',valor='',texto='Comprobar'){
  const juego=!!actual().juego;
  return `<form id="resolver" novalidate>
  <label for="respuesta">${label||(palabras?'Escribe el resultado en letras':'Escribe tu respuesta')}</label>
  <div class="contestar"><input aria-describedby="mensaje" id="respuesta" type="text" ${juego?'readonly inputmode="none"':`inputmode="${palabras?'text':'numeric'}"`} maxlength="${palabras?50:3}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="${palabras?'En letras':'?'}" value="${esc(valor)}">
  <button class="primario" type="submit">${texto} ${icono('bien',18)}</button></div>
  ${juego?tecladoProducto():''}
  </form><div id="mensaje" class="mensaje" role="status"></div>`;
}
function operacion(q){
  const a=q.tipo==='primero'?'?':q.a,b=q.tipo==='segundo'?'?':q.b;
  const resp=a==='?'||b==='?'?q.a*q.b:'?';
  return [a,'×',b,'=',resp].map(v=>v==='?'?'<em>?</em>':v).join(' ');
}
function colecciones(n,cantidad){
  return `<div class="grupos" aria-label="${n} grupos de ${cantidad}">${M.rango(n).map(()=>circulos(cantidad)).join('')}</div>`;
}
function preguntar(q){
  if(q.tipo==='puntos'||q.tipo==='sumandos'){
    const visual=q.tipo==='puntos'?colecciones(q.a,q.b):
      '<div class="sumandos">'+M.rango(q.b).map(i=>'<span>'+(i?'<b> + </b>':'')+q.a+'</span>').join('')+'</div>';
    return '<div class="cuentaVisual">'+visual+'</div>'+entrada(false,q.tipo==='puntos'?'¿Cuántos puntos hay?':'¿Cuál es el resultado?',s.borrador);
  }
  const h=historias[q.escena], palabras=M.enLetras(q), falta=['primero','segundo'].includes(q.tipo);
  const extra=q.extraTiempo&&!s.repaso?`<span class="margenTiempo" title="Tiempo extra incluido en el reloj">+${q.extraTiempo} s</span>`:'';
  const marca=({palabras:'Responde en letras',circulos:'Cuenta los círculos',compra:'Elige una respuesta'})[q.tipo]||'Historia para dos voces';
  const opciones=q.opciones?`<div class="alternativas">${q.opciones.map(n=>boton('alternativa',n,'opcion',n)).join('')}</div>`:'';
  if(q.tipo==='verificar'){
    const valor=palabras?M.letras(q.a)+' por '+M.letras(q.b)+' es igual a '+M.letras(q.valor):q.a+' × '+q.b+' = '+q.valor;
    return `<div class="centro">${cabecera('Verdadero o falso'+extra,s.correccion?(s.confusion?'Es falsa. ¿La corriges?':'Corrige el resultado'):'¿Es correcta la igualdad?')}
    <div class="formula ${palabras?'verbal':''}">${valor}</div>
    ${s.correccion?entrada(palabras,palabras?'Escribe el resultado correcto en letras':'Escribe el resultado correcto en números',s.borrador):
      `<div class="binarias">${boton('validez',icono('bien')+'Verdadero','opcion si',1)}${boton('validez',icono('cerrar')+'Falso','opcion no',0)}</div>`}</div>`;
  }
  let contenido;
  if(h)contenido=`<div class="tituloHistoria"><span aria-hidden="true">${esc(h.icono)}</span>${cabecera(marca+extra,esc(h.titulo))}</div>${historia(q)}`;
  else contenido=`<div class="centro">${cabecera(falta?'Factor que falta':q.opciones?'Elige una respuesta':'Cálculo mental',falta?'¿Qué número falta?':'¿Cuánto es?')}<div class="formula">${operacion(q)}</div></div>`;
  return contenido+(opciones||entrada(palabras,palabras?'Escribe el resultado en letras':h?'Respuesta en '+esc(h.unidad):falta?'Número que falta':'Escribe el resultado',s.borrador))+
    (h?`<details><summary>Material para jugar en la mesa</summary>${esc(h.materiales)}.</details>`:'');
}
function mensaje(txt){
  const el=$('#mensaje');
  if(el)el.textContent=txt;
  const input=$('#respuesta');
  if(input?.readOnly)input.dataset.reemplazar='1';
  else input?.select();
}
function responder(){
  if(!s||s.pantalla!=='reto'||pendiente||modal.open||descontar())return;
  const q=actual(),raw=$('#respuesta').value.trim();
  const letras=!q.juego&&M.enLetras(q);
  if(!raw||(!letras&&!/^\d{1,3}$/.test(raw))||(letras&&!/^[a-záéíóúñü\s]+$/iu.test(raw))){
    mensaje(letras?'Usa solo letras. Por ejemplo, «doce».':'Escribe un número entero para continuar.');return;
  }
  if(q.juego){resolverJuego(Number(raw));return}
  const esperado=M.esperada(q);
  const correcto=letras?M.esPalabra(raw,esperado):Number(raw)===esperado;
  calificar(correcto&&!s.confusion,s.confusion?'Verdadero. Luego escribiste '+raw:raw,false,s.confusion&&correcto?'¡Buena corrección!':'');
}
function calificar(ok,respuesta='',tiempoAgotado=false,detalle=''){
  if(s.pantalla!=='reto')return;
  cancelarAnimacion();marca=0;
  const q=actual();
  if(ok){s.puntos++;s.racha++;s.mejor=Math.max(s.mejor,s.racha)}
  else{
    s.racha=0;
    s.errores.push({q,respuesta,tiempoAgotado});
  }
  s.resultado={ok,respuesta,tiempoAgotado,detalle};
  s.pantalla='lectura';guardar();render();if(ok||!M.nocturno(q.tipo))tocar(ok);
  if(ok&&q.tipo!=='luna'&&(q.juego||s.racha%5===0))celebrar();
}
function resultado(){
  const q=actual(), {ok,respuesta,tiempoAgotado,detalle}=s.resultado;
  const h=historias[q.escena];
  const titulo=tiempoAgotado?'Se acabó el tiempo':q.juego?respuesta:ok?'¡Muy bien!':'Vamos a repasarlo';
  let html=`<div class="centro resultado"><div class="medallon ${ok?'':'repasar'}">${icono(ok?'bien':tiempoAgotado?'reloj':'libro',34)}</div><h1>${esc(titulo)}</h1>`;
  if(q.tipo==='estudiante')html=`<div class="centro resultado finalInforme">${resultadoAlumno(q,s.m)}`;
  else if(q.informes){
    html=`<div class="centro resultado finalInforme">${resumenJuego(q)}`;
  }else if(q.juego)html+=`<p>${esc(detalle)}</p>${resumenJuego(q)}`;
  else{
    const grupos=q.tipo==='puntos'?q.a:q.b,unidades=q.tipo==='puntos'?q.b:q.a;
    let info='';
    if(!ok&&!tiempoAgotado)info=detalle?esc(detalle)+' ':'Tu respuesta fue «'+esc(respuesta)+'». ';
    if(q.tipo==='verificar')info+=(M.producto(q)===q.valor?'La igualdad es verdadera.':'La igualdad es falsa.');
    if(['primero','segundo'].includes(q.tipo))info+='El número que falta es '+M.esperada(q)+'.';
    if(h)info+='El total es '+(M.enLetras(q)?M.letras(M.producto(q)):M.producto(q))+' '+esc(h.unidad)+'.';
    html+=`${info?'<p>'+info+'</p>':''}
    <div class="leer"><b>${icono('voz',19)} Lee en voz alta</b><div class="formula">${M.formula(q)}</div>
    <span>${M.letras(q.a)} por ${M.letras(q.b)} es igual a ${M.letras(M.producto(q))}.</span></div>
    ${colecciones(grupos,unidades)}
    <div class="suma">${Array(grupos).fill(unidades).join(' + ')} = ${M.producto(q)}</div>`;
  }
  if(s.practica)return html+salidaLibre(q)+'</div>';
  const fin=s.paso+1===etapa().retos.length;
  const texto=q.juego?(fin?'Continuar':'Siguiente reto'):'Ya lo leí';
  return html+boton('siguiente',texto+' '+icono('seguir'),'primario amplio')+'</div>';
}
function siguiente(){
  if(s.pantalla!=='lectura')return;
  if(s.paso+1<etapa().retos.length){s.paso++;comenzar();return}
  s.pantalla=s.etapa+1<s.ruta.length?'entre':'fin';
  guardar();render();celebrar();
}
function entre(){
  const proxima=s.ruta[s.etapa+1];
  if(proxima.tramo){
    const medio=proxima.tramo===2;
    return `<div class="centro resumen ascenso">${planeta(proxima.tramo-1,'etapa')}
      ${cabecera('Dinámico · Tramo '+proxima.tramo+' de 3',medio?'¡Subes a Intermedio!':'¡Llegaste a Avanzado!')}
      <div class="tiempoTramo">${icono('reloj',24)} ${medio?'Se activa el cronómetro':'Ahora tienes menos tiempo'}</div>
      <p>${medio?'De 30 a 60 segundos por ejercicio. Practicarás las tablas del 2 al 6.':'De 5 a 20 segundos de base. Sumas 4 o 6 segundos por historia y 4 más al escribir en letras. Practicarás hasta la tabla del 11. A veces saldrá un 0 o un 1 en los juegos de acción.'}</p>
      <p>Los minijuegos tienen su propio tiempo. El reloj se detiene al mostrar la solución.</p>
      ${boton('etapa','Empezar el tramo '+proxima.tramo+' '+icono('seguir'),'primario amplio')}
      ${boton('inicio','Seguir después','texto')}</div>`;
  }
  return `<div class="centro resumen">${planeta(s.d,'etapa')}
    ${cabecera('¡Etapa superada!',nombreEtapa(etapa())+' completada')}
    <div class="ruta">${s.ruta.map((e,i)=>`<span class="${i<=s.etapa?'hecha':''}">${i<=s.etapa?icono('bien',18):e.tabla||icono('juego',19)}</span>`).join('')}</div>
    <p>${proxima.tabla?'Sigue la tabla del '+proxima.tabla+'.':'¡Llegaste a la ronda aleatoria! Se mezclan ejercicios y minijuegos.'}</p>
    ${boton('etapa','Empezar '+nombreEtapa(proxima).toLowerCase()+' '+icono('seguir'),'primario amplio')}
    ${boton('inicio','Seguir después','texto')}</div>`;
}
function final(){
  const revisar=s.errores;
  const acciones=(revisar.length?boton('repaso',icono('repetir',18)+' Repasar errores sin reloj','primario amplio'):'')+
    boton('otra','Volver a jugar','suave amplio')+boton('inicio','Volver al inicio','texto');
  return `<div class="centro resumen">${planeta(s.d,'fin')}
  ${cabecera(M.modos[s.d].nombre,s.repaso?'¡Repaso terminado!':'¡Lo lograste! ¡Felicidades!')}
  <div class="balanceMQ">
    <div><span>Retos acertados</span><div class="marcador">${estrella(27)} ${s.puntos} / ${total()}</div></div>
    <div><span>Nota final</span><div class="notaFinal">${M.notaSobre20(s.puntos,total())} <small>/ 20</small></div></div>
  </div><p>Mejor racha de ${s.mejor} ${s.mejor===1?'acierto':'aciertos'}</p>
  ${acciones}
  ${revisar.length?`<div class="fallos"><h2>Para seguir practicando</h2>${revisar.map(({q,respuesta})=>`<div><b>${q.juego?ficha(q).nombre:M.formula(q)}</b> <span>${esc(respuesta)}</span></div>`).join('')}</div>`:''}</div>`;
}

function pulsar(el){
  const a=el.dataset.accion, v=Number(el.dataset.valor);
  if(el.disabled||(!modal.contains(el)&&modal.open))return;
  if(a==='efectos'){
    preferenciaEfectos=sinMovimiento();escribir('multiquest.efectos',preferenciaEfectos);
    ajustarEfectos();barra();
    if($('.conVuelo'))repetirVuelo();
    aviso(preferenciaEfectos?'Animaciones activadas':'Animaciones reducidas');return;
  }
  if(a==='sonido'){sonido=!sonido;escribir('multiquest.audio',sonido);if(!sonido)detenerGrito();barra();tocar();return}
  if(a==='menuPrincipal'||a==='inicio')return alMenu();
  if(a==='duracion')return cambiarDuracion(v);
  if(a==='iniciarDinamico'&&M.largosDinamicos.includes(v))return partida(M.DINAMICO,true,null,false,v);
  if(a==='ayuda')return ayuda();
  if(a==='catalogo')return catalogo();
  if(a==='nivelLibre')return elegirNivelLibre(v);
  if(a==='juegoLibre')return jugarLibre(v);
  if(a==='cerrar')return cerrar();
  if(a==='imprimir')return prepararExamen();
  if(a==='hojas')return elegirExamen(v);
  if(a==='cantidadPapel')return longitudExamen(v);
  if(a==='imprimirAhora')return imprimir();
  if(a==='nivel')return partida(v);
  if(a==='anterior')return partida(v,false,null,true);
  if(a==='renovar')return partida(v,true);
  if(!s)return;
  if(a==='pausa')return pausar();
  if(a==='volverResumen'&&s.repaso){cerrar(false);cancelarAnimacion();s=leer(clave(s.d));render();return}
  if(a==='confirmarReinicio')return abrir('¿Reiniciar el nivel?',s.d===M.DINAMICO?'<p>Podrás elegir otra duración. Se reemplazará tu avance al empezar la nueva partida.</p>':'<p>Se borrará el avance de esta partida y empezarás por la tabla del 2.</p>','reiniciar',boton('otra','Sí, reiniciar')+boton('cerrar','Seguir jugando','suave'));
  if(a==='otra')return partida(s.d,true);
  if(a==='repaso'&&s.pantalla==='fin')return partida(s.d,false,M.barajar(s.errores.map(e=>e.q)));
  if(a==='repetirVuelo'&&s.pantalla==='lectura'&&actual().tipo==='luna')return repetirVuelo();
  if(a==='siguiente')return siguiente();
  if(a==='etapa'&&s.pantalla==='entre'){s.etapa++;s.paso=0;comenzar();return}
  if(a==='empezarJuego'&&s.pantalla==='presentacion')return empezarJuego(v);
  if(s.pantalla!=='reto'||pendiente||descontar())return;
  const q=actual();
  if(a==='cifraMQ'&&q.juego)return escribirProducto(v);
  if(q.juego)return accionJuego(a,v);
  if(a==='alternativa')return calificar(v===M.producto(q),String(v));
  if(a==='validez'){
    if(s.correccion)return;
    if(q.valor!==M.producto(q)){s.correccion=true;s.confusion=!!v;guardarYMostrarReto()}
    else calificar(!!v===(q.valor===M.producto(q)),v?'Verdadero':'Falso');
  }
}
function iniciar(){
  iniciarTeclas();
  configurarRetos();
  configurarAventuras();
  $('#cielo').innerHTML=cielo();
  document.addEventListener('click',e=>{
    const el=e.target.closest('button[data-accion]');
    if(el)pulsar(el);
  });
  document.addEventListener('submit',e=>{
    e.preventDefault();
    if(e.target.id==='resolver')responder();
    if(e.target.matches('[data-monitor]')&&activo('guardia'))enviarMonitor(actual(),s.m,Number(e.target.dataset.monitor));
  });
  document.addEventListener('input',e=>{
    if(e.target.matches('[data-puerta]')&&activo('guardia')){
      e.target.value=e.target.value.replace(/\D/g,'').slice(0,3);
      s.m.escrito[+e.target.dataset.puerta]=e.target.value;
    }
    if(s&&e.target.id==='respuesta')s.borrador=e.target.value;
  });
  document.addEventListener('keydown',e=>{
    if(modal.open||!s)return;
    if(e.key==='Escape'){e.preventDefault();pausar();return}
    if((e.code==='Space'||e.code==='KeyA')&&activo('ascensor')&&M.listoAscensor(actual(),s.m)&&
      !e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('nav,#barra')){
      if(e.code==='Space'&&e.target.closest('.abrirAsc'))return;
      e.preventDefault();
      if(!e.repeat){
        if(e.code==='KeyA')pulsarAperturaAsc(actual(),s.m);
        else pulsarCierreAsc(actual(),s.m);
      }
      return;
    }
    if(s.pantalla==='reto'&&actual().tipo==='cuadro'){
      if(/^\d$/.test(e.key))accionJuego('tecla',+e.key);
      else if(e.key==='Backspace')accionJuego('tecla',-1);
      else if(e.key==='Enter'&&(e.target===app||e.target===document.body))accionJuego('tecla',10);
      else return;
      e.preventDefault();
    }
  });
  modal.addEventListener('cancel',e=>{e.preventDefault();cerrar()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)detenerGrito();
    if(document.hidden&&s?.pantalla==='reto'&&!modal.open)pausar();
  });
  window.addEventListener('pagehide',()=>{descontar();completarAccion();guardar()});
  setInterval(descontar,100);
  inicio();
}
