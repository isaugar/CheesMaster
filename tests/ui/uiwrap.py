# Tu resumen: diapositivas con datos sembrados, avance, mejor jugada con tablero, remontada, compartir y cierre
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys,json
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
IT='e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4 c5b4 b1c3 f6e4 e1g1 e4c3 b2c3 b4c3 d1b3 c3a1'.split()
SEED=r'''(it)=>{const ev=it.map((u,i)=>({s:0,b:u,pv:[u],l:[[u,0]]}));
 ev[4]={s:30,b:'f1c4',pv:['f1c4'],l:[['f1c4',260],['d2d4',40],['f1b5',30]]};ev[2]={s:-420,b:'g1f3',pv:['g1f3'],l:[['g1f3',-420]]};ev.push({s:0,b:null,pv:[],l:[]});
 const cls=it.map((u,i)=>({c:'',side:i%2?'b':'w'}));cls[4].c='mejor';
 const G=[
  {id:1,date:'2026-02-10',pc:'w',opp:1400,start:null,moves:'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7'.split(' '),res:'w',why:'¡Jaque mate! Has ganado.',rivN:'Lucía',riv:'lucia'},
  {id:2,date:'2026-03-01',pc:'w',opp:1400,start:null,moves:it,res:'w',why:'Has ganado por abandono.',rivN:'Lucía',riv:'lucia',an:{done:true,ev,cls,acc:[80,70]}},
  {id:3,date:'2026-04-01',pc:'w',opp:1400,start:null,moves:it.slice(0,12),res:'l',why:'Gana la máquina.',rivN:'Lucía',riv:'lucia'},
  {id:4,date:'2026-05-01',pc:'w',opp:1400,start:null,moves:it.slice(0,10),res:'d',why:'Tablas por repetición.'}];
 localStorage.setItem('cm-games',JSON.stringify(G));
 localStorage.setItem('cm-coach',JSON.stringify({elo:1350,n:8,w:5,d:1,l:2,auto:false,deck:[],eh:[{d:'2026-01-05',e:1200},{d:'2026-03-01',e:1420},{d:'2026-06-01',e:1350}]}));
 localStorage.setItem('cm-puz',JSON.stringify({r:1250,n:40,ok:30,st:0,best:9,seen:{},day:'',hist:[]}));
 localStorage.setItem('cm-racha',JSON.stringify({cur:1,best:5,last:'',frz:'',log:{},part:{}}));
 localStorage.setItem('cm-tourH',JSON.stringify([{date:'2026-05-02',place:1,pts:4,n:8},{date:'2026-05-09',place:3,pts:3,n:8}]));}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844 if W<600 else 900},device_scale_factor=2 if W<600 else 1)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(600)
        await J(SEED,IT)
        await pg.goto('http://127.0.0.1:8805/?test&r=2#entrenador');await pg.wait_for_timeout(1200)
        assert await pg.locator('[data-a="wrap"]').count()==1
        await pg.click('[data-a="wrap"]');await pg.wait_for_timeout(300)
        c=await J("__cm.wrap()");print('diapositivas:',c['keys']);assert c['open'] and c['i']==0
        for k in ['intro','part','elo','op','puz','racha','rfav','best','rem','mate','riv','log','fin']:assert k in c['keys'],k
        await pg.screenshot(path='/tmp/wrap0.png')
        seen={}
        for i in range(1,len(c['keys'])):
            await pg.mouse.click(W-40,420);await pg.wait_for_timeout(120)
            c=await J("__cm.wrap()");assert c['i']==i,(c['i'],i);seen[c['keys'][i]]=c['cur']
            if c['keys'][i]=='best':hl=await J("document.querySelectorAll('#wrapDlg .wrapb i.h').length");print('casillas resaltadas:',hl);assert hl==2
            if c['keys'][i] in('best','fin','op','elo','pz'):await pg.wait_for_timeout(450);await pg.screenshot(path=f"/tmp/wrap_{c['keys'][i]}.png")
        for k in ['part','elo','op','best','rem','rfav','mate']:print(' ',k,'→',seen[k]['big'],'|',seen[k]['t'],'|',seen[k]['s'][:90])
        assert seen['part']['big']=='8 partidas' and '+5 =1 −2' in seen['part']['t']
        assert seen['elo']['big']=='1350' and '+150' in seen['elo']['s'] and '1420' in seen['elo']['s']
        assert seen['best']['big']=='Ac4' and 'Lucía' in seen['best']['s']
        assert '−4,2' in seen['rem']['t'] or '-4,2' in seen['rem']['t'],seen['rem']['t']
        assert seen['rfav']['big']=='Lucía' and '+2 =0 −1' in seen['rfav']['s']
        assert seen['mate']['s'].endswith('4 jugadas.')
        # atrás y volver
        await pg.mouse.click(30,420);await pg.wait_for_timeout(100);c=await J("__cm.wrap()");assert c['keys'][c['i']]!='fin'
        await pg.mouse.click(W-40,420);await pg.wait_for_timeout(100)
        sh=c['share'];print('texto para compartir:\n'+sh);assert 'Mi ajedrez en Cheesmaster' in sh and '8 partidas (+5 =1 −2)' in sh and 'Apertura favorita: Giuoco Piano' in sh and 'Mejor jugada: Ac4' in sh and '<' not in sh
        await pg.click('#wrapDlg [data-wrap="share"]');await pg.wait_for_timeout(300)
        # avance automático y cierre con Escape
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(100);c=await J("__cm.wrap()");assert not c['open']
        await pg.click('[data-a="wrap"]');await pg.wait_for_timeout(6400);c=await J("__cm.wrap()");print('avance automático: diapositiva',c['i']);assert c['i']==1
        await pg.click('#wrapDlg .wrapx');await pg.wait_for_timeout(100);assert not (await J("__cm.wrap()"))['open']
        # entrada directa por enlace
        await pg.goto('http://127.0.0.1:8805/?test&r=3#resumen');await pg.wait_for_timeout(1200);assert (await J("__cm.wrap()"))['open']
        # sin datos: la tarjeta no aparece
        await J("localStorage.clear()");await pg.goto('http://127.0.0.1:8805/?test&r=4#entrenador');await pg.wait_for_timeout(1000)
        assert await pg.locator('[data-a="wrap"]').count()==0
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
