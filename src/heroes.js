/* Duelo de héroes. El estado de la partida solo contiene números y texto.
   Los puntos de apoyo se miden en los PNG originales, antes de reflejar al rival.
   pie = [x central de apoyo, línea del suelo], punta = extremo de la patada,
   bloqueo = distancia desde el pie hasta la defensa. */
const combatientes=[
  {id:'batman',   pie:[[49,128],[88,124],[48,121],[42,109],[60,124]],punta:[183,47],bloqueo:9, cara:[33,0,43],escala:1.05},
  {id:'superman', pie:[[53,138],[33,124],[34,135],[46,121],[55,152]],punta:[152,60],bloqueo:24,cara:[31,0,47],escala:1},
  {id:'spiderman',pie:[[54,97],[42,93],[45,100],[46,114],[33,114]],punta:[143,30],bloqueo:44,cara:[73,37,32],escala:1.1},
  {id:'hulk',     pie:[[53,118],[87,137],[51,125],[54,132],[79,169]],punta:[192,61],bloqueo:26,cara:[65,0,52],escala:1.02}
];
const posesDuelo=['01Reposo','02Patada','03Defensa','04Derrota','05Victoria'];
const arteDuelo=[];
let arteListo;
function cargarHeroes(){
  if(arteListo)return arteListo;
  function imagen(nombre){
    const img=new Image();
    img.src=fuentesPNG[nombre];
    return img;
  }
  for(const h of combatientes)arteDuelo.push(posesDuelo.map(p=>imagen(h.id+p)));
  const fondo=imagen('azotea');
  arteListo=Promise.all([...arteDuelo.flat(),fondo].map(img=>img.decode())).then(()=>{
    // Una sola textura del tamaño de la escena para todas las rondas.
    const base=document.createElement('canvas');
    base.width=480;base.height=216;
    const ctx=base.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(fondo,0,0,480,216);
    return base;
  });
  return arteListo;
}
function emblemaDuelo(){
  return `<svg class="selloVS" viewBox="0 0 48 44" width="40" height="38" aria-hidden="true">
   <path fill="#231858" d="M1 6h23L30 0l-1 8h18l-4 27H24l-8 9 2-9H1Z"/>
   <path fill="#26ccec" d="M3 9h22L14 32H3Z"/><path fill="#ff5676" d="M31 11h13l-4 21H22Z"/>
   <path fill="#ffdb3c" d="M30 3 14 23h8l-5 18 17-23h-8Z"/>
   <text x="22" y="29" text-anchor="middle" font-size="21" font-family="Arial,sans-serif" font-weight="1000" font-style="italic" fill="white" stroke="#241747" stroke-width="3" paint-order="stroke">VS</text></svg>`;
}
function seleccionHeroes(q,f){
  return `<div class="seleccionDuelo">
    <div class="tituloDuelo">${emblemaDuelo()}<h1>${f.nombre}</h1></div>
    <div class="infoDuelo"><span>${f.cuenta}</span><span>${icono('reloj',16)} ${Math.ceil(plazoDuelo(q))} s por operación</span></div>
    <p>${q.cuota===2?'Resuelve dos multiplicaciones seguidas para dar una patada.':'Resuelve una multiplicación para dar una patada.'} ${f.reglas}</p>
    <h2>Elige a tu héroe</h2>
    <div class="plantelDuelo">${M.luchadores.map((nombre,i)=>boton('empezarJuego',
      `<span class="arteHeroe"><canvas width="205" height="182" aria-hidden="true" data-heroebase="${i}"></canvas></span>
       <span class="nombreHeroe">${nombre} ${icono('seguir',15)}</span>`,
      'fichaHeroe colorHeroe'+i,i,`aria-label="Jugar con ${nombre}"`)).join('')}</div>
    ${q.meta>1?'<small>Enfréntate a un rival a la vez. Recuperas toda tu energía en cada duelo.</small>':''}
  </div>`;
}
function panelHeroes(q,m){
  const pase=m.estadoDuelo==='pase';
  return `<div class="zonaHeroes">
    <div class="cuentaDuelos"><b>Duelo ${m.duelo+1} de ${q.meta}</b>
      <div>${m.rivales.map((r,j)=>`<span class="turnoDuelo ${j<m.duelo||j===m.duelo&&pase?'superado':j===m.duelo?'enCurso':''}" aria-label="${M.luchadores[r]}">${j<m.duelo||j===m.duelo&&pase?'✓':j+1}</span>`).join('')}</div>
    </div>
    ${escenarioHeroes(q,m)}
    ${pase?`<div class="paseDuelo"><h2>¡Venciste a ${M.luchadores[m.rivales[m.duelo]]}!</h2>
      ${boton('otroRival','Luchar con '+M.luchadores[m.rivales[m.duelo+1]]+' '+icono('seguir',18),'primario')}</div>`:
      entrada(false,formulaCorta(q.retos[m.i])+' =',s.borrador,q.cuota===2&&!m.primera?'Seguir':'Patear')}
  </div>`;
}
function mensajeDuelo(ultimo,anterior=false){
  if(!ultimo)return 'Gana quien conecte seis patadas.';
  if(anterior)return (ultimo.acierto?'Anterior · ':'Repasa · ')+M.formula(ultimo.par);
  return (ultimo.acierto?'¡Acierto!':ultimo.agotado?'¡Tiempo!':'¡Fallaste!')+'  '+M.formula(ultimo.par);
}
function estadoAtaque(q,m){
  if(m.primera)return `<strong>✓ ${M.formula(m.primera)}</strong> · 2 de 2`;
  if(q.cuota===2&&m.estadoDuelo==='pelea'){
    const anterior=m.ultimoGolpe;
    return anterior?`${anterior.acierto?'✓':'Repasa'} ${M.formula(anterior.par)} · 1 de 2`:'Primera operación · 1 de 2';
  }
  return mensajeDuelo(m.ultimoGolpe,m.estadoDuelo==='pelea');
}
function energiaHeroe(q,id,energia,cpu){
  return `<div class="barraHeroe ${cpu?'cpuHeroe':'jugadorHeroe'}" aria-label="${cpu?'Rival':'Tú'}, ${M.luchadores[id]}, energía ${energia} de ${q.resistencia}">
    <canvas class="colorHeroe${id}" width="50" height="50" data-cara="${id}" aria-hidden="true"></canvas>
    <div><b><small>${cpu?'CPU':'TÚ'}</small> ${M.luchadores[id]}</b>
      <div class="energiaHeroe">${M.rango(q.resistencia).map(i=>`<i class="${i<energia?'cargado':''}"></i>`).join('')}</div>
    </div></div>`;
}
function escenarioHeroes(q,m){
  const r=m.rivales[m.duelo];
  return `<div class="arenaDuelo">
    <div class="hudDuelo">${energiaHeroe(q,m.heroe,m.energia,false)}
      <b class="relojDuelo">${m.estadoDuelo==='pelea'?Math.ceil(plazoDuelo(q)-m.t):'KO'}</b>
      ${energiaHeroe(q,r,m.energiaRival,true)}</div>
    <canvas class="azoteaDuelo" width="480" height="216" role="img" aria-label="${M.luchadores[m.heroe]} contra ${M.luchadores[r]}"></canvas>
    <div class="plazoDuelo"><i></i></div>
    <div class="avisoDuelo ${m.primera?'bienDuelo':m.ultimoGolpe?(m.ultimoGolpe.acierto?'bienDuelo':'malDuelo'):''}" role="status">${estadoAtaque(q,m)}</div>
  </div>`;
}
function montarHeroes(q,m){
  const panel=$('.panel');
  const area=panel.querySelector('.seleccionDuelo,.arenaDuelo');
  if(!area)return;
  cargarHeroes().then(fondo=>{
    if(!area.isConnected)return;
    for(const c of area.querySelectorAll('[data-heroebase]')){
      const i=Number(c.dataset.heroebase),ctx=c.getContext('2d');
      const pintar=pose=>{
        const img=arteDuelo[i][pose],escala=Math.min(193/img.width,163/img.height,1.49);
        ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,c.width,c.height);
        ctx.drawImage(img,Math.round((205-img.width*escala)/2),Math.round(176-img.height*escala),Math.round(img.width*escala),Math.round(img.height*escala));
      };
      pintar(0);
      const btn=c.closest('button');
      for(const e of ['pointerenter','focus'])btn.addEventListener(e,()=>{if(!sinMovimiento())pintar(4)});
      for(const e of ['pointerleave','blur'])btn.addEventListener(e,()=>pintar(0));
    }
    const lienzo=area.querySelector('.azoteaDuelo');
    if(!lienzo)return;
    for(const c of area.querySelectorAll('[data-cara]')){
      const i=Number(c.dataset.cara),[x,y,w]=combatientes[i].cara;
      const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.drawImage(arteDuelo[i][0],x,y,w,w,0,0,c.width,c.height);
    }
    lienzo.fondo=fondo;
    if(m.estadoDuelo==='pelea')relojDuelo(q,m);
    pintarDuelo(lienzo,m);
  });
}
const plazoDuelo=q=>q.plazo*(s.repaso?1.6:1);
function relojDuelo(q,m){
  const falta=Math.max(0,plazoDuelo(q)-m.t),t=$('.relojDuelo'),n=String(Math.ceil(falta));
  if(t.textContent!==n)t.textContent=n;
  t.classList.toggle('apuroDuelo',falta<=3);
  $('.plazoDuelo i').style.transform='scaleX('+falta/plazoDuelo(q)+')';
}
function avanzarDuelo(q,m,dt){
  if(m.estadoDuelo!=='pelea')return;
  const c=$('.azoteaDuelo');
  if(!c?.fondo)return;
  m.t+=dt;
  relojDuelo(q,m);
  if(m.t>=plazoDuelo(q))return lanzarPatada(q,m,null);
  if(!sinMovimiento()&&Math.floor(m.t*16)!==Math.floor((m.t-dt)*16))pintarDuelo(c,m);
}
function lanzarPatada(q,m,n){
  const c=$('.azoteaDuelo');
  if(!c?.fondo||pendiente)return;
  const golpe=M.patada(q,m,n);
  if(!golpe)return;
  if(golpe.parcial){
    // La primera respuesta se guarda en la partida sin mover ninguna barra.
    tocar();actualizarJuego();return;
  }
  const {acierto,par}=golpe;
  const form=$('#resolver');
  form.inert=true;
  $('#mensaje').textContent='';
  const aviso=$('.avisoDuelo');
  aviso.className='avisoDuelo '+(acierto?'bienDuelo':'malDuelo');
  aviso.textContent=golpe.primera?
    '✓ '+M.formula(golpe.primera)+'  ·  '+(acierto?'✓ ':golpe.agotado?'Tiempo  ':'✕ ')+M.formula(par):mensajeDuelo(golpe);
  const inicio=performance.now(),duracion=acierto?940:1450;
  let impacto=false;
  function animarGolpe(){
    if(!c.isConnected)return;
    const u=Math.min(1,(performance.now()-inicio)/900);
    const fase=sinMovimiento() ? .43 : u;
    if(fase>=.34&&!impacto){
      impacto=true;
      const lado=$(acierto?'.cpuHeroe':'.jugadorHeroe');
      const hp=acierto?m.energiaRival:m.energia;
      lado.querySelectorAll('i')[hp].classList.remove('cargado');
      lado.classList.add('recibeDuelo');
      golpeSonoro(115,.12);
    }
    pintarDuelo(c,m,fase);
    if(u<1&&!sinMovimiento())requestAnimationFrame(animarGolpe);
  }
  if(acierto)tocar();else anotarError(par);
  animarGolpe();
  despues(duracion,()=>{
    if(m.estadoDuelo==='pelea'||m.estadoDuelo==='pase')return actualizarJuego();
    const ok=m.estadoDuelo==='victoria',ganados=m.duelo+Number(ok);
    const rival=M.luchadores[m.rivales[m.duelo]];
    const titulo=ok?'¡Victoria de '+M.luchadores[m.heroe]+'!':'Ganó '+rival;
    const balance=q.meta>1?`Ganaste ${ganados} de ${q.meta} duelos. `:'';
    calificar(ok,titulo,false,balance+`Acertaste ${m.bien} de ${m.i} multiplicaciones.`);
  },true);
}

/* Escena a resolución fija. Los dos lados comparten la misma coreografía.
   La posición del impacto depende de la punta del pie y de la defensa opuesta. */
function dibujarCombatiente(ctx,i,lado,x,pose,altura=0,flexion=0){
  const h=combatientes[i],img=arteDuelo[i][pose],[px,py]=h.pie[pose];
  const sy=h.escala-flexion/py;
  ctx.save();
  ctx.translate(Math.round(x),189);ctx.scale(lado,1);
  ctx.beginPath();ctx.ellipse(0,0,pose===1?33:i===3?63:52,7,0,0,Math.PI*2);
  ctx.fillStyle='#10072999';ctx.fill();
  ctx.shadowColor='#110328bd';ctx.shadowBlur=2;
  ctx.drawImage(img,-Math.round(px*h.escala),-Math.round(py*sy+altura),
    Math.round(img.width*h.escala),Math.round(img.height*sy));
  ctx.restore();
}
function chispaDuelo(ctx,x,y,t){
  if(t<0||t>1)return;
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  ctx.globalAlpha=Math.min(1,2*(1-t));
  for(let k=0;k<15;k++){
    ctx.rotate(2*Math.PI/15);
    ctx.fillStyle=k%2?'#fff8d3':'#ffbf27';
    ctx.fillRect(12+t*(38+(k*23)%36),0,Math.max(2,(1-t)*14),k%2?2:3);
  }
  const radio=(1-t)**1.5;
  for(const [color,r] of [['#ff521e',50],['#ffdb39',40],['#ffffed',30]]){
    ctx.beginPath();ctx.fillStyle=color;
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12,d=radio*r*(k%2?.33:k%3?.74:1.12);
      ctx.lineTo(Math.round(Math.cos(a)*d),Math.round(Math.sin(a)*d));
    }
    ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
function pintarDuelo(c,m,u=null){
  const ctx=c.getContext('2d'),izq=m.heroe,der=m.rivales[m.duelo];
  const reducido=sinMovimiento(),final=m.estadoDuelo!=='pelea';
  ctx.imageSmoothingEnabled=false;ctx.drawImage(c.fondo,0,0);
  const x1=119,x2=480-x1;
  if(u===null){
    const perder=m.estadoDuelo==='derrota';
    const pulso=f=>final||reducido?0:Math.round(1.6+1.6*Math.cos(m.t*4.7+f));
    dibujarCombatiente(ctx,izq,1,x1,final?(perder?3:4):0,0,pulso(0));
    dibujarCombatiente(ctx,der,-1,x2,final?(perder?4:3):0,0,pulso(2));
    return;
  }
  const yo=m.ultimoGolpe.acierto,lado=yo?1:-1;
  const atacante=yo?izq:der,defensa=yo?der:izq;
  const a=combatientes[atacante],b=combatientes[defensa];
  const [punta,alto]=a.punta,[pivote,base]=a.pie[1];
  const origen=yo?x1:x2,opuesto=yo?x2:x1;
  const contacto=opuesto-lado*(b.bloqueo*b.escala-4);
  const destino=contacto-lado*(punta-pivote)*a.escala;
  const tramo=(i,f)=>Math.min(1,Math.max(0,(u-i)/(f-i)));
  const curva=n=>n*n*(3-2*n);
  const salto=Math.sin(tramo(.10,.39)*Math.PI)*7;
  const impulso=curva(tramo(.1,.36))-curva(tramo(.58,.91));
  const anticipar=curva(tramo(0,.09))-curva(tramo(.09,.16));
  const x=origen+(destino-origen)*impulso-lado*anticipar*9;
  const empuje=(1-(1-tramo(.38,.59))**3)*(1-curva(tramo(.6,.96)));
  const fuerza=final?29:17;
  const yGolpe=189-(base-alto)*a.escala;
  const pieExtendido=u>=.21&&u<.67;
  if(u>.14&&u<.4&&!reducido){
    ctx.save();
    ctx.translate(x,0);ctx.scale(lado,1);ctx.fillStyle=yo?'#68eaffb5':'#ffba72b5';
    for(let k=0;k<6;k++)ctx.fillRect(-82-k*5,86+k*16,40+(k*13)%40,2);
    ctx.restore();
  }
  dibujarCombatiente(ctx,defensa,-lado,opuesto+lado*empuje*fuerza,
    u<.16?0:u<.77?2:final?3:0,Math.sin(tramo(.39,.7)*Math.PI)*8);
  dibujarCombatiente(ctx,atacante,lado,x,pieExtendido?1:u>=.84&&final?4:0,salto,anticipar*6);
  if(u>=.34)chispaDuelo(ctx,contacto,yGolpe,tramo(.34,.69));
}
