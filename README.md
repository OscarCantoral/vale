# MultiQuest · Tablas de multiplicar

Abre **index.html** en el navegador. El juego incluye sus historias, ilustraciones, estilos y tipografía en ese archivo. Funciona sin conexión y sin instalar nada.

## Jugar en familia

1. Elige Fácil, Intermedio o Avanzado. Todos arrancan en la tabla del 2.
2. En las historias, repartan los cargos que aparecen junto a las frases. Una sola persona también puede leer ambos papeles. Los círculos representan unidades que hay que contar.
3. En un ejercicio con números escritos en letras, responde en letras. Se aceptan mayúsculas y respuestas sin tildes. Si la igualdad es falsa, escribe el producto correcto en el formato indicado.
4. Al terminar el ejercicio, lee la igualdad en voz alta y pulsa **Ya lo leí**. El reloj se detiene mientras lees, incluso si el tiempo se agotó o hubo un error. La suma y los grupos de puntos ayudan a comprobar el producto.
5. En el resumen final puedes volver a practicar los retos fallados sin límite de tiempo.

El botón de pausa permite continuar, volver al inicio o reiniciar el nivel. Cada nivel conserva una partida en el mismo navegador y dispositivo cuando el almacenamiento local está disponible. Mover o renombrar el archivo, cambiar de navegador o borrar los datos del sitio puede dejar ese avance inaccesible. En modo privado, el avance puede desaparecer al cerrar la sesión.

**Imprimir ejercicios** prepara 30 historias del nivel elegido y coloca las soluciones al final, en una página aparte. Los precios y las situaciones son de juego. Las dos clínicas usan muñecos, peluches y unidades imaginarias de papel.

## Recorrido

| Nivel | Etapas en orden, con sus cantidades | Ronda aleatoria | Total | Reloj por ejercicio |
| --- | --- | --- | ---: | --- |
| Fácil | 2 (13), 3 (14), 4 (15) | 15 retos del 2 al 4 | 57 | Sin límite |
| Intermedio | Las anteriores y 5 (17), 6 (17) | 20 retos del 2 al 6 | 96 | 30 a 60 s |
| Avanzado | Las anteriores y 7 (19), 8 (19), 9 (19) | 23 retos del 2 al 9 | 156 | 5 a 20 s |

Cada etapa de tabla recorre los multiplicadores del 1 al 9 en orden aleatorio y después añade refuerzos. El 1 aparece en la operación directa de cada tabla y en el cuadro de referencia. La primera tabla practicable es la del 2.

En la ronda final, los dos factores están dentro del intervalo del nivel, salvo el cuadro, que conserva la forma de las láminas. Al crear la ronda se eligen entre uno y ocho minijuegos distintos y se intercalan con las preguntas. Un minijuego cuenta como un solo reto. Reiniciar el nivel crea otra combinación.

## Minijuegos

| Juego | Fácil | Intermedio | Avanzado |
| --- | ---: | ---: | ---: |
| Memoria | 3 pares | 5 pares | 8 pares |
| Cuadro | Hasta el 4 | Hasta el 6 | Completo |
| Ruleta | 2 rondas | 5 rondas | 8 rondas |
| Dados mágicos | 2 rondas | 5 rondas | 8 rondas |
| Caja del súper | 3 productos | 6 productos | 9 productos |
| Tragamonedas | 2 rondas | 5 rondas | 8 rondas |
| Tres en raya | 3 × 3 | 3 × 3 | 3 × 3 |
| Puente de cristal | 4 filas | 8 filas | 16 filas |

- En memoria se escoge primero la operación y luego el resultado. Los productos son únicos en cada partida.
- En el cuadro toca la casilla, escribe el producto con el teclado de pantalla o el físico y confirma con el visto bueno o con Intro. La selección avanza al próximo hueco. Cada cuadro puede tener desde una casilla pendiente hasta todas vacías.
- En la ruleta se hacen dos giros por operación. En dados y rodillos salen ambos factores a la vez.
- En la caja, multiplica la cantidad por el precio unitario. El juego lleva la suma del recibo.
- En tres en raya tienes que resolver el producto antes de poner la X. La computadora usa O y ajusta su estrategia según los aciertos e intentos. Aunque gane la computadora, puedes ganar una estrella resolviendo todos tus productos sin errores.
- En el puente, cada fila tiene una sola igualdad correcta. La ficha avanza al tocarla.

En los niveles con reloj, cada minijuego dispone de un presupuesto de tiempo para toda su duración. Se calcula según las rondas, productos, parejas, filas o casillas que falten. El contador comienza al pulsar **Empezar** y se detiene durante las animaciones que bloquean los controles.

## Editar y volver a generar

El proyecto incluye el archivo listo para jugar y los fuentes para modificarlo.

| Archivo | Contenido |
| --- | --- |
| `src/historias.json` | 120 guiones. Cada uno tiene dos cargos, cuatro intervenciones alternadas, la pregunta, la unidad y los materiales. |
| `src/motor.js` | Reglas de niveles, cantidades, formatos, números en letras, selección de preguntas, tableros y tiempos. |
| `src/app.js` | Pantallas, lectura, reloj, sonido, repaso, impresión y guardado local. |
| `src/minijuegos.js` | Reglas de interacción y presentación de los ocho juegos. |
| `src/arte.js` | Ilustraciones e iconos vectoriales. |
| `src/base.html`, `src/estilos.css` y `src/juegos.css` | Estructura de la aplicación, estilos y adaptación a pantallas pequeñas. |
| `src/nunito.woff` y `src/OFL.txt` | Subconjunto de Nunito Bold y su licencia SIL Open Font License. |

Para añadir una historia, copia un objeto de `src/historias.json`. Dentro del diálogo usa una vez `{a}` para la cantidad por grupo y una vez `{b}` para el número de grupos. Por ejemplo, «Preparé {b} cajas» y «En cada caja van {a} manzanas». En la variante visual, el juego sustituye `{b}` por círculos. Evita repetir las cifras en la pregunta. La propiedad opcional `destacada` permite dar prioridad a un ejemplo nuevo.

Tras modificar los fuentes, ejecuta en esta carpeta el siguiente comando con Python 3.9 o posterior.

```sh
python armar.py
```

Para comprobar el generador con Node.js, ejecuta lo siguiente.

```sh
node test/motor.test.js
```

El juego se puede distribuir solo con `index.html`. Para actualizar un repositorio que ya tiene una página estática, reemplaza el archivo de entrada por el de esta versión. Los archivos antiguos `ejercicios.json` y `sincronizar_json.py` ya no participan. Guarda los fuentes nuevos si vas a editar el juego.
