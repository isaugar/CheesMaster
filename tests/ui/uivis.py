import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        print('todas las posiciones válidas [total, sin opciones, con menos de 4]:',await J("__cm.visCheck()"))
        await pg.click('#segMode [data-m="reto"]');await pg.click('#cardReto [data-a="vis"]');await pg.wait_for_timeout(200)
        print('intro:',(await J("__cm.vis()"))['st'],await J("location.hash"))
        await pg.screenshot(path='/tmp/vis_intro.png')
        await pg.click('#panel [data-a="visl"][data-v="2"]');await pg.click('#panel [data-a="visgo"]');await pg.wait_for_timeout(200)
        V=await J("__cm.vis()");print('nivel 2:',V['n'],'ejercicios ·',V['txt'],'· opciones',V['opts'],'· buena',V['ans'],'· juegan',V['pc'])
        fen0=V['fen'];await pg.screenshot(path='/tmp/vis_ask.png')
        await pg.click(f'#panel [data-a="visp"][data-v="{V["ans"]}"]');await pg.wait_for_timeout(2500)
        V2=await J("__cm.vis()");print('acierto:',V2['st'],V2['ok'],'animado:',V2['shown'],'tablero cambió:',V2['fen']!=fen0)
        await pg.screenshot(path='/tmp/vis_show.png')
        for k in range(9):
            await pg.click('#panel [data-a="visnext"]');await pg.wait_for_timeout(100)
            V=await J("__cm.vis()")
            if k%2==0:await pg.click(f'#panel [data-a="visp"][data-v="{V["ans"]}"]')
            else:
                w=[o.split('=')[0] for o in V['opts'] if o.split('=')[0]!=V['ans']][0];await pg.click(f'#panel [data-a="visp"][data-v="{w}"]')
        await pg.wait_for_timeout(2500);print('último:',(await J("document.querySelector('#panel .ln.warn, #panel .ln.okm')||{}")) and await J("document.querySelector('#panel').innerText.split('\\n').slice(-3).join(' | ')"))
        await pg.click('#panel [data-a="visnext"]');await pg.wait_for_timeout(100)
        V=await J("__cm.vis()");print('fin:',V['st'],V['ok'],'de',V['n'],V['rec'],await J("__cm.visRec()"))
        print('panel:',await J("document.querySelector('#panel').innerText.replace(/\\n/g,' | ')"))
        await pg.click('#panel [data-a="visint"]');await pg.click('#panel [data-a="visl"][data-v="3"]');await pg.click('#panel [data-a="visgo"]');await pg.wait_for_timeout(200)
        V=await J("__cm.vis()");print('nivel 3:',V['txt'],V['opts'])
        await pg.click('#panel [data-a="visno"]');await pg.wait_for_timeout(3500);V=await J("__cm.vis()");print('no lo veo:',V['st'],V['ok'],V['shown'])
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
