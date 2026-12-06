import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(3000)
        await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(200)
        await pg.click('#segTc [data-tc="1"]');await pg.wait_for_timeout(300)
        print('3+2:',await J("JSON.stringify(__cm.clk())"),'|',await pg.text_content('#tcNote'),'| deshacer desactivado:',await J("document.getElementById('bUndo').disabled"))
        async def wait_turn():
            for t in range(200):
                if await J("__cm.over()"):return False
                if await J("__cm.turn()") and not await J("__cm.busy()"):return True
                await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(1500);print('antes de mover (no corre aún):',await J("JSON.stringify(__cm.clk())"))
        for u in ['e2e4','g1f3','f1c4']:
            await wait_turn();await pg.wait_for_timeout(1500)
            L=await J("__cm.legal()");await J(f"__cm.uci('{u if u in L else L[0]}')");await pg.wait_for_timeout(100)
            c=json.loads(await J("JSON.stringify(__cm.clk())"));print(f'  tras {u}: tú {c["w"]/1000:.1f}s · máquina {c["b"]/1000:.1f}s · corre {c["run"]}')
        await wait_turn();el=await pg.query_selector('.bw');await el.screenshot(path='clk.png')
        # se me acaba el tiempo
        await J("__cm.setClk('w',1200)");await pg.wait_for_timeout(1800)
        print('mi tiempo agotado:',await J("__cm.over()"),'| guardada:',await J("__cm.games()[0]&&__cm.games()[0].tc+' '+__cm.games()[0].res"))
        # a la máquina se le acaba
        await pg.click('[data-act="new"]');await pg.wait_for_timeout(500)
        await wait_turn();await J("__cm.uci('d2d4')");await pg.wait_for_timeout(60);await J("__cm.setClk('b',150)");await pg.wait_for_timeout(1500)
        print('tiempo de la máquina agotado:',await J("__cm.over()"))
        # Catador: reloj desactivado
        await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(300)
        print('Catador:',await J("[...document.querySelectorAll('#segTc button')].every(b=>b.disabled)"),'| reloj:',await J("__cm.clk()"),'|',await pg.text_content('#tcNote'))
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(300)
        print('sin reloj:',await J("__cm.clk()"),'| relojes ocultos:',await J("document.getElementById('clkMe').hidden"))
        await b.close();print('errs',errs)
asyncio.run(main())
