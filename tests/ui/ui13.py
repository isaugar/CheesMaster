import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,random
from playwright.async_api import async_playwright
random.seed(9)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(3000)
        await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(300)
        await J("document.getElementById('eloR').value=5;document.getElementById('eloR').dispatchEvent(new Event('input'))")
        await pg.click('#bNew');await pg.wait_for_timeout(300)
        n=0
        while n<200:
            if await J("__cm.over()"):break
            if await J("__cm.turn()") and not await J("__cm.busy()"):
                L=await J("__cm.legal()");await J(f"__cm.uci('{random.choice(L)}')");n+=1
            await pg.wait_for_timeout(100)
        print('partida normal contra Stockfish 1320 (reloj 60+0,6):',await J("__cm.over()"),n,'jugadas')
        print('jugadas:',await pg.text_content('#moves'));print('Elo estimado tras 1 derrota contra 1320:',await J("JSON.stringify({elo:__cm.coach().elo,n:__cm.coach().n,rated:__cm.games()[0].rated})"))
        await b.close();print('errs',errs)
asyncio.run(main())
