# Resumen automático al acabar una partida que cuenta para el Elo
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,sys
from playwright.async_api import async_playwright
MV="['e2e4','e7e5','d1h5','b8c6','h5f7','e8f7','g1f3','d7d6','b1c3','g8f6','d2d3','c8g4']"
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("autoFx=true;duo=false;rivOn=false;store.set('duo',false);store.set('rivOn',false);prof=2;cfgPc='w';newGame();render()");await pg.wait_for_timeout(300)
        fin=f"cancel();for(const u of {MV})applyMove(uciMove(u));over='Has abandonado. Gana la máquina.';recordGame();render()"
        # 1) partida con ayudas: no cuenta para el Elo, no hay resumen
        await J("game.aids=1;"+fin);await pg.wait_for_timeout(2600)
        r=await J("[games[0].rated,autoAna,!!games[0].an]");print('con ayudas:',r);assert r==[False,None,False]
        assert await pg.locator('#endCard').is_hidden()
        # 2) partida valorada; si empiezas otra, el análisis se para
        await J("newGame();render()");await pg.wait_for_timeout(300);await J(fin)
        await pg.wait_for_timeout(2600);n1=await J("games[0].an?games[0].an.ev.length:-1");print('progreso:',n1)
        t=await pg.locator('#endCard').inner_text();assert 'Analizando tu partida' in t
        assert 'Analizando cómo has jugado' in await pg.locator('.endb').inner_text()
        assert await J("$('actPlay').classList.contains('endoff')")   # sin «Mejor jugada / Deshacer / Nueva partida» bajo la ventana del final
        g1=await J("games[0].id");await J("newGame();render()");await pg.wait_for_timeout(300);n2=await J(f"games.find(x=>x.id==={g1!r}).an.ev.length");await pg.wait_for_timeout(1500);n3=await J(f"games.find(x=>x.id==={g1!r}).an.ev.length")
        print('parado:',n2,n3);assert n2==n3 and not await J(f"games.find(x=>x.id==={g1!r}).an.done")
        # 3) partida valorada completa: resumen, sin XP automática de análisis
        await J(fin);await pg.wait_for_timeout(2300)
        await pg.locator('.endb [data-act="analyze"]').focus()
        for _ in range(80):
            if await J("!!(games[0].an&&games[0].an.done)"):break
            await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(300);t=await pg.locator('#endCard').inner_text();print('resumen:',t.replace('\n',' | ')[:420])
        tz=await pg.locator('.endb [data-act="resgo"]').inner_text();print('aviso en la ventana:',tz);assert 'Precisión' in tz
        t=t+'\n'+await pg.locator('.endb').inner_text()
        assert 'precisión' in t and 'Ver mis fallos' in t and 'Momento clave' in t and 'A practicar' in t
        foc=await J("document.activeElement.dataset.act");print('foco:',foc);assert foc=='analyze'
        sr=await J("$('sr').textContent");print('sr:',sr);assert 'precisión' in sr
        r=await J("[rpg.log.some(l=>l.t==='Partida analizada'),rpg.ana.includes(games[0].id),games[0].an.auto]");print('xp/ana/auto:',r);assert r==[False,False,1]
        await pg.locator('.frame').screenshot(path='/tmp/resum.png')
        # «Ver el tablero»: la ventana se pliega, vuelven los botones y el resumen sigue debajo
        await pg.click('#board [data-act="endmin"]');await pg.wait_for_timeout(300)
        r=await J("[!$('endCard').hidden,$('actPlay').classList.contains('endoff')]");print('plegado:',r);assert r==[True,False]
        await pg.click('[data-a="endmax"]');await pg.wait_for_timeout(300);assert await J("$('actPlay').classList.contains('endoff')")
        # 3b) los fallos se ven en el tablero: «Ver mis fallos» abre el análisis en el primero, con las dos flechas
        E=await J("errPlies(games[0])");print('fallos:',E);assert len(E)>=1
        lab=await pg.locator('.endb [data-act="analyze"]').inner_text();assert lab=='Ver mis fallos',lab
        G=await J("errPlies(games[0],['grave'])");M=await J("errPlies(games[0],['error','impre'])");print('graves/menores:',G,M)
        assert await pg.locator('#endCard [data-a="reserr"][data-k="grave"]').count()==(1 if G else 0)
        assert await pg.locator('#endCard [data-a="reserr"][data-k="menor"]').count()==(1 if M else 0)
        assert await pg.locator('#endCard [data-a="reserr"][data-k="p"]').count()==1
        await pg.locator('.endb [data-act="analyze"]').click();await pg.wait_for_timeout(400)
        r=await J("[act.type,act.sel,act.em,act.arrows.map(a=>a.c)]");print('primer fallo:',r);assert r[0]=='review' and r[1]==E[0] and r[2] and r[3]==['#d0453a','#2f6fed']
        t=await pg.inner_text('#panel') if await pg.locator('#panel').count() else await pg.inner_text('body')
        assert f'Fallo 1 de {len(E)}' in t and 'Lo mejor era' in t and 'flecha azul' in t
        ib=t.index('Fallo 1 de');ig=t.find('tu precisión');print('fallo antes que la gráfica:',ib<ig);assert ig<0 or ib<ig
        await pg.screenshot(path='/tmp/res_err.png')
        if len(E)>1:
            await pg.click('[data-a="rverrn"]');await pg.wait_for_timeout(200);r=await J("act.sel");assert r==E[1]
            await pg.click('[data-a="rverrp"]');await pg.wait_for_timeout(200);r=await J("act.sel");assert r==E[0]
        assert await pg.locator('[data-a="rverrp"]').is_disabled()
        # la cifra de errores graves lleva al primero de ellos
        if G:
            await J(f"reviewErr(games[0],{G[0]})");await pg.wait_for_timeout(300);r=await J("[act.sel,act.em]");assert r==[G[0],True]
        # volver a la pantalla del final (sin repetir el análisis)
        await J(f"act=null;cancel();tab='play';loadStart();for(const u of {MV})applyMove(uciMove(u));over='Has abandonado. Gana la máquina.';autoAna=games[0];render()");await pg.wait_for_timeout(400)
        await pg.locator('#endCard [data-a="reserr"][data-k="p"]').click();await pg.wait_for_timeout(300);r=await J("[act.type,act.em]");print('momento clave:',r);assert r==['review',True]
        await J(f"act=null;cancel();tab='play';loadStart();for(const u of {MV})applyMove(uciMove(u));over='Has abandonado. Gana la máquina.';autoAna=games[0];render()");await pg.wait_for_timeout(400)
        # 4) «A practicar» abre desafíos del tema
        await pg.locator('#endCard [data-a="resreto"]').click();await pg.wait_for_timeout(500)
        r=await J("[tab,act&&act.kind,retoTh,autoAna]");print('practicar:',r);assert r[0]=='reto' and r[1]=='reto' and r[3] is None
        # 5) abrir el análisis completo da la XP una vez
        await J("openReview(games[0])");await pg.wait_for_timeout(500)
        r=await J("[rpg.ana.includes(games[0].id),'auto' in games[0].an,act.type,rpg.log.some(l=>l.t==='Partida analizada')]");print('review:',r);assert r==[True,False,'review',True]
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
