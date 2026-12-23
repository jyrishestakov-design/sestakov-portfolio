// 3D-maailm: kujundid, taustad ja tegelased. Reeglid on failis loogika.js.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {H,tile,nailTop} from './loogika.js';
const C=h=>new THREE.Color(h),V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const THEMES=[
 {sky:['#eaf2fb','#6fa3d8'],fog:'#dfeaf6',amb:['#dbe9ff','#b9c4d8',1.7],sun:['#ffe6c4',2.6],soil:['#7d5a41','#6f4f39','#876248'],cap:'#f6f9ff',snow:1},
 {sky:['#5b3a26','#3a241a'],fog:'#5a3a28',amb:['#ffe2bd','#7a5642',1.6],sun:['#ffd9a0',2.3],soil:['#6b6f78','#5f636c','#747983'],cap:'#c98f4e',snow:0},
 {sky:['#39407e','#0c1238'],fog:'#262c62',amb:['#8d9cff','#3b3f78',1.7],sun:['#c9d4ff',1.9],soil:['#5a5470','#4e4964','#655f7d'],cap:'#dfe6ff',snow:1}];
// ühest värvilisest tükikomplektist üks geomeetria
function build(parts){return mergeGeometries(parts.map(([g,c,pos=[0,0,0],rot=[0,0,0],sc=[1,1,1]])=>{g=g.index?g.toNonIndexed():g;g=g.clone();g.deleteAttribute('uv');
 g.applyMatrix4(new THREE.Matrix4().compose(V(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),V(...sc)));
 const n=g.attributes.position.count,a=new Float32Array(n*3),k=C(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}))}
const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),sph=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b),cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),cone=(r,h,n=20)=>new THREE.ConeGeometry(r,h,n);
function rbox(w,h,d,r=.06){const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-y);s.lineTo(w/2,y);s.quadraticCurveTo(w/2,h/2,x,h/2);s.lineTo(-x,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,y);s.lineTo(-w/2,-y);s.quadraticCurveTo(-w/2,-h/2,-x,-h/2);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-.08,bevelSize:.04,bevelThickness:.04,bevelSegments:2,curveSegments:4});g.translate(0,0,-(d-.08)/2);return g}
function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const vm=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,...o});

export class World{
 constructor(canvas){
  const R=this.R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;
  this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(28,1,.5,140);this.cx=0;this.cy=5;this.shake=0;this.lv=new THREE.Group();this.scene.add(this.lv);
  this.sky=new THREE.Mesh(new THREE.PlaneGeometry(400,160),new THREE.ShaderMaterial({depthWrite:false,fog:false,uniforms:{a:{value:C('#fff')},b:{value:C('#fff')}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(a,b,smoothstep(.46,.68,v.y)),1.);\n#include <colorspace_fragment>\n}'}));this.sky.renderOrder=-9;this.scene.add(this.sky);
  this.hemi=new THREE.HemisphereLight('#fff','#888',1.5);this.sun=new THREE.DirectionalLight('#fff',2);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-17,right:17,top:14,bottom:-12,near:1,far:50});this.sun.shadow.bias=-.0005;this.sun.shadow.normalBias=.03;
  this.scene.add(this.hemi,this.sun,this.sun.target);
  this.envi();this.geos();
  // osakesed
  this.P=Array.from({length:220},()=>({l:0}));this.pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial(),220);this.pm.frustumCulled=false;for(let i=0;i<220;i++)this.pm.setColorAt(i,C('#fff'));this.scene.add(this.pm);this.pi=0;
  this.flakes=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:'#fff'}),170);this.flakes.frustumCulled=false;this.scene.add(this.flakes);this.F=Array.from({length:170},()=>[Math.random()*44,Math.random()*22,-9+Math.random()*13,.03+Math.random()*.045,.8+Math.random()*1.2,Math.random()*6]);
  this.m4=new THREE.Matrix4();
 }
 envi(){const e=new THREE.Scene(),add=(c,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C('#fff').multiplyScalar(c),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=C('#8794ab');add(7,-7,8,7,5,4);add(4,8,5,6,3,5);const p=new THREE.PMREMGenerator(this.R);this.scene.environment=p.fromScene(e,.03).texture;this.scene.environmentIntensity=.55}
 async load(){const g=await new GLTFLoader().loadAsync('haamer.glb');const h=this.hero=new THREE.Group();h.add(g.scene);this.scene.add(h);this.part={};g.scene.traverse(o=>{if(o.name)this.part[o.name]=o;if(o.isMesh){o.castShadow=true;if(o.material.name==='Teras'){o.material.envMapIntensity=2;o.material.color.set('#9a9fa6')}}});
  this.pea0=this.part.pea.quaternion.clone();this.myts0=this.part.myts.quaternion.clone();
  this.eyeQ=[this.part.silm0,this.part.silm1].map(o=>o.quaternion.clone());this.face=1;this.anim={sq:0,sv:0,spin:0,run:0}}
 geos(){
  const G=this.G={};
  const gold='#f6b52e';const hex=new THREE.Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;hex[i?'lineTo':'moveTo'](.3*Math.cos(a),.3*Math.sin(a))}const hole=new THREE.Path();hole.absarc(0,0,.145,0,Math.PI*2);hex.holes.push(hole);
  const ng=new THREE.ExtrudeGeometry(hex,{depth:.12,bevelSize:.035,bevelThickness:.035,bevelSegments:2,curveSegments:14});ng.translate(0,0,-.06);G.nut=build([[ng,gold]]);
  const bow=new THREE.TorusGeometry(.13,.045,8,16);G.gift=build([[rbox(.8,.62,.8),'#d71f27',[0,.33,0]],[rbox(.88,.16,.88,.03),'#b3141c',[0,.68,0]],[box(.18,.78,.91),'#fff3d6',[0,.4,0]],[box(.91,.78,.18),'#fff3d6',[0,.4,0]],[bow,'#fff3d6',[-.14,.86,0],[0,0,.5],[1.2,.8,1]],[bow,'#fff3d6',[.14,.86,0],[0,0,-.5],[1.2,.8,1]]]);
  const hs=new THREE.Shape();hs.moveTo(0,-.32);hs.bezierCurveTo(-.55,.05,-.3,.42,0,.17);hs.bezierCurveTo(.3,.42,.55,.05,0,-.32);const hg=new THREE.ExtrudeGeometry(hs,{depth:.14,bevelSize:.06,bevelThickness:.06,bevelSegments:4});hg.translate(0,.45,-.07);G.heart=build([[hg,'#ff3d4d']]);
  // tige lumememm (vaatab +x suunas)
  G.snow=build([[sph(.44),'#fdfeff',[0,.38,0],[0,0,0],[1,.92,1]],[sph(.31),'#fdfeff',[0,.98,0]],[cone(.07,.42,10),'#f07a1c',[.42,.98,.08],[0,0,-Math.PI/2]],[sph(.052),'#17191d',[.22,1.08,.19]],[sph(.052),'#17191d',[.3,1.08,-.02]],[box(.17,.04,.05),'#17191d',[.21,1.17,.21],[0,-.7,-.45]],[cyl(.2,.25,.27),'#3b4048',[-.04,1.35,0],[0,0,.14]],[cyl(.27,.27,.05),'#d71f27',[-.03,1.24,0],[0,0,.14]],[sph(.045),'#17191d',[.32,.55,.24]],[sph(.045),'#17191d',[.35,.36,.26]],[new THREE.TorusGeometry(.27,.075,8,20),'#d71f27',[0,.75,0],[Math.PI/2,0,0]],[box(.12,.34,.06),'#d71f27',[.18,.58,.27],[0,.4,.2]]]);
  // kuri kruvi, teravik üleval
  const sc=[[cyl(.42,.42,.2,24),'#aab0b8',[0,.12,0]],[cyl(.2,.24,.62,16),'#868d96',[0,.5,0]],[cone(.2,.6,16),'#c5cad1',[0,1.1,0]]];for(let i=0;i<6;i++)sc.push([new THREE.TorusGeometry(.245-i*.026-(i>3?(i-3)*.03:0),.045,6,20),'#c5cad1',[0,.34+i*.15,0],[Math.PI/2-.16,0,0]]);
  sc.push([sph(.135),'#fff',[.17,.62,.22]],[sph(.135),'#fff',[.3,.62,.02]],[sph(.06),'#111',[.26,.61,.32]],[sph(.06),'#111',[.41,.61,.06]],[box(.3,.06,.06),'#d71f27',[.27,.77,.2],[0,.95,-.35]]);G.screw=build(sc);
  // saag
  const ss=new THREE.Shape(),T=18;for(let i=0;i<T;i++){const a=i/T*Math.PI*2,b=(i+.75)/T*Math.PI*2;ss[i?'lineTo':'moveTo'](.6*Math.cos(a),.6*Math.sin(a));ss.lineTo(.74*Math.cos(b),.74*Math.sin(b))}const sgm=new THREE.ExtrudeGeometry(ss,{depth:.05,bevelSize:.01,bevelThickness:.01,bevelSegments:1});sgm.translate(0,0,-.025);G.saw=build([[sgm,'#ccd2d9'],[cyl(.24,.24,.14),'#d71f27',[0,0,0],[Math.PI/2,0,0]],[cyl(.08,.08,.2,6),'#2b2d31',[0,0,0],[Math.PI/2,0,0]],[box(.05,.3,.07),'#8d949d',[0,.4,0]],[box(.05,.3,.07),'#8d949d',[0,-.4,0]]]);
  G.nail=build([[cyl(.2,.2,2.6),'#a9b0b9',[0,-1.32,0]],[cyl(.52,.46,.17,28),'#c9ced5',[0,-.085,0]]]);
  G.spike=build([-.3,0,.3].flatMap((x,i)=>[[cone(.12,.72,10),'#c3c9d1',[x,.36,i%2?.25:-.1]],[cone(.12,.62,10),'#a6adb6',[x+.08,.31,i%2?-.3:.4]]]));
  G.post=build([[cyl(.06,.08,2,10),'#2a2c31',[0,1,0]],[box(.44,.07,.44),'#2a2c31',[0,2,0]],[cone(.36,.26,4),'#2a2c31',[0,2.66,0],[0,Math.PI/4,0]],...[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].map(([x,z])=>[box(.045,.5,.045),'#2a2c31',[x,2.28,z]]),[cyl(.2,.26,.14,14),'#2a2c31',[0,.07,0]]]);
  G.plat=build([[rbox(1,.34,1.5,.05),'#b27a42',[0,-.17,0]],[box(.12,.36,1.62),'#d71f27',[-.4,-.17,0]],[box(.12,.36,1.62),'#d71f27',[.4,-.17,0]]]);
  G.plank=build([[box(1,.2,1.5),'#a8713d',[0,-.1,0]],[box(1,.03,.05),'#7e5129',[0,.005,.35]],[box(1,.03,.05),'#7e5129',[0,.005,-.2]]]);
  const tr=[[cyl(.1,.13,.6,8),'#5d4230',[0,.25,0]]],bulbs=[];[[.45,1.35,.85],[1.0,1.15,.68],[1.6,1.05,.5]].forEach(([y,h,r],i)=>{tr.push([cone(r,h,14),'#1f6148',[0,y+h/2,0]],[cone(r*.72,h*.76,14),'#f3f8ff',[0,y+h*.66,0]]);for(let k=0;k<6;k++){const a=k/6*6.283+i;bulbs.push([sph(.055,8,6),['#ffcf5a','#ff6a5a','#fff'][k%3],[Math.cos(a)*r*.97,y+.06,Math.sin(a)*r*.97]])}});G.tree=build(tr);G.bulbs=build(bulbs);
  // materjalid
  const wood=(g,w,a,b,line)=>{g.fillStyle=a;g.fillRect(0,0,w,w);for(let i=0;i<4;i++){g.fillStyle=i%2?a:b;g.fillRect(0,i*w/4,w,w/4-2);g.strokeStyle=line;g.globalAlpha=.35;for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,i*w/4+6+k*7);g.bezierCurveTo(w*.3,i*w/4+2+k*8,w*.6,i*w/4+12+k*6,w,i*w/4+6+k*7);g.stroke()}g.globalAlpha=1}};
  const T1=canvasTex(128,128,(g,w)=>{wood(g,w,'#c98d4c','#bd8040','#7c4d20');g.fillStyle='#9a6530';for(const r of [[0,0,w,15],[0,w-15,w,15],[0,0,15,w],[w-15,0,15,w]])g.fillRect(...r);g.save();g.translate(64,64);g.rotate(Math.PI/4);g.fillRect(-72,-8,144,16);g.restore();g.fillStyle='#e8d9b8';for(const [x,y] of [[8,8],[120,8],[8,120],[120,120]]){g.beginPath();g.arc(x,y,3.4,0,7);g.fill()}});
  const T2=canvasTex(128,128,(g,w)=>{g.fillStyle='#d71f27';g.fillRect(0,0,w,w);g.strokeStyle='#8e0f16';g.lineWidth=12;g.strokeRect(6,6,w-12,w-12);g.font='italic 900 66px "Nunito Sans","Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#231f20';g.fillText('24',67,71);g.fillStyle='#fff';g.fillText('24',63,67)});
  const T3=canvasTex(128,128,(g,w)=>{g.fillStyle='#8c9097';g.fillRect(0,0,w,w);g.strokeStyle='#62666d';g.lineWidth=9;g.strokeRect(5,5,w-10,w-10);g.fillStyle='#c3c7cd';for(const [x,y] of [[20,20],[108,20],[20,108],[108,108]]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}});
  this.M={v:vm(),shiny:vm({metalness:.65,roughness:.3}),gold:vm({metalness:.25,roughness:.3,emissive:'#b06a00',emissiveIntensity:.4}),B:new THREE.MeshStandardMaterial({map:T1,roughness:.8}),'?':new THREE.MeshStandardMaterial({map:T2,roughness:.45,emissive:'#fff',emissiveMap:T2,emissiveIntensity:.18}),S:new THREE.MeshStandardMaterial({map:T3,roughness:.45,metalness:.35}),glow:new THREE.MeshBasicMaterial({vertexColors:true}),lampOff:new THREE.MeshBasicMaterial({color:'#5a5f69'}),lampOn:new THREE.MeshBasicMaterial({color:'#ffd56b'})};
  this.cube=box(.98,.98,1.1);
 }
 mesh(g,m,x,y,z=0,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=shadow;this.lv.add(o);return o}
 // pikad read jagatakse lõikudeks, et joonistada ainult nähtavat osa
 chunks(g,m,list,shadow=true){const c={};for(const a of list)(c[Math.floor(a[0]/14)]??=[]).push(a);let last=null;for(const k in c){const o=last=this.inst(g,m,c[k],shadow);this.ch.push({o,x:(+k+.5)*14,z:Math.min(...c[k].map(a=>a[2]))})}return last}
 inst(g,m,list,shadow=true){if(!list.length)return null;const o=new THREE.InstancedMesh(g,m,list.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();list.forEach((a,i)=>{e.set(0,a[4]||0,0);q.setFromEuler(e);const s=a[3]||1;M.compose(V(a[0],a[1],a[2]),q,Array.isArray(s)?V(...s):V(s,s,s));o.setMatrixAt(i,M);if(a[5])o.setColorAt(i,C(a[5]))});o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;this.lv.add(o);return o}
 build(G){
  this.lv.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});this.lv.clear();this.ch=[];
  const T=this.T=THEMES[G.theme],lv=this.lv;this.sky.material.uniforms.a.value=C(T.sky[0]);this.sky.material.uniforms.b.value=C(T.sky[1]);this.scene.fog=new THREE.Fog(T.fog,30,78);
  this.hemi.color.set(T.amb[0]);this.hemi.groundColor.set(T.amb[1]);this.hemi.intensity=T.amb[2];this.sun.color.set(T.sun[0]);this.sun.intensity=T.sun[1];this.flakes.visible=!!T.snow;
  const soil=[],cap=[],spikes=[],planks=[];this.tiles={B:[],'?':[],S:[]};this.tix={};let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;this.rnd=rnd;
  for(let x=-14;x<G.W+14;x++)for(let y=-4;y<H;y++){const xx=Math.max(0,Math.min(G.W-1,x)),inn=x>=0&&x<G.W,c=y<0?(tile(G,xx,0)==='#'?'#':'.'):inn||tile(G,xx,y)==='#'?tile(G,xx,y):'.';
   if(c==='#'){soil.push([x+.5,y+.5,-.35,1,0,T.soil[Math.floor(rnd()*3)]]);if(y>=0&&tile(G,xx,y+1)!=='#')cap.push([x+.5,y+1,-.35,1])}
   else if(c==='^')spikes.push([x+.5,y,0,1]);else if(c==='=')planks.push([x+.5,y+1,0,1]);
   else if(this.tiles[c]){this.tix[x+','+y]=[c,this.tiles[c].length];this.tiles[c].push([x+.5,y+.5,0,1])}}
  const own=o=>{if(o)o.userData.own=true;return o};
  own(this.chunks(rbox(1,1,3,.05),new THREE.MeshStandardMaterial({roughness:.95}),soil));
  own(this.chunks(T.snow?rbox(1.1,.3,3.2,.14):rbox(1.0,.22,3.15,.04),new THREE.MeshStandardMaterial({color:T.cap,roughness:.8}),cap.map(a=>[a[0],a[1]-(T.snow?.1:.105),a[2],1])));
  this.chunks(this.G.spike,this.M.shiny,spikes);this.chunks(this.G.plank,this.M.v,planks);
  this.tm={};for(const k in this.tiles)this.tm[k]=this.inst(this.cube,this.M[k],this.tiles[k]);
  this.pl=G.plats.map(q=>{const o=this.mesh(this.G.plat,this.M.v,0,0);o.scale.x=q.w;return o});
  this.en=new Map();this.back(G);this.dead=[];
  this.cx=G.p.x+4;this.cy=6;this.hero.visible=true}
 entity(G,e){let o;const g=this.G,M=this.M;
  if(e.t==='nail'){o=this.mesh(g.nail,M.shiny,e.x,e.y+nailTop(e))}
  else if(e.t==='flag'){o=this.mesh(g.post,M.v,e.x,e.y,-.75);const l=new THREE.Mesh(box(.28,.42,.28),M.lampOff);l.position.y=2.27;o.add(l);o.lamp=l}
  else o=this.mesh(g[e.t],e.t==='nut'?M.gold:e.t==='saw'||e.t==='screw'?M.shiny:M.v,e.x,e.y);
  o.kind=e.t;this.en.set(e.id,o);return o}
 back(G){const T=this.T,r=this.rnd,W=G.W;
  if(G.theme===0||G.theme===2){
   const hill=(z,y,h,c)=>{const s=new THREE.Shape();s.moveTo(-50,-30);for(let x=-50;x<=W+50;x+=2)s.lineTo(x,y+h*Math.sin(x*.11+z)+h*.5*Math.sin(x*.27+z*2));s.lineTo(W+50,-30);const m=this.mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:c}),0,0,z,false);m.userData.own=true};
   if(G.theme===0){hill(-9,3.6,.7,'#eef4fc');hill(-20,6,1.6,'#d6e4f5');hill(-34,9.5,2.6,'#bfd3ec');
    const t=[];for(let x=-12;x<W+14;x+=3+r()*3.2)t.push([x,2.6+r()*.5,-5-r()*3,1.3+r()*1.1,r()*6]);for(let x=-20;x<W+30;x+=3+r()*4)t.push([x,4.6+r()*.8,-15-r()*4,2+r()*1.5,r()*6]);this.chunks(this.G.tree,this.M.v,t);this.chunks(this.G.bulbs,this.M.glow,t.filter((_,i)=>i%2),false)}
   else{hill(-34,7,1.4,'#2b316b');
    const cols=['#a34b45','#c08a4a','#5d7a94','#8a5f86','#b0675a','#6d8a6f'];const tex=canvasTex(128,192,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<3;x++){const on=(x*7+y*5)%4!==0;g.fillStyle='#e9e4da';g.fillRect(11+x*39,12+y*46,28,34);g.fillStyle=on?'#ffc95a':'#39416d';g.fillRect(14+x*39,15+y*46,22,28);g.fillStyle='#e9e4da';g.fillRect(24+x*39,15+y*46,2.5,28);g.fillRect(14+x*39,27+y*46,22,2.5)}});
    const glow=canvasTex(128,192,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<3;x++)if((x*7+y*5)%4){g.fillStyle='#ffb640';g.fillRect(14+x*39,15+y*46,22,28);g.fillStyle='#000';g.fillRect(24+x*39,15+y*46,2.5,28);g.fillRect(14+x*39,27+y*46,22,2.5)}});
    const hm=new THREE.MeshStandardMaterial({map:tex,emissive:'#fff',emissiveMap:glow,emissiveIntensity:.9,roughness:.9}),a=[],b=[],c=[];
    for(const [z,y0,st] of [[-9,-1,5.2],[-19,1,6.4]])for(let x=-16;x<W+20;x+=st*(.92+r()*.25)){const w=st*(.72+r()*.18),h=7.5+r()*4;a.push([x,y0+h/2,z,[w,h,4],0,cols[Math.floor(r()*6)]]);b.push([x,y0+h,z,[w*.76,2.2+r()*1.4,3.3],0]);if(r()>.4)c.push([x+w*.24,y0+h+1.1,z,[.6,1.8,.6]])}
    const roof=cone(.72,1,4);roof.rotateY(Math.PI/4);roof.translate(0,.5,0);own2(this.chunks(box(1,1,1),hm,a,false));own2(this.chunks(roof,new THREE.MeshLambertMaterial({color:'#e4eaff'}),b,false));own2(this.chunks(box(1,1,1),new THREE.MeshLambertMaterial({color:'#6b4a4a'}),c,false));
    const st=[];for(let i=0;i<200;i++)st.push([-40+r()*(W+80),12+r()*26,-48,.05+r()*.1]);own2(this.inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:'#fff',fog:false}),st,false));
    this.moon=this.mesh(sph(2.4,32,24),new THREE.MeshBasicMaterial({color:'#fff2c9',fog:false}),0,0,-46,false);this.moon.userData.own=true}
  }else{
   // töökoja sein: laudis, tööriistatahvlid ja punased kapid
   const t=canvasTex(256,256,(g,w)=>{for(let i=0;i<8;i++){g.fillStyle=['#8a5a37','#80522f','#93613c'][i%3];g.fillRect(i*32,0,31,w);g.strokeStyle='#5b371d';g.globalAlpha=.3;for(let k=0;k<3;k++){g.beginPath();g.moveTo(i*32+6+k*9,0);g.bezierCurveTo(i*32+2+k*10,90,i*32+12+k*8,170,i*32+6+k*9,w);g.stroke()}g.globalAlpha=1}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((W+70)/7,5);
   const w=this.mesh(new THREE.PlaneGeometry(W+70,35),new THREE.MeshLambertMaterial({map:t}),W/2,9,-6,false);w.receiveShadow=true;w.userData.own=true;
   const S=[],bd=[],cab=[],lam=[],lb=[],mg=(p)=>build(p);
   const wrench=mg([[box(.22,1.5,.12),'#c6ccd3'],[new THREE.TorusGeometry(.24,.1,8,18,4.6),'#c6ccd3',[0,.93,0],[0,0,2.4]],[new THREE.TorusGeometry(.18,.09,8,18),'#c6ccd3',[0,-.85,0]]]),saw=mg([[box(1.7,.5,.06),'#cfd5db',[.35,0,0],[0,0,-.12]],[rbox(.6,.7,.16,.12),'#d71f27',[-.75,.06,0]]]),driver=mg([[cyl(.17,.17,.75,10),'#d71f27',[0,.5,0]],[cyl(.06,.06,1,8),'#c6ccd3',[0,-.35,0]]]),spade=mg([[cyl(.06,.06,1.8,8),'#c48b4e',[0,.5,0]],[rbox(.6,.8,.08,.15),'#59616b',[0,-.7,0]]]);
   const li=[[],[],[],[]];
   for(let x=-10,i=0;x<W+16;x+=9.5,i++){bd.push([x,8.6,-5.8,[6.4,4,.2]]);for(let k=0;k<4;k++)li[(i+k)%4].push([x-2.3+k*1.5,8.6+((k%2)*.5-.2),-5.6,.95]);cab.push([x+4.75,4.7,-5.2,[2,5.2,1.5]]);for(let d=0;d<4;d++)S.push([x+4.75,2.9+d*1.2,-4.42,[1.6,.12,.08]]);lam.push([x+1,13.4,-2.4,1]);lb.push([x+1,12.98,-2.4,1])}
   own2(this.chunks(box(1,1,1),new THREE.MeshLambertMaterial({color:'#e0c79a'}),bd));own2(this.chunks(box(1,1,1),new THREE.MeshStandardMaterial({color:'#b81c23',roughness:.4}),cab));own2(this.chunks(box(1,1,1),new THREE.MeshStandardMaterial({color:'#d9dde2',roughness:.4}),S));
   [wrench,saw,driver,spade].forEach((g,i)=>this.chunks(g,this.M.v,li[i]));
   const lg=cone(1.1,.9,24);own2(this.chunks(lg,new THREE.MeshLambertMaterial({color:'#2f3a36'}),lam,false));own2(this.chunks(sph(.42),new THREE.MeshBasicMaterial({color:'#ffe9b0'}),lb,false))}
  // jõulupuu raja lõpus
  const n=G.ents.find(e=>e.t==='nail');this.bigTree=this.mesh(this.G.tree,this.M.v,n.x+3.4,n.y,-1);this.bigTree.scale.setScalar(2);this.bigBulbs=this.mesh(this.G.bulbs,this.M.glow,n.x+3.4,n.y,-1,false);this.bigBulbs.scale.setScalar(2);
  this.star=this.mesh(starGeo(),new THREE.MeshStandardMaterial({color:'#8c93a0',emissive:'#000',roughness:.4}),n.x+3.4,n.y+5.55,-1);this.star.userData.own=true;this.starOn=false}
 setTile(x,y){const k=this.tix[x+','+y];if(!k)return;const m=this.tm[k[0]];if(k[0]==='B')this.m4.makeScale(0,0,0);else{this.m4.makeTranslation(x+.5,y+.5,0);if(k[0]==='?'){this.mesh(this.cube,this.M.S,x+.5,y+.5);this.m4.makeScale(0,0,0)}}m.setMatrixAt(k[1],this.m4);m.instanceMatrix.needsUpdate=true}
 puff(x,y,n,c,o={}){for(let i=0;i<n;i++){const p=this.P[this.pi],k=this.pi;this.pi=(this.pi+1)%220;const a=o.up?Math.PI*(.15+.7*Math.random()):Math.random()*6.283,s=(o.s||4)*(.4+Math.random()*.8);Object.assign(p,{l:o.l||.6,m:o.l||.6,x:x+(Math.random()-.5)*(o.w||.4),y:y+(Math.random()-.5)*(o.h||.3),z:.5+Math.random()*.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:(Math.random()-.3)*2,r:(o.r||.09)*(.6+Math.random()*.8),g:o.g??14});this.pm.setColorAt(k,C(Array.isArray(c)?c[i%c.length]:c))}this.pm.instanceColor.needsUpdate=true}
 resize(w,h){this.R.setPixelRatio(Math.min(devicePixelRatio||1,w*h>1.6e6?1.5:2));this.R.setSize(w,h,false);this.cam.aspect=w/h;this.vh=Math.max(10.5,Math.min(19,15/this.cam.aspect));this.cam.updateProjectionMatrix()}
 render(G,dt,t,title,calm){
  const p=G.p,h=this.hero,A=this.anim,P=this.part;
  // haamer
  const spd=Math.abs(p.vx),run=p.ground&&spd>.6;A.run=run?A.run+dt*spd*2.05:0;
  A.sv+=(-A.sq*420-A.sv*19)*dt;A.sq+=A.sv*dt;
  this.face+=(p.dir-this.face)*Math.min(1,dt*22);let f=this.face;if(Math.abs(f)<.12)f=.12*(p.dir);
  const hop=run?Math.abs(Math.sin(A.run)):0;let rot=run?-.1-.09*Math.sin(A.run*2):p.ground?0:-Math.max(-.22,Math.min(.22,p.vy*.016)),st=A.sq;
  if(!p.ground)st-=Math.min(.12,Math.abs(p.vy)*.007);else if(!run)st+=.018*Math.sin(t*3.2);
  let lift=hop*.26;
  if(p.hit>0){const k=1-p.hit/.24;rot=k<.33?.55*k/.33:k<.55?.55-1.95*(k-.33)/.22:-1.4+1.4*(k-.55)/.45;lift=0}
  if(p.pound>0){const k=Math.min(1,(p.pound-1)/.12);rot=-Math.PI*k;lift=1.35*k}
  if(G.state==='dead'){rot=Math.min(1.45,G.end*6);lift=.1}
  if(G.state==='won'){lift=Math.abs(Math.sin(G.end*6))*.7;rot=.15*Math.sin(G.end*6)}
  const S=1.06;h.position.set(p.x,p.y+.02+lift,.15);h.scale.set(-f*S*(1+st*.5),S*(1-st),S*(1+st*.5));h.rotation.z=rot*(p.dir>0?1:-1);
  h.visible=!(p.inv>0&&G.state==='play'&&Math.floor(t*14)%2);
  const q=new THREE.Quaternion(),e=new THREE.Euler();e.set(0,.1*Math.sin(t*1.3),run?.08*Math.sin(A.run*2+1):.04*Math.sin(t*3.2));P.pea.quaternion.copy(this.pea0).multiply(q.setFromEuler(e));
  e.set(0,0,Math.max(-.35,Math.min(.35,p.vy*.02))+(run?.12*Math.sin(A.run*2-1):.05*Math.sin(t*2)));P.myts.quaternion.copy(this.myts0).multiply(q.setFromEuler(e));
  const bl=(t%3.4)<.13||p.inv>1.2||G.state==='dead';for(const l of [P.laug0,P.laug1]){if(bl)l.quaternion.set(0,.2938,-.2195,.9303);else l.quaternion.set(0,-.9243,-.1676,.343);l.scale.setScalar(bl?1.045:.94)}
  // platvormid, asjad
  G.plats.forEach((a,i)=>this.pl[i].position.set(a.x+a.w/2,a.y,0));
  for(const e of G.ents){let o=this.en.get(e.id);const near=Math.abs(e.x-this.cx)<24;if(!near||!e.on){if(o&&!o.dying)o.visible=false;continue}if(!o)o=this.entity(G,e);if(o.dying)continue;o.visible=true;
   if(e.t==='nut'){o.position.set(e.x,e.y+.06*Math.sin(t*3+e.x),0);o.rotation.y=t*2.6+e.x*.5}
   else if(e.t==='gift'){o.position.y=e.y+.12+.1*Math.sin(t*2.4);o.rotation.y=t*.9}
   else if(e.t==='heart'){o.position.y=e.y+.08*Math.sin(t*4);o.rotation.y=.5*Math.sin(t*2)}
   else if(e.t==='saw'){o.position.set(e.x,e.y,0);o.rotation.z=-t*9}
   else if(e.t==='snow'){o.position.set(e.x,e.y,0);o.rotation.set(0,e.v>0?-.35:Math.PI+.35,.09*Math.sin(t*9+e.id),'YXZ')}
   else if(e.t==='screw'){o.position.set(e.x,e.y+.07*Math.abs(Math.sin(t*11+e.id)),0);o.rotation.set(0,e.v>0?-.25:Math.PI+.25+Math.PI*.0,.07*Math.sin(t*11),'YXZ');if(e.v<0)o.scale.z=-1;else o.scale.z=1}
   else if(e.t==='nail'){const y=e.y+nailTop(e);o.position.y+=(y-o.position.y)*Math.min(1,dt*30)}
   else if(e.t==='flag'){o.lamp.material=e.lit?this.M.lampOn:this.M.lampOff}
   if(e.t==='snow'&&e.v<0)o.scale.z=-1;else if(e.t==='snow')o.scale.z=1}
  for(let i=this.dead.length-1;i>=0;i--){const d=this.dead[i];d.t+=dt;d.o.position.x+=d.vx*dt;d.o.position.y+=d.vy*dt;d.vy-=30*dt;d.o.rotation.z+=d.w*dt;if(d.sq)d.o.scale.y=Math.max(.12,1-d.t*9);if(d.t>(d.sq?.4:1.3)){d.o.visible=false;this.dead.splice(i,1)}}
  this.bigTree.rotation.y=this.bigBulbs.rotation.y=t*.1;this.star.rotation.y=t*1.2;if(G.state==='won'&&!this.starOn){this.starOn=true;this.star.material.color.set('#ffd24a');this.star.material.emissive.set('#ffae00')}
  const M=this.m4;this.P.forEach((a,i)=>{if(a.l>0){a.l-=dt;a.vy-=a.g*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;const r=Math.max(0,a.r*Math.min(1,a.l/a.m*2));M.makeScale(r,r,r);M.setPosition(a.x,a.y,a.z)}else M.makeScale(0,0,0);this.pm.setMatrixAt(i,M)});this.pm.instanceMatrix.needsUpdate=true;
  // kaamera
  const asp=this.cam.aspect,look=title?0:p.dir*Math.min(2.2,this.vh*asp*.12);this.lk=(this.lk||0)+(look-(this.lk||0))*Math.min(1,dt*2.2);const half=this.vh*asp/2;
  let tx=Math.max(half-6,Math.min(G.W+6-half,p.x+this.lk)),ty=Math.max(this.vh*.36,p.y+this.vh*.17),z=this.vh/2/Math.tan(14*Math.PI/180);
  if(title){tx=p.x;ty=p.y+(asp<1?.2:-.15);z*=asp<1?.62:.56}
  this.cx+=(tx-this.cx)*Math.min(1,dt*7);this.cy+=(ty-this.cy)*Math.min(1,dt*(p.ground||p.y<this.cy-3?5:1.8));this.cz=(this.cz||z)+(z-(this.cz||z))*Math.min(1,dt*3);
  this.shake=Math.max(0,this.shake-dt*2.6);const sh=calm?0:this.shake*this.shake*.35;
  this.cam.position.set(this.cx+(Math.random()-.5)*sh,this.cy+this.cz*.085+(Math.random()-.5)*sh,this.cz);this.cam.lookAt(this.cx,this.cy,0);
  this.sky.position.set(this.cx,this.cy,-60);if(this.moon&&G.theme===2)this.moon.position.set(this.cx+this.vh*asp*.62,this.cy+this.vh*.62,-46);
  this.sun.position.set(this.cx-7,this.cy+13,12);this.sun.target.position.set(this.cx,this.cy-2,0);
  if(this.flakes.visible){this.F.forEach((f,i)=>{const x=this.cx-22+(((f[0]-this.cx+Math.sin(t+f[5])*.4)%44)+44)%44,y=this.cy-11+(((f[1]-t*f[4]-this.cy)%22)+22)%22;M.makeScale(f[3],f[3],f[3]);M.setPosition(x,y,f[2]);this.flakes.setMatrixAt(i,M)});this.flakes.instanceMatrix.needsUpdate=true}
  for(const c of this.ch)c.o.visible=Math.abs(c.x-this.cx)<half*(this.cz-c.z)/this.cz+13;this.scene.fog.near=this.cz+10;this.scene.fog.far=this.cz+62;
  this.R.render(this.scene,this.cam)}
 die(id,how,dir){const o=this.en.get(id);if(!o)return;o.dying=true;this.dead.push({o,t:0,sq:how==='stomp',vx:how==='stomp'?0:dir*7,vy:how==='stomp'?0:9,w:how==='stomp'?0:-dir*9})}
}
function own2(o){if(o)o.userData.own=true}
function starGeo(){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.26:.58;s[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}const g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelSize:.04,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-.07);return g}
