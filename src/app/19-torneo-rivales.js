// ---------- torneo de rivales: suizo a 5 rondas, tú y siete rivales de tu nivel ----------
// En cada ronda juegas tu partida; las demás se resuelven solas según el Elo (con un 20 % de tablas y algo de ventaja para blancas).
let tour=store.get('tour',null),tourH=store.get('tourH',[]),tourPend=null,tourQ=false;
if(tour&&(typeof tour!=='object'||!Array.isArray(tour.p)||tour.p.length!==8))tour=null;if(!Array.isArray(tourH))tourH=[];
const TOUR_R=5,tourSave=()=>{store.set('tour',tour);store.set('tourH',tourH)},fmtPts=x=>String(x).replace('.',','),ptsL=x=>fmtPts(x)+(x===1?' punto':' puntos');
function tourNew(){const me=coach.elo!=null?coach.elo:1200,cand=[],mc=myClone();
  if(mc)cand.push({id:'c:me',n:'Tu clon',elo:mc.elo,c:mc.c});
  for(const c of clones)cand.push({id:c.id,n:c.n,elo:c.elo,c:c.c});
  const pick=cand.slice(0,1),rest=cand.slice(1).concat(RIV.map(R=>({id:R.id,n:R.n,elo:R.elo,c:R.c,boss:R.boss||0}))).sort((a,b)=>Math.abs(a.elo-me)-Math.abs(b.elo-me));
  for(const x of rest){if(pick.length>=7)break;if(!pick.some(y=>y.id===x.id))pick.push(x)}
  tour={id:Date.now(),date:today(),round:1,p:[{id:'me',n:'Tú',elo:me,c:'#2f6fed'}].concat(pick).map(x=>Object.assign({},x,{pts:0,opp:[],cols:[],res:[]})),rounds:[],pairs:null,done:false};
  tourPair();tourSave()}
function tourPair(){const T=tour,ord=T.p.map((_,i)=>i).sort((a,b)=>T.p[b].pts-T.p[a].pts||T.p[b].elo-T.p[a].elo),used=new Set(),res=[];
  const bt=allow=>{const a=ord.find(i=>!used.has(i));if(a===undefined)return true;used.add(a);
    for(const b of ord){if(used.has(b)||(!allow&&T.p[a].opp.includes(b)))continue;used.add(b);res.push([a,b]);if(bt(allow))return true;res.pop();used.delete(b)}
    used.delete(a);return false};
  if(!bt(false)){used.clear();res.length=0;bt(true)}
  const nw=i=>T.p[i].cols.filter(c=>c==='w').length,last=i=>T.p[i].cols[T.p[i].cols.length-1];
  T.pairs=res.map(([a,b])=>{const aw=nw(a)<nw(b)||(nw(a)===nw(b)&&(last(a)==='b'&&last(b)!=='b'||last(a)===last(b)&&Math.random()<.5));return aw?{w:a,b,r:null}:{w:b,b:a,r:null}})}
const tourMy=()=>tour&&tour.pairs?tour.pairs.find(x=>x.w===0||x.b===0):null;
function tourSim(x){const W=tour.p[x.w],K=tour.p[x.b],E=1/(1+Math.pow(10,(K.elo-W.elo-35)/400)),d=.2,pw=Math.max(.02,E-d/2),r=Math.random();x.r=r<pw?'1-0':r<pw+d?'½':'0-1'}
const tourBuch=i=>tour.p[i].opp.reduce((a,o)=>a+tour.p[o].pts,0);
const tourStand=()=>tour.p.map((_,i)=>i).sort((a,b)=>tour.p[b].pts-tour.p[a].pts||tourBuch(b)-tourBuch(a)||tour.p[b].elo-tour.p[a].elo);
function tourApply(){const T=tour;for(const x of T.pairs){if(!x.r)tourSim(x);const w=T.p[x.w],b=T.p[x.b],sw=x.r==='1-0'?1:x.r==='½'?.5:0;
    w.pts+=sw;b.pts+=1-sw;w.opp.push(x.b);b.opp.push(x.w);w.cols.push('w');b.cols.push('b');w.res.push(sw);b.res.push(1-sw)}
  T.rounds.push(T.pairs);T.pairs=null;
  if(T.round>=TOUR_R){T.done=true;T.place=tourStand().indexOf(0)+1;rpgGain(T.place===1?120:T.place<=3?80:50,'Torneo terminado');tourH.unshift({date:T.date,place:T.place,pts:T.p[0].pts,n:T.p.length});tourH=tourH.slice(0,10)}
  else{T.round++;tourPair()}}
// tu partida de la ronda ha terminado (res desde tu punto de vista)
function tourResult(res){const x=tourMy();if(!x)return null;const r=tour.round,meW=x.w===0;x.r=res==='d'?'½':(res==='w')===meW?'1-0':'0-1';
  tourApply();tourSave();const pos=tourStand().indexOf(0)+1;return{round:r,res,pos,pts:tour.p[0].pts,done:tour.done}}
// ¿hay una partida del torneo empezada? (en el tablero o guardada para retomarla)
function tourHalf(){if(!tour||tour.done)return false;if(tab==='play'&&!act&&game)return!!(game.tour===tour.round&&(game.tourId==null||game.tourId===tour.id)&&!over&&!game.saved&&moves.length>(game.base||0));
  const c=store.get('cur',null);return!!(c&&c.g&&c.g.tour===tour.round&&(c.g.tourId==null||c.g.tourId===tour.id)&&Array.isArray(c.mv)&&c.mv.length)}
let tourLeaveT=0;
// antes de empezar otra partida: la primera vez avisa; la segunda, la ronda cuenta como derrota
function tourLeave(){if(!tourHalf())return true;
  if(Date.now()-tourLeaveT>8000){tourLeaveT=Date.now();toast(`Tienes a medias la ronda ${tour.round} del torneo: si empiezas otra partida, la pierdes. Vuelve a pulsar para confirmarlo.`);return false}
  tourLeaveT=0;const r=tour.round;store.set('cur',null);if(tab==='play'&&!act&&game&&game.tour===r){cancel();over='Te has rendido. Gana la máquina.';recordGame()}if(!(game&&game.tourEnd)&&tour&&!tour.done&&tour.round===r)tourResult('l');
  toast(`Ronda ${r} del torneo: cuenta como derrota.`);return true}
function tourPlay(){const x=tourMy();if(!x)return;const oi=x.w===0?x.b:x.w,O=tour.p[oi];tourPend={round:tour.round,opp:O.id,snap:O,col:x.w===0?'w':'b'};
  rivOn=true;duo=false;store.set('rivOn',true);store.set('duo',false);newGame();window.scrollTo({top:0,behavior:'smooth'})}
const TROPHY=c=>`<svg class="troph" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 8h24v14c0 9-5 16-12 16s-12-7-12-16z" fill="${c}"/><path d="M20 12H10c0 9 4 14 11 15M44 12h10c0 9-4 14-11 15" fill="none" stroke="${c}" stroke-width="4"/><rect x="29" y="37" width="6" height="10" fill="${c}"/><rect x="20" y="47" width="24" height="7" rx="2" fill="${c}"/></svg>`;
function tourTable(){const st=tourStand();return `<table class="ttab"><thead><tr><th>#</th><th>Jugador</th><th>Elo</th><th>Ptos.</th><th title="Desempate: suma de los puntos de tus rivales">Des.</th></tr></thead><tbody>${st.map((i,k)=>{const P=tour.p[i];
  return `<tr class="${i===0?'me':''}"><td>${k+1}</td><td><span class="tn">${i===0?'':rivAv(P,'rav-s')}<b>${escH(P.n)}</b></span><span class="tr">${P.res.map(r=>`<i class="${r===1?'w':r===0?'l':'d'}">${r===1?'1':r===0?'0':'½'}</i>`).join('')}</span></td><td>${P.elo}</td><td><b>${fmtPts(P.pts)}</b></td><td>${fmtPts(tourBuch(i))}</td></tr>`}).join('')}</tbody></table>`}
function tourCard(){
  const hist=tourH.length?`<p class="lab" style="margin-top:14px">Tus torneos</p><p class="rd">${tourH.slice(0,5).map(h=>`${h.date.split('-').reverse().slice(0,2).join('/')}: ${h.place}.º (${fmtPts(h.pts)} ptos.)`).join(' · ')}</p>`:'';
  if(!tour)return `<div class="rhd"><b>Torneo de rivales</b><span>suizo a ${TOUR_R} rondas</span></div>
    <p class="rd">Tú y siete rivales de tu nivel${myClone()?', con tu clon entre ellos':''}. En cada ronda juegas tu partida; las demás se juegan solas según el Elo de cada uno. Al final, clasificación y trofeo.</p>
    <button class="btn pri wide" data-a="tournew" style="margin-top:12px">Empezar un torneo</button>${hist}`;
  let h=`<div class="rhd"><b>Torneo de rivales</b><span>${tour.done?'terminado':`ronda ${tour.round} de ${TOUR_R}`}</span></div>`;
  if(tour.done){const pl=tour.place,col=pl===1?'#d4af37':pl===2?'#a9b1b8':pl===3?'#c17f3b':null;
    h+=`<div class="tfin">${col?TROPHY(col):''}<p><b>${pl===1?'¡Campeón del torneo!':pl<=3?`¡Podio! Has quedado ${pl}.º`:`Has quedado ${pl}.º de ${tour.p.length}`}</b><br><span class="sub">${fmtPts(tour.p[0].pts)} de ${TOUR_R} puntos</span></p></div>`+tourTable()+
      `<div class="lact">${btn('tournew','Nuevo torneo',1)}${btn('tourclose','Cerrar')}</div>`}
  else{const x=tourMy(),oi=x?(x.w===0?x.b:x.w):-1,O=oi>=0?tour.p[oi]:null;
    if(O)h+=`<div class="rsel">${rivAv(O,'rav-l')}<div><h3>Ronda ${tour.round}: contra ${escH(O.n)} <small>${O.elo} Elo</small></h3><span class="rtag">Juegas con ${x.w===0?'blancas':'negras'}</span></div></div>
      ${tourHalf()?`<p class="rd">Tu partida de esta ronda está a medias${tab==='play'&&!act?' en el tablero':`: la retomas en «Jugar»`}.</p>`:`<button class="btn pri wide" data-a="tourgo">Jugar la ronda ${tour.round}</button>`}`;
    h+=tourTable()+`<div class="cardrow" style="margin-top:8px"><button class="chip" data-a="tourquit">${tourQ?'Pulsa otra vez para abandonar':'Abandonar el torneo'}</button></div>`}
  return h+hist}
