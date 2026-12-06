import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',JSON.stringify([{id:7,date:'2026-11-30',pc:'w',opp:1000,start:null,moves:['e2e4','c7c5','g1f3','d7d6'],res:'l',aids:false,exam:0,rated:false,rep:{ply:3,exp:'c3'}}]))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2000)
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]')
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        await pg.click('#coach [data-a="repch"]');await pg.wait_for_timeout(200)
        for g,i in [('w','w-e4'),('be4','b-e4-ck'),('bd4','b-d4-qgd')]:await pg.click(f'#coach [data-a="repsel"][data-g="{g}"][data-id="{i}"]');await pg.wait_for_timeout(100)
        el=pg.locator('#coach article:has(h2:text("Tu repertorio de aperturas"))');await el.screenshot(path='/tmp/rep1.png')
        await pg.click('#coach [data-a="repok"]');await pg.wait_for_timeout(200)
        print('tarjeta:',await J("document.querySelector('#coach .repr').parentElement.innerText.replace(/\\n/g,' | ').slice(0,300)"))
        print('plan:',await J("[...document.querySelectorAll('#coach [data-a=plan]')].map(e=>e.innerText.split('\\n')[1]).join(' || ')"))
        await pg.click('#coach [data-a="reptrain"]');await pg.wait_for_timeout(300)
        async def ask():
            for t in range(80):
                R=await J("__cm.rep()")
                if R and R['st'] in('ask','ok'):return R
                await pg.wait_for_timeout(60)
        async def play_line(mistake_at=None):
            while True:
                R=await ask()
                if R['st']=='ok':return R
                exp=R['mv'][R['k']]
                if mistake_at is not None and R['k']==mistake_at:
                    L=await J("__cm.legal()");w=[u for u in L if u!=exp][0];await J(f"__cm.uci('{w}')");await pg.wait_for_timeout(150)
                    print('   fallo →',await J("document.querySelector('#panel .warn').textContent"));mistake_at=None
                await J(f"__cm.uci('{exp}')");await pg.wait_for_timeout(80)
        R=await ask();print('1ª línea:',await J("document.querySelector('#panel h2').textContent"),'| aprender:',R['learn'],'| flecha:',await J("!!document.querySelector('#board .arrow, #board svg line, #arrows line, #board path')"))
        await pg.screenshot(path='/tmp/rep2.png')
        R=await play_line();print(' tras verla:',await J("document.querySelector('#panel .okm').textContent"),'|',await J("[...document.querySelectorAll('#panel .ln b')].map(e=>e.textContent).join(' ')"))
        await pg.click('#panel [data-a="repnext"]');await pg.wait_for_timeout(200)
        R=await play_line(mistake_at=2);print(' repetida con un fallo:',await J("document.querySelector('#panel .okm').textContent"),'|',await J("[...document.querySelectorAll('#panel .ln b')].map(e=>e.textContent).join(' ')"))
        await pg.screenshot(path='/tmp/rep3.png')
        await pg.click('#panel [data-a="repnext"]');await pg.wait_for_timeout(200);R=await play_line();await pg.click('#panel [data-a="repnext"]');await pg.wait_for_timeout(200)
        R=await play_line();print(' 2ª línea sin fallos:',await J("document.querySelector('#panel .okm').textContent"),'|',await J("[...document.querySelectorAll('#panel .ln b')].map(e=>e.textContent).join(' ')"))
        print('progreso:',json.dumps(await J("__cm.repProg()")))
        await pg.click('#panel [data-a="coach"]');await pg.wait_for_timeout(300)
        await pg.click('#coach [data-a="replist"]');await pg.wait_for_timeout(200)
        print('lista:',await J("[...document.querySelectorAll('#coach [data-a=repone]')].slice(0,3).map(e=>e.innerText.replace(/\\n/g,' ')).join(' || ')"))
        # partida con blancas: la máquina sigue el repertorio y aviso al salirse
        await pg.click('#segMode [data-m="play"]');await pg.wait_for_timeout(300);await pg.click('#segCol [data-c="w"]');await pg.wait_for_timeout(300)
        print('partida:',json.dumps(await J("__cm.gameRep()")))
        replies={}
        for n in range(6):
            await pg.click('#actPlay >> text=Nueva partida');await pg.wait_for_timeout(200);await J("__cm.uci('e2e4')")
            for t in range(80):
                if await J("__cm.turn()") and not await J("__cm.busy()"):break
                await pg.wait_for_timeout(100)
            r=await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ').trim()");replies[r]=replies.get(r,0)+1
        print('respuestas de la máquina a 1.e4:',replies)
        mv=await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ').trim()")
        L=await J("__cm.legal()");await J("__cm.uci('a2a3')" if 'a2a3' in L else f"__cm.uci('{L[0]}')");await pg.wait_for_timeout(300)
        print('salirse:',await J("document.getElementById('toast').textContent"),'|',json.dumps(await J("__cm.gameRep()")))
        # con negras
        await pg.click('#segCol [data-c="b"]');await pg.wait_for_timeout(200)
        firsts={}
        for n in range(6):
            await pg.click('#actPlay >> text=Nueva partida')
            for t in range(80):
                if await J("__cm.turn()") and not await J("__cm.busy()"):break
                await pg.wait_for_timeout(100)
            r=await J("document.getElementById('moves').innerText.replace(/\\s+/g,' ').trim()");firsts[r]=firsts.get(r,0)+1
        print('primera jugada de la máquina (tú con negras):',firsts)
        # análisis con aviso
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(200);await pg.click('#coach [data-a="openg"][data-g="7"]');await pg.wait_for_timeout(500)
        print('análisis:',await J("(document.querySelector('#panel .warn')||{}).textContent"))
        print('errs',errs);await b.close()
asyncio.run(main())
