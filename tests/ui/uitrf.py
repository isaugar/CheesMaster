import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json,random
from playwright.async_api import async_playwright
random.seed(5)
def game(i):
    mv=[]
    return {'id':1764000000000+i*9e7,'date':'2026-11-%d'%(i%28+1),'pc':'w' if i%2 else 'b','opp':1200+i*10,'start':None,'moves':['e2e4','e7e5','g1f3','b8c6'][:2+i%3],'res':'wdl'[i%3],'aids':False,'exam':0,'rated':True}
SEEN={str(random.randint(0,3000)):random.choice([1,-1]) for _ in range(300)}
INIT="""if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-coach',JSON.stringify({elo:1288,seed:null,n:14,w:9,d:2,l:3,deck:[],hist:[],eh:[]}));localStorage.setItem('cm-games',%s);localStorage.setItem('cm-puz',JSON.stringify({r:1410,n:300,ok:200,st:0,best:9,seen:%s,day:'',hist:[]}));localStorage.setItem('cm-fin',JSON.stringify({dama:{s:3,n:1}}))}"""%(json.dumps(json.dumps([game(i) for i in range(12)])),json.dumps(SEEN))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(200)
        await pg.click('#coach [data-a="trfgo"]');await pg.wait_for_timeout(600)
        T=await J("__cm.trf()");print('enlace:',len(T['link']),T['link'][:60],'qr:',T['qr'],'esencial:',T['ess'])
        el=pg.locator('#coach article:has(h2:text("Pasar a otro dispositivo"))');await el.screenshot(path='/tmp/trf_card.png')
        print('módulos del QR:',await J("(()=>{const v=document.querySelector('.qrbox svg');return v&&v.getAttribute('viewBox')})()"))
        await pg.click('#coach [data-a="trfbig"]');await pg.wait_for_timeout(100);print('ampliado:',await J("!!document.querySelector('.qrbig')"));await pg.screenshot(path='/tmp/trf_big.png')
        await pg.click('.qrbig');await pg.wait_for_timeout(100);print('cerrado:',not await J("!!document.querySelector('.qrbig')"))
        link=T['link'].replace('https://isaugar.github.io/CheesMaster/','http://127.0.0.1:8805/')
        # otro dispositivo (contexto nuevo, con un progreso distinto)
        ctx2=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        await ctx2.add_init_script("if(!sessionStorage.getItem('z')){sessionStorage.setItem('z',1);localStorage.setItem('cm-coach',JSON.stringify({elo:900,seed:null,n:6,w:1,d:0,l:5,deck:[],hist:[],eh:[]}))}")
        p2=await ctx2.new_page();p2.on('pageerror',lambda e:errs.append('2:'+str(e)))
        await p2.goto(link);await p2.wait_for_timeout(1500)
        print('hash limpio:',await p2.evaluate("location.hash"),'| aviso:',await p2.evaluate("(document.querySelector('#trfOv')||{}).innerText"))
        await p2.screenshot(path='/tmp/trf_recv.png')
        await p2.click('#trfOv [data-a="trfyes"]');await p2.wait_for_timeout(1800)
        print('cargado:',await p2.evaluate("JSON.parse(localStorage.getItem('cm-coach')).elo"),await p2.evaluate("JSON.parse(localStorage.getItem('cm-games')).length"),await p2.evaluate("Object.keys(JSON.parse(localStorage.getItem('cm-puz')).seen).length"),'| overlay:',await p2.evaluate("!!document.querySelector('#trfOv')"))
        # «ahora no» y pegar el enlace en Restaurar
        p3=await ctx2.new_page();await p3.goto(link);await p3.wait_for_timeout(1200);await p3.click('#trfOv [data-a="trfno"]');await p3.wait_for_timeout(100)
        print('ahora no:',await p3.evaluate("!!document.querySelector('#trfOv')"),await p3.evaluate("location.hash"))
        p5=await ctx2.new_page();await p5.goto('http://127.0.0.1:8805/?test');await p5.wait_for_timeout(1000);await p5.click('#segMode [data-m="coach"]');await p5.click('#coach [data-a="bkrest"]');await p5.fill('#bkIn',link);await p5.click('#coach [data-a="bkgo"]');await p5.wait_for_timeout(400)
        print('enlace pegado en Restaurar:',(await p5.evaluate("(document.querySelector('#coach .tipbox')||{}).innerText||''"))[:90].replace('\n',' | '))
        bad=link[:-40]+'xx'
        p4=await ctx2.new_page();await p4.goto(bad);await p4.wait_for_timeout(1200);print('enlace roto:',await p4.evaluate("document.querySelector('#toast').hidden?'':document.querySelector('#toast').textContent"),await p4.evaluate("!!document.querySelector('#trfOv')"))
        print('errores JS:',errs)
        await b.close()
if __name__=="__main__":asyncio.run(main())
