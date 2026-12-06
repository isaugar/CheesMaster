# Partidas con ventaja: posición sin piezas de la máquina, Stockfish sin límite, desbloqueo, no cuenta para el Elo, con negras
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
        await pg.click('#segVs [data-vs="2"]');await pg.wait_for_timeout(300)
        await pg.click('[data-a="rivtab"][data-v="odds"]');await pg.wait_for_timeout(300)
        o=await J("__cm.odds()");print('elegida:',o['sel']);assert o['sel']=='odds:qr'
        dis=await J("[...document.querySelectorAll('.olist button')].map(b=>b.disabled?0:1).join('')");print('abiertas:',dis);assert dis=='100000'
        await pg.screenshot(path='/tmp/odds_card.png',full_page=True)
        await pg.click('[data-a="rivgo"]');await pg.wait_for_timeout(500)
        o=await J("__cm.odds()");print('partida:',o['riv'],o['odds'],o['fen'],o['prof'])
        assert o['fen']=='1nb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1' and o['prof']['sf'] and o['prof']['elo']==3190
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        await pg.click(f'[data-sq="{sq("e2")}"]');await pg.click(f'[data-sq="{sq("e4")}"]')
        for _ in range(80):
            if not await J('__cm.busy()'):break
            await pg.wait_for_timeout(150)
        n=await J("document.querySelectorAll('#moves li span, #moves li button').length");print('jugadas:',n);assert n>=2
        caps=await J("__cm.caps()");print('material:',caps['me'][:12])
        await pg.screenshot(path='/tmp/odds_play.png')
        await J("__cm.rivForce('w')");await pg.wait_for_timeout(400)
        o=await J("__cm.odds()");r=await J("__cm.riv()");print('fin:',r['end'],'| siguiente:',o['sel'],o['st'])
        assert r['end']['next']=='odds:q' and o['sel']=='odds:q'
        eb=(await pg.locator('.endb').inner_text()).replace('\n',' | ');print('cuadro:',eb);assert 'ventaja' in eb and 'Sin dama' in eb
        hist=await J("JSON.parse(localStorage.getItem('cm-games'))[0]");print('historial:',hist.get('rivN'),hist.get('rated'),hist.get('odds'),hist.get('start'))
        assert hist['rated'] is False and hist['odds']=='qr'
        # siguiente reto con negras: a la máquina (blancas) le falta la dama
        await pg.click('#segCol [data-c="b"]');await pg.wait_for_timeout(300)
        await pg.click('.endb [data-act="new"]') if await pg.locator('.endb [data-act="new"]').count() else await pg.click('[data-a="rivgo"]')
        await pg.wait_for_timeout(600)
        o=await J("__cm.odds()");print('con negras:',o['odds'],o['fen']);assert o['odds']=='q' and o['fen'].startswith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w')
        for _ in range(80):
            if not await J('__cm.busy()'):break
            await pg.wait_for_timeout(150)
        n=await J("document.querySelectorAll('#moves li span, #moves li button').length");print('la máquina abre:',n);assert n>=1
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
