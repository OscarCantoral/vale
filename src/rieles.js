/* Dos equipos, dos vías. La posición se integra por tiempo de juego, sin intervalos. */
const escuadras=[
  {nombre:'Los Pioneros',img:'rielA',via:'Vía de arriba'},
  {nombre:'Rayo Andino',img:'rielB',via:'Vía de abajo'}
];
function elegirCuadrilla(q){
  if(juguete(q))return elegirJuguete(q);
  if(q.tipo!=='rieles')return elegirAnimal(q);
  return `<p class="consigna">Elige tu equipo</p><div class="escuadras">
  ${escuadras.map(({nombre,img,via},i)=>boton('equipoMQ',`<span class="viaEquipo">${via}</span>
    <canvas width="360" height="480" data-dibujo="${img}" aria-hidden="true"></canvas>
    <b>${nombre}</b><span class="elegirme">Elegir ${icono('seguir',16)}</span>`,'grupoRiel via'+i,i)).join('')}</div>
    <p class="piePuzzle">Responde rápido para dar potencia a tu vagoneta.</p>`;
}
function fondoValle(){
  const pinos=M.rango(27).map(i=>{
    const x=i*32-12,y=183-((i*7)%6)*3,k=.7+((i*17)%9)/10;
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 30V-15H4V30Z" fill="#795c53"/>
      <path d="M0-61 -16-22H-9L-22 4H-12L-26 22H26L12 4H22L9-22H16Z" fill="${i%2?'#157477':'#277e76'}"/>
      <path d="M0-48 -11-22H-4L-15 3H-6L-18 15H0Z" fill="#58ae84"/></g>`;
  }).join('');
  return `<svg class="valleMQ" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">
   <defs><linearGradient id="amanecerMQ" x2="0" y2="1"><stop stop-color="#64c9f2"/><stop offset=".52" stop-color="#fff5be"/><stop offset="1" stop-color="#f2bb75"/></linearGradient></defs>
   <path fill="url(#amanecerMQ)" d="M0 0H800V400H0Z"/>
   <circle cx="555" cy="88" r="64" fill="#fffdbe66"/><circle cx="555" cy="88" r="48" fill="#fffbcf"/>
   <g fill="#ffffffaf"><path d="M10 59q14-23 33-16q27-46 61-4q25-9 35 9q21-4 31 11Z"/><path d="M340 46q11-18 30-15q25-35 49-2q25-5 37 17Z"/><path d="M596 60q18-15 34-12q11-36 48-15q24-7 31 12q16-5 39 15Z"/></g>
   <path fill="#83a8c1" d="M0 128 62 96 90 106 180 40 258 108 339 15 433 98 474 84 542 125 677 40 805 100V232H0Z"/>
   <path fill="#e3f5ff" d="M134 74 180 40 220 75 187 64 177 72 165 66ZM285 76 339 15 397 66 348 50 332 65 325 49ZM630 69 677 40 733 66 685 58 667 68 663 58Z"/>
   <path fill="#538c9e" d="M0 104Q60 91 150 130T300 125Q346 91 428 125T629 124Q710 85 800 96V236H0Z"/>
   <path fill="#8ac384" d="M0 130 Q284 211 570 144L800 133V260H0Z"/>${pinos}
   <path fill="#286269" d="M0 195H800V400H0Z"/>
   <path fill="#43857c" d="M0 253Q90 205 230 259T520 265T800 247V400H0Z"/>
   <path fill="#88b471" d="M0 345Q130 278 384 338T800 315V400H0Z"/>
   <path fill="#80c5b5" d="M11 400L380 305 427 305 172 400Z"/>
   <g stroke="#7b4935" stroke-width="10" fill="none">${M.rango(8).map(i=>`<path d="M${100*i} 192V370L${100*i+100} 193V367Z"/>`).join('')}</g>
   </svg>`;
}
function recorridoRieles(m,q){
  if(juguete(q))return pistaJuguete(q,m);
  if(q.tipo!=='rieles')return pistaAnimal(q,m);
  return `<div class="campoRiel">
   ${fondoValle()}
   <div class="metaRiel"><span>META</span></div>
   ${escuadras.map(({nombre},i)=>`<div class="carrilMQ via${i}" data-via="${i}">
    <div class="durmientes"></div>
    <div class="carroMQ"><span>${i===m.equipo?'TÚ':'RIVAL'}</span><canvas width="460" height="312" aria-label="${nombre}"></canvas></div>
   </div>`).join('')}
   <div class="salidaRiel" role="status">3</div>
  </div>`;
}
function panelRieles(q,m){
  if(m.equipo===null)return elegirCuadrilla(q);
  return `<div class="carreraMQ">
    <div class="tableroRiel">
    ${equiposDe(q).map(({nombre},i)=>`<span class="via${i}">${nombre} <b>0 %</b></span>`).join('')}
    </div>
    ${recorridoRieles(m,q)}
    <div class="motorMQ"><b>Potencia</b><div><i></i></div><small>0 / ${q.meta}</small></div>
    <div class="retoRiel">${m.i===q.meta?'¡Último impulso!':formulaCorta(q.retos[m.i])+' = ?'}</div>
    ${m.i===q.meta?'':entrada(false,'Responde para avanzar',s.borrador,'Impulsar')}
  </div>`;
}
function montarRieles(q,m){
  if(!juguete(q))cargarSprites(q.tipo);
  if(m.equipo===null){
    for(const c of document.querySelectorAll('.grupoRiel canvas'))pintarSprite(c,c.dataset.dibujo);
  }else{
    dibujarRieles(q,m);
    const input=$('#respuesta');
    if(input&&m.t<0){input.readOnly=true;$('#resolver button').disabled=true}
  }
}
function controlRieles(q,m,a,v){
  if(a!=='equipoMQ'||m.equipo!==null||![0,1].includes(v))return;
  Object.assign(m,{equipo:v,t:-3,metros:0,rival:0,reserva:0,giro:0,ritmo:0});
  actualizarJuego();subir();tocar();
}
function impulsar(q,m,n){
  if(m.equipo===null||m.t<0||m.i>=q.meta)return;
  const p=q.retos[m.i];
  if(n!==M.producto(p)){
    anotarError(p);mensaje('¡Prueba otra vez!');guardar();return;
  }
  m.i++;m.bien++;m.reserva=100*m.i/q.meta-m.metros;
  m.ritmo=Math.min(1,m.ritmo+.7);
  s.borrador='';tocar();
  const input=$('#respuesta');
  input.value='';$('#mensaje').textContent='';
  $('.retoRiel').textContent=m.i===q.meta?'¡Último impulso!':formulaCorta(q.retos[m.i])+' = ?';
  if(m.i===q.meta){input.readOnly=true;$('#resolver button').disabled=true}
  else input.focus({preventScroll:true});
  premio($('.via'+m.equipo+' .carroMQ'),8);
  guardar();
}
function avanzarRieles(q,m,dt){
  if(m.equipo===null)return;
  const previo=m.t;
  m.t+=dt;
  if(previo<0&&m.t>=0){
    const campo=$('#respuesta');
    if(campo){
      campo.readOnly=false;$('#resolver button').disabled=false;
      if(!matchMedia('(pointer: coarse)').matches)campo.focus({preventScroll:true});
    }
    tocar();
  }
  if(m.t>=0){
    const trayecto=m.t/(q.duracion*(s.repaso?1.6:1));
    m.rival=Math.min(100,100*trayecto+Math.sin(trayecto*10*Math.PI)*.62);
    const avance=Math.min(m.reserva,dt*(9+15*m.ritmo)*(q.impulso??1));
    m.metros+=avance;m.reserva-=avance;m.giro+=avance;
    m.ritmo=Math.max(0,m.ritmo-dt*.5);
  }
  dibujarRieles(q,m);
  if(m.metros>=99.999||m.rival>=99.999){
    const gana=m.metros>=99.999;
    if(gana)m.metros=100;else m.rival=100;
    m.gana=gana;
    $('.salidaRiel').hidden=false;$('.salidaRiel').textContent=gana?'¡META!':'¡FIN!';
    despues(800,()=>calificar(gana,gana?'¡Ganaste la carrera!':'¡Llegó primero tu rival!',false,
      'Lograste '+m.bien+' de '+q.meta+' impulsos en '+Math.ceil(m.t)+' s.'));
  }
}
function dibujarRieles(q,m){
  const aviso=$('.salidaRiel');if(!aviso)return;
  aviso.hidden=m.t>=.68;
  if(!aviso.hidden)aviso.textContent=m.t<0?Math.ceil(-m.t):'¡YA!';
  const impulso=$('.motorMQ i');
  impulso.style.width=Math.min(100,m.ritmo*100+m.reserva*1.8)+'%';
  $('.motorMQ small').textContent=m.i+' / '+q.meta;
  for(const [i,equipo] of equiposDe(q).entries()){
    const yo=i===m.equipo,dist=yo?m.metros:m.rival;
    const carro=$('.carrilMQ.via'+i+' .carroMQ'),lienzo=carro.querySelector('canvas');
    const izquierda=q.tipo==='tortugas';
    carro.style.left=(izquierda?98-.93*dist:2+.93*dist)+'%';
    carro.style.translate=(izquierda?dist-100:-dist)+'% 0';
    const pos=sinMovimiento()?0:Math.floor(dist/(izquierda?.95:1.7))%(izquierda?4:2);
    const nombre=equipo.img+pos;
    if(!lienzo&&!sinMovimiento())carro.style.setProperty('--rodar',dist*29+'deg');
    if(lienzo&&lienzo.dataset.dibujo!==nombre)pintarSprite(lienzo,nombre);
    const etiqueta=$('.tableroRiel .via'+i+' b'),pct=Math.floor(dist)+' %';
    if(etiqueta.textContent!==pct)etiqueta.textContent=pct;
  }
}
function podioRieles(m,q){
  const id=m.gana?m.equipo:1-m.equipo,gana=equiposDe(q)[id];
  if(juguete(q))return `<div class="podioMQ via${id}">${miniJuguete(q,id)}<b>${gana.nombre}</b><small>Tu avance · ${Math.floor(m.metros)} %</small></div>`;
  if(q.tipo!=='rieles')return `<div class="podioMQ ganadorAnimal via${id}"><img src="${fuentesPNG[gana.img+'0']}" alt=""><b>${gana.nombre}</b><small>Tu avance · ${Math.floor(m.metros)} %</small></div>`;
  return `<div class="podioMQ"><img src="${fuentesPNG[gana.img]}" alt=""><b>${gana.nombre}</b><small>Tu avance · ${Math.floor(m.metros)} %</small></div>`;
}
