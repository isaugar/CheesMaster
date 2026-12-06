# Reescribe la historia: lista, posición del momento clave, Stockfish con la fuerza elegida, final con lo que pasó de verdad y mejor resultado
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test#historia');await pg.wait_for_timeout(1500)
        h=await J("__cm.hist()");print('vista:',h['act']);assert h['act']=='hist'
        n=await J("document.querySelectorAll('.hcard').length");print('partidas:',n);assert n==12
        await pg.screenshot(path='/tmp/hist_list.png',full_page=True)
        await pg.click('[data-a="histlv"][data-v="1600"]');await pg.wait_for_timeout(100)
        await pg.click('[data-a="histgo"][data-id="torre"]');await pg.wait_for_timeout(600)
        h=await J("__cm.hist()");print('partida:',h['game'],h['riv'],'| juego con',h['pc'],'|',h['fen'],'|',h['prof'])
        assert h['game']=='torre' and h['pc']=='b' and h['riv']=='h:torre:1600' and h['prof']['elo']==1600
        st=await pg.locator('#capOp').inner_text();print('fila de arriba:',st.replace('\n',' '));assert 'Carlos Torre' in st
        # en la partida real Lasker jugó 24...Db5: hagamos otra jugada y que responda
        async def idle():
            for _ in range(100):
                if not await J('__cm.busy()'):return
                await pg.wait_for_timeout(120)
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        done=False
        for f in range(64):
            lab=await pg.locator(f'[data-sq="{f}"]').get_attribute('aria-label')
            if not lab or 'negr' not in lab:continue
            await pg.click(f'[data-sq="{f}"]');tg=await J("[...document.querySelectorAll('#board .tg')].map(b=>+b.dataset.sq)")
            if tg:await pg.click(f'[data-sq="{tg[0]}"]');done=True;break
            await pg.click(f'[data-sq="{f}"]')
        await idle();n=await J("document.querySelectorAll('#moves li span, #moves li button').length");print('jugadas tras responder:',n);assert n>=2
        await J("__cm.rivForce('d')");await pg.wait_for_timeout(400)
        h=await J("__cm.hist()");print('final:',h['he'],'| mejores:',h['best'])
        assert h['he'] and h['he']['real']=='Db5' and h['best']['torre']=='d'
        eb=(await pg.locator('.endb').inner_text()).replace('\n',' | ');print('cuadro:',eb);assert 'Db5' in eb and 'Repetir' in eb
        await pg.screenshot(path='/tmp/hist_end.png')
        await pg.click('.endb [data-act="replaypos"]');await pg.wait_for_timeout(500)
        h=await J("__cm.hist()");assert h['game']=='torre' and not h['he']
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
