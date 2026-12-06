import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]')
        await pg.click('.fenbox summary');await pg.fill('#fenIn','k7/8/1K6/8/8/8/8/7R w - - 0 1')
        await pg.locator('.fenbox').scroll_into_view_if_needed();await pg.screenshot(path='/tmp/fen1.png')
        await pg.fill('#fenIn','k7/8/1K6/8/8/8/8/7R b - - 0 1');await pg.click('[data-a="fenw"]')
        for t in range(80):
            if await J("__cm.turn()") and not await J("__cm.busy()"):break
            await pg.wait_for_timeout(100)
        await J("__cm.uci('h1h8')");await pg.wait_for_timeout(800)
        await J("window.scrollTo(0,0)");await pg.screenshot(path='/tmp/fen2.png')
        await pg.click('[data-act="analyze"]')
        for t in range(100):
            if await J("__cm.act()&&__cm.act().type==='review'&&!document.querySelector('#status').textContent.includes('Analizando')"):break
            await pg.wait_for_timeout(200)
        print('análisis:',await pg.text_content('#panel'))
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        print('lista:',await J("[...document.querySelectorAll('#coach [data-a=openg]')].map(e=>e.textContent).slice(0,2).join(' || ')"))
        await b.close();print('errs',errs)
asyncio.run(main())
