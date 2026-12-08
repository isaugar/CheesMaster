# Una pista por problema: después de usarla, el botón ya no sale en ese problema (sí en el siguiente)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/?test'
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto(U);await pg.wait_for_timeout(900)
        async def wait_ask():
            for _ in range(60):
                if await J("act&&act.st==='ask'&&!busy"):return
                await pg.wait_for_timeout(120)
        st=lambda:J("[act.st,act.k,document.querySelectorAll('#board .sq.hl').length,!!document.querySelector('[data-a=hint]'),!!document.querySelector('[data-a=show]')]")
        # un desafío de varias jugadas
        i=await J("PUZ.findIndex(p=>p.sol.length>=3&&p.th.includes('mate2'))");await J(f"__cm.puz({i})");await wait_ask()
        assert await st()==['ask',0,0,True,True]
        await pg.click('[data-a=hint]');await pg.wait_for_timeout(150);r=await st();print('con pista:',r);assert r==['ask',0,1,False,True]
        await J("const L=legal(),e=act.list[act.i];exMove(L.find(m=>uci(m)!==e.sol[0]));render()");await pg.wait_for_timeout(150)
        r=await st();print('tras fallar:',r);assert r==['ask',0,1,False,True]   # la marca sigue; el botón, no
        await J("const e=act.list[act.i];exMove(uciMove(e.sol[0]))");await pg.wait_for_timeout(900);await wait_ask()
        r=await st();print('2.ª jugada:',r);assert r==['ask',1,0,False,True]
        assert await J("hint===null")
        # el siguiente desafío vuelve a tener pista
        await J("startReto(false)");await wait_ask();assert (await st())[3]
        # y en los ejercicios de la Ruta, «Ver flecha» igual: una vez
        tp=await J("(()=>{for(const L of LEVELS)for(const t of L.temas)if(t.tipo==='ej'&&t.ej&&t.ej.length)return[L.n,t.id];return null})()");print('tema:',tp);await J(f"startTopic({tp[0]},{tp[1]!r})")
        if await J("act&&act.type==='ej'&&act.kind==='tema'"):
            await wait_ask();await pg.click('[data-a=hint]');await pg.wait_for_timeout(150)
            assert await pg.locator('[data-a=hint]').count()==0 and await J("!!hint")
        print('errores:',errs);assert not errs
        await b.close();print('OK uipista')
asyncio.run(main())
