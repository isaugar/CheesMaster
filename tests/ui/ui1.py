import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'TUNNEL' not in m.text and 'favicon' not in m.text else None)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        await pg.click('#segMode [data-m="ruta"]');await pg.wait_for_timeout(300)
        await pg.screenshot(path='s_map.png',full_page=True)
        # tema valor
        await pg.click('[data-lv="1"][data-tp="valor"]');await pg.wait_for_timeout(300)
        print('valor:',(await pg.text_content('#panel'))[:160])
        await pg.evaluate("__cm.uci('e4d6')");await pg.wait_for_timeout(200)  # incorrecta (no es legal? caballo e4->d6 sí)
        print(' tras error:',await pg.evaluate("document.querySelector('#panel .warn')?.textContent"))
        await pg.evaluate("__cm.uci('e4f6')");await pg.wait_for_timeout(300)
        print(' tras acierto:',(await pg.text_content('#panel'))[:200])
        await pg.screenshot(path='s_ej.png',full_page=False)
        # ahogado
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="1"][data-tp="mates1"]');
        for i in range(2): await pg.click('[data-a="next"]') if await pg.query_selector('[data-a="next"]') else None
        a=await pg.evaluate("__cm.act().i");print(' mates1 ej',a)
        await pg.evaluate("for(let j=__cm.act().i;j<2;j++){}");
        await pg.evaluate("__cm.act().i");
        await b.close();print('errs',errs)
asyncio.run(main())
