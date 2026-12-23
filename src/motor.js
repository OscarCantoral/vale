/* Reglas sin dependencias de interfaz. Cada reto ocupa una posición en la ruta. */
'use strict';
const Motor = (() => {
  const niveles = [
    {nombre:'Fácil', max:4, final:15, reloj:null, rondas:2, pares:3, productos:3, filas:4},
    {nombre:'Intermedio', max:6, final:20, reloj:[30,60], rondas:5, pares:5, productos:6, filas:8},
    {nombre:'Avanzado', max:9, final:23, reloj:[5,20], rondas:8, pares:8, productos:9, filas:16}
  ];
  const SUPER=niveles.length;
  const modos=[...niveles,{nombre:'Súper aleatorio',max:9}];
  const cantidades = [0,0,13,14,15,17,17,19,19,19];
  // Catálogo. Una partida guarda tanto las operaciones como el orden de cada juego.
  const nuevos={
    avion:['Vuelo entre nubes','✈️',[5,8,12],'Mantén ↑ o ↓ para volar hacia la nube correcta del grupo más cercano. A veces buscas el producto y otras veces la operación. También puedes deslizar el dedo sobre el cielo.'],
    cesta:['Canasta de números','🏀',[5,8,12],'Mantén ← o → o desliza el dedo para atrapar la pelota correcta del grupo más cercano. Una pelota equivocada o dejar pasar la correcta cuesta una vida.'],
    carrera:['Pista relámpago','🏎️',[5,8,12],'Mantén ← o → o desliza el dedo para alcanzar el auto correcto del grupo más cercano. Si te equivocas o lo dejas pasar, pierdes una vida.'],
    salto:['Dino salto','🦖',[4,7,10],'Salta con Espacio o con el botón. Recoge los resultados correctos y esquiva los demás. Para alcanzar un número alto, salta cuando se acerque a la marca en el suelo.'],
    canon:['Cañón de globos','🎯',[5,8,12],'Apunta con ← y → y dispara con Espacio. Revienta el globo correcto antes de que la fila toque el suelo. Un disparo errado o una fila perdida cuestan una vida.'],
    tren:['Tren de mercancías','🚂',[4,6,9],'Toca el globo con la operación que da el número del vagón. Suéltalo justo cuando el vagón vaya a pasar por debajo. Perder la carga o elegir mal cuesta una vida.'],
    sopa:['Sopa de productos','🔎',[3,5,7],'Calcula el producto y escríbelo en números. Busca la palabra sin tildes en la sopa. Toca su primera letra y luego la última, en horizontal o vertical.'],
    fichas:['Cada ficha en su sitio','🧩',[4,6,8],'Elige una ficha y toca el hueco que completa la igualdad. También puedes arrastrarla. Hay productos y factores escondidos. Cada ficha se usa una vez.'],
    candado:['Candados secretos','🔐',[1,2,3],'Cada pista esconde un dígito de la clave. Sube o baja las ruedas con las flechas y prueba el código para abrir cada candado.'],
    boveda:['La bóveda','🗝️',[3,6,10],'Resuelve la pista marcada y gira tantos pasos como indique el resultado. La flecha indica el sentido. Mantén pulsado para girar rápido. Confirma cada giro por separado.'],
    topos:['Topos a la vista','🌱',[4,8,12],'Toca el topo que tiene el producto correcto antes de que se esconda. Cada golpe equivocado cuesta una vida.'],
    zombis:['Invasión zombi','🧟',[7,14,20],'Resuelve las operaciones antes de que te muerdan. Puedes responderlas en cualquier orden. La pistola dispara sola al zombi del resultado que escribas. Cada mordida cuesta una vida.'],
    baile:['Ritmo de números','🎵',[18,25,30],'Resuelve cada operación antes de que cruce la línea. La respuesta se envía al completar las cifras. Un error o dejar pasar la tarjeta cuenta como un fallo.'],
    ninja:['Ninja en las alturas','🥷',[5,8,12],'Calcula el producto del globo marcado. El ninja se cuelga en cuanto escribes la respuesta correcta. Avanza antes de caer al agua y llega a la otra orilla.']
  };
  const juegosAccion=['avion','cesta','carrera','salto','canon','tren','topos','zombis','baile','ninja'];
  const limites=[[3,6],[5,9],[6,11]];
  const demoras={
    avion:[8,6.5,5],cesta:[8,6.5,5],carrera:[7.8,6.2,4.8],salto:[5.8,4.7,3.8],
    canon:[10,8,6],tren:[9.5,8,6.8],topos:[6,5,4],zombis:[12,9,6],
    baile:[7,5.3,3.8],ninja:[11,8,5.5]
  };
  function grupo(max,n){
    let cola=[];
    while(cola.length<n){
      const lote=ruedaDePares(max);
      if(cola.length&&producto(cola.at(-1))===producto(lote[0]))lote.reverse();
      cola.push(...lote);
    }
    return cola.slice(0,n);
  }
  function pistas(max,n,soloFactores=false){
    const modos=soloFactores?['segundo','primero']:['directa','segundo','primero'];
    return grupo(max,n).map((p,i)=>({...p,tipo:modos[i%modos.length]}));
  }
  function sopa(max,d,n){
    // Cadenas cortas y diferentes. Siempre queda disponible una solución por filas.
    const lado=[7,9,10][d],objetivos=[],usadas=new Set();
    for(const p of ruedaDePares(max)){
      const palabra=normalizar(letras(producto(p))).replaceAll(' ','').toUpperCase();
      if(palabra.length>lado||usadas.has(palabra))continue;
      usadas.add(palabra);objetivos.push({...p,palabra});
      if(objetivos.length===n)break;
    }
    const abecedario='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
    for(let vuelta=0;vuelta<=10;vuelta++){
      const celdas=Array(lado*lado).fill('');
      let bien=true;
      for(const [k,p] of objetivos.entries()){
        const alternativas=[];
        for(const paso of [1,lado]){
          for(let inicio=0;inicio<celdas.length;inicio++){
            if(paso===1&&inicio%lado+p.palabra.length>lado)continue;
            const indices=rango(p.palabra.length).map(i=>inicio+i*paso);
            if(indices.at(-1)>=celdas.length)continue;
            if(indices.every((idx,i)=>!celdas[idx]||celdas[idx]===p.palabra[i]))alternativas.push(indices);
          }
        }
        if(!alternativas.length){bien=false;break}
        p.camino=vuelta===10?rango(p.palabra.length,k*lado):elegir(alternativas);
        p.camino.forEach((idx,i)=>celdas[idx]=p.palabra[i]);
      }
      if(bien)return {lado,objetivos,celdas:celdas.map(c=>c||elegir(abecedario))};
    }
  }
  // La última oleada solo incluye los zombis que faltan para completar el total.
  function oleadas(d,n){
    if(!d)return Array(n).fill(1);
    if(d===2)return rango(Math.ceil(n/3)).map(i=>Math.min(3,n-i*3));
    const tandas=[];
    // En Intermedio ambas formaciones aparecen, en un orden diferente en cada partida.
    if(n>=3){tandas.push(1,2);n-=3}
    while(n>0){const k=Math.min(n,azar(1,2));tandas.push(k);n-=k}
    return barajar(tandas);
  }
  function poblarZombis(g,d,desde=0){
    // Evita resultados idénticos y prefijos como 6 y 63. Así se puede disparar
    // de inmediato, sin elegir un objetivo ni pulsar Intro.
    g.oleadas=oleadas(d,g.meta-desde);
    g.retos=g.retos.slice(0,desde);
    for(const tam of g.oleadas){
      const usados=[];
      for(const p of ruedaDePares(niveles[d].max)){
        const n=String(producto(p));
        if(usados.some(v=>n.startsWith(v)||v.startsWith(n)))continue;
        usados.push(n);g.retos.push(p);
        if(usados.length===tam)break;
      }
    }
  }
  function tiempoPaso(d,i,meta){
    const avance=Math.min(1,i/(meta-1));
    return demoras.baile[d]-[0,1.7,1.6][d]*avance;
  }
  function rapidez(tipo,d,avance){
    // Porcentaje de pista por segundo. La aceleración de Avanzado es mayor al inicio.
    const x=Math.max(0,Math.min(1,avance));
    const base=tipo==='cesta'?[11.6,12,16]:[10.5,11.2,15];
    return base[d]+(d===1?6*x:d===2?11*(1-(1-x)**1.6):0);
  }
  function ampliar(g,d){
    const tipo=g.tipo,max=niveles[d].max,n=nuevos[tipo][2][d];
    g.meta=n;
    if(juegosAccion.includes(tipo)){
      g.accion=true;
      g.vidas=tipo==='baile'?[13,9,5][d]:['zombis','ninja'].includes(tipo)?[9,6,3][d]:[7,5,3][d];
      g.lapso=demoras[tipo][d];
      g.retos=grupo(max,n);
      if(tipo==='zombis')poblarZombis(g,d);
      g.inverso=azar(0,1);
      const margen=['tren','salto','topos'].includes(tipo)?2.8:1.2;
      return Math.max(65,Math.ceil((n+g.vidas)*g.lapso*margen+12));
    }
    if(tipo==='sopa'){Object.assign(g,sopa(max,d,n));return 25+n*(d===1?58:46)}
    if(tipo==='fichas'){
      g.pistas=barajar(pistas(max,n));g.fichas=barajar(g.pistas.map(esperada));
      return 24+n*(d===1?22:16);
    }
    if(tipo==='candado'){
      g.digitos=d===2?4:3;
      g.claves=rango(n).map(()=>pistas(max,g.digitos,true));
      return 22+n*g.digitos*(d===1?23:18);
    }
    g.pistas=pistas(max,n).map((p,i)=>({...p,sentido:i%2?-1:1}));
    return 22+g.pistas.reduce((t,p)=>t+(d===1?21:15)+Math.ceil(esperada(p)/6),0);
  }
  const juegos = ['memoria','cuadro','ruleta','dados','caja','rodillos','tres','puente',...Object.keys(nuevos)];
  const rango = (n, inicio=0) => Array.from({length:n}, (_,i)=>i+inicio);
  const azar = (min,max) => min+Math.floor(Math.random()*(1+max-min));
  const elegir = xs => xs[azar(0,xs.length-1)];
  function barajar(xs){
    const copia = xs.slice();
    for(let i=copia.length-1;i>0;i--){
      const j=azar(0,i);
      [copia[i],copia[j]]=[copia[j],copia[i]];
    }
    return copia;
  }
  const simples = ('cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince '+
    'dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco '+
    'veintiséis veintisiete veintiocho veintinueve').split(' ');
  function letras(n){
    if(n<30) return simples[n];
    const base = ['treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'][Math.floor(n/10)-3];
    return base + (n%10?' y '+simples[n%10]:'');
  }
  const normalizar = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ');
  const esPalabra = (s,n) => normalizar(s)===normalizar(letras(n));
  const producto = ({a,b}) => a*b;
  const formula = ({a,b}) => a+' × '+b+' = '+a*b;
  function distinto(a,b){
    return elegir([a*b+1, a*b-1, a*b+a, a*b-b, a*b-2, a*b+b].filter(n=>n>0 && n!==a*b && n<=81));
  }
  function opciones(a,b){
    const n=a*b;
    const otros = barajar([...new Set([n+1,n-1,n+a,n-a,n+b,n-b,n+2,n-2,2,4,6,8])]
      .filter(x=>x>0 && x<=81 && x!==n));
    return barajar([n,...otros.slice(0,3)]);
  }
  function ruedaDePares(max){
    const nums=rango(max-1,2);
    return barajar(nums.flatMap(a=>nums.map(b=>({a,b}))));
  }
  function cartas(max,cantidad){
    const lista=[], vistos=new Set();
    for(const p of ruedaDePares(max)){
      if(vistos.has(producto(p)))continue;
      vistos.add(producto(p));
      lista.push(p);
      if(lista.length===cantidad)break;
    }
    return lista;
  }
  // Cada eje va de 2 a 9. Se conservan ambos sentidos de las tablas seleccionadas.
  function cuadro(max){
    const celdas = rango(64).filter(i=>celda(i).a<=max || celda(i).b<=max);
    const n = celdas.length;
    const faltan = elegir([n, azar(1,5), n-azar(1,6), azar(6,n-7), azar(6,n-7)]);
    return barajar(celdas).slice(0,faltan).sort((a,b)=>a-b);
  }
  const celda = i => ({a:2+Math.floor(i/8), b:2+i%8});
  const alimentos = [
    ['Carne','🥩','kilo'],['Manzanas','🍎','kilo'],['Zanahorias','🥕','kilo'],
    ['Leche','🥛','caja'],['Huevos','🥚','paquete'],['Arroz','🍚','kilo'],
    ['Pan','🥖','bolsa'],['Queso','🧀','pieza'],['Jugo','🧃','caja'],
    ['Galletas','🍪','paquete'],['Yogur','🥣','vaso'],['Maíz','🌽','unidad'],['Atún','🐟','lata']
  ];
  function minijuego(tipo,d) {
    const nivel=niveles[d], {max,pares,rondas,productos,filas}=nivel;
    const g={tipo,juego:true};
    const paresPosibles=ruedaDePares(max);
    let base=0;
    if(nuevos[tipo])base=ampliar(g,d);
    else if(tipo==='memoria'){
      g.pares=cartas(max,pares);
      g.abajo=barajar(g.pares.map(producto));
      if(g.abajo.every((valor,i)=>valor===producto(g.pares[i])))g.abajo.push(g.abajo.shift());
      base=20+pares*(d===1?23:16);
    }else if(tipo==='cuadro'){
      g.huecos=cuadro(max);
      base=(d===1?55:18)+g.huecos.length*(d===1?10:7);
    }else if(tipo==='puente'){
      g.filas=rango(filas).map(()=>{
        const bien=elegir(paresPosibles);
        const mal=elegir(paresPosibles.filter(p=>producto(p)!==producto(bien)));
        return barajar([{...bien,valor:producto(bien)},{...mal,valor:distinto(mal.a,mal.b)}]);
      });
      base=12+filas*(d===1?16:10);
    }else if(tipo==='tres'){
      g.casillas=paresPosibles.slice(0,9);
      base=d===1?135:90;
    }else if(tipo==='caja'){
      g.lista=[0,1,2,...barajar(rango(alimentos.length-3,3))].slice(0,productos)
        .map((item,i)=>({...paresPosibles[i],item}));
      base=15+productos*(d===1?27:17);
    }else{
      g.rondas=rondas;
      base=15+rondas*(d===1?25:16)+(tipo==='ruleta'?3*rondas:0);
    }
    g.segundos=d?base:0;
    return g;
  }
  const lineas = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const ganadora = tablero => lineas.find(([x,y,z])=>tablero[x]&&tablero[x]===tablero[y]&&tablero[y]===tablero[z]);
  function jugada(tablero,d,aciertos,errores){
    const vacias=rango(9).filter(i=>!tablero[i]);
    const remate=ficha=>vacias.find(i=>{
      const t=tablero.slice(); t[i]=ficha;
      return ganadora(t);
    });
    const tactica=Math.min(.92,Math.max(.12,[.21,.45,.62][d]+.065*aciertos-.16*errores));
    if(Math.random()<tactica) {
      return remate('O')??remate('X')??(vacias.includes(4)?4:elegir(vacias));
    }
    return elegir(vacias);
  }
  function ejercicio(tipo,a,b,d,escena) {
    const rangoTiempo=niveles[d].reloj;
    const q={tipo,a,b,segundos:rangoTiempo?azar(...rangoTiempo):0};
    if(['historia','palabras','circulos','compra'].includes(tipo)) q.escena=escena();
    if(['alternativas','compra'].includes(tipo))q.opciones=opciones(a,b);
    if(tipo==='verdad'||tipo==='falso'){
      q.valor=tipo==='verdad'?a*b:distinto(a,b);
      q.tipo='verificar';
      q.enLetras=Math.random()<.5;
    }
    return q;
  }
  const esperada=q=>q.tipo==='primero'?q.a:q.tipo==='segundo'?q.b:producto(q);
  const enLetras=q=>q.tipo==='palabras'||!!q.enLetras;
  // El modo mixto tiene su propio guardado. La dificultad se conserva en cada reto.
  function superAleatorio(escena,formatos,total){
    const cuantos=Math.floor(total/2)+1;
    const orden=rango(total).map(i=>i<cuantos);
    let mezcla;
    for(let intento=0;intento<15;intento++){
      mezcla=barajar(orden);
      if(!/0{6}|1{6}/.test(mezcla.map(Number).join('')))break;
    }
    function bolsa(lista){
      let cola=[],ultimo;
      return ()=>{
        if(!cola.length){
          cola=barajar(lista);
          if(cola.at(-1)===ultimo)cola.reverse();
        }
        return ultimo=cola.pop();
      };
    }
    const juego=bolsa(juegos),nivelJuego=bolsa(rango(3)),nivelEjercicio=bolsa(rango(3));
    const tablas=niveles.map(n=>bolsa(rango(n.max-1,2)));
    const multiplicadores=niveles.map(n=>bolsa(rango(n.max-1,2)));
    let formatosPendientes=[];
    const retos=mezcla.map(esJuego=>{
      const d=esJuego?nivelJuego():nivelEjercicio();
      let q;
      if(esJuego)q=minijuego(juego(),d);
      else{
        if(!formatosPendientes.length)formatosPendientes=formatos(13);
        q=ejercicio(formatosPendientes.pop(),tablas[d](),multiplicadores[d](),d,escena);
      }
      return {...q,dificultad:d};
    });
    return [{tabla:null,super:true,retos}];
  }
  function camino(d,guiones,sortearTotal=azar){
    const nivel=niveles[d], etapas=[];
    // Sacar de bolsas sin reposición conserva variedad incluso en recorridos breves.
    const nuevas=guiones.map((s,i)=>i).filter(i=>guiones[i].destacada);
    const comunes=barajar(rango(guiones.length).filter(i=>!nuevas.includes(i)));
    const especiales=barajar(nuevas);
    let base=[], tanda=[];
    const escena=()=>{
      if(!tanda.length){
        if(!comunes.length && !especiales.length)return azar(0,guiones.length-1);
        tanda=barajar([...especiales.splice(0,2),...comunes.splice(0,3)]);
      }
      return tanda.pop();
    };
    let tipos=[];
    function formatos(n){
      const bloque=['historia','palabras','circulos','directa','falso','verdad','primero','segundo','alternativas','compra'];
      const extras=['historia','historia','directa','directa','circulos','palabras','alternativas','falso','segundo'];
      return barajar([...bloque,...barajar(extras).slice(0,Math.max(n-bloque.length,0))]).slice(0,n);
    }
    if(d===SUPER)return superAleatorio(escena,formatos,sortearTotal(60,140));
    for(let a=2;a<=nivel.max;a++){
      // Cada grupo recorre todos los multiplicadores antes de repetir.
      const n=cantidades[a], factores=[];
      while(factores.length<n){
        const vuelta=barajar(rango(8,2));
        if(factores.at(-1)===vuelta[0])vuelta.reverse();
        factores.push(...vuelta.slice(0,n-factores.length));
      }
      tipos = formatos(n);
      if(a===2){
        tipos.splice(tipos.indexOf('historia'),1);
        tipos.unshift('historia');
      }
      const retos=factores.map(b=>ejercicio(tipos.shift(),a,b,d,escena));
      etapas.push({tabla:a,retos});
    }
    const cuantos=azar(...limites[d]);
    const juegosElegidos=barajar(juegos).slice(0,cuantos);
    const casillas=barajar(rango(nivel.final)).slice(0,cuantos);
    const retos=[];
    tipos=formatos(nivel.final-cuantos);
    for(let i=0;i<nivel.final;i++){
      if(casillas.includes(i)) retos.push(minijuego(juegosElegidos.pop(),d));
      else{
        if(!base.length) base=ruedaDePares(nivel.max);
        const {a,b}=base.pop();
        retos.push(ejercicio(tipos.shift()||elegir(['historia','directa','alternativas']),a,b,d,escena));
      }
    }
    etapas.push({tabla:null,retos});
    return etapas;
  }
  return {niveles,modos,SUPER,rapidez,tiempoPaso,poblarZombis,cantidades,juegos,alimentos,nuevos,limites,juegosAccion,grupo,azar,elegir,barajar,rango,letras,normalizar,esPalabra,producto,
    formula,distinto,opciones,cartas,cuadro,celda,minijuego,ganadora,jugada,ejercicio,esperada,enLetras,camino};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Motor;
