import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio
from playwright.async_api import async_playwright
JS="""(async(caso)=>{
 const sq=n=>document.querySelector('#board [data-sq="'+n+'"]');
 const pt=(el,t,x,y,id,prim)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:id,pointerType:'touch',isPrimary:prim!==false}));
 const c=n=>{const r=sq(n).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const [x1,y1]=c(51),[x2,y2]=c(35);const src=sq(51);
 pt(src,'pointerdown',x1,y1,11);
 for(let i=1;i<=5;i++)pt(src,'pointermove',x1,y1+(y2-y1)*i/5,11);   // los eventos van a la casilla de origen (enganche de Android)
 const during=document.querySelectorAll('.ghost').length;
 if(caso==='sinsoltar'){pt(sq(12),'pointerdown',x1,y1,12)}            // el «soltar» nunca llega y empieza otro toque
 if(caso==='segundodedo'){pt(sq(60),'pointerdown',100,100,13,false);pt(src,'pointerup',x2,y2,11)}
 if(caso==='cancelar'){pt(src,'pointercancel',x1,y1,11)}
 if(caso==='cambiarapp'){window.dispatchEvent(new Event('blur'))}
 if(caso==='normal'){pt(src,'pointerup',x2,y2,11)}
 await wait(300);
 return {during,after:document.querySelectorAll('.ghost').length}})"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        J=lambda s:pg.evaluate(s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(2500)
        await pg.click('#segQ [data-q="0"]');await pg.wait_for_timeout(300)
        await pg.evaluate("document.getElementById('board').scrollIntoView({block:'center'})");await pg.wait_for_timeout(200)
        for caso in ['sinsoltar','segundodedo','cancelar','cambiarapp','normal']:
            for t in range(100):
                if await J("__cm.turn()") and not await J("__cm.busy()"):break
                await pg.wait_for_timeout(100)
            r=await pg.evaluate(JS+f"('{caso}')")
            print(f'{caso:12s} fantasmas durante={r["during"]} después={r["after"]} | jugadas={await pg.text_content("#moves")!r}')
            await J("(()=>{})()")
        await b.close();print('errs',errs[:3])
asyncio.run(main())
