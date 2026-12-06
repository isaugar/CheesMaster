# Piezas comidas junto al tablero: contenido, ventaja, coronación, giro, modos donde sale y capturas
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
DARK=len(sys.argv)>1 and sys.argv[1]=='dark'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark' if DARK else 'light')
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        print('inicio:',await J("__cm.caps()"))
        # blancas con un caballo y dos peones de más (negras sin caballo b8 ni peones a7 b7); a las blancas les falta un peón
        await J("__cm.fenPlay('r1bqkbnr/2pppppp/8/8/8/8/1PPPPPPP/RNBQKBNR w KQkq - 0 1','w')");await pg.wait_for_timeout(300)
        c=await J("__cm.caps()");print('ventaja blanca:',c)
        assert c['nme']==3 and c['nop']==1 and c['me'].startswith('+4'),c
        # con negras: la fila de abajo es la de las negras
        await J("__cm.fenPlay('r1bqkbnr/2pppppp/8/8/8/8/1PPPPPPP/RNBQKBNR b KQkq - 0 1','b')");await pg.wait_for_timeout(300)
        c=await J("__cm.caps()");print('jugando con negras:',c)
        assert c['nme']==1 and c['nop']==3 and c['op'].startswith('+4'),c
        # coronación: blancas con dos damas y 7 peones: no se cuenta como peón comido; negras sin dama
        await J("__cm.fenPlay('rnb1kbnr/pppppppp/8/8/8/8/1PPPPPPP/RNBQKBNQ w Kkq - 0 1','w')");await pg.wait_for_timeout(300)
        c=await J("__cm.caps()");print('coronación:',c)
        assert c['nme']==1 and c['nop']==1 and c['me'].startswith('+12'),c
        # captura de verdad en la partida
        await J("__cm.fenPlay('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1','w')");await pg.wait_for_timeout(300)
        await pg.click('[data-sq="36"]');await pg.click('[data-sq="27"]');await pg.wait_for_timeout(400)
        c=await J("__cm.caps()");print('tras exd5:',c)
        assert c['nme']>=1,c
        box=await pg.locator('#capMe').bounding_box();fr=await pg.locator('.frame').bounding_box()
        print('fila de abajo: alto %d, separación con el tablero %d'%(box['height'],box['y']-(fr['y']+fr['height'])))
        await pg.screenshot(path='/tmp/cap_%s.png'%('d' if DARK else 'l'),clip={'x':0,'y':max(0,fr['y']-60),'width':390,'height':fr['height']+130})
        # no sale en desafíos ni en la Ruta
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(300)
        print('pestaña desafíos:',await J("__cm.caps()"))
        await J("__cm.p&&0");
        # tablero de análisis
        await J("__cm.anaStart('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')");await pg.wait_for_timeout(500)
        c=await J("__cm.caps()");print('análisis final:',c)
        assert c['nme']==15 and c['me'].startswith('+5'),c
        await pg.screenshot(path='/tmp/cap_ana_%s.png'%('d' if DARK else 'l'),full_page=False)
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
