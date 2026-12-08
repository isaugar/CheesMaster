# Ajedraco: el nombre nuevo, el nacimiento del dragón (nuevo y quien ya usaba la app) y el dragón junto al tablero
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        async def ctx(init=None):
            c=await b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
            if init:await c.add_init_script(init)
            pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));return c,pg
        vis=lambda pg:pg.evaluate("(()=>{const d=document.getElementById('helloDlg');return !!d&&!d.hidden})()")
        st=lambda pg,k:pg.evaluate("k=>JSON.parse(localStorage.getItem('cm-'+k))",k)
        # 1) alguien nuevo: el nombre, el huevo, nace (con «menos movimiento», al tocar), le pone nombre y sigue la pregunta del Elo
        c,pg=await ctx();await pg.goto(U);await pg.wait_for_timeout(1200)
        r=await pg.evaluate("[document.title,document.querySelector('.brand h1').textContent,document.querySelector('.brand .tag').textContent]");print('nombre:',r)
        assert r==['Ajedraco · ajedrez','Ajedraco','Ajedrez con tu dragón']
        assert await vis(pg) and 'un huevo' in await pg.locator('#helloIn').inner_text()
        await pg.click('#helloDlg [data-hello=hatch]');await pg.wait_for_timeout(200)
        t=await pg.locator('#helloIn').inner_text();assert 'Soy tu dragón' in t and 'Cómo me llamas' in t
        assert (await st(pg,'cas'))['pet']['g']>=10
        await pg.fill('#helloNm','Chis');await pg.click('#helloDlg [data-hello=ch-sabio]');await pg.wait_for_timeout(100)   # su carácter: no borra lo escrito
        assert await pg.locator('#helloNm').input_value()=='Chis' and await pg.locator('#helloDlg [data-hello=ch-sabio]').get_attribute('aria-pressed')=='true' and (await st(pg,'cas'))['pet']['ch']=='sabio'
        await pg.fill('#helloNm','Chispa');await pg.locator('#helloNm').press('Enter');await pg.wait_for_timeout(200)
        t=await pg.locator('#helloIn').inner_text();print('pregunta:',t[:70]);assert 'Cuánto sabes' in t and 'Chispa' in t and (await st(pg,'cas'))['pet']['n']=='Chispa'
        await pg.click('#helloDlg [data-hello="1000"]');await pg.wait_for_timeout(300);assert not await vis(pg)
        await pg.reload();await pg.wait_for_timeout(1000);assert not await vis(pg);await c.close()
        # 2) quien ya usaba la app: una vez, «Cheesmaster ahora se llama Ajedraco» y nace su dragón; sin preguntarle el Elo
        c,pg=await ctx("if(!sessionStorage.y){sessionStorage.y=1;localStorage.setItem('cm-hello','1');localStorage.setItem('cm-logros','{}');localStorage.setItem('cm-coach',JSON.stringify({elo:1100,n:9,w:4,d:1,l:4,deck:[]}))}")
        await pg.goto(U);await pg.wait_for_timeout(1200);t=await pg.locator('#helloIn').inner_text();print('antiguo:',t[:60]);assert 'Cheesmaster ahora se llama Ajedraco' in t
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert 'Soy tu dragón' in await pg.locator('#helloIn').inner_text()   # Escape: nace igual
        await pg.click('#helloDlg [data-hello=nm]');await pg.wait_for_timeout(300);assert not await vis(pg)
        r=await st(pg,'coach');assert r['elo']==1100
        await pg.reload();await pg.wait_for_timeout(1000);assert not await vis(pg);await c.close()
        # 3) el dragón junto al tablero: reacciona a capturas (tuyas y suyas), se quita en «Más opciones», tocarlo da un consejo
        c,pg=await ctx();J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto(U+'?test');await pg.wait_for_timeout(900)
        await J("rpgOn=true;if(!rpg)rpg=rpgNew();cas.pet.g=70;cas.pet.n='Chispa';casSave();duo=false;rivOn=false;cfgPc='w';newGame();render()");await pg.wait_for_timeout(200)
        assert await pg.locator('#petMini').is_visible() and await pg.locator('#petSay').is_visible()   # «¡A jugar!»
        for u in ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5c6']:
            await J(f"cancel();applyMove(uciMove('{u}'));busy=false;render()");await pg.wait_for_timeout(40)
        r=await J("[petUI.said,petUI.mood]");print('come:',r);assert 'caballo' in r[0].lower() and r[1]=='happy'
        await J("cancel();applyMove(uciMove('d7c6'));busy=false;render()");await pg.wait_for_timeout(60)
        r=await J("[petUI.said,petUI.mood]");print('le comen:',r);assert 'alfil' in r[0] and r[1]=='sad'
        assert await pg.locator('#petSay').inner_text()==r[0]
        await pg.click('#petMini');await pg.wait_for_timeout(100);assert len(await J("petUI.said"))>8
        await pg.click('#moreBox summary') if not await pg.locator('#petBtn').is_visible() else None
        await pg.click('#petBtn');await pg.wait_for_timeout(100);assert await pg.locator('#petMini').is_hidden() and await pg.locator('#petSay').is_hidden()
        assert 'no' in await pg.locator('#petBtn').inner_text()
        await pg.click('#petBtn');await pg.wait_for_timeout(100);assert await pg.locator('#petMini').is_visible()
        # el rival se sigue llamando en la barra de evaluación
        assert await pg.locator('#eOpp').inner_text()=='Máquina' and await pg.locator('#efill').count()==1
        # 3b) crece con tu ajedrez: temas (+8); si el nido no deja, se guarda y llega al mejorarlo; el récord de Elo también
        await J("cas.pet.g=12;cas.pr=casPts();cas.pend=0;cas.epk=null;casSave();render()")
        await J("prog.t.q1=1;prog.t.q2=1;render()");r=await J("[cas.pet.g,cas.pend]");print('temas:',r);assert r==[28,0]
        await J("for(let i=3;i<10;i++)prog.t['q'+i]=1;render()");r=await J("[cas.pet.g,cas.pend,casStage()]");print('tope del nido:',r);assert r==[59,25,1]   # 28+56: caben 31
        await J("cas.b.nido=1;casSave();render()");r=await J("[cas.pet.g,cas.pend,casStage()]");print('nido nuevo:',r);assert r==[84,0,2]
        await J("coach.elo=1200;render();coach.elo=1240;render()");assert await J("cas.pet.g")==104   # +20 por 40 puntos de récord
        # 3c) cada jefe guarda un tesoro (color o estandarte que no se compra, y monedas); el de un jefe ya vencido llega solo
        m0=await J("cas.m");await J("rpgJefe(2,'w',true);render()");r=await J("[!!cas.own['x-bosq'],cas.m-"+str(m0)+">=80,!!cas.trs[2]]");print('tesoro:',r);assert r==[True,True,True]
        await J("rpg.jefes[3]=today();rpgSave();render()");assert await J("!!cas.own['x-cobre']")
        await J("rpgShow(true,'cas')");await pg.wait_for_timeout(200)
        t=await pg.locator('#rpgIn [data-a=casbuy][data-v=x-hielo]').inner_text();assert 'ico mut' in await pg.locator('#rpgIn [data-a=casbuy][data-v=x-hielo]').inner_html() and 'tesoro' in t
        await pg.click('#rpgIn [data-a=casbuy][data-v=x-hielo]',force=True);await pg.wait_for_timeout(100);t=await pg.locator('#toast').text_content();print('tesoro bloqueado:',t);assert 'vence a su jefe' in t
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(150)
        # 3d) el dragón en la Ruta y en tu plan
        await J("tab='ruta';act=null;render()");await pg.wait_for_timeout(200)
        assert await pg.locator('#rmap .rdrag').count()==1 and 'De viaje con Chispa' in await pg.locator('#rmap').inner_text()
        await J("tab='coach';coachV='hoy';render()");await pg.wait_for_timeout(200);assert 'Chispa: esto es lo que más te ayudará hoy' in await pg.locator('#coach').inner_text()
        # 4) las copias de antes (y las nuevas) se leen
        for app in ['cheesmaster','ajedraco']:
            r=await J(f"bkParse(JSON.stringify({{app:'{app}',v:1,date:'x',data:{{'cm-snd':'true'}}}})).then(o=>!!o).catch(e=>String(e))");assert r is True,(app,r)
        await c.close()
        print('errores JS:',errs);assert not errs
asyncio.run(main())
