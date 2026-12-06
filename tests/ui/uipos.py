import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
GAME={"id":5,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","e7e5","g1f3","b8c6","f1c4","g8f6","f3g5","d7d5","e4d5","f6d5"],"res":"l","aids":False,"exam":0,"rated":True}
DECK=[{"fen":"r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6","best":"g5f7","acc":["g5f7","d2d4"],"th":"tactica","played":"Cc3","g":5}]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',JSON.stringify(["+json.dumps(GAME)+"]));localStorage.setItem('cm-coach',JSON.stringify({elo:900,n:6,w:3,d:1,l:2,auto:false,deck:"+json.dumps(DECK)+"}))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(200)
        async def wait_turn():
            for t in range(150):
                if await J("__cm.over()"):return False
                if await J("__cm.turn()") and not await J("__cm.busy()"):return True
                await pg.wait_for_timeout(100)
        # 1) desde un desafío
        await J("__cm.puz(__cm.x(\"PUZ.findIndex(p=>!p.th.some(t=>/mate/.test(t))&&p.sol.length===1)\"))");
        for t in range(40):
            if await J("__cm.act().st")=='ask':break
            await pg.wait_for_timeout(60)
        sol=await J("__cm.act().list[0].sol")
        for k in range(0,len(sol),2):
            for t in range(60):
                if await J("__cm.turn()") and not await J("__cm.busy()"):break
                await pg.wait_for_timeout(60)
            await J(f"__cm.uci('{sol[k]}')")
        await pg.wait_for_timeout(400);fen0=await J("__cm.fen()")
        await pg.click('#panel [data-a="fromhere"]');await pg.wait_for_timeout(300)
        print('desde desafío:',await pg.text_content('#status'),'| misma posición:',(await J("__cm.fen()")).split(' ')[0]==fen0.split(' ')[0])
        await wait_turn();print(' la máquina ha respondido:',await pg.text_content('#moves'))
        # 2) FEN incorrecto y correcto con negras
        await pg.click('.fenbox summary');await pg.fill('#fenIn','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBN w');await pg.click('[data-a="fenw"]');await pg.wait_for_timeout(200)
        print('FEN malo:',await pg.text_content('#fenErr'))
        await pg.fill('#fenIn','6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1');await pg.click('[data-a="fenb"]');await pg.wait_for_timeout(300)
        print('FEN con negras:',await pg.text_content('#status'),'| tablero girado:',await J("document.querySelector('#board [data-sq]').dataset.sq==='63'"))
        # 3) mate rápido para ver «Repetir posición»: blancas dan mate del pasillo
        await pg.fill('#fenIn','6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1');await pg.click('[data-a="fenb"]');await pg.wait_for_timeout(3000)
        print('fin de la práctica:',await J("__cm.over()"),'| botón repetir:',await J("!!document.querySelector('[data-act=\"replaypos\"]')"))
        await pg.click('[data-act="replaypos"]');await pg.wait_for_timeout(300);print(' repetida:',await J("__cm.fen().split(' ')[0]"))
        await wait_turn()
        # 4) registro sin Elo: Kb8 forzada y Th8 mate
        await pg.fill('#fenIn','k7/8/1K6/8/8/8/8/7R b - - 0 1');await pg.click('[data-a="fenw"]');await wait_turn();await J("__cm.uci('h1h8')");await pg.wait_for_timeout(800)
        print('fin:',await J("__cm.over()"))
        print('partida guardada:',await J("JSON.stringify({from:__cm.games()[0].from,rated:__cm.games()[0].rated,elo:__cm.coach().elo})"))
        # 5) análisis: jugar desde aquí
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        print('plan:',await J("[...document.querySelectorAll('#coach [data-a=plan] .tt')].map(e=>e.firstChild.textContent).join(' | ')"))
        await pg.click('#coach [data-a="plan"]:has-text("último error")');await pg.wait_for_timeout(500);print('desde el último error:',await pg.text_content('#status'),'|',await J("__cm.fen().split(' ')[0]"))
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        await pg.click('#coach [data-a="openg"][data-g="5"]');await pg.wait_for_timeout(500)
        await pg.click('#panel [data-ply="6"]');await pg.wait_for_timeout(300)
        await pg.click('#panel [data-a="rvplay"]');await pg.wait_for_timeout(400);print('desde el análisis:',await pg.text_content('#status'),'|',await J("__cm.fen().split(' ')[0]"))
        await b.close();print('errs',errs)
asyncio.run(main())
