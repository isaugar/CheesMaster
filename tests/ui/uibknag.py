# Copias sin pensar: aviso arriba para guardar la copia y guardado con el menú de compartir (o descarga)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio
from playwright.async_api import async_playwright
IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        pg=await (await b.new_context(viewport={'width':390,'height':844},accept_downloads=True)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        vis=lambda:J("!$('bkNag').hidden")
        await J("duo=false;bkNagFx=true;tab='play';newGame();render()");assert not await vis()   # sin progreso, nada
        await J("pst.n=12;render()");assert await vis()
        t=await pg.locator('#bkNag').inner_text();print('aviso:',t.replace('\n',' | ')[:160]);assert 'Solo vive en este navegador' in t
        await pg.locator('#bkNag').screenshot(path='bknag.png')
        # a mitad de partida no aparece
        await J("cancel();applyMove(legal().find(m=>uci(m)==='e2e4'));render()");assert not await vis()
        await J("newGame();render()");assert await vis()
        # ni a mitad de un ejercicio
        await J("amzIntro()");assert not await vis()
        await J("cancel();act=null;tab='play';newGame();render()");assert await vis()
        # «Ahora no»: se aplaza unos días
        await pg.click('#bkNag [data-a="bklater"]');await pg.wait_for_timeout(200);assert not await vis()
        r=await J("store.get('bkSnooze',0)-dnum(today())");assert r==3,r
        await J("store.set('bkSnooze',0);render()");assert await vis()
        # «Guardar copia» con el menú de compartir
        await J("bkShareFx=true;window.__sh=[];navigator.canShare=o=>true;navigator.share=async o=>{__sh.push(o.files[0].name)}")
        await pg.click('#bkNag [data-a="bknow"]');await pg.wait_for_timeout(300)
        r=await J("[__sh,store.get('bkLast',''),store.get('bkSig','')===actSig(),!$('bkNag').hidden]");print('compartir:',r)
        assert len(r[0])==1 and r[0][0].endswith('.json') and r[1]==await J("today()") and r[2] and r[3]==False
        # sin avanzar no vuelve, aunque pasen días; si avanzas, sí
        await J("store.set('bkLast',(()=>{const d=new Date(Date.now()-10*864e5);return d.toISOString().slice(0,10)})());render()");assert not await vis()
        await J("pst.n++;render()");assert await vis()
        t=await pg.locator('#bkNag').inner_text();assert 'hace 10 días' in t and 'has avanzado' in t,t
        await J("persistOK=true;render()");assert not await vis()   # si el navegador protege los datos, cada dos semanas
        await J("persistOK=false;render()")
        # Android: si no acepta .json, va como .txt; si cancelas, no cuenta
        await J("__sh=[];navigator.canShare=o=>o.files[0].name.endsWith('.txt')");await pg.click('#bkNag [data-a="bknow"]');await pg.wait_for_timeout(300)
        r=await J("__sh");print('android:',r);assert r and r[0].endswith('.txt')
        old="store.set('bkLast',(()=>{const d=new Date(Date.now()-10*864e5);return d.toISOString().slice(0,10)})());pst.n++;"
        await J(old+"navigator.canShare=o=>true;navigator.share=async o=>{throw new DOMException('x','AbortError')};render()");assert await vis()
        await pg.click('#bkNag [data-a="bknow"]');await pg.wait_for_timeout(300);assert await vis()
        # si compartir no se puede, se descarga
        await J("navigator.share=async o=>{throw new DOMException('x','NotAllowedError')}")
        async with pg.expect_download() as d:
            await pg.click('#bkNag [data-a="bknow"]')
        dl=await d.value;print('descarga:',dl.suggested_filename);assert dl.suggested_filename.endswith('.json')
        await pg.wait_for_timeout(300);assert not await vis()
        # iPhone sin instalar: desde el primer día
        pi=await (await b.new_context(viewport={'width':390,'height':844},user_agent=IOS)).new_page();pi.on('pageerror',lambda e:errs.append(str(e)))
        await pi.goto('http://127.0.0.1:8805/?test');await pi.wait_for_timeout(1200)
        JI=lambda s:pi.evaluate("s=>__cm.x(s)",s)
        await JI("bkNagFx=true;pst.n=3;render()");t=await pi.locator('#bkNag').inner_text();print('iPhone:',t[:120].replace('\n',' '));assert 'Safari puede borrarlo' in t
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
