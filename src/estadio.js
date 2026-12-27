/* Tiempo de juego en segundos. Una pausa conserva la fracción del tiro, el
   número elegido y la decisión del árbitro. No hay temporizadores externos. */
const esBate=q=>q.tipo==='bateo';
const esPortero=q=>q.tipo==='porteria';
const instanteGolpe=q=>3+(esBate(q)?q.lapso*(s.repaso?1.6:1):.81);
const zonaGol=['Izquierda','Centro','Derecha'];
function prepararDeporte(q,m){
  m.vidas=q.vidas;
  nuevoTiro(m);
}
function nuevoTiro(m){
  Object.assign(m,{t:0,eleccion:null,bloqueado:false,ok:null,donde:null});
}
function estadoEstadio(q,m){
  const bate=esBate(q),arquero=esPortero(q),logro=bate?'Bateos':arquero?'Atajadas':'Goles';
  return `<span>${bate?'Lanzamiento':'Tiro'} ${m.i+1}${bate?'':'/'+q.meta}</span>
    <b>${logro} ${m.bien}/${bate?q.meta:q.minimo}</b>
    <span class="vidas">${bate?'Strikes '+(q.vidas-m.vidas)+'/'+q.vidas:'♥ '+m.vidas}</span>`;
}
function instruccionEstadio(q,m){
  if(esBate(q)){
    const p=q.retos[m.i];
    return `<span>Busca el factor</span><b>${p.tipo==='primero'?'? × '+p.b:p.a+' × ?'}</b>`;
  }
  const bien=q.tiros[m.i].buscaCorrecta;
  return `<span>${esPortero(q)?'Eres el arquero':'Tú pateas'}</span><b class="${bien?'verdadera':'falsa'}">Elige la ${bien?'correcta':'incorrecta'}</b>`;
}
function respuestasBate(q){
  return numerosDeJuego(q).map(n=>boton('batear',n,'factorBate',n,`aria-label="Factor ${n}"`)).join('');
}
function destinos(q,m){
  return q.tiros[m.i].opciones.map((o,i)=>boton('patear',
    `<small>${zonaGol[i]}</small><strong>${formulaCorta(o)}</strong><b>= ${o.valor}</b>`,
    'destinoGol',i,`aria-label="${zonaGol[i]}, ${formulaCorta(o)} igual a ${o.valor}"`)).join('');
}
function panelDeporte(q,m){
  const bate=esBate(q);
  const terreno=bate?`<div class="diamante"><i></i><i></i></div>
      <canvas class="bateador" width="432" height="576" aria-label="Bateador"></canvas>
      <div class="bolaBeisbol"><b>${M.producto(q.retos[m.i])}</b></div>`:
    `<div class="areaGol"></div><div class="arco"></div>
      <canvas class="portero" width="530" height="530" aria-label="Arquero"></canvas>
      <canvas class="balon" width="190" height="190" aria-label="Balón"></canvas>
      <div class="tresLados">${destinos(q,m)}</div>`;
  return `<div class="partidaAccion estadio">
    <div class="estadoEstadio">${estadoEstadio(q,m)}</div>
    <div class="instruccionEstadio">${instruccionEstadio(q,m)}</div>
    <div class="zona deporteZona">
      <div class="publico" aria-hidden="true"><i></i><i></i></div><div class="cesped" aria-hidden="true"></div>
      ${terreno}
      <div class="conteo" role="status" hidden></div>
    </div>
    <div class="mensajeEstadio" role="status"></div>
    ${bate?`<div class="teclasBate">${respuestasBate(q)}</div>${q.maximo>9?'<small>Teclado · 0 para 10 y − para 11</small>':''}`:''}
  </div>`;
}
function teclaDeporte(e){
  const q=actual();
  const pos=({ArrowLeft:0,ArrowUp:1,ArrowRight:2,'1':0,'2':1,'3':2})[e.key];
  if(esBate(q)){
    const n=e.key==='0'?10:e.key==='-'?11:Number(e.key);
    if(!numerosDeJuego(q).includes(n))return;
    e.preventDefault();if(!e.repeat)accionJuego('batear',n);
  }else if(pos!=null){
    e.preventDefault();if(!e.repeat)accionJuego('patear',pos);
  }
}
function controlDeporte(q,m,a,v){
  if(m.bloqueado||m.ok!==null)return;
  if(esBate(q)){
    if(a!=='batear'||!numerosDeJuego(q).includes(v))return;
  }else{
    if(a!=='patear'||![0,1,2].includes(v))return;
    const bien=q.tiros[m.i].posicion===v;
    const ataja=esPortero(q)?bien:!bien;
    // El balón va al lado elegido. En un gol el portero se lanza a otro lado.
    m.donde=ataja?v:esPortero(q)?q.tiros[m.i].posicion:M.elegir([0,1,2].filter(x=>x!==v));
    m.t=0;
  }
  m.eleccion=v;m.bloqueado=true;
  mostrarEleccion(q,m);dibujarDeporte(q,m);guardar();
}
function mostrarEleccion(q,m){
  for(const b of document.querySelectorAll('.factorBate,.destinoGol')){
    b.disabled=m.bloqueado;
    b.classList.toggle('elegida',+b.dataset.valor===m.eleccion);
    b.classList.remove('buena','equivocada');
    if(!esBate(q)&&m.ok!==null){
      b.classList.toggle('buena',+b.dataset.valor===q.tiros[m.i].posicion);
      b.classList.toggle('equivocada',!m.ok&&+b.dataset.valor===m.eleccion);
    }
  }
}
function resolverDeporte(q,m){
  const bate=esBate(q);
  const p=bate?q.retos[m.i]:q.tiros[m.i].opciones[m.eleccion];
  m.ok=bate?m.eleccion===M.esperada(p):m.eleccion===q.tiros[m.i].posicion;
  m.bloqueado=true;
  if(m.ok){
    m.bien++;tocar();premio($(bate?'.bolaBeisbol':'.balon'),14);
  }else{
    m.vidas--;anotarError(p);
  }
  $('.estadoEstadio').innerHTML=estadoEstadio(q,m);
  mostrarEleccion(q,m);guardar();
}
function terminarTiro(q,m){
  const bate=esBate(q);
  m.i++;
  if(m.vidas===0||(bate?m.bien>=q.meta:m.i>=q.meta)){
    const bien=m.bien>=(bate?q.meta:q.minimo);
    const titulo=bate?(bien?'¡Gran bateo!':'Se acabaron los strikes'):esPortero(q)?
      (bien?'¡Qué atajadas!':'Esta vez ganó el rival'):(bien?'¡Gran goleada!':'El arquero ganó la tanda');
    const resumen=bate?`Bateos logrados · ${m.bien} de ${q.meta}. Strikes · ${q.vidas-m.vidas} de ${q.vidas}.`:
      `${esPortero(q)?'Atajadas':'Goles'} · ${m.bien} en ${m.i} tiros. Meta · ${q.minimo}.`;
    return calificar(bien,titulo,false,resumen);
  }
  nuevoTiro(m);
  $('.estadoEstadio').innerHTML=estadoEstadio(q,m);
  $('.instruccionEstadio').innerHTML=instruccionEstadio(q,m);
  if(bate)$('.bolaBeisbol b').textContent=M.producto(q.retos[m.i]);
  else $('.tresLados').innerHTML=destinos(q,m);
  mostrarEleccion(q,m);dibujarDeporte(q,m);guardar();
}
function moverDeporte(q,m,dt){
  if(!esBate(q)&&!m.bloqueado)return;
  m.t+=dt;
  const despues=m.t-instanteGolpe(q);
  if(despues>=0&&m.ok===null)resolverDeporte(q,m);
  if(despues>=(esBate(q)?1.42:1.85))return terminarTiro(q,m);
  dibujarDeporte(q,m);
}
function poseCancha(el,nombre){
  if(el.dataset.dibujo!==nombre)pintarSprite(el,nombre);
}
function avisoEstadio(q,m){
  const bate=esBate(q),el=$('.mensajeEstadio');
  let texto;
  if(m.ok===null){
    texto=bate?(m.eleccion==null?'Elige el número que falta':`Elegiste el ${m.eleccion}`):
      (m.eleccion==null?'Toca una igualdad en el arco':`${zonaGol[m.eleccion]} · ¡Prepárate!`);
  }else if(bate){
    texto=(m.ok?'¡Batazo!':'Strike '+(q.vidas-m.vidas))+' · '+M.formula(q.retos[m.i]);
  }else{
    const ataja=esPortero(q)?m.ok:!m.ok;
    const tiro=q.tiros[m.i],elegido=tiro.opciones[m.eleccion];
    const concepto=tiro.buscaCorrecta?'Correcta':'Incorrecta';
    texto=(ataja?'¡Atajada!':'¡Gol!')+' · '+(m.ok?concepto+' · '+zonaGol[m.eleccion]:'Era '+zonaGol[tiro.posicion]);
    if(M.producto(elegido)!==elegido.valor)texto+=' · '+M.formula(elegido);
  }
  if(el.textContent!==texto){
    el.className='mensajeEstadio'+(m.ok===null?'':m.ok?' tanto':' fallo');
    el.textContent=texto;
  }
}
function dibujarDeporte(q,m){
  const cuenta=$('.conteo');
  const cifra=(esBate(q)||m.bloqueado)&&m.t<3?Math.ceil(3-m.t):0;
  if(cifra!==Number(cuenta.dataset.cifra)){
    cuenta.dataset.cifra=cifra;cuenta.hidden=!cifra;cuenta.textContent=cifra||'';
    if(cifra)animar(cuenta,[{scale:.73,opacity:.7},{scale:1.12,opacity:1},{scale:1,opacity:1}],280);
  }
  if(esBate(q))dibujarBate(q,m);
  else dibujarPenal(q,m);
  avisoEstadio(q,m);
}
function dibujarBate(q,m){
  const zona=$('.deporteZona'),persona=$('.bateador'),bola=$('.bolaBeisbol');
  const fin=instanteGolpe(q),despues=m.t-fin;
  const u=limitar((m.t-3)/(fin-3),0,1);
  const acierta=m.eleccion===M.esperada(q.retos[m.i]);
  const pose=acierta&&despues>=-.115&&despues<.19?'contacto':
    acierta&&despues>=.19&&despues<1?'remate':'bateria';
  poseCancha(persona,pose);
  // El punto de contacto se calcula con el tamaño real del bate en la pantalla.
  const ancho=persona.offsetWidth/zona.clientWidth*100,alto=persona.offsetHeight/zona.clientHeight*100;
  const xFin=1+ancho*.90,yFin=94-alto*.45;
  const x=86+(xFin-86)*u,y=49+(yFin-49)*u-Math.sin(u*Math.PI)*5;
  const vuelo=Math.max(0,despues);
  bola.style.left=(x+(acierta?92:-101)*vuelo)+'%';
  bola.style.top=(y+(acierta?-118*vuelo+48*vuelo*vuelo:6*vuelo))+'%';
  bola.style.scale=String(Math.max(.30,1-.21*u-(acierta?.53*vuelo:0)));
  bola.style.setProperty('--giro',(u*190+vuelo*480)+'deg');
  bola.classList.toggle('lanzada',u>0);
  bola.classList.toggle('bateada',despues>=0&&acierta);
}
function dibujarPenal(q,m){
  const portero=$('.portero'),pelota=$('.balon');
  poseCancha(pelota,'balon');
  const dt=m.t-instanteGolpe(q),u=limitar((m.t-3)/.81,0,1);
  const ataja=esPortero(q)?m.ok:!m.ok;
  const lado=m.donde??1,signo=lado-1,hacia=lado===0?'Izq':'Der';
  const pos=m.eleccion??1,vuela=u>.18&&dt<1.19;
  const arco=limitar((u-.18)/.82,0,1);
  const cae=limitar((dt-.32)/.33,0,1);
  const sale=1-Math.pow(1-arco,2);
  let nombre='listo',cx=50,cy=55,ancho=27,proporcion=.93;
  if(vuela&&lado===1){
    if(dt>=0&&ataja)nombre='centro';
  }else if(vuela){
    cx=50+signo*(19.5*sale+6*cae);
    cy=55-7*sale+15*cae;
    ancho=35+6*sale;
    proporcion=1.40;
    nombre='salta'+hacia;
    if(dt>=0&&ataja)nombre='tapa'+hacia;
    if(dt>.54){
      nombre=(ataja?'guarda':'cae')+hacia;
      proporcion=ataja?2.28:2.87;
      ancho=43;
    }
  }
  const w=$('.deporteZona').clientWidth,h=$('.deporteZona').clientHeight;
  // Conserva la proporción del dibujo en PC y celular.
  const anchoReal=Math.min(w*ancho/100,h*(lado===1||!vuela?.39:.40)*proporcion);
  poseCancha(portero,nombre);
  portero.style.width=anchoReal+'px';portero.style.height=anchoReal/proporcion+'px';
  portero.style.left=cx+'%';portero.style.top=cy+'%';
  const lateral=pos===1?0:pos-1;
  const destinoX=ataja&&m.ok!==null?cx+signo*.39*anchoReal/w*100:50+lateral*34;
  const destinoY=pos===1?51:39;
  const paso=1-Math.pow(1-u,1.3);
  pelota.style.left=(50+(destinoX-50)*paso)+'%';
  pelota.style.top=(88+(destinoY-88)*paso-6*Math.sin(Math.PI*paso))+'%';
  pelota.style.scale=String(1-.47*paso);
  pelota.style.rotate=(u*490)+'deg';
  pelota.hidden=dt>=0&&(ataja||dt>1.18);
  pelota.classList.toggle('enRed',dt>=0&&!ataja);
}
