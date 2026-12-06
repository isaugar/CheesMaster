import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
G2={"id":12,"date":"2026-11-30","pc":"w","opp":1000,"start":None,"moves":["e2e4","e7e5","g1f3","b8c6","f1c4","c6d4","f3e5","d8g5","e5f7","g5g2","h1f1","g2e4","c4e2","d4f3"],"res":"l","aids":False,"exam":0,"rated":True}
GS={"id":16,"date":"2026-11-30","pc":"w","opp":1000,"start":"k7/8/8/1Q6/8/8/8/K7 w - - 0 1","moves":["b5b6"],"res":"d","aids":False,"exam":0,"rated":False}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',JSON.stringify("+json.dumps([G2,GS])+"))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(200)
        async def wait_turn(n=200):
            for t in range(n):
                if await J("__cm.over()"):return False
                if await J("__cm.turn()") and not await J("__cm.busy()"):return True
                await pg.wait_for_timeout(100)
        # S6 FEN imposible normalizado
        await pg.click('.fenbox summary');await pg.fill('#fenIn','r3k2r/8/8/8/8/8/8/4K3 w KQkq e6 0 1');await pg.click('[data-a="fenw"]');await pg.wait_for_timeout(400)
        print('S6 FEN normalizado:',await J("__cm.fen()"))
        # S1 práctica larga (dama y rey contra rey) con «Mejor jugada»
        c0=await J("JSON.stringify({w:__cm.coach().w,d:__cm.coach().d,l:__cm.coach().l})")
        await pg.fill('#fenIn','8/8/8/4k3/8/8/8/3QK3 w - - 0 1');await pg.click('[data-a="fenw"]');await pg.wait_for_timeout(300)
        print('S10 estado práctica:',await pg.text_content('#status'))
        for k in range(30):
            if not await wait_turn():break
            await pg.click('#actPlay button:has-text("Mejor jugada")')
            for t in range(60):
                if await J("!!document.querySelector('[data-act=\"play\"]')"):break
                await pg.wait_for_timeout(100)
            await pg.click('[data-act="play"]');await pg.wait_for_timeout(300)
        print('S1 fin:',await J("__cm.over()"),'| jugadas:',await J("__cm.games()[0].moves.length"),'| from:',await J("__cm.games()[0].from"))
        print('   balance antes/después:',c0,await J("JSON.stringify({w:__cm.coach().w,d:__cm.coach().d,l:__cm.coach().l})"),'| objetivo partida:',await J("JSON.stringify(__cm.hoy().st)"))
        # S8 desafío → seguir jugando → volver a Desafíos
        await J("__cm.puz(__cm.x(\"PUZ.findIndex(p=>!p.th.some(t=>/mate/.test(t))&&p.sol.length===1)\"))")
        for t in range(40):
            if await J("__cm.act().st")=='ask':break
            await pg.wait_for_timeout(60)
        sol=await J("__cm.act().list[0].sol");await J(f"__cm.uci('{sol[0]}')");await pg.wait_for_timeout(500)
        p0=await J("__cm.hoy().hoy.p.puz")
        await pg.click('#panel [data-a="fromhere"]');await wait_turn()
        await pg.click('#segMode [data-m="reto"]');await pg.wait_for_timeout(500)
        print('S8 vuelta a desafíos:',await J("JSON.stringify(__cm.state())"),'| desafíos contados:',p0,'→',await J("__cm.hoy().hoy.p.puz"))
        # S4/S5 animación y cambio de pestaña a mitad
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300);await pg.click('#coach [data-a="openg"][data-g="12"]')
        for t in range(200):
            if await J("__cm.act().g.an&&__cm.act().g.an.done"):break
            await pg.wait_for_timeout(200)
        await pg.click('#panel [data-ply="9"]');await pg.wait_for_timeout(200)
        for i in range(3):await pg.click('#panel [data-a="why"]') if i==0 else None
        await pg.wait_for_timeout(300)
        for i in range(15):await pg.click('#panel [data-a="whyn"]')
        k1=await J("__cm.act().why.k+'/'+__cm.act().why.mv.length")
        for i in range(20):await pg.click('#panel [data-a="whyp"]')
        print('S5 límites:',k1,'| tras retroceder:',await J("__cm.act().why.k"))
        await pg.click('#panel [data-a="whyn"]');await J("__cm.act().why&&0");await pg.click('#panel [data-a="whyx"]');await pg.click('#panel [data-a="why"]');await pg.wait_for_timeout(1300)
        await pg.click('#segMode [data-m="play"]');f1=await J("__cm.fen()");await pg.wait_for_timeout(3000)
        print('S4 cambiar de pestaña a mitad: tablero quieto:',f1==await J("__cm.fen()"),'| clase rev:',await J("document.body.classList.contains('rev')"))
        # S7 ahogado
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300);await pg.click('#coach [data-a="openg"][data-g="16"]')
        for t in range(100):
            if await J("__cm.act().g.an&&__cm.act().g.an.done"):break
            await pg.wait_for_timeout(200)
        await pg.click('#panel [data-ply="1"]');await pg.wait_for_timeout(200)
        print('S7 ahogado:',await J("(document.querySelector('#panel .why')||{innerText:'(sin explicación) '+JSON.stringify(__cm.act().g.an.cls)}).innerText.replace(/\\n/g,' ⏎ ')"))
        # S3 cambio de tiempo tras cumplir
        await J("(()=>{const h=__cm.hoy().hoy;h.p.puz=99;h.p.learn=99})()")
        await pg.click('#panel [data-a="coach"]');await pg.wait_for_timeout(300)
        await pg.click('#hoyPill');await pg.wait_for_timeout(300)
        await pg.click('#hoyIn [data-a="hoymin"][data-v="10"]');await pg.wait_for_timeout(300)
        print('S3 10 min:',await J("JSON.stringify({done:__cm.hoy().hoy.done,racha:__cm.hoy().racha.cur})"),'|',await J("document.getElementById('toast').textContent"))
        await J("document.getElementById('toast').textContent=''");await pg.click('#hoyIn [data-a="hoymin"][data-v="40"]');await pg.wait_for_timeout(300)
        print('   40 min:',await J("JSON.stringify({done:__cm.hoy().hoy.done,racha:__cm.hoy().racha.cur})"),'| hecho visible:',await J("!!document.querySelector('.hoyc .okm')"),'| toast:',repr(await J("document.getElementById('toast').textContent")))
        # S2 cambio de día con la app abierta
        await J("(()=>{const d=new Date(Date.now()-864e5);__cm.hoy().hoy.day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();__cm.hoy().hoy.done=false})()")
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        print('S2 nuevo día:',await J("JSON.stringify({day:__cm.hoy().hoy.day,p:__cm.hoy().hoy.p,part:__cm.hoy().racha.part})"))
        # S9 píldora desde el análisis
        await pg.click('#coach [data-a="openg"][data-g="12"]');await pg.wait_for_timeout(500);await pg.click('#hoyPill');await pg.wait_for_timeout(300)
        print('S9 píldora desde el análisis:',await J("JSON.stringify(__cm.state())"),'| ventana abierta:',await J("!document.getElementById('hoyDlg').hidden"))
        await pg.mouse.click(195,30);await pg.wait_for_timeout(200);print('   clic fuera cierra:',await J("document.getElementById('hoyDlg').hidden"),'| sigue en el análisis:',await J("__cm.act()&&__cm.act().type"))
        print('errs',errs);await b.close()
asyncio.run(main())
