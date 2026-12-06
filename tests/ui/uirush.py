import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1800)
        r0=await J("JSON.stringify({r:JSON.parse(localStorage.getItem('cm-puz')||'{}').r,n:JSON.parse(localStorage.getItem('cm-puz')||'{}').n})")
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(400)
        print('botón:',await J("document.querySelector('[data-a=rush]').textContent"))
        await pg.click('[data-a="rush"]');await pg.wait_for_timeout(300)
        async def ask():
            for t in range(60):
                R=await J("__cm.rush()")
                if R and (R['st']=='ask' or R['end']):return R
                await pg.wait_for_timeout(50)
        async def solve():
            R=await ask();sol=R['sol'];k=0
            while k<len(sol):
                for t in range(60):
                    R=await J("__cm.rush()")
                    if R['st']=='ask' and not await J("__cm.busy()"):break
                    await pg.wait_for_timeout(50)
                if R['st']!='ask':break
                await J(f"__cm.uci('{sol[k]}')");k+=2
            await pg.wait_for_timeout(100)
        diffs=[]
        for i in range(4):
            await solve();await pg.wait_for_timeout(500);R=await J("__cm.rush()");diffs.append(await J("__cm.act().list[__cm.act().i].r"))
        print('tras 4 aciertos:',R['score'],'resueltos | dificultades:',diffs)
        await pg.screenshot(path='/tmp/rush1.png')
        for i in range(3):
            R=await ask();L=await J("__cm.legal()");w=[u for u in L if u!=R['sol'][0]][0];await J(f"__cm.uci('{w}')");await pg.wait_for_timeout(300)
            if i==0:print('fallo:',await J("document.querySelector('#panel .warn').textContent"),'| vidas:',await J("document.querySelector('.lives').textContent"));await pg.screenshot(path='/tmp/rush2.png')
            await pg.wait_for_timeout(1400)
        R=await J("__cm.rush()");print('fin:',R['end'],R['score'],'| récord:',await J("JSON.stringify(__cm.rec())"))
        print('panel:',await J("document.getElementById('panel').innerText.replace(/\\n/g,' | ')"))
        await pg.screenshot(path='/tmp/rush3.png')
        print('Elo de problemas sin cambios:',r0,'→',await J("JSON.stringify({r:JSON.parse(localStorage.getItem('cm-puz')||'{}').r,n:JSON.parse(localStorage.getItem('cm-puz')||'{}').n})"))
        # intentar un fallado con calma
        await pg.click('#panel [data-a="rushf"]');await pg.wait_for_timeout(500);print('fallado con calma:',await J("JSON.stringify({k:__cm.act().kind,rated:__cm.act().rated})"),'|',await pg.text_content('#status'))
        # se acaba el tiempo
        await pg.click('[data-a="rush"]');await pg.wait_for_timeout(300);await solve();await pg.wait_for_timeout(500);await J("__cm.rushT0(1500)");await pg.wait_for_timeout(2200)
        R=await J("__cm.rush()");print('tiempo:',R['end'],R['score'],'| récord:',await J("__cm.rec().best"),'| panel:',await J("document.querySelector('#panel h2').textContent"))
        # abandonar a mitad no guarda
        await pg.click('#panel [data-a="rush"]');await pg.wait_for_timeout(300);n0=await J("__cm.rec().n");await pg.click('#panel [data-a="rushx"]');await pg.wait_for_timeout(1000)
        print('abandonar:',await J("JSON.stringify(__cm.state())"),'| partidas de contrarreloj:',n0,'→',await J("__cm.rec().n"))
        print('errs',errs);await b.close()
asyncio.run(main())
