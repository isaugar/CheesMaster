
var B=[],T='w',CS=15,EP=-1,HM=0,ST=[];
// variantes: VR 0 normal, 1 Chess960, 2 rey de la colina, 3 tres jaques. CRS: casilla de la torre de cada enroque
// (bits 1 corto blanco, 2 largo blanco, 4 corto negro, 8 largo negro). CK: jaques dados por blancas y negras.
var VR=0,CRS=[63,56,7,0],CK=[0,0];
var HILL=[27,28,35,36];
// enroques en la notación de Chess960 (letras de columna, «HAha») o la normal («KQkq»)
function parseCS(c){CS=0;CRS=[63,56,7,0];VR=0;if(!c||c==='-')return;
  if(/^[KQkq]+$/.test(c)){CS=(c.indexOf('K')>=0?1:0)|(c.indexOf('Q')>=0?2:0)|(c.indexOf('k')>=0?4:0)|(c.indexOf('q')>=0?8:0);return}
  VR=1;for(var i=0;i<c.length;i++){var ch=c[i],w=ch<'a',f='abcdefgh'.indexOf(ch.toLowerCase());if(f<0)continue;
    var ks=B.indexOf(w?'K':'k'),kf=ks&7,row=w?56:0,side=f>kf?0:1;CS|=w?(side?2:1):(side?8:4);CRS[(w?0:2)+side]=row+f}}
function csStr(){if(VR!==1)return (CS&1?'K':'')+(CS&2?'Q':'')+(CS&4?'k':'')+(CS&8?'q':'');
  var L='abcdefgh',o='';if(CS&1)o+=L[CRS[0]&7].toUpperCase();if(CS&2)o+=L[CRS[1]&7].toUpperCase();if(CS&4)o+=L[CRS[2]&7];if(CS&8)o+=L[CRS[3]&7];return o}
function gen960(ms,s,p,w){var by=w?'b':'w',row=w?56:0,R=w?'R':'r';if(attacked(s,by))return;
  for(var k=0;k<2;k++){var bit=w?(k?2:1):(k?8:4);if(!(CS&bit))continue;var rf=CRS[(w?0:2)+k];if(B[rf]!==R)continue;
    var kd=row+(k?2:6),rd=row+(k?3:5),lo=Math.min(s,kd,rf,rd),hi=Math.max(s,kd,rf,rd),ok=true,x;
    for(x=lo;x<=hi;x++)if(x!==s&&x!==rf&&B[x]){ok=false;break}
    if(ok)for(x=Math.min(s,kd);x<=Math.max(s,kd);x++)if(x!==s&&attacked(x,by)){ok=false;break}
    if(ok)ms.push({f:s,t:rf,p:p,c:'',fl:k?4:3,rf:rf,kd:kd,rd:rd})}}
var VAL={p:100,n:320,b:330,r:500,q:900,k:0};
var KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
var KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
var DB=[[-1,-1],[-1,1],[1,-1],[1,1]],DR=[[-1,0],[1,0],[0,-1],[0,1]],DQ=DB.concat(DR);
var PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20]};
var KM=[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20];
var KE=[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];
function cOf(p){return p<'a'?'w':'b'}
function on(r,c){return r>=0&&r<8&&c>=0&&c<8}
function attacked(sq,by){
  var r=sq>>3,c=sq&7,w=by==='w',i,d,rr,cc,x;
  var pr=w?r+1:r-1,pp=w?'P':'p';
  if(pr>=0&&pr<8){if(c>0&&B[pr*8+c-1]===pp)return true;if(c<7&&B[pr*8+c+1]===pp)return true}
  var n=w?'N':'n',k=w?'K':'k',bb=w?'B':'b',ro=w?'R':'r',q=w?'Q':'q';
  for(i=0;i<8;i++){d=KN[i];rr=r+d[0];cc=c+d[1];if(on(rr,cc)&&B[rr*8+cc]===n)return true;d=KG[i];rr=r+d[0];cc=c+d[1];if(VR!==4&&on(rr,cc)&&B[rr*8+cc]===k)return true}
  for(i=0;i<4;i++){d=DB[i];rr=r+d[0];cc=c+d[1];while(on(rr,cc)){x=B[rr*8+cc];if(x){if(x===bb||x===q)return true;break}rr+=d[0];cc+=d[1]}
    d=DR[i];rr=r+d[0];cc=c+d[1];while(on(rr,cc)){x=B[rr*8+cc];if(x){if(x===ro||x===q)return true;break}rr+=d[0];cc+=d[1]}}
  return false}
function kingSq(col){return B.indexOf(col==='w'?'K':'k')}
function kAdj(){var a=kingSq('w'),b=kingSq('b');return a>=0&&b>=0&&Math.abs((a>>3)-(b>>3))<=1&&Math.abs((a&7)-(b&7))<=1}
function inCheck(col){if(VR===5)return false;var k=kingSq(col);if(k<0)return false;if(VR===4&&kAdj())return false;return attacked(k,col==='w'?'b':'w')}
function addP(ms,f,t,p,c,w,pro){if(pro){var a=VR===5?['q','r','b','n','k']:['q','r','b','n'];for(var i=0;i<4;i++)ms.push({f:f,t:t,p:p,c:c,pr:w?a[i].toUpperCase():a[i]})}else ms.push({f:f,t:t,p:p,c:c})}
function gen(){
  var ms=[],w=T==='w',s,p,r,c,t,i,d,rr,cc,x,L;
  for(s=0;s<64;s++){p=B[s];if(!p||cOf(p)!==T)continue;r=s>>3;c=s&7;t=p.toLowerCase();
    if(t==='p'){var dr=w?-1:1,r1=r+dr,prow=w?0:7,srow=w?6:1;
      if(r1>=0&&r1<8){var f=r1*8+c;
        if(!B[f]){addP(ms,s,f,p,'',w,r1===prow);if(r===srow&&!B[f+dr*8])ms.push({f:s,t:f+dr*8,p:p,c:'',fl:2});else if(VR===6&&w&&r===7&&!B[f+dr*8])ms.push({f:s,t:f+dr*8,p:p,c:'',fl:5})}
        for(var dc=-1;dc<=1;dc+=2){cc=c+dc;if(cc<0||cc>7)continue;x=r1*8+cc;
          if(B[x]&&cOf(B[x])!==T)addP(ms,s,x,p,B[x],w,r1===prow);
          else if(x===EP)ms.push({f:s,t:x,p:p,c:w?'p':'P',fl:1})}}}
    else if(t==='n'||t==='k'){L=t==='n'?KN:KG;
      for(i=0;i<8;i++){d=L[i];rr=r+d[0];cc=c+d[1];if(!on(rr,cc))continue;x=rr*8+cc;if((!B[x]||cOf(B[x])!==T)&&!(VR===4&&t==='k'&&B[x]))ms.push({f:s,t:x,p:p,c:B[x]||''})}
      if(t==='k'&&VR===1)gen960(ms,s,p,w);
      else if(t==='k'&&VR!==5){
        if(w&&s===60){if((CS&1)&&!B[61]&&!B[62]&&B[63]==='R'&&!attacked(60,'b')&&!attacked(61,'b')&&!attacked(62,'b'))ms.push({f:60,t:62,p:p,c:'',fl:3});
          if((CS&2)&&!B[59]&&!B[58]&&!B[57]&&B[56]==='R'&&!attacked(60,'b')&&!attacked(59,'b')&&!attacked(58,'b'))ms.push({f:60,t:58,p:p,c:'',fl:4})}
        if(!w&&s===4){if((CS&4)&&!B[5]&&!B[6]&&B[7]==='r'&&!attacked(4,'w')&&!attacked(5,'w')&&!attacked(6,'w'))ms.push({f:4,t:6,p:p,c:'',fl:3});
          if((CS&8)&&!B[3]&&!B[2]&&!B[1]&&B[0]==='r'&&!attacked(4,'w')&&!attacked(3,'w')&&!attacked(2,'w'))ms.push({f:4,t:2,p:p,c:'',fl:4})}}}
    else{L=t==='b'?DB:t==='r'?DR:DQ;
      for(i=0;i<L.length;i++){d=L[i];rr=r+d[0];cc=c+d[1];while(on(rr,cc)){x=rr*8+cc;if(B[x]){if(cOf(B[x])!==T)ms.push({f:s,t:x,p:p,c:B[x]});break}ms.push({f:s,t:x,p:p,c:''});rr+=d[0];cc+=d[1]}}}}
  return ms}
function make(m){
  ST.push([CS,EP,HM,CK[0],CK[1]]);
  if(m.rf!=null){var R=B[m.rf];B[m.f]='';B[m.rf]='';B[m.kd]=m.p;B[m.rd]=R}
  else{B[m.t]=m.pr||m.p;B[m.f]='';
    if(m.fl===1)B[m.t+(T==='w'?8:-8)]='';
    if(m.fl===3){B[m.t-1]=B[m.t+1];B[m.t+1]=''}
    if(m.fl===4){B[m.t+1]=B[m.t-2];B[m.t-2]=''}}
  EP=m.fl===2?(m.f+m.t)/2:-1;
  if(m.p==='K')CS&=~3;if(m.p==='k')CS&=~12;
  if(m.f===CRS[0]||m.t===CRS[0])CS&=~1;if(m.f===CRS[1]||m.t===CRS[1])CS&=~2;if(m.f===CRS[2]||m.t===CRS[2])CS&=~4;if(m.f===CRS[3]||m.t===CRS[3])CS&=~8;
  HM=(m.c||m.p==='P'||m.p==='p')?0:HM+1;
  if(VR===4&&m.c){var ex=[[m.t,B[m.t]]],tr=m.t>>3,tc=m.t&7,dr2,dc2,q;B[m.t]='';
    for(dr2=-1;dr2<=1;dr2++)for(dc2=-1;dc2<=1;dc2++){if(!dr2&&!dc2)continue;if(!on(tr+dr2,tc+dc2))continue;q=(tr+dr2)*8+tc+dc2;
      if(B[q]&&B[q]!=='P'&&B[q]!=='p'){ex.push([q,B[q]]);B[q]='';if(q===CRS[0])CS&=~1;if(q===CRS[1])CS&=~2;if(q===CRS[2])CS&=~4;if(q===CRS[3])CS&=~8}}
    ST[ST.length-1].push(ex)}
  T=T==='w'?'b':'w';
  if(VR===3&&inCheck(T))CK[T==='w'?1:0]++}
function unmake(m){
  var u=ST.pop();CS=u[0];EP=u[1];HM=u[2];if(u.length>3){CK[0]=u[3];CK[1]=u[4]}T=T==='w'?'b':'w';
  if(u.length>5){var ex=u[5];for(var j=0;j<ex.length;j++)B[ex[j][0]]=ex[j][1]}
  if(m.rf!=null){var R=B[m.rd];B[m.kd]='';B[m.rd]='';B[m.f]=m.p;B[m.rf]=R;return}
  B[m.f]=m.p;B[m.t]=m.fl===1?'':m.c;
  if(m.fl===1)B[m.t+(T==='w'?8:-8)]=m.c;
  if(m.fl===3){B[m.t+1]=B[m.t-1];B[m.t-1]=''}
  if(m.fl===4){B[m.t-2]=B[m.t+1];B[m.t+1]=''}}
function legal(){var out=[],ms=gen(),me=T,op=me==='w'?'b':'w',i;
  if(VR===5){var cap=ms.filter(function(m){return m.c});return cap.length?cap:ms}
  if(VR===4){for(i=0;i<ms.length;i++){make(ms[i]);var mk=kingSq(me)>=0,ok=mk&&(kingSq(op)<0||!inCheck(me));unmake(ms[i]);if(ok)out.push(ms[i])}return out}
  for(i=0;i<ms.length;i++){make(ms[i]);if(!inCheck(me))out.push(ms[i]);unmake(ms[i])}return out}
function vMoves(){return VR===4||VR===5?legal():gen()}
function vIll(me){return VR===4||VR===5?false:inCheck(me)}
function pieceN(col){var n=0;for(var i=0;i<64;i++){var p=B[i];if(p&&cOf(p)===col)n++}return n}
function evaluate(){
  var s=0,npm=0,i,p,t;
  for(i=0;i<64;i++){p=B[i];if(p){t=p.toLowerCase();if(t!=='p'&&t!=='k')npm+=VAL[t]}}
  var end=npm<=1400;
  for(i=0;i<64;i++){p=B[i];if(!p)continue;t=p.toLowerCase();var w=p<'a',j=w?i:i^56;
    var v=VAL[t]+(t==='k'?(end?KE[j]:KM[j]):PST[t][j]);s+=w?v:-v}
  if(VR===2){var kw=kingSq('w'),kb=kingSq('b');s+=hillB(kw)-hillB(kb)}
  if(VR===3){var CB=[0,120,420,0];s+=CB[Math.min(3,CK[0])]-CB[Math.min(3,CK[1])]}
  if(VR===5){s=0;for(i=0;i<64;i++){p=B[i];if(p)s+=(p<'a'?-1:1)*(p==='P'||p==='p'?90:110)}}
  if(VR===4&&kAdj())s+=T==='w'?15:-15;
  return T==='w'?s:-s}
// rey de la colina: cuanto más cerca del centro, mejor (distancia de rey a la casilla central más próxima)
function hillD(k){if(k<0)return 9;var r=k>>3,c=k&7,dr=r<3?3-r:r>4?r-4:0,dc=c<3?3-c:c>4?c-4:0;return Math.max(dr,dc)}
function hillB(k){var d=hillD(k);return d===0?2000:d===1?160:d===2?60:d===3?15:0}
// ¿ha ganado ya alguien por la variante? (el que acaba de mover)
function varLost(){if(VR===2){var o=kingSq(T==='w'?'b':'w');return HILL.indexOf(o)>=0}if(VR===3)return CK[T==='w'?1:0]>=3;if(VR===4)return kingSq(T)<0;if(VR===6)return T==='w'&&!pieceN('w');return false}
var MATE=100000,nodes=0,deadline=0,stopS=false,KIL=[],HIS=new Int32Array(4096);
function ord(m,ply){if(m.c)return 1000000+10*VAL[m.c.toLowerCase()]-VAL[m.p.toLowerCase()];if(m.pr)return 900000;
  var k=m.f*64+m.t,kl=KIL[ply];if(kl){if(kl[0]===k)return 800000;if(kl[1]===k)return 700000}return HIS[k]}
function sortM(ms,ply){for(var i=0;i<ms.length;i++)ms[i].o=ord(ms[i],ply);ms.sort(function(a,b){return b.o-a.o});return ms}
function tick(){if((++nodes&1023)===0&&Date.now()>deadline)stopS=true;return stopS}
function hasPieces(col){for(var i=0;i<64;i++){var p=B[i];if(p&&cOf(p)===col){var t=p.toLowerCase();if(t!=='p'&&t!=='k')return true}}return false}
function qs(a,b,ply){
  if(tick())return 0;
  if(VR>=2&&varLost())return -MATE+ply;
  if(VR===5){if(!pieceN(T))return MATE-ply;return evaluate()}
  var st=evaluate();if(st>=b)return b;if(st>a)a=st;if(ply>60)return a;
  var ms=sortM(vMoves().filter(function(m){return m.c||m.pr}),ply),me=T;
  for(var i=0;i<ms.length;i++){var m=ms[i];make(m);if(vIll(me)){unmake(m);continue}
    var v=-qs(-b,-a,ply+1);unmake(m);if(stopS)return 0;if(v>=b)return b;if(v>a)a=v}
  return a}
function ab(d,a,b,ply,nl){
  if(tick())return 0;
  if(VR>=2&&varLost())return -MATE+ply;
  if(VR===5&&!pieceN(T))return MATE-ply;
  if(HM>=100)return 0;
  var me=T,chk=inCheck(me);if(chk&&ply<30)d++;
  if(d<=0)return qs(a,b,ply);
  if(!chk&&!nl&&d>=3&&b<MATE-1000&&VR!==4&&VR!==5&&hasPieces(me)){
    ST.push([CS,EP,HM]);EP=-1;T=T==='w'?'b':'w';
    var nv=-ab(d-3,-b,-b+1,ply+1,true);
    var u=ST.pop();CS=u[0];EP=u[1];HM=u[2];T=me;
    if(stopS)return 0;if(nv>=b)return b}
  var ms=sortM(vMoves(),ply),n=0;
  for(var i=0;i<ms.length;i++){var m=ms[i];make(m);if(vIll(me)){unmake(m);continue}n++;
    var v;
    if(n===1)v=-ab(d-1,-b,-a,ply+1,false);
    else{v=-ab(d-1,-a-1,-a,ply+1,false);if(v>a&&v<b&&!stopS)v=-ab(d-1,-b,-a,ply+1,false)}
    unmake(m);if(stopS)return 0;
    if(v>=b){if(!m.c){var k=m.f*64+m.t,kl=KIL[ply]||(KIL[ply]=[0,0]);if(kl[0]!==k){kl[1]=kl[0];kl[0]=k}HIS[k]+=d*d}return b}
    if(v>a)a=v}
  if(!n)return VR===5?MATE-ply:chk?-MATE+ply:0;
  return a}
function root(maxD,ms,noise,sty){
  deadline=Date.now()+ms;stopS=false;nodes=0;KIL=[];HIS=new Int32Array(4096);
  var moves=sortM(legal(),0);if(!moves.length)return null;
  var best=moves[0],bestS=0,depth=0,last=null;
  for(var d=1;d<=maxD;d++){
    var a=-MATE-1,b=MATE+1,cb=null,cs=-MATE-1,sc=[];
    for(var i=0;i<moves.length;i++){var m=moves[i],v;make(m);
      if(noise)v=-ab(d-1,-MATE-1,MATE+1,1,false);
      else if(i===0)v=-ab(d-1,-b,-a,1,false);
      else{v=-ab(d-1,-a-1,-a,1,false);if(v>a&&!stopS)v=-ab(d-1,-b,-a,1,false)}
      unmake(m);if(stopS)break;
      sc.push([m,v]);if(v>cs){cs=v;cb=m}if(v>a)a=v}
    if(stopS&&d>1)break;
    if(cb){best=cb;bestS=cs;depth=d;last=sc;moves.splice(moves.indexOf(cb),1);moves.unshift(cb)}
    if(stopS||Math.abs(cs)>MATE-1000)break}
  if(noise&&last){var ok=last.filter(function(x){return x[1]>=bestS-noise}),pick;
    if(sty){var W=ok.map(function(x){return 1+styF(x[0],sty)}),tot=W.reduce(function(a,b){return a+b},0),r=Math.random()*tot,j=0;for(;j<ok.length-1;j++){r-=W[j];if(r<=0)break}pick=ok[j]}
    else pick=ok[Math.floor(Math.random()*ok.length)];best=pick[0];bestS=pick[1]}
  return {f:best.f,t:best.t,pr:best.pr||'',s:bestS,d:depth}}
// Estilo de los rivales: cuánto le gusta una jugada (se suma a su azar, sin cambiar mucho su fuerza)
function styF(m,s){if(!s)return 0;var w=0,P=m.p.toLowerCase(),me=T,row=m.t>>3;
  if(s.cap&&m.c)w+=s.cap;
  if(s.q&&P==='q')w+=s.q;
  if(s.pawn&&P==='p'){var adv=me==='w'?6-row:row-1;if(adv>=3)w+=s.pawn;else if(adv===2)w+=s.pawn/2}
  if(s.trade&&m.c){var a=VAL[m.c.toLowerCase()],b=VAL[P];if(a>=b-40&&a<=b+40&&P!=='p')w+=s.trade}
  if(s.dev&&((P==='k'&&Math.abs(m.t-m.f)===2)||((P==='n'||P==='b')&&(m.f>>3)===(me==='w'?7:0))))w+=s.dev;
  if(s.chk||s.att){make(m);if(s.chk&&inCheck(T))w+=s.chk;if(s.att){var k=B.indexOf(T==='w'?'K':'k');if(k>=0&&P!=='k'&&Math.max(Math.abs((k>>3)-row),Math.abs((k&7)-(m.t&7)))<=2)w+=s.att}unmake(m)}
  return w}
// Jugador «humano» para los niveles bajos: a veces juega una jugada natural sin pensar
// y, si no calcula (d=0), solo mira una jugada: no ve la respuesta del rival.
function rootHuman(o){
  var L=legal(),i,m,v,best=null,bs=-1e9;if(!L.length)return null;
  if(Math.random()<o.blunder){var W=[],tot=0;
    for(i=0;i<L.length;i++){m=L[i];var sb=o.sty?styF(m,o.sty):0;make(m);var w=1+(m.c?2:0)+(inCheck(T)?1:0)+sb;unmake(m);W.push(w);tot+=w}
    var x=Math.random()*tot;for(i=0;i<L.length-1;i++){x-=W[i];if(x<=0)break}
    m=L[i];return {f:m.f,t:m.t,pr:m.pr||'',s:0,d:0,h:1}}
  if(o.d>0){var r=root(o.d,o.ms,o.noise,o.sty);if(r)r.h=1;return r}
  for(i=0;i<L.length;i++){m=L[i];var sb2=o.sty?styF(m,o.sty)*25:0;make(m);
    if(!legal().length)v=inCheck(T)?(Math.random()<o.seeMate?MATE:0):-50;else v=-evaluate()+(Math.random()-.5)*2*o.noise+sb2;
    unmake(m);if(v>bs){bs=v;best=m}}
  return {f:best.f,t:best.t,pr:best.pr||'',s:0,d:1,h:1}}
