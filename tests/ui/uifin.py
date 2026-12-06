import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        await pg.click('#segMode [data-m="ruta"]');await pg.wait_for_timeout(200)
        await pg.click('#segRuta [data-v="fin"]');await pg.wait_for_timeout(200)
        print('hash',await J("location.hash"))
        await pg.screenshot(path='/tmp/fin_map.png',full_page=True)
        async def idle(sts=('ask','warn','ok','bad')):
            for t in range(400):
                R=await J("__cm.fin()")
                if R and not R['busy'] and R['st'] in sts:return R
                await pg.wait_for_timeout(50)
            raise Exception('timeout '+str(R))
        for t in range(200):
            if await J("__cm.fin()===null&&document.querySelector('[data-fin=dama]')!==null"):break
        await pg.click('#rmap [data-fin="dama"]')
        for t in range(100):
            R=await J("__cm.fin()")
            if R['sf']=='ready':break
            await pg.wait_for_timeout(100)
        await J("__cm.finStart('dama',0)");R=await idle();print('inicio',R)
        print('técnica abierta:',await J("document.querySelector('#panel details.tech').open"))
        await pg.screenshot(path='/tmp/fin_start.png')
        # error: dama colgada
        await J("__cm.uci('d1d5')");R=await idle();print('tras Dd5+:',R['st'],R['pend'],R['msg'])
        await pg.screenshot(path='/tmp/fin_warn.png')
        await pg.click('#panel [data-a="finundo"]');R=await idle();print('deshacer:',R['st'],R['n'],R['err'],await J("__cm.fen()"))
        # jugar con pistas hasta el mate
        for k in range(30):
            await pg.click('#panel [data-a="finhint"]');R=await idle()
            if not R['hint']:print('sin pista',R);break
            await J(f"__cm.uci('{R['hint']}')");R=await idle()
            if R['st']!='ask':break
        print('final:',R['st'],'n',R['n'],'err',R['err'],'pistas',R['hints'],'estrellas',R['stars'],'| guardado',await J("__cm.finP().dama"))
        await pg.screenshot(path='/tmp/fin_ok.png')
        print('panel ok:',await J("document.querySelector('#panel').innerText.replace(/\\n/g,' | ').slice(0,400)"))
        # tablas: Rey y peón defender, jugada perdedora
        await J("__cm.finStart('peon-def',0)");R=await idle();print('def inicio',await J("__cm.fen()"))
        await J("__cm.uci('d6c7')");R=await idle();print('tras Rc7:',R['st'],R['pend'],R['msg'])
        await pg.click('#panel [data-a="finundo"]');R=await idle()
        for k in range(30):
            await pg.click('#panel [data-a="finhint"]');R=await idle()
            await J(f"__cm.uci('{R['hint']}')");R=await idle()
            if R['st']!='ask':break
        print('def final:',R['st'],'n',R['n'],'err',R['err'],'pistas',R['hints'],'estrellas',R['stars'],R['msg'])
        # coronar
        await J("__cm.finStart('peon',1)");R=await idle()
        for k in range(30):
            await pg.click('#panel [data-a="finhint"]');R=await idle()
            await J(f"__cm.uci('{R['hint']}')");R=await idle()
            if R['st']!='ask':break
        print('corona final:',R['st'],'n',R['n'],'err',R['err'],'estrellas',R['stars'],R['msg'],await J("__cm.fen()"))
        # seguir igualmente
        await J("__cm.finStart('lucena',0)");R=await idle()
        await J("__cm.uci('c1a1')");R=await idle();print('lucena Ta1:',R['st'],R['pend'],R['msg'])
        await pg.click('#panel [data-a="fingo"]');R=await idle();print('seguir:',R['st'],R['n'],R['err'],await J("__cm.fen()"))
        await pg.click('#panel [data-a="finback"]');await pg.wait_for_timeout(200)
        print('vuelta:',await J("__cm.state()"),await J("location.hash"))
        await pg.screenshot(path='/tmp/fin_map2.png',full_page=True)
        print('lateral:',await J("document.querySelector('#cardRuta').innerText.replace(/\\n/g,' | ')"))
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
