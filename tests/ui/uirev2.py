# Revisión 2 y 3: ¿cuál es mejor? sin flechas tapadas, textos de historia y visión, foco del resumen
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':360,'height':780},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(800)
        n=await J("(()=>{let bad=0,n=0;for(let k=0;k<5;k++)for(const e of cmbPool()){n++;if(cmbSame(cmbU(e.good),cmbU(e.bad)))bad++}return [n,bad]})()");print('cuál es mejor: posiciones',n[0],'tapadas',n[1]);assert n[1]==0
        await J("cmbStart()");await pg.wait_for_timeout(300)
        t=await J("act.cur.g.t!==act.cur.b.t?act.cur.g.t:act.cur.g.f");await pg.locator(f'#board [data-sq="{t}"]').click();await pg.wait_for_timeout(100)
        assert await J("act.pts")==1,'tocar la flecha buena'
        await pg.wait_for_timeout(700);st=await pg.locator('#status').inner_text();print('estado cmb:',st);assert 'quedan' in st and '1 acierto' in st
        good_blue=await J("act.cur.left");await pg.keyboard.press('a' if good_blue else 'n');await pg.wait_for_timeout(100);assert await J("act.pts")==2,'tecla'
        await pg.wait_for_timeout(700);await pg.keyboard.press('n' if await J("act.cur.left") else 'a');await pg.wait_for_timeout(100);assert await J("act.bad")==1
        await J("histList()");t=await pg.locator('#panel').inner_text();assert 'en lugar de' not in t and 'contra Paul Morphy' in t
        await J("histStart(GM.find(g=>g.hp!=null).id)");await pg.wait_for_timeout(600);st=await pg.locator('#status').inner_text();print('estado historia:',st);assert 'Reescribe la historia' in st
        await J("vbMode='jaques';vbStart();vbCheck()");st=await pg.locator('#status').inner_text();print('estado visión:',st);assert 'resultado' not in st
        # resumen: el foco entra y vuelve
        await J("coach.w=3;coach.l=1;render()");await J("tab='coach';act=null;render()")
        await pg.click('[data-a="wrap"]');await pg.wait_for_timeout(200)
        assert await J0("document.activeElement.id")=='wrapDlg'
        await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(100);assert await J("wrapI")==1
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(100);assert await J0("document.activeElement.dataset.a")=='wrap'
        # PGN con variantes: se cargan en el árbol y salen igual al copiar
        P='1. e4 e5 (1... c5 2. Nf3 (2. c3) 2... d6) 2. Nf3 {buena} Nc6 $1 (2... d6 3. d4) 3. Bb5 a6 *'
        await J0("p=>__cm.x('anaEng=false;startAna(null,[],0,\\'w\\');anaLoad('+JSON.stringify(p)+')')",P);await pg.wait_for_timeout(200)
        out=(await J("anaPgnTree()")).split('\n\n')[1];print('variantes:',out);assert out=='1. e4 e5 (1... c5 2. Nf3 (2. c3) 2... d6) 2. Nf3 Nc6 (2... d6 3. d4) 3. Bb5 a6 *'
        # copia corta sin clones ni partidas del explorador; la completa, con todo
        k=await J("(()=>{store.set('clones',[{id:'c:lichess:x',tree:{}}]);store.set('expG',[{x:'a',me:'w',r:'w',u:'e2e4'}]);return [Object.keys(bkData(true).data),Object.keys(bkData(false).data)]})()")
        assert 'cm-clones' not in k[0] and 'cm-expG' not in k[0] and 'cm-clones' in k[1] and 'cm-expG' in k[1]
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
