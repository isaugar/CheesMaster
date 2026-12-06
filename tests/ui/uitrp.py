# Trampas de apertura: «Ponla» con la línea guiada y el castigo por tu cuenta; «No caigas» con el aviso si caes
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        async def solve(stop,guided=False):
            for _ in range(60):
                st=await J("[act.st,busy,act.k,(act.list[act.i]||{}).guide||0,!!(hint&&hint.trp)]")
                if st[0]=='ask' and not st[1]:
                    if guided and st[2]<st[3]:assert st[4],'falta la flecha de guía'
                    await J("exMove(uciMove(act.list[act.i].sol[act.k*2]))")
                await pg.wait_for_timeout(200)
                if await J(stop):return True
            return False
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("tab='reto';startReto()");await pg.wait_for_timeout(200);await pg.click('[data-a="trpl"]');await pg.wait_for_timeout(300)
        assert await pg.locator('#cardReto .trpr').count()==8;await pg.screenshot(path='/tmp/t_list.png')
        for tid in ['pastor','legal','carokann','blackburne','elefante','englund','lasker','noe']:
            await J(f"startTrp('{tid}','pon')");await pg.wait_for_timeout(900)
            ok=await solve("act.st==='ok'",True);r=await J(f"[act.tries,(trpP['{tid}']||{{}}).p]");print('ponla',tid,ok,r);assert ok and r==[0,2]
        await pg.screenshot(path='/tmp/t_pon.png')
        # no caigas: el error de la víctima avisa
        await J("startTrp('legal','evi')");await pg.wait_for_timeout(300);await J("exMove(uciMove(act.list[act.i].trap))");await pg.wait_for_timeout(200)
        r=await J("[act.tries,act.msg]");print('cae:',r);assert r[0]==1 and 'Has caído' in r[1];await pg.screenshot(path='/tmp/t_evi.png')
        await J("startTrp('pastor','evi')");await pg.wait_for_timeout(300);await J("exMove(uciMove('d8e7'))");await pg.wait_for_timeout(300)
        r=await J("[act.st,(trpP.pastor||{}).n]");print('esquiva:',r);assert r==['ok',2]
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
