/* Ascensor de medianoche. El marco, las cuatro hojas y los ocho pasillos
   son recursos independientes. Las coordenadas están en el plano de 1280 × 720. */
const fotosAsc={};
let cargaAsc;
function cargarAscensor(){
  if(cargaAsc)return cargaAsc;
  const nombres=['ascCabina',...M.rango(4).map(i=>'ascMetal'+i),...M.rango(8).map(i=>'ascPasillo'+i),
    ...M.rango(3).flatMap(i=>['ascHumano'+i,'ascFantasma'+i])];
  cargaAsc=Promise.all(nombres.map(async nombre=>{
    const img=new Image();
    img.src=fuentesPNG[nombre];await img.decode();fotosAsc[nombre]=img;
  }));
  return cargaAsc;
}
function emblemaAscensor(){
  return `<svg class="iconoAsc" viewBox="0 0 40 40" width="37" height="37" aria-hidden="true">
    <rect x="2" y="1" width="36" height="38" rx="7" fill="#142d39"/>
    <path d="M7 35V13H33V35" fill="#93c1bb" stroke="#d3ffed" stroke-width="2"/>
    <path d="M11 15H29V35H11Z" fill="#1e4950"/>
    <path d="M20 12V36" stroke="#102532" stroke-width="3"/>
    <path d="M14 5L20 10 26 5Z" fill="#ff675e"/>
    <path d="M12 16v18m15-18v18" stroke="#60999a" stroke-width="2"/></svg>`;
}
function presentacionAscensor(q,f){
  const segundos=String(s.repaso?q.plazo*16/10:q.plazo).replace('.',',');
  const cuentas=q.cuota===1?'1 multiplicación':q.cuota+' multiplicaciones';
  return `<div class="inicioAsc">
    <div class="posterAsc"><canvas width="1280" height="720" aria-hidden="true"></canvas>
      <div><span>Turno nocturno</span><h1>${f.nombre}</h1></div>
    </div>
    <div class="reglasAsc">
      <div class="fichaAsc">${f.cuenta}<span>${cuentas} por piso</span></div>
      <p>Las puertas se abren solas y empiezan a cerrarse a los ${segundos} s. Resuelve ${q.cuota===1?'la multiplicación':'las multiplicaciones'} para activar ambos botones.</p>
      <div class="claveAsc"><b>${senalPuertaAsc(true)} Abrir<small>Si las puertas se cierran y falta un humano.</small></b><b>${senalPuertaAsc(false)} Cerrar<small>Antes de que entre un fantasma.</small></b></div>
      <p class="ayudaAsc">Los humanos pasan primero. Sigue mirando a los de atrás. Algunos dejan de caminar y flotan. Si entra un solo fantasma, pierdes.</p>
      <p class="metaAsc">Llega al piso 1 con al menos ${q.minimoRescate} de los ${q.objetivo} humanos.</p>
      ${boton('empezarJuego',icono('jugar',18)+'Iniciar descenso','primario iniciarAsc')}
    </div></div>`;
}
function montarPortadaAsc(q){
  const c=$('.posterAsc canvas');
  if(!c)return;
  cargarAscensor().then(()=>{
    if(c.isConnected)pintarAscensor(c,q,{estadoAsc:'bajada',t:0,i:0,sub:0,entraron:0});
  });
}
function senalPuertaAsc(abrir){
  const flechas=abrir?'M5 12 15 4V20ZM27 12 17 4V20Z':'M15 12 5 4V20ZM17 12 27 4V20Z';
  return `<svg viewBox="0 0 32 24" width="27" height="21" fill="currentColor" aria-hidden="true">
    <path d="M1 2H3V22H1ZM29 2H31V22H29Z${flechas}"/></svg>`;
}
function panelAscensor(q,m){
  return `<div class="moduloAsc">
    <div class="franjaAsc">
      <b class="nivelAsc"></b><span class="rescateAsc" role="status">A salvo <b></b></span>
      <b class="segAsc" title="Tiempo hasta la próxima entrada">${icono('reloj',16)} <small>Llega en</small><span></span></b>
    </div>
    <div class="ventanaAsc">
      <canvas width="1280" height="720" class="escenaAsc" role="img" aria-label="Interior del ascensor y pasillo"></canvas>
      <span class="cargandoAsc">Encendiendo el panel…</span>
    </div>
    <div class="limiteAsc"><i></i></div>
    <div class="controlesAsc"></div>
  </div>`;
}
function montarAscensor(q,m){
  const c=$('.escenaAsc');
  if(!c)return;
  cargarAscensor().then(()=>{
    if(!c.isConnected)return;
    c.listo=true;c.pendiente=0;
    $('.cargandoAsc').hidden=true;
    controlesAscensor(q,m,c);
  });
}
function operacionAsc(q,m,j){
  return q.retos[m.i*q.cuota+j];
}
function textoCierreAsc(q,m){
  const faltan=q.grupos[m.i].filter(v=>!v.fantasma).length-m.entraron;
  const bloqueados=q.grupos[m.i].filter(v=>v.fantasma).length;
  if(faltan)return [m.motivo==='tiempo'?'Se cerraron las puertas':'Cerraste muy pronto',faltan===1?'Una persona se quedó fuera.':faltan+' personas se quedaron fuera.','errorAsc'];
  const titulo=bloqueados?(bloqueados===1?'¡Fantasma bloqueado!':'¡Fantasmas bloqueados!'):
    (m.entraron===1?'¡Pasajero a salvo!':'¡Pasajeros a salvo!');
  return [titulo,'Bajando al piso '+(M.pisoAscensor(q,m)-1)+'…','aciertoAsc'];
}
function controlesAscensor(q,m,c){
  const host=$('.controlesAsc'),fase=m.estadoAsc;
  $('.nivelAsc').textContent='Piso '+String(M.pisoAscensor(q,m)).padStart(2,'0');
  $('.rescateAsc b').textContent=m.rescatados+' / '+q.objetivo;
  const estado=(titulo,info,clase='')=>`<div class="estadoAsc ${clase}" role="status"><b>${titulo}</b><span>${info}</span></div>`;
  const temporizador='<span class="tiempoPuertaAsc"></span>';
  if(fase==='bajada'){
    host.innerHTML=estado('Abriendo las puertas…','Observa el pasillo.');
  }else if(fase==='visita'&&m.sub<q.cuota){
    host.innerHTML=`<div class="pasosAsc"><span>Operación <b>${m.sub+1} de ${q.cuota}</b></span>${temporizador}</div>`+
      entrada(false,formulaCorta(M.cuentaAscensor(q,m))+' =',s.borrador,m.sub+1<q.cuota?'Seguir':'Validar');
    montarTeclas();
    if(!modal.open&&!matchMedia('(pointer: coarse)').matches)$('#respuesta')?.focus({preventScroll:true});
  }else if(fase==='visita'){
    host.innerHTML=`<div class="decisionAsc">
      <div class="pasosAsc"><b>✓ Panel listo</b>${temporizador}</div>
      <span class="ayudaPuertaAsc" role="status"></span>
      <div class="botonesPuertaAsc">
        ${boton('abrirAsc',senalPuertaAsc(true)+'Abrir','abrirAsc',1,'disabled aria-keyshortcuts="A"')}
        ${boton('puertaAsc',senalPuertaAsc(false)+'Cerrar','cerrarAsc',0,'aria-keyshortcuts="Space"')}
      </div>
      <small><kbd>A</kbd> Abrir <kbd>Espacio</kbd> Cerrar</small>
      </div>`;
  }else if(fase==='cierre'){
    host.innerHTML=estado(...textoCierreAsc(q,m));
    if(m.sub<q.cuota){
      const cuentas=M.rango(q.cuota-m.sub,m.sub).map(j=>M.formula(operacionAsc(q,m,j)));
      host.innerHTML+=`<div class="repasaAsc">${cuentas.join(' · ')}</div>`;
    }
  }else host.innerHTML=estado('Piso 1','Fin del descenso.');
  actualizarRelojAsc(q,m);pintarAscensor(c,q,m);
}
function actualizarRelojAsc(q,m){
  const activo=m.estadoAsc==='visita';
  const llegada=M.proximoAscensor(q,m)?.llega||0;
  const resto=activo?Math.max(0,llegada-m.t):0;
  actualizarRotulo('.segAsc span',activo?Math.ceil(resto*(s.repaso?1.6:1))+' s':'—');
  $('.segAsc small').hidden=!activo;
  $('.segAsc').classList.toggle('alertaAsc',activo&&resto<=3);
  const modulo=$('.moduloAsc');
  const cerrando=M.cerrandoAscensor(q,m);
  const abriendo=activo&&m.reabiertaEn!==null&&m.t-m.reabiertaEn<.8;
  const hasta=activo?Math.max(0,m.limite-m.t):0;
  const margen=s.repaso?1.6:1;
  const falta=Math.max(0,m.limite+q.duracionCierre-m.t);
  modulo.classList.toggle('enCierreAsc',cerrando);
  modulo.classList.toggle('porCerrarAsc',activo&&!cerrando&&hasta<=2);
  const proporcion=cerrando?falta/q.duracionCierre:activo?hasta/q.plazo:m.estadoAsc==='bajada'?1:0;
  $('.limiteAsc i').style.transform='scaleX('+proporcion+')';
  if(!activo)return;
  const indicacion=cerrando?'Cerrando · '+(Math.ceil(falta*margen*10)/10).toFixed(1).replace('.',',')+' s':
    abriendo?'Abriendo…':'Cierre en '+Math.ceil(hasta*margen)+' s';
  actualizarRotulo('.tiempoPuertaAsc',indicacion);
  const abrir=$('.abrirAsc');
  if(!abrir)return;
  abrir.disabled=!cerrando;
  const ayuda=cerrando?'Si aún falta un humano, pulsa Abrir antes de que se junten las puertas.':
    m.reabiertaEn!==null?'Deja subir a los humanos. Cierra antes de que entre un fantasma.':
    'Deja pasar a los humanos. Si ves un fantasma, cierra antes de que llegue.';
  actualizarRotulo('.ayudaPuertaAsc',ayuda);
}
function responderAsc(q,m,n){
  const c=$('.escenaAsc');
  if(!c?.listo)return;
  const ok=M.resolverAscensor(q,m,n);
  if(ok===null)return;
  if(!ok){
    anotarError(M.cuentaAscensor(q,m));
    mensaje('Revisa el resultado e inténtalo otra vez.');
    guardar();return;
  }
  s.borrador='';tocar();
  controlesAscensor(q,m,c);guardar();
}
function pulsarAperturaAsc(q,m){
  const c=$('.escenaAsc');
  if(!c?.listo||!M.reabrirAscensor(q,m))return;
  golpeSonoro(450,.06);actualizarRelojAsc(q,m);pintarAscensor(c,q,m);guardar();
}
function pulsarCierreAsc(q,m){
  const c=$('.escenaAsc');
  if(!c?.listo||!M.cerrarAscensor(q,m))return;
  finalizarParadaAsc(q,m,c);
}
function finalizarParadaAsc(q,m,c){
  s.borrador='';
  const temprano=q.grupos[m.i].some((v,j)=>j>=m.entraron&&!v.fantasma);
  if(temprano)m.errores++;
  if(!m.automatico)tocar(!temprano);
  golpeSonoro(100,.08);
  controlesAscensor(q,m,c);guardar();
}
function finAscensor(q,m){
  const perfecto=m.rescatados===q.objetivo;
  const gano=m.estadoAsc==='victoria';
  const titulo=m.intruso?'Entró un fantasma':!gano?'Faltaron pasajeros':perfecto?'¡Rescataste a todos!':'¡Llegaste al piso 1!';
  const balance=`Salvaste a ${m.rescatados} de ${q.objetivo} humanos.`;
  let detalle;
  if(m.intruso){
    m.errores++;
    for(let j=m.sub;j<q.cuota;j++){
      const f=M.formula(operacionAsc(q,m,j));
      if(!m.revisar.includes(f))m.revisar.push(f);
    }
    detalle=`El viaje terminó en el piso ${M.pisoAscensor(q,m)}. ${balance}`;
  }else detalle=balance+(gano?' Bloqueaste a todos los fantasmas.':' Necesitabas al menos '+q.minimoRescate+' para ganar.');
  s.borrador='';
  calificar(gano,titulo,false,detalle);
}
function avanzarAscensor(q,m,dt){
  const c=$('.escenaAsc');
  if(!c?.listo)return;
  const evento=M.tiempoAscensor(q,m,dt/(s.repaso&&m.estadoAsc==='visita'?1.6:1));
  if(evento==='victoria'||evento==='derrota')return finAscensor(q,m);
  if(evento==='pasajero'||evento==='cierre'&&m.motivo==='completo'){
    // Mantener intactos el teclado y lo que se está escribiendo mientras suben.
    actualizarRotulo('.rescateAsc b',m.rescatados+' / '+q.objetivo);
    if(!sinMovimiento())$('.rescateAsc').animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:400});
    golpeSonoro(820,.06);guardar();
  }
  if(evento==='cierre')return finalizarParadaAsc(q,m,c);
  if(evento==='cerrando'){
    // Se puede terminar la cuenta mientras la puerta se mueve.
    golpeSonoro(151,.085);actualizarRelojAsc(q,m);guardar();
  }else if(evento&&evento!=='pasajero'){
    if(evento==='visita'||evento==='llegada')golpeSonoro(650,.05);
    controlesAscensor(q,m,c);guardar();
  }
  c.pendiente+=dt;
  if(c.pendiente>=1/30||dt===0||evento==='pasajero'){
    c.pendiente=0;
    actualizarRelojAsc(q,m);
    pintarAscensor(c,q,m);
  }
}

// Las ocho perspectivas tienen su propio punto de fuga dentro del hueco de la puerta.
const fugasAsc=[[.5,.49],[.48,.46],[.5,.51],[.5,.55],[.5,.50],[.51,.51],[.49,.535],[.5,.54]];
function indicadorAsc(ctx,piso){
  const plantilla=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
  const segmentos=[[2,0,10,0],[12,2,12,8],[12,12,12,18],[2,20,10,20],[0,12,0,18],[0,2,0,8],[2,10,10,10]];
  ctx.save();
  ctx.fillStyle='#06090a';ctx.fillRect(552,19,177,29);
  ctx.translate(636,23);
  ctx.shadowColor='#ff2c16';ctx.shadowBlur=6;
  ctx.fillStyle=ctx.strokeStyle='#ff5037';ctx.lineWidth=2.75;ctx.lineCap='square';
  ctx.beginPath();ctx.moveTo(-26,4);ctx.lineTo(-8,4);ctx.lineTo(-17,18);ctx.closePath();ctx.fill();
  ctx.transform(1,0,-.075,1,0,0);
  for(const n of String(piso).padStart(2,'0')){
    for(const [i,[x1,y1,x2,y2]] of segmentos.entries()){
      if(plantilla[n][i]==='0')continue;
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    ctx.translate(19,0);
  }
  ctx.restore();
}
function pantallaAsc(ctx,q,m){
  ctx.save();
  ctx.translate(1038,419);
  ctx.fillStyle='#021113';ctx.fillRect(-65,-42,130,85);
  ctx.strokeStyle='#2b524e';ctx.lineWidth=2;ctx.strokeRect(-64,-41,128,83);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowBlur=4;
  const texto=(cadena,y,tamano,color)=>{
    ctx.font=`bold ${tamano}px monospace`;ctx.fillStyle=color;ctx.shadowColor=color;
    ctx.fillText(cadena,0,y,118);
  };
  if(m.estadoAsc==='llegada')texto('FIN',0,32,'#8dfff2');
  else if(m.estadoAsc==='bajada'&&m.t<.56)texto('•••',0,27,'#deb860');
  else{
    const n=q.cuota;
    for(let j=0;j<n;j++){
      const p=operacionAsc(q,m,j),ok=j<m.sub,actual=j===m.sub;
      const y=n===1?1:n===2?(j===0?-18:19):(j-1)*26;
      const color=ok?'#76ffb4':actual?'#faffdd':'#83a99f';
      const expr=ok?M.formula(p).replaceAll(' ',''):formulaCorta(p).replaceAll(' ','');
      texto(expr,y,ok?22:n===1?34:n===2?28:24,color);
    }
  }
  ctx.restore();
}
function metalAsc(ctx,abierta,w,h){
  if(abierta>=1)return;
  // Las dos planchas del fondo se juntan en el centro. Las de delante
  // permanecen superpuestas y recorren la mitad de la distancia.
  const ancho=w/2,via=ancho*abierta;
  ctx.drawImage(fotosAsc.ascMetal2,-via-1,0,ancho+2,h);
  ctx.drawImage(fotosAsc.ascMetal3,ancho+via,0,ancho+1,h);
  const borde=.251*w,desplaza=borde*abierta;
  ctx.save();ctx.shadowColor='#000d';ctx.shadowBlur=8;
  ctx.drawImage(fotosAsc.ascMetal0,-desplaza-1,0,borde+1,h);
  ctx.drawImage(fotosAsc.ascMetal1,w-borde+desplaza,0,borde+1,h);
  ctx.restore();
}
// El pasillo y la cabina comparten coordenadas. El umbral es y = 1.
// Solo las personas que todavía están en el pasillo se recortan al hueco.
const alturaAsc=[.81,.70,.62];
function poseAsc(v,n,lugar,t){
  const [px,py]=fugasAsc[lugar];
  const reducido=sinMovimiento();
  const cambio=v.fantasma?curvaMQ((t-v.revela)/.56):0;
  const u=entreNoche(t/v.llega);
  const escala=v.inicio+(1-v.inicio)*u;
  const carril=(v.carril-(n-1)/2)*[0,0,.39,.316,.246][n];
  // Al transformarse se conserva el lado del último paso.
  const caminata=v.fantasma?Math.min(t,v.revela):t;
  const ritmo=caminata*[2.05,1.68,2.36][v.persona]+v.carril*.37;
  const espejo=!reducido&&Math.floor(ritmo)%2===1?-1:1;
  const oscilacion=reducido?0:Math.sin(ritmo*Math.PI)*(1-cambio);
  const flota=reducido?0:Math.sin((t-v.revela)*3.45)*.011*cambio;
  const alto=alturaAsc[v.persona]*escala;
  const x=px+(.5-px)*u+carril*(.095+.905*escala)+oscilacion*.009*escala;
  const y=py+(1.018-py)*escala-Math.abs(oscilacion)*alto*.014+flota-.022*cambio;
  return {x,y,alto,espejo,cambio};
}
function dibujarPersonaAsc(ctx,v,pose,w,h,opacidad=1){
  const {x,y,alto,espejo,cambio}=pose;
  const tam=alto*h;
  ctx.save();
  ctx.translate(x*w,y*h);ctx.scale(espejo,1);
  if(cambio<1){
    ctx.globalAlpha=(1-cambio)*opacidad;
    ctx.fillStyle='#0908136e';ctx.beginPath();ctx.ellipse(0,-tam*.027,tam*.153,tam*.029,0,0,Math.PI*2);ctx.fill();
    const humano=fotosAsc['ascHumano'+v.persona];
    const ancho=tam*humano.width/humano.height;
    ctx.drawImage(humano,-ancho/2,-tam,ancho,tam);
  }
  if(cambio>0){
    const espectro=fotosAsc['ascFantasma'+v.persona];
    const a=tam*espectro.width/espectro.height*1.035;
    ctx.globalAlpha=cambio*opacidad;
    ctx.drawImage(espectro,-a/2,-tam*1.014,a,tam*1.035);
  }
  ctx.restore();
}
function cruzarUmbralAsc(ctx,v,n,lugar,t,w,h){
  const p=entreNoche((t-v.llega)/1.24);
  if(p>=1)return;
  const pose=poseAsc(v,n,lugar,t);
  const reducido=sinMovimiento();
  const lado=pose.x<=.515?-1:1;
  // Los pies rebasan el borde inferior y el cuerpo tapa el marco al pasar
  // junto a la cámara. Al cerrar la puerta la animación sigue dentro.
  const zoom=reducido ? .12*p:1.52*p**1.12;
  pose.x+=(.5+lado*2.17-pose.x)*(reducido ? .15*p:p**1.68);
  pose.y+=.49*zoom;pose.alto*=1+zoom;
  dibujarPersonaAsc(ctx,v,pose,w,h,reducido?1-curvaMQ((p-.2)/.8):1);
}
function pintarAscensor(c,q,m,susto=0){
  const ctx=c.getContext('2d',{alpha:false}),w=535,h=593;
  const fila=q.grupos[m.i]||[],lugar=q.pasillos[m.i];
  const abierta=M.anchoPuertaAscensor(q,m);
  const cerrando=m.estadoAsc==='cierre';
  const t=cerrando?m.instante:m.estadoAsc==='bajada'?0:m.t;
  const intruso=m.intruso?fila[m.entraron]:null;
  ctx.drawImage(fotosAsc.ascCabina,0,0,1280,720);
  ctx.save();ctx.translate(374,68);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  if(abierta>0){
    ctx.drawImage(fotosAsc['ascPasillo'+lugar],0,0,w,h);
    for(let j=fila.length-1;j>=m.entraron;j--){
      const v=fila[j];
      if(v!==intruso)dibujarPersonaAsc(ctx,v,poseAsc(v,fila.length,lugar,t),w,h);
    }
    const penumbra=ctx.createRadialGradient(267,290,136,267,290,404);
    penumbra.addColorStop(0,'#0000');penumbra.addColorStop(1,'#02050984');
    ctx.fillStyle=penumbra;ctx.fillRect(0,0,w,h);
  }
  metalAsc(ctx,abierta,w,h);
  ctx.restore();
  indicadorAsc(ctx,M.pisoAscensor(q,m));
  pantallaAsc(ctx,q,m);
  // Primer plano sin clip. En la cabina se dibuja por encima de los cuatro
  // metales, del marco y de la pantalla lateral.
  ctx.save();ctx.translate(374,68);
  for(let j=0;j<m.entraron;j++){
    cruzarUmbralAsc(ctx,fila[j],fila.length,lugar,t+(cerrando?m.t:0),w,h);
  }
  if(intruso){
    const p=curvaMQ(susto),pose=poseAsc(intruso,fila.length,lugar,t);
    ctx.fillStyle=`rgba(56,2,9,${p*.44})`;ctx.fillRect(-374,-68,1280,720);
    pose.x+=(.5-pose.x)*p;pose.y+=(1.72-pose.y)*p;pose.alto+=(1.72-pose.alto)*p;
    dibujarPersonaAsc(ctx,intruso,pose,w,h);
  }
  ctx.restore();
  let descripcion='Puertas del ascensor';
  if(m.estadoAsc==='visita'){
    descripcion=fila.slice(m.entraron).sort((a,b)=>a.carril-b.carril).map(v=>
      ['Hombre','Anciana','Niño'][v.persona]+(v.fantasma&&t>=v.revela+.56?' flotando entre niebla':' caminando')).join(', ');
  }
  if(intruso)descripcion='Un fantasma entró al ascensor';
  if(c.getAttribute('aria-label')!==descripcion)c.setAttribute('aria-label',descripcion);
}
function montarIntrusoAsc(q,m){
  const c=$('.intrusoAsc');
  if(!c)return;
  cargarAscensor().then(()=>{
    const inicio=performance.now();
    function mostrar(){
      if(!c.isConnected)return;
      const p=sinMovimiento()?1:entreNoche((performance.now()-inicio)/750);
      pintarAscensor(c,q,m,p);
      if(p<1)requestAnimationFrame(mostrar);
    }
    mostrar();
  });
}
