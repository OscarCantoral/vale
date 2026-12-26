/* Pistas continuas. Solo se guardan números, operaciones y posiciones.
   Cada tanda mantiene su propio enunciado hasta el momento de la colisión.
   El fondo, los controles y los objetos que vienen detrás permanecen en la escena. */
const enPista=t=>['avion','carrera','cesta','salto'].includes(t);
const guiado=t=>['avion','carrera','cesta'].includes(t);
const limitar=(n,a,b)=>Math.max(a,Math.min(n,b));
const actualPista=m=>m.tandas.find(g=>!g.resuelta);
const ejePiloto=(t,v)=>t==='avion'?15+v*5:13+v*(74/14);
const crucePista=t=>({avion:79,carrera:77,cesta:79,salto:81})[t];
const distanciaDino=d=>[19,22,25][d];
function velocidadActual(q,m){
  const d=dificultad(q),t=q.tipo;
  const avance=(m.distancia-27)/(52*(q.meta-1));
  const v=t==='avion'?91/q.lapso:t==='salto'?distanciaDino(d):M.rapidez(t,d,avance);
  return v/(s.repaso?1.6:1);
}
function iniciarPista(q,m){
  Object.assign(m,{distancia:27,tandas:[],proximo:0,serie:m.i,variantes:[],pos:7,destino:7,t:0,brinca:null});
  extender(q,m);
}
function extender(q,m){
  const t=q.tipo;
  while(m.proximo<m.distancia+72){
    const num=m.serie++,p=q.retos[num%q.meta];
    const g={num,p,origen:m.proximo,inverso:t==='avion'&&!!((q.inverso+num)%2),objetos:[],resuelta:false};
    const falsos=M.cartas(q.maximo??niveles[dificultad(q)].max,64).filter(x=>M.producto(x)!==M.producto(p));
    if(t==='salto'){
      // Como máximo un señuelo entre dos números correctos. Hay espacio para aterrizar.
      if(Math.random()<.56)g.objetos.push({p:falsos[0],alto:M.elegir([0,0,24,51]),paso:m.proximo});
      m.proximo+=g.objetos.length?M.azar(41,46):0;
      const alto=M.elegir([0,0,24,51]);
      g.objetos.push({p,alto,paso:m.proximo});
      // Las alturas medias permiten un salto más tardío. Reserva espacio para caer.
      m.proximo+=alto===24?M.azar(54,57):M.azar(41,46);
    }else{
      if(!m.variantes.length)m.variantes=M.barajar(t==='avion'?[1,2,2,3,3]:[2,3,3]);
      const n=m.variantes.pop(),pares=M.barajar([p,...falsos.slice(0,n-1)]);
      const lugares=M.barajar(t==='avion'?[19,50,81]:[20,50,80]);
      let paso=m.proximo;
      g.objetos=pares.map((par,i)=>{
        if(i)paso+=M.azar(8,11);
        return {p:par,paso,base:lugares[i]+M.azar(-3,3),fase:Math.random()*Math.PI*2,color:(i+num)%3};
      });
      m.proximo+=52;
    }
    m.tandas.push(g);
  }
}
function metaPista(q,m){
  const g=actualPista(m);
  return g.inverso?String(M.producto(g.p)):formulaCorta(g.p)+' = ?';
}
function ilustrarPista(t,m){
  const eje=ejePiloto(t,m.pos);
  const decoracion=t==='carrera'?'<div class="arcen" aria-hidden="true"></div>':t==='avion'?'<div class="brisas" aria-hidden="true"></div>':'';
  let piloto;
  if(t==='avion')piloto=`<div class="avioneta piloto" style="top:${eje}%">${piezas.avion}</div>`;
  else if(t==='salto')piloto=`<div class="sendero"></div><div class="saltaAqui"></div><div class="corredor">${piezas.dino}</div>`;
  else piloto=`<div class="piloto jugador" style="left:${eje}%">${t==='carrera'?auto('#9762ff'):piezas.cesta+'<b class="valor">'+formulaCorta(actualPista(m).p)+'</b>'}</div>`;
  return decoracion+'<div class="trafico"></div>'+piloto;
}
function agregarObjeto(t,g,o,id){
  const el=document.createElement('div');
  el.dataset.pieza=id;
  const clase={avion:'nubeOpcion',cesta:'pelota',carrera:'rival',salto:'esfera'}[t];
  el.className=clase+' movil pos'+(o.color??0);
  const etiqueta=g.inverso?formulaCorta(o.p):M.producto(o.p);
  el.innerHTML=(t==='carrera'?auto(['#ffd342','#ff714a','#29e1c3'][o.color]):'')+'<b class="valor">'+etiqueta+'</b>';
  $('.trafico').append(el);
  return el;
}
function alDarle(q,m,ok,motivo,p){
  if(ok){m.bien++;tocar()}else{m.vidas--;anotarError(p)}
  const vidas=$('.vidas b');
  vidas.textContent=m.vidas;
  const caja=$('.objetivo span')||$('.guiaAccion');
  if(!m.consejo)m.consejo=caja.textContent;
  caja.textContent=(ok?'✓ ':'−1 ♥  ')+M.formula(p);
  caja.classList.remove('aciertoCorto','errorCorto');
  caja.classList.add(ok?'aciertoCorto':'errorCorto');
  caja.setAttribute('aria-label',(ok?'Correcto':motivo)+'. '+M.formula(p));
  m.finAviso=m.t+.93;
  if(!ok)animar($('.vidas'),[{scale:1},{scale:1.17},{scale:1}],300);
}
function dejarAviso(m){
  if(m.finAviso&&m.t>=m.finAviso){
    const el=$('.objetivo span')||$('.guiaAccion');
    el.classList.remove('aciertoCorto','errorCorto');el.removeAttribute('aria-label');
    el.textContent=m.consejo;m.finAviso=0;
  }
}
function cerrarContinuo(q,m){
  if(m.vidas>0&&m.i<q.meta)return false;
  const bien=m.vidas>0&&m.bien>0;
  const nombre=({zombis:'¡Zona despejada!',alien:'¡Estación a salvo!',vampiro:'¡Amaneció en el castillo!',lobo:'¡El bosque está a salvo!',momia:'¡El templo está a salvo!',mezcla:'¡Cerraste el portal!',meteoritos:'¡Salvaste la nave!',ovnis:'¡Flota derrotada!',chatarra:'¡Órbita despejada!',aranas:'¡Cueva despejada!',baile:'¡Terminaste el baile!',carrera:'¡Llegaste a la meta!',avion:'¡Vuelo completado!',salto:'¡Llegaste a la meta!',cesta:'¡Canasta completa!'})[q.tipo];
  const mal=m.vidas<=0?(q.tipo==='baile'?'Se agotaron los intentos':'Se acabaron las vidas'):'Vuelve a intentarlo';
  const resumen=`Lograste ${m.bien} de ${q.meta} aciertos. `+(bien?(q.tipo==='baile'?'Fallos · '+m.errores:'Vidas restantes · '+m.vidas):s.practica?'Puedes volver a jugar o probar otro nivel.':'Puedes practicar otra vez en el repaso.');
  despues(M.esHorda(q.tipo)?840:540,()=>calificar(bien,bien?nombre:mal,false,resumen));
  return true;
}
function contacto(q,m,g,o,el,atrapo){
  o.pasoHecho=true;
  const correcto=M.producto(o.p)===M.producto(g.p);
  if(!atrapo&&!correcto)return;
  const ok=atrapo&&correcto;
  if(atrapo){
    o.capturado=true;el.classList.add('capturado');
    premio(el,ok?12:7,ok);
  }
  alDarle(q,m,ok,atrapo?'Resultado incorrecto':'Se escapó el resultado',g.p);
  m.i=m.bien;
  $('.datosAccion>b').textContent='Meta '+m.i+'/'+q.meta;
  if(cerrarContinuo(q,m))return;
  if(q.tipo!=='salto'||correcto)g.resuelta=true;
  const siguiente=actualPista(m);
  $('.objetivo strong').textContent=metaPista(q,m);
  if(q.tipo==='cesta')$('.jugador .valor').textContent=formulaCorta(siguiente.p);
  guardar();
}
const duracionSalto=q=>[1.78,1.56,1.44][dificultad(q)]*(s.repaso?1.35:1);
function alturaDino(q,m,v){
  const dur=duracionSalto(q);
  if(m.brinca!=null&&m.t-m.brinca>=dur){
    m.brinca=m.otroSalto?m.t:null;m.otroSalto=false;
  }
  const fraccion=m.brinca==null?1:(m.t-m.brinca)/dur;
  const alto=m.brinca==null?0:4*fraccion*(1-fraccion)*53;
  $('.corredor').style.bottom=(12+alto)+'%';
  $('.saltaAqui').style.left=(19+v*dur/2)+'%';
  return alto;
}
function moverPista(q,m,dt){
  const t=q.tipo,v=velocidadActual(q,m),dino=t==='salto',avion=t==='avion';
  m.distancia+=v*dt;extender(q,m);
  const altura=dino?alturaDino(q,m,v):deslizar(t,m,dt);
  const actual=actualPista(m),cruce=crucePista(t);
  if(t==='carrera'){
    // Los bordes y las marcas continúan incluso durante un acierto.
    $('.zona').style.setProperty('--avance',(m.distancia*7%66)+'px');
  }
  const zona=$('.trafico');
  for(const g of m.tandas){
    for(const [i,o] of g.objetos.entries()){
      const x=m.distancia-o.paso;
      if(x< -16||o.fuera)continue;
      const id=g.num+'-'+i;
      let el=zona.querySelector('[data-pieza="'+id+'"]');
      if(x>118){el?.remove();o.fuera=true;continue}
      if(o.capturado){if(el&&x>cruce+14)el.remove();continue}
      if(!el)el=agregarObjeto(t,g,o,id);
      const transversal=dino?o.alto:o.base+Math.sin(o.fase+x*.073)*(sinMovimiento()?0:4.1);
      el.classList.toggle('lejana',!dino&&g.num>actual.num);
      el.classList.toggle('pasada',g.resuelta||!!o.pasoHecho);
      if(dino||avion){
        el.style.left=(100-x)+'%';
        if(dino)el.style.bottom=(21+transversal)+'%';
        else el.style.top=transversal+'%';
      }else{
        el.style.top=x+'%';el.style.left=transversal+'%';
      }
      if(g!==actual||g.resuelta||o.pasoHecho)continue;
      const margen=dino?8:5;
      if(x<cruce-margen)continue;
      const toca=x<=cruce+margen&&Math.abs(altura-transversal)<(dino?13:avion?10.5:t==='cesta'?13.6:11.2);
      if(toca||x>cruce+margen){
        contacto(q,m,g,o,el,toca);
        if(pendiente)return;
      }
    }
  }
  m.tandas=m.tandas.filter(g=>!g.objetos.every(o=>o.fuera));
}


/* Un toque avanza una de las 15 posiciones. Mientras se mantiene pulsado se
   interpola la trayectoria con el reloj de la escena, sin depender del teclado. */
let mandoActivo=null;
function soltarDireccion(){
  if(mandoActivo)mandoActivo.m.destino=Math.round(mandoActivo.m.destino);
  mandoActivo=null;
}
function iniciarDireccion(dir,tecla){
  if(!s||s.pantalla!=='reto'||modal.open||pendiente||!guiado(actual().tipo))return;
  const m=s.m;
  soltarDireccion();
  mandoActivo={dir,tecla,m,desde:m.t};
  m.destino=limitar(m.destino+dir,0,14);
}
function deslizar(t,m,dt){
  if(mandoActivo?.m===m&&m.t-mandoActivo.desde>.115){
    m.destino=limitar(m.destino+mandoActivo.dir*dt*13.8,0,14);
  }
  m.pos+=(m.destino-m.pos)*(1-Math.exp(-dt*22));
  if(Math.abs(m.pos-m.destino)<.002)m.pos=m.destino;
  const piloto=$('.piloto'),v=ejePiloto(t,m.pos);
  piloto.style[t==='avion'?'top':'left']=v+'%';
  piloto.style.rotate=sinMovimiento()?'0deg':limitar((m.destino-m.pos)*7,-12,12)+'deg';
  return v;
}
function instalarDesliz(){
  const enJuego=()=>s?.pantalla==='reto'&&!modal.open&&!pendiente&&guiado(actual().tipo);
  function apuntar(e,zona){
    const b=zona.getBoundingClientRect(),av=actual().tipo==='avion';
    const coord=av?(e.clientY-b.top)/b.height:(e.clientX-b.left)/b.width;
    s.m.destino=limitar(Math.round((coord*100-ejePiloto(actual().tipo,0))/(av?5:74/14)),0,14);
  }
  app.addEventListener('pointerdown',e=>{
    if(!enJuego()||!e.isPrimary||e.button!==0)return;
    const b=e.target.closest('[data-accion=mover]'),zona=e.target.closest('.zona');
    if(!b&&!zona)return;
    e.preventDefault();(b||zona).setPointerCapture(e.pointerId);
    if(b)iniciarDireccion(+b.dataset.valor,e.pointerId);
    else{soltarDireccion();apuntar(e,zona)}
  });
  app.addEventListener('pointermove',e=>{
    if(!enJuego())return;
    const zona=e.target.closest('.zona');
    if(zona?.hasPointerCapture(e.pointerId))apuntar(e,zona);
  });
  // El mismo toque también genera click. Los clicks de teclado conservan un paso.
  app.addEventListener('click',e=>{
    if(e.detail&&enJuego()&&e.target.closest('[data-accion=mover]'))e.stopPropagation();
  });
  for(const tipo of ['pointerup','pointercancel','lostpointercapture']){
    window.addEventListener(tipo,e=>{if(mandoActivo?.tecla===e.pointerId)soltarDireccion()});
  }
  window.addEventListener('keyup',e=>{if(mandoActivo?.tecla===e.key)soltarDireccion()});
  window.addEventListener('blur',soltarDireccion);
  modal.addEventListener('close',soltarDireccion);
}


function actualizarPartida(){
  // La versión anterior ya guardaba estrellas, vidas y el orden del recorrido.
  // Convierte únicamente las actividades cuyo formato cambió.
  for(const e of s.ruta)for(const q of e.retos){
    if(q.tipo!=='zombis'||q.oleadas)continue;
    const d=dificultad(q),antiguo=q.segundos;
    const nuevo=M.minijuego('zombis',d);
    const vivo=q===actual()&&s.pantalla==='reto';
    if(vivo){
      nuevo.retos=q.retos;
      M.poblarZombis(nuevo,d,s.m.i);
      if(s.ms>0)s.ms+=Math.max(0,nuevo.segundos-antiguo)*1000;
    }else if(q===actual()&&s.pantalla==='presentacion')s.ms=nuevo.segundos*1000;
    Object.assign(q,nuevo);
  }
  for(const {q} of s.errores){
    if(q.tipo==='zombis'&&!q.oleadas)Object.assign(q,M.minijuego(q.tipo,dificultad(q)));
  }
  const q=actual(),m=s.m;
  if(s.pantalla==='reto'&&m){
    if(enPista(q.tipo)&&!m.tandas)iniciarPista(q,m);
    if(q.tipo==='zombis'&&!m.frente)iniciarOleada(q,m);
    if(q.tipo==='baile')m.ultimoPaso=0;
  }
  s.version=6;guardar();
}

