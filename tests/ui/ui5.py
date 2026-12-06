import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test#ruta');await pg.wait_for_timeout(2500)
        await pg.click('[data-examg="1"]');await pg.wait_for_timeout(300)
        print('examen partida:',await pg.text_content('#status'),'| pista desactivada:',await J("document.getElementById('bHint').disabled"),'| nota:',await pg.text_content('#examNote'))
        await J("__cm.uci('e2e4')");await pg.wait_for_timeout(150)
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(2500)
        print('reto tras cambiar:',await J("__cm.act().st"),await J("__cm.tab()"))
        await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(1500)
        print('jugar:',await pg.text_content('#status'),'| pista activa:',not await J("document.getElementById('bHint').disabled"))
        await J("__cm.uci('d2d4')");await pg.wait_for_timeout(2500);print(' jugadas:',await pg.text_content('#moves'))
        await b.close();print('errs',errs)
asyncio.run(main())
