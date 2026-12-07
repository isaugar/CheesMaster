import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        cdp=await ctx.new_cdp_session(pg)
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(300)
        await pg.evaluate("document.getElementById('board').scrollIntoView({block:'center'})");await pg.wait_for_timeout(300)
        async def center(sq):
            bb=None
            for _ in range(20):  # el tablero se redibuja a menudo: si la casilla se acaba de sustituir, se vuelve a medir
                bb=await pg.locator(f'[data-sq="{sq}"]').bounding_box()
                if bb:break
                await pg.wait_for_timeout(50)
            return bb['x']+bb['width']/2,bb['y']+bb['height']/2
        async def tdrag(a,c):
            x1,y1=await center(a);x2,y2=await center(c)
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y1}]})
            for i in range(1,11):
                await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*i/10,'y':y1+(y2-y1)*i/10}]});await pg.wait_for_timeout(16)
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            await pg.wait_for_timeout(350)
        async def wait_turn():
            for t in range(100):
                if await J("__cm.turn()") and not await J("__cm.busy()"):return
                await pg.wait_for_timeout(100)
        for a,c in [(52,36),(62,45),(61,34)]:   # e2-e4, Cg1-f3, Af1-c4
            await wait_turn();await tdrag(a,c)
            print(f'arrastre {a}->{c}: jugadas={await pg.text_content("#moves")!r} fantasmas={await J("document.querySelectorAll(\'.ghost\').length")}')
        await wait_turn();await tdrag(59,59+8*0)  # tocar sin mover la dama
        el=await pg.query_selector('.frame');await el.screenshot(path=sys.argv[1] if len(sys.argv)>1 else 'td.png')
        print('fantasmas al final:',await J("document.querySelectorAll('.ghost').length"),'errs',errs[:3])
        await b.close()
asyncio.run(main())
