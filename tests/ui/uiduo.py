import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,permissions=['clipboard-read','clipboard-write'])
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2000)
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(200)
        bottom=lambda:J("document.querySelector('#board [data-sq]').dataset.sq==='0'?'blancas abajo':'negras abajo'")
        await pg.click('#segVs [data-vs="1"]');await pg.wait_for_timeout(300)
        print('1',await pg.text_content('#status'),'| nota:',await J("!document.getElementById('vsNote').hidden"),'| nivel oculto:',await J("document.getElementById('vsMach').hidden"),'| pista oculta:',await J("document.getElementById('bHint').hidden"))
        await J("__cm.uci('e2e4')");await pg.wait_for_timeout(1500)
        print('2',await pg.text_content('#status'),'| jugadas:',await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ')"),'|',await bottom())
        await pg.screenshot(path='/tmp/duo1.png')
        await pg.click('#rotBtn');await pg.wait_for_timeout(200);print('3 sin girar:',await bottom(),'|',await pg.text_content('#rotBtn'))
        await pg.click('#bUndo');await pg.wait_for_timeout(200);print('5 deshacer:',repr(await J("document.getElementById('moves').innerText.trim()")),await pg.text_content('#status'))
        for u in ['f2f3','e7e5','g2g4','d8h4']:await J(f"__cm.uci('{u}')");await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(300)
        print('4 fin:',await J("__cm.over()"),'| botones:',await J("[...document.querySelectorAll('.endb button')].map(b=>b.textContent).join(', ')"),'| partidas guardadas:',await J("__cm.games().length"))
        await pg.click('.endb [data-act="pgn"]');await pg.wait_for_timeout(400);pgn=await J("navigator.clipboard.readText()")
        print('  PGN:',' | '.join([l for l in pgn.split('\n') if l.startswith('[White') or l.startswith('[Black') or l.startswith('[Result') or l.startswith('1.')]))
        await pg.screenshot(path='/tmp/duo2.png')
        # reloj
        await pg.click('#segTc [data-tc="1"]');await pg.wait_for_timeout(300);await J("__cm.uci('e2e4')");await J("__cm.uci('e7e5')");await pg.wait_for_timeout(200)
        print('6 relojes:',await J("document.getElementById('clkMe').innerText.replace(/\\n/g,' ')"),'/',await J("document.getElementById('clkOp').innerText.replace(/\\n/g,' ')"))
        await J("__cm.setClk('w',800)");await pg.wait_for_timeout(1500);print('  tiempo:',await J("__cm.over()"))
        # retomar
        await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(200);await J("__cm.uci('d2d4')");await J("__cm.uci('d7d5')");await J("__cm.uci('c2c4')");await pg.wait_for_timeout(300)
        await pg.reload();await pg.wait_for_timeout(2000)
        print('7 tras recargar:',await pg.text_content('#status'),'|',await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ')"),'| amigo marcado:',await J("document.querySelector('#segVs .on').textContent"))
        await pg.wait_for_timeout(1500);print('  la máquina no juega:',await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ')"))
        # volver a la máquina
        await pg.click('#segVs [data-vs="0"]');await pg.wait_for_timeout(300);await J("__cm.uci('e2e4')")
        for t in range(60):
            if await J("__cm.turn()") and not await J("__cm.busy()"):break
            await pg.wait_for_timeout(100)
        print('8 contra la máquina:',await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ')"),'|',await pg.text_content('#status'),'| nivel visible:',not await J("document.getElementById('vsMach').hidden"))
        print('errs',errs);await b.close()
asyncio.run(main())
