# Primera vez: bienvenida con una pregunta (cuánto sabes) que ajusta tu Elo y el nivel; aviso al usar ayudas; orden de Desafíos
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio,json
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        async def fresh(init=None):
            c=await b.new_context(viewport={'width':390,'height':844})
            if init:await c.add_init_script(init)
            pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(U);await pg.wait_for_timeout(1500);return c,pg
        vis=lambda pg:pg.evaluate("(()=>{const d=document.getElementById('helloDlg');return !!d&&!d.hidden})()")
        st=lambda pg,k:pg.evaluate("k=>JSON.parse(localStorage.getItem('cm-'+k))",k)
        lv=lambda pg:pg.evaluate("[document.getElementById('eloN').textContent,document.getElementById('autoBtn').getAttribute('aria-pressed'),document.getElementById('eloR').disabled]")
        # 1) nuevo: sale la bienvenida; «Nunca he jugado» → Elo 400, la máquina a 400 y «Según tu Elo» activado
        c,pg=await fresh();assert await vis(pg)
        await pg.click('#helloDlg [data-hello=hatch]');await pg.click('#helloDlg [data-hello=nm]');await pg.wait_for_timeout(200)
        t=await pg.locator('#helloIn').inner_text();assert 'Cuánto sabes' in t and 'toca una pieza' in t,t
        await pg.click('#helloDlg [data-hello="400"]');await pg.wait_for_timeout(400)
        assert await vis(pg) and 'lo básico' in await pg.locator('#helloIn').inner_text()   # quien nunca ha jugado: ¿Primeros pasos?
        await pg.click('#helloDlg [data-hello="go"]');await pg.wait_for_timeout(300)
        assert not await vis(pg);co=await st(pg,'coach');r=await lv(pg);print('400:',co.get('elo'),co.get('auto'),r)
        assert co['elo']==400 and co['auto'] is True and r==['400','true',True]
        assert 'Tu Elo inicial' not in (await pg.locator('#toast').text_content() or '')   # con la hoja abierta, sin aviso encima de sus botones
        await pg.reload();await pg.wait_for_timeout(1200);assert not await vis(pg)   # solo una vez
        await c.close()
        # 2) «Ahora no» (o Escape): sin Elo, nivel de 800 (no 1500) y no vuelve a salir
        for how in ('btn','esc'):
            c,pg=await fresh();assert await vis(pg)
            await pg.click('#helloDlg [data-hello=hatch]');await pg.click('#helloDlg [data-hello=nm]');await pg.wait_for_timeout(200)
            if how=='btn':await pg.click('#helloDlg [data-hello="0"]')
            else:await pg.keyboard.press('Escape')
            await pg.wait_for_timeout(300);assert not await vis(pg)
            co=await st(pg,'coach');r=await lv(pg);print('ahora no',how,co and co.get('elo'),r);assert (not co or co.get('elo') is None) and r[0]=='800' and r[2] is False
            await pg.reload();await pg.wait_for_timeout(1200);assert not await vis(pg);await c.close()
        # 3) quien ya tiene partidas o Elo no la ve, y su nivel no cambia
        c,pg=await fresh("localStorage.setItem('cm-ajd1','1');localStorage.setItem('cm-coach',JSON.stringify({elo:1300,n:12,w:6,d:1,l:5,auto:false,deck:[]}))")
        assert not await vis(pg);r=await lv(pg);print('veterano:',r);assert r[0]=='1500';await c.close()
        # 4) en Desafíos, los temas van junto al tablero (antes del desafío del día y de los demás entrenamientos)
        c,pg=await fresh("localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1')")
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(600)
        o=await pg.evaluate("(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top;return [y('#cardReto [data-th]'),y('#cardReto [data-a=daily]'),y('#cardReto .rgrp')]})()")
        print('orden desafíos:',o);assert o[0]<o[1]<o[2];await c.close()
        # 5) ayudas en una partida que cuenta: se avisa una vez; con un amigo, no
        c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto(U+'?test');await pg.wait_for_timeout(1000)
        await J("duo=false;rivOn=false;store.set('duo',false);cfgPc='w';newGame();render()");await pg.wait_for_timeout(300)
        await J("cancel();for(const u of ['e2e4','e7e5'])applyMove(uciMove(u));render()");await pg.wait_for_timeout(200)
        await pg.click('#bHint');await pg.wait_for_timeout(250)
        r=await J("[game.aids,$('toast').textContent]");print('ayuda:',r);assert r[0] and 'ya no cuenta para tu Elo' in r[1]
        await J("$('toast').textContent='';cancel();game.duo=true;game.aids=false;aidOn()");assert await J("[game.aids,$('toast').textContent]")==[True,'']
        await c.close()
        print('errores JS:',errs);assert not errs
asyncio.run(main())
