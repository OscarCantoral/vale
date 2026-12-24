/* Maniquí del mostrador. El mismo inventario alimenta la boleta. */
function prenda(item){
  const color=['#20aeaa','#7350c8','#4477b1','#ee5e84','#6c4da9','#ee8446','#3a87c3','#e05274','#249776','#d6659a','#9a6556','#ea4059','#645fbd','#348a94','#cc8226'][item];
  const basica='M34 24 17 34 7 54 24 64 31 52 29 94H81L79 52 86 64 103 54 93 34 76 24 66 21Q56 39 44 21Z';
  const manga='M34 24 18 34 6 83 21 88 32 56 29 95H81L78 56 89 88 104 83 92 34 76 24 66 21Q56 39 44 21Z';
  const siluetas=[
    basica,manga,'M32 18H78L87 99H62L55 50 48 99H23Z',
    'M39 16H47Q55 33 63 16H71L80 39 69 50 92 91Q55 107 18 91L41 50 30 39Z',
    'M35 30H75L93 83Q55 93 17 83Z',manga,manga,manga,'M28 26H82L92 81 61 86 55 56 49 86 18 81Z',basica,manga,
    'M33 18H53L77 90 55 95ZM71 16Q80 18 76 37L39 92 20 80 56 28Z',
    'M29 23H51V68Q33 97 14 89Q1 80 29 61ZM66 23H88V68Q70 97 51 89Q38 80 66 61Z',
    'M18 63Q15 22 53 22Q86 22 86 62L106 74Q90 87 58 71L18 68Z',
    'M34 22 43 20 55 38 67 20 76 22Q67 44 84 51V95H26V51Q43 44 34 22Z'
  ];
  const trazo=[
    'M32 67H78M32 75H78','M55 29V93M34 72H49M61 72H76','M34 28H77M40 32 32 42M70 32 78 42',
    'M41 49H69M29 83Q55 91 81 83','M34 39H76M49 40 43 82M61 40 67 82',
    'M48 32V49M62 32V49M44 65H66L72 80H38Z','M44 23 39 42 55 32 71 42 66 23M55 32V94',
    'M34 54H76M32 64H78M32 74H78','M29 37H81M36 39 30 53M74 39 80 53',
    'M44 25 55 53 66 25','M44 23 39 42 55 54 71 42 66 23M55 54V94',
    'M30 71 45 81M61 71 70 69','M32 35H49M69 35H86M32 43H49M69 43H86','M55 24Q68 35 64 62L20 63M64 62H85','M55 38V94M31 74H47M63 74H79'
  ];
  return dibujo('110 110',`<g fill="none" stroke="#653c50" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8">
    <path d="M49 10Q49 3 55 4T56 17V24M55 22 25 37H85Z" stroke="#be9250"/>
    <path fill="${color}" d="${siluetas[item]}"/><path d="${trazo[item]}" stroke="#fff5df" opacity=".83" stroke-width="3.2"/></g>`);
}
function boutique(q,m){
  const p=q.lista[m.i],nombre=M.prendas[p.item];
  return `<div class="mostrador">
    <p class="consigna">Artículo ${m.i+1} de ${q.meta} · Precios de juego</p>
    <div class="aparador"><div class="escaparate">${prenda(p.item)}<span>LUNA MODA</span></div>
    <div class="precioModa"><h2>${nombre}</h2>
      <div>Cantidad <b>${p.a}</b></div><div>Precio unitario <b>S/ ${p.b}</b></div>
      <div>Importe <b>S/ ?</b></div>
    </div></div>
    ${entrada(false,'¿Cuánto cobras por este artículo?',s.borrador,'Cobrar')}
    ${comprobante(q,m)}
  </div>`;
}
