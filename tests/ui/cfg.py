"""Configuración común de las pruebas de navegador."""
import os, shutil

# Motor del navegador: chromium (por defecto) o webkit (el de Safari): CM_BROWSER=webkit
BROWSER = os.environ.get('CM_BROWSER', 'chromium')
# Chromium: CM_CHROME, si no Google Chrome instalado; si no hay, el Chromium de Playwright (None)
CHROME = os.environ.get('CM_CHROME') or next(
    (p for p in ('/usr/bin/google-chrome', shutil.which('google-chrome') or '') if p and os.path.exists(p)), None)
# Datos de prueba (partidas inventadas y respuestas simuladas de Lichess)
FIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
# Las pruebas abren http://127.0.0.1:8805/ (lo sirve run.py)
PORT = 8805


CLIP = ("(()=>{let t='';const c={writeText:async x=>{t=String(x)},readText:async()=>t,"
        "write:async()=>{},read:async()=>[]};try{Object.defineProperty(navigator,'clipboard',{value:c,configurable:true})}catch(e){}})()")


async def launch(p):
    """Abre el navegador elegido. Con WebKit, las ventanas estrechas (móvil) se emulan como un iPhone: pantalla
    táctil y viewport de móvil."""
    if BROWSER != 'webkit':
        return await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    b = await p.webkit.launch()
    nc = b.new_context

    async def new_context(**kw):
        # Con WebKit, Playwright no intercepta las peticiones de una página controlada por el service worker
        # (las respuestas simuladas de Lichess y Chess.com): se desactiva. El modo sin conexión lo prueba uipwa en Chrome.
        kw.setdefault('service_workers', 'block')
        if (kw.get('viewport') or {}).get('width', 1280) < 600:
            kw.setdefault('is_mobile', True)
            kw.setdefault('has_touch', True)
        clip = any(x.startswith('clipboard') for x in kw.get('permissions') or [])
        if clip:  # WebKit no admite los permisos del portapapeles: se usa uno en memoria
            kw['permissions'] = [x for x in kw['permissions'] if not x.startswith('clipboard')]
        ctx = await nc(**kw)
        # para diagnosticar en la integración continua: errores de consola y peticiones fallidas
        ctx.on('page', lambda pg: (pg.on('console', lambda m: m.type == 'error' and print('[consola]', m.text[:300], flush=True)),
                                   pg.on('requestfailed', lambda r: print('[petición fallida]', r.method, r.url[:120], r.failure, flush=True))))
        if clip:
            await ctx.add_init_script(CLIP)
        return ctx
    b.new_context = new_context
    return b
