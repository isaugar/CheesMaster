import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json,random
from playwright.async_api import async_playwright
random.seed(3)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2000)
        await J("document.getElementById('eloR').value=0;document.getElementById('eloR').dispatchEvent(new Event('input'))")
        await pg.click('#bNew');await pg.wait_for_timeout(300)
        n=0
        while n<200:
            if await J("__cm.over()"):break
            if await J("__cm.turn()") and not await J("__cm.busy()"):
                L=await J("__cm.legal()");u=random.choice(L);await J(f"__cm.uci('{u}')");n+=1
            await pg.wait_for_timeout(120)
        print('fin:',await J("__cm.over()"),'jugadas mías',n)
        await pg.wait_for_timeout(300)
        print('guardada:',await J("JSON.stringify({n:__cm.games().length,res:__cm.games()[0].res,rated:__cm.games()[0].rated,d:__cm.games()[0].delta,elo:__cm.coach().elo})"))
        await pg.screenshot(path='c_end.png')
        await pg.click('[data-act="analyze"]')
        for i in range(120):
            await pg.wait_for_timeout(1000)
            if await J("__cm.games()[0].an&&__cm.games()[0].an.done"):break
        print('análisis tras',i+1,'s:',await J("JSON.stringify({acc:__cm.games()[0].an.acc,cls:__cm.games()[0].an.cls.filter(c=>c.side==='w'&&c.th).map(c=>c.c+':'+c.th).slice(0,12),deck:__cm.coach().deck.length})"))
        await pg.screenshot(path='c_review.png',full_page=True)
        # navegar a un error
        await J("(()=>{const c=__cm.games()[0].an.cls;const i=c.findIndex(x=>x.side==='w'&&x.c==='grave');document.querySelector('[data-ply=\"'+(i+1)+'\"]').click()})()")
        await pg.wait_for_timeout(300);print('error seleccionado:',(await pg.text_content('#panel'))[:400])
        await pg.screenshot(path='c_err.png')
        await pg.click('[data-a="coach"]');await pg.wait_for_timeout(300)
        await pg.screenshot(path='c_main.png',full_page=True)
        print('plan:',await J("[...document.querySelectorAll('#coach [data-a=plan] .tt')].map(e=>e.firstChild.textContent).join(' | ')"))
        # repaso
        await pg.click('[data-a="plan"][data-i="0"]') if 'Repasa' in await J("document.querySelector('#coach [data-a=plan] .tt').textContent") else await pg.click('[data-a="plan"][data-i="1"]')
        await pg.wait_for_timeout(400);print('repaso:',(await pg.text_content('#panel'))[:200])
        best=await J("__cm.act().list[0].sol[0]");await J(f"__cm.uci('{best}')");await pg.wait_for_timeout(300)
        print(' resuelto:',(await pg.text_content('#panel'))[:200],'| mazo:',await J("__cm.coach().deck.length"))
        await b.close();print('errs',errs)
asyncio.run(main())
