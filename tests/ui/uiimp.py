import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
LI=[{"id":"abcd1234","rated":True,"variant":"standard","speed":"blitz","perf":"blitz","createdAt":1764600000000,"status":"mate","players":{"white":{"user":{"name":"Isaugar","id":"isaugar"},"rating":1500},"black":{"user":{"name":"Rival1","id":"rival1"},"rating":1520}},"winner":"white","moves":"e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#","clock":{"initial":300,"increment":3,"totalTime":420}},
 {"id":"kasp9999","rated":True,"variant":"standard","speed":"rapid","perf":"rapid","createdAt":1764500000000,"status":"draw","players":{"white":{"user":{"name":"Fuerte","id":"fuerte"},"rating":2100},"black":{"user":{"name":"isaugar","id":"isaugar"},"rating":1490}},
  "moves":"e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7 Bh6 Bxh6 Qxh6 Bb7 a3 e5 O-O-O Qe7 Kb1 a6 Nc1 O-O-O Nb3 exd4 Rxd4 c5 Rd1 Nb6","clock":{"initial":600,"increment":0}},
 {"id":"c960xxxx","variant":"chess960","createdAt":1764400000000,"status":"mate","players":{"white":{"user":{"name":"isaugar"}},"black":{"user":{"name":"x"}}},"winner":"white","moves":"e4 e5"},
 {"id":"abrt0000","variant":"standard","createdAt":1764300000000,"status":"aborted","players":{"white":{"user":{"name":"isaugar"}},"black":{"user":{"name":"x"}}},"moves":"e4"},
 {"id":"fpos1111","variant":"fromPosition","initialFen":"8/8/8/4k3/8/8/4P3/4K3 w - - 0 1","createdAt":1764200000000,"status":"resign","players":{"white":{"user":{"name":"isaugar"},"rating":1500},"black":{"aiLevel":3}},"winner":"white","moves":"Kd2 Kd4 e3+ Ke4 Ke2"}]
PGN1='''[Event "Live Chess"]
[Site "Chess.com"]
[Date "2026.12.01"]
[White "Pepito"]
[Black "isaugar"]
[Result "0-1"]
[WhiteElo "1210"]
[BlackElo "1250"]
[TimeControl "600"]
[UTCDate "2026.12.01"]
[UTCTime "18:20:11"]

1. f3 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:57]} 2. g4 {[%clk 0:09:50]} 2... Qh4# {[%clk 0:09:40]} 0-1'''
PGN2='''[Event "Live Chess"]
[White "isaugar"]
[Black "Otro"]
[Result "1/2-1/2"]
[WhiteElo "1260"]
[BlackElo "1240"]
[TimeControl "180+2"]
[UTCDate "2026.11.20"]
[UTCTime "10:00:00"]

1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 1/2-1/2'''
CC={"archives":["https://api.chess.com/pub/player/isaugar/games/2026/11","https://api.chess.com/pub/player/isaugar/games/2026/12"]}
DEC={"games":[{"url":"https://www.chess.com/game/live/111","pgn":PGN1,"end_time":1764613211,"rules":"chess","time_control":"600"},{"url":"https://www.chess.com/game/live/112","pgn":"[White \"isaugar\"]\n[Black \"z\"]\n[Result \"1-0\"]\n\n1. e4 1-0","rules":"chess960"}]}
NOV={"games":[{"url":"https://www.chess.com/game/live/100","pgn":PGN2,"end_time":1763632800,"rules":"chess"}]}
PASTE='''[Event "Club"]
[White "Ana"]
[Black "Luis"]
[Result "1/2-1/2"]
[Date "2026.10.05"]

1. e4 e5 2. Cf3 Cc6 3. Ab5 a6 4. Axc6 dxc6 $1 5. O-O f6 (5... Ag4 6. h3) {comentario} 6. d4 1/2-1/2

[Event "Club"]
[White "Luis"]
[Black "Ana"]
[Result "0-1"]
[Date "2026.10.06"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        mode={'li':'ok'}
        async def li(route):
            if mode['li']=='fail':await route.abort();return
            if 'nadie' in route.request.url:await route.fulfill(status=404,body='');return
            await route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/x-ndjson'},body='\n'.join(json.dumps(x) for x in LI)+'\n')
        async def cc(route):
            u=route.request.url;h={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'}
            if u.endswith('/archives'):await route.fulfill(status=200,headers=h,body=json.dumps(CC))
            elif u.endswith('/2026/12'):await route.fulfill(status=200,headers=h,body=json.dumps(DEC))
            elif u.endswith('/2026/11'):await route.fulfill(status=200,headers=h,body=json.dumps(NOV))
            else:await route.fulfill(status=404,body='')
        await ctx.route('https://lichess.org/**',li);await ctx.route('https://api.chess.com/**',cc)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        if await J("!!document.querySelector('#coach [data-a=eloskip], #coach [data-a=elox]')"):pass
        await pg.click('#coach [data-a="impopen"]');await pg.wait_for_timeout(100)
        await pg.fill('#impUser','nadie');await pg.click('#coach [data-a="impgo"]');await pg.wait_for_timeout(500)
        print('404:',(await J("__cm.imp.ui()"))['err'])
        mode['li']='fail';await pg.fill('#impUser','isaugar');await pg.click('#coach [data-a="impgo"]');await pg.wait_for_timeout(500)
        print('sin red:',(await J("__cm.imp.ui()"))['err'])
        mode['li']='ok';await pg.press('#impUser','Enter');await pg.wait_for_timeout(800)
        U=await J("__cm.imp.ui()");print('lichess:',U['msg'],'|',U['err'])
        print('partidas:',await J("__cm.games().map(g=>[g.src,g.pc,g.res,g.on,g.opp,g.tc,g.moves.length,g.start,g.date].join(' '))"))
        await pg.click('#coach [data-a="impgo"]');await pg.wait_for_timeout(800);print('otra vez:',(await J("__cm.imp.ui()"))['msg'])
        await pg.click('#coach [data-a="impsite"][data-v="chesscom"]');await pg.wait_for_timeout(100)
        await pg.fill('#impUser','IsaUgar');await pg.click('#coach [data-a="impgo"]');await pg.wait_for_timeout(800)
        U=await J("__cm.imp.ui()");print('chess.com:',U['msg'],'|',U['err'])
        await pg.click('#coach [data-a="impsite"][data-v="pgn"]');await pg.wait_for_timeout(100)
        await pg.fill('#impText',PASTE);await pg.click('#coach [data-a="impme"][data-v="b"]');await pg.wait_for_timeout(100)
        print('texto conservado:',len(await J("document.querySelector('#impText').value")))
        await pg.click('#coach [data-a="impgo"]');await pg.wait_for_timeout(500)
        U=await J("__cm.imp.ui()");print('pgn:',U['msg'],'|',U['err'])
        print('todas:',await J("__cm.games().map(g=>[g.src,g.pc,g.res,g.on,g.opp,g.tc,g.moves.length,g.date].join(' '))"))
        await pg.screenshot(path='/tmp/imp_coach.png',full_page=True)
        # abrir la de Lichess de Kasparov (negras) y analizar
        gid=await J("__cm.games().find(g=>g.ext==='li:kasp9999').id")
        await pg.click(f'#coach [data-a="openg"][data-g="{gid}"]');await pg.wait_for_timeout(300)
        print('cabecera:',await J("document.querySelector('#panel .lg').innerText"))
        for t in range(240):
            d=await J("(()=>{const g=__cm.games().find(g=>g.ext==='li:kasp9999');return g.an&&g.an.done})()")
            if d:break
            await pg.wait_for_timeout(250)
        print('analizada:',d,await J("(()=>{const g=__cm.games().find(g=>g.ext==='li:kasp9999');return g.an.acc})()"))
        await pg.screenshot(path='/tmp/imp_review.png')
        await pg.click('#panel [data-act="pgn"], #panel [data-a="pgn"]') if await J("!!document.querySelector('#panel [data-a=pgn]')") else None
        await pg.wait_for_timeout(200)
        print('pgn export:',(await J("document.querySelector('#pgnBox')&&document.querySelector('#pgnBox').value||''"))[:160].replace('\n',' | '))
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
