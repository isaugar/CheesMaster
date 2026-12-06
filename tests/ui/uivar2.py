# Variantes nuevas: atómico, pierde-gana y horda (selección, máquina, reglas en el tablero y final de partida)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("duo=false;rivOn=false;store.set('duo',false);store.set('rivOn',false);prof=5;cfgPc='w';newGame();render()");await pg.wait_for_timeout(300)
        await pg.locator('#segVar [data-var="horde"]').scroll_into_view_if_needed();await pg.screenshot(path='/tmp/v2_seg.png')
        for v,vr in [('atom',4),('anti',5),('horde',6)]:
            await pg.click(f'#segVar [data-var="{v}"]');await pg.wait_for_timeout(300)
            r=await J("[VR,game.var,toFen().split(' ')[0]]");print(v,r[:2],r[2][:30]);assert r[0]==vr and r[1]==v
            # tres jugadas contra la máquina
            for i in range(3):
                await J("if(T===pc&&!over&&!busy){const L=legal();userMove(L[Math.floor(L.length/2)])}");await pg.wait_for_timeout(2500)
                st=await J("[moves.length,T,busy,over]");print('  jugadas',st)
            assert await J("moves.length")>=4
        # pierde-gana: captura obligatoria
        await J("cancel();setPos('8/8/8/3p4/4P3/8/8/4k2K w - - 0 1');VR=5;render()");assert await J("legal().map(uci).join()")=='e4d5'
        # atómico: explosión del rey = fin de partida
        await J("cancel();setPos('4k3/3p4/8/8/8/8/8/3QK3 w - - 0 1');VR=4;over=null;applyMove(uciMove('d1d7'));render()");await pg.wait_for_timeout(100)
        r=await J("[over,!!document.querySelector('.sq.boom')]");print('atómico:',r);assert 'Rey explotado' in r[0] and r[1]
        await pg.screenshot(path='/tmp/v2_boom.png')
        # horda: sin peones blancos ganan las negras
        await J("cancel();setPos('4k3/8/8/8/8/8/1q6/P7 b - - 0 1');VR=6;over=null;applyMove(uciMove('b2a1'));render()")
        r=await J("over");print('horda:',r);assert 'Horda aniquilada' in r
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
