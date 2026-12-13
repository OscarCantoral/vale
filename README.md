# 🎭 ValeQuest — Misiones de Jairo y Valentina

Juego de multiplicación con 600 misiones numeradas, 105 guiones base con variantes numéricas, 32 categorías y las 81 combinaciones ordenadas de las tablas del 1 al 9.

## Jugar
- Abre `index.html` en el navegador. No requiere conexión, librerías, servidor ni instalación.
- Selecciona la cantidad de preguntas y, opcionalmente, una tabla. Todas las categorías se mezclan al azar, sin repetir IDs en una partida. Si una tabla tiene menos ejercicios de los solicitados, se anuncia la cantidad real antes de iniciar.
- Actúen los diálogos y después Valentina escribe la respuesta. El juego muestra la respuesta correcta, multiplicación, suma repetida y grupos visuales.
- El botón ID permite copiar un enlace directo. En dos dispositivos, ambos deben tener la misma versión. También se puede introducir el número en la pantalla inicial. Ejemplo: `index.html#mision=1`. No hay sincronización de puntuaciones ni de respuestas entre dispositivos.
- El botón de impresión prepara 30 misiones al azar (o menos si el filtro no tiene suficientes), con respuestas aparte.
- Sonido opcional; animaciones respetan la preferencia de movimiento reducido.

## Publicar en GitHub Pages
1. Descomprime el ZIP y sube `index.html` y `ejercicios.json` (y opcionalmente este README y el script) a la raíz de tu repositorio.
2. Settings → Pages → Deploy from a branch → main → / (root) → Save.
3. Comparte la dirección pública que indique GitHub. Si ya tenías el juego anterior, reemplaza ambos archivos. Los IDs 1–360 son idénticos a los de ValeQuest 2.0. Los IDs 361–600 son nuevos.

## Editar los ejercicios
`ejercicios.json` contiene el banco de datos. Cada objeto incluye ID, categoría, emoji, título, roles, diálogo, pregunta, factores, respuesta, unidad y materiales.
El HTML incorpora una copia del banco para funcionar sin conexión o restricciones de archivos locales. Después de modificar el JSON, ejecuta `python sincronizar_json.py` en la carpeta para actualizar esa copia. Mantén los IDs originales si quieres conservar enlaces compartidos. Las cifras de presentación y el máximo del campo ID se calculan automáticamente al abrir el HTML.

Todas las compras, precios, premios de animales y escenarios de redes sociales y juegos son ficticios. No se requiere abrir cuentas, comprar productos ni publicar videos. Si faltan recortes, usa papelitos de unidades separados del dinero.

## ValeQuest 3.0
Se añaden 240 misiones en 65 historias nuevas. Las escenas son originales y ficticias; las referencias a series, juegos y personajes no implican afiliación. No se requieren cuentas, compras ni publicaciones en plataformas. El banco completo está integrado en el HTML.
