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
  return `<div class="inicioAsc">
    <div class="posterAsc"><canvas width="1280" height="720" aria-hidden="true"></canvas>
      <div><span>Turno nocturno</span><h1>${f.nombre}</h1></div>
    </div>
    <div class="reglasAsc">
      <div class="fichaAsc">${f.cuenta} <span>${Math.ceil(q.plazo*(s.repaso?1.6:1))} s por piso</span></div>
      <p>Todos parecen humanos al principio. Resuelve ${q.cuota===1?'la multiplicación':'las dos multiplicaciones'} mientras se acercan. Fíjate en los ojos y en la niebla.</p>
      <div class="claveAsc"><b>${senalPuerta(true)} Abrir al humano</b><b>${senalPuerta(false)} Cerrar al fantasma</b></div>
      <p class="ayudaAsc">Si eliges mal o se acaba el tiempo, pierdes una vida y repites el piso. Tienes tres vidas.</p>
      ${boton('empezarJuego',icono('jugar',18)+'Iniciar descenso','primario iniciarAsc')}
    </div></div>`;
}
function montarPortadaAsc(q){
  const c=$('.posterAsc canvas');
  if(!c)return;
  cargarAscensor().then(()=>{
    if(c.isConnected)pintarAscensor(c,q,{estadoAsc:'bajada',t:0,i:0,visita:0,sub:0});
  });
}
function senalPuerta(abrir){
  return `<svg viewBox="0 0 32 24" width="27" height="21" fill="currentColor" aria-hidden="true">
    <path d="M1 2H3V22H1ZM29 2H31V22H29Z"/>
    <path d="${abrir?'M4 12 14 4V20ZM28 12 18 4V20Z':'M15 12 5 4V20ZM17 12 27 4V20Z'}"/></svg>`;
}
function panelAscensor(q,m){
  return `<div class="moduloAsc">
    <div class="franjaAsc">
      <b class="nivelAsc"></b><span class="vidasAsc"></span>
      <b class="segAsc">${icono('reloj',16)} <span></span></b>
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
  return q.retos[m.visita*q.cuota+j];
}
function resultadoPaso(q,m){
  if(m.accionAsc==='tiempo')return 'Se acabó el tiempo';
  if(m.accionAsc==='abrir')return m.aciertoAsc?'¡Pasajero a salvo!':'Entró un fantasma';
  return m.aciertoAsc?'¡Fantasma bloqueado!':'Era una persona';
}
function controlesAscensor(q,m,c){
  const host=$('.controlesAsc'),fase=m.estadoAsc;
  $('.nivelAsc').textContent='Piso '+String(q.meta-m.i).padStart(2,'0');
  $('.vidasAsc').innerHTML='♥'.repeat(m.vidas)+'<i>'+'♥'.repeat(q.vidas-m.vidas)+'</i>';
  $('.vidasAsc').setAttribute('aria-label',m.vidas+' vidas');
  const mensajeEstado=(titulo,info,clase='')=>`<div class="estadoAsc ${clase}" role="status"><b>${titulo}</b><span>${info}</span></div>`;
  if(fase==='bajada'){
    host.innerHTML=mensajeEstado('Abriendo las puertas…','Observa quién se acerca.');
  }else if(fase==='visita'&&m.sub<q.cuota){
    const previo=m.sub?`<b>✓ ${M.formula(operacionAsc(q,m,0))}</b>`:'Panel de acceso';
    host.innerHTML=`<div class="pasosAsc"><span>${previo}</span><span>Operación ${m.sub+1} de ${q.cuota}</span></div>`+
      entrada(false,formulaCorta(M.cuentaAscensor(q,m))+' =',s.borrador,m.sub+1<q.cuota?'Seguir':'Validar');
    montarTeclas();
    if(!modal.open&&!matchMedia('(pointer: coarse)').matches)$('#respuesta')?.focus({preventScroll:true});
  }else if(fase==='visita'){
    const listo=M.listoAscensor(q,m);
    const opcion=(abrir,txt,quien)=>boton('puertaAsc',`${senalPuerta(abrir)}<span>${txt}<small>${quien}</small></span>`,
      abrir?'abrirAsc':'cerrarAsc',abrir?1:0,listo?'':'disabled');
    host.innerHTML=`<div class="decisionAsc"><b role="status">${listo?'¿A quién ves en la puerta?':'Espera y observa al visitante…'}</b>
      <div>${opcion(true,'Abrir','Humano')}${opcion(false,'Cerrar','Fantasma')}</div>
      <span>${M.rango(q.cuota).map(j=>M.formula(operacionAsc(q,m,j))).join('  ·  ')}</span></div>`;
  }else if(fase==='maniobra'){
    const faltan=q.cuota-m.sub;
    const detalle=m.aciertoAsc?(m.i+1===q.meta?'Destino alcanzado.':'Seguimos bajando.'):
      !m.vidas?'Te quedaste sin vidas.':'Volverás a intentarlo en este piso.';
    host.innerHTML=mensajeEstado(resultadoPaso(q,m),detalle,m.aciertoAsc?'aciertoAsc':'errorAsc')+
      (faltan?`<div class="repasaAsc">${M.rango(faltan,m.sub).map(j=>M.formula(operacionAsc(q,m,j))).join('  ·  ')}</div>`:'');
  }else host.innerHTML=mensajeEstado('Planta baja','Descenso completado.','aciertoAsc');
  actualizarRelojAsc(q,m);
  pintarAscensor(c,q,m);
}
function actualizarRelojAsc(q,m){
  const espera=m.estadoAsc==='bajada',libre=m.estadoAsc==='visita';
  const resto=espera?q.plazo:libre?Math.max(0,q.plazo-m.t):0;
  actualizarRotulo('.segAsc span',libre||espera?Math.ceil(resto*(s.repaso?1.6:1))+' s':'—');
  $('.segAsc').classList.toggle('alertaAsc',libre&&resto<=3);
  $('.limiteAsc i').style.transform='scaleX('+(resto/q.plazo)+')';
}
function responderAsc(q,m,n){
  const c=$('.escenaAsc');
  if(!c?.listo)return;
  const ok=M.resolverAscensor(q,m,n);
  if(ok===null)return;
  if(!ok){
    anotarError(M.cuentaAscensor(q,m));
    mensaje('Revisa la multiplicación e inténtalo otra vez.');
    guardar();return;
  }
  s.borrador='';tocar();
  controlesAscensor(q,m,c);guardar();
}
function elegirPuertaAsc(q,m,accion){
  if(M.decidirAscensor(q,m,accion))iniciarManiobraAsc(q,m);
}
function iniciarManiobraAsc(q,m){
  s.borrador='';
  if(!m.aciertoAsc){
    m.errores++;
    for(let j=m.sub;j<q.cuota;j++){
      const f=M.formula(operacionAsc(q,m,j));
      if(!m.revisar.includes(f))m.revisar.push(f);
    }
  }
  tocar(m.aciertoAsc);golpeSonoro(96,.08);
  controlesAscensor(q,m,$('.escenaAsc'));guardar();
}
function avanzarAscensor(q,m,dt){
  const c=$('.escenaAsc');
  if(!c?.listo)return;
  // Las transiciones, la visita y la decisión se suspenden juntas durante la pausa.
  const evento=M.tiempoAscensor(q,m,dt/(s.repaso&&m.estadoAsc==='visita'?1.6:1));
  if(evento==='victoria'||evento==='derrota'){
    const gano=evento==='victoria';
    return calificar(gano,gano?'¡Llegaste a la planta baja!':'Se detuvo el ascensor',false,
      `Completaste ${m.i} de ${q.meta} pisos. Salvaste a ${m.rescatados} ${m.rescatados===1?'persona':'personas'} y bloqueaste a ${m.rechazados} ${m.rechazados===1?'fantasma':'fantasmas'}.`);
  }
  if(evento==='maniobra')return iniciarManiobraAsc(q,m);
  if(evento){
    if(evento==='visita'||evento==='llegada')golpeSonoro(650,.05);
    if(evento==='bajada')golpeSonoro(106,.07);
    controlesAscensor(q,m,c);guardar();
  }
  c.pendiente+=dt;
  if(c.pendiente>=1/30||dt===0){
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
      const y=n===1?1:j===0?-18:19;
      const color=ok?'#76ffb4':actual?'#faffdd':'#83a99f';
      const expr=ok?M.formula(p).replaceAll(' ',''):formulaCorta(p).replaceAll(' ','');
      texto(expr,y,ok?22:n===1?34:28,color);
    }
  }
  ctx.restore();
}
function aperturaAsc(m){
  if(m.estadoAsc==='llegada')return 0;
  // La rendija de inspección deja ver el pasillo sin dar paso al visitante.
  if(m.estadoAsc==='bajada')return .68*curvaMQ((m.t-.46)/.96);
  if(m.estadoAsc==='visita')return .68;
  if(m.accionAsc==='abrir')return .68+.32*curvaMQ(m.t/.55)-curvaMQ((m.t-1.6)/.86);
  return .68*(1-curvaMQ(m.t/.74));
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
function visitanteAsc(ctx,q,m,w,h,lugar){
  const v=q.visitas[m.visita],moviendo=m.estadoAsc==='maniobra';
  const t=moviendo?m.instante:m.estadoAsc==='visita'?m.t:0;
  const reducido=sinMovimiento();
  const entra=moviendo&&m.accionAsc==='abrir';
  const paso=entra?curvaMQ((m.t-.32)/1.05):0;
  const cambio=v.fantasma?curvaMQ((t-v.revela)/.54):0;
  const avance=entreNoche(t/q.plazo)**.8;
  const [px,py]=fugasAsc[lugar];
  const ritmo=t*(v.persona===1?1.66:2.12)+paso*2;
  const espejo=!reducido&&Math.floor(ritmo)%2===1?-1:1;
  const z=.165+.765*avance;
  const alto=h*z*(v.persona===2 ? .86 : 1);
  const levita=!reducido?Math.sin(t*3.6)*.009*h:0;
  const pie=h*(py+.48*z)+levita*cambio;
  const x=w*(px+(.5-px)*avance)+(reducido?0:Math.sin(ritmo*Math.PI)*.012*w);
  const sube=reducido?0:Math.abs(Math.sin(ritmo*Math.PI))*alto*.013*(1-cambio);
  const factor=entra&&!reducido?1+paso*((v.fantasma?1.40:1.08)*h/alto-1):1;
  const tam=alto*factor;
  const lateral=entra&&!v.fantasma&&!reducido?curvaMQ((paso-.4)/.6)*w*.66:0;
  const y=pie+(h*1.04-pie)*paso-sube;
  ctx.save();
  ctx.translate(x-lateral,y);
  ctx.scale(espejo,1);
  ctx.globalAlpha=1-cambio;
  ctx.fillStyle='#09081368';ctx.beginPath();ctx.ellipse(0,-tam*.025,tam*.148,tam*.029,0,0,Math.PI*2);ctx.fill();
  const normal=fotosAsc['ascHumano'+v.persona];
  const ancho=tam*normal.width/normal.height;
  ctx.drawImage(normal,-ancho/2,-tam,ancho,tam);
  if(cambio>0){
    const espectro=fotosAsc['ascFantasma'+v.persona];
    const a=tam*espectro.width/espectro.height*1.035;
    ctx.globalAlpha=cambio;
    ctx.drawImage(espectro,-a/2,-tam*1.014,a,tam*1.035);
  }
  ctx.restore();
}
function pintarAscensor(c,q,m){
  const ctx=c.getContext('2d',{alpha:false}),w=535,h=593;
  ctx.drawImage(fotosAsc.ascCabina,0,0,1280,720);
  const piso=q.meta-m.i,abierta=aperturaAsc(m);
  ctx.save();ctx.translate(374,68);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  if(abierta>0){
    const lugar=q.pasillos[m.i];
    ctx.drawImage(fotosAsc['ascPasillo'+lugar],0,0,w,h);
    visitanteAsc(ctx,q,m,w,h,lugar);
    const penumbra=ctx.createRadialGradient(267,290,128,267,290,404);
    penumbra.addColorStop(0,'#0000');penumbra.addColorStop(1,'#02050995');
    ctx.fillStyle=penumbra;ctx.fillRect(0,0,w,h);
    if(m.estadoAsc==='maniobra'&&m.accionAsc==='abrir'&&!m.aciertoAsc){
      ctx.fillStyle=`rgba(147,0,8,${.26*curvaMQ(m.t)})`;ctx.fillRect(0,0,w,h);
    }
  }
  metalAsc(ctx,abierta,w,h);
  ctx.restore();
  indicadorAsc(ctx,piso);
  pantallaAsc(ctx,q,m);
  // Solo se añade una señal accesible cuando el cambio de aspecto ya se puede ver.
  const visible=m.estadoAsc==='visita'&&m.t>=q.visitas[m.visita].revela+.65;
  const visita=visible?(q.visitas[m.visita].fantasma?'Figura pálida envuelta en niebla':'Persona sin niebla'):'Puertas del ascensor';
  if(c.getAttribute('aria-label')!==visita)c.setAttribute('aria-label',visita);
}
