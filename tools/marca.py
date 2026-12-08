# Genera los iconos de la app y la imagen para compartir (og.jpg) a partir de logo.svg.
#   python3 tools/marca.py      (necesita Playwright con Chromium)
# Los iconos: fondo azul de la app con el logo; el «maskable» deja el logo dentro de la zona segura.
# og.jpg: logo, nombre y lema a la izquierda, sobre tools/og_fondo.png (el fondo con el tablero a la derecha).
import asyncio,base64,os
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG=open(os.path.join(R,'logo.svg'),encoding='utf-8').read().replace('<svg ','<svg width="100%" height="100%" ',1)
B64=lambda p:base64.b64encode(open(os.path.join(R,p),'rb').read()).decode()
AZUL='#2f6fed'
def icono(n,radio,logo):
    return f"<body style='margin:0;width:{n}px;height:{n}px;background:transparent'><div style='width:{n}px;height:{n}px;border-radius:{radio}px;background:{AZUL};display:grid;place-items:center'><div style='width:{logo}px;height:{logo}px'>{SVG}</div></div></body>"
OG=f"""<style>@font-face{{font-family:Archivo;src:url(data:font/woff2;base64,{B64('fonts/archivo-latin-wght.woff2')}) format('woff2');font-weight:100 900}}
@font-face{{font-family:Inter;src:url(data:font/woff2;base64,{B64('fonts/inter-latin-wght.woff2')}) format('woff2');font-weight:100 900}}
body{{margin:0;width:1200px;height:630px;overflow:hidden;background:url(data:image/png;base64,{B64('tools/og_fondo.png')});font-family:Inter,sans-serif;color:#1f1b16;position:relative}}
.logo{{position:absolute;left:78px;top:64px;width:170px;height:170px}}
h1{{position:absolute;left:80px;top:250px;margin:0;font:800 104px/1 Archivo,sans-serif;letter-spacing:-2px}}
p{{position:absolute;left:84px;top:372px;margin:0;font:500 31px Inter,sans-serif;color:#5d5447}}
.ch{{position:absolute;left:80px;top:438px;width:520px;display:flex;flex-wrap:wrap;gap:12px}}
.ch span{{font:600 21px Inter,sans-serif;background:#fffaf0;border:1px solid #e0d5c2;border-radius:30px;padding:10px 18px}}</style>
<div class=logo>{SVG}</div><h1>Ajedraco</h1><p>Aprende ajedrez con tu dragón</p>
<div class=ch><span>Partidas y rivales</span><span>Desafíos</span><span>Ruta de aprendizaje</span><span>Tu castillo</span></div>"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for f,n,radio,logo,transp in [('icons/icon-512.png',512,112,430,True),('icons/icon-192.png',192,42,162,True),
                                      ('icons/icon-maskable-512.png',512,0,330,False),('icons/apple-touch-icon.png',180,0,146,False)]:
            pg=await b.new_page(viewport={'width':n,'height':n});await pg.set_content(icono(n,radio,logo));await pg.wait_for_timeout(100)
            await pg.screenshot(path=os.path.join(R,f),omit_background=transp);await pg.close()
        pg=await b.new_page(viewport={'width':1200,'height':630});await pg.set_content(OG);await pg.wait_for_timeout(300)
        await pg.screenshot(path=os.path.join(R,'og.jpg'),type='jpeg',quality=88)
        await b.close()
asyncio.run(main())
