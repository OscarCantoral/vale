/* Tres maneras de descifrar un producto. Cada ficha conserva su propio índice. */
function camposPareja(q,m,n){
  const tres=n===undefined,ancho=q.maximo>9?2:1;
  return `<div class="cuentaMQ">
    ${campoMQ(0,m.campos[0],q.tipo==='enigmas'?1:ancho,'Primer factor')}
    <span>×</span>${campoMQ(1,m.campos[1],q.tipo==='enigmas'?1:ancho,'Segundo factor')}
    <span>=</span>${tres?campoMQ(2,m.campos[2],3,'Producto'):`<strong>${n}</strong>`}
    </div>${tecladoProducto(true)}${boton('parejaMQ',tres?'Resolver panel':'Comprobar', 'primario amplio resolverPareja')}`;
}
function avisoJuego(txt,mal=false){
  s.m.ultima=txt;
  const el=$('.ultimo');if(el){el.textContent=txt;el.classList.toggle('avisoFallo',mal)}
}
function errorPareja(m,txt){
  m.errores++;tocar(false);avisoJuego(txt,true);guardar();
  const el=$('[data-campo="0"]');if(el){destinoProducto(el);el.dataset.reemplazar='1'}
}
function ruedaBotones(m,fichas,letra){
  return fichas.map((c,i)=>boton('usarMQ',c,'piezaMQ'+(m.usadas.includes(i)?' conectada':''),i,
    `aria-label="${letra?'Letra':'Cifra'} ${c}, ficha ${i+1}" aria-pressed="${m.usadas.includes(i)}"${letra?estiloOrbita(i,fichas.length):''}`)).join('');
}
function deshacerMQ(){
  return `<div class="ordenMQ">${boton('atrasMQ',icono('borrar',19)+' Deshacer','limpiarMQ')}${boton('vaciarMQ','Borrar todo','limpiarMQ')}</div>`;
}
function vistaEnigma(q,m){
  const p=q.retos[m.i],pista=p.prohibido?`Ningún factor puede ser <b>${p.prohibido}</b>.`:'Puedes usar cualquier pareja válida.';
  if(!p.fichas)return `${estadoRonda(q,m,'Adivinanza')}
    <div class="enigmaMQ"><small>ENCUENTRA LOS FACTORES</small>
    <div class="misterioMQ"><span>?</span> × <span>?</span> = <strong>${M.producto(p)}</strong></div>
    <p>${pista}</p></div><p class="consigna">Usa números del ${q.minimoFactor} al 9, en cualquier orden.</p>
    ${camposPareja(q,m,M.producto(p))}`;
  const sitio=i=>`<span class="sitioMQ">${p.fichas[m.usadas[i]]??'?'}</span>`;
  return `${estadoRonda(q,m,'Adivinanza')}
    <div class="enigmaMQ"><small>ORDENA LAS CIFRAS</small>
    <div class="misterioMQ">${sitio(0)} × ${sitio(1)} = <div>${sitio(2)}${sitio(3)}</div></div>
    <p>Usa las cuatro fichas una sola vez.</p></div>
    <p class="consigna">Toca los factores y luego las dos cifras del resultado.</p>
    <div class="cifrasMQ">${ruedaBotones(m,p.fichas,false)}</div>
    ${deshacerMQ()}${boton('parejaMQ','Comprobar','primario amplio resolverPareja','',m.usadas.length===4?'':'disabled')}`;
}
function avanzarPalabra(q,m,texto){
  const fin=++m.i===q.meta;
  m.usadas=[];m.campos=[];m.fase=0;m.fallos=0;m.dichas=[];m.vozPanel='';
  m.ultima=texto;
  if(q.tipo!=='frase')m.bien++;
  if(fin){
    if(q.tipo==='frase'){
      const gane=m.ganadas>m.bot;
      return calificar(gane,gane?'¡Ganaste el concurso!':m.ganadas===m.bot?'¡Empate!':'Nova gana esta vez',false,
        'Tú '+m.ganadas+' · '+m.bot+' Nova');
    }
    return calificar(true,q.tipo==='orbita'?'¡Órbita completa!':'¡Misterios resueltos!',false,texto);
  }
  actualizarJuego();subir();
}
function comprobarPareja(q,m){
  const p=q.retos[m.i],num=M.producto(p);
  if(q.tipo==='enigmas'&&p.fichas){
    if(m.usadas.length!==4)return;
    const cifras=m.usadas.map(i=>p.fichas[i]);
    if(!M.aceptaCifras(p,cifras,q.minimoFactor))return errorPareja(m,'Esa igualdad no se cumple. Cambia el orden de las fichas.');
    tocar();return avanzarPalabra(q,m,M.formula({a:cifras[0],b:cifras[1]}));
  }
  const esPanel=q.tipo==='frase';
  if(M.rango(esPanel?3:2).some(i=>!m.campos[i])){
    avisoJuego('Completa todos los números.',true);return;
  }
  const [a,b,c]=m.campos.map(Number);
  if(esPanel){
    if(a*b===c&&c===num&&((a===p.a&&b===p.b)||(a===p.b&&b===p.a)))return cerrarPanel(q,m,true);
    m.campos=[];return turnoNova(q,m,'Esa operación no corresponde a la frase.');
  }
  if(q.tipo==='orbita'&&!m.fase)return;
  const max=q.tipo==='enigmas'?9:q.maximo;
  if(p.prohibido&&[a,b].includes(p.prohibido))return errorPareja(m,'La pista descarta el '+p.prohibido+'. Busca otra pareja.');
  if(!M.aceptaPareja(p,a,b,q.minimoFactor,max)){
    return errorPareja(m,Math.min(a,b)<q.minimoFactor||Math.max(a,b)>max?'Usa factores del '+q.minimoFactor+' al '+max+'.':a+' × '+b+' da '+a*b+'. Prueba otra pareja.');
  }
  tocar();avanzarPalabra(q,m,'¡Bien! '+M.formula({a,b}));
}
// Cada posición del círculo es también una tecla accesible.
function lugarOrbita(i,n){
  const t=i*Math.PI*2/n;
  return [50+41.8*Math.sin(t),50-41.8*Math.cos(t)];
}
function estiloOrbita(i,n){
  const [x,y]=lugarOrbita(i,n);
  return ` style="left:${x}%;top:${y}%;width:${Math.min(18,235/n)}%"`;
}
function vistaOrbita(q,m){
  const p=q.retos[m.i];
  if(m.fase)return `${estadoRonda(q,m,'Palabra')}
    <div class="numeroOrbita"><small>¡Palabra descubierta!</small><strong>${M.letras(M.producto(p)).toUpperCase()}</strong></div>
    <p class="consigna">Ahora encuentra dos factores del ${q.minimoFactor} al ${q.maximo}.</p>
    ${camposPareja(q,m,M.producto(p))}`;
  return `${estadoRonda(q,m,'Palabra')}
    <div class="cosmosMQ">
      <div class="palabraMQ" aria-live="polite"></div>
      <div class="orbitaMQ">
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="41.8" stroke="#c7d9ff70" stroke-width=".5" fill="none" stroke-dasharray="1 1.7"/>
        <polyline points="" stroke="#68f1e9" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="planetaMQ" aria-hidden="true"></div>
        ${ruedaBotones(m,p.fichas,true)}
      </div>
      ${deshacerMQ()}
    </div>
    <div class="pieOrbita">${boton('pistaMQ','Pista','suave')}${boton('leerMQ','Comprobar palabra','primario')}</div>`;
}
function dibujarOrbita(p,m){
  const n=p.fichas.length;
  $('.palabraMQ').innerHTML=M.rango(n).map(i=>`<b>${p.fichas[m.usadas[i]]??''}</b>`).join('');
  $('.orbitaMQ polyline').setAttribute('points',m.usadas.map(i=>lugarOrbita(i,n).join(',')).join(' '));
  const botones=app.querySelectorAll('.orbitaMQ button');
  botones.forEach((b,i)=>{
    const usada=m.usadas.includes(i);b.classList.toggle('conectada',usada);
    b.classList.toggle('puntaMQ',m.usadas.at(-1)===i);b.setAttribute('aria-pressed',String(usada));
  });
  $('[data-accion="leerMQ"]').disabled=m.usadas.length!==n;
}
function fichaPalabra(q,m,v){
  const p=q.retos[m.i];
  if(m.fase||!p.fichas||v<0||v>=p.fichas.length)return;
  if(m.usadas.includes(v))m.usadas.splice(m.usadas.indexOf(v));
  else m.usadas.push(v);
  avisoJuego('');
  if(q.tipo==='enigmas')actualizarJuego();
  else dibujarOrbita(p,m);
  guardar();
}
function leerOrbita(q,m){
  const p=q.retos[m.i];
  if(m.usadas.length!==p.fichas.length)return;
  if(m.usadas.map(i=>p.fichas[i]).join('')!==p.palabra){
    return errorPareja(m,'Aún no es el número. Toca una letra para volver a partir de ella o pide una pista.');
  }
  m.fase=1;m.ultima='';tocar();actualizarJuego();
}
function pistaLetra(p,m){
  let i=0;while(i<p.fichas.length&&p.fichas[m.usadas[i]]===p.palabra[i])i++;
  if(i===p.fichas.length)return;
  m.usadas.length=i;
  m.usadas.push(p.fichas.findIndex((c,j)=>c===p.palabra[i]&&!m.usadas.includes(j)));
  dibujarOrbita(p,m);avisoJuego('Pista · '+m.usadas.map(k=>p.fichas[k]).join(''));guardar();
}
const alfabetoMQ=[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
function tableroFrase(p,dichas){
  const visible=M.mascara(p.frase,dichas);
  return `<div class="panelLetras" aria-label="${visible.replaceAll('_','·')}">${visible.split(' ').map(w=>
    `<span class="vocabloMQ">${[...w].map(c=>`<b class="${c==='_'?'tapadaMQ':''}">${c==='_'?'':c}</b>`).join('')}</span>`).join('')}</div>`;
}
function vistaPanel(q,m){
  const p=q.retos[m.i],estado=M.estadoPanel(p.frase,m.dichas);
  return `<div class="concursoMQ">
    <div class="puntosPanel"><b>Tú · ${m.ganadas}</b><span>Panel ${m.i+1} / ${q.meta}</span><b>Nova · ${m.bot}</b></div>
    ${tableroFrase(p,m.dichas)}
    <div class="riesgoNova"><b>Tu turno</b><span>Visible · ${estado.avance} %</span><span>Nova · ${estado.probabilidad} %</span></div>
    <p class="vozNova" role="status">${esc(m.vozPanel||'Elige una letra o resuelve la operación.')}</p>
    <div class="letrasPanel">${alfabetoMQ.map((x,i)=>boton('descubrirMQ',x,
      m.dichas.includes(x)?(p.frase.includes(x)?'usadaMQ':'ausenteMQ'):'',i,m.dichas.includes(x)?'disabled':'')).join('')}</div>
    ${camposPareja(q,m)}
  </div>`;
}
function cerrarPanel(q,m,gano){
  const p=q.retos[m.i];m.historial.push(gano);
  if(gano){m.ganadas++;m.bien++}else m.bot++;
  m.dichas=alfabetoMQ.slice();m.ultima='';
  const titulo=(gano?'¡Acertaste! ':'Nova resolvió · ')+M.formula(p);
  tocar(gano);
  $('.panelLetras').outerHTML=tableroFrase(p,m.dichas);
  $('.vozNova').textContent=titulo;
  $('.concursoMQ').inert=true;
  $('.riesgoNova b').textContent=gano?'¡Acertaste!':'Nova acertó';
  if(gano)premio($('.panelLetras'),17);
  despues(1680,()=>avanzarPalabra(q,m,''));
}
function turnoNova(q,m,motivo,acierto=false){
  if(!acierto){m.fallos++;m.errores++}
  tocar(acierto);
  const p=q.retos[m.i];
  m.ultima='';m.vozPanel=motivo+' Le toca a Nova…';
  // Se muestra primero la elección humana. El tablero queda bloqueado hasta que la CPU complete su turno.
  const caja=$('.concursoMQ');
  caja.outerHTML=vistaPanel(q,m);
  $('.concursoMQ').inert=true;
  $('.riesgoNova b').textContent='Turno de Nova';
  $('.letrasPanel').querySelectorAll('button').forEach(b=>b.disabled=true);
  despues(910,()=>{
    const jugada=M.juegaNova(p,m.dichas);
    if(jugada.resuelve)return cerrarPanel(q,m,false);
    const x=jugada.letra;
    if(x)m.dichas.push(x);
    m.vozPanel=x?('Nova eligió '+x+(p.frase.includes(x)?' y acertó.':' y falló.')):'Nova pasó. ¡Resuelve el panel!';
    actualizarJuego();
  });
}
function informePaneles(q,m){
  return `<div class="repasoMQ">${q.retos.slice(0,m.historial.length+(s.resultado.tiempoAgotado?1:0)).map((p,i)=>`<div class="${m.historial[i]?'':'malMQ'}"><span>${i+1}.</span><b>${M.formula(p)}</b><small>${m.historial[i]?'Tú':i===m.historial.length?'Pendiente':'Nova'}</small></div>`).join('')}</div>`;
}
function controlPalabras(q,m,a,v){
  const p=q.retos[m.i];
  if(a==='descubrirMQ'&&q.tipo==='frase'){
    const x=alfabetoMQ[v];if(!x||m.dichas.includes(x))return;
    m.dichas.push(x);
    if(!p.frase.includes(x))return turnoNova(q,m,'No hay '+x+'.');
    return turnoNova(q,m,'¡Apareció la '+x+'!',true);
  }
  if(a==='parejaMQ')return comprobarPareja(q,m);
  if(a==='usarMQ')return fichaPalabra(q,m,v);
  if(a==='leerMQ')return leerOrbita(q,m);
  if(a==='pistaMQ')return pistaLetra(p,m);
  if(a==='atrasMQ'||a==='vaciarMQ'){
    if(a==='atrasMQ')m.usadas.pop();else m.usadas=[];
    m.ultima='';actualizarJuego();
  }
}
function configurarLetras(){
  let trazo=null;
  app.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.orbitaMQ button');
    if(!el||!activo('orbita'))return;
    const i=+el.dataset.valor;
    trazo={id:e.pointerId,anterior:i};
    el.setPointerCapture(e.pointerId);
    accionJuego('usarMQ',i);
  });
  app.addEventListener('pointermove',e=>{
    if(!trazo||e.pointerId!==trazo.id||!activo('orbita'))return;
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.orbitaMQ button');
    if(!b)return;
    const i=+b.dataset.valor;
    if(trazo.anterior===i)return;
    trazo.anterior=i;
    if(!s.m.usadas.includes(i))accionJuego('usarMQ',i);
  });
  for(const tipo of ['pointercancel','pointerup','blur'])window.addEventListener(tipo,()=>{trazo=null});
  app.addEventListener('click',e=>{
    if(e.detail&&e.target.closest('.orbitaMQ button'))e.stopPropagation();
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.matches('input')||!s||s.pantalla!=='reto'||pendiente||modal.open)return;
    const q=actual(),m=s.m;
    if(!q.aventura||m.fase)return;
    const k=e.key.toUpperCase();
    if(q.tipo==='frase'&&alfabetoMQ.includes(k))return accionJuego('descubrirMQ',alfabetoMQ.indexOf(k));
    if(!['orbita','enigmas'].includes(q.tipo))return;
    const p=q.retos[m.i];if(!p?.fichas)return;
    if(e.key==='Backspace'){e.preventDefault();accionJuego('atrasMQ');return}
    if(e.key==='Enter'&&!e.target.matches('button')){
      e.preventDefault();accionJuego(q.tipo==='orbita'?'leerMQ':'parejaMQ');return;
    }
    const i=p.fichas.findIndex((c,j)=>String(c)===k&&!m.usadas.includes(j));
    if(i>=0)accionJuego('usarMQ',i);
  });
}
