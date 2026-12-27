/* Un reloj por escena. Las coordenadas del tablero se expresan en porcentajes. */
const formulaCorta=p=>p.a+' × '+p.b;
const productoDe=q=>M.producto(q.retos[s.m.i]);
const carril=i=>[17,50,83][i];
const esTeclado=t=>['ninja','baile'].includes(t)||M.esHorda(t);
const duracion=(q)=>q.lapso*(s.repaso?1.6:1);
function prepararAccion(q,m){
  Object.assign(m,{vidas:q.vidas,t:0,rutaTren:0,turno:0,entrada:'',pos:1});
  if(enPista(q.tipo))return iniciarPista(q,m);
  if(M.esHorda(q.tipo)){
    // Al repasar una partida migrada se vuelve a jugar la invasión completa.
    if(!q.oleadas||q.oleadas.reduce((n,x)=>n+x,0)!==q.meta)M.poblarZombis(q,dificultad(q));
    return iniciarOleada(q,m);
  }
  if(q.tipo==='baile'){m.ultimoPaso=0;return}
  prepararTurno(q,m);
}
function prepararTurno(q,m){
  const p=q.retos[m.i],valor=M.producto(p),max=q.maximo??niveles[dificultad(q)].max;
  m.turno++;m.t=0;m.entrada='';m.disparo=null;m.brinca=null;m.acierto=null;
  const posibles=M.cartas(max,64).filter(o=>M.producto(o)!==valor);
  const orden=n=>M.barajar([p,...posibles.slice(0,n-1)]);
  m.objetivos=orden(3);
  if(q.tipo==='topos'){
    const n=[3,4,5][dificultad(q)],indices=M.barajar(M.rango(dificultad(q)?9:6));
    m.objetivos=orden(n);m.agujeros=indices.map((_,i)=>indices.indexOf(i)<n?indices.indexOf(i):-1);
  }
}
function controles(q,m){
  const b=(a,t,v,alt,clase='mando')=>botonera(a,v,t,clase,alt);
  if(esTeclado(q.tipo)){
    return `<div class="digitar"><label for="tecladoAccion">Resultado</label>
      <input id="tecladoAccion" readonly inputmode="none" maxlength="3" autocomplete="off" placeholder="?" value="${esc(m.entrada)}" aria-label="Resultado de la multiplicación">
      ${b('digitar',icono('borrar'),-1,'Borrar cifra','limpiar')}</div>
      <div class="padNumeros">${M.rango(10).map(i=>boton('digitar',i,'numero',i)).join('')}</div>`;
  }
  if(q.tipo==='topos'||q.tipo==='tren')return '';
  const av=q.tipo==='avion';
  const extra=q.tipo==='canon'?b('fuego','Disparar',0,'Disparar','mando fuego'):'';
  const controles=q.tipo==='salto'?b('saltar','↑ Saltar',0,'Saltar','mando saltoBoton'):
    b('mover',av?'↑':'←',-1,av?'Arriba':'Izquierda')+extra+b('mover',av?'↓':'→',1,av?'Abajo':'Derecha');
  return `<div class="mandos">${controles}</div>`;
}
const numeral=v=>`<b class="valor">${v}</b>`;
function objetosDeTurno(q,m){
  const t=q.tipo;
  let elementos='';
  if(t==='canon'){
    elementos=m.objetivos.map((o,i)=>`<div class="globoTiro movil pos${i}" style="left:${carril(i)}%">${numeral(M.producto(o))}</div>`).join('')+'<span class="bala"></span>';
  }
  if(t==='topos'){
    elementos=`<div class="madrigueras">${m.agujeros.map((j,i)=>`<div class="hoyo">${j<0?'':boton('golpe',piezas.topo+numeral(M.producto(m.objetivos[j])),'animal',j,`aria-label="Topo ${M.producto(m.objetivos[j])}"`)}</div>`).join('')}</div>`;
  }
  if(t==='ninja'){
    const siguientes=q.retos.slice(m.i,m.i+3);
    elementos=`${m.i?'':'<div class="orilla izquierda"></div>'}${m.i+3>=q.meta?'<div class="orilla derecha">⚑</div>':''}
       <div class="sosten"><div class="sujeto">${piezas.globo}</div>${piezas.ninja}</div>
       ${siguientes.map((obj,i)=>`<div class="vuelo pos${i}" style="left:${[36,60,84][i]}%;top:${[23,34,19][i]}%">${piezas.globo}${numeral(formulaCorta(obj))}</div>`).join('')}`;
  }
  return elementos;
}
// Solo se renuevan las figuras del turno. Conserva el paisaje y los controles.
function cambiarFiguras(q,m){
  prepararTurno(q,m);
  const zona=$('.zona');
  zona.classList.remove('travesia','retirar');
  $('.turnoVisual').innerHTML=objetosDeTurno(q,m);
  $('.datosAccion>b').textContent='Meta '+m.i+'/'+q.meta;
  if(q.tipo==='ninja'){
    limpiarCifras(m);$('.sosten').style.top='39%';
  }else{
    const f=formulaCorta(q.retos[m.i]);
    $('.objetivo strong').textContent=f+' = ?';
    if(q.tipo==='canon')$('.jugador .valor').textContent=f;
  }
  if(m.finAviso)m.finAviso=.48;
  if($('.ritmo'))$('.ritmo').style.transform='scaleX(1)';
  guardar();
}
function pantallaAccion(q,m){
  const t=q.tipo, p=q.retos[m.i],f=formulaCorta(p),valor=M.producto(p);
  const objetivo=t==='tren'?'Vagón · '+valor:enPista(t)?metaPista(q,m):f+' = ?';
  const pide=['avion','carrera','salto','topos','canon','cesta','tren'].includes(t);
  const info=M.espacial(t)?'Resuelve para disparar los láseres':M.esHorda(t)?'Resuelve en cualquier orden':({
    avion:'Busca la nube correcta',carrera:'Alcanza el auto correcto',cesta:'Atrapa la pelota correcta',
    canon:'Apunta y dispara',salto:'Esquiva los demás números',
    tren:'Suelta la carga al pasar',topos:'¡Toca el topo correcto!',
    ninja:'Resuelve el globo marcado',baile:'Responde antes de la línea'
  })[t];
  let elementos='';
  if(enPista(t))elementos=ilustrarPista(t,m);
  if(['canon','topos','ninja'].includes(t)){
    elementos='<div class="turnoVisual">'+objetosDeTurno(q,m)+'</div>';
    if(t==='canon')elementos+=`<div class="piloto jugador" style="left:${carril(m.pos)}%">${piezas.canon}${numeral(f)}</div>`;
  }
  if(t==='tren'){
    elementos=`<div class="rielesTren"></div>
     ${m.objetivos.map((o,i)=>boton('soltar',piezas.globo+numeral(formulaCorta(o)),'aerostato pos'+i,i,`style="left:${carril(i)}%" aria-label="Soltar ${formulaCorta(o)}"`)).join('')}
     <div class="locomotora"><span class="vapor" aria-hidden="true"><i></i><i></i><i></i></span>${piezas.tren}${numeral(valor)}</div>
     <div class="carga" hidden></div>`;
  }
  if(M.esHorda(t)){
    elementos='<div class="horda"></div>'+(M.espacial(t)?
      '<canvas class="cabina" data-dibujo="cabina" width="648" height="379" aria-hidden="true"></canvas><div class="rayos"></div>':
      '<canvas class="arma" data-dibujo="pistola" width="300" height="357" aria-hidden="true"></canvas><i class="destello"></i>');
  }
  if(t==='baile'){
    const otra=q.retos[m.i+1];
    elementos=`<div class="corte"></div><div class="notaJuego notaActual">${f}</div>${otra?`<div class="notaJuego proxima">${formulaCorta(otra)}</div>`:''}<div class="pulsos">${'<i></i>'.repeat(18)}</div>`;
  }
  const avance=q.tipo==='baile'?'Paso':M.esHorda(q.tipo)?pluralEnemigo(q):'Meta';
  const fijas=t==='baile';
  return `<div class="partidaAccion">
    <div class="datosAccion"><b>${avance} ${m.i+(fijas?1:0)}/${q.meta}</b>
      <span class="vidas">${t==='baile'?'Fallos restantes':'♥ Vidas'} <b>${m.vidas}</b></span>
    </div>
    ${pide?`<div class="objetivo"><strong>${objetivo}</strong><span role="status">${info}</span></div>`:`<div class="guiaAccion" role="status">${info}</div>`}
    <div class="zona" aria-label="${info}">${paisaje(t)}${elementos}
      <div class="saldo" role="status" hidden></div>
    </div>
    ${controles(q,m)}
   </div>`;
}
function destacar(ok,texto){
  const el=$('.saldo');
  el.textContent=texto;el.hidden=false;el.classList.toggle('perdio',!ok);
}
function terminarTurno(ok,motivo='',demora=670){
  if(pendiente||!s||s.pantalla!=='reto')return;
  const q=actual(),m=s.m,t=q.tipo,p=q.retos[m.i];
  if(t==='tren'){
    if(ok){m.bien++;tocar()}else{m.vidas--;anotarError(p)}
    $('.vidas b').textContent=m.vidas;
    destacar(ok,ok?'¡Bien! '+M.formula(p):(motivo||'Inténtalo otra vez')+' · '+M.formula(p));
  }else{
    alDarle(q,m,ok,motivo,p);
    if(t==='canon'||t==='topos'){
      $('.zona').classList.add('retirar');demora=ok?390:530;
    }
  }
  const finalNinja=t==='ninja'&&ok&&m.i===q.meta-1;
  if(t==='ninja'){
    $('.sosten').classList.add(ok?'avanza':'caida');
    if(ok&&!finalNinja){$('.zona').classList.add('travesia');demora=935}
  }
  impacto(t,ok,m);
  if(finalNinja)$('.zona').classList.add('aSalvo');
  despues(finalNinja?1280:!ok&&t==='tren'?1080:demora,()=>{
    if(ok)m.i++;
    if(m.vidas<=0)return calificar(false,'Se acabaron las vidas',false,'Conseguiste '+m.bien+' de '+q.meta+' aciertos.'+(s.practica?'':' Puedes volver a practicar en el repaso.'));
    if(m.i>=q.meta){
      if(!m.bien)return calificar(false,'Vuelve a intentarlo',false,s.practica?'Prueba otra vez cuando quieras.':'Puedes resolver las operaciones con más tiempo en el repaso.');
      const titulo=({ninja:'¡Llegaste a la otra orilla!',tren:'¡Carga entregada!'})[t]||'¡Misión superada!';
      return calificar(true,titulo,false,'Lograste '+m.bien+' de '+q.meta+' aciertos. '+'Vidas restantes · '+m.vidas+'.');
    }
    if(t!=='tren')return cambiarFiguras(q,m);
    m.ultima='';prepararTurno(q,m);actualizarJuego();
  });
}
// La reacción se produce donde se resolvió el ejercicio. Se mantiene libre el marcador.
function impacto(t,ok,m){
  if(sinMovimiento())return;
  const zona=$('.zona');
  if(!ok){
    if(t!=='tren')return;
    animar(zona,[{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],230);
    animar($('.vidas'),[{scale:'1'},{scale:'1.16'},{scale:'1'}],310);
    return;
  }
  const objetivos={canon:'.globoTiro.roto',topos:'.animal.tocado',ninja:'.vuelo.pos0',tren:'.locomotora .valor'};
  const objeto=objetivos[t]&&$(objetivos[t]);
  if(!objeto)return;
  if(t==='ninja')efectoEn(objeto,370,el=>premio(el,12));
  else premio(objeto,12);
}
function procesarCifra(q,m,n){
  const campo=$('#tecladoAccion');
  if(!campo)return;
  if(M.esHorda(q.tipo))return apuntarZombi(q,m,n);
  const esperado=String(productoDe(q));
  if(n<0)m.entrada=m.entrada.slice(0,-1);
  else if(n!==10)m.entrada+=String(n);
  campo.value=m.entrada;
  if(m.entrada===esperado){if(q.tipo==='baile')siguienteNota(q,m,true);else terminarTurno(true,'',710);return}
  if((n===10&&m.entrada.length)||m.entrada.length>=esperado.length){
    if(q.tipo==='baile'){siguienteNota(q,m,false);return}
    campo.classList.add('intenta');tocar(false);m.entrada='';
    setTimeout(()=>{if(campo.isConnected){campo.classList.remove('intenta');campo.value=m.entrada}},230);
  }
}
function controlAccion(q,m,a,v){
  if(m.disparo)return;
  switch(a){
    case 'mover':{
      if(guiado(q.tipo)){m.destino=limitar(m.destino+v,0,14);break}
      m.pos=limitar(m.pos+v,0,2);
      $('.piloto').style.left=carril(m.pos)+'%';
      break;
    }
    case 'saltar':
      if(m.brinca===null)m.brinca=m.t;
      else if(m.t-m.brinca>duracionSalto(q)-.25)m.otroSalto=true;
      break;
    case 'fuego':{
      const bala=$('.bala');bala.hidden=false;bala.style.left=carril(m.pos)+'%';
      m.disparo={t:m.t,lane:m.pos};break;
    }
    case 'soltar':{
      m.disparo={t:m.t,lane:v};mostrarCarga(m);break;
    }
    case 'golpe':{
      const objetivo=m.objetivos[v];
      $('[data-accion=golpe][data-valor="'+v+'"]').classList.add('tocado');
      terminarTurno(M.producto(objetivo)===productoDe(q),'Otro topo');break;
    }
    case 'digitar':procesarCifra(q,m,v);break;
  }
}
function teclaAccion(e){
  const t=actual().tipo,k=e.key;
  if(actual().deporte)return teclaDeporte(e);
  let a=null,v=0;
  if(t==='avion'&&['ArrowUp','ArrowDown'].includes(k)){a='mover';v=k==='ArrowUp'?-1:1}
  if(['cesta','carrera','canon'].includes(t)&&['ArrowLeft','ArrowRight'].includes(k)){a='mover';v=k==='ArrowLeft'?-1:1}
  if(t==='salto'&&(k===' '||k==='ArrowUp'))a='saltar';
  if(t==='canon'&&k===' ')a='fuego';
  if(esTeclado(t)&&(/^\d$/.test(k)||['Backspace','Enter','Delete'].includes(k))){
    a='digitar';v=k==='Enter'?10:/^\d$/.test(k)?+k:-1;
  }
  if(a){
    e.preventDefault();
    if(e.repeat)return;
    if(a==='mover'&&guiado(t))iniciarDireccion(v,k);
    else accionJuego(a,v);
  }
}
function mostrarCarga(m){
  const i=m.disparo.lane;
  document.querySelectorAll('.aerostato')[i].classList.add('roto');
  const carga=$('.carga');
  carga.style.left=carril(i)+'%';carga.textContent=formulaCorta(m.objetivos[i]);carga.hidden=false;
}
function posicionTren(q,m){
  const r=(m.rutaTren/duracion(q))%1;
  return -25+153*(r+Math.sin(r*4*Math.PI)*.042);
}
function animarTren(q,m,dt){
  m.rutaTren+=dt;
  const x=posicionTren(q,m);
  $('.locomotora').style.left=x+'%';
  if(!m.disparo)return;
  const u=Math.min(1,(m.t-m.disparo.t)/.62);
  const el=$('.carga');el.style.top=(24+u*u*54)+'%';
  if(u>=1){
    const i=m.disparo.lane;
    const acertado=M.producto(m.objetivos[i])===productoDe(q);
    const dentro=Math.abs(carril(i)-x)<13.4;
    terminarTurno(acertado&&dentro,acertado?'Fuera del vagón':'Globo equivocado');
  }
}
function instante(q,m,dt){
  if(q.deporte)return moverDeporte(q,m,dt);
  m.t+=dt;dejarAviso(m);
  if(enPista(q.tipo))return moverPista(q,m,dt);
  if(M.esHorda(q.tipo))return avanzarHorda(q,m);
  if(q.tipo==='baile')return avanzarNotas(q,m);
  const t=q.tipo,u=m.t/duracion(q);
  const bueno=i=>i>=0&&M.producto(m.objetivos[i])===productoDe(q);
  const mover=(prop,valor)=>document.querySelectorAll('.zona .movil').forEach(el=>el.style[prop]=valor+'%');
  if(t==='canon'){
    const y=-9+u*89;
    mover('top',y);
    if(m.disparo){
      const altura=77-(m.t-m.disparo.t)*143;
      const bala=$('.bala');bala.style.top=altura+'%';bala.classList.add('sale');
      if(altura<=y+6){
        document.querySelectorAll('.globoTiro')[m.pos].classList.add('roto');
        terminarTurno(bueno(m.pos),'Globo equivocado');return;
      }
    }
    if(u>=1)terminarTurno(false,'Llegó al suelo');
  }else if(t==='tren')animarTren(q,m,dt);
  else if(t==='topos'){
    if(u>=1)return cambiarFiguras(q,m);
  }else if(t==='ninja'){
    const y=39+u*53;
    $('.sosten').style.top=y+'%';
    if(u>=1)terminarTurno(false,'¡Al agua!');
  }
  const resto=$('.ritmo');
  if(resto)resto.style.transform='scaleX('+Math.max(0,1-u)+')';
}
function iniciarEscenas(){
  instalarDesliz();
  let ultimo=0,tablero=null;
  function ciclo(ahora){
    requestAnimationFrame(ciclo);
    if(s?.pantalla==='reto'&&actual().tipo==='patos'&&!document.hidden&&!modal.open&&!pendiente){
      const dt=ultimo?Math.min(.1,Math.max(0,(ahora-ultimo)/1000)):0;
      ultimo=ahora;avanzarPatos(actual(),s.m,dt);return;
    }
    if(s?.pantalla==='reto'&&M.nocturno(actual().tipo)&&!document.hidden&&!modal.open&&!pendiente){
      const dt=ultimo?Math.min(.1,Math.max(0,(ahora-ultimo)/1000)):0;
      ultimo=ahora;avanzarNoche(actual(),s.m,dt);return;
    }
    if(s?.pantalla==='reto'&&M.esCarrera(actual().tipo)&&!document.hidden&&!modal.open&&!pendiente){
      const dt=ultimo?Math.min(.1,Math.max(0,(ahora-ultimo)/1000)):0;
      ultimo=ahora;avanzarRieles(actual(),s.m,dt);return;
    }
    if(!s||s.pantalla!=='reto'||!actual().accion||document.hidden||modal.open||pendiente){
      ultimo=0;return;
    }
    const q=actual(),m=s.m;
    if(!tablero?.isConnected){
      tablero=$('.zona');ultimo=0;
      if(!tablero)return;
      if(q.tipo==='tren'&&m.disparo)mostrarCarga(m);
      if(q.tipo==='canon'&&m.disparo)$('.bala').style.left=carril(m.disparo.lane)+'%';
      if(!q.deporte&&q.tipo!=='tren'&&!enPista(q.tipo))tablero.insertAdjacentHTML('beforeend','<div class="ritmo"></div>');
    }
    const dt=ultimo?Math.max(0,Math.min(.1,(ahora-ultimo)/1000)):0;
    ultimo=ahora;
    instante(q,m,dt);
  }
  document.addEventListener('input',e=>{
    if(e.target.id!=='tecladoAccion'||!s||pendiente||modal.open)return;
    const valor=e.target.value.replace(/\D/g,'').slice(0,3);
    s.m.entrada='';
    for(const n of valor){if(pendiente)break;procesarCifra(actual(),s.m,+n)}
    if(!valor)e.target.value='';
  });
  requestAnimationFrame(ciclo);
}
