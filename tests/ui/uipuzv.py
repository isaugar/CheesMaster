# Desafíos: claves fijas. Lo que habías hecho con la lista vieja (por número) se pasa a la clave de cada desafío,
# y al añadir desafíos nuevos no se pierde ni se mezcla
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio,json
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/'
V1=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','tools','puzzles_v1.txt')).read().strip().split(',')
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        old={'r':1200,'n':40,'ok':30,'st':2,'best':5,'seen':{'0':1,'5':-1,'707':1,'9999':1},'day':'','hist':[{'id':5,'w':0,'d':-8,'r':900},{'id':707,'w':1,'d':6,'r':1500}]}
        c=await b.new_context(viewport={'width':390,'height':844})
        await c.add_init_script("if(!sessionStorage.y){sessionStorage.y=1;localStorage.setItem('cm-hello','1');localStorage.setItem('cm-ajd1','1');localStorage.setItem('cm-puz',%s)}"%json.dumps(json.dumps(old)))
        pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(U);await pg.wait_for_timeout(1200)
        s=await pg.evaluate("JSON.parse(localStorage.getItem('cm-puz'))");print('pasado:',s['seen'],[h['id'] for h in s['hist']],s.get('pv'))
        assert s['pv']==2 and s['seen']=={V1[0]:1,V1[5]:-1,V1[707]:1} and [h['id'] for h in s['hist']]==[V1[5],V1[707]] and s['r']==1200
        await pg.reload();await pg.wait_for_timeout(1000);assert (await pg.evaluate("JSON.parse(localStorage.getItem('cm-puz'))"))['seen']==s['seen']   # una sola vez
        await c.close()
        # los 708 de antes siguen en la app, y no hay dos con la misma clave
        c=await b.new_context();pg=await c.new_page();await pg.goto(U+'?test');await pg.wait_for_timeout(900)
        r=await pg.evaluate("v=>__cm.x(`[PUZ.length,new Set(PUZ.map(p=>p.id)).size,${JSON.stringify(v)}.filter(k=>PUZ_BY[k]).length]`)",V1);print('desafíos:',r)
        assert r[0]==r[1] and r[2]==708 and r[0]>=900
        print('errores:',errs);assert not errs
        await b.close();print('OK uipuzv')
asyncio.run(main())
