"""Actualiza el banco incluido en index.html a partir de ejercicios.json."""
from pathlib import Path
import json,re
p=Path(__file__).resolve().parent
q=json.loads((p/'ejercicios.json').read_text(encoding='utf-8'))
assert len({x['id'] for x in q})==len(q), 'IDs duplicados'
assert all(x['respuesta']==x['factores'][0]*x['factores'][1] and all(1<=n<=9 for n in x['factores']) for x in q), 'Operaciones inválidas'
html=p/'index.html'
s=html.read_text(encoding='utf-8')
bank=json.dumps(q,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
s,n=re.subn(r'(<script id="bank" type="application/json">).*?(</script>)',lambda m:m[1]+bank+m[2],s,count=1,flags=re.S)
assert n==1
html.write_text(s,encoding='utf-8')
print(f'Banco actualizado: {len(q)} misiones')
