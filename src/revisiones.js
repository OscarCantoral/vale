/* Las marcas se pueden editar hasta firmar cada documento. */
const formatosHoja={
  logistica:['Logística · Leo, practicante','Útiles de oficina','Enviar al jefe'],
  equipos:['Tecnología · Proveedor nuevo','Equipos','Dar visto bueno'],
  obras:['Obras · Pedido de materiales','Materiales','Enviar al ingeniero'],
  planilla:['RR. HH. · Planilla de diciembre','Personal','Confirmar pagos'],
  luna:['NASA · Control de misión','Sistemas','Lanzar cohete'],
  cena:['Nochebuena · 24 de diciembre','Lista de compras','Enviar presupuestos'],
  regalos:['Polo Norte · Niños buenos','Nombre y regalo','Cargar el trineo']
};
function nombreHoja(tipo,hoja){
  if(['logistica','equipos','planilla'].includes(tipo))return 'Sede '+hoja.titulo;
  if(tipo==='cena')return 'Familia de la '+hoja.titulo;
  if(tipo==='regalos')return 'Lista · '+hoja.titulo;
  return hoja.titulo;
}
function leyendaInforme(q){
  const regalo=q.tipo==='regalos';
  const nota=({planilla:'Pago adicional = horas extra × pago por hora. Las tarifas son de juego.',luna:'Cada control verifica grupos × unidades por grupo.',regalos:'Puedes cambiar los totales antes de entregar cada lista.'})[q.tipo]||'Importe = cantidad × precio unitario. Precios ficticios en soles.';
  return `<div class="instruyeDoc">${regalo?'':'<div><b>✓</b> Cálculo correcto &nbsp; <b>✕</b> Hay que corregirlo</div>'}
    <span>${nota}${regalo?'':' Si marcas ✕, el sistema recalcula esa fila al entregar.'}</span></div>`;
}
function prepararInformes(q,m){
  m.hojas=[];nuevaHoja(q,m);
}
function nuevaHoja(q,m){
  m.marcas=Array(q.informes[m.i].filas.length).fill(null);
  m.seleccion=0;
}
function textoCalculo(t,p){
  if(t==='regalos')return `${p.a} × ${p.b}`;
  if(t==='luna')return `${p.a} × ${p.b} = ${p.valor}`;
  return `${p.a}${t==='planilla'?' h':''} × S/ ${p.b} = S/ ${p.valor}`;
}
function panelInforme(q,m){
  const t=q.tipo,h=q.informes[m.i],ultimo=m.i+1===q.meta,reg=t==='regalos',luna=t==='luna';
  const [area,col,cierre]=formatosHoja[t];
  const cont=m.marcas.filter(v=>v!==null).length;
  const fila=(p,j)=>{
    const v=m.marcas[j],calc=textoCalculo(t,p);
    const marcas=[1,0].map(x=>boton('dictamen',x?'✓':'✕','checkDoc '+(x?'valida':'tacha'),2*j+x,
      `aria-label="${p.nombre}, ${calc}, ${x?'correcto':'incorrecto'}" aria-pressed="${v===x}"`)).join('');
    const campo=boton('elegirTotal',v??'?','totalNoel',j,`aria-label="Total de ${p.nombre}" aria-pressed="${j===m.seleccion}"`);
    return `<div class="lineaDoc" data-fila="${j}">
      <span class="itemDoc">${p.nombre}${reg?`<small>${p.juguete}</small>`:''}</span>
      <span class="operDoc">${calc}${reg?' =':''}</span>
      ${reg?campo:marcas}
    </div>`;
  };
  const indice=q.informes.map((_,j)=>`<i class="${j<m.i?'hecho':j===m.i?'presente':''}"></i>`).join('');
  const subtitulo=reg?'Paquetes × juguetes por paquete':luna?'Grupos × unidades por grupo':t==='planilla'?'Horas extra × tarifa por hora':'Cantidad × precio · S/ de juego';
  return `<div class="portapapeles tipo-${t}">
    <div class="rutaDoc"><b>${reg?'Lista':'Hoja'} ${m.i+1} de ${q.meta}</b><span>${indice}</span><strong aria-live="polite">${cont}/5</strong></div>
    <section class="docEmpresa">
      <div class="membrete">
        ${retratoOficio(t,false,m.i)}
        <div><small>${area}</small><h2>${nombreHoja(t,h)}</h2></div>
        <span class="idDoc">N.º 0${m.i+1}</span>
      </div>
      <div class="leyendaDoc"><span>${subtitulo}</span>${reg?'<b>Total</b>':'<span><b>✓</b> Bien &nbsp; <b>✕</b> Mal</span>'}</div>
      <div class="cuerpoDoc" aria-label="${col}">${h.filas.map(fila).join('')}</div>
    </section>
    ${reg?tecladoNoel(m):''}
    ${boton('firmar',(ultimo?cierre:reg?'Entregar lista':'Entregar hoja')+' '+icono('seguir',17),'primario amplio firmarDoc','',cont===5?'':'disabled')}
  </div>`;
}
function tecladoNoel(m){
  const digito=v=>boton('cifraNoel',v,'numCalculo',v);
  return `<div class="padCalculo padNoel" aria-label="Escribe el total de la fila seleccionada">
    ${[1,2,3,4,5].map(digito).join('')}${boton('cifraNoel',icono('borrar',20),'numCalculo',-1,'aria-label="Borrar cifra"')}
    ${[6,7,8,9,0].map(digito).join('')}${boton('cifraNoel','Siguiente','numCalculo aceptarCalc',10,'aria-label="Pasar a otro regalo"')}
  </div>`;
}
function teclaTaller(e){
  if(!/^\d$/.test(e.key)&&!['Backspace','Delete','Enter','ArrowUp','ArrowDown'].includes(e.key))return;
  if(e.key==='Enter'&&e.target.matches('button:focus-visible'))return;
  e.preventDefault();
  if(e.repeat)return;
  if(e.key.startsWith('Arrow'))return accionJuego('elegirTotal',(s.m.seleccion+(e.key==='ArrowUp'?4:1))%5);
  accionJuego('cifraNoel',e.key==='Enter'?10:e.key.length===1?Number(e.key):-1);
}
function controlInforme(q,m,a,v){
  const reg=q.tipo==='regalos',h=q.informes[m.i];
  if(!h)return;
  if(a==='firmar'){
    if(m.marcas.includes(null))return;
    const entrega=M.revisarHoja(h,m.marcas);
    m.hojas.push(entrega);
    m.errores+=entrega.fallos.length;m.bien+=h.filas.length-entrega.fallos.length;
    m.i++;
    if(m.i===q.meta){
      const ok=m.errores===0;
      return calificar(ok,ok?'¡Todo correcto!':m.errores===1?'1 cálculo por repasar':m.errores+' cálculos por repasar');
    }
    nuevaHoja(q,m);actualizarJuego();subir();tocar();return;
  }
  if(a==='dictamen'&&!reg){
    const j=Math.floor(v/2);
    m.marcas[j]=v%2;
    const linea=document.querySelectorAll('.lineaDoc')[j];
    for(const b of linea.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.valor===v));
    animar(linea.querySelector('[aria-pressed=true]'),[{scale:.82},{scale:1.07},{scale:1}],165);
  }else if(reg&&(a==='elegirTotal'||a==='cifraNoel')){
    const j=m.seleccion;
    if(a==='elegirTotal')m.seleccion=v;
    else if(v===10){
      m.seleccion=M.rango(5,1).map(k=>(j+k)%5).find(k=>m.marcas[k]===null)??((j+1)%5);
    }else{
      const previo=m.marcas[j]??'';
      if(v===-1)m.marcas[j]=previo.slice(0,-1)||null;
      else m.marcas[j]=(previo==='0'||previo.length===(q.maximo>9?3:2)?'':previo)+String(v);
    }
    document.querySelectorAll('.totalNoel').forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(m.seleccion===i));
      b.textContent=m.marcas[i]??'?';
    });
  }else return;
  const n=m.marcas.filter(x=>x!==null).length;
  $('.rutaDoc strong').textContent=n+'/5';
  $('.firmarDoc').disabled=n!==5;guardar();
}
