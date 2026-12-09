# En el móvil, al acabar un ejercicio, el resultado y sus botones suben en una hoja desde abajo (sin tener que bajar
# hasta el panel); se cierra con la ×, o sola al bajar hasta el panel. En pantallas anchas, no sale.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/?test'
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':760});pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto(U);await pg.wait_for_timeout(900)
        async def wait_st(s):
            for _ in range(60):
                if await J(f"act&&act.st==='{s}'&&!busy"):return
                await pg.wait_for_timeout(120)
        tp=await J("(()=>{for(const L of LEVELS)for(const t of L.temas)if(t.tipo==='ej'&&t.ej&&t.ej.length>2)return[L.n,t.id];return null})()")
        await J(f"resSheetOn=true;startTopic({tp[0]},{tp[1]!r})");await wait_st('ask')
        sheet=pg.locator('#resSheet')
        assert await sheet.is_hidden()   # mientras piensas, nada
        await J("window.scrollTo(0,0)");await J("const e=act.list[act.i];exMove(uciMove(e.sol[act.k*2]))");await wait_st('ok');await pg.wait_for_timeout(300)
        t=await sheet.inner_text();print('hoja:',t[:60].replace('\n',' | '));assert await sheet.is_visible() and ('Correcto' in t or 'Resuelto' in t)
        assert await pg.locator('#resSheet [data-a=next]').count()==1 and await pg.locator('#resSheet [data-a=retry]').count()==1
        assert await pg.evaluate("document.activeElement&&document.activeElement.closest('#resSheet')!==null")   # el foco, en el botón principal
        i0=await J("act.i");await pg.click('#resSheet [data-a=next]');await wait_st('ask');await pg.wait_for_timeout(200)
        assert await J("act.i")==i0+1 and await sheet.is_hidden()
        # la ×: se cierra y no vuelve a salir para ese resultado
        await J("window.scrollTo(0,0)");await J("const e=act.list[act.i];exMove(uciMove(e.sol[act.k*2]))");await wait_st('ok');await pg.wait_for_timeout(300)
        assert await sheet.is_visible();await pg.click('#resSheet [data-a=rsclose]');await pg.wait_for_timeout(150);assert await sheet.is_hidden()
        await J("render()");await pg.wait_for_timeout(150);assert await sheet.is_hidden()
        # «Repetir» desde la hoja
        await J("resSheetX='';window.scrollTo(0,0);render()");await pg.wait_for_timeout(200);assert await sheet.is_visible()
        await pg.click('#resSheet [data-a=retry]');await wait_st('ask');await pg.wait_for_timeout(150);assert await sheet.is_hidden()
        # al bajar hasta el panel, se quita sola
        await J("window.scrollTo(0,0)");await J("const e=act.list[act.i];exMove(uciMove(e.sol[act.k*2]))");await wait_st('ok');await pg.wait_for_timeout(300)
        assert await sheet.is_visible()
        await pg.evaluate("document.querySelector('#panel .resblk').scrollIntoView({block:'center'})");await pg.wait_for_timeout(300);assert await sheet.is_hidden()
        # pantalla ancha: el panel está al lado, sin hoja
        await pg.set_viewport_size({'width':1200,'height':800});await J("resSheetX='';render()");await pg.wait_for_timeout(200);assert await sheet.is_hidden()
        print('errores:',errs);assert not errs
        await b.close();print('OK uirsheet')
asyncio.run(main())
