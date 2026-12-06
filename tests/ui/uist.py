import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json,random,sys
from playwright.async_api import async_playwright
random.seed(3)
OP=[['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6'],['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4'],['d2d4','d7d5','c2c4','e7e6','b1c3','g8f6'],['e2e4','e7e6','d2d4','d7d5','b1c3','g8f6']]
G=[]
for i in range(11):
    mv=OP[i%4]+['h2h3','h7h6']*int(5+i*2)
    pc='w' if i%3 else 'b';res=random.choice('wwdll')
    cls=[]
    for k in range(len(mv)):
        side='w' if k%2==0 else 'b';r=random.random()
        c='grave' if r<.04 else 'error' if r<.1 else 'impre' if r<.18 else ''
        cls.append({'c':c,'side':side})
    g={'id':1764000000000+i*86400000,'date':'2026-11-%d'%(10+i),'pc':pc,'opp':1200,'start':None,'moves':mv,'res':res,'aids':False,'exam':0,'rated':True}
    if i<8:g['an']={'done':True,'acc':[random.randint(60,92),88],'cls':cls,'ev':[]}
    if i==10:g.update({'src':'lichess','on':'Rival','ext':'li:z'})
    G.append(g)
G.sort(key=lambda g:-g['id'])
SEEN={str(i):(1 if random.random()<.6 else -1) for i in range(0,600,7)}
DARK=len(sys.argv)>1
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark' if DARK else 'light')
        await ctx.add_init_script("if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',%s);localStorage.setItem('cm-puz',JSON.stringify({r:1200,n:86,ok:50,st:0,best:4,seen:%s,day:'',hist:[]}))}"%(json.dumps(json.dumps(G)),json.dumps(SEEN)))
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300)
        el=pg.locator('#coach article:has(h2:text("Estadísticas"))')
        print(await el.inner_text())
        await el.screenshot(path='/tmp/st_%s.png'%('dark' if DARK else 'light'))
        await pg.click('#segSt [data-v="imp"]');await pg.wait_for_timeout(150)
        print('--- importadas:',(await el.inner_text())[:300].replace('\n',' | '))
        await pg.click('#segSt [data-v="here"]');await pg.wait_for_timeout(150)
        print('--- aquí:',(await el.inner_text())[:200].replace('\n',' | '))
        await pg.click('#segSt [data-v="all"]')
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
