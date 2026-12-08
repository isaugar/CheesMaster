# Tu castillo y tu dragón: monedas con la experiencia, cofre del día, construir, dar de comer (con el nido como límite), tienda
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
MV="['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','d2d3','f8c5','c2c3','d7d6']"
async def main():
    async with async_playwright() as p:
        b=await launch(p);c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("rpgOn=true;store.set('rpgOn',true);if(!rpg)rpg=rpgNew();rpgSave();render()")
        toast=lambda:pg.locator('#toast').text_content()
        # 1) la experiencia da monedas (1 por cada 4 XP) y abre el cofre del día (punto en el nivel)
        await J("rpgGain(80,'prueba');render()");await pg.wait_for_timeout(500)
        r=await J("[cas.m,cas.tot,casChestOk(),!!document.querySelector('#lvPill .pdot')]");print('monedas:',r);assert r==[20,20,True,True]
        fx=await pg.evaluate("[...document.querySelectorAll('.xpfx')].map(e=>e.textContent+(e.querySelector('.coin')?'[moneda]':'')).join('|')");print('fx:',fx);assert '+20 [moneda]' in fx
        # 2) el nivel abre la hoja en «Castillo»
        await pg.click('#lvPill');await pg.wait_for_timeout(400);assert await pg.locator('#rpgIn .casview').is_visible()
        assert await J("document.querySelector('#rpgIn [data-a=rpgtab].on').dataset.v")=='cas'
        # 3) cofre: de 15 a 40 monedas, una vez al día
        await pg.click('#rpgIn [data-a=caschest]');await pg.wait_for_timeout(300);m=await J("cas.m");print('cofre:',m);assert 35<=m<=60
        assert await pg.locator('#rpgIn [data-a=caschest]').count()==0 and not await J("casChestOk()") and await pg.locator('#lvPill .pdot').count()==0
        # 4) comer: el huevo nace a los 10; sin nido no pasa de cría; mejorar el nido deja crecer
        await J("cas.m=200;casSave();render()");await pg.click('#rpgIn [data-a=casfeed][data-v=pez]');await pg.wait_for_timeout(200)
        r=await J("[casStage(),cas.m,cas.pet.g]");print('nace:',r,await pg.locator('#rpgIn .castip').text_content());assert r==[1,188,10]
        assert not await J("document.getElementById('casName').disabled")
        await pg.fill('#casName','Chispa');await pg.locator('#casName').press('Tab');await pg.wait_for_timeout(150);assert await J("cas.pet.n")=='Chispa'
        assert 'ico mut' in await pg.locator('#rpgIn [data-a=casfeed][data-v=oro]').inner_html()
        await J("ppP={torre:1,alfil:1,dama:1};render()");g0=await J("cas.pet.g");print('crece con Primeros pasos:',g0);assert g0==25   # 3 lecciones × 5
        await pg.click('#rpgIn [data-a=casfeed][data-v=oro]');await pg.wait_for_timeout(200);t=await toast();print('tope:',t);assert 'nido' in t and await J("cas.pet.g")==g0
        await pg.click('#rpgIn [data-a=casup][data-v=nido]');await pg.wait_for_timeout(200);assert await J("[casLv('nido'),cas.m]")==[1,138]
        await pg.click('#rpgIn [data-a=casfeed][data-v=oro]');await pg.wait_for_timeout(200);r=await J("[casStage(),cas.pet.g,cas.m]");print('crece:',r);assert r==[2,g0+55,78]
        # 5) construir: la torre sube y se ve; sin monedas, te dice cuántas faltan
        await pg.click('#rpgIn [data-a=casup][data-v=torre]');await pg.wait_for_timeout(200);assert await J("casLv('torre')")==1
        assert 'torre nivel 1' in await pg.locator('#rpgIn .casscene').get_attribute('aria-label')
        await J("cas.m=3;casSave();render()");await pg.evaluate("document.querySelector('#rpgIn [data-a=casup][data-v=mur]').scrollIntoView({block:'center'})");await pg.click('#rpgIn [data-a=casup][data-v=mur]',force=True);   # aria-disabled: se puede tocar y te dice cuánto falta
        await pg.wait_for_timeout(200);t=await toast();assert 'Te faltan 37 monedas' in t and await J("casLv('mur')")==0
        # 5b) requisitos: la torre nivel 2 pide 5 partidas; con ellas, se puede
        await J("cas.m=500;casSave();render()");t=await pg.locator('#rpgIn [data-a=casup][data-v=torre]').inner_text();assert 'ico mut' in await pg.locator('#rpgIn [data-a=casup][data-v=torre]').inner_html() and 'juega 5 partidas' in t,t
        await pg.evaluate("document.querySelector('#rpgIn [data-a=casup][data-v=torre]').scrollIntoView({block:'center'})");await pg.click('#rpgIn [data-a=casup][data-v=torre]',force=True);await pg.wait_for_timeout(150);t=await toast();print('requisito:',t);assert 'juega 5 partidas contra la máquina' in t and await J("casLv('torre')")==1
        await J("for(let i=0;i<5;i++)games.unshift({id:'cg'+i,date:today(),pc:'w',res:'l',opp:1000,moves:['e2e4','e7e5']});render()")
        await pg.click('#rpgIn [data-a=casup][data-v=torre]');await pg.wait_for_timeout(150);assert await J("[casLv('torre'),cas.m]")==[2,410]
        # 6) tienda: lo que pide algo, con candado; comprar y ponerse; tocar otra vez lo quita; lo comprado no se paga dos veces
        await J("cas.m=100;casSave();render()");assert 'ico mut' in await pg.locator('#rpgIn [data-a=casbuy][data-v=h-mago]').inner_html()
        await pg.evaluate("document.querySelector('#rpgIn [data-a=casbuy][data-v=h-mago]').scrollIntoView({block:'center'})");await pg.click('#rpgIn [data-a=casbuy][data-v=h-mago]',force=True);await pg.wait_for_timeout(150);assert 'completa 3 temas de la Ruta' in await toast() and not await J("cas.own['h-mago']")
        await J("prog.t.a1=1;prog.t.a2=1;prog.t.a3=1;render()");await pg.wait_for_timeout(200);await J("cas.m=100;casSave();render()")   # (los temas también dan experiencia y monedas)
        await pg.click('#rpgIn [data-a=casbuy][data-v=h-mago]');await pg.wait_for_timeout(200)
        r=await J("[cas.pet.hat,cas.m,!!cas.own['h-mago']]");print('sombrero:',r,await toast());assert r==['h-mago',30,True]
        await pg.click('#rpgIn [data-a=casbuy][data-v=h-mago]');await pg.wait_for_timeout(150);assert await J("[cas.pet.hat,cas.m]")==['',30]
        await pg.evaluate("document.querySelector('#rpgIn [data-a=casbuy][data-v=c-azul]').scrollIntoView({block:'center'})");await pg.click('#rpgIn [data-a=casbuy][data-v=c-azul]',force=True);await pg.wait_for_timeout(150);assert await J("[cas.pet.col,cas.m]")==['c-verde',30] and 'Te faltan 10' in await toast()
        # 7) tocar al dragón: te habla
        await pg.click('#rpgIn [data-a=caspet]');await pg.wait_for_timeout(150);assert len(await pg.locator('#rpgIn .castip').text_content())>5
        # 8) al acabar una partida, las monedas salen junto a la experiencia
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
        await J("duo=false;rivOn=false;cfgPc='w';newGame();cancel();for(const u of "+MV+")applyMove(uciMove(u));busy=false;render()")
        await J("resign()");await pg.wait_for_timeout(400);x=await pg.locator('.endb .xpd').inner_text();print('final:',x);assert 'XP' in x and '+2' in x
        # 9) se guarda
        await pg.reload();await pg.wait_for_timeout(900);r=await J("[cas.pet.n,casLv('nido'),casLv('torre'),cas.own['h-mago']]");print('guardado:',r);assert r==['Chispa',1,2,1]
        print('errores JS:',errs);assert not errs
asyncio.run(main())
