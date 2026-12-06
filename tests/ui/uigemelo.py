# Tu clon se equivoca como tú: perfil de fallos por fases, elección de la jugada y comparación al acabar
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cfg import CHROME,FIX
import asyncio,sys
from playwright.async_api import async_playwright
MK="""(()=>{let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const G=[];
for(let k=0;k<5;k++){const mv=[];withSaved(()=>{setPos(START_FEN);for(let i=0;i<40;i++){const L=legal();if(!L.length)break;const m=L[Math.floor(rnd()*L.length)];mv.push(uci(m));make(m)}});
  const ev=[];for(let i=0;i<=mv.length;i++)ev.push({s:0,b:'a1a1',pv:[],l:[]});for(let i=0;i<mv.length;i+=2){const q=(i/2)%5;if(q===0)ev[i+1].s=500;if(q===2)ev[i+1].s=60;if(q===3)ev[i+1].s=30}
  G.push({id:900+k,date:'2026-12-0'+(k+1),pc:'w',opp:1200,start:null,moves:mv,res:'l',aids:false,rated:true,why:'x',an:{ev,cls:[],acc:[60,80],done:true}})}
games=G.concat(games);saveGames();meClone=null;meCloneK='';return G.length})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=lambda s:pg.evaluate("s=>__cm.x(s)",s)
        await pg.goto('http://127.0.0.1:8805/?test');await pg.wait_for_timeout(1200)
        await J("duo=false;store.set('duo',false)");print('partidas:',await J(MK))
        r=await J("(()=>{const c=myClone(),R=cloneR('c:me');return[!!c.ep,['a','m','f'].map(k=>c.ep[k].reduce((a,b)=>a+b,0)),c.ep.a[4]+c.ep.m[4]+c.ep.f[4],epTxt(c.ep),!!rivProf(R).ep]})()")
        print('perfil:',r);assert r[0] and sum(r[1])==100 and r[2]==20 and 'un error cada 5 jugadas' in r[3] and r[4]
        # error grave: si ninguna línea lo es, deja algo colgando
        r=await J("""(()=>{const ep=myClone().ep,R0=Math.random;Math.random=()=>0.9999;let out;try{out=withSaved(()=>{loadStart();for(const u of['e2e4','e7e5','g1f3','b8c6'])applyMove(uciMove(u));
          const r=twinPick({f:sqi('b1'),t:sqi('c3'),pr:'',s:20,lines:[{u:'b1c3',s:20},{u:'d2d4',s:15}]},ep,null),m=findMove(r);make(m);const t=thrMax();return[r.tw,uci(m),t.g,t.mate]})}finally{Math.random=R0}return out})()""")
        print('grave:',r);assert r[0]==4 and (r[2]>=3 or r[3])
        # fallo pequeño: elige la línea que pierde lo mismo
        r=await J("""(()=>{const ep=myClone().ep,R0=Math.random;let out;try{out=withSaved(()=>{loadStart();const ph=phOf(moves.length),C=ep[ph].reduce((a,b)=>a+b,0)>=15?ep[ph]:[0,1,2,3,4].map(j=>ep.a[j]+ep.m[j]+ep.f[j]),S=C.reduce((a,b)=>a+b,0);
          Math.random=()=>(C[0]+C[1]/2)/S;const w=s=>Wp(s),L=[{u:'e2e4',s:100},{u:'d2d4',s:60},{u:'a2a3',s:-150}];const r=twinPick({f:sqi('e2'),t:sqi('e4'),pr:'',s:100,lines:L},ep,null);return[r.tw,uci(findMove(r)),C[1],(w(100)-w(60)).toFixed(1)]})}finally{Math.random=R0}return out})()""")
        print('pequeño:',r)
        assert r[2]>0 and r[0]==1 and r[1]=='d2d4'
        # tarjeta del clon
        await J("rivOn=true;rivSt.tab='clon';rivSt.csel='c:me';tab='play';render()");await pg.wait_for_timeout(300)
        t=await pg.locator('#vsRiv').inner_text();print('tarjeta:',[l for l in t.split('\n') if 'equivoca' in l]);assert 'Se equivoca como tú' in t
        await pg.locator('#vsRiv').screenshot(path='/tmp/gem_card.png')
        # partida contra tu clon: Stockfish con 5 líneas y elección como tú
        await J("autoFx=true;window.__mp=[];const t0=think;think=(o,cb,st)=>{if(o.sf&&!o.d)__mp.push(o.mpv);return t0(o,cb,st)};cfgPc='w';newGame();render()");await pg.wait_for_timeout(400)
        print('rival:',await J("[game.riv,gameProf().ep?1:0,sfState]"))
        for i in range(12):
            for _ in range(80):
                if await J("!busy&&T===pc||!!over"):break
                await pg.wait_for_timeout(150)
            if await J("!!over"):break
            await J("(()=>{const L=legal();const c=L.filter(m=>!m.c);const m=(c.length?c:L)[0];applyMove(m);render();if(!over&&T!==pc)engineMove()})()")
        for _ in range(80):
            if await J("!busy||!!over"):break
            await pg.wait_for_timeout(150)
        r=await J("[__mp.length,__mp.every(x=>x===5),moves.length,!!over]");print('partida:',r);assert r[0]>=3 and r[1]
        if not await J("!!over"):await J("over='Has abandonado. Gana la máquina.';recordGame();render()")
        for _ in range(120):
            if await J("!!(games[0].an&&games[0].an.done)"):break
            await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(400);t=await pg.locator('.endb').inner_text();print('final:',[l for l in t.split('\n') if 'clon' in l.lower()])
        assert 'Tu clon:' in t and 'Gana Tu clon' not in t
        await pg.locator('.frame').screenshot(path='/tmp/gem_end.png')
        print('errores JS:',errs);assert not errs
        await b.close()
asyncio.run(main())
