import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,random,time
from playwright.async_api import async_playwright
random.seed(5)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(3000)
        print('normal, panel oculto:',await J("document.getElementById('live').hidden"),'|',await pg.text_content('#qNote'))
        await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(400)
        print('quesómetro:',await pg.text_content('#live'),'|',await pg.text_content('#status'))
        async def wait_turn():
            for i in range(100):
                if await J("__cm.over()"):return False
                if await J("__cm.turn()") and not await J("__cm.busy()"):return True
                await pg.wait_for_timeout(100)
            return True
        for u in ['e2e4','g1f3']:
            await wait_turn();await pg.wait_for_timeout(800);await J(f"__cm.uci('{u}')");await pg.wait_for_timeout(700)
            print(' ',u,'→',await pg.text_content('#live'))
        await pg.screenshot(path='q1.png')
        # deshacer: los puntos deben recalcularse
        pts0=await J("document.querySelector('.qstats b').textContent")
        await wait_turn();await pg.click('#bUndo');await pg.wait_for_timeout(600);await wait_turn()
        print(' tras deshacer, puntos',pts0,'→',await J("document.querySelector('.qstats b').textContent"))
        # partida completa contra 400 moviendo al azar
        await J("document.getElementById('eloR').value=0;document.getElementById('eloR').dispatchEvent(new Event('input'))")
        await pg.click('#bNew');await pg.wait_for_timeout(400)
        n=0;t=time.time()
        while n<250:
            if not await wait_turn():break
            L=await J("__cm.legal()");await J(f"__cm.uci('{random.choice(L)}')");n+=1
        print('fin:',await J("__cm.over()"),n,'jugadas',f'{time.time()-t:.0f}s')
        await pg.wait_for_timeout(500);print(' resumen:',await pg.text_content('#live'))
        await pg.screenshot(path='q2.png')
        await b.close();print('errs',errs)
asyncio.run(main())
