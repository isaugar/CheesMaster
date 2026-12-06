# Torneo de rivales: 8 jugadores, 5 rondas suizas sin repetir rival, colores, resultados simulados, clasificación, trofeo e historial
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
        await pg.click('[data-a="rivtab"][data-v="tour"]');await pg.wait_for_timeout(200)
        await pg.click('[data-a="tournew"]');await pg.wait_for_timeout(200)
        t=await J("__cm.tour()");print('jugadores:',[(x['n'],x['elo']) for x in t['p']]);assert len(t['p'])==8 and len(t['pairs'])==4
        await pg.screenshot(path='/tmp/tour_start.png',full_page=True)
        async def idle():
            for _ in range(100):
                if not await J('__cm.busy()'):return
                await pg.wait_for_timeout(120)
        res=['w','d','l','w','w']
        for r in range(5):
            if r==0:await pg.click('[data-a="tourgo"]')
            else:await pg.click('.endb [data-act="tourgo"]')
            await pg.wait_for_timeout(500);await idle()
            t=await J("__cm.tour()");x=[q for q in t['pairs'] if q['w']==0 or q['b']==0][0];col='w' if x['w']==0 else 'b'
            g=await J("__cm.riv()");print(f'ronda {r+1}: contra',g['game'],'con',col,'| partida de torneo',t['game'])
            assert t['game']==r+1 and g['game']==t['p'][x['b'] if x['w']==0 else x['w']]['id']
            await J(f"__cm.rivForce('{res[r]}')");await pg.wait_for_timeout(400)
            t=await J("__cm.tour()");print('   ',t['te'],'| suma de puntos',sum(q['pts'] for q in t['p']))
            assert sum(q['pts'] for q in t['p'])==4*(r+1)
            eb=(await pg.locator('.endb').inner_text()).replace('\n',' | ')
            assert 'Torneo, ronda' in eb,eb
        t=await J("__cm.tour()");print('final:',t['done'],'puesto',t['place'],'| historial',t['h'])
        assert t['done'] and t['h'][0]['place']==t['place']
        for q in t['p']:assert len(set(q['opp']))==5,('repite rival',q)
        print('mis colores:',t['p'][0]['cols']);assert 2<=t['p'][0]['cols'].count('w')<=3
        await pg.click('.endb [data-act="tourv"]');await pg.wait_for_timeout(400)
        txt=(await pg.locator('#vsRiv').inner_text());print('tarjeta:',txt[:160].replace('\n',' | '))
        assert 'Ptos.' in txt
        await pg.screenshot(path='/tmp/tour_end.png',full_page=True)
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
