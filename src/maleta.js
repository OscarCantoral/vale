/* La maleta comparte el reloj de la partida, incluso al pausar o volver a abrir. */
function relojMaleta(){
  const reloj=$('.contadorMQ');if(!reloj)return;
  reloj.textContent=s.repaso?'– – : – –':tiempo(Math.ceil(s.ms/1000)).padStart(5,'0');
  reloj.classList.toggle('alertaMQ',!s.repaso&&s.ms<=10000);
}
function cableMQ(n,i){
  const colores=['#ff5355','#4eb5ff','#ffce36','#47db91'];
  return boton('cortarMQ',`<span class="borneMQ"></span>
    <span class="mitadMQ"></span><b>${n}</b><span class="mitadMQ"></span>
    <span class="borneMQ"></span>`,'cableMQ',i,`style="--cable:${colores[i]}" aria-label="Cortar el cable ${n}"`);
}
function panelMaleta(q,m){
  const p=q.retos[m.i];
  return `<p class="consigna">Toca el cable con el resultado correcto.</p>
   <div class="estucheMQ">
    <div class="asaMQ"></div>
    <div class="maletaMQ">
      <i class="cierreMQ"></i><i class="cierreMQ"></i>
      <div class="superiorMQ">
        <div class="pantallaMQ"><small>${s.repaso?'REPASO':'TIEMPO'}</small><output class="contadorMQ"></output></div>
        <div class="calculoMaleta"><small>CORTE ${m.i+1} DE ${q.meta}</small><b>${formulaCorta(p)}</b></div>
      </div>
      <div class="testigosMQ">${M.rango(q.meta).map(i=>`<i class="${i<m.i?'ledOk':''}"></i>`).join('')}</div>
      <div class="cablesMQ">${p.cables.map(cableMQ).join('')}</div>
      <div class="avisoMaleta" role="status">${m.ultima||'Elige un cable'}</div>
    </div>
    <div class="estallidoMQ" aria-hidden="true"></div>
   </div>`;
}
function cortarCable(q,m,i){
  const p=q.retos[m.i];
  if(!p||!Number.isInteger(i)||i<0||i>=p.cables.length)return;
  const acierto=p.cables[i]===M.producto(p);
  const cable=$('[data-accion="cortarMQ"][data-valor="'+i+'"]');
  cable.classList.add('partidoMQ');
  $('.cablesMQ').inert=true;
  if(!acierto){m.elegido=p.cables[i];return finMaleta(q,m,false,false)}
  $('.testigosMQ i:not(.ledOk)').classList.add('ledOk');
  m.i++;m.bien++;tocar();
  if(m.i===q.meta)return finMaleta(q,m,true,false);
  m.ultima='✓ '+M.formula(p);
  $('.avisoMaleta').textContent=m.ultima;
  despues(550,actualizarJuego);
}
function finMaleta(q,m,ok,tiempoAgotado){
  const estuche=$('.estucheMQ'),texto=$('.avisoMaleta');
  $('.cablesMQ').inert=true;
  estuche.classList.add(ok?'aSalvoMQ':'explotaMQ');
  texto.textContent=ok?'✓ RELOJ DETENIDO':tiempoAgotado?'TIEMPO AGOTADO':'¡CABLE INCORRECTO!';
  const detalle=ok?'Completaste los '+q.meta+' cortes.'+(s.repaso?'':' Quedaban '+$('.contadorMQ').textContent+'.'):
    (tiempoAgotado?'Faltó resolver esta operación.':'Elegiste el '+m.elegido+'.')+' '+M.formula(q.retos[m.i]);
  if(ok){
    premio($('.pantallaMQ'),24);
    golpeSonoro(765,.06);
  }else{
    tocar(false);golpeSonoro(76,.17);
    $('.estallidoMQ').innerHTML=`<span>¡BUM!</span>${M.rango(18).map(i=>
      `<i style="--grados:${i*20}deg;--tam:${i%3+1};--tiempo:${.5+i%5*.15}s"></i>`).join('')}`;
  }
  // Mantén visible el reloj detenido también si se han reducido las animaciones.
  despues(ok?2300:1380,()=>calificar(ok,ok?'¡Felicidades! ¡Bomba desactivada!':'¡Explotó la maleta!',tiempoAgotado,detalle),ok);
}
