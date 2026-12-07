# Abandonar: empezar otra con una partida a medias que cuenta para el Elo (desde la 3.ª jugada) cuenta como derrota
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio
from playwright.async_api import async_playwright
MV10="['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','c2c3','g8f6','d2d3','d7d6']"
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        dlg=lambda:J("!!$('abDlg')&&!$('abDlg').hidden")
        play=lambda mv:J(f"cancel();for(const u of {mv})applyMove(uciMove(u));saveCur();render()")
        await J("duo=false;rivOn=false;store.set('duo',false);store.set('rivOn',false);coach.elo=1000;coach.seed=1000;coach.n=20;saveCoach();cfgPc='w';prof=nearestProf(1000);newGame();render()")
        # 1) menos de 3 jugadas: se anula sin preguntar ni apuntar
        await play("['e2e4','e7e5','g1f3','b8c6']");n0=await J("games.length")
        await pg.click('#bNew');await pg.wait_for_timeout(300);assert not await dlg()
        r=await J("[games.length,moves.length]");print('anulada:',r);assert r==[n0,0]
        # 1b) con 3 jugadas ya pregunta
        await play("['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6']");await pg.click('#bNew');await pg.wait_for_timeout(300);assert await dlg()
        t=await pg.locator('#abIn').inner_text();assert '3 jugadas' in t,t
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert not await dlg() and await J("moves.length")==6
        await J("game.aids=true;newGame();render()");assert await J("games.length")==n0 and await J("moves.length")==0
        # 2) con 5 jugadas: pregunta; «Seguir jugando» no cambia nada
        await play(MV10);await pg.click('#bNew');await pg.wait_for_timeout(300);assert await dlg()
        t=await pg.locator('#abIn').inner_text();print('pregunta:',t.replace('\n',' | ')[:260]);assert 'cuenta como derrota' in t and '1000 →' in t and '5 jugadas' in t
        assert await J("document.activeElement.dataset.ab")=='no'
        await pg.click('#abDlg [data-ab="no"]');await pg.wait_for_timeout(200);assert not await dlg()
        r=await J("[moves.length,!!over,games.length]");assert r==[10,False,n0]
        # Escape también cierra sin hacer nada
        await pg.click('#bNew');await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert not await dlg() and await J("moves.length")==10
        # 3) «Abandonar y empezar otra»: derrota apuntada, Elo baja y empieza otra
        e0=await J("coach.elo");await pg.click('#bNew');await pg.wait_for_timeout(200);assert await dlg();await pg.click('#abDlg [data-ab="yes"]')
        for _ in range(20):   # Safari puede tardar algo más en apuntarla y sacar el aviso
            await pg.wait_for_timeout(200)
            r=await J("[games.length,games[0]&&games[0].res,games[0]&&games[0].why,games[0]&&games[0].rated,coach.elo,moves.length,!!over,$('toast').textContent,!!$('abDlg')&&!$('abDlg').hidden]")
            if r[0]==n0+1 and 'Partida abandonada' in r[7]:break
        print('abandonada:',r)
        assert r[0]==n0+1 and r[1]=='l' and 'abandonado' in r[2] and r[3] and r[4]<e0 and r[5]==0 and not r[6] and 'Partida abandonada' in r[7],r
        # 4) cambiar el color a mitad: pregunta y, si aceptas, la nueva va con ese color
        await play(MV10);await pg.click('#segCol [data-c="b"]');await pg.wait_for_timeout(300);assert await dlg()
        await pg.click('#abDlg [data-ab="yes"]');await pg.wait_for_timeout(400)
        r=await J("[games.length,cfgPc,pc,moves.length]");print('color:',r);assert r[0]==n0+2 and r[1]=='b' and r[2]=='b'
        await J("cfgPc='w';saveCfg();newGame();render()")
        # 5) con ayudas (no cuenta para el Elo): no pregunta ni apunta
        await play(MV10);await J("game.aids=true");n1=await J("games.length");await pg.click('#bNew');await pg.wait_for_timeout(300)
        assert not await dlg() and await J("games.length")==n1
        # 6) la que dejaste a medias al irte a Desafíos también cuenta si empiezas otra desde allí
        await play(MV10);await J("startReto()");await pg.wait_for_timeout(300)
        r=await J("[!!store.get('cur',null),act&&act.type]");print('en desafíos:',r);assert r[0]
        await J("newGame();render()");await pg.wait_for_timeout(300)
        r=await J("[games.length,games[0].res,games[0].why,store.get('cur',null)]");print('a medias:',r);assert r[0]==n1+1 and r[1]=='l' and r[3] is None
        # 7) y si pulsas un botón que lleva a otra partida (aquí «Jugar desde aquí» en el análisis), pregunta y puedes volver a ella
        await play(MV10);await J("openReview(games[0])");await pg.wait_for_timeout(400)
        await pg.click('[data-a="rvplay"]');await pg.wait_for_timeout(300);assert await dlg()
        t=await pg.locator('#abIn').inner_text();print('pregunta a medias:',t.replace('\n',' ')[:160]);assert 'a medias' in t
        await pg.click('#abDlg [data-ab="no"]');await pg.wait_for_timeout(400)
        r=await J("[tab,act,moves.length,!!over]");print('volver:',r);assert r[0]=='play' and r[1] is None and r[2]==10
        await pg.locator('#bNew').screenshot(path='abnbtn.png')
        await pg.click('#bNew');await pg.wait_for_timeout(300);await pg.screenshot(path='aband.png')
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
