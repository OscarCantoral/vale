/* Gráficos del tablero y figuras originales */
const dibujo=(caja,interior,clase='')=>`<svg aria-hidden="true" class="${clase}" viewBox="0 0 ${caja}" xmlns="http://www.w3.org/2000/svg">${interior}</svg>`;
const piezas={
  avion:dibujo('120 80',`<ellipse cx="60" cy="34" rx="21" ry="18" fill="#254379"/><ellipse cx="59" cy="32" rx="17" ry="14" fill="#8ff3ff"/><path fill="#fff" d="M47 30q8-15 18-6Z"/>
    <path d="M12 38 4 14h15l17 19 44-3q25-3 25 16T71 59L12 48Z" fill="#ef4141" stroke="#7b2a44" stroke-width="3" stroke-linejoin="round"/>
    <path d="M21 43 94 36v8l-66 3Z" fill="#fff5dc"/><path d="m52 43-19 25h20l30-25Z" fill="#ffc741" stroke="#b53728" stroke-width="3"/>
    <path d="M99 33v23" stroke="#ffc741" stroke-width="9"/><ellipse cx="110" cy="44" rx="4" ry="31" fill="#fff" class="helice"/><circle cx="110" cy="44" r="6" fill="#3b386b"/>`),
  cesta:dibujo('132 76',`<path d="M11 15h110l-12 55H23Z" stroke="#9b4a1c" stroke-width="6" fill="#ef952d" stroke-linejoin="round"/>
    <path d="M18 35h96M21 52h90M38 20l4 48M66 20v48M94 20l-4 48" stroke="#ae571e" stroke-width="5"/>
    <rect x="4" y="4" width="124" height="16" rx="6" fill="#ffde76" stroke="#9b4a1c" stroke-width="5"/>`),
  canon:dibujo('124 94',`<path d="M47 56V13h30v43" fill="#6d6ba7" stroke="#2a224a" stroke-width="5"/>
    <rect x="39" y="3" width="46" height="18" rx="6" fill="#bbbfe4" stroke="#2b284c" stroke-width="5"/>
    <path d="M20 74q1-33 42-33t42 33" fill="#ffc943" stroke="#9b4d25" stroke-width="5"/>
    <rect x="4" y="65" width="116" height="26" rx="13" fill="#29234f"/>${[23,49,75,101].map(x=>`<circle cx="${x}" cy="78" r="8" fill="#a7b2e1"/>`).join('')}`),
  dino:dibujo('110 99',`<g stroke="#104c53" stroke-width="4" stroke-linejoin="round"><path d="M36 42 24 30l21 1-8-15 17 5L54 5l14 11" fill="#ffd046"/>
    <path d="M7 44Q29 72 42 41L48 19Q57 6 80 13L87 25Q109 24 105 46Q104 56 75 54L72 74Q58 93 33 79Q9 72 7 44" fill="#51e193"/>
    <path d="M72 57 88 63 87 69 74 68" fill="#51e193"/>
    <path d="m38 78-4 13h17" class="patita" stroke-width="9" stroke-linecap="round" fill="none"/><path d="m63 77 2 13h13" class="patita otra" stroke-width="9" stroke-linecap="round" fill="none"/></g>
    <circle cx="70" cy="29" r="8" fill="white"/><circle cx="73" cy="30" r="5" fill="#12354d"/><path d="M83 43Q95 48 105 40" stroke="#12354d" stroke-width="3" fill="none"/><ellipse cx="56" cy="68" rx="13" ry="11" fill="#fff3b0"/>`),
  ninja:dibujo('85 98',`<path d="M28 33Q12 20 2 32L9 38 3 49 27 38" fill="#ff5266"/>
    <g stroke="#1c1e51" stroke-width="12" fill="none" stroke-linecap="round"><path d="M35 61Q9 59 20 7M50 59Q77 50 65 7M35 70 19 84M50 69 63 80 58 91"/></g>
    <rect x="26" y="39" width="31" height="39" rx="13" fill="#35367a"/><path d="M26 66h31" stroke="#ff4d54" stroke-width="7"/>
    <circle cx="43" cy="33" r="25" fill="#222254"/><path d="M19 25Q42 17 65 23" stroke="#ff5560" stroke-width="7"/>
    <rect x="28" y="28" width="37" height="17" rx="8" fill="#ffce8f"/><g fill="#20204f"><ellipse cx="42" cy="36" rx="3" ry="5"/><ellipse cx="57" cy="36" rx="3" ry="5"/></g>`),
  topo:dibujo('100 96',`<path d="M14 85V46C13 0 87 0 86 46V85Z" fill="#99542e" stroke="#50243c" stroke-width="4"/>
    <ellipse cx="50" cy="66" rx="26" ry="20" fill="#ffcf95"/><path stroke="white" stroke-width="12" stroke-linecap="round" d="M31 42v3M69 42v3"/><circle cx="33" cy="44" r="4"/><circle cx="67" cy="44" r="4"/>
    <ellipse cx="50" cy="54" rx="13" ry="8" fill="#ff8289" stroke="#50243c" stroke-width="3"/>
    <path d="M11 31Q14 4 50 4t39 27Z" fill="#ffd244" stroke="#743125" stroke-width="4"/><rect x="6" y="27" width="88" height="8" rx="4" fill="#ffae21"/><circle cx="50" cy="18" r="11" fill="#fffad9" stroke="#b97014" stroke-width="3"/>`),
  globo:dibujo('104 128',`<g stroke="#594170" stroke-width="2"><path d="M23 75 43 108H62L82 75" fill="none"/>
    <rect x="35" y="103" width="35" height="20" rx="5" fill="#f5ac3e"/></g>
    <path d="M51 97C36 97 5 70 5 45Q5 4 52 4T99 45C99 73 67 97 51 97Z" fill="currentColor" stroke="#fff" stroke-width="3"/>
    <path d="M52 6C13 9 18 79 49 95H55C82 76 91 10 52 6" fill="#fff" opacity=".32"/><path d="M9 40Q48 53 95 40" fill="none" stroke="#fff" opacity=".6" stroke-width="7"/>`),
  tren:dibujo('244 100',`<path d="M9 78H237" stroke="#362249" stroke-width="9"/><path d="M6 35H136L122 83H20Z" fill="#b33251" stroke="#622146" stroke-width="5"/>
    <path d="M4 34H139" stroke="#ffe18a" stroke-width="9"/><path d="M145 75V15H186V39H225Q238 39 238 76Z" fill="#cf374c" stroke="#6b163d" stroke-width="5"/>
    <path d="M139 13H190M208 38V16M197 15H219" stroke="#3c3055" stroke-width="10"/>
    <rect x="154" y="22" width="23" height="21" rx="4" fill="#9feaff"/><path d="M187 45h43v22h-43" fill="#ffc13a"/>
    ${[32,108,167,217].map(x=>`<circle cx="${x}" cy="82" r="15" fill="#3e284b"/><circle cx="${x}" cy="82" r="8" fill="#ffc344"/>`).join('')}`)
};
function auto(color){
  return dibujo('72 105',`<g fill="#19203d"><rect x="1" y="18" width="70" height="25" rx="7"/><rect x="1" y="69" width="70" height="24" rx="7"/></g>
    <rect x="7" y="3" width="58" height="99" rx="16" fill="${color}" stroke="#0e1a3a" stroke-width="3"/><path d="M12 22Q36 12 60 22L54 41H18ZM15 83 19 69H53L57 83Z" fill="#1a3456"/>
    <path d="M13 24 27 20 21 35H16Z" fill="#baf0ff"/><path d="M14 11h11m22 0h11" stroke="#fff7b2" stroke-width="6"/><path d="M13 95h13m20 0h13" stroke="#b82342" stroke-width="6"/>`);
}
function paisaje(tipo){
  if(M.espacial(tipo))return paisajeNuevo('meteoritos');
  if(['lobo','momia','mezcla','aranas','mutante'].includes(tipo))return paisajeNuevo(tipo);
  if(tipo==='alien'||tipo==='vampiro')return fondoInvasion(tipo);
  const noche=['zombis','canon','baile'].includes(tipo);
  const edificios=tipo==='avion'||tipo==='zombis';
  if(tipo==='baile')return '<div class="pistaBaile"></div>';
  if(tipo==='carrera')return '<div class="asfalto"><i></i><i></i></div>';
  return dibujo('600 350',`<circle cx="508" cy="62" r="37" fill="${noche?'#fff8cf':'#ffdf6b'}" opacity=".92"/>
    ${[5,187,351,550].map((x,i)=>`<path d="M${x} ${46+i%3*41}q-2-14 15-16 10-29 38-11 17-6 24 9 18 1 18 18Z" fill="white" opacity="${noche?.13:.65}"/>`).join('')}
    <path d="M0 208 52 138 167 231 288 122 408 217 490 136 600 205V350H0Z" fill="${noche?'#493c87':'#82cacc'}"/>
    <path d="M0 240Q62 155 200 220T430 235T640 245V350H0Z" fill="${noche?'#30265f':'#4eb6ad'}"/>
    ${edificios?M.rango(20).map(i=>{
      const h=48+(i*37)%110;
      return `<g transform="translate(${i*31} ${350-h})"><rect width="29" height="${h}" fill="${noche?'#16143c':'#428bb6'}"/>
      ${M.rango(4).map(j=>`<path d="M5 ${j*14+8}h6m7 0h6" stroke="${noche?'#ffbe7d':'#bae1ec'}" stroke-width="6" opacity=".57"/>`).join('')}</g>`;
    }).join(''):''}
    <path d="M0 287Q90 240 212 277T452 260Q533 224 600 270V350H0Z" fill="${noche?'#221b4f':tipo==='ninja'?'#3182c4':'#5fba69'}"/>
    <path d="M0 313H600V350H0Z" fill="${noche?'#161436':tipo==='ninja'?'#176eaf':'#319765'}"/>`,'paisaje').replace('<svg ','<svg preserveAspectRatio="none" ');
}
// Los archivos fuente mantienen las poses originales. La transparencia se
// aplica al dibujar. Los blancos interiores, como el balón, se conservan.
const fuentesPNG={}/* @sprites */;
const sprites={},pedidos=new Set();
function cargarSprites(tipo){
  const poses=t=>t==='zombis'?['zombi','impacto','mordida']:[t,t+'Impacto',t+'Mordida'];
  const nombres=tipo==='patos'?['pato0','pato1','pato2','pato3']:tipo==='guardia'?['grito0','grito1','grito2']:tipo==='cuarto'?['asomo']:tipo==='tortugas'?['tortuga0','tortuga1','tortuga2','tortuga3']:
    tipo==='caracoles'?['caracol0','caracol1']:
    tipo==='sapo'?['sapoQuieto','sapoCome','sapoFeliz','sapoTriste']:
    tipo==='ovnis'||tipo==='chatarra'?['cabina',tipo,tipo+'Impacto']:
    tipo==='rieles'?['rielA','rielB','rielA0','rielA1','rielB0','rielB1']:tipo==='meteoritos'?['cabina','meteorito','meteoritoImpacto']:
    tipo==='veterinaria'?actual().pacientes.map(p=>p.nombre).flatMap(t=>[t,t+'Feliz',t+'Mal']):
    M.esHorda(tipo)?['pistola',...(tipo==='mezcla'?M.monstruos:[tipo]).flatMap(poses)]:
    tipo==='bateo'?['bateria','contacto','remate']:
    ['listo','balon','centro','saltaIzq','tapaIzq','saltaDer','tapaDer','caeIzq','guardaIzq','caeDer','guardaDer'];
  for(const nombre of nombres){
    if(pedidos.has(nombre))continue;
    pedidos.add(nombre);
    const url=fuentesPNG[nombre];
    const img=new Image();
    img.onload=()=>{
      const lienzo=document.createElement('canvas');
      const w=lienzo.width=img.width,h=lienzo.height=img.height;
      const ctx=lienzo.getContext('2d');
      ctx.drawImage(img,0,0);
      if(nombre==='cabina'){
        // El parabrisas tiene un contorno curvo y un panel muy claro.
        // Se recorta a escala con los bordes del dibujo de 648 por 379.
        ctx.save();
        ctx.scale(w/648,h/379);
        ctx.globalCompositeOperation='destination-out';
        ctx.fill(new Path2D('M111 18 Q325 46 536 18 Q607 119 633 278 L605 278 L603 317 Q547 303 404 304 L378 280 L254 280 L233 305 Q88 305 47 317 L46 278 L13 278 Q36 123 111 18Z M0 0H56 Q22 41 0 86Z M648 0H592 Q628 39 648 85Z'));
        ctx.restore();
        sprites[nombre]=lienzo;
        document.querySelectorAll('canvas[data-dibujo="cabina"]').forEach(c=>pintarSprite(c,nombre));
        return;
      }
      const datos=ctx.getImageData(0,0,w,h), px=datos.data;
      const cola=new Int32Array(w*h);
      let primero=0,ultimo=0;
      // En el fotograma del golpe, las líneas de velocidad atraviesan
      // el uniforme. Protege el blanco de la cintura al buscar el fondo.
      const bateando=nombre==='contacto';
      const azul=nombre.startsWith('tobi');
      const umbral=/^(manchas|pato|kiwi|copito|nube)/.test(nombre)?244:221;
      function borde(i){
        const k=i*4;
        if(bateando&&i>=588*w&&i<707*w){
          const x=i%w,y=Math.floor(i/w);
          if(x>265+(y-588)*.14&&x<447+(y-588)*1.07)return;
        }
        if(px[k+3]&&(azul?px[k+2]-px[k]>20&&px[k+1]>106:px[k]>umbral&&px[k+1]>umbral&&px[k+2]>umbral)){px[k+3]=0;cola[ultimo++]=i}
      }
      for(let x=0;x<w;x++){borde(x);borde(w*(h-1)+x)}
      for(let y=0;y<h;y++){borde(w*y);borde(w*y+w-1)}
      while(primero<ultimo){
        const j=cola[primero++];
        if(j%w)borde(j-1);
        if(j%w!==w-1)borde(j+1);
        if(j>=w)borde(j-w);
        if(j<w*(h-1))borde(j+w);
      }
      // En las vagonetas también se ve el paisaje entre radios y travesaños.
      if(nombre.startsWith('riel')||nombre.startsWith('chatarra'))for(let k=0;k<px.length;k+=4){
        const blanco=Math.min(px[k],px[k+1],px[k+2]);
        if(blanco>222)px[k+3]*=Math.max(0,(247-blanco)/25);
      }
      ctx.putImageData(datos,0,0);
      // Conserva en memoria una textura adecuada al tamaño máximo de pantalla.
      if(!nombre.startsWith('pato')&&Math.max(w,h)>700){
        const textura=document.createElement('canvas'),r=700/Math.max(w,h);
        textura.width=Math.round(w*r);textura.height=Math.round(h*r);
        const tr=textura.getContext('2d');tr.imageSmoothingQuality='high';
        tr.drawImage(lienzo,0,0,textura.width,textura.height);sprites[nombre]=textura;
      }else sprites[nombre]=lienzo;
      document.querySelectorAll('canvas[data-dibujo="'+nombre+'"]').forEach(c=>pintarSprite(c,nombre));
    };
    img.src=url;
  }
}
function pintarSprite(canvas,nombre){
  if(!canvas)return;
  canvas.dataset.dibujo=nombre;
  const png=sprites[nombre];if(!png)return;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const marco=encuadres[nombre];
  if(marco){
    const [x,y,w,h]=marco;
    ctx.drawImage(png,x*png.width,y*png.height,w*png.width,h*png.height,0,0,canvas.width,canvas.height);
  }else ctx.drawImage(png,0,0,canvas.width,canvas.height);
}
