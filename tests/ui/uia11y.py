# Tablero accesible: una sola casilla en el orden de tabulación, flechas para moverse, Intro para jugar y anuncio de la jugada
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("duo=true;store.set('duo',true);newGame();render()");await pg.wait_for_timeout(300)
        n=await pg.evaluate("document.querySelectorAll('#board [data-sq][tabindex=\"0\"]').length");assert n==1
        await pg.focus('#board [data-sq][tabindex="0"]');f=await pg.evaluate("document.activeElement.getAttribute('aria-label')");print('foco inicial:',f);assert f.startswith('e2')
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(150);assert await J("sel")==52
        assert (await pg.evaluate("document.activeElement.getAttribute('aria-label')")).startswith('e2')
        await pg.keyboard.press('ArrowUp');await pg.keyboard.press('ArrowUp');f=await pg.evaluate("document.activeElement.getAttribute('aria-label')");print('tras ↑↑:',f);assert f=='e4'
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(400);r=await J("[moves.length,moves[0]&&uci(moves[0]),$('sr').textContent]");print('jugada:',r);assert r[0]==1 and r[1]=='e2e4' and 'peón a e4' in r[2]
        assert (await pg.evaluate("document.activeElement.getAttribute('aria-label')")).startswith('e4')
        co=await pg.evaluate("[...document.querySelectorAll('#board .co')].every(c=>c.getAttribute('aria-hidden')==='true')");assert co
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
