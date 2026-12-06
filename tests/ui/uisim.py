# Simultáneas: tres tableros, cambio automático, rivales que responden, guardar y seguir, final y marcador
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        await pg.click('[data-a="sim"]');await pg.wait_for_timeout(300)
        await pg.click('[data-a="simset"][data-v="suave"]');await pg.click('[data-a="simgo0"]');await pg.wait_for_timeout(400)
        s=await J("__cm.sim()");print('empieza:',s['st'],[x['rid'] for x in s['boards']],'tablero',s['cur'])
        assert s['st']=='run' and len(s['boards'])==3
        async def my_move():
            for f in range(63,-1,-1):
                lab=await pg.locator(f'#board [data-sq="{f}"]').get_attribute('aria-label')
                if not lab or 'blanc' not in lab:continue
                await pg.click(f'#board [data-sq="{f}"]');tg=await J("[...document.querySelectorAll('#board .tg')].map(b=>+b.dataset.sq)")
                if tg:
                    await pg.click(f'#board [data-sq="{tg[0]}"]');return True
                await pg.click(f'#board [data-sq="{f}"]')
            return False
        # tres rondas: en cada tablero que toque, una jugada
        for r in range(9):
            s=await J("__cm.sim()")
            if s['boards'][s['cur']]['st']!='you':
                for _ in range(60):
                    s=await J("__cm.sim()")
                    if any(x['st']=='you' for x in s['boards']):break
                    await pg.wait_for_timeout(150)
                s=await J("__cm.sim()")
                if s['boards'][s['cur']]['st']!='you':
                    i=[k for k,x in enumerate(s['boards']) if x['st']=='you'][0];await pg.click(f'[data-a="simgo"][data-i="{i}"]');await pg.wait_for_timeout(150)
            cur=(await J("__cm.sim()"))['cur'];ok=await my_move();await pg.wait_for_timeout(600)
            s=await J("__cm.sim()")
            if r<3:print(' ronda',r,'moví en',cur,'→ ahora en',s['cur'],[ (x['n'],x['st']) for x in s['boards']])
        for _ in range(60):
            s=await J("__cm.sim()")
            if not s['q'] and not s['busy']:break
            await pg.wait_for_timeout(150)
        s=await J("__cm.sim()");print('tras 9 jugadas:',[(x['n'],x['st']) for x in s['boards']])
        assert all(x['n']>=4 for x in s['boards']),s
        await pg.screenshot(path='/tmp/sim_run.png')
        top=(await pg.locator('#capOp').inner_text()).replace('\n',' ');print('fila de arriba:',top)
        # guardar y seguir
        await pg.reload();await pg.wait_for_timeout(1200)
        s0=await J("__cm.sim()");print('al recargar:',s0 and s0['st'])
        if not s0:await pg.click('[data-a="sim"]');await pg.wait_for_timeout(300)
        assert await pg.locator('[data-a="simres"]').count()==1
        await pg.click('[data-a="simres"]');await pg.wait_for_timeout(500)
        s2=await J("__cm.sim()");print('recuperada:',[(x['n'],x['st']) for x in s2['boards']]);assert [x['n'] for x in s2['boards']]==[x['n'] for x in s['boards']]
        # final
        await J("__cm.simForce(0,'¡Jaque mate! Has ganado.')");await J("__cm.simForce(1,'Tablas por triple repetición.')");await J("__cm.simForce(2,'Jaque mate. Gana la máquina.')")
        await pg.wait_for_timeout(300);s=await J("__cm.sim()");print('final:',s['st'],[x['res'] for x in s['boards']])
        assert s['st']=='done'
        txt=(await pg.locator('#panel').inner_text()).replace('\n',' | ');print('panel:',txt[:220]);assert '+1 =1 −1' in txt and 'Gana Lucía' in txt
        hist=await J("JSON.parse(localStorage.getItem('cm-games')).slice(0,3).map(g=>[g.sim,g.riv,g.res,g.rated])");print('historial:',hist)
        await pg.screenshot(path='/tmp/sim_end.png',full_page=True)
        await pg.click('[data-a="simrev"]');await pg.wait_for_timeout(500)
        print('analizar abre revisión:',await J("document.querySelector('#status').innerText"))
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
