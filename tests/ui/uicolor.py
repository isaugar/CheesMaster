# Jugar: color al azar y nivel de la máquina según tu Elo
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,re,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        await J("duo=false;rivOn=false;store.set('duo',false);store.set('rivOn',false);newGame();render()")
        # 1) color al azar
        await pg.click('#segCol [data-c="r"]');await pg.wait_for_timeout(300)
        r=await J("[cfgPc,pc,JSON.parse(localStorage.getItem('ajedrez-cfg')).pc,document.querySelector('#segCol [data-c=\"r\"]').classList.contains('on'),$('colNote').hidden,$('colNote').textContent]")
        print('al azar:',r);assert r[0]=='r' and r[1] in 'wb' and r[2]=='r' and r[3] and not r[4] and ('blancas' if r[1]=='w' else 'negras') in r[5]
        cols=await J("(()=>{const c=[];for(let i=0;i<30;i++){newGame();c.push(pc)}render();return c.join('')})()");print('colores:',cols);assert 'w' in cols and 'b' in cols
        await pg.reload();await pg.wait_for_timeout(1200);r=await J("[cfgPc,document.querySelector('#segCol [data-c=\"r\"]').classList.contains('on')]");print('tras recargar:',r);assert r==['r',True]
        await pg.click('#segCol [data-c="w"]');await pg.wait_for_timeout(200);r=await J("[cfgPc,pc,$('colNote').hidden]");assert r==['w','w',True]
        # 2) según tu Elo: sin Elo no se puede; con Elo, el nivel se ajusta y el deslizador lo desactiva
        await J("coach.elo=null;coach.auto=false;saveCoach();render()");r=await J("[$('autoBtn').disabled,$('autoBtn').textContent]");print('sin elo:',r);assert r[0] and 'aún no' in r[1]
        await J("coach.elo=1010;saveCoach();newGame();render()")
        t=await pg.locator('#autoBtn').inner_text();assert 'Según tu Elo (1010): no' in t,t
        await pg.click('#autoBtn');await pg.wait_for_timeout(200)
        r=await J("[coach.auto,prof===nearestProf(1010),+$('eloN').textContent,$('autoNote').hidden,$('autoBtn').getAttribute('aria-pressed')]");print('auto:',r);assert r[0] and r[1] and not r[3] and r[4]=='true'
        # con «Según tu Elo» el deslizador queda bloqueado; aunque llegue un cambio, no toca el nivel
        p0=await J("prof");assert await J("$('eloR').disabled")
        await J("const e=$('eloR');e.value=String(PROF.length-1);e.dispatchEvent(new Event('input',{bubbles:true}))");await pg.wait_for_timeout(200)
        r=await J("[coach.auto,prof,$('eloR').disabled]");print('deslizador:',r);assert r==[True,p0,True]
        await pg.click('#autoBtn');await pg.wait_for_timeout(200);r=await J("[coach.auto,$('eloR').disabled]");print('sin auto:',r);assert r==[False,False]
        await J("const e=$('eloR');e.value=String(PROF.length-1);e.dispatchEvent(new Event('input',{bubbles:true}))");await pg.wait_for_timeout(200)
        assert await J("prof")==await J("PROF.length-1")
        # 3) a mitad de partida no cambia el nivel: se aplica en la siguiente
        await J("prof=0;newGame();render()");await pg.wait_for_timeout(300)
        await J("cancel();applyMove(legal().find(m=>uci(m)==='e2e4'));applyMove(legal()[0]);render()")
        await J("coach.elo=2000;saveCoach();render()");await pg.click('#autoBtn');await pg.wait_for_timeout(200)
        r=await J("[coach.auto,prof,$('toast').hidden?'':$('toast').textContent]");print('a mitad:',r);assert r[0] and r[1]==0 and 'próxima partida' in r[2]
        await J("newGame();render()");r=await J("prof===nearestProf(2000)");assert r
        # 4) con ventaja y color al azar: sin casillas en la descripción
        await J("cfgPc='r';rivOn=true;rivSt.tab='odds';render()");await pg.wait_for_timeout(200)
        t=await pg.locator('#vsRiv').inner_text();m=re.search(r'Le faltan? [^\n]*',t);print('ventaja:',m and m.group(0));assert m and not re.search(r' de [a-h][1-8]',m.group(0))
        await J("rivOn=false;cfgPc='w';render()")
        await pg.locator('#vsMach').screenshot(path='colauto.png')
        # 5) sin ?test: «Al azar» va primero y es lo predeterminado; «blancas» de antes (sin v2) pasa a «al azar»; lo elegido con v2 se respeta
        sel=lambda:pg.evaluate("[[...document.querySelectorAll('#segCol button')].map(b=>b.dataset.c).join(''),(document.querySelector('#segCol .on')||{}).dataset?.c]")
        c2=await b.new_context(viewport={'width':390,'height':844});p2=await c2.new_page();p2.on('pageerror',lambda e:errs.append(str(e)));pg=p2
        await p2.goto('http://127.0.0.1:8805/');await p2.wait_for_timeout(1500);r=await sel();print('nuevo:',r);assert r==['rwb','r']
        await c2.close()
        for cfg,want in [({'pc':'w'},'r'),({'pc':'b'},'b'),({'pc':'w','v':2},'w')]:   # cada caso, en un navegador limpio
            c2=await b.new_context(viewport={'width':390,'height':844});await c2.add_init_script("localStorage.setItem('ajedrez-cfg','%s')"%json.dumps(cfg))
            pg=await c2.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto('http://127.0.0.1:8805/');await pg.wait_for_timeout(1500)
            r=await sel();print(cfg,'->',r);assert r==['rwb',want];await c2.close()
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
