/* Cartas de la mesa. Posiciones de los palos en un naipe convencional. */
const puntosNaipe={
  1:[[50,50]],2:[[50,27],[50,73]],3:[[50,23],[50,50],[50,77]],
  4:[[32,26],[68,26],[32,74],[68,74]]
};
puntosNaipe[5]=puntosNaipe[4].concat([[50,50]]);
puntosNaipe[6]=puntosNaipe[4].concat([[32,50],[68,50]]);
puntosNaipe[7]=puntosNaipe[6].concat([[50,38]]);
puntosNaipe[8]=puntosNaipe[7].concat([[50,62]]);
puntosNaipe[9]=[21,40,60,79].flatMap(y=>[[32,y],[68,y]]).concat([[50,50]]);
puntosNaipe[10]=[20,40,60,80].flatMap(y=>[[31,y],[69,y]]).concat([[50,30],[50,70]]);
puntosNaipe[11]=puntosNaipe[10].concat([[50,50]]);
function naipe(n,palo,i,listo){
  const simbolo=['♥','♠','♦','♣'][palo];
  const indice=`<small>${n}<span>${simbolo}</span></small>`;
  const palos=puntosNaipe[n].map(([x,y])=>`<i style="left:${x}%;top:${y}%;rotate:${y>50?180:0}deg">${simbolo}</i>`).join('');
  return `<div class="cartaVuelo vuelo${i}">
    <div class="giroNaipe ${listo?'mostrada':''}">
      <div class="reversoNaipe"><b>✦</b></div>
      <div class="caraNaipe ${palo%2?'oscura':'roja'}">${indice}${indice}${palos}</div>
    </div>
  </div>`;
}
function panelBaraja(q,m){
  const mano=q.manos[m.i],lista=!!m.b;
  return `<div class="salonCartas">
    <p class="consigna">Ronda ${m.i+1} de ${q.rondas}</p>
    <div class="mesaCartas ${lista?'servidas':''}" aria-hidden="true">
      <div class="mazo"><div class="reversoNaipe"><b>✦</b></div></div>
      <span class="huecoNaipe vuelo0"></span><span class="huecoNaipe vuelo1"></span>
      <strong>×</strong>
      ${naipe(mano.a,mano.palos[0],0,lista)}${naipe(mano.b,mano.palos[1],1,lista)}
      <div class="marcaMesa">✦ &nbsp; M U L T I Q U E S T &nbsp; ✦</div>
    </div>
    <div class="factores" aria-live="polite"><b>${m.a||'?'}</b> × <b>${m.b||'?'}</b> = <strong>?</strong></div>
    ${lista?entrada(false,'Escribe el producto',s.borrador):boton('azar','Repartir cartas '+icono('seguir',18),'primario amplio accionar')}
    </div>`;
}
function repartir(q,m){
  if(m.b||pendiente)return;
  const mano=q.manos[m.i];
  const btn=$('.salonCartas .accionar');btn.disabled=true;btn.textContent='Repartiendo…';
  const pila=$('.mazo'),centro=pila.getBoundingClientRect();
  const cartas=document.querySelectorAll('.cartaVuelo');
  animar(pila,[{rotate:'0deg'},{rotate:'-7deg',scale:1.07},{rotate:'0deg'}],300);
  for(const [i,el] of cartas.entries()){
    const fin=el.getBoundingClientRect(),ang=i?6:-6;
    const dx=centro.left+centro.width/2-fin.left-fin.width/2,dy=centro.top+centro.height/2-fin.top-fin.height/2;
    const t=i*265+120;
    animar(el,[
      {opacity:1,transform:`translate(${dx}px,${dy}px) rotate(-9deg) scale(${centro.width/fin.width})`},
      {opacity:1,transform:`translate(${dx*.25}px,${dy*.62}px) rotate(${ang*3}deg) scale(1.04)`,offset:.62},
      {opacity:1,transform:`translate(0,0) rotate(${ang}deg) scale(1)`}
    ],590,t,'cubic-bezier(.18,.72,.35,1)');
    animar(el.firstElementChild,[{transform:'rotateY(0deg)'},{transform:'rotateY(94deg) scale(1.09)',offset:.48},
      {transform:'rotateY(185deg) scale(1.04)',offset:.84},{transform:'rotateY(180deg)'}],510,t+460,'ease-in-out');
  }
  despues(sinMovimiento()?100:1510,()=>{
    m.a=mano.a;m.b=mano.b;
    actualizarJuego();tocar();
    document.querySelectorAll('.caraNaipe').forEach(el=>premio(el,6));
  });
}
