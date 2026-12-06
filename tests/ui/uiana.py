import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<500 else 860},device_scale_factor=2 if W<500 else 1)
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',JSON.stringify([{id:7,date:'2026-11-30',pc:'b',opp:1320,start:null,moves:['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','f3g5','d7d5'],res:'w',aids:false,exam:0,rated:true}]))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        for t in range(100):
            if await J("__cm.sf&&__cm.sf()==='ready'||window.__sfReady"):break
            await pg.wait_for_timeout(100)
        await pg.click('#cardPlay [data-a="ana"]');await pg.wait_for_timeout(200)
        print('abre:',await J("__cm.ana()"),await J("location.hash"),'cardPlay oculto:',await J("document.querySelector('#cardPlay').hidden"))
        async def lines(n=3,d=0):
            for t in range(120):
                A=await J("__cm.ana()")
                if A['lines'] and len(A['lines'])>=1 and A['d']>=d:return A
                await pg.wait_for_timeout(100)
            return A
        A=await lines();print('líneas iniciales:',A['lines'],'prof',A['d'])
        await pg.wait_for_timeout(4500);A=await J("__cm.ana()");print('tras profundizar:',A['d'],len(A['lines']))
        await pg.screenshot(path=f'/tmp/ana_{W}.png',full_page=True)
        await J("__cm.uci('e2e4')");await J("__cm.uci('e7e5')");A=await lines();print('2 jugadas:',A['cur'],A['line'],A['lines'][0])
        await pg.click('#panel [data-a="anaprev"]');A=await J("__cm.ana()");print('atrás:',A['cur'],A['fen'])
        await J("__cm.uci('d7d5')");A=await J("__cm.ana()");print('variante:',A['line'])
        A=await lines();await pg.click('#panel [data-a="analine"][data-i="0"]');A=await J("__cm.ana()");print('jugar línea 1:',A['line'])
        await pg.click('#panel [data-a="anap"][data-p="0"]');print('tocar jugada 1:',(await J("__cm.ana()"))['cur'])
        await pg.keyboard.press('ArrowRight');print('flecha derecha:',(await J("__cm.ana()"))['cur'])
        await pg.evaluate("document.querySelector('#panel details.tech').open||document.querySelector('#panel summary[data-a=anaset]').click()");await pg.wait_for_timeout(50);await pg.wait_for_timeout(100)
        await pg.fill('#anaIn','1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 {comentario} 4. Ba4');await pg.click('#panel [data-a="anaload"]');A=await J("__cm.ana()");print('PGN:',A['cur'],A['fen'])
        await pg.evaluate("document.querySelector('#panel details.tech').open||document.querySelector('#panel summary[data-a=anaset]').click()");await pg.wait_for_timeout(50);await pg.fill('#anaIn','rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');await pg.click('#panel [data-a="anaload"]')
        print('mate:',await J("document.querySelector('#status').innerText"))
        await pg.evaluate("document.querySelector('#panel details.tech').open||document.querySelector('#panel summary[data-a=anaset]').click()");await pg.wait_for_timeout(50);await pg.fill('#anaIn','esto no es nada');await pg.click('#panel [data-a="anaload"]');print('error:',(await J("__cm.ana()"))['err'])
        await pg.fill('#anaIn','8/8/8/8/8/8/8/8 w - - 0 1');await pg.click('#panel [data-a="anaload"]');print('fen mal:',(await J("__cm.ana()"))['err'])
        await pg.fill('#anaIn','r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3');await pg.click('#panel [data-a="anaload"]');A=await J("__cm.ana()");print('FEN:',A['cur'],A['n'],A['fen'])
        await pg.click('#panel [data-a="anaeng"]');await pg.wait_for_timeout(600);A=await J("__cm.ana()");print('motor apagado:',A['lines'],await J("document.querySelectorAll('#board .arrow, #board svg line').length"))
        await pg.click('#panel [data-a="anaeng"]');A=await lines()
        await pg.click('#panel [data-a="anaflip"]');print('girar:',(await J("__cm.ana()"))['pc'])
        await pg.click('#panel [data-a="anaplay"]');await pg.wait_for_timeout(300);print('jugar desde aquí:',await J("__cm.ana()"),await J("document.querySelector('#status').innerText"))
        await pg.click('#cardPlay [data-a="ana"]');await pg.wait_for_timeout(200);await pg.click('#panel [data-a="anaback"]');await pg.wait_for_timeout(300)
        print('volver:',await J("__cm.ana()"),await J("location.hash"))
        # desde la revisión de una partida
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(200)
        await pg.click('#coach [data-a="openg"][data-g="7"]');await pg.wait_for_timeout(300)
        await J("__cm.act&&0");await pg.keyboard.press('ArrowLeft');await pg.keyboard.press('ArrowLeft')
        await pg.click('#panel [data-a="rvana"]');await pg.wait_for_timeout(200);A=await J("__cm.ana()");print('desde revisión:',A['cur'],A['n'],A['pc'])
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
