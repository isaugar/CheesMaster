import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,time
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(3000)
        await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(200);print('modo:',await pg.text_content('#qNote'))
        async def wait_turn():
            for i in range(80):
                if await J("__cm.turn()") and not await J("__cm.busy()"):return
                await pg.wait_for_timeout(100)
        async def play(u,label):
            await wait_turn();await pg.wait_for_timeout(1200)  # tiempo de «pensar» del usuario
            t=time.time();await J(f"__cm.uci('{u}')")
            for i in range(60):
                txt=await J("(()=>{const l=document.getElementById('live');return l.hidden?'':l.textContent})()")
                if txt and 'Valorando' not in txt:break
                await pg.wait_for_timeout(50)
            print(f'{label}: {txt} ({time.time()-t:.1f} s)')
        await play('e2e4','1.e4')
        await play('d1h5','2.Dh5')
        await wait_turn()
        L=await J("__cm.legal()")
        # buscar una jugada que regale la dama: dama a una casilla atacada por un peón
        bad=[u for u in L if u.startswith('h5') and u[2:] in ('h6','g6','f7','e5','h7')]
        await play(bad[0] if bad else 'h5h6','3.(mala)')
        await pg.screenshot(path='live.png')
        print('lista:',await pg.text_content('#moves'))
        btn=await pg.query_selector('[data-a="liveundo"]')
        if btn:
            await btn.click();await pg.wait_for_timeout(500);print('tras deshacer:',await pg.text_content('#moves'),'| aviso oculto:',await J("document.getElementById('live').hidden"))
        await b.close();print('errs',errs)
asyncio.run(main())
