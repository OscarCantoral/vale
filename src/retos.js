/* Retos de lógica y comprobante de la tienda */
function fichaNueva(q){
  const [nombre,,,reglas]=M.nuevos[q.tipo];
  const unidad=({panaderia:'clientes',barcos:'impulsos',carritos:'impulsos',mutante:'mutantes',patos:'patos',guardia:'visitas',cuarto:'rondas',benito:'preguntas',plagas:'insectos',estudiante:'preguntas',enigmas:'adivinanzas',orbita:'palabras',frase:q.meta===1?'frase':'frases',raspa:'cartillas',paquetes:'regalos',rieles:'impulsos',tortugas:'impulsos',caracoles:'impulsos',sapo:'insectos',bomba:'cortes',rescate:'bloques',ovnis:'ovnis',chatarra:'satélites',aranas:'arañas',baraja:'rondas',moda:'prendas',planilla:'planillas',logistica:'sedes',equipos:'sedes',obras:'obras',luna:'controles',cena:'familias',regalos:'listas',tarjetas:'operaciones',lobo:'hombres lobo',momia:'momias',mezcla:'monstruos',meteoritos:'meteoritos',veterinaria:'pacientes',figuras:'rondas',profe:'exámenes',bateo:'bateos',porteria:'tiros',penal:'tiros',alien:'extraterrestres',vampiro:'vampiros',zombis:'zombis',baile:'pasos',topos:'topos',sopa:'palabras',candado:q.meta===1?'candado':'candados',boveda:'giros',fichas:'fichas',tren:'cargas',ninja:'globos'})[q.tipo]||'aciertos';
  let cuenta=q.meta+' '+unidad;
  if(q.tipo==='ascensor')cuenta='Piso '+(q.meta+1)+' → 1 · '+(q.maxVisitantes===1?'1 visitante':'1 a '+q.maxVisitantes+' visitantes')+' por piso';
  if(q.tipo==='heroes')cuenta=q.meta===1?'1 rival':q.meta+' rivales';
  if(q.tipo==='patos')cuenta=q.meta+' rondas · '+['1 pato','2 patos juntos','1 a 4 patos'][dificultad(q)];
  if(q.tipo==='guardia')cuenta+=' · '+(q.cuota??1)+((q.cuota??1)===1?' cuenta':' cuentas')+' por puerta';
  if(q.tipo==='cuarto')cuenta+=' · '+q.cuota+' cuentas por ronda';
  if(q.informes)cuenta+=' · '+(q.meta*5)+' operaciones';
  if(q.tipo==='tarjetas')cuenta+=' · '+q.fichas.length+' casillas';
  if(q.tipo==='veterinaria')cuenta+=' · '+q.medicinas+' medicinas por paciente';
  if(q.tipo==='figuras')cuenta+=' · '+(q.figuras.length===4?'△ → □ → △ → □':q.figuras[0].length===3?'Triángulos':'Cuadrados');
  if(q.tipo==='candado')cuenta+=' de '+q.digitos+' dígitos';
  if(q.minimo)cuenta+=' · '+q.minimo+(q.tipo==='porteria'?' atajadas':' goles');
  if(q.tipo==='bateo')cuenta+=' · '+q.vidas+' strikes';
  else if(q.vidas)cuenta+=' · '+q.vidas+(q.tipo==='baile'?' fallos':' vidas');
  return {nombre,tipo:q.tipo,reglas,cuenta};
}
const soles=n=>'S/ '+n.toFixed(2);
function comprobante(q,m,final=false){
  if(!m.i&&!final)return '';
  const tienda=q.tipo==='moda';
  const compras=q.lista.slice(0,m.i);
  const total=compras.reduce((t,p)=>t+M.producto(p),0);
  const lineas=compras.map(p=>{
    const [nombre,,u]=tienda?[M.prendas[p.item],null,'unidad']:M.alimentos[p.item];
    const unidad=u==='kilo'?'kg':u==='unidad'?'unidades':u+'s';
    return `<li><span>${p.a} ${unidad} de ${nombre.toLowerCase()}</span><b>${soles(M.producto(p))}</b></li>`;
  }).join('');
  return `<div class="boleta ${final?'impresa':''}">
   <div class="tienda">${icono('lista',19)} ${final?(tienda?'Luna Moda':'MultiMarket')+' · Boleta de venta':'Compra en curso'}</div>
   <ol>${lineas}</ol><footer><span>${final?'Total':'Subtotal'}</span><b>${soles(total)}</b></footer>
   ${final?'<div class="barras"></div><small>¡Gracias por tu compra!</small>':''}</div>`;
}
function prepararNuevo(q,m){
  if(!M.nuevos[q.tipo])return;
  Object.assign(m,{usadas:[],origen:null,destino:null,digitos:Array(q.digitos||0).fill(0),
    pasos:0,rotacion:0,letras:[],inicio:null,buscando:false});
  if(q.aventura)return prepararAventura(q,m);
  if(q.informes)return prepararInformes(q,m);
  if(q.tipo==='tarjetas'){m.orden=Array(q.fichas.length).fill(null);m.fallos=[];return}
  if(q.tipo==='veterinaria')return prepararClinica(m);
  if(q.tipo==='figuras')return prepararFigura(q,m);
  if(q.tipo==='profe')return prepararAula(q,m);
  if(q.deporte)return prepararDeporte(q,m);
  if(q.accion)prepararAccion(q,m);
}
function juegoNuevo(q,m){
  if(q.aventura)return vistaAventura(q,m);
  if(q.informes)return panelInforme(q,m);
  if(q.tipo==='baraja')return panelBaraja(q,m);
  if(q.tipo==='moda')return boutique(q,m);
  if(q.tipo==='tarjetas')return panelTarjetas(q,m);
  if(q.tipo==='veterinaria')return panelClinica(q,m);
  if(q.tipo==='figuras')return panelFigura(q,m);
  if(q.tipo==='profe')return panelAula(q,m);
  if(q.deporte)return panelDeporte(q,m);
  if(q.accion)return pantallaAccion(q,m);
  return {fichas:panelFichas,candado:panelCandado,boveda:panelBoveda,sopa:panelSopa}[q.tipo](q,m);
}
const botonera=(accion,n,iconoAlt,clase,etiqueta)=>boton(accion,iconoAlt,clase,n,'aria-label="'+etiqueta+'"');
function panelSopa(q,m){
  const p=q.objetivos[m.i];
  const tablero=q.celdas.map((l,i)=>boton('letra',l,'letra '+(m.letras.includes(i)?'hallada ':'')+(m.inicio===i?'marcada':''),i,
    (m.buscando?'':'disabled ')+`aria-label="${l}, fila ${1+Math.floor(i/q.lado)}, columna ${1+i%q.lado}"`)).join('');
  return `<div class="avancePuzzle">Palabra ${m.i+1} de ${q.meta}</div>
  ${m.buscando?`<div class="buscar">${M.formula(p)} <strong>${p.palabra}</strong></div><p class="piePuzzle">Toca ${m.inicio==null?'la primera y la última letra':'la última letra'}.</p>`:
    entrada(false,`${p.a} × ${p.b} = ?`,s.borrador,'Buscar')}
  <div class="sopaGrid" style="--lado:${q.lado}">${tablero}</div>`;
}
function responderSopa(q,m,n){
  const p=q.objetivos[m.i];
  if(n!==M.producto(p)){
    anotarError(p);mensaje('Vuelve a calcular el producto.');guardar();return;
  }
  m.buscando=true;m.ultima='';actualizarJuego();tocar();
}
function escogerLetra(q,m,i){
  if(!m.buscando)return;
  if(m.inicio===null){m.inicio=i;m.ultima='';actualizarJuego();return}
  const a=m.inicio,d=i-a,n=q.lado,p=q.objetivos[m.i];
  m.inicio=null;
  if(!d){actualizarJuego();return}
  const paso=Math.floor(i/n)===Math.floor(a/n)?1:i%n===a%n?n:0;
  const path=paso?M.rango(1+Math.abs(d)/paso).map(x=>a+x*paso*Math.sign(d)):[];
  const palabra=path.map(j=>q.celdas[j]).join('');
  if(palabra===p.palabra||[...palabra].reverse().join('')===p.palabra){
    for(const j of [path[0],path.at(-1)])premio($('.sopaGrid').children[j],6);
    m.letras.push(...path);m.buscando=false;m.ultima=M.formula(p);m.i++;
    if(m.i===q.meta)return calificar(true,'¡Todas las palabras!',false,'Encontraste '+q.meta+' resultados en la sopa.');
    tocar();
  }else{m.ultima='Busca '+p.palabra+' en una sola fila o columna.';tocar(false)}
  actualizarJuego();
}
function panelFichas(q,m){
  return `<div class="avancePuzzle">${m.i} de ${q.meta} igualdades completas</div>
    <p class="piePuzzle">Elige una ficha y luego su lugar.</p>
    <div class="igualdades">${q.pistas.map((p,i)=>{
      const bien=m.completas[i]!=null;
      return boton('sitio',bien?M.formula(p):operacion(p),'sitio '+(bien?'colocada':m.destino===i?'seleccionada':''),i,bien?'disabled':'');
    }).join('')}</div>
    <div class="fichero">${q.fichas.map((n,i)=>boton('ficha',m.usadas.includes(i)?icono('bien',16):n,'pieza '+(m.origen===i?'seleccionada':''),i,m.usadas.includes(i)?'disabled':'draggable="true"')).join('')}</div>`;
}
function colocar(q,m,a,v){
  if(a==='ficha')m.origen=m.origen===v?null:v;
  else m.destino=m.destino===v?null:v;
  const i=m.destino,k=m.origen;
  if(i!==null&&k!==null){
    if(M.esperada(q.pistas[i])===q.fichas[k]){
      premio($('.igualdades').children[i],7);m.completas[i]=k;m.usadas.push(k);m.i++;m.ultima='¡Encaja! '+M.formula(q.pistas[i]);
      if(m.i===q.meta)return calificar(true,'¡Todo en su sitio!',false,'Completaste '+q.meta+' igualdades.');
      tocar();
    }else{anotarError(q.pistas[i]);m.ultima='Esa ficha no encaja. Prueba otra vez.'}
    m.origen=m.destino=null;
  }
  actualizarJuego();
}
function nota(pistas,actual=-1){
  return `<div class="papel"><h3>Pistas</h3>${pistas.map((p,i)=>`<div class="${i===actual?'ahora':i<actual?'hecho':''}"><b>${actual<0?(i+1)+'º':i<actual?'✓':p.sentido>0?'↻ D':'↺ I'}</b>${operacion(p)}</div>`).join('')}</div>`;
}
function panelCandado(q,m){
  return `<div class="avancePuzzle">Candado ${m.i+1} de ${q.meta}</div>
   <div class="romper"><div class="cerradura"><div class="arco"></div><div class="pestillos">
    ${m.digitos.map((n,i)=>`<div>${botonera('subir',i,'▲','giro','Subir dígito '+(i+1))}<output>${n}</output>${botonera('bajar',i,'▼','giro','Bajar dígito '+(i+1))}</div>`).join('')}
   </div></div>${nota(q.claves[m.i])}</div>
   ${boton('abrirClave','Probar la clave','primario amplio')}`;
}
function probarClave(q,m){
  if(!q.claves[m.i].every((p,i)=>m.digitos[i]===M.esperada(p))){
    m.ultima='Sigue cerrado. Comprueba cada pista.';tocar(false);actualizarJuego();return;
  }
  const codigo=m.digitos.join('');
  premio($('.cerradura'),14);$('.cerradura').classList.add('abierto');tocar();
  despues(680,()=>{
    m.i++;
    if(m.i===q.meta)return calificar(true,'¡Caja abierta!',false,'La última clave fue '+codigo+'.');
    m.digitos.fill(0);m.ultima='¡Candado abierto!';actualizarJuego();
  });
}
function panelBoveda(q,m){
  return `<div class="avancePuzzle">Giro ${m.i+1} de ${q.meta} · ${q.pistas[m.i].sentido>0?'Derecha ↻':'Izquierda ↺'}</div>
    <div class="romper"><div class="frente">
    <div class="cofreMQ"><div class="cajaFuerte"><div class="dial" style="transform:rotate(${(m.rotacion+m.pasos)*12}deg)"><i></i></div>
      <output id="pasos">${textoGiro(m.pasos)}</output><i class="bisagraMQ"></i></div></div>
    <div class="controlesGiro">${boton('girar', '↺ Izq.','suave',-1)}${boton('cero','0','suave',0,'aria-label="Reiniciar giro"')}${boton('girar','Der. ↻','suave',1)}</div>
    <p class="piePuzzle">Mantén pulsado para avanzar rápido.</p></div>
    ${nota(q.pistas,m.i)}</div>${boton('confirmarGiro','Confirmar giro','primario amplio')}`;
}
const textoGiro=pasos=>pasos===0?'0':(pasos>0?'↻ ':'↺ ')+Math.abs(pasos);
function unPaso(m,dir){
  m.pasos=dir?Math.min(121,Math.max(-121,m.pasos+dir)):0;
  $('.dial').style.transform='rotate('+((m.rotacion+m.pasos)*12)+'deg)';
  $('#pasos').textContent=textoGiro(m.pasos);
  if(m.ultima){m.ultima='';$('.ultimo').textContent=''}
}
function validarGiro(q,m){
  const p=q.pistas[m.i];
  if(m.pasos!==p.sentido*M.esperada(p)){
    m.ultima='Revisa el sentido y la cantidad de pasos.';tocar(false);
  }else{
    premio($('.dial'),10);m.rotacion+=m.pasos;m.pasos=0;m.i++;m.ultima='¡Giro correcto!';
    if(m.i===q.meta){
      $('.avancePuzzle').textContent='¡Combinación correcta!';
      $('.cofreMQ').classList.add('abreMQ');
      $('.boveda .romper').inert=true;
      $('[data-accion="confirmarGiro"]').disabled=true;
      golpeSonoro(172,.08);
      return despues(1820,()=>calificar(true,'¡Bóveda abierta!',false,'Completaste los '+q.meta+' giros de la combinación.'));
    }
    tocar();
  }
  actualizarJuego();
}
function controlNuevo(q,m,a,v){
  if(q.aventura)return controlAventura(q,m,a,v);
  if(q.informes)return controlInforme(q,m,a,v);
  if(q.tipo==='baraja'&&a==='azar')return repartir(q,m);
  if(q.tipo==='tarjetas')return controlTarjetas(q,m,a,v);
  if(q.tipo==='figuras'||q.tipo==='veterinaria')return controlCalculo(q,m,a,v);
  if(q.tipo==='profe')return controlAula(q,m,a,v);
  if(q.deporte)return controlDeporte(q,m,a,v);
  if(q.accion)return controlAccion(q,m,a,v);
  if(a==='letra')escogerLetra(q,m,v);
  if(a==='sitio'||a==='ficha')colocar(q,m,a,v);
  if(a==='subir'||a==='bajar'){
    m.digitos[v]=(m.digitos[v]+(a==='subir'?1:9))%10;
    $('.pestillos').children[v].querySelector('output').textContent=m.digitos[v];
    $('.ultimo').textContent='';m.ultima='';guardar();
  }
  if(a==='abrirClave')probarClave(q,m);
  if(a==='girar'||a==='cero'){unPaso(m,v);guardar()}
  if(a==='confirmarGiro')validarGiro(q,m);
}
function activo(tipo){
  return s?.pantalla==='reto'&&!modal.open&&!pendiente&&actual().tipo===tipo;
}
function configurarRetos(){
  let arrastrando=null,espera,continuo,largo=false;
  app.addEventListener('dragstart',e=>{
    const el=e.target.closest('[data-accion=ficha]');
    if(!el||el.disabled||(!activo('fichas')&&!activo('tarjetas')))return;
    arrastrando=+el.dataset.valor;
    e.dataTransfer.setData('text/plain',String(arrastrando));
  });
  app.addEventListener('dragover',e=>{if(arrastrando!==null&&e.target.closest('.sitio:not(:disabled)'))e.preventDefault()});
  app.addEventListener('dragend',()=>arrastrando=null);
  app.addEventListener('drop',e=>{
    const b=e.target.closest('.sitio:not(:disabled)');
    if(!b||arrastrando===null||(!activo('fichas')&&!activo('tarjetas')))return;
    e.preventDefault();s.m.origen=arrastrando;s.m.destino=null;arrastrando=null;pulsar(b);
  });
  function soltar(){
    clearTimeout(espera);clearInterval(continuo);
    if(largo&&activo('boveda'))guardar();
  }
  app.addEventListener('pointerdown',e=>{
    soltar();largo=false;
    const el=e.target.closest('[data-accion=girar]');
    if(!el||!activo('boveda'))return;
    el.setPointerCapture(e.pointerId);
    espera=setTimeout(()=>{
      if(!activo('boveda'))return;
      largo=true;unPaso(s.m,+el.dataset.valor);
      continuo=setInterval(()=>activo('boveda')?unPaso(s.m,+el.dataset.valor):soltar(),95);
    },365);
  });
  app.addEventListener('click',e=>{
    if(largo&&e.target.closest('[data-accion=girar]')&&e.detail){e.stopPropagation();largo=false}
  });
  for(const evento of ['pointerup','pointercancel','blur'])window.addEventListener(evento,soltar);
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||s?.pantalla!=='reto'||modal.open||pendiente)return;
    if(activo('regalos'))return teclaTaller(e);
    if(activo('veterinaria')||activo('figuras'))return teclaCalculo(e);
    if(activo('boveda')&&['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();accionJuego('girar',e.key==='ArrowRight'?1:-1);
    }else if(actual().accion)teclaAccion(e);
  });
  iniciarEscenas();
}
