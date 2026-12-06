import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json,sys
from playwright.async_api import async_playwright
INIT=r"""
if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);
 const D=k=>{const d=new Date(Date.now()-k*864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 const SC=window.__SC||'';
 if(SC==='weak'){const cls=[];for(let i=0;i<20;i++)cls.push({c:i%5===0?'error':'',side:i%2?'b':'w',th:i%5===0?'horquilla':undefined});
   localStorage.setItem('cm-games',JSON.stringify([{id:1,date:D(1),pc:'w',opp:1000,start:null,moves:Array(20).fill('e2e4'),sans:Array(20).fill('e4'),res:'l',aids:false,exam:0,rated:true,an:{done:true,ev:[],cls,acc:[70,90]}}]))}
 if(SC==='rest'){localStorage.setItem('cm-racha',JSON.stringify({cur:4,best:6,last:D(2),frz:'',log:{[D(2)]:1,[D(3)]:1,[D(4)]:1,[D(5)]:1},part:{}}))}
 if(SC==='broken'){localStorage.setItem('cm-racha',JSON.stringify({cur:4,best:6,last:D(3),frz:'',log:{[D(3)]:1},part:{}}))}
 if(SC==='tip'){localStorage.setItem('cm-racha',JSON.stringify({cur:0,best:2,last:D(9),frz:'',log:{},part:{[D(1)]:.2,[D(2)]:0,[D(3)]:.3}}));localStorage.setItem('cm-hoy',JSON.stringify({day:D(1),min:20,goals:[{k:'puz',n:4,th:'all'}],p:{puz:1},ann:{},done:false}))}
 if(SC==='week'){const log={};for(let k=1;k<=7;k++)log[D(k)]=1;localStorage.setItem('cm-racha',JSON.stringify({cur:7,best:7,last:D(1),frz:'',log,part:{}}));localStorage.setItem('cm-hoyMin','10')}
}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        async def page(sc):
            ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
            await ctx.add_init_script(f"window.__SC='{sc}';"+INIT)
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1800)
            return pg,errs
        J=lambda pg,s:pg.evaluate(s)
        async def solve(pg,i):
            await J(pg,f"__cm.puz({i})")
            for t in range(40):
                if await J(pg,"__cm.act().st")=='ask':break
                await pg.wait_for_timeout(60)
            sol=await J(pg,"__cm.act().list[0].sol")
            for k in range(0,len(sol),2):
                for t in range(60):
                    if await J(pg,"__cm.turn()") and not await J(pg,"__cm.busy()"):break
                    await pg.wait_for_timeout(60)
                await J(pg,f"__cm.uci('{sol[k]}')")
            await pg.wait_for_timeout(300)
        # 1) usuario nuevo
        pg,errs=await page('')
        await pg.screenshot(path='/tmp/h0.png')
        print('píldora:',await J(pg,"document.getElementById('hoyPill').textContent"))
        await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('objetivos:',await J(pg,"[...document.querySelectorAll('#hoyIn [data-a=hoy]')].map(e=>e.innerText.replace(/\\n/g,' | ')).join(' ## ')"))
        await pg.screenshot(path='/tmp/h1.png')
        for i in (40,41,42,43):
            await solve(pg,i)
            print(' desafío',i,'→',await J(pg,"(document.querySelector('.hoyl')||{}).textContent"),'| toast:',await J(pg,"document.getElementById('toast').hidden?'':document.getElementById('toast').textContent"))
        # aprender: botón del objetivo
        await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300);await pg.click('#hoyIn [data-a=hoy][data-k=learn]');await pg.wait_for_timeout(500)
        print('aprender abre:',await J(pg,"JSON.stringify(__cm.state())"),await pg.text_content('#status'))
        # partida de hoy analizada
        await J(pg,"""(()=>{const h=__cm.hoy().hoy;const gs=__cm.games();gs.unshift({id:9,date:h.day,pc:'w',opp:1000,start:null,moves:Array(24).fill('e2e4'),sans:Array(24).fill('e4'),res:'w',aids:false,exam:0,rated:true});})()""")
        await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('partida sin analizar:',await J(pg,"document.querySelector('#hoyIn [data-k=game]').innerText.replace(/\\n/g,' | ')"),'| toast:',await J(pg,"document.getElementById('toast').textContent"))
        await J(pg,"__cm.games()[0].an={done:true,ev:[],cls:[],acc:[90,95]}")
        await J(pg,"__cm.hoy().hoy.p.learn=3")
        await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('todo:',await J(pg,"document.getElementById('toast').textContent"),'|',await J(pg,"JSON.stringify(__cm.hoy().racha)"))
        await pg.screenshot(path='/tmp/h2.png');await J(pg,"window.scrollTo(0,0)");await pg.screenshot(path='/tmp/h2b.png')
        print('errs',errs);await pg.context.close()
        # 2) tema débil
        pg,errs=await page('weak')
        print('débil:',await J(pg,"JSON.stringify(__cm.hoy().hoy.goals[0])"))
        await solve(pg,40);print(' colgada no cuenta:',await J(pg,"__cm.hoy().hoy.p.puz"))
        print('errs',errs);await pg.context.close()
        # 3) día libre
        pg,errs=await page('rest');await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('día libre:',await J(pg,"document.querySelector('.hoyc').innerText.split('\\n').slice(0,4).join(' | ')"))
        await J(pg,"(()=>{const h=__cm.hoy().hoy;h.p.puz=99;h.p.learn=99;h.goals=h.goals.filter(g=>g.k!=='game')})()");await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print(' tras cumplir:',await J(pg,"JSON.stringify(__cm.hoy().racha)"))
        await pg.screenshot(path='/tmp/h3.png');print('errs',errs);await pg.context.close()
        # 4) racha rota
        pg,errs=await page('broken');await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('rota:',await J(pg,"document.querySelector('.rch').textContent"))
        await J(pg,"(()=>{const h=__cm.hoy().hoy;h.p.puz=99;h.p.learn=99;h.goals=h.goals.filter(g=>g.k!=='game')})()");await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print(' tras cumplir:',await J(pg,"JSON.stringify(__cm.hoy().racha)"));print('errs',errs);await pg.context.close()
        # 5) consejo de bajar
        pg,errs=await page('tip');await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('consejo:',await J(pg,"(document.querySelector('.tipbox')||{}).innerText"),'| parte de ayer:',await J(pg,"JSON.stringify(__cm.hoy().racha.part)"))
        await pg.click('.tipbox [data-a=hoymin]');await pg.wait_for_timeout(300)
        print(' ahora:',await J(pg,"JSON.stringify(__cm.hoy().hoy.goals.map(g=>g.k+g.n))"))
        await pg.screenshot(path='/tmp/h4.png');print('errs',errs);await pg.context.close()
        # 6) semana completa
        pg,errs=await page('week');await pg.keyboard.press('Escape');await pg.evaluate("document.getElementById('hoyPill').click()");await pg.wait_for_timeout(300)
        print('semana:',await J(pg,"(document.querySelector('.tipbox')||{}).innerText"))
        await pg.screenshot(path='/tmp/h5.png');print('errs',errs);await pg.context.close()
        await b.close()
asyncio.run(main())
