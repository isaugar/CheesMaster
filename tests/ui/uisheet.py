import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        for scheme,vp,name in (('light',{'width':390,'height':844},'sh1'),('dark',{'width':390,'height':844},'sh2'),('light',{'width':1280,'height':800},'sh3')):
            ctx=await b.new_context(viewport=vp,device_scale_factor=2,color_scheme=scheme);pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
            await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2000)
            await pg.click('#segQ [data-q="0"]');await pg.click('#segTc [data-tc="0"]');await pg.wait_for_timeout(300)
            await J("__cm.uci('e2e4')");await pg.wait_for_timeout(100)
            await pg.click('#hoyPill');await pg.wait_for_timeout(2500)
            if name=='sh1':
                print('máquina respondió con la ventana abierta:',await J("document.getElementById('moves').innerText.replace(/\\n/g,' ')"),'| foco en cerrar:',await J("document.activeElement.className"))
                await pg.screenshot(path=f'/tmp/{name}.png')
                await pg.click('#hoyIn [data-a=hoy][data-k=game]');await pg.wait_for_timeout(300)
                print('objetivo partida durante la partida:',await J("document.getElementById('toast').textContent"),'| partida intacta:',await J("document.getElementById('moves').innerText.replace(/\\n/g,' ')"),'| ventana cerrada:',await J("document.getElementById('hoyDlg').hidden"))
                await pg.click('#hoyPill');await pg.wait_for_timeout(300);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
                print('Escape cierra:',await J("document.getElementById('hoyDlg').hidden"),'| foco vuelve a:',await J("document.activeElement.id"),'| scroll bloqueado quitado:',not await J("document.body.classList.contains('noscroll')"))
            else:await pg.screenshot(path=f'/tmp/{name}.png')
            print(name,'errs',errs);await ctx.close()
        await b.close()
asyncio.run(main())
