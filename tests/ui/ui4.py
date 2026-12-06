import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1200,'height':900})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8805/?test#ruta');await pg.wait_for_timeout(1500)
        await pg.screenshot(path='d_map.png')
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(1500)
        await pg.screenshot(path='d_reto.png');print(errs);await b.close()
asyncio.run(main())
