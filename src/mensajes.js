/* Los correos y los chats son parte del juego y se dibujan solo en pantalla. */
function detalleDocumento(q,m,i){
  const h=q.informes[i],r=m.hojas[i],t=q.tipo;
  const titulo=nombreHoja(t,h),cuenta=r.fallos.length;
  const suma=t==='luna'?'':t==='regalos'?r.total+' regalos':soles(r.total);
  const lineas=h.filas.map((p,j)=>{
    const error=r.fallos.includes(j),entrega=r.marcas[j];
    const que=t==='regalos'?p.nombre+' · '+p.juguete:p.nombre;
    const elegiste=t==='regalos'?'Anotaste '+entrega:'Decía '+p.valor+' y marcaste '+(entrega?'✓':'✕');
    return `<li class="${error?'errorDoc':''}">
      <span>${que}${error?`<small>${elegiste}</small>`:''}</span>
      <b>${M.formula(p)}</b>
    </li>`;
  }).join('');
  return `<details class="balanceDoc ${cuenta?'enFalta':''}">
    <summary><span>${titulo}</span><b>${cuenta?'✕ '+cuenta:'✓'} <span>${suma?'· '+suma:''}</span></b></summary>
    <ul>${lineas}</ul></details>`;
}
function bocadillo(tipo,autor,frase,furia=true,i=0){
  return `<div class="hablaDoc ${furia?'alarmaDoc':'buenDoc'}">${retratoOficio(tipo,furia,i)}
    <div><strong>${autor}</strong><span>${frase}</span></div></div>`;
}
function chatDoc(tipo,titulo,mensajes){
  return `<section class="chatDoc chat-${tipo}"><div class="canalDoc">
     ${retratoOficio(tipo,true)}<div>${titulo}<small>${tipo==='equipos'?'WhatsApp · en línea':'Chat del grupo'}</small></div></div>
     <div class="burbujasDoc">${mensajes.map(([autor,mensaje],i)=>`<div class="textoChat" style="--turno:${Math.min(i,5)}"><b>${autor}</b>${mensaje}</div>`).join('')}</div>
    </section>`;
}
const celebracionesDoc={
  logistica:['¡Presupuestos aprobados!','Leo · Practicante','¡Gracias por revisar mis primeros pedidos! Ya puedo comprar los útiles para todas las sedes.'],
  equipos:['¡Contrato aprobado!','Gerencia de Tecnología','¡Llegaron los equipos nuevos! No hay un solo error en las cotizaciones.'],
  obras:['¡Obras en marcha!','Ingeniero residente','Todo cuadra. Los camiones ya están camino a cada edificio.'],
  planilla:['¡Pagos confirmados!','Equipo de la empresa','Nos llegó el pago adicional exacto por cada hora extra. ¡Gracias!'],
  luna:['¡Llegamos a la Luna!','Control de misión','¡Alunizaje confirmado! La tripulación está a salvo. Tus cálculos nos trajeron hasta aquí.'],
  cena:['¡Todos a la mesa!','Grupo familiar','¡El presupuesto alcanzó para toda la cena! Separamos una tajada de panetón para ti.'],
  regalos:['¡Trineo listo!','Papá Noel','¡Jo, jo, jo! Has contado cada juguete, duendecito. ¡Que empiece el reparto!']
};
function quejasDoc(q,m){
  const t=q.tipo;
  const malas=m.hojas.flatMap((r,i)=>r.fallos.length?[{i,r,h:q.informes[i]}]:[]);
  const {h,r}=malas[0],p=h.filas[r.fallos[0]];
  if(t==='logistica'){
    return ['Correo de Gerencia',`<div class="correoDoc">
      <div class="remitente">${retratoOficio(t,true)}<div>Jefe de Logística<small>Para ti · Prioridad alta</small></div><b>!</b></div>
      <strong>Asunto · Errores en los pedidos</strong>
      <p>¡Acabo de revisar los informes de Leo! Mira el pedido de ${h.titulo}. La fila «${p.nombre}» está mal revisada.</p>
      <p>Es su primer trabajo. ¡Supervisarlo era TU responsabilidad! La empresa no puede tolerar estas irresponsabilidades.</p>
      <em>¡Estás despedido!</em></div>`];
  }
  if(t==='equipos')return ['Mensaje de tu jefe',chatDoc(t,'Jefe de Tecnología',[
    ['Gerencia',`¡¿Cómo diste el visto bueno a ${h.titulo}?! Revisa la fila de ${p.nombre.toLowerCase()}.`],
    ['Gerencia','¡EL PROVEEDOR YA RECIBIÓ EL PRESUPUESTO!'],
    ['Gerencia','¡Era tu obligación comprobar cada cifra! ¡Estás despedido!']])];
  if(t==='obras')return ['¡El ingeniero te llama!',bocadillo(t,'Ingeniero a cargo de las obras',
    `¡Detengan el pedido de ${h.titulo}! ¡Hay un error en la revisión de ${p.nombre.toLowerCase()}! El ayudante acaba de empezar. ¡TÚ debías revisar el presupuesto! ¡Estás despedido!`)];
  if(t==='planilla'){
    const notas=malas.map(({h,r})=>{
      const f=h.filas[r.fallos[0]];
      return [f.nombre+' · '+h.titulo,`¡Revisa mi planilla! Son ${f.a} horas extra a S/ ${f.b}. ¡Me corresponden S/ ${M.producto(f)} adicionales!`];
    });
    notas.push(['Delegados de las sedes','¡Exigimos que corrijan los pagos de este mes! ¡Vamos a la huelga!']);
    return ['¡Anuncian una huelga!',chatDoc(t,'Trabajadores · Horas extra',notas)];
  }
  if(t==='cena'){
    const notas=[];
    const protestas=['¡Revisamos la compra y hay un error!','¡Nos hiciste sacar la cuenta otra vez!','¡En plena Nochebuena y las cuentas no cuadran!','¡Tenemos a todos esperando en la cola!','¡Antes de pagar tuvimos que revisar todo!','¡Mira bien las cantidades de nuestra cena!'];
    for(const {h,r} of malas){
      const f=h.filas[r.fallos[0]];
      notas.push([nombreHoja(t,h),protestas[M.familias.indexOf(h.titulo)]+' '+f.nombre+' · '+M.formula(f)+'.']);
      if(h.titulo==='tía Peri')notas.push(['Prima Nayely','¡Oye! Mi mamá te pidió que revisaras las cuentas. ¡Ahora nos toca rehacer el presupuesto!']);
      if(h.titulo==='tía Soco')notas.push(['Prima Dayan','¡También voy a reclamar! ¡Mi mamá y yo seguimos aquí contando hasta el último sol!']);
    }
    return ['¡Se activó el grupo familiar!',chatDoc(t,'Navidad en familia',notas)];
  }
  if(t==='regalos')return ['¡Alto, duendecito!',bocadillo(t,'Papá Noel',
    `¡¿PERO QUÉ $&amp;/# HICISTE?! ¡¿CÓMO #%&amp;"#% PASÓ ESTO?! ¡Son ${M.producto(p)} para ${p.nombre} y anotaste ${r.marcas[r.fallos[0]]}! ¡Detengan el trineo! ¡A contar de nuevo, AHORA!`)];
  const desvio=q.incidente==='desvio';
  return [desvio?'¡Fuera de rumbo!':'¡El cohete explotó!',bocadillo(t,'Dirección de la NASA',
    (desvio?'¡El cohete se desvió y jamás llegó a la Luna! Los astronautas se perdieron para siempre en el espacio.':'¡El cohete explotó al salir de la atmósfera! Perdimos a la tripulación.')+
    ' ¡Había que comprobar cada cálculo! Perdimos millones de dólares y las familias de los astronautas quieren demandar a la NASA.')];
}
function cierreInformes(q,m){
  const t=q.tipo,{ok,tiempoAgotado}=s.resultado;
  let [titulo,autor,texto]=celebracionesDoc[t];
  let escena='';
  if(tiempoAgotado){
    titulo=t==='luna'?'Lanzamiento suspendido':'Se acabó el tiempo';
    escena=bocadillo(t,'Entrega pendiente',`Entregaste ${m.hojas.length} de ${q.meta} hojas. Quedó pendiente «${nombreHoja(t,q.informes[m.i])}».`);
  }else if(ok)escena=bocadillo(t,autor,texto,false);
  else [titulo,escena]=quejasDoc(q,m);
  const vuelo=t==='luna'&&!tiempoAgotado;
  return `<div class="desenlaceDoc tipo-${t} ${vuelo?'conVuelo':''}" ${vuelo?`style="--espera:${duracionVuelo(q,ok)+(ok||q.incidente==='desvio'?0:250)}ms"`:''}>
    ${vuelo?escenaLunar(q,ok):''}
    <div class="marcoInforme">
    ${vuelo&&!sinMovimiento()?`<div class="esperaMQ">
       ${retratoOficio(t,false)}
       <div><strong>Control de misión</strong><span>Siguiendo la trayectoria…</span><i></i></div>
    </div>`:''}
    <div class="recibidoDoc">
      <h1>${titulo}</h1>
      <div class="cuentaDoc ${ok?'buena':''}">${m.bien} de ${q.meta*5} operaciones correctas</div>
      ${escena}
    </div></div>
    ${m.hojas.length?`<div class="archivoDoc"><h3>${ok?'Tus resultados':'Revisa los cálculos correctos'}</h3>
        ${m.hojas.map((r,i)=>detalleDocumento(q,m,i)).join('')}</div>`:''}
    </div>`;
}
