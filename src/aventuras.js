/* Actividades de práctica. La partida conserva los datos y las marcas, nunca el DOM. */
function prepararAventura(q,m){
  if(q.tipo==='ascensor')return M.iniciarAscensor(q,m);
  if(q.vidas)m.vidas=q.vidas;
  if(M.nocturno(q.tipo)||q.tipo==='patos')m.t=0;
  if(q.tipo==='guardia'){
    Object.assign(m,{puertas:[false,false],carga:100,escrito:['',''],aviso:'',avisoT:0});
    M.iniciarGuardia(q,m);
  }
  if(q.tipo==='panaderia')Object.assign(m,{cocina:false,bolsa:null});
  if(q.tipo==='patos')m.activos=q.vuelos[0].slice();
  if(q.tipo==='sapo'||q.tipo==='plagas')m.insectos=M.rango(Math.min(q.meta,dificultad(q)===0?2:3));
  Object.assign(m,{usadas:[],campos:[],fase:0,fallos:0,terminadas:[],rayas:[],caja:null,sub:0,
    respuestas:Array(q.meta).fill(''),hoja:0,seleccionados:[],bot:0,ganadas:0,dichas:[],historial:[],equipo:null});
}
function estadoRonda(q,m,nombre){
  return `<div class="cursoMQ"><span>${nombre} ${m.i+1} de ${q.meta}</span><div><i style="width:${100*(m.i+1)/q.meta}%"></i></div></div>`;
}
function vistaAventura(q,m){
  return ({estudiante:examenAlumno,raspa:cartilla,paquetes:arbolRegalos,rieles:panelRieles,tortugas:panelRieles,caracoles:panelRieles,
    barcos:panelRieles,carritos:panelRieles,panaderia:panelPan,patos:panelPatos,heroes:panelHeroes,ascensor:panelAscensor,
    sapo:estanque,bomba:panelMaleta,rescate:torreReal,guardia:panelGuardia,cuarto:panelCuarto,benito:panelBenito,plagas:panelPlagas,
    enigmas:vistaEnigma,orbita:vistaOrbita,frase:vistaPanel})[q.tipo](q,m);
}
function montarAventura(q,m){
  if(q.tipo==='ascensor')montarAscensor(q,m);
  if(q.tipo==='heroes')montarHeroes(q,m);
  if(q.tipo==='patos')montarPatos(q,m);
  if(M.nocturno(q.tipo))montarNoche(q,m);
  if(q.tipo==='raspa'&&!m.fase)prepararRaspa(m);
  if(M.esCarrera(q.tipo))montarRieles(q,m);
  if(q.tipo==='sapo')pintarSprite($('.sapoMQ'),'sapoQuieto');
  if(q.tipo==='bomba')relojMaleta();
  if(q.tipo==='rescate')acercarTrampa(q,m);
  if(q.tipo==='orbita'&&!m.fase)dibujarOrbita(q.retos[m.i],m);
  if(q.tipo!=='frase'&&!matchMedia('(pointer: coarse)').matches){
    const primera=[...document.querySelectorAll('[data-campo]')].find(i=>!i.value);
    primera?.focus({preventScroll:true});
  }
}
function controlAventura(q,m,a,v){
  if(q.tipo==='ascensor'&&a==='puertaAsc')return pulsarCierreAsc(q,m);
  if(q.tipo==='ascensor'&&a==='abrirAsc')return pulsarAperturaAsc(q,m);
  if(q.tipo==='heroes'&&a==='otroRival'&&M.siguienteDuelo(q,m))return actualizarJuego();
  if(q.tipo==='panaderia')return accionPan(q,m,a,v);
  if(q.tipo==='estudiante')return accionExamen(q,m,a,v);
  if(q.tipo==='cuarto'&&a==='defenderMQ')return defenderCuarto(q,m);
  if(q.tipo==='bomba'&&a==='cortarMQ')return cortarCable(q,m,v);
  if(M.esCarrera(q.tipo))return controlRieles(q,m,a,v);
  if(q.tipo==='paquetes'&&a==='abrirCaja'&&m.caja===null&&!m.terminadas.includes(v)){
    const caja=$('[data-accion="abrirCaja"][data-valor="'+v+'"]');
    caja.classList.add('saltaTapa');tocar();premio(caja,18);
    return despues(570,()=>{m.caja=v;m.sub=0;m.ultima='';actualizarJuego()});
  }
  if(q.tipo==='raspa'&&a==='raspar'&&!m.fase)return rasparTecla(m);
  if(['enigmas','orbita','frase'].includes(q.tipo))return controlPalabras(q,m,a,v);
}
function resolverAventura(q,m,n){
  if(q.tipo==='sapo'||q.tipo==='plagas')return capturar(q,m,n);
  if(q.tipo==='ascensor')return responderAsc(q,m,n);
  if(q.tipo==='heroes')return lanzarPatada(q,m,n);
  if(q.tipo==='patos')return dispararPato(q,m,n);
  if(q.tipo==='cuarto')return responderCuarto(q,m,n);
  if(q.tipo==='benito')return responderBenito(q,m,n);
  if(q.tipo==='guardia')return;
  if(q.tipo==='rescate')return romperBloque(q,m,n);
  if(M.esCarrera(q.tipo))return impulsar(q,m,n);
  if(q.tipo==='raspa'&&!m.fase||q.tipo==='paquetes'&&m.caja===null)return;
  const p=q.tipo==='paquetes'?q.cajas[m.caja][m.sub]:q.retos[m.i];
  if(!p)return;
  if(n!==M.producto(p)){
    anotarError(p);mensaje('Inténtalo de nuevo. Revisa los dos números.');return guardar();
  }
  premio($('#resolver button'),10);tocar();m.bien++;m.ultima='¡Bien! '+M.formula(p);
  if(q.tipo==='paquetes'){
    m.sub++;
    if(m.sub===q.cajas[m.caja].length){
      m.terminadas.push(m.caja);m.i++;m.caja=null;m.sub=0;
    }
  }else{
    m.i++;m.fase=0;m.rayas=[];
  }
  if(m.i===q.meta)return calificar(true,q.tipo==='paquetes'?'¡Todos los regalos abiertos!':'¡Cartillas completas!',false,
    'Resolviste '+m.bien+' operaciones. '+M.formula(p));
  actualizarJuego();
}
function configurarAventuras(){
  app.addEventListener('input',e=>{
    const el=e.target;
    if(!el.matches('[data-campo]')||!s||s.pantalla!=='reto'||!actual().aventura||modal.open||pendiente)return;
    const m=s.m,q=actual(),i=+el.dataset.campo;
    el.value=el.value.replace(/\D/g,'').slice(0,el.maxLength);
    if(q.tipo==='estudiante'){
      m.respuestas[i]=el.value;
      const n=m.respuestas.filter(Boolean).length;
      $('.hechosMQ').textContent=n+' de '+q.meta;
      if($('.entregaMQ'))$('.entregaMQ').disabled=n<q.meta;
    }else m.campos[i]=el.value;
    guardar();
  });
  configurarLetras();
}
function campoMQ(i,valor,longitud,etiqueta){
  return `<input type="text" readonly inputmode="none" enterkeyhint="next" autocomplete="off" pattern="[0-9]*" class="campoMQ" data-campo="${i}" placeholder="?" value="${esc(valor??'')}" maxlength="${longitud}" aria-label="${esc(etiqueta)}">`;
}
// Un examen completo se entrega una sola vez. Es posible volver a hojas anteriores.
function examenAlumno(q,m){
  const paginas=q.meta/5,desde=m.hoja*5,n=m.respuestas.filter(Boolean).length;
  return `<div class="examenMQ">
    <div class="bandaExamen"><span>${icono('libro',20)} Matemática</span><small class="hechosMQ">${n} de ${q.meta}</small></div>
    <section class="hojaExamen">
      <header><b>Prueba de multiplicación</b><span>${m.hoja+1} / ${paginas}</span></header>
      ${q.retos.slice(desde,desde+5).map((p,i)=>`<label><small>${desde+i+1}.</small><b>${p.a} × ${p.b} =</b>${campoMQ(desde+i,m.respuestas[desde+i],3,'Resultado de '+p.a+' por '+p.b)}</label>`).join('')}
      <div class="pieHoja">Revisa tus respuestas antes de entregar.</div>
    </section>
    ${tecladoProducto(true)}
    <div class="navExamen">
      ${m.hoja?boton('pagAlumno','Anterior','suave',-1):''}
      ${m.hoja+1<paginas?boton('pagAlumno','Siguiente hoja '+icono('seguir',18),'primario siguienteHoja',1):
      boton('entregarAlumno','Entregar examen','primario entregaMQ','',n===q.meta?'':'disabled')}
    </div>
    ${m.hoja===paginas-1&&n<q.meta&&m.respuestas.slice(0,desde).some(v=>!v)?'<p class="piePuzzle">Vuelve a las hojas anteriores para completar los espacios.</p>':''}
  </div>`;
}
function accionExamen(q,m,a,v){
  if(a==='pagAlumno'&&m.hoja+v>=0&&m.hoja+v<q.meta/5){
    m.hoja+=v;actualizarJuego();subir();return;
  }
  if(a!=='entregarAlumno'||m.respuestas.some(x=>!x))return;
  entregarExamen(q,m,false);
}
function entregarExamen(q,m,agotado){
  const {bien,nota}=M.calificarExamen(q,m.respuestas);
  m.bien=bien;m.errores=q.meta-bien;
  calificar(nota>=15,'Nota · '+nota+'/20',agotado);
}
function resultadoAlumno(q,m){
  const {marcas,bien,nota}=M.calificarExamen(q,m.respuestas),mal=nota<15;
  const frase=mal?'¡¿'+nota+' DE 20?! ¡TE DIJE QUE REVISARAS ANTES DE ENTREGAR! ¡Ahora vamos a practicar las que te faltaron!':
    nota===20?'¡Un 20! ¡Todas correctas! Sabía que podías hacerlo.':'¡Bien hecho! Mira las que fallaste y vamos por el 20.';
  return `<div class="notaMQ ${mal?'rojaMQ':''}">
    <div class="selloNota"><strong>${nota}</strong> / 20</div>
    <h1>${s.resultado.tiempoAgotado?'Se acabó el tiempo':mal?'¡Llegó la nota!':'¡Buen trabajo!'}</h1>
    <p>${bien} aciertos en ${q.meta} preguntas</p>
    ${bocadillo('cena','Mamá',frase,mal,2)}
    <section class="repasoMQ"><h3>Tu examen corregido</h3>
    ${q.retos.map((p,i)=>`<div class="${marcas[i]?'':'malMQ'}"><span>${i+1}.</span><b>${M.formula(p)}</b><small>${marcas[i]?'✓':m.respuestas[i]?'Pusiste '+esc(m.respuestas[i]):'En blanco'}</small></div>`).join('')}</section>
  </div>`;
}
// La capa plateada conserva los puntos recorridos en coordenadas independientes del dispositivo.
function cartilla(q,m){
  const p=q.retos[m.i];
  return `${estadoRonda(q,m,'Cartilla')}
    <div class="boletoMQ ${m.fase?'descubierto':''}">
      <header><span>★</span> RASPA Y GANA <span>★</span></header>
      <div class="plataMQ">
       <div aria-hidden="${!m.fase}">${formulaCorta(p)} = ?</div>
       ${m.fase?'':'<canvas width="540" height="166" aria-label="Raspa esta zona"></canvas>'}
      </div>
      <footer><span>MX · ${String(m.i+1).padStart(3,'0')}</span><i></i><span>★ ★ ★</span></footer>
    </div>
    ${m.fase?entrada(false,'Escribe el resultado',s.borrador):`<div class="raspando"><p>Frota la zona plateada para revelar el ejercicio.</p>
      <div class="nivelRaspa"><i></i></div>${boton('raspar','Raspar una franja','suave')}</div>`}`;
}
function prepararRaspa(m){
  const c=$('.plataMQ canvas');if(!c)return;
  const ctx=c.getContext('2d',{willReadFrequently:true}),grad=ctx.createLinearGradient(0,0,255,166);
  ['#b5bbd1','#f1f5ff','#afb9d3','#f9faff','#b2bcd4'].forEach((v,i)=>grad.addColorStop(i/4,v));
  ctx.fillStyle=grad;ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#7582a344';ctx.font='bold 29px Nunito';ctx.textAlign='center';
  for(let y=0;y<210;y+=42)for(let x=(y%84?10:45);x<570;x+=70)ctx.fillText('✦',x,y);
  ctx.fillStyle='#4a567a';ctx.font='900 34px Nunito';ctx.fillText('RASPA AQUÍ',270,94);
  ctx.globalCompositeOperation='destination-out';
  let pintando=false,ultimo=null;
  function punto(x,y){
    ctx.beginPath();ctx.arc(x,y,42,0,Math.PI*2);ctx.fill();
  }
  function comprobar(){
    if(!c.isConnected||m.fase)return;
    const px=ctx.getImageData(0,0,540,166).data;let borrados=0;
    for(let i=3;i<px.length;i+=28)if(px[i]<40)borrados++;
    const proporcion=borrados*28/px.length;
    $('.nivelRaspa i').style.width=Math.min(100,proporcion*210)+'%';
    if(proporcion>=.48){
      m.fase=1;premio(c,15);tocar();actualizarJuego();
    }
  }
  for(const [x,y] of m.rayas)punto(x,y);
  function trazo(x,y){
    if(!c.isConnected||!activo('raspa')||m.fase||descontar())return;
    const desde=ultimo||[x,y],dist=Math.hypot(x-desde[0],y-desde[1]);
    if(ultimo&&dist<9)return;
    const pasos=Math.max(1,Math.ceil(dist/18));
    for(let i=1;i<=pasos;i++){
      const a=Math.round(desde[0]+(x-desde[0])*i/pasos),b=Math.round(desde[1]+(y-desde[1])*i/pasos);
      punto(a,b);
      if(!m.rayas.some(([u,v])=>Math.abs(u-a)<6&&Math.abs(v-b)<6))m.rayas.push([a,b]);
    }
    ultimo=[x,y];comprobar();
  }
  const mover=e=>{
    const r=c.getBoundingClientRect();
    trazo(Math.round(540*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))),Math.round(166*Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))));
  };
  c.onpointerdown=e=>{pintando=true;ultimo=null;c.setPointerCapture(e.pointerId);mover(e)};
  c.onpointermove=e=>{if(pintando)mover(e)};
  c.onlostpointercapture=c.onpointercancel=()=>{pintando=false;ultimo=null;guardar()};
  c.franja=()=>{
    const y=[47,124,84][m.fallos++%3];ultimo=null;trazo(0,y);trazo(540,y);guardar();
  };
  comprobar();
}
function rasparTecla(m){$('.plataMQ canvas')?.franja()}
function cajaFiesta(i){
  return `<span class="cajaFiesta colorCaja${i}"><i></i><b><u></u></b></span>`;
}
function arbolRegalos(q,m){
  if(m.caja===null)return `<div class="invierno">
    <div class="guirnalda">${M.rango(11).map(i=>`<i style="--i:${i}"></i>`).join('')}</div>
    <h2>¡Elige un regalo!</h2>
    <p>${m.i} de ${q.meta} abiertos</p>
    <div class="estanteMQ">${q.cajas.map((_,i)=>boton('abrirCaja',cajaFiesta(i)+`<span>${m.terminadas.includes(i)?'✓ Listo':'Regalo '+(i+1)}</span>`,'regaloMQ',i,`aria-label="Regalo ${i+1}" ${m.terminadas.includes(i)?'disabled':''}`)).join('')}</div>
    <small>Cada regalo trae de 1 a 10 operaciones.</small></div>`;
  const bloque=q.cajas[m.caja],p=bloque[m.sub];
  return `<div class="invierno cajaAbierta">
    ${cajaFiesta(m.caja)}<h2>Regalo ${m.caja+1}</h2><p>Operación ${m.sub+1} de ${bloque.length}</p>
    <div class="tarjetaRegalo">${formulaCorta(p)} = ?</div>
    </div>${entrada(false,'¿Cuál es el resultado?',s.borrador)}`;
}
