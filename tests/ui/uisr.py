import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
INIT=r"""if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);
const D=k=>{const d=new Date(Date.now()+k*864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
localStorage.setItem('cm-games',JSON.stringify([{id:1,date:D(-1),pc:'w',opp:1000,start:null,moves:['e2e4','e7e5'],res:'l',aids:false,exam:0,rated:false,an:{done:true,ev:[],cls:[{c:'',side:'w'},{c:'',side:'b'}],acc:[90,90]}}]));
localStorage.setItem('cm-coach',JSON.stringify({elo:1000,n:6,w:3,d:0,l:3,auto:false,deck:[
 {fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',best:'d1d8',acc:['d1d8'],th:'mate',played:'h3',g:1},
 {fen:'k7/8/1K6/8/8/8/8/7R w - - 0 1',best:'h1h8',acc:['h1h8'],th:'mate',played:'Th2',g:1,box:2,due:D(0)},
 {fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1',best:'h5f7',acc:['h5f7'],th:'mate',played:'d3',g:1,box:4,due:D(-2)},
 {fen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',best:'a1a8',acc:['a1a8'],th:'mate',played:'h3',g:1,box:1,due:D(3)}]}))}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844});await ctx.add_init_script(INIT)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2000)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        plan=lambda:J("[...document.querySelectorAll('#coach [data-a=plan]')].map(e=>e.innerText.replace(/\\n/g,' — ')).filter(t=>/error/i.test(t)).join(' || ')")
        print('plan:',await plan())
        await pg.click('#coach [data-a="plan"]:has-text("para hoy")');await pg.wait_for_timeout(500)
        order=await J("__cm.act().list.map(e=>e.sol[0])");print('orden del repaso (más atrasado primero):',order)
        async def wait_ask():
            for t in range(40):
                if await J("__cm.act().st")=='ask':return
                await pg.wait_for_timeout(60)
        # 1: caja 4 atrasado → acierto → dominado
        await wait_ask();await J(f"__cm.uci('{order[0]}')");await pg.wait_for_timeout(400)
        print('1',await J("document.querySelector('#panel .ln').textContent"))
        await pg.click('#panel [data-a="next"]');await wait_ask()
        # 2: sin caja (antiguo) → fallo primero y luego acierto → vuelve mañana
        L=await J("__cm.legal()");wrong=[u for u in L if u!=order[1]][0];await J(f"__cm.uci('{wrong}')");await pg.wait_for_timeout(300);await J(f"__cm.uci('{order[1]}')");await pg.wait_for_timeout(400)
        print('2',await J("document.querySelector('#panel .ln').textContent"))
        await pg.click('#panel [data-a="next"]');await wait_ask()
        # 3: caja 2 → acierto → +7 días
        await J(f"__cm.uci('{order[2]}')");await pg.wait_for_timeout(400);print('3',await J("document.querySelector('#panel .ln').textContent"))
        print('mazo:',await J("JSON.stringify(__cm.coach().deck.map(d=>[d.best,d.box,d.due]))"),'| dominados:',await J("__cm.coach().mastered"))
        await pg.click('#panel [data-a="coach"]');await pg.wait_for_timeout(300);print('plan después:',await plan())
        # repasar por adelantado
        await pg.click('#coach [data-a="plan"]:has-text("al día")');await pg.wait_for_timeout(500);await wait_ask()
        f=await J("__cm.act().list[0].sol[0]");await J(f"__cm.uci('{f}')");await pg.wait_for_timeout(400)
        print('adelantado:',await J("document.querySelector('#panel .ln').textContent"),'|',await J("JSON.stringify(__cm.coach().deck.map(d=>[d.best,d.box,d.due]))"))
        print('objetivo «aprender» con 0 pendientes:',await J("JSON.stringify(__cm.hoy().hoy.goals.map(g=>g.k))"))
        print('errs',errs);await b.close()
asyncio.run(main())
