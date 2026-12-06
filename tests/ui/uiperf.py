# Tu perfil de jugador: radar con seis habilidades, foto semanal anterior en gris, filas con cifra y botón de entrenar
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
DARK=len(sys.argv)>2 and sys.argv[2]=='dark'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':W,'height':844},device_scale_factor=2 if W<600 else 1,color_scheme='dark' if DARK else 'light')
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J0=pg.evaluate
        J=lambda s:J0("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test#entrenador');await pg.wait_for_timeout(1200)
        t=await pg.locator('#coach').inner_text();assert 'Tu perfil de jugador' in t and 'Haz unos cuantos desafíos' in t
        await J("""(()=>{pst.n=30;pst.r=1400;visRec.l1=8;visRec.l2=5;vbRec.peligro={best:80,n:2};valRec={best:13,n:2};finP[FIN[0].id]={s:3};finP[FIN[1].id]={s:2};
          perfH=[{d:'2026-11-01',v:{tac:40,calc:30,vis:70,juic:null,aper:null,fin:5}}];render()})()""")
        await pg.wait_for_timeout(300)
        v=await J("perfData().v");print('valores:',v)
        assert v['tac']==50 and v['calc']==39 and v['vis']==80 and v['juic']==65 and v['aper'] is None
        n=await J("document.querySelectorAll('.pfr .pfd').length");pp=await J("document.querySelectorAll('.pfr .pfp').length");print('puntos',n,'anterior',pp);assert n==5 and pp==1
        el=pg.locator('.pfr').locator('xpath=..');await el.scroll_into_view_if_needed();await el.screenshot(path=f"/tmp/perf_{'d' if DARK else 'l'}.png")
        print('foto guardada:',await J("perfH.map(x=>x.d)"))
        await pg.click('[data-a="perfgo"]');await pg.wait_for_timeout(300);print('entrenar lleva a:',await J("tab"),await J("rutaV"))
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
