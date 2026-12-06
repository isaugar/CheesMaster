# El clon: tu clon desde tus partidas, clon de un usuario de Lichess (simulado), partida contra el clon, libro y borrado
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
        calls=[]
        async def lich(route):
            calls.append(route.request.url);await route.fulfill(status=200,headers={'Content-Type':'application/x-ndjson','Access-Control-Allow-Origin':'*'},body=MOCK)
        await ctx.route('https://lichess.org/api/games/user/**',lich)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(600)
        await J("(g)=>{localStorage.setItem('cm-games',g)}",GAMES);await pg.reload();await pg.wait_for_timeout(1500)
        await pg.click('#segVs [data-vs="2"]');await pg.wait_for_timeout(400)
        await pg.click('[data-a="rivtab"][data-v="clon"]');await pg.wait_for_timeout(300)
        c=await J("__cm.clon()");print('tu clon:',c['me'],'| elegido:',c['sel'])
        assert c['me'] and c['me']['ng']==6 and c['me']['nk']>10 and c['sel']=='c:me'
        await pg.screenshot(path='/tmp/clon_me.png',full_page=True)
        # partida contra tu clon: con blancas, el clon juega lo que jugaste con negras
        await pg.click('[data-a="rivgo"]');await pg.wait_for_timeout(500)
        c=await J("__cm.clon()");r=await J("__cm.riv()");print('partida contra:',c['game'],r['prof'].get('elo'),'| frase:',r['msg'])
        assert c['game']=='c:me'
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        await pg.click(f'[data-sq="{sq("e2")}"]');await pg.click(f'[data-sq="{sq("e4")}"]')
        for _ in range(40):
            if not await J('__cm.busy()'):break
            await pg.wait_for_timeout(150)
        mv=(await pg.locator('#moves').inner_text()).replace('\n',' ');print('jugadas:',mv)
        top=(await pg.locator('#capOp').inner_text()).replace('\n',' ');print('fila de arriba:',top);assert 'Tu clon' in top
        # clon de un usuario de Lichess (respuesta simulada)
        await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)")
        await pg.fill('#clUser','TestUser');await pg.click('[data-a="clgo"]');await pg.wait_for_timeout(1500)
        c=await J("__cm.clon()");print('llamadas:',[u.split('?')[1][:20] for u in calls],'| clones:',c['list'],'| msg:',c['ui']['msg'],c['ui']['err'])
        assert len(c['list'])==1 and c['list'][0]['n']=='TestUser' and c['list'][0]['elo']==1800 and c['sel']=='c:lichess:testuser'
        assert 'max=30' in calls[0]
        await pg.screenshot(path='/tmp/clon_user.png',full_page=True)
        await pg.click('[data-a="rivgo"]');await pg.wait_for_timeout(600)
        r=await J("__cm.riv()");print('contra el clon de TestUser:',r['game'],r['prof'])
        assert r['game']=='c:lichess:testuser' and r['prof']['sf']
        # resultado: no toca la liga
        await J("__cm.rivForce('w')");await pg.wait_for_timeout(300)
        r=await J("__cm.riv()");print('fin:',r['end'],'| liga:',r['sel']);assert r['end']['next'] is None
        eb=(await pg.locator('.endb').inner_text()).replace('\n',' | ');print('cuadro:',eb)
        hist=await J("JSON.parse(localStorage.getItem('cm-games')).slice(0,2).map(g=>[g.riv,g.rivN,g.res])");print('historial:',hist)
        # borrar el clon
        await J("window.scrollTo(0,document.body.scrollHeight)");await pg.click('[data-a="cldel"]');await pg.wait_for_timeout(200)
        c=await J("__cm.clon()");print('tras borrar:',len(c['list']),c['sel']);assert len(c['list'])==0 and c['sel']=='c:me'
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
