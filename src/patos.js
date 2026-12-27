/* Vuelos simultáneos. Cada casilla de vuelos contiene índices de retos que no se
   renumeran al acertar. Así se conserva la posición y el color de los otros patos. */
const cuadrosPato=[
  [68,65,241,199],[327,65,246,199],[590,65,243,200],
  [92,309,190,222],[340,310,224,224],[600,310,212,224],
  [95,588,192,212],[327,588,242,212],[605,588,215,212],
  [65,839,228,224],[379,838,151,228]
];
function actualizarPatosPrevios(q,m){
  if(q.tipo!=='patos'||q.vuelos)return;
  // Partidas con vuelos individuales. Conserva los puntos, las vidas y el avance proporcional.
  const total=q.meta;
  Object.assign(q,M.minijuego('patos',dificultad(q),q.prioridad!=null));
  delete q.porRonda;delete q.bandada;
  if(m){
    m.i=Math.min(q.meta-1,Math.floor(m.i*q.meta/total));
    m.t=0;m.activos=q.vuelos[m.i].slice();m.escapados=q.vidas-m.vidas;
    s.borrador='';
  }
  guardar();
}
function pradoPatos(){
  const puntas=M.rango(84).map(i=>`L${i*10+5} ${1+i*17%20}L${i*10+10} 22`).join('');
  return dibujo('800 88',`<path d="M0 33H800V88H0Z" fill="#cd762b"/>
    <path d="M0 43H800V56H0Z" fill="#efa340"/>
    <path d="M0 19H800V45H0Z" fill="#419342"/>
    <path d="M0 24${puntas}V32H0Z" fill="#91cd45"/>`,'pradoPatos').replace('<svg ','<svg preserveAspectRatio="none" ');
}
function panelPatos(q,m){
  const n=q.vuelos[m.i].length;
  return `<div class="patosVueloMQ">
    <div class="campoPato">
      <div class="rondaPato">
        <b>Ronda ${m.i+1} de ${q.meta}</b>
        <span class="saludMQ" aria-label="${m.vidas} vidas">${'♥'.repeat(m.vidas)}<i>${'♥'.repeat(q.vidas-m.vidas)}</i></span>
        <b class="tiempoPato"></b>
      </div>
      <div class="cieloPatos ${n===1?'unPato':''}">
        ${m.activos.map(id=>`<div class="objetivoPato" data-pato="${id}">
          <b>${formulaCorta(q.retos[id])}</b><canvas width="240" height="220" aria-hidden="true"></canvas>
        </div>`).join('')}
        ${pradoPatos()}
      </div>
      <div class="limitePato"><div></div></div>
    </div>
    ${entrada(false,'Escribe el resultado de cualquier pato',s.borrador,'Disparar')}
  </div>`;
}
function montarPatos(q,m){
  const campo=$('.campoPato');
  if(!campo)return;
  // El fondo y los rótulos son independientes del fotograma de las alas.
  for(const nodo of campo.querySelectorAll('[data-pato]')){
    nodo.lienzo=nodo.querySelector('canvas');
  }
  pintarVuelo(campo,q,m);
}
function posePato(nodo,p,pose,izquierda){
  const atlas=sprites['pato'+p.color];
  if(!atlas||nodo.pose===pose&&nodo.izq===izquierda)return;
  nodo.pose=pose;nodo.izq=izquierda;
  const c=nodo.lienzo,ctx=c.getContext('2d');
  const [x,y,w,h]=cuadrosPato[pose],escala=Math.min(240/w,220/h);
  ctx.clearRect(0,0,c.width,c.height);
  ctx.save();ctx.translate(120,110);if(izquierda)ctx.scale(-1,1);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(atlas,x,y,w,h,-w*escala/2,-h*escala/2,w*escala,h*escala);
  ctx.restore();
}
// Hasta dos aves por altura. Las de una misma fila mantienen la separación
// incluso al girar. Los rótulos siguen al ave sin tapar la fila vecina.
function trayectoriaPato(n,j,p,t,cruce,reducido){
  const fila=n===2?j:Math.floor(j/2);
  const doble=n===4||n===3&&!fila;
  const tramo=doble?26:64;
  const inicio=18+(doble?38*(j%2):0);
  const vuelta=(fila*.32+t/cruce*(64/tramo))%2;
  const espejo=!!p.rumbo!==!!fila;
  const izquierda=espejo!==(vuelta>1);
  const avance=1-Math.abs(1-vuelta);
  const x=inicio+tramo*(espejo?1-avance:avance);
  const a=p.fase*2*Math.PI;
  const y=(n===1?14:3+fila*40)+(reducido?0:Math.sin(a+t*2.1)*(n===1?7:2.1));
  return {x,y,izquierda};
}
function pintarVuelo(campo,q,m){
  const vuelo=q.vuelos[m.i],limite=M.plazoPato(q,m.i);
  const reducido=sinMovimiento(),cruce=M.crucePato(q,m.i);
  for(const id of m.activos){
    const nodo=campo.querySelector('[data-pato="'+id+'"]');
    const p=q.retos[id],j=vuelo.indexOf(id);
    const {x,y,izquierda}=trayectoriaPato(vuelo.length,j,p,m.t,cruce,reducido);
    nodo.style.transform=`translate3d(${x-50}%,${y}%,0)`;
    const alas=reducido?1:[0,1,2,1][Math.floor((p.fase+m.t)*9)%4];
    const sube=!reducido&&(m.t<.67||limite-m.t<.63);
    posePato(nodo,p,(sube?3:0)+alas,izquierda);
  }
  const reloj=campo.querySelector('.tiempoPato'),resto=Math.max(0,limite-m.t);
  const segundos=Math.ceil(resto*(s.repaso?1.6:1))+' s';
  if(reloj.textContent!==segundos)reloj.textContent=segundos;
  campo.classList.toggle('apuroPato',resto<=3);
  campo.querySelector('.limitePato div').style.transform='scaleX('+resto/limite+')';
}
function avanzarPatos(q,m,dt){
  const campo=$('.campoPato');
  if(!campo||!m.activos.every(id=>sprites['pato'+q.retos[id].color]))return;
  m.t+=dt/(s.repaso?1.6:1);
  pintarVuelo(campo,q,m);
  if(m.t>=M.plazoPato(q,m.i))escaparPatos(q,m);
}
function retirarPato(q,id,acierto){
  const nodo=$('[data-pato="'+id+'"]'),p=q.retos[id];
  const inicio=performance.now(),reducido=sinMovimiento();
  nodo.classList.add(acierto?'aciertoPato':'escapePato');
  nodo.querySelector('b').textContent=acierto?'✓ '+M.producto(p):M.formula(p);
  nodo.setAttribute('aria-hidden','true');
  const c=nodo.lienzo,izquierda=nodo.izq;
  function salida(){
    if(!nodo.isConnected)return;
    const k=Math.min(1,(performance.now()-inicio)/(acierto?620:830));
    const pose=acierto?k<.36?9:10:6+[0,1,2,1][Math.floor(k*9)%4];
    posePato(nodo,p,pose,izquierda);
    if(!reducido)c.style.transform=acierto?
      `translateY(${Math.max(0,k-.34)**2*820}%)`:`translateY(${-k*k*530}%)`;
    if(k<1)requestAnimationFrame(salida);
    else nodo.remove();
  }
  salida();
}
function dispararPato(q,m,n){
  if(!m.activos.every(id=>sprites['pato'+q.retos[id].color]))return;
  const id=M.buscarPato(q,m.activos,n);
  if(id===undefined){
    anotarError(m.activos.length===1?q.retos[m.activos[0]]:null);
    mensaje('Ningún pato tiene ese resultado. ¡Prueba otra vez!');guardar();return;
  }
  m.activos.splice(m.activos.indexOf(id),1);
  m.bien++;golpeSonoro(160);tocar();retirarPato(q,id,true);
  const entrada=$('#respuesta');
  $('#mensaje').textContent='';s.borrador='';entrada.value='';
  if(!m.activos.length)return finDeVuelo(q,m,true);
  // No se bloquea el formulario ni se reinicia el reloj mientras cae el pato.
  guardar();
  entrada.focus({preventScroll:true});
}
function escaparPatos(q,m){
  const perdidos=m.activos.length;
  m.vidas=Math.max(0,m.vidas-perdidos);
  m.escapados=(m.escapados||0)+perdidos;
  for(const id of m.activos){
    retirarPato(q,id,false);
    const formula=M.formula(q.retos[id]);
    if(!m.revisar.includes(formula))m.revisar.push(formula);
  }
  m.errores+=perdidos;tocar(false);
  $('.saludMQ').innerHTML='♥'.repeat(m.vidas)+'<i>'+'♥'.repeat(q.vidas-m.vidas)+'</i>';
  $('.saludMQ').setAttribute('aria-label',m.vidas+' vidas');
  $('#mensaje').textContent=perdidos===1?'Se escapó un pato. Pierdes una vida.':`Se escaparon ${perdidos} patos.`;
  finDeVuelo(q,m,false);
}
function finDeVuelo(q,m,ok){
  $('#respuesta').readOnly=true;$('#resolver button').disabled=true;
  despues(ok?675:1380,()=>{
    m.i++;m.t=0;
    if(m.i<q.meta&&m.vidas>0){
      m.activos=q.vuelos[m.i].slice();
      return actualizarJuego();
    }
    const victoria=m.vidas>0;
    calificar(victoria,victoria?'¡Completaste las rondas!':'¡Te quedaste sin vidas!',false,
      `Acertaste ${m.bien} de ${m.bien+(m.escapados||0)} patos.`);
  },true);
}
