/* El número escrito apunta a uno de los enemigos activos. Los aciertos
   y las mordidas tienen animaciones independientes del resto de la oleada. */
const pluralEnemigo=q=>({mutante:'Mutantes',zombis:'Zombis',alien:'Aliens',vampiro:'Vampiros',lobo:'Lobos',momia:'Momias',mezcla:'Monstruos',meteoritos:'Meteoritos',ovnis:'Ovnis',chatarra:'Satélites',aranas:'Arañas'})[q.tipo];
const especie=(q,z)=>q.tipo==='mezcla'?q.especies[z.indice]:q.tipo;
function poseEnemigo(q,z){
  const t=especie(q,z);
  if(t==='zombis')return z.estado;
  if(t==='meteoritos')return z.estado==='impacto'?'meteoritoImpacto':'meteorito';
  if(M.espacial(t))return t+(z.estado==='impacto'?'Impacto':'');
  return t+({zombi:'',impacto:'Impacto',mordida:'Mordida'})[z.estado];
}
function iniciarOleada(q,m){
  m.rondaZ=(m.rondaZ??-1)+1;
  const n=q.oleadas[m.rondaZ],orden=M.barajar(M.rango(n));
  m.frente=orden.map((lugar,j)=>({
    indice:m.i+j,lugar,
    inicio:m.t,
    plazo:(q.lapso+j*(dificultad(q)===1?3:2.2))*(s.repaso?1.6:1),
    estado:'zombi'
  }));
  m.entrada='';
}
function mostrarHorda(q,m){
  const grupo=$('.horda');
  grupo.dataset.cantidad=m.frente.length;
  grupo.innerHTML=m.frente.map(z=>{
    const t=especie(q,z),alto=t==='mutante'?600:t==='chatarra'?253:t==='meteoritos'?408:['alien','momia'].includes(t)?600:450;
    return `<div class="enemigo" data-z="${z.indice}" data-especie="${t}">
      <canvas width="450" height="${alto}" data-dibujo="${poseEnemigo(q,z)}" aria-label="${pluralEnemigo({tipo:t})}"></canvas>
      <b class="valor">${formulaCorta(q.retos[z.indice])}</b></div>`;
  }).join('');
  m.frente.forEach(z=>{
    const el=grupo.querySelector('[data-z="'+z.indice+'"]');
    pintarSprite(el.querySelector('canvas'),poseEnemigo(q,z));
    if(z.estado!=='zombi')el.hidden=true;
    else situarEnemigo(el,z,m.frente.length,limitar((m.t-z.inicio)/z.plazo,0,1),m.t);
  });
  $('.datosAccion>b').textContent=pluralEnemigo(q)+' '+m.i+'/'+q.meta;
}
function caerZombi(q,m,z,acierto){
  if(pendiente||z.estado!=='zombi')return;
  z.estado=acierto?'impacto':'mordida';
  z.desaparece=m.t+(sinMovimiento()?.23:acierto?.69:.83);
  const el=$('.enemigo[data-z="'+z.indice+'"]');
  pintarSprite(el.querySelector('canvas'),poseEnemigo(q,z));
  el.classList.add(acierto?'acertado':'muerde');
  if(M.espacial(q.tipo))reaccionNave(el,acierto);
  else if(acierto){
    const arma=$('.arma'),destello=$('.destello');
    const area=$('.zona').getBoundingClientRect(),b=el.getBoundingClientRect();
    const dx=b.left+b.width*.46-area.left-area.width/2;
    const giro=limitar(Math.atan2(dx,area.height*.59)*180/Math.PI,-44,44);
    const ang=giro-12;
    animar(arma,[{transform:'rotate('+ang+'deg)'},{transform:'rotate('+ang+'deg) translateY(9%)',offset:.24},
      {transform:'rotate(-12deg)'}],360);
    destello.style.left=(42+dx/area.width*38)+'%';
    animar(destello,[{opacity:1,scale:.24},{opacity:1,scale:1.25,offset:.33},{opacity:0,scale:1.7}],245);
    golpeSonoro(136,.11);
  }else{
    animar($('.zona'),[{boxShadow:'inset 0 0 36px 12px #ec3359'},{boxShadow:'inset 0 0 0 0 transparent'}],590);
  }
  m.i++;
  alDarle(q,m,acierto,M.espacial(q.tipo)?'Choque':especie(q,z)==='momia'?'Ataque':'Mordida',q.retos[z.indice]);
  $('.datosAccion>b').textContent=pluralEnemigo(q)+' '+m.i+'/'+q.meta;
  // Si muerde uno, conserva las cifras que aún pueden acertar a otro.
  if(acierto||!vivos(q,m).length)limpiarCifras(m);
  if(!cerrarContinuo(q,m))guardar();
}
function limpiarCifras(m){
  m.entrada='';
  const campo=$('#tecladoAccion');
  if(campo){campo.value='';campo.classList.remove('intenta')}
}
function vivos(q,m){
  return m.frente.filter(z=>z.estado==='zombi'&&String(M.producto(q.retos[z.indice])).startsWith(m.entrada));
}
function apuntarZombi(q,m,n){
  if(!m.frente.some(z=>z.estado==='zombi'))return;
  const campo=$('#tecladoAccion');
  if(n===-1)m.entrada=m.entrada.slice(0,-1);
  else if(n!==10)m.entrada+=String(n);
  campo.value=m.entrada;
  const posibles=vivos(q,m);
  const z=posibles.find(e=>String(M.producto(q.retos[e.indice]))===m.entrada);
  if(z){caerZombi(q,m,z,true);return}
  if(!posibles.length||(n===10&&m.entrada)){
    tocar(false);limpiarCifras(m);
    animar(campo,[{background:'#ffbaca'},{background:'#f7f6ff'}],280);
  }
}
function situarEnemigo(el,z,n,u,t){
  if(M.espacial(el.dataset.especie))return situarMeteorito(el,z,n,u,t);
  const centro=n===1?50:n===2?[26,74][z.lugar]:[17,50,83][z.lugar];
  const ancho=n===1?31+89*u:n===2?34+42*u:27+24*u;
  const max=n===1?117+262*u:n===2?135+199*u:120+158*u;
  const vaiven=sinMovimiento()?0:Math.sin(t*3+z.indice*2.7)*(n===1?1.7:.85);
  el.style.width='min('+ancho+'%,'+max+'px)';
  el.style.left=(centro+vaiven)+'%';
  el.style.top=(n===1?48-u*21:51-u*25)+'%';
  el.style.zIndex=String(Math.floor(10*u));
  el.classList.toggle('peligro',u>.76);
}
function avanzarHorda(q,m){
  const n=m.frente.length;
  let cercano=0,quedan=false;
  for(const z of m.frente){
    const el=$('.enemigo[data-z="'+z.indice+'"]');
    if(z.estado!=='zombi'){
      if(m.t>=z.desaparece)el.hidden=true;
      else quedan=true;
      continue;
    }
    quedan=true;
    const u=limitar((m.t-z.inicio)/z.plazo,0,1);
    cercano=Math.max(cercano,u);
    situarEnemigo(el,z,n,u,m.t);
    if(u>=1){caerZombi(q,m,z,false);if(pendiente)return}
  }
  $('.ritmo').style.transform='scaleX('+(1-cercano)+')';
  if(!quedan&&m.i<q.meta){
    iniciarOleada(q,m);mostrarHorda(q,m);guardar();
  }
}
/* La pista y la línea de baile son permanentes. Cada tarjeta tiene su momento
   de llegada y, si se responde antes, la siguiente entra sin una pausa. */
function ritmoPaso(q,m){
  return M.tiempoPaso(dificultad(q),m.i,q.meta)*(s.repaso?1.6:1);
}
function siguienteNota(q,m,ok){
  if(pendiente||m.i>=q.meta)return;
  const nota=$('.notaActual');
  nota.classList.remove('notaActual');
  nota.classList.add(ok?'aTiempo':'fuera');
  nota.setAttribute('aria-hidden','true');
  if(ok)premio(nota,7);
  const p=q.retos[m.i++];
  alDarle(q,m,ok,'Paso fallado',p);limpiarCifras(m);
  if(cerrarContinuo(q,m))return;
  const siguiente=$('.proxima');
  siguiente.classList.replace('proxima','notaActual');
  siguiente.style.top='89%';
  if(q.retos[m.i+1])siguiente.insertAdjacentHTML('afterend',`<div class="notaJuego proxima">${formulaCorta(q.retos[m.i+1])}</div>`);
  $('.datosAccion>b').textContent='Paso '+(m.i+1)+'/'+q.meta;
  m.ultimoPaso=m.t;
  setTimeout(()=>nota.remove(),sinMovimiento()?90:480);
  guardar();
}
function avanzarNotas(q,m){
  const dur=ritmoPaso(q,m),u=(m.t-m.ultimoPaso)/dur;
  $('.notaActual').style.top=(89-72*u)+'%';
  const sig=$('.proxima');
  if(sig)sig.style.top=(161-72*u)+'%';
  $('.ritmo').style.transform='scaleX('+Math.max(0,1-u)+')';
  $('.zona').style.setProperty('--pulso',(dur/10).toFixed(3)+'s');
  if(u>=1)siguienteNota(q,m,false);
}

