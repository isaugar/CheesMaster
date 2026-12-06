import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1280,'height':860})
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test#finales');await pg.wait_for_timeout(1500)
        print('al abrir #finales:',await J("__cm.state()"),await J("!!document.querySelector('#rmap [data-fin]')"))
        await pg.screenshot(path='/tmp/fin_desk_map.png')
        async def idle():
            for t in range(400):
                R=await J("__cm.fin()")
                if R and not R['busy'] and R['sf']=='ready':return R
                await pg.wait_for_timeout(50)
        await pg.click('#rmap [data-fin="torres"]');R=await idle()
        await J("__cm.finStart('torres',0)");R=await idle()
        for k in range(20):
            await pg.click('#panel [data-a="finhint"]');R=await idle()
            await J("__cm.act().hints=0")
            await J(f"__cm.uci('{R['hint']}')");R=await idle()
            if R['st']!='ask':break
        print('torres limpio:',R['st'],R['n'],R['stars'],await J("__cm.finP().torres"))
        await pg.screenshot(path='/tmp/fin_desk_ok.png')
        print('panel:',await J("document.querySelector('#panel').innerText.replace(/\\n/g,' | ').slice(0,330)"))
        # segunda vez peor: no baja la marca
        await J("__cm.finStart('torres',0)");R=await idle()
        await pg.click('#panel [data-a="finhint"]');R=await idle();await J(f"__cm.uci('{R['hint']}')");R=await idle()
        print('marca sigue:',await J("__cm.finP().torres"))
        # volver a niveles
        await pg.click('#panel [data-a="finback"]');await pg.wait_for_timeout(100)
        await pg.click('#segRuta [data-v="niv"]');await pg.wait_for_timeout(100)
        print('niveles:',await J("location.hash"),await J("!!document.querySelector('#rmap [data-tp]')"))
        # práctica de la ruta enlaza con la escuela
        await pg.click('#rmap [data-tp="kq"]');await pg.wait_for_timeout(200)
        print('enlace práctica:',await J("(document.querySelector('#panel [data-fin]')||{}).innerText"))
        await pg.click('#panel [data-fin]');await pg.wait_for_timeout(200);print('->',(await J("__cm.fin()"))['id'])
        print('copia:',await J("(()=>{const o=__cm.bk.parse(__cm.bk.code());return o&&1})()"))
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
