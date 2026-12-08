# Primeros pasos: cómo se mueve cada pieza (estrellas, comer y jugadas especiales), desde la Ruta y desde la bienvenida
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        sq=lambda n:f'#board [data-sq="{(8-int(n[1]))*8+"abcdefgh".index(n[0])}"]'
        async def mv(a,z):
            await pg.click(sq(a));await pg.click(sq(z));await pg.wait_for_timeout(120)
        st=lambda:J("act&&act.type==='pp'?[act.i,act.s,act.st,act.stars.length,act.n]:null")
        # 1) en la Ruta, la tarjeta (sin Elo) y empezar
        await pg.click('#segMode [data-m="ruta"]');await pg.wait_for_timeout(300)
        t=await pg.locator('#rmap .ppcard').inner_text();assert 'Primeros pasos' in t and 'Nunca has jugado' in t
        await pg.click('#rmap .ppcard [data-a=ppgo]');await pg.wait_for_timeout(300)
        r=await st();print('empieza:',r);assert r==[0,0,'run',3,0]
        assert await pg.locator('#board .ppstar').count()==3 and 'La torre' in await pg.locator('#panel').inner_text()
        # 2) la torre: una jugada que no es de torre no se puede; recoger las estrellas
        await pg.click(sq('a1'));await pg.click(sq('b2'));await pg.wait_for_timeout(100);assert (await st())[4]==0
        await mv('a1','a6');r=await st();assert r[3]==2 and r[4]==1 and await J("T")=='w'   # siempre te toca a ti
        await mv('a6','f6');await mv('f6','f2');r=await st();print('torre 1:',r);assert r[2]=='done'
        await pg.click('#panel [data-a=ppnext]');await pg.wait_for_timeout(200);r=await st();assert r[:3]==[0,1,'run']
        for a,z in [('d4','d8'),('d8','h8'),('h8','h1'),('h1','a1')]:await mv(a,z)
        r=await st();print('torre 2:',r);assert r[2]=='done' and await J("!!ppP.torre")
        assert 'Lección terminada' in await pg.locator('#panel').inner_text()
        # 3) el caballo entre peones: solo se mueve el caballo
        await J("ppStart(4,1)");await pg.wait_for_timeout(200);await mv('e2','e4');r=await st();assert r[4]==0 and 'solo se mueve el caballo' in await pg.locator('#panel').inner_text()
        for a,z in [('g1','f3'),('f3','g5'),('g5','e6'),('e6','d8')]:await mv(a,z)
        assert (await st())[2]=='done'
        # 4) el peón come en diagonal; coronar
        await J("ppStart(5,1)");await pg.wait_for_timeout(200);await mv('e2','d3');await mv('d3','c4');r=await st();print('comer:',r);assert r[2]=='done'
        await J("ppStart(5,1)");await pg.wait_for_timeout(200);await mv('e2','e3');r=await st();print('sin salida:',r);assert r[2]=='bad'
        await J("ppStart(5,2)");await pg.wait_for_timeout(200);await mv('a7','a8');await pg.wait_for_timeout(150)
        if await pg.locator('#board [data-pr=q]').count():await pg.click('#board [data-pr=q]');await pg.wait_for_timeout(150)
        r=await st();print('corona:',r);assert r[2]=='done' and await J("!!ppP.peon")
        # 5) jugadas especiales: enroque corto (y uno que no lo es), largo y al paso
        await J("ppStart(7,0)");await pg.wait_for_timeout(200)
        await mv('e2','e4');r=await st();assert r[2]=='bad';await pg.click('#panel [data-a=ppretry]');await pg.wait_for_timeout(150)
        await mv('e1','g1');r=await st();print('enroque:',r,await J("B[61]+B[62]"));assert r[2]=='done' and await J("B[62]")=='K' and await J("B[61]")=='R'
        await pg.click('#panel [data-a=ppnext]');await pg.wait_for_timeout(150);await mv('e1','c1');assert (await st())[2]=='done'
        await pg.click('#panel [data-a=ppnext]');await pg.wait_for_timeout(150);await mv('e5','d6');r=await st();print('al paso:',r,await J("B[27]"));assert r[2]=='done' and not await J("B[27]")
        assert await J("!!ppP.especial")
        # 5b) leer jugadas: las casillas por su nombre; jugar lo escrito (si no, te dice qué has jugado); las negras responden solas
        await J("ppStart(8,0)");await pg.wait_for_timeout(200);assert 'Toca la casilla e4' in await pg.locator('#panel').inner_text()
        await pg.click(sq('e2'));await pg.wait_for_timeout(100);t=await pg.locator('#panel').inner_text();assert 'Esa es la e2' in t and await J("act.sqs.length")==6 and await J("sel")==-1
        for n in ['e4','a1','h8','d5','c6','g2']:await pg.click(sq(n));await pg.wait_for_timeout(80)
        assert (await st())[2]=='done'
        await J("ppStart(8,1)");await pg.wait_for_timeout(200);t=await pg.locator('#panel').inner_text();assert 'Juega e4' in t and 'un peón va a e4' in t
        await mv('d2','d4');t=await pg.locator('#panel').inner_text();print('equivocada:',t[t.find('Esa'):t.find('Esa')+60]);assert 'Esa sería d4' in t and await J("moves.length")==0
        await mv('e2','e4');await pg.wait_for_timeout(800);r=await J("[act.k,T,moves.map(m=>m.san).join(' ')]");print('tras e4:',r);assert r==[2,'w','e4 e5']
        assert 'Juega Cf3' in await pg.locator('#panel').inner_text() and 'un caballo va a f3' in await pg.locator('#panel').inner_text()
        for a,z in [('g1','f3'),('f1','b5'),('b5','c6')]:
            await mv(a,z);await pg.wait_for_timeout(800)
        r=await st();print('piezas y comer:',r,await J("act.k"));assert r[2]=='done'
        await J("ppStart(8,3)");await pg.wait_for_timeout(200)
        for a,z in [('e2','e4'),('d1','h5'),('f1','c4'),('h5','f7')]:
            await mv(a,z);await pg.wait_for_timeout(800)
        r=await st();t=await pg.locator('#panel').inner_text();print('mate:',r);assert r[2]=='done' and 'Dxf7#' in t
        await J("ppStart(8,2)");await pg.wait_for_timeout(200)
        for a,z in [('e2','e4'),('g1','f3'),('f1','c4'),('e1','g1')]:
            await mv(a,z);await pg.wait_for_timeout(800)
        assert (await st())[2]=='done' and await J("!!ppP.leer")
        # 6) la Ruta lo marca; con todo hecho, una línea pequeña
        await J("for(const l of PP)ppP[l.id]=1;act=null;tab='ruta';render()");await pg.wait_for_timeout(200)
        assert await pg.locator('#rmap .ppcard').count()==0 and 'Primeros pasos ✓' in await pg.locator('#rmap').inner_text()
        await c.close()
        # 7) la bienvenida: «Nunca he jugado» → ¿empezamos por lo básico? → Primeros pasos
        c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8805/');await pg.wait_for_timeout(1500)
        await pg.click('#helloDlg [data-hello=hatch]');await pg.click('#helloDlg [data-hello=nm]');await pg.wait_for_timeout(200)
        await pg.click('#helloDlg [data-hello="400"]');await pg.wait_for_timeout(300)
        t=await pg.locator('#helloIn').inner_text();print('paso 2:',t[:60]);assert 'lo básico' in t
        await pg.click('#helloDlg [data-hello="pp"]');await pg.wait_for_timeout(400)
        r=await pg.evaluate("[location.hash,document.getElementById('helloDlg').hidden,document.querySelectorAll('#board .ppstar').length,JSON.parse(localStorage.getItem('cm-coach')).elo]")
        print('desde la bienvenida:',r);assert r==['#primeros',True,3,400]
        await c.close()
        print('errores JS:',errs);assert not errs
asyncio.run(main())
