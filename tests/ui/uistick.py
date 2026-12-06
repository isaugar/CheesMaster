import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
G2={"id":12,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","e7e5","g1f3","b8c6","f1c4","c6d4","f3e5","d8g5","e5f7","g5g2","h1f1","g2e4","c4e2","d4f3"],"res":"l","aids":False,"exam":0,"rated":True}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',JSON.stringify("+json.dumps([G2])+"))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        await pg.click('#coach [data-a="openg"][data-g="12"]')
        for t in range(200):
            if await J("__cm.act().g.an&&__cm.act().g.an.done"):break
            await pg.wait_for_timeout(200)
        # tocar una jugada de la lista de abajo
        el=pg.locator('#panel [data-ply="6"]');await el.scroll_into_view_if_needed();await el.tap();await pg.wait_for_timeout(500)
        r=await J("(()=>{const f=document.querySelector('.frame').getBoundingClientRect();return {top:Math.round(f.top),bottom:Math.round(f.bottom),scrollY:Math.round(scrollY)}})()")
        print('tablero visible tras tocar la jugada 6 abajo:',r,'| sel',await J("__cm.act().sel"))
        await pg.screenshot(path='/tmp/s1.png')
        # fin de partida en Jugar
        await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(500)
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]')
        await pg.click('.fenbox summary');await pg.fill('#fenIn','k7/8/1K6/8/8/8/8/7R b - - 0 1');await pg.click('[data-a="fenw"]')
        for t in range(80):
            if await J("__cm.turn()") and not await J("__cm.busy()"):break
            await pg.wait_for_timeout(100)
        await J("__cm.uci('h1h8')");await pg.wait_for_timeout(800)
        print('fin:',await J("__cm.over()"),'| botones de jugadas:',await J("document.querySelectorAll('#moves .mvb').length"),'| nota:',await J("!document.getElementById('mvNote').hidden"))
        el=pg.locator('#moves .mvb').first;await el.scroll_into_view_if_needed();await pg.screenshot(path='/tmp/s2.png');await el.tap();await pg.wait_for_timeout(1200)
        print('abre análisis:',await J("JSON.stringify({t:__cm.act()&&__cm.act().type,sel:__cm.act()&&__cm.act().sel,fen:__cm.fen().split(' ')[0]})"))
        await pg.screenshot(path='/tmp/s3.png')
        print('errs',errs);await b.close()
asyncio.run(main())
