/* Un reloj por escena. Las coordenadas del tablero se expresan en porcentajes. */
const formulaCorta=p=>p.a+' × '+p.b;
const productoDe=q=>M.producto(q.retos[s.m.i]);
const carril=i=>[17,50,83][i];
const esTeclado=t=>['ninja','baile','zombis'].includes(t);
const duracion=(q)=>q.lapso*(s.repaso?1.6:1);
function prepararAccion(q,m){
  Object.assign(m,{vidas:q.vidas,t:0,rutaTren:0,turno:0,entrada:'',pos:1,rachaDino:0,anterior:null});
  prepararTurno(q,m);
}
function prepararTurno(q,m){
  const p=q.retos[m.i],valor=M.producto(p),max=niveles[dificultad(q)].max;
  m.turno++;m.t=0;m.entrada='';m.disparo=null;m.brinca=null;m.acierto=null;
  const posibles=M.cartas(max,64).filter(o=>M.producto(o)!==valor);
  const orden=n=>M.barajar([p,...posibles.slice(0,n-1)]);
  m.objetivos=orden(q.tipo==='avion'?2:3);
  if(q.tipo==='avion'){
    m.pos=-1;m.inverso=!!((q.inverso+m.i)%2);
  }
  if(q.tipo==='salto'){
    m.correcto=m.rachaDino>=1||Math.random()>.48;
    m.altura=M.elegir([0,0,1,2]);m.numero=m.correcto?valor:M.producto(posibles[0]);
    m.tocado=false;
  }
  if(q.tipo==='topos'){
    const n=[3,4,5][dificultad(q)],indices=M.barajar(M.rango(dificultad(q)?9:6));
    m.objetivos=orden(n);m.agujeros=indices.map((_,i)=>indices.indexOf(i)<n?indices.indexOf(i):-1);
  }
}
function controles(q,m){
  const b=(a,t,v,alt,clase='mando')=>botonera(a,v,t,clase,alt);
  if(esTeclado(q.tipo)){
    return `<div class="digitar"><label for="tecladoAccion">Resultado</label>
      <input id="tecladoAccion" inputmode="none" maxlength="2" autocomplete="off" placeholder="?" value="${esc(m.entrada)}" aria-label="Resultado de la multiplicación">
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
function pantallaAccion(q,m){
  const t=q.tipo, p=q.retos[m.i],f=formulaCorta(p),valor=M.producto(p);
  const numeral=v=>`<b class="valor">${v}</b>`;
  const opciones=(clase,fn)=>m.objetivos.map((obj,i)=>`<div class="${clase} movil pos${i}" style="left:${carril(i)}%">${fn(obj,i)}</div>`).join('');
  const objetivo=t==='tren'?'Vagón · '+valor:t==='avion'&&m.inverso?valor:f+' = ?';
  const pide=['avion','carrera','salto','topos','canon','cesta','tren'].includes(t);
  const info=({
    avion:'Elige tu altura',carrera:'Alcanza el auto correcto',cesta:'Atrapa la pelota correcta',
    canon:'Apunta y dispara',salto:'Atrapa el resultado y esquiva los demás',
    tren:'Suelta la carga al pasar',topos:'¡Toca el topo correcto!',
    zombis:'Resuelve antes de la mordida',ninja:'Resuelve el globo marcado',baile:'Responde antes de la línea'
  })[t];
  let elementos='';
  if(t==='avion'){
    elementos=m.objetivos.map((o,i)=>`<div class="nubeOpcion movil" style="top:${i?75:28}%">${m.inverso?formulaCorta(o):M.producto(o)}</div>`).join('')+
      `<div class="avioneta piloto" style="top:${m.pos===-1?51:m.pos?75:28}%">${piezas.avion}</div>`;
  }
  if(['cesta','carrera','canon'].includes(t)){
    elementos=opciones(t==='cesta'?'pelota':t==='canon'?'globoTiro':'rival',(o,i)=>
      (t==='carrera'?auto(['#ffd952','#ff874a','#49dbca'][i]):'')+numeral(M.producto(o)));
    if(t==='canon')elementos+='<span class="bala"></span>';
    elementos+=`<div class="piloto jugador" style="left:${carril(m.pos)}%">${t==='carrera'?auto('#9367fa'):piezas[t]}${t==='carrera'?'':numeral(f)}</div>`;
  }
  if(t==='salto'){
    elementos=`<div class="sendero"></div><div class="saltaAqui"></div><div class="corredor">${piezas.dino}</div><div class="esfera movil">${m.numero}</div>`;
  }
  if(t==='tren'){
    elementos=`<div class="rieles"></div>
     ${m.objetivos.map((o,i)=>boton('soltar',piezas.globo+numeral(formulaCorta(o)),'aerostato pos'+i,i,`style="left:${carril(i)}%" aria-label="Soltar ${formulaCorta(o)}"`)).join('')}
     <div class="locomotora"><span class="vapor" aria-hidden="true"><i></i><i></i><i></i></span>${piezas.tren}${numeral(valor)}</div>
     <div class="carga" hidden></div>`;
  }
  if(t==='topos'){
    elementos=`<div class="madrigueras">${m.agujeros.map((j,i)=>`<div class="hoyo">${j<0?'':boton('golpe',piezas.topo+numeral(M.producto(m.objetivos[j])),'animal',j,`aria-label="Topo ${M.producto(m.objetivos[j])}"`)}</div>`).join('')}</div>`;
  }
  if(t==='zombis'){
    elementos=`<div class="enemigo"><canvas width="560" height="560" data-dibujo="zombi" aria-label="Zombi"></canvas>${numeral(f)}</div>
      <canvas class="arma" data-dibujo="pistola" width="300" height="357" aria-hidden="true"></canvas><i class="destello"></i>`;
  }
  if(t==='baile'){
    const otra=q.retos[m.i+1];
    elementos=`<div class="corte"></div><div class="notaJuego">${f}</div>${otra?`<div class="notaJuego proxima">${formulaCorta(otra)}</div>`:''}<div class="pulsos">${'<i></i>'.repeat(18)}</div>`;
  }
  if(t==='ninja'){
    const siguientes=q.retos.slice(m.i,m.i+3);
    elementos=`${m.i?'':'<div class="orilla izquierda"></div>'}${m.i+3>=q.meta?'<div class="orilla derecha">⚑</div>':''}
       <div class="sosten"><div class="sujeto">${piezas.globo}</div>${piezas.ninja}</div>
       ${siguientes.map((obj,i)=>`<div class="vuelo pos${i}" style="left:${[36,60,84][i]}%;top:${[23,34,19][i]}%">${piezas.globo}${numeral(formulaCorta(obj))}</div>`).join('')}`;
  }
  const avance=q.tipo==='baile'?'Paso':q.tipo==='zombis'?'Zombi':'Meta';
  const fijas=t==='zombis'||t==='baile';
  return `<div class="partidaAccion">
    <div class="datosAccion"><b>${avance} ${m.i+(fijas?1:0)}/${q.meta}</b>
      <span class="vidas">${t==='baile'?'Fallos restantes':'♥ Vidas'} <b>${m.vidas}</b></span>
    </div>
    ${pide?`<div class="objetivo"><strong>${objetivo}</strong><span>${info}</span></div>`:`<div class="guiaAccion">${info}</div>`}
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
  const fijo=t==='baile'||t==='zombis';
  if(ok){m.bien++;tocar()}else{m.vidas--;anotarError(p)}
  const finalNinja=t==='ninja'&&ok&&m.i===q.meta-1;
  const texto=ok?'¡Bien! '+M.formula(p):(motivo||'Inténtalo otra vez')+' · '+M.formula(p);
  if(t==='zombis'){
    pintarSprite($('.enemigo canvas'),ok?'impacto':'mordida');
    $('.zona').classList.add(ok?'tiro':'mordida');
  }
  if(t==='ninja'){
    $('.sosten').classList.add(ok?'avanza':'caida');
    if(ok&&!finalNinja){$('.zona').classList.add('travesia');demora=935}
  }
  if(t==='baile')$('.notaJuego').classList.add(ok?'aTiempo':'fuera');
  $('.vidas b').textContent=m.vidas;
  destacar(ok,texto);
  impacto(t,ok,m);
  if(finalNinja)$('.zona').classList.add('aSalvo');
  despues(finalNinja?1280:ok?demora:Math.max(1080,demora),()=>{
    if(ok||fijo)m.i++;
    if(m.vidas<=0)return calificar(false,t==='baile'?'Se agotaron los intentos':'Se acabaron las vidas',false,'Conseguiste '+m.bien+' de '+q.meta+' aciertos. Puedes volver a practicar en el repaso.');
    if(m.i>=q.meta){
      if(!m.bien)return calificar(false,'Vuelve a intentarlo',false,'Puedes resolver las operaciones con más tiempo en el repaso.');
      const titulo=({ninja:'¡Llegaste a la otra orilla!',zombis:'¡Zona despejada!',baile:'¡Terminaste el baile!',tren:'¡Carga entregada!'})[t]||'¡Misión superada!';
      return calificar(true,titulo,false,'Lograste '+m.bien+' de '+q.meta+' aciertos. '+(t==='baile'?'Fallos':'Vidas restantes')+' · '+(t==='baile'?m.errores:m.vidas)+'.');
    }
    m.ultima='';prepararTurno(q,m);actualizarJuego();
  });
}
// La reacción se produce donde se resolvió el ejercicio. Se mantiene libre el marcador.
function impacto(t,ok,m){
  if(sinMovimiento())return;
  const zona=$('.zona');
  if(!ok){
    animar(zona,[{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],230);
    animar($('.vidas'),[{scale:'1'},{scale:'1.16'},{scale:'1'}],310);
    return;
  }
  const objetivos={avion:'.avioneta',carrera:'.jugador',cesta:'.jugador',salto:'.corredor',
    canon:'.globoTiro.roto',topos:'.animal.tocado',baile:'.notaJuego',ninja:'.vuelo.pos0',tren:'.locomotora .valor'};
  const objeto=objetivos[t]&&$(objetivos[t]);
  if(!objeto)return;
  if(t==='ninja')efectoEn(objeto,370,el=>premio(el,12));
  else premio(objeto,12);
  if(['cesta','carrera','avion','salto'].includes(t)){
    animar(objeto,[{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],390,0,'ease-out');
    const otros=zona.querySelectorAll('.movil');
    otros.forEach((el,i)=>animar(el,[{opacity:1},{opacity:0,filter:'brightness(1.75)'}],i===m.pos?240:410));
  }
}
function procesarCifra(q,m,n){
  const campo=$('#tecladoAccion');
  if(!campo)return;
  const esperado=String(productoDe(q));
  if(n<0)m.entrada=m.entrada.slice(0,-1);
  else if(n!==10)m.entrada+=String(n);
  campo.value=m.entrada;
  if(m.entrada===esperado){terminarTurno(true,'',q.tipo==='zombis'?950:710);return}
  if((n===10&&m.entrada.length)||m.entrada.length>=esperado.length){
    if(q.tipo==='baile'){terminarTurno(false,'Paso fallado');return}
    campo.classList.add('intenta');tocar(false);m.entrada='';
    setTimeout(()=>{if(campo.isConnected){campo.classList.remove('intenta');campo.value=m.entrada}},230);
  }
}
function controlAccion(q,m,a,v){
  if(m.disparo)return;
  switch(a){
    case 'mover':{
      m.pos=q.tipo==='avion'?(v<0?0:1):Math.max(0,Math.min(2,m.pos+v));
      if(q.tipo==='avion')$('.piloto').style.top=(m.pos?75:28)+'%';
      else $('.piloto').style.left=carril(m.pos)+'%';
      break;
    }
    case 'saltar':if(m.brinca===null)m.brinca=m.t;break;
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
    if(!e.repeat)accionJuego(a,v);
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
function saltoDino(q,m){
  const dur=([1.78,1.56,1.44][dificultad(q)])*(s.repaso?1.35:1);
  let alto=0;
  if(m.brinca!==null){
    const u=(m.t-m.brinca)/dur;
    if(u>=1)m.brinca=null;
    else alto=4*u*(1-u)*53;
  }
  const x=108-114*m.t/duracion(q),objetivo=[0,24,51][m.altura];
  $('.corredor').style.bottom=(12+alto)+'%';
  $('.esfera').style.bottom=(21+objetivo)+'%';$('.esfera').style.left=x+'%';
  $('.saltaAqui').style.left=(19+57*dur/duracion(q))+'%';
  if(Math.abs(x-19)<9&&Math.abs(alto-objetivo)<13){
    m.rachaDino=0;terminarTurno(m.correcto,'Número equivocado');return;
  }
  if(x<8){
    if(!m.correcto){
      m.rachaDino++;prepararTurno(q,m);actualizarJuego();return;
    }
    m.rachaDino=0;terminarTurno(false,'Se escapó el resultado');
  }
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
  m.t+=dt;
  const t=q.tipo,u=m.t/duracion(q);
  const bueno=i=>i>=0&&M.producto(m.objetivos[i])===productoDe(q);
  const mover=(prop,valor)=>document.querySelectorAll('.zona .movil').forEach(el=>el.style[prop]=valor+'%');
  if(t==='avion'){
    mover('left',89-u*72);
    if(u>=1)terminarTurno(bueno(m.pos),'Nube incorrecta');
  }else if(t==='cesta'||t==='carrera'||t==='canon'){
    const y=9+u*71;
    mover('top',y);
    if(m.disparo){
      const altura=77-(m.t-m.disparo.t)*143;
      const bala=$('.bala');bala.style.top=altura+'%';bala.classList.add('sale');
      if(altura<=y+6){
        document.querySelectorAll('.globoTiro')[m.pos].classList.add('roto');
        terminarTurno(bueno(m.pos),'Globo equivocado');return;
      }
    }
    if(u>=1)terminarTurno(t!=='canon'&&bueno(m.pos),t==='canon'?'Llegó al suelo':t==='carrera'?'Auto equivocado':'Pelota equivocada');
  }else if(t==='salto')saltoDino(q,m);
  else if(t==='tren')animarTren(q,m,dt);
  else if(t==='topos'){
    if(u>=1){prepararTurno(q,m);actualizarJuego()}
  }else if(t==='zombis'){
    const enemigo=$('.enemigo');
    enemigo.style.width='min('+(31+u*89)+'%, '+(117+u*262)+'px)';
    enemigo.style.left=(50+Math.sin(m.t*3)*1.7)+'%';
    enemigo.style.top=(48-u*21)+'%';
    if(u>=1)terminarTurno(false,'¡Mordida!',1200);
  }else if(t==='baile'){
    $('.notaJuego').style.top=(89-72*u)+'%';
    const siguiente=$('.proxima');if(siguiente)siguiente.style.top=(161-72*u)+'%';
    if(u>=1)terminarTurno(false,'Pasó la línea');
  }else if(t==='ninja'){
    const y=39+u*53;
    $('.sosten').style.top=y+'%';
    if(u>=1)terminarTurno(false,'¡Al agua!');
  }
  const resto=$('.ritmo');
  if(resto)resto.style.transform='scaleX('+Math.max(0,1-u)+')';
}
function iniciarEscenas(){
  let ultimo=0,tablero=null;
  function ciclo(ahora){
    requestAnimationFrame(ciclo);
    if(!s||s.pantalla!=='reto'||!actual().accion||document.hidden||modal.open||pendiente){
      ultimo=0;return;
    }
    const q=actual(),m=s.m;
    if(!tablero?.isConnected){
      tablero=$('.zona');ultimo=0;
      if(!tablero)return;
      if(q.tipo==='zombis'){
        pintarSprite($('.enemigo canvas'),'zombi');pintarSprite($('.arma'),'pistola');
      }
      if(q.tipo==='tren'&&m.disparo)mostrarCarga(m);
      if(q.tipo==='canon'&&m.disparo)$('.bala').style.left=carril(m.disparo.lane)+'%';
      if(q.tipo!=='tren')tablero.insertAdjacentHTML('beforeend','<div class="ritmo"></div>');
    }
    const dt=ultimo?Math.max(0,Math.min(.1,(ahora-ultimo)/1000)):0;
    ultimo=ahora;
    instante(q,m,dt);
  }
  document.addEventListener('input',e=>{
    if(e.target.id!=='tecladoAccion'||!s||pendiente||modal.open)return;
    const valor=e.target.value.replace(/\D/g,'').slice(0,2);
    s.m.entrada='';
    for(const n of valor){if(pendiente)break;procesarCifra(actual(),s.m,+n)}
    if(!valor)e.target.value='';
  });
  requestAnimationFrame(ciclo);
}
