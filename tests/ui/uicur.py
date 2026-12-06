import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        URL='http://127.0.0.1:8805/?test'
        await pg.goto(URL);await pg.wait_for_timeout(2500)
        async def wait_turn(n=150):
            for t in range(n):
                if await J("__cm.over()"):return False
                if await J("__cm.turn()") and not await J("__cm.busy()"):return True
                await pg.wait_for_timeout(100)
        mv=lambda:J("document.getElementById('moves').innerText.replace(/\\s+/g,' ').trim()")
        toast=lambda:J("document.getElementById('toast').hidden?'':document.getElementById('toast').textContent")
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(300)
        # 1) recargar a mitad
        await wait_turn();await J("__cm.uci('e2e4')");await wait_turn();await J("__cm.uci('d2d4')");await wait_turn()
        a=await mv();await pg.reload();await pg.wait_for_timeout(2500)
        print('1 recarga:',a,'→',await mv(),'| aviso:',await toast(),'| te toca:',await J("__cm.turn()"))
        # 2) recargar justo después de tu jugada
        await J("__cm.uci('g1f3')");await pg.wait_for_timeout(30);await pg.reload();await pg.wait_for_timeout(1500);await wait_turn()
        print('2 recarga antes de que responda:',await mv())
        # 3) ir a Desafíos y volver
        a=await mv();await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(500);await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(500)
        print('3 Desafíos y vuelta:',a==await mv(),'| aviso:',await toast())
        # 10) deshacer tras retomar
        await J("document.querySelector('#actPlay button:nth-child(2), [data-act=undo], #undoBtn')");await pg.click('#actPlay >> text=Deshacer');await wait_turn()
        print('10 deshacer tras retomar:',await mv())
        # 4) nueva partida y recargar
        await pg.click('#actPlay >> text=Nueva partida');await pg.wait_for_timeout(400);await pg.reload();await pg.wait_for_timeout(2000)
        print('4 nueva partida + recarga:',repr(await mv()),'| aviso:',repr(await toast()))
        # 5) con reloj
        await pg.click('#segTc [data-tc="1"]');await pg.wait_for_timeout(300);await wait_turn();await J("__cm.uci('e2e4')");await wait_turn();await pg.wait_for_timeout(3000)
        c1=await J("__cm.clk()");await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(3000);await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(200)
        c2=await J("__cm.clk()");print('5 reloj al salir/volver (ms):',{k:c1[k] for k in 'wb'},'→',{k:c2[k] for k in 'wb'},'| corre:',c2['run'])
        await pg.reload();await pg.wait_for_timeout(2000);c3=await J("__cm.clk()");print('  tras recargar:',c3 and {k:c3[k] for k in 'wb'},'| jugadas:',await mv())
        # 6) Catador
        await pg.click('#segTc [data-tc="0"]');await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(300);await wait_turn()
        await J("__cm.uci('e2e4')");await pg.wait_for_timeout(2500);await wait_turn();await J("__cm.uci('d1h5')");await pg.wait_for_timeout(2500);await wait_turn()
        a=await mv();await pg.reload();await pg.wait_for_timeout(2500);print('6 Catador:',a,'→',await mv(),'| modo:',await J("document.querySelector('#segQ .on').textContent"))
        # 7) práctica desde FEN
        await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(300)
        await pg.click('.fenbox summary');await pg.fill('#fenIn','8/8/8/4k3/8/8/8/3QK3 w - - 0 1');await pg.click('[data-a="fenw"]');await wait_turn();await J("__cm.uci('d1d3')");await wait_turn()
        await pg.reload();await pg.wait_for_timeout(2000);print('7 práctica:',await pg.text_content('#status'),'|',await mv())
        # 8) partida terminada: no se retoma
        await pg.click('.fenbox summary');await pg.fill('#fenIn','k7/8/1K6/8/8/8/8/7R b - - 0 1');await pg.click('[data-a="fenw"]');await wait_turn();await J("__cm.uci('h1h8')");await pg.wait_for_timeout(800)
        print('8 fin:',await J("__cm.over()"));await pg.reload();await pg.wait_for_timeout(2000);print('  tras recargar:',repr(await mv()),'| aviso:',repr(await toast()))
        print('errs',errs);await b.close()
asyncio.run(main())
