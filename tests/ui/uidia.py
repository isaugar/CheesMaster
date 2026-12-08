# Tu dragón en toda la app: la cara en la cabecera, en desafíos y en Primeros pasos, la celebración al crecer y el saludo del día
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto(U+'?test');await pg.wait_for_timeout(900)
        await J("rpgOn=true;if(!rpg)rpg=rpgNew();rpgSave();cas.pet.g=12;cas.pet.n='Chispa';casSave();render()")
        # 1) la cabecera enseña su cara y el nivel
        r=await pg.evaluate("[!!document.querySelector('#lvPill .pn.ph svg'),document.querySelector('#lvPill').innerText.replace(/\\s+/g,' ').trim()]");print('cabecera:',r);assert r[0] and r[1].startswith('nivel 1')
        await J("cas.pet.g=0;casSave();render()");assert await pg.evaluate("!!document.querySelector('#lvPill .pn.ph svg path')")   # el huevo
        await J("cas.pet.g=12;casSave();render()")
        # 2) desafíos: un fallo y un acierto, con lo que dice
        await J("startReto(false)");await pg.wait_for_timeout(200)
        for _ in range(30):
            if await J("act&&act.st==='ask'"):break
            await pg.wait_for_timeout(150)
        bad=await J("(()=>{const s=act.list[act.i].sol[0];const m=legal().find(m=>sqn(m.f)+sqn(m.t)!==s.slice(0,4));return sqn(m.f)+sqn(m.t)})()")
        await J(f"userMove(uciMove('{bad}'));render()");await pg.wait_for_timeout(300)
        t=await pg.locator('#panel').inner_text();print('fallo:',t[t.find('Chispa'):t.find('Chispa')+70]);assert 'Chispa:' in t
        for _ in range(20):
            if await J("act&&act.st==='ask'&&T===pc"):break
            await pg.wait_for_timeout(150)
        await J("const s=act.list[act.i].sol[act.k*2];userMove(uciMove(s));render()");await pg.wait_for_timeout(1500)
        for _ in range(20):
            if await J("act&&act.st==='ok'"):break
            await J("if(act&&act.st==='ask'&&T===pc){const s=act.list[act.i].sol[act.k*2];userMove(uciMove(s));render()}");await pg.wait_for_timeout(900)
        t=await pg.locator('#panel').inner_text();print('resuelto:',t[t.find('Chispa'):t.find('Chispa')+70]);assert await J("act.st")=='ok' and 'Chispa:' in t
        # 3) Primeros pasos: la instrucción la dice tu dragón
        await J("ppStart(0,0)");await pg.wait_for_timeout(200);assert 'Recoge las estrellas' in await pg.locator('#panel .petq .bub').inner_text()
        # 4) celebración al crecer: al comer, una ventana con su forma nueva; en medio de una partida, espera a que acabe
        await J("cas.hs={0:1,1:1,2:1,3:1,4:1,5:1,6:1,7:1};cas.rk={3:1,7:1,14:1,30:1,60:1,100:1};act=null;tab='play';rpgQuiet=false;cas.m=100;cas.b.nido=1;casSave();loadStart();newGame();render();cancel();applyMove(uciMove('e2e4'));busy=false;render()");await pg.wait_for_timeout(200)   # con una jugada: en partida
        await J("cas.pet.g=55;casSave();prog.t.zz1=1;render()");await pg.wait_for_timeout(300)   # +8: pasa a pequeño en plena partida
        r=await J("[casStage(),cas.cel,!!document.getElementById('petDlg')&&!document.getElementById('petDlg').hidden]");print('en partida:',r);assert r==[2,2,False]
        await J("over='Gana la máquina.';render()");await pg.wait_for_timeout(300)
        t=await pg.locator('#petIn').inner_text();print('celebra:',t[:60]);assert 'Chispa ha crecido' in t and 'pequeño' in t and await J("!cas.cel")
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(150);assert await pg.locator('#petDlg').is_hidden()
        # 5) saludo del día: una vez al día (no en las pruebas: se prueba llamándolo)
        await J("over=null;greetShow()");await pg.wait_for_timeout(200);t=await pg.locator('#petIn').inner_text();print('saludo:',t[:80])
        assert 'Soy Chispa' in t and 'Hoy te propongo' in t and await J("store.get('greet')===today()")
        await pg.click('#petIn [data-pd=plan0]');await pg.wait_for_timeout(300);assert await pg.locator('#petDlg').is_hidden()
        await c.close()
        # 6) sin ?test, el saludo sale al abrir (si el dragón ya ha nacido y hoy no os habéis visto) y no vuelve hasta mañana
        c=await b.new_context(viewport={'width':390,'height':844})
        await c.add_init_script("if(!sessionStorage.y){sessionStorage.y=1;localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1');localStorage.setItem('cm-cas',JSON.stringify({m:0,pet:{n:'Chispa',g:20}}))}")
        pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(U);await pg.wait_for_timeout(1300)
        assert await pg.locator('#petDlg').is_visible() and 'Soy Chispa' in await pg.locator('#petIn').inner_text()
        await pg.click('#petIn [data-pd=ok]');await pg.reload();await pg.wait_for_timeout(1200);assert not await pg.locator('#petDlg').is_visible()
        await c.close()
        print('errores JS:',errs);assert not errs
asyncio.run(main())
