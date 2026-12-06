import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(3000)
        await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(400)
        print('panel:',await pg.text_content('#live'))
        async def wait_turn():
            for i in range(150):
                if await J("__cm.turn()") and not await J("__cm.busy()"):return
                await pg.wait_for_timeout(100)
        for u in ['e2e4','d1h5']:
            await wait_turn();await pg.wait_for_timeout(900);await J(f"__cm.uci('{u}')")
            for i in range(40):
                if await J("!!document.querySelector('.mk')"):break
                await pg.wait_for_timeout(50)
            print(u,'insignia:',await J("document.querySelector('.mk')?.textContent+' en '+document.querySelector('.mk')?.parentElement.dataset.sq"),'|',await pg.text_content('#live'))
            await pg.screenshot(path=f'b_{u}.png')
        await wait_turn();print('tras la máquina, insignia sigue:',await J("document.querySelector('.mk')?.textContent"),'| jugadas:',await pg.text_content('#moves'))
        await b.close();print('errs',errs)
asyncio.run(main())
