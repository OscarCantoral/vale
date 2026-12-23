/* Reglas sin dependencias de interfaz. Cada reto ocupa una posición en la ruta. */
'use strict';
const Motor = (() => {
  const niveles = [
    {nombre:'Fácil', max:4, final:15, reloj:null, rondas:2, pares:3, productos:3, filas:4},
    {nombre:'Intermedio', max:6, final:20, reloj:[30,60], rondas:5, pares:5, productos:6, filas:8},
    {nombre:'Avanzado', max:9, final:23, reloj:[5,20], rondas:8, pares:8, productos:9, filas:16}
  ];
  const cantidades = [0,0,13,14,15,17,17,19,19,19];
  const juegos = ['memoria','cuadro','ruleta','dados','caja','rodillos','tres','puente'];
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
  // La cruz incluye el borde de unos y ambos sentidos de cada tabla, como en la lámina.
  function cuadro(max){
    const celdas = rango(81).filter(i=>Math.floor(i/9)<max || i%9<max);
    const n = celdas.length;
    const faltan = elegir([n, azar(1,5), n-azar(1,6), azar(6,n-7), azar(6,n-7)]);
    return barajar(celdas).slice(0,faltan).sort((a,b)=>a-b);
  }
  const celda = i => ({a:1+Math.floor(i/9), b:1+i%9});
  const alimentos = [
    ['Carne','🥩','kilo'],['Manzanas','🍎','kilo'],['Zanahorias','🥕','kilo'],
    ['Leche','🥛','caja'],['Huevos','🥚','paquete'],['Arroz','🍚','kilo'],
    ['Pan','🥖','bolsa'],['Queso','🧀','pieza'],['Jugo','🧃','caja'],
    ['Galletas','🍪','paquete'],['Yogur','🥣','vaso'],['Maíz','🌽','unidad']
  ];
  function minijuego(tipo,d) {
    const nivel=niveles[d], {max,pares,rondas,productos,filas}=nivel;
    const g={tipo,juego:true};
    const paresPosibles=ruedaDePares(max);
    let base=0;
    if(tipo==='memoria'){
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
  function camino(d,guiones){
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
    for(let a=2;a<=nivel.max;a++){
      // Una vuelta completa por ×1…×9 y luego refuerzo. Nunca hay etapa del 1.
      const n=cantidades[a];
      const factores = [...barajar(rango(9,1)),...barajar(rango(8,2)),...barajar(rango(8,2))].slice(0,n);
      for(let i=1;i<n;i++) if(factores[i]===factores[i-1]) [factores[i],factores[i+1]]=[factores[i+1],factores[i]];
      tipos = formatos(n-1);
      if(a===2){
        let j=factores.findIndex(b=>b!==1);
        [factores[0],factores[j]]=[factores[j],factores[0]];
        tipos.splice(tipos.indexOf('historia'),1);
        tipos.unshift('historia');
      }
      const retos=factores.map(b=>ejercicio(b===1?'directa':tipos.shift(),a,b,d,escena));
      etapas.push({tabla:a,retos});
    }
    const cuantos=elegir([1,2,3,3,4,4,4,5,5,6,7,8]);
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
  return {niveles,cantidades,juegos,alimentos,azar,elegir,barajar,rango,letras,normalizar,esPalabra,producto,
    formula,distinto,opciones,cartas,cuadro,celda,minijuego,ganadora,jugada,ejercicio,esperada,enLetras,camino};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Motor;
