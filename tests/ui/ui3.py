import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':360,'height':780},device_scale_factor=2,color_scheme='dark')
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        # partida normal
        await J("__cm.uci('e2e4')");await pg.wait_for_timeout(2500);print('partida:',await pg.text_content('#moves'),'|',await pg.text_content('#status'))
        # práctica: perder la dama
        await pg.click('#segMode [data-m="ruta"]');await pg.click('[data-lv="1"][data-tp="kq"]');await J("__cm.uci('d1d4')");await pg.wait_for_timeout(2500)
        print('práctica:',await pg.text_content('#status'),'|',await J("document.querySelector('#panel .warn')?.textContent"))
        # lección guiada desde tema
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="2"][data-tp="horquilla"]');await pg.wait_for_timeout(300)
        await pg.click('[data-line]');await pg.wait_for_timeout(300);print('línea:',(await pg.text_content('#panel'))[:120])
        await J("__cm.uci('d5c7')");await pg.wait_for_timeout(1500);await J("__cm.uci('c7a8')");await pg.wait_for_timeout(500)
        print(' fin línea:',(await pg.text_content('#panel'))[-160:])
        await pg.click('[data-a="totopic"]');await pg.wait_for_timeout(300);print(' vuelta:',(await pg.text_content('#panel'))[:80])
        await pg.screenshot(path='s_dark_ej.png',full_page=True)
        # examen fallando todo
        await pg.click('[data-a="ruta"]');await pg.click('[data-exam="2"]');await pg.wait_for_timeout(1300)
        n=await J("__cm.act().list.length");print('examen 2:',n,'problemas',await J("JSON.stringify(__cm.act().list.map(e=>e.r))"))
        await pg.screenshot(path='s_exam2.png')
        await b.close();print('errs',errs)
asyncio.run(main())
