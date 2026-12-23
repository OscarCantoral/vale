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
const cuentas=[[13,14,15,15],[13,14,15,17,17,20],[13,14,15,17,17,19,19,19,23]];
const casos=new Set();
assert.equal(M.juegos.length,22);
for(const [d,n] of M.niveles.entries()){
  const [minimo,maximo]=[[3,6],[5,9],[6,11]][d];
  const tiempos=new Set(), formatos=new Set(), vacios=new Set(), cantidades=new Set();
  function permitido(p){
    for(const f of [p.a,p.b])assert(f>=2&&f<=n.max&&Number.isInteger(f));
  }
  for(let t=0;t<350;t++){
    const camino=M.camino(d,historias);
    assert.deepEqual(camino.map(e=>e.retos.length),cuentas[d]);
    assert.equal(camino.at(-1).tabla,null);
    const minijuegos=camino.at(-1).retos.filter(q=>q.juego);
    assert(minijuegos.length>=minimo&&minijuegos.length<=maximo);
    assert.equal(minijuegos.length,new Set(minijuegos.map(q=>q.tipo)).size);
    cantidades.add(minijuegos.length);
    for(const [j,etapa] of camino.entries()){
      if(etapa.tabla){
        assert.equal(etapa.tabla,j+2);
        assert.deepEqual(etapa.retos.slice(0,8).map(r=>r.b).sort(),M.rango(8,2));
      }
      for(const q of etapa.retos){
        if(q.juego){
          assert.equal(etapa.tabla,null);
          assert(d===0?q.segundos===0:q.segundos>n.reloj[1]);
          casos.add(d+'-'+q.tipo);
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
            const metas={avion:[5,8,12],cesta:[5,8,12],carrera:[5,8,12],canon:[5,8,12],
              salto:[4,7,10],tren:[4,6,9],sopa:[3,5,7],fichas:[4,6,8],candado:[1,2,3],
              boveda:[3,6,10],topos:[4,8,12],zombis:[7,14,20],baile:[18,25,30],ninja:[5,8,12]};
            assert.equal(q.meta,metas[q.tipo][d]);
            if(q.accion){
              assert.equal(q.vidas,(q.tipo==='baile'?[13,9,5]:['zombis','ninja'].includes(q.tipo)?[9,6,3]:[7,5,3])[d]);
              assert(q.lapso>0);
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
        tiempos.add(q.segundos);formatos.add(q.tipo);
        assert(d===0?q.segundos===0:q.segundos>=n.reloj[0]&&q.segundos<=n.reloj[1]);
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
  assert.equal(formatos.size,9);
  assert(vacios.has([39,55,64][d]));
  assert.deepEqual([...cantidades].sort((a,b)=>a-b),M.rango(maximo-minimo+1,minimo));
  console.log(n.nombre,'·',cuentas[d].reduce((a,b)=>a+b),'retos · 350 recorridos correctos');
}
assert.equal(casos.size,66);
assert.deepEqual(M.ganadora(['X','','','','X','','','','X']),[0,4,8]);
assert.equal(M.ganadora(['X','X','O','O','O','X','X','O','X']),undefined);
for(let i=0;i<100;i++){
  assert([3,4,6].includes(M.jugada(['X','O','O','','','X','','X','O'],i%3,i%4,1)));
}
console.log('Pruebas superadas.',historias.length,'guiones y',casos.size,'combinaciones de nivel y minijuego.');

// Recorridos mixtos. Forzamos solo el sorteo inicial para probar las 81 longitudes.
assert.equal(M.modos[M.SUPER].nombre,'Súper aleatorio');
for(let total=60;total<=140;total++){
  for(let intento=0;intento<5;intento++){
    const ruta=M.camino(M.SUPER,historias,()=>total);
    assert.equal(ruta.length,1);
    const mezcla=ruta[0].retos;
    assert.equal(mezcla.length,total);
    const juegos=mezcla.filter(q=>q.juego),preguntas=mezcla.filter(q=>!q.juego);
    assert.equal(juegos.length,Math.floor(total/2)+1);
    assert(juegos.length>preguntas.length);
    assert.deepEqual([...new Set(preguntas.map(q=>q.a))].sort(),M.rango(8,2));
    for(let i=0;i<juegos.length;i+=22){
      const lote=juegos.slice(i,i+22);
      assert.equal(new Set(lote.map(q=>q.tipo)).size,lote.length);
    }
    for(const lista of [juegos,preguntas]){
      const cuenta=M.niveles.map((_,d)=>lista.filter(q=>q.dificultad===d).length);
      assert(Math.max(...cuenta)-Math.min(...cuenta)<=1);
      for(const [i,q] of lista.entries()){
        const n=M.niveles[q.dificultad];assert(n);
        assert.equal(q.segundos===0,q.dificultad===0);
        if(q.juego){
          if(i)assert.notEqual(q.tipo,lista[i-1].tipo);
          if(q.accion)assert.equal(q.meta,M.nuevos[q.tipo][2][q.dificultad]);
          if(q.rondas)assert.equal(q.rondas,n.rondas);
        }else{
          assert(Math.min(q.a,q.b)>=2&&Math.max(q.a,q.b)<=n.max);
          if(n.reloj)assert(q.segundos>=n.reloj[0]&&q.segundos<=n.reloj[1]);
        }
      }
    }
  }
}
console.log('Súper aleatorio · 405 recorridos y todas las longitudes de 60 a 140 verificadas.');


// Ensaya oleadas completas, disparos inequívocos y perfiles de velocidad.
for(let d=0;d<3;d++){
  for(let k=0;k<200;k++){
    const q=M.minijuego('zombis',d);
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
console.log('600 invasiones y las curvas de velocidad de la pista, la canasta y el baile verificadas.');
