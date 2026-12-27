'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const M=require('../src/motor.js');
const historias=require('../src/historias.json');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert(html.includes(JSON.stringify(historias)));
assert(!html.includes("location.hash")&&!html.includes("navigator.clipboard"));
assert.equal(new Set(historias.map(h=>h.titulo)).size,historias.length);
for(const h of historias){
  assert.equal(h.cargos.length,2);
  assert.equal(h.dialogo.length,4);
  assert(!/[0-9]/.test(h.dialogo.join(' ')+h.pregunta));
  assert.deepEqual(h.dialogo.join(' ').match(/\{[ab]\}/g).sort(),['{a}','{b}']);
}
assert.equal(M.letras(16),'dieciséis');
assert.equal(M.letras(81),'ochenta y uno');
assert.equal(M.letras(42),'cuarenta y dos');
assert(M.esPalabra('  DIECISEIS ',16));
assert(M.esPalabra('veinticuatro',24));
assert(!M.esPalabra('24',24));
// El reloj cuenta el diálogo y la pregunta. La corrección no da pistas antes de abrirse.
function comprobarTiempo(q,d){
  const h=historias[q.escena];
  const cuenta=h?[h.pregunta,...h.dialogo].join(' ').split(/\s+/).length:0;
  const extra=d===2?Number(cuenta>=25)*4+Number(cuenta>=35)*2+Number(q.tipo==='palabras')*4:0;
  assert.equal(q.extraTiempo??0,extra);
  const base=q.segundos-extra,intervalo=M.niveles[d].reloj;
  if(intervalo)assert(base>=intervalo[0]&&base<=intervalo[1]);
  else assert.equal(base,0);
  assert.equal(M.ampliarTiempo(q,d,historias),0);
  assert.equal(q.segundos,base+extra);
  return base;
}
for(const [cantidad,lectura] of [[24,0],[25,4],[34,4],[35,6],[45,6]]){
  const textos=[{dialogo:['a '.repeat(cantidad-1).trim()],pregunta:'¿Cuánto?'}];
  for(const tipo of ['historia','palabras','circulos','compra']){
    const q={tipo,escena:0,segundos:5},esperado=lectura+(tipo==='palabras'?4:0);
    assert.equal(M.ampliarTiempo(q,2,textos),esperado);
    assert.equal(q.segundos,5+esperado);
    assert.equal(M.ampliarTiempo(q,2,textos),0);
    assert.equal(q.segundos,5+esperado);
  }
}
for(const d of [0,1,2])for(const enLetras of [false,true]){
  const q={tipo:'verificar',enLetras,a:4,b:6,valor:20,segundos:[0,30,5][d]};
  const previo=q.segundos;
  assert.equal(M.ampliarTiempo(q,d,historias),0);
  assert.equal(M.ampliarTiempo(q,d,historias,true),enLetras&&d===2?4:0);
  assert.equal(M.ampliarTiempo(q,d,historias,true),0);
  assert.equal(q.segundos,previo+(enLetras&&d===2?4:0));
}
const cuentas=[[6,6,6,10],[10,10,10,10,10,16],[13,13,13,13,13,16,16,16,16,16,23]];
assert.deepEqual(cuentas.map(a=>a.reduce((s,n)=>s+n)),[28,66,168]);
for(const [a,b,nota] of [[0,28,0],[21,28,15],[65,66,20],[123,168,15],[46,85,11],[49,50,20],[140,140,20]])assert.equal(M.notaSobre20(a,b),nota);
function paresDeJuego(q){
  const pares=[];
  function recorrer(x){
    if(!x||typeof x!=='object')return;
    if(Number.isInteger(x.a)&&Number.isInteger(x.b))pares.push(x);
    else Object.values(x).forEach(recorrer);
  }
  recorrer(q);
  return pares;
}
function comprobarFactores(q,d,tabla){
  const pares=paresDeJuego(q);
  if(tabla)assert(pares.length>0,q.tipo);
  const limite=tabla?[6,9,11][d]:[4,6,11][d];
  let faciles=0;
  for(const p of pares){
    if(tabla)assert.equal(p.a,tabla,q.tipo);
    assert(Math.min(p.a,p.b)>=0&&Math.max(p.a,p.b)<=limite,q.tipo);
    if(Math.min(p.a,p.b)<2){
      assert(d===2&&M.admiteBreves(q.tipo),q.tipo);
      assert(Math.max(p.a,p.b)>=2);
      faciles++;
    }
  }
  if(faciles)assert(faciles<=Math.ceil(pares.length/8));
  if(q.tipo==='cuadro'){
    assert.equal(q.minimoFactor,2);
    for(const k of q.huecos){
      const p=M.celda(k,q.ancho);
      assert(Math.min(p.a,p.b)>=2&&Math.max(p.a,p.b)<=(q.ancho?11:9));
    }
  }
  if(q.tipo==='figuras')assert(q.figuras.flat().every(v=>v>=2));
  if(q.tipo==='panaderia')assert(q.retos.every(p=>p.a>=2&&p.b>=2));
  return pares;
}
for(let d=0;d<3;d++)for(const t of M.juegosTabla)for(let a=2;a<=M.niveles[d].max;a++){
  const q=M.minijuego(t,d,false,a);
  comprobarFactores(q,d,a);
  if(q.oleadas)assert.equal(q.retos.length,q.meta);
}
const casos=new Set();
assert.equal(M.juegos.length,70);
assert.equal(new Set(M.juegos).size,M.juegos.length);
assert.deepEqual(M.estreno,['ascensor','heroes','panaderia','mutante','barcos','carritos','patos']);
assert(M.estreno.every(t=>M.juegos.includes(t)));
assert.deepEqual(M.juegos.filter(M.esCarrera),['rieles','tortugas','caracoles','barcos','carritos']);
assert.deepEqual(M.juegos.filter(M.espacial),['meteoritos','ovnis','chatarra']);
assert.equal(M.letras(100),'cien');
assert.equal(M.letras(110),'ciento diez');
assert.equal(M.letras(121),'ciento veintiuno');
for(const [a,b] of [[2,6],[4,3],[6,2],[3,4]])assert(M.aceptaPareja({a:3,b:4},a,b,2,9));
for(const [a,b] of [[6,2],[2,6],[1,12],[4,4]])assert(!M.aceptaPareja({a:3,b:4,prohibido:6},a,b,2,9));
const pista={fichas:[3,1,4,2]};
assert(M.aceptaCifras(pista,[3,4,1,2],2));
assert(M.aceptaCifras(pista,[4,3,1,2],2));
assert(!M.aceptaCifras(pista,[2,6,1,2],2));
const metas={ascensor:[20,14,12],heroes:[1,2,3],panaderia:[3,5,7],patos:[3,6,9],carritos:[5,8,12],barcos:[5,8,12],guardia:[4,7,10],cuarto:[5,8,11],benito:[4,8,12],plagas:[5,9,14],estudiante:[5,10,20],enigmas:[4,8,15],orbita:[3,6,10],frase:[1,3,6],raspa:[3,7,13],paquetes:[2,4,6],rieles:[5,8,12],tortugas:[5,8,12],caracoles:[5,8,12],sapo:[5,9,14],rescate:[4,6,8],bomba:[3,5,7]};
// Comprobar los 100 resultados del sorteo sin depender del azar.
for(let d=0;d<=2;d++){
  const cantidades=[0,0,0,0];
  for(let n=1;n<=100;n++)cantidades[M.cantidadPatos(d,n)-1]++;
  assert.deepEqual(cantidades,[[100,0,0,0],[0,100,0,0],[20,40,35,5]][d]);
}
function comprobarAventura(q,d){
  assert.equal(q.meta,metas[q.tipo][d]);
  if(q.tipo==='panaderia'){
    assert.equal(q.precios[0],2);
    q.retos.forEach((p,j)=>{assert.equal(p.a,q.precios[p.item]);assert(p.b>=2);assert.equal(p.cliente,j)});
  }
  if(q.tipo==='heroes'){
    assert.equal(q.resistencia,6);
    assert.equal(q.cuota,d===2?2:1);
    assert.equal(q.segundos,0);
    assert.equal(q.plazo,[12,9,7][d]);
    assert.equal(q.retos.length,11*q.meta*q.cuota);
  }
  if(q.tipo==='ascensor'){
    assert.equal(q.vidas,undefined);
    assert.equal(q.segundos,0);
    assert.equal(q.cuota,d+1);
    assert.equal(q.plazo,[10,14,18][d]);
    assert.equal(q.objetivo,15);
    assert.equal(q.minimoRescate,8);
    assert.equal(q.pasillos.length,q.meta);
    assert(q.pasillos.every((p,i)=>p>=0&&p<8&&p!==q.pasillos[i-1]));
    assert.equal(new Set(q.pasillos.slice(0,8)).size,8);
    assert.equal(q.grupos.length,q.meta);
    assert.equal(q.grupos.flat().filter(v=>!v.fantasma).length,q.objetivo);
    assert.equal(q.maxVisitantes,[1,2,4][d]);
    assert.equal(q.duracionCierre,3);
    assert.deepEqual([...new Set(q.grupos.map(g=>g.length))].sort(),M.rango(q.maxVisitantes,1));
    const tipos=q.grupos.map(g=>g.map(v=>v.fantasma?'F':'H').join(''));
    for(const t of ['H','F',...d?['HH','HF','FF']:[],...d===2?['HHF','HFF','HHFF']:[]])assert(tipos.includes(t));
    const humanos=q.grupos.flat().filter(v=>!v.fantasma);
    assert(humanos.some(v=>v.llega<q.plazo));
    assert(humanos.some(v=>v.llega>q.plazo+q.duracionCierre));
    if(d>0){
      assert(q.grupos.some(f=>f[0].inicio>=.5&&f.some(v=>v.inicio<=.33&&!v.fantasma)));
      assert(q.grupos.some(f=>f[0].inicio<=.33));
    }
    for(const [piso,grupo] of q.grupos.entries()){
      assert.equal(new Set(grupo.map(v=>v.persona)).size,Math.min(3,grupo.length));
      assert.deepEqual(grupo.map(v=>v.carril).sort(),M.rango(grupo.length));
      if(grupo.length===4)assert(Math.abs(grupo[0].carril-grupo[3].carril)>=2);
      const primero=grupo.find(v=>v.fantasma);
      for(const [j,v] of grupo.entries()){
        assert([0,1,2].includes(v.persona));
        if(!d)assert.equal(v.inicio,.20);
        else assert(v.inicio>.1&&v.inicio<.7);
        if(v.fantasma){
          assert(v.revela>=2.3&&v.revela+.56<v.llega-1.9);
          if(d<2)assert(v.revela<=primero.llega-3.49);
          if(tipos[piso]==='HHFF')assert(primero.llega-v.revela<=3.51);
        }
        if(!v.fantasma||v===primero)assert(v.llega<q.plazo||v.llega>q.plazo+q.duracionCierre+.8);
        if(j){
          const ant=grupo[j-1];
          assert(ant.llega<v.llega&&ant.inicio>=v.inicio);
          if(ant.fantasma)assert(v.fantasma);
          if(v.fantasma&&!ant.fantasma)assert(v.llega-ant.llega>=3.999);
        }
      }
    }
    assert.equal(q.retos.length,q.meta*q.cuota);
  }
  if(q.tipo==='patos'){
    assert.equal(q.vidas,3);
    assert.equal(q.segundos,0);
    assert.equal(q.vuelos.length,q.meta);
    assert.deepEqual(q.vuelos.flat(),M.rango(q.retos.length));
    for(const [r,ids] of q.vuelos.entries()){
      if(d===2)assert(ids.length>=1&&ids.length<=4);
      else assert.equal(ids.length,d+1);
      const aves=ids.map(id=>q.retos[id]);
      assert.equal(new Set(aves.map(M.producto)).size,ids.length);
      assert.equal(new Set(aves.map(p=>p.color)).size,ids.length);
      assert(aves.every(p=>[0,1,2,3].includes(p.color)));
      if(r)assert(M.crucePato(q,r)<M.crucePato(q,r-1));
      assert(M.crucePato(q,r)>4);
      assert.equal(M.plazoPato(q,r),M.crucePato(q,r)+3*(ids.length-1));
      const activos=ids.slice();
      assert.equal(M.buscarPato(q,activos,-1),undefined);
      for(const id of ids.slice().reverse()){
        const respuesta=M.producto(q.retos[id]);
        assert.equal(M.buscarPato(q,activos,respuesta),id);
        activos.pop();
        assert.equal(M.buscarPato(q,activos,respuesta),undefined);
      }
    }
  }
  if(M.esCarrera(q.tipo))assert.equal(q.impulso,[1.18,1,.86][d]);
  if(M.esCarrera(q.tipo))assert.equal(q.duracion,[65,58,49][d]);
  if(q.tipo==='bomba')for(const t of q.retos){
    assert.equal(t.cables.length,4);
    assert.equal(new Set(t.cables).size,4);
    assert(t.cables.includes(t.a*t.b));
  }
  if(q.tipo==='cuarto'){
    assert.equal(q.cuota,[2,4,6][d]);
    assert.equal(q.vidas,[5,4,3][d]);
    assert.equal(new Set(q.rincones.slice(0,4)).size,4);
    assert.equal(q.rincones.length,q.meta);
    assert(q.rincones.every(x=>[0,1,2,3].includes(x)));
  }
  if(q.tipo==='guardia'){
    assert.equal(new Set(q.visitas.slice(0,3).map(x=>x.actor)).size,3);
    assert.equal(new Set(q.visitas.slice(0,2).map(x=>x.lado)).size,2);
    assert.equal(q.visitas.length,q.meta);
    assert.equal(q.cuota,d+1);
    assert.equal(q.bateria,[106,99,92][d]);
    assert.equal(q.tregua,[6,7,8][d]);
    // Dejar ambas puertas cerradas desde la primera visita siempre agota la batería.
    assert(q.bateria/2<(q.meta-1)*(q.plazo+q.tregua));
    assert.equal(q.plazo,[12,14,16][d]);
    const nuevo=()=>{
      const m={i:0,t:0,puertas:[false,false],carga:100};
      M.iniciarGuardia(q,m);return m;
    };
    const m=nuevo(),valor=i=>M.producto(M.cuentaPuerta(q,m,i));
    const pulsar=i=>{
      const previa=m.puertas[i],otra=m.puertas[1-i];
      for(let j=0;j<q.cuota;j++){
        assert.equal(M.moverPuerta(q,m,i,-1),false);
        assert.equal(m.resueltas[i],j);assert.equal(m.puertas[i],previa);
        assert(M.moverPuerta(q,m,i,valor(i)));
        assert.equal(m.puertas[i],j===d?!previa:previa);
        assert.equal(m.puertas[1-i],otra);
      }
    };
    const izq=valor(0),der=valor(1);
    assert.notEqual(izq,der);
    assert.equal(M.moverPuerta(q,m,0,-1),false);
    assert.notEqual(valor(0),izq);assert.equal(valor(1),der);
    pulsar(1);assert.deepEqual(m.puertas,[false,true]);
    assert.equal(M.relojGuardia(q,m,1),'');
    const una=100-m.carga;
    assert(una>0);
    pulsar(0);M.relojGuardia(q,m,1);
    assert(Math.abs((100-m.carga)-una*3)<.00001);
    pulsar(1);assert.deepEqual(m.puertas,[true,false]);
    assert.equal(M.relojGuardia(q,m,q.bateria),'apagon');
    const abiertas=nuevo();
    assert.equal(M.relojGuardia(q,abiertas,q.plazo),'intruso');
    assert.equal(abiertas.carga,100);
    const n=nuevo();
    for(let j=0;j<q.meta;++j){
      n.puertas=[false,false];
      M.relojGuardia(q,n,q.plazo/2-n.t);
      n.puertas[q.visitas[j].lado]=true;
      assert.equal(M.relojGuardia(q,n,q.plazo/2),j+1===q.meta?'amanecer':'bloqueo');
    }
    assert(n.carga>0);
  }
  if(q.tipo==='sapo'||q.tipo==='plagas'){
    assert.equal(q.bichos.length,q.meta);
    assert.equal(new Set(q.retos.map(t=>t.a*t.b)).size,q.meta);
    assert.equal(new Set(q.bichos).size,4);
  }
  if(q.tipo==='rescate')assert(['puas','fuego'].includes(q.trampa));
  if(q.cajas){
    assert.equal(q.cajas.length,q.meta);
    for(const c of q.cajas)assert(c.length>=1&&c.length<=10);
  }else if(!['patos','heroes','ascensor'].includes(q.tipo))assert.equal(q.retos.length,q.tipo==='guardia'?(4*q.meta+4)*q.cuota:q.tipo==='cuarto'?q.meta*q.cuota:q.meta);
  for(const p of (q.cajas?.flat()||q.retos)){
    assert(Math.min(p.a,p.b)>=q.minimoFactor&&Math.max(p.a,p.b)<=q.maximo);
    if(q.tipo==='enigmas'){
      assert(Math.max(p.a,p.b)<=9);
      if(p.fichas)assert(M.aceptaCifras(p,[p.b,p.a,...String(p.a*p.b).split('').map(Number)],q.minimoFactor));
      else assert(M.aceptaPareja(p,p.b,p.a,q.minimoFactor,9));
    }
    if(p.palabra)assert.deepEqual(p.fichas.slice().sort(),[...p.palabra].sort());
  }
  if(q.tipo==='estudiante'){
    for(let bien=0;bien<=q.meta;bien++){
      const r=M.calificarExamen(q,q.retos.map((p,i)=>i<bien?String(p.a*p.b):''));
      assert.equal(r.nota,20*bien/q.meta);assert.equal(r.bien,bien);
    }
  }
}
for(const [d,n] of M.niveles.entries()){
  const esperados=[8,12,18][d];
  const tiempos=new Set(), formatos=new Set(), vacios=new Set(), cantidades=new Set();
  function permitido(p){
    for(const f of [p.a,p.b])assert(f>=2&&f<=n.max&&Number.isInteger(f));
  }
  for(let t=0;t<350;t++){
    const camino=M.camino(d,historias);
    assert.deepEqual(camino.map(e=>e.retos.length),cuentas[d]);
    assert.equal(camino.at(-1).tabla,null);
    const minijuegos=camino.at(-1).retos.filter(q=>q.juego);
    assert.equal(minijuegos.length,esperados);
    assert.equal(minijuegos.length,new Set(minijuegos.map(q=>q.tipo)).size);
    cantidades.add(minijuegos.length);
    for(const [j,etapa] of camino.entries()){
      if(etapa.tabla){
        assert.equal(etapa.tabla,j+2);
        const a=etapa.tabla,limite=[6,9,11][d];
        const cantidad=d===0?5:d===1?8:a<=6?10:12;
        const k=d===0?1:d===1?2:a<=6?3:4;
        const preguntas=etapa.retos.slice(0,cantidad),juegos=etapa.retos.slice(cantidad);
        assert(preguntas.every(q=>!q.juego));
        assert.deepEqual(preguntas.slice(0,limite-1).map(q=>q.b).sort((x,y)=>x-y),M.rango(limite-1,2));
        assert.equal(new Set(preguntas.map(q=>q.a+'x'+q.b)).size,cantidad);
        preguntas.forEach((q,i)=>assert(i<limite-1?q.a===a:q.b===a&&q.tipo==='primero'&&q.a!==a));
        assert.equal(juegos.length,k);
        assert.equal(new Set(juegos.map(q=>q.tipo)).size,k);
        assert(juegos.every(q=>q.juego&&q.tabla===a));
      }
      for(const q of etapa.retos){
        if(q.juego){
          comprobarFactores(q,d,etapa.tabla);
          if(etapa.tabla){
            if(q.aventura)comprobarAventura(q,d);
            continue;
          }
          if(q.tipo==='bomba')assert.equal(q.segundos,[60,55,49][d]);
          else assert(d===0||M.esCarrera(q.tipo)||M.nocturno(q.tipo)||q.tipo==='patos'||q.tipo==='heroes'||q.tipo==='ascensor'?q.segundos===0:q.segundos>n.reloj[1]);
          casos.add(d+'-'+q.tipo);
          if(q.aventura){comprobarAventura(q,d);continue}
          if(q.tipo==='memoria'){
            assert.equal(q.pares.length,n.pares);
            assert.equal(new Set(q.abajo).size,n.pares);
            assert(q.abajo.some((n,i)=>n!==M.producto(q.pares[i])));
            q.pares.forEach(p=>{permitido(p);assert(q.abajo.includes(M.producto(p)))});
          }else if(q.tipo==='cuadro'){
            const limit=[39,55,45][d];
            vacios.add(q.huecos.length);
            assert(q.huecos.length>0&&q.huecos.length<=limit);
            assert.equal(q.huecos.length,new Set(q.huecos).size);
            q.huecos.forEach(i=>{const p=M.celda(i,q.ancho);assert(Math.min(p.a,p.b)>=2&&Math.max(p.a,p.b)<=(d===2?11:9));assert(p.a<=n.max||p.b<=n.max)});
          }else if(q.tipo==='tres'){
            assert.equal(q.casillas.length,9);q.casillas.forEach(permitido);
          }else if(q.tipo==='puente'){
            assert.equal(q.filas.length,[4,8,16][d]);
            for(const fila of q.filas){
              fila.forEach(permitido);
              assert.equal(fila.filter(p=>M.producto(p)===p.valor).length,1);
            }
          }else if(q.tipo==='caja'){
            assert.equal(q.lista.length,[3,6,9][d]);q.lista.forEach(permitido);
            assert.equal(new Set(q.lista.map(p=>p.item)).size,n.productos);
          }else if(M.nuevos[q.tipo]){
            const metas={mutante:[7,14,20],baraja:[2,5,8],moda:[3,6,9],...Object.fromEntries(M.informes.map(k=>[k,[2,4,6]])),avion:[5,8,12],cesta:[5,8,12],carrera:[5,8,12],canon:[5,8,12],
              salto:[4,7,10],tren:[4,6,9],sopa:[3,5,7],fichas:[4,6,8],candado:[1,2,3],
              boveda:[3,6,10],topos:[4,8,12],zombis:[7,14,20],baile:[18,25,30],ninja:[5,8,12],
              lobo:[7,14,20],momia:[7,14,20],mezcla:[7,14,20],meteoritos:[7,14,20],ovnis:[7,14,20],chatarra:[7,14,20],aranas:[7,14,20],
              veterinaria:[3,3,3],figuras:[2,2,4],tarjetas:[2,4,6],alien:[7,14,20],vampiro:[7,14,20],profe:[2,3,4],porteria:[5,7,10],penal:[5,7,10],bateo:[5,7,10]};
            assert.equal(q.meta,metas[q.tipo][d]);
            if(q.informes){
              assert.equal(q.informes.length,q.meta);
              assert.equal(new Set(q.informes.map(h=>h.titulo)).size,q.meta);
              if(q.tipo==='luna')assert(['explosion','desvio'].includes(q.incidente));
              if(q.tipo==='planilla')assert.equal(new Set(q.informes.flatMap(h=>h.filas.map(f=>f.nombre))).size,5*q.meta);
              if(q.tipo==='cena'&&d===2)assert.deepEqual(q.informes.map(h=>h.titulo).sort(),M.familias.slice().sort());
              for(const h of q.informes){
                assert.equal(h.filas.length,5);
                h.filas.forEach(permitido);
                assert.equal(new Set(h.filas.map(f=>f.nombre)).size,5);
                const regalos=q.tipo==='regalos';
                const respuestas=h.filas.map(p=>regalos?String(M.producto(p)):Number(M.producto(p)===p.valor));
                if(regalos){
                  assert(h.filas.every(p=>p.juguete&&!('valor' in p)));
                  assert.equal(new Set(h.filas.map(p=>p.juguete)).size,4);
                }else assert.equal(new Set(respuestas).size,2);
                assert.deepEqual(M.revisarHoja(h,respuestas).fallos,[]);
                assert.equal(M.revisarHoja(h,respuestas).total,h.filas.reduce((v,p)=>v+M.producto(p),0));
                for(let j=0;j<5;j++){
                  const mal=respuestas.slice();
                  mal[j]=regalos?'0':1-mal[j];
                  assert.deepEqual(M.revisarHoja(h,mal).fallos,[j]);
                }
              }
            }else if(q.tipo==='baraja'){
              assert.equal(q.manos.length,q.rondas);assert.equal(q.rondas,q.meta);
              q.manos.forEach(p=>{permitido(p);assert.equal(new Set(p.palos).size,2);assert(p.palos.every(n=>n>=0&&n<4))});
            }else if(q.tipo==='moda'){
              assert.equal(q.lista.length,q.meta);
              assert.equal(new Set(q.lista.map(p=>M.prendas[p.item])).size,q.meta);
              q.lista.forEach(p=>{permitido(p);assert(M.prendas[p.item])});
            }else if(q.tipo==='veterinaria'){
              assert.equal(q.medicinas,[2,5,7][d]);
              assert.equal(q.pacientes.length,3);assert.equal(new Set(q.pacientes.map(p=>p.nombre)).size,3);
              assert(q.pacientes.every(p=>M.mascotas.includes(p.nombre)));
              assert.equal(new Set(q.pacientes.map(p=>p.peso)).size,3);
              for(const paciente of q.pacientes){
                assert.equal(paciente.dosis.length,q.medicinas);
                assert.equal(new Set(paciente.dosis.map(p=>p.b)).size,q.medicinas);
                paciente.dosis.forEach(p=>{permitido(p);assert.equal(p.a,paciente.peso)});
              }
            }else if(q.tipo==='figuras'){
              assert.deepEqual(q.figuras.map(f=>f.length),[[3,3],[4,4],[3,4,3,4]][d]);
              for(const f of q.figuras){
                assert.equal(new Set(f).size,f.length);
                const productos=new Set();
                for(const [i,a] of f.entries()){
                  const p=M.lado(f,i);
                  permitido(p);
                  assert.deepEqual(p,{a,b:f[(i+1)%f.length]});
                  productos.add(M.producto(p));
                }
                assert.equal(productos.size,f.length);
              }
            }else if(q.tipo==='tarjetas'){
              assert.equal(q.tarjetas.length,q.meta);
              assert.equal(q.fichas.length,[3,6,10][d]);
              const orden=Array(q.fichas.length).fill(null);
              for(const p of q.tarjetas){
                permitido(p);
                const campos=p.campos.filter(h=>h!==null);
                assert([1,2].includes(campos.length));
                p.campos.forEach((h,i)=>{
                  if(h===null)return;
                  assert.equal(orden[h],null);
                  const numero=[p.a,p.b,M.producto(p)][i];
                  const ficha=q.fichas.findIndex((n,j)=>n===numero&&!orden.includes(j));
                  assert(ficha>=0);orden[h]=ficha;
                });
              }
              assert(!orden.includes(null));
              assert.equal(new Set(orden).size,q.fichas.length);
              assert(M.leerTarjetas(q,orden).every(([x,y,z])=>x*y===z));
            }else if(q.tipo==='profe'){
              assert.equal(q.examenes.length,q.meta);
              for(const hoja of q.examenes){
                assert.equal(hoja.length,5);hoja.forEach(permitido);
                const correctas=hoja.filter(p=>M.producto(p)===p.valor).length;
                assert(correctas>0&&correctas<5);
              }
            }else if(q.tipo==='bateo'){
              assert.equal(q.vidas,[7,5,3][d]);
              assert.equal(q.retos.length,q.meta+q.vidas-1);
              q.retos.forEach(p=>{permitido(p);assert(M.esperada(p)>=2&&M.esperada(p)<=n.max)});
            }else if(q.tiros){
              assert.equal(q.vidas,3);assert.equal(q.minimo,[3,5,8][d]);
              assert.equal(q.tiros.length,q.meta);
              assert.equal(new Set(q.tiros.map(x=>x.buscaCorrecta)).size,2);
              for(const tiro of q.tiros){
                assert.equal(tiro.opciones.length,3);tiro.opciones.forEach(permitido);
                const validas=tiro.opciones.filter(p=>(M.producto(p)===p.valor)===tiro.buscaCorrecta);
                assert.deepEqual(validas,[tiro.opciones[tiro.posicion]]);
              }
            }else if(q.accion){
              assert.equal(q.vidas,(q.tipo==='baile'?[13,9,5]:(M.esHorda(q.tipo)||q.tipo==='ninja')?[9,6,3]:[7,5,3])[d]);
              assert(q.lapso>0);
              if(q.tipo==='mezcla'){
                assert.equal(q.especies.length,q.meta);
                for(let i=0;i<q.meta;i+=5){
                  const grupo=q.especies.slice(i,i+5);
                  assert.equal(new Set(grupo).size,grupo.length);
                  assert(grupo.every(x=>M.monstruos.includes(x)));
                }
                let inicio=0;
                for(const n of q.oleadas){
                  assert.equal(new Set(q.especies.slice(inicio,inicio+n)).size,n);
                  inicio+=n;
                }
                assert.equal(inicio,q.meta);
              }
              assert.equal(q.retos.length,q.meta);
              if(!M.admiteBreves(q.tipo))q.retos.forEach(permitido);
            }else if(q.tipo==='sopa'){
              assert.equal(new Set(q.objetivos.map(p=>p.palabra)).size,q.meta);
              assert.equal(q.celdas.length,q.lado*q.lado);
              for(const p of q.objetivos){
                permitido(p);
                assert.equal(p.palabra,M.normalizar(M.letras(M.producto(p))).replaceAll(' ','').toUpperCase());
                assert.equal(p.camino.map(i=>q.celdas[i]).join(''),p.palabra);
                const paso=p.camino[1]-p.camino[0];
                assert([1,q.lado].includes(paso));
                assert(p.camino.every((x,i)=>x===p.camino[0]+i*paso));
                if(paso===1)assert.equal(Math.floor(p.camino[0]/q.lado),Math.floor(p.camino.at(-1)/q.lado));
              }
            }else if(q.tipo==='candado'){
              assert.equal(q.claves.length,q.meta);
              for(const c of q.claves){
                assert.equal(c.length,[3,3,4][d]);
                c.forEach(p=>{permitido(p);assert(['primero','segundo'].includes(p.tipo));assert(M.esperada(p)<=9)});
              }
            }else{
              assert.equal(q.pistas.length,q.meta);
              q.pistas.forEach(permitido);
              assert.equal(new Set(q.pistas.map(p=>p.tipo)).size,3);
              if(q.tipo==='boveda')q.pistas.forEach((p,i)=>assert.equal(p.sentido,i%2?-1:1));
              else assert.deepEqual(q.fichas.slice().sort(),q.pistas.map(M.esperada).sort());
            }
          }else assert.equal(q.rondas,[2,5,8][d]);
          continue;
        }
        tiempos.add(comprobarTiempo(q,d));formatos.add(q.tipo);
        assert(q.a>=2&&q.a<=n.max&&q.b>=2&&q.b<=n.hasta);
        if(q.opciones){
          assert.equal(new Set(q.opciones).size,4);
          assert.equal(q.opciones.filter(x=>x===M.producto(q)).length,1);
        }
        if(q.tipo==='verificar')assert(q.valor>0&&q.valor<=121);
        if(q.escena!==undefined)assert(historias[q.escena]);
        assert(M.esperada(q)>0&&Number.isInteger(M.esperada(q)));
        assert(M.esPalabra(M.letras(M.producto(q)),M.producto(q)));
      }
    }
  }
  assert.equal(tiempos.size,[1,31,16][d]);
  assert.equal(formatos.size,11);
  assert(vacios.has([39,55,45][d]));
  assert.deepEqual([...cantidades].sort((a,b)=>a-b),[esperados]);
  console.log(n.nombre,'·',cuentas[d].reduce((a,b)=>a+b),'retos · 350 recorridos correctos');
}
assert.equal(casos.size,3*M.juegos.length);
assert.deepEqual(M.ganadora(['X','','','','X','','','','X']),[0,4,8]);
assert.equal(M.ganadora(['X','X','O','O','O','X','X','O','X']),undefined);
for(let i=0;i<100;i++){
  assert([3,4,6].includes(M.jugada(['X','O','O','','','X','','X','O'],i%3,i%4,1)));
}
console.log('Pruebas superadas.',historias.length,'guiones y',casos.size,'combinaciones de nivel y minijuego.');

// Comprueba las siete duraciones y los repartos enteros, también en 50, 70 y 85.
assert.equal(M.modos[M.DINAMICO].nombre,'Dinámico');
const repartos=[[50,8,12,30,33],[60,9,15,36,39],[70,11,17,42,46],[85,13,21,51,55],
  [100,15,25,60,65],[120,18,30,72,78],[140,21,35,84,91]];
assert.deepEqual(M.largosDinamicos,repartos.map(r=>r[0]));
assert.throws(()=>M.camino(M.DINAMICO,historias,51),RangeError);
for(const [total,f,i,a,j] of repartos){
  for(let intento=0;intento<70;intento++){
    const ruta=M.camino(M.DINAMICO,historias,total),todos=ruta.flatMap(e=>e.retos);
    assert.deepEqual(ruta.map(e=>e.retos.length),[f,i,a]);
    assert.equal(todos.length,total);
    const juegos=todos.filter(q=>q.juego),ej=todos.filter(q=>!q.juego);
    assert.equal(juegos.length,j);assert.equal(ej.length,total-j);
    assert.equal(new Set(ej.map(q=>q.a+'x'+q.b)).size,ej.length);
    assert.equal(new Set(juegos.map(q=>q.tipo)).size,Math.min(j,M.juegos.length));
    const factores=new Set();
    for(const [d,e] of ruta.entries()){
      assert.equal(e.tramo,d+1);
      const cuota=e.retos.filter(q=>q.juego).length;
      assert(Math.abs(cuota-e.retos.length*.65)<1);
      for(const q of e.retos){
        assert.equal(q.dificultad,d);
        if(q.juego){
          for(const p of comprobarFactores(q,d,null))factores.add(p.a).add(p.b);
          if(q.aventura)comprobarAventura(q,d);
        }else{
          comprobarTiempo(q,d);
          assert(q.a>=2&&q.a<=M.niveles[d].max&&q.b>=2&&q.b<=M.niveles[d].hasta);
        }
      }
    }
    assert(factores.has(0)&&factores.has(1));
  }
}
console.log('Dinámico · 490 recorridos de 50, 60, 70, 85, 100, 120 y 140 retos.');
// Cobertura de las tablas y los límites propios de cada reto nuevo.
for(const t of M.aventuras){
  for(const d of [0,1,2]){
    const libre=M.minijuego(t,d);
    comprobarFactores(libre,d,null);
    assert.equal(libre.maximo,M.niveles[d].max);
    comprobarAventura(libre,d);
  }
  comprobarAventura(M.minijuego(t,2,true),2);
}
const grande=M.minijuego('cuadro',2,true);
assert.equal(grande.ancho,10);
assert.deepEqual(M.celda(0,grande.ancho),{a:2,b:2});
assert.deepEqual(M.celda(99,grande.ancho),{a:11,b:11});
const nivelBot=M.minijuego('frase',2,true),panel=nivelBot.retos[0];
const conocidas=[...new Set(panel.frase.replaceAll(' ',''))];
assert.equal(M.mascara(panel.frase,conocidas),panel.frase);
for(const [n,pct] of [[0,0],[39,0],[40,2],[49,2],[50,5],[59,5],[60,10],[69,10],[70,20],[79,20],[80,35],[89,35],[90,50],[98,50],[99,90],[100,90]]){
  const p={frase:'A'.repeat(n)+' '+'B'.repeat(100-n)};
  assert.deepEqual(M.estadoPanel(p.frase,['A']),{avance:n,probabilidad:pct});
  if(pct)assert(M.juegaNova(p,['A'],pct/100-.0001).resuelve);
  const turno=M.juegaNova(p,['A'],pct/100);
  assert(turno.letra&&turno.letra!=='A');
}
console.log('Factores de 0 a 11, notas, pistas y turnos de Nova verificados.');
// Ensaya oleadas completas, disparos inequívocos y perfiles de velocidad.
for(let d=0;d<3;d++){
  for(const t of ['zombis','ovnis','chatarra','aranas','mutante'])for(let k=0;k<200;k++){
    assert(M.esHorda(t));
    const q=M.minijuego(t,d);
    assert.equal(q.vidas,[9,6,3][d]);
    assert.equal(q.meta,[7,14,20][d]);
    assert.equal(q.oleadas.reduce((n,t)=>n+t,0),q.meta);
    if(d===0)assert.deepEqual(q.oleadas,[1,1,1,1,1,1,1]);
    if(d===1)assert.deepEqual([...new Set(q.oleadas)].sort(),[1,2]);
    if(d===2)assert.deepEqual(q.oleadas,[3,3,3,3,3,3,2]);
    let i=0;
    for(const n of q.oleadas){
      const resultados=q.retos.slice(i,i+n).map(p=>String(M.producto(p)));
      assert.equal(resultados.length,n);
      for(const [a,valor] of resultados.entries()){
        assert(!resultados.some((v,b)=>a!==b&&valor.startsWith(v)));
      }
      i+=n;
    }
    const desde=k%[5,10,15][d],antes=q.retos.slice(0,desde);
    M.poblarZombis(q,d,desde);
    assert.equal(q.retos.length,q.meta);
    assert.deepEqual(q.retos.slice(0,desde),antes);
    assert.equal(q.oleadas.reduce((n,t)=>n+t,desde),q.meta);
  }
  const baile=M.minijuego('baile',d);
  for(let i=1;i<baile.meta;i++){
    const t=M.tiempoPaso(d,i,baile.meta),prev=M.tiempoPaso(d,i-1,baile.meta);
    assert(t>0&&(d===0?t===prev:t<prev));
  }
  for(const tipo of ['carrera','cesta']){
    for(let k=1;k<=100;k++){
      const v=M.rapidez(tipo,d,k/100),prev=M.rapidez(tipo,d,(k-1)/100);
      assert(d===0?v===prev:v>prev);
      if(d)assert(v>M.rapidez(tipo,d-1,k/100));
    }
    assert(M.rapidez(tipo,2,.5)-M.rapidez(tipo,2,0)>M.rapidez(tipo,1,.5)-M.rapidez(tipo,1,0));
  }
}
console.log('3000 invasiones y las curvas de velocidad de la pista, la canasta y el baile verificadas.');

// El papel incluye únicamente ejercicios, con la misma cantidad que en pantalla.
const formatosPDF=['historia','palabras','circulos','directa','verificar','primero','segundo','alternativas','compra','puntos','sumandos'].sort();
const examenes=[[0,100,17],[1,100,44],[2,100,115],...repartos.map(([n,,,,j])=>[3,n,n-j])];
for(const [d,total,n] of examenes){
  assert.equal(M.cantidadExamen(d,total),n);
  for(let intento=0;intento<50;intento++){
    const hoja=M.examen(d,historias,total);
    assert.equal(hoja.length,n);
    assert.deepEqual([...new Set(hoja.map(q=>q.tipo))].sort(),formatosPDF);
    const verificar=hoja.filter(q=>q.tipo==='verificar');
    assert.equal(new Set(verificar.map(q=>q.enLetras)).size,2);
    assert.equal(new Set(verificar.map(q=>q.valor===M.producto(q))).size,2);
    const pares=new Set(),incognitas=new Set(),textos=new Set();
    for(const q of hoja){
      const nivel=M.niveles[q.dificultad??d];
      assert(!q.juego&&q.a>=2&&q.b>=2&&q.a<=nivel.hasta&&q.b<=nivel.hasta);
      if(q.a>nivel.max)assert(q.tipo==='primero'&&q.b<=nivel.max);
      const par=q.a+'x'+q.b;
      const clave=q.tipo==='primero'?'F'+par:q.tipo==='segundo'?'F'+q.b+'x'+q.a:'P'+par;
      assert(!incognitas.has(clave),clave);
      incognitas.add(clave);
      pares.add(par);
      if(q.escena!==undefined){
        assert(historias[q.escena]&&!textos.has(q.escena));
        textos.add(q.escena);
      }
      if(q.opciones)assert.equal(q.opciones.filter(v=>v===M.producto(q)).length,1);
    }
    assert.equal(pares.size,d===2?100:n);
    if(d===M.DINAMICO){
      const {largos,cuotas}=M.distribucion(total);
      assert.deepEqual(hoja.map(q=>q.dificultad),largos.flatMap((l,i)=>Array(l-cuotas[i]).fill(i)));
    }else{
      const {max,hasta}=M.niveles[d];
      for(let a=2;a<=max;a++)for(let b=2;b<=hasta;b++)assert(pares.has(a+'x'+b));
    }
  }
  const escala=M.escalaExamen(n);
  for(let aciertos=0;aciertos<=n;aciertos++){
    const notas=escala.filter(r=>aciertos>=r.desde&&aciertos<=r.hasta);
    assert.equal(notas.length,1);
    assert.equal(notas[0].nota,Math.round(20*aciertos/n));
  }
}
assert.equal(M.notaSobre20(20,40),10);
assert.equal(M.notaSobre20(10,40),5);
assert.equal(M.notaSobre20(22,44),10);
assert.equal(M.notaSobre20(11,44),5);
console.log('500 exámenes sin preguntas duplicadas. Soluciones, formatos y escalas del 0 al 20 verificados.');

// Todas las rutas posibles de un duelo: elegir, acertar, fallar, agotar tiempo y continuar.
assert.deepEqual(M.luchadores,['Batman','Superman','Spider-Man','Hulk']);
assert(M.juegosTabla.includes('heroes'));
for(const nombre of M.luchadores){
  for(const pose of ['01Reposo','02Patada','03Defensa','04Derrota','05Victoria']){
    const clave=nombre.replace('-','').toLowerCase()+pose;
    const png=fs.readFileSync(path.join(__dirname,'../src/recursos/'+clave+'.png'));
    assert.equal(png.toString('ascii',1,4),'PNG');
    assert.equal(png[25],6); // PNG RGBA.
    assert(html.includes('"'+clave+'":"data:image/png;base64,'+png.toString('base64')+'"'));
  }
}
for(let d=0;d<3;d++)for(let h=0;h<4;h++){
  const q=M.minijuego('heroes',d);
  comprobarAventura(q,d);
  for(const perderEn of M.rango(q.meta+1)){
    let m={};
    assert(!M.iniciarDuelo(q,m,4));
    assert(M.iniciarDuelo(q,m,h));
    assert(!M.iniciarDuelo(q,m,(h+1)%4));
    assert.equal(m.rivales.length,d+1);
    assert.equal(new Set([h,...m.rivales]).size,d+2);
    for(let j=0;j<q.meta;j++){
      assert.equal(m.duelo,j);
      assert.equal(m.energia,6);assert.equal(m.energiaRival,6);
      assert(!M.siguienteDuelo(q,m));
      for(const [turno,bien] of [true,false,true,false,true,false,true,false,true,false,perderEn!==j].entries()){
        const a=m.energia,b=m.energiaRival;
        let anterior=null;
        if(q.cuota===2){
          anterior=q.retos[m.i];
          m.t=4;
          const parcial=M.patada(q,m,M.producto(anterior));
          assert(parcial.acierto&&parcial.parcial);
          assert.equal(m.t,0);
          assert.equal(m.energia,a);assert.equal(m.energiaRival,b);
          m=JSON.parse(JSON.stringify(m));
          assert.deepEqual(m.primera,anterior);
        }
        const i=m.i,valor=M.producto(q.retos[i]);
        const n=bien?valor:turno%4===1?null:valor+1;
        const golpe=M.patada(q,m,n);
        assert.equal(golpe.acierto,bien);assert.equal(golpe.agotado,n===null);
        assert.deepEqual(golpe.primera,anterior);assert.equal(m.primera,null);
        assert.equal(m.i,i+1);
        assert.equal(m.energia,a-Number(!bien));assert.equal(m.energiaRival,b-Number(bien));
        m=JSON.parse(JSON.stringify(m));
      }
      assert.equal(m.i,11*q.cuota*(j+1));assert.equal(M.patada(q,m,0),null);
      if(j===perderEn){assert.equal(m.estadoDuelo,'derrota');break}
      if(j+1===q.meta){assert.equal(m.estadoDuelo,'victoria');break}
      assert.equal(m.estadoDuelo,'pase');
      assert(M.siguienteDuelo(q,m));
    }
    assert(!M.siguienteDuelo(q,m));
  }
}
{
  const q=M.minijuego('heroes',2),m={};
  q.retos[0]={a:0,b:11};q.retos[1]={a:11,b:0};q.retos[2]={a:11,b:11};
  M.iniciarDuelo(q,m,1);
  assert.equal(M.patada(q,m,null).acierto,false);
  assert.equal(m.energia,5);
  assert(M.patada(q,m,0).parcial);
  assert.equal(m.energiaRival,6);
  assert(M.patada(q,m,121).acierto);
  assert.equal(m.energiaRival,5);
}
{
  const q=M.minijuego('heroes',2),m={};
  q.resistencia=3;q.retos.length=15;delete q.cuota;
  M.iniciarDuelo(q,m,0);
  const rival=m.rivales[0],proxima=q.retos[3];
  Object.assign(m,{energia:1,energiaRival:2,i:3});
  assert(M.actualizarDuelo(q,m,2));
  assert.equal(m.rivales[0],rival);assert.equal(q.retos[m.i],proxima);
  assert.equal(m.energia,4);assert.equal(m.energiaRival,5);
  assert.equal(q.cuota,2);assert.equal(q.retos.length,66);
  assert(!M.actualizarDuelo(q,m,2));
  assert.equal(m.energia,4);
}
console.log('Duelo de héroes verificado con los 20 PNG y los cuatro luchadores en los tres niveles.');

// Comprueba cada recurso del ascensor y el archivo que lleva el juego autónomo.
assert(M.juegosTabla.includes('ascensor'));
for(const [base,n] of [['ascCabina',1],['ascPasillo',8],['ascMetal',4],['ascHumano',3],['ascFantasma',3]]){
  for(let i=0;i<n;i++){
    const id=base+(n===1?'':i),ext=n===3?'png':'webp';
    const f=fs.readFileSync(path.join(__dirname,'../src/recursos/'+id+'.'+ext));
    if(ext==='png'){assert.equal(f.toString('ascii',1,4),'PNG');assert.equal(f[25],6)}
    else assert.equal(f.toString('ascii',8,12),'WEBP');
    assert(html.includes('"'+id+'":"data:image/'+ext+';base64,'+f.toString('base64')+'"'));
  }
}
for(let d=0;d<3;d++){
  const q=M.minijuego('ascensor',d);
  comprobarAventura(q,d);
  for(const deseados of [15,8,7,0]){
    let m={};
    M.iniciarAscensor(q,m);
    for(let i=0;i<q.meta;i++){
      const piso=q.meta+1-i,grupo=q.grupos[i];
      const humanos=grupo.filter(v=>!v.fantasma).length;
      const admitir=Math.min(deseados-m.rescatados,humanos);
      const previos=m.rescatados;
      assert.equal(M.pisoAscensor(q,m),piso);
      assert.equal(M.resolverAscensor(q,m,0),null);
      assert(!M.cerrarAscensor(q,m));
      assert.equal(M.tiempoAscensor(q,m,1.4),'visita');
      assert.equal(m.sub,0);
      assert(!M.listoAscensor(q,m));
      for(let j=0;j<q.cuota;j++){
        assert(!M.cerrarAscensor(q,m));
        const par=M.cuentaAscensor(q,m),valor=M.producto(par);
        assert.deepEqual(par,q.retos[i*q.cuota+j]);
        assert.equal(M.resolverAscensor(q,m,valor+1),false);
        assert.equal(m.sub,j);
        assert(M.resolverAscensor(q,m,valor));
        m=JSON.parse(JSON.stringify(m));
      }
      assert.equal(M.resolverAscensor(q,m,0),null);
      assert(M.listoAscensor(q,m));
      assert(!M.reabrirAscensor(q,m));
      for(let j=0;j<admitir;j++){
        if(grupo[j].llega>=m.limite){
          assert.equal(M.tiempoAscensor(q,m,m.limite-m.t+1.4),'cerrando');
          assert(M.cerrandoAscensor(q,m));
          const ancho=M.anchoPuertaAscensor(q,m),tiempo=m.t;
          assert(ancho>0&&ancho<1);
          m=JSON.parse(JSON.stringify(m));
          assert(M.reabrirAscensor(q,m));
          assert.equal(M.anchoPuertaAscensor(q,m),ancho);
          assert.equal(m.t,tiempo);
          assert(!M.reabrirAscensor(q,m));
          assert(M.listoAscensor(q,m));
          assert.equal(m.sub,q.cuota);
        }
        // Se cuenta al cruzar el umbral, jamás antes ni dos veces.
        M.tiempoAscensor(q,m,grupo[j].llega-m.t-.01);
        assert.equal(m.rescatados,previos+j);
        assert(M.listoAscensor(q,m));
        M.tiempoAscensor(q,m,.02);
        m=JSON.parse(JSON.stringify(m));
        assert.equal(m.rescatados,previos+j+1);
        assert.equal(m.entraron,j+1);
      }
      if(admitir<grupo.length){
        assert(M.listoAscensor(q,m));
        assert(M.cerrarAscensor(q,m));
        assert(!m.automatico);
      }else assert(m.automatico);
      assert.equal(m.estadoAsc,'cierre');
      assert(!M.cerrarAscensor(q,m));
      assert.equal(m.rescatados,previos+admitir);
      M.tiempoAscensor(q,m,2.2);
      assert.equal(M.pisoAscensor(q,m),piso-1);
    }
    assert.equal(m.estadoAsc,'llegada');
    assert.equal(M.pisoAscensor(q,m),1);
    assert.equal(m.rescatados,deseados);
    assert.equal(m.fuera,15-deseados);
    assert.equal(m.rechazados,q.grupos.flat().length-15);
    assert.equal(M.tiempoAscensor(q,m,1.1),deseados>=8?'victoria':'derrota');
    assert(!m.intruso);assert.equal(M.tiempoAscensor(q,m,70),null);
  }
  // Sin reabrir solo pasan los que llegan antes del cierre. Un fantasma
  // que cruza el umbral causa derrota incluso tras 15 rescates.
  for(const [i,fila] of q.grupos.entries()){
    for(const listo of [true,false]){
      const m={};
      M.iniciarAscensor(q,m);m.i=i;
      M.tiempoAscensor(q,m,1.4);
      if(listo)for(let k=0;k<q.cuota;k++)M.resolverAscensor(q,m,M.producto(M.cuentaAscensor(q,m)));
      const fantasma=fila.find(v=>v.fantasma);
      const tarde=(fantasma??fila.at(-1)).llega>q.plazo;
      if(tarde){
        M.tiempoAscensor(q,m,q.plazo+.4);
        assert(M.cerrandoAscensor(q,m));
        assert.equal(M.reabrirAscensor(q,m),listo);
      }
      if(tarde&&!listo){
        assert.equal(M.tiempoAscensor(q,m,3),'cierre');
        assert.equal(m.motivo,'tiempo');
        assert.equal(M.anchoPuertaAscensor(q,m),0);
        assert.equal(m.rescatados,fila.filter(v=>!v.fantasma&&v.llega<q.plazo).length);
        assert.equal(m.fuera,fila.filter(v=>!v.fantasma&&v.llega>q.plazo).length);
        assert(!M.reabrirAscensor(q,m));
      }else if(fantasma){
        m.rescatados=15-fila.filter(v=>!v.fantasma).length+m.entraron;
        assert.equal(M.tiempoAscensor(q,m,fantasma.llega-m.t+.001),'derrota');
        assert(m.intruso);assert.equal(m.rescatados,15);
        assert(!M.cerrarAscensor(q,m));
        assert.equal(M.tiempoAscensor(q,m,100),null);
      }else{
        assert.equal(M.tiempoAscensor(q,m,fila.at(-1).llega-m.t+.001),'cierre');
        assert.equal(m.rescatados,fila.length);assert(m.automatico);
        assert.equal(m.motivo,'completo');
      }
    }
  }
  // La última respuesta se acepta mientras se están cerrando las hojas.
  const p={};
  M.iniciarAscensor(q,p);p.i=q.grupos.findIndex(g=>g.some(v=>!v.fantasma&&v.llega>q.plazo));
  M.tiempoAscensor(q,p,1.4);
  M.tiempoAscensor(q,p,q.plazo+2.9);
  for(let k=0;k<q.cuota;k++){
    assert(!M.reabrirAscensor(q,p));
    assert(M.resolverAscensor(q,p,M.producto(M.cuentaAscensor(q,p))));
  }
  assert(M.reabrirAscensor(q,p));
  M.tiempoAscensor(q,p,.4);
  const ancho=M.anchoPuertaAscensor(q,p);
  assert(ancho>.4&&ancho<.6);
  assert(M.cerrarAscensor(q,p));
  assert.equal(M.anchoPuertaAscensor(q,p),ancho);
  assert.equal(p.motivo,'manual');
  assert(!M.reabrirAscensor(q,p));
  // Las partidas del formato anterior conservan la parada iniciada.
  const anterior=JSON.parse(JSON.stringify(q));
  delete anterior.duracionCierre;delete anterior.maxVisitantes;
  for(const v of anterior.grupos.flat())delete v.inicio;
  const guardado={i:1,estadoAsc:'visita',t:3.7,entraron:0,sub:d,rescatados:1};
  const llega=anterior.grupos[1][0].llega;
  assert(M.actualizarAscensor(anterior,guardado,d));
  assert.equal(anterior.grupos[1][0].llega,llega);
  assert.equal(anterior.grupos[1][0].inicio,.20);
  assert.equal(guardado.sub,d);assert.equal(guardado.t,3.7);assert.equal(guardado.rescatados,1);
  assert.equal(guardado.limite,q.plazo);
  assert(!M.actualizarAscensor(anterior,guardado,d));
  const previo={tipo:'ascensor',tabla:3,vidas:3,visitas:[],meta:[4,6,8][d]},m={vidas:2,rescatados:d+1,rechazados:1};
  assert(M.actualizarAscensor(previo,m,d));
  assert(!M.actualizarAscensor(previo,m,d));
  assert.equal(m.rescatados,d+1);
  assert.equal(previo.grupos.slice(m.i).flat().filter(v=>!v.fantasma).length+m.rescatados,15);
  assert(previo.retos.every(p=>p.a===3));
  assert.equal(m.vidas,undefined);
}
console.log('Ascensor verificado en tres niveles con cierre automático y manual, reapertura, distancias, grupos de hasta cuatro, rescates, derrota y partidas guardadas.');
