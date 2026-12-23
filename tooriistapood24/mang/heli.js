// Heliefektid ja jõululood (kõik vabakasutuses rahvaviisid), sünteesitud brauseris.
let A,out,mus,on=true,next=0,i=0,song=null,playing=false;
const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const parse=(s,oct=5)=>s.trim().split(/\s+/).map(w=>{const m=/^([a-gr])(#|b)?([',]*)([\d.]*)$/.exec(w);return [m[1]==='r'?null:12*(oct+(m[3].match(/'/g)||[]).length-(m[3].match(/,/g)||[]).length)+N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0),+(m[4]||1)]});
const SONGS=[
 {b:.27,m:parse("e e e2 e e e2 e g c1.5 d.5 e4 f f f1.5 f.5 f e e e.5 e.5 e d d e d2 g2 e e e2 e e e2 e g c1.5 d.5 e4 f f f1.5 f.5 f e e e.5 e.5 g g f d c4"),c:"C C C C F C D G C C C C F C G C"},
 {b:.29,m:parse("g1.5 f.5 e d c d e c d.5 e.5 f.5 d.5 e1.5 d.5 c b, c2 r2 g1.5 f.5 e d c d e c d.5 e.5 f.5 d.5 e1.5 d.5 c b, c2 r2 d1.5 e.5 f d e1.5 f.5 g d e.5 f#.5 g a.5 b.5 c' b a g2 r2 g1.5 f.5 e d c d e c a.5 a.5 a.5 a.5 g1.5 f.5 e d c2 r2"),c:"C C G C C C G C G C G G C C F C"},
 {b:.3,t:3,m:parse("g, c c.5 d.5 c.5 b,.5 a, a, a, d d.5 e.5 d.5 c.5 b, g, g, e e.5 f.5 e.5 d.5 c a, g,.5 g,.5 a, d b, c2 g, c c c b,2 b, c b, a, g,2 d e d c g g, g,.5 g,.5 a, d b, c2"),up:1,c:"C F D G E A F C C G D G C G F C"}];
const CH={C:[48,52,55],F:[41,48,53],G:[43,50,55],D:[50,54,57],A:[45,48,52],E:[40,52,56]};
export function start(){if(A){A.resume();return}try{A=new (window.AudioContext||window.webkitAudioContext)();out=A.createGain();out.gain.value=on?.8:0;const c=A.createDynamicsCompressor();out.connect(c);c.connect(A.destination);mus=A.createGain();mus.gain.value=.34;mus.connect(out)}catch(e){A=null}}
export function mute(m){on=!m;if(out)out.gain.setTargetAtTime(on?.8:0,A.currentTime,.02)}
export function hold(p){if(!A)return;p?A.suspend():A.resume()}
const hz=n=>440*2**((n-69)/12);
function tone(f,t,d,v,type='sine',f2,dest=out){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02)}
let nb;function noise(t,d,v,f=1200,q=1,dest=out,type='bandpass'){if(!nb){nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const a=nb.getChannelData(0);for(let k=0;k<a.length;k++)a[k]=Math.random()*2-1}const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(dest);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
export function music(n){song=n==null?null:SONGS[n];i=0;if(A)next=A.currentTime+.15;if(song){song.k=0;song.beat=song.up?-1:0;song.cb=song.up?-1:0;song.cn=next}}
export function tick(){if(!A||!song||A.state!=='running')return;if(next<A.currentTime-.3){next=song.cn=A.currentTime+.05}
 const L=song.t||4,ch=song.c.split(' ');
 while(next<A.currentTime+.25){const [n,d]=song.m[song.k],b=song.b;if(n!=null){const f=hz(n+12);tone(f,next,Math.min(1.1,d*b+.35),.2,'sine',0,mus);tone(f*2.76,next,.16,.05,'sine',0,mus);tone(f/2,next,d*b*.8,.07,'triangle',0,mus)}
  next+=d*b;song.k=(song.k+1)%song.m.length}
 while(song.cn<A.currentTime+.25){const q=((song.cb%L)+L)%L,c=CH[ch[((Math.floor(song.cb/L)%ch.length)+ch.length)%ch.length]];if(q===0)tone(hz(c[0]-0),song.cn,.3,.34,'triangle',0,mus);else if(L===3||q%2===0||1){tone(hz(c[1]+12),song.cn,.12,.07,'triangle',0,mus);tone(hz(c[2]+12),song.cn,.12,.07,'triangle',0,mus)}
  noise(song.cn,.05,.07,8500,1.5,mus);noise(song.cn+song.b/2,.035,.03,9500,1.5,mus);song.cn+=song.b;song.cb++}}
export function fx(k,a){if(!A||A.state!=='running')return;const t=A.currentTime;
 if(k==='jump')tone(260,t,.17,.16,'triangle',620);
 else if(k==='nut'){const s=1+Math.min(8,a||0)*.06;tone(1180*s,t,.09,.12,'square');tone(1760*s,t+.06,.2,.1,'sine')}
 else if(k==='swing')noise(t,.14,.25,900,.8);
 else if(k==='crate'){noise(t,.2,.7,700,.7);noise(t+.03,.16,.5,1700,1);tone(170,t,.13,.35,'triangle',70)}
 else if(k==='box'){tone(520,t,.1,.2,'square');[660,880,1100].forEach((f,j)=>tone(f,t+.06+j*.06,.14,.11,'square'))}
 else if(k==='clang'||k==='nail'){const v=k==='nail'?.3:.09;[1240,1987,3130].forEach((f,j)=>tone(f*(1+(a||0)*.07),t,.5-j*.1,v/(j+1)));if(k==='nail'){tone(120,t,.25,.6,'sine',50);noise(t,.1,.5,500,.7)}}
 else if(k==='slam'){tone(130,t,.26,.7,'sine',42);noise(t,.2,.4,300,.6)}
 else if(k==='land')noise(t,.07,.12,500,.7);
 else if(k==='kill'){tone(420,t,.16,.22,'square',120);noise(t,.15,.4,1100,.7)}
 else if(k==='hurt'){tone(330,t,.12,.28,'sawtooth',180);tone(210,t+.1,.24,.26,'sawtooth',90)}
 else if(k==='gift')[784,988,1175,1568].forEach((f,j)=>tone(f,t+j*.07,.3,.16));
 else if(k==='heart')[660,880,1320].forEach((f,j)=>tone(f,t+j*.08,.22,.16,'triangle'));
 else if(k==='flag')[523,659,784].forEach((f,j)=>tone(f,t+j*.09,.35,.17,'triangle'));
 else if(k==='win')[523,659,784,1047,784,1047,1319].forEach((f,j)=>{tone(f,t+j*.12,.5,.18,'triangle');tone(f*2,t+j*.12,.4,.07)});
 else if(k==='dead')[392,370,349,262].forEach((f,j)=>tone(f,t+j*.18,.32,.2,'triangle'))}
