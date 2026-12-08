// ---------- sonidos (sintetizados, sin archivos) ----------
let snd=store.get('snd',true),actx=null;
function sfx(t){if(!snd)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();const n0=actx.currentTime;
  const tone=(f,d,ty,g,at)=>{const o=actx.createOscillator(),v=actx.createGain();o.type=ty;o.frequency.setValueAtTime(f,n0+at);v.gain.setValueAtTime(.0001,n0+at);v.gain.exponentialRampToValueAtTime(g,n0+at+.006);v.gain.exponentialRampToValueAtTime(.0001,n0+at+d);o.connect(v);v.connect(actx.destination);o.start(n0+at);o.stop(n0+at+d+.02)};
  const glide=(f0,f1,d,ty,g,at)=>{const o=actx.createOscillator(),v=actx.createGain();o.type=ty;o.frequency.setValueAtTime(f0,n0+at);o.frequency.exponentialRampToValueAtTime(f1,n0+at+d);v.gain.setValueAtTime(.0001,n0+at);v.gain.exponentialRampToValueAtTime(g,n0+at+.01);v.gain.exponentialRampToValueAtTime(.0001,n0+at+d);o.connect(v);v.connect(actx.destination);o.start(n0+at);o.stop(n0+at+d+.02)};
  if(t==='move')tone(240,.07,'triangle',.22,0);
  // la voz del dragón: un gorjeo contento, uno triste y el de nacer o crecer
  else if(t==='pet'){glide(880,1480,.09,'sine',.09,0);glide(1100,1760,.08,'sine',.07,.1)}
  else if(t==='petsad')glide(620,360,.28,'triangle',.1,0);
  else if(t==='hatch'){tone(300,.04,'square',.05,0);tone(260,.04,'square',.05,.08);glide(700,1400,.12,'sine',.1,.2);glide(900,1800,.12,'sine',.09,.34);glide(1200,2000,.18,'sine',.07,.48)}
  else if(t==='capture'){tone(170,.09,'square',.08,0);tone(115,.12,'triangle',.22,.015)}
  else if(t==='check'){tone(660,.08,'sine',.16,0);tone(880,.12,'sine',.14,.07)}
  else if(t==='end'){tone(523,.14,'sine',.15,0);tone(659,.14,'sine',.14,.11);tone(784,.3,'sine',.13,.22)}
  else if(t==='lv'){tone(523,.16,'triangle',.17,0);tone(659,.16,'triangle',.16,.1);tone(784,.16,'triangle',.16,.2);tone(1047,.45,'triangle',.15,.3);tone(1568,.5,'sine',.05,.3)}}catch(e){}}
