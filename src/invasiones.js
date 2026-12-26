/* Paisajes de las nuevas oleadas. Todo se dibuja en la partida local. */
function paisajeNuevo(tipo){
  const cielo=M.rango(75).map(i=>{
    const x=(i*183+21)%607,y=(i*53+6)%231;
    return `<circle cx="${x}" cy="${y}" r="${i%11?.96:2.1}" opacity="${.23+i%7*.11}"/>`;
  }).join('');
  const entorno={mutante:vertederoMQ,lobo:bosqueLunar,aranas:cavernaMQ,momia:valleDelSol,mezcla:portal,meteoritos:espacioExterior}[tipo]();
  return dibujo('600 350',`<g fill="#fff">${cielo}</g>${entorno}`,'paisaje').replace('<svg ','<svg preserveAspectRatio="none" ');
}
function bosqueLunar(){
  const pinos=(y,n,c,t)=>`<g fill="${c}">${M.rango(n).map(i=>{
    if(t>1&&i>0&&i<n-1)return '';
    const x=600*i/(n-1),s=(.51+(i*13)%9*.08)*t;
    return `<path transform="translate(${x} ${y+22*Math.sin(x/55)}) scale(${s})" d="M0 -151 -26 -88 -14 -93 -35 -51 -20 -56 -44 -8 -5 -15V8H5V-15L44 -8 20 -56 35 -51 14 -93 26 -88Z"/>`;
  }).join('')}</g>`;
  return `<defs><radialGradient id="resplandor"><stop stop-color="#fff"/><stop offset=".34" stop-color="#7ae4ff" stop-opacity=".45"/><stop offset="1" stop-color="#76d8ff" stop-opacity="0"/></radialGradient></defs>
  <circle cx="424" cy="81" r="147" fill="url(#resplandor)"/>
  <circle cx="424" cy="81" r="51" fill="#e4faff"/>
  <path fill="#b7e4fc" d="M384 49Q382 87 420 113Q443 128 470 104A51 51 0 0 1 384 49"/>
  <g fill="#bedff3" opacity=".58"><circle cx="409" cy="50" r="8"/><circle cx="398" cy="67" r="5"/><circle cx="453" cy="81" r="10"/><circle cx="432" cy="111" r="5"/></g>
  <g class="bruma" fill="#b2dfff" opacity=".31"><path d="M273 74q41-11 67-4 31-10 78 2L302 79Z M394 108q57-8 92-4 59-12 116 2L420 115Z M1 98q37-10 72-7 43-6 116 6L42 103Z"/></g>
  <path fill="#5252a3" d="M0 158 102 59 197 172 254 118 292 144 353 101 433 194 528 111 600 166V340H0"/>
  <path fill="#9dbbe0" opacity=".89" d="M58 102 102 59 149 115 111 91 104 99 98 88 68 113 73 98Z M314 128 353 101 395 150 359 126 344 135 349 119Z M214 157 254 118 277 136 259 130 237 152 240 140Z"/>
  <path fill="#313371" d="M0 142 92 197 209 162 316 218 516 140 600 171V330H0"/>
  ${pinos(261,28,'#202858',.64)}
  <path fill="#111a44" d="M0 208Q126 235 169 252Q322 308 600 197V350H0"/>
  ${pinos(313,16,'#101944',1)}
  <path fill="#1f3652" d="M0 279Q185 313 382 257Q511 259 600 283V350H0"/>
  <path fill="#485d85" d="M350 253Q230 275 311 296Q364 310 161 350H488Q456 295 334 284Q280 277 350 253"/>
  <path stroke="#101737" stroke-width="15" opacity=".36" d="M0 323L160 324M525 301L601 306"/>
  ${pinos(365,4,'#080f29',1.4)}
  <g class="luciernagas" fill="#b7fff6">${M.rango(22).map(i=>`<circle cx="${i*71%600}" cy="${175+i*67%155}" r="${i%2+1}"/>`).join('')}</g>`;
}
function valleDelSol(){
  const piramide=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="#ffd079" d="M0 0 140 172H-150Z"/>
    <path fill="#cb643e" d="M0 0 140 172H-27Z"/><path fill="#9f4238" d="M-4 29 18 22 0 0Z"/>
    <path stroke="#9c4a30" stroke-width="2" fill="none" opacity=".28" d="M-49 58H-9L42 52M-74 86H-13L62 76M-102 118H-19L87 107M-114 131H-21L94 117M-132 152H-24L114 141"/></g>`;
  const torre=`<path fill="#492439" d="M0 275 8 92 25 56 42 92 51 275Z"/><path fill="#853438" d="M28 94 25 56 42 92 51 275H33Z"/>
    <path stroke="#e47847" stroke-width="3" fill="none" d="M10 93H40M20 118a5 5 0 1 0 .01 0M20 130V154M12 138H28M11 166H28L14 178H27M13 190L20 200 27 190M15 217H25M14 226H26"/>`;
  return `<g fill="#ffdb81"><circle cx="221" cy="94" r="88" opacity=".22"/><circle cx="221" cy="94" r="69" opacity=".35"/><circle cx="221" cy="94" r="54" fill="#fff2b1"/></g>
  <path class="bruma" fill="#fff3b3" opacity=".46" d="M0 93Q116 78 303 95L90 101ZM255 54Q405 38 546 52L384 59Z"/>
  <path fill="#f28f4f" d="M0 160Q165 118 340 173Q454 156 600 111V350H0"/>
  ${piramide(171,107,.78)}${piramide(496,115,.84)}${piramide(352,48,1.2)}
  <path fill="#a6483d" d="M0 222 Q89 181 162 211T372 220Q527 167 600 211V350H0"/>
  <path fill="#ffbb5f" d="M0 198Q184 267 347 223T600 225V350H0"/>
  <g transform="translate(48 3)">${torre}</g><g transform="translate(552 3) scale(-1 1)">${torre}</g>
  <path fill="#c96445" d="M0 235Q80 228 161 271Q355 342 600 210V350H0"/>
  <path fill="#fc974a" d="M0 289Q310 341 600 204Q487 261 437 310L600 310V350H0"/>
  <path fill="#76313a" d="M0 247Q197 320 354 331Q516 261 600 263V350H0"/>
  <path fill="#462135" d="M0 302L45 295 42 282 84 291 82 306Q130 331 271 350H0ZM600 350H382L514 310 512 288 558 281 558 301 600 287Z"/>`;
}
function portal(){
  const columnas=[10,92,493,575].map((x,i)=>`<g transform="translate(${x} ${75+i%2*51})">
    <path fill="#271751" stroke="#713da1" stroke-width="3" d="M-17 250 -11 13 1 -21 12 12 18 250Z"/>
    <path fill="#99f4ed" d="M0 8 5 26 0 44 -5 26Z"/><path d="M-6 53H6M-8 66H8" stroke="#c69cff" stroke-width="4"/></g>`).join('');
  return `<defs><radialGradient id="umbral"><stop stop-color="#1e1341"/><stop offset=".69" stop-color="#7035c2"/><stop offset=".91" stop-color="#de5dff"/><stop offset="1" stop-color="#86eaff"/></radialGradient></defs>
    <circle cx="300" cy="173" r="157" fill="#bc4bff" opacity=".19"/><circle cx="300" cy="173" r="132" fill="url(#umbral)"/>
    <g stroke="#99f5ff" fill="none"><circle cx="300" cy="173" r="141" stroke-width="3"/>
      <circle class="anilloPortal" cx="300" cy="173" r="149" stroke-dasharray="31 10 8 10" stroke-width="7"/>
      <circle cx="300" cy="173" r="106" stroke-dasharray="3 11" stroke-width="4" opacity=".57"/></g>
    <g class="luciernagas" fill="#fff">${M.rango(13).map(i=>`<path transform="translate(${161+i*97%283} ${37+i*51%163}) scale(.66)" d="M0 -10 2 -2 9 0 2 2 0 10 -2 2 -9 0 -2 -2Z"/>`).join('')}</g>
    <path fill="#352464" d="M0 114L119 204 189 183 250 243 385 225 434 170 495 202 600 107V350H0"/>
    ${columnas}
    <path fill="#151635" d="M0 225H600V350H0Z"/>
    <g stroke="#6c4496" stroke-width="2.5" fill="none">${M.rango(10).map(i=>`<path d="M${96+i*44} 225L${-141+i*98} 350"/>`).join('')}
    <path d="M0 239H600M0 262H600M0 297H600M0 343H600"/></g>
    <path stroke="#de87ed" stroke-width="3" d="M54 225H546"/>`;
}
function espacioExterior(){
  const lineas=M.rango(50).map(i=>{
    const a=i*2.4,d=122+(i*83)%202,r=.36+(i%7)*.09;
    const x=d*Math.cos(a),y=.66*d*Math.sin(a);
    return `<line class="estela" style="animation-delay:-${i*.19}s;animation-duration:${2+r*2}s" x1="${300+x}" y1="${151+y}" x2="${300+1.04*x}" y2="${151+1.04*y}"/>`;
  }).join('');
  return `<defs><linearGradient id="planetoide" x2=".62" y2=".76"><stop stop-color="#8ef2f5"/><stop offset=".29" stop-color="#3675d8"/><stop offset="1" stop-color="#1d1d50"/></linearGradient></defs>
   <g transform="translate(443 84) rotate(-21)"><ellipse rx="73" ry="11" stroke="#929fff" stroke-width="4" fill="none"/><circle r="37" fill="url(#planetoide)"/><path d="M-72 0A72 11 0 0 0 72 0" fill="none" stroke="#b5d4ff" stroke-width="4"/></g>
   <g stroke="#b6ffff" stroke-width="2" stroke-linecap="round">${lineas}</g>`;
}


function situarMeteorito(el,z,n,u,t){
  const escala=u*(.42+.58*u);
  const x=n===1?50:n===2?[31,69][z.lugar]:[22,50,78][z.lugar];
  const deriva=sinMovimiento()?0:Math.sin(t*.94+z.indice*13)*(n===1?6:1.1);
  const y=n===1?42:n===2?[36,48][z.lugar]:[45,31,48][z.lugar];
  const clase=el.dataset.especie;
  // El panel solar es mucho más ancho que alto. Deja espacio para que se vea girar.
  const extra=clase==='chatarra'?(n===1?13:n===2?9:7)*(1-escala):0;
  const ancho=(n===1?26+62*escala:n===2?22+33*escala:17+23*escala)+extra;
  const tope=(n===1?126+234*escala:95+141*escala)+extra*4;
  el.style.width='min('+ancho+'%,'+tope+'px)';
  el.style.left=(x+deriva)+'%';el.style.top=(y+escala*5.5)+'%';
  el.style.zIndex=String(Math.floor(10*u));el.classList.toggle('peligro',u>.76);
  const giro=clase==='ovnis'?Math.sin(t*1.25+z.indice)*5:clase==='chatarra'?t*13+u*9:t*16+u*45;
  el.firstElementChild.style.rotate=(sinMovimiento()?0:(z.indice%2?-1:1)*giro)+'deg';
}
function reaccionNave(el,acierto){
  const zona=$('.zona');
  const r=zona.getBoundingClientRect(),p=el.getBoundingClientRect();
  const x=p.x+p.width/2-r.x,y=p.y+p.height/2-r.y;
  if(acierto){
    for(const origen of [.155,.845]){
      const dx=x-r.width*origen,dy=y-r.height*.83;
      const haz=document.createElement('i');
      haz.style.cssText=`left:${origen*100}%;width:${Math.hypot(dx,dy)}px;rotate:${Math.atan2(dy,dx)}rad`;
      $('.rayos').appendChild(haz);
      setTimeout(()=>haz.remove(),350);
    }
    premio(el,12);
  }else{
    animar($('.cabina'),[{translate:'0'},{translate:'-6px 3px'},{translate:'7px -2px'},{translate:'-3px 2px'},{translate:'0'}],365);
    animar(zona,[{boxShadow:'inset 0 0 65px 40px #ff3a57'},{boxShadow:'inset 0 0 0 0 transparent'}],680);
  }
}

function cavernaMQ(){
  const red=`<g stroke="#c0fdfc" fill="none" stroke-width="1.6">
    ${M.rango(7).map(i=>`<path transform="rotate(${i*15})" d="M0 0H230"/>`).join('')}
    ${[32,57,88,125,169,212].map(r=>`<path transform="scale(${r/100})" d="M100 0Q90 13 96.6 25.9Q84 36 86.6 50Q73 58 70.7 70.7Q58 73 50 86.6Q35 81 25.9 96.6Q12 89 0 100"/>`).join('')}</g>`;
  return `<path fill="#10162d" d="M0 0H600V230L540 184 506 76 406 63 372 84 316 34 190 38 144 65 92 60 20 229 0 246Z"/>
    <path fill="#33454e" d="M0 234L76 113 144 82 89 197 95 229ZM412 239L527 144 579 83 600 216Z"/>
    <path fill="#162a32" d="M0 230Q130 180 234 226T600 193V350H0Z"/>
    <path fill="#426348" d="M15 350L249 212H354L568 350Z"/>
    <path fill="#19342e" d="M143 350L286 212H320L374 350Z"/>
    <g opacity=".68">${red}</g><g transform="translate(600 0) scale(-.86 .9)" opacity=".64">${red}</g>
    <g fill="#cbff77" class="luciernagas">${M.rango(26).map(i=>`<circle cx="${(37+137*i)%600}" cy="${98+(i*71)%162}" r="${1+i%3}"/>`).join('')}</g>`;
}
function vertederoMQ(){
  const tanque=(x,y,escala)=>`<g transform="translate(${x} ${y}) scale(${escala})">
    <rect x="-25" y="-63" width="50" height="63" fill="#687342" stroke="#162c39" stroke-width="4"/>
    <path d="M-24 -54H24V-9H-24Z" fill="#f5ca43"/><path d="M-27 -62H27M-27 -7H27" stroke="#283644" stroke-width="6"/>
    <g transform="translate(0 -32)" fill="#25333a"><circle r="4"/>
    ${[0,120,240].map(a=>`<path d="M-9-15A18 18 0 0 1 9-15L3-5A6 6 0 0 0-3-5Z" transform="rotate(${a})"/>`).join('')}</g>
    <path d="M-24 -66Q-7 -72 4 -67T25 -65V-49Q23 -45 20 -49V-58Q16 -55 13 -58V-54Q8 -51 8 -61H-24Z" fill="#b9fa3f"/></g>`;
  return `<defs><linearGradient id="brumaResiduos" x2="0" y2="1"><stop stop-color="#173955"/><stop offset=".71" stop-color="#b4e592"/><stop offset="1" stop-color="#539e65"/></linearGradient></defs>
    <rect width="600" height="350" fill="url(#brumaResiduos)"/>
    <circle cx="297" cy="128" r="68" fill="#e6ffb1" opacity=".5"/>
    ${[41,181,415,522].map((x,i)=>`<g transform="translate(${x} ${i%2?46:10})">
      <path d="M15 53Q58 40 41 10T133-20" stroke="#c4e49b" stroke-width="29" fill="none" opacity=".24"/>
      <path d="M-17 206Q6 114 0 53H43Q35 118 63 206Z" fill="#386470"/>
      <path d="M-1 62H44M0 84H43" stroke="#e7d573" stroke-width="9"/></g>`).join('')}
    <path d="M0 174 87 146V174L156 147V179L236 148V205H368V173H480V136H600V314H0Z" fill="#224653"/>
    <path d="M0 191H240M408 196H600" stroke="#e1e881" stroke-width="8" stroke-dasharray="8 9"/>
    <path d="M0 222H600V350H0Z" fill="#285052"/><path d="M0 245Q99 222 196 255T382 260T600 268V350H0Z" fill="#518653"/>
    <path d="M0 313Q69 285 162 313T327 326T600 311V350H0Z" fill="#9edc43"/>
    ${tanque(50,262,1.13)}${tanque(103,244,.75)}${tanque(560,284,1.4)}${tanque(478,251,.85)}`;
}
