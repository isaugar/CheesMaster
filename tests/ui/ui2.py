import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8805/?test#ruta');await pg.wait_for_timeout(2500)
        J=lambda s:pg.evaluate(s)
        # Ahogado (mates1, ejercicio 3)
        await pg.click('[data-lv="1"][data-tp="mates1"]');await pg.wait_for_timeout(200)
        await J("__cm.uci('a2a8')");await pg.wait_for_timeout(200);await pg.click('[data-a="next"]')
        await J("__cm.uci('a1a8')");await pg.wait_for_timeout(200);await pg.click('[data-a="next"]')
        await J("__cm.uci('g1g6')");await pg.wait_for_timeout(200)
        print('ahogado:',await J("document.querySelector('#panel .warn')?.textContent"))
        await J("__cm.uci('g1h1')");await pg.wait_for_timeout(200)
        print(' mate alternativo aceptado:',await J("__cm.act().st"))
        # mate en 2 con respuesta del rival
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="2"][data-tp="mates2"]');await pg.wait_for_timeout(200)
        await J("__cm.uci('d2d8')");await pg.wait_for_timeout(1000);print(' mate2 tras respuesta:',await J("__cm.fen()"))
        await J("__cm.uci('d1d8')");await pg.wait_for_timeout(200);print(' mate2 estado:',await J("__cm.act().st"))
        # alternativa en escalera: b1b7 en vez de a2a7
        await pg.click('[data-a="next"]');await J("__cm.uci('b1b7')");await pg.wait_for_timeout(1500)
        print(' escalera alt, fen:',await J("__cm.fen()"),await J("__cm.act().alt"))
        await J("__cm.uci('a2a8')");await pg.wait_for_timeout(200);print(' escalera estado:',await J("__cm.act().st"))
        # Práctica dama
        await pg.click('[data-a="ruta"]');await pg.click('[data-lv="1"][data-tp="kq"]');await pg.wait_for_timeout(300)
        await J("__cm.uci('d1d4')");await pg.wait_for_timeout(2500);print('práctica:',await J("__cm.fen()"),await J("__cm.act().n"))
        await pg.screenshot(path='s_prac.png')
        # Desafíos
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(1500)
        a=await J("JSON.stringify({st:__cm.act().st,sol:__cm.act().list[0].sol,r:__cm.act().puz.r,th:__cm.act().puz.th})");print('reto:',a)
        sol=json.loads(a)['sol']
        for i,u in enumerate(sol):
            if i%2==0: await J(f"__cm.uci('{u}')");await pg.wait_for_timeout(1000)
        print(' tras resolver:',await J("JSON.stringify({st:__cm.act().st,d:__cm.act().delta,r:__cm.pst().r})"))
        await pg.screenshot(path='s_reto.png',full_page=True)
        await pg.click('[data-a="nextreto"]');await pg.wait_for_timeout(1500)
        await J("(()=>{const a=__cm.act(),u=a.list[0].sol[0];const L=[];return 0})()")
        # fallar a propósito
        bad=await J("(()=>{const a=__cm.act();return a.list[0].sol[0]})()")
        legalbad=await J("""(()=>{for(const f of 'abcdefgh')for(const r of '12345678')for(const f2 of 'abcdefgh')for(const r2 of '12345678'){const u=f+r+f2+r2;if(u!==__cm.act().list[0].sol[0]){ }}return 1})()""")
        await pg.click('[data-a="show"]');await pg.wait_for_timeout(4000)
        print(' ver solución:',await J("JSON.stringify({st:__cm.act().st,d:__cm.act().delta,r:__cm.pst().r,st2:__cm.pst().st})"))
        # Examen nivel 1
        await pg.click('#segMode [data-m="ruta"]');await pg.click('[data-exam="1"]');await pg.wait_for_timeout(1500)
        n=await J("__cm.act().list.length");print('examen problemas:',n,'min',await J("__cm.act().min"))
        for i in range(n):
            await pg.wait_for_timeout(900)
            sol=json.loads(await J("JSON.stringify(__cm.act().list[__cm.act().i].sol)"))
            for k,u in enumerate(sol):
                if k%2==0: await J(f"__cm.uci('{u}')");await pg.wait_for_timeout(900)
            st=await J("__cm.act().st")
            if i<n-1: await pg.click('[data-a="next"]')
            else: await pg.click('[data-a="finish"]')
        await pg.wait_for_timeout(300);print(' resultado:',(await pg.text_content('#panel'))[:200]);print(' prog',await J("JSON.stringify(__cm.prog())"))
        await pg.screenshot(path='s_exam.png')
        await b.close();print('errs',errs)
asyncio.run(main())
