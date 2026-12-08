# Modo aventura: experiencia y niveles, experiencia por lo ya hecho, tope diario, misiones de hoy y de la semana,
# hoja del personaje, equipo, mapa de regiones, jefe de región, ventana de nivel y desactivarlo
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX,launch
import asyncio,sys,json
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        # 1) sin nada hecho: nivel 1, sin ventana de bienvenida
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        r=await J("[rpg.xp,rpgLv().lv,rpg.q.length,$('lvPill').hidden,$('lvPill').textContent]");print('nuevo:',r);assert r[:4]==[0,1,0,False] and r[4].startswith('nivel 1: tu personaje y tu castillo, Aprendiz')
        # 2) curva y tope diario
        c=await J("[lvXP(2),lvXP(10),lvXP(50),rpgLv(lvXP(10)).lv,rpgLv(lvXP(10)-1).lv]");print('curva:',c);assert c[0]==80 and c[3]==10 and c[4]==9
        g=await J("rpg.dd=today();rpg.dx=0;const a=rpgGain(20,'t',1);rpg.dx=450;const b=rpgGain(20,'t',1);rpg.dx=900;const c=rpgGain(20,'t',1);const d=rpgGain(20,'t');[a,b,c,d]");print('tope:',g);assert g==[20,10,5,20]
        # 3) desafíos y partidas
        x=await J("rpg.dx=0;[rpgPuz({r:1500},1200,false),rpgPuz({r:800},1500,false),rpgPuz({r:1500},1200,true)]");print('desafíos:',x);assert x==[22,4,2]
        x=await J("rpg.dx=0;rpg.wk.done='x';coach.elo=1200;[rpgGame('w',30,{opp:1500}),rpgGame('w',30,{opp:600}),rpgGame('d',30,{opp:1200}),rpgGame('l',30,{opp:1200}),rpgGame('w',6,{opp:1500}),rpgGame('w',30,{opp:1200,aids:true})]");print('partidas:',x);assert x==[70,10,20,8,0,20]
        # 4) contadores: un tema de la Ruta nuevo da experiencia una sola vez
        x0=await J("rpg.xp");await J("prog.t['zz_prueba']=1;render()");x1=await J("rpg.xp");await J("render()");x2=await J("rpg.xp");print('tema:',x1-x0,x2-x1);assert x1-x0==30 and x2==x1
        # 5) misión de hoy: XP una sola vez al día
        m=await J("rpg.md={};[rpgMis('puz'),rpgMis('puz'),rpgMis('all')]");print('misiones:',m);assert m==[30,0,60]
        # 6) misión de la semana
        await J("rpg.wk=null;rpgWeek();rpg.wk.id='puz';rpg.wk.done='';rpg.wk.base=Object.assign({},rpg.ev)")
        x0=await J("rpg.xp");await J("rpgEv('puz',30);render()");w=await J("[rpg.wk.done!=='',rpg.xp]");print('semanal:',w[0],w[1]-x0);assert w[0] and w[1]-x0==300
        t=await J("hoyShow(true);$('hoyIn').innerText");assert 'Misiones de hoy' in t and 'Misión de la semana' in t and '¡Cumplida!' in t;await J("hoyShow(false)")
        # 7) ventana de nivel (en pruebas está en silencio salvo que se pida)
        await J("rpg.q=[];rpg.xp=0;rpgGain(lvXP(3),'Prueba');rpgModalTick.on=true;render()");await pg.wait_for_selector('#lvDlg:not([hidden])',timeout=4000);t=await pg.locator('#lvDlg').inner_text();print('ventana:',t.replace('\n',' | ')[:160]);assert 'Nivel 3' in t and 'Bosque' in t
        assert await J("document.activeElement.dataset.a")=='lveq'
        await pg.screenshot(path='/tmp/rpg_lv.png')
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert not await pg.locator('#lvDlg').is_visible()
        # 8) hoja del personaje desde la cabecera
        await J("window.scrollTo(0,0)");await pg.click('#lvPill');await pg.wait_for_timeout(300)
        assert await pg.locator('#rpgDlg').is_visible() and await pg.locator('#rpgIn .casview').is_visible()   # se abre en el castillo
        await pg.click('#rpgIn [data-a="rpgtab"][data-v="ficha"]');await pg.wait_for_timeout(200)
        t=await pg.locator('#rpgIn').inner_text();assert 'Nivel 3' in t and 'Atributos' in t and 'Regiones' in t
        await pg.screenshot(path='/tmp/rpg_ficha.png')
        await pg.fill('#rpgName','Isa');await pg.keyboard.press('Tab');await pg.wait_for_timeout(200);assert await J("rpg.name")=='Isa'
        await pg.click('#rpgIn [data-a="rpgtab"][data-v="mis"]');await pg.wait_for_timeout(200);t=await pg.locator('#rpgIn').inner_text();assert 'Misiones de hoy' in t and 'Misión de la semana' in t
        await pg.screenshot(path='/tmp/rpg_mis.png')
        await pg.click('#rpgIn [data-a="rpgtab"][data-v="eq"]');await pg.wait_for_timeout(200)
        # tablero Bosque (nivel 3): sí; piezas Madera (nivel 7): bloqueadas
        await pg.click('#rpgIn [data-a="rpgeq"][data-k="tab"][data-v="bosq"]');await pg.wait_for_timeout(200)
        lt=await J("getComputedStyle(document.documentElement).getPropertyValue('--lt').trim()");print('casilla clara:',lt);assert lt=='#eeeed2'
        assert await J("document.activeElement.dataset.v")=='bosq'
        await pg.click('#rpgIn [data-a="rpgeqt"][data-v="pcs"]');await pg.wait_for_timeout(200)
        await pg.click('#rpgIn [data-a="rpgeq"][data-k="pcs"][data-v="mad"]',force=True);await pg.wait_for_timeout(200)
        assert await J("rpg.eq.pcs")=='clas';tt=await pg.locator('#toast').inner_text();print('bloqueado:',tt);assert 'nivel 7' in tt
        await pg.screenshot(path='/tmp/rpg_eq.png')
        await J("rpg.xp=lvXP(7);render()");await pg.click('#rpgIn [data-a="rpgeq"][data-k="pcs"][data-v="mad"]');await pg.wait_for_timeout(200)
        css=await J("$('rpgSt').textContent");assert '#6e4528' in css
        await pg.click('#rpgIn [data-a="rpgeqt"][data-v="tit"]');await pg.wait_for_timeout(200)
        await pg.click('#rpgIn [data-a="rpgeq"][data-k="tit"][data-v="t5"]');await pg.wait_for_timeout(200);assert await J("rpgTitle()")=='Aspirante'
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert not await pg.locator('#rpgDlg').is_visible()
        assert await J("document.activeElement.id")=='lvPill'
        # 9) mapa de la Ruta y jefe
        await J("cancel();tab='ruta';act=null;rutaV='niv';render()");await pg.wait_for_timeout(300)
        n=await pg.locator('#rmap .rnode').count();t=await pg.locator('#rmap').inner_text();print('nodos:',n);assert n==5 and 'Pradera de los Peones' in t and 'Regiones' in t
        assert await pg.locator('#reg-1 .jefe [data-a="jefe"][aria-disabled="true"]').count()==1
        await pg.click('#rmap .rnode[data-v="3"]');await pg.wait_for_timeout(600);assert await J("document.activeElement.id")=='reg-3'
        await J("window.scrollTo(0,0)");await pg.screenshot(path='/tmp/rpg_map.png')
        await J("prog.ex[1]={p:1,g:1};render()");await pg.wait_for_timeout(200)
        await pg.click('#reg-1 .jefe [data-a="jefe"]');await pg.wait_for_timeout(500)
        g=await J("[tab,game.jefe,game.riv,!!game.aids]");print('jefe:',g);assert g==['play',1,'lucia',False]
        st=await pg.locator('#status').inner_text();assert 'Jefe de la Pradera' in st
        await J("applyMove(legal()[0]);applyMove(legal()[0]);over='¡Jaque mate! Has ganado.';recordGame();rpgModalTick.on=false;render()");await pg.wait_for_timeout(300)
        r=await J("[!!rpg.jefes[1],rpg.q.some(q=>q.k==='jefe'),rpgHas({reg:1})]");print('conquista:',r);assert r==[True,True,True]
        t=await pg.locator('#board').inner_text();assert 'Has conquistado la Pradera de los Peones' in t
        await J("rpgModalTick.on=true;render()");await pg.wait_for_timeout(300);t=await pg.locator('#lvDlg').inner_text();print('región:',t.replace('\n',' | ')[:200]);assert 'REGIÓN CONQUISTADA' in t.upper() and 'Heroína de la Pradera' not in t and 'Héroe de la Pradera' in t
        await pg.screenshot(path='/tmp/rpg_jefe.png')
        await pg.click('#lvDlg [data-a="lveq"]');await pg.wait_for_timeout(300);assert await J("rpgUI.open&&rpgUI.tab==='eq'&&rpgUI.eq==='frm'")
        await J("rpgShow(false)")
        # 10) jefe con ayudas: no conquista
        await J("prog.ex[2]={p:1,g:1};jefeGo(2)");await pg.wait_for_timeout(300);await J("game.aids=true;applyMove(legal()[0]);applyMove(legal()[0]);over='¡Jaque mate! Has ganado.';recordGame();render()")
        assert not await J("!!rpg.jefes[2]");t=await pg.locator('#board').inner_text();assert 'con ayudas' in t
        # 11) experiencia por lo ya hecho al empezar
        await J("""store.set('puz',Object.assign(pst,{ok:50}));localStorage.removeItem('cm-rpg')""");await pg.reload();await pg.wait_for_timeout(1200)
        r=await J("[rpg.xp,rpg.ini,rpg.q.map(q=>q.k).join()]");print('retro:',r);assert r[0]>=500 and r[0]==r[1] and r[2]=='ini'
        # 12) desactivarlo
        await J("rpgOn=false;store.set('rpgOn',false);render()");assert await J("$('lvPill').hidden");t=await J("hoyShow(true);$('hoyIn').innerText");assert 'Misión de la semana' not in t;await J("hoyShow(false)")
        await J("rpgOn=true;store.set('rpgOn',true);render()")
        # 13) resumen con el nivel
        assert await J("wrapData().some(s=>s.k==='lv')")
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
