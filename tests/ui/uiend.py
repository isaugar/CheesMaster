# Final de partida: primero se ve el mate en el tablero; luego sale el resultado, que se puede plegar para ver la posición
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("endFx=true;duo=true;store.set('duo',true);newGame();for(const u of ['f2f3','e7e5','g2g4','d8h4'])applyMove(uciMove(u));render()")
        await pg.wait_for_timeout(300);r=await J("[over,!!document.querySelector('.endb'),!!document.querySelector('.endmini')]");print('justo después:',r);assert 'mate' in r[0] and r[1:]==[False,False]
        await pg.screenshot(path='/tmp/end_wait.png')
        await pg.wait_for_timeout(1800);assert await pg.locator('.endb').is_visible();await pg.screenshot(path='/tmp/end_full.png')
        await pg.click('[data-act="endmin"]');await pg.wait_for_timeout(200);assert await pg.locator('#status [data-a="endmax"]').is_visible() and not await pg.locator('.endb').count()
        assert await J("document.activeElement.dataset.a")=='endmax';await pg.screenshot(path='/tmp/end_min.png')
        await pg.click('#status [data-a="endmax"]');await pg.wait_for_timeout(200);assert await pg.locator('.endb').is_visible()
        # partida nueva: vuelve a esperar
        await J("newGame();for(const u of ['f2f3','e7e5','g2g4','d8h4'])applyMove(uciMove(u));render()");await pg.wait_for_timeout(200);assert not await pg.locator('.endb').count()
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
