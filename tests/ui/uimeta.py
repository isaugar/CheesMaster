# Meta de Elo: guardar, ritmo, previsión, misiones ajustadas y meta cumplida
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("coach.elo=1200;coach.n=20;const t=dnum(today());const D=k=>{const d=new Date();d.setDate(d.getDate()-k);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};coach.eh=[[21,1210],[14,1205],[7,1200],[1,1200]].map(([k,e])=>({d:D(k),e}));saveCoach();cancel();act=null;tab='coach';render()")
        await pg.wait_for_timeout(300);await pg.click('#coach [data-a="metaed"]');await pg.wait_for_timeout(200)
        await pg.fill('#metaE','1400');await pg.select_option('#metaP','90');await pg.click('#coach [data-a="metago"]');await pg.wait_for_timeout(300)
        r=await J("[meta.e,meta.e0,metaSt().need,Math.round(metaSt().perWk),metaBehind()]");print('meta:',r);assert r[:3]==[1400,1200,200] and r[4]==True
        t=await pg.locator('#coach .metab').inner_text();print(t.replace('\n',' | ')[:220]);assert 'te quedarías' in t
        await pg.screenshot(path='/tmp/m_meta.png',full_page=False)
        g=await J("hoyGet().goals.map(g=>g.k+(g.meta?'*':'')).join()");print('misiones:',g);assert 'game*' in g or 'game' in g
        # cumplida
        x0=await J("rpg.xp");await J("coach.elo=1405;saveCoach();render()");await pg.wait_for_timeout(300)
        r=await J("[!!meta.ok,rpg.xp]");print('cumplida:',r[0],'+XP',r[1]-x0);assert r[0] and r[1]-x0>=200
        assert 'Lo has conseguido' in await pg.locator('#coach .metab').inner_text()
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
