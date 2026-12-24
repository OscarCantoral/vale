/* Memoria permite descubrir primero cualquiera de las dos filas. */
function memoria(q,m){
  const pista=m.arriba!=null?'Busca su resultado abajo':m.abajo!=null?'Busca su multiplicación arriba':'Empieza arriba o abajo';
  return `<p class="consigna">${pista} · ${m.pares.length} de ${q.pares.length} pares</p>
    ${[q.pares,q.abajo].map((cartas,abajo)=>`<h3>${abajo?'Resultados':'Multiplicaciones'}</h3>
    <div class="cartas ${abajo?'inferior':''}" style="--cols:${cartas.length===3?3:cartas.length===5?5:4}">
    ${cartas.map((c,i)=>{
      const n=abajo?c:M.producto(c),par=m.pares.includes(n),fila=abajo?'abajo':'arriba';
      const activa=m[fila]===i,valor=abajo?n:formulaCorta(c);
      const etiqueta=par?valor:activa?'Ocultar '+valor:(abajo?'Resultado oculto ':'Operación oculta ')+(i+1);
      return boton(fila,par||activa?valor:'?','carta '+(par?'par':activa?'visible':''),i,
        `aria-label="${etiqueta}" aria-pressed="${par||activa}" ${par?'disabled':''}`);
    }).join('')}</div>`).join('')}`;
}
function voltear(fila,i){
  const q=actual(),m=s.m;
  const n=fila==='arriba'?M.producto(q.pares[i]):q.abajo[i];
  if(m.pares.includes(n))return;
  m[fila]=m[fila]===i?null:i;
  if(m.arriba==null||m.abajo==null){
    m.ultima=m[fila]==null?'':'Toca la misma carta para ocultarla.';
    actualizarJuego();return;
  }
  const par=q.pares[m.arriba],valor=q.abajo[m.abajo],ok=M.producto(par)===valor;
  const superior=$('.cartas').children[m.arriba],inferior=$('.inferior').children[m.abajo];
  const carta=fila==='arriba'?superior:inferior;
  carta.removeAttribute('aria-label');carta.textContent=fila==='arriba'?formulaCorta(par):valor;
  carta.classList.add(ok?'visible':'distinta');
  $('.ultimo').textContent='';
  tocar(ok);
  if(ok){premio(superior,7);premio(inferior,7)}
  despues(ok?430:980,()=>{
    if(ok){m.pares.push(valor);m.ultima=M.formula(par)}
    else{m.ultima='Recuerda la posición y busca otra vez.';m.errores++}
    m.arriba=m.abajo=null;
    if(m.pares.length===q.pares.length)return calificar(true,'¡Todos los pares!',false,'Encontraste '+m.pares.length+' parejas de multiplicaciones y resultados.');
    actualizarJuego();
  });
}

/* En Casillas en juego se conserva la identidad de las fichas repetidas.
   Ninguna queda fijada hasta comprobar el tablero completo. */
function panelTarjetas(q,m){
  const filas=M.leerTarjetas(q,m.orden);
  const hechas=m.orden.filter(x=>x!==null).length;
  const listo=hechas===m.orden.length;
  const titulo=m.fallos.length?'Revisa las filas marcadas.':listo?'¿Todo listo? Comprueba tus respuestas.':
    m.origen!=null?'Elige una casilla para el '+q.fichas[m.origen]+'.':m.destino!=null?'Elige una ficha para esa casilla.':'Elige una ficha y toca su casilla.';
  const bloques=q.tarjetas.map((p,i)=>{
    const campos=filas[i].map((v,j)=>{
      const h=p.campos[j],signo=j===0?'':j===1?'<i>×</i>':'<i>=</i>';
      if(h===null)return signo+`<b>${v}</b>`;
      const lleno=v!=null;
      const etiqueta=`Fila ${i+1}, ${['primer factor','segundo factor','resultado'][j]}${lleno?', '+v+', devolver ficha':''}`;
      return signo+boton('sitio',v??'?','sitio celdaDoble '+(lleno?'llena ':'')+(m.destino===h?'seleccionada':''),h,
        `aria-label="${etiqueta}" aria-pressed="${m.destino===h}"`);
    }).join('');
    return `<div class="tarjetaDoble ${m.fallos.includes(i)?'revisar':''}"><small>${i+1}</small>${campos}</div>`;
  }).join('');
  const opciones=q.fichas.map((n,i)=>{
    const usada=m.orden.includes(i);
    return boton('ficha',usada?icono('bien',16):n,'pieza '+(m.origen===i?'seleccionada':''),i,
      usada?'disabled aria-label="Ficha colocada"':`draggable="true" aria-pressed="${m.origen===i}"`);
  }).join('');
  return `<div class="tarjetero">
    <div class="estadoTarjetas"><span role="status" class="${m.fallos.length?'alertaFicha':''}">${titulo}</span><b>${hechas} / ${m.orden.length}</b></div>
    <div class="rejillaDoble">${bloques}</div>
    <div class="fichero" data-fichas="${q.fichas.length}">${opciones}</div>
    <div class="ayudaFichas">Toca una ficha colocada para devolverla.</div>
    ${boton('revisarTarjetas','Comprobar '+icono('bien',18),'primario amplio','',listo?'':'disabled')}
  </div>`;
}
function controlTarjetas(q,m,a,v){
  if(a==='revisarTarjetas'){
    if(m.orden.includes(null))return;
    const filas=M.leerTarjetas(q,m.orden);
    m.fallos=filas.flatMap(([x,y,z],j)=>x*y===z?[]:[j]);
    if(!m.fallos.length){
      m.bien=q.meta;
      return calificar(true,'¡Todas encajan!',false,'Completaste '+q.fichas.length+' casillas en '+q.meta+' multiplicaciones.');
    }
    m.errores++;tocar(false);actualizarJuego();return;
  }
  if(a==='ficha'){
    if(m.orden.includes(v))return;
    m.origen=m.origen===v?null:v;
  }else if(a==='sitio'){
    if(m.orden[v]!=null&&m.origen==null){
      m.orden[v]=null;m.destino=null;
      m.fallos=m.fallos.filter(i=>!q.tarjetas[i].campos.includes(v));
    }else m.destino=m.destino===v?null:v;
  }else return;
  if(m.origen!=null&&m.destino!=null){
    m.orden[m.destino]=m.origen;
    m.fallos=m.fallos.filter(i=>!q.tarjetas[i].campos.includes(m.destino));
    m.origen=m.destino=null;
  }
  actualizarJuego();
}
function informeTarjetas(q,m){
  const resueltas=m.bien===q.meta;
  const filas=resueltas?M.leerTarjetas(q,m.orden):q.tarjetas.map(p=>[p.a,p.b,M.producto(p)]);
  return `<div class="recordar"><b>${resueltas?'Tus multiplicaciones':'Una solución posible'}</b>
    ${filas.map(([a,b,c])=>`<span>${a} × ${b} = ${c}</span>`).join('')}</div>`;
}


function ejemploOpcional(tipo){
  let texto;
  if(tipo==='tarjetas'){
    texto=`<div>Con las fichas <b>3</b>, <b>9</b> y <b>5</b></div>
      <div><b>?</b> × 3 = <b>?</b> <i>→</i> <b>3</b> × 3 = <b>9</b></div>
      <div>4 × <b>?</b> = 20 <i>→</i> 4 × <b>5</b> = 20</div>`;
  }else if(tipo==='figuras'){
    texto=`<div>En un triángulo con 5, 3 y 4, completa un producto por lado.</div>
    <div>5 × 3 = <b>15</b> &nbsp; 3 × 4 = <b>12</b> &nbsp; 4 × 5 = <b>20</b></div>`;
  }else if(tipo==='veterinaria'){
    texto=`<div>Tu paciente pesa 4 kg y el frasco indica 3 estrellas por kilo.</div>
    <div>4 × 3 = <b>12</b> estrellas</div>`;
  }else return '';
  return `<details class="ejemploJuego"><summary>Ver ejemplo</summary>${texto}</details>`;
}
