import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test#ruta');await pg.wait_for_timeout(2500)
        print('temas nivel 3:',await J("[...document.querySelectorAll('[data-lv=\"3\"] .tt')].map(e=>e.firstChild.textContent).join(' | ')"))
        await pg.click('[data-lv="3"][data-tp="comb"]');await J("__cm.uci('e4c6')");await pg.wait_for_timeout(300)
        print('desviación:',await J("__cm.act().st"),'|',(await pg.text_content('#panel'))[-170:])
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="3"][data-tp="cuadrado"]');await pg.click('[data-a="next"]') if False else None
        await J("__cm.uci('a5a6')");await pg.wait_for_timeout(200);await pg.click('[data-a="next"]');await pg.wait_for_timeout(200)
        await J("__cm.uci('e5d4')");await pg.wait_for_timeout(200);print('cuadrado mal:',await J("document.querySelector('#panel .warn')?.textContent"))
        await J("__cm.uci('e5d5')");await pg.wait_for_timeout(200);print('cuadrado bien:',await J("__cm.act().st"))
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="3"][data-tp="kpd"]');await pg.wait_for_timeout(300)
        print('tablas inicio:',await pg.text_content('#status'))
        await J("__cm.uci('d6d5')");await pg.wait_for_timeout(2500);print(' tras 1:',await J("__cm.fen()"),await J("__cm.act().st"))
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="3"][data-tp="kp"]');await pg.wait_for_timeout(300)
        print('corona inicio:',await pg.text_content('#status'))
        await J("__cm.uci('e1d2')");await pg.wait_for_timeout(2500);print(' tras 1:',await J("__cm.fen()"),await J("__cm.act().st"))
        await pg.screenshot(path='l3_prac.png')
        # niveles: deslizador
        await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(300)
        print('deslizador:',await J("document.getElementById('eloR').max"),await pg.text_content('#eloN'),await pg.text_content('#eloL'))
        await J("document.getElementById('eloR').value=0;document.getElementById('eloR').dispatchEvent(new Event('input'))")
        print(' nivel 0:',await pg.text_content('#eloN'),await pg.text_content('#eloL'),'|',await pg.text_content('#engNote'))
        await b.close();print('errs',errs)
asyncio.run(main())
