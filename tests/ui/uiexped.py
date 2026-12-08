# Tu dragón: su carácter, expediciones, huevos raros y la colección, y la sala de trofeos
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
        await J("rpgOn=true;if(!rpg)rpg=rpgNew();cas.pet.g=70;cas.pet.n='Chispa';cas.m=0;cas.b.nido=2;casSave();render();rpgShow(true,'cas')");await pg.wait_for_timeout(200)
        # 1) su carácter: se elige en el castillo y cambia cómo habla
        assert await J("petCh()")=='valiente' and await pg.locator('#rpgIn [data-a=casch]').count()==3
        await pg.click('#rpgIn [data-a=casch][data-v=bromista]');await pg.wait_for_timeout(100)
        r=await J("[cas.pet.ch,PET_TXT.bromista.start.includes(casUI.tip)]");print('carácter:',r);assert r==['bromista',True]
        assert await pg.locator('#rpgIn [data-a=casch][data-v=bromista]').get_attribute('aria-pressed')=='true'
        await J("rpgShow(false);duo=false;rivOn=false;cfgPc='w';newGame();render()");await pg.wait_for_timeout(100)
        assert await J("PET_TXT.bromista.start.includes(petUI.said)")
        r=await J("[petT('lost',{p:'n'},0),petT('cap',{p:'q'},1)]");print('frases:',r);assert 'caballo' in r[0] and 'una dama' in r[1].lower()
        # 2) expedición: se va 4 horas; en el castillo y junto al tablero se ve que no está; si lo llamas antes, vuelve sin nada
        await J("rpgShow(true,'cas')");await pg.wait_for_timeout(100)
        await pg.click('#rpgIn [data-a=casexp][data-v="4"]');await pg.wait_for_timeout(100)
        r=await J("[cas.exp.h,Math.round((cas.exp.back-Date.now())/36e5)]");assert r==[4,4]
        t=await pg.locator('#rpgIn').inner_text();assert 'está explorando' in t and 'Llamarlo ya' in t
        assert await pg.locator('#rpgIn .caspet .dragon').count()==0
        await J("rpgShow(false);newGame();render()");await pg.wait_for_timeout(100)
        assert await pg.locator('#petMini .dragon').count()==0 and await J("greetNeed()")==False
        await pg.click('#petMini');await pg.wait_for_timeout(100);assert 'explorando' in await J("petUI.said")
        m0,g0=await J("[cas.m,cas.pet.g]")
        await J("rpgShow(true,'cas')");await pg.click('#rpgIn [data-a=casexpx]');await pg.wait_for_timeout(100)
        r=await J("[cas.exp,cas.m,cas.pet.g]");print('antes de tiempo:',r);assert r==[None,m0,g0]
        # 3) vuelve a su hora: monedas, comida y, con suerte, un regalo y un huevo raro (aquí, suerte segura)
        await pg.click('#rpgIn [data-a=casexp][data-v="8"]');await pg.wait_for_timeout(100)
        await J("cas.exp.back=Date.now()-1;window._r=Math.random;Math.random=()=>0;render()")
        await pg.click('#rpgIn [data-a=casexpx]');await pg.wait_for_timeout(150);await J("Math.random=window._r")
        t=await pg.locator('#petDlg').inner_text();print('vuelve:',t.replace('\n',' | ')[:160])
        assert 'Chispa ha vuelto' in t and '100 monedas' in t and 'regalo' in t and 'huevo' in t
        r=await J("[cas.m-"+str(m0)+",cas.pet.g+cas.pend>"+str(g0)+",Object.keys(cas.eggs).length,cas.exp]");assert r==[100,True,1,None]
        await pg.click('#petDlg [data-pd^=cas]');await pg.wait_for_timeout(150)
        # 4) huevos raros: de un tesoro de la Ruta y de los logros; se incuban con la experiencia y nacen en tu castillo
        await J("rpgJefe(3,'w',true);render()");assert await J("!!cas.eggs.roca")
        await J("for(let i=0;i<10;i++)logP['zz'+i]=today();render()");assert await J("!!cas.eggs.fuego")
        t=await pg.locator('#rpgIn').inner_text();print('colección:',await J("[Object.keys(cas.eggs).sort(),Object.keys(cas.drs||{})]"));assert 'Tu colección de dragones' in t and await pg.locator('#rpgIn .drc.egg').count()==await J("Object.keys(cas.eggs).length")
        await J("rpg.xp+=200;render()");r=await J("[Object.keys(cas.drs).sort(),Object.keys(cas.eggs).length,cas.celD]");print('nacen:',r)
        assert 'roca' in r[0] and 'fuego' in r[0] and r[1]==0 and r[2]
        await J("render()");assert await pg.locator('#rpgIn .drc.on').count()==len(r[0])
        assert await J("document.querySelectorAll('#rpgIn .casscene svg.dragon').length")==len(r[0])   # en el jardín
        await J("casDrCelShow('roca')");await pg.wait_for_timeout(100);assert 'Ha nacido Pedrusco' in await pg.locator('#petDlg').inner_text()
        await pg.click('#petDlg [data-pd=ok]');await pg.wait_for_timeout(100)
        # el dorado solo sale de la Cumbre, nunca de una expedición
        assert await J("DRS.filter(d=>d.leg).map(d=>d.id).join()")=='dorado'
        # 5) la sala de trofeos: se construye (pide logros) y enseña regiones, medallas y logros
        await J("cas.m=1000;casSave();rpgShow(true,'cas')");await pg.wait_for_timeout(100)
        await pg.click('#rpgIn [data-a=casup][data-v=trof]',force=True);await pg.wait_for_timeout(100)
        assert await J("casLv('trof')")==1
        t=await pg.locator('#rpgIn').inner_text();assert 'Regiones' in t and 'Tus últimos logros' in t and 'Medallas' not in t
        await J("cas.b.trof=2;casSave();render()");t=await pg.locator('#rpgIn').inner_text();assert 'Medallas' in t
        assert await pg.locator('#rpgIn .trb.on').count()==await J("Object.keys(rpg.jefes).length")
        assert 'sala de trofeos 2' in await pg.locator('#rpgIn .casscene').get_attribute('aria-label')
        # 6) quién te acompaña: uno de tu colección (con su cara, su color y su carácter) o tu primer dragón
        await J("render()");await pg.click('#rpgIn [data-a=cascomp][data-v=fuego]');await pg.wait_for_timeout(100)
        r=await J("[cas.comp,petName(),petCh(),petChMain()]");print('acompaña:',r);assert r==['fuego','Brasa','valiente','bromista']
        assert await pg.locator('#rpgIn [data-a=cascomp][data-v=fuego]').get_attribute('aria-pressed')=='true' and await pg.locator('#rpgIn .drc.comp').count()==1
        assert await J("document.querySelector('.ph').innerHTML.includes('#d9542f')")
        await J("rpgShow(false);newGame();render()");await pg.wait_for_timeout(100)
        assert await J("document.getElementById('petMini').innerHTML.includes('#d9542f')") and await J("PET_TXT.valiente.start.includes(petUI.said)")
        await J("casExpGo(1);render()");await pg.wait_for_timeout(100)   # tu primer dragón se va; Brasa sigue contigo
        assert await pg.locator('#petMini .dragon').count()==1 and await J("petAway()")==False
        await J("casExpCall();rpgShow(true,'cas')");await pg.wait_for_timeout(100)
        await pg.click('#rpgIn [data-a=cascomp][data-v=""]');await pg.wait_for_timeout(100);assert await J("[cas.comp,petName()]")==['','Chispa']
        await J("casDrCelShow('roca')");await pg.click('#petDlg [data-pd=comp-roca]');await pg.wait_for_timeout(100)
        assert await J("[cas.comp,petName(),$('petDlg').hidden]")==['roca','Pedrusco',True]
        print('errores:',errs);assert not errs
        await b.close();print('OK uiexped')
asyncio.run(main())
