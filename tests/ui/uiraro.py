# Casos raros del dragón, sin el modo de pruebas: vuelve de explorar con la app cerrada (y sube de etapa, y toca el
# saludo del día: una ventana detrás de otra, sin pisarse); de expedición y cambiando quién te acompaña; no se le da de
# comer si no está; y si vuelve en mitad de una partida, espera a que termines
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio,json,time
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
def seed(cas,greet=False):
    g="localStorage.setItem('cm-greet',JSON.stringify((d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())(new Date())));" if greet else ''
    return ("if(!sessionStorage.y){sessionStorage.y=1;localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1');"
            "localStorage.setItem('ajedrez-cfg','{\"pc\":\"w\",\"v\":1}');%slocalStorage.setItem('cm-cas',%s)}")%(g,json.dumps(json.dumps(cas)))
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        async def ctx(cas,greet=False):
            c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script(seed(cas,greet))
            pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(U);await pg.wait_for_timeout(1400);return c,pg
        S=lambda pg:pg.evaluate("JSON.parse(localStorage.getItem('cm-cas'))")
        dlg=lambda pg:pg.evaluate("(()=>{const d=document.getElementById('petDlg');return d&&!d.hidden?d.innerText:''})()")
        toast=lambda pg:pg.locator('#toast').inner_text()
        now=int(time.time()*1000);H=3600e3
        base=lambda **k:dict({'m':100,'tot':100,'pet':{'n':'Chispa','g':170,'col':'c-verde'},'b':{'nido':2},'own':{'c-verde':1,'b-rojo':1},'drs':{'fuego':{'d':'2026-12-1'}},'comp':''},**k)
        # 1) vuelve con la app cerrada, sube de etapa por el camino y hoy aún no te ha saludado: tres ventanas, en orden
        c,pg=await ctx(base(pet={'n':'Chispa','g':355,'col':'c-verde'},b={'nido':3},cel=4,exp={'h':4,'t0':now-5*H,'back':now-H,'lug':'la orilla del lago'}))
        t=await dlg(pg);print('1ª:',t[:40].replace('\n',' '));assert 'Chispa ha vuelto' in t and 'la orilla del lago' in t
        s=await S(pg);assert s['exp'] is None and s['m']>=150
        await pg.click('#petDlg [data-pd=ok]');await pg.wait_for_timeout(500)
        t=await dlg(pg);print('2ª:',t[:40].replace('\n',' '));assert 'ha crecido' in t and 'adulto' in t
        await pg.click('#petDlg [data-pd=ok]');await pg.wait_for_timeout(500)
        t=await dlg(pg);print('3ª:',t[:40].replace('\n',' '));assert 'Soy Chispa' in t
        await pg.click('#petDlg [data-pd]');await pg.wait_for_timeout(500);assert await dlg(pg)=='' and (await S(pg))['cel']==0
        await c.close()
        # 2) de expedición: no saluda, en la cabecera y junto al tablero se ve el mapa, no come; si te acompaña otro, sí está
        c,pg=await ctx(base(exp={'h':8,'t0':now,'back':now+6*H,'lug':'las nubes de la Cumbre'}))
        assert await dlg(pg)==''   # ni saludo ni nada: no está
        head=lambda:pg.evaluate("document.querySelector('.ph').innerHTML")
        assert '#4fa65b' not in await head() and await pg.locator('#petMini .dragon').count()==0
        await pg.click('#petMini');await pg.wait_for_timeout(150);assert 'explorando' in await pg.locator('#petSay').inner_text()
        await pg.click('#lvPill');await pg.wait_for_timeout(350)
        m0=(await S(pg))['m'];await pg.locator('#rpgIn [data-a=casfeed][data-v=manz]').click(force=True);await pg.wait_for_timeout(200)
        assert 'está explorando' in await toast(pg) and (await S(pg))['m']==m0
        assert 'Llamarlo ya' in await pg.locator('#rpgIn').inner_text()
        await pg.click('#rpgIn [data-a=casv][data-v=col]');await pg.wait_for_timeout(150)
        assert 'explorando' in await pg.locator('#rpgIn [data-a=cascomp][data-v=""]').inner_text()
        await pg.click('#rpgIn [data-a=cascomp][data-v=fuego]');await pg.wait_for_timeout(200)
        assert 'Brasa te acompaña' in await toast(pg) and '#d9542f' in await head()
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(250)
        assert await pg.locator('#petMini .dragon').count()==1
        await pg.click('#petMini');await pg.wait_for_timeout(150);assert 'explorando' not in await pg.locator('#petSay').inner_text()
        await pg.click('#segMode [data-m=ruta]');await pg.wait_for_timeout(250);assert await pg.locator('.rdrag').count()==1   # Brasa vuela contigo en el mapa
        await pg.click('#lvPill');await pg.wait_for_timeout(350);await pg.click('#rpgIn [data-a=casv][data-v=col]');await pg.wait_for_timeout(150)
        await pg.click('#rpgIn [data-a=cascomp][data-v=""]');await pg.wait_for_timeout(200)
        assert 'te acompañará cuando vuelva' in await toast(pg) and '#4fa65b' not in await head()
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(250)
        assert await pg.locator('.rdrag').count()==0 and 'De viaje con' not in await pg.locator('#cardRuta,#ruta,main').first.inner_text()
        await pg.click('#lvPill');await pg.wait_for_timeout(350);await pg.click('#rpgIn [data-a=casv][data-v=drag]');await pg.wait_for_timeout(150)
        await pg.click('#rpgIn [data-a=casexpx]');await pg.wait_for_timeout(200)
        s=await S(pg);assert s['exp'] is None and s['m']==m0 and 'antes de tiempo' in await toast(pg) and '#4fa65b' in await head()
        await c.close()
        # 3) vuelve en mitad de una partida: espera a que la dejes (aquí, al ir a otra pestaña)
        c,pg=await ctx(base(exp={'h':1,'t0':now-H,'back':int(time.time()*1000)+3500,'lug':'el valle de los peones'}),greet=True)
        assert await dlg(pg)==''
        await pg.evaluate("document.getElementById('board').scrollIntoView({block:'center'})")
        await pg.click('[data-sq="52"]');await pg.click('[data-sq="36"]');await pg.wait_for_timeout(4500)   # e4 y la máquina contesta
        await pg.click('#petMini');await pg.wait_for_timeout(300)   # algo que repinta
        assert await dlg(pg)=='' and (await S(pg))['exp'] is not None
        await pg.click('#segMode [data-m=ruta]');await pg.wait_for_timeout(400)
        t=await dlg(pg);print('al dejar la partida:',t[:30].replace('\n',' '));assert 'Chispa ha vuelto' in t
        await c.close()
        print('errores:',errs);assert not errs
        await b.close();print('OK uiraro')
asyncio.run(main())
