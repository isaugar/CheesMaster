import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<500 else 860},device_scale_factor=2 if W<500 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(300)
        await pg.click('#cardReto [data-a="gmlist"]');await pg.wait_for_timeout(300)
        print('lista:',await J("__cm.gm()"),await J("location.hash"),await J("document.querySelectorAll('#panel [data-gm]').length"))
        await pg.screenshot(path=f'/tmp/gm_pick_{W}.png',full_page=True)
        async def ask():
            for t in range(300):
                R=await J("__cm.gm()")
                if R and not R['busy'] and R['st'] in ('ask','done'):return R
                await pg.wait_for_timeout(50)
            raise Exception('timeout '+str(R))
        for t in range(100):
            if await J("document.querySelector('#rmap')&&true"):break
        await pg.click('#panel [data-gm="opera"]');R=await ask();print('inicio:',R['p'],R['exp'],R['N'],await J("__cm.fen()"))
        await pg.screenshot(path=f'/tmp/gm_start_{W}.png')
        await J(f"__cm.uci('{R['exp']}')");await pg.wait_for_timeout(100)
        R=await J("__cm.gm()");print('tras acertar:',R['st'],R['fb'],R['pts'],R['max'])
        R=await ask();print('siguiente:',R['p'],R['exp'])
        L=await J("__cm.legal()");odd=[u for u in L if u!=R['exp'] and u in('a2a3','h2h3','a2a4','h2h4','g2g3')]
        await J(f"__cm.uci('{odd[0]}')");await pg.wait_for_timeout(50)
        print('valorando:',(await J("__cm.gm()"))['st'])
        for t in range(100):
            R=await J("__cm.gm()")
            if R['st']!='eval':break
            await pg.wait_for_timeout(50)
        print('fallo:',odd[0],R['fb'],R['pts'],R['max'])
        await pg.screenshot(path=f'/tmp/gm_fb_{W}.png')
        print('panel:',await J("document.querySelector('#panel .why').innerText.replace(/\\n/g,' | ')"))
        R=await ask()
        await pg.click('#panel [data-a="gmhint"]');await pg.wait_for_timeout(100)
        print('pista resalta:',await J("[...document.querySelectorAll('#board .sq.hl')].map(e=>e.getAttribute('aria-label'))"))
        await J(f"__cm.uci('{R['exp']}')");await pg.wait_for_timeout(100);print('con pista:',(await J("__cm.gm()"))['fb'])
        while True:
            R=await ask()
            if R['st']=='done':break
            await J(f"__cm.uci('{R['exp']}')")
        print('final:',R['pct'],R['pts'],R['max'],R['hit'],R['n'],await J("__cm.gmP()"))
        await pg.screenshot(path=f'/tmp/gm_done_{W}.png')
        print('panel final:',await J("document.querySelector('#panel').innerText.replace(/\\n/g,' | ').slice(0,500)"))
        await J("__cm.gmStart('fischer56')");R=await ask();print('fischer56:',R['p'],R['exp'],await J("document.querySelector('#board .sq').getAttribute('aria-label')"))
        await J("__cm.gmStart('kasparov')");R=await ask();print('kasparov:',R['p'],R['exp'],R['N'])
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
