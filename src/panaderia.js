/* La caja cobra en soles enteros. Cada pulsación añade una sola pieza. */
const vitrinaPan=[
  ['Pan','panes','pan','<ellipse cx="39" cy="31" rx="34" ry="21" fill="#dc7b24"/><ellipse cx="39" cy="27" rx="33" ry="19" fill="#ffb544"/><path d="M18 17q0 9 8 14M33 11q-1 10 9 19M50 12q-1 10 8 16" fill="none" stroke="#ffe39d" stroke-width="6" stroke-linecap="round"/>'],
  ['Bizcocho','bizcochos','bizcocho','<rect x="11" y="12" rx="12" width="58" height="39" fill="#b95827"/><rect x="11" y="5" rx="12" width="58" height="36" fill="#efa23d"/><path d="M19 21q17-22 43-9Q32 11 19 21" fill="#ffdc70"/><path d="M24 18l4 3m1-9 4 3m12 0 3 3m3-8 3 3m-15 9 4 3m9 1 4 3m-23 0 4 3" stroke="#ffdf86" stroke-width="4"/>'],
  ['Tajada de torta','tajadas de torta','torta','<path d="M8 26H70V50H8Z" fill="#884635"/><path d="M8 39H70" stroke="#ffcb99" stroke-width="6"/><path d="M7 23 61 8Q73 13 71 26V33Q65 38 61 30H24Q16 42 14 30H7Z" fill="#fff9eb"/><circle cx="48" cy="13" r="9" fill="#f03d61"/><path d="M49 8Q52 0 60 2" stroke="#46975b" stroke-width="3" fill="none"/>'],
  ['Galleta','galletas','galletas','<circle cx="40" cy="30" r="25" fill="#bd6024"/><circle cx="40" cy="27" r="24" fill="#fca955"/><path d="M31 14l3 4m10-5 3 2m-7 10 1 3m-16-2 3 1m25 1 2 1M32 36l1 1m12 1 2 2" stroke="#673125" stroke-linecap="round" stroke-width="6"/>'],
  ['Empanada','empanadas','empanadas','<path d="M6 41C6-4 74-4 74 41Q43 53 6 41" fill="#df782c"/><path d="M9 35Q40-10 71 35Q44 45 9 35" fill="#ffbb53"/><path d="M9 42Q40 50 71 42" stroke="#ffda7e" stroke-width="5" stroke-dasharray="4 3" fill="none"/>'],
  ['Dona','donas','donas','<ellipse cx="40" cy="31" rx="23" ry="15" fill="none" stroke="#bd6523" stroke-width="17"/><ellipse cx="40" cy="25" rx="23" ry="15" fill="none" stroke="#ff7998" stroke-width="17"/><path d="M14 26l3 3M24 13l7 4m9-10 2 4m9 0 6 3m-8 26 4-4M31 36l-4 5m34-17 6-3" stroke="#fff3b2" stroke-width="4"/>']
];
const piezaPan=i=>dibujo('80 56',vitrinaPan[i][3],'piezaPan');
const cuentaPan=p=>`${p.b} ${vitrinaPan[p.item][1]} × S/ ${p.a} = S/ ${M.producto(p)}`;
function dibujoBolsa(items=[]){
  const piezas=items.slice(-3);
  return dibujo('74 74',`<path d="M22 35V18a15 15 0 0 1 30 0v17" stroke="#8b4b28" stroke-width="5" fill="none"/>
    <path d="M5 24H69L63 70H11Z" fill="#a45c2b"/>
    ${piezas.map((k,i)=>`<g transform="translate(${1+14*i} ${8+3*(i%2)}) rotate(${18*i-21} 21 12) scale(.51)">${vitrinaPan[k][3]}</g>`).join('')}
    <path d="M6 28H68L62 70H12Z" fill="#d08443" stroke="#904820" stroke-width="2"/>
    <path d="M6 28H57L53 70H12Z" fill="#ffc970"/><path d="M5 26H58V33H5Z" fill="#ffe9ab"/>
    <path d="M31 60Q14 47 24 43Q28 42 31 46Q35 40 40 43Q48 48 31 60" fill="#d74b36"/>`,'bolsitaPan');
}
function bolsaPanMQ(m){
  if(!m.bolsa)return boton('bolsaPan',dibujoBolsa()+'Tomar una bolsa','primario');
  const totales=vitrinaPan.map((_,i)=>m.bolsa.filter(v=>v===i).length);
  return `<div class="bolsaPan" aria-live="polite">
    <b>${dibujoBolsa(m.bolsa)}Bolsa · ${m.bolsa.length}</b><div>${totales.map((n,i)=>n?`<span aria-label="${n} ${vitrinaPan[i][1]}">${piezaPan(i)} × ${n}</span>`:'').join('')||'Vacía'}</div>
    ${m.cocina?boton('quitarPan','Quitar 1','corregirPan','',m.bolsa.length?'':'disabled')+boton('vaciarPan','Vaciar','corregirPan','',m.bolsa.length?'':'disabled'):''}</div>`;
}
function panelPan(q,m,entrega=null){
  const p=q.retos[m.i],listo=entrega!==null;
  const encargo=`Dame S/ ${M.producto(p)} de ${vitrinaPan[p.item][2]}, por favor.`;
  const fila=i=>`${piezaPan(i)}<b>${vitrinaPan[i][0]}</b><span>S/ ${q.precios[i]}</span>`;
  return `<div class="localPan">
    <div class="turnoPan"><span>Cliente ${m.i+1} de ${q.meta}</span><strong>${m.cocina?'Cocina':'Mostrador'}</strong><span>✓ ${m.bien}</span></div>
    <section class="tiendaPan ${m.cocina?'cocinaPan':''}">
    ${m.cocina?`<div class="comandaPan">${encargo}</div>
      <div class="cajonesPan">${q.precios.map((_,i)=>boton('sumarPan',fila(i),'cajonPan',i,m.bolsa?'':'disabled')).join('')}</div>
      <div class="mesaPan">${bolsaPanMQ(m)}</div>`:
      `<div class="atencionPan">
      <div class="personaPan ${listo?'salirPan':''}">
        <strong class="bocadilloPan">${listo?entrega?'¡Qué rico! ¡Gracias!':'¡Ese no es mi pedido!':encargo}</strong>
        ${dibujo('120 113',personaMQ(p.cliente,entrega),'clientePan')}
      </div>
      <div class="preciosPan"><strong>Precio por unidad</strong>${q.precios.map((_,i)=>`<div>${fila(i)}</div>`).join('')}</div></div>
      <div class="mesaPan">${listo?`<b>${cuentaPan(p)}</b>`:m.bolsa?bolsaPanMQ(m):'Prepara el pedido en la cocina'}</div>`}
    </section>
    <div class="mandosPan">
    ${listo?`<b>${entrega?'¡Pedido correcto!':'Revisa el producto y la cantidad.'}</b>`:m.cocina?
      boton('volverPan','← Mostrador','suave')+`<small>${m.bolsa?'Un toque por unidad':'Primero toma una bolsa'}</small>`:
      boton('cocinaPan','Ir a la cocina →',m.bolsa?.length?'suave':'primario')+
      (m.bolsa?.length?boton('entregarPan','Entregar'):'')}
    </div></div>`;
}
function accionPan(q,m,a,v){
  if(m.cocina){
    if(a==='volverPan')m.cocina=false;
    else if(a==='bolsaPan'&&!m.bolsa)m.bolsa=[];
    else if(!m.bolsa)return;
    else if(a==='sumarPan'&&q.precios[v]&&m.bolsa.length<60)m.bolsa.push(v);
    else if(a==='quitarPan')m.bolsa.pop();
    else if(a==='vaciarPan')m.bolsa=[];
    else return;
  }else if(a==='cocinaPan')m.cocina=true;
  else if(a==='entregarPan'&&m.bolsa?.length){
    const p=q.retos[m.i],ok=m.bolsa.length===p.b&&m.bolsa.every(i=>i===p.item);
    m.historial.push(ok);
    if(ok){m.bien++;tocar()}else anotarError(p);
    $('.localPan').outerHTML=panelPan(q,m,ok);
    if(ok)premio($('.clientePan'),9);
    despues(1950,()=>{
      m.bolsa=null;
      if(++m.i<q.meta)return actualizarJuego();
      const gana=m.bien*2>q.meta;
      calificar(gana,gana?'¡Qué buena atención!':'¡A practicar los pedidos!',false,`${m.bien} de ${q.meta} clientes se fueron felices.`);
    },true);
    return;
  }else return;
  actualizarJuego();
  if(a==='sumarPan')animar($('.bolsaPan .bolsitaPan'),[{transform:'translateY(-5px)'},{transform:'none'}],150);
}
function resumenPan(q,m){
  return `<div class="resumenPan">${q.retos.slice(0,Math.min(q.meta,m.i+1)).map((p,i)=>
    `<div><b>${m.historial[i]?'✓':'×'}</b> ${cuentaPan(p)}</div>`).join('')}</div>`;
}
