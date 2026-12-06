import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(3000)
        await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(900);await J("__cm.uci('e2e4')")
        for i in range(40):
            if await J("!!document.querySelector('.mk')"):break
            await pg.wait_for_timeout(50)
        el=await pg.query_selector('.frame');await el.screenshot(path='b_board.png')
        await b.close()
asyncio.run(main())
