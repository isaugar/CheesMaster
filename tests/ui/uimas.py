# Preparar partida: lo esencial a la vista y el resto en «Más opciones» (cerrada por defecto, recuerda cómo la dejas)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("localStorage.removeItem('cm-moreOpen');store.set('moreOpen',false)");await pg.reload();await pg.wait_for_timeout(1200)
        await J("duo=false;rivOn=false;tab='play';newGame();render()");await pg.wait_for_timeout(200)
        # a la vista: rival, nivel, color y reloj; dentro: variante, modo, sonido, FEN, análisis, simultáneas
        for sel in ['#segVs','#eloR','#segCol','#segTc','#moreBox > summary']:assert await pg.locator(sel).is_visible(),sel
        for sel in ['#segVar','#segQ','#sndBtn','.fenbox','#cardPlay [data-a="ana"]','#cardPlay [data-a="sim"]']:assert not await pg.locator(sel).is_visible(),sel
        # lo que tengas activado se ve en el título aunque esté cerrada
        await J("vari='960';snd=false;render()");t=await pg.locator('#moreBox > summary').inner_text();print('resumen:',t);assert 'Chess960' in t and 'sin sonido' in t
        await J("vari='';snd=true;render()");assert (await pg.locator('#moreBox > summary').inner_text()).strip()=='Más opciones'
        # se abre, se usa y se recuerda
        await pg.click('#moreBox > summary');await pg.wait_for_timeout(200);assert await pg.locator('#segVar').is_visible()
        await pg.click('#segVar [data-var="koth"]');await pg.wait_for_timeout(300);assert await J("vari")=='koth'
        await pg.reload();await pg.wait_for_timeout(1200);assert await J("$('moreBox').open")
        await pg.click('#moreBox > summary');await pg.wait_for_timeout(200);await pg.reload();await pg.wait_for_timeout(1200);assert not await J("$('moreBox').open")
        await pg.locator('#cardPlay').screenshot(path='mas.png')
        # Desafíos agrupados por tipo, con descripción y marca
        await J("startReto()");await pg.wait_for_timeout(300)
        r=await J("[...document.querySelectorAll('#cardReto .rgrp')].map(g=>[g.querySelector('.lab').textContent,g.querySelectorAll('.rli').length])");print('grupos:',r)
        assert r==[['Táctica',5],['Visión del tablero',4],['Criterio',4]]
        for a in ['rush','maz','gri','trpl','estl','amz','vb','vis','coord','gmlist','cmb','val','hist']:assert await pg.locator(f'#cardReto .rli[data-a="{a}"] small').count()==1,a
        await pg.click('#cardReto .rli[data-a="amz"]');await pg.wait_for_timeout(300);assert await J("act&&act.type")=='amz'
        # Entrenador: la explicación del Elo, plegada
        await J("act=null;tab='coach';render()");await pg.wait_for_timeout(300)
        d=pg.locator('details.how');assert await d.count()==1 and not await J("document.querySelector('details.how').open")
        assert not await pg.locator('details.how p').is_visible()
        await pg.click('details.how > summary');await pg.wait_for_timeout(200);assert 'Solo cuentan las partidas normales' in await pg.locator('details.how p').inner_text()
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
