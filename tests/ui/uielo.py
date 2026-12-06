import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,random
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2000)
        await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(200)
        print('1 Jugar sin Elo:',await pg.text_content('#eloNote'))
        await pg.click('#eloNote [data-a="elogo"]');await pg.wait_for_timeout(300)
        el=pg.locator('#coach article').first;await el.screenshot(path='/tmp/elo1.png')
        await pg.click('#coach [data-a="eloset"][data-v="1000"]');await pg.wait_for_timeout(300)
        print('2 elegido:',await pg.text_content('#toast'),'| tarjeta:',await J("document.querySelector('#coach .two').innerText.replace(/\\n/g,' ')"))
        await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(300)
        print('3 previsión:',await pg.text_content('#eloNote'),'| prueba:',await J("JSON.stringify(__cm.eloPrev(1500))"))
        async def wait_turn():
            for t in range(150):
                if await J("__cm.over()"):return False
                if await J("__cm.turn()") and not await J("__cm.busy()"):return True
                await pg.wait_for_timeout(80)
        # partida con reloj: 5 jugadas cada uno y pierdo por tiempo
        await pg.click('#segTc [data-tc="1"]');await pg.wait_for_timeout(300)
        for n in range(6):
            await wait_turn();L=await J("__cm.legal()");await J(f"__cm.uci('{random.choice(L)}')")
        await wait_turn();await J("__cm.setClk('w',300)");await pg.wait_for_timeout(1200)
        print('4 fin:',await J("__cm.over()"),'|',await J("(document.querySelector('.endb .elod')||{}).textContent"))
        await pg.screenshot(path='/tmp/elo2.png')
        # partida corta: no cuenta
        await pg.click('.endb [data-act="new"]');await pg.wait_for_timeout(300);await wait_turn();await J("__cm.uci('e2e4')");await wait_turn();await J("__cm.setClk('w',300)");await pg.wait_for_timeout(1200)
        print('5 corta:',await J("(document.querySelector('.endb .elod')||{}).textContent"))
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        print('6 gráfica:',await J("(document.querySelector('#coach .elochl')||{innerText:'(sin gráfica)'}).innerText.replace(/\\n/g,' · ')"),'| lista:',await J("document.querySelector('#coach [data-a=openg]').innerText.replace(/\\n/g,' ')"))
        el=pg.locator('#coach article').first;await el.screenshot(path='/tmp/elo3.png')
        await pg.click('#coach [data-a="eloadj"]');await pg.wait_for_timeout(200);await pg.fill('#eloIn','5000');await pg.click('#coach [data-a="elonum"]');await pg.wait_for_timeout(200)
        print('7 ajustar mal:',await pg.text_content('#eloErr'));await pg.fill('#eloIn','1450');await pg.click('#coach [data-a="elonum"]');await pg.wait_for_timeout(300)
        print('  ajustar 1450:',await J("document.querySelector('#coach .two b').textContent"))
        print('errs',errs);await ctx.close()
        # sin Elo inicial: «No lo sé»
        c2=await b.new_context(viewport={'width':390,'height':844});p2=await c2.new_page();await p2.goto('http://127.0.0.1:8805/?test');await p2.wait_for_timeout(1500)
        await p2.click('#segMode [data-m="coach"]');await p2.wait_for_timeout(200);await p2.click('#coach [data-a="eloskip"]');await p2.wait_for_timeout(200)
        print('8 «No lo sé»: selector oculto:',await p2.evaluate("!document.querySelector('#coach [data-a=eloset]')"),'| enlace:',await p2.evaluate("(document.querySelector('#coach [data-a=eloadj]')||{}).textContent"))
        await b.close()
asyncio.run(main())
