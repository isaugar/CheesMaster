# Explorador de aperturas: árbol con tus resultados, navegar, cambiar de color, Stockfish, añadir partidas (Lichess simulado) y quitarlas
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys,json
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
MOCK=open(os.path.join(FIX,'mock_lichess.ndjson')).read();GAMES=open(os.path.join(FIX,'mock_games.json')).read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        async def lich(route):await route.fulfill(status=200,headers={'Content-Type':'application/x-ndjson','Access-Control-Allow-Origin':'*'},body=MOCK)
        await ctx.route('https://lichess.org/api/games/user/**',lich)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(500)
        await J("(g)=>{localStorage.setItem('cm-games',g)}",GAMES);await pg.reload();await pg.wait_for_timeout(1500)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(400)
        card=(await pg.locator('#coach').inner_text());assert 'Explorador de tus aperturas' in card
        print('tarjeta:',[l for l in card.split('\n') if 'pierdes' in l or 'mejor te va' in l])
        await pg.click('#coach [data-a="expw"]');await pg.wait_for_timeout(400)
        x=await J("__cm.expl()");print('con blancas:',x['n'],'partidas · aquí',x['here'],'· siguientes',x['next'])
        assert x['n']==3 and x['here']['w']+x['here']['d']+x['here']['l']==3
        await pg.screenshot(path='/tmp/exp_start.png',full_page=True)
        # seguir por la jugada más jugada
        u=sorted(x['next'].items(),key=lambda kv:-sum(kv[1].values()))[0][0]
        await pg.click(f'[data-a="expmv"][data-u="{u}"]');await pg.wait_for_timeout(200)
        x2=await J("__cm.expl()");print('tras',u,':',x2['line'],x2['here'],x2['next'])
        assert x2['line']==[u] and sum(x2['here'].values())==sum(x['next'][u].values())
        # mover en el tablero una jugada que no está en tus partidas
        await pg.click('[data-a="expto"][data-i="0"]');await pg.wait_for_timeout(150)
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        await pg.click(f'[data-sq="{sq("h2")}"]');await pg.click(f'[data-sq="{sq("h3")}"]');await pg.wait_for_timeout(150)
        x3=await J("__cm.expl()");print('jugada nueva:',x3['line'],x3['here']);assert x3['line']==['h2h3'] and x3['here'] is None
        # con negras
        await pg.click('[data-a="expcol"][data-v="b"]');await pg.wait_for_timeout(200)
        x4=await J("__cm.expl()");print('con negras:',x4['n'],x4['next']);assert x4['col']=='b' and x4['n']==3
        # Stockfish
        await pg.click('[data-a="expsf"]')
        for _ in range(40):
            x5=await J("__cm.expl()")
            if x5['sf'] and x5['sf']['san']:break
            await pg.wait_for_timeout(200)
        print('Stockfish propone:',x5['sf'])
        # añadir partidas (simuladas) y quitarlas
        await pg.click('[data-a="expmore"]');await pg.wait_for_timeout(100)
        await pg.fill('#expUser','TestUser');await pg.click('[data-a="expgo"]');await pg.wait_for_timeout(1500)
        x6=await J("__cm.expl()");print('añadidas:',x6['expG'],'· partidas con negras ahora:',x6['n'],x6['ui']['msg'],x6['ui']['err'])
        assert x6['expG']==12 and x6['n']==9
        await pg.screenshot(path='/tmp/exp_more.png',full_page=True)
        await pg.click('[data-a="expclr"]');await pg.wait_for_timeout(200)
        x7=await J("__cm.expl()");print('tras quitar:',x7['expG'],x7['n']);assert x7['expG']==0 and x7['n']==3
        await pg.click('[data-a="expx"]');await pg.wait_for_timeout(200);assert await J("__cm.expl()") is None
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
