# Adivina la valoración: serie de 10 (2 por franja), puntos exactos/cercanos, flecha de la jugada clave, récord
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1,color_scheme='dark')
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test#valoracion');await pg.wait_for_timeout(1200)
        assert (await J0("__cm.val()"))['st']=='intro';print('posiciones:',await J("VALP.length"))
        await pg.click('[data-a="valgo"]');await pg.wait_for_timeout(300)
        v=await J0("__cm.val()");assert v['n']==10
        bands=await J("act.list.map(e=>valBand(e[1]))");print('franjas:',bands);assert sorted(bands)==[0,0,1,1,2,2,3,3,4,4]
        await pg.screenshot(path='/tmp/val_ask.png')
        tot=0
        for i in range(10):
            v=await J0("__cm.val()");k=v['band'] if i<5 else min(4,v['band']+1)
            await pg.click(f'[data-a="valp"][data-k="{k}"]');await pg.wait_for_timeout(150)
            if i==0:
                ar=await J("document.querySelectorAll('#board svg.arrow polygon').length");print('flecha:',ar);assert ar==1
                await pg.screenshot(path='/tmp/val_shown.png',full_page=True)
            tot+=2 if i<5 else (1 if v['band']<4 else 2)
            await pg.click('[data-a="valnext"]');await pg.wait_for_timeout(150)
        v=await J0("__cm.val()");print('final:',v['st'],v['pts'],'esperado',tot,'récord',v['rec']);assert v['st']=='done' and v['pts']==tot and v['rec']['best']==tot
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
