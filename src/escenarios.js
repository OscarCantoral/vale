/* Ventana de cada pose dentro del PNG. Las tres del bateador comparten
   origen para que el pie delantero permanezca plantado durante el golpe. */
const encuadres={
  ...Object.fromEntries([0,1,2,3].map(i=>['tortuga'+i,[.096,.13,.807,.758]])),
  balon:[.252,.252,.496,.496],listo:[.052,.21,.896,.726],centro:[.052,.21,.896,.726],
  caeDer:[.027,.335,.946,.44],caeIzq:[.027,.335,.946,.44],
  guardaDer:[.027,.27,.946,.555],guardaIzq:[.027,.27,.946,.555]
};
function fondoInvasion(t){
  const estrellas=M.rango(73).map(i=>`<circle cx="${i*163%600}" cy="${i*73%194}" r="${i%9===0?1.85:.95}" fill="#fff" opacity="${.36+(i%5)*.15}"/>`).join('');
  const alien=t==='alien';
  const lunar=`<g transform="translate(454 71) rotate(-21)">
    <ellipse rx="88" ry="17" fill="none" stroke="#65ecda" stroke-width="6"/>
    <circle r="46" fill="#3cd3b2"/><path d="M-45 0Q0 8 45 0M-39 24Q0 31 39 24M-42 -19Q0 -10 42 -19" fill="none" stroke="#34aaa2" stroke-width="8"/>
    <path d="M-88 0A88 17 0 0 0 88 0" fill="none" stroke="#adebff" stroke-width="6"/></g>
    <g fill="#8585eb" stroke="#c8d3ff" stroke-width="3" class="platillo"><path d="M65 85Q93 33 121 85Z" fill="#73eada"/>
    <ellipse cx="93" cy="88" rx="54" ry="10"/>${M.rango(5).map(i=>`<circle cx="${54+i*19}" cy="88" r="2.5"/>`).join('')}</g>
    <path fill="#423a80" d="M0 233 92 168 124 221 174 184 312 268 439 202 505 230 600 153V350H0"/>
    <path fill="#28235c" d="M0 201 35 221 51 302 114 248 234 267 382 280 510 233 551 265 600 234V350H0"/>
    <path fill="#313974" d="M0 277Q300 221 600 277V350H0"/>
    <path fill="#101c43" d="M0 310Q300 272 600 310V350H0"/>
    <path fill="none" stroke="#4ee2d7" stroke-width="3" d="M0 317Q300 279 600 317M100 351L174 304M500 351L426 304"/>`;
  const castillo=`<circle cx="425" cy="76" r="62" fill="#ffbd84" opacity=".15"/><circle cx="425" cy="76" r="49" fill="#ffcf94"/>
    <g fill="#291537" class="bandada">${[0,1,2,3].map((i)=>`<path transform="translate(${299+i*39} ${55+i%2*22}) scale(.8)" d="M0 0Q8 -6 19 3L22 -2 25 3Q36 -6 44 0Q37 0 35 8Q28 4 22 14Q16 4 9 8Q7 0 0 0"/>`).join('')}</g>
    <path fill="#422242" d="M0 199 Q91 125 180 203T399 211Q491 172 600 215V350H0"/>
    <g fill="#251533">${[55,111,165,460,518,573].map((x,i)=>`<g transform="translate(${x} ${i%3*38+48})">
      <path d="M-20 280V70H-28L0 0L28 70H20V280Z"/><path fill="#f78662" d="M-6 98q6-22 12 0v25h-12Z"/></g>`).join('')}</g>
    <path fill="#170e27" d="M0 236Q126 188 246 267T600 211V350H0"/>
    <g fill="#0d0b21">${[0,30,72,155,482,518,572,606].map((x,i)=>`<path transform="translate(${x} ${i%3*23+155})" d="M0 0L-24 80H-14L-36 121H-18L-49 170H49L18 121H36L14 80H24Z"/>`).join('')}</g><path fill="#0d0b21" d="M0 278 Q330 348 600 279V350H0"/>`;
  return dibujo('600 350',estrellas+(alien?lunar:castillo),'paisaje').replace('<svg ','<svg preserveAspectRatio="none" ');
}
