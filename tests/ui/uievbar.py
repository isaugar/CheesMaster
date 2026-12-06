# Barra de ventaja: se mueve también contra los niveles «humanos» (≤ 1150), que no dan valoración propia
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("duo=false;rivOn=false;prof=0;cfgPc='w';newGame();render()");await pg.wait_for_timeout(300)
        # posición con una dama de más para las blancas, juegan negras (la máquina)
        await J("cancel();setPos('4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1');evalW=0;applyMove(uciMove('e2e3'));render()")
        await pg.wait_for_timeout(1500);r=await J("[evalW,$('etxt').textContent,$('efill').style.width]");print('barra:',r);assert r[0]>500 and r[1]!='0,0'
        await J("cancel();setPos('4k3/4q3/8/8/8/8/8/4K3 w - - 0 1');evalW=0;applyMove(uciMove('e1d1'));render()")
        await pg.wait_for_timeout(1500);r=await J("[evalW,$('etxt').textContent]");print('barra (pierdes):',r);assert r[0]<-500
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
