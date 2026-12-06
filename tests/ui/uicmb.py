# ¿Cuál es mejor?: posiciones con dos flechas, acierto, fallo con penalización, fin del tiempo y récord
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test#cualesmejor');await pg.wait_for_timeout(1500)
        c=await J("__cm.cmb()");print('intro:',c['st']);assert c['st']=='intro'
        await pg.click('[data-a="cmbgo"]');await pg.wait_for_timeout(400)
        c=await J("__cm.cmb()");print('posiciones:',c['n'],'(de maestros',c['gm'],') · jugadas:',c['cur'],'· tiempo',round(c['left']/1000))
        assert c['n']>=40 and c['gm']>=5 and c['cur']['gs']!=c['cur']['bs']
        ar=await J("document.querySelectorAll('#board svg.arrow line, #board svg.arrow path, #board svg.arrow polygon').length");print('elementos de flecha:',ar);assert ar>=2
        await pg.screenshot(path='/tmp/cmb_run.png')
        # acierto
        await pg.click('[data-a="cmbp"][data-g="1"]');await pg.wait_for_timeout(100)
        c=await J("__cm.cmb()");print('tras acertar:',c['pts'],c['ans']);assert c['pts']==1
        await pg.wait_for_timeout(600)
        # fallo: quita 5 s
        l0=(await J("__cm.cmb()"))['left'];await pg.click('[data-a="cmbp"][data-g="0"]');await pg.wait_for_timeout(100)
        c=await J("__cm.cmb()");print('tras fallar:',c['bad'],'tiempo antes',round(l0/1000),'después',round(c['left']/1000));assert c['bad']==1 and l0-c['left']>=4900
        txt=(await pg.locator('#panel').inner_text());assert 'La buena era' in txt
        await pg.screenshot(path='/tmp/cmb_bad.png')
        await pg.wait_for_timeout(1500)
        for i in range(5):
            await pg.click('[data-a="cmbp"][data-g="1"]');await pg.wait_for_timeout(600)
        await J("__cm.cmbEnd()");await pg.wait_for_timeout(200)
        c=await J("__cm.cmb()");print('fin:',c['st'],c['pts'],'récord',c['rec']);assert c['st']=='done' and c['rec']['best']==c['pts']==6
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
