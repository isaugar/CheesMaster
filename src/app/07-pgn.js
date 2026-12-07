// ---------- PGN ----------
const SPEN={n:'N',b:'B',r:'R',q:'Q',k:'K'};
function pgnOf(start,ucis,res,pcol,opp,date,tc,names,ev,vn){const VV=vn&&VARS[vn];
  const body=withSaved(()=>{setPos(start||START_FEN);if(VV&&VV.vr>1)VR=VV.vr;let o='',n=+(start||START_FEN).split(' ')[5]||1;
    ucis.forEach((u,i)=>{const m=uciMove(u);if(!m)return;const s=san(m,legal(),SPEN);if(T==='w')o+=n+'. ';else if(i===0)o+=n+'... ';o+=s+' ';if(T==='b')n++;make(m)});return o});
  const R=res==='w'?(pcol==='w'?'1-0':'0-1'):res==='l'?(pcol==='w'?'0-1':'1-0'):res==='d'?'1/2-1/2':'*',me='Tú',cm='Cheesmaster '+opp;const WN=names?names[0]:pcol==='w'?me:cm,BN=names?names[1]:pcol==='w'?cm:me;
  const H=[['Event',ev?ev[0]:'Partida en Cheesmaster'],['Site',ev?ev[1]:'Cheesmaster'],['Date',(date||today()).split('-').map(x=>x.padStart(2,'0')).join('.')],['White',WN],['Black',BN],['Result',R]].concat(tc?[['TimeControl',(()=>{const[a,b]=tc.split('+');return a*60+'+'+b})()]]:[]).concat(VV&&VV.pgn?[['Variant',VV.pgn]]:[]).concat(start?[['SetUp','1'],['FEN',start]]:[]);
  return H.map(([k,v])=>`[${k} "${String(v).replace(/\\/g,'\\\\').replace(/"/g,'\\"')}"]`).join('\n')+'\n\n'+body+R}
// avisos que llegan solos (logros, misiones, metas…): en cola, de uno en uno, para que no se pisen
function toastQ(t){const q=toastQ.q||(toastQ.q=[]);if(!t||q.includes(t))return;q.push(t);if(!toastQ.on)toastQn()}
// los avisos directos (respuesta a lo que acabas de hacer) mandan: los de la cola esperan a que se vean enteros
function toastQn(){const q=toastQ.q||[];if(!q.length){toastQ.on=false;return}toastQ.on=true;const w=(toast.until||0)-Date.now();if(w>0){setTimeout(toastQn,w+150);return}toast(q.shift(),1);setTimeout(toastQn,2700)}
function toast(t,fromQ){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2600);if(!fromQ)toast.until=Date.now()+2600}
function copyText(t,msg,title){
  const fall=()=>{$('pgnTitle').textContent=title||'Tu partida en PGN';$('pgnBox').value=t;$('pgnDlg').hidden=false;$('pgnBox').select()};
  try{navigator.clipboard.writeText(t).then(()=>toast(msg||'Partida copiada en PGN. Pégala en Lichess o Chess.com para analizarla.'),fall)}catch(e){fall()}}
function pgnNow(){if(!game)return'';if(game.duo){const r=over?(over.indexOf('Ganan las blancas')>=0?'w':over.indexOf('Ganan las negras')>=0?'l':'d'):null;return pgnOf(game.start,moves.slice(game.base).map(uci),r,'w',0,game.date,game.tc,['Blancas','Negras'],null,game.var)}const res=over?(over.indexOf('Has ganado')>=0?'w':over.indexOf('Gana la máquina')>=0?'l':'d'):null;return pgnOf(game.start,moves.slice(game.base).map(uci),res,game.pc,game.opp,game.date,game.tc,null,null,game.var)}

