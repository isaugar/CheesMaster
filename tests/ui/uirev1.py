# Revisión 1: piezas comidas en partidas con ventaja, dejar una ronda del torneo a medias (aviso y derrota), torneo abandonado
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':360,'height':780},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(800)
        await J("rivOn=true;store.set('rivOn',true);rivSt.tab='odds';newGame()");await pg.wait_for_timeout(400)
        L=await J("[...document.querySelectorAll('.tray')].map(t=>t.getAttribute('aria-label'))");print('ventaja:',L)
        assert all('aún no han comido' in x for x in L)
        await J("applyMove(uciMove('e2e4'))");assert await J("rivMsg&&rivMsg.k")=='hi'
        # torneo: dejar la ronda a medias
        await J("rivSt.tab='tour';tour=null;tourNew();render();tourPlay()");await pg.wait_for_timeout(1200)
        for i in range(3):
            await J("(()=>{if(T===pc&&!busy)userMove(legal()[0])})()");await pg.wait_for_timeout(1500)
        assert await J("tourHalf()")
        t=await pg.locator('#vsRiv').inner_text();assert 'a medias' in t and 'Jugar la ronda' not in t
        await pg.click('#bNew');await pg.wait_for_timeout(200);assert await J("game.tour")==1 and await J("tour.round")==1
        await pg.click('#bNew');await pg.wait_for_timeout(800);assert await J("tour.round")==2 and await J("tour.p[0].res")==[0]
        # desde otra pestaña
        await J("tourPlay()");await pg.wait_for_timeout(1200)
        for i in range(3):
            await J("(()=>{if(T===pc&&!busy)userMove(legal()[0])})()");await pg.wait_for_timeout(1500)
        await J("saveCur();startAna(null,[],0,'w')");await pg.wait_for_timeout(300)
        assert await J("playFrom(toFenN(),T,'x')")==False and await J("act.type")=='ana'
        await J("playFrom(toFenN(),T,'x')");assert await J("tour.round")==3
        # abandonar el torneo con una ronda en juego: la partida no cuenta para un torneo nuevo
        await J("tourPlay()");await pg.wait_for_timeout(1200)
        await J("(()=>{if(T===pc&&!busy)userMove(legal()[0])})()");await pg.wait_for_timeout(1500)
        await J("tour=null;tourSave();tourNew();render()");await J("__cm.rivForce('w')");await pg.wait_for_timeout(300)
        assert await J("tour.round")==1 and await J("tour.p[0].res")==[] and not await J("game.tourEnd")
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
