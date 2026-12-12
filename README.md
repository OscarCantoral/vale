# 🎭 ValeQuest — Misiones de Jairo y Valentina

Juego de multiplicación con 360 misiones numeradas, 40 guiones base con variantes numéricas, 16 categorías y las 81 combinaciones ordenadas de las tablas del 1 al 9.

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
3. Comparte la dirección pública que indique GitHub. Si ya tenías el juego anterior, reemplaza ambos archivos. Los IDs pertenecen a esta nueva versión y no son equivalentes a los de la anterior.

## Editar los ejercicios
`ejercicios.json` contiene el banco de datos. Cada objeto incluye ID, categoría, emoji, título, roles, diálogo, pregunta, factores, respuesta, unidad y materiales.
El HTML incorpora una copia del banco para funcionar sin conexión o restricciones de archivos locales. Después de modificar el JSON, ejecuta `python sincronizar_json.py` en la carpeta para actualizar esa copia. Mantén los IDs originales si quieres conservar enlaces compartidos. Si amplías el número de misiones, ajusta también las cifras de presentación y el máximo del campo ID en el HTML.

Todas las compras, precios, premios de animales y escenarios de redes sociales y juegos son ficticios. No se requiere abrir cuentas, comprar productos ni publicar videos. Si faltan recortes, usa papelitos de unidades separados del dinero.
