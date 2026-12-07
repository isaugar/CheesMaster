# Mazmorra, Grimorio de tácticas, Segunda oportunidad, Estudios clásicos y Torneo en casa
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        async def solve(stop):
            for _ in range(40):
                st=await J("[act.st,busy]")
                if st[0]=='ask' and not st[1]:await J("exMove(uciMove(act.list[act.i].sol[act.k*2]))")
                await pg.wait_for_timeout(250)
                if await J(stop):return True
            return False
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        # ---- mazmorra
        await J("tab='reto';startReto()");await pg.wait_for_timeout(300)
        await pg.click('[data-a="maz"]');await pg.wait_for_timeout(300)
        r=await J("[act.kind,act.maz.st,act.maz.doors.length,act.maz.hp]");print('mazmorra:',r);assert r==['maz','door',2,3]
        await pg.screenshot(path='/tmp/n_maz_door.png')
        x0=await J("rpg.xp");await pg.click('[data-a="mazd"][data-v="1"]');await pg.wait_for_timeout(200)
        assert await solve("act.maz.st!=='play'");r=await J("[act.maz.f,act.maz.st,act.maz.log[0],rpg.xp]");print('piso 1 (pasadizo):',r[:3],'+XP',r[3]-x0);assert r[:3]==[2,'chest','ok'] and r[3]>x0
        await pg.screenshot(path='/tmp/n_maz_chest.png')
        k=await J("act.maz.chest[0]");await pg.click(f'[data-a="mazch"][data-v="{k}"]');await pg.wait_for_timeout(200);assert await J(f"act.maz.inv['{k}']")>=1 and await J("act.maz.st")=='door'
        # fallo: pierde una vida y sube de piso
        await pg.click('[data-a="mazd"][data-v="0"]');await pg.wait_for_timeout(1000)
        await J("act.maz.inv.esc=0");bad=await J("(()=>{const e=act.list[act.i],L=legal(),good=e.sol[act.k*2];const m=L.find(m=>uci(m)!==good&&!(e.ok1||[]).includes(uci(m)));return uci(m)})()")
        await J(f"exMove(uciMove('{bad}'))");await pg.wait_for_timeout(1800);r=await J("[act.maz.hp,act.maz.f,act.maz.log[1],act.maz.st]");print('fallo:',r);assert r==[2,3,'x','door']
        # escudo: el fallo no quita vida
        await pg.click('[data-a="mazd"][data-v="0"]');await pg.wait_for_timeout(1000);await J("act.maz.inv.esc=1")
        bad=await J("(()=>{const e=act.list[act.i],L=legal(),good=e.sol[act.k*2];const m=L.find(m=>uci(m)!==good&&!(e.ok1||[]).includes(uci(m)));return uci(m)})()")
        await J(f"exMove(uciMove('{bad}'))");await pg.wait_for_timeout(300);r=await J("[act.maz.hp,act.maz.inv.esc,act.st]");print('escudo:',r);assert r==[2,0,'ask']
        # poción
        await J("act.maz.inv.poc=1;render()");await pg.click('[data-a="mazit"][data-v="poc"]');assert await J("act.maz.hp")==3
        # pergamino: señala la pieza
        await J("act.maz.inv.pis=1;render()");await pg.click('[data-a="mazit"][data-v="pis"]');assert await J("!!(hint&&hint.only)")
        await pg.screenshot(path='/tmp/n_maz_play.png')
        # guardián: conquista
        await J("hint=null;act.maz.f=10;mazDoors(act.maz);render()");await pg.wait_for_timeout(200)
        assert await pg.locator('[data-a="mazd"]').count()==1;await pg.click('[data-a="mazd"][data-v="0"]');await pg.wait_for_timeout(200)
        assert await solve("act.maz.st==='end'");r=await J("[act.maz.win,mazRec.wins,rpgHas({maz:1}),rpg.q.some(q=>q.k==='maz')]");print('torre:',r);assert r==[True,1,True,True]
        t=await pg.locator('#panel').inner_text() if await pg.locator('#panel').count() else await J("document.body.innerText")
        assert 'Torre conquistada' in t or 'TORRE CONQUISTADA' in t.upper()
        await pg.screenshot(path='/tmp/n_maz_end.png')
        # ---- grimorio
        await J("const H=PUZ.filter(p=>p.th.includes('horquilla')).slice(0,3);for(const p of H)pst.seen[p.id]=1;savePst();render()")
        await pg.wait_for_timeout(300);r=await J("[griData().horquilla.lv,griData().horquilla.ok,rpg.gl.horquilla]");print('grimorio:',r);assert r[0]>=2 and r[2]==r[0]
        tt=await pg.locator('#toast').inner_text();print('aviso:',tt);assert 'Horquilla' in tt
        await J("tab='reto';startReto()");await pg.wait_for_timeout(200);await pg.click('[data-a="gri"]');await pg.wait_for_timeout(300)
        assert await pg.locator('#rpgIn .gcard').count()==12;await pg.click('#rpgIn [data-a="gric"][data-v="horquilla"]');await pg.wait_for_timeout(200)
        t=await pg.locator('#rpgIn .gdet').inner_text();assert 'Horquilla' in t and 'resueltos' in t
        await pg.screenshot(path='/tmp/n_gri.png')
        await pg.click('#rpgIn [data-a="grigo"]');await pg.wait_for_timeout(300);r=await J("[act.kind,retoTh,act.puz.th.includes('horquilla'),rpgUI.open]");print('entrenar:',r);assert r==['reto','horquilla',True,False]
        # ---- estudios
        await J("retoTh='all';cancel();startReto()");await pg.wait_for_timeout(200);await pg.click('[data-a="estl"]');await pg.wait_for_timeout(300)
        assert await pg.locator('#cardReto [data-a^="estgo:"]').count()==8;await pg.screenshot(path='/tmp/n_est_list.png')
        await pg.click('#cardReto [data-a="estgo:saavedra"]');await pg.wait_for_timeout(300);assert await J("act.kind")=='est'
        for i in range(2):
            await J("exMove(uciMove(act.list[act.i].sol[act.k*2]))");await pg.wait_for_timeout(900)
        await J("exMove(uciMove('b5b6'))");await pg.wait_for_timeout(200);r=await J("[act.tries,act.msg]");print('dual:',r);assert r[0]==0 and 'también gana' in r[1]
        await pg.screenshot(path='/tmp/n_est.png')
        x0=await J("rpg.xp");assert await solve("act.st==='ok'");r=await J("[estP.saavedra,rpg.xp]");print('Saavedra:',r[0],'+XP',r[1]-x0);assert r[0]==2 and r[1]-x0>=50
        t=await J("document.body.innerText");assert 'ahogado' in t
        for sid in ['reti','bolton','tro1935','tro1901']:
            await J(f"startEst('{sid}')");await pg.wait_for_timeout(300);ok=await solve("act.st==='ok'");print('estudio',sid,ok);assert ok
        # ---- segunda oportunidad
        await J("""games.unshift({id:'sop1',date:today(),pc:'w',res:'l',opp:1200,moves:['e2e4','e7e5','g1f3','b8c6'],an:{done:true,acc:[80,70],ev:[{s:30},{s:-30},{s:420},{s:20},{s:-20}],cls:[{c:'',side:'w'},{c:'',side:'b'},{c:'grave',side:'w'},{c:'',side:'b'}]}});saveGames();cancel();act=null;tab='coach';render()""")
        await pg.wait_for_timeout(300);t=await pg.locator('#coach').inner_text();assert 'Segunda oportunidad' in t
        await pg.click('#coach [data-a="sop"][data-v="sop1"]');await pg.wait_for_timeout(400)
        if await J("!!$('abDlg')&&!$('abDlg').hidden"):   # había una partida a medias que cuenta para el Elo: se abandona
            await pg.click('#abDlg [data-ab="yes"]');await pg.wait_for_timeout(400)
        r=await J("[tab,game.sop,!!game.from,T]");print('sop:',r);assert r==['play','sop1',True,'w']
        await J("applyMove(legal()[0]);applyMove(legal()[0]);over='¡Jaque mate! Has ganado.';recordGame();render()");await pg.wait_for_timeout(300)
        assert await J("!!sopP.sop1");t=await pg.locator('#board').inner_text();assert 'Partida recuperada' in t
        # ---- torneo en casa: liguilla de 3
        await J("cancel();act=null;tab='play';duo=true;store.set('duo',true);newGame();render()");await pg.wait_for_timeout(300)
        assert await pg.locator('#casaBtn').is_visible();await pg.click('#casaBtn');await pg.wait_for_timeout(300)
        for i,nm in enumerate(['Ana','Luis','Eva']):await pg.fill(f'#cp{i}',nm)
        await pg.screenshot(path='/tmp/n_casa_setup.png')
        await pg.click('#casaIn [data-a="casago"]');await pg.wait_for_timeout(300)
        r=await J("[casa.R.length,casa.R.flat().filter(p=>p.b>=0).length,casa.P.join()]");print('liguilla:',r);assert r==[3,3,'Ana,Luis,Eva']
        await pg.click('#casaIn [data-a="casapick"][data-v="0-0"]');await pg.wait_for_timeout(150);await pg.click('#casaIn [data-a="casares"][data-r="0"][data-k="0"][data-v="1-0"]');await pg.wait_for_timeout(150)
        await pg.click('#casaIn [data-a="casaplay"][data-r="1"][data-k="0"]');await pg.wait_for_timeout(400)
        r=await J("[!!game.duo,game.casa&&game.casa.r,$('casaDlg').hidden]");assert r==[True,1,True];st=await pg.locator('#status').inner_text();print('estado:',st[:80]);assert '(blancas) contra' in st
        await J("applyMove(legal()[0]);applyMove(legal()[0]);over='Se acabó el tiempo de las blancas. Ganan las negras.';recordGame();render()");await pg.wait_for_timeout(300)
        assert await J("casa.R[1][0].res")=='0-1';t=await pg.locator('#board').inner_text();assert 'Apuntado en el torneo' in t
        await pg.click('#board [data-act="casa"]');await pg.wait_for_timeout(300)
        k=await J("casa.R[2].findIndex(p=>p.b>=0)");await pg.click(f'#casaIn [data-a="casapick"][data-v="2-{k}"]');await pg.wait_for_timeout(150);await pg.click(f'#casaIn [data-a="casares"][data-r="2"][data-k="{k}"][data-v="½"]');await pg.wait_for_timeout(200)
        r=await J("[casa.done,casa.P[casa.champ],casaH.length]");print('campeón:',r);assert r[0] and r[2]==1
        await pg.screenshot(path='/tmp/n_casa_liga.png')
        # eliminatoria de 4 con tablas
        await pg.click('#casaIn [data-a="casaend1"]');await pg.click('#casaIn [data-a="casaend"]');await pg.wait_for_timeout(200)
        await pg.click('#casaIn [data-a="casaadd"]');await pg.wait_for_timeout(100)
        for i,nm in enumerate(['Ana','Luis','Eva','Leo']):await pg.fill(f'#cp{i}',nm)
        await pg.click('#casaIn [data-a="casafmt"][data-v="ko"]');await pg.wait_for_timeout(100);assert await pg.input_value('#cp3')=='Leo'
        await pg.click('#casaIn [data-a="casago"]');await pg.wait_for_timeout(200);assert await J("casa.fmt+casa.R[0].length")=='ko2'
        await J("casaSet(0,0,'1-0');casaSet(0,1,'½');render()");await pg.wait_for_timeout(200)
        assert await pg.locator('#casaIn [data-a="casapass"]').count()==2;await pg.click('#casaIn [data-a="casapass"][data-v="2"]');await pg.wait_for_timeout(200)
        r=await J("[casa.R.length,casa.R[1][0].w,casa.R[1][0].b]");print('final:',r);assert r[0]==2
        await J("casaSet(1,0,'1-0');render()");await pg.wait_for_timeout(200);assert await J("casa.done")
        await pg.screenshot(path='/tmp/n_casa_ko.png')
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert not await pg.locator('#casaDlg').is_visible()
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
