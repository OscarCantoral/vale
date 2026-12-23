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
for nombre in ['motor', 'arte', 'app', 'minijuegos', 'sorteos', 'retos', 'escenas', 'accion', 'continuo', 'oleadas']:
    html = html.replace('/* @' + nombre + ' */', leer(nombre + '.js'))
html = html.replace('/* @estilos */', leer('estilos.css') + '\n' + leer('juegos.css') + '\n' + leer('retos.css') + '\n' + leer('accion.css') + '\n' + leer('sorteos.css') + '\n' + leer('continuo.css'))
for nombre in ('zombi','impacto','mordida','pistola'):
    png = (SRC/'recursos'/(nombre+'.png')).read_bytes()
    html = html.replace('@png-'+nombre,'data:image/png;base64,'+base64.b64encode(png).decode('ascii'))
html = html.replace('@fuente', '\n'+leer('OFL.txt')+'\n')
html = html.replace('@woff', base64.b64encode((SRC / 'nunito.woff').read_bytes()).decode('ascii'))
html = html.replace('@historias', json.dumps(historias, ensure_ascii=False, separators=(',',':')).replace('<', r'\u003c'))
(BASE / 'index.html').write_text(html+'\n', encoding='utf-8')
print(f'Listo. {len(historias)} historias y {len(html.encode("utf-8"))//1024} KiB en index.html.')
