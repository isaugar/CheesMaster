import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
JS="""async()=>{const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
 const out={};
 // 1) pintar el tablero (render completo) y esperar a que se dibuje
 let t=[];for(let i=0;i<8;i++){const a=performance.now();document.querySelector('#segMode [data-m=play]').click();await raf();await raf();t.push(performance.now()-a)}
 t.sort((a,b)=>a-b);out.render=Math.round(t[4]);
 // 2) arrastre: 60 movimientos del fantasma
 const g=document.createElement('div');g.className='ghost';g.innerHTML=document.querySelector('#board .pc').outerHTML;const sq=document.querySelector('#board [data-sq]').getBoundingClientRect();
 g.style.cssText=`position:fixed;left:0;top:0;width:${sq.width}px;height:${sq.height}px;z-index:50;pointer-events:none`;document.body.appendChild(g);
 const f=[];let last=performance.now();for(let i=0;i<60;i++){g.style.transform=`translate(${100+i*5}px,${200+i*3}px)`;await raf();const n=performance.now();f.push(n-last);last=n}g.remove();
 f.sort((a,b)=>a-b);out.dragFrame=Math.round(f[30]);out.dragP90=Math.round(f[54]);
 // 3) seleccionar pieza (render con casillas destino)
 t=[];for(let i=0;i<6;i++){const a=performance.now();document.querySelector('#board [data-sq="52"]').click();await raf();await raf();t.push(performance.now()-a);document.querySelector('#board [data-sq="52"]').click();await raf()}
 t.sort((a,b)=>a-b);out.select=Math.round(t[3]);return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        for name,vp,dpr,mob in [('móvil 390',{'width':390,'height':844},3,True),('PC 1440',{'width':1440,'height':900},1,False),('PC 1440 retina',{'width':1440,'height':900},2,False),('PC 1920',{'width':1920,'height':1080},1,False)]:
            ctx=await b.new_context(viewport=vp,device_scale_factor=dpr,is_mobile=mob,has_touch=mob);pg=await ctx.new_page()
            await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1500)
            r=await pg.evaluate(JS);bw=await pg.evaluate("Math.round(document.querySelector('.frame').getBoundingClientRect().width)")
            print(f'{name:16} tablero {bw}px · pintar {r["render"]} ms · seleccionar {r["select"]} ms · arrastre {r["dragFrame"]} ms/fotograma (p90 {r["dragP90"]})')
            await ctx.close()
        await b.close()
asyncio.run(main())
