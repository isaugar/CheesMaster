import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def solve_line(pg,J):
    for i in range(60):
        if 'completada' in (await pg.text_content('#status')):return True
        if await J("__cm.turn()") and not await J("__cm.busy()"):
            u=await J("__cm.exp()")
            if u:await J(f"__cm.uci('{u}')")
        await pg.wait_for_timeout(500)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test#ruta');await pg.wait_for_timeout(2500)
        for n in (4,5):print(f'nivel {n}:',await J(f"[...document.querySelectorAll('[data-lv=\"{n}\"] .tt')].map(e=>e.firstChild.textContent+' ('+e.querySelector('small').textContent+')').join(' | ')"))
        print('temas «próximamente» que quedan:',await J("document.querySelectorAll('.topic.prox').length"),'| exámenes:',await J("document.querySelectorAll('[data-exam]').length"))
        for lv,tp in [(4,'casillas'),(4,'alfiles'),(4,'columnas'),(5,'espacio'),(5,'prep')]:
            await pg.click('[data-a="ruta"]') if await pg.query_selector('[data-a="ruta"]') else None
            await pg.click(f'[data-lv="{lv}"][data-tp="{tp}"]');await pg.wait_for_timeout(300)
            ok=await solve_line(pg,J);print(f' lección {tp}:',ok,'| hecho:',await J(f"!!__cm.prog().t['{tp}']"))
            if tp=='espacio':
                await pg.click('[data-a="nextline"]');ok=await solve_line(pg,J);print('  2ª lección espacio:',ok,'| hecho:',await J("!!__cm.prog().t['espacio']"))
        await pg.screenshot(path='l4_line.png')
        for lv,tp,n in [(4,'estructuras',1),(5,'profi',2),(5,'transicion',2)]:
            await pg.click('[data-a="ruta"]');await pg.click(f'[data-lv="{lv}"][data-tp="{tp}"]');await pg.wait_for_timeout(300)
            for i in range(n):
                u=await J("__cm.exp()");await J(f"__cm.uci('{u}')");await pg.wait_for_timeout(300)
                st=await J("__cm.act().st");print(f' {tp} ej{i+1}:',u,st)
                if i<n-1:await pg.click('[data-a="next"]');await pg.wait_for_timeout(200)
            print('  hecho:',await J(f"!!__cm.prog().t['{tp}']"))
        # alternativa aceptada en profilaxis 2 (Ad3)
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="5"][data-tp="profi"]');await pg.click('[data-a="next"]') if False else None
        await J("__cm.uci('h2h3')");await pg.wait_for_timeout(200);await pg.click('[data-a="next"]');await pg.wait_for_timeout(200)
        await J("__cm.uci('f1d3')");await pg.wait_for_timeout(200);print(' profilaxis con Ad3:',await J("__cm.act().st"))
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="5"][data-tp="transicion"]');await pg.click('[data-a="next"]') if False else None
        await J("__cm.uci('d1d8')");await pg.wait_for_timeout(200);await pg.click('[data-a="next"]');await pg.wait_for_timeout(200)
        await J("__cm.uci('d8d1')");await pg.wait_for_timeout(200);print(' cambiar torres (mal):',await J("document.querySelector('#panel .warn')?.textContent"))
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="4"][data-tp="lucena"]');await pg.wait_for_timeout(300)
        print('Lucena:',await pg.text_content('#status'));await J("__cm.uci('c1d1')");await pg.wait_for_timeout(2500);print(' tras 1:',await J("__cm.fen()"),await J("__cm.act().st"))
        for n in (4,5):
            await pg.click('[data-a="ruta"]');await pg.click(f'[data-exam="{n}"]');await pg.wait_for_timeout(1300)
            print(f'examen {n}:',await J("JSON.stringify({n:__cm.act().list.length,min:__cm.act().min,r:__cm.act().list.map(e=>e.r)})"))
        await pg.click('[data-a="ruta"]');await pg.wait_for_timeout(300)
        await pg.screenshot(path='l45_map.png',full_page=True)
        await b.close();print('errs',errs)
asyncio.run(main())
