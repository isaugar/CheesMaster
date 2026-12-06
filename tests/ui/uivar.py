# Variantes: Chess960 (enroque llevando el rey sobre la torre, Stockfish en modo 960, retomar), rey de la colina, tres jaques y niebla
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        await J("prof=6;rivOn=false;duo=false;cfgPc='w';render()")
        # --- 960
        await pg.click('#segVar [data-var="960"]');await pg.wait_for_timeout(400)
        f=await J("toFen()");print('960:',f,'VR',await J("VR"),'n',await J("game.n960"));assert await J("VR")==1 and await J("game.var")=='960'
        assert await J("fen960(518)")=='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w HAha - 0 1'
        st=await pg.locator('#status').inner_text();assert 'Chess960' in st,st
        # posición con enroque corto posible: rey en f1, torre en h1 (y la negra igual)
        await J("loadStart('nrbbqkrn/pppppppp/8/8/8/8/PPPPPPPP/NRBBQKRN w GBgb - 0 1');game.start=toFen();moves=[];render()")
        await J("""(()=>{for(const u of ['g2g3','g7g6','h1g3'.slice(0,0)||'b2b3','b7b6','c1b2','c8b7','d1f3','d8f6','e2e3','e7e6']){const m=uciMove(u);if(m){applyMove(m)}}render()})()""")
        L=await J("legal().filter(m=>m.rf!=null).map(m=>uci(m)+':'+san(m,legal()))");print('enroques posibles:',L)
        # arrastrar no: tocar el rey y luego la casilla g1 (su casilla final)
        await J("sel=-1;render()");await pg.locator('#board [data-sq="61"]').click();await pg.locator('#board [data-sq="62"]').click();await pg.wait_for_timeout(300)
        print('tras enrocar:',await J("toFen()"),'última',await J("moves[moves.length-1].san"))
        assert await J("B[62]")=='K' and await J("B[61]")=='R'
        await pg.wait_for_timeout(3500);print('respuesta de la máquina:',await J("moves[moves.length-1].san"),'turno',await J("T"))
        assert await J("T")=='w'
        # retomar tras recargar
        await J("saveCur()");await pg.goto('http://127.0.0.1:8805/?test&r=2');await pg.wait_for_timeout(1500)
        print('retomada: VR',await J("VR"),'var',await J("game&&game.var"),'jugadas',await J("moves.length"),'B[62]',await J("B[62]"))
        assert await J("VR")==1 and await J("B[62]")=='K'
        pgn=await J("pgnNow()");assert '[Variant "Chess960"]' in pgn and '[FEN "' in pgn and 'O-O' in pgn,pgn[:300]
        # --- rey de la colina
        await pg.click('#segVar [data-var="koth"]');await pg.wait_for_timeout(400)
        assert await J("VR")==2;hill=await J("document.querySelectorAll('#board .sq.hill').length");print('casillas de la colina:',hill);assert hill==4
        await J("loadStart('4k3/8/8/8/8/4K3/8/8 b - - 0 1');VR=2;game.start=toFen();applyMove(uciMove('e8d8'));render()")
        await J("userMove(uciMove('e3e4'))");await pg.wait_for_timeout(300)
        o=await J("over");print('colina:',o);assert 'colina' in o and 'Has ganado' in o
        print('registro:',await J("varRec"));assert await J("varRec.koth.w")==1
        # el motor propio busca la colina: rey negro a un paso
        await J("newGame();loadStart('8/8/8/3k4/8/8/8/4K3 b - - 0 1');VR=2;game.start=toFen();pc='w';render()")
        r=await J0("()=>new Promise(res=>__cm.x('think({d:6,ms:600,noise:0},r=>{window.__r=r},null)')||setTimeout(()=>res(__cm.x('window.__r')),1500))")
        print('motor en la colina:',r and r['f'],r and r['t'],r and r['s']);assert r and r['s']>90000
        # --- tres jaques
        await pg.click('#segVar [data-var="3c"]');await pg.wait_for_timeout(400);assert await J("VR")==3
        await J("loadStart('4k3/8/8/8/8/8/3Q4/4K3 b - - 0 1');VR=3;CK=[2,0];game.start=toFen();applyMove(uciMove('e8f8'));render()")
        st=await pg.locator('#status').inner_text();print('estado 3 jaques:',st);assert 'jaques: 2' in st
        await J("userMove(uciMove('d2d8'))");await pg.wait_for_timeout(200);o=await J("over");print('3 jaques:',o);assert 'Tercer jaque' in o and 'Has ganado' in o
        # --- niebla
        await pg.click('#segVar [data-var="fog"]');await pg.wait_for_timeout(500)
        nf=await J("document.querySelectorAll('#board .sq.fog').length");vis=await J("document.querySelectorAll('#board .sq:not(.fog) svg.pc.b').length");print('niebla: casillas tapadas',nf,'piezas negras visibles',vis)
        assert nf>=24 and vis==0
        assert await J("$('evalrow').hidden") and await J("$('bHint').disabled")
        await J("userMove(uciMove('e2e4'))");await pg.wait_for_timeout(2500)
        ml=await pg.locator('#moves').inner_text();print('lista de jugadas:',ml.replace('\n',' '));assert '?' in ml
        await pg.screenshot(path='/tmp/var_fog.png')
        # al acabar, se ve todo
        await J("over='Tablas por triple repetición.';render()");assert await J("document.querySelectorAll('#board .sq.fog').length")==0
        # con un amigo, la niebla no se puede elegir
        await J("duo=true;render()");assert await J("document.querySelector('#segVar [data-var=fog]').disabled")
        await J("duo=false;vari='';store.set('vari','');newGame()")
        assert await J("VR")==0
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
