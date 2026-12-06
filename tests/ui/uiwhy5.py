import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
G1={"id":11,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","d7d5","d1g4","c8g4","g1f3","g4f3","g2f3","d5e4","f3e4","d8d4"],"res":"l","aids":False,"exam":0,"rated":True}
G2={"id":12,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","e7e5","g1f3","b8c6","f1c4","c6d4","f3e5","d8g5","e5f7","g5g2","h1f1","g2e4","c4e2","d4f3"],"res":"l","aids":False,"exam":0,"rated":True}
G3={"id":13,"date":"2026-11-30","pc":"b","opp":1000,"start":None,"moves":["e2e4","e7e5","d1h5","b8c6","f1c4","g8f6","h5f7"],"res":"l","aids":False,"exam":0,"rated":True}
G4={"id":14,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","e7e5","g1f3","d7d6","b1c3","c8g4","f1c4","g7g6","h2h3","g4f3","d1f3","g8f6","d2d3","b8c6"],"res":"d","aids":False,"exam":0,"rated":True}
GIDS=(11,12,15)
G5={"id":15,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","e7e5","g1f3","d8g5","h2h3","g5g6","b1c3","b8c6","f1c4","g8f6"],"res":"d","aids":False,"exam":0,"rated":True}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',JSON.stringify("+json.dumps([G1,G2,G3,G4,G5])+"))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        print('motor:',await J("document.getElementById('engNote').textContent"))
        for gid in GIDS:
            await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
            await pg.click(f'#coach [data-a="openg"][data-g="{gid}"]')
            for t in range(200):
                if await J("__cm.act()&&__cm.act().g&&__cm.act().g.an&&__cm.act().g.an.done"):break
                await pg.wait_for_timeout(200)
            cls=await J("__cm.act().g.an.cls.map((c,i)=>c.side===__cm.act().g.pc&&c.c?i+1+':'+c.c:'').filter(Boolean)")
            print(f'== partida {gid}: jugadas malas',cls)
            for item in cls:
                ply=int(item.split(':')[0])
                if 'mejor' in item: continue
                await pg.click(f'#panel [data-ply="{ply}"]');await pg.wait_for_timeout(250)
                print('  ',item,'→',await J("(document.querySelector('#panel .why')||{innerText:'(sin explicación)'}).innerText.replace(/\\n/g,' ⏎ ')"))
        # animación en la partida 11, jugada 3 (Dg4??)
        await pg.click('#panel [data-a="coach"]');await pg.wait_for_timeout(300)
        await pg.click('#coach [data-a="openg"][data-g="12"]');await pg.wait_for_timeout(800)
        await pg.click('#panel [data-ply="9"]');await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/w1.png')
        await pg.click('#panel [data-a="why"]');await pg.wait_for_timeout(2600)
        print('animación k=',await J("__cm.act().why&&__cm.act().why.k"),'| tablero:',await J("__cm.fen().split(' ')[0]"))
        await pg.wait_for_timeout(3000);print('final k=',await J("__cm.act().why&&__cm.act().why.k"),'/',await J("__cm.act().why&&__cm.act().why.mv.length"),'| over-like fen:',await J("__cm.fen().split(' ')[0]"))
        await pg.screenshot(path='/tmp/w2.png')
        await pg.click('#panel [data-a="coach"]');await pg.wait_for_timeout(300);await pg.click('#coach [data-a="openg"][data-g="15"]');await pg.wait_for_timeout(800)
        await pg.click('#panel [data-ply="5"]');await pg.wait_for_timeout(300);await pg.click('#panel [data-a="why"]');await pg.wait_for_timeout(1000)
        print('línea buena: k=',await J("__cm.act().why.k"),'| fen:',await J("__cm.fen().split(' ')[0]"));await pg.screenshot(path='/tmp/w3.png')
        await pg.click('#panel [data-a="whyx"]');await pg.click('#panel [data-a="coach"]');await pg.wait_for_timeout(300);await pg.click('#coach [data-a="openg"][data-g="12"]');await pg.wait_for_timeout(800);await pg.click('#panel [data-ply="9"]');await pg.wait_for_timeout(300);await pg.click('#panel [data-a="why"]');await pg.wait_for_timeout(600)
        await pg.click('#panel [data-a="whyp"]');await pg.wait_for_timeout(200);print('atrás k=',await J("__cm.act().why.k"))
        await pg.click('#panel [data-a="whyx"]');await pg.wait_for_timeout(200);print('volver: why=',await J("__cm.act().why"),'| fen:',await J("__cm.fen().split(' ')[0]"))
        await pg.click('#panel [data-a="why"]');await pg.wait_for_timeout(500);await pg.click('#panel [data-a="rvn"]');await pg.wait_for_timeout(1500);print('navegar corta la animación:',await J("__cm.act().why"),await J("__cm.act().sel"))
        print('errs',errs);await b.close()
asyncio.run(main())
