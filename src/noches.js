/* Los fondos originales se conservan en recursos. Solo el lienzo del juego recorta el verde. */
const nocheFotos={}, comunesNoche={
  guardia:['vigilancia','figura0','figura1','figura2'],
  cuarto:['dormiBase','dormiSombra','dormiPuerta','dormiArmario','dormiLuz','dormiCortina','dormiOscuro']
};
const sitiosNoche=['el costado izquierdo','la puerta','el armario','la ventana'];
const defensasNoche=['Encender la linterna','Cerrar la puerta','Cerrar el armario','Cerrar la cortina'];
const ladosMQ=['Izquierda','Derecha'];
function calarOficina(foto){
  const l=document.createElement('canvas'),w=l.width=foto.width,h=l.height=foto.height;
  const ctx=l.getContext('2d');
  ctx.drawImage(foto,0,0);
  for(const [x,y,an,al] of [[96,134,200,944],[327,186,132,555],[579,367,297,177],
    [1166,365,295,181],[1591,182,136,560],[1766,134,197,944]]){
    const plano=ctx.getImageData(x,y,an,al),px=plano.data;
    for(let k=0;k<px.length;k+=4){
      const g=px[k+1],fuerza=Math.min(g-px[k],g-px[k+2]);
      if(fuerza>10&&g>36)px[k+3]=0;
      else if(fuerza>1)px[k+1]=Math.max(px[k],px[k+2]);
    }
    ctx.putImageData(plano,x,y);
  }
  return l;
}
function prepararEscenaNocturna(t){
  cargarSprites(t);
  for(const nombre of comunesNoche[t]){
    if(nombre in nocheFotos)continue;
    nocheFotos[nombre]=null;
    const img=new Image();
    img.onload=()=>{nocheFotos[nombre]=nombre==='vigilancia'?calarOficina(img):img};
    img.src=fuentesPNG[nombre];
  }
}
function listaNoche(t){
  return comunesNoche[t].every(k=>nocheFotos[k])&&
    (t==='cuarto'?!!sprites.asomo:[0,1,2].every(i=>sprites['grito'+i]));
}
function lienzoNoche(guardia){
  const lado=guardia?1248:1120;
  return `<div class="marcoNoche"><canvas class="lienzoNoche" width="${lado}" height="${guardia?657:630}"
    aria-label="${guardia?'Puesto de vigilancia con dos monitores':'Habitación del niño'}"></canvas>
    <div class="esperaNoche">Preparando la noche…</div>
    <div class="finalNoche" hidden></div></div>`;
}
function montarNoche(q,m){
  const l=$('.lienzoNoche');
  if(!l)return;
  l._pintar=1;
  if(listaNoche(q.tipo))pintarNoche(q,m,l);
  if(q.tipo==='guardia'){
    refrescarPuertas(q,m);
    if(!matchMedia('(pointer: coarse)').matches){
      const d=m.escrito.findIndex(x=>x!=='');
      $('[data-puerta="'+(d<0?q.visitas[m.i].lado:d)+'"]')?.focus({preventScroll:true});
    }
  }
}
function pintarNoche(q,m,l){
  const aviso=$('.esperaNoche');if(aviso)aviso.hidden=true;
  const ctx=l.getContext('2d');
  if(q.tipo==='guardia')dibujarGuardia(q,m,ctx,l);
  else dibujarCuarto(q,m,ctx,l);
  l._pintar=0;
}
function avanzarNoche(q,m,dt){
  const l=$('.lienzoNoche');
  if(!l||!listaNoche(q.tipo))return;
  if(m.avisoT>0){
    m.avisoT=Math.max(0,m.avisoT-dt);
    if(!m.avisoT){m.aviso='';const e=$('.avisoGuardia');if(e)e.textContent=''}
  }
  const ritmo=dt/(s.repaso?1.6:1);
  if(q.tipo==='guardia'){
    const evento=M.relojGuardia(q,m,ritmo);
    if(evento==='intruso'||evento==='apagon')return sustoNocturno(q,m,evento);
    if(evento==='amanecer')return amanecerMQ(q,m);
    if(evento==='bloqueo'){
      golpeSonoro(142,.053);m.aviso='¡Pasó de largo! Ya puedes abrir.';m.avisoT=2.4;
      refrescarPuertas(q,m);guardar();
    }
  }else if(m.sub<q.cuota){
    m.t+=ritmo;
    if(m.t>=q.plazo)return quitarVidaCuarto(q,m,true);
  }
  l._pintar=(l._pintar||0)+dt;
  if(l._pintar>=1/32||dt===0)pintarNoche(q,m,l);
}
function actualizarRotulo(consulta,texto){
  const el=$(consulta);
  if(el&&el.textContent!==texto)el.textContent=texto;
}
const entreNoche=x=>Math.max(0,Math.min(1,x));
function curvaMQ(x){x=entreNoche(x);return x*x*(3-2*x)}
function recorteNoche(ctx,puntos){
  ctx.beginPath();
  for(const [x,y] of puntos)ctx.lineTo(x,y);
  ctx.closePath();ctx.clip();
}
function pintarReloj(ctx,p,cx,cy,escala=1){
  // Segmentos independientes para que los números no requieran una fuente externa.
  const segmentos=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
  const barras=[[5,0,37,0],[42,5,42,36],[42,46,42,77],[37,82,5,82],[0,77,0,46],[0,36,0,5],[5,41,37,41]];
  const cadena=p.a+'x'+p.b,n=cadena.length;
  const k=Math.min(1.18*escala,249/(n*59-17));
  ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);ctx.translate(-(n*59-17)/2,-41);
  ctx.lineCap='square';ctx.lineWidth=6.7;ctx.strokeStyle='#fff';ctx.shadowColor='#dff9ff88';ctx.shadowBlur=4;
  for(const c of cadena){
    const rayas=c==='x'?[[7,27,35,55],[35,27,7,55]]:barras.filter((z,i)=>segmentos[+c][i]==='1');
    for(const [x1,y1,x2,y2] of rayas){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
    ctx.translate(59,0);
  }
  ctx.restore();
}
function panelMonitor(ctx,q,m,i,x){
  const n=q.cuota,sep=150/n;
  for(const [j,k] of m.paneles[i].entries()){
    const y=453+(j-(n-1)/2)*sep;
    ctx.save();
    if(j<m.resueltas[i])ctx.globalAlpha=.28;
    if(n>1&&j===m.resueltas[i]){
      ctx.fillStyle='#19313c';ctx.fillRect(x-132,y-sep*.46,264,sep*.92);
      ctx.fillStyle='#fff';ctx.fillRect(x-130,y-sep*.38,5,sep*.76);
    }
    pintarReloj(ctx,q.retos[k],x,y,[1,.64,.43][n-1]);
    ctx.restore();
  }
}
function panelGuardia(q,m){
  M.iniciarGuardia(q,m);
  return `<div class="consolaNoche">
    <div class="barraGuardia"><span class="relojGuardia">12 a. m.</span>
      <span class="visitasMQ">${m.i} / ${q.meta}</span>
      <span class="pilaGuardia"><i><em></em></i><b>${Math.ceil(m.carga)} %</b></span></div>
    ${lienzoNoche(true)}
    <div class="avanzaVisita"><i></i></div>
    <div class="pistaGuardia" aria-live="polite"><span></span><time></time></div>
    <div class="mandosMQ">${ladosMQ.map((nombre,i)=>`<form data-monitor="${i}" class="mandoMQ" novalidate>
      <label for="puerta${i}"><b>${nombre}</b><span></span></label>
      ${q.cuota>1?'<div class="listaCuentas"></div>':''}
      <div class="teclasGuardia"><input type="text" autocomplete="off" maxlength="3" readonly inputmode="none" id="puerta${i}" enterkeyhint="go"
       placeholder="?" data-puerta="${i}" value="${esc(m.escrito[i])}"><button type="submit"></button></div>
      <small></small></form>`).join('')}</div>
    <div class="avisoGuardia" role="status">${esc(m.aviso)}</div>
    ${tecladoProducto()}
  </div>`;
}
function refrescarPuertas(q,m){
  for(const [i,estado] of m.puertas.entries()){
    const f=$('[data-monitor="'+i+'"]'),p=M.cuentaPuerta(q,m,i);
    f.classList.toggle('cerrada',estado);
    const paso=m.resueltas[i],ultimo=paso===q.cuota-1;
    f.querySelector('label span').textContent=q.cuota===1?formulaCorta(p):(paso+1)+' / '+q.cuota;
    if(q.cuota>1)f.querySelector('.listaCuentas').innerHTML=m.paneles[i].map((k,j)=>
      `<b class="${paso===j?'enCurso':j<paso?'resuelta':''}">${j<paso?'✓ ':''}${formulaCorta(q.retos[k])}</b>`).join('');
    const accion=ultimo?(estado?'Abrir':'Cerrar'):'Validar';
    f.querySelector('button').textContent=accion;
    f.querySelector('button').setAttribute('aria-label',accion+' · '+ladosMQ[i].toLowerCase());
    f.querySelector('input').setAttribute('aria-label',ladosMQ[i]+', '+formulaCorta(p));
    f.querySelector('small').textContent=estado?'Cerrada · consume energía':'Abierta';
  }
  actualizarRotulo('.avisoGuardia',m.aviso);
  actualizarRotulo('.visitasMQ',m.i+' / '+q.meta);
}
function enviarMonitor(q,m,i){
  if(i!==0&&i!==1||!listaNoche('guardia'))return;
  const input=$('#puerta'+i),valor=input.value.trim();
  destinoProducto(input);
  if(!/^\d{1,3}$/.test(valor)){input.focus();actualizarRotulo('.avisoGuardia','Escribe el resultado de ese lado.');return}
  const anterior=M.cuentaPuerta(q,m,i);
  const ok=M.moverPuerta(q,m,i,Number(valor));
  input.value='';m.escrito[i]='';m.avisoT=2.8;
  if(ok){
    m.bien++;
    m.aviso='✓ '+M.formula(anterior)+' · '+(m.resueltas[i]?'Sigue con la siguiente cuenta':ladosMQ[i]+(m.puertas[i]?' cerrada':' abierta'));
    golpeSonoro(m.puertas[i]?130:270,.05);
  }else{
    anotarError(anterior);
    m.aviso='Era '+M.formula(anterior)+'. La puerta sigue '+(m.puertas[i]?'cerrada.':'abierta.');
    animar(input,[{translate:'5px 0'},{translate:'-5px 0'},{translate:'0 0'}],230);
  }
  refrescarPuertas(q,m);pintarNoche(q,m,$('.lienzoNoche'));guardar();
  if(!matchMedia('(pointer: coarse)').matches)input.focus({preventScroll:true});
}
function dibujarGuardia(q,m,ctx,l,susto=false){
  const {lado,actor}=q.visitas[m.i],u=entreNoche(m.t/q.plazo),espera=m.t<0;
  ctx.setTransform(l.width/2048,0,0,l.height/1078,0,0);
  ctx.fillStyle='#000';ctx.fillRect(0,0,2048,1078);
  if(!espera&&!susto){
    const img=nocheFotos['figura'+actor];
    const asoma=curvaMQ(u/.24),camina=curvaMQ((u-.29)/.51);
    const z=sinMovimiento()?Math.floor(u*4)*.25:u;
    const alto=510+590*z*z+114*asoma,ancho=alto*img.width/img.height;
    const oscilacion=sinMovimiento()?0:Math.sin(m.t*3.2);
    const x=(lado?1657:392)+(lado?1:-1)*186*camina+oscilacion*11;
    const y=575-316*asoma-112*camina+5*Math.abs(oscilacion);
    ctx.save();
    ctx.globalAlpha=.65+.35*asoma;
    ctx.translate(x,y);ctx.rotate(oscilacion*.018);
    ctx.drawImage(img,-ancho/2,0,ancho,alto);
    ctx.restore();
  }
  // Orden visual de atrás hacia delante: visitante, hoja de la puerta y el marco del cuarto.
  l._puertas??=m.puertas.map(Number);
  ctx.fillStyle='#1F1F1F';
  for(let i=0;i<2;i++){
    const v=Number(m.puertas[i]),avance=v-l._puertas[i];
    l._puertas[i]=sinMovimiento()||Math.abs(avance)<.012?v:l._puertas[i]+.43*avance;
    ctx.fillRect(i?1763:92,0,206,1080*l._puertas[i]);
  }
  ctx.fillStyle='#020304';ctx.fillRect(570,363,307,181);ctx.fillRect(1160,363,307,181);
  panelMonitor(ctx,q,m,0,724);
  panelMonitor(ctx,q,m,1,1310);
  ctx.drawImage(nocheFotos.vigilancia,0,0);
  if(susto)return;
  const hora=Math.floor(6*(m.i+u)/q.meta);
  actualizarRotulo('.relojGuardia',(hora||12)+' a. m.');
  actualizarRotulo('.pilaGuardia b',Math.ceil(m.carga)+' %');
  $('.pilaGuardia em').style.width=m.carga+'%';
  $('.pilaGuardia').classList.toggle('baja',m.carga<24);
  const texto=espera?(m.puertas.some(Boolean)?'Abre para ahorrar energía':'¡Vigila las ventanas!'):(m.puertas[lado]?'Mantén cerrada la ':'¡Cierra la ')+ladosMQ[lado].toLowerCase()+(m.puertas[lado]?'':'!');
  actualizarRotulo('.pistaGuardia span',texto);
  actualizarRotulo('.pistaGuardia time',Math.ceil((espera?-m.t:q.plazo-m.t)*(s.repaso?1.6:1))+' s');
  document.querySelectorAll('.mandoMQ').forEach((f,i)=>f.classList.toggle('riesgo',!espera&&i===lado));
  $('.pistaGuardia').classList.toggle('peligro',u>.7&&!m.puertas[lado]);
  $('.avanzaVisita i').style.transform='scaleX('+(espera?0:u)+')';
}
function amanecerMQ(q,m){
  const fin=$('.finalNoche');fin.hidden=false;fin.classList.add('alba');
  fin.textContent='6:00 a. m.';
  actualizarRotulo('.relojGuardia','6 a. m.');
  actualizarRotulo('.visitasMQ',q.meta+' / '+q.meta);
  $('.mandosMQ').inert=true;actualizarRotulo('.pistaGuardia span','¡Terminó tu turno!');
  actualizarRotulo('.pistaGuardia time','');actualizarRotulo('.avisoGuardia','');
  premio(fin,19);tocar();
  despues(1450,()=>calificar(true,'¡Amaneció!',false,'Mantuviste a raya a los '+q.meta+' visitantes. Quedó un '+Math.ceil(m.carga)+' % de energía.'));
}
// El MP3 se decodifica localmente, una sola vez y a partir de una interacción.
let gritoBuffer,fuenteGrito,gritoId=0;
function prepararGrito(){
  if(!sonido)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    if(!gritoBuffer){
      const bytes=Uint8Array.from(atob('@grito'),c=>c.charCodeAt(0));
      gritoBuffer=audio.decodeAudioData(bytes.buffer).catch(()=>null);
    }
    return gritoBuffer;
  }catch{return null}
}
function detenerGrito(){
  gritoId++;
  if(fuenteGrito){fuenteGrito.stop();fuenteGrito=null}
}
async function lanzarGrito(){
  detenerGrito();if(!sonido)return;
  const id=gritoId,buf=await prepararGrito();
  if(!sonido||id!==gritoId)return;
  if(!buf){golpeSonoro(150,.06);return}
  const src=audio.createBufferSource(),vol=audio.createGain();
  vol.gain.value=.16;
  src.buffer=buf;src.connect(vol);vol.connect(audio.destination);
  fuenteGrito=src;src.onended=()=>{if(src===fuenteGrito)fuenteGrito=null};
  src.start();
}
function sustoNocturno(q,m,causa){
  const turno=q.tipo==='guardia',apagon=causa==='apagon';
  const nombre=turno?'grito'+q.visitas[m.i].actor:'asomo';
  // La figura salta desde su sitio. Conserva el escenario y retira su pose anterior.
  const fin=$('.finalNoche'),l=$('.lienzoNoche'),ctx=l.getContext('2d');
  if(turno)dibujarGuardia(q,m,ctx,l,true);
  else dibujarCuarto(q,m,ctx,l,0,true);
  if(apagon){actualizarRotulo('.pilaGuardia b','0 %');$('.pilaGuardia em').style.width='0%'}
  fin.hidden=false;
  const foto=sprites[nombre];
  fin.innerHTML=`<canvas class="saltaMQ ${turno?'robotMQ':'pelusaMQ'}" width="${foto.width}" height="${foto.height}" aria-label="Sorpresa"></canvas>`;
  pintarSprite(fin.querySelector('canvas'),nombre);
  fin.classList.add('sobresalto');
  if(turno){
    $('.mandosMQ').inert=true;
    actualizarRotulo('.pistaGuardia span',apagon?'¡Se fue la luz!':'¡Entró por la puerta!');
    actualizarRotulo('.pistaGuardia time','');
    actualizarRotulo('.avisoGuardia','');
  }else{
    $('#resolver').inert=true;
    actualizarRotulo('.saludMQ','Sin vidas');
    actualizarRotulo('.pistaGuardia span','¡Te encontró!');
    actualizarRotulo('.pistaGuardia time','');actualizarRotulo('#mensaje','');
  }
  lanzarGrito();
  const motivo=apagon?'Las puertas agotaron la batería.':turno?'Entró por la puerta '+ladosMQ[q.visitas[m.i].lado].toLowerCase()+'.':'Te quedaste sin vidas.';
  despues(1580,()=>calificar(false,turno?'Game over':'¡Buuu! ¡Te encontró!',false,
    motivo+' '+(turno?'Visitas detenidas':'Rondas superadas')+' · '+m.i+' de '+q.meta+'.'));
}

/* El cuarto visto desde la cama. Cada visita exige todas sus cuentas y una defensa. */
function panelCuarto(q,m){
  const k=q.rincones[m.i],listo=m.sub===q.cuota;
  const operacion=listo?null:q.retos[m.i*q.cuota+m.sub];
  return `<div class="cuartoMQ">
    <div class="marchaMQ"><span>Ronda ${m.i+1} de ${q.meta}</span>
      <span class="saludMQ" aria-label="${m.vidas} vidas">${'♥'.repeat(m.vidas)}<i>${'♥'.repeat(q.vidas-m.vidas)}</i></span></div>
    ${lienzoNoche(false)}
    <div class="avanzaVisita"><i></i></div>
    <div class="pistaGuardia"><span>¡Viene por ${sitiosNoche[k]}!</span><time></time></div>
    <div class="cuentasCuarto">${M.rango(q.cuota).map(i=>`<i class="${i<m.sub?'lista':''}"></i>`).join('')}<b>${m.sub} / ${q.cuota}</b></div>
    ${listo?`<p class="defensaLista">¡Ya puedes espantarlo!</p>`:
      `<div class="preguntaNoche">${formulaCorta(operacion)} = ?</div>${entrada(false,'Resuelve para defenderte',s.borrador,'Resolver')}`}
    ${boton('defenderMQ',icono(listo?'bien':'candado',19)+defensasNoche[k],'defenderMQ '+(listo?'primario':'bloqueadaMQ'),k,listo?'':'disabled')}
    </div>`;
}
function dibujarCuarto(q,m,ctx,l,defensa=0,susto=false){
  const k=q.rincones[m.i],u=entreNoche(m.t/q.plazo),fin=m.sub>=q.cuota;
  const sombra=k===0||k===3&&m.i%2===1;
  const normal=sombra?nocheFotos.dormiSombra:nocheFotos.dormiBase;
  const abierto=[normal,nocheFotos.dormiPuerta,nocheFotos.dormiArmario,normal][k];
  ctx.setTransform(l.width/2000,0,0,l.height/1125,0,0);
  ctx.drawImage(normal,0,0,2000,1125);
  if(k===1||k===2){
    ctx.globalAlpha=.55+.45*curvaMQ(u*10);
    ctx.drawImage(abierto,0,0,2000,1125);ctx.globalAlpha=1;
  }
  if(susto)return;
  const a=sinMovimiento()?.54:curvaMQ(u);
  const salto=sinMovimiento()?0:13*Math.sin(3.1*m.t);
  const retirada=curvaMQ(defensa*2.6);
  ctx.save();
  let x,y,tam;
  if(k===0){
    x=-172+a*463-410*retirada;y=491-173*a;tam=595+370*a;
  }else if(k===1){
    recorteNoche(ctx,[[550,354],[736,355],[740,868],[555,891]]);
    x=485+154*a;y=701-238*a+300*retirada;tam=323+235*a;
  }else if(k===2){
    recorteNoche(ctx,[[846,356],[1119,356],[1121,674],[847,671]]);
    x=990;y=629-215*a+248*retirada;tam=304+226*a;
  }else{
    recorteNoche(ctx,[[1627,208],[1854,81],[1839,709],[1623,668]]);
    x=1822-99*a;y=610-323*a+280*retirada;tam=313+321*a;
  }
  ctx.globalAlpha=(.70+.30*curvaMQ(u*3))*(1-retirada);
  ctx.translate(x,y+salto);
  ctx.rotate(k===0?.19-.23*a:k===1?.1:Math.sin(m.t*1.7)*.036);
  ctx.drawImage(sprites.asomo,-tam/2,0,tam,tam*930/1156);
  ctx.restore();
  if(defensa>0){
    const f=curvaMQ(defensa*2.5);
    if(k===0){
      ctx.globalAlpha=Math.min(1,6*defensa)*curvaMQ((1-defensa)*5);
      ctx.drawImage(nocheFotos.dormiLuz,0,0,2000,1125);ctx.globalAlpha=1;
    }else if(k===3){
      // La cortina vuelve a abrirse antes de la siguiente visita.
      const cerrar=f*curvaMQ((1-defensa)*3.5);
      ctx.save();ctx.beginPath();ctx.rect(2000-685*cerrar,0,686,1125);ctx.clip();
      ctx.drawImage(sombra?nocheFotos.dormiOscuro:nocheFotos.dormiCortina,0,0,2000,1125);
      ctx.restore();
    }else{
      ctx.save();ctx.beginPath();
      if(k===1)ctx.rect(300,220,500*f,770);
      else{ctx.rect(746,235,260*f,530);ctx.rect(1220-234*f,235,235*f,530)}
      ctx.clip();ctx.drawImage(normal,0,0,2000,1125);ctx.restore();
    }
  }
  $('.avanzaVisita i').style.transform='scaleX('+(defensa?0:u)+')';
  actualizarRotulo('.pistaGuardia time',fin?'✓':Math.ceil((q.plazo-m.t)*(s.repaso?1.6:1))+' s');
  $('.pistaGuardia').classList.toggle('peligro',u>.78&&!fin);
}
function quitarVidaCuarto(q,m,tarde){
  const p=q.retos[m.i*q.cuota+m.sub];
  anotarError(p);m.vidas--;
  s.borrador='';
  if(!m.vidas)return sustoNocturno(q,m,'vidas');
  // Conserva los aciertos de la ronda. Un fallo cerca del límite nunca cuesta dos vidas a la vez.
  m.t=tarde?0:Math.min(m.t,q.plazo-7);
  m.ultima='';
  actualizarJuego();
  mensaje(tarde?'¡Te alcanzó! Vuelve a intentarlo.':'Perdiste una vida. Revisa la multiplicación.');
  animar($('.saludMQ'),[{scale:1.25},{scale:1}],350);
}
function responderCuarto(q,m,n){
  if(m.sub>=q.cuota||!listaNoche('cuarto'))return;
  const p=q.retos[m.i*q.cuota+m.sub];
  if(n!==M.producto(p))return quitarVidaCuarto(q,m,false);
  m.sub++;m.bien++;tocar();
  m.ultima='✓ '+M.formula(p);actualizarJuego();
  if(m.sub===q.cuota){
    const defensa=$('.defenderMQ');
    premio(defensa,8);defensa.focus({preventScroll:true});
  }
}
function defenderCuarto(q,m){
  if(m.sub!==q.cuota)return;
  const l=$('.lienzoNoche'),ctx=l.getContext('2d');
  const duracion=sinMovimiento()?220:1420,desde=performance.now();
  $('.defenderMQ').disabled=true;
  actualizarRotulo('.pistaGuardia span','¡Se fue el monstrito!');
  actualizarRotulo('.defensaLista','¡Ronda superada!');
  golpeSonoro(395,.06);
  function salida(t){
    if(!l.isConnected||!pendiente)return;
    const r=sinMovimiento()?.55:entreNoche((t-desde)/duracion);
    dibujarCuarto(q,m,ctx,l,r);
    if(r<1&&!sinMovimiento())requestAnimationFrame(salida);
  }
  despues(duracion,()=>{
    m.i++;m.sub=0;m.t=0;m.ultima='';
    if(m.i===q.meta)return calificar(true,'¡Dulces sueños!',false,'El niño durmió tranquilo. Resolviste '+m.bien+' multiplicaciones en '+q.meta+' rondas.');
    actualizarJuego();
  });
  salida(desde+8);
}
