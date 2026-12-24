/* El resultado se decide antes del despegue. Repetir el vuelo conserva
   los cálculos, la trayectoria y el marcador de la partida. */
function duracionVuelo(q,ok){return ok?4350:q.incidente==='explosion'?1650:3980}
function escenaLunar(q,ok){
  const fin=ok?'llegada':q.incidente;
  const quieto=sinMovimiento(),explota=fin==='explosion';
  const ruta=ok?'M86 191 C86 70 199 50 275 68 S386 112 416 99':
    explota?'M86 191 Q86 130 128 101':'M86 191 C86 50 270 24 320 118 S381 272 540 320';
  const ms=duracionVuelo(q,ok);
  const giro=ok?'0;12;77;102;104;-80;-96':explota?'0;0;5;14;22;36;45':'0;15;86;147;182;113;97';
  const rotar=quieto?'':`<animateTransform attributeName="transform" type="rotate" values="${giro}" dur="${ms}ms" fill="freeze"/>`;
  const traslado=quieto?'':`<animateMotion path="${ruta}" dur="${ms}ms" keyTimes="0;0.21;0.7;1" keyPoints="0;0.09;0.79;1" calcMode="spline" keySplines=".32 0 .66 .43;.31 .13 .63 .88;.35 .6 .58 1" fill="freeze"/>`;
  const finAnim=(atr,x,y,dur=180,desde=ms)=>quieto?'':`<animate attributeName="${atr}" from="${x}" to="${y}" begin="${desde}ms" dur="${dur}ms" fill="freeze"/>`;
  const estallido=explota?`<g transform="translate(128 101)">
    ${M.rango(18).map(i=>`<g transform="rotate(${i*20})">
      <path d="M0 -8 L-2 -21 2 -38 Z" fill="${i%3?'#ffe067':'#ff7252'}" opacity="${quieto?.8:0}">
        ${finAnim('opacity',1,.7,660)}${quieto?'':`<animateTransform attributeName="transform" type="translate" from="0 0" to="0 -${14+(i*23)%41}" begin="${ms}ms" dur="510ms" fill="freeze"/>`}
      </path></g>`).join('')}
    <circle fill="none" stroke="#fff4a1" stroke-width="4" r="${quieto?43:0}">${finAnim('r',0,93,680)}${finAnim('opacity',1,0,685)}</circle>
    <circle r="${quieto?36:0}" fill="url(#explotaMQ)">${finAnim('r',0,58,145)}${finAnim('r',58,32,480,ms+148)}</circle>
  </g>`:'';
  const estrellas=M.rango(105).map(i=>`<circle cx="${(i*83+17)%590}" cy="${(i*i*23+i*19+27)%253}" r="${i%7?.78:1.7}" opacity="${.32+i%4*.18}"/>`).join('');
  const capsula=`<g class="vehiculoLunar" ${quieto?'transform="translate(416 99)"':''} opacity="${quieto&&!ok?0:1}">${traslado}
    ${explota?finAnim('opacity',1,0,70):''}
    <g ${quieto?'transform="rotate(-96)"':''}>${rotar}
    <g opacity="${quieto?0:1}">${finAnim('opacity',1,0,220,ms-160)}
      <path d="M-6 18 Q-10 28 0 43 Q10 28 6 18" fill="#fe6747"/><path d="M-4 18Q-6 24 0 36Q6 24 4 18" fill="#fff470"/>
    </g>
    <path d="M-7 11H7L9 21H-9Z" fill="#67809e"/>
    <path d="M-8 -4 Q-19 3 -18 19L-6 14H6L18 19Q19 3 8 -4" fill="#fe525c"/>
    <path d="M-9 14Q-15 -8 0 -26Q15 -8 9 14Z" fill="#f3f9ff"/>
    <path d="M0 -25 Q12 -3 3 14H9Q15 -8 0 -25" fill="#b6c4f1"/>
    <path d="M-7 -15Q-3 -24 0 -26Q5 -21 7 -15" fill="#ff5260"/>
    <circle r="5.5" cy="-3" fill="#264576"/><circle r="3.6" cy="-3" fill="#50dcff"/>
    <path d="M-10 8H10" stroke="#f3495f" stroke-width="3"/>
    </g></g>`;
  const SVG=dibujo('590 258',`<defs>
    <linearGradient id="vaciodoc" x2=".84" y2="1"><stop stop-color="#060c28"/><stop offset="1" stop-color="#343069"/></linearGradient>
    <radialGradient id="tierradoc" cx=".34" cy=".08" r=".84"><stop stop-color="#25a9dc"/><stop offset="1" stop-color="#07518a"/></radialGradient>
    <radialGradient id="lunadoc" cx=".36" cy=".38"><stop stop-color="#fffbe7"/><stop offset=".9" stop-color="#d7dbf2"/><stop offset="1" stop-color="#a0abd1"/></radialGradient>
    <radialGradient id="explotaMQ"><stop stop-color="white"/><stop offset=".33" stop-color="#fff073"/><stop offset=".76" stop-color="#ff743a"/><stop offset="1" stop-color="#ff3820" stop-opacity="0"/></radialGradient>
    <clipPath id="relieveMQ"><circle cx="56" cy="472" r="260"/></clipPath></defs>
    <path fill="url(#vaciodoc)" d="M0 0H590V258H0Z"/><g fill="#fff">${estrellas}</g>
    <path d="M-10 171Q155 138 274 278H-10Z" fill="#227fc4" opacity=".19"/>
    <circle cx="56" cy="472" r="268" fill="#0878b1" stroke="#57c9eb" stroke-width="10" opacity=".4"/>
    <circle cx="56" cy="472" r="260" fill="url(#tierradoc)" stroke="#b0f9ff" stroke-width="5"/>
    <g clip-path="url(#relieveMQ)"><path fill="#5aceac" d="M-5 201 132 207 79 229 45 232 37 255 -10 242ZM127 230 190 220 257 272 142 266 134 248 106 239Z"/>
     <path d="M-10 234Q20 225 54 227 M62 244Q92 238 119 251M151 240Q193 243 227 261" fill="none" stroke="#d3f7f5" stroke-width="6" stroke-linecap="round" opacity=".69"/></g>
    <g transform="translate(499 93)"><circle r="67" fill="#bbdcff" opacity=".14"/><circle r="62" fill="url(#lunadoc)"/>
      <g fill="#8899bb" opacity=".48"><ellipse cx="-25" cy="-21" rx="15" ry="12"/><circle cx="0" cy="27" r="17"/><circle cx="27" cy="-21" r="10"/><circle cx="-35" cy="9" r="6"/><circle cx="41" cy="13" r="7"/><ellipse cy="-47" rx="9" ry="4"/></g>
    </g><path d="M86 191 C86 70 199 50 275 68 S386 112 416 99" stroke="#a8e4f9" stroke-opacity=".48" stroke-width="2" stroke-dasharray="3 8" fill="none"/>
    <path d="${ruta}" stroke="${ok?'#74ffd8':'#ff9595'}" stroke-width="3" stroke-dasharray="5 6" fill="none" opacity="${quieto?1:0}">${finAnim('opacity',0,.82,400)}</path>
    <g font-family="Nunito,sans-serif" fill="#fff" font-size="18"><text x="14" y="195">Tierra</text><text x="477" y="180">Luna</text></g>
    ${capsula}${estallido}`,'espacioMQ '+(explota?'estallidoMQ':ok?'llegadaMQ':'sinRumbo'));
  return `<div class="vueloMQ" style="--vuelo:${ms}ms">
    ${SVG}<span class="telemetria">${ok?'ALUNIZAJE':explota?'EXPLOSIÓN':'SEÑAL PERDIDA'}</span>
    ${quieto?'':boton('repetirVuelo',icono('repetir',17)+' Repetir vuelo','verVuelo')}
    </div>`;
}
function repetirVuelo(){
  const zona=$('.conVuelo');
  if(zona)zona.outerHTML=cierreInformes(actual(),s.m);
}
