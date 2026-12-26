/* Los cuatro colores comparten los mismos rectángulos del atlas original. */
const cuadrosPato=[
  [68,65,241,199],[327,65,246,199],[590,65,243,200],
  [92,309,190,222],[340,310,224,224],[600,310,212,224],
  [95,588,192,212],[327,588,242,212],[605,588,215,212],
  [65,839,228,224],[379,838,151,228]
];
function panelPatos(q,m){
  const ronda=1+Math.floor(m.i/q.porRonda),n=m.i%q.porRonda+1;
  return `<div class="patosVueloMQ">
    ${vidasMision(q,m,'Vuelos')}
    <div class="campoPato">
      <div class="rondaPato"><b>Ronda ${ronda} de ${q.meta/q.porRonda}</b><span>Pato ${n} de ${q.porRonda}</span><b class="tiempoPato"></b></div>
      <canvas width="800" height="398" aria-label="Pato en vuelo"></canvas>
      <div class="limitePato"><div></div></div>
    </div>
    <div class="tiroPato" aria-live="polite">${formulaCorta(q.retos[m.i])} = ?</div>
    ${entrada(false,'Resuelve antes de que escape',s.borrador,'Disparar')}
  </div>`;
}
function montarPatos(q,m){
  const c=$('.campoPato canvas');
  if(c)pintarVuelo(c,q,m);
}
function pintarVuelo(c,q,m,acierto=null,k=0){
  const ctx=c.getContext('2d'),p=q.bandada[m.i],atlas=sprites['pato'+p.color];
  const limite=M.plazoPato(q,m.i),u=Math.min(m.t/limite,1);
  const reducido=sinMovimiento();
  ctx.clearRect(0,0,800,398);
  const escape=acierto===false,caida=acierto===true;
  if(atlas){
    const t=reducido?0:m.t;
    const aleteo=[0,1,2,1][Math.floor((t+k*.74)*9)%4];
    const inclinado=u<.13||u>.87;
    const pose=caida?(k<.36?9:10):escape?6+aleteo:(inclinado?3:0)+aleteo;
    const [x,y,w,h]=cuadrosPato[pose],escala=158/Math.max(w,h);
    let cx=104+592*u,cy=201-p.altura*29+Math.sin(t*2.35)*18+Math.max(0,1-u/.13)*40-Math.max(0,u-.87)*312;
    if(escape)cy-=300*k;
    if(caida)cy+=Math.max(0,(k-.36)/.64)**2*332;
    ctx.save();ctx.translate(p.rumbo?800-cx:cx,cy);if(p.rumbo)ctx.scale(-1,1);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(atlas,x,y,w,h,-w*escala/2,-h*escala/2,w*escala,h*escala);
    if(caida&&k<.36){
      ctx.strokeStyle='#f08a1f';ctx.lineWidth=6;ctx.lineCap='round';
      for(let i=0;i<10;i++){
        ctx.rotate(Math.PI/5);ctx.beginPath();ctx.moveTo(80,0);ctx.lineTo(89+k*55,0);ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.fillStyle='#cf782e';ctx.fillRect(0,343,800,55);
  ctx.fillStyle='#eb9e3d';ctx.fillRect(0,353,800,9);
  ctx.fillStyle='#469447';ctx.fillRect(0,322,800,27);
  ctx.fillStyle='#8fce45';
  ctx.beginPath();ctx.moveTo(0,335);
  for(let i=0;i<82;i++) {ctx.lineTo(i*10+4,323-i*17%22);ctx.lineTo(i*10+10,325)}
  ctx.lineTo(800,335);ctx.fill();
  const reloj=$('.tiempoPato'),restante=Math.ceil((1-u)*limite*(s.repaso?1.6:1))+' s';
  if(reloj.textContent!==restante)reloj.textContent=restante;
  $('.limitePato div').style.transform='scaleX('+(1-u)+')';
}
function avanzarPatos(q,m,dt){
  const c=$('.campoPato canvas');
  if(!c||!sprites['pato'+q.bandada[m.i].color])return;
  m.t+=dt/(s.repaso?1.6:1);
  if(m.t>=M.plazoPato(q,m.i))return finDeVuelo(q,m,false);
  pintarVuelo(c,q,m);
}
function dispararPato(q,m,n){
  const p=q.retos[m.i];
  if(n!==M.producto(p)){
    anotarError(p);mensaje('¡Prueba otra vez antes de que escape!');guardar();return;
  }
  finDeVuelo(q,m,true);
}
function finDeVuelo(q,m,ok){
  const p=q.retos[m.i],c=$('.campoPato canvas');
  if(ok){m.bien++;golpeSonoro(160);tocar()}else{m.vidas--;anotarError(p)}
  $('#mensaje').textContent=ok?'¡Le diste!':'¡Se escapó! Pierdes una vida.';
  $('.tiroPato').textContent=formulaCorta(p)+' = '+M.producto(p);
  $('#respuesta').readOnly=true;$('#resolver button').disabled=true;
  const inicio=performance.now(),reducido=sinMovimiento();
  function animacion(){
    if(!c.isConnected)return;
    const k=reducido?0:Math.min(1,(performance.now()-inicio)/810);
    pintarVuelo(c,q,m,ok,k);
    if(!reducido&&k<1)requestAnimationFrame(animacion);
  }
  animacion();
  despues(ok?840:1360,()=>{
    m.i++;m.t=0;
    if(m.i<q.meta&&m.vidas>0)return actualizarJuego();
    const victoria=m.vidas>0;
    calificar(victoria,victoria?'¡Completaste las rondas!':'¡Te quedaste sin vidas!',false,
      `Acertaste ${m.bien} de ${m.i} vuelos.`);
  },true);
}
