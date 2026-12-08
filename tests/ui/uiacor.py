# La Ruta, sin el modo de pruebas: la región en la que estás, abierta; las demás, cerradas con su resumen.
# Se abren y se cierran al tocarlas, y tocar una región en el mapa la abre y te lleva a ella
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio,json,datetime
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
d=datetime.date.today();T=f"{d.year}-{d.month}-{d.day}"
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':844})
        await c.add_init_script("if(!sessionStorage.y){sessionStorage.y=1;localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1');localStorage.setItem('cm-greet',%s)}"%json.dumps(json.dumps(T)))
        pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(U);await pg.wait_for_timeout(1300)
        if await pg.locator('#petDlg').is_visible():await pg.click('#petDlg [data-pd]')
        await pg.click('#segMode [data-m=ruta]');await pg.wait_for_timeout(300)
        n=lambda k:pg.locator(f'#reg-{k} [data-tp]').count()
        assert await n(1)>0 and await n(2)==0 and await n(3)==0 and await pg.locator('#reg-1 [data-a=regop]').count()==0   # la tuya, abierta y sin botón
        t=await pg.locator('#reg-3 .regsum').inner_text();print('resumen:',t.replace('\n',' | '));assert 'de 6 temas' in t and 'examen pendiente' in t
        bt=pg.locator('#reg-3 [data-a=regop]');assert await bt.get_attribute('aria-expanded')=='false'
        await bt.click();await pg.wait_for_timeout(200)
        assert await n(3)==6 and await pg.locator('#reg-3 [data-a=regop]').get_attribute('aria-expanded')=='true' and await pg.locator('#regb-3').count()==1
        assert await pg.evaluate("document.activeElement.dataset.a")=='regop'   # el foco sigue en el botón
        await pg.locator('#reg-3 [data-a=regop]').click();await pg.wait_for_timeout(200);assert await n(3)==0
        await pg.click('[data-a=regto][data-v="4"]');await pg.wait_for_timeout(700)
        assert await n(4)>0;y=await pg.evaluate("document.getElementById('reg-4').getBoundingClientRect().top");print('región 4 en:',y);assert -5<=y<200
        print('errores:',errs);assert not errs
        await b.close();print('OK uiacor')
asyncio.run(main())
