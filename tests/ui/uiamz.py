# Caza de amenazas: detección (capturas que ganan material y mates), marcar, comprobar, defenderse, serie y récord
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
POS={'colgado':'3qk3/8/8/3N4/8/8/8/4K3 w - - 0 1','mate':'r5k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1','defendido':'3qk3/8/8/3N4/4P3/8/8/4K3 w - - 0 1','calidad':'4k3/1b6/8/3R4/4P3/8/8/4K3 w - - 0 1'}
def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        # 1) detección
        for k,f in POS.items():
            r=await J(f"(()=>{{const L=amzThr('{f}');return L.map(x=>[x.san,x.kind,x.gain,x.def])}})()");print(k,r)
            if k=='colgado':assert len(r)==1 and r[0][1]=='mat' and r[0][2]==3 and r[0][3]==False
            if k=='mate':assert len(r)==1 and r[0][1]=='mate'
            if k=='defendido':assert r==[]
            if k=='calidad':assert len(r)==1 and r[0][2]==2 and r[0][3]==True
        # 2) sin partidas: posiciones de los desafíos, con y sin amenazas
        r=await J("(()=>{const L=amzPool();return[L.length,L.filter(e=>e.thr.length).length,L.filter(e=>!e.thr.length).length,L.every(e=>e.src==='p'),L.every(e=>amzG(e.thr).length<=3)]})()")
        print('desafíos:',r);assert r[0]==10 and r[1]>=5 and r[2]>=1 and r[3] and r[4]
        # 3) serie con posiciones conocidas
        await pg.click('#tabs [data-tab="reto"]') if await pg.locator('#tabs [data-tab="reto"]').count() else None
        await J("amzIntro()");await pg.wait_for_timeout(300);await pg.locator('.frame').screenshot(path='/tmp/amz_intro.png') if W<600 else None
        await pg.click('[data-a="amzgo"]');await pg.wait_for_timeout(400)
        await J("act.list=['colgado','defendido','mate','calidad'].map(k=>({fen:({colgado:'%s',mate:'%s',defendido:'%s',calidad:'%s'})[k],me:'w',thr:amzThr(({colgado:'%s',mate:'%s',defendido:'%s',calidad:'%s'})[k]),last:null,src:'p'}));act.i=0;amzLoad()"%(tuple(POS[k] for k in ['colgado','mate','defendido','calidad'])*2))
        await pg.wait_for_timeout(300)
        r=await J("[act.st,T,pc,boardBottom(),canMove()]");print('marcar:',r);assert r==['mark','b','b','w',True]
        # a) pieza colgada: marca Dxd5, comprueba y defiéndete
        await pg.click(f'[data-sq="{sq("d8")}"]');await pg.click(f'[data-sq="{sq("d5")}"]');await pg.wait_for_timeout(200)
        r=await J("[act.marks.map(m=>m.san),B[sqi('d5')]]");print('marca:',r);assert r==[['Dxd5'],'N']
        await pg.locator('.frame').screenshot(path='/tmp/amz_mark.png')
        await pg.click('[data-a="amzcheck"]');await pg.wait_for_timeout(200)
        t=await pg.locator('#panel').inner_text() if await pg.locator('#panel').count() else await pg.inner_text('body');print('resultado:',[l for l in t.split('\n') if 'Dxd5' in l or 'Las has' in l][:3])
        r=await J("[act.st,act.ok,act.best&&act.best.net>=-1]");assert r==['res',1,True]
        await pg.locator('.frame').screenshot(path='/tmp/amz_res.png')
        await pg.click('[data-a="amzdef"]');await pg.wait_for_timeout(200)
        r=await J("[act.st,T,pc,canMove()]");print('defensa:',r);assert r==['def','w','w',True]
        # primero una mala (el rey se aleja): debe avisar; luego el caballo se va
        await pg.click(f'[data-sq="{sq("e1")}"]');await pg.click(f'[data-sq="{sq("f2")}"]');await pg.wait_for_timeout(200)
        r=await J("[act.st,act.tries,act.msg.replace(/<[^>]+>/g,'')]");print('mala:',r);assert r[0]=='def' and r[1]==1 and 'Dxd5' in r[2]
        await pg.click(f'[data-sq="{sq("d5")}"]');await pg.click(f'[data-sq="{sq("c3")}"]');await pg.wait_for_timeout(200)
        r=await J("[act.st,act.dok,act.dn]");print('buena:',r);assert r==['defok',0,1]
        await pg.click('[data-a="amznext"]');await pg.wait_for_timeout(200)
        # b) defendido: marcar Dxd5 es un fallo (no gana nada)
        await pg.click(f'[data-sq="{sq("d8")}"]');await pg.click(f'[data-sq="{sq("d5")}"]');await pg.click('[data-a="amzcheck"]');await pg.wait_for_timeout(200)
        r=await J("[act.st,act.ok,act.r.bad.length,act.best]");print('defendido:',r);assert r[0]=='res' and r[1]==1 and r[2]==1 and r[3] is None
        await pg.click('[data-a="amznext"]');await pg.wait_for_timeout(200)
        # c) mate en la última fila: «No amenaza nada» es un error; luego defensa con h3
        r=await J("act.marks.length");await pg.click('[data-a="amzcheck"]');await pg.wait_for_timeout(200)
        r=await J("[act.st,act.ok,act.r.miss]");print('mate:',r);assert r==['res',1,['mate']]
        await pg.click('[data-a="amzdef"]');await pg.click(f'[data-sq="{sq("h2")}"]');await pg.click(f'[data-sq="{sq("h3")}"]');await pg.wait_for_timeout(200)
        r=await J("[act.st,act.dok]");print('h3:',r);assert r==['defok',1]
        await pg.click('[data-a="amznext"]');await pg.wait_for_timeout(200)
        # d) la calidad: dos fallos de defensa y se ve la solución
        await pg.click(f'[data-sq="{sq("b7")}"]');await pg.click(f'[data-sq="{sq("d5")}"]');await pg.click('[data-a="amzcheck"]');await pg.wait_for_timeout(200)
        await pg.click('[data-a="amzdef"]')
        for _ in range(2):
            await pg.click(f'[data-sq="{sq("e1")}"]');await pg.click(f'[data-sq="{sq("e2" if _==0 else "d1")}"]');await pg.wait_for_timeout(150)
            if await J("act.st")=='sol':break
            await J("loadStart(act.list[act.i].fen);pc=act.me;render()")
        r=await J("[act.st,act.best.san,act.ok]");print('solución:',r);assert r[0]=='sol' and r[2]==2
        await pg.locator('.frame').screenshot(path='/tmp/amz_sol.png')
        await pg.click('[data-a="amznext"]');await pg.wait_for_timeout(300)
        r=await J("[act.st,act.ok,amzRec.n,amzRec.best]");print('fin:',r);assert r==['done',2,1,2]
        t=await pg.inner_text('body');assert '2 de 4' in t
        # 4) con partidas tuyas: posiciones de tus partidas
        await J("""(()=>{let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const G=[];
          for(let k=0;k<6;k++){const mv=[];withSaved(()=>{setPos(START_FEN);for(let i=0;i<50;i++){const L=legal();if(!L.length)break;const m=L[Math.floor(rnd()*L.length)];mv.push(uci(m));make(m)}});
            G.push({id:800+k,date:'2026-12-0'+(k+1),pc:k%2?'b':'w',opp:1200,start:null,moves:mv,res:'l',aids:false,why:'x'})}games=G.concat(games);saveGames()})()""")
        r=await J("(()=>{const L=amzPool();return[L.length,L.filter(e=>e.src==='g').length,L.filter(e=>e.src==='g'&&e.last).length]})()");print('tus partidas:',r);assert r[1]>=3 and r[1]==r[2]
        await J("amzStart()");await pg.wait_for_timeout(300)
        t=await pg.inner_text('body');print('origen:',[l for l in t.split('\n') if 'De tu partida' in l or 'Posición de una' in l][:1])
        await pg.locator('.frame').screenshot(path='/tmp/amz_game.png')
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
