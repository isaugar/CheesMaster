import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
OLD_GAME={"id":1,"date":"2026-11-29","pc":"w","opp":600,"start":None,"moves":["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5"],"res":"d","aids":False,"exam":0,"rated":True}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        # datos de versiones anteriores
        await ctx.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('ajedrez-perfil','2');localStorage.setItem('ajedrez-hechas','{\"0\":1,\"4\":1}');localStorage.setItem('cm-games',JSON.stringify(["+json.dumps(OLD_GAME)+"]));localStorage.setItem('cm-coach',JSON.stringify({elo:650,n:3,w:1,d:1,l:1,auto:false,deck:[]}))}")
        pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        print('perfil migrado (índice antiguo 2 = 1100):',await pg.text_content('#eloN'))
        async def idle():
            for t in range(100):
                if not await J("__cm.busy()"):return
                await pg.wait_for_timeout(60)
        async def click(sq):await pg.click(f'[data-sq="{sq}"]');await pg.wait_for_timeout(120)
        sqi=lambda s:'abcdefgh'.index(s[0])+(8-int(s[1]))*8
        # coronación con el diálogo
        await J("__cm.fenPlay('8/P6k/8/8/8/8/8/K7 w - - 0 1','w')");await pg.wait_for_timeout(300)
        await click(sqi('a7'));await click(sqi('a8'));print('diálogo de coronación:',await J("__cm.state().promo"))
        await pg.click('[data-pr="n"]');await pg.wait_for_timeout(300);print(' coronado a caballo:',await J("__cm.fen().split(' ')[0]"))
        # enroque corto con clics
        await idle();await J("__cm.fenPlay('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1','w')");await pg.wait_for_timeout(300)
        await click(sqi('e1'));await click(sqi('g1'));await pg.wait_for_timeout(300);print('enroque:',await J("__cm.fen().split(' ')[0].split('/')[7]"))
        # captura al paso
        await idle();await J("__cm.fenPlay('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','w')");await pg.wait_for_timeout(300)
        await click(sqi('e5'));await click(sqi('d6'));await pg.wait_for_timeout(300);print('al paso:',await J("__cm.fen().split(' ')[0]"))
        # Catador con negras
        await idle();await pg.click('#segQ [data-q="1"]');await pg.wait_for_timeout(300);await pg.click('#segCol [data-c="b"]')
        for t in range(100):
            if await J("__cm.turn()") and not await J("__cm.busy()"):break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(900);L=await J("__cm.legal()");u='e7e5' if 'e7e5' in L else L[0];await J(f"__cm.uci('{u}')")
        for t in range(40):
            if await J("!!document.querySelector('.mk')"):break
            await pg.wait_for_timeout(60)
        print('Catador con negras:',await J("document.querySelector('.mk')?.textContent"),'|',(await pg.text_content('#live'))[-60:].strip())
        # Entrenador con partida antigua sin análisis
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(400)
        print('Entrenador:',(await pg.text_content('#coach'))[:120].replace('\n',' '))
        await pg.click('#coach [data-a="openg"]');
        for t in range(60):
            if await J("!!(__cm.games().find(g=>g.id===1)||{}).an?.done"):break
            await pg.wait_for_timeout(250)
        print(' análisis de la partida antigua:',await J("JSON.stringify((__cm.games().find(g=>g.id===1)||{}).an?.acc)"))
        # lecciones antiguas migradas
        await pg.click('#segMode [data-m="ruta"]');await pg.wait_for_timeout(300)
        await pg.click('[data-lv="1"][data-tp="rapidos"]');await pg.wait_for_timeout(300)
        print('lección antigua marcada como hecha:',await J("[...document.querySelectorAll('#panel .lbtn small')].map(e=>e.textContent).join(',')"))
        # pantallas en oscuro
        await pg.emulate_media(color_scheme='dark')
        for t in ['play','ruta','reto','coach']:
            await pg.click(f'#segMode [data-m="{t}"]');await pg.wait_for_timeout(500);await pg.screenshot(path=f'dk_{t}.png',full_page=False)
        await b.close();print('errs',errs[:5])
asyncio.run(main())
