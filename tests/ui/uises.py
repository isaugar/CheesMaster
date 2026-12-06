# Sesión de 10 minutos: plan de tres pasos, barra con tiempo, objetivo cumplido, siguiente, resumen y registro
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test#entrenador');await pg.wait_for_timeout(1200)
        t=await pg.locator('#coach').inner_text();assert 'Sesión de 10 minutos' in t
        await pg.click('[data-a="ses"]');await pg.wait_for_timeout(500)
        s=await J0("__cm.ses()");print('plan:',s['k'],'actividad',s['act']);assert s['n']==3 and s['k'][0]=='cmb' and s['act']=='cmb'
        assert await J("!$('sesBar').hidden");await pg.screenshot(path='/tmp/ses1.png')
        await J("cmbEnd()");await pg.wait_for_timeout(1300);s=await J0("__cm.ses()");print('tras ¿cuál es mejor?: hecho',s['hit']);assert s['hit']
        bar=await pg.locator('#sesBar').inner_text();assert '¡Hecho!' in bar
        await pg.click('#sesBar [data-a="sesnext"]');await pg.wait_for_timeout(500);s=await J0("__cm.ses()");print('paso 2:',s['k'][1],s['act'],await J("tab"))
        assert s['i']==1 and s['act']=='ej'
        await J("pst.n+=5;pst.ok+=4");await pg.wait_for_timeout(1300);assert (await J0("__cm.ses()"))['hit']
        await pg.click('#sesBar [data-a="sesnext"]');await pg.wait_for_timeout(500);s=await J0("__cm.ses()");print('paso 3:',s['k'][2],s['act'])
        # se acaba el tiempo del paso
        await J("ses.t0=Date.now()-5*60000");await pg.wait_for_timeout(1300);bar=await pg.locator('#sesBar').inner_text();print('barra:',bar.replace('\n',' | '));assert '¡tiempo!' in bar
        await pg.click('#sesBar [data-a="sesnext"]');await pg.wait_for_timeout(300)
        s=await J0("__cm.ses()");bar=await pg.locator('#sesBar').inner_text();print('final:',s['done'],bar.replace('\n',' | '));assert s['done'] and 'completada' in bar and '4 desafíos resueltos' in bar
        assert await J("sesRec.n")==1
        await pg.click('#sesBar [data-a="sesx"]');await pg.wait_for_timeout(200);assert await J("$('sesBar').hidden")
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
