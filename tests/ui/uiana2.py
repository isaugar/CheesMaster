# Tablero de análisis con variantes (crear, navegar, hacer principal, borrar, PGN) y dibujos (círculos y flechas)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test#analisis');await pg.wait_for_timeout(1500)
        await pg.click('[data-a="anaeng"]');await pg.wait_for_timeout(200)  # sin motor: más rápido
        def sq(s):return (8-int(s[1]))*8+'abcdefgh'.index(s[0])
        async def mv(u):
            await pg.click(f'[data-sq="{sq(u[:2])}"]');await pg.click(f'[data-sq="{sq(u[2:4])}"]');await pg.wait_for_timeout(80)
        for u in ['e2e4','e7e5','g1f3','b8c6','f1b5']:await mv(u)
        a=await J("__cm.ana2()");print('línea:',a['line'],'camino',a['path']);assert a['line']==['e2e4','e7e5','g1f3','b8c6','f1b5']
        # vuelve a 2.Cf3 y prueba 2...d6 (variante)
        await pg.click('[data-a="anap"][data-p="0.0.0"]');await pg.wait_for_timeout(100)
        await mv('d7d6')
        a=await J("__cm.ana2()");print('variante:',a['line'],a['path']);assert a['path']==[0,0,0,1] and a['line']==['e2e4','e7e5','g1f3','d7d6']
        await mv('d2d4')
        txt=await pg.locator('.anamv').inner_text();print('lista:',txt.replace('\n',' '))
        assert '(' in await J("getComputedStyle(document.querySelector('.anav'),'::before').content")
        # la principal sigue intacta
        await pg.click('[data-a="anap"][data-p="0.0.0.0.0"]');await pg.wait_for_timeout(100)
        a=await J("__cm.ana2()");assert a['line'][-1]=='f1b5' and a['cur']==5,a
        # flechas del teclado dentro de la variante
        await pg.click('[data-a="anap"][data-p="0.0.0.1"]');await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(100)
        a=await J("__cm.ana2()");print('tras → en la variante:',a['path']);assert a['path']==[0,0,0,1,0]
        # PGN con variantes
        a=await J("__cm.ana2()");print('PGN:',a['pgn'].split('\n')[-1]);assert '(2... d6 3. d4)' in a['pgn']
        # hacer principal
        await pg.click('[data-a="anaprom"]');await pg.wait_for_timeout(100)
        a=await J("__cm.ana2()");print('principal ahora:',a['line'],a['path']);assert a['path']==[0,0,0,0,0] and a['line']==['e2e4','e7e5','g1f3','d7d6','d2d4']
        assert '(2... Nc6 3. Bb5)' in a['pgn']
        # borrar desde aquí (3.d4)
        await pg.click('[data-a="anadel"]');await pg.wait_for_timeout(100)
        a=await J("__cm.ana2()");print('tras borrar:',a['line'],a['path']);assert a['line']==['e2e4','e7e5','g1f3','d7d6'] and a['path']==[0,0,0,0]
        await pg.screenshot(path='/tmp/ana2_var.png',full_page=True)
        # dibujos: lápiz, círculo en e5 y flecha f3→e5 en rojo
        await pg.click('[data-a="anadraw"]');await pg.wait_for_timeout(100)
        await pg.click(f'[data-sq="{sq("e5")}"]');await pg.wait_for_timeout(100)
        await pg.click('[data-a="anacol"][data-i="1"]')
        await pg.evaluate("window.scrollTo(0,0)");await pg.wait_for_timeout(100)
        bf=await pg.locator(f'[data-sq="{sq("f3")}"]').bounding_box();be=await pg.locator(f'[data-sq="{sq("e5")}"]').bounding_box()
        await pg.mouse.move(bf['x']+bf['width']/2,bf['y']+bf['height']/2);await pg.mouse.down();await pg.mouse.move(be['x']+be['width']/2,be['y']+be['height']/2,steps=5);await pg.mouse.up();await pg.wait_for_timeout(150)
        a=await J("__cm.ana2()");n=a['tree'];
        for i in a['path']:n=n['ch'][i]
        print('dibujos:',n['sh']);assert len(n['sh'])==2 and any(x['f']==x['t'] for x in n['sh']) and any(x['f']!=x['t'] and x['c']=='#d0453a' for x in n['sh'])
        c=await J("document.querySelectorAll('#board svg.arrow circle').length");print('círculos en el tablero:',c);assert c==1
        # con el lápiz no se mueven piezas
        await mv('d2d4');a=await J("__cm.ana2()");assert a['line']==['e2e4','e7e5','g1f3','d7d6'],a['line']  # marca d2 y d4 con círculos
        await pg.click(f'[data-sq="{sq("d2")}"]');await pg.wait_for_timeout(80)  # tocar otra vez d2 quita su círculo
        await pg.screenshot(path='/tmp/ana2_draw.png')
        # los dibujos son de cada posición: al ir atrás desaparecen y al volver siguen
        await pg.click('[data-a="anadraw"]');await pg.keyboard.press('ArrowLeft');await pg.wait_for_timeout(100)
        c=await J("document.querySelectorAll('#board svg.arrow circle').length");assert c==0
        await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(100)
        c=await J("document.querySelectorAll('#board svg.arrow circle').length");assert c==2,c
        # botón derecho
        await pg.click(f'[data-sq="{sq("h4")}"]',button='right');await pg.wait_for_timeout(100)
        a=await J("__cm.ana2()");n=a['tree']
        for i in a['path']:n=n['ch'][i]
        print('con el botón derecho:',len(n['sh']));assert len(n['sh'])==4
        print('errores JS:',errs)
        await b.close()
asyncio.run(main())
