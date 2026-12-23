// Mängu reeglid ja rajad. Siin pole midagi joonistamisest, nii et radu saab eraldi testida.
export const H=16, STEP=1/120;
export const F={run:6.6,acc:52,air:34,jump:15.6,gUp:39,gDown:52,maxFall:19,pound:24};

/* ===== Raja ehitaja: iga lõik on (pikkus, maapinna kõrgus, sisu). dy=0 on otse maapinnal ===== */
class Ehitaja{
 constructor(name,theme,time){this.name=name;this.theme=theme;this.time=time;this.cols=[];this.ents=[];this.inside={};this.plats=[];this.h=3}
 seg(n,h,fn,solid=true){const x0=this.cols.length;for(let i=0;i<n;i++){const c=Array(H).fill('.');if(solid)for(let y=0;y<h;y++)c[y]='#';this.cols.push(c)}
  this.h=h;if(fn){const s={
   set:(x,y,c)=>{this.cols[x0+x][h+y]=c},row:(x,y,n,c)=>{for(let i=0;i<n;i++)s.set(x+i,y,c)},
   nuts:(x,y,n,arc=0)=>{for(let i=0;i<n;i++)this.ents.push({t:'nut',x:x0+x+i+.5,y:h+y+.5+arc*Math.sin(Math.PI*(n>1?i/(n-1):.5))})},
   put:(t,x,y=0,o={})=>this.ents.push({t,x:x0+x+.5,y:h+y,...o}),
   box:(x,y,w)=>{s.set(x,y,'?');if(w)this.inside[(x0+x)+','+(h+y)]=w},
   plat:(x,y,w,dx,dy,T,ph=0)=>this.plats.push({x0:x0+x,y0:h+y,w,dx,dy,T,ph,x:x0+x,y:h+y,vx:0,vy:0})};fn(s)}
  return this}
 g(n,h,fn){return this.seg(n,h,fn)}
 gap(n,fn){return this.seg(n,this.h,fn,false)}
}
export const LEVELS=[
()=>new Ehitaja('Lumine mets',0,150)
 .g(16,3,s=>{s.nuts(9,1,3)})
 .g(14,3,s=>{s.set(3,3,'B');s.box(4,3);s.set(5,3,'B');s.put('snow',11);s.nuts(3,5,3)})
 .g(5,4,s=>s.nuts(1,1,3)).g(6,5,s=>{s.put('snow',4)})
 .gap(3,s=>s.nuts(0,2,3,1))
 .g(12,4,s=>{s.row(6,0,1,'B');s.row(6,1,1,'B');s.row(6,2,1,'B');s.nuts(8,1,3)})
 .g(13,3,s=>{s.row(2,2,4,'=');s.nuts(2,3,4);s.row(7,5,4,'=');s.put('gift',9,6);s.put('snow',6);s.put('snow',10)})
 .gap(4,s=>s.nuts(0,2,4,1.4))
 .g(8,3,s=>{s.put('flag',2);s.box(5,3,'heart')})
 .g(3,3,s=>{s.row(0,0,3,'^');s.nuts(0,3,3,.6)})
 .g(12,3,s=>{s.put('screw',7);s.set(3,3,'B');s.box(4,3);s.set(5,3,'B')})
 .gap(8,s=>{s.plat(1,0,3,3,0,5);s.nuts(2,3,4)})
 .g(9,4,s=>{s.set(5,0,'S');s.set(6,0,'S');s.set(6,1,'S');s.nuts(5,3,2)})
 .g(11,3,s=>{s.put('snow',3);s.put('snow',6);s.put('snow',8);s.row(8,3,2,'B');s.put('gift',8,4)})
 .g(5,5,s=>s.nuts(1,1,3)).gap(3)
 .g(12,3,s=>{s.row(1,0,1,'B');s.row(1,1,1,'B');s.row(2,0,1,'B');s.row(2,1,1,'B');s.row(1,2,2,'S');s.put('gift',2,3);s.put('screw',8)})
 .g(16,3,s=>{s.nuts(2,1,5,1);s.put('nail',10)}),

()=>new Ehitaja('Töökoda',1,170)
 .g(13,3,s=>{s.nuts(7,1,3)})
 .g(12,3,s=>{s.row(3,2,6,'=');s.nuts(3,3,6);s.put('screw',7);s.box(10,4)})
 .g(8,4,s=>{s.put('saw',4,.2,{dx:2.6,dy:0,T:3.4})})
 .gap(3).g(4,4,s=>{s.row(1,0,2,'S');s.nuts(1,2,2)}).gap(3)
 .g(14,3,s=>{for(let y=0;y<4;y++)s.row(4,y,2,'B');s.put('gift',9,0);for(let y=0;y<4;y++)s.row(11,y,1,'B');s.row(6,4,5,'S');s.nuts(6,5,5)})
 .gap(9,s=>{s.plat(0,0,2.5,0,2.2,4);s.plat(5,0,2.5,0,2.2,4,Math.PI);s.nuts(1,4,6,.8)})
 .g(9,5,s=>{s.put('flag',2);s.put('snow',6);s.box(4,3,'heart')})
 .g(4,5,s=>{s.row(1,0,3,'^')})
 .g(10,5,s=>{s.put('screw',3);s.put('screw',7);s.row(3,3,3,'B');s.box(6,3)})
 .g(12,3,s=>{s.row(1,2,3,'=');s.row(5,4,3,'=');s.put('gift',6,5);s.put('saw',8,.2,{dx:2.5,dy:0,T:3});s.nuts(1,3,3)})
 .gap(4,s=>s.nuts(0,2,4,1.2))
 .g(3,3).gap(3).g(3,4,s=>s.nuts(0,1,3)).gap(3).g(3,5).gap(3)
 .g(11,4,s=>{s.put('saw',5,3.2,{dx:0,dy:2,T:2.8});s.nuts(3,0,2);s.nuts(7,0,2);s.put('snow',9)})
 .gap(10,s=>{s.plat(0,0,3,6.5,0,6);s.nuts(3,2,5)})
 .g(10,4,s=>{s.row(3,0,3,'S');s.row(4,1,2,'S');s.row(5,2,1,'S');s.put('gift',5,5.2);s.put('screw',8)})
 .g(16,3,s=>{s.nuts(2,1,5,1);s.put('nail',10)}),

()=>new Ehitaja('Jõuluöö linnas',2,190)
 .g(12,3,s=>s.nuts(7,1,3))
 .g(9,4,s=>{s.put('snow',4);s.put('screw',7);s.box(3,3);s.set(4,3,'B')})
 .gap(4,s=>s.nuts(0,2,4,1.4))
 .g(5,5,s=>s.nuts(1,1,3)).gap(4).g(5,6,s=>{s.put('snow',3)})
 .gap(4,s=>s.nuts(0,2,4,1.2))
 .g(12,4,s=>{s.row(3,2,3,'=');s.row(7,4,4,'=');s.put('gift',9,5);s.put('screw',5);s.put('screw',9);s.nuts(3,3,3)})
 .g(6,4,s=>{s.row(1,0,1,'^');s.row(4,0,2,'^');s.nuts(2,2,2)})
 .g(7,4,s=>{s.put('saw',4,.2,{dx:2,dy:0,T:2.6});s.nuts(3,3,3)})
 .gap(12,s=>{s.plat(0,0,2.5,2,0,4);s.plat(7,1,2.5,0,2,4);s.nuts(3,3,6,1)})
 .g(8,5,s=>{s.put('flag',2);s.box(5,3,'heart')})
 .g(13,5,s=>{for(let y=0;y<4;y++)s.row(3,y,1,'B');s.row(4,2,6,'S');s.put('snow',7);s.put('screw',9);s.nuts(4,0,5);for(let y=0;y<3;y++)s.row(10,y,1,'B');s.put('gift',6,3)})
 .gap(3).g(2,6).gap(3).g(2,7,s=>s.nuts(0,1,2)).gap(3).g(2,6).gap(4)
 .g(12,4,s=>{s.put('saw',3,3,{dx:0,dy:2,T:2.6});s.put('saw',8,3,{dx:0,dy:2,T:2.6,ph:Math.PI});s.nuts(5,0,2);s.nuts(10,0,2)})
 .gap(13,s=>{s.plat(0,0,2.5,2.4,0,4.4);s.plat(8,0,2.5,2.4,0,4.4,Math.PI);s.nuts(4,3,5,.8)})
 .g(14,4,s=>{s.put('snow',4);s.put('screw',6);s.put('snow',9);s.row(4,3,2,'B');s.box(6,3);s.row(7,3,2,'B');s.row(1,2,2,'=');s.put('gift',6,5)})
 .g(6,6,s=>s.nuts(1,1,4))
 .g(18,3,s=>{s.nuts(3,1,5,1);s.put('nail',12,0,{hp:5})})
];

export function newGame(n,keep={}){
 const b=LEVELS[n](),W=b.cols.length,grid=b.cols.flat();
 const G={n,name:b.name,theme:b.theme,W,grid,inside:b.inside,plats:b.plats,t:0,left:b.time,ents:b.ents.map((e,i)=>({id:i,on:true,...e})),
  p:{x:3.5,y:3,vx:0,vy:0,dir:1,ground:true,coyote:0,buf:0,hit:0,cool:0,pound:0,inv:0,plat:-1,jumping:false},
  hearts:3,score:keep.score||0,nuts:0,gifts:0,kills:0,cp:{x:3.5,y:3},state:'play',end:0,ev:[],prev:{}};
 for(const e of G.ents){
  if(e.t==='snow'||e.t==='screw'){e.v=e.t==='snow'?-1.5:-2.1;e.vy=0}
  if(e.t==='saw'){e.x0=e.x;e.y0=e.y+.5;e.y=e.y0;e.ph=e.ph||0}
  if(e.t==='nail'){e.hp=e.hp||4;e.max=e.hp}
 }
 G.totals={nuts:G.ents.filter(e=>e.t==='nut').length,gifts:G.ents.filter(e=>e.t==='gift').length};
 return G}
export const tile=(G,x,y)=>x<0||x>=G.W?'#':y<0||y>=H?'.':G.grid[x*H+y];
const solid=c=>c==='#'||c==='B'||c==='?'||c==='E'||c==='S';
const setT=(G,x,y,c)=>{G.grid[x*H+y]=c};
const PW=.34,PH=1.3;

function bump(G,x,y,how){const c=tile(G,x,y);
 if(c==='B'){setT(G,x,y,'.');G.score+=5;G.ev.push({t:'crate',x,y});return true}
 if(c==='?'){setT(G,x,y,'E');const w=G.inside[x+','+y]||'nuts';
  if(w==='heart')G.ents.push({id:G.ents.length,t:'heart',x:x+.5,y:y+1,on:true});
  else{G.nuts+=5;G.score+=50}
  G.ev.push({t:'box',x,y,w});return true}
 if(how&&(c==='S'||c==='#'||c==='E')){G.ev.push({t:'clang',x,y})}
 return false}
function hurt(G,why){const p=G.p;if(p.inv>0||G.state!=='play')return;G.hearts--;G.ev.push({t:'hurt',x:p.x,y:p.y,why});p.inv=1.6;
 if(G.hearts<=0){G.state='dead';G.end=0;return}
 p.vy=8;p.vx=-p.dir*5;p.pound=0;p.ground=false}
function fell(G){const p=G.p;G.hearts--;G.ev.push({t:'fell',x:p.x});
 if(G.hearts<=0){G.state='dead';G.end=0;return}
 Object.assign(p,{x:G.cp.x,y:G.cp.y,vx:0,vy:0,pound:0,inv:2,plat:-1,hit:0,cool:0})}
function kill(G,e,how){e.on=false;G.kills++;G.score+=e.t==='screw'?100:50;G.ev.push({t:'kill',id:e.id,k:e.t,x:e.x,y:e.y,how})}
function hitNail(G,e){e.hp--;G.ev.push({t:'nail',x:e.x,y:e.y,hp:e.hp,id:e.id});if(e.hp<=0){G.state='won';G.end=0;G.bonus=Math.max(0,Math.ceil(G.left))*5;G.score+=G.bonus;G.ev.push({t:'win',x:e.x,y:e.y})}}
export const nailTop=e=>.25+2.1*e.hp/e.max;

export function step(G,inp){
 const dt=STEP,p=G.p;G.t+=dt;
 for(const q of G.plats){const a=G.t/q.T*2*Math.PI+q.ph,k=.5-.5*Math.cos(a),nx=q.x0+q.dx*k,ny=q.y0+q.dy*k;q.vx=nx-q.x;q.vy=ny-q.y;q.x=nx;q.y=ny}
 if(G.state!=='play'){G.end+=dt;if(G.state==='dead')return;inp={}}
 else{G.left-=dt;if(G.left<=0){G.left=0;G.hearts=0;G.state='dead';G.ev.push({t:'time'});return}}
 const J=inp.jump&&!G.prev.jump,X=inp.hit&&!G.prev.hit;G.prev={jump:inp.jump,hit:inp.hit};
 p.inv=Math.max(0,p.inv-dt);p.cool=Math.max(0,p.cool-dt);p.hit=Math.max(0,p.hit-dt);p.buf=J?.12:Math.max(0,p.buf-dt);p.coyote=p.ground?.09:Math.max(0,p.coyote-dt);
 // jooks
 const w=(inp.r?1:0)-(inp.l?1:0);if(w&&p.pound<=0){p.dir=w}
 const goal=p.pound>0?0:w*F.run,a=(p.ground?F.acc:F.air)*dt;p.vx+=Math.max(-a,Math.min(a,goal-p.vx));
 // hüpe
 if(p.buf>0&&p.coyote>0&&p.pound<=0){p.vy=F.jump;p.buf=p.coyote=0;p.ground=false;p.jumping=true;p.plat=-1;G.ev.push({t:'jump',x:p.x,y:p.y})}
 if(p.jumping&&!inp.jump&&p.vy>6){p.vy=6;p.jumping=false}
 if(p.vy<=0)p.jumping=false;
 // löök
 if(X&&p.cool<=0&&p.pound<=0){
  if(p.ground){p.hit=.24;p.cool=.32;p.did=false;G.ev.push({t:'swing',x:p.x,y:p.y})}
  else{p.pound=1;p.vy=3;p.cool=.2;G.ev.push({t:'pound',x:p.x,y:p.y})}}
 if(p.hit>0&&p.hit<=.16&&!p.did){p.did=true;swing(G)}
 if(p.pound>0){p.pound+=dt;if(p.pound>1.12)p.vy=-F.pound}
 else p.vy=Math.max(-F.maxFall,p.vy-(p.vy>0?F.gUp:F.gDown)*dt);
 // liikuva platvormiga kaasa
 if(p.plat>=0){const q=G.plats[p.plat];moveX(G,q.vx);p.y=q.y}
 moveX(G,p.vx*dt);
 // püstsuund
 const was=p.ground;p.ground=false;const ny=p.y+p.vy*dt,x0=Math.floor(p.x-PW),x1=Math.floor(p.x+PW);let landed=false;
 if(p.vy<=0){
  const ty=Math.floor(ny);let any=false;
  for(let x=x0;x<=x1;x++){const c=tile(G,x,ty);if(solid(c)||(c==='='&&p.y>=ty+1-.001))any=true}
  if(any&&p.y>=ty+1-.02){
   if(p.pound>1){let broke=false;for(let x=x0;x<=x1;x++)broke=bump(G,x,ty,false)||broke;if(broke){p.y=ny;p.vy=-F.pound*.6}else landed=true}
   else landed=true;
   if(landed){p.y=ty+1;p.plat=-1}}
  else p.y=ny;
  if(!landed){p.plat=-1;for(let i=0;i<G.plats.length;i++){const q=G.plats[i];if(p.x+PW>q.x&&p.x-PW<q.x+q.w&&p.y<=q.y+.02&&p.y-p.vy*dt>=q.y-Math.max(0,q.vy)-.06){p.y=q.y;p.plat=i;landed=true;break}}}
  if(landed){if(p.pound>1){G.ev.push({t:'slam',x:p.x,y:p.y});slam(G);p.pound=0;p.cool=.18}else if(!was&&p.vy<-6)G.ev.push({t:'land',x:p.x,y:p.y});p.vy=0;p.ground=true}
 }else{
  const ty=Math.floor(ny+PH);let hitX=null,best=9;
  for(let x=x0;x<=x1;x++)if(solid(tile(G,x,ty))){const d=Math.abs(x+.5-p.x);if(d<best){best=d;hitX=x}}
  if(hitX!==null){p.y=ty-PH-.001;p.vy=-1;p.jumping=false;bump(G,hitX,ty,true)}else p.y=ny}
 if(p.y<-3){fell(G);return}
 for(let x=x0;x<=x1;x++)if(tile(G,x,Math.floor(p.y))==='^'&&p.y-Math.floor(p.y)<.55&&Math.abs(x+.5-p.x)<.72)hurt(G,'nael');
 // asjad ja tegelased
 for(const e of G.ents){if(!e.on)continue;const dx=e.x-p.x;
  if(e.t==='snow'||e.t==='screw'){if(Math.abs(dx)<17)walk(G,e,dt);else continue}
  else if(e.t==='saw'){const k=Math.sin(G.t/e.T*2*Math.PI+e.ph);e.x=e.x0+e.dx*k;e.y=e.y0+e.dy*k}
  if(Math.abs(dx)>2.2||G.state!=='play')continue;
  const dy=e.y-p.y;
  if(e.t==='nut'){if(Math.abs(dx)<.72&&dy>-.35&&dy<PH+.4){e.on=false;G.nuts++;G.score+=10;G.ev.push({t:'nut',x:e.x,y:e.y})}}
  else if(e.t==='gift'){if(Math.abs(dx)<.85&&dy>-.95&&dy<PH+.1){e.on=false;G.gifts++;G.score+=200;G.ev.push({t:'gift',x:e.x,y:e.y})}}
  else if(e.t==='heart'){if(Math.abs(dx)<.8&&dy>-.9&&dy<PH+.1){e.on=false;if(G.hearts<4)G.hearts++;else G.score+=100;G.ev.push({t:'heart',x:e.x,y:e.y})}}
  else if(e.t==='flag'){if(!e.lit&&Math.abs(dx)<.9&&dy<1.5){e.lit=true;G.cp={x:e.x,y:e.y};G.ev.push({t:'flag',x:e.x,y:e.y,id:e.id})}}
  else if(e.t==='saw'){const cy=Math.max(p.y,Math.min(p.y+PH,e.y)),cx=Math.max(p.x-PW,Math.min(p.x+PW,e.x));if((cx-e.x)**2+(cy-e.y)**2<.3)hurt(G,'saag')}
  else if(e.t==='nail'){const top=e.y+nailTop(e);if(Math.abs(dx)<PW+.22&&p.y<top-.02){if(p.pound>1&&p.vy<0){p.y=top;p.vy=9;p.pound=0;hitNail(G,e)}else if(p.vy<=0&&p.y>top-.45){p.y=top;p.vy=0;p.ground=true}else{p.x=e.x-Math.sign(dx||1)*(PW+.22);p.vx=0}}}
  else if(Math.abs(dx)<PW+.4&&dy<PH-.1&&dy>-1.05){
   if(p.pound>1)kill(G,e,'pound');
   else if(e.t==='snow'&&p.vy<-.5&&p.y>e.y+.35){kill(G,e,'stomp');p.vy=inp.jump?14:9.5;p.jumping=!!inp.jump;p.ground=false}
   else if(p.hit>.02&&p.hit<=.2&&Math.sign(dx)===p.dir)kill(G,e,'hit');
   else hurt(G,e.t)}
 }
}
function moveX(G,d){const p=G.p;if(!d)return;let nx=p.x+d;const s=Math.sign(d),tx=Math.floor(nx+s*PW),y0=Math.floor(p.y+.02),y1=Math.floor(p.y+PH-.02);
 for(let y=y0;y<=y1;y++)if(solid(tile(G,tx,y))){nx=s>0?tx-PW-.001:tx+1+PW+.001;p.vx=0;break}
 p.x=Math.max(.4,nx)}
function walk(G,e,dt){
 const nx=e.x+e.v*dt,f=Math.sign(e.v),ax=Math.floor(nx+f*.4),y=Math.floor(e.y+.05);
 e.vy-=40*dt;const ny=e.y+e.vy*dt,below=tile(G,Math.floor(e.x),Math.floor(ny));
 if(e.vy<0&&(solid(below)||below==='=')){e.y=Math.floor(ny)+1;e.vy=0;
  const nb=tile(G,ax,y-1);if(solid(tile(G,ax,y))||tile(G,ax,y)==='^'||!(solid(nb)||nb==='='))e.v=-e.v;else e.x=nx}
 else{e.y=ny;if(e.y<-3)e.on=false}}
function swing(G){const p=G.p;let hit=false;
 for(const e of G.ents){if(!e.on)continue;const dx=(e.x-p.x)*p.dir,dy=e.y-p.y;
  if((e.t==='snow'||e.t==='screw')&&dx>-.4&&dx<1.75&&dy>-1&&dy<1.5){kill(G,e,'hit');hit=true}
  if(e.t==='nail'&&dx>0&&dx<1.7&&Math.abs(dy)<1){hitNail(G,e);hit=true}}
 const bx=Math.floor(p.x+p.dir*1.0),y0=Math.floor(p.y+.05);
 for(const x of new Set([Math.floor(p.x+p.dir*.6),bx]))for(let y=y0;y<=y0+1;y++)if(bump(G,x,y,false))hit=true;
 if(!hit&&solid(tile(G,bx,y0)))G.ev.push({t:'clang',x:bx,y:y0});}
function slam(G){const p=G.p;for(const e of G.ents)if(e.on&&(e.t==='snow'||e.t==='screw')&&Math.abs(e.x-p.x)<1.9&&Math.abs(e.y-p.y)<1)kill(G,e,'slam')}
