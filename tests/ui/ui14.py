import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        for touch in (False,True):
            ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=touch,is_mobile=touch,permissions=['clipboard-read','clipboard-write'])
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            J=lambda s:pg.evaluate(s)
            await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
            await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(300)
            await pg.evaluate("document.getElementById('board').scrollIntoView({block:'center'})");await pg.wait_for_timeout(200)
            async def center(sq):
                bb=None
                for _ in range(20):  # el tablero se redibuja a menudo: si la casilla se acaba de sustituir, se vuelve a medir
                    bb=await pg.locator(f'[data-sq="{sq}"]').bounding_box()
                    if bb:break
                    await pg.wait_for_timeout(50)
                return bb['x']+bb['width']/2,bb['y']+bb['height']/2
            async def dragmove(a,c):
                x1,y1=await center(a);x2,y2=await center(c)
                if touch:
                    # arrastre táctil con eventos de puntero
                    await pg.evaluate(f"""(()=>{{const fire=(t,x,y,el)=>(el||document.elementFromPoint(x,y)).dispatchEvent(new PointerEvent(t,{{bubbles:true,clientX:x,clientY:y,pointerId:7,pointerType:'touch',isPrimary:true}}));
                      fire('pointerdown',({x1}),({y1}));for(let i=1;i<=8;i++)fire('pointermove',({x1})+(({x2})-({x1}))*i/8,({y1})+(({y2})-({y1}))*i/8,document);fire('pointerup',{x2},{y2},document)}})()""")
                else:
                    await pg.mouse.move(x1,y1);await pg.mouse.down();await pg.mouse.move((x1+x2)/2,(y1+y2)/2,steps=4);await pg.mouse.move(x2,y2,steps=4);await pg.mouse.up()
                await pg.wait_for_timeout(300)
            await dragmove(52,36)   # e2-e4
            print('táctil' if touch else 'ratón','· arrastrar e2-e4:',await pg.text_content('#moves'))
            for t in range(80):
                if await J("__cm.turn()") and not await J("__cm.busy()"):break
                await pg.wait_for_timeout(100)
            await dragmove(62,45)   # Cf3
            await pg.wait_for_timeout(200);print('  tras Cf3:',await pg.text_content('#moves'),'| estado:',await pg.text_content('#status'))
            # arrastrar a casilla ilegal: no debe mover
            for t in range(80):
                if await J("__cm.turn()") and not await J("__cm.busy()"):break
                await pg.wait_for_timeout(100)
            n0=await J("__cm.legal().length");await dragmove(61,37);print('  arrastre ilegal Af1-f5, jugadas siguen:',await pg.text_content('#moves'))
            # tocar y tocar sigue funcionando
            await pg.evaluate("document.getElementById('board').scrollIntoView({block:'center'})");await pg.click('[data-sq="51"]');await pg.click('[data-sq="35"]');await pg.wait_for_timeout(300);print('  tocar d2-d4:',await pg.text_content('#moves'))
            # PGN
            await pg.click('#pgnNowBtn');await pg.wait_for_timeout(400)
            dlg=await J("!document.getElementById('pgnDlg').hidden")
            txt=await J("document.getElementById('pgnBox').value") if dlg else await J("navigator.clipboard.readText()")
            print('  PGN (diálogo):' if dlg else '  PGN (portapapeles):',txt.replace('\n',' | ')[:220])
            await ctx.close();print('  errs',errs[:3])
        await b.close()
asyncio.run(main())
