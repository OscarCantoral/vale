/* Cada lado i empieza en el vértice i y termina en el siguiente.
   La prolongación de esa línea apunta a su único círculo de respuesta. */
const planosFiguras={
  3:{vertices:[[163,99],[108,184],[218,184]],salidas:[[54,267],[308,184],[118,29]]},
  4:{vertices:[[121,101],[225,101],[225,201],[121,201]],salidas:[[312,101],[225,273],[34,201],[121,29]]}
};
function prepararFigura(q,m){
  m.completas=Array(q.figuras[m.i].length).fill(false);
  m.seleccion=0;m.valor='';
}
const posicionFigura=([x,y])=>`left:${100*x/346}%;top:${100*y/302}%`;
function trazadoFigura(fig,m){
  const n=fig.length,{vertices,salidas}=planosFiguras[n],actual=m.seleccion;
  const clase=i=>m.completas[i]?'resuelto':i===actual?'actual':'';
  const medio=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const lados=vertices.map(([x,y],i)=>{
    const [u,v]=vertices[(i+1)%n],[a,b]=salidas[i];
    return `<g class="${clase(i)}"><path d="M${x} ${y}L${u} ${v}"/><path stroke-dasharray="3 6" d="M${u} ${v}L${a} ${b}"/></g>`;
  }).join('');
  const numeros=vertices.map((p,i)=>{
    const fin=vertices[(i+1)%n],destino=salidas[i],completo=m.completas[i],activo=i===actual;
    const par=M.lado(fig,i);
    const marcado=activo||i===(actual+1)%n;
    const valor=completo?M.producto(par):activo&&m.valor?m.valor:'?';
    const nombre=formulaCorta(par)+(completo?' igual a '+valor:', escribir resultado');
    return `<b class="vertice ${marcado?'iluminado':''}" style="${posicionFigura(p)}">${fig[i]}</b>
      <i class="signoLado ${clase(i)}" style="${posicionFigura(medio(p,fin))}">×</i>
      <i class="signoLado ${clase(i)}" style="${posicionFigura(medio(fin,destino))}">=</i>
      ${boton('lado',valor,'huecoLado '+clase(i),i,`style="${posicionFigura(destino)}" aria-label="${nombre}" aria-pressed="${activo}" ${completo?'disabled':''}`)}`;
  }).join('');
  return dibujo('346 302',lados,'lineasFigura')+numeros;
}
function panelFigura(q,m){
  const fig=q.figuras[m.i],n=fig.length;
  return `<div class="tallerFigura">
    <div class="estadoFigura"><span>${n===3?'Triángulo':'Cuadrado'} · Ronda ${m.i+1}/${q.meta}</span>
      <b>${m.completas.filter(Boolean).length} de ${n} lados</b></div>
    <div class="papelFigura"><div class="planoFigura">${trazadoFigura(fig,m)}</div></div>
    <div class="cuentaLado">${formulaCorta(M.lado(fig,m.seleccion))} = <output class="valorCalculo" aria-label="Producto">${m.valor||'?'}</output></div>
    <div class="avisoFigura" role="status">Multiplica los dos números resaltados.</div>
    ${padCalculo(q,m)}
  </div>`;
}
function elegirLado(q,m,i){
  if(i===m.seleccion||m.completas[i]!==false)return;
  m.seleccion=i;m.valor='';actualizarJuego();
}
function comprobarLado(q,m){
  const fig=q.figuras[m.i],j=m.seleccion,par=M.lado(fig,j);
  const seleccionado=$('.huecoLado.actual'),aviso=$('.avisoFigura');
  if(+m.valor!==M.producto(par)){
    anotarError(par);
    seleccionado.classList.add('revisar');
    aviso.textContent=`${formulaCorta(par)} no da ${m.valor}. Inténtalo otra vez.`;
    aviso.classList.add('avisoError');
    m.valor='';$('.aceptarCalc').disabled=true;
    $('.valorCalculo').textContent='?';seleccionado.textContent='?';guardar();
    animar(seleccionado,[{marginLeft:'-5px'},{marginLeft:'5px'},{marginLeft:0}],260);
    return;
  }
  tocar();premio(seleccionado,9);
  seleccionado.classList.replace('actual','resuelto');
  const total=m.completas.filter(Boolean).length+1,fin=total===fig.length;
  $('.estadoFigura b').textContent=total+' de '+fig.length+' lados';
  aviso.textContent=fin?'¡Figura completa!':'¡Muy bien! '+M.formula(par);
  aviso.className='avisoFigura aciertoFigura';
  despues(fin?840:415,()=>{
    m.completas[j]=true;m.bien++;m.valor='';
    if(fin){
      m.i++;
      if(m.i===q.meta)return calificar(true,'¡Completaste las figuras!',false,
        `Resolviste ${m.bien} multiplicaciones en ${m.i} rondas.`);
      prepararFigura(q,m);
    }else{
      m.seleccion=M.rango(fig.length,1).map(k=>(j+k)%fig.length).find(i=>!m.completas[i]);
    }
    actualizarJuego();
  });
}

