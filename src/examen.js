/* El examen se vuelve a sortear cada vez. Funciona sin conexión usando la
   impresión del navegador, que también permite guardar las hojas como PDF. */
let nivelPapel=0,totalPapel=100;
function prepararExamen(){
  const enCurso=leer(clave(M.DINAMICO));
  const n=enCurso?.ruta?.reduce((t,e)=>t+e.retos.length,0);
  if(M.largosDinamicos.includes(n))totalPapel=n;
  abrir('Imprimir ejercicios',`<p>Elige el nivel del examen. Los ejercicios se sortean de nuevo cada vez.</p>
    <div class="nivelesPapel" role="group" aria-label="Nivel del examen">${M.modos.map((n,d)=>
      boton('hojas',`<b>${n.nombre}</b><small></small>`,'tipoPapel',d)).join('')}</div>
    <div class="largoPapel"><b>Retos de la partida dinámica</b>
      <div class="opcionesTotal" role="group" aria-label="Retos en la partida">${M.largosDinamicos.map(t=>
        boton('cantidadPapel',t,'numeroTotal',t,`aria-label="${t} retos"`)).join('')}</div>
    </div><p class="resumenPapel" aria-live="polite"></p>
    <p class="reglaTotal">Para obtener el PDF, elige «Guardar como PDF» al imprimir. Las respuestas y la escala de notas van al final.</p>`,
    'impresion',boton('imprimirAhora',icono('imprimir',20)+' Imprimir o guardar PDF'));
  elegirExamen(nivelPapel);
  modal.scrollTop=0;
}
function longitudExamen(n){
  if(!M.largosDinamicos.includes(n))return;
  totalPapel=n;elegirExamen(M.DINAMICO);
}
function elegirExamen(d){
  if(!M.modos[d])return;
  nivelPapel=d;
  for(const b of modal.querySelectorAll('.tipoPapel')){
    const i=+b.dataset.valor;
    b.setAttribute('aria-pressed',String(i===d));
    b.querySelector('small').textContent=M.cantidadExamen(i,totalPapel)+' ejercicios';
  }
  modal.querySelector('.largoPapel').hidden=d!==M.DINAMICO;
  for(const b of modal.querySelectorAll('.numeroTotal'))b.setAttribute('aria-pressed',String(+b.dataset.valor===totalPapel));
  const n=M.cantidadExamen(d,totalPapel);
  modal.querySelector('.resumenPapel').textContent=d===M.DINAMICO?
    `De ${totalPapel} retos se imprimen los ${n} ejercicios. Se excluyen los ${totalPapel-n} minijuegos.`:
    `${n} ejercicios de las tablas del 2 al ${niveles[d].max}, sin minijuegos.`;
}
const literalPDF=i=>'ABCD'[i];
function alternativasPDF(q){
  return `<div class="alternativasPDF">${q.opciones.map((n,i)=>`<span><b>${literalPDF(i)}</b> ${n}</span>`).join('')}</div>`;
}
// Las marcas son vectores, visibles incluso al imprimir sin fondos.
function puntosPDF(n,grupo=false){
  const columnas=grupo?Math.min(3,n):n,filas=Math.ceil(n/columnas);
  const w=columnas*10+5,h=filas*10+5;
  return `<svg class="puntosPDF" viewBox="0 0 ${w} ${h}" width="${w*.34}mm" height="${h*.34}mm" aria-label="${n} puntos">
    ${grupo?`<rect x=".6" y=".6" width="${w-1.2}" height="${h-1.2}" rx="4" stroke="#687493" fill="none"/>`:''}
    ${M.rango(n).map(i=>`<circle cx="${7.5+(i%columnas)*10}" cy="${7.5+Math.floor(i/columnas)*10}" r="3.05" fill="#1c2943"/>`).join('')}
  </svg>`;
}
function historiaPDF(q){
  const h=historias[q.escena],verbal=q.tipo==='palabras';
  const fmt=n=>`<strong>${verbal?M.letras(n):n}</strong>`;
  const indicacion={palabras:'Responde en letras',circulos:'Cuenta los círculos',compra:'Marca una alternativa'};
  const dialogo=h.dialogo.map((linea,i)=>`<p><b>${esc(h.cargos[i%2])}</b> ${esc(linea).replace('{a}',fmt(q.a))
    .replace('{b}',q.tipo==='circulos'?puntosPDF(q.b):fmt(q.b))}</p>`).join('');
  return `<div class="historiaPDF"><h3>${esc(h.titulo)}</h3>${indicacion[q.tipo]?`<span class="pistaPDF">${indicacion[q.tipo]}</span>`:''}
      <div class="dialogoPDF">${dialogo}</div><b>${esc(h.pregunta)}</b>
      ${q.opciones?alternativasPDF(q):`<div class="respuestaPDF">Respuesta <i></i> ${esc(h.unidad)}</div>`}</div>`;
}
function preguntaPDF(q,i){
  const raya='<i class="lineaPDF"></i>';
  let cuerpo;
  if(q.escena!==undefined)cuerpo=historiaPDF(q);
  else if(q.tipo==='verificar'){
    const igualdad=q.enLetras?`${M.letras(q.a)} por ${M.letras(q.b)} es igual a ${M.letras(q.valor)}`:
      `${q.a} × ${q.b} = ${q.valor}`;
    cuerpo=`<div><div class="vfPDF"><strong>${igualdad}</strong><span><i></i> Verdadero　 <i></i> Falso</span></div>
      <div class="respuestaPDF">Si es falsa, corrige el resultado${q.enLetras?' en letras':''}. <i></i></div></div>`;
  }else if(q.tipo==='puntos'){
    cuerpo=`<div><div class="lineaEnunciado"><b>¿Cuántos puntos hay en total?</b>${raya}</div>
      <div class="coleccionPDF">${puntosPDF(q.b,true).repeat(q.a)}</div></div>`;
  }else if(q.tipo==='sumandos'){
    cuerpo=`<div class="lineaEnunciado"><b>Suma.</b><strong>${Array(q.b).fill(q.a).join(' + ')} = ${raya}</strong></div>`;
  }else if(q.opciones){
    cuerpo=`<div class="lineaEnunciado"><b>Marca el resultado de ${q.a} × ${q.b}.</b>${alternativasPDF(q)}</div>`;
  }else{
    const primero=q.tipo==='primero',segundo=q.tipo==='segundo';
    cuerpo=`<div class="lineaEnunciado"><b>${primero||segundo?'Completa el factor que falta.':'Calcula el producto.'}</b>
      <strong>${primero?raya:q.a} × ${segundo?raya:q.b} = ${primero||segundo?M.producto(q):raya}</strong></div>`;
  }
  return `<article class="ejercicioPDF" data-ejercicio="${i+1}" data-formato="${q.tipo}">
    <span class="indicePDF">${i+1}</span>${cuerpo}</article>`;
}
function solucionPDF(q,i){
  const r=M.producto(q),h=historias[q.escena];
  let valor=q.tipo==='palabras'?M.letras(r):M.esperada(q);
  if(q.tipo==='verificar')valor=q.valor===r?'Verdadero':'Falso · '+(q.enLetras?M.letras(r):r);
  if(q.opciones)valor=literalPDF(q.opciones.indexOf(r))+' · '+r;
  return `<div class="clavePDF" data-solucion="${i+1}"><b>${i+1}.</b>
    <div><strong>${valor}${h?' '+esc(h.unidad):''}</strong><span>${M.formula(q)}</span></div></div>`;
}
function escalaPDF(total){
  const filas=M.escalaExamen(total),n=Math.ceil(filas.length/3);
  return `<div class="escalaPDF">
    <h2>Escala de notas</h2>
    <p>Cuenta un punto por cada respuesta correcta. Busca el total de aciertos y lee la nota sobre 20.</p>
    <div class="tablasNota">${M.rango(3).map(i=>`<table><thead><tr><th>Aciertos</th><th>Nota</th></tr></thead>
    <tbody>${filas.slice(i*n,(i+1)*n).map(({desde,hasta,nota})=>`<tr><td>${desde===hasta?desde:desde+' a '+hasta}</td><td>${nota}</td></tr>`).join('')}</tbody>
    </table>`).join('')}</div>
    <div class="pieNota"><span>Nota = (aciertos × 20) ÷ ${total}. Redondea al entero más cercano.</span>
      <b>Nota final ${'______'} / 20</b></div></div>`;
}
function crearFolio(raiz,datos,clave){
  const pagina=document.createElement('div');
  pagina.className='paginaPDF '+(clave?'solucionesPDF':'preguntasPDF');
  pagina.innerHTML=`<div class="topePDF">
      <div><small>MultiQuest · ${esc(datos.nivel)}</small><h1>${clave?'Solucionario':'Examen de multiplicación'}</h1></div>
      <div class="codigoPDF"><b>${datos.n} ejercicios</b><span>Prueba ${datos.codigo}</span></div></div>
    ${clave?'<div class="notaClave">Comprueba el número de la prueba antes de corregir. La escala de notas está en la última hoja.</div>':
      '<div class="identidadPDF">Nombre <i></i> Fecha <i></i></div>'}
    <div class="cuerpoPDF"></div>
    <div class="piePDF"><span>${clave?'Guía de corrección':'MultiQuest · Matemática'}　/　${datos.codigo}</span><b></b></div>`;
  raiz.appendChild(pagina);
  return pagina.querySelector('.cuerpoPDF');
}
function paginarExamen(raiz,datos,filas,clave){
  // La medida real de cada problema, incluidos sus dibujos, decide el salto.
  const primera=crearFolio(raiz,datos,clave);
  primera.innerHTML=filas.join('');
  const bloques=[...primera.children].map(el=>({el,h:el.getBoundingClientRect().height}));
  const alto=primera.getBoundingClientRect().height-6;
  const grupos=[{suma:0,lista:[]}];
  for(const b of bloques){
    if(grupos.at(-1).suma+b.h>alto)grupos.push({suma:0,lista:[]});
    grupos.at(-1).lista.push(b);grupos.at(-1).suma+=b.h;
  }
  // Compensa los espacios finales sin separar una pregunta ni partir la escala.
  for(let j=grupos.length-1;j>0;j--){
    const a=grupos[j-1],b=grupos[j];
    while(a.lista.length>1){
      const h=a.lista.at(-1).h;
      if(b.suma+h>alto||a.suma-b.suma<=h)break;
      b.lista.unshift(a.lista.pop());a.suma-=h;b.suma+=h;
    }
  }
  primera.replaceChildren();
  grupos.forEach((g,i)=>{
    const cuerpo=i===0?primera:crearFolio(raiz,datos,clave);
    cuerpo.append(...g.lista.map(b=>b.el));
    cuerpo.parentNode.querySelector('.piePDF b').textContent=(clave?'Respuestas':'Examen')+' · '+(i+1)+' de '+grupos.length;
  });
}
function imprimir(){
  const items=M.examen(nivelPapel,historias,totalPapel);
  const datos={n:items.length,codigo:M.azar(10000,99999),
    nivel:M.modos[nivelPapel].nombre+(nivelPapel===M.DINAMICO?' · '+totalPapel+' retos':'')};
  const raiz=$('#impresion');
  cerrar(false);
  raiz.replaceChildren();
  raiz.classList.add('medirPDF');
  try{
    paginarExamen(raiz,datos,items.map(preguntaPDF),false);
    const claves=items.map(solucionPDF);
    const filas=M.rango(Math.ceil(claves.length/2)).map(i=>
      `<div class="filaClave">${claves.slice(i*2,i*2+2).join('')}</div>`);
    paginarExamen(raiz,datos,[...filas,escalaPDF(items.length)],true);
  }finally{raiz.classList.remove('medirPDF')}
  window.print();
}
