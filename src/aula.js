/* Cada marca es editable hasta entregar la hoja. La nota que puso la
   profe y la que corresponde al estudiante se calculan por separado. */
function prepararAula(q,m){
  m.hojas=[];
  m.marcas=Array(q.examenes[0].length).fill(null);
}
const alumnos=['🌻','🐼','🐢','🐯'];
function notaPuesta(m){return m.marcas.filter(x=>x===1).length*4}
function panelAula(q,m){
  const hoja=q.examenes[m.i],listas=m.marcas.filter(x=>x!==null).length;
  const accion=m.i+1===q.meta?'Entregar exámenes':'Calificar y seguir';
  return `<div class="aula">
    <div class="indiceAula"><span>Examen ${m.i+1} de ${q.meta}</span><span>${m.hojas.map((h,i)=>`<b>${alumnos[i]} ${h.puesta}/20</b>`).join('')}</span></div>
    <section class="papel">
      <header><div><span>${alumnos[m.i]}</span> Estudiante ${m.i+1}</div><div class="notaPuesta">${listas===hoja.length?notaPuesta(m):'–'}<small>/20</small></div></header>
      ${hoja.map((p,j)=>`<div class="filaPapel">
        <small>${j+1}.</small><span>${formulaCorta(p)} = ${p.valor}</span>
        ${[1,0].map(v=>boton('marcarExamen',v?'✓':'×','lapiz '+(v?'si':'no'),2*j+v,
          `aria-label="Fila ${j+1}, ${v?'correcta':'incorrecta'}" aria-pressed="${m.marcas[j]===v}"`)).join('')}
      </div>`).join('')}
      <footer><span><i>✓</i> Correcta</span><span><i>×</i> Incorrecta</span><span>4 puntos c/u</span></footer>
    </section>
    ${boton('notaExamen',accion+' '+icono('seguir',18),'primario amplio','',listas===hoja.length?'':'disabled')}
  </div>`;
}
function controlAula(q,m,a,v){
  if(a==='marcarExamen'){
    const j=Math.floor(v/2);
    m.marcas[j]=v%2;
    for(const el of document.querySelectorAll('.filaPapel')[j].querySelectorAll('button')){
      el.setAttribute('aria-pressed',String(+el.dataset.valor===v));
    }
    if(!m.marcas.includes(null)){
      $('.notaPuesta').innerHTML=notaPuesta(m)+'<small>/20</small>';
      $('[data-accion="notaExamen"]').disabled=false;
    }
    guardar();return;
  }
  if(a!=='notaExamen'||m.marcas.includes(null))return;
  const hoja=q.examenes[m.i];
  const correctas=hoja.map(p=>Number(M.producto(p)===p.valor));
  const fallos=hoja.flatMap((p,j)=>correctas[j]===m.marcas[j]?[]:[j]);
  const real=4*correctas.filter(Boolean).length;
  m.hojas.push({real,puesta:notaPuesta(m),fallos});
  for(const j of fallos){
    const f=M.formula(hoja[j]);
    if(!m.revisar.includes(f))m.revisar.push(f);
  }
  m.errores+=fallos.length;m.bien+=hoja.length-fallos.length;m.i++;
  if(m.i===q.meta){
    const ok=m.errores===0;
    return calificar(ok,ok?'¡Excelente, profe!':'¡Llegaron las mamás!',false,
      `Corregiste bien ${m.bien} de ${m.bien+m.errores} operaciones.`);
  }
  m.marcas=Array(q.examenes[m.i].length).fill(null);
  actualizarJuego();tocar();
}
function informeAula(q,m){
  const filas=m.hojas.map((h,i)=>{
    const rec=h.fallos.length>0;
    const marcas=h.fallos.map(j=>{
      const p=q.examenes[i][j];
      const eraCierta=p.valor===M.producto(p);
      return `<li>Fila ${j+1} · ${eraCierta?'La marcaste × y era correcta.':'Marcaste ✓, pero decía '+p.valor+'.'}
        <span>${M.formula(p)} ✓</span></li>`;
    });
    const reclamo=h.puesta===h.real?'¡La nota coincide, pero hay marcas cambiadas!':`¡Le puso ${h.puesta} y le corresponde ${h.real}!`;
    return `<div class="boletin ${rec?'reclamo':''}"><b>${alumnos[i]} Estudiante ${i+1}</b><strong>${h.real}/20</strong>
      ${rec?`<div class="madre">${representante(i)}<div>Profe, ¡revise el examen! ${reclamo}</div></div><ul>${marcas.join('')}</ul>`:''}</div>`;
  }).join('');
  return `<div class="entregados">${filas}${m.hojas.length<q.meta?'<p>Quedaron exámenes por entregar.</p>':''}</div>`;
}

function representante(i){
  const pelo=['#703728','#322039','#a24b25','#402644'][i],camisa=['#6957ce','#00876b','#2775b1','#b43669'][i];
  return dibujo('80 88',`<ellipse cx="40" cy="38" rx="32" ry="33" fill="${pelo}"/>
    <circle cx="${i%2?22:55}" cy="14" r="13" fill="${pelo}"/>
    <path d="M4 86Q6 62 39 60Q73 62 76 86Z" fill="${camisa}"/>
    <path d="M30 58V69Q40 80 50 69V58" fill="#eaaa7b"/>
    <rect x="13" y="17" width="54" height="47" rx="22" fill="#ffcb9f"/>
    <path d="M11 34Q6 18 33 10L50 13Q66 13 69 36Q53 31 44 21Q29 33 11 34" fill="${pelo}"/>
    <g fill="#fa977b"><ellipse cx="23" cy="49" rx="7" ry="4"/><ellipse cx="57" cy="49" rx="7" ry="4"/></g>
    <g fill="#332339"><circle cx="29" cy="43" r="3.4"/><circle cx="51" cy="43" r="3.4"/></g>
    <path d="M21 34L34 39M46 39L59 34M31 56Q40 47 49 56" fill="none" stroke="#4c1c2a" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M64 5Q68 13 60 15M72 4Q70 12 78 12M75 23Q69 15 76 16M66 23Q69 17 60 20" fill="none" stroke="#e33856" stroke-width="3.4" stroke-linecap="round"/>`);
}
