// Carga el motor del juego (mismas reglas que la web) para validar jugadas y generar FEN.
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const src=html.match(/<script id="eng">([\s\S]*?)<\/script>/)[1];
(0,eval)(src);
const sqi=s=>'abcdefgh'.indexOf(s[0])+(8-+s[1])*8, sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
function setFen(f){const p=f.trim().split(/\s+/);B=[];for(const ch of p[0].replace(/\//g,'')){if(/\d/.test(ch))for(let i=0;i<+ch;i++)B.push('');else B.push(ch)}
  if(B.length!==64)throw new Error('FEN mal: '+f);T=p[1]||'w';const c=p[2]||'-';CS=(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0);
  EP=!p[3]||p[3]==='-'?-1:sqi(p[3]);HM=+(p[4]||0);ST=[]}
function getFen(full=1){let f='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=B[r*8+c];if(!p)e++;else{if(e){f+=e;e=0}f+=p}}if(e)f+=e;if(r<7)f+='/'}
  const cs=(CS&1?'K':'')+(CS&2?'Q':'')+(CS&4?'k':'')+(CS&8?'q':'');return f+' '+T+' '+(cs||'-')+' '+(EP>=0?sqn(EP):'-')+' '+HM+' '+full}
function find(u){const f=sqi(u.slice(0,2)),t=sqi(u.slice(2,4));return legal().find(m=>m.f===f&&m.t===t&&(!m.pr||m.pr.toLowerCase()===(u[4]||'q')))}
function play(u){const m=find(u);if(!m)throw new Error('ilegal '+u+' en '+getFen());make(m);return m}
const uci=m=>sqn(m.f)+sqn(m.t)+(m.pr?m.pr.toLowerCase():'');
const isMate=()=>!legal().length&&inCheck(T);
function material(){let s=0;for(const p of B)if(p){const v={p:1,n:3,b:3,r:5,q:9,k:0}[p.toLowerCase()];s+=p<'a'?v:-v}return s}
module.exports={setFen,getFen,find,play,uci,isMate,material,sqi,sqn,G:globalThis};
