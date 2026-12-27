"""Genera index.html con los datos, el código y la tipografía incluidos. Python 3.9+."""
from pathlib import Path
import base64, json, re
BASE = Path(__file__).resolve().parent
SRC = BASE / 'src'
def leer(nombre):
    return (SRC / nombre).read_text(encoding='utf-8').strip()
historias = json.loads(leer('historias.json'))
for historia in historias:
    dialogo = ' '.join(historia['dialogo'])
    assert len(historia['cargos']) == 2 and len(historia['dialogo']) == 4
    assert dialogo.count('{a}') == dialogo.count('{b}') == 1, historia['titulo']
    assert not re.search(r'\d', dialogo + historia['pregunta']), historia['titulo']
html = leer('base.html')
for nombre in ['motor', 'arte', 'app', 'minijuegos', 'sorteos', 'retos', 'escenas', 'accion', 'continuo', 'oleadas', 'aula', 'estadio', 'escenarios', 'invasiones', 'consultorio', 'figuras', 'practica', 'tarjetas', 'reparto', 'boutique', 'revisiones', 'personajes', 'mensajes', 'mision', 'aventuras', 'palabras', 'rieles', 'pistas', 'estanque', 'maleta', 'castillo','noches','casa','juguetes','panaderia','patos','heroes','ascensor','controles','examen']:
    html = html.replace('/* @' + nombre + ' */', leer(nombre + '.js'))
html = html.replace('/* @estilos */', leer('estilos.css') + '\n' + leer('juegos.css') + '\n' + leer('retos.css') + '\n' + leer('accion.css') + '\n' + leer('sorteos.css') + '\n' + leer('continuo.css') + '\n' + leer('nuevos.css') + '\n' + leer('estadio.css') + '\n' + leer('invasiones.css') + '\n' + leer('taller.css') + '\n' + leer('practica.css') + '\n' + leer('reparto.css') + '\n' + leer('informes.css') + '\n' + leer('mensajes.css') + '\n' + leer('aventuras.css') + '\n' + leer('palabras.css') + '\n' + leer('rieles.css') + '\n' + leer('pistas.css') + '\n' + leer('estanque.css') + '\n' + leer('maleta.css') + '\n' + leer('castillo.css') + '\n' + leer('noches.css') + '\n' + leer('casa.css') + '\n' + leer('juguetes.css') + '\n' + leer('panaderia.css') + '\n' + leer('patos.css') + '\n' + leer('controles.css') + '\n' + leer('heroes.css') + '\n' + leer('ascensor.css') + '\n' + leer('examen.css'))
# Archivos autónomos. El navegador solo decodifica las poses del juego actual.
imagenes = {f.stem: 'data:image/png;base64,' + base64.b64encode(f.read_bytes()).decode('ascii')
            for f in sorted((SRC / 'recursos').glob('*.png'))}
imagenes.update({f.stem:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode('ascii')
                 for f in sorted((SRC/'recursos').glob('*.webp'))})
html = html.replace('{}/* @sprites */', json.dumps(imagenes, separators=(',',':')))
html = html.replace('@fuente', '\n'+leer('OFL.txt')+'\n')
html = html.replace('@grito', base64.b64encode((SRC/'recursos'/'GritoFNAF.mp3').read_bytes()).decode('ascii'))
html = html.replace('@woff', base64.b64encode((SRC / 'nunito.woff').read_bytes()).decode('ascii'))
html = html.replace('@historias', json.dumps(historias, ensure_ascii=False, separators=(',',':')).replace('<', r'\u003c'))
(BASE / 'index.html').write_text(html+'\n', encoding='utf-8')
print(f'Listo. {len(historias)} historias y {len(html.encode("utf-8"))//1024} KiB en index.html.')
