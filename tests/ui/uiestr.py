# Estructuras de peones: lista en la Ruta, plan de cada bando con flechas, jugar contra la máquina y registro
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test#estructuras');await pg.wait_for_timeout(1200)
        n=await pg.locator('[data-estr]').count();print('estructuras:',n);assert n==6
        await pg.screenshot(path='/tmp/estr_map.png',full_page=True)
        # todas las posiciones son legales y las flechas salen de casillas con pieza propia o son planes de peón
        bad=await J("ESTR.filter(E=>fenError(E.fen)).map(E=>E.id+': '+fenError(E.fen))");print('FEN malos:',bad);assert not bad
        await pg.locator('[data-estr="carlsbad"]').click();await pg.wait_for_timeout(300)
        assert await J("act.type")=='estr' and await J("pc")=='w'
        ar=await J("document.querySelectorAll('#board svg.arrow polygon').length");print('flechas blancas:',ar);assert ar==2
        await pg.screenshot(path='/tmp/estr_det.png',full_page=True)
        await pg.click('[data-a="estrside"][data-v="b"]');await pg.wait_for_timeout(200)
        assert await J("pc")=='b' and await J("document.querySelectorAll('#board svg.arrow polygon').length")==3
        await pg.click('[data-a="estrplay"]');await pg.wait_for_timeout(1500)
        print('partida:',await J("tab"),await J("pc"),await J("game.estr"),await J("game.from.label"));assert await J("game.estr")=='carlsbad' and await J("tab")=='play'
        await J("applyMove(legal()[0]);applyMove(legal()[0]);over='¡Jaque mate! Has ganado.';recordGame();render()")
        print('registro:',await J("estrB"));assert await J("estrB.carlsbad")=='w'
        await pg.goto('http://127.0.0.1:8805/?test&r=2#estructuras');await pg.wait_for_timeout(1000)
        t=await pg.locator('[data-estr="carlsbad"]').inner_text();print('tarjeta:',t.replace('\n',' '));assert 'ganada' in t
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
