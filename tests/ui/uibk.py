import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,json
from playwright.async_api import async_playwright
G=open(os.path.join(FIX,'games20.json')).read()
INIT="if(!sessionStorage.getItem('y')){sessionStorage.setItem('y',1);localStorage.setItem('cm-games',"+json.dumps(G)+");localStorage.setItem('cm-coach',JSON.stringify({elo:1180,n:20,w:8,d:2,l:10,auto:false,deck:[]}));localStorage.setItem('cm-racha',JSON.stringify({cur:6,best:9,last:'2026-11-30',frz:'',log:{},part:{}}));localStorage.setItem('cm-puz',JSON.stringify({r:1345,n:80,ok:50,st:0,best:7,seen:{},day:'',hist:[]}))}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        # A) con progreso: descargar y copiar código
        ca=await b.new_context(viewport={'width':390,'height':844},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
        await ca.add_init_script(INIT);pa=await ca.new_page();errs=[];pa.on('pageerror',lambda e:errs.append(str(e)))
        await pa.goto('http://127.0.0.1:8805/?test');await pa.wait_for_timeout(2000)
        await pa.click('#segMode [data-m="coach"]');await pa.wait_for_timeout(300)
        print('aviso sin copia:',await pa.evaluate("[...document.querySelectorAll('#coach .warn')].map(e=>e.textContent).join(' | ')"))
        async with pa.expect_download() as dl:await pa.click('#coach [data-a="bkfile"]')
        d=await dl.value;await d.save_as('/tmp/copia.json');import os
        print('archivo:',d.suggested_filename,round(os.path.getsize('/tmp/copia.json')/1024),'KB | nota:',await pa.evaluate("[...document.querySelectorAll('#coach .note')].map(e=>e.textContent).pop()"))
        await pa.click('#coach [data-a="bkcode"]');await pa.wait_for_timeout(800)
        code=await pa.evaluate("navigator.clipboard.readText()");print('código:',code[:12]+'…',len(code),'caracteres | aviso:',await pa.text_content('#toast'))
        await pa.screenshot(path='/tmp/bk1.png',full_page=False)
        # B) navegador vacío: restaurar desde archivo
        cb=await b.new_context(viewport={'width':390,'height':844});pb=await cb.new_page();pb.on('pageerror',lambda e:errs.append(str(e)))
        await pb.goto('http://127.0.0.1:8805/?test');await pb.wait_for_timeout(2000);await pb.click('#segMode [data-m="coach"]');await pb.wait_for_timeout(300)
        await pb.click('#coach [data-a="bkrest"]');await pb.set_input_files('#bkFile','/tmp/copia.json');await pb.wait_for_timeout(800)
        print('B confirmar:',await pb.evaluate("document.querySelector('#coach .tipbox').innerText.replace(/\\n/g,' ')"))
        await pb.screenshot(path='/tmp/bk2.png')
        await pb.click('#coach [data-a="bkyes"]');await pb.wait_for_timeout(2500)
        print('B tras restaurar:',await pb.evaluate("JSON.stringify({partidas:__cm.games().length,an:!!__cm.games()[0].an,elo:__cm.coach().elo,racha:__cm.hoy().racha.best,puz:JSON.parse(localStorage.getItem('cm-puz')).r})"))
        # C) restaurar desde código y entradas malas
        cc=await b.new_context(viewport={'width':390,'height':844});pc=await cc.new_page();pc.on('pageerror',lambda e:errs.append(str(e)))
        await pc.goto('http://127.0.0.1:8805/?test');await pc.wait_for_timeout(2000);await pc.click('#segMode [data-m="coach"]');await pc.wait_for_timeout(300);await pc.click('#coach [data-a="bkrest"]')
        for t in ['hola','CM1.'+code[4:200],'{"app":"otra","data":{}}','']:
            await pc.fill('#bkIn',t);await pc.click('#coach [data-a="bkgo"]');await pc.wait_for_timeout(500)
            print('  entrada mala',repr(t[:14]),'→',await pc.evaluate("(document.querySelector('#coach .bkr .warn')||{}).textContent"))
        await pc.fill('#bkIn',code);await pc.click('#coach [data-a="bkgo"]');await pc.wait_for_timeout(800)
        print('C confirmar:',await pc.evaluate("(document.querySelector('#coach .tipbox')||{innerText:'—'}).innerText.split('\\n')[0]"))
        await pc.click('#coach [data-a="bkx"]');await pc.wait_for_timeout(200);print('  cancelar no cambia nada:',await pc.evaluate("__cm.games().length"))
        await pc.click('#coach [data-a="bkrest"]');await pc.fill('#bkIn',code);await pc.click('#coach [data-a="bkgo"]');await pc.wait_for_timeout(800);await pc.click('#coach [data-a="bkyes"]');await pc.wait_for_timeout(2500)
        print('C tras restaurar:',await pc.evaluate("JSON.stringify({partidas:__cm.games().length,an:!!__cm.games()[0].an,elo:__cm.coach().elo})"))
        print('errs',errs);await b.close()
asyncio.run(main())
