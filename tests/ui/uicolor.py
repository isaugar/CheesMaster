# Jugar: color al azar y nivel de la máquina según tu Elo
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,re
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
        await J("const e=$('eloR');e.value=String(PROF.length-1);e.dispatchEvent(new Event('input',{bubbles:true}))");await pg.wait_for_timeout(200)
        r=await J("[coach.auto,prof]");print('deslizador:',r);assert r[0]==False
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
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
