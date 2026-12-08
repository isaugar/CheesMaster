# Entrenador en pestañas (Hoy, Partidas, Progreso, Datos): qué hay en cada una, que se recuerda y que los atajos llevan a la buena
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import FIX,launch
import asyncio,json
from playwright.async_api import async_playwright
G=open(os.path.join(FIX,'games20.json')).read()
INIT=("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1');localStorage.setItem('cm-coachV',JSON.stringify('hoy'));"
      "localStorage.setItem('cm-games',"+json.dumps(G)+");localStorage.setItem('cm-coach',JSON.stringify({elo:1180,n:20,w:8,d:2,l:10,auto:true,deck:[]}))}")
WANT={'hoy':['Tu Elo','Sesión de 10 minutos','Tu plan','Tus puntos débiles'],'partidas':['Tus partidas','Estadísticas','Explorador de tus aperturas'],
      'progreso':['Tu perfil de jugador','Logros','Tu repertorio de aperturas','Tu resumen'],'datos':['Pasar a otro dispositivo','Copia de seguridad']}
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script(INIT)
        pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("rpgModalClose&&rpgModalClose()")
        hs=lambda:pg.evaluate("[...document.querySelectorAll('#coach > article > h2, #coach > .card > h2')].map(h=>h.textContent.trim())")
        on=lambda:pg.evaluate("(document.querySelector('#segCoach .on')||{}).dataset?.v")
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(400);await J("rpgModalClose&&rpgModalClose()")
        # 1) cada pestaña con lo suyo; «Cómo funciona» (al lado) solo en Hoy en el móvil
        for v,want in WANT.items():
            await pg.click(f'#segCoach [data-v="{v}"]');await pg.wait_for_timeout(300)
            h=await hs();print(v,h);assert await on()==v and [x for x in h if x in sum(WANT.values(),[])]==want,(v,h)
            cc=await pg.locator('#cardCoach').is_visible();assert cc==(v=='hoy'),(v,cc)
        # 1b) tus partidas: las 10 últimas, «Ver todas» y filtros
        await J("gAll=false;render()");await pg.click('#segCoach [data-v="partidas"]');await pg.wait_for_timeout(300)
        cnt=lambda:pg.evaluate("document.querySelectorAll('#coach [data-a=openg]').length")
        n=await J("games.length");r=[await cnt(),await pg.locator('#coach [data-a=gall]').inner_text()];print('lista:',n,r);assert r==[10,f'Ver todas ({n})']
        await pg.click('#coach [data-a=gall]');await pg.wait_for_timeout(200);assert await cnt()==n
        await pg.click('#coach [data-a=gall]');await pg.wait_for_timeout(200);assert await cnt()==10
        for sel,js in [('[data-a=gf][data-k=r][data-v=l]',"games.filter(g=>g.res==='l')"),('[data-a=gf][data-k=c][data-v=b]',"games.filter(g=>g.res==='l'&&g.pc==='b')")]:
            await pg.click('#coach '+sel);await pg.wait_for_timeout(200);want=await J(js+".length");got=await cnt();print(sel,want,got);assert got==min(10,want)
        await pg.click('#coach [data-a=gf][data-k=r][data-v=""]');await pg.click('#coach [data-a=gf][data-k=c].on');await pg.wait_for_timeout(200)
        await pg.click('#coach [data-a=gf][data-k=na]');await pg.wait_for_timeout(200);want=await J("games.filter(g=>!(g.an&&g.an.done)).length");got=await cnt();print('sin analizar:',want,got);assert got==min(10,want)
        if not want:assert 'Ninguna partida' in await pg.locator('#coach').inner_text()
        await pg.click('#coach [data-a=gf][data-k=na]');await pg.wait_for_timeout(200);assert await cnt()==10
        # 2) se recuerda al volver
        await pg.reload();await pg.wait_for_timeout(900);await J("rpgModalClose&&rpgModalClose()")
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(400);assert await on()=='partidas'
        # 3) los atajos llevan a la pestaña buena: revisar una partida → Partidas; «Elige tu Elo» → Hoy; explorador → Partidas
        await J("openReview(games[0]);render()");await pg.wait_for_timeout(300);await pg.click('[data-a="coach"]');await pg.wait_for_timeout(300)
        r=[await on(),(await hs())[0]];print('tras revisar:',r);assert r==['partidas','Tus partidas']
        await J("coachTo('datos');tab='play';act=null;render()")
        await J("const b=document.createElement('button');b.dataset.a='elogo';document.body.appendChild(b);b.click();b.remove()");await pg.wait_for_timeout(300)
        r=[await J("tab"),await on(),await pg.locator('#coach [data-a=eloset]').count()>0];print('elige tu Elo:',r);assert r==['coach','hoy',True]
        await J("coachTo('datos');startExp('w');render()");await pg.wait_for_timeout(300);await pg.click('[data-a="expx"]');await pg.wait_for_timeout(300)
        r=await on();print('tras el explorador:',r);assert r=='partidas'
        await c.close()
        # 4) sin ?test: lo primero que ves es Hoy
        c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script("localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1')")
        pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto('http://127.0.0.1:8805/');await pg.wait_for_timeout(1200)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(500)
        r=await pg.evaluate("[(document.querySelector('#segCoach .on')||{}).dataset?.v,[...document.querySelectorAll('#segCoach button')].map(b=>b.textContent).join('|')]")
        print('nuevo:',r);assert r==['hoy','Hoy|Partidas|Progreso|Datos'];await c.close()
        print('errores JS:',errs);assert not errs
asyncio.run(main())
