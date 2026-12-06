#!/usr/bin/env python3
"""Monta index.html a partir del código de src/ y de los datos de tools/.

    python3 src/build.py

Piezas:
  src/shell.html  la página (marcado), con los huecos @@CSS@@, @@ENGINE@@ y @@APP@@
  src/styles.css  todos los estilos
  src/engine.js   el motor de ajedrez propio (también lo usa el worker)
  src/app.js      la aplicación; huecos @@QR@@, @@GM@@, @@FIN@@, @@REP@@, @@LES@@, @@RUTA@@, @@PUZ@@ y @@VERSION@@
  src/lessons.js  las lecciones de la Ruta
  VERSION         el número de versión (año.mes.día), que se ve en «Acerca de»; los cambios, en CHANGELOG.md
Después tools/update_data.js mete los desafíos, la Ruta, los maestros, los finales y las valoraciones, y
tools/sw_version.js pone en sw.js la huella de los archivos (para renovar la caché sin conexión).
En la integración continua se comprueba que index.html y sw.js coinciden con lo que sale de aquí.
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, TOOLS = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'tools')


def rd(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()


def fill(text, pairs):
    for k, v in pairs:
        if text.count(k) != 1:
            sys.exit(f'build: el hueco {k} tiene que aparecer una vez')
        text = text.replace(k, v)
    return text


def main():
    qr = rd(TOOLS, 'vendor', 'qrcode-generator.min.js').split('\n', 1)[1].strip().rstrip(';')
    app = fill(rd(SRC, 'app.js'), [
        ('@@QR@@', qr), ('@@GM@@', rd(TOOLS, 'maestros.json')), ('@@FIN@@', rd(TOOLS, 'finales.json')),
        ('@@REP@@', rd(TOOLS, 'rep.json')), ('@@LES@@', rd(SRC, 'lessons.js')),
        ('@@RUTA@@', '[]'), ('@@PUZ@@', '[]'),  # los rellena tools/update_data.js
        ('@@VERSION@@', rd(ROOT, 'VERSION').strip())])
    html = fill(rd(SRC, 'shell.html'), [
        ('@@CSS@@', rd(SRC, 'styles.css')), ('@@ENGINE@@', rd(SRC, 'engine.js')), ('@@APP@@', app)])
    with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    for tool in ('update_data.js', 'sw_version.js'):
        r = subprocess.run(['node', os.path.join(TOOLS, tool)], capture_output=True, text=True)
        if r.returncode:
            sys.exit(f'build: falló tools/{tool}\n{r.stderr}')
    # sintaxis de los dos scripts
    html = rd(ROOT, 'index.html')
    scripts = [re.search(r'<script id="eng">([\s\S]*?)</script>', html).group(1),
               re.findall(r'<script>([\s\S]*?)</script>', html)[-1]]
    chk = 'const fs=require("fs");for(const f of process.argv.slice(1))new Function(fs.readFileSync(f,"utf8"))'
    tmp = []
    for i, s in enumerate(scripts):
        p = os.path.join(ROOT, f'.build_check_{i}.js')
        with open(p, 'w', encoding='utf-8') as f:
            f.write(s)
        tmp.append(p)
    try:
        r = subprocess.run(['node', '-e', chk] + tmp, capture_output=True, text=True)
    finally:
        for p in tmp:
            os.remove(p)
    if r.returncode:
        sys.exit('build: error de sintaxis\n' + r.stderr[-2000:])
    print(f'index.html: {len(html.encode("utf-8")) // 1024} KB, sintaxis correcta')


if __name__ == '__main__':
    main()
