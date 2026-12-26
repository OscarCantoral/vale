/* Los tres sorteos comparten la misma presentación, el reloj y la entrega de resultados.
   El giro termina en los valores sorteados. Los efectos nunca deciden la respuesta. */
const gamaRueda=['#8543e8','#0987dc','#05ada5','#ef4b6c','#ee841d','#6450e2','#118db4','#cd429a','#5042b2','#068170','#e23f70'];
const numerosDeJuego=(q=actual())=>{
  const min=q.minimoFactor??2;
  return M.rango((q.maximo??niveles[dificultad(q)].max)-min+1,min);
};
function luces(n){
  return M.rango(n).map(i=>`<i style="--i:${i}"></i>`).join('');
}
function ruleta(q,m){
  const nums=numerosDeJuego(),paso=360/nums.length;
  const angulo=-(nums.indexOf(m.b||m.a||2)*paso);
  const sectores=nums.map((n,i)=>gamaRueda[i]+' '+i*paso+'deg '+(i+1)*paso+'deg').join(',');
  return `<div class="ruedaBase">
    <div class="pieRueda"></div>
    <div class="orla" aria-hidden="true">${luces(24)}</div>
    <div class="rueda" data-angulo="${angulo}" style="transform:rotate(${angulo}deg);background:conic-gradient(from ${-paso/2}deg,${sectores})">
      ${nums.map((n,i)=>`<b style="transform:rotate(${i*paso}deg)">${n}</b><i style="transform:rotate(${(i+.5)*paso}deg)"></i>`).join('')}
    </div>
    <div class="eje" aria-hidden="true">${estrella(28)}</div>
    <div class="aguja" aria-hidden="true"><i></i></div>
  </div>`;
}
function dado(n,i){
  const valores=numerosDeJuego(),inicio=valores.indexOf(n);
  const caras=M.rango(6).map(k=>k?valores[(Math.max(0,inicio)+k)%valores.length]:n||'?');
  return `<div class="molde cubo${i}"><div class="sombraDado"></div><div class="saltoDado"><div class="perspectiva">
  <div class="dado">${caras.map((x,k)=>`<b style="--cara:${k}" ${k?'aria-hidden="true"':''}>${x}</b>`).join('')}</div>
  </div></div></div>`;
}
function maquina(m){
  return `<div class="maquina">
   <div class="copete" aria-hidden="true">${estrella(22)}${estrella(31)}${estrella(22)}</div>
   <div class="gabinete">
      <div class="bombillas" aria-hidden="true">${luces(11)}</div>
      <div class="ventanas">
       ${[m.a,'×',m.b].map((n,i)=>`<div class="ventana ${i===1?'centroX':''}"><span class="${i===1?'signo':'rodillo'}"><b>${n||'?'}</b></span></div>`).join('')}
      </div>
      <div class="bombillas" aria-hidden="true">${luces(11)}</div>
   </div>
   ${boton('azar','<i></i>','palanca',0,'aria-label="Bajar la palanca" '+(m.b?'disabled':''))}
  </div>`;
}
function sorteo(q,m){
  const r=q.tipo==='ruleta',d=q.tipo==='dados';
  const txt=r?(m.a?'Girar por el segundo número':'Girar por el primer número'):d?'Lanzar dados':'Girar rodillos';
  const visual=r?ruleta(q,m):d?`<div class="cubos">${dado(m.a,0)}${dado(m.b,1)}</div>`:maquina(m);
  const factor=n=>`<b class="${n?'revelado':'porSalir'}">${n||'?'}</b>`;
  const estrellas=M.rango(24).map(i=>`<i style="left:${(13+47*i)%98}%;top:${(8+61*i)%94}%;--i:${i}"></i>`).join('');
  return `<div class="sorteo">
    <p class="consigna">Ronda ${m.i+1} de ${q.rondas}</p>
    <div class="pistaSorteo ${m.b?'resuelto':''}">
      <div class="cieloSorteo" aria-hidden="true">${estrellas}</div>
      ${visual}
    </div>
    <div class="factores" aria-live="polite">${factor(m.a)} × ${factor(m.b)} = <strong>?</strong></div>
    ${m.b?entrada(false,'Escribe el producto',s.borrador):boton('azar',icono('repetir',19)+txt,'primario amplio accionar')}
    </div>`;
}
function animar(el,cuadros,ms,espera=0,curva='linear'){
  if(!el||!el.animate||sinMovimiento())return;
  return el.animate(cuadros,{duration:ms,delay:espera,easing:curva,fill:'forwards'});
}
function golpeSonoro(hz,vol=.032){
  if(!sonido||!audio)return;
  try{
    const os=audio.createOscillator(),ganancia=audio.createGain(),t=audio.currentTime;
    os.type='triangle';os.frequency.value=hz;
    os.frequency.exponentialRampToValueAtTime(hz*.59,t+.08);
    ganancia.gain.setValueAtTime(vol,t);
    ganancia.gain.exponentialRampToValueAtTime(.0001,t+.09);
    os.connect(ganancia);ganancia.connect(audio.destination);os.start(t);os.stop(t+.1);
  }catch{}
}
function efectoEn(el,ms,fn){
  setTimeout(()=>{if(el.isConnected&&!modal.open&&!sinMovimiento())fn(el)},ms);
}
function girarDisco(n){
  const disco=$('.rueda'),puntero=$('.aguja');
  const paso=360/numerosDeJuego().length,desde=+disco.dataset.angulo;
  const hasta=360*5-numerosDeJuego().indexOf(n)*paso;
  const rot=angulo=>'rotate('+angulo+'deg)';
  animar(disco,[
    {transform:rot(desde),offset:0,easing:'cubic-bezier(.28,0,.64,1)'},
    {transform:rot(hasta+3),offset:.946,easing:'ease-out'},
    {transform:rot(hasta),offset:1}],2120);
  // Los pequeños golpes de la flecha se espacian al frenar el disco.
  for(const t of [110,220,316,397,475,545,612,678,746,816,886,957,1035,1115,1200,1294,1398,1516,1670,1870]){
    efectoEn(puntero,t,el=>{
      animar(el,[{transform:'rotate(-16deg)'},{transform:'rotate(0deg)'}],66,0,'ease-out');
      golpeSonoro(745,.018);
    });
  }
  efectoEn(disco,2100,el=>premio(el.parentNode.querySelector('.eje'),8));
  return 2260;
}
function cintaDeNumeros(valor,pasos){
  const cinta=['?'],nums=numerosDeJuego();
  for(let i=1;i<pasos;i++){
    const alternativas=nums.filter(x=>x!==cinta.at(-1)&&(i<pasos-1||x!==valor));
    cinta.push(M.elegir(alternativas));
  }
  return [...cinta,valor];
}
function girarRodillos(valores){
  const maquina=$('.maquina');
  animar($('.palanca i'),[{transform:'rotate(-9deg)'},{transform:'rotate(17deg) scaleY(.24)',offset:.45},{transform:'rotate(-9deg)'}],540,0,'ease-in-out');
  golpeSonoro(245);
  maquina.querySelectorAll('.rodillo').forEach((el,i)=>{
    const cantidad=i?21:15;
    const lista=cintaDeNumeros(valores[i],cantidad);
    el.innerHTML=lista.map(x=>'<b>'+x+'</b>').join('');
    const tiempo=i?1930:1460,retraso=100+i*55;
    const mover=v=>'translate3d(0,'+(-100*v)+'%,0)';
    animar(el,[
      {transform:mover(0),offset:0,easing:'cubic-bezier(.2,0,.4,.17)'},
      {transform:mover(cantidad*.14),offset:.21},
      {transform:mover(cantidad-3),offset:.62,easing:'cubic-bezier(.2,.65,.5,1)'},
      {transform:mover(cantidad+.07),offset:.93,easing:'ease-in-out'},
      {transform:mover(cantidad),offset:1}],tiempo,retraso);
    efectoEn(el,retraso+tiempo-65,nodo=>{
      nodo.parentNode.classList.add('fijado');golpeSonoro(i?890:580,.068);
      premio(nodo.parentNode,7);
    });
  });
  for(let j=0;j<16;j++)efectoEn(maquina,144+j*85,()=>golpeSonoro(390+(j%3)*56,.016));
  return 2250;
}
function rodarDados(valores){
  document.querySelectorAll('.molde').forEach((el,i)=>{
    const cubo=el.querySelector('.dado'),salto=el.querySelector('.saltoDado'),sombra=el.querySelector('.sombraDado');
    const signo=i?1:-1,ms=i?1660:1460,retardo=i?125:0;
    const nums=numerosDeJuego(),indice=nums.indexOf(valores[i]);
    [...cubo.children].forEach((cara,k)=>cara.textContent=nums[(indice+k)%nums.length]);
    const rot=(x,y,z)=>`rotateX(${x-17}deg) rotateY(${signo*(y+23)}deg) rotateZ(${signo*(z-5)}deg)`;
    animar(cubo,[
      {transform:rot(0,0,0),offset:0,easing:'cubic-bezier(.19,.1,.52,.94)'},
      {transform:rot(i?-710:708,694,9),offset:.68,easing:'ease-out'},
      {transform:rot(i?-728:727,728,-5),offset:.84,easing:'ease-in-out'},
      {transform:rot(i?-720:720,720,0),offset:1}],ms,retardo);
    const eje=(x,y)=>`translate(${signo*x}%,${y}%)`;
    animar(salto,[
      {transform:eje(0,0),easing:'ease-out',offset:0},
      {transform:eje(9,-54),easing:'ease-in',offset:.29},
      {transform:eje(-4,4),easing:'ease-out',offset:.56},
      {transform:eje(2,-17),easing:'ease-in',offset:.69},
      {transform:eje(3,2),easing:'ease-out',offset:.8},
      {transform:eje(1,-4),offset:.9},
      {transform:eje(0,0),offset:1}],ms,retardo);
    animar(sombra,[{opacity:.72,transform:'scaleX(1)'},{opacity:.28,transform:'scaleX(.64)',offset:.29},
      {opacity:.92,transform:'scaleX(1.07)',offset:.56},{opacity:.51,transform:'scaleX(.9)',offset:.69},{opacity:.72,transform:'scaleX(1)'}],ms,retardo);
    efectoEn(el,retardo+ms*.56,nodo=>{golpeSonoro(207,.066);premio(nodo,6)});
    efectoEn(el,retardo+ms*.8,()=>golpeSonoro(285,.044));
  });
  return 1900;
}
function lanzar(q,m){
  if(m.b||pendiente)return;
  const max=q.maximo??niveles[dificultad(q)].max,min=q.minimoFactor??2,rueda=q.tipo==='ruleta';
  // Solo el primer factor de Dinámico da prioridad a las nuevas tablas.
  const n=M.azar(q.prioridad&&!m.a&&Math.random()<.75?q.prioridad:min,max);
  const segundo=rueda?null:M.azar(min,max);
  document.querySelectorAll('[data-accion="azar"]').forEach(el=>el.disabled=true);
  $('.accionar').textContent=rueda?'Girando…':q.tipo==='dados'?'Lanzando…':'Girando rodillos…';
  $('.pistaSorteo').classList.add('enMarcha');
  if(sonido){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}}
  let duracion=180;
  if(!sinMovimiento()){
    duracion=rueda?girarDisco(n):q.tipo==='dados'?rodarDados([n,segundo]):girarRodillos([n,segundo]);
  }
  despues(duracion,()=>{
    if(m.a)m.b=n;
    else{m.a=n;m.b=segundo}
    actualizarJuego();
    golpeSonoro(m.b?1050:795,.062);
    const c=$('.factores').children[m.b?1:0];
    animar(c,[{transform:'scale(.72)'},{transform:'scale(1.17)',offset:.53},{transform:'scale(1)'}],310);
  });
}


/* Destellos breves y localizados en el objeto que se acaba de tocar. */
function premio(elemento,cantidad=9,ok=true){
  if(!elemento||!elemento.isConnected||sinMovimiento()||!elemento.animate)return;
  const rect=elemento.getBoundingClientRect(),px=rect.left+rect.width/2,py=rect.top+rect.height/2;
  const colores=ok?['#ffcc42','#a994ff','#45efcc','#ff81bb','#9efaff']:['#ff748b','#f49669','#fffacf'];
  const capa=document.createElement('div');capa.className='particulas';capa.setAttribute('aria-hidden','true');
  document.body.append(capa);
  for(let i=0;i<cantidad;i++){
    const angulo=(i+.23)*Math.PI*2/cantidad,r=Math.max(13,Math.min(42,rect.width*.3));
    const x=Math.cos(angulo),y=Math.sin(angulo);
    const punto=document.createElement('i');
    punto.style.cssText=`left:${px+x*r}px;top:${py+y*r}px;background:${colores[i%colores.length]}`;
    capa.append(punto);
    const salto=28+i%4*8;
    animar(punto,[{transform:'translate(-50%,-50%) scale(.45)',opacity:0},
      {transform:`translate(${x*salto*.36}px,${y*salto*.36-5}px) scale(1.2) rotate(45deg)`,opacity:1,offset:.23},
      {transform:`translate(${x*salto}px,${y*salto+6}px) scale(.3) rotate(160deg)`,opacity:0}],495+i%3*42,0,'ease-out');
  }
  setTimeout(()=>capa.remove(),650);
}

