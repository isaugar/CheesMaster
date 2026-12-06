# Desafíos con otra jugada que también gana: se da por buena y se explica cuál era la del problema
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        L=await J("__cm.puzAlt()");print('desafíos con alternativas:',len(L))
        async def play(u):
            await pg.click(f'[data-sq="{sq(u[:2])}"]');await pg.click(f'[data-sq="{sq(u[2:4])}"]');await pg.wait_for_timeout(500)
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        async def wait_ask():
            for _ in range(40):
                st=await J("__cm.exSt()")
                if st and st['st']=='ask' and not await J('__cm.busy()'):return st
                await pg.wait_for_timeout(150)
        done=0
        for pid,th,n,alt,sol in L:
            await J(f"__cm.retoId({pid})");await wait_ask()
            u=alt.split(' ')[0];await play(u)
            if len(u)==5:await pg.wait_for_timeout(200)
            st=await J("__cm.exSt()");txt=await pg.locator('#panel').inner_text()
            ok=st['st']=='ok' and st['altOk'] and 'también' in txt
            if not ok or done<2:print(pid,th,'alt',u,'→',st, '|', [l for l in txt.split('\n') if 'también' in l][:1])
            assert ok,(pid,st)
            done+=1
        print('alternativas aceptadas:',done)
        # la jugada principal sigue funcionando como siempre en un desafío con alternativas de varias jugadas
        for pid,th,n,alt,sol in [x for x in L if x[2]>1][:3]:
            await J(f"__cm.retoId({pid})");await wait_ask()
            S=sol.split(' ')
            for k in range(0,len(S),2):
                await wait_ask();await play(S[k])
            for _ in range(20):
                st=await J("__cm.exSt()")
                if st['st']=='ok':break
                await pg.wait_for_timeout(150)
            print('solución principal',pid,th,len(S),'jugadas →',st['st'],st['altOk'])
            assert st['st']=='ok' and not st['altOk']
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
