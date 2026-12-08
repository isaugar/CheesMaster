# Las monedas, de verdad (sin el modo de pruebas, tocando como una persona): cofre, comida, tienda, construir, ponerse
# y quitarse cosas, lo bloqueado y lo que no llega; que se vea y se guarde igual, también al cambiar de parte del castillo,
# cerrar y recargar; datos guardados rotos; y la app abierta en dos ventanas a la vez
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio,json,datetime
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
d=datetime.date.today();T=f"{d.year}-{d.month}-{d.day}"
def seed(cas,extra=''):
    return ("if(!sessionStorage.y){sessionStorage.y=1;localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1');"
            "localStorage.setItem('cm-greet',%s);localStorage.setItem('cm-cas',%s);%s}")%(json.dumps(json.dumps(T)),json.dumps(json.dumps(cas)),extra)
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[];bad=[]
        async def ctx(cas,extra=''):
            c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script(seed(cas,extra))
            pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(U);await pg.wait_for_timeout(1300);return c,pg
        async def closeDlg(pg):
            for _ in range(3):
                if await pg.locator('#petDlg').is_visible():await pg.click('#petDlg [data-pd]');await pg.wait_for_timeout(250)
        S=lambda pg:pg.evaluate("JSON.parse(localStorage.getItem('cm-cas'))")
        shown=lambda pg:pg.evaluate("(()=>{const e=document.querySelector('#rpgIn .casm b');return e?+e.textContent.replace(/\\D/g,''):null})()")
        async def chk(pg,name,exp):
            s=await S(pg);v=await shown(pg);ok=s['m']==exp and v==exp;print(f"{'ok ' if ok else 'MAL'} {name:30s} esperado {exp} · se ve {v} · guardado {s['m']}");ok or bad.append(name)
        async def tap(pg,sel,view=None):
            if view:await pg.click(f'#rpgIn [data-a=casv][data-v={view}]');await pg.wait_for_timeout(150)
            el=pg.locator(sel).first;await el.scroll_into_view_if_needed();await el.click(force=True);await pg.wait_for_timeout(250)
        async def openCas(pg):
            await closeDlg(pg);await pg.click('#lvPill');await pg.wait_for_timeout(350)
            if not await pg.locator('#rpgIn .casm').count():await pg.click('#rpgIn [data-a=rpgtab][data-v=cas]');await pg.wait_for_timeout(250)
        # 1) gastar y ganar, como una persona
        c,pg=await ctx({'m':300,'tot':300,'act':T,'pet':{'n':'Chispa','g':70,'col':'c-verde','hat':'','toy':''},'b':{'nido':2},'own':{'c-verde':1,'b-rojo':1},'ban':'b-rojo'})
        await openCas(pg);m=300;await chk(pg,'al abrir',m)
        assert await pg.locator('#rpgIn [data-a=casv][data-v=drag]').get_attribute('aria-pressed')=='true'   # empieza en «Dragón»
        await tap(pg,'#rpgIn [data-a=caschest]');m=(await S(pg))['m'];assert 315<=m<=340;await chk(pg,'cofre del día',m)
        await tap(pg,'#rpgIn [data-a=casfeed][data-v=manz]');m-=5;await chk(pg,'manzana',m)
        await tap(pg,'#rpgIn [data-a=casfeed][data-v=pez]');m-=12;await chk(pg,'pescado',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=c-azul]','tien');m-=40;await chk(pg,'color azul',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=c-verde]');await chk(pg,'ponerse el verde (ya es tuyo)',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=c-azul]');await chk(pg,'volver al azul',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=h-gorro]');m-=30;await chk(pg,'gorro',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=h-gorro]');await chk(pg,'quitarse el gorro',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=h-mago]');await chk(pg,'sombrero bloqueado',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=c-dorado]');await chk(pg,'dorado bloqueado',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=t-pelota]');m-=20;await chk(pg,'pelota',m)
        await tap(pg,'#rpgIn [data-a=casbuy][data-v=b-azul]');m-=25;await chk(pg,'estandarte azul',m)
        await tap(pg,'#rpgIn [data-a=casup][data-v=torre]','cons');m-=30;await chk(pg,'torre',m)
        await tap(pg,'#rpgIn [data-a=casup][data-v=jar]');m-=25;await chk(pg,'jardín',m)
        await tap(pg,'#rpgIn [data-a=casup][data-v=mur]');m-=40;await chk(pg,'murallas',m)
        await tap(pg,'#rpgIn [data-a=casup][data-v=mur]');await chk(pg,'murallas 2 (no llega)',m)
        t=await pg.locator('#toast').inner_text();assert 'Te faltan' in t or 'Para mejorarlo' in t,t
        for v in ['col','trof','drag']:await pg.click(f'#rpgIn [data-a=casv][data-v={v}]');await pg.wait_for_timeout(120)
        await chk(pg,'tras cambiar de parte',m)
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(250);await openCas(pg);await chk(pg,'cerrar y abrir',m)
        await pg.reload();await pg.wait_for_timeout(1300);await openCas(pg);await chk(pg,'tras recargar',m)
        s=await S(pg);assert s['pet']['col']=='c-azul' and s['ban']=='b-azul' and s['pet']['toy']=='t-pelota' and s['pet']['hat']=='' and s['b']=={'nido':2,'torre':1,'jar':1,'mur':1}
        await c.close()
        # 2) datos guardados rotos (texto en lugar de número, cosas que no son tuyas…): se arreglan al abrir y las cuentas salen
        c,pg=await ctx({'m':'120','tot':'x','pend':-4,'pet':{'n':'Chispa<b>','g':'70','col':'c-morado','hat':'h-corona'},'b':{'nido':'2','torre':9},'own':'roto','comp':'nadie','exp':{'h':3}})
        await openCas(pg);await chk(pg,'datos rotos: al abrir',120)
        await tap(pg,'#rpgIn [data-a=casfeed][data-v=manz]');await chk(pg,'datos rotos: manzana',115)
        s=await S(pg);print('arreglado:',{k:s[k] for k in ['m','tot','pend','comp','exp']},s['pet'],s['b'])
        assert s['pet']['col']=='c-verde' and s['pet']['hat']=='' and s['pet']['n']=='Chispab' and s['b']['torre']==3 and s['exp'] is None and s['comp']=='' and s['tot']>=115
        await c.close()
        # 3) abierta en dos ventanas: lo que compras en una no se pierde al volver a la otra
        c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script(seed({'m':200,'tot':200,'pet':{'n':'Chispa','g':70},'b':{'nido':2}}))
        A=await c.new_page();A.on('pageerror',lambda e:errs.append(str(e)));await A.goto(U);await A.wait_for_timeout(1300)
        B=await c.new_page();B.on('pageerror',lambda e:errs.append(str(e)));await B.goto(U);await B.wait_for_timeout(1300)
        await openCas(B);await tap(B,'#rpgIn [data-a=casbuy][data-v=c-rojo]','tien');await chk(B,'otra ventana: color rojo',160)
        await A.wait_for_timeout(300);assert 'otra ventana' in await A.locator('#toast').inner_text()
        await A.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await A.wait_for_timeout(1500)   # vuelves a la primera
        await openCas(A);await chk(A,'la primera, al volver',160)
        await tap(A,'#rpgIn [data-a=casfeed][data-v=manz]','drag');await chk(A,'la primera: manzana',155)
        assert (await S(B))['own'].get('c-rojo')==1
        await c.close()
        print('errores:',errs,'mal:',bad);assert not errs and not bad
        await b.close();print('OK uieco')
asyncio.run(main())
