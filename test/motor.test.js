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
const cuentas=[[6,6,8,10],[8,8,8,11,11,15],[11,11,11,14,14,17,17,17,22]];
const casos=new Set();
assert.equal(M.juegos.length,68);
assert.equal(new Set(M.juegos).size,68);
assert.deepEqual(M.estreno,['panaderia','mutante','barcos','carritos','patos']);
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
const metas={panaderia:[3,5,7],patos:[6,12,20],carritos:[5,8,12],barcos:[5,8,12],guardia:[4,7,10],cuarto:[5,8,11],benito:[4,8,12],plagas:[5,9,14],estudiante:[5,10,20],enigmas:[4,8,15],orbita:[3,6,10],frase:[1,3,6],raspa:[3,7,13],paquetes:[2,4,6],rieles:[5,8,12],tortugas:[5,8,12],caracoles:[5,8,12],sapo:[5,9,14],rescate:[4,6,8],bomba:[3,5,7]};
function comprobarAventura(q,d){
  assert.equal(q.meta,metas[q.tipo][d]);
  if(q.tipo==='panaderia'){
    assert.equal(q.precios[0],2);
    q.retos.forEach((p,j)=>{assert.equal(p.a,q.precios[p.item]);assert(p.b>=2);assert.equal(p.cliente,j)});
  }
  if(q.tipo==='patos'){
    assert.equal(q.vidas,3);assert.equal(q.meta/q.porRonda,d+3);
    assert.equal(q.bandada.length,q.meta);
    assert.equal(new Set(q.bandada.slice(0,4).map(x=>x.color)).size,4);
    assert(M.plazoPato(q,q.porRonda)<M.plazoPato(q,0));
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
  }else assert.equal(q.retos.length,q.tipo==='guardia'?(4*q.meta+4)*q.cuota:q.tipo==='cuarto'?q.meta*q.cuota:q.meta);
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
  const esperados=[4,6,9][d];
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
        if(d)assert.deepEqual(etapa.retos.slice(0,8).map(r=>r.b).sort(),M.rango(8,2));
        if(!d)assert.equal(new Set(etapa.retos.map(q=>q.b+'-'+q.tipo)).size,etapa.retos.length);
      }
      for(const q of etapa.retos){
        if(q.juego){
          assert.equal(etapa.tabla,null);
          if(q.tipo==='bomba')assert.equal(q.segundos,[60,55,49][d]);
          else assert(d===0||M.esCarrera(q.tipo)||M.nocturno(q.tipo)||q.tipo==='patos'?q.segundos===0:q.segundos>n.reloj[1]);
          casos.add(d+'-'+q.tipo);
          if(q.aventura){comprobarAventura(q,d);continue}
          if(q.tipo==='memoria'){
            assert.equal(q.pares.length,n.pares);
            assert.equal(new Set(q.abajo).size,n.pares);
            assert(q.abajo.some((n,i)=>n!==M.producto(q.pares[i])));
            q.pares.forEach(p=>{permitido(p);assert(q.abajo.includes(M.producto(p)))});
          }else if(q.tipo==='cuadro'){
            const limit=[39,55,64][d];
            vacios.add(q.huecos.length);
            assert(q.huecos.length>0&&q.huecos.length<=limit);
            assert.equal(q.huecos.length,new Set(q.huecos).size);
            q.huecos.forEach(i=>{const p=M.celda(i);assert(Math.min(p.a,p.b)>=2&&Math.max(p.a,p.b)<=9);assert(p.a<=n.max||p.b<=n.max)});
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
              q.retos.forEach(permitido);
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
        if(etapa.tabla){
          assert.equal(q.a,etapa.tabla);assert(q.b>=2&&q.b<=9);
        }else permitido(q);
        if(q.opciones){
          assert.equal(new Set(q.opciones).size,4);
          assert.equal(q.opciones.filter(x=>x===M.producto(q)).length,1);
        }
        if(q.tipo==='verificar')assert(q.valor>0&&q.valor<=81);
        if(q.escena!==undefined)assert(historias[q.escena]);
        assert(M.esperada(q)>0&&Number.isInteger(M.esperada(q)));
        assert(M.esPalabra(M.letras(M.producto(q)),M.producto(q)));
      }
    }
  }
  assert.equal(tiempos.size,[1,31,16][d]);
  assert.equal(formatos.size,11);
  assert(vacios.has([39,55,64][d]));
  assert.deepEqual([...cantidades].sort((a,b)=>a-b),[esperados]);
  console.log(n.nombre,'·',cuentas[d].reduce((a,b)=>a+b),'retos · 350 recorridos correctos');
}
assert.equal(casos.size,204);
assert.deepEqual(M.ganadora(['X','','','','X','','','','X']),[0,4,8]);
assert.equal(M.ganadora(['X','X','O','O','O','X','X','O','X']),undefined);
for(let i=0;i<100;i++){
  assert([3,4,6].includes(M.jugada(['X','O','O','','','X','','X','O'],i%3,i%4,1)));
}
console.log('Pruebas superadas.',historias.length,'guiones y',casos.size,'combinaciones de nivel y minijuego.');

// Partimos de las mismas rutas de 45 a 60 pares, con los 32 retos nuevos solo al final.
assert.equal(M.modos[M.DINAMICO].nombre,'Dinámico');
for(let pares=45;pares<=60;pares++){
  for(let intento=0;intento<25;intento++){
    const ruta=M.camino(M.DINAMICO,historias,(a,b)=>{assert.equal(a,45);assert.equal(b,60);return pares});
    assert.equal(ruta.length,3);
    const mezcla=ruta.flatMap(e=>e.retos);
    assert.equal(mezcla.length,pares*2+44);
    const juegos=mezcla.filter(q=>q.juego);
    assert.equal(juegos.length,pares+17);
    assert.equal(mezcla.filter(q=>!q.juego).length,pares+27);
    assert.equal(new Set(juegos.map(q=>q.tipo)).size,Math.min(68,juegos.length));
    for(let i=0;i<juegos.length;i+=M.juegos.length){
      const lote=juegos.slice(i,i+M.juegos.length);
      assert.equal(new Set(lote.map(q=>q.tipo)).size,lote.length);
    }
    for(let i=1;i<juegos.length;i++)assert.notEqual(juegos[i-1].tipo,juegos[i].tipo);
    for(const [d,e] of ruta.entries()){
      const n=M.niveles[d],max=d===2?11:n.max;
      assert.equal(e.tramo,d+1);
      const preguntas=e.retos.filter(q=>!q.juego);
      function anterior(cantidad){
        const tercio=Math.round(cantidad/3),corto=Math.floor(tercio/2);
        const medio=Math.round(2*cantidad/3)-tercio;
        return [corto,medio,cantidad-corto-medio][d];
      }
      const juegosPrevios=anterior(pares+2),preguntasPrevias=anterior(pares*2+12)-juegosPrevios;
      assert.equal(preguntas.length,preguntasPrevias+(d===2?17:0));
      assert.equal(e.retos.length-preguntas.length,juegosPrevios+(d===2?15:0));
      assert(preguntas.length>=9);
      if(d===0)assert(e.retos.length>=17&&e.retos.length<=22);
      if(d===1)assert(e.retos.length>=34&&e.retos.length<=44);
      if(d===2)assert(e.retos.length>=83&&e.retos.length<=98);
      assert.deepEqual([...new Set(preguntas.map(q=>q.a))].sort((a,b)=>a-b),M.rango(max-1,2));
      if(d){
        const foco=d===1?5:7;
        assert(preguntas.filter(p=>p.a>=foco).length>=preguntas.length*2/3);
      }
      for(const q of e.retos){
        assert.equal(q.dificultad,d);
        assert.equal(q.segundos===0,d===0&&q.tipo!=='bomba'||M.esCarrera(q.tipo)||M.nocturno(q.tipo)||q.tipo==='patos');
        if(q.juego){
          if(q.accion)assert.equal(q.meta,M.nuevos[q.tipo][2][d]);
          if(q.rondas)assert.equal(q.rondas,n.rondas);
          if(q.aventura)comprobarAventura(q,d);
          if(d===2){assert.equal(q.maximo,11);assert.equal(q.minimoFactor,q.tipo==='cuadro'?2:1)}
          if(q.tipo==='cuadro')assert(q.huecos.length&&q.huecos.every(i=>{
            const p=M.celda(i,q.ancho);
            return Math.min(p.a,p.b)>=2&&Math.max(p.a,p.b)<=max;
          }));
          if(M.esHorda(q.tipo)){
            let i=0;
            for(const k of q.oleadas){
              const respuestas=q.retos.slice(i,i+k).map(p=>String(M.producto(p)));
              assert.equal(respuestas.length,k);
              respuestas.forEach((v,j)=>assert(!respuestas.some((u,l)=>j!==l&&u.startsWith(v))));
              i+=k;
            }
            assert.equal(i,q.meta);
          }
        }else{
          assert(Math.min(q.a,q.b)>=2&&Math.max(q.a,q.b)<=max);
          comprobarTiempo(q,d);
        }
      }
    }
  }
}
console.log('Dinámico · 400 recorridos de 134 a 164 retos. Avanzado incluye 2 preguntas y 6 minijuegos más que la edición anterior.');

// Cobertura de las tablas y los límites propios de cada reto nuevo.
for(const t of M.aventuras){
  for(const d of [0,1,2]){
    const libre=M.minijuego(t,d);
    assert.equal(libre.minimoFactor,2);
    assert.equal(libre.maximo,M.niveles[d].max);
    comprobarAventura(libre,d);
  }
  comprobarAventura(M.minijuego(t,2,true),2);
}
for(const t of ['estudiante','raspa','rieles']){
  const q=M.minijuego(t,2,true);
  for(const numero of [1,10,11])assert(q.retos.slice(0,7).some(p=>p.a===numero));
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
console.log('Tablas del 1, 10 y 11, notas, pistas y turnos de Nova verificados.');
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
