# Anticipa: predecir la jugada de la máquina, acierto, fallo, «No lo sé», radar al final y récord
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        # rival de la liga: Pepa (400, nivel humano, rápido) para que la prueba sea ágil
        await pg.click('#segVs [data-vs="2"]');await pg.wait_for_timeout(300)
        await pg.click('#segQ [data-q="2"]');await pg.wait_for_timeout(400)
        a=await J("__cm.ant()");print('modo:',a['on'],'reloj:',a['clk'],'estado:',a['st'] and a['st']['n'])
        assert a['on'] and not a['clk'] and a['st'] is not None
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        async def idle():
            for _ in range(80):
                if not await J('__cm.busy()'):return
                await pg.wait_for_timeout(120)
        async def mv(u):
            await pg.click(f'[data-sq="{sq(u[:2])}"]');await pg.click(f'[data-sq="{sq(u[2:4])}"]');await pg.wait_for_timeout(120)
        await mv('e2e4');a=await J("__cm.ant()");print('tras e4 espera predicción:',a['wait']);assert a['wait']
        st=await pg.locator('#status').inner_text();print('estado:',st);assert 'Anticipa' in st
        await pg.screenshot(path='/tmp/ant_wait.png')
        # predicción: una jugada negra cualquiera (e7e5)
        await mv('e7e5');await idle();a=await J("__cm.ant()");print('juzgado:',a['msg'],'| n',a['st']['n'],'ok',a['st']['ok'])
        assert a['msg'] and a['st']['n']==1 and not a['wait']
        moves=(await pg.locator('#moves').inner_text()).replace('\n',' ');print('jugadas:',moves)
        assert await J("document.querySelectorAll('#moves li span, #moves li button').length")>=2
        # otra jugada y «No lo sé»
        legal=await J("[...document.querySelectorAll('#board [data-sq]')].length")
        await mv('g1f3');a=await J("__cm.ant()")
        if a['wait']:
            await pg.click('[data-a="antskip"]');await idle();a=await J("__cm.ant()");print('sin predicción:',a['msg'],a['st']['n']);assert a['st']['n']==1
        # jugar varias más prediciendo algo (con la primera jugada legal negra que valga)
        for i in range(4):
            if await J("!!document.querySelector('.endb')"):break
            # mi jugada: la primera pieza blanca con destino
            done=False
            for f in range(63,-1,-1):
                lab=await pg.locator(f'[data-sq="{f}"]').get_attribute('aria-label')
                if not lab or 'blanc' not in lab:continue
                await pg.click(f'[data-sq="{f}"]');tg=await J("[...document.querySelectorAll('#board .tg')].map(b=>+b.dataset.sq)")
                if tg:await pg.click(f'[data-sq="{tg[0]}"]');done=True;break
                await pg.click(f'[data-sq="{f}"]')
            await pg.wait_for_timeout(150)
            a=await J("__cm.ant()")
            if a['wait']:
                for f in range(64):
                    lab=await pg.locator(f'[data-sq="{f}"]').get_attribute('aria-label')
                    if not lab or 'negr' not in lab:continue
                    await pg.click(f'[data-sq="{f}"]');tg=await J("[...document.querySelectorAll('#board .tg')].map(b=>+b.dataset.sq)")
                    if tg:await pg.click(f'[data-sq="{tg[0]}"]');break
                    await pg.click(f'[data-sq="{f}"]')
                await idle()
        a=await J("__cm.ant()");print('tras unas jugadas: n',a['st']['n'],'ok',a['st']['ok'],'cats',a['st']['c'])
        assert a['st']['n']>=3
        await pg.screenshot(path='/tmp/ant_mid.png')
        # final: radar y récord (la partida se da por terminada)
        await J("__cm.rivForce('w')");await pg.wait_for_timeout(400)
        a=await J("__cm.ant()");print('final:',a['st'].get('pct'),'récord',a['rec'])
        txt=(await pg.locator('#live').inner_text()).replace('\n',' | ');print('caja:',txt[:300])
        assert 'radar' in txt and a['rec']['n']==1
        await pg.screenshot(path='/tmp/ant_end.png',full_page=True)
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
