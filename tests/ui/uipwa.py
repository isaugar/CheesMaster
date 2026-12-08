import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        sw=await J("navigator.serviceWorker.ready.then(r=>({activo:!!r.active,scope:r.scope}))")
        print('service worker:',sw)
        await pg.wait_for_timeout(1500)
        print('en caché:',await J("caches.keys().then(async ks=>{const c=await caches.open(ks[0]);return {cache:ks[0],n:(await c.keys()).map(r=>new URL(r.url).pathname).join(' ')}})"))
        cdp=await ctx.new_cdp_session(pg)
        r=await cdp.send('Page.getInstallabilityErrors');print('errores de instalación:',r.get('installabilityErrors'))
        m=await cdp.send('Page.getAppManifest');print('manifiesto:',(m.get('errors') or 'sin errores'),'|',len(m.get('data','')),'bytes')
        # aviso de instalar (simulando el evento de Chrome)
        await J("window.__p=0;const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__p=1};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e)");await pg.wait_for_timeout(200)
        print('aviso:',await J("document.getElementById('instBox').hidden?'(oculto)':document.getElementById('instBox').innerText.replace(/\\n/g,' | ')"))
        await pg.screenshot(path='/tmp/pwa1.png')
        await pg.click('#instBox [data-a="instgo"]');await pg.wait_for_timeout(300)
        print('tras instalar: pidió instalar:',await J("window.__p"),'| aviso oculto:',await J("document.getElementById('instBox').hidden"))
        # sin conexión
        await ctx.set_offline(True);await pg.reload();await pg.wait_for_timeout(3000)
        print('sin conexión:',await pg.title(),'|',await J("document.getElementById('engNote').textContent"))
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await J("document.getElementById('eloR').value=6;document.getElementById('eloR').dispatchEvent(new Event('input'))");await pg.click('#bNew');await pg.wait_for_timeout(300)
        await J("__cm.uci('e2e4')");await J("__cm.uci('d2d4')")
        for t in range(80):
            if await J("__cm.turn()") and not await J("__cm.busy()"):break
            await pg.wait_for_timeout(100)
        await J("__cm.uci('g1f3')")
        for t in range(80):
            if await J("__cm.turn()") and not await J("__cm.busy()"):break
            await pg.wait_for_timeout(100)
        print('  la máquina juega sin conexión:',await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ')"))
        await ctx.set_offline(False);print('errs',errs);await ctx.close()
        # iPhone
        ctx2=await b.new_context(viewport={'width':390,'height':844},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
        await ctx2.add_init_script("localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1')")   # sin la bienvenida de la primera vez
        p2=await ctx2.new_page();await p2.goto('http://127.0.0.1:8805/');await p2.wait_for_timeout(1500)
        print('iPhone:',await p2.evaluate("document.getElementById('instBox').hidden?'(oculto)':document.getElementById('instBox').innerText.replace(/\\n/g,' | ')"))
        await p2.click('#instBox [data-a="instno"]');await p2.wait_for_timeout(200);print('  «Entendido» lo oculta:',await p2.evaluate("document.getElementById('instBox').hidden"))
        await b.close()
asyncio.run(main())
