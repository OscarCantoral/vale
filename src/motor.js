/* Reglas sin dependencias de interfaz. Cada reto ocupa una posición en la ruta. */
'use strict';
const Motor = (() => {
  const niveles = [
    {nombre:'Fácil', max:4, hasta:6, final:10, reloj:null, rondas:2, pares:3, productos:3, filas:4},
    {nombre:'Intermedio', max:6, hasta:9, final:16, reloj:[30,60], rondas:5, pares:5, productos:6, filas:8},
    {nombre:'Avanzado', max:11, hasta:11, final:23, reloj:[5,20], rondas:8, pares:8, productos:9, filas:16}
  ];
  const DINAMICO=niveles.length;
  const modos=[...niveles,{nombre:'Dinámico',max:11}];
  const cantidades=[[5,5,5],[8,8,8,8,8],[10,10,10,10,10,12,12,12,12,12]];
  const largosDinamicos=[50,60,70,85,100,120,140];
  const porTabla=(d,a)=>d+1+Number(d===2&&a>=7);
  const notaSobre20=(aciertos,total)=>total>0?Math.round(aciertos*20/total):0;
  // Catálogo. Una partida guarda tanto las operaciones como el orden de cada juego.
  const monstruos=['zombis','alien','vampiro','lobo','momia'];
  const espacial=tipo=>['meteoritos','ovnis','chatarra'].includes(tipo);
  const esHorda=tipo=>monstruos.includes(tipo)||tipo==='mezcla'||tipo==='aranas'||tipo==='mutante'||espacial(tipo);
  const esCarrera=t=>['rieles','tortugas','caracoles','barcos','carritos'].includes(t);
  const luchadores=['Batman','Superman','Spider-Man','Hulk'];
  const estreno=['ascensor','heroes','panaderia','mutante','barcos','carritos','patos'];
  const mascotas=['canela','manchas','misha','copito','tobi','nube','kiwi'];
  const nocturno=t=>t==='guardia'||t==='cuarto';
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
    ninja:['Ninja en las alturas','🥷',[5,8,12],'Calcula el producto del globo marcado. El ninja se cuelga en cuanto escribes la respuesta correcta. Avanza antes de caer al agua y llega a la otra orilla.'],
    profe:['Hoy soy profe','📝',[2,3,4],'Corrige cinco operaciones por examen. Marca ✓ si la igualdad es correcta o × si es falsa. Cada respuesta correcta del estudiante vale cuatro puntos. ¡Revisa bien antes de poner la nota!'],
    bateo:['¡A batear!','⚾',[5,7,10],'La pelota lleva el resultado. Elige el factor que falta antes de que pase por el bate. Tienes tres segundos de cuenta regresiva y también puedes responder durante el vuelo. Cada fallo suma un strike.'],
    porteria:['Defiende el arco','🧤',[5,7,10],'Eres el arquero. Lee si debes encontrar la igualdad correcta o la incorrecta. Elige un lado del arco para atajar. Cada gol en contra cuesta una vida.'],
    penal:['¡Patea el penal!','⚽',[5,7,10],'Tú pateas. Busca la igualdad que pide la consigna y toca ese lado del arco para marcar un gol. Si el arquero ataja, pierdes una vida.'],
    alien:['Alerta extraterrestre','🛸',[7,14,20],'Protege la estación espacial. Resuelve las operaciones en cualquier orden para disparar al extraterrestre correspondiente. Cada mordida te quita una vida.'],
    vampiro:['El castillo de los vampiros','🦇',[7,14,20],'Resuelve las multiplicaciones para disparar antes de que los vampiros te alcancen. Puedes elegir el orden. Cada mordida te quita una vida.'],
    lobo:['Luna de lobos','🐺',[7,14,20],'En el bosque de luna llena, resuelve la operación de un hombre lobo para disparar. Escribe los resultados en cualquier orden. Cada mordida te quita una vida.'],
    momia:['Las momias del desierto','🏺',[7,14,20],'Las momias salen de las pirámides. Resuelve las operaciones para detenerlas. Puedes empezar por cualquiera. Cada ataque te quita una vida.'],
    mezcla:['Noche de monstruos','👾',[7,14,20],'¡Se abrió el portal! Llegan zombis, extraterrestres, vampiros, hombres lobo y momias. Escribe el resultado de cualquiera para disparar. Si te alcanza, pierdes una vida.'],
    meteoritos:['Lluvia de meteoritos','☄️',[7,14,20],'Mira por la ventana de la nave. Escribe el resultado de cualquier meteorito para destruirlo con los láseres. Cada choque te quita una vida.'],
    veterinaria:['Clínica de patitas','🐾',[3,3,3],'Eres la veterinaria. Multiplica las estrellas por kilo de cada medicina por el peso de tu paciente. Pulsa Aplicar. Si aciertas todas sus dosis, se salva. Un error le cuesta la vida. Las medicinas son imaginarias.'],
    figuras:['Productos por lados','△',[2,2,4],'Toca un círculo vacío. Multiplica los dos números del lado iluminado, escribe el resultado y pulsa ✓. Completa todos los lados de cada figura.'],
    tarjetas:['Casillas en juego','🧩',[2,4,6],'Completa las multiplicaciones con las fichas. Algunas tienen dos huecos. Toca una ficha y después su casilla o arrástrala. Toca una ficha colocada para devolverla. Usa todas y pulsa Comprobar.'],
    baraja:['Cartas a la mesa','🃏',[2,5,8],'Pulsa Repartir cartas. Cuando se den la vuelta, multiplica sus dos números. El palo y el color solo decoran las cartas.'],
    logistica:['Mi primer presupuesto','📎',[2,4,6],'Es el primer trabajo de Leo en Logística. Tú supervisas sus compras de útiles. Revisa un presupuesto por sede antes de enviárselo a tu jefe.'],
    equipos:['Renovación tecnológica','💻',[2,4,6],'El contrato de equipos está por vencer. Cambiaremos de proveedor. Revisa las nuevas cotizaciones y da el visto bueno a cada sede.'],
    obras:['Inspector de obra','🏗️',[2,4,6],'El nuevo ayudante preparó el pedido de materiales de cada edificio. El ingeniero cuenta contigo para revisar cada importe antes de comprar.'],
    planilla:['Horas extra','🕒',[2,4,6],'Trabajas en Recursos Humanos. El sistema calculó mal algunos pagos. Comprueba las horas extra del mes por la tarifa de cada persona. Solo revisas el pago adicional.'],
    luna:['Misión lunar','🚀',[2,4,6],'Estás en el control de misión de la NASA. Revisa los cálculos de la computadora para que el cohete llegue a la Luna. Tu última hoja autoriza el lanzamiento.'],
    cena:['Cena de Navidad','🎄',[2,4,6],'Cada familia te envió su presupuesto para Nochebuena. Comprueba las compras antes de que salgan al mercado. Si algo falla, te escribirán al grupo familiar.'],
    regalos:['El taller de Papá Noel','🎅',[2,4,6],'¡Jo, jo, jo! ¡Qué alegría verte, duendecito! Ayúdame con la lista de los niños buenos. Multiplica los paquetes por los juguetes que trae cada uno y escribe los totales antes de que salga el trineo.'],
    moda:['Caja de la boutique','👗',[3,6,9],'Atiende a una clienta en la tienda de ropa. Multiplica la cantidad de cada prenda por su precio y cobra cada artículo. Al final entrégale su boleta.'],
    estudiante:['Hoy doy examen','✏️',[5,10,20],'Resuelve cada operación. Puedes revisar y cambiar tus respuestas antes de entregar. Tu nota es sobre 20. Si sacas menos de 15, mamá va a querer hablar contigo.'],
    enigmas:['El factor secreto','🔍',[4,8,15],'Busca dos factores de una cifra. Si hay un número prohibido, evítalo. Cuando veas fichas, usa cada cifra una vez para formar la operación completa. El orden de los factores es libre.'],
    orbita:['Órbita de letras','🪐',[3,6,10],'Toca las letras o desliza el dedo para formar el nombre de un número. Usa todas las letras, sin espacios ni tildes. Después, busca dos factores que den ese número.'],
    frase:['El panel secreto','🔤',[1,3,6],'Tú y Nova juegan por turnos. Elige una letra o intenta resolver el panel con los tres números. Cada letra revela todas sus apariciones. Cuantas más letras se vean, más probable es que Nova resuelva el panel. ¡Gana más paneles que Nova!'],
    raspa:['Raspa y resuelve','🎟️',[3,7,13],'Frota la zona plateada con el dedo o el ratón. Descubre la multiplicación y escribe el resultado para pasar a la siguiente cartilla.'],
    paquetes:['Regalos de Navidad','🎁',[2,4,6],'Elige un regalo y ábrelo. Cada caja esconde entre 1 y 10 operaciones. Resuélvelas para abrir el siguiente regalo.'],
    rieles:['A toda máquina','🛤️',[5,8,12],'Elige equipo y compite hasta la meta de la derecha. Cada acierto impulsa tu vagoneta. Si tardas en responder, perderás velocidad. ¡Llega antes que tu rival!'],
    tortugas:['Tortugas a la meta','🐢',[5,8,12],'Elige tu tortuga. La meta está a la izquierda. Resuelve las multiplicaciones para avanzar por la playa y llegar antes que tu rival.'],
    caracoles:['Rally de caracoles','🐌',[5,8,12],'Elige tu caracol y corre hacia la derecha. Cada acierto te hace avanzar. ¡Encadena varios para ganar velocidad!'],
    sapo:['El sapo glotón','🐸',[5,9,14],'Escribe el resultado de cualquiera de los insectos para que el sapo lo atrape con la lengua. Atrápalos todos antes de perder tus tres vidas.'],
    bomba:['Corta el cable','💣',[3,5,7],'Resuelve la operación y toca el cable que lleva el resultado correcto. Completa todos los cortes antes de que el reloj llegue a cero. ¡Un error y explota la maleta!'],
    rescate:['¡Salva al rey!','👑',[4,6,8],'Resuelve el bloque iluminado bajo los pies del rey para que baje un piso. Cada fallo acerca la trampa. ¡Llévalo hasta la puerta antes de que lo alcance!'],
    ovnis:['Ataque de ovnis','🛸',[7,14,20],'¡Una flota extraterrestre se acerca! Escribe el resultado de cualquier ovni para disparar los láseres antes del choque.'],
    chatarra:['Chatarra espacial','🛰️',[7,14,20],'Los satélites rotos giran hacia tu nave. Calcula sus productos para destruirlos. Puedes empezar por el que prefieras.'],
    aranas:['Arañas mutantes','🕷️',[7,14,20],'¡Arañas gigantes en la cueva! Resuelve las operaciones en cualquier orden. Cada acierto elimina una araña y cada mordida cuesta una vida.'],
    guardia:['Turno de medianoche','🔦',[4,7,10],'Vigila las ventanas hasta las 6 a. m. Resuelve todas las cuentas de un monitor en orden para cerrar o abrir su puerta. Si fallas, cambia esa cuenta. Mantén la puerta cerrada hasta que pase el visitante y vuelve a abrirla para ahorrar energía.'],
    cuarto:['El monstrito nocturno','🌙',[5,8,11],'Ayuda al niño a dormir. Resuelve las multiplicaciones y pulsa la defensa que se ilumina. Cada error o ataque cuesta una vida. ¡Si pierdes todas, el monstrito saltará de frente!'],
    benito:['Rescata a Benito','🐰',[4,8,12],'Tu tío Jairo ya tiene a Benito en su jaula y te propone un trato. «Si aciertas todas mis preguntas, el conejito se queda contigo. Si fallas una, me lo llevo».'],
    plagas:['Exterminador de plagas','🪰',[5,9,14],'¡Hay bichos en la cocina! Escribe el producto de cualquier insecto para apuntar y hacerlo desaparecer. Tienes tres vidas para dejar la cocina impecable.'],
    panaderia:['La panadería','🥖',[3,5,7],'Mira los precios y el dinero que ofrece cada cliente. Ve a la cocina, toma una bolsa y toca el cajón una vez por unidad. Vuelve al mostrador para entregar. ¡Atiende bien a más de la mitad de los clientes!'],
    mutante:['Mutantes radiactivos','☢️',[7,14,20],'¡Hay mutantes entre los residuos radiactivos! Escribe el resultado de cualquiera de ellos para disparar antes de que te alcance.'],
    barcos:['Regata de juguete','⛵',[5,8,12],'Elige tu barquito y llévalo hasta la meta. Cada acierto le da un impulso. Responde varias veces seguidas para mantener la velocidad.'],
    carritos:['Carrera de carritos','🏎️',[5,8,12],'Elige un carrito y corre hasta la bandera a cuadros. Resuelve las multiplicaciones para acelerar y adelantar al rival.'],
    patos:['Patos al vuelo','🦆',[3,6,9],'Cada pato lleva una multiplicación. Escribe el resultado de cualquiera y pulsa Disparar o Intro. ¡Puedes acertar en cualquier orden! Los patos vuelan más rápido en cada ronda. Pierdes una vida por cada uno que se escape.'],
    ascensor:['Ascensor de medianoche','🛗',[20,14,12],'Resuelve el panel. Si las puertas se cierran antes de que llegue un humano, vuelve a abrirlas. Cierra antes de que entre un fantasma.'],
    heroes:['Duelo de héroes','⚡',[1,2,3],'Si fallas o se acaba el tiempo, patea tu rival. Gana quien conecte seis patadas.']
  };
  const juegosAccion=['avion','cesta','carrera','salto','canon','tren','topos','zombis','baile','ninja','alien','vampiro','bateo','porteria','penal','lobo','momia','mezcla','meteoritos','ovnis','chatarra','aranas','mutante'];
  const juegosFinales=[8,12,18];
  const demoras={
    avion:[8,6.5,5],cesta:[8,6.5,5],carrera:[7.8,6.2,4.8],salto:[5.8,4.7,3.8],
    canon:[10,8,6],tren:[9.5,8,6.8],topos:[6,5,4],zombis:[12,9,6],
    baile:[7,5.3,3.8],ninja:[11,8,5.5]
  };
  function grupo(max,n,prioridad=0){
    let cola=[];
    while(cola.length<n){
      const lote=ruedaDePares(max,prioridad);
      if(prioridad)lote.length=Math.min(lote.length,Math.floor((max-prioridad+1)*(max-1)*4/3));
      if(cola.length&&producto(cola.at(-1))===producto(lote[0]))lote.reverse();
      cola.push(...lote);
    }
    return cola.slice(0,n);
  }
  function pistas(max,n,soloFactores=false,prioridad=0){
    const modos=soloFactores?['segundo','primero']:['directa','segundo','primero'];
    return grupo(max,n,prioridad).map((p,i)=>({...p,tipo:modos[i%modos.length]}));
  }
  function sopa(max,d,n,prioridad){
    // Cadenas cortas y diferentes. Siempre queda disponible una solución por filas.
    const lado=[7,9,10][d],objetivos=[],usadas=new Set();
    for(const p of ruedaDePares(max,prioridad)){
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
  // Recorre las cinco especies antes de volver a sortearlas. Si la bolsa
  // se agota en mitad de una oleada, evita repetir una especie en pantalla.
  function repartirEspecies(oleadas){
    let bolsa=[];
    const serie=[];
    for(const n of oleadas){
      const grupo=[];
      for(let i=0;i<n;i++){
        if(!bolsa.length)bolsa=barajar(monstruos);
        const pos=bolsa.findIndex(t=>!grupo.includes(t)&&t!==serie.at(-1));
        const [e]=bolsa.splice(pos,1);
        serie.push(e);grupo.push(e);
      }
    }
    return serie;
  }
  function poblarZombis(g,d,desde=0){
    // Evita resultados idénticos y prefijos como 6 y 63. Así se puede disparar
    // de inmediato, sin elegir un objetivo ni pulsar Intro.
    g.oleadas=oleadas(d,g.meta-desde);
    if(g.tipo==='mezcla')g.especies=repartirEspecies(g.oleadas);
    g.retos=g.retos.slice(0,desde);
    for(const tam of g.oleadas){
      const usados=[];
      for(const p of mazoJuego(g,niveles[d].max)){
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
  function prepararEspecial(g,d,max,n){
    const {tipo,prioridad}=g;
    if(tipo==='profe'){
      g.examenes=rango(n).map(()=>{
        const correctas=azar(1,4);
        return barajar(serieJuego(g,5).map((p,i)=>({...p,valor:i<correctas?producto(p):distinto(p.a,p.b)})));
      });
      return n*(d===1?68:44)+14;
    }
    g.accion=true;g.deporte=true;
    if(tipo==='bateo'){
      g.vidas=[7,5,3][d];g.lapso=[2.4,1.95,1.6][d];
      g.retos=grupo(max,n+g.vidas-1,prioridad).map(p=>({...p,tipo:elegir(['primero','segundo'])}));
      return Math.ceil((n+g.vidas)*(3+g.lapso)+18);
    }
    g.vidas=3;g.minimo=n-2;g.lapso=1;
    const consignas=barajar(rango(n).map(i=>i%2===0));
    g.tiros=consignas.map(buscaCorrecta=>{
      const posicion=azar(0,2);
      const opciones=serieJuego(g,3).map((p,i)=>{
        const vale=(i===posicion)===buscaCorrecta;
        return {...p,valor:vale?producto(p):distinto(p.a,p.b)};
      });
      return {buscaCorrecta,opciones,posicion};
    });
    return (d===1?25:16)*n+12;
  }
  function prepararClinica(g,d,max){
    g.medicinas=[2,5,7][d];
    // Los pesos varían entre pacientes. En Dinámico se refuerzan las tablas del tramo.
    const numeros=rango(max-1,2);
    const dosis=g.minimoFactor===1?[1,...numeros]:numeros;
    const pesos=g.prioridad?barajar([...barajar(numeros.filter(k=>k>=g.prioridad)),...barajar(numeros.filter(k=>k<g.prioridad))].slice(0,3)):barajar(numeros);
    g.pacientes=barajar(mascotas).slice(0,3).map((nombre,j)=>({
      nombre,peso:pesos[j],dosis:barajar(dosis).slice(0,g.medicinas).map(b=>({a:pesos[j],b}))
    }));
    return 15+3*g.medicinas*(d===1?27:16);
  }
  const lado=(figura,i)=>({a:figura[i],b:figura[(i+1)%figura.length]});
  function prepararFiguras(g,d,max){
    const tipos=[[3,3],[4,4],[3,4,3,4]][d];
    g.figuras=[];
    for(const n of tipos){
      const numeros=barajar(rango(max-1,2));
      const foco=g.prioridad||2;
      const valores=numeros.filter(k=>k>=foco).concat(numeros.filter(k=>k<foco)).slice(0,n);
      if(g.minimoFactor===1&&g.figuras.length===1)valores[n-1]=1;
      const anterior=g.figuras.find(f=>f.length===n);
      let figura=barajar(valores);
      // Con tres cifras disponibles cambian de lugar las tres entre rondas.
      if(!d&&anterior)figura=azar(0,1)?[anterior[1],anterior[2],anterior[0]]:[anterior[2],anterior[0],anterior[1]];
      if(anterior&&anterior.join()===figura.join())figura.reverse();
      // Un cuadrado puede tener dos lados opuestos con el mismo producto.
      // Reordenarlos permite que cada casilla pida una respuesta diferente.
      if(n===4&&new Set(figura.map((_,i)=>producto(lado(figura,i)))).size<4){
        figura=figura.slice().sort((a,b)=>a-b);
        [figura[2],figura[3]]=[figura[3],figura[2]];
        if(azar(0,1))figura.reverse();
      }
      g.figuras.push(figura);
    }
    return 16+tipos.reduce((a,b)=>a+b,0)*(d===1?30:17);
  }
  function prepararTarjetas(g,d,max){
    const dobles=[1,2,4][d];
    let h=0;
    const fichas=[],patron=barajar(rango(g.meta));
    g.tarjetas=grupo(max,g.meta,g.prioridad).map((p,i)=>{
      const doble=patron[i]<dobles;
      const extra=doble?(d===2&&patron[i]===3?[0,1]:[patron[i]%2,2]):[(patron[i]-dobles+1)%3];
      const campos=[p.a,p.b,producto(p)].map((k,j)=>{
        if(!extra.includes(j))return null;
        fichas.push(k);return h++;
      });
      return {...p,campos};
    });
    g.fichas=barajar(fichas);
    return 22+fichas.length*(d===1?27:16);
  }
  function leerTarjetas(q,orden){
    return q.tarjetas.map(p=>{
      const originales=[p.a,p.b,producto(p)];
      return p.campos.map((h,i)=>h===null?originales[i]:orden[h]===null?null:q.fichas[orden[h]]);
    });
  }
  // Datos ficticios. Todos los importes conservan las tablas del nivel.
  const sedes=['Lima','Arequipa','Trujillo','Huancayo','Piura','Cusco'];
  const familias=['tía Angélica','tía Enma','tía Soco','tía Peri','Sra. Lucy','tía Flor'];
  const nombresPersonal=['Alma Torres','Bruno Ríos','Carlos Solís','Diana Ruiz','Elsa Gómez','Felipe Peña','Gloria Valle','Hugo Soto','Iris Vargas','Joel Cruz',
    'Karla Paz','Luis Mora','María León','Nilton Vega','Olga Neira','Pedro Solano','Rosa Suárez','Sergio Gil','Teresa Díaz','Víctor Silva',
    'Andrea Meza','Beto Rojas','Camila Peña','Diego Salas','Emma Rivas','Franco Luna','Gaby Pérez','Inés Ponce','Mario Rey','Luz Flores'];
  const pedidos=['Pelotas','Carritos','Muñecas','Peluches','Rompecabezas','Libros','Trompos','Títeres','Cometas','Trenes','Robots','Dinosaurios','Bloques','Ositos','Aviones','Burbujas'];
  const suministros={
    logistica:['Lapiceros','Resmas A4','Fólderes','Fásteners','Engrapadoras','Tóner','Notas adhesivas','Teclados','Mouse','Cuadernillos','Cables USB','Perforadoras','Correctores','Clips','Cintas','Sobres','Sellos','Plumones','Archivadores','Tijeras'],
    equipos:['Computadoras','Teclados','Monitores','Mouse','Impresoras','Terminales POS','Celulares','Proyectores','Teléfonos fijos','Laptops','Escáneres','Tabletas','Cámaras web','Routers','Discos SSD','Audífonos','Micrófonos','Servidores','Reguladores','Parlantes'],
    obras:['Bolsas de cemento','Ladrillos','Tubos de PVC','Vigas','Varillas de acero','Baldosas','Tablones','Sacos de arena','Mallas de acero','Cajas de clavos','Planchas de yeso','Tejas','Perfiles de acero','Rollos de cable','Galones de pintura','Cajas de tornillos','Sacos de cal','Losetas','Barras de cobre','Vidrios'],
    cena:['Pollo al horno','Anticuchos','Pavo','Panetones','Chocolate','Bocaditos','Ensaladas','Puré de manzana','Arroz árabe','Leche','Galletas','Turrones','Duraznos','Flan','Empanadas','Tamales','Puré de papa','Refrescos','Tazas de café','Sándwiches']
  };
  const prendas=['Polo','Casaca','Pantalón','Vestido','Falda','Polera','Camisa','Chompa','Short','Blusa','Abrigo','Bufanda','Medias','Gorra','Chaleco'];
  const informes=['logistica','equipos','obras','planilla','luna','cena','regalos'];
  const fasesLuna=[
    ['Torre de salida','Válvulas','Sensores','Anclajes','Baterías','Cables'],
    ['Propulsión','Inyectores','Turbinas','Bobinas','Filtros','Bombas'],
    ['Órbita terrestre','Señales','Enlaces','Lecturas','Fotografías','Pulsos'],
    ['Ruta lunar','Tramos','Maniobras','Coordenadas','Mensajes','Mapas'],
    ['Módulo de descenso','Motores','Antenas','Paneles','Cámaras','Faros'],
    ['Alunizaje','Muestras','Herramientas','Sondas','Balizas','Rocas']
  ];
  function documentos(g,d,max){
    const {tipo,meta,prioridad}=g;
    const regalos=tipo==='regalos';
    const titulos=tipo==='luna'?fasesLuna.map(x=>x[0]):
      tipo==='cena'?barajar(familias):tipo==='obras'?barajar(['Torre del Sol','Edificio Mirador','Torre del Mar','Edificio Alameda','Residencial Sur','Torre del Valle']):
      regalos?barajar(['Estrellas','Campanas','Renos','Copos de nieve','Muérdagos','Cascabeles']):barajar(sedes);
    const equipo=barajar(nombresPersonal);
    const seleccion=suministros[tipo]?barajar(suministros[tipo]):[];
    const pares=serieJuego(g,meta*5);
    if(tipo==='luna')g.incidente=elegir(['explosion','desvio']);
    g.informes=titulos.slice(0,meta).map((titulo,i)=>{
      const correctas=azar(1,4),orden=barajar(rango(5));
      const juguetes=regalos?barajar(pedidos).slice(0,4):[];
      if(regalos)juguetes.splice(azar(2,4),0,juguetes[0]);
      const filas=rango(5).map(j=>{
        const k=i*5+j,{a,b}=pares[k];
        const nombre=tipo==='luna'?fasesLuna[i][j+1]:tipo==='planilla'?equipo[k]:
          regalos?equipo[k].split(' ')[0]:seleccion[k%seleccion.length];
        if(regalos)return {nombre,a,b,juguete:juguetes[j]};
        return {nombre,a,b,valor:orden[j]<correctas?a*b:distinto(a,b)};
      });
      return {titulo,filas};
    });
    return 15+meta*(regalos?(d===1?112:76):(d===1?70:46));
  }
  // La evaluación es por fila. Un error de más y otro de menos no se compensan.
  function revisarHoja(hoja,marcas){
    const fallos=[];
    let total=0;
    hoja.filas.forEach((p,j)=>{
      const exacto=producto(p);
      total+=exacto;
      const bien=p.juguete?String(marcas[j])===String(exacto):marcas[j]===Number(exacto===p.valor);
      if(!bien)fallos.push(j);
    });
    return {marcas:marcas.slice(),fallos,total};
  }
  // Reglas que comparten el selector libre, la ronda final y Dinámico.
  const aventuras=['estudiante','enigmas','orbita','frase','raspa','paquetes','rieles','tortugas','caracoles','sapo','bomba','rescate','guardia','cuarto','benito','plagas','panaderia','barcos','carritos','patos','heroes','ascensor'];
  const sinEspacios=s=>normalizar(s).toUpperCase().replaceAll(' ','');
  function parejasDe(n,min,max){
    const lista=[];
    for(let a=min;a*a<=n&&a<=max;a++)if(n%a===0&&n/a<=max)lista.push({a,b:n/a});
    return lista;
  }
  function aceptaPareja(p,a,b,min,max){
    return [a,b].every(v=>Number.isInteger(v)&&v>=min&&v<=max&&v!==p.prohibido)&&a*b===producto(p);
  }
  function aceptaCifras(p,cifras,min){
    if(cifras.length!==p.fichas.length||cifras.slice().sort().join('')!==p.fichas.slice().sort().join(''))return false;
    const [a,b,...resto]=cifras;
    return a>=min&&b>=min&&a<=9&&b<=9&&String(a*b)===resto.join('');
  }
  function desordenar(texto){
    const letras=barajar([...texto]);
    if(letras.join('')===texto)letras.push(letras.shift());
    return letras;
  }
  function crearEnigmas(g,d,max){
    const min=g.minimoFactor,lim=Math.min(9,max),n=g.meta;
    const disponibles=rango(lim-min+1,min).flatMap(a=>rango(lim-a+1,a).map(b=>({a,b})));
    const numeros=[...new Set(disponibles.map(producto))];
    const ambiguos=numeros.filter(v=>parejasDe(v,min,9).length>1);
    const otros=bolsa(numeros),varios=bolsa(ambiguos.length?ambiguos:numeros);
    const conFichas=bolsa(disponibles.filter(p=>producto(p)>=10));
    const salidas=new Set();
    return rango(n).map(i=>{
      if(i%2){
        const p=conFichas(),fichas=desordenar(''+p.a+p.b+producto(p)).map(Number);
        return {...p,fichas};
      }
      const excluir=i%4===0;
      let r=excluir?varios():otros();
      for(let j=0;j<numeros.length&&salidas.has(r);j++)r=otros();
      salidas.add(r);
      const opciones=parejasDe(r,min,9);
      const p=elegir(opciones.filter(k=>k.b<=lim));
      const rival=opciones.find(k=>k.a!==p.a);
      const prohibido=excluir?(rival?elegir([rival.a,rival.b]):elegir(rango(10-min,min).filter(x=>x!==p.a&&x!==p.b))):null;
      return {...p,prohibido};
    });
  }
  function fraseDe(p,modelo){
    const a=letras(p.a),b=letras(p.b),r=letras(producto(p));
    return normalizar([
      `${a} por ${b} es ${r}`,
      `${a} veces ${b} resulta ${r}`,
      `${r} es el producto de ${a} y ${b}`,
      `multiplica ${a} por ${b} y obtienes ${r}`,
      `${a} por ${b} da ${r}`,
      `${r} es igual a ${a} por ${b}`
    ][modelo]).toUpperCase();
  }
  const mascara=(frase,dichas)=>[...frase].map(c=>c===' '||dichas.includes(c)?c:'_').join('');
  // Cuenta posiciones reveladas, incluidas las repeticiones, sin contar espacios.
  function estadoPanel(frase,dichas){
    const letras=[...frase].filter(c=>c!==' ');
    const avance=Math.floor(100*letras.filter(c=>dichas.includes(c)).length/letras.length);
    const probabilidad=avance>=99?90:avance>=90?50:avance>=80?35:avance>=70?20:
      avance>=60?10:avance>=50?5:avance>=40?2:0;
    return {avance,probabilidad};
  }
  function juegaNova(p,dichas,tirada=Math.random()){
    const {probabilidad}=estadoPanel(p.frase,dichas);
    if(tirada<probabilidad/100)return {resuelve:true};
    const libres=[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'].filter(c=>!dichas.includes(c));
    const frecuentes=libres.filter(c=>'AEOSRNITULCDPM'.includes(c));
    return {letra:libres.length?elegir(frecuentes.length&&Math.random()<.74?frecuentes:libres):null};
  }
  function cantidadPatos(d,sorteo=azar(1,100)){
    if(d<2)return d+1;
    // En Avanzado los grupos de cuatro son poco frecuentes.
    return sorteo<=20?1:sorteo<=60?2:sorteo<=95?3:4;
  }
  function prepararPatos(g,d){
    g.vidas=3;g.plazo=[12,9,7][d];
    g.retos=[];g.vuelos=[];
    let mazo=mazoJuego(g);
    let colores=[];
    for(let r=0;r<g.meta;r++){
      const tam=cantidadPatos(d),vistos=new Set(),usados=new Set(),vivos=[];
      const rumbo=azar(0,1);
      for(let j=0;j<tam;j++){
        // Dos multiplicaciones equivalentes no pueden compartir la pantalla.
        if(!mazo.some(p=>!vistos.has(producto(p))))mazo=mazoJuego(g);
        const k=mazo.findIndex(p=>!vistos.has(producto(p)));
        const [p]=mazo.splice(k,1);
        vistos.add(producto(p));
        if(!colores.length)colores=barajar([0,1,2,3]);
        const [color]=colores.splice(colores.findIndex(c=>!usados.has(c)),1);
        usados.add(color);
        vivos.push(g.retos.length);
        g.retos.push({...p,color,rumbo,fase:azar(0,99)/100});
      }
      g.vuelos.push(vivos);
    }
  }
  // El tiempo extra para responder a varios objetivos no disminuye su velocidad.
  const crucePato=(q,r)=>q.plazo-r*.35;
  const plazoPato=(q,r)=>crucePato(q,r)+3*(q.vuelos[r].length-1);
  function buscarPato(q,activos,n){
    return activos.find(k=>producto(q.retos[k])===n);
  }
  // Cada duelo dura entre seis y once ataques. Se guarda el orden completo al elegir héroe.
  function actualizarDuelo(q,m,d){
    if(q.tipo!=='heroes'||q.cuota)return false;
    // Mantén el rival y las operaciones de una partida anterior. Añade las vidas nuevas
    // sin resucitar a un oponente que ya perdió el combate.
    const nuevo=minijuego('heroes',d,q.prioridad!=null,q.tabla);
    const extra=nuevo.resistencia-q.resistencia;
    if(m){
      if(m.energia>0)m.energia+=extra;
      if(m.energiaRival>0)m.energiaRival+=extra;
      m.primera=null;
    }
    q.resistencia=nuevo.resistencia;q.cuota=nuevo.cuota;
    q.retos.push(...nuevo.retos.slice(q.retos.length));
    q.minimoFactor=Math.min(nuevo.minimoFactor,q.minimoFactor);
    return true;
  }
  function iniciarDuelo(q,m,heroe){
    if(!luchadores[heroe]||m.rivales)return false;
    const rivales=barajar(rango(luchadores.length).filter(i=>i!==heroe)).slice(0,q.meta);
    Object.assign(m,{heroe,rivales,duelo:0,i:0,bien:0});
    return prepararCombate(q,m);
  }
  function prepararCombate(q,m){
    Object.assign(m,{energia:q.resistencia,energiaRival:q.resistencia,t:0,estadoDuelo:'pelea',primera:null,ultimoGolpe:null});
    return true;
  }
  function siguienteDuelo(q,m){
    if(m.estadoDuelo!=='pase'||m.duelo+1>=m.rivales.length)return false;
    m.duelo++;
    return prepararCombate(q,m);
  }
  function patada(q,m,respuesta){
    if(m.estadoDuelo!=='pelea')return null;
    const par=q.retos[m.i++];
    const acierto=respuesta!==null&&respuesta===producto(par);
    m.t=0;
    if(acierto){
      m.bien++;
      if(q.cuota===2&&!m.primera){
        m.primera=par;
        return {par,acierto,parcial:true};
      }
      m.energiaRival--;
      if(!m.energiaRival)m.estadoDuelo=m.duelo+1===m.rivales.length?'victoria':'pase';
    }else{
      m.energia--;
      if(!m.energia)m.estadoDuelo='derrota';
    }
    m.ultimoGolpe={par,primera:m.primera,acierto,agotado:respuesta===null};
    m.primera=null;
    return m.ultimoGolpe;
  }
  // Distribuciones de 15 humanos. En avanzado varían también los grupos
  // adicionales, conservando las tres situaciones mixtas más importantes.
  function prepararAscensor(g,d){
    const extra=elegir([
      ['F','HF','HHH','HHHF','FFFF'],
      ['H','HF','FFF','HHHH','HFFF'],
      ['H','HF','HFF','HHHF','HFFF']
    ]);
    const tipos=[
      [...Array(15).fill('H'),...Array(5).fill('F')],
      ['H','H','H','H','H','H','F','HH','HH','HH','HF','HF','HF','FF'],
      ['H','F','HH','FF','HHF','HFF','HHFF',...extra]
    ][d];
    g.cuota=d+1;
    g.maxVisitantes=[1,2,4][d];
    g.objetivo=15;g.minimoRescate=Math.floor(g.objetivo/2)+1;
    g.plazo=[10,14,18][d];g.duracionCierre=3;
    g.pasillos=rango(g.meta).map(bolsa(rango(8)));
    const individual=bolsa([0,1,2]);
    let anterior=-1;
    let orden=barajar(tipos);
    for(let i=0;i<24;i++){
      if(!/HHHHHH/.test(orden.map(t=>t.includes('F')?'F':'H').join(''))&&
        (!d||orden.slice(0,3).some(t=>t.length===g.maxVisitantes)))break;
      orden=barajar(tipos);
    }
    g.grupos=orden.map(tipo=>{
      const n=tipo.length,personas=n===1?[individual()]:barajar([0,1,2]).slice(0,n);
      if(n===1&&personas[0]===anterior)personas[0]=individual();
      anterior=n===1?personas[0]:-1;
      const posiciones=barajar(rango(n));
      if(n===4){
        // Separar las dos apariciones del mismo personaje a ambos lados.
        personas.push(personas[0]);
        if(Math.abs(posiciones[0]-posiciones[3])<2){
          const k=posiciones.findIndex(c=>Math.abs(c-posiciones[0])>=2);
          [posiciones[k],posiciones[3]]=[posiciones[3],posiciones[k]];
        }
      }
      return Array.from(tipo,(letra,j)=>({
        persona:personas[j],carril:posiciones[j],fantasma:letra==='F'
      }));
    });
    distribuirLlegadas(g,d,0);
    g.retos=serieJuego(g,g.meta*g.cuota);
  }
  function distribuirLlegadas(g,d,desde){
    const pisos=rango(g.meta-desde,desde);
    const posibles=barajar(pisos.filter(i=>!g.grupos[i][0].fantasma));
    const espectros=barajar(pisos.filter(i=>g.grupos[i][0].fantasma));
    // Hay pasajeros rápidos y lentos en cada descenso. Algunos pisos solo
    // tienen fantasmas lejanos, para que reabrir no sea siempre lo correcto.
    const lentos=new Set(posibles.slice(0,Math.ceil(posibles.length/2)));
    if(espectros.length>1)lentos.add(espectros[0]);
    const parejas=posibles.filter(i=>g.grupos[i].filter(v=>!v.fantasma).length>1);
    if(parejas.length)lentos.add(parejas[0]);
    for(const i of pisos){
      const fila=g.grupos[i],n=fila.length,h=fila.filter(v=>!v.fantasma).length;
      const lejos=lentos.has(i);
      const mixto=lejos&&h>1&&(i===parejas[0]||azar(0,1));
      const rapidos=lejos?(mixto?azar(1,h-1):0):n;
      const limite=g.plazo;
      // Ningún visitante cruza durante el cierre automático ni durante
      // la inversión de la marcha. Las dos decisiones tienen tiempo útil.
      const corto=limite-azar(6,h<n?19:31)/10;
      const largo=limite+g.duracionCierre+azar(14,25)/10;
      const ultimoRapido=corto-(!lejos&&h<n?4:0);
      const primerFantasma=!lejos?corto:largo+(h?4+1.65*(h-1-rapidos):0);
      const cerca=azar(53,64)/100,fondo=azar(24,32)/100;
      const tarde=d===2&&((n===4&&h===2)||azar(1,3)===1);
      fila.forEach((v,j)=>{
        const veloz=j<rapidos;
        // La profundidad inicial y la hora de llegada siguen el mismo
        // orden. Quien viene detrás no puede adelantar a nadie.
        v.inicio=d===0 ? .20:veloz?cerca-.074*j:fondo-.033*(j-rapidos);
        v.llega=v.fantasma?primerFantasma+1.38*(j-h):
          veloz?ultimoRapido-1.65*(Math.min(rapidos,h)-1-j):largo+1.65*(j-rapidos);
        v.llega=Math.round(v.llega*100)/100;
        if(!v.fantasma){v.revela=0;return}
        const cambioTardio=tarde&&(n===4&&h===2||j===h||azar(0,1));
        const momento=cambioTardio?primerFantasma-azar(25,35)/10:
          Math.min(primerFantasma-3.5,v.llega*azar(36,69)/100);
        v.revela=Math.max(2.3,Math.round(momento*100)/100);
      });
    }
  }
  function reiniciarPuerta(q,m){
    m.limite=q.plazo;m.reabiertaEn=null;m.desdeApertura=0;
    m.anchoAlCerrar=1;m.motivo='';
  }
  function iniciarAscensor(q,m){
    Object.assign(m,{estadoAsc:'bajada',i:0,t:0,sub:0,entraron:0,fuera:0,automatico:false,
      rescatados:0,rechazados:0,bien:0,instante:0,intruso:false});
    reiniciarPuerta(q,m);
  }
  function actualizarAscensor(q,m,d){
    if(q.tipo!=='ascensor'||q.duracionCierre)return false;
    if(q.grupos&&m){
      // Una partida iniciada mantiene la composición del recorrido,
      // los pasos ya dados, la cuenta en curso y los rescates conseguidos.
      q.duracionCierre=3;q.maxVisitantes=[1,2,4][d];
      reiniciarPuerta(q,m);
      if(m.estadoAsc==='cierre')m.motivo=m.automatico?'completo':'manual';
      const desde=Math.min(q.meta,m.i+(m.estadoAsc==='bajada'?0:1));
      for(const fila of q.grupos.slice(0,desde))for(const v of fila)v.inicio=.20;
      distribuirLlegadas(q,d,desde);
      return true;
    }
    const nuevo=minijuego('ascensor',d,q.prioridad!=null,q.tabla);
    if(m){
      // Las partidas más antiguas tenían un solo visitante por piso.
      const {rescatados=0,rechazados=0,bien=0}=m;
      const hechos=[];
      for(let i=0;i<rescatados;i++){
        let j=nuevo.grupos.findIndex(fila=>fila.length===1&&!fila[0].fantasma);
        if(j<0)j=nuevo.grupos.findIndex(fila=>fila.filter(v=>!v.fantasma).length===1);
        if(j>=0)hechos.push(...nuevo.grupos.splice(j,1));
        else{
          // Repartir un humano de un grupo doble sin añadir otro piso.
          const fila=nuevo.grupos.find(f=>f.filter(v=>!v.fantasma).length>1);
          const k=nuevo.grupos.findIndex(f=>f.every(v=>v.fantasma));
          fila.filter(v=>!v.fantasma).at(-1).fantasma=true;
          nuevo.grupos[k][0].fantasma=false;
          hechos.push(...nuevo.grupos.splice(k,1));
        }
      }
      for(let i=0;i<rechazados;i++){
        const j=nuevo.grupos.findIndex(fila=>fila.every(v=>v.fantasma));
        if(j>=0)hechos.push(...nuevo.grupos.splice(j,1));
      }
      nuevo.grupos.unshift(...hechos);
      distribuirLlegadas(nuevo,d,hechos.length);
      iniciarAscensor(nuevo,m);
      Object.assign(m,{i:hechos.length,rescatados,rechazados,bien});
      delete m.vidas;delete m.visita;delete m.accionAsc;delete m.aciertoAsc;
    }
    delete q.vidas;delete q.visitas;
    Object.assign(q,nuevo);
    return true;
  }
  const pisoAscensor=(q,m)=>q.meta+1-m.i;
  const cuentaAscensor=(q,m)=>q.retos[m.i*q.cuota+m.sub];
  const proximoAscensor=(q,m)=>q.grupos[m.i]?.[m.entraron];
  const cerrandoAscensor=(q,m)=>m.estadoAsc==='visita'&&m.t>=m.limite&&m.t<m.limite+q.duracionCierre;
  const listoAscensor=(q,m)=>m.estadoAsc==='visita'&&m.sub===q.cuota&&m.t<m.limite+q.duracionCierre&&m.t<proximoAscensor(q,m).llega;
  function resolverAscensor(q,m,n){
    if(m.estadoAsc!=='visita'||m.sub>=q.cuota||m.t>=m.limite+q.duracionCierre||m.t>=proximoAscensor(q,m).llega)return null;
    if(n!==producto(cuentaAscensor(q,m)))return false;
    m.bien++;m.sub++;
    return true;
  }
  function anchoPuertaAscensor(q,m){
    function curva(x){
      x=Math.min(1,Math.max(0,x));
      return x*x*(3-2*x);
    }
    if(m.estadoAsc==='llegada')return 0;
    if(m.estadoAsc==='bajada')return curva((m.t-.35)/.96);
    if(m.estadoAsc==='cierre')return m.anchoAlCerrar*(1-curva((m.t-(m.motivo==='completo' ? .64:0))/.76));
    if(m.t>=m.limite)return 1-curva((m.t-m.limite)/q.duracionCierre);
    if(m.reabiertaEn!==null)return m.desdeApertura+(1-m.desdeApertura)*curva((m.t-m.reabiertaEn)/.8);
    return 1;
  }
  function reabrirAscensor(q,m){
    if(!cerrandoAscensor(q,m)||!listoAscensor(q,m))return false;
    m.desdeApertura=anchoPuertaAscensor(q,m);
    m.reabiertaEn=m.t;
    m.limite=m.t+q.plazo;
    return true;
  }
  function terminarParada(q,m,motivo){
    const pendientes=q.grupos[m.i].slice(m.entraron);
    m.anchoAlCerrar=anchoPuertaAscensor(q,m);
    m.motivo=motivo;m.automatico=motivo!=='manual';
    m.fuera+=pendientes.filter(v=>!v.fantasma).length;
    m.rechazados+=pendientes.filter(v=>v.fantasma).length;
    m.instante=m.t;m.t=0;m.estadoAsc='cierre';
  }
  function cerrarAscensor(q,m){
    if(!listoAscensor(q,m))return false;
    terminarParada(q,m,'manual');
    return true;
  }
  function tiempoAscensor(q,m,dt){
    const antes=m.estadoAsc;
    if(antes==='victoria'||antes==='derrota')return null;
    const cerrando=cerrandoAscensor(q,m);
    m.t+=dt;
    if(antes==='bajada'&&m.t>=1.35){
      m.estadoAsc='visita';m.t=0;
    }else if(antes==='visita'){
      const previos=m.entraron,fila=q.grupos[m.i],fin=m.limite+q.duracionCierre;
      while(m.entraron<fila.length&&fila[m.entraron].llega<fin&&m.t>=fila[m.entraron].llega){
        if(fila[m.entraron].fantasma){
          m.intruso=true;m.estadoAsc='derrota';
          return 'derrota';
        }
        m.rescatados++;m.entraron++;
      }
      if(m.entraron===fila.length)terminarParada(q,m,'completo');
      else if(m.t>=fin)terminarParada(q,m,'tiempo');
      else if(m.entraron!==previos)return 'pasajero';
      else if(!cerrando&&cerrandoAscensor(q,m))return 'cerrando';
    }else if(antes==='cierre'&&m.t>=(m.motivo==='completo'?2.05:1.55)){
      m.i++;m.t=0;m.instante=0;m.sub=0;m.entraron=0;m.automatico=false;
      reiniciarPuerta(q,m);
      m.estadoAsc=m.i===q.meta?'llegada':'bajada';
    }else if(antes==='llegada'&&m.t>=1.1){
      m.estadoAsc=m.rescatados>=q.minimoRescate?'victoria':'derrota';
    }
    return antes!==m.estadoAsc?m.estadoAsc:null;
  }
  function generarAventura(g,d,max){
    const {tipo,meta:n,prioridad}=g;
    g.aventura=true;g.maximo=max;g.minimoFactor??=2;
    const serie=k=>serieJuego(g,k);
    if(tipo==='guardia'){
      // Las dos entradas alternan por parejas. No se repite un personaje hasta ver a los tres.
      const visitante=bolsa([0,1,2]);
      const lados=rango(Math.ceil(n/2)).flatMap(()=>barajar([0,1]));
      g.visitas=rango(n).map(i=>({lado:lados[i],actor:visitante()}));
      g.cuota=d+1;
      g.retos=serie((n*4+4)*g.cuota);
      g.plazo=[12,14,16][d];g.bateria=[106,99,92][d];g.tregua=[6,7,8][d];
      return 0;
    }
    if(tipo==='panaderia'){
      // Cada artículo tiene un precio fijo durante la partida.
      g.precios=[[2,3,4],[2,3,6,4,5],[2,4,8,6,7,9]][d].slice();
      if(max===11)g.precios=[2,5,11,7,8,10];
      const articulo=bolsa(rango(g.precios.length)),cantidad=bolsa(rango(max-1,2));
      g.retos=rango(n).map(i=>{
        const item=articulo();
        return {item,a:g.precios[item],b:cantidad(),cliente:i};
      });
      return n*(d===1?40:30);
    }
    if(tipo==='ascensor'){prepararAscensor(g,d);return 0}
    if(tipo==='heroes'){
      g.resistencia=6;g.cuota=d===2?2:1;g.plazo=[12,9,7][d];
      g.retos=serie(n*(2*g.resistencia-1)*g.cuota);
      return 0;
    }
    if(tipo==='patos'){prepararPatos(g,d);return 0}
    if(tipo==='cuarto'){
      g.vidas=[5,4,3][d];g.cuota=[2,4,6][d];g.plazo=[32,42,42][d];
      g.rincones=rango(n).map(bolsa([0,1,2,3]));
      g.retos=serie(n*g.cuota);
      return 0;
    }
    if(tipo==='benito'){
      g.retos=serie(n);
      return [0,130,108][d];
    }
    if(tipo==='sapo'||tipo==='plagas'){
      g.vidas=3;
      // Al acertar se captura un insecto, sin tener que apuntar ni distinguir productos iguales.
      g.retos=cartas(max,n,prioridad);
      g.bichos=rango(n).map(bolsa(['mosca','hormiga','mosquito','cucaracha']));
      return [0,120,108][d];
    }
    if(tipo==='bomba'){
      g.retos=serie(n).map(p=>({...p,cables:opciones(p.a,p.b)}));
      return [60,55,49][d];
    }
    if(tipo==='rescate'){
      g.retos=serie(n);g.vidas=3;g.trampa=elegir(['fuego','puas']);
      return [0,90,64][d];
    }
    if(tipo==='enigmas'){
      g.retos=crearEnigmas(g,d,max);
      return n*(d===1?55:38)+15;
    }
    if(tipo==='orbita'){
      g.retos=cartas(max,n,prioridad).map(p=>{
        const palabra=sinEspacios(letras(producto(p)));
        return {...p,palabra,fichas:desordenar(palabra)};
      });
      return n*(d===1?90:68)+20;
    }
    if(tipo==='frase'){
      const modelo=bolsa(rango(6));
      g.retos=serie(n).map(p=>{
        const k=modelo();
        return {...p,modelo:k,frase:fraseDe(p,k)};
      });
      return n*(d===1?110:80)+20;
    }
    if(tipo==='paquetes'){
      g.cajas=rango(n).map(()=>serie(azar(1,10)));
      return 10*n+g.cajas.flat().length*(d===1?26:16);
    }
    g.retos=serie(n);
    if(esCarrera(tipo)){
      g.duracion=[65,58,49][d];
      g.impulso=[1.18,1,.86][d];
      return 0; // El rival marca el tiempo a partir de la salida.
    }
    return 14+n*(tipo==='raspa'?(d===1?32:21):(d===1?28:17));
  }
  function calificarExamen(g,respuestas){
    const marcas=g.retos.map((p,i)=>producto(p)===Number(respuestas[i]));
    const bien=marcas.filter(Boolean).length;
    return {marcas,bien,nota:20*bien/g.meta};
  }
  function ampliar(g,d){
    const tipo=g.tipo,max=g.maximo??niveles[d].max,n=nuevos[tipo][2][d];
    g.meta=n;
    if(aventuras.includes(tipo))return generarAventura(g,d,max);
    if(informes.includes(tipo))return documentos(g,d,max);
    if(tipo==='baraja'){
      g.rondas=n;
      g.manos=serieJuego(g,n).map(p=>({...p,palos:barajar(rango(4)).slice(0,2)}));
      return 15+n*(d===1?25:16);
    }
    if(tipo==='moda'){
      const items=barajar(rango(prendas.length));
      g.lista=serieJuego(g,n).map((p,i)=>({...p,item:items[i]}));
      return 15+n*(d===1?27:17);
    }
    if(tipo==='tarjetas')return prepararTarjetas(g,d,max);
    if(tipo==='veterinaria')return prepararClinica(g,d,max);
    if(tipo==='figuras')return prepararFiguras(g,d,max);
    if(['profe','bateo','porteria','penal'].includes(tipo))return prepararEspecial(g,d,max,n);
    if(juegosAccion.includes(tipo)){
      g.accion=true;
      g.vidas=tipo==='baile'?[13,9,5][d]:(esHorda(tipo)||tipo==='ninja')?[9,6,3][d]:[7,5,3][d];
      g.lapso=demoras[esHorda(tipo)?'zombis':tipo][d];
      g.retos=serieJuego(g,n);
      if(esHorda(tipo))poblarZombis(g,d);
      g.inverso=azar(0,1);
      const margen=['tren','salto','topos'].includes(tipo)?2.8:1.2;
      return Math.max(65,Math.ceil((n+g.vidas)*g.lapso*margen+12));
    }
    if(tipo==='sopa'){Object.assign(g,sopa(max,d,n,g.prioridad));return 25+n*(d===1?58:46)}
    if(tipo==='fichas'){
      g.pistas=barajar(pistas(max,n,false,g.prioridad));g.fichas=barajar(g.pistas.map(esperada));
      return 24+n*(d===1?22:16);
    }
    if(tipo==='candado'){
      g.digitos=d===2?4:3;
      g.claves=rango(n).map(()=>pistas(max,max>9?55:g.digitos,true,g.prioridad)
        .filter(p=>esperada(p)<10).slice(0,g.digitos));
      return 22+n*g.digitos*(d===1?23:18);
    }
    g.pistas=pistas(max,n,false,g.prioridad).map((p,i)=>({...p,sentido:i%2?-1:1}));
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
    if(n===100)return 'cien';
    if(n>100&&n<200)return 'ciento '+letras(n-100);
    if(n<30) return simples[n];
    const base = ['treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'][Math.floor(n/10)-3];
    return base + (n%10?' y '+simples[n%10]:'');
  }
  const normalizar = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ');
  const esPalabra = (s,n) => normalizar(s)===normalizar(letras(n));
  const producto = ({a,b}) => a*b;
  const formula = ({a,b}) => a+' × '+b+' = '+a*b;
  function distinto(a,b){
    return elegir([a*b+1, a*b-1, a*b+a, a*b-b, a*b-2, a*b+b].filter(n=>n>0 && n!==a*b && n<=(a*b>81?121:81)));
  }
  function opciones(a,b){
    const n=a*b;
    const otros = barajar([...new Set([n+1,n-1,n+a,n-a,n+b,n-b,n+2,n-2,2,4,6,8])]
      .filter(x=>x>0 && x<=(n>81?121:81) && x!==n));
    return barajar([n,...otros.slice(0,3)]);
  }
  // Las tablas ordinarias se generan sin 0 ni 1. Las excepciones se aplican
  // al final y solo a juegos que piden directamente el producto.
  function ruedaDePares(max,prioridad=0,min=2){
    const nums=rango(max-min+1,min);
    const pares=barajar(nums.flatMap(a=>nums.map(b=>({a,b}))));
    if(!prioridad)return pares;
    const fuertes=pares.filter(p=>p.a>=prioridad),otras=pares.filter(p=>p.a<prioridad);
    const lista=[];
    while(fuertes.length){
      const lote=fuertes.splice(0,3);
      if(otras.length)lote.push(otras.pop());
      lista.push(...barajar(lote));
    }
    return lista.concat(otras);
  }
  function mazoJuego(g,limite){
    const max=g.maximo??limite;
    if(!g.tabla)return ruedaDePares(max,g.prioridad);
    return barajar(rango(max-1,2)).map(b=>({a:g.tabla,b}));
  }
  function serieJuego(g,n){
    if(!g.tabla)return grupo(g.maximo,n,g.prioridad);
    const sacar=bolsa(rango(g.maximo-1,2));
    return rango(n).map(()=>({a:g.tabla,b:sacar()}));
  }
  function cartas(max,cantidad,prioridad=0){
    const lista=[], vistos=new Set();
    for(const p of ruedaDePares(max,prioridad)){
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
  const celda = (i,ancho=8) => ({a:2+Math.floor(i/ancho), b:2+i%ancho});
  const alimentos = [
    ['Carne','🥩','kilo'],['Manzanas','🍎','kilo'],['Zanahorias','🥕','kilo'],
    ['Leche','🥛','caja'],['Huevos','🥚','paquete'],['Arroz','🍚','kilo'],
    ['Pan','🥖','bolsa'],['Queso','🧀','pieza'],['Jugo','🧃','caja'],
    ['Galletas','🍪','paquete'],['Yogur','🥣','vaso'],['Maíz','🌽','unidad'],['Atún','🐟','lata']
  ];
  // Estos juegos permiten fijar el primer factor de TODAS sus cuentas.
  // Las actividades con precios fijos o reglas geométricas se reservan para las mezclas.
  const juegosTabla=juegos.filter(t=>esHorda(t)||esCarrera(t)||informes.includes(t)||
    ['memoria','ruleta','dados','rodillos','caja','tres','puente','profe','porteria','penal',
     'baile','ninja','moda','baraja','estudiante','raspa','paquetes','bomba','rescate',
     'guardia','cuarto','benito','patos','heroes','ascensor','frase'].includes(t));
  function admiteBreves(t){
    return esHorda(t)||esCarrera(t)||['patos','heroes','ascensor','baile','ninja','raspa','cuarto','benito'].includes(t);
  }
  function incluirBreves(g){
    // A lo sumo una cuenta sencilla por cada ocho, alternando 0 y 1.
    // Nunca se cambia el primer factor de una tabla dirigida.
    if(!admiteBreves(g.tipo))return;
    const grupos=g.vuelos||[];
    if(g.oleadas){
      let pos=0;
      for(const n of g.oleadas){grupos.push(rango(n,pos));pos+=n}
    }
    const total=g.retos.length;
    if(!grupos.length)for(let i=0;i<total;i++)grupos.push([i]);
    const cantidad=Math.min(grupos.length,Math.floor((total+azar(0,7))/8));
    const offset=azar(0,1);
    for(let j=0;j<cantidad;j++){
      const desde=Math.floor(j*grupos.length/cantidad);
      const hasta=Math.floor((j+1)*grupos.length/cantidad);
      const f=(offset+j)%2;
      // Cada blanco simultáneo debe conservar una respuesta inequívoca.
      for(const ids of barajar(grupos.slice(desde,hasta))){
        const candidatos=[];
        for(const k of ids){
          const otros=ids.filter(i=>i!==k).map(i=>String(producto(g.retos[i])));
          for(const x of g.tabla?[g.tabla]:rango(g.maximo-1,2)){
            const v=String(f*x);
            if(otros.some(o=>g.oleadas?(v.startsWith(o)||o.startsWith(v)):o===v))continue;
            candidatos.push({k,x});
          }
        }
        if(!candidatos.length)continue;
        const {k,x}=elegir(candidatos);
        Object.assign(g.retos[k],g.tabla||azar(0,1)?{a:x,b:f}:{a:f,b:x});
        g.minimoFactor=Math.min(g.minimoFactor,f);
        break;
      }
    }
  }
  function minijuego(tipo,d,dinamico=false,tabla=null) {
    const nivel=niveles[d], {pares,rondas,productos,filas}=nivel;
    const max=tabla?nivel.hasta:nivel.max;
    const g={tipo,juego:true,maximo:max,minimoFactor:2};
    if(tabla)g.tabla=tabla;
    if(dinamico)g.prioridad=0;
    const paresPosibles=mazoJuego(g);
    let base=0;
    if(nuevos[tipo])base=ampliar(g,d);
    else if(tipo==='memoria'){
      g.pares=tabla?paresPosibles.slice(0,pares):cartas(max,pares,g.prioridad);
      g.abajo=barajar(g.pares.map(producto));
      if(g.abajo.every((valor,i)=>valor===producto(g.pares[i])))g.abajo.push(g.abajo.shift());
      base=20+pares*(d===1?23:16);
    }else if(tipo==='cuadro'){
      g.huecos=cuadro(max);
      if(dinamico||max>9){
        // Solo se pide completar productos de este tramo.
        const cantidad=Math.min(g.huecos.length,Math.ceil((max-1)**2*(d?.45:1)));
        if(max>9)g.ancho=max-1;
        g.huecos=paresPosibles.slice(0,cantidad).map(p=>(p.a-2)*(g.ancho||8)+p.b-2).sort((a,b)=>a-b);
      }
      base=(d===1?55:18)+g.huecos.length*(d===1?10:7);
    }else if(tipo==='puente'){
      g.filas=rango(filas).map(()=>{
        const bien=elegir(g.prioridad?paresPosibles.slice(0,12):paresPosibles);
        const mal=elegir(paresPosibles.filter(p=>producto(p)!==producto(bien)));
        return barajar([{...bien,valor:producto(bien)},{...mal,valor:distinto(mal.a,mal.b)}]);
      });
      base=12+filas*(d===1?16:10);
    }else if(tipo==='tres'){
      g.casillas=tabla?serieJuego(g,9):paresPosibles.slice(0,9);
      base=d===1?135:90;
    }else if(tipo==='caja'){
      g.lista=[0,1,2,...barajar(rango(alimentos.length-3,3))].slice(0,productos)
        .map((item,i)=>({...paresPosibles[i],item}));
      base=15+productos*(d===1?27:17);
    }else{
      g.rondas=rondas;
      if(tabla)g.tiradas=serieJuego(g,rondas);
      base=15+rondas*(d===1?25:16)+(tipo==='ruleta'?3*rondas:0);
    }
    if(d===2)incluirBreves(g);
    g.segundos=d||tipo==='bomba'?base:0;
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
  // El margen queda en el reto para que una pausa o una recarga no lo dupliquen.
  // En verdadero/falso se concede al abrir la corrección, sin revelar la respuesta.
  function ampliarTiempo(q,d,guiones,correccion=false){
    if(d!==2||q.juego||!q.segundos||q.extraTiempo)return 0;
    const h=guiones?.[q.escena];
    const palabras=h?[...h.dialogo,h.pregunta].join(' ').trim().split(/\s+/).length:0;
    const lectura=palabras>=35?6:palabras>=25?4:0;
    const escritura=q.tipo==='palabras'||(correccion&&q.tipo==='verificar'&&q.enLetras);
    const extra=lectura+(escritura?4:0);
    if(extra){
      q.extraTiempo=extra;
      q.segundos+=extra;
    }
    return extra;
  }
  function ejercicio(tipo,a,b,d,escena,guiones) {
    const rangoTiempo=niveles[d].reloj;
    const q={tipo,a,b,segundos:rangoTiempo?azar(...rangoTiempo):0};
    if(['historia','palabras','circulos','compra'].includes(tipo)) q.escena=escena();
    if(['alternativas','compra'].includes(tipo))q.opciones=opciones(a,b);
    if(tipo==='verdad'||tipo==='falso'){
      q.valor=tipo==='verdad'?a*b:distinto(a,b);
      q.tipo='verificar';
      q.enLetras=Math.random()<.5;
    }
    ampliarTiempo(q,d,guiones);
    return q;
  }
  const esperada=q=>q.tipo==='primero'?q.a:q.tipo==='segundo'?q.b:producto(q);
  const enLetras=q=>q.tipo==='palabras'||!!q.enLetras;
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
  function mezclarRetos(total,numJuegos,crearJuego,crearEjercicio){
    const patron=rango(total).map(i=>i<numJuegos);
    let orden;
    for(let i=0;i<40;i++){
      orden=barajar(patron);
      if(!/0{5}|1{5}/.test(orden.map(Number).join('')))break;
    }
    return orden.map(esJuego=>esJuego?crearJuego():crearEjercicio());
  }
  // Reparte unidades enteras por restos mayores, sin perder plazas al redondear.
  function repartir(total,pesos){
    const suma=pesos.reduce((a,b)=>a+b,0);
    const n=pesos.map(p=>Math.floor(total*p/suma));
    const orden=rango(n.length).sort((a,b)=>(total*pesos[b])%suma-(total*pesos[a])%suma);
    const faltan=total-n.reduce((a,b)=>a+b,0);
    for(let i=0;i<faltan;i++)n[orden[i]]++;
    return n;
  }
  function distribucion(total){
    if(!largosDinamicos.includes(total))throw new RangeError('Duración no disponible');
    const largos=repartir(total,[15,25,60]);
    const minijuegos=Math.round(total*65/100);
    const cuotas=repartir(minijuegos,largos);
    return {total,largos,minijuegos,ejercicios:total-minijuegos,cuotas};
  }
  function paresDeTramo(nivel,n,vistas){
    const tablas=bolsa(rango(nivel.max-1,2));
    const opciones=rango(nivel.max+1).map((_,a)=>barajar(rango(nivel.hasta-1,2).filter(b=>!vistas.has(a+'x'+b))));
    return rango(n).map(()=>{
      let a=tablas();
      while(!opciones[a].length)a=tablas();
      const b=opciones[a].pop();
      vistas.add(a+'x'+b);
      return {a,b};
    });
  }
  function dinamico(crearPregunta,total){
    const {largos,cuotas,minijuegos}=distribucion(total);
    const siguiente=bolsa(juegos);
    const orden=rango(minijuegos).map(siguiente);
    // Que incluso un recorrido breve pueda practicar los factores 0 y 1.
    const inicioAvanzado=cuotas[0]+cuotas[1];
    if(!orden.slice(inicioAvanzado).some(esHorda)){
      const j=azar(inicioAvanzado,minijuegos-1),t=elegir(juegos.filter(esHorda)),i=orden.indexOf(t);
      if(i>=0)orden[i]=orden[j];
      orden[j]=t;
    }
    const vistas=new Set();
    let posicion=0;
    return niveles.map((nivel,d)=>{
      const pares=paresDeTramo(nivel,largos[d]-cuotas[d],vistas);
      const retos=mezclarRetos(largos[d],cuotas[d],()=>minijuego(orden[posicion++],d,true),()=>{
        const {a,b}=pares.pop();
        return crearPregunta(a,b,d);
      });
      for(const q of retos)q.dificultad=d;
      return {tabla:null,tramo:d+1,retos};
    });
  }
  const formatos=['historia','palabras','circulos','directa','falso','verdad','primero','segundo','alternativas','compra','puntos','sumandos'];
  function crearBanco(d,guiones){
    // Sacar de bolsas sin reposición conserva variedad incluso en recorridos breves.
    const nuevas=guiones.map((s,i)=>i).filter(i=>guiones[i].destacada);
    const comunes=barajar(rango(guiones.length).filter(i=>!nuevas.includes(i)));
    const especiales=barajar(nuevas);
    let tanda=[];
    const escena=()=>{
      if(!tanda.length){
        if(!comunes.length && !especiales.length)return azar(0,guiones.length-1);
        tanda=barajar([...especiales.splice(0,2),...comunes.splice(0,3)]);
      }
      return tanda.pop();
    };
    const formato=bolsa(formatos);
    return (a,b,dificultad=d,tipo=formato())=>ejercicio(tipo,a,b,dificultad,escena,guiones);
  }
  // Agrupa intervalos consecutivos por nota. En pruebas cortas se omiten
  // las notas que no se pueden obtener con un número entero de aciertos.
  function escalaExamen(total){
    const filas=[];
    for(let i=0;i<=total;i++){
      const nota=notaSobre20(i,total),fila=filas.at(-1);
      if(fila?.nota===nota)fila.hasta=i;
      else filas.push({desde:i,hasta:i,nota});
    }
    return filas;
  }
  function cantidadExamen(d,total=100){
    if(d===DINAMICO)return distribucion(total).ejercicios;
    return cantidades[d].reduce((s,n)=>s+n,0)+niveles[d].final-juegosFinales[d];
  }
  // Generar un examen no construye ni cambia ninguna partida. Se usan el mismo
  // banco de formatos, las mismas tablas y los mismos cupos de ejercicios.
  function examen(d,guiones,total=100){
    const pregunta=crearBanco(d,guiones),pares=[],extras=[];
    if(d===DINAMICO){
      const {largos,cuotas}=distribucion(total),vistas=new Set();
      niveles.forEach((nivel,i)=>{
        for(const p of paresDeTramo(nivel,largos[i]-cuotas[i],vistas)){
          pares.push({...p,dificultad:i});
        }
      });
    }else{
      const {max,hasta}=niveles[d];
      for(let a=2;a<=max;a++){
        for(let b=2;b<=hasta;b++)pares.push({a,b});
      }
      // Reservar primero las inversas de cada tabla. En los dos primeros
      // niveles se aprovechan factores que aún no han aparecido a la izquierda.
      const reserva=barajar(rango(max-1,2).flatMap(b=>rango(hasta-1,2)
        .filter(a=>a!==b&&(max===hasta||a>max)).map(a=>({a,b}))));
      for(let b=2;b<=max;b++){
        for(let k=hasta-1;k<cantidades[d][b-2];k++){
          extras.push(...reserva.splice(reserva.findIndex(p=>p.b===b),1));
        }
      }
      extras.push(...reserva.slice(0,cantidadExamen(d)-pares.length-extras.length));
    }
    // «? × 5 = 35» y «5 × ? = 35» piden lo mismo. Asignar estos dos
    // formatos antes que el resto permite usar cada incógnita una sola vez.
    const clave=(p,t)=>t==='primero'?p.a+'x'+p.b:p.b+'x'+p.a;
    const ocupadas=new Set(extras.map(p=>clave(p,'primero')));
    const sortear=bolsa(formatos),otros=[];
    for(const tipo of pares.map(sortear)){
      if(tipo!=='primero'&&tipo!=='segundo'){otros.push(tipo);continue}
      const par=elegir(pares.filter(p=>!p.tipo&&!ocupadas.has(clave(p,tipo))));
      par.tipo=tipo;
      ocupadas.add(clave(par,tipo));
    }
    const items=pares.map(({a,b,dificultad,tipo})=>{
      const q=pregunta(a,b,dificultad??d,tipo??otros.pop());
      if(d===DINAMICO)q.dificultad=dificultad;
      return q;
    });
    for(const {a,b} of extras)items.push(pregunta(a,b,d,'primero'));
    // En todas las duraciones hay verificación numérica y verbal.
    let verbal=!!azar(0,1);
    for(const q of items)if(q.tipo==='verificar'){q.enLetras=verbal;verbal=!verbal}
    return d===DINAMICO?items:barajar(items);
  }
  function camino(d,guiones,total=100){
    const nivel=niveles[d],etapas=[],crearPregunta=crearBanco(d,guiones);
    if(d===DINAMICO)return dinamico(crearPregunta,total);
    const sacarDirigido=bolsa(juegosTabla);
    for(let a=2;a<=nivel.max;a++){
      const factores=barajar(rango(nivel.hasta-1,2));
      const retos=factores.map(b=>crearPregunta(a,b));
      // Diez multiplicadores distintos de 2 a 11. Para las tablas altas se
      // suman dos preguntas inversas con el factor desconocido a la izquierda.
      const extra=cantidades[d][a-2]-factores.length;
      if(extra){
        const candidatos=retos.filter(q=>q.b!==a&&q.tipo!=='segundo');
        for(const par of barajar(candidatos).slice(0,extra)){
          retos.push(crearPregunta(par.b,a,d,'primero'));
        }
      }
      for(let i=0;i<porTabla(d,a);i++)retos.push(minijuego(sacarDirigido(),d,false,a));
      etapas.push({tabla:a,retos});
    }
    const ultima=etapas.at(-1).retos.at(-1).tipo;
    const finales=barajar(juegos.filter(t=>t!==ultima));
    const base=barajar(rango(nivel.max-1,2).flatMap(a=>rango(nivel.hasta-1,2).map(b=>({a,b}))));
    const retos=mezclarRetos(nivel.final,juegosFinales[d],()=>minijuego(finales.pop(),d),()=>{
      const {a,b}=base.pop();
      return crearPregunta(a,b);
    });
    etapas.push({tabla:null,retos});
    return etapas;
  }
  // Una respuesta nunca cambia el otro monitor. No se reutiliza el mismo producto al sustituirlo.
  function cuentaPuerta(q,m,lado){
    return q.retos[m.paneles[lado][m.resueltas[lado]]];
  }
  function renovarCuenta(q,m,lado,i){
    const vistas=new Set(m.paneles.flat().map(k=>producto(q.retos[k])));
    // Los dos monitores usan la misma baraja. No repetir la cuenta recién corregida.
    for(let j=0;j<q.retos.length;j++){
      const k=m.proxima;
      m.proxima=(k+1)%q.retos.length;
      if(!vistas.has(producto(q.retos[k]))){
        m.paneles[lado][i]=k;
        return;
      }
    }
  }
  function iniciarGuardia(q,m){
    if(m.paneles)return;
    q.cuota??=1;
    m.resueltas=[0,0];
    m.paneles=m.pantallas?m.pantallas.map(k=>[k]):[[],[]];
    if(!m.pantallas){
      m.proxima=0;
      for(let lado=0;lado<2;lado++)for(let j=0;j<q.cuota;j++)renovarCuenta(q,m,lado,j);
    }
  }
  function moverPuerta(q,m,lado,valor){
    const ok=producto(cuentaPuerta(q,m,lado))===valor;
    if(!ok)renovarCuenta(q,m,lado,m.resueltas[lado]);
    else if(++m.resueltas[lado]===q.cuota){
      m.puertas[lado]=!m.puertas[lado];
      m.resueltas[lado]=0;
      for(let i=0;i<q.cuota;i++)renovarCuenta(q,m,lado,i);
    }
    return ok;
  }
  function relojGuardia(q,m,dt){
    const consumo=Number(m.puertas[0])+Number(m.puertas[1]);
    m.carga=Math.max(0,m.carga-dt*100*consumo/q.bateria);
    m.t+=dt;
    if(m.carga<=0)return 'apagon';
    if(m.t<q.plazo)return '';
    if(!m.puertas[q.visitas[m.i].lado])return 'intruso';
    m.i++;m.t=-q.tregua;
    return m.i===q.meta?'amanecer':'bloqueo';
  }
  return {iniciarAscensor,actualizarAscensor,pisoAscensor,cuentaAscensor,proximoAscensor,listoAscensor,cerrandoAscensor,anchoPuertaAscensor,reabrirAscensor,resolverAscensor,cerrarAscensor,tiempoAscensor,
    luchadores,actualizarDuelo,iniciarDuelo,siguienteDuelo,patada,escalaExamen,cantidadExamen,examen,largosDinamicos,distribucion,porTabla,notaSobre20,juegosTabla,admiteBreves,mascotas,estadoPanel,cantidadPatos,crucePato,buscarPato,plazoPato,iniciarGuardia,cuentaPuerta,estreno,nocturno,moverPuerta,relojGuardia,espacial,esCarrera,aventuras,aceptaPareja,aceptaCifras,mascara,juegaNova,calificarExamen,niveles,modos,DINAMICO,informes,prendas,familias,revisarHoja,lado,monstruos,leerTarjetas,rapidez,tiempoPaso,poblarZombis,cantidades,juegos,alimentos,nuevos,juegosFinales,esHorda,juegosAccion,grupo,azar,elegir,barajar,rango,letras,normalizar,esPalabra,producto,
    formula,distinto,opciones,cartas,cuadro,celda,minijuego,ganadora,jugada,ejercicio,ampliarTiempo,esperada,enLetras,camino};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Motor;
