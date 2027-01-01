/* Mission Dessin V4 : application */
'use strict';
const VERSION='4.0',W=1200,H=900;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'),overlay=$('#overlay');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const html=(s)=>{const t=document.createElement('template');t.innerHTML=s.trim();return t.content.firstElementChild};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const FOXY=`<svg class="foxy" viewBox="0 0 100 100" aria-hidden="true">${AVATARS.renard.s}</svg>`;

/* ========== Réglages ========== */
const prefs={voice:true,sound:true,mute:false,last:null};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('missionDessinPrefs')||'{}'))}catch(_){}
const savePrefs=()=>{try{localStorage.setItem('missionDessinPrefs',JSON.stringify(prefs))}catch(_){}};

/* ========== Stockage (IndexedDB, avec repli en mémoire) ========== */
const db={ok:true,mem:{profiles:new Map(),drawings:new Map()},
  open(){return this.p||(this.p=new Promise((res,rej)=>{
    const r=indexedDB.open('mission-dessin',1);
    r.onupgradeneeded=()=>{r.result.createObjectStore('profiles',{keyPath:'id'});r.result.createObjectStore('drawings',{keyPath:'id'}).createIndex('profile','profile')};
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('bloqué'))}))},
  async run(store,mode,fn){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction(store,mode),q=fn(t.objectStore(store));
    t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error||new Error('stockage'))})},
  async init(){try{await this.open()}catch(_){this.ok=false}},
  put(s,o){if(!this.ok){this.mem[s].set(o.id,o);return Promise.resolve()}return this.run(s,'readwrite',x=>x.put(o))},
  get(s,id){return this.ok?this.run(s,'readonly',x=>x.get(id)):Promise.resolve(this.mem[s].get(id))},
  del(s,id){if(!this.ok){this.mem[s].delete(id);return Promise.resolve()}return this.run(s,'readwrite',x=>x.delete(id))},
  profiles(){return(this.ok?this.run('profiles','readonly',x=>x.getAll()):Promise.resolve([...this.mem.profiles.values()])).then(a=>a.sort((a,b)=>a.created-b.created))},
  drawings(p){return(this.ok?this.run('drawings','readonly',x=>x.index('profile').getAll(p)):Promise.resolve([...this.mem.drawings.values()].filter(d=>d.profile===p))).then(a=>a.sort((a,b)=>b.updated-a.updated))}
};

/* ========== Voix et sons ========== */
let voice=null;
const findVoice=()=>{try{const v=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));voice=v.find(x=>x.lang==='fr-FR'&&x.localService)||v.find(x=>/FR/.test(x.lang))||v[0]||null}catch(_){}};
if('speechSynthesis'in window){findVoice();try{speechSynthesis.addEventListener('voiceschanged',findVoice)}catch(_){}}
function say(t){if(prefs.mute||!prefs.voice||!('speechSynthesis'in window))return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';if(voice)u.voice=voice;u.rate=.92;u.pitch=1.1;speechSynthesis.speak(u)}catch(_){}}
const hush=()=>{try{speechSynthesis.cancel()}catch(_){}};
let ac=null;
function tone(f,at=0,d=.14,v=.07,type='sine'){if(prefs.mute||!prefs.sound)return;
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(_){}}
const sfx={tap:()=>tone(520),pop:()=>{tone(330,0,.1,.09);tone(660,.05,.12,.07)},fill:()=>{tone(300,0,.12);tone(420,.07,.12);tone(560,.14,.16)},win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.13,.35,.08,'triangle'))};

/* ========== Images ========== */
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('image'));i.src=src});
const svgURL=(inner,w=W,h=H)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#fff" stroke="#263238" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`);
const toBlob=(c,type='image/png',q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('image')),type,q));
const findArt=d=>d.kind==='colorier'?COLORINGS.find(x=>x.id===d.ref):d.kind==='completer'?COMPLETES.find(x=>x.id===d.ref):null;
/* Les contours deviennent un calque transparent, placé au-dessus de la couleur. */
function inkify(c){const x=c.getContext('2d'),m=x.getImageData(0,0,W,H),d=m.data;for(let i=0;i<d.length;i+=4){const l=(d[i]*3+d[i+1]*6+d[i+2])/10;d[i]=38;d[i+1]=50;d[i+2]=56;d[i+3]=Math.min(255,Math.round((255-l)*1.24))}x.putImageData(m,0,0);return c}
const lineCache=new Map();
async function blobImg(b){const u=URL.createObjectURL(b);try{return await loadImg(u)}finally{URL.revokeObjectURL(u)}}
async function linesFor(d){
  if(d.linesBlob){const c=mk();c.getContext('2d').drawImage(await blobImg(d.linesBlob),0,0);return c}
  const a=findArt(d);if(!a)return null;const k=d.kind+a.id;if(lineCache.has(k))return lineCache.get(k);
  const c=mk();c.getContext('2d').drawImage(await loadImg(svgURL(a.svg)),0,0,W,H);inkify(c);lineCache.set(k,c);return c}
async function compose(d){const c=mk(),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);if(d.paint)x.drawImage(await blobImg(d.paint),0,0,W,H);const l=await linesFor(d);if(l)x.drawImage(l,0,0);return c}
const lessonSVG=(l,n)=>{const full=n>=3;let s='';l.steps.slice(0,n+1).forEach(st=>st.p.forEach(([d,f])=>{s+=`<path d="${d}" fill="${f==='#263238'?f:full&&f?f:'none'}"/>`}));return s};
/* Photo -> contours à colorier. Tout se passe sur l'appareil. */
async function photoLines(file){
  const im=await blobImg(file),c=mk(),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,W,H);
  const k=Math.min(W/im.width,H/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);
  const m=x.getImageData(0,0,W,H),d=m.data,g=new Float32Array(W*H);for(let i=0;i<g.length;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
  const blur=(s,r)=>{let a=s;for(let pass=0;pass<2;pass++){const b=new Float32Array(W*H),e=new Float32Array(W*H),n=2*r+1;
    for(let y=0;y<H;y++){let t=0;for(let i=-r;i<=r;i++)t+=a[y*W+Math.min(W-1,Math.max(0,i))];for(let q=0;q<W;q++){b[y*W+q]=t/n;t+=a[y*W+Math.min(W-1,q+r+1)]-a[y*W+Math.max(0,q-r)]}}
    for(let q=0;q<W;q++){let t=0;for(let i=-r;i<=r;i++)t+=b[Math.min(H-1,Math.max(0,i))*W+q];for(let y=0;y<H;y++){e[y*W+q]=t/n;t+=b[Math.min(H-1,y+r+1)*W+q]-b[Math.max(0,y-r)*W+q]}}a=e}return a};
  const a=blur(g,2),b=blur(g,6);for(let i=0;i<g.length;i++){const v=Math.max(0,Math.min(1,(b[i]-a[i]-1.8)/4));d[i*4]=38;d[i*4+1]=50;d[i*4+2]=56;d[i*4+3]=Math.round(v*255)}
  x.putImageData(m,0,0);return toBlob(c)}

/* ========== Moteur de dessin ==========
   Chaque geste est une opération rejouable : {t,c,z,p,m,s}. Sert à rétablir et à revoir le dessin se faire. */
const SIZES={crayon:[7,14,26],feutre:[22,40,70],pinceau:[44,76,120],arc:[24,42,70],paillettes:[34,60,100],gomme:[36,70,130],tampon:[1.1,1.9,3.1]};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
class Stroke{
  constructor(ctx,op){this.x=ctx;this.op=op;this.w=SIZES[op.t][op.z];this.r=rng(op.s||1);this.hue=(op.s||0)%360;
    if(op.t==='pinceau'){this.base=mk();this.base.getContext('2d').drawImage(ctx.canvas,0,0);this.path=[]}}
  sides(f){f(v=>v);if(this.op.m)f(v=>W-v)}
  down(x,y){this.lx=this.mx=x;this.ly=this.my=y;this.seg(x+.1,y)}
  move(x,y){this.seg(x,y)}
  seg(x,y){const c=this.x,o=this.op,nx=(this.lx+x)/2,ny=(this.ly+y)/2;c.lineCap=c.lineJoin='round';c.lineWidth=this.w;
    if(o.t==='paillettes'){const n=Math.max(2,Math.round(Math.hypot(x-this.lx,y-this.ly)/7));
      for(let i=0;i<n;i++){const a=this.r()*6.283,q=this.r()*this.w/2,px=this.lx+(x-this.lx)*i/n+Math.cos(a)*q,py=this.ly+(y-this.ly)*i/n+Math.sin(a)*q,z=3+this.r()*7,col=['#ffe57a','#fff',o.c,o.c][Math.floor(this.r()*4)];
        this.sides(f=>{const X=f(px);c.fillStyle=col==='#fff'?'#ffd54f':col;c.beginPath();c.moveTo(X,py-z*1.5);c.quadraticCurveTo(X,py,X+z*1.5,py);c.quadraticCurveTo(X,py,X,py+z*1.5);c.quadraticCurveTo(X,py,X-z*1.5,py);c.quadraticCurveTo(X,py,X,py-z*1.5);c.fill();c.beginPath();c.arc(X,py,z*.45,0,7);c.fill()})}}
    else if(o.t==='pinceau'){this.path.push([this.mx,this.my,this.lx,this.ly,nx,ny]);c.drawImage(this.base,0,0);c.globalAlpha=.5;c.strokeStyle=o.c;c.beginPath();
      this.sides(f=>this.path.forEach((q,i)=>{if(!i)c.moveTo(f(q[0]),q[1]);c.quadraticCurveTo(f(q[2]),q[3],f(q[4]),q[5])}));c.stroke();c.globalAlpha=1}
    else{if(o.t==='arc'){const n=Math.max(1,Math.ceil(Math.hypot(nx-this.mx,ny-this.my)/9)),A=[this.mx,this.my],at=t=>[(1-t)*(1-t)*A[0]+2*t*(1-t)*this.lx+t*t*nx,(1-t)*(1-t)*A[1]+2*t*(1-t)*this.ly+t*t*ny];
        for(let i=1;i<=n;i++){const a=at((i-1)/n),b=at(i/n);this.hue=(this.hue+Math.hypot(b[0]-a[0],b[1]-a[1])*.45)%360;c.strokeStyle=`hsl(${this.hue},90%,58%)`;this.sides(f=>{c.beginPath();c.moveTo(f(a[0]),a[1]);c.lineTo(f(b[0]),b[1]);c.stroke()})}this.mx=nx;this.my=ny;this.lx=x;this.ly=y;return}
      c.strokeStyle=o.t==='gomme'?'#fff':o.c;
      this.sides(f=>{c.beginPath();c.moveTo(f(this.mx),this.my);c.quadraticCurveTo(f(this.lx),this.ly,f(nx),ny);c.stroke()})}
    this.mx=nx;this.my=ny;this.lx=x;this.ly=y}
  up(){if(this.lx!==this.mx||this.ly!==this.my)this.seg(this.lx,this.ly);this.base=null}
}
const stampPaths=STAMPS.map(s=>s.p.map(([d,f])=>[new Path2D(d),f]));
function drawStamp(c,op){const k=SIZES.tampon[op.z],one=X=>{c.save();c.translate(X,op.p[1]);c.scale(k,k);c.lineWidth=3;c.lineJoin=c.lineCap='round';c.strokeStyle='#263238';stampPaths[op.k].forEach(([p,f])=>{if(f!=='none'){c.fillStyle=f==='c'?op.c:f;c.fill(p)}c.stroke(p)});c.restore()};one(op.p[0]);if(op.m)one(W-op.p[0])}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function grow(a,r){const n=W*H,b=new Uint8Array(n),o=new Uint8Array(n);
  for(let y=0;y<H;y++){let last=-1e9,i=y*W;for(let x=0;x<W;x++){if(a[i+x])last=x;if(x-last<=r)b[i+x]=1}last=1e9;for(let x=W-1;x>=0;x--){if(a[i+x])last=x;if(last-x<=r)b[i+x]=1}}
  for(let x=0;x<W;x++){let last=-1e9;for(let y=0;y<H;y++){if(b[y*W+x])last=y;if(y-last<=r)o[y*W+x]=1}last=1e9;for(let y=H-1;y>=0;y--){if(b[y*W+x])last=y;if(last-y<=r)o[y*W+x]=1}}return o}
function flood(wall,s){const out=new Uint8Array(W*H);if(wall[s])return null;const st=[s];out[s]=1;
  while(st.length){const p=st.pop(),x=p%W;if(x>0&&!wall[p-1]&&!out[p-1]){out[p-1]=1;st.push(p-1)}if(x<W-1&&!wall[p+1]&&!out[p+1]){out[p+1]=1;st.push(p+1)}if(p>=W&&!wall[p-W]&&!out[p-W]){out[p-W]=1;st.push(p-W)}if(p<W*(H-1)&&!wall[p+W]&&!out[p+W]){out[p+W]=1;st.push(p+W)}}return out}
/* Pot de peinture. Avec contours : toute la zone, même déjà coloriée. Sans contours : tolère les petits trous dans le trait. */
function bucket(ctx,lines,sx,sy,color){
  sx=Math.max(0,Math.min(W-1,sx));sy=Math.max(0,Math.min(H-1,sy));
  const img=ctx.getImageData(0,0,W,H),d=img.data,n=W*H,wall=new Uint8Array(n),[R,G,B]=hex(color);let s=sy*W+sx,zone;
  if(lines){const l=lines.a||(lines.a=lines.getContext('2d').getImageData(0,0,W,H).data);for(let i=0;i<n;i++)if(l[i*4+3]>110)wall[i]=1;
    if(wall[s]){let best=-1;for(let r=1;r<34&&best<0;r++)for(let a=0;a<16;a++){const x=Math.round(sx+r*Math.cos(a*.3927)),y=Math.round(sy+r*Math.sin(a*.3927));if(x>=0&&y>=0&&x<W&&y<H&&!wall[y*W+x]){best=y*W+x;break}}if(best<0)return false;s=best}
    zone=grow(flood(wall,s),4)}
  else{const r=d[s*4],g=d[s*4+1],b=d[s*4+2];for(let i=0;i<n;i++)if(Math.abs(d[i*4]-r)+Math.abs(d[i*4+1]-g)+Math.abs(d[i*4+2]-b)>110)wall[i]=1;
    const z=flood(grow(wall,9),s);if(z){zone=grow(z,9);for(let i=0;i<n;i++)if(wall[i])zone[i]=0;zone=grow(zone,1)}else zone=grow(flood(wall,s),1)}
  let ch=false;for(let i=0;i<n;i++)if(zone[i]){const k=i*4;if(d[k]!==R||d[k+1]!==G||d[k+2]!==B){ch=true;d[k]=R;d[k+1]=G;d[k+2]=B;d[k+3]=255}}
  if(ch)ctx.putImageData(img,0,0);return ch}
function applyOp(ctx,lines,op){if(op.t==='pot')return bucket(ctx,lines,op.p[0],op.p[1],op.c);if(op.t==='tampon')return drawStamp(ctx,op);
  const s=new Stroke(ctx,op);s.down(op.p[0],op.p[1]);for(let i=2;i<op.p.length;i+=2)s.move(op.p[i],op.p[i+1]);s.up()}

/* ========== Fenêtres ========== */
function modal(node){overlay.replaceChildren(node);overlay.hidden=false;return node}
function closeModal(){overlay.hidden=true;overlay.replaceChildren();stopConfetti()}
function ask(title,text,yes){return new Promise(res=>{const b=modal(html(`<div class="box" role="dialog" aria-modal="true"><h2>${esc(title)}</h2><p class="note">${esc(text)}</p><div class="row"><button class="big" data-a="0">Annuler</button><button class="big" data-a="1" style="background:#c62828;color:#fff;box-shadow:0 5px 0 #8e1b1b">${esc(yes)}</button></div></div>`));
  $$('button',b).forEach(x=>x.onclick=()=>{closeModal();res(x.dataset.a==='1')})})}
function notice(title,text){return new Promise(res=>{const b=modal(html(`<div class="box" role="alertdialog"><h2>${esc(title)}</h2><p class="note">${esc(text)}</p><div class="row"><button class="big go">D'accord</button></div></div>`));$('button',b).onclick=()=>{closeModal();res()}})}
/* Un calcul qu'un enfant de 4 ou 5 ans ne sait pas encore faire. */
function gate(){return new Promise(res=>{const a=6+Math.floor(Math.random()*4),c=3+Math.floor(Math.random()*6);let v='';
  const b=modal(html(`<div class="box" role="dialog" aria-modal="true"><h2>Réservé aux parents</h2><div class="sum">${a} × ${c} = <span>?</span></div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button>${n}</button>`).join('')}<button data-x="1" aria-label="Effacer">⌫</button><button>0</button><button data-ok="1" style="background:var(--leaf);color:#fff">OK</button></div><button class="pbtn" data-no="1">Retour</button></div>`));
  $$('button',b).forEach(k=>k.onclick=()=>{if(k.dataset.no){closeModal();return res(false)}if(k.dataset.x)v='';else if(k.dataset.ok){if(+v===a*c){closeModal();return res(true)}v=''}else if(v.length<3)v+=k.textContent;$('.sum span',b).textContent=v||'?'})})}
let confRAF=0;
function stopConfetti(){cancelAnimationFrame(confRAF);const c=$('#confetti');c.width=c.width}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const b=Array.from({length:110},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.7,v:2+Math.random()*3.5,w:8+Math.random()*9,a:Math.random()*6,s:Math.random()*.16-.08,c:pick(COLORS.slice(1,10)).c})),t0=performance.now();
  (function f(t){x.clearRect(0,0,c.width,c.height);b.forEach(q=>{q.y+=q.v;q.a+=q.s;x.save();x.translate(q.x+Math.sin(q.y/40)*18,q.y);x.rotate(q.a);x.fillStyle=q.c;x.fillRect(-q.w/2,-q.w/4,q.w,q.w/2);x.restore()});if(t-t0<5500)confRAF=requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height)})(t0)}

/* ========== Écrans ========== */
let me=null,urls=[];
const objURL=b=>{const u=URL.createObjectURL(b);urls.push(u);return u};
function show(node){hush();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];app.replaceChildren(node);return node}
const soundBtn=()=>{const b=html(`<button class="round"></button>`),r=()=>{b.innerHTML=ic(prefs.mute?'muet':'son');b.setAttribute('aria-label',prefs.mute?'Remettre le son':'Couper le son')};r();b.onclick=()=>{prefs.mute=!prefs.mute;if(prefs.mute)hush();savePrefs();r();sfx.tap()};return b};
const avatarBox=(p,cls)=>`<span class="${cls}" style="background:${(AVATARS[p.avatar]||AVATARS.renard).b}">${av(p.avatar)}</span>`;

async function screenProfiles(){
  me=null;const list=await db.profiles();if(!list.length)return screenCreate(true);
  const s=show(html(`<main class="screen"><div class="who"><h1>Qui dessine ?</h1><div class="faces"></div></div></main>`)),f=$('.faces',s);
  list.forEach(p=>{const b=html(`<button class="face">${avatarBox(p,'')}<span>${esc(p.name)}</span></button>`);b.onclick=()=>enter(p);f.append(b)});
  const add=html(`<button class="face"><span class="add">${ic('plus')}</span><span>Nouveau</span></button>`);add.onclick=()=>{sfx.tap();screenCreate()};f.append(add);
  const k=html(`<button class="round corner" aria-label="Espace parents">${ic('cadenas')}</button>`);k.onclick=async()=>{if(await gate())screenParent()};s.append(k)}
function enter(p){me=p;prefs.last=p.id;savePrefs();sfx.pop();screenHome(true)}

function screenCreate(first,edit){
  const p=edit||{avatar:'renard',name:'',age:4};let a=p.avatar,age=p.age;
  const s=show(html(`<main class="screen"><div class="who"><h1>${edit?'Modifier le profil':first?'Bienvenue dans Mission Dessin':'Nouveau profil'}</h1><form class="form">
   <div><span class="lab">Choisis ton animal</span><div class="pick">${Object.keys(AVATARS).map(k=>`<button type="button" data-v="${k}" aria-label="${AVATARS[k].n}" aria-pressed="${k===a}" style="background:${AVATARS[k].b}">${av(k)}</button>`).join('')}</div></div>
   <div><label for="nm">Prénom</label><input class="field" id="nm" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false"></div>
   <div><span class="lab">Âge</span><div class="ages">${[[4,'4 ans'],[5,'5 ans'],[6,'6 ans +']].map(([v,l])=>`<button type="button" data-g="${v}" aria-pressed="${v===age}">${l}</button>`).join('')}</div></div>
   <div class="row" style="justify-content:center">${first?'':'<button type="button" class="big" data-back>Retour</button>'}<button class="big go">${edit?'Enregistrer':"C'est parti !"}</button></div></form></div></main>`));
  const nm=$('#nm',s);nm.value=p.name;
  $$('[data-v]',s).forEach(b=>b.onclick=()=>{a=b.dataset.v;$$('[data-v]',s).forEach(x=>x.setAttribute('aria-pressed',x===b));sfx.tap();say(AVATARS[a].n)});
  $$('[data-g]',s).forEach(b=>b.onclick=()=>{age=+b.dataset.g;$$('[data-g]',s).forEach(x=>x.setAttribute('aria-pressed',x===b));sfx.tap()});
  const bk=$('[data-back]',s);if(bk)bk.onclick=()=>edit?screenParent():screenProfiles();
  $('form',s).onsubmit=async e=>{e.preventDefault();const name=nm.value.trim();if(!name){nm.focus();nm.placeholder='Écris un prénom';say('Écris ton prénom');return}
    const o={...p,id:p.id||uid(),name,avatar:a,age,created:p.created||Date.now(),done:p.done||{}};
    try{await db.put('profiles',o)}catch(_){return notice('Profil non enregistré','La mémoire de cet appareil est pleine ou bloquée.')}
    if(edit)return screenParent();
    try{navigator.storage?.persist?.()}catch(_){}
    if(first)await importV3(o);enter(o)}}

/* Reprise des dessins de la V3, sans toucher aux originaux. */
async function importV3(p){try{if(localStorage.getItem('missionDessinImporte'))return;const old=JSON.parse(localStorage.getItem('missionDessin')||'[]');
  for(const o of old){const bin=atob(o.image.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const d={id:uid(),profile:p.id,kind:'libre',name:o.name||'Mon dessin',created:o.id||Date.now(),updated:o.id||Date.now(),finished:true,paint:new Blob([u],{type:'image/png'}),ops:null};d.thumb=await thumb(await compose(d));await db.put('drawings',d)}
  localStorage.setItem('missionDessinImporte','1')}catch(_){}}
async function thumb(c){const t=mk(480,360);t.getContext('2d').drawImage(c,0,0,480,360);return toBlob(t,'image/jpeg',.85)}

function screenHome(hello){
  const s=show(html(`<main class="screen"><div class="wrap home"><div class="bar"><button class="me" aria-label="Changer de profil" style="background:${(AVATARS[me.avatar]||AVATARS.renard).b}">${av(me.avatar)}</button><h1>Bonjour ${esc(me.name)} !</h1></div><div class="menu"></div></div></main>`));
  $('.me',s).onclick=()=>{sfx.tap();screenProfiles()};$('.bar',s).append(soundBtn());
  HOME.forEach(h=>{const b=html(`<button class="tile caps" style="background:${h.bg}">${art(h.s)}<span>${h.l}</span></button>`);
    b.onclick=()=>{sfx.pop();({libre:()=>openKind('libre'),colorier:()=>screenList('colorier'),apprendre:()=>screenList('lecon'),completer:()=>screenList('completer'),defi:screenChallenge,galerie:screenGallery})[h.id]();if(h.id!=='defi'&&h.id!=='libre')say(h.say)};$('.menu',s).append(b)});
  if(hello)say(`Bonjour ${me.name} ! Que veux-tu faire ?`)}

const LISTS={colorier:{t:'Colorier',a:COLORINGS,img:x=>svgURL(x.svg,400,300)},lecon:{t:'Apprendre',a:LESSONS,img:x=>svgURL(lessonSVG(x,3),400,300)},completer:{t:'Compléter',a:COMPLETES,img:x=>svgURL(x.svg,400,300)}};
function screenList(kind){const L=LISTS[kind];
  const s=show(html(`<main class="screen"><div class="wrap"><div class="bar"><button class="round" aria-label="Accueil">${ic('maison')}</button><h1>${L.t}</h1></div><div class="cards"></div></div></main>`)),g=$('.cards',s);
  $('.round',s).onclick=()=>{sfx.tap();screenHome()};$('.bar',s).append(soundBtn());
  L.a.forEach(x=>{const ok=(me.done||{})[kind+':'+x.id],b=html(`<button class="card caps"><img alt="" src="${L.img(x)}"><span>${esc(x.name)}</span>${ok?`<span class="done" aria-label="Déjà fait">${ic('ok')}</span>`:''}</button>`);b.onclick=()=>{sfx.pop();openKind(kind,x.id)};g.append(b)});
  if(kind==='colorier'){const b=html(`<button class="card caps"><span class="ph">${ic('photo')}</span><span>Une photo</span></button>`);b.onclick=()=>{sfx.pop();const i=$('#photo');i.value='';i.onchange=async()=>{const f=i.files[0];if(!f)return;const who=me;try{const l=await photoLines(f);if(me===who)studio(newDoc('photo','','Ma photo',{linesBlob:l}))}catch(_){notice('Photo illisible','Essaie avec une autre photo.')}};i.click()};g.append(b)}}

function screenChallenge(){const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);let i=day%CHALLENGES.length;
  const s=show(html(`<main class="screen"><div class="wrap home"><div class="bar"><button class="round" aria-label="Accueil">${ic('maison')}</button><h1>Défi du jour</h1></div><div class="empty" style="margin:auto"><div style="width:190px">${FOXY}</div><h1 class="ch"></h1><div class="row" style="justify-content:center"><button class="round" data-s aria-label="Écouter">${ic('son')}</button><button class="big caps" data-o>${ic('de')} Une autre idée</button><button class="big go caps" data-g>${ic('crayon')} Je dessine</button></div></div></div></main>`));
  const r=()=>{$('.ch',s).textContent=CHALLENGES[i];say(CHALLENGES[i])};r();
  $('.bar .round',s).onclick=()=>{sfx.tap();screenHome()};$('[data-s]',s).onclick=()=>say(CHALLENGES[i]);$('[data-o]',s).onclick=()=>{sfx.tap();i=(i+1+Math.floor(Math.random()*(CHALLENGES.length-1)))%CHALLENGES.length;r()};
  $('[data-g]',s).onclick=()=>{sfx.pop();studio(newDoc('defi','','Mon défi',{prompt:CHALLENGES[i]}))}}

async function screenGallery(){const p=me,list=await db.drawings(p.id);if(me!==p)return;
  const s=show(html(`<main class="screen"><div class="wrap"><div class="bar"><button class="round" aria-label="Accueil">${ic('maison')}</button><h1>Mes dessins</h1></div><div class="cards"></div></div></main>`)),g=$('.cards',s);
  $('.round',s).onclick=()=>{sfx.tap();screenHome()};$('.bar',s).append(soundBtn());
  if(!list.length){g.replaceWith(html(`<div class="empty">${FOXY}<h2>Ton premier dessin viendra ici.</h2><button class="big go caps">${ic('crayon')} Je dessine</button></div>`));$('.empty button',s).onclick=()=>openKind('libre');return}
  list.forEach(d=>{const b=html(`<button class="card caps"><img alt=""><span>${esc(d.name)}</span></button>`);$('img',b).src=objURL(d.thumb);b.onclick=()=>{sfx.tap();viewer(d)};g.append(b)})}
async function viewer(d){const c=await compose(d),b=modal(html(`<div class="box wide" role="dialog" aria-modal="true" aria-label="${esc(d.name)}"><div class="frame"></div><div class="row"><button class="big caps" data-x>Fermer</button>${d.ops&&d.ops.length?`<button class="big caps" data-r>${ic('revoir')} Revoir</button>`:''}<button class="big go caps" data-c>${ic('crayon')} Continuer</button></div></div>`));
  $('.frame',b).append(c);let stopR=null;$('[data-x]',b).onclick=()=>{stopR&&stopR();closeModal()};const r=$('[data-r]',b);if(r)r.onclick=()=>{stopR&&stopR();stopR=replay(d,c)};$('[data-c]',b).onclick=()=>{stopR&&stopR();closeModal();studio(d)}}
/* Le dessin se refait tout seul en accéléré. */
function replay(d,view){let dead=false;(async()=>{const lines=await linesFor(d),pc=mk(),x=pc.getContext('2d',{willReadFrequently:true}),v=view.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);if(d.base)x.drawImage(await blobImg(d.base),0,0);
  const steps=[];d.ops.forEach(o=>{if(o.t==='pot'||o.t==='tampon')steps.push([o,-1]);else for(let i=0;i<o.p.length;i+=2)steps.push([o,i])});
  const per=Math.max(1,steps.length/420);let i=0,acc=0,wait=0,st=null,cur=null;
  (function f(){if(dead)return;if(wait>0)wait--;else{acc+=per;while(acc>=1&&i<steps.length){acc--;const[o,k]=steps[i++];if(k<0){st&&st.up();st=null;applyOp(x,lines,o);wait=6;break}if(o!==cur||k===0){st&&st.up();cur=o;st=new Stroke(x,o);st.down(o.p[0],o.p[1])}else st.move(o.p[k],o.p[k+1]);if(k===o.p.length-2){st.up();st=null}}}
    v.clearRect(0,0,W,H);v.drawImage(pc,0,0);if(lines)v.drawImage(lines,0,0);if(i<steps.length)requestAnimationFrame(f);else compose(d).then(c=>{if(!dead)v.drawImage(c,0,0)})})()})();return()=>{dead=true}}

/* ========== Documents ========== */
const newDoc=(kind,ref,name,extra={})=>({id:uid(),profile:me.id,kind,ref,name,created:Date.now(),updated:Date.now(),finished:false,ops:[],step:0,...extra});
/* On reprend le dessin en cours s'il existe, sinon nouvelle feuille : rien n'est jamais écrasé. */
async function openKind(kind,ref=''){const p=me,cur=(await db.drawings(p.id)).find(d=>d.kind===kind&&(d.ref||'')===ref&&!d.finished);if(me!==p)return;studio(cur||freshDoc(kind,ref))}
function freshDoc(kind,ref){const a=kind==='libre'?null:LISTS[kind].a.find(x=>x.id===ref);return newDoc(kind,ref,a?a.name:'Mon dessin')}

/* ========== Studio ========== */
async function studio(doc){
  const isLesson=doc.kind==='lecon',lesson=isLesson&&LESSONS.find(l=>l.id===doc.ref),little=me.age<=4,owner=me;
  const art0=findArt(doc),prompt=doc.prompt||(doc.kind==='completer'&&art0?art0.t:'');
  const tools=[['crayon','Crayon'],['feutre','Feutre'],...(little?[]:[['pinceau','Pinceau']]),['pot','Peinture'],['arc','Magique'],...(little?[]:[['paillettes','Paillettes']]),['tampon','Tampon'],['gomme','Gomme']];
  const cols=little?COLORS.slice(0,8):COLORS;
  let tool=doc.kind==='colorier'?'pot':doc.kind==='photo'?'feutre':'crayon',size=1,mirror=false,stamp=0,dotted=little,color=cols.some(c=>c.c===me.color)?me.color:(doc.kind==='colorier'?cols[1].c:cols[0].c);
  const lines=await linesFor(doc).catch(()=>null),paintImg=doc.paint?await blobImg(doc.paint).catch(()=>null):null;
  if(doc.paint&&!paintImg)return notice('Dessin illisible','Ce dessin ne peut pas être ouvert.');
  if(me!==owner)return;
  const s=show(html(`<main class="studio"><div class="top">
    <button class="round" data-home aria-label="Accueil">${ic('maison')}</button><button class="round" data-new aria-label="Nouvelle feuille">${ic('feuille')}</button><span class="sp"></span>
    <button class="round" data-undo aria-label="Annuler">${ic('annuler')}</button><button class="round" data-redo aria-label="Refaire">${ic('refaire')}</button><span class="sp"></span>
    <button class="round go" data-ok aria-label="J'ai fini">${ic('ok')}</button></div>
    <div class="stage"><div class="paper"><canvas class="paint" width="${W}" height="${H}" aria-label="Feuille de dessin"></canvas><canvas class="lines" width="${W}" height="${H}"></canvas><svg viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg></div></div>
    ${isLesson?`<div class="lesson"><button class="round" data-prev aria-label="Étape précédente">${ic('precedent')}</button><div class="mid"><img alt="Modèle"><div><div class="txt"></div><div class="dots">${lesson.steps.map(()=>'<i></i>').join('')}</div></div><button class="round" data-say aria-label="Écouter">${ic('son')}</button></div><button class="round go nx" data-next aria-label="Étape suivante">${ic('suivant')}</button><div class="help"><button class="chip caps" data-demo>${ic('montre')}Montre-moi</button><button class="chip caps" data-dots aria-pressed="${dotted}">${ic('pointilles')}Pointillés</button></div></div>`
      :prompt?`<div class="say"><button class="round" data-say aria-label="Écouter">${ic('son')}</button><span>${esc(prompt)}</span></div>`:''}
    <div class="pal">${cols.map(c=>`<button class="col" data-c="${c.c}" aria-label="${c.n}" style="background:${c.c}"></button>`).join('')}</div>
    <div class="tools"><div class="set">${tools.map(([k,l])=>`<button class="tool caps" data-t="${k}">${ic(k)}<span>${l}</span></button>`).join('')}</div>
      <div class="set" data-sizes>${[10,20,34].map((d,i)=>`<button class="size" data-z="${i}" aria-label="${['Petit','Moyen','Gros'][i]}"><i style="width:${d}px;height:${d}px"></i></button>`).join('')}${little?'':`<button class="size" data-m aria-label="Miroir" aria-pressed="false">${ic('miroir')}</button>`}</div>
      <div class="set" data-stamps hidden></div></div></main>`));
  const paper=$('.paper',s),cv=$('.paint',s),ctx=cv.getContext('2d',{willReadFrequently:true}),svg=$('svg',paper);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);if(paintImg)ctx.drawImage(paintImg,0,0);if(lines)$('.lines',s).getContext('2d').drawImage(lines,0,0);

  /* Taille de la feuille : la plus grande possible */
  const stage=$('.stage',s);
  const fit=()=>{const land=matchMedia('(orientation:landscape)').matches;let w=stage.clientWidth-8;if(land)w=Math.min(w,(stage.clientHeight-10)*4/3);else{const cs=getComputedStyle(s),kids=[...s.children].filter(e=>e!==stage);w=Math.min(w,(s.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-kids.reduce((t,e)=>t+e.offsetHeight+parseFloat(cs.rowGap),0)-12)*4/3)}w=Math.max(120,Math.floor(w));paper.style.width=w+'px';paper.style.height=Math.round(w*.75)+'px'};
  const ro=new ResizeObserver(fit);ro.observe(stage);[...s.children].forEach(e=>ro.observe(e));ro.observe(s);fit();

  /* Historique et sauvegarde automatique */
  const undo=[],redo=[];let stored=!!doc.paint,timer=0,dirty=false,running=null,failed=false,alive=true,act=null,penAt=-1e9;
  const snap=()=>{const c=mk();c.getContext('2d').drawImage(cv,0,0);return c};
  const push=c=>{undo.push(c);if(undo.length>14)undo.shift();redo.length=0};
  const btns=()=>{$('[data-undo]',s).disabled=!undo.length;$('[data-redo]',s).disabled=!redo.length};
  /* Une seule sauvegarde à la fois, toujours celle de l'état le plus récent. */
  const saveOnce=async()=>{const c=snap(),keep=doc.ops.length||doc.base;
    try{if(!keep){if(stored){await db.del('drawings',doc.id);stored=false;doc.paint=null}return}
      const copy={...doc,ops:doc.ops.slice(),updated:Date.now()},full=mk(),f=full.getContext('2d');f.drawImage(c,0,0);if(lines)f.drawImage(lines,0,0);
      copy.paint=await toBlob(c);copy.thumb=await thumb(full);await db.put('drawings',copy);stored=true;doc.paint=copy.paint;doc.thumb=copy.thumb;failed=false}
    catch(_){if(!failed){failed=true;notice('Mémoire pleine','Demande à un parent de faire de la place dans l’espace parents.')}}};
  const save=()=>{clearTimeout(timer);timer=0;dirty=true;return running||(running=(async()=>{while(dirty){dirty=false;await saveOnce()}running=null})())};
  /* Sauvegarde au plus tard quelques secondes après un geste, même si l'enfant dessine sans s'arrêter. */
  let since=0;const tick=()=>{if(act&&performance.now()-since<4000){timer=setTimeout(tick,250);return}save()};
  const later=()=>{if(!timer){since=performance.now();timer=setTimeout(tick,500)}};
  const onHide=()=>{if(document.visibilityState==='hidden'&&timer)save()};document.addEventListener('visibilitychange',onHide);
  const leave=async()=>{if(!alive)return;alive=false;cancelDemo();ro.disconnect();document.removeEventListener('visibilitychange',onHide);if(act){act.st&&act.st.up();commit(act.op);act=null}if(timer)await save();else await running};
  /* Un dessin importé n'a pas d'historique : son image de départ sert de base pour le revoir. */
  if(doc.ops===null&&doc.paint){doc.base=doc.paint;doc.ops=[]}
  const commit=op=>{doc.ops.push(op);doc.finished=false;btns();later()};

  /* Un seul doigt dessine. Une paume posée avant le doigt est abandonnée. */
  const pos=e=>{const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)*W/r.width),Math.round((e.clientY-r.top)*H/r.height)]};
  const cancel=()=>{if(!act)return;ctx.drawImage(undo.pop(),0,0);act=null;btns()};
  paper.addEventListener('pointerdown',e=>{
    if(e.button>0||!alive)return;e.preventDefault();
    if(e.pointerType==='pen')penAt=performance.now();else if(e.pointerType==='touch'&&(performance.now()-penAt<1500||Math.max(e.width||0,e.height||0)>90))return;
    if(act){if(act.far>14&&e.pointerType!=='pen')return;cancel()}
    cancelDemo();const[x,y]=pos(e),seed=Math.floor(Math.random()*1e6);
    if(tool==='pot'){const b=snap();if(bucket(ctx,lines,x,y,color)){push(b);commit({t:'pot',c:color,p:[x,y]});sfx.fill()}return}
    if(tool==='tampon'){push(snap());const op={t:'tampon',k:stamp,c:color,z:size,p:[x,y],...(mirror&&{m:1})};drawStamp(ctx,op);commit(op);sfx.pop();return}
    push(snap());const op={t:tool,c:color,z:size,p:[x,y],s:seed,...(mirror&&{m:1})};act={id:e.pointerId,op,st:new Stroke(ctx,op),far:0,x,y};act.st.down(x,y);try{paper.setPointerCapture(e.pointerId)}catch(_){}});
  paper.addEventListener('pointermove',e=>{if(!act||e.pointerId!==act.id)return;if(e.pointerType==='pen')penAt=performance.now();const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];(ev.length?ev:[e]).forEach(q=>{const[x,y]=pos(q),p=act.op.p,n=p.length;if(Math.hypot(x-p[n-2],y-p[n-1])<2.5)return;act.far=Math.max(act.far,Math.hypot(x-act.x,y-act.y));p.push(x,y);act.st.move(x,y)})});
  const end=e=>{if(!act||e.pointerId!==act.id)return;act.st.up();const op=act.op;act=null;commit(op)};paper.addEventListener('pointerup',end);paper.addEventListener('pointercancel',end);

  $('[data-undo]',s).onclick=()=>{if(act||!undo.length)return;const c=undo.pop();redo.push(doc.ops.pop());ctx.drawImage(c,0,0);sfx.tap();btns();later()};
  $('[data-redo]',s).onclick=()=>{if(act||!redo.length)return;const op=redo.pop();undo.push(snap());applyOp(ctx,lines,op);doc.ops.push(op);sfx.tap();btns();later()};
  $('[data-home]',s).onclick=async()=>{sfx.tap();await leave();screenHome()};
  $('[data-new]',s).onclick=async()=>{if(!doc.ops.length&&!doc.base)return;sfx.pop();await leave();doc.finished=true;await db.put('drawings',{...doc,updated:Date.now()}).catch(()=>{});
    say('Nouvelle feuille');studio(newDoc(doc.kind,doc.ref,doc.name,{...(doc.prompt&&{prompt:doc.prompt}),...(doc.linesBlob&&{linesBlob:doc.linesBlob})}))};
  $('[data-ok]',s).onclick=()=>finish();
  let finishing=false;
  async function finish(){if(finishing||!alive)return;if(!doc.ops.length&&!doc.base){say('Dessine d’abord quelque chose !');return}
    finishing=true;if(act){act.st.up();commit(act.op);act=null}cancelDemo();doc.finished=true;await save();
    if(doc.ref){me.done={...me.done,[doc.kind+':'+doc.ref]:1};db.put('profiles',me).catch(()=>{})}
    if(failed){finishing=false;return}
    const c=await compose(doc),t=pick(BRAVOS).replace('{n}',me.name);
    const b=modal(html(`<div class="box wide" role="dialog" aria-modal="true"><div class="cheer">${FOXY}<h2>${esc(t)}</h2></div><div class="frame dance"></div><div class="row"><button class="big caps" data-k>${ic('crayon')} Continuer</button><button class="big caps" data-r>${ic('revoir')} Revoir</button><button class="big go caps" data-h>${ic('maison')} Accueil</button></div></div>`));
    $('.frame',b).append(c);sfx.win();confetti();say(t);let stopR=null;
    $('[data-k]',b).onclick=()=>{stopR&&stopR();finishing=false;closeModal()};$('[data-r]',b).onclick=()=>{stopR&&stopR();$('.frame',b).classList.remove('dance');stopR=replay(doc,c)};
    $('[data-h]',b).onclick=async()=>{stopR&&stopR();await leave();closeModal();isLesson||doc.kind==='colorier'||doc.kind==='completer'?screenList(doc.kind):screenHome()}}

  /* Outils, couleurs, tailles */
  const sync=()=>{$$('[data-t]',s).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tool));$$('[data-c]',s).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===color));$$('[data-z]',s).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.z===size));
    $$('[data-z]',s).forEach(b=>b.disabled=tool==='pot');const q=$('[data-stamps]',s);q.hidden=tool!=='tampon';
    if(tool==='tampon'){q.replaceChildren(...STAMPS.map((t,i)=>{const b=html(`<button class="stamp" aria-label="${t.n}" aria-pressed="${i===stamp}"><svg viewBox="-54 -54 108 108" stroke="#263238" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${t.p.map(([d,f])=>`<path d="${d}" fill="${f==='c'?color:f}"/>`).join('')}</svg></button>`);b.onclick=()=>{stamp=i;sfx.tap();say(t.n);sync()};return b}))}};
  $$('[data-t]',s).forEach(b=>b.onclick=()=>{tool=b.dataset.t;sfx.tap();say($('span',b).textContent);sync()});
  $$('[data-c]',s).forEach(b=>b.onclick=()=>{color=b.dataset.c;if(tool==='gomme'||tool==='arc')tool=doc.kind==='colorier'?'pot':'crayon';me.color=color;db.put('profiles',me).catch(()=>{});sfx.tap();say(b.getAttribute('aria-label'));sync()});
  $$('[data-z]',s).forEach(b=>b.onclick=()=>{size=+b.dataset.z;sfx.tap();sync()});
  const mb=$('[data-m]',s);if(mb)mb.onclick=()=>{mirror=!mirror;mb.setAttribute('aria-pressed',mirror);$('.axis',s)?.remove();if(mirror)paper.append(html('<div class="axis"></div>'));sfx.tap();say(mirror?'Miroir magique':'Miroir arrêté')};

  /* Leçon : modèle, pointillés et démonstration */
  let demo=0;function cancelDemo(){cancelAnimationFrame(demo);demo=0;if(svg)$('.demo',svg)?.remove()}
  const text=()=>isLesson?lesson.steps[doc.step].t:prompt;const sb=$('[data-say]',s);if(sb)sb.onclick=()=>say(text());
  const SVGN='http://www.w3.org/2000/svg',el=(n,a)=>{const e=document.createElementNS(SVGN,n);for(const k in a)e.setAttribute(k,a[k]);return e};
  function guide(){$('.dotg',svg)?.remove();if(!dotted)return;const g=el('g',{class:'dotg'});lesson.steps.forEach((st,i)=>{if(i<doc.step&&doc.step<3)st.p.forEach(([d])=>g.append(el('path',{d,stroke:'#90a4ae','stroke-width':6,'stroke-dasharray':'1 18',opacity:.5})));if(i===doc.step)st.p.forEach(([d])=>g.append(el('path',{d,stroke:'#e5602b','stroke-width':11,'stroke-dasharray':'1 24'})))});svg.append(g)}
  function play(){cancelDemo();const ps=lesson.steps[doc.step].p;if(!ps.length)return;const g=el('g',{class:'demo'});svg.append(g);
    const items=ps.map(([d])=>{const e=el('path',{d,stroke:'#1e6fd9','stroke-width':13,opacity:.85});g.append(e);const n=e.getTotalLength();e.style.strokeDasharray=n+' '+(n+40);e.style.strokeDashoffset=n+20;return{e,n}});
    const pen=el('g',{});pen.innerHTML='<path d="M0 0L14 -46L96 -128L128 -96L46 -14Z" fill="#fdd835" stroke="#263238" stroke-width="7"/><path d="M0 0L14 -46L46 -14Z" fill="#f6c9a0" stroke="#263238" stroke-width="7"/>';g.append(pen);
    let i=0,at=0,last=0;const f=t=>{const dt=Math.min(50,t-(last||t));last=t;const q=items[i];at+=dt*Math.max(.55,q.n/1700);const k=Math.min(at,q.n),pt=q.e.getPointAtLength(k);q.e.style.strokeDashoffset=q.n-k;pen.setAttribute('transform',`translate(${pt.x} ${pt.y})`);
      if(at>=q.n){i++;at=-90}if(i<items.length)demo=requestAnimationFrame(f);else demo=setTimeout2()};
    const setTimeout2=()=>{const t0=performance.now();const w=t=>{if(t-t0>900)cancelDemo();else demo=requestAnimationFrame(w)};return requestAnimationFrame(w)};
    demo=requestAnimationFrame(f)}
  function step(first){$('.txt',s).textContent=text();$('.mid img',s).src=svgURL(lessonSVG(lesson,doc.step),400,300);$$('.dots i',s).forEach((d,i)=>d.classList.toggle('on',i<=doc.step));$('[data-prev]',s).disabled=!doc.step;
    const last=doc.step===lesson.steps.length-1;$('[data-next]',s).innerHTML=ic(last?'ok':'suivant');$('[data-next]',s).setAttribute('aria-label',last?"J'ai fini":'Étape suivante');$('[data-demo]',s).disabled=last;$('[data-dots]',s).disabled=last;
    cancelDemo();guide();if(last&&tool==='crayon'){tool='feutre';sync()}say(text());if(!last)play()}
  if(isLesson){$('[data-next]',s).onclick=()=>{if(doc.step<lesson.steps.length-1){doc.step++;sfx.pop();step();if(doc.ops.length)later()}else finish()};$('[data-prev]',s).onclick=()=>{doc.step--;sfx.tap();step()};$('[data-demo]',s).onclick=()=>{play();say(text())};$('[data-dots]',s).onclick=()=>{dotted=!dotted;$('[data-dots]',s).setAttribute('aria-pressed',dotted);sfx.tap();guide()};step(true)}
  else if(prompt)say(prompt);
  sync();btns()}

/* ========== Espace parents ========== */
const KIND={libre:'Dessin libre',colorier:'Coloriage',lecon:'Leçon',completer:'À compléter',defi:'Défi',photo:'Photo'};
async function screenParent(sel){const list=await db.profiles();if(!list.length)return screenCreate(true);const all=await Promise.all(list.map(p=>db.drawings(p.id)));const k=Math.max(0,list.findIndex(p=>p.id===sel)),cur=list[k],ds=all[k];
  const s=show(html(`<main class="screen parent"><div class="wrap"><div class="bar"><button class="round" aria-label="Retour">${ic('precedent')}</button><h1>Espace parents</h1></div>
   ${db.ok?'':'<p class="warn">Le stockage est bloqué sur ce navigateur (navigation privée ?). Les dessins seront perdus à la fermeture.</p><br>'}
   <section class="panel"><h2>Profils</h2><div data-p></div><div class="row"><button class="pbtn on" data-add>Ajouter un profil</button></div></section>
   <section class="panel"><h2>Dessins</h2><div class="row" data-tabs></div>${ds.length?'<div class="cards"></div>':`<p class="note">Aucun dessin pour ${esc(cur.name)}.</p>`}</section>
   <section class="panel"><h2>Réglages</h2><div class="row"><button class="pbtn" data-set="voice"></button><button class="pbtn" data-set="sound"></button></div>
   <p class="note">À 4 ans : 8 couleurs, 6 outils et les pointillés affichés dans les leçons. À partir de 5 ans : 12 couleurs, le pinceau, les paillettes et le miroir, et des leçons sans pointillés au départ.</p>
   <p class="note">Les profils et les dessins restent sur cet appareil. Rien n'est envoyé sur Internet. Pense à télécharger les dessins auxquels tu tiens. Version ${VERSION}.</p></section></div></main>`));
  $('.round',s).onclick=()=>screenProfiles();$('[data-add]',s).onclick=()=>screenCreate();
  list.forEach((p,i)=>{const n=all[i].length,r=html(`<div class="line" style="padding:8px 0">${avatarBox(p,'mini')}<div class="who2"><strong>${esc(p.name)}</strong><br><span class="note">${p.age>=6?'6 ans et +':p.age+' ans'} · ${n} dessin${n>1?'s':''}</span></div><button class="pbtn" data-e>Modifier</button><button class="pbtn red" data-d>Supprimer</button></div>`);
    $('[data-e]',r).onclick=()=>screenCreate(false,p);$('[data-d]',r).onclick=async()=>{if(await ask(`Supprimer ${p.name} ?`,n?`Ses ${n} dessin${n>1?'s seront effacés':' sera effacé'} aussi. C'est définitif.`:"C'est définitif.",'Supprimer')){for(const d of all[i])await db.del('drawings',d.id);await db.del('profiles',p.id);screenParent()}};$('[data-p]',s).append(r)});
  list.forEach((p,i)=>{const b=html(`<button class="pbtn ${i===k?'on':''}">${esc(p.name)}</button>`);b.onclick=()=>screenParent(p.id);$('[data-tabs]',s).append(b)});
  $$('[data-set]',s).forEach(b=>{const q=b.dataset.set,r=()=>{b.textContent=(q==='voice'?'Voix : ':'Sons : ')+(prefs[q]?'oui':'non');b.classList.toggle('on',prefs[q])};r();b.onclick=()=>{prefs[q]=!prefs[q];savePrefs();r()}});
  ds.forEach(d=>{const c=html(`<div class="card"><img alt=""><strong>${esc(d.name)}</strong><br><span class="note">${KIND[d.kind]||''} · ${new Date(d.updated).toLocaleDateString('fr-FR')}</span><div class="row" style="margin-top:10px"><button class="pbtn" data-i>Image</button><button class="pbtn" data-pr>Imprimer</button><button class="pbtn red" data-x>Effacer</button></div></div>`);
    $('img',c).src=objURL(d.thumb);$('[data-i]',c).onclick=()=>exportPNG(d,cur);$('[data-pr]',c).onclick=()=>printDoc(d);
    $('[data-x]',c).onclick=async()=>{if(await ask('Effacer ce dessin ?',"C'est définitif.",'Effacer')){await db.del('drawings',d.id);screenParent(cur.id)}};$('.cards',s).append(c)})}
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'dessin';
async function exportPNG(d,p){const b=await toBlob(await compose(d)),name=slug(p.name)+'-'+slug(d.name)+'.png',f=new File([b],name,{type:'image/png'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3e4)}
async function printDoc(d){const i=$('#print');i.src=(await compose(d)).toDataURL('image/png');await i.decode().catch(()=>{});window.print()}

/* ========== Démarrage ========== */
['gesturestart','dblclick','contextmenu'].forEach(n=>document.addEventListener(n,e=>{if(!(e.target instanceof HTMLInputElement))e.preventDefault()}));
(async()=>{await db.init();const list=await db.profiles().catch(()=>{db.ok=false;return[]});
  if(list.length===1){me=list[0];screenHome()}else if(list.length)screenProfiles();else screenCreate(true);
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})})();
