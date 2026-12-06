# Liga de rivales: elegir, jugar (nivel humano y Stockfish con estilo), frases, resultado y desbloqueo
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
DARK=len(sys.argv)>2 and sys.argv[2]=='dark'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1,color_scheme='dark' if DARK else 'light')
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        await pg.click('#segVs [data-vs="2"]');await pg.wait_for_timeout(600)
        r=await J("__cm.riv()");print('rivales:',r['on'],r['sel'],r['game'],'| frase:',r['msg'],'| perfil:',{k:r['prof'].get(k) for k in ('elo','sty','sf','h')})
        assert r['on'] and r['game']=='pepa' and r['msg']
        top=await pg.locator('#capOp').inner_text();print('fila de arriba:',top.replace('\n',' '))
        assert 'Pepa' in top
        assert await pg.locator('.rmsg').count()==1
        ev=await pg.locator('#evalrow').inner_text();assert 'Pepa' in ev,ev
        dis=await J("[...document.querySelectorAll('.rlist button')].map(b=>b.disabled?0:1).join('')");print('abiertos:',dis)
        assert dis=='1000000000'
        await pg.screenshot(path='/tmp/riv_start_%d%s.png'%(W,'d' if DARK else ''),full_page=True)
        # partida real contra Pepa (nivel humano): 4 jugadas
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        async def wait_turn():
            for _ in range(80):
                if not await J('__cm.busy()'):return
                await pg.wait_for_timeout(150)
        for u in ['e2e4','g1f3','f1c4','d2d3']:
            await wait_turn()
            L=await J("__cm.legal?__cm.legal():null")
            try:
                await pg.click(f'[data-sq="{sq(u[:2])}"]',timeout=2000);await pg.click(f'[data-sq="{sq(u[2:])}"]',timeout=2000)
            except Exception as e:print('no se pudo',u)
            await pg.wait_for_timeout(300)
        await wait_turn()
        print('jugadas:',await pg.locator('#moves').inner_text().then if False else (await pg.locator('#moves').inner_text()).replace('\n',' '))
        # resultado: victoria → desbloquea a Toni
        await J("__cm.rivForce('w')");await pg.wait_for_timeout(400)
        r=await J("__cm.riv()");print('fin:',r['end'],'| sel:',r['sel'],'| registro:',r['st']['r'])
        assert r['end'] and r['end']['next']=='toni' and r['sel']=='toni'
        eb=await pg.locator('.endb').inner_text();print('cuadro final:',eb.replace('\n',' | '))
        assert 'Pepa' in eb and 'Toni' in eb
        await pg.screenshot(path='/tmp/riv_end_%d%s.png'%(W,'d' if DARK else ''))
        await pg.click('.endb [data-act="new"]');await pg.wait_for_timeout(600)
        r=await J("__cm.riv()");print('nueva partida contra:',r['game']);assert r['game']=='toni'
        # derrota contra Toni: revancha mantiene a Toni
        await J("__cm.rivForce('l')");await pg.wait_for_timeout(300)
        st=(await pg.locator('#status').inner_text());print('estado:',st);assert 'Gana Toni' in st
        await pg.click('.endb [data-act="rivre"]');await pg.wait_for_timeout(500)
        r=await J("__cm.riv()");assert r['game']=='toni'
        # Stockfish con estilo: Marco (1320)
        await J("__cm.rivUnlock(5)");await pg.click('.rlist [data-id="marco"]');await pg.wait_for_timeout(300)
        await pg.click('[data-a="rivgo"]');await pg.wait_for_timeout(800)
        r=await J("__cm.riv()");print('contra:',r['game'],r['prof'])
        assert r['game']=='marco' and r['prof']['sf']
        await J("__cm.flip&&0")
        for u in ['d2d4','g1f3','c1f4','e2e3']:
            await wait_turn()
            try:
                await pg.click(f'[data-sq="{sq(u[:2])}"]',timeout=2000);await pg.click(f'[data-sq="{sq(u[2:])}"]',timeout=2000)
            except Exception as e:print('no se pudo',u)
            await pg.wait_for_timeout(300)
        await wait_turn();await pg.wait_for_timeout(500)
        print('jugadas contra Marco:',(await pg.locator('#moves').inner_text()).replace('\n',' '))
        await pg.screenshot(path='/tmp/riv_marco_%d%s.png'%(W,'d' if DARK else ''))
        hist=await J("JSON.parse(localStorage.getItem('cm-games')||'[]').slice(0,3).map(g=>[g.riv,g.res,g.opp])");print('historial:',hist)
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
