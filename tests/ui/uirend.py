# Rendirse y ofrecer tablas; pantalla encendida durante la partida; los modos se explican antes de elegirlos
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import launch,BROWSER
import asyncio
from playwright.async_api import async_playwright
WL=("window.__wl={req:0,rel:0,on:false};try{Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{__wl.req++;__wl.on=true;"
    "const l={released:false,_h:[],addEventListener(t,f){this._h.push(f)},release:async()=>{if(l.released)return;l.released=true;__wl.rel++;__wl.on=false;l._h.forEach(f=>f())}};return l}}})}catch(e){}")
MV6="['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6']"
MV20="['e2e4','e7e5','g1f3','b8c6','b1c3','g8f6','f1b5','f8b4','e1g1','e8g8','d2d3','d7d6','c1g5','c8g4','h2h3','g4h5','a2a3','b4c3','b2c3','h7h6']"
async def main():
    async with async_playwright() as p:
        b=await launch(p);c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script(WL)
        pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1000)
        await J("duo=false;rivOn=false;store.set('duo',false);store.set('rivOn',false);cfgPc='w';coach.elo=1000;coach.seed=1000;coach.n=20;saveCoach();newGame();render()");await pg.wait_for_timeout(300)
        play=lambda mv:J(f"cancel();for(const u of {mv})applyMove(uciMove(u));busy=false;render()")
        dlg=lambda:pg.evaluate("(()=>{const d=document.getElementById('okDlg');return !!d&&!d.hidden})()")
        # 0) los modos y el rival se explican en el propio botón
        t=await pg.evaluate("[...document.querySelectorAll('#segQ button,#segVs button')].map(b=>b.innerText.replace(/\\s+/g,' ').trim())");print('modos:',t)
        assert 'Catador nota a cada jugada' in t and 'Anticipa adivina la suya' in t and 'Rivales con su estilo' in t
        # 1) sin jugadas no hay botones; con jugadas, sí, y la pantalla se queda encendida
        assert await pg.locator('#actPlay2 [data-a=resign]').is_hidden()
        await play(MV6);await pg.wait_for_timeout(300);assert await pg.locator('#actPlay2 [data-a=resign]').is_visible()
        w=await pg.evaluate("__wl");print('pantalla:',w);assert w['on']
        # 2) rendirse pregunta (con lo que bajaría el Elo); «Seguir jugando» no cambia nada; «Rendirme» = derrota que cuenta
        await pg.click('#actPlay2 [data-a=resign]');await pg.wait_for_timeout(200);assert await dlg()
        d=await pg.locator('#okIn').inner_text();print('pregunta:',d.replace('\n',' | '));assert 'Te rindes' in d and 'tu Elo bajaría' in d and '1000 →' in d
        await pg.click('#okDlg [data-ok=no]');await pg.wait_for_timeout(200);assert not await dlg() and await J("!over&&moves.length===6")
        n0=await J("games.length");await pg.click('#actPlay2 [data-a=resign]');await pg.wait_for_timeout(200);await pg.click('#okDlg [data-ok=yes]');await pg.wait_for_timeout(400)
        r=await J("[games.length,games[0].res,games[0].why,games[0].rated,coach.elo<1000,!!over]");print('rendido:',r);assert r==[n0+1,'l','Te has rendido. Gana la máquina.',True,True,True]
        assert await pg.locator('#actPlay2 [data-a=resign]').is_hidden()
        w=await pg.evaluate("__wl");print('pantalla tras acabar:',w);assert not w['on'] and w['rel']>=1
        # 3) tablas: antes de la jugada 10, no; con la posición igualada, acepta; si la máquina va mejor, rechaza y hay que esperar
        await J("newGame();render()");await play(MV6);await pg.click('#actPlay2 [data-a=draw]');await pg.wait_for_timeout(200)
        t=await pg.locator('#toast').text_content();print('pronto:',t);assert 'antes de la jugada 10' in t and not await J("!!over")
        await J("window._think=think;think=(o,cb)=>setTimeout(()=>cb({s:-250,d:12}),50)")   # vas perdiendo: la máquina rechaza
        await J("newGame();render()");await play(MV20);await pg.click('#actPlay2 [data-a=draw]');await pg.wait_for_timeout(400)
        r=await J("[!!over,game.drawNo,$('toast').textContent]");print('rechaza:',r);assert r[0] is False and r[1]==20 and 'rechaza' in r[2]
        await pg.click('#actPlay2 [data-a=draw]');await pg.wait_for_timeout(200);assert 'acaba de rechazarlas' in await pg.locator('#toast').text_content()
        await J("think=(o,cb)=>setTimeout(()=>cb({s:10,d:12}),50)")   # igualada: acepta
        await J("newGame();render()");await play(MV20);n1=await J("games.length");await pg.click('#actPlay2 [data-a=draw]');await pg.wait_for_timeout(400)
        r=await J("[games.length,games[0].res,games[0].why,$('toast').textContent]");print('acepta:',r);assert r[0]==n1+1 and r[1]=='d' and r[2]=='Tablas de mutuo acuerdo.' and 'acepta' in r[3]
        await J("think=_think")
        # 4) con un amigo no hay rendirse/tablas, y la pantalla se suelta en el Entrenador
        await J("duo=true;newGame();render()");await play(MV6);assert await pg.locator('#actPlay2 [data-a=resign]').is_hidden() and await pg.locator('#actPlay2 [data-a=udraw]').is_visible()
        await J("duo=false;newGame();render()");await play(MV6);assert (await pg.evaluate("__wl"))['on']
        await pg.click('#segMode [data-m="coach"]');await pg.wait_for_timeout(300);assert not (await pg.evaluate("__wl"))['on']
        # 5) la jugada de la máquina se desliza; la tuya no; en una revisión, avanzar también; con «menos movimiento», nada
        await pg.click('#segMode [data-m="play"]');await J("duo=false;prof=0;newGame();render()");await pg.wait_for_timeout(300);s0=await J("boardSlide.on||0")
        sq=lambda n:f'#board [data-sq="{n}"]'
        await pg.click(sq(52));await pg.click(sq(36));await pg.wait_for_timeout(150);s1=await J("boardSlide.on||0")
        for _ in range(40):
            if await J("moves.length")>=2:break
            await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(100);s2=await J("boardSlide.on||0");print('deslizar:',s0,s1,s2);assert s1==s0 and s2==s0+1
        await J("openReview(games[0]);reviewGo(0);render()");await pg.wait_for_timeout(200);a0=await J("boardSlide.on")
        await pg.click('[data-a=rvn]');await pg.wait_for_timeout(100);await pg.click('[data-a=rvn]');await pg.wait_for_timeout(100);a1=await J("boardSlide.on");print('revisión:',a0,a1);assert a1==a0+2
        await pg.emulate_media(reduced_motion='reduce');await pg.click('[data-a=rvn]');await pg.wait_for_timeout(100);assert await J("boardSlide.on")==a1
        await pg.emulate_media(reduced_motion='no-preference')
        # 6) dibujar: «✎ Dibujar» y tocar = círculo (otra vez, se quita); arrastrar = flecha; mientras, no se mueve; al mover, se borran
        await pg.click('#segMode [data-m="play"]');await J("duo=false;newGame();render()");await play(MV6);await pg.wait_for_timeout(200)
        shp=lambda:pg.evaluate("[document.querySelectorAll('#board svg.arrow circle').length,document.querySelectorAll('#board svg.arrow line').length]")
        await pg.click('#actPlay2 [data-a=udraw]');await pg.wait_for_timeout(100);assert await J("uDr.on")
        await pg.click(sq(36));await pg.wait_for_timeout(150);assert await shp()==[1,0];await pg.click(sq(36));await pg.wait_for_timeout(150);assert await shp()==[0,0]
        await pg.click(sq(52));await pg.wait_for_timeout(100);assert await J("sel")==-1 and await shp()==[1,0]   # no se elige pieza: se marca
        await pg.click(sq(52));await pg.wait_for_timeout(100);assert await shp()==[0,0]
        a=await pg.locator(sq(51)).bounding_box();z=await pg.locator(sq(35)).bounding_box()
        await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);await pg.mouse.down();await pg.mouse.move(z['x']+z['width']/2,z['y']+z['height']/2,steps=4);await pg.mouse.up();await pg.wait_for_timeout(200)
        r=await shp();print('flecha:',r);assert r==[0,1] and await J("moves.length")==6
        await pg.click('#actPlay2 [data-a=udraw]');await pg.wait_for_timeout(100);assert not await J("uDr.on") and await shp()==[0,1]
        await J("const m=legal().find(m=>sqn(m.f)==='d2'&&sqn(m.t)==='d4');applyMove(m);render()");await pg.wait_for_timeout(150);assert await shp()==[0,0]
        if BROWSER!='webkit':   # en el ordenador, con el botón derecho y sin modo
            await J("cancel();busy=false;render()")
            a=await pg.locator(sq(53)).bounding_box();z=await pg.locator(sq(37)).bounding_box()
            await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);await pg.mouse.down(button='right');await pg.mouse.move(z['x']+z['width']/2,z['y']+z['height']/2,steps=4);await pg.mouse.up(button='right');await pg.wait_for_timeout(200)
            r=await shp();print('clic derecho:',r);assert r[1]==1
        print('errores JS:',errs);assert not errs
asyncio.run(main())
