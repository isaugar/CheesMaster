# Visión del tablero: los tres modos, aciertos, fallos, resultado y récord
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test#vision');await pg.wait_for_timeout(1500)
        v=await J("__cm.vb()");print('intro:',v['st']);assert v['st']=='intro'
        await pg.screenshot(path='/tmp/vb_intro.png',full_page=True)
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        # 1) piezas en peligro: marca bien las dos primeras, una de más en la tercera
        await pg.click('[data-a="vbgo"]');await pg.wait_for_timeout(400)
        v=await J("__cm.vb()");print('peligro: posiciones',v['n']);assert v['n']==10
        for i in range(10):
            v=await J("__cm.vb()");ans=[a['s'] for a in v['ans']]
            assert 1<=len(ans)<=4
            if i<9:
                for s in ans:await pg.click(f'[data-sq="{s}"]')
            else:
                await pg.click(f'[data-sq="{ans[0]}"]')
            if i==2:
                # una pieza que no está en peligro
                other=await J("(()=>{const a="+str(ans)+";for(const b of document.querySelectorAll('#board [data-sq]')){const s=+b.dataset.sq;if(b.querySelector('svg')&&!a.includes(s)&&!/rey/.test(b.getAttribute('aria-label')))return s}return -1})()")
                await pg.click(f'[data-sq="{other}"]')
            if i==0:await pg.screenshot(path='/tmp/vb_peligro_marcas.png')
            await pg.click('[data-a="vbcheck"]');await pg.wait_for_timeout(150)
            v=await J("__cm.vb()")
            if i in(0,2,9):print(' pos',i+1,'resultado',v['r'])
            if i==0:await pg.screenshot(path='/tmp/vb_peligro_res.png',full_page=True)
            await pg.click('[data-a="vbnext"]' if i<9 else '[data-a="vbend"]');await pg.wait_for_timeout(150)
        v=await J("__cm.vb()");print('fin peligro:',v['pct'],'%',v['ok'],v['miss'],v['bad']);assert v['st']=='done' and v['bad']==1
        await pg.screenshot(path='/tmp/vb_fin.png')
        # 2) jaques: encuentra todos en la primera (se acaba sola), uno mal en la segunda y «No hay más»
        await pg.click('[data-a="vbint"]');await pg.wait_for_timeout(200)
        await pg.click('[data-a="vbm"][data-v="jaques"]');await pg.click('[data-a="vbgo"]');await pg.wait_for_timeout(400)
        v=await J("__cm.vb()");print('jaques:',[a['san'] for a in v['ans']])
        for a in v['ans']:
            await pg.click(f'[data-sq="{a["f"]}"]');await pg.click(f'[data-sq="{a["t"]}"]');await pg.wait_for_timeout(100)
            if await pg.locator('.pbox').count():await pg.click('.pbox [data-pr="q"]')
        v=await J("__cm.vb()");print(' tras encontrarlos:',v['shown'],v['r']);assert v['shown'] and v['r']['ok']==len(v['ans'])
        await pg.screenshot(path='/tmp/vb_jaques.png')
        await pg.click('[data-a="vbnext"]');await pg.wait_for_timeout(200)
        # una jugada que no es jaque
        nj=await J("(()=>{const v=__cm.vb();const k=new Set(v.ans.map(a=>a.k));const L=__cm.legal?__cm.legal():null;return null})()")
        v=await J("__cm.vb()")
        moved=False
        for f in range(64):
            if moved:break
            lab=await pg.locator(f'[data-sq="{f}"]').get_attribute('aria-label')
            await pg.click(f'[data-sq="{f}"]');tg=await J("[...document.querySelectorAll('#board .tg')].map(b=>+b.dataset.sq)")
            for t in tg:
                if f'{f}-{t}' not in [a['k'] for a in v['ans']]:
                    await pg.click(f'[data-sq="{t}"]');moved=True;break
            if not moved:await pg.click(f'[data-sq="{f}"]')
        await pg.wait_for_timeout(100)
        v=await J("__cm.vb()");print(' jugada que no es jaque → fallos',v['wrong']);assert len(v['wrong'])==1
        await pg.click('[data-a="vbcheck"]');v=await J("__cm.vb()");print(' «No hay más»:',v['r']);assert v['r']['miss']==len(v['ans'])
        await pg.screenshot(path='/tmp/vb_jaques_miss.png')
        # 3) capturas: la serie se crea
        await pg.click('[data-a="vbquit"]') if await pg.locator('[data-a="vbquit"]').count() else None
        await pg.goto('http://127.0.0.1:8805/?test&r=2#vision');await pg.wait_for_timeout(1200)
        await pg.click('[data-a="vbm"][data-v="capturas"]');await pg.click('[data-a="vbgo"]');await pg.wait_for_timeout(400)
        v=await J("__cm.vb()");print('capturas:',v['n'],[a['san'] for a in v['ans']]);assert v['n']==10 and all('x' in a['san'] for a in v['ans'])
        rec=await J("JSON.parse(localStorage.getItem('cm-vb'))");print('récords:',rec)
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
