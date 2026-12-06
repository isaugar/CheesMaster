import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        # usuario con progreso previo: 12 victorias, 60 desafíos, una racha de 4 días
        await ctx.add_init_script("""if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);
          localStorage.setItem('cm-coach',JSON.stringify({elo:1230,seed:null,n:14,w:12,d:1,l:3,deck:[],hist:[],eh:[],mastered:2}));
          localStorage.setItem('cm-puz',JSON.stringify({r:1320,n:70,ok:60,st:2,best:7,seen:{},day:'',hist:[]}));
          localStorage.setItem('cm-racha',JSON.stringify({cur:2,best:4,last:'2026-11-30',frz:'',log:{},part:{}}));
          localStorage.setItem('cm-fin',JSON.stringify({dama:{s:3,n:1}}));
          localStorage.setItem('cm-games',JSON.stringify([{id:7,date:'2026-11-30',pc:'b',opp:1320,start:null,moves:['e2e4','e7e5'],res:'w',aids:false,exam:0,rated:true,why:'¡Jaque mate! Has ganado.'}]))}""")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        print('aviso inicial:',await J("document.querySelector('#toast').hidden?'':document.querySelector('#toast').textContent"))
        P=await J("__cm.log.p()");print('logros al entrar:',len(P),sorted(P))
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        print('tarjeta:',await J("[...document.querySelectorAll('#coach article')].find(a=>a.querySelector('h2').textContent==='Logros').innerText.replace(/\\n/g,' | ').slice(0,600)"))
        el=pg.locator('#coach article:has(h2:text("Logros"))');await el.screenshot(path='/tmp/log_card.png')
        # nuevo logro: 50 desafíos ya; llegar a 200 no; pasar la racha a 15 y Elo 1500
        await J("(()=>{const p=__cm.pst();p.best=15;p.ok=200;__cm.log.check()})()")
        print('aviso nuevo:',await J("document.querySelector('#toast').textContent"),'|',sorted(set(await J("Object.keys(__cm.log.p())"))-set(P)))
        await pg.click('#coach [data-a="logall"]');await pg.wait_for_timeout(200)
        print('todos:',await J("document.querySelectorAll('#coach .lo-it').length"),'conseguidos:',await J("document.querySelectorAll('#coach .lo-it.on').length"))
        await el.screenshot(path='/tmp/log_all.png')
        # recarga: no repite avisos
        await pg.reload();await pg.wait_for_timeout(1200)
        print('tras recargar:',await J("document.querySelector('#toast').hidden?'(sin aviso)':document.querySelector('#toast').textContent"))
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
