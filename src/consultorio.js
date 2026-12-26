/* La clínica y las figuras comparten teclado en pantalla y control por cifras. */
function padCalculo(q,m){
  const clinica=q.tipo==='veterinaria';
  const teclas=ns=>ns.map(i=>boton('cifra',i,'numCalculo',i)).join('');
  return `<div class="padCalculo" role="group" aria-label="Teclado numérico">
    ${teclas([1,2,3,4,5])}${boton('cifra',icono('borrar',22),'numCalculo borrarCalc',-1,'aria-label="Borrar última cifra"')}
    ${teclas([6,7,8,9,0])}${boton('cifra',clinica?'Aplicar':'✓','numCalculo aceptarCalc',10,
      'aria-label="'+(clinica?'Aplicar medicina':'Comprobar producto')+'" '+(m.valor?'':'disabled'))}
    </div>`;
}
function teclaCalculo(e){
  if(s.m.diagnostico)return;
  const numero=/^\d$/.test(e.key);
  if(!numero&&!['Backspace','Delete','Enter'].includes(e.key))return;
  if(e.key==='Enter'&&e.target.matches('button:focus-visible')&&e.target.dataset.accion!=='cifra'&&!s.m.valor)return;
  e.preventDefault();
  if(e.repeat)return;
  accionJuego('cifra',numero?+e.key:e.key==='Enter'?10:-1);
}
function controlCalculo(q,m,a,v){
  const clinica=q.tipo==='veterinaria';
  if(clinica&&m.diagnostico){
    if(a==='otroPaciente')siguientePaciente(q,m);
    return;
  }
  if(!clinica&&a==='lado')return elegirLado(q,m,v);
  if(a!=='cifra')return;
  if(v===10){
    if(!m.valor)return;
    if(clinica)return aplicarMedicina(q,m);
    return comprobarLado(q,m);
  }
  if(v===-1)m.valor=m.valor.slice(0,-1);
  else if(m.valor.length<(q.maximo>9?3:2))m.valor=(m.valor==='0'?'':m.valor)+v;
  else return;
  const salida=$('.valorCalculo');
  salida.textContent=m.valor||'?';
  if(!clinica){
    const hueco=$('.huecoLado.actual');
    hueco.textContent=m.valor||'?';hueco.classList.remove('revisar');
    $('.avisoFigura').textContent='Multiplica los dos números resaltados.';
    $('.avisoFigura').classList.remove('avisoError');
  }
  $('.aceptarCalc').disabled=!m.valor;guardar();
}
// Medicinas de fantasía. La unidad de juego es una estrella.
const nombresMascota={canela:'Canela',manchas:'Manchas',misha:'Misha',copito:'Copito',tobi:'Tobi',nube:'Nube',kiwi:'Kiwi'};
const coloresMedicina=['#8056ea','#009981','#e36e20','#db4e84','#247dee','#ac4eb4','#358442'];
function prepararClinica(m){
  Object.assign(m,{medicina:0,historial:[],diagnostico:null,valor:'',ultimaDosis:''});
}
function retratoPaciente(nombre,estado=''){
  const alto=nombre==='canela'?445:['manchas','copito'].includes(nombre)?425:350;
  return `<canvas width="350" height="${alto}" data-dibujo="${nombre+estado}" aria-label="${nombresMascota[nombre]}"></canvas>`;
}
function pintarPacientes(){
  for(const el of document.querySelectorAll('.clinica canvas,.resumenClinica canvas'))pintarSprite(el,el.dataset.dibujo);
}
function frasco(i){
  return dibujo('56 66',`<rect x="15" y="1" width="26" height="11" rx="3" fill="#48396a"/>
    <path d="M21 4v5m7-5v5m7-5v5" stroke="#b7b2d5" stroke-width="2"/>
    <path d="M19 12H37V19Q49 19 49 31V55Q49 63 41 63H15Q7 63 7 55V31Q7 19 19 19Z" fill="white" stroke="#4d416b" stroke-width="2.6"/>
    <path d="M10 33Q17 29 28 33T46 32V55Q46 60 40 60H16Q10 60 10 54Z" fill="${coloresMedicina[i]}"/>
    <path d="M22 38H34V43H39V52H34V57H23V52H17V43H22Z" fill="white"/>
    <path d="M14 30Q14 25 20 24" fill="none" stroke="#bce4ff" stroke-linecap="round" stroke-width="3"/>`);
}
function panelClinica(q,m){
  const p=q.pacientes[m.i],cura=p.dosis[m.medicina],diag=m.diagnostico,nombre=nombresMascota[p.nombre];
  const retrato=retratoPaciente(p.nombre,diag?(diag.ok?'Feliz':'Mal'):'');
  const fila=q.pacientes.map((x,j)=>{
    const caso=m.historial[j],seleccion=j===m.i;
    return `<span class="${seleccion?'enTurno ':''}${caso?caso.ok?'aSalvo':'perdida':''}">
      <i>${caso?caso.ok?'✓':'×':j+1}</i>${nombresMascota[x.nombre]}</span>`;
  }).join('');
  const avance=p.dosis.map((_,i)=>`<i class="${i<m.medicina?'hecha':i===m.medicina?'ahora':''}"></i>`).join('');
  const ficha=diag?
    `<div class="desenlace ${diag.ok?'bien':'mal'}" role="status">
      <strong>${diag.ok?'¡Salvaste a '+nombre+'!':nombre+' no sobrevivió'}</strong>
      <span>${diag.ok?'Todas las dosis fueron correctas.':'Medicina '+(m.medicina+1)+' · Aplicaste '+diag.intento+' ★'}</span>
      <b>${M.formula(cura)} ★</b>
    </div>`:
    `<div class="dosis" style="--colorFrasco:${coloresMedicina[m.medicina]}">
      <div class="etiquetaFrasco">${frasco(m.medicina)}<div>Medicina ${m.medicina+1} de ${q.medicinas}
      <div class="pasosDosis">${avance}</div></div></div>
      <div class="porKilo"><b>${cura.b} <i>★</i></b> por kilo</div>
      <span class="unidadClinica">Dosis de fantasía</span>
    </div>`;
  return `<div class="clinica">
    <div class="pacientes">${fila}</div>
    <div class="consulta ${diag?'conInforme':''}">
      <div class="mascota ${diag?diag.ok?'curada':'sinVida':''}">
        <span class="cruzVet" aria-hidden="true"></span>
        ${retrato}<div class="balanza"><b>${p.peso} kg</b></div>
      </div>${ficha}
    </div>
    ${diag?boton('otroPaciente',(m.i===q.meta-1?'Ver resumen':'Siguiente paciente')+' '+icono('seguir',18),'primario amplio'):
      `<div class="consultaCantidad">¿Cuántas estrellas necesita?<output class="valorCalculo" aria-label="Estrellas">${m.valor||'?'}</output></div>
      <div class="ultimoCalculo" role="status">${m.ultimaDosis?m.ultimaDosis+' · ¡Dosis correcta!':'Usa el peso y las estrellas por kilo.'}</div>
      ${padCalculo(q,m)}`}
  </div>`;
}
function actualizarClinica(){
  actualizarJuego();pintarPacientes();
}
function aplicarMedicina(q,m){
  const p=q.pacientes[m.i],dosis=p.dosis[m.medicina],intento=Number(m.valor);
  const ok=intento===M.producto(dosis);
  if(ok&&m.medicina+1<q.medicinas){
    tocar();premio($('.etiquetaFrasco svg'),7);
    $('.valorCalculo').classList.add('aplicada');
    $('.ultimoCalculo').textContent='¡Bien! '+M.formula(dosis);
    despues(510,()=>{
      m.ultimaDosis=M.formula(dosis);m.valor='';m.medicina++;
      actualizarClinica();
    });
    return;
  }
  if(ok){m.bien++;tocar()}
  else anotarError(dosis);
  m.diagnostico={nombre:p.nombre,ok,intento,dosis,indice:m.medicina};
  m.historial.push(m.diagnostico);m.valor='';
  actualizarClinica();
  if(ok)premio($('.mascota canvas'),14);
}
function siguientePaciente(q,m){
  if(m.i===q.meta-1){
    const ok=m.bien===q.meta;
    return calificar(ok,ok?'¡Salvaste a los tres!':'Fin de la consulta',false,'Pacientes salvados · '+m.bien+' de '+q.meta);
  }
  Object.assign(m,{i:m.i+1,medicina:0,ultimaDosis:'',diagnostico:null,valor:''});
  actualizarClinica();
  subir();
}
function informeClinica(q,m){
  const notas=m.historial.map(r=>`<div class="alta ${r.ok?'bien':'mal'}">
    ${retratoPaciente(r.nombre,r.ok?'Feliz':'Mal')}
    <div><strong>${nombresMascota[r.nombre]}</strong>
    <div>${r.ok?'✓ '+q.medicinas+' dosis correctas':'Medicina '+(r.indice+1)+' · Aplicaste '+r.intento+' ★'}</div>
    ${r.ok?'':`<b>${M.formula(r.dosis)} ★</b>`}</div>
  </div>`).join('');
  const pendiente=m.historial.length<q.meta?'Quedó pendiente · '+M.formula(q.pacientes[m.i].dosis[m.medicina]):'';
  return `<div class="resumenClinica">${notas}${pendiente}</div>`;
}

