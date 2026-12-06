#!/usr/bin/env python3
"""Monta index.html a partir del código de src/ y de los datos de tools/.

    python3 src/build.py

Piezas:
  src/shell.html  la página (marcado), con los huecos @@CSS@@, @@ENGINE@@ y @@APP@@
  src/styles.css  todos los estilos
  src/engine.js   el motor de ajedrez propio (también lo usa el worker)
  src/app/*.js    la aplicación, en orden (00-inicio.js … 66-eventos.js): un único bloque partido en archivos por
                  funciones; huecos @@QR@@, @@GM@@, @@FIN@@, @@REP@@, @@LES@@, @@RUTA@@, @@PUZ@@ y @@VERSION@@
  src/lessons.js  las lecciones de la Ruta
  VERSION         el número de versión (año.mes.día), que se ve en «Acerca de»; los cambios, en CHANGELOG.md
Después tools/update_data.js mete los desafíos, la Ruta, los maestros, los finales y las valoraciones, y
tools/sw_version.js pone en sw.js la huella de los archivos (para renovar la caché sin conexión).
La aplicación se escribe aparte, en app.<huella>.js (la huella cambia con su contenido), para que la página pese poco
y se vea antes. Se conservan la versión actual y la anterior (app_versions.txt): quien tenga la página vieja en caché
unos minutos sigue encontrando su archivo.
En la integración continua se comprueba que index.html, sw.js y los app.*.js coinciden con lo que sale de aquí.
"""
import glob, hashlib, os, re, subprocess, sys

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


def run_tool(tool, **env):
    r = subprocess.run(['node', os.path.join(TOOLS, tool)], capture_output=True, text=True, env=dict(os.environ, **env))
    if r.returncode:
        sys.exit(f'build: falló tools/{tool}\n{r.stderr}')


def keep_versions(name):
    """Apunta la app nueva en app_versions.txt y borra las que no sean la actual o la anterior."""
    p = os.path.join(ROOT, 'app_versions.txt')
    vs = [l.strip() for l in open(p, encoding='utf-8')] if os.path.exists(p) else []
    vs = [v for v in vs if v]
    if not vs or vs[-1] != name:
        vs.append(name)
    vs = vs[-2:]
    with open(p, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(vs) + '\n')
    for f in glob.glob(os.path.join(ROOT, 'app.*.js')):
        if os.path.basename(f) not in vs:
            os.remove(f)


def app_source():
    files = sorted(glob.glob(os.path.join(SRC, 'app', '[0-9][0-9]-*.js')))
    if not files:
        sys.exit('build: no hay archivos en src/app/')
    return ''.join(rd(f) for f in files)


def main():
    qr = rd(TOOLS, 'vendor', 'qrcode-generator.min.js').split('\n', 1)[1].strip().rstrip(';')
    app = fill(app_source(), [
        ('@@QR@@', qr), ('@@GM@@', rd(TOOLS, 'maestros.json')), ('@@FIN@@', rd(TOOLS, 'finales.json')),
        ('@@REP@@', rd(TOOLS, 'rep.json')), ('@@LES@@', rd(SRC, 'lessons.js')),
        ('@@RUTA@@', '[]'), ('@@PUZ@@', '[]'),  # los rellena tools/update_data.js
        ('@@VERSION@@', rd(ROOT, 'VERSION').strip())])
    # los datos (desafíos, Ruta, maestros, finales, valoraciones) los mete tools/update_data.js
    tmp = os.path.join(ROOT, '.build_app.js')
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        f.write(app)
    run_tool('update_data.js', CM_TARGET=tmp)
    app = rd(tmp)
    os.remove(tmp)
    name = 'app.' + hashlib.sha256(app.encode('utf-8')).hexdigest()[:10] + '.js'
    with open(os.path.join(ROOT, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(app)
    keep_versions(name)
    html = fill(rd(SRC, 'shell.html'), [
        ('@@CSS@@', rd(SRC, 'styles.css')), ('@@ENGINE@@', rd(SRC, 'engine.js')), ('@@APP@@', name)])
    with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    run_tool('sw_version.js')
    # sintaxis del motor y de la app
    scripts = [re.search(r'<script id="eng">([\s\S]*?)</script>', html).group(1), app]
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
    print(f'index.html: {len(html.encode("utf-8")) // 1024} KB, {name}: {len(app.encode("utf-8")) // 1024} KB, sintaxis correcta')


if __name__ == '__main__':
    main()
