/* Sesiones de un solo juego. Nunca escriben en la partida de un nivel. */
let nivelLibre=0;
const destacados=M.estreno;
const penultimos=['baraja','logistica','equipos','obras','planilla','luna','cena','regalos','moda'];
const anterioresNoche=['guardia','cuarto','benito','plagas','tortugas','caracoles','sapo','bomba','rescate','ovnis','chatarra','aranas'];
const recientes=[...anterioresNoche,...M.aventuras.filter(t=>!destacados.includes(t)&&!anterioresNoche.includes(t)),...penultimos,'lobo','momia','mezcla','meteoritos','veterinaria','figuras','tarjetas','memoria'];
function catalogo(){
  cerrar(false);
  if(s)inicio();
  const fichaLibre=tipo=>{
    const nombre=M.nuevos[tipo]?.[0]||ficha({tipo,dificultad:nivelLibre}).nombre;
    return boton('juegoLibre',miniIcono(tipo)+`<span>${nombre}</span>`,'juegoLibre',M.juegos.indexOf(tipo));
  };
  const anteriores=M.juegos.filter(t=>!destacados.includes(t)&&!recientes.includes(t));
  abrir('Minijuegos',`<p>Elige uno para practicar. Conservas tu avance en los niveles.</p>
    <div class="nivelLibre" role="group" aria-label="Dificultad">${niveles.map((n,i)=>boton('nivelLibre',n.nombre,'modoLibre',i,`aria-pressed="${i===nivelLibre}"`)).join('')}</div>
    <h3>Los ${destacados.length} nuevos</h3>
    <div class="listaLibre ultimos">${destacados.map(fichaLibre).join('')}</div>
    <h3 class="tambien">Más para practicar</h3>
    <div class="listaLibre">${recientes.map(fichaLibre).join('')}</div>
    <details class="demasJuegos"><summary>Ver los otros ${anteriores.length} juegos</summary>
      <div class="listaLibre">${anteriores.map(fichaLibre).join('')}</div>
    </details>`,'catalogo');
  modal.scrollTop=0;
}
function elegirNivelLibre(d){
  nivelLibre=d;
  document.querySelectorAll('.modoLibre').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.valor===d)));
}
function jugarLibre(i){
  const tipo=M.juegos[i],d=nivelLibre;
  if(!tipo)return;
  cerrar(false);cancelarAnimacion();
  s={d,practica:true,etapa:0,paso:0,puntos:0,racha:0,mejor:0,errores:[],repaso:false,
    ruta:[{tabla:null,retos:[M.minijuego(tipo,d)]}]};
  comenzar();
}
function salidaLibre(q){
  return `<div class="salidaLibre">
    ${boton('juegoLibre',icono('repetir',18)+'Jugar otra vez','primario',M.juegos.indexOf(q.tipo))}
    ${boton('catalogo',icono('juego',18)+'Elegir otro juego','suave')}
    ${boton('inicio','Volver al inicio','texto')}</div>`;
}

