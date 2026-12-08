# Para volver cada día: liga de la semana, mercader ambulante, premios por racha, cariño y trucos, la historia del dragón
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch
import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8805/?test'
async def main():
    async with async_playwright() as p:
        b=await launch(p);errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto(U);await pg.wait_for_timeout(900)
        await J("rpgOn=true;if(!rpg)rpg=rpgNew();rpg.name='Isa';cas.pet.g=170;cas.pet.n='Chispa';cas.m=500;cas.b.nido=2;casSave();rpgSave();render()")
        # 1) liga: rivales fijos para una semana y división; la experiencia cuenta; en Misiones, la tabla
        assert await J("JSON.stringify(ligRivals(100,2))===JSON.stringify(ligRivals(100,2))&&JSON.stringify(ligRivals(100,2))!==JSON.stringify(ligRivals(101,2))")
        x0=await J("ligSt().xp");await J("rpgGain(37,'prueba')");assert await J("ligSt().xp")==x0+37
        await J("rpgShow(true,'mis')");await pg.wait_for_timeout(150)
        assert await pg.locator('#rpgIn .ligl li').count()==20 and await pg.locator('#rpgIn .ligl li.me').count()==1 and 'División Bronce' in await pg.locator('#rpgIn .liga').inner_text()
        # fin de semana: primero → sube, 120 monedas; sin jugar → nada cambia; último habiendo jugado → baja
        m0=await J("cas.m");r=await J("const L=ligSt();L.wk=wkNum()-1;L.xp=99999;L.div=0;ligSync();[L.div,L.res.pos,L.res.up,cas.m-"+str(m0)+",L.top,L.ups,L.xp]");print('gana:',r);assert r==[1,1,True,120,1,1,0]
        r=await J("const L=ligSt();L.res=null;L.wk=wkNum()-1;L.xp=0;ligSync();[L.div,L.res]");assert r==[1,None]
        r=await J("const L=ligSt();L.wk=wkNum()-1;L.xp=1;ligSync();[L.div,L.res.dn,L.res.pos]");print('pierde:',r);assert r==[0,True,20]
        await J("ligResShow()");t=await pg.locator('#petDlg').inner_text();assert '20.º puesto' in t and 'Bajas' in t;await pg.click('#petDlg [data-pd=ok]')
        r=await J("const L=ligSt();L.div=0;L.wk=wkNum()-1;L.xp=1;L.res=null;ligSync();[L.div,L.res.dn]");assert r==[0,False]   # en Bronce no se baja
        await J("ligSt().res=null;logCheck(true)");await pg.wait_for_timeout(800)   # los logros de la liga ya, para que sus monedas no se cuelen después
        assert await J("LOGROS.find(l=>l[0]==='lig2')[4]()")>=1
        # 2) mercader: tres cosas fijas hoy (una suya, dos con descuento); lo suyo no está en la tienda hasta que lo compras
        O=await J("merOffers().map(o=>[o.it.id,o.c,!!o.ex,o.it.c])");print('mercader:',O);assert len(O)==3 and O[0][2] and O[0][0].startswith(('m-','h-'))
        assert O==await J("merOffers().map(o=>[o.it.id,o.c,!!o.ex,o.it.c])") and all(o[1]==round(o[3]*.7/5)*5 for o in O[1:])
        await J("rpgShow(true,'cas');casV='tien';render()");await pg.wait_for_timeout(150)
        assert await pg.locator(f'#rpgIn .casshop [data-v="{O[0][0]}"]').count()==0 and await pg.locator('#rpgIn .merit').count()==3
        await J("cas.m=1000;casSave();render()");await pg.wait_for_timeout(200);m1=await J("cas.m");await pg.click(f'#rpgIn [data-a=merbuy][data-v="{O[0][0]}"]');await pg.wait_for_timeout(150)
        r=await J(f"[cas.m,!!cas.own['{O[0][0]}']]");print("compra:",r,await pg.locator("#toast").inner_text());assert r==[m1-O[0][1],True]
        assert await pg.locator(f'#rpgIn .casshop [data-v="{O[0][0]}"]').count()==1 and 'Ya es tuyo' in await pg.locator(f'#rpgIn [data-a=merbuy][data-v="{O[0][0]}"]').inner_text()
        await pg.click(f'#rpgIn [data-a=merbuy][data-v="{O[1][0]}"]');await pg.wait_for_timeout(150);assert await J("cas.m")==m1-O[0][1]-O[1][1]
        await J("casBuy('h-gafas')")   # lo del mercader no se compra en la tienda
        assert await J("!!cas.own['h-gafas']")==(O[0][0]=='h-gafas')
        # 3) premios por racha: 3 y 7 días → 110 monedas y el estandarte; no se dan dos veces; los demás, con candado
        m0=await J("cas.m");r=await J("racha.best=8;const a=rkSync(true),b=rkSync(true);[a,b,cas.m-"+str(m0)+",!!cas.own['b-racha'],Object.keys(cas.rk).sort()]");print('racha:',r);assert r==[True,False,110,True,['3','7']]
        await J("render()");t=await pg.locator('#rpgIn [data-a=casbuy][data-v=c-llama]').inner_text();assert 'racha de 14 días' in t
        await J("casBuy('c-llama')");assert await J("!cas.own['c-llama']") and 'racha de 14' in await pg.locator('#toast').inner_text()
        await J("rpgShow(true,'mis')");await pg.wait_for_timeout(100);assert '14 días' in await pg.locator('#rpgIn .rkl').inner_text()
        # 4) cariño y trucos: tope al día por acción; con cada nivel, un truco; los bloqueados no se hacen
        r=await J("cas.bond={p:0,d:'',n:{}};[bondAdd('toca'),bondAdd('toca'),bondAdd('toca'),bondAdd('toca'),bond().p,bondLv()]");assert r==[1,1,1,0,3,0]
        await J("cas.bond.p=31;casSave();rpgShow(true,'cas');casV='drag';render()");await pg.wait_for_timeout(100)
        assert await J("bondLv()")==2 and await pg.locator('#rpgIn [data-a=castrick]').count()==2 and await pg.locator('#rpgIn .bond .ico.hon').count()==2
        await pg.click('#rpgIn [data-a=castrick][data-v=volt]');await pg.wait_for_timeout(100);assert await pg.locator('#rpgIn .caspet.trk-volt').count()==1
        await J("casTrick('fuego')");assert await J("casTrickNow()")=='volt'   # fuego, aún bloqueado
        await J("cas.bond.p=70;casSave();casTrick('fuego')");await pg.wait_for_timeout(100);assert await pg.locator('#rpgIn .caspet.trk-fuego .trkfx.fire').count()==1
        m0=await J("cas.m");await J("cas.bond.n.come=0;casFeed('manz')");assert await J("cas.bond.n.come")==1
        # 5) la historia: 8 capítulos, se abren al crecer y al conquistar regiones; se leen con su dibujo
        await J("rpg.jefes={};render()");assert await pg.locator('#rpgIn [data-a=histcap]').count()==2   # huevo y primeras alas
        await pg.click('#rpgIn [data-a=histcap][data-v="0"]');await pg.wait_for_timeout(150)
        t=await pg.locator('#petDlg').inner_text();assert 'capítulo 1' in t.lower() and 'Chispa' in t and await pg.locator('#petDlg .hart').count()==1 and 'Siguiente capítulo' in t
        await pg.click('#petDlg [data-pd="hist-1"]');await pg.wait_for_timeout(450);t=await pg.locator('#petDlg').inner_text();assert 'Primeras alas' in t and 'conquista la pradera' in t
        await pg.click('#petDlg [data-pd=ok]');await pg.wait_for_timeout(150)
        await J("rpg.jefes={1:today()};render()");assert await J("histNewN()")==[2]
        await J("rpgQuiet=false;petDlg.n=0;petDlgClose();render()");await pg.wait_for_timeout(600)   # sin el modo de pruebas: aviso del capítulo nuevo
        t=await pg.locator('#petDlg').inner_text();print('aviso:',t[:60].replace('\n',' '));assert 'capítulo nuevo' in t.lower() and 'Pradera' in t
        await pg.click('#petDlg [data-pd=ok]');await pg.wait_for_timeout(300);assert await pg.locator('#petDlg').is_hidden()   # «Luego»: no vuelve a avisar del mismo
        await J("render()");await pg.wait_for_timeout(300);assert await pg.locator('#petDlg').is_hidden()
        await J("rpgQuiet=true")
        # 6) decoraciones: piden monedas (y a veces algo más); salen en la escena; tocar una tuya la guarda o la vuelve a poner
        await J("cas.m=1000;cas.dec={};prog.t={};casSave();rpgShow(true,'cas');casV='cons';render()");await pg.wait_for_timeout(150)
        assert await pg.locator('#rpgIn .decc').count()==9
        await J("decoBuy('molino')");assert await J("!cas.dec.molino") and 'temas de la Ruta' in await pg.locator('#toast').inner_text()
        await J("decoBuy('columpio')");assert await J("!cas.dec.columpio") and 'jardín' in await pg.locator('#toast').inner_text()
        m0=await J("cas.m");await pg.click('#rpgIn [data-a=decbuy][data-v=farol]');await pg.wait_for_timeout(150)
        assert await J("[cas.m,cas.dec.farol]")==[m0-120,1] and 'decoraciones' in await pg.locator('#rpgIn .casscene').get_attribute('aria-label')
        await pg.click('#rpgIn [data-a=decbuy][data-v=farol]');await pg.wait_for_timeout(150)
        assert await J("[cas.m,cas.dec.farol]")==[m0-120,2] and 'decoraciones' not in await pg.locator('#rpgIn .casscene').get_attribute('aria-label')
        assert await pg.locator('#rpgIn [data-a=decbuy][data-v=farol]').get_attribute('aria-pressed')=='false'
        # 7) variedad: consejos, sitios para explorar, cosas del mercader y frases por situación
        r=await J("[CAS_TIPS.length,EXP_LUG.length,CAS_SH.filter(i=>i.mer).length,Math.min(...Object.values(PET_TXT).flatMap(o=>Object.values(o).filter(Array.isArray).map(a=>a.length)))]")
        print('variedad:',r);assert r[0]>=40 and r[1]>=18 and r[2]>=19 and r[3]>=2
        print('errores:',errs);assert not errs
        await b.close();print('OK uienganche')
asyncio.run(main())
