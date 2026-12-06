import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(200)
        await pg.click('#cardReto [data-a="coord"]');await pg.wait_for_timeout(200)
        print('intro:',await J("__cm.co()"),await J("location.hash"))
        await pg.screenshot(path='/tmp/co_intro.png')
        await pg.click('#panel [data-a="cogo"]');await pg.wait_for_timeout(100)
        C=await J("__cm.co()");print('empieza:',C)
        print('sin coordenadas en el tablero:',await J("document.querySelectorAll('#board .co').length"),'· rótulo:',await J("(document.querySelector('#board .coordov')||{}).textContent"))
        for k in range(5):
            C=await J("__cm.co()");await pg.tap(f'#board [aria-label^="{C["target"]}"]')
        C=await J("__cm.co()");wrong='a1' if C['target']!='a1' else 'h8'
        await pg.tap(f'#board [aria-label^="{wrong}"]');await pg.wait_for_timeout(50)
        print('5 aciertos y 1 fallo:',(await J("__cm.co()"))['score'],(await J("__cm.co()"))['miss'],'destello rojo:',await J("document.querySelectorAll('#board .cbad').length"))
        await pg.screenshot(path='/tmp/co_run.png')
        await J("__cm.coEnd()");await pg.wait_for_timeout(100)
        C=await J("__cm.co()");print('fin:',C['st'],C['score'],C['rec'],await J("__cm.coRec()"))
        print('panel:',await J("document.querySelector('#panel').innerText.replace(/\\n/g,' | ')"))
        # nombrar, desde negras
        await pg.click('#panel [data-a="coint"]');await pg.click('#panel [data-a="com"][data-v="name"]');await pg.click('#panel [data-a="cos"][data-v="b"]');await pg.click('#panel [data-a="cogo"]');await pg.wait_for_timeout(100)
        C=await J("__cm.co()");print('nombrar:',C['mode'],C['side'],C['pc'],C['target'],C['opts'],'marcada:',await J("(document.querySelector('#board .ctg')||{}).getAttribute&&document.querySelector('#board .ctg').getAttribute('aria-label')"),'primera casilla:',await J("document.querySelector('#board .sq').getAttribute('aria-label')"))
        idx=C['opts'].index(C['target']);await pg.tap(f'#panel [data-a="coopt"]:nth-child({idx+1})')
        C2=await J("__cm.co()");bad=[i for i,o in enumerate(C2['opts']) if o!=C2['target']][0];await pg.tap(f'#panel [data-a="coopt"]:nth-child({bad+1})')
        C3=await J("__cm.co()");print('1 bien, 1 mal:',C3['score'],C3['miss'],await J("(document.querySelector('#panel .sub')||{}).textContent"))
        await pg.screenshot(path='/tmp/co_name.png')
        await pg.wait_for_timeout(30500);C=await J("__cm.co()");print('se acaba sola:',C['st'],C['score'])
        await pg.click('#panel [data-a="coordx"]');await pg.wait_for_timeout(200);print('vuelta:',await J("__cm.co()"),await J("document.querySelector('#cardReto [data-a=coord]').textContent"))
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
